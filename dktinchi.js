// ==UserScript==
// @name         Dki tin chi
// @namespace    https://qldt1.ute.udn.vn/
// @version      1
// @description  Tìm theo text thuần
// @match        https://qldt1.ute.udn.vn/*
// @grant        none
// ==/UserScript==

(function () {
    "use strict";

    const DS = [
        "226GDHOC01",
        "226LTTQ01",
        "226OOAD01",
        "226GDTC415",
        "226BTMT02",
        "226TLTTQ01",
        "226TLTJNC01",
        "226CNXHKH03",
        "226XSTK03",
        "226LTJNC01",
        "226HDH01",
        "226TTNT02",
    ];

    let idx = -1;
    let lastCur = null;

    const badge = document.createElement("div");
    badge.textContent = "Nhấn Enter để nhảy lớp";
    Object.assign(badge.style, {
        position: "fixed",
        right: "16px",
        bottom: "16px",
        zIndex: 999999,
        padding: "10px 14px",
        background: "#111827",
        color: "#fff",
        borderRadius: "8px",
        font: "bold 13px/1.4 sans-serif",
        cursor: "pointer",
        boxShadow: "0 4px 12px rgba(0,0,0,.35)",
        userSelect: "none",
    });
    document.body.appendChild(badge);

    function scanDoc(doc, out, seen) {
        if (!doc || !doc.body) return;
        const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
        let node;
        while ((node = walker.nextNode())) {
            const txt = node.nodeValue;
            if (!txt || txt.length < 8) continue;
            let code = null;
            for (let i = 0; i < DS.length; i++) {
                if (txt.indexOf(DS[i]) !== -1) {
                    code = DS[i];
                    break;
                }
            }
            if (!code) continue;
            const el = node.parentElement;
            if (!el || el === badge) continue;
            const target = el.closest("tr, li") || el;
            if (!seen.has(target)) {
                seen.add(target);
                out.push({ el: target, code });
            }
        }
    }

    function getMatches() {
        const out = [];
        const seen = new Set();
        scanDoc(document, out, seen);
        const iframes = document.getElementsByTagName("iframe");
        for (let i = 0; i < iframes.length; i++) {
            try {
                scanDoc(iframes[i].contentDocument, out, seen);
            } catch (_) { }
        }
        return out;
    }

    function jumpNext() {
        const matches = getMatches();
        if (!matches.length) {
            badge.textContent = "Chưa thấy lớp nào trên trang này";
            return;
        }

        for (let i = 0; i < matches.length; i++) {
            const el = matches[i].el;
            if (el.dataset.uteMarked !== "1") {
                el.style.background = "#fff3a8";
                el.dataset.uteMarked = "1";
            }
        }

        if (lastCur) lastCur.style.outline = "none";
        idx = (idx + 1) % matches.length;
        const cur = matches[idx];
        cur.el.style.outline = "3px solid #ef4444";
        cur.el.scrollIntoView({ behavior: "auto", block: "center" });
        lastCur = cur.el;

        badge.textContent = `[${idx + 1}/${matches.length}] ${cur.code} — Enter: tiếp`;
    }

    badge.addEventListener("click", jumpNext);

    document.addEventListener("keydown", (e) => {
        if (e.key !== "Enter") return;
        const el = document.activeElement;
        const tag = el && el.tagName;
        const type = el && el.type;
        if ((tag === "INPUT" && (type === "text" || type === "search" || type === "password")) || tag === "TEXTAREA") {
            return;
        }
        e.preventDefault();
        jumpNext();
    });
})();