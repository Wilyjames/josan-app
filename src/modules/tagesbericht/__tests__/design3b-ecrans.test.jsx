// ============================================================
//  TAGESBERICHT · DESIGN 3b (planches TB.2, clé tagesbericht:design) — M8, 26.11.2026. Les écrans hors Stamm :
//  « Tagesbericht · Stand » (vue autonome et onglet), « Vorschläge für feste Aufgaben » (Lernen), « Tagesberichte Team –
//  Vertretung / Aufträge / Abläufe / Zielgespräche » (onglet Ziele).
//  ① CLÉ AUS = LE RENDU D'HIER, MÊMES OCTETS. Empreintes sha256 prises par CE banc sur df25e5eebc (base du lot), mêmes
//    doubles, mêmes données (le magasin de démo de demo.js), toutes les clés d'écran allumées, design absent / « aus » /
//    autre valeur / « an » sans module.
//  ② CLÉ AN : la vue autonome du Stand porte data-design (les règles de la feuille l'atteignent) ; les onglets du Team
//    (déjà sous data-design) gardent leur balisage d'hier — le lot n'y change que la feuille.
//  ③ LA FEUILLE : un seul bloc « M8 design3b », chaque règle sous .tb-modul[data-design], et la règle de chaque planche.
//  Aucune personne réelle : la démo de la maison (noms inventés, uuid inventés).
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach, beforeAll } from "vitest";
import { createHash } from "node:crypto";
import { appendFileSync } from "node:fs";

const D = vi.hoisted(() => ({ speicher: null }));
vi.mock("../../../lib/frage.js", () => ({ frage: async () => null }));
vi.mock("../../../supabase.js", () => ({ supabase: { auth: { onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } } }));
vi.mock("../../dispoteam/kontenLeser.js", () => ({ dispoKontenLesen: async () => ({ konten: null, grund: "lokal" }) }));
vi.mock("../../gemeinsam/enteteModell.js", async (orig) => ({ ...(await orig()), useModulBandMelden: () => {}, enteteVueAn: () => false }));
vi.mock("../hooks.js", async (orig) => ({
  ...(await orig()),
  useBericht: (profil, von, bis) => ({ bericht: D.speicher.lesen({ profil, von, bis }), laedt: false, fehler: null, neuLaden: () => {} }),
  useTagSpeichern: () => ({ speichern: async () => null, laeuft: false, fehler: null, zuruecksetzen: () => {} }),
  useTeam: (von, bis) => ({ team: D.speicher.team({ von, bis }), laedt: false, fehler: null, neuLaden: () => {} }),
  useStamm: () => ({ stamm: D.speicher.stammLesen(), laedt: false, fehler: null, neuLaden: () => {}, schreiben: async () => null, laeuft: false, schreibFehler: null }),
  useStand: (von, bis) => ({ stand: D.speicher.standLesen({ von, bis }), laedt: false, fehler: null, neuLaden: () => {} }),
  useErinnern: () => ({ erinnern: async () => null, vermerken: async () => null, laeuft: false, fehler: null }),
  useHinweis: () => ({ hinweis: D.speicher.hinweisLesen(), laedt: false, fehler: null, bestaetigen: async () => null, laeuft: false, bestaetigenFehler: null }),
  useHinweisAngaben: ({ an = true } = {}) => ({ angaben: an ? D.speicher.hinweisAngabenLesen() : null, laedt: false, fehler: null, neuLaden: () => {}, schreiben: async () => null, laeuft: false }),
  tagesberichtNeuLaden: () => {},
}));

import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { demoSpeicherErstellen } from "../demo.js";
import TagesberichteTeam, { ablaufVorladen } from "../components/TagesberichteTeam.jsx";
beforeAll(() => ablaufVorladen());   // Z1 Q11 (13.12) : l'onglet Abläufe est chargé à la demande (faul) ; le banc attend son morceau comme l'utilisateur, puis compare LES MÊMES empreintes
import { ErfassungsStandAnsicht } from "../components/ErfassungsStand.jsx";
import { TAGESBERICHT_CSS } from "../../../styles/tagesbericht.js";

const sha = (x) => createHash("sha256").update(x).digest("hex");
const HEUTE = "2026-11-25";
const M = "tagesbericht:modul", DS = "tagesbericht:design";
const ECRANS = { "tagesbericht:erinnerung": "an", "tagesbericht:lernen": "an", "tagesbericht:vertretung": "an", "tagesbericht:auftrag": "an",
  "tagesbericht:ablauf": "an", "tagesbericht:ziele": "an", "tagesbericht:zielgespraech": "an", "tagesbericht:uebergabe": "an" };
const KARTEN_AUS = {
  "ohne Karte": undefined,
  "Modul": { [M]: "an" },
  "Modul + écrans": { [M]: "an", ...ECRANS },
  "Modul + écrans, design aus": { [M]: "an", ...ECRANS, [DS]: "aus" },
  "Modul + écrans, design autre valeur": { [M]: "an", ...ECRANS, [DS]: "AN" },
  "écrans + design an ohne Modul": { ...ECRANS, [DS]: "an" },
};
const KARTE_AN = { [M]: "an", ...ECRANS, [DS]: "an" };
const karte = (k) => schalterLeserSetzen(k === undefined ? null : () => k);

const STAND = { personen: [
  { profil_id: "00000000-0000-4000-8000-0000000000f1", offen: ["2026-11-23", "2026-11-24"], zuletzt_erfasst: "2026-11-20", zuletzt_erinnert: null, heute_erinnert: false },
  { profil_id: "00000000-0000-4000-8000-0000000000a1", offen: [], zuletzt_erfasst: "2026-11-24", zuletzt_erinnert: null, heute_erinnert: false },
], von: "2026-11-23", bis: "2026-11-25" };
const NAMEN = { "00000000-0000-4000-8000-0000000000f1": "Finn", "00000000-0000-4000-8000-0000000000a1": "Anna" };

const FAELLE = {
  "team stand": () => <TagesberichteTeam heute={HEUTE} start="stand" />,
  "team lernen": () => <TagesberichteTeam heute={HEUTE} start="vorschlaege" />,
  "team vertretung": () => <TagesberichteTeam heute={HEUTE} start="vertretung" />,
  "team auftraege": () => <TagesberichteTeam heute={HEUTE} start="auftraege" />,
  "team ablauf": () => <TagesberichteTeam heute={HEUTE} start="ablauf" />,
  "team ziele": () => <TagesberichteTeam heute={HEUTE} start="ziele" />,
  "stand autonome": () => <ErfassungsStandAnsicht stand={STAND} namen={NAMEN} />,
  "stand autonome sous la bande": () => <ErfassungsStandAnsicht stand={STAND} namen={NAMEN} bandAn />,
};

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-11-25T10:00:00Z"));
  D.speicher = demoSpeicherErstellen();
});
afterEach(() => { vi.useRealTimers(); schalterLeserSetzen(null); });

describe("① design3b · écrans — clé AUS : les octets d'hier", () => {
  for (const [kn, k] of Object.entries(KARTEN_AUS)) {
    for (const [fn, f] of Object.entries(FAELLE)) {
      it(`${kn} · ${fn}`, () => {
        karte(k);
        const html = renderToStaticMarkup(f());
        // la clé de l'écran garde sa porte : sans elle, l'onglet retombe sur le Cockpit (l'empreinte le dit aussi)
        if (process.env.D3B_MESSEN) { appendFileSync(process.env.D3B_MESSEN, JSON.stringify({ banc: "ecrans", karte: kn, fall: fn, sha: sha(html) }) + "\n"); return; }
        expect(sha(html), `${kn} · ${fn}`).toBe(EMPREINTE_AUS[kn][fn]);
      });
    }
  }
});

describe("② design3b · écrans — clé AN", () => {
  it("la vue autonome du Stand porte data-design=\"ja\" ; AUS, jamais", () => {
    if (process.env.D3B_MESSEN) return;
    karte(KARTE_AN);
    expect(renderToStaticMarkup(FAELLE["stand autonome"]())).toMatch(/^<div class="tb-modul tb-stand" data-anker="tagesbericht.stand" data-design="ja">/);
    karte({ [M]: "an", ...ECRANS, [DS]: "aus" });
    expect(renderToStaticMarkup(FAELLE["stand autonome"]())).not.toContain("data-design");
  });
  it("les onglets du Team : sous data-design, chaque écran à sa place (la porte de sa clé tient)", () => {
    karte(KARTE_AN);
    const an = Object.fromEntries(Object.entries(FAELLE).map(([fn, f]) => [fn, renderToStaticMarkup(f())]));
    if (process.env.D3B_MESSEN) { for (const [fn, h] of Object.entries(an)) appendFileSync(process.env.D3B_MESSEN, JSON.stringify({ banc: "ecrans-an", fall: fn, sha: sha(h) }) + "\n"); return; }
    for (const fn of Object.keys(FAELLE).filter((x) => x.startsWith("team"))) expect(an[fn], fn).toContain('data-design="ja"');
    // chaque onglet rend SON panneau (au premier rendu, avant toute lecture : l'état de chargement de l'écran)
    for (const [fn, k] of [["team stand", "stand"], ["team lernen", "vorschlaege"], ["team vertretung", "vertretung"], ["team auftraege", "auftraege"], ["team ablauf", "ablauf"], ["team ziele", "ziele"]]) expect(an[fn], fn).toContain(`data-panel="${k}"`);
    expect(an["team stand"]).toContain('data-anker="tagesbericht.stand" data-design="ja"');
    // les onglets du Team gardent leur balisage design AN d'hier (df25e5eebc) ; seule la vue du Stand prend data-design
    for (const fn of Object.keys(FAELLE).filter((x) => x !== "team stand" && !x.startsWith("stand"))) expect(sha(an[fn]), fn).toBe(EMPREINTE_AN[fn]);
  });
  it("sans sa clé, l'onglet ne paraît pas : design AN ne rouvre aucune porte (vertretung, auftrag, ablauf, lernen, zielgespraech)", () => {
    if (process.env.D3B_MESSEN) return;
    karte({ [M]: "an", [DS]: "an" });
    for (const fn of ["team lernen", "team vertretung", "team auftraege", "team ablauf"]) {
      const h = renderToStaticMarkup(FAELLE[fn]());
      expect(h, fn).not.toMatch(/data-anker="tagesbericht\.(vertretungsplan|team\.auftraege|ablauf|lernen)"/);
      expect(h, fn).toContain('data-panel="cockpit"');   // l'onglet hors liste retombe sur le Cockpit
    }
    expect(renderToStaticMarkup(FAELLE["team ziele"]())).not.toContain("tagesbericht.zielgespraeche-team");
  });
});

// --- ③ la feuille -----------------------------------------------------------------------------------------------
const BLOCK_START = TAGESBERICHT_CSS.indexOf("/* ====== M8 design3b");
const BLOCK = BLOCK_START < 0 ? "" : TAGESBERICHT_CSS.slice(BLOCK_START);
const ohneKommentare = (x) => x.replace(/\/\*[\s\S]*?\*\//g, "");
/** coupe aux virgules de profondeur 0 (les :is(…, …) imbriqués restent entiers) */
function couper(x) {
  const out = []; let d = 0, cur = "";
  for (const ch of x) { if (ch === "(") d++; if (ch === ")") d--; if (ch === "," && d === 0) { out.push(cur.trim()); cur = ""; } else cur += ch; }
  if (cur.trim()) out.push(cur.trim());
  return out;
}
/** les sélecteurs du bloc, @media déballés */
function selektoren(css) {
  const out = []; const t = ohneKommentare(css).replace(/@media[^{]*\{/g, "");
  const re = /([^{}]+)\{([^{}]*)\}/g; let m;
  while ((m = re.exec(t))) for (const s of couper(m[1])) if (s) out.push(s);
  return out;
}
/** un sélecteur n'agit que sous la clé : il part de .tb-modul[data-design] (ou de [data-theme=dark] .tb-modul[data-design]),
 *  ou d'un :is(…) dont CHAQUE branche en part */
function sousCle(x) {
  if (/^(\[data-theme=dark\] )?\.tb-modul\[data-design\]/.test(x)) return true;
  if (!x.startsWith(":is(")) return false;
  let d = 0, k = 0; for (; k < x.length; k++) { if (x[k] === "(") d++; if (x[k] === ")") { d--; if (d === 0) break; } }
  return couper(x.slice(4, k)).every((b) => b.startsWith(".tb-modul[data-design]"));
}
const regel = (needle) => ohneKommentare(BLOCK).includes(needle);
const RACINES = ':is(.tb-modul[data-design] :is(.tb-modul.tb-stamm,.tb-lernen,[data-anker="tagesbericht.vertretungsplan"],[data-anker="tagesbericht.team.auftraege"],[data-anker="tagesbericht.ablauf"],.tb-zg),.tb-modul[data-design].tb-stand)';

describe("③ design3b · la feuille : un bloc « M8 design3b », tout sous .tb-modul[data-design]", () => {
  it("un seul bloc, à la fin de la feuille", () => {
    expect(BLOCK_START).toBeGreaterThan(0);
    expect(TAGESBERICHT_CSS.split("/* ====== M8 design3b")).toHaveLength(2);
  });
  it("chaque sélecteur du bloc n'agit que sous .tb-modul[data-design] (clé AUS : aucune règle n'agit)", () => {
    const s = selektoren(BLOCK);
    expect(s.length).toBeGreaterThan(60);
    expect(s.filter((x) => !sousCle(x))).toEqual([]);
  });
  it("TÉMOIN · le juge dit non à une règle hors clé, à un :is dont une branche est hors clé", () => {
    expect(sousCle(".tb-stamm-kopf")).toBe(false);
    expect(sousCle(":is(.tb-modul[data-design] .a,.tb-stand) .b")).toBe(false);
    expect(sousCle(RACINES + " .tb-knopf")).toBe(true);
  });
  it("maison : pas d'overflow-wrap:anywhere, pas de hex, pas de « gold » dans une valeur, des cibles de 44 px", () => {
    expect(BLOCK).not.toMatch(/overflow-wrap:\s*anywhere/);
    expect(BLOCK).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(ohneKommentare(BLOCK)).not.toMatch(/var\(--tbd-gold/);
    expect(regel(RACINES + " :is(.tb-knopf,.tb-knopf-prim){display:inline-flex;align-items:center;justify-content:center;gap:var(--tbd-s2);min-height:var(--tap)")).toBe(true);
  });
  it("la couche --tbd-* : celle de design3, resserrée par la révision 2 de la charte (40 / 20 / 56 / 20), plus de repli en double ; seule --tb3b-feld est locale", () => {
    const def = TAGESBERICHT_CSS.match(/:root \.tb-modul\[data-design\]\{[^}]+\}/);
    expect(def).not.toBeNull();
    for (const t of ["--tbd-sektion:40px", "--tbd-grille-gap:20px", "--tbd-zeile:56px", "--tbd-zelle-x:20px", "--tbd-or:var(--akzent)"]) expect(def[0]).toContain(t);
    expect(ohneKommentare(BLOCK)).not.toMatch(/--tbd-[\w-]+:/);
    expect(regel(".tb-modul[data-design]:where(*){--tb3b-feld:12rem;--tb3b-titel:calc(var(--fs-2xl) + 1px)}")).toBe(true);
    expect(TAGESBERICHT_CSS.match(/--tbd-sektion:/g)).toHaveLength(2);
  });
  it("hors de la couche, aucune longueur en dur sauf filets (1–3 px), pastilles (999 px), interlettrage et seuils @media", () => {
    const corps = ohneKommentare(BLOCK).replace(/@media\([^)]*\)/g, "");
    const decls = [...corps.matchAll(/(?<![\w-])([\w-]+):([^;{}]+)/g)].filter(([, p]) => !p.startsWith("--") && p !== "letter-spacing");
    const dur = decls.flatMap(([, p, v]) => (v.match(/(?<![\w-])\d*\.?\d+(px|rem|em)\b/g) || []).map((x) => p + ":" + x))
      .filter((x) => !/:(1|2|3|999)px$/.test(x));
    expect(dur).toEqual([]);
  });
  it("socle : champs de 44 px (charte) (sans toucher l'input de DatumFeld), focus en anneau or profond, transitions coupées sous reduced-motion", () => {
    expect(regel(":is(input:not([type=checkbox]):not([type=radio]):not(.datum-feld>input),textarea,.jw-knopf){min-height:var(--tap);padding-inline:var(--tbd-s4)")).toBe(true);
    expect(regel(":focus-visible{outline:2px solid var(--tbd-ring);outline-offset:2px}")).toBe(true);
    expect(BLOCK).toMatch(/@media\(prefers-reduced-motion:reduce\)\{\s*:is\(/);
  });
  it("Stamm (2e passe) : UNE colonne pleine largeur (plus de 3fr · 2fr) ; lignes de 56 px ; Funktionen sur une ligne, nom en grand dans un champ discret", () => {
    expect(regel(".tb-modul[data-design] .tb-stamm-kopf{")).toBe(true);
    expect(ohneKommentare(BLOCK)).not.toMatch(/3fr|grid-column:2;?\}/);
    expect(regel("button.tb-knopf[aria-selected=true]{border-bottom-color:var(--tbd-or);color:var(--tbd-ink)}")).toBe(true);
    expect(regel(".tb-stamm-zeile{gap:var(--tbd-s3) var(--tbd-s5);align-items:flex-end;min-height:var(--tbd-zeile)")).toBe(true);
    expect(regel(".tb-modul[data-design] .tb-modul.tb-stamm>.tb-stamm-form{gap:var(--tbd-s5);padding:var(--tbd-pad);border:0;border-radius:var(--tbd-r-l)")).toBe(true);
    expect(regel(".tb-modul[data-design] .tb-modul.tb-stamm .tb-stamm-zeile[data-funktion]{flex-wrap:nowrap;align-items:center}")).toBe(true);
    expect(regel("[data-funktion] input.tb-feld-text:not([type=checkbox]):not([type=radio]):not([type=date]){min-height:var(--tap);margin-inline-start:calc(var(--tbd-s3) * -1);padding-inline:var(--tbd-s3);border-color:transparent;background:transparent;font-size:var(--tbd-t-lg)")).toBe(true);
    expect(regel('[data-funktion]:has([data-aktion^="fhoch."])>.tb-feld>.tb-feld-label{position:absolute;width:1px;height:1px')).toBe(true);
    expect(regel("tb-funktion--vertretung{border:0;border-bottom:1px solid var(--tbd-line-weich);background:color-mix(in oklab,var(--tbd-info) 5%,var(--tbd-card))}")).toBe(true);
  });
  it("partout (2e passe) : aucun trait coloré à gauche", () => {
    expect(ohneKommentare(BLOCK)).not.toMatch(/border-inline-start(-color)?:[^;}]*var\(--tbd-(or|info|warn|ok|gefahr|line)/);
    expect(ohneKommentare(BLOCK)).not.toMatch(/border-inline-start:\s*[1-9]/);
  });
  it("Signale (2e passe, CSS sur le JSX de M9) : carte sans trait, libellé humain d'abord, code en petit muted, note muted, interrupteur, action secondaire", () => {
    const S = '.tb-modul[data-design] [data-anker="tagesbericht.signale"]';
    expect(regel(S + "{gap:var(--tbd-s4);max-width:var(--tbd-breite);padding:var(--tbd-pad);border:0;")).toBe(true);
    expect(regel(S + " .tb-stamm-zeile[data-signal] code{order:2;font-size:var(--tbd-t-xs);font-weight:400;color:var(--tbd-muted)}")).toBe(true);
    expect(regel(S + " .tb-stamm-zeile[data-signal] :is(.tb-signal-warnung,.tb-signal-notiz){order:4;display:inline-flex;align-items:center;gap:var(--tbd-s2);padding:0;border:0;border-radius:0;background:transparent;color:var(--tbd-muted)")).toBe(true);
    expect(regel(S + " .tb-stamm-zeile[data-signal] .tb-signal-warnung[data-warnung=funktion_fehlt]{")).toBe(true);
    expect(regel(S + " .tb-stamm-zeile[data-signal]>label>input[type=checkbox]{appearance:none;")).toBe(true);
    expect(regel(S + " .tb-stamm-zeile[data-signal]>button.tb-knopf{flex:0 0 auto;min-height:var(--tap);margin-inline-start:auto;padding:0 var(--tbd-s4);border:1px solid var(--tbd-line);border-radius:var(--tbd-r);background:var(--tbd-card)")).toBe(true);
  });
  it("Stand (2e passe) : une carte par groupe, lignes à filet, statut en pastille warn / ok, Erinnern à droite", () => {
    expect(regel(".tb-modul[data-design].tb-stand .tb-stand-gruppe{gap:var(--tbd-s2);margin-top:0;padding:var(--tbd-s5) var(--tbd-pad) var(--tbd-s2);border-radius:var(--tbd-r-l);background:var(--tbd-card);box-shadow:var(--tbd-schatten)}")).toBe(true);
    expect(regel(".tb-modul[data-design].tb-stand .tb-stand-person{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:var(--tbd-s2) var(--tbd-s5);padding:var(--tbd-s4) 0;border:0;border-bottom:1px solid var(--tbd-line-weich);border-radius:0;background:transparent;box-shadow:none}")).toBe(true);
    expect(regel(".tb-modul[data-design].tb-stand .tb-stand-person--offen .tb-stand-zahl{background:var(--tbd-warn-fl);color:var(--tbd-warn)}")).toBe(true);
    expect(regel(".tb-modul[data-design].tb-stand .tb-stand-person--ok .tb-stand-zahl{background:var(--tbd-ok-fl);color:var(--tbd-ok)}")).toBe(true);
    expect(regel(".tb-modul[data-design].tb-stand .tb-stand-person>.tb-stand-aktion{grid-column:2;")).toBe(true);
    expect(regel(".tb-modul[data-design].tb-stand .tb-stand-gruppe-titel{font-size:var(--tbd-t-xs);font-weight:700;letter-spacing:.06em;text-transform:uppercase")).toBe(true);
  });
  it("Lernen : grille de cartes, l'action en secondaire blanc (2e passe : ni or ni aplat beige dans la liste)", () => {
    expect(regel(".tb-modul[data-design] .tb-lernen-liste{display:flex;flex-direction:row;flex-wrap:wrap;justify-content:flex-start;align-items:flex-start;gap:var(--tbd-grille-gap)}")).toBe(true);
    expect(regel(RACINES + " .tb-lernen-vorschlag .tb-knopf-prim{border-color:var(--tbd-line);background:var(--tbd-card);color:var(--tbd-ink)}")).toBe(true);
  });
  it("Vertretung : tableaux pleine largeur, À PLAT dans la carte (par data-anker : la classe reste dans §20, garde ⑪)", () => {
    expect(regel('.tb-modul[data-design] [data-anker="tagesbericht.vertretungsplan"] .tb-matrix>table{table-layout:fixed;width:100%')).toBe(true);
    expect(regel('[data-anker="tagesbericht.vertretungsplan"] .tb-matrix{margin:0;padding:0;border:0;border-radius:0;background:transparent;box-shadow:none}')).toBe(true);
    expect(ohneKommentare(BLOCK)).not.toMatch(/tb-vertr/);
  });
  it("Aufträge et Abläufe : la carte à 16, padding --tbd-pad (par data-anker : gardes ⑬ et ⑭)", () => {
    expect(regel('[data-anker="tagesbericht.team.auftraege"],[data-anker="tagesbericht.ablauf"]>section){gap:var(--tbd-s5);padding:var(--tbd-pad);border:0;border-radius:var(--tbd-r-l)')).toBe(true);
    expect(ohneKommentare(BLOCK)).not.toMatch(/tb-auftrag|tb-ablauf/);
  });
  it("Zielgespräche : le titre à 18 px, la carte à 16", () => {
    expect(regel(".tb-modul[data-design] .tb-zg>h3{margin:0;font-size:var(--tbd-t-lg)")).toBe(true);
    expect(regel(".tb-modul[data-design] .tb-zg-karte{gap:var(--tbd-s3);padding:var(--tbd-s5) var(--tbd-pad);border:0;")).toBe(true);
  });
});

// Les empreintes de df25e5eebc, par carte AUS et par cas ; et le rendu design AN d'hier des onglets du Team.
// DSGVO2 (28.11, ordre permanent de la propriétaire) : la Hindernis-Tafel et « Hindernisse & Unterstützung » retirés de
//  l'affichage — seuls les écrans « ziele » / « team ziele » REMESURÉS ; les composants de 1fbe2bc068 remis redonnent les anciennes.
const EMPREINTE_AUS = {
  "ohne Karte": {
    "team stand": "87108e499fba2b429aa755c524edc4c31e97ecab6205034e7ea64e11bf4ace66",
    "team lernen": "87108e499fba2b429aa755c524edc4c31e97ecab6205034e7ea64e11bf4ace66",
    "team vertretung": "87108e499fba2b429aa755c524edc4c31e97ecab6205034e7ea64e11bf4ace66",
    "team auftraege": "87108e499fba2b429aa755c524edc4c31e97ecab6205034e7ea64e11bf4ace66",
    "team ablauf": "87108e499fba2b429aa755c524edc4c31e97ecab6205034e7ea64e11bf4ace66",
    "team ziele": "87108e499fba2b429aa755c524edc4c31e97ecab6205034e7ea64e11bf4ace66",
    "stand autonome": "efaff8d85e79faad3598fdca073cbc5d7ba3a334e520304df2adb9327daf989d",
    "stand autonome sous la bande": "ba35a55ec6c54685a178cc412861d7a27d4864afc1d652b955febe9f29793ec9"
  },
  "Modul": {
    "team stand": "87108e499fba2b429aa755c524edc4c31e97ecab6205034e7ea64e11bf4ace66",
    "team lernen": "87108e499fba2b429aa755c524edc4c31e97ecab6205034e7ea64e11bf4ace66",
    "team vertretung": "87108e499fba2b429aa755c524edc4c31e97ecab6205034e7ea64e11bf4ace66",
    "team auftraege": "87108e499fba2b429aa755c524edc4c31e97ecab6205034e7ea64e11bf4ace66",
    "team ablauf": "87108e499fba2b429aa755c524edc4c31e97ecab6205034e7ea64e11bf4ace66",
    "team ziele": "87108e499fba2b429aa755c524edc4c31e97ecab6205034e7ea64e11bf4ace66",
    "stand autonome": "efaff8d85e79faad3598fdca073cbc5d7ba3a334e520304df2adb9327daf989d",
    "stand autonome sous la bande": "ba35a55ec6c54685a178cc412861d7a27d4864afc1d652b955febe9f29793ec9"
  },
  "Modul + écrans": {
    "team stand": "ef84395fea3ee5716b58531c35b8946a4d17f64be0f5f4f5147708f6a82ec5e4",
    "team lernen": "10512d745cf7429ece02a58f406f42736772723fa88fb200b0ccae8b139015da",
    "team vertretung": "576c49545d3950d286956b655535e53e4e7e25b88ea1bbe63a0e96a4c2e10569",
    "team auftraege": "368283a05d5502387be639821ed53d8505a8ec4432b25af987d918e27e9733c0",
    "team ablauf": "f87c6736de96de2e0b2abd785933cb130e51860ed6c4fbba53a448ab2b2ccce5",
    "team ziele": "bbf252a0aa781f615786f1c8b108bfe3b01e75f3d961a52d59a30d36b6760bd1",
    "stand autonome": "efaff8d85e79faad3598fdca073cbc5d7ba3a334e520304df2adb9327daf989d",
    "stand autonome sous la bande": "ba35a55ec6c54685a178cc412861d7a27d4864afc1d652b955febe9f29793ec9"
  },
  "Modul + écrans, design aus": {
    "team stand": "ef84395fea3ee5716b58531c35b8946a4d17f64be0f5f4f5147708f6a82ec5e4",
    "team lernen": "10512d745cf7429ece02a58f406f42736772723fa88fb200b0ccae8b139015da",
    "team vertretung": "576c49545d3950d286956b655535e53e4e7e25b88ea1bbe63a0e96a4c2e10569",
    "team auftraege": "368283a05d5502387be639821ed53d8505a8ec4432b25af987d918e27e9733c0",
    "team ablauf": "f87c6736de96de2e0b2abd785933cb130e51860ed6c4fbba53a448ab2b2ccce5",
    "team ziele": "bbf252a0aa781f615786f1c8b108bfe3b01e75f3d961a52d59a30d36b6760bd1",
    "stand autonome": "efaff8d85e79faad3598fdca073cbc5d7ba3a334e520304df2adb9327daf989d",
    "stand autonome sous la bande": "ba35a55ec6c54685a178cc412861d7a27d4864afc1d652b955febe9f29793ec9"
  },
  "Modul + écrans, design autre valeur": {
    "team stand": "ef84395fea3ee5716b58531c35b8946a4d17f64be0f5f4f5147708f6a82ec5e4",
    "team lernen": "10512d745cf7429ece02a58f406f42736772723fa88fb200b0ccae8b139015da",
    "team vertretung": "576c49545d3950d286956b655535e53e4e7e25b88ea1bbe63a0e96a4c2e10569",
    "team auftraege": "368283a05d5502387be639821ed53d8505a8ec4432b25af987d918e27e9733c0",
    "team ablauf": "f87c6736de96de2e0b2abd785933cb130e51860ed6c4fbba53a448ab2b2ccce5",
    "team ziele": "bbf252a0aa781f615786f1c8b108bfe3b01e75f3d961a52d59a30d36b6760bd1",
    "stand autonome": "efaff8d85e79faad3598fdca073cbc5d7ba3a334e520304df2adb9327daf989d",
    "stand autonome sous la bande": "ba35a55ec6c54685a178cc412861d7a27d4864afc1d652b955febe9f29793ec9"
  },
  "écrans + design an ohne Modul": {
    "team stand": "524fb2ac8fa4a6635bbdc273300da7008a9eea3fac2ee0966e6d1650c1f7b1cf",
    "team lernen": "3995e957236ac1d67dc9c151a1665f9f3948565743d5964c4e4a238cc7a729ec",
    "team vertretung": "3995e957236ac1d67dc9c151a1665f9f3948565743d5964c4e4a238cc7a729ec",
    "team auftraege": "3995e957236ac1d67dc9c151a1665f9f3948565743d5964c4e4a238cc7a729ec",
    "team ablauf": "3995e957236ac1d67dc9c151a1665f9f3948565743d5964c4e4a238cc7a729ec",
    "team ziele": "3995e957236ac1d67dc9c151a1665f9f3948565743d5964c4e4a238cc7a729ec",
    "stand autonome": "efaff8d85e79faad3598fdca073cbc5d7ba3a334e520304df2adb9327daf989d",
    "stand autonome sous la bande": "ba35a55ec6c54685a178cc412861d7a27d4864afc1d652b955febe9f29793ec9"
  }
};
const EMPREINTE_AN = {
  "team stand": "f1633c80c5d72759de1a161f5d1d4ffb873b5e28c5630390ba6a899c52814e28",
  "team lernen": "545cc6d4aea5d3a37acc5d8fd3c144a18e6d6bb1fd42999a9c22ccd822c29568",
  "team vertretung": "49d4ca2a43b131d4fa48d5df622959001bda7d9181954869b4edefd24b76dbda",
  "team auftraege": "1d4579b2cebd249425da5322701c85e95df1ce0763849621e1363bf22272c2c7",
  "team ablauf": "e369cf2142cb740deb6e7cfc19b5c53a37dc39af614787602c7b5a33c7d94809",
  "team ziele": "df52210ed764e262c9031ba60a4a9289ba11fb6b2efae1e10bbea9e1668d2eab",
  "stand autonome": "efaff8d85e79faad3598fdca073cbc5d7ba3a334e520304df2adb9327daf989d",
  "stand autonome sous la bande": "ba35a55ec6c54685a178cc412861d7a27d4864afc1d652b955febe9f29793ec9"
};
