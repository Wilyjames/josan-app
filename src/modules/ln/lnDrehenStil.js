// HF22 (17.11.2026) — la petite feuille de l'outil « Leistungsnachweis drehen »
// (components/LnDrehAnsicht.jsx la pose en <style>). Le cadre est celui de
// DateiVorschau (.datei-vorschau*, styles.js) ; ici seulement la barre et les pages.
export const LN_DREH_STIL = `
.ln-dreh-leiste{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:8px 14px;border-bottom:1px solid #E6E0D5;background:#FBF8F1}
.ln-dreh-leiste .btn-ghost,.ln-dreh-leiste .btn-dark,.ln-dreh-knoepfe .btn-ghost{min-height:40px}
.ln-dreh-hinweis{font-size:var(--fs-sm);color:#6B6558}
.ln-dreh-offen{font-size:var(--fs-xs);font-weight:700;color:#8A5A00;background:#FFF1CC;border-radius:999px;padding:3px 10px}
.ln-dreh-fehler{flex-basis:100%;font-size:var(--fs-sm);color:#A12B1F}
.ln-dreh-inhalt{flex:1;min-height:0;overflow:auto;background:#F2F0EB;padding:12px;display:flex;flex-direction:column;align-items:center;gap:16px}
.ln-dreh-seite{margin:0;width:100%;display:flex;flex-direction:column;align-items:center;gap:6px}
.ln-dreh-seite>img{display:block;max-width:100%;max-height:72vh;width:auto;height:auto;background:#fff;border-radius:6px;box-shadow:0 4px 20px rgba(0,0,0,.12)}
.ln-dreh-knoepfe{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px}
.ln-dreh-knoepfe>b{font-size:var(--fs-sm);margin-right:4px}
[data-theme=dark] .ln-dreh-leiste{background:#1B2533;border-color:#2D3948}
[data-theme=dark] .ln-dreh-hinweis{color:#A9B4C2}
[data-theme=dark] .ln-dreh-inhalt{background:#0E151F}
@media(max-width:640px){.ln-dreh-leiste{padding:8px}.ln-dreh-inhalt{padding:8px}.ln-dreh-seite>img{max-height:64vh}}
`;
