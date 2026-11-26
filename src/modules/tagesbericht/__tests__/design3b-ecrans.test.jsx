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
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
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
import TagesberichteTeam from "../components/TagesberichteTeam.jsx";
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
/** les sélecteurs du bloc, @media déballés */
function selektoren(css) {
  const out = []; const t = ohneKommentare(css);
  const re = /([^{}]+)\{([^{}]*)\}/g; let m;
  const flach = t.replace(/@media[^{]*\{/g, "");
  while ((m = re.exec(flach))) for (const s of m[1].split(/,(?![^()]*\))/)) if (s.trim()) out.push(s.trim());
  return out;
}
const regel = (needle) => ohneKommentare(BLOCK).includes(needle);

describe("③ design3b · la feuille : un bloc « M8 design3b », tout sous .tb-modul[data-design]", () => {
  it("un seul bloc, à la fin de la feuille", () => {
    expect(BLOCK_START).toBeGreaterThan(0);
    expect(TAGESBERICHT_CSS.split("/* ====== M8 design3b")).toHaveLength(2);
  });
  it("chaque sélecteur du bloc commence par .tb-modul[data-design] (clé AUS : aucune règle n'agit)", () => {
    const s = selektoren(BLOCK);
    expect(s.length).toBeGreaterThan(30);
    expect(s.filter((x) => !x.startsWith(".tb-modul[data-design] "))).toEqual([]);
  });
  it("maison : pas d'overflow-wrap:anywhere, pas de hex, des cibles de 44 px", () => {
    expect(BLOCK).not.toMatch(/overflow-wrap:\s*anywhere/);
    expect(BLOCK).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(regel("min-height:var(--tap);border-radius:999px")).toBe(true);
  });
  it("Stamm : l'en-tête, 3fr · 2fr dès 1024 px, les onglets soulignés, les flèches rondes, la Vertretung en pointillé bleu", () => {
    expect(regel(".tb-modul[data-design] .tb-stamm-kopf{")).toBe(true);
    expect(regel(".tb-modul[data-design] .tb-modul.tb-stamm:has(>.tb-stamm-form){grid-template-columns:minmax(0,3fr) minmax(18rem,2fr)")).toBe(true);
    expect(BLOCK).toMatch(/@media\(min-width:1024px\)\{\s*\.tb-modul\[data-design\] \.tb-modul\.tb-stamm:has/);
    expect(regel("button.tb-knopf[aria-selected=true]{color:var(--tinte);border-bottom-color:var(--akzent)}")).toBe(true);
    expect(regel('[data-aktion^="fhoch."]')).toBe(true);
    expect(regel("tb-funktion--vertretung{border-inline-start:3px dashed var(--st-info)}")).toBe(true);
  });
  it("Stand : le filtre actif en gras 800 ; la ligne en carte", () => {
    expect(regel(".tb-modul[data-design] .tb-stand-filter>.tb-knopf-prim{font-weight:800}")).toBe(true);
    expect(regel(".tb-modul[data-design] .tb-stand-person{border-radius:14px")).toBe(true);
  });
  it("Lernen : la proposition en carte, le texte en gras", () => {
    expect(regel(".tb-modul[data-design] .tb-lernen-vorschlag{border-radius:14px")).toBe(true);
    expect(regel(".tb-modul[data-design] .tb-lernen-text{font-weight:700}")).toBe(true);
  });
  it("Vertretung : les tableaux sur toute la largeur (par data-anker : la classe reste dans §20, garde ⑪)", () => {
    expect(regel('.tb-modul[data-design] [data-anker="tagesbericht.vertretungsplan"] .tb-matrix>table{width:100%')).toBe(true);
    expect(ohneKommentare(BLOCK)).not.toMatch(/tb-vertr/);
  });
  it("Aufträge et Abläufe : la carte à 20 (par data-anker : gardes ⑬ et ⑭)", () => {
    expect(regel('[data-anker="tagesbericht.team.auftraege"],[data-anker="tagesbericht.ablauf"]>section){border-radius:var(--r-l)')).toBe(true);
    expect(ohneKommentare(BLOCK)).not.toMatch(/tb-auftrag|tb-ablauf/);
  });
  it("Zielgespräche : le titre à 17 px, la carte à 20", () => {
    expect(regel(".tb-modul[data-design] .tb-zg>h3{font-size:var(--fs-lg)}")).toBe(true);
    expect(regel(".tb-modul[data-design] .tb-zg-karte{border-radius:var(--r-l)}")).toBe(true);
  });
});

// Les empreintes de df25e5eebc, par carte AUS et par cas ; et le rendu design AN d'hier des onglets du Team.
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
    "team ziele": "569900bd5086a27bd85e7886bbf80953fda75e721bafd6b0892ea5d9b90c42e9",
    "stand autonome": "efaff8d85e79faad3598fdca073cbc5d7ba3a334e520304df2adb9327daf989d",
    "stand autonome sous la bande": "ba35a55ec6c54685a178cc412861d7a27d4864afc1d652b955febe9f29793ec9"
  },
  "Modul + écrans, design aus": {
    "team stand": "ef84395fea3ee5716b58531c35b8946a4d17f64be0f5f4f5147708f6a82ec5e4",
    "team lernen": "10512d745cf7429ece02a58f406f42736772723fa88fb200b0ccae8b139015da",
    "team vertretung": "576c49545d3950d286956b655535e53e4e7e25b88ea1bbe63a0e96a4c2e10569",
    "team auftraege": "368283a05d5502387be639821ed53d8505a8ec4432b25af987d918e27e9733c0",
    "team ablauf": "f87c6736de96de2e0b2abd785933cb130e51860ed6c4fbba53a448ab2b2ccce5",
    "team ziele": "569900bd5086a27bd85e7886bbf80953fda75e721bafd6b0892ea5d9b90c42e9",
    "stand autonome": "efaff8d85e79faad3598fdca073cbc5d7ba3a334e520304df2adb9327daf989d",
    "stand autonome sous la bande": "ba35a55ec6c54685a178cc412861d7a27d4864afc1d652b955febe9f29793ec9"
  },
  "Modul + écrans, design autre valeur": {
    "team stand": "ef84395fea3ee5716b58531c35b8946a4d17f64be0f5f4f5147708f6a82ec5e4",
    "team lernen": "10512d745cf7429ece02a58f406f42736772723fa88fb200b0ccae8b139015da",
    "team vertretung": "576c49545d3950d286956b655535e53e4e7e25b88ea1bbe63a0e96a4c2e10569",
    "team auftraege": "368283a05d5502387be639821ed53d8505a8ec4432b25af987d918e27e9733c0",
    "team ablauf": "f87c6736de96de2e0b2abd785933cb130e51860ed6c4fbba53a448ab2b2ccce5",
    "team ziele": "569900bd5086a27bd85e7886bbf80953fda75e721bafd6b0892ea5d9b90c42e9",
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
  "team ziele": "929899027040e7ad744ed95ee72b75374f86450e6d8c97d5a4f365f7ec146fde",
  "stand autonome": "efaff8d85e79faad3598fdca073cbc5d7ba3a334e520304df2adb9327daf989d",
  "stand autonome sous la bande": "ba35a55ec6c54685a178cc412861d7a27d4864afc1d652b955febe9f29793ec9"
};
