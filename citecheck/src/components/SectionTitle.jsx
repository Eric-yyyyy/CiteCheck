// components/SectionTitle.jsx
import React from "react";

export default function SectionTitle({ children }) {
  return (
    <div style={{ fontWeight: 700, letterSpacing: 0.2, marginBottom: 8 }}>
      {children}
    </div>
  );
}
