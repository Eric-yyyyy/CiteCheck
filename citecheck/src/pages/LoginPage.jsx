// src/pages/LoginPage.jsx
import React, { useState } from "react";
import Card from "../components/Card.jsx";
import SectionTitle from "../components/SectionTitle.jsx";
import { inp, btn } from "../ui.js";

export default function LoginPage({ users, onLogin, theme = "dark", onToggleTheme }) {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    const isDark = theme === "dark";

    const handleSubmit = (e) => {
        e.preventDefault();
        setError("");

        const user = users.find((u) => u.username === username.trim());
        if (!user || user.password !== password) {
            setError("Invalid username or password.");
            return;
        }

        onLogin({
            username: user.username,
            name: user.name,
            role: user.role || "user",
        });
    };

    const inputStyle = {
        ...inp,
        background: isDark ? "#101735" : "#ffffff",
        color: isDark ? "#e6e9f2" : "#141827",
        borderColor: isDark ? "#22305d" : "#ccd2f0",
    };

    return (
        <div
            style={{
                minHeight: "100vh",
                width: "100vw",
                background: isDark ? "#0b1020" : "#f5f6fb",
                color: isDark ? "#e6e9f2" : "#141827",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: 16,
                position: "relative",
            }}
        >
            {/* 右上角 theme 切换 */}
            {onToggleTheme && (
                <button
                    onClick={onToggleTheme}
                    style={{
                        position: "absolute",
                        top: 16,
                        right: 16,
                        background: "transparent",
                        border: `1px solid ${isDark ? "#22305d" : "#ccd2f0"}`,
                        borderRadius: 999,
                        padding: "4px 10px",
                        fontSize: 12,
                        cursor: "pointer",
                        color: isDark ? "#e6e9f2" : "#141827",
                    }}
                >
                    {isDark ? "🌙 Night" : "☀️ Day"}
                </button>
            )}

            <Card theme={theme} style={{ width: 360 }}>
                <SectionTitle>CiteCheck · Login</SectionTitle>
                <div style={{ fontSize: 13, opacity: 0.75, marginBottom: 12 }}>
                    {/* Demo only — credentials are hard-coded in frontend. */}
                </div>

                <form
                    onSubmit={handleSubmit}
                    style={{ display: "flex", flexDirection: "column", gap: 10 }}
                >
                    <input
                        style={inputStyle}
                        placeholder="Username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        autoComplete="username"
                    />
                    <input
                        style={inputStyle}
                        placeholder="Password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoComplete="current-password"
                    />

                    {error && (
                        <div style={{ fontSize: 12, color: "#ff6b6b" }}>
                            {error}
                        </div>
                    )}

                    <button type="submit" style={{ ...btn, marginTop: 4 }}>
                        Log in
                    </button>
                </form>

                <div style={{ marginTop: 12, fontSize: 12, opacity: 0.75 }}>
                    {/* Example accounts:
                    <ul style={{ margin: "4px 0 0 16px", padding: 0 }}>
                        <li>researcher / citecheck</li>
                        <li>student / citecheck</li>
                    </ul> */}
                </div>
            </Card>
        </div>
    );
}
