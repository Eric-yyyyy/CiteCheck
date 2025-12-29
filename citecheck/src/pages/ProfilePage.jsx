import React from "react";
import Card from "../components/Card.jsx";
import SectionTitle from "../components/SectionTitle.jsx";
import { inp, btn } from "../ui.js";

export default function ProfilePage({
  theme,
  currentUser,
  profile,
  onChangeField,
  onBack,
}) {
  if (!currentUser) return null;

  const isDark = theme === "dark";

  const p = profile || {
    displayName: currentUser.name || "",
    affiliation: "",
    writingGoal: "",
    defaultStyle: "APA",
  };

  const inputStyle = {
    ...inp,
    marginTop: 4,
    background: isDark ? "#101735" : "#ffffff",
    color: isDark ? "#e6e9f2" : "#141827",
    borderColor: isDark ? "#22305d" : "#ccd2f0",
  };

  const backBtnStyle = {
    ...btn,
    background: "transparent",
    borderColor: isDark ? "#22305d" : "#ccd2f0",
    color: isDark ? "#e6e9f2" : "#141827",
  };

  return (
    <div style={{ padding: 16, maxWidth: 760, margin: "0 auto" }}>
      <Card theme={theme}>
        <SectionTitle>Profile</SectionTitle>
        <div style={{ fontSize: 13, opacity: 0.8, marginBottom: 12 }}>
          Signed in as <b>{currentUser.username}</b> ({currentUser.role})
        </div>

        <div style={{ display: "grid", gap: 10 }}>
          <label style={{ fontSize: 13 }}>
            Display name
            <input
              style={inputStyle}
              value={p.displayName}
              onChange={(e) => onChangeField("displayName", e.target.value)}
            />
          </label>

          <label style={{ fontSize: 13 }}>
            Affiliation / Institution
            <input
              style={inputStyle}
              placeholder="e.g., University of Rochester"
              value={p.affiliation}
              onChange={(e) => onChangeField("affiliation", e.target.value)}
            />
          </label>

          <label style={{ fontSize: 13 }}>
            Default citation style
            <select
              style={inputStyle}
              value={p.defaultStyle}
              onChange={(e) => onChangeField("defaultStyle", e.target.value)}
            >
              <option value="APA">APA</option>
              <option value="MLA">MLA (demo only)</option>
            </select>
          </label>

          <label style={{ fontSize: 13 }}>
            Writing goal / notes
            <textarea
              style={{ ...inputStyle, minHeight: 80 }}
              placeholder="e.g., Finish CHI paper related work this week…"
              value={p.writingGoal}
              onChange={(e) => onChangeField("writingGoal", e.target.value)}
            />
          </label>
        </div>

        <div
          style={{
            marginTop: 16,
            display: "flex",
            justifyContent: "space-between",
          }}
        >
          <button onClick={onBack} style={backBtnStyle}>
            ← Back to documents
          </button>
          <div style={{ fontSize: 12, opacity: 0.7 }}>
            Changes are saved automatically (per user, in this browser).
          </div>
        </div>
      </Card>
    </div>
  );
}
