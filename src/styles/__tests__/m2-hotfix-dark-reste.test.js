// ============================================================
//  12.11.2026 · HOTFIX DU PROPRIÉTAIRE « le darkmode est à corriger » — LE RESTE (hors LnPostfach, lot smart-f4).
//
//  Audit statique de la feuille complète sur la prod 34 (c502a3e5b3) : des surfaces gardaient un fond CLAIR en
//  dur (palette claire : #F8EFD8, #EEEAE1, #E6F1EA, #fff…) sous un texte qui suit le thème — clair sur clair en
//  sombre — ou un texte SOMBRE en dur (#1C2027, #8E2A2A) sur une surface qui suit le thème — sombre sur sombre.
//  Le remède vit dans la feuille sombre de la maison (styles/dunkel.js) : UNIQUEMENT sous [data-theme=dark],
//  UNIQUEMENT des jetons ; le thème clair ne change pas d'un pixel.
// ============================================================
import { describe, it, expect } from "vitest";
import { DUNKEL_CSS } from "../dunkel.js";
import { REFONTE_SZENE_CSS } from "../refonte/szene.js";

const ohneKommentar = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "");
const regeln = [...ohneKommentar(DUNKEL_CSS).matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({ sels: m[1].split(",").map((s) => s.replace(/\s+/g, " ").trim()), body: m[2] }));
const nurJeton = (v) => /var\(--/.test(v) && !/#[0-9a-f]{3,8}\b|\bwhite\b|rgba?\(/i.test(v.replace(/var\([^)]*\)/g, ""));
function wert(sel, prop) {
  let w = null;
  for (const r of regeln) if (r.sels.includes(`[data-theme=dark] ${sel}`)) {
    const re = prop === "bg" ? /(?:^|;)\s*background(?:-color)?\s*:\s*([^;]+)/ : /(?:^|;)\s*color\s*:\s*([^;]+)/;
    const m = re.exec(r.body); if (m) w = m[1].trim();
  }
  return w;
}

// fond clair en dur → surface du thème
const FOND = [".hinweis-row", ".addr-row", ".kmauto", ".wm-fn", ".stk .st-warnhint", ".pj-warn", ".kauf-info:hover", ".kauf-info:focus-visible",
  ".wm-dup-zurueck", ".wm-spur.s-S", ".wm-band-tag.wm-zl-deckung", ".sd-zahl", ".kfs-umweg.miss", ".ma-mat-history-row>span.raus",
  ".wax-tag.sent", ".wax-sentchip", ".conf-badge", ".kfs-dot.done i", ".rg-vs", ".dok-zahl.voll", ".wm-spur.s-F", ".ma-mat-history-row>span.rein",
  ".mcell.tot", ".sumcol", ".lm-row:hover td", ".kf-ocr.laeuft", "button.ki-reset", ".prog-card", ".mat-pruef-foto", "tr.klickbar:hover>td",
  ".dz-vorschau-bild", ".dz-vorschau-pdf", ".dok-zahl", ".dka-frei", ".dka-zeile-leer td", ".wm-zl-neu",
  ".k2-detail", ".kf-ocr", ".wm-band-tag.wm-zl-rund", ".ma-mat-card-icon",
  ".antr-btns button", ".mp button", ".kf-abzug", ".ed-in"];
// texte sombre en dur → encre du thème
const TEXT = [".hinweis-in", ".fl-h", ".verf-day.vx .vd-s", ".kf-saldo.neg .kf-saldo-v", ".kf-bew-g", ".kf-tuev-weg", ".rg-vs b", ".kanal-b-von",
  "td.red", "td.red b", ".kf-pruef-vs.weicht .kf-pruef-mitte", ".kf-recap-sum .rot", ".kf-recap-sum .rot b", ".st-banner-b", ".st-banner-b b", ".prog-v",
  ".ma-mat-handover-info>b", ".wax-tagst.st-abgelehnt", ".uk-beendete[open]>summary", ".dok-abschnitt-h h4", ".dok-objekt.e2 h4", ".iv-roh",
  ".ckl-akt-btn", ".kst-verboten", ".dka-sign-wer", ".dup-frage", ".ueb-stand.ab",
  ".wm-zl-soll", ".urlaubsentgelt-wahl>b", ".mp button", ".edp-del"];
// paires pastel + texte sombre en dur → les deux en jetons
const PAAR = [".kf-ocr.warn", ".kf-pruef-abw", ".pj-warn.ueber", ".gf-refus", ".bei-fehler", ".rg-man", ".dok-blatt table.tbl tfoot td",
  ".wm-kopie", ".wm-spur.s-T", ".wa-msg"];

describe("hotfix dark (reste) · chaque surface relevée suit le thème sombre, par jeton", () => {
  it("① fonds clairs en dur : un fond de jeton sous [data-theme=dark]", () => {
    const fehlt = FOND.concat(PAAR).filter((s) => { const w = wert(s, "bg"); return !w || !nurJeton(w); });
    expect(fehlt, fehlt.join("\n")).toEqual([]);
  });
  it("② textes sombres en dur : une encre de jeton sous [data-theme=dark]", () => {
    const fehlt = TEXT.concat(PAAR).filter((s) => { const w = wert(s, "color"); return !w || !nurJeton(w); });
    expect(fehlt, fehlt.join("\n")).toEqual([]);
  });
  it("③ le thème clair ne change pas : chaque règle de dunkel.js est sous [data-theme=dark], sans couleur en dur", () => {
    const fautes = [];
    for (const r of regeln) {
      if (!r.sels.every((s) => s.startsWith("[data-theme=dark]"))) fautes.push("hors sombre : " + r.sels.join(","));
      for (const d of r.body.split(";")) { const m = /^\s*(background(?:-color)?|color|border-color)\s*:\s*(.+)$/.exec(d); if (m && !nurJeton(m[2]) && !/^(none|transparent|inherit|currentColor)$/i.test(m[2].trim())) fautes.push(`${r.sels[0]} ${m[1]}:${m[2]}`); }
    }
    expect(fautes, fautes.join("\n")).toEqual([]);
  });
  it("⑤ ce bloc ne pose rien sur LnwBearbeiten ni .ln-abl ni .lnwv (bloc de smart-f4)", () => {
    const a = DUNKEL_CSS.lastIndexOf("/*", DUNKEL_CSS.indexOf("HOTFIX DU PROPRIÉTAIRE")), b = DUNKEL_CSS.indexOf("/* ---- fin HOTFIX DARK (reste)");
    expect(a).toBeGreaterThan(-1);
    expect(DUNKEL_CSS.slice(a, b).replace(/\/\*[\s\S]*?\*\//g, "")).not.toMatch(/\.lnwb|\.ln-abl|\.lnwv|\.lnp/);
  });
  it("④ LnPostfach reste au lot smart-f4 : hors de son bloc (« HOTFIX 12.11.2026 (M2) — Leistungsnachweis-Postfach »), aucune règle .lnp de plus que celles d'avant (lnp-uebergang, lnp-zahl)", () => {
    const f4 = DUNKEL_CSS.indexOf("/* HOTFIX 12.11.2026 (M2) — Leistungsnachweis-Postfach");
    const ohneF4 = f4 < 0 ? DUNKEL_CSS : DUNKEL_CSS.slice(0, f4);   // le bloc de smart-f4 est le dernier de la feuille
    const sels = [...ohneF4.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([^{}]+)\{/g)].flatMap((m) => m[1].split(",").map((s) => s.replace(/\s+/g, " ").trim()));
    expect([...new Set(sels.filter((s) => /\.lnp/.test(s)))].sort()).toEqual(["[data-theme=dark] .lnp-uebergang", "[data-theme=dark] .lnp-zahl", "[data-theme=dark] .lnp-zahl b"]);
  });
  it("⑦ wm-tag-knopf (et .we) reste au 35 : un fond sombre sans son texte donnait 1,05:1 (chef-preuves, 375 /plan)", () => {
    const a = DUNKEL_CSS.lastIndexOf("/*", DUNKEL_CSS.indexOf("HOTFIX DU PROPRIÉTAIRE")), b = DUNKEL_CSS.indexOf("/* ---- fin HOTFIX DARK (reste)");
    expect(DUNKEL_CSS.slice(a, b).replace(/\/\*[\s\S]*?\*\//g, "")).not.toMatch(/wm-tag-knopf/);
  });
  it("⑥ le sous-titre du Bereich actif (fond or --rf-gold) prend l'encre nuit, pas --nacht-dunst (1,31:1 mesuré) ; la rangée du téléphone, sans fond, garde un gris du thème", () => {
    const t = REFONTE_SZENE_CSS.replace(/\/\*[\s\S]*?\*\//g, "");
    expect(t).toMatch(/\$?\{?[^{}]*mod-kopf\+\.mod-bereiche \.mod-bereich\.an \.mod-bereich-unter\{color:var\(--rf-nacht\)\}/);
    expect(t).toMatch(/\.mod-bereiche:not\(\.mod-kopf\+\.mod-bereiche\) \.mod-bereich\.an \.mod-bereich-unter\{color:var\(--rf-nacht\)\}/);
    expect(t).toMatch(/\.mod-bereich\.an \.mod-bereich-unter\{color:var\(--tx-muted\)\}/);
  });
});
