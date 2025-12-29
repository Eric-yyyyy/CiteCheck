import React from "react";
import Card from "../components/Card.jsx";
import SectionTitle from "../components/SectionTitle.jsx";
import { inp, btn } from "../ui.js";

export default function SourcesPage({
  theme,
  sources,
  citationsBySentence,
  mergeSelection,
  toggleSelectForMerge,
  performMerge,
  updateSourceField,
}) {
  const isDark = theme === "dark";

  const list = Object.values(sources || {}).sort((a, b) =>
    (b.lastUsedAt || "").localeCompare(a.lastUsedAt || "")
  );

  const borderColor = isDark ? "#22305d" : "#ccd2f0";
  const rowBg = isDark ? "rgba(7,12,35,0.9)" : "#f7f8ff";

  const titleInputStyle = {
    ...inp,
    flex: 1,
    background: isDark ? "#101735" : "#ffffff",
    color: isDark ? "#e6e9f2" : "#141827",
    borderColor,
  };

  const fieldInputStyle = {
    ...inp,
    background: isDark ? "#101735" : "#ffffff",
    color: isDark ? "#e6e9f2" : "#141827",
    borderColor,
  };

  const selectStyle = {
    ...inp,
    background: isDark ? "#101735" : "#ffffff",
    color: isDark ? "#e6e9f2" : "#141827",
    borderColor,
  };

  const onFieldChange = (id, field, rawValue) => {
    if (!updateSourceField) return;

    if (field === "authors") {
      const authorsArr = rawValue
        .split(";")
        .map((x) => x.trim())
        .filter(Boolean);
      updateSourceField(id, "authors", authorsArr);
      return;
    }

    if (field === "year") {
      const yearNum = parseInt(rawValue, 10);
      if (!Number.isNaN(yearNum)) {
        updateSourceField(id, "year", yearNum);
      } else {
        updateSourceField(id, "year", sources[id]?.year ?? undefined);
      }
      return;
    }

    if (field === "venue") {
      updateSourceField(id, "venue", rawValue);
      return;
    }

    if (field === "doiOrUrl") {
      const v = rawValue.trim();
      if (!v) {
        updateSourceField(id, "doi", "");
        updateSourceField(id, "url", "");
      } else if (v.startsWith("10.")) {
        updateSourceField(id, "doi", v);
        updateSourceField(id, "url", "");
      } else {
        updateSourceField(id, "doi", "");
        updateSourceField(id, "url", v);
      }
      return;
    }

    if (field === "status") {
      updateSourceField(id, "status", rawValue);
      return;
    }
  };

  const exportBibtex = () => {
    const bib = list
      .map(
        (r) => `@article{${r.id},
  title={${r.title}},
  author={${(r.authors || []).join(" and ")}},
  year={${r.year || ""}},
  journal={${r.venue || ""}},
  doi={${r.doi || ""}},
  url={${r.url || ""}}
}`
      )
      .join("\n\n");
    navigator.clipboard.writeText(bib);
    alert("BibTeX copied to clipboard (demo)");
  };

  return (
    <div
      style={{
        padding: 16,
        display: "grid",
        gridTemplateColumns: "1fr",
        gap: 16,
      }}
    >
      <Card theme={theme}>
        <SectionTitle>Sources (used in this document)</SectionTitle>

        <div style={{ fontSize: 13, opacity: 0.8, marginBottom: 8 }}>
          {list.length} item(s)
        </div>

        {list.length === 0 ? (
          <div style={{ opacity: 0.7 }}>
            No sources yet. Insert citations from the Editor page.
          </div>
        ) : (
          <div style={{ display: "grid", gap: 10 }}>
            {list.map((s) => (
              <div
                key={s.id}
                style={{
                  border: `1px solid ${borderColor}`,
                  borderRadius: 12,
                  padding: 12,
                  background: rowBg,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                  }}
                >
                  <input
                    type="checkbox"
                    checked={mergeSelection.includes(s.id)}
                    onChange={() => toggleSelectForMerge(s.id)}
                    title="select for merge"
                  />
                  <input
                    value={s.title}
                    onChange={(e) =>
                      updateSourceField(s.id, "title", e.target.value)
                    }
                    style={titleInputStyle}
                  />
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1.2fr 0.6fr 0.6fr 1fr",
                    gap: 8,
                    marginTop: 8,
                  }}
                >
                  <input
                    value={(s.authors || []).join("; ")}
                    onChange={(e) =>
                      onFieldChange(s.id, "authors", e.target.value)
                    }
                    style={fieldInputStyle}
                  />
                  <input
                    value={s.year || ""}
                    onChange={(e) =>
                      onFieldChange(s.id, "year", e.target.value)
                    }
                    style={fieldInputStyle}
                  />
                  <input
                    value={s.venue || ""}
                    onChange={(e) =>
                      onFieldChange(s.id, "venue", e.target.value)
                    }
                    style={fieldInputStyle}
                  />
                  <input
                    value={s.doi || s.url || ""}
                    onChange={(e) =>
                      onFieldChange(s.id, "doiOrUrl", e.target.value)
                    }
                    style={fieldInputStyle}
                  />
                </div>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    marginTop: 8,
                  }}
                >
                  <select
                    value={s.status || "partial"}
                    onChange={(e) =>
                      onFieldChange(s.id, "status", e.target.value)
                    }
                    style={selectStyle}
                  >
                    <option value="unread">unread</option>
                    <option value="partial">partial</option>
                    <option value="read">read</option>
                  </select>
                  <span style={{ fontSize: 12, opacity: 0.8 }}>
                    times cited: {s.timesCited ?? 0}
                  </span>
                  <span style={{ fontSize: 12, opacity: 0.7 }}>
                    last used:{" "}
                    {s.lastUsedAt
                      ? new Date(s.lastUsedAt).toLocaleString()
                      : "—"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
          <button
            onClick={performMerge}
            disabled={mergeSelection.length < 2}
            style={{
              ...btn,
              opacity: mergeSelection.length < 2 ? 0.5 : 1,
              cursor: mergeSelection.length < 2 ? "not-allowed" : "pointer",
            }}
          >
            Merge selected (keep first)
          </button>
          <button onClick={exportBibtex} style={btn}>
            Export BibTeX (copy)
          </button>
        </div>
      </Card>
    </div>
  );
}
