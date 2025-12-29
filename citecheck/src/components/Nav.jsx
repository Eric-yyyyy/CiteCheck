// src/components/Nav.jsx
import React from "react";

export default function Nav({
    route,
    setRoute,
    currentDocTitle,
    hasDocument,
    currentUser,
    onLogout,
    onProfileClick,
    theme,
    onToggleTheme,
}) {
    const isDark = theme === "dark";

    const colors = isDark
        ? {
            navBg: "#0b1020",
            tabBorder: "#22305d",
            tabActiveBg: "#1b2650",
            tabText: "#e6e9f2",
            brandText: "#e6e9f2",
        }
        : {
            navBg: "#ffffff",
            tabBorder: "#ccd2f0",
            tabActiveBg: "#e0e4ff",
            tabText: "#141827",
            brandText: "#141827",
        };

    const tab = (key, label, disabled = false) => {
        if (disabled) return null; // 没文档时隐藏 Editor / Sources

        const active = route === key;
        return (
            <button
                onClick={() => setRoute(key)}
                style={{
                    padding: "8px 14px",
                    borderRadius: 10,
                    border: `1px solid ${colors.tabBorder}`,
                    background: active ? colors.tabActiveBg : "transparent",
                    color: colors.tabText,
                    cursor: "pointer",
                    marginRight: 8,
                    fontSize: 14,
                }}
            >
                {label}
            </button>
        );
    };

    return (
        <div
            style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: 16,
                position: "sticky",
                top: 0,
                background: colors.navBg,
                zIndex: 10,
            }}
        >
            <div
                style={{
                    fontWeight: 800,
                    marginRight: 12,
                    color: colors.brandText,
                }}
            >
                CiteCheck · MVP{" "}
                {route === "editor" && currentDocTitle
                    ? ` · Editing: ${currentDocTitle}`
                    : ""}
            </div>

            {tab("docs", "Documents")}
            {tab("editor", "Editor", !hasDocument)}
            {tab("library", "Library")}
            {tab("sources", "Sources", !hasDocument)}

            <div
                style={{
                    marginLeft: "auto",
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                }}
            >
                {/* 主题切换按钮 */}
                <button
                    onClick={onToggleTheme}
                    style={{
                        background: "transparent",
                        border: `1px solid ${colors.tabBorder}`,
                        borderRadius: 999,
                        padding: "4px 10px",
                        fontSize: 12,
                        cursor: "pointer",
                        color: colors.tabText,
                    }}
                >
                    {isDark ? "🌙 Night" : "☀️ Day"}
                </button>

                {currentUser && (
                    <button
                        onClick={onProfileClick}
                        style={{
                            background: "transparent",
                            border: "none",
                            color: colors.tabText,
                            fontSize: 13,
                            cursor: "pointer",
                            padding: "4px 8px",
                        }}
                    >
                        Hi, {currentUser.name}
                    </button>
                )}
                {currentUser && (
                    <button
                        onClick={onLogout}
                        style={{
                            background: "#2a56f6",
                            color: "white",
                            border: "1px solid #1f3fb0",
                            borderRadius: 999,
                            padding: "4px 10px",
                            fontSize: 12,
                            cursor: "pointer",
                        }}
                    >
                        Logout
                    </button>
                )}
            </div>
        </div>
    );
}
