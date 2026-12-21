// ============================================================
//  fix:v2_lage_schnell_1220 (20.12.2026, n°130) — LE MÊME TEXTE, PLUS VITE. Clé absente puis « an » :
//   ① kennungErsetzen rend la MÊME chaîne sur 20 000 raisons tirées (graine fixe) avec une table dense (150 personnes : id,
//     « name:… », Kürzel) et des Kennungen qui se chevauchent (préfixes, accents, bornes de mot, fin de chaîne) ;
//   ② verdikteMitNamen rend les MÊMES verdicts (toEqual) pour un profil du bureau, un Mitarbeiter et sans règle ;
//   ③ le crochet useKennungNamen (rendu serveur) : les verdicts nommés sont les mêmes AN et AUS (la stabilité de la fonction
//     d'un rendu à l'autre est mesurée dans Chromium : nombre de recalculs, voir la fiche) ;
//   ④ la carte Leitung (TerrainLeitungKarten) rend le même HTML AN et AUS.
//  Le banc tourne en UTC et en Europe/Berlin. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { namenRegel } from "../../../../planspiel1215/lesen/innen/_innen.js";
import { heuteKarten } from "../leitungModell.js";
import { TerrainLeitungKarten } from "../V2TerrainLeitung.jsx";
import { KENNUNG_SCHALTER, kennungTafel, kennungErsetzen, verdikteMitNamen, useKennungNamen, LAGE_SCHNELL_SCHALTER } from "../kennungNamen.js";
import { appStandMelden, _appStandLeeren } from "../../../anschluss/appStand.js";
import { V2_ECHTE_DATEN } from "../../../anschluss/schalter.js";

const setzen = (an, extra = {}) => { const k = { ...extra, ...(an ? { [LAGE_SCHNELL_SCHALTER]: "an" } : {}) }; schalterLeserSetzen(() => k); };
afterEach(() => { schalterLeserSetzen(null); _appStandLeeren(); });
const zufall = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const VOR = ["Jo", "Jonas", "Jonathan", "Ana", "Anaïs", "Émile", "Eva", "Evi", "Ölaf", "Ben", "Benno", "Lu", "Luca", "Lucas", "Mia"];
const NACH = ["Berg", "Bergmann", "Ochs", "Özdemir", "Lang", "Langer", "Kurz", "Weiß", "Weiss", "Rot"];
// Kennungen qui se recouvrent avec une borne de mot au milieu : « name:jo » (prénom seul) et « name:jo berg », « MA-1 » et « MA-1.B » —
// l'ordre « plus longue d'abord » décide alors du remplacement (une mutation de cet ordre doit rougir).
const MA = Array.from({ length: 150 }, (_, i) => ({ id: `e${i}`, name: i % 10 === 9 ? VOR[i % VOR.length] : `${VOR[i % VOR.length]} ${NACH[(i * 7) % NACH.length]}`,
  kuerzel: i % 5 === 4 ? `MA-${i % 20}.B` : i % 3 === 0 ? `MA-${i}` : i % 3 === 1 ? `MA-${i % 20}` : "" }));
const TAFEL = kennungTafel(MA);
const KEYS = [...TAFEL.keys()];
const RAND = [" ", ", ", "(", ")", ".", ":", "-", "_", "x", "é", "1", "", "/"];
function grund(r) {
  const teile = []; const n = 1 + Math.floor(r() * 6);
  for (let i = 0; i < n; i++) {
    const w = r();
    if (w < 0.55) teile.push(KEYS[Math.floor(r() * KEYS.length)]);
    else if (w < 0.7) { const k = KEYS[Math.floor(r() * KEYS.length)]; teile.push(k.slice(0, Math.max(1, Math.floor(r() * k.length)))); }   // un préfixe
    else teile.push(["Team besetzbar, aber noch zu bestätigen", "ist im Plan zweimal eingeteilt", "Ruhezeit", "Anaïsa", "Jonas2", "eine Person"][Math.floor(r() * 6)]);
    teile.push(RAND[Math.floor(r() * RAND.length)]);
  }
  return teile.join("");
}
const wort = (id) => `<${id}>`;
const beide = (f) => { setzen(false); const aus = f(); setzen(true); const an = f(); setzen(false); return { aus, an }; };

describe("fix:v2_lage_schnell_1220 — même texte AN et AUS", () => {
  it("① kennungErsetzen : 20 000 raisons tirées, même chaîne", () => {
    const r0 = zufall(1220); const liste = Array.from({ length: 20000 }, () => grund(r0));
    const { aus, an } = beide(() => liste.map((g) => kennungErsetzen(g, { tafel: TAFEL, wort })));
    expect(an).toEqual(aus);
    expect(aus.filter((x, i) => x !== liste[i]).length).toBeGreaterThan(10000);   // témoin : les remplacements ont bien lieu
  });
  it("① cas limites : chaîne vide, null, table vide, clé en fin de chaîne, préfixe plus long", () => {
    const cas = ["", null, undefined, "e1", "e10", "e1e10", "(e149)", "MA-1 MA-10 MA-100", "name:jo berg", "Jonas BergX", "é" + KEYS[0]];
    const { aus, an } = beide(() => [...cas.map((g) => kennungErsetzen(g, { tafel: TAFEL, wort })), kennungErsetzen("e1", { tafel: new Map(), wort }), kennungErsetzen("e1", { tafel: null, wort })]);
    expect(an).toEqual(aus);
  });
  it("② verdikteMitNamen : mêmes verdicts (bureau, Mitarbeiter, sans règle)", () => {
    const r0 = zufall(55);
    const verdikte = Array.from({ length: 420 }, (_, i) => ({ id: `v${i}`, kurz: `v·${i}`, zustand: "zu_bestaetigen", baustelle: `B${i % 40}`, gruende: Array.from({ length: 1 + (i % 8) }, () => grund(r0)) }));
    for (const [profil, selbst, regel] of [["chefin", null, namenRegel], ["mitarbeiter", "e3", namenRegel], ["chefin", null, null]]) {
      const { aus, an } = beide(() => verdikteMitNamen(verdikte, { profil, selbst, mitarbeiter: MA, namenRegel: regel }));
      expect(an).toEqual(aus);
    }
  });
  it("③ le crochet useKennungNamen (rendu serveur) : mêmes verdicts nommés AN et AUS", () => {
    const verdikte = [{ id: "v1", zustand: "bereit", gruende: ["e1 und MA-3 fehlen", "name:jo berg", "(e149), e10"] }];
    const lauf = (an) => {
      setzen(an, { [KENNUNG_SCHALTER]: "an", [V2_ECHTE_DATEN]: "an" });
      appStandMelden({ weeks: [], sd: { mitarbeiter: MA } });
      let out = null; const K = () => { const kn = useKennungNamen(); out = kn ? kn(verdikte) : null; return null; };
      r(h(K)); _appStandLeeren(); return out;
    };
    const aus = lauf(false), an = lauf(true);
    expect(aus).not.toBeNull();
    expect(an).toEqual(aus);
    expect(an[0].gruende.join(" | ")).not.toMatch(/\be1\b|MA-3|e149/);
  });
  it("④ la carte Leitung rend le même HTML", () => {
    const r0 = zufall(9);
    const verdikte = Array.from({ length: 60 }, (_, i) => ({ id: `v2·${i}`, kurz: `v2·${i}`, zustand: ["bereit", "zu_bestaetigen", "nicht_moeglich"][i % 3], baustelle: `B${i % 40}`, gruende: [grund(r0), grund(r0)] }));
    const { aus, an } = beide(() => r(h(TerrainLeitungKarten, { karten: heuteKarten(verdikteMitNamen(verdikte, { profil: "chefin", mitarbeiter: MA, namenRegel })), kopie: false })));
    expect(aus.length).toBeGreaterThan(2000);
    expect(an).toBe(aus);
  });
});
