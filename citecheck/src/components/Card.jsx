// components/Card.jsx
import React from "react";

export default function Card({ children, style, theme }) {
    const isDark = theme === "dark";
    return (
        <div
            style={{
                // background: "#121935",
                background: isDark ? "#121935" : "#ffffff",
                border: "1px solid #22305d",
                borderRadius: 14,
                padding: 16,
                boxShadow: "0 8px 24px rgba(0,0,0,0.25)",
                ...style,
            }}
        >
            {children}
        </div>
    );
}
