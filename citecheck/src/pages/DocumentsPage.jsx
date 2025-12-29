// src/pages/DocumentsPage.jsx
import React from "react";
import Card from "../components/Card.jsx";
import SectionTitle from "../components/SectionTitle.jsx";
import { inp, btn } from "../ui.js";

export default function DocumentsPage({
    theme,
    documents,
    currentDocId,
    createDocument,
    renameDocument,
    deleteDocument,
    openDocument,
}) {
    const isDark = theme === "dark";

    const borderColor = isDark ? "#22305d" : "#ccd2f0";
    const rowBg = isDark ? "rgba(7, 12, 35, 0.85)" : "#f7f8ff";
    const rowBgSelected = isDark
        ? "rgba(110, 168, 254, 0.18)"
        : "rgba(110, 168, 254, 0.20)";

    const titleInputStyle = {
        ...inp,
        flex: 1,
        background: isDark ? "#101735" : "#ffffff",
        color: isDark ? "#e6e9f2" : "#141827",
        borderColor,
    };

    const docRowStyle = (isSelected) => ({
        border: `1px solid ${borderColor}`,
        borderRadius: 12,
        padding: 10,
        display: "flex",
        flexDirection: "column",
        gap: 6,
        background: isSelected ? rowBgSelected : rowBg,
    });

    const newDocButton = {
        ...btn,
        background: "#2a56f6",
        borderColor: "#1f3fb0",
        color: "#ffffff",
    };

    const smallBtn = {
        ...btn,
        padding: "6px 10px",
        fontSize: 12,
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
                <SectionTitle>Documents</SectionTitle>

                <div
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        marginBottom: 12,
                        alignItems: "center",
                    }}
                >
                    <div style={{ fontSize: 13, opacity: 0.8 }}>
                        {documents.length} document(s)
                    </div>

                    {/* 新建后立刻 open + 跳 Editor */}
                    <button
                        style={newDocButton}
                        onClick={() => {
                            const id = createDocument("Untitled draft");
                            openDocument(id);
                        }}
                    >
                        + New document
                    </button>
                </div>

                {documents.length === 0 ? (
                    <div style={{ opacity: 0.7, fontSize: 14 }}>
                        No documents yet. Create one to start writing.
                    </div>
                ) : (
                    <div style={{ display: "grid", gap: 10 }}>
                        {documents.map((doc) => {
                            const isSelected = doc.id === currentDocId;
                            return (
                                <div key={doc.id} style={docRowStyle(isSelected)}>
                                    <div
                                        style={{
                                            display: "flex",
                                            gap: 8,
                                            alignItems: "center",
                                        }}
                                    >
                                        <input
                                            value={doc.title}
                                            onChange={(e) =>
                                                renameDocument(doc.id, e.target.value)
                                            }
                                            style={titleInputStyle}
                                        />

                                        <button
                                            style={smallBtn}
                                            onClick={() => openDocument(doc.id)}
                                        >
                                            Open
                                        </button>

                                        <button
                                            style={{
                                                ...smallBtn,
                                                background: "#a22626",
                                                borderColor: "#7a1a1a",
                                            }}
                                            onClick={() => deleteDocument(doc.id)}
                                        >
                                            Delete
                                        </button>
                                    </div>

                                    <div
                                        style={{
                                            fontSize: 11,
                                            opacity: 0.7,
                                            display: "flex",
                                            gap: 12,
                                            flexWrap: "wrap",
                                        }}
                                    >
                                        <span>
                                            created:{" "}
                                            {new Date(doc.createdAt).toLocaleString(undefined, {
                                                dateStyle: "short",
                                                timeStyle: "short",
                                            })}
                                        </span>
                                        <span>
                                            updated:{" "}
                                            {new Date(doc.updatedAt).toLocaleString(undefined, {
                                                dateStyle: "short",
                                                timeStyle: "short",
                                            })}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </Card>
        </div>
    );
}
