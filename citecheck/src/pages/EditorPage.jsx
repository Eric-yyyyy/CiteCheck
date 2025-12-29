// src/pages/EditorPage.jsx
import React from "react";
import Card from "../components/Card";
import SectionTitle from "../components/SectionTitle";
import SidePanel from "../components/SidePanel";
import { inp, btn } from "../ui";
import { needsCitation, inTextAPA, refAPA } from "../helpers";

export default function EditorPage({
  theme,
  editorText,
  setEditorText,
  sentences,
  selectedSentIdx,
  setSelectedSentIdx,
  candidates,
  requireRead,
  setRequireRead,
  confThreshold,
  setConfThreshold,
  style,
  setStyle,
  insertCitation,
  citationsBySentence,
  references,
  suggestionsBySentence,
  history,
  showHistory,
  setShowHistory,
  gptCiteStatus, // 整篇文档的 GPT map
}) {
  const isDark = theme === "dark";
  const sentenceBorder = isDark ? "#22305d" : "#ccd2f0";

  return (
    <div
      style={{
        padding: 16,
        display: "grid",
        gridTemplateColumns: "1.25fr 0.85fr",
        gap: 16,
        height: "calc(100vh - 120px)",
      }}
    >
      <Card
        theme={theme}
        style={{
          display: "flex",
          flexDirection: "column",
          height: "100%",
        }}
      >
        <SectionTitle>Editor</SectionTitle>

        <textarea
          value={editorText}
          onChange={(e) => setEditorText(e.target.value)}
          style={{
            ...inp,
            flex: 1,
            minHeight: 320,
            fontSize: 15,
            resize: "vertical",
            background: isDark ? "#050919" : "#ffffff",
            color: isDark ? "#e6e9f2" : "#141827",
            borderColor: isDark ? "#22305d" : "#ccd2f0",
          }}
        />

        <div style={{ marginTop: 8, fontSize: 13, opacity: 0.8 }}>
          Sentences (click to select)
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 6,
            maxHeight: 160,
            overflow: "auto",
          }}
        >
          {sentences.map((s, i) => {
            const suggestions = suggestionsBySentence?.[i] || [];
            const top = suggestions[0];
            const hasCites = !!citationsBySentence[i]?.length;

            const gpt = gptCiteStatus?.[i];
            const loading = gpt?.loading;
            const needsByAi = gpt?.needs; // true / false / null
            const fallbackNeeds = needsCitation(s);

            let bg = "transparent";
            if (loading) {
              bg = "rgba(255, 214, 10, 0.14)"; // 正在检查
            } else if (needsByAi === true) {
              bg = "rgba(255, 99, 132, 0.18)"; // AI 觉得要 cite
            } else if (needsByAi === false) {
              bg = "rgba(56, 161, 105, 0.16)"; // AI 觉得不用 cite
            } else if (fallbackNeeds) {
              bg = "rgba(255, 214, 10, 0.10)"; // heuristic 警告
            }

            return (
              <div
                key={i}
                onClick={() => setSelectedSentIdx(i)}
                style={{
                  padding: 8,
                  borderRadius: 10,
                  cursor: "pointer",
                  border:
                    selectedSentIdx === i
                      ? "2px solid #6ea8fe"
                      : `1px solid ${sentenceBorder}`,
                  background: bg,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <span
                    style={{
                      opacity: 0.7,
                      marginRight: 4,
                      fontSize: 12,
                    }}
                  >
                    S{i + 1}
                  </span>
                  <span style={{ flex: 1 }}>{s}</span>
                </div>

                <div
                  style={{
                    marginTop: 4,
                    display: "flex",
                    gap: 8,
                    alignItems: "center",
                    flexWrap: "wrap",
                  }}
                >
                  {hasCites && (
                    <span style={{ fontSize: 11, opacity: 0.75 }}>
                      · cites {citationsBySentence[i].length} source
                      {citationsBySentence[i].length > 1 ? "s" : ""}
                    </span>
                  )}

                  {top && !hasCites && top.doc && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedSentIdx(i);
                        insertCitation(top.doc);
                      }}
                      style={{
                        ...btn,
                        padding: "4px 8px",
                        fontSize: 11,
                        borderRadius: 999,
                      }}
                    >
                      Suggest {inTextAPA(top.doc.authors, top.doc.year)}
                    </button>
                  )}

                  {top && (
                    <span
                      style={{
                        fontSize: 11,
                        opacity: 0.65,
                      }}
                    >
                      (conf {top.confidence.toFixed(2)})
                    </span>
                  )}

                  {/* AI / heuristic 状态提示 */}
                  {gpt ? (
                    <span style={{ fontSize: 11, opacity: 0.7 }}>
                      {gpt.loading
                        ? "AI checking…"
                        : gpt.needs === true
                        ? "AI: citation suggested"
                        : gpt.needs === false
                        ? "AI: likely no citation needed"
                        : gpt.error
                        ? "AI check failed"
                        : ""}
                    </span>
                  ) : (
                    <span style={{ fontSize: 11, opacity: 0.6 }}>
                      Heuristic:{" "}
                      {fallbackNeeds ? "might need citation" : "probably fine"}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div style={{ marginTop: 16 }}>
          <SectionTitle>References</SectionTitle>
          {references.length === 0 ? (
            <div style={{ opacity: 0.7, fontSize: 14 }}>
              No references yet.
            </div>
          ) : (
            <ol>
              {references.map((r) => (
                <li key={r.id} style={{ marginBottom: 6 }}>
                  {refAPA(r)}
                </li>
              ))}
            </ol>
          )}
        </div>
      </Card>

      <SidePanel
        theme={theme}
        selectedSentence={sentences[selectedSentIdx] || ""}
        candidates={candidates}
        requireRead={requireRead}
        setRequireRead={setRequireRead}
        confThreshold={confThreshold}
        setConfThreshold={setConfThreshold}
        style={style}
        setStyle={setStyle}
        onInsert={insertCitation}
        history={history}
        showHistory={showHistory}
        setShowHistory={setShowHistory}
        gptStatus={gptCiteStatus[selectedSentIdx] || null}
      />
    </div>
  );
}
