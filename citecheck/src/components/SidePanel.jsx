// src/components/SidePanel.jsx
import React, { useState, useEffect } from "react";
import Card from "./Card";
import SectionTitle from "./SectionTitle";
import InsertControls from "./InsertControls";
import { inp } from "../ui";

export default function SidePanel({
  theme,
  selectedSentence,
  candidates,
  requireRead,
  setRequireRead,
  confThreshold,
  setConfThreshold,
  style,
  setStyle,
  onInsert,
  history,
  showHistory,
  setShowHistory,
  gptStatus, // 当前句子的 GPT 状态
}) {
  const [hasRead, setHasRead] = useState(false);
  const isDark = theme === "dark";

  useEffect(() => {
    setHasRead(false);
  }, [selectedSentence]);

  const gptLoading = gptStatus?.loading;
  const gptNeeds = gptStatus?.needs;
  const gptError = gptStatus?.error;

  const disabledReason = !selectedSentence
    ? "No sentence selected"
    : !hasRead && requireRead
    ? "Please confirm you have read the source"
    : undefined;

  const maybeNoCitation = gptNeeds === false;

  const activeSentenceStyle = {
    fontSize: 14,
    background: isDark ? "#101735" : "#f4f6ff",
    border: `1px solid ${isDark ? "#22305d" : "#ccd2f0"}`,
    borderRadius: 10,
    padding: 8,
    marginBottom: 6,
  };

  const candidateBgHigh = isDark ? "#141c3d" : "#f0f3ff";
  const candidateBgLow = isDark ? "#2a1a1a" : "#ffecec";
  const candidateBorder = isDark ? "#22305d" : "#d5d9f5";

  const inputStyle = {
    ...inp,
    background: isDark ? "#101735" : "#ffffff",
    color: isDark ? "#e6e9f2" : "#141827",
    borderColor: isDark ? "#22305d" : "#ccd2f0",
  };

  return (
    <Card theme={theme} style={{ position: "relative" }}>
      {/* 标题 + History 按钮 */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 4,
        }}
      >
        <SectionTitle>Evidence Panel</SectionTitle>
        <button
          type="button"
          onClick={() => setShowHistory((v) => !v)}
          style={{
            fontSize: 12,
            padding: "4px 10px",
            borderRadius: 999,
            border: `1px solid ${isDark ? "#394776" : "#d0d7ff"}`,
            background: isDark ? "#141c3d" : "#eef1ff",
            color: isDark ? "#e6e9f2" : "#141827",
            cursor: "pointer",
          }}
        >
          📜 History
        </button>
      </div>

      {/* 悬浮 History Panel */}
      {showHistory && (
        <div
          style={{
            position: "absolute",
            top: 40,
            right: 16,
            width: 320,
            maxHeight: 360,
            overflowY: "auto",
            background: isDark ? "#070c1c" : "#ffffff",
            border: `1px solid ${isDark ? "#22305d" : "#d5d9f5"}`,
            borderRadius: 14,
            boxShadow: isDark
              ? "0 16px 40px rgba(0,0,0,0.55)"
              : "0 16px 40px rgba(15,23,42,0.25)",
            padding: 12,
            zIndex: 50,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 8,
            }}
          >
            <div style={{ fontWeight: 700, fontSize: 14 }}>History</div>
            <button
              type="button"
              onClick={() => setShowHistory(false)}
              style={{
                border: "none",
                background: "transparent",
                cursor: "pointer",
                fontSize: 16,
                lineHeight: 1,
              }}
            >
              ×
            </button>
          </div>

          {(!history || history.length === 0) ? (
            <div style={{ fontSize: 13, opacity: 0.7 }}>
              No history yet. Actions like inserting citations or changing
              settings will appear here.
            </div>
          ) : (
            <div style={{ display: "grid", gap: 6 }}>
              {history
                .slice()
                .reverse()
                .map((h) => (
                  <div
                    key={h.id}
                    style={{
                      fontSize: 12,
                      opacity: 0.9,
                      padding: 6,
                      borderRadius: 8,
                      background: isDark ? "#101735" : "#f4f6ff",
                    }}
                  >
                    <div
                      style={{
                        opacity: 0.7,
                        fontSize: 11,
                        marginBottom: 2,
                      }}
                    >
                      {new Date(h.time).toLocaleTimeString(undefined, {
                        hour: "2-digit",
                        minute: "2-digit",
                        second: "2-digit",
                      })}
                    </div>
                    <div>{h.message}</div>
                  </div>
                ))}
            </div>
          )}
        </div>
      )}

      {/* Active sentence + GPT 提示 */}
      <div style={{ fontSize: 13, opacity: 0.85, marginBottom: 6 }}>
        Active sentence
      </div>
      <div style={activeSentenceStyle}>
        {selectedSentence || <span style={{ opacity: 0.6 }}>—</span>}
      </div>

      {selectedSentence && (
        <div style={{ fontSize: 12, marginBottom: 10, opacity: 0.9 }}>
          {gptLoading && "Asking GPT whether this sentence needs a citation…"}
          {!gptLoading && gptError && (
            <span style={{ color: "#ff6b6b" }}>
              {gptError} (falling back to your judgment)
            </span>
          )}
          {!gptLoading && !gptError && gptNeeds === true && (
            <span>🧠 GPT suggests: this sentence likely needs a citation.</span>
          )}
          {!gptLoading && !gptError && gptNeeds === false && (
            <span>
              🧠 GPT suggests: this sentence may not normally require a
              citation.
            </span>
          )}
        </div>
      )}

      {/* Threshold + Style 控件 */}
      <div
        style={{
          display: "flex",
          gap: 8,
          alignItems: "center",
          marginBottom: 10,
        }}
      >
        <label style={{ fontSize: 12, opacity: 0.8 }}>
          Confidence ≥
          <input
            type="number"
            min={0}
            max={1}
            step={0.05}
            value={confThreshold}
            onChange={(e) =>
              setConfThreshold(parseFloat(e.target.value) || 0)
            }
            style={{ ...inputStyle, width: 80, marginLeft: 6 }}
          />
        </label>

        <label style={{ fontSize: 12, opacity: 0.8 }}>
          Style
          <select
            value={style}
            onChange={(e) => setStyle(e.target.value)}
            style={{ ...inputStyle, width: 110, marginLeft: 6 }}
          >
            <option>APA</option>
            <option disabled>MLA (demo disabled)</option>
          </select>
        </label>
      </div>

      {/* Candidates 列表 */}
      <div style={{ fontSize: 13, opacity: 0.85, marginBottom: 6 }}>
        Candidates (Top-3)
      </div>

      <div
        style={{
          display: "grid",
          gap: 8,
          maxHeight: 220,
          overflow: "auto",
        }}
      >
        {candidates.length === 0 && (
          <div style={{ opacity: 0.7, fontSize: 14 }}>
            No candidates (sentence may not require citation or library empty).
          </div>
        )}
        {candidates.map((c) => (
          <div
            key={c.passageId}
            style={{
              border: `1px solid ${candidateBorder}`,
              borderRadius: 10,
              padding: 10,
              background:
                c.confidence < confThreshold
                  ? candidateBgLow
                  : candidateBgHigh,
            }}
          >
            <div style={{ fontWeight: 600, marginBottom: 2 }}>
              {c.doc?.title || "Untitled"}
            </div>
            <div style={{ fontSize: 12, opacity: 0.8, marginBottom: 6 }}>
              {(c.doc?.authors || []).join(", ")} · {c.doc?.year}{" "}
              {c.doc?.venue ? `· ${c.doc.venue}` : ""}
            </div>
            <div style={{ fontSize: 13, lineHeight: 1.45, opacity: 0.95 }}>
              {c.excerpt}
            </div>
            <div
              style={{
                marginTop: 8,
                fontSize: 12,
                display: "flex",
                justifyContent: "space-between",
              }}
            >
              <span>Confidence: {c.confidence.toFixed(2)}</span>
              <InsertControls
                disabled={c.confidence < confThreshold || !!disabledReason}
                reason={
                  c.confidence < confThreshold
                    ? `Confidence below threshold (${confThreshold})`
                    : disabledReason
                }
                onInsert={() => onInsert(c.doc)}
              />
            </div>

            {maybeNoCitation && (
              <div
                style={{
                  fontSize: 11,
                  opacity: 0.7,
                  marginTop: 4,
                }}
              >
                ⚠ This sentence may not normally require a citation, but you
                can still insert one.
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Read checkbox */}
      <div
        style={{
          marginTop: 10,
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}
      >
        <input
          id="readconfirm"
          type="checkbox"
          checked={hasRead}
          onChange={(e) => setHasRead(e.target.checked)}
        />
        <label htmlFor="readconfirm" style={{ fontSize: 13 }}>
          I confirm I have read this source (or relevant section).
        </label>
      </div>

      <div style={{ marginTop: 14, fontSize: 12, opacity: 0.75 }}>
        <b>Next-sentence hint:</b> Consider adding a brief qualifier (e.g.,
        replication scope, dataset size) to contextualize the citation.
      </div>
    </Card>
  );
}
