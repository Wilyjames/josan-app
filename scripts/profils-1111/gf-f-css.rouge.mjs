// ROUGE VOULU : fautes CSS du profil Geschäftsführung / Admin (PR-gf-f-02, -03, …) — à verdir par les propriétaires nommés dans docs/PROFILS-1111/gf-f.md
// ============================================================
//  PROFILS 1111 · M2.p-gf-f · LE BANC DU NAVIGATEUR POUR LE CSS.
//  Build de prod local, monde de banc PGlite, Chromium, réseau coupé hors 127.0.0.1 (gf-f-lib.mjs).
//  Chaque constat imprime VERT ou ROUGE ; code 0 = tout vert, 1 = au moins un rouge (attendu aujourd'hui), 2 = banc cassé.
//    node scripts/profils-1111/gf-f-css.rouge.mjs [--nur PR-gf-f-02,PR-gf-f-03] [--rolle chefin|master]
// ============================================================
import { starten, warten, cssSonde } from "./gf-f-lib.mjs";

// 12.11.2026 · M2.chef-profils-2 — réécriture DÉCLARÉE (règle A …dvpj : un navigateur de banc ne part QUE de vitest).
// Le corps de la sonde est inchangé ; process.exit(c) devient `return { code: c }`. Lancée par
// src/__tests__/profils-1111/<profil>-sondes.rouge.test.js. Code : 0 vert ; 1/3/4/5 rouge ; 2 banc cassé.
export async function lauf() {
  const __fin = (code) => ({ code: code ?? 0 });
  try {
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const NUR = arg("nur", "") ? arg("nur", "").split(",") : null; const rolle = arg("rolle", "chefin");
const soll = (id) => !NUR || NUR.includes(id);
let h; try { h = await starten(); } catch (e) { console.error("BANK KAPUTT", e); return __fin(2); }
const ergebnis = [];
const urteil = (id, gruen, was) => { ergebnis.push({ id, gruen }); console.log(`${gruen ? "VERT " : "ROUGE"} ${id} — ${was}`); };
async function seite(taille) { const c = await h.kontext(taille); const p = await c.newPage(); await h.anmelden(p, rolle); return p; }
try {
  const P = {}; for (const t of [390, 1440]) P[t] = await seite(t);

  // PR-gf-f-02 : Lohn-Monat › carte « Lohnkosten für die Statistik » — les boutons ‹ › Heute du sélecteur de période
  // sont des boutons BRUTS du navigateur (les règles `.st-nav` de styles.js:3351-3355 ne valent que sous `.stk`).
  if (soll("PR-gf-f-02")) for (const t of [390, 1440]) {
    await h.menue(P[t], "lohnmonat"); await warten(2500);
    const m = await P[t].evaluate(() => [...document.querySelectorAll('[data-anker="lohn.lohnkosten-ablage"] .st-nav button')].map((b) => { const s = getComputedStyle(b); const r = b.getBoundingClientRect(); return { t: b.innerText.trim(), w: Math.round(r.width), h: Math.round(r.height), fond: s.backgroundColor, rayon: s.borderTopLeftRadius, bord: s.borderTopStyle + " " + s.borderTopWidth }; }));
    const brut = m.filter((b) => b.fond === "rgb(239, 239, 239)" || b.rayon === "0px" || b.bord.startsWith("outset"));
    const etroit = m.filter((b) => /^[‹›]$/.test(b.t) && (b.w < 44 || b.h < 44));
    urteil("PR-gf-f-02", m.length > 0 && !brut.length && !etroit.length, `${t} px : ${m.length} boutons de période dans la carte Lohnkosten ; bruts ${brut.length} (${brut.map((b) => `« ${b.t} » ${b.w}×${b.h} fond ${b.fond} rayon ${b.rayon}`).join(" · ")}) ; flèches < 44 px : ${etroit.length}`);
  }

  // PR-gf-f-03 : du TEXTE LU porté par C.slate2 (#9AA0A8), 2,6:1 sur blanc — la « règle 13 de la maison lui interdit le texte » (src/styles.js:6202-6204).
  if (soll("PR-gf-f-03")) {
    const p = P[1440]; const slate2 = "rgb(154, 160, 168)";
    for (const [v, was] of [["rentab", ".stk .muted (styles.js:3337)"], ["ln", ".ln-card-tag (styles.js:2888)"], ["todosall", ".datum-feld.leer .datum-anzeige (styles.js:5060)"]]) {
      await h.menue(p, v); await warten(2200);
      const r = await p.evaluate(cssSonde);
      const f = r.kontrast.filter((x) => x.farbe === slate2);
      urteil("PR-gf-f-03", f.length === 0, `${v} : ${f.length} textes en slate2 sous 4,5:1 — ${was}${f.length ? " : " + f.slice(0, 3).map((x) => `« ${x.t} » ${x.k}:1 (${x.px} px)`).join(" · ") : ""}`);
    }
  }
} catch (e) { console.error("BANK KAPUTT", e); await h.schluss(); return __fin(2); }
await h.schluss();
const rot = [...new Set(ergebnis.filter((e) => !e.gruen).map((e) => e.id))];
console.log(rot.length ? `ROUGE : ${rot.join(", ")}` : "TOUT VERT");
return __fin(rot.length ? 1 : 0);
  } catch (e) { if (e && e.__sortie != null) return { code: e.__sortie }; throw e; }
  return { code: 0 };
}
