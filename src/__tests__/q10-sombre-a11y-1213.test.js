// ============================================================
//  Q10 (13.12.2026) · MODE SOMBRE ET ACCESSIBILITÉ — LE BANC-GARDE.
//
//  Ce que le lot Q10 a mesuré au navigateur (Chromium, 62 vues du bureau et
//  8 onglets de la MA, clair et sombre, 2560 / 1920 / 1440 / 390 px ; rapport
//  docs/z1-rapports/q10-sombre-a11y-1213.md) et corrigé, tenu ici SANS
//  navigateur, sur le code :
//
//   ① CONTRASTE (WCAG AA, 4,5:1 texte courant) — une jauge écrite ici
//     (luminance relative de WCAG 2.x), appliquée aux jetons réellement posés :
//     · la barre latérale est un navy dans les DEUX thèmes : « Nach Nutzung
//       ordnen » et « nicht gemessen » lisaient --tx-muted (encre de thème
//       CLAIR, 2,6:1 sur le navy) → --coque-tinte-2 ;
//     · la tuile active de Leistungsnachweise (« Zuordnung ») : titre --tinte
//       sur --navy en clair, 1,07:1 → --nacht-elfenbein ;
//     · Team (bureau), liste des chats : initiales BLANCHES sur un disque
//       pastel (couleur + 22 % de blanc), 2,0 à 3,3:1 → --kp-nuit.
//   ② NOM ACCESSIBLE — un cliquet : les boutons dont tout le contenu est une
//     icône ({I.xxx}) ou un glyphe (➤, ×, 🗑 …) sans aria-label / title /
//     aria-labelledby. Le relevé d'aujourd'hui est figé (BEKANNT) : un NOUVEAU
//     bouton muet rougit ; un bouton réparé doit sortir de la liste.
//   ③ MONITEUR 2560 — les deux règles de largeur posées (Kosten › Verpflegung,
//     MA › Anträge) sont présentes et bornées à leur écran.
//
//  TÉMOINS : chaque jauge est d'abord passée sur l'ANCIENNE valeur, qui doit
//  échouer — une jauge qui ne sait pas rougir ne garde rien.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { css } from "../styles.js";
import { C } from "../styles/tokens.js";
import { LN_MODUL_CSS } from "../styles/lnModul.js";
import { MA_PREMIUM_CSS } from "../styles/maPremium.js";
import { REFONTE_PERSONAL_CSS } from "../styles/refonte/personal.js";

const ROOT = process.cwd();
const lies = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");

// ---------- ① la jauge ----------
const hex = (h) => { const s = h.replace("#", ""); const t = s.length === 3 ? s.split("").map((c) => c + c).join("") : s; return [0, 2, 4].map((i) => parseInt(t.slice(i, i + 2), 16)); };
const lum = (rgb) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; const [r, g, b] = rgb.map(f); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const kontrast = (a, b) => { const [x, y] = [lum(typeof a === "string" ? hex(a) : a), lum(typeof b === "string" ? hex(b) : b)]; return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const mischen = (a, b, anteilA) => { const [x, y] = [hex(a), hex(b)]; return x.map((v, i) => v * anteilA + y[i] * (1 - anteilA)); };
const AA = 4.5;

/** Les trois arrêts du dégradé --navy (.side, tuile active), lus dans la feuille. */
const NAVY = (() => { const m = /--navy:linear-gradient\(135deg,(#[0-9A-Fa-f]{6}) 0%,(#[0-9A-Fa-f]{6}) 60%,(#[0-9A-Fa-f]{6}) 100%\)/.exec(css); return m ? m.slice(1) : null; })();
const sansCommentaires = (t) => t.replace(/\/\*[\s\S]*?\*\//g, "");

describe("Q10 ① — la jauge de contraste elle-même", () => {
  it("rend les valeurs de référence de WCAG (noir/blanc 21:1, gris #767676 sur blanc 4,54:1)", () => {
    expect(kontrast("#000000", "#FFFFFF")).toBeCloseTo(21, 1);
    expect(kontrast("#767676", "#FFFFFF")).toBeCloseTo(4.54, 1);
    expect(kontrast("#777777", "#FFFFFF")).toBeLessThan(AA);
  });
  it("le dégradé --navy se lit bien dans la feuille (trois arrêts)", () => {
    expect(NAVY).toEqual(["#101722", "#1B2740", "#233350"]);
  });
});

describe("Q10 ① — la barre latérale (navy dans les deux thèmes)", () => {
  const bloc = sansCommentaires(css);
  it("« Nach Nutzung ordnen » et « nicht gemessen » lisent l'encre de la COQUE, plus --tx-muted", () => {
    expect(bloc).toMatch(/\.side-ordnung-b\{[^}]*color:var\(--coque-tinte-2\)/);
    expect(bloc).toMatch(/\.side-ordnung-h\{[^}]*color:var\(--coque-tinte-2\)/);
    expect(bloc).not.toMatch(/\.side-ordnung-[bh]\{[^}]*color:var\(--tx-muted\)/);
    expect(bloc).toContain(`--coque-tinte-2:${C.slate2}`);
  });
  it("--coque-tinte-2 tient 4,5:1 sur chacun des trois arrêts du navy", () => {
    for (const s of NAVY) expect(kontrast(C.slate2, s), `${C.slate2} sur ${s}`).toBeGreaterThanOrEqual(AA);
  });
  it("TÉMOIN : l'ancienne encre (--tx-muted du thème clair, C.slate) échoue sur le navy", () => {
    for (const s of NAVY) expect(kontrast(C.slate, s), `${C.slate} sur ${s}`).toBeLessThan(AA);
  });
});

describe("Q10 ① — Leistungsnachweise : le titre de la tuile ACTIVE", () => {
  const PREFIX = '.shell .content .ln-mgmt.ln-mgmt.ln-mgmt.rf-ln.rf-ln[data-anker="ln"] ';
  const allgemein = LN_MODUL_CSS.indexOf(PREFIX + ".ln-card:not(.mod-bereich) .ln-card-t{");
  const aktiv = LN_MODUL_CSS.indexOf(PREFIX + ".ln-card.ln-bereich.an:not(.mod-bereich) .ln-card-t{color:var(--nacht-elfenbein)}");
  it("la règle de la tuile active existe, avec une spécificité AU MOINS égale, et vient APRÈS la règle générale", () => {
    expect(allgemein).toBeGreaterThan(-1);
    expect(aktiv).toBeGreaterThan(allgemein);
  });
  it("--nacht-elfenbein tient 4,5:1 sur le navy de la tuile active", () => {
    const elfenbein = /--nacht-elfenbein:(#[0-9A-Fa-f]{6})/.exec(css)[1];
    for (const s of NAVY) expect(kontrast(elfenbein, s)).toBeGreaterThanOrEqual(AA);
  });
  it("TÉMOIN : l'encre d'avant (--tinte du clair, C.ink) sur le navy reste sous 1,5:1", () => {
    for (const s of NAVY) expect(kontrast(C.ink, s)).toBeLessThan(1.5);
  });
});

describe("Q10 ① — Team (bureau) : les initiales des disques de la liste des chats", () => {
  const KOMM = lies("src/modules/dispoteam/komm/kommRahmen.css");
  const AV = Array.from({ length: 12 }, (_, i) => C["teamAv" + i]);
  // Le disque : dégradé de (couleur 78 % + blanc 22 %) vers la couleur pleine ; l'initiale est au CENTRE.
  const mitte = (c) => { const hell = mischen(c, "#FFFFFF", 0.78); const voll = hex(c); return hell.map((v, i) => (v + voll[i]) / 2); };
  it("la règle est posée, avec l'encre de nuit de la maison", () => {
    expect(KOMM).toContain("#komm-maquette.teamapp #clist .row .av{color:var(--kp-nuit)}");
    expect(KOMM).toMatch(/--kp-nuit:var\(--tm-nacht\)/);
  });
  it("au centre du disque, l'encre de nuit (C.shell) tient 4,5:1 sur les douze couleurs de la palette", () => {
    expect(AV.every(Boolean)).toBe(true);
    for (const c of AV) expect(kontrast(C.shell, mitte(c)), `initiale sur ${c}`).toBeGreaterThanOrEqual(AA);
  });
  it("TÉMOIN : le blanc d'avant échoue sur la majorité de la palette (et sur toutes, au moins sous 4,5 pour 9 sur 12)", () => {
    const unter = AV.filter((c) => kontrast("#FFFFFF", mitte(c)) < AA);
    expect(unter.length).toBeGreaterThanOrEqual(9);
  });
});

describe("Q10 ① — MA › Team (clair) : la pastille « ⤢ Vollbild » (en-tête du fil et colonne de gauche)", () => {
  // La coque src/styles/ma-app.js est GÉNÉRÉE (mq2-generator-regen) : la correction vit dans la feuille de contraste
  // de Team, écrite à la main, jetons MA seuls (team-ma-jetons).
  const T = lies("src/modules/maTeamB1/team-kontrast-1111.css");
  const ma = JSON.parse(lies("src/modules/maTeamB1/werkzeug/ma-jetons-werte.json"));
  // Mesuré au navigateur (13.12) : en-tête du fil #FBF9F5, --akzent de la MA #B0893C ; pastille = or à 16 % (repos)
  // et 30 % (pressée) par-dessus.
  const kopf = "#FBF9F5", gold = "#B0893C";
  const flaeche = (anteil) => mischen(gold, kopf, anteil);
  const rgb = (n) => ma[n].hell.slice(0, 3);
  const neu = rgb("--mx-gold-tief").map((v, i) => v * 0.7 + rgb("--tinte")[i] * 0.3);
  it("la règle est posée, en clair seulement, sur les deux pastilles (la pressée de la colonne exceptée : nuit)", () => {
    expect(T).toContain('html:not([data-theme="dark"]) .maapp :is(.mx-team-leiste>.mx-team-voll:not([aria-pressed="true"]),.mx-ch-h>.mx-team-voll){color:color-mix(in srgb,var(--mx-gold-tief) 70%,var(--tinte))}');
    expect(lies("src/styles/ma-app.js")).not.toContain("Q10");
  });
  it("l'or foncé tient 4,5:1 au repos et pressée ; TÉMOIN : --mx-gold-tief seul (d'avant) échoue pressée", () => {
    for (const a of [0.16, 0.3]) expect(kontrast(neu, flaeche(a)), `or à ${a * 100} %`).toBeGreaterThanOrEqual(AA);
    expect(kontrast(rgb("--mx-gold-tief"), flaeche(0.3))).toBeLessThan(AA);
  });
});

// ---------- ② le cliquet ARIA ----------
function jsxDateien(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === "__tests__" || e.name === "node_modules" ? [] : jsxDateien(f);
    return e.name.endsWith(".jsx") ? [f] : [];
  });
}
/** Les <button> dont le contenu est une icône seule ({I.x}, {ICON}, <LinienIcon …/>) ou un glyphe sans lettre
 *  ni chiffre, et qui ne portent ni aria-label, ni title, ni aria-labelledby (ni {...props} à l'aveugle). */
export function stummeKnoepfe(src) {
  const out = [];
  let i = 0;
  while ((i = src.indexOf("<button", i)) !== -1) {
    const nach = src[i + 7];
    if (nach !== " " && nach !== "\n" && nach !== ">") { i += 7; continue; }
    let j = i + 7, tiefe = 0, quote = null;
    for (; j < src.length; j++) {
      const ch = src[j];
      if (quote) { if (ch === quote && src[j - 1] !== "\\") quote = null; continue; }
      if (ch === '"' || ch === "'" || ch === "`") { if (tiefe > 0 || ch === '"') quote = ch; continue; }
      if (ch === "{") tiefe++; else if (ch === "}") tiefe--; else if (ch === ">" && tiefe === 0) break;
    }
    const attrs = src.slice(i + 7, j);
    if (attrs.endsWith("/")) { i = j; continue; }
    const ende = src.indexOf("</button>", j);
    if (ende === -1) break;
    const inhalt = src.slice(j + 1, ende).trim();
    i = ende;
    if (/aria-label|aria-labelledby|\btitle=|\{\.\.\./.test(attrs)) continue;
    const ikone = /^\{I\.[A-Za-z]+\}$/.test(inhalt) || /^<(LinienIcon|Ic|Icon)\b[^>]*\/>$/.test(inhalt);
    const glyphe = !/[<{]/.test(inhalt) && inhalt.length > 0 && !/[\p{L}\p{N}]/u.test(inhalt);
    const glypheAusdruck = /^\{\s*["'][^"'\p{L}\p{N}]{1,3}["']\s*\}$/u.test(inhalt);
    if (ikone || glyphe || glypheAusdruck) out.push(inhalt.slice(0, 24));
  }
  return out;
}
/** Le relevé du 13.12 (après Q10), fichier → nombre. Un fichier qui SORT de la liste ou y baisse : le banc
 *  demande de baisser le chiffre ici. Un fichier qui y ENTRE ou y monte : un bouton muet de plus, rouge. */
const BEKANNT = JSON.parse(lies("src/__tests__/q10-sombre-a11y-1213.bekannt.json"));

describe("Q10 ② — boutons à icône seule : un nom accessible (cliquet)", () => {
  it("TÉMOIN : le détecteur trouve un bouton muet et laisse passer un bouton nommé", () => {
    expect(stummeKnoepfe('<button className="btn-prim sendbtn" onClick={send}>{I.send}</button>')).toHaveLength(1);
    expect(stummeKnoepfe('<button className="edp-del" onClick={() => a > b && x()}>×</button>')).toHaveLength(1);
    expect(stummeKnoepfe('<button onClick={f}>{"➤"}</button>')).toHaveLength(1);
    expect(stummeKnoepfe('<button className="btn-prim sendbtn" aria-label={tt("Senden")} onClick={send}>{I.send}</button>')).toHaveLength(0);
    expect(stummeKnoepfe('<button title="Schließen" onClick={f}>×</button>')).toHaveLength(0);
    expect(stummeKnoepfe('<button onClick={f}>{tt("Speichern")}</button>')).toHaveLength(0);
    expect(stummeKnoepfe('<button onClick={f}>＋ Neu</button>')).toHaveLength(0);
  });
  it("le fil MA (MaChatSchichten) : le bouton d'envoi « ➤ » est nommé", () => {
    const s = lies("src/modules/chat/components/MaChatSchichten.jsx");
    expect(s).toContain('<button className="btn-prim sendbtn" aria-label={tt("Senden")} title={tt("Senden")}');
    expect(stummeKnoepfe(s)).toHaveLength(0);
  });
  it("aucun bouton muet de plus que le relevé figé (BEKANNT), fichier par fichier", () => {
    const jetzt = {};
    for (const f of jsxDateien(path.join(ROOT, "src"))) {
      const n = stummeKnoepfe(fs.readFileSync(f, "utf8")).length;
      if (n) jetzt[path.relative(ROOT, f).split(path.sep).join("/")] = n;
    }
    const neu = Object.entries(jetzt).filter(([f, n]) => n > (BEKANNT[f] || 0)).map(([f, n]) => `${f} : ${n} (relevé : ${BEKANNT[f] || 0})`);
    expect(neu, "bouton(s) à icône seule SANS nom accessible (aria-label ou title)").toEqual([]);
    const besser = Object.entries(BEKANNT).filter(([f, n]) => (jetzt[f] || 0) < n).map(([f, n]) => `${f} : ${jetzt[f] || 0} (relevé : ${n})`);
    expect(besser, "réparé : baisser le relevé dans q10-sombre-a11y-1213.bekannt.json").toEqual([]);
  });
});

// ---------- ③ le moniteur du bureau ----------
describe("Q10 ③ — moniteur 2560 : les deux écrans élargis, et seulement eux", () => {
  it("Kosten › Verpflegung je Baustelle : toute la ligne, chantiers en colonnes (une seule sous 340 px)", () => {
    expect(REFONTE_PERSONAL_CSS).toContain(".rf-personal-kosten .kf-liste>.kf-item:has(>.kos-vpf-liste){grid-column:1/-1}");
    expect(REFONTE_PERSONAL_CSS).toContain(".rf-personal-kosten .kos-vpf-liste{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,340px),1fr))");
    expect(REFONTE_PERSONAL_CSS, "sans elle, « .kf-liste>:not(.kf-item){grid-column:1/-1} » remet chaque chantier sur toute la ligne").toContain(".rf-personal-kosten .kos-vpf-liste>.kos-vpf-z{grid-column:auto}");
  });
  it("MA › Anträge : dès 1800 px seulement, toute la largeur, tuiles 3 × 3 et liste à droite", () => {
    const m = /@media \(min-width:1800px\)\{([\s\S]*?)\n\}/.exec(MA_PREMIUM_CSS);
    expect(m).not.toBeNull();
    expect(m[1]).toContain('.maapp .macontent:has(>[data-anker="ma-antr"]){max-width:none}');
    expect(m[1]).toContain('[data-anker="ma-antr"]>.antr-btns.four{grid-template-columns:repeat(3,minmax(0,1fr))}');
    // Hors de la requête média : pas une ligne neuve sur ma-antr (390, 1440 inchangés).
    expect(MA_PREMIUM_CSS.replace(m[0], "")).not.toContain('[data-anker="ma-antr"]');
  });
  it("la clé interdite ui:responsive_gesamt n'est lue par aucune de ces règles", () => {
    for (const t of [REFONTE_PERSONAL_CSS, MA_PREMIUM_CSS, LN_MODUL_CSS]) expect(t).not.toContain("responsive_gesamt");
  });
});
