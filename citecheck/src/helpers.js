// src/helpers.js


import { getDocument, GlobalWorkerOptions } from "pdfjs-dist";

// ✅ 告诉 pdf.js worker 文件在哪（让 Vite 帮你打包这个 mjs）
GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/build/pdf.worker.min.mjs",
    import.meta.url
).toString();

export const uid = () => Math.random().toString(36).slice(2, 9);

// 后面这些保持原样
export const splitParagraphs = (txt) =>
    txt
        .split(/\n{2,}/)
        .map((s) => s.trim())
        .filter(Boolean);

export const splitSentences = (txt) =>
    txt
        .replace(/\n+/g, " ")
        .split(/(?<=[.!?])\s+/)
        .map((s) => s.trim())
        .filter(Boolean);

export const needsCitation = (sentence) => {
    const triggers = [
        /\b(study|studies|survey|dataset|evidence|according|reported|meta-analysis)\b/i,
        /\b(significant|significantly|increase|decrease|correlat|caus|effect)\b/i,
        /\b(%)\b/,
        /\d{4}/,
    ];
    return triggers.some((re) => re.test(sentence));
};

export const overlapScore = (query, text) => {
    const toks = (s) =>
        s
            .toLowerCase()
            .replace(/[^a-z0-9\s]/g, " ")
            .split(/\s+/)
            .filter(Boolean);
    const q = new Set(toks(query));
    let sc = 0;
    toks(text).forEach((t) => {
        if (q.has(t)) sc += 1;
    });
    return sc;
};

export const inTextAPA = (authors, year) => {
    if (!authors || authors.length === 0) return `(Unknown, ${year || "n.d."})`;
    const last = authors[0].split(" ").slice(-1)[0];
    return authors.length > 1
        ? `(${last} et al., ${year || "n.d."})`
        : `(${last}, ${year || "n.d."})`;
};

export const refAPA = (src) => {
    const a =
        src.authors && src.authors.length ? src.authors.join(", ") : "Unknown";
    const y = src.year || "n.d.";
    const v = src.venue ? ` ${src.venue}.` : "";
    const doi = src.doi
        ? ` https://doi.org/${src.doi}`
        : src.url
            ? ` ${src.url}`
            : "";
    return `${a} (${y}). ${src.title}.${v}${doi}`;
};

/**
 * 从浏览器 File 对象里解析 PDF 文本
 * @param {File} file
 * @returns {Promise<string>}
 */
export async function extractTextFromPdfFile(file) {
    const arrayBuffer = await file.arrayBuffer();

    // 直接用 getDocument（来自 pdfjs-dist）
    const loadingTask = getDocument({
        data: arrayBuffer,
        useWorkerFetch: false,
        disableFontFace: true,
        isEvalSupported: false,
    });

    const pdf = await loadingTask.promise;

    let fullText = "";
    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
        const page = await pdf.getPage(pageNum);
        const content = await page.getTextContent();

        const strings = content.items
            .map((item) => ("str" in item ? item.str : ""))
            .join(" ");

        fullText += strings + "\n\n";
    }
    return fullText;
}
