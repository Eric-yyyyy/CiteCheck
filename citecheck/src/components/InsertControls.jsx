// components/InsertControls.jsx
import React from "react";
import { btn } from "../ui";

export default function InsertControls({ disabled, reason, onInsert }) {
  return (
    <div>
      <button
        onClick={onInsert}
        disabled={disabled}
        style={{
          ...btn,
          opacity: disabled ? 0.5 : 1,
          cursor: disabled ? "not-allowed" : "pointer",
        }}
      >
        Insert Citation
      </button>
      {disabled && (
        <div
          style={{
            fontSize: 11,
            opacity: 0.75,
            marginTop: 4,
          }}
        >
          ⚠ {reason}
        </div>
      )}
    </div>
  );
}
