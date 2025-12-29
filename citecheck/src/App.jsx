// src/App.jsx
import React, {
  useMemo,
  useState,
  useEffect,
  useRef,
  useCallback,
} from "react";

import Nav from "./components/Nav.jsx";
import LibraryPage from "./pages/LibraryPage.jsx";
import EditorPage from "./pages/EditorPage.jsx";
import SourcesPage from "./pages/SourcesPage.jsx";
import DocumentsPage from "./pages/DocumentsPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import ProfilePage from "./pages/ProfilePage.jsx";

import { USERS } from "./data/users.js";
import {
  uid,
  splitParagraphs,
  splitSentences,
  overlapScore,
  needsCitation,
  inTextAPA,
} from "./helpers.js";

const CURRENT_USER_KEY = "citecheck_currentUser";
const THEME_KEY = "citecheck_theme";

export default function App() {
  // ---------- Theme ----------
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem(THEME_KEY) || "dark";
  });
  const isDark = theme === "dark";

  useEffect(() => {
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  const [route, setRoute] = useState("docs");

  // ---------- GPT citation status（按句子 index） ----------
  // { [idx]: { needs: boolean|null, loading: boolean, error: string|null } }
  const [gptCiteStatus, setGptCiteStatus] = useState({});

  const runGptCheckForSentence = useCallback(
    async (idx, sentence) => {
      const trimmed = sentence.trim();
      if (!trimmed) return;

      const exist = gptCiteStatus[idx];
      if (exist && (exist.needs !== null || exist.loading)) return;

      setGptCiteStatus((prev) => ({
        ...prev,
        [idx]: { needs: null, loading: true, error: null },
      }));

      try {
        const resp = await fetch("http://localhost:4000/api/check-citation", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sentence: trimmed }),
        });

        const data = await resp.json();
        if (!resp.ok) throw new Error(data.error || "API error");

        setGptCiteStatus((prev) => ({
          ...prev,
          [idx]: { needs: !!data.needsCitation, loading: false, error: null },
        }));
      } catch (err) {
        console.error("GPT check failed:", err);
        setGptCiteStatus((prev) => ({
          ...prev,
          [idx]: { needs: null, loading: false, error: "gpt_failed" },
        }));
      }
    },
    [gptCiteStatus]
  );

  // ---------- Auth ----------
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem(CURRENT_USER_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setCurrentUser(parsed);
        setRoute("docs");
      } catch (e) {
        console.error("Failed to parse stored user", e);
      }
    }
  }, []);

  const [profilesByUser, setProfilesByUser] = useState(() => {
    try {
      const raw = localStorage.getItem("citecheck_profiles");
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  const currentProfile =
    currentUser && profilesByUser[currentUser.username]
      ? profilesByUser[currentUser.username]
      : currentUser
      ? {
          displayName: currentUser.name,
          affiliation: "",
          writingGoal: "",
          defaultStyle: "APA",
        }
      : null;

  const [style, setStyle] = useState("APA");

  const updateProfileField = (field, value) => {
    if (!currentUser) return;
    setProfilesByUser((prev) => {
      const existing = prev[currentUser.username] || {
        displayName: currentUser.name,
        affiliation: "",
        writingGoal: "",
        defaultStyle: "APA",
      };
      const nextProfile = { ...existing, [field]: value };

      if (field === "defaultStyle") {
        setStyle(value);
      }

      return {
        ...prev,
        [currentUser.username]: nextProfile,
      };
    });
  };

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(currentUser));
    } else {
      localStorage.removeItem(CURRENT_USER_KEY);
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem("citecheck_profiles", JSON.stringify(profilesByUser));
  }, [profilesByUser]);

  // ---------- Per-user buckets ----------
  const [docsByUser, setDocsByUser] = useState({});
  const [passagesByUser, setPassagesByUser] = useState({});
  const [documentsByUser, setDocumentsByUser] = useState({});

  const [currentDocId, setCurrentDocId] = useState(null);

  // ---------- Editor settings ----------
  const [selectedSentIdx, setSelectedSentIdx] = useState(0);
  const [requireRead, setRequireRead] = useState(true);
  const [confThreshold, setConfThreshold] = useState(0.4);

  const userKey = currentUser?.username || "__anonymous__";

  const docs = docsByUser[userKey] || [];
  const passages = passagesByUser[userKey] || [];
  const documents = documentsByUser[userKey] || [];

  const currentDoc = useMemo(
    () => documents.find((d) => d.id === currentDocId) || null,
    [documents, currentDocId]
  );

  useEffect(() => {
    setCurrentDocId(null);
    setSelectedSentIdx(0);
  }, [currentUser]);

  useEffect(() => {
    if (!currentDocId && documents.length > 0) {
      setCurrentDocId(documents[0].id);
    }
  }, [currentDocId, documents]);

  const editorText = currentDoc?.text || "";

  const sentences = useMemo(() => splitSentences(editorText), [editorText]);

  const citationsBySentence = currentDoc?.citationsBySentence || {};
  const sources = currentDoc?.sources || {};

  const prevSentenceCountRef = useRef(sentences.length);
  useEffect(() => {
    const prevCount = prevSentenceCountRef.current;
    const currCount = sentences.length;

    if (currCount > prevCount && currCount > 0) {
      setSelectedSentIdx(currCount - 1);
    }

    prevSentenceCountRef.current = currCount;
  }, [sentences.length]);

  // 句子“看起来写完”时触发 GPT 检测
  useEffect(() => {
    if (!sentences || sentences.length === 0) return;

    sentences.forEach((s, idx) => {
      const trimmed = s.trim();
      if (!trimmed) return;

      const lastChar = trimmed[trimmed.length - 1];
      const looksFinished = ".?!。？！".includes(lastChar);
      if (!looksFinished) return;

      const status = gptCiteStatus[idx];
      if (!status || (status.needs == null && !status.loading)) {
        runGptCheckForSentence(idx, trimmed);
      }
    });
  }, [sentences, gptCiteStatus, runGptCheckForSentence]);

  // ---------- 文档 CRUD ----------
  const createDocument = (title) => {
    const id = uid();
    const now = new Date().toISOString();
    const text = "";
    const doc = {
      id,
      title: title || "Untitled",
      createdAt: now,
      updatedAt: now,
      text,
      sources: {},
      citationsBySentence: {},
    };

    setDocumentsByUser((prev) => {
      const prevForUser = prev[userKey] || [];
      return {
        ...prev,
        [userKey]: [...prevForUser, doc],
      };
    });

    return id;
  };

  const openDocument = (id) => {
    setCurrentDocId(id);
    setSelectedSentIdx(0);
    setRoute("editor");
  };

  const renameDocument = (id, newTitle) => {
    setDocumentsByUser((prev) => {
      const prevForUser = prev[userKey] || [];
      const nextForUser = prevForUser.map((d) =>
        d.id === id ? { ...d, title: newTitle || "Untitled" } : d
      );
      return {
        ...prev,
        [userKey]: nextForUser,
      };
    });
  };

  const deleteDocument = (id) => {
    setDocumentsByUser((prev) => {
      const prevForUser = prev[userKey] || [];
      const nextForUser = prevForUser.filter((d) => d.id !== id);
      return {
        ...prev,
        [userKey]: nextForUser,
      };
    });

    if (currentDocId === id) {
      const remaining = documents.filter((d) => d.id !== id);
      setCurrentDocId(remaining[0]?.id || null);
      setSelectedSentIdx(0);
    }
  };

  const setEditorTextForCurrentDoc = (newText) => {
    if (!currentDoc) return;
    const now = new Date().toISOString();

    setDocumentsByUser((prev) => {
      const prevForUser = prev[userKey] || [];
      const nextForUser = prevForUser.map((d) =>
        d.id === currentDoc.id ? { ...d, text: newText, updatedAt: now } : d
      );
      return {
        ...prev,
        [userKey]: nextForUser,
      };
    });
  };

  // ---------- Library ----------
  const addLibraryDoc = (meta, text) => {
    const id = uid();
    const doc = {
      id,
      title: meta.title || `Untitled ${id}`,
      authors: meta.authors || ["Anonymous"],
      year: meta.year || new Date().getFullYear(),
      venue: meta.venue || "",
      doi: meta.doi || "",
      url: meta.url || "",
      raw: text,
      status: "ready",
    };
    const newPassagesForDoc = splitParagraphs(text).map((p, i) => ({
      id: `${id}#${i}`,
      docId: id,
      text: p,
    }));

    setDocsByUser((prev) => {
      const prevForUser = prev[userKey] || [];
      return {
        ...prev,
        [userKey]: [doc, ...prevForUser],
      };
    });

    setPassagesByUser((prev) => {
      const prevForUser = prev[userKey] || [];
      return {
        ...prev,
        [userKey]: [...newPassagesForDoc, ...prevForUser],
      };
    });
  };

  const handleDeleteLibraryDoc = (docId) => {
    setDocsByUser((prev) => {
      const prevForUser = prev[userKey] || [];
      const nextForUser = prevForUser.filter((d) => d.id !== docId);
      return {
        ...prev,
        [userKey]: nextForUser,
      };
    });

    setPassagesByUser((prev) => {
      const prevForUser = prev[userKey] || [];
      const nextForUser = prevForUser.filter((p) => p.docId !== docId);
      return {
        ...prev,
        [userKey]: nextForUser,
      };
    });
  };

  // ---------- 当前句子的候选文献 ----------
  const selectedSentence = sentences[selectedSentIdx] || "";
  const candidates = useMemo(() => {
    if (!selectedSentence || passages.length === 0) return [];

    const scored = passages
      .map((p) => ({ p, score: overlapScore(selectedSentence, p.text) }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 8);

    const byDoc = new Map();
    for (const s of scored) {
      if (!byDoc.has(s.p.docId)) byDoc.set(s.p.docId, s);
    }
    const diverse = Array.from(byDoc.values()).slice(0, 3);

    const max = Math.max(1, ...diverse.map((x) => x.score));
    return diverse.map(({ p, score }) => {
      const d = docs.find((x) => x.id === p.docId);
      const conf = Math.min(0.95, (score / max) * 0.9 + 0.05);
      return {
        passageId: p.id,
        excerpt: p.text.slice(0, 240) + (p.text.length > 240 ? "…" : ""),
        confidence: conf,
        doc: d,
      };
    });
  }, [selectedSentence, passages, docs]);

  // ---------- 所有句子的自动建议 ----------
  const suggestionsBySentence = useMemo(() => {
    if (passages.length === 0 || sentences.length === 0) return {};
    const map = {};

    sentences.forEach((s, idx) => {
      if (!needsCitation(s)) return;

      const scored = passages
        .map((p) => ({ p, score: overlapScore(s, p.text) }))
        .filter((x) => x.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 8);

      const byDoc = new Map();
      for (const item of scored) {
        if (!byDoc.has(item.p.docId)) byDoc.set(item.p.docId, item);
      }
      const diverse = Array.from(byDoc.values()).slice(0, 2);
      if (diverse.length === 0) return;

      const max = Math.max(1, ...diverse.map((x) => x.score));
      map[idx] = diverse.map(({ p, score }) => {
        const d = docs.find((x) => x.id === p.docId);
        const conf = Math.min(0.95, (score / max) * 0.9 + 0.05);
        return { doc: d, confidence: conf };
      });
    });

    return map;
  }, [sentences, passages, docs]);

  // ---------- History ----------
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  const logHistory = (message) => {
    const entry = {
      id: uid(),
      time: new Date().toISOString(),
      message,
    };
    setHistory((prev) => [...prev, entry].slice(-200));
  };

  const handleSetConfThreshold = (value) => {
    setConfThreshold(value);
    if (!Number.isNaN(value)) {
      logHistory(`Changed confidence threshold to ${value}`);
    }
  };

  const handleSetStyle = (newStyle) => {
    setStyle(newStyle);
    logHistory(`Changed citation style to ${newStyle}`);
  };

  // ---------- 插入 citation ----------
  const insertCitation = (sourceDoc) => {
    if (!currentDoc || !sourceDoc) return;
    const now = new Date().toISOString();

    setDocumentsByUser((prev) => {
      const prevForUser = prev[userKey] || [];

      const nextForUser = prevForUser.map((d) => {
        if (d.id !== currentDoc.id) return d;

        const curSources = { ...(d.sources || {}) };
        const existing = curSources[sourceDoc.id];
        curSources[sourceDoc.id] = existing
          ? {
              ...existing,
              timesCited: existing.timesCited + 1,
              lastUsedAt: now,
            }
          : {
              id: sourceDoc.id,
              title: sourceDoc.title,
              authors: sourceDoc.authors,
              year: sourceDoc.year,
              venue: sourceDoc.venue,
              doi: sourceDoc.doi,
              url: sourceDoc.url,
              status: "partial",
              timesCited: 1,
              lastUsedAt: now,
            };

        const docSentences = splitSentences(d.text || "");
        let newText = d.text || "";
        if (style === "APA" && docSentences[selectedSentIdx]) {
          const tag = inTextAPA(sourceDoc.authors, sourceDoc.year);
          const newSentences = [...docSentences];
          newSentences[selectedSentIdx] = newSentences[selectedSentIdx].replace(
            /([.!?])?$/,
            (_, m) => ` ${tag}${m || "."}`
          );
          newText = newSentences.join(" ");
        }

        const curMap = { ...(d.citationsBySentence || {}) };
        const arr = curMap[selectedSentIdx] ? [...curMap[selectedSentIdx]] : [];
        if (!arr.includes(sourceDoc.id)) arr.push(sourceDoc.id);
        curMap[selectedSentIdx] = arr;

        return {
          ...d,
          text: newText,
          sources: curSources,
          citationsBySentence: curMap,
          updatedAt: now,
        };
      });

      return {
        ...prev,
        [userKey]: nextForUser,
      };
    });

    logHistory(
      `Inserted citation "${sourceDoc.title || "untitled source"}" into S${
        selectedSentIdx + 1
      }`
    );
  };

  // ---------- 更新 source 字段 ----------
  const updateSourceField = (sourceId, field, value) => {
    if (!currentDoc) return;
    const now = new Date().toISOString();

    setDocumentsByUser((prev) => {
      const prevForUser = prev[userKey] || [];

      const nextForUser = prevForUser.map((d) => {
        if (d.id !== currentDoc.id) return d;

        const srcs = { ...(d.sources || {}) };
        if (!srcs[sourceId]) {
          srcs[sourceId] = {
            id: sourceId,
            title: "",
            authors: [],
            year: undefined,
            venue: "",
            doi: "",
            url: "",
            status: "partial",
            timesCited: 0,
            lastUsedAt: now,
          };
        }
        srcs[sourceId] = {
          ...srcs[sourceId],
          [field]: value,
        };

        return {
          ...d,
          sources: srcs,
          updatedAt: now,
        };
      });

      return {
        ...prev,
        [userKey]: nextForUser,
      };
    });
  };

  // ---------- References ----------
  const references = useMemo(() => {
    if (!currentDoc) return [];
    const cMap = currentDoc.citationsBySentence || {};
    const srcs = currentDoc.sources || {};
    const usedIds = new Set(Object.values(cMap).flat());
    const used = [...usedIds].map((id) => srcs[id]).filter(Boolean);
    return used.sort((a, b) => {
      const la = (a.authors?.[0] || "")
        .split(" ")
        .slice(-1)[0]
        .toLowerCase();
      const lb = (b.authors?.[0] || "")
        .split(" ")
        .slice(-1)[0]
        .toLowerCase();
      return la.localeCompare(lb);
    });
  }, [currentDoc]);

  // ---------- Sources merge ----------
  const [mergeSelection, setMergeSelection] = useState([]);

  const toggleSelectForMerge = (id) => {
    setMergeSelection((arr) =>
      arr.includes(id) ? arr.filter((x) => x !== id) : [...arr, id]
    );
  };

  const performMerge = () => {
    if (!currentDoc || mergeSelection.length < 2) return;
    const [toId, ...fromIds] = mergeSelection;
    const now = new Date().toISOString();

    setDocumentsByUser((prev) => {
      const prevForUser = prev[userKey] || [];

      const nextForUser = prevForUser.map((d) => {
        if (d.id !== currentDoc.id) return d;

        const srcs = { ...(d.sources || {}) };
        const base = { ...srcs[toId] };
        for (const fid of fromIds) {
          if (srcs[fid]) base.timesCited += srcs[fid].timesCited;
        }
        srcs[toId] = base;
        for (const fid of fromIds) delete srcs[fid];

        const cMap = { ...(d.citationsBySentence || {}) };
        for (const key of Object.keys(cMap)) {
          const arr = new Set(
            cMap[key].map((x) => (fromIds.includes(x) ? toId : x))
          );
          cMap[key] = [...arr];
        }

        return {
          ...d,
          sources: srcs,
          citationsBySentence: cMap,
          updatedAt: now,
        };
      });

      return {
        ...prev,
        [userKey]: nextForUser,
      };
    });

    setMergeSelection([]);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentDocId(null);
    setSelectedSentIdx(0);
    localStorage.removeItem(CURRENT_USER_KEY);
    setRoute("docs");
  };

  // ---------- 未登录 ----------
  if (!currentUser) {
    return (
      <LoginPage
        users={USERS}
        onLogin={(user) => {
          setCurrentUser(user);
          localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
          setRoute("docs");
        }}
        theme={theme}
        onToggleTheme={toggleTheme}
      />
    );
  }

  // ---------- 已登录主界面 ----------
  return (
    <div
      style={{
        fontFamily: "Inter, ui-sans-serif, system-ui, Arial",
        minHeight: "100vh",
        width: "100vw",
        background: isDark ? "#0b1020" : "#f5f6fb",
        color: isDark ? "#e6e9f2" : "#141827",
      }}
    >
      <Nav
        route={route}
        setRoute={setRoute}
        currentDocTitle={currentDoc?.title}
        currentUser={currentUser}
        onLogout={handleLogout}
        hasDocument={!!currentDoc}
        onProfileClick={() => setRoute("profile")}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      {route === "library" && (
        <LibraryPage
          theme={theme}
          docs={docs}
          addLibraryDoc={addLibraryDoc}
          passages={passages}
          deleteDoc={handleDeleteLibraryDoc}
        />
      )}

      {route === "editor" && currentDoc && (
        <EditorPage
          theme={theme}
          editorText={editorText}
          setEditorText={setEditorTextForCurrentDoc}
          sentences={sentences}
          selectedSentIdx={selectedSentIdx}
          setSelectedSentIdx={setSelectedSentIdx}
          candidates={candidates}
          requireRead={requireRead}
          setRequireRead={setRequireRead}
          confThreshold={confThreshold}
          setConfThreshold={handleSetConfThreshold}
          style={style}
          setStyle={handleSetStyle}
          insertCitation={insertCitation}
          citationsBySentence={citationsBySentence}
          references={references}
          suggestionsBySentence={suggestionsBySentence}
          history={history}
          showHistory={showHistory}
          setShowHistory={setShowHistory}
          gptCiteStatus={gptCiteStatus}
        />
      )}

      {route === "sources" && currentDoc && (
        <SourcesPage
          theme={theme}
          sources={sources}
          citationsBySentence={citationsBySentence}
          mergeSelection={mergeSelection}
          toggleSelectForMerge={toggleSelectForMerge}
          performMerge={performMerge}
          updateSourceField={updateSourceField}
        />
      )}

      {route === "docs" && (
        <DocumentsPage
          theme={theme}
          documents={documents}
          currentDocId={currentDocId}
          createDocument={createDocument}
          renameDocument={renameDocument}
          deleteDocument={deleteDocument}
          openDocument={openDocument}
        />
      )}

      {route === "profile" && (
        <ProfilePage
          theme={theme}
          currentUser={currentUser}
          profile={currentProfile}
          onChangeField={updateProfileField}
          onBack={() => setRoute("docs")}
        />
      )}
    </div>
  );
}
