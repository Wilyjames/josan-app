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
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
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

// sRGB ↔ OKLab (Björn Ottosson), pour rejouer `oklch(from var(--tm-av-i) L c h)` de kommRubriken.css.
const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
const delin = (v) => 255 * Math.min(1, Math.max(0, v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055));
const zuOklab = (rgb) => { const [r, g, b] = rgb.map(lin); const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b); return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s]; };
const ausOklab = ([L, a, b]) => { const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3; return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s].map(delin); };
const mitL = (hexFarbe, L) => { const [, a, b] = zuOklab(hex(hexFarbe)); return ausOklab([L, a, b]); };

describe("Q10 ① — Team (bureau, clair) : les mini-avatars « Jetzt online »", () => {
  const KOMM = lies("src/modules/dispoteam/komm/kommRahmen.css");
  const RUB = lies("src/modules/dispoteam/komm/kommRubriken.css");
  const NACHT = C.shell; // --tm-nacht
  // De jour, --ab vaut --km-av-i = oklch(from var(--tm-av-i) L c h) (kommRubriken.css) ; on relit les douze L.
  const L = Array.from({ length: 12 }, (_, i) => { const m = new RegExp(`--km-av-${i}:oklch\\(from var\\(--tm-av-${i}\\) ([0-9.]+) c h\\)`).exec(RUB); return m ? Number(m[1]) : null; });
  const ab = L.map((l, i) => mitL(C["teamAv" + i], l));
  const mix = (a, b, p) => a.map((v, i) => v * p + b[i] * (1 - p));
  it("la règle est posée : un voile de nuit (90 % → 76 %) remplace l'éclaircissement vers le blanc", () => {
    expect(KOMM).toContain("background:linear-gradient(145deg,color-mix(in srgb,var(--ab,var(--akzent)) 90%,var(--tm-nacht)),color-mix(in srgb,var(--ab,var(--akzent)) 76%,var(--tm-nacht)));");
    expect(L.every((l) => l !== null && l <= 0.6), "les douze --km-av-* du jour sont relus").toBe(true);
  });
  it("l'initiale blanche tient 4,5:1 au centre du disque (83 %) sur les douze couleurs du jour", () => {
    for (const [i, c] of ab.entries()) expect(kontrast([255, 255, 255], mix(c, hex(NACHT), 0.83)), `--km-av-${i}`).toBeGreaterThanOrEqual(AA);
  });
  it("TÉMOIN : l'ancien disque (couleur éclaircie vers le blanc, ~93 % au centre) échoue sur la plupart", () => {
    const alt = ab.filter((c) => kontrast([255, 255, 255], mix(c, [255, 255, 255], 0.93)) < AA);
    expect(alt.length).toBeGreaterThanOrEqual(8);
  });
});

describe("Q10 ① — MA › Team (clair) : « 4 überfällig » (décision Z1 : même teinte, plus sombre)", () => {
  const T = lies("src/modules/maTeamB1/team-kontrast-1111.css");
  const ma = JSON.parse(lies("src/modules/maTeamB1/werkzeug/ma-jetons-werte.json"));
  const rot = C.teamRot, fond = "#F7E9E7"; // --st-gefahr de jour sous .mx-team (team.png) ; --st-gefahr-fl mesuré
  const tinte = "#1A2738"; // --tinte de la MA, lu au navigateur (le relevé JSON donne #1C2027, à peine plus clair)
  const neu = mischen(rot, tinte, 0.82);
  it("la règle est posée, en clair, jetons MA seuls (--st-gefahr, --tinte)", () => {
    expect(T).toContain('html:not([data-theme="dark"]) .maapp .mx-team-ueber{color:color-mix(in srgb,var(--st-gefahr) 82%,var(--tinte))}');
    expect(ma["--tinte"]).toBeTruthy();
  });
  it("≥ 4,5:1 avec l'encre lue et avec celle du relevé ; la teinte reste celle de l'image (rouge, écart < 6°)", () => {
    expect(kontrast(neu, fond)).toBeGreaterThanOrEqual(AA);
    expect(kontrast(mischen(rot, "#1C2027", 0.82), fond)).toBeGreaterThanOrEqual(AA);
    const hue = (c) => { const [, a, b] = zuOklab(c); return (Math.atan2(b, a) * 180) / Math.PI; };
    expect(Math.abs(hue(neu) - hue(hex(rot)))).toBeLessThan(6);
  });
  it("TÉMOIN : le rouge vif de l'image seul échoue (3,87:1)", () => {
    expect(kontrast(rot, fond)).toBeLessThan(AA);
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
    // R1a 20.12 (ordre n°66) : la paie est exclue PAR LE NOM (/lohn/i), jamais lue : son relevé figé n'est pas comparé, mais il est COMPTÉ (1 fichier).
    const paieBekannt = Object.keys(BEKANNT).filter((f) => /lohn/i.test(f));
    expect(paieBekannt, "paie exclue par le nom : le relevé figé en porte exactement 1").toHaveLength(1);
    const besser = Object.entries(BEKANNT).filter(([f]) => !/lohn/i.test(f)).filter(([f, n]) => (jetzt[f] || 0) < n).map(([f, n]) => `${f} : ${jetzt[f] || 0} (relevé : ${n})`);
    expect(besser,"réparé : baisser le relevé dans q10-sombre-a11y-1213.bekannt.json").toEqual([]);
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
  it("Mein Konto : dès 1800 px seulement, les cartes en colonnes (640 px), la barre des rubriques sur toute la largeur", () => {
    const V = lies("src/styles/refonte/verwaltung.js");
    const m = /@media \(min-width:1800px\)\{\n\.konto-schirm\.rf-verwaltung-konto\{column-width:640px;column-gap:var\(--sp-5\)\}\n([\s\S]*?)\n\}/.exec(V);
    expect(m).not.toBeNull();
    expect(m[1]).toContain(".konto-schirm.rf-verwaltung-konto>.zentrale{column-span:all}");
    expect(m[1]).toContain(".konto-schirm.rf-verwaltung-konto>.sec{break-inside:avoid;");
    expect(V.replace(m[0], "")).not.toContain("column-width");
  });
  it("la clé interdite ui:responsive_gesamt n'est lue par aucune de ces règles", () => {
    for (const t of [REFONTE_PERSONAL_CSS, MA_PREMIUM_CSS, LN_MODUL_CSS]) expect(t).not.toContain("responsive_gesamt");
  });
});

// ---------- ④ écrans neufs de la fusion 095a96c556 (+ HF2, HF5, MESURE), relus en sombre/clair 390-2560 ----------
// Les valeurs du thème sombre sont celles écrites en dur dans la feuille (le clair passe par C).
const SRC = lies("src/styles.js");
const dunkel = (name) => { const m = new RegExp(`--${name}:(#[0-9A-Fa-f]{6});`).exec(SRC); return m && m[1]; };
const AKZENT_TINTE = /--akzent-tinte:(#[0-9A-Fa-f]{6});/.exec(SRC)[1];

describe("Q10 ④ — Regler/Leitstand : la marque « Engpass » (zpl-marke gefahr)", () => {
  const STIL = lies("src/modules/zwillingRegler/premium/leitstandStil.js");
  it("l'encre de la marque suit la carte (--tbd-card), plus un blanc fixe", () => {
    expect(STIL).toContain(".zpl-marke[data-ton=gefahr]{background:var(--tbd-gefahr);border-color:transparent;color:var(--tbd-card,#fff)}");
  });
  it("tient 4,5:1 dans les deux thèmes (sombre : carte sur rouge clair ; clair : blanc sur rouge)", () => {
    expect(kontrast(dunkel("flaeche"), dunkel("st-gefahr"))).toBeGreaterThanOrEqual(AA);
    expect(kontrast(C.card, C.red)).toBeGreaterThanOrEqual(AA);
  });
  it("TÉMOIN : le blanc d'avant sur le rouge clair du sombre reste sous 3:1", () => {
    expect(kontrast("#FFFFFF", dunkel("st-gefahr"))).toBeLessThan(3);
  });
});

describe("Q10 ④ — Planungs-Assistent : l'onglet actif en sombre", () => {
  it("la règle est posée sur la ligne de .w4a-seg (aucune ligne ajoutée à styles.js)", () => {
    expect(SRC).toMatch(/^\.w4a-seg\{margin-bottom:0\}\[data-theme="dark"\] \.w4a-seg \.chip-pick\.on\{color:var\(--nacht-elfenbein\)\}/m);
  });
  it("--nacht-elfenbein tient 4,5:1 sur les trois arrêts du navy de .seg button.on", () => {
    for (const stop of NAVY) expect(kontrast("#F6F0E0", stop)).toBeGreaterThanOrEqual(AA);
  });
  it("TÉMOIN : l'encre sombre de .chip-pick.on (#1a1206) sur le navy reste sous 1,5:1", () => {
    for (const stop of NAVY) expect(kontrast("#1a1206", stop)).toBeLessThan(1.5);
  });
});

describe("Q10 ④ — Tagesberichte Team : le bouton principal or (« Auftrag senden ») en sombre", () => {
  const NETZ = lies("src/styles/refonte/tagesberichtNetz.js");
  it("la règle d'encre est posée dans la refonte (tagesbericht.js reste à l'octet avant son bloc premium)", () => {
    expect(NETZ).toContain("[data-theme=dark] .tb-modul[data-design] .tb-knopf.tb-knopf-prim.tb-knopf-prim{color:var(--akzent-tinte)}");
    // la règle qu'elle corrige est toujours là, inchangée (0,5,0) : la nôtre doit la battre (0,6,0)
    expect(lies("src/styles/tagesbericht.js")).toContain(".tb-knopf-prim{border-color:var(--tbd-or);background:var(--tbd-or);color:var(--tbd-ink);font-weight:700}");
  });
  it("--akzent-tinte tient 4,5:1 sur l'or des deux thèmes", () => {
    expect(kontrast(AKZENT_TINTE, C.prim)).toBeGreaterThanOrEqual(AA);
    expect(kontrast(AKZENT_TINTE, C.primSoft)).toBeGreaterThanOrEqual(AA);
  });
  it("TÉMOIN : --tbd-ink du sombre (--tinte) sur l'or reste sous 2:1", () => {
    expect(kontrast(dunkel("tinte"), C.primSoft)).toBeLessThan(2);
  });
});

describe("Q10 ④ — Regler › Fristen à 1440 : la colonne de droite", () => {
  it("le héros de la colonne de droite s'empile (titre au-dessus du chiffre), comme Autonomie/Übersicht", () => {
    const S = lies("src/modules/zwillingRegler/reglerPremium/stil.js");
    expect(S).toContain("@container zpl (min-width:1000px){.zrv-fristen-raster>.zpl-held{grid-template-columns:minmax(0,1fr);align-items:start;gap:var(--tbd-s4)}");
  });
});

describe("Q10 ④ — MA « Anträge & Belege » : la tuile Krankmeldung", () => {
  it("le mot se coupe comme « Leistungs­nachweis » (trait d'union conditionnel), plus de débordement à 1440", () => {
    const J = lies("src/modules/ma-einreichen/MaC2Einreichen.jsx");
    expect(J).toContain("<b>Krank&shy;meldung</b>");
    expect(J).toContain("<b>Leistungs&shy;nachweis</b>");
  });
});

describe("Q10 ④ — Team › Anforderungen (clair) : puces de filtre et gris de la liste", () => {
  const K = lies("src/modules/dispoteam/komm/kommRahmen.css");
  it("les gris de la liste prennent --w1-leise (l'encre de la liste des chats), puce active / rouge / Frist urgente exclues", () => {
    expect(K).toContain('#komm-maquette#komm-maquette#komm-maquette.teamapp :is(.dt-chip:not([aria-pressed="true"]),.dt-anf-text small:not([data-ton]),.dt-anf-frist:not(.u),.dt-anf-erledigt summary,.dt-anforderungen .dt-keine){color:var(--w1-leise)}');
    expect(K).toContain("#komm-maquette.teamapp{--w1-leise:#5a6a74}");
  });
  it("--w1-leise tient 4,5:1 sur le fond de la liste (#f6f4ee) et sur la Frist (#f3f4f4)", () => {
    expect(kontrast("#5a6a74", "#f6f4ee")).toBeGreaterThanOrEqual(AA);
    expect(kontrast("#5a6a74", "#f3f4f4")).toBeGreaterThanOrEqual(AA);
  });
  it("TÉMOIN : --wa-meta (#667781) d'avant sur #f6f4ee reste sous 4,5:1", () => {
    expect(kontrast("#667781", "#f6f4ee")).toBeLessThan(AA);
  });
});

describe("Q10 ④ — Leitstand (sans premium) : la marque « Engpass » de la chaîne", () => {
  it("même encre que la marque premium : --tbd-card (blanc de jour, nuit en sombre)", () => {
    expect(lies("src/modules/zwillingRegler/leitstand/Leitstand.jsx")).toContain(".zlv-marke[data-ton=engpass]{background:var(--tbd-gefahr);border-color:transparent;color:var(--tbd-card,#fff)}");
    expect(kontrast(dunkel("flaeche"), dunkel("st-gefahr"))).toBeGreaterThanOrEqual(AA);
  });
});
