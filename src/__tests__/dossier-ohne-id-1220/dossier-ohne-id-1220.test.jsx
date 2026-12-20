// ============================================================
//  fix:v2_dossier_ohne_id_1220 (compte 3, 20.12.2026, ordre C3 08:44Z) — le grund « zweimal eingeteilt » sans id technique.
//  Scène : la scène VRAIES DONNÉES vérifiée de c2-vsk-1219 (_scene.jsx : vrais écrans V2, table des droits standard, clés c2
//  « an ») sur le monde du lot A (MA-01 planifié deux fois la nuit du 14.12., Nord et Süd). Données INVENTÉES ; aucune paie lue.
//  ① AUS = octet : la référence est le rendu clé ABSENTE, dans le même processus (ni git, ni copie, ni empreinte) ; « aus » et
//    une clé CASSÉE (valeur illisible, lecteur qui lève) rendent la même chaîne ; contre-épreuve : AN diffère, la comparaison mord.
//  ② AN : aucun id technique à l'écran (forme « KW51-2026|0|0 », ni Kennung), la phrase lisible exacte, aucun nom ajouté.
//  ③ fonctions pures : id inconnu → « eine andere Schicht » ; autre code ou autre texte → inchangé ; AUS → la même chaîne (toBe).
// ============================================================
import "../c2-vsk-1219/_ohnePaie.js";   // EN PREMIER : la paie ni lue ni chargée
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { zeigen, karte, aufraeumen } from "../c2-vsk-1219/_scene.jsx";
import { weltA } from "../c2-vsk-1219/faelle-a.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { V2_DOSSIER_OHNE_ID, dossierOhneIdAn, grundOhneId, schichtName, ANDERE_SCHICHT } from "../../modules/v2/anschluss/dossierOhneId1220.js";
import { segmentText } from "../../modules/v2/anschluss/echt.js";

const SCHIRME = ["dossier", "lageVoll", "wochenplan"];
const HEUTE = "2026-12-15";
const ID_ROH = /KW\d\d-\d{4}\|\d+\|\d+/;
const KENNUNG = /v2·[0-9a-f]{4}|\bv2-[0-9a-f]{16}\b/;
const SATZ_AN = "MA-01 ist im Plan zur selben Zeit zweimal eingeteilt (Baustelle Nord · Mo 14.12., 22–6 Uhr und Baustelle Süd · Mo 14.12., 22–6 Uhr). Nur eine Einteilung kann gelten.";

/** Rend les 3 écrans avec la carte de la scène (clés c2 « an », objet partagé que zeigen() repose) + `extra` pour notre clé. */
function rendu(extra = {}) {
  const k = karte(true);
  delete k[V2_DOSSIER_OHNE_ID];
  Object.assign(k, extra);
  return SCHIRME.map((s) => zeigen(s, weltA(), { heute: HEUTE }));
}

beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date(`${HEUTE}T09:00:00Z`)); });
afterEach(() => { vi.useRealTimers(); aufraeumen(); });

describe("① AUS = octet (référence : clé absente, même processus)", () => {
  it("absente, « aus », valeur illisible → les 3 écrans identiques à l'octet ; le grund d'origine (avec son id) est bien là", () => {
    const ref = rendu();
    expect(ref.map((x) => x.text).join(" ")).toMatch(ID_ROH);   // la scène porte bien le défaut corrigé par la clé
    for (const v of ["aus", "ein", "AN", "", "true"]) {
      const r = rendu({ [V2_DOSSIER_OHNE_ID]: v });
      expect(dossierOhneIdAn(), v).toBe(false);
      r.forEach((x, i) => expect(x.html, `${v} · ${SCHIRME[i]}`).toBe(ref[i].html));
    }
  });
  it("clé CASSÉE (la lecture de cette clé lève) → AUS, les 3 écrans identiques à l'octet", () => {
    const ref = rendu();
    const k = karte(true); delete k[V2_DOSSIER_OHNE_ID];
    Object.defineProperty(k, V2_DOSSIER_OHNE_ID, { configurable: true, enumerable: false, get() { throw new Error("clé cassée"); } });
    try {
      const r = SCHIRME.map((s) => zeigen(s, weltA(), { heute: HEUTE }));
      expect(dossierOhneIdAn()).toBe(false);
      r.forEach((x, i) => expect(x.html, SCHIRME[i]).toBe(ref[i].html));
    } finally { delete k[V2_DOSSIER_OHNE_ID]; }
  });
  it("contre-épreuve : AN → le rendu DIFFÈRE de la référence (la comparaison mord)", () => {
    const ref = rendu();
    const an = rendu({ [V2_DOSSIER_OHNE_ID]: "an" });
    expect(an[0].html).not.toBe(ref[0].html);
  });
});

describe("② AN : aucun id technique, la phrase lisible exacte, aucun nom ajouté", () => {
  it("les 3 écrans : ni « KW51-2026|0|0 » ni Kennung ; la phrase exacte au Dossier", () => {
    const an = rendu({ [V2_DOSSIER_OHNE_ID]: "an" });
    for (const [i, x] of an.entries()) {
      const m = x.text.match(new RegExp(`.{0,160}${ID_ROH.source}.{0,40}`));
      expect(m && m[0], SCHIRME[i]).toBe(null);
      // dans le HTML : seulement les attributs LUS par l'utilisateur (title, aria-label, alt, placeholder) ; un data-* n'est pas affiché
      expect([...x.html.matchAll(/\s(title|aria-label|alt|placeholder)="([^"]*)"/g)].filter((m) => ID_ROH.test(m[2])).map((m) => m[0]), SCHIRME[i]).toEqual([]);
    }
    expect(an[0].text).toContain(SATZ_AN);
    expect(an[0].text).not.toMatch(KENNUNG);
  });
  it("aucun nom ajouté : hors de la parenthèse, la phrase AN est celle du moteur, mot pour mot", () => {
    const ref = rendu().map((x) => x.text).join(" ");
    const an = rendu({ [V2_DOSSIER_OHNE_ID]: "an" }).map((x) => x.text).join(" ");
    const ohneKlammer = (t) => [...t.matchAll(/(\S+) ist im Plan zur selben Zeit zweimal eingeteilt \([^)]*\)\. Nur eine Einteilung kann gelten\./g)].map((m) => m[1]);
    expect(ohneKlammer(an)).toEqual(ohneKlammer(ref));
    expect(ohneKlammer(an).length).toBeGreaterThan(0);
  });
});

describe("③ fonctions pures", () => {
  const SEG = { von: Date.UTC(2026, 11, 14, 21) / 60000, bis: Date.UTC(2026, 11, 15, 5) / 60000 };   // minutes (kern/zeit.js)
  const B = [{ engagementId: "E1", baustelle: "Nord", segment: SEG }, { engagementId: "E2", baustelle: " ", segment: SEG }];
  const g = { code: "DOPPELT_EINGEPLANT", text: "Eine Person ist im Plan zur selben Zeit zweimal eingeteilt (E1 und X9). Nur eine Einteilung kann gelten." };
  const an = () => true, aus = () => false;
  it("AUS → la même chaîne (toBe) ; AN → Baustelle · Schicht, id inconnu → « eine andere Schicht »", () => {
    expect(grundOhneId(g, B, segmentText, aus)).toBe(g.text);
    expect(grundOhneId(g, B, segmentText, an)).toBe(`Eine Person ist im Plan zur selben Zeit zweimal eingeteilt (Baustelle Nord · ${segmentText(SEG)} und ${ANDERE_SCHICHT}). Nur eine Einteilung kann gelten.`);
  });
  it("Baustelle vide → la Schicht seule ; ni Baustelle ni segment → « eine andere Schicht »", () => {
    expect(schichtName("E2", B, segmentText)).toBe(segmentText(SEG));
    expect(schichtName("E3", [{ engagementId: "E3" }], segmentText)).toBe(ANDERE_SCHICHT);
  });
  it("autre code, ou texte d'une autre forme → inchangé, même sous AN", () => {
    expect(grundOhneId({ code: "ANDERS", text: g.text }, B, segmentText, an)).toBe(g.text);
    const t = "Eine Person ist zweimal gemeldet und zählt nur einmal.";
    expect(grundOhneId({ code: "DOPPELT_EINGEPLANT", text: t }, B, segmentText, an)).toBe(t);
  });
});
