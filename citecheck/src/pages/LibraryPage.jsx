// src/pages/LibraryPage.jsx
import React, { useState } from "react";
import Card from "../components/Card.jsx";
import SectionTitle from "../components/SectionTitle.jsx";
import { inp, btn } from "../ui.js";
import { extractTextFromPdfFile } from "../helpers.js";

export default function LibraryPage({
  theme,
  docs,
  addLibraryDoc,
  passages,
  deleteDoc,
}) {
  const [title, setTitle] = useState("");
  const [authors, setAuthors] = useState("Wright D.; Augenstein I.; Riedel S.");
  const [year, setYear] = useState("2021");
  const [venue, setVenue] = useState("Findings of ACL");
  const [doi, setDoi] = useState("");
  const [url, setUrl] = useState("");
  const [text, setText] = useState("");

  const [fileError, setFileError] = useState("");
  const [fileLabel, setFileLabel] = useState("Choose file…");

  const isDark = theme === "dark";

  // 统一表单控件样式（随 theme 变）
  const inputStyle = {
    ...inp,
    background: isDark ? "#101735" : "#ffffff",
    color: isDark ? "#e6e9f2" : "#141827",
    borderColor: isDark ? "#22305d" : "#ccd2f0",
  };

  // 按钮样式（Upload / Add to Library）
  const primaryBtn = {
    ...btn,
    background: "#2a56f6",
    borderColor: "#1f3fb0",
    color: "#ffffff",
  };

  // 右侧文献卡片样式
  const docRowStyle = {
    padding: 10,
    borderRadius: 10,
    border: `1px solid ${isDark ? "#22305d" : "#ccd2f0"}`,
    background: isDark ? "rgba(7, 12, 35, 0.85)" : "#f7f8ff",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  };

  const buildMeta = (file) => ({
    title:
      title ||
      (file ? file.name.replace(/\.[^.]+$/, "") : `Untitled ${Date.now()}`),
    authors: authors
      .split(";")
      .map((s) => s.trim())
      .filter(Boolean),
    year: parseInt(year, 10) || undefined,
    venue: venue || undefined,
    doi: doi || undefined,
    url: url || undefined,
  });

  const onAdd = () => {
    if (!text.trim()) return;
    const meta = buildMeta(null);
    addLibraryDoc(meta, text);
    setText("");
  };

  const onFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileLabel(file.name);

    try {
      const lower = file.name.toLowerCase();
      const meta = buildMeta(file);

      let content = "";
      if (lower.endsWith(".pdf")) {
        content = await extractTextFromPdfFile(file);
      } else {
        content = await file.text();
      }

      if (!content.trim()) {
        setFileError("No text extracted from file.");
        return;
      }

      addLibraryDoc(meta, content);
      setFileError("");
      setText("");
    } catch (err) {
      console.error(err);
      setFileError("Failed to read file.");
    } finally {
      e.target.value = "";
    }
  };

  return (
    <div
      style={{
        padding: 16,
        display: "grid",
        gridTemplateColumns: "1.2fr 1fr",
        gap: 16,
      }}
    >
      {/* 左侧：上传 / 粘贴 */}
      <Card theme={theme}>
        <SectionTitle>Upload to Library (paste or upload file)</SectionTitle>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 8,
          }}
        >
          <input
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            style={inputStyle}
          />
          <input
            placeholder="Authors (semicolon-sep)"
            value={authors}
            onChange={(e) => setAuthors(e.target.value)}
            style={inputStyle}
          />
          <input
            placeholder="Year"
            value={year}
            onChange={(e) => setYear(e.target.value)}
            style={inputStyle}
          />
          <input
            placeholder="Venue"
            value={venue}
            onChange={(e) => setVenue(e.target.value)}
            style={inputStyle}
          />
          <input
            placeholder="DOI (optional)"
            value={doi}
            onChange={(e) => setDoi(e.target.value)}
            style={inputStyle}
          />
          <input
            placeholder="URL (optional)"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            style={inputStyle}
          />
        </div>

        {/* 文件上传按钮 */}
        <div
          style={{
            marginTop: 8,
            marginBottom: 8,
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          <label
            style={{
              ...primaryBtn,
              cursor: "pointer",
              padding: "8px 14px",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              whiteSpace: "nowrap",
            }}
          >
            {fileLabel}
            <input
              type="file"
              accept=".txt,.md,.pdf"
              onChange={onFileChange}
              style={{ display: "none" }}
            />
          </label>
          {fileError && (
            <span style={{ color: "#ff6b6b", fontSize: 12 }}>{fileError}</span>
          )}
        </div>

        <textarea
          placeholder="Or paste paper paragraph(s) here…"
          value={text}
          onChange={(e) => setText(e.target.value)}
          style={{ ...inputStyle, height: 180, marginTop: 8 }}
        />
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={onAdd} style={primaryBtn}>
            Add to Library
          </button>
        </div>
      </Card>

      {/* 右侧：文献列表 */}
      <Card theme={theme}>
        <SectionTitle>Your Library</SectionTitle>
        <div
          style={{
            fontSize: 13,
            opacity: 0.8,
            marginBottom: 8,
          }}
        >
          {docs.length} docs · {passages.length} passages
        </div>
        <div
          style={{
            maxHeight: 300,
            overflow: "auto",
            display: "grid",
            gap: 8,
          }}
        >
          {docs.map((d) => (
            <div key={d.id} style={docRowStyle}>
              <div>
                <div style={{ fontWeight: 600 }}>{d.title}</div>
                <div style={{ fontSize: 12, opacity: 0.8 }}>
                  {d.authors.join(", ")} · {d.year}
                  {d.venue ? ` · ${d.venue}` : ""}
                </div>
                {(d.doi || d.url) && (
                  <div style={{ fontSize: 12, opacity: 0.7 }}>
                    {d.doi ? `DOI: ${d.doi}` : d.url}
                  </div>
                )}
              </div>
              {deleteDoc && (
                <button
                  onClick={() => deleteDoc(d.id)}
                  style={{
                    background: "#e84949",
                    color: "white",
                    border: "none",
                    borderRadius: 999,
                    padding: "6px 10px",
                    fontSize: 12,
                    cursor: "pointer",
                  }}
                >
                  Delete
                </button>
              )}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
