// ============================================================
//  fix:v2_personal_ohne_id_1220 (compte 3, 20.12.2026, ordre C3 10:22Z) — les textes du moteur PERSONNEL sans id technique.
//  Lot frère de fix:v2_dossier_ohne_id_1220. Nom du dossier : « personal-ohne-id » (aucun « lohn » dans le chemin : la garde de
//  paie /lohn/i refuserait le fichier). Scène : la scène VRAIES DONNÉES de c2-vsk-1219 (_scene.jsx : vrais écrans V2, table des
//  droits standard, clés c2 « an »), monde du lot A (MA-01 planifié deux fois la nuit du 14.12., Nord et Süd). Données INVENTÉES ;
//  aucune paie lue.
//  ① AUS = octet sur les 5 écrans qui lisent ces textes (Dossier, Lage, Wochenplan, Krise, Vergleich) : la référence est le rendu
//    clé ABSENTE, dans le même processus ; « aus », « ein », « AN », « », « true » et une clé CASSÉE rendent la même chaîne.
//  ② AN à l'écran : aucun id ni dans le texte ni dans title / aria-label / alt / placeholder ; la phrase « Zwei Baustellen » intacte.
//  ③ AN sur la vraie chaîne `doppeltFall` (la fonction qui nourrit le Dossier) : la saisie RÉELLE de weltA, avec les deux sources
//    personnel que la scène ne dépose pas (Mitarbeiter-Dokumente, Schulungen) marquées lues → cas « Ja … arbeitet bei <id> »
//    (personal/fragen.js l. 59) : AUS = le texte du moteur (toBe) ; AN = la Baustelle et la Schicht, aucun id.
//  ④ grund BEDARF_DOPPELT (personal/motor.js l. 127) produit par le VRAI moteur (un bedarf déclaré deux fois), puis
//    `mitDatenstand` : AUS = la même chaîne ; AN = sans id.
//  ⑤ fonctions pures : les formes exactes de fragen.js l. 50, 57, 59 et motor.js l. 127 ; schichtZeit = segmentText.
// ============================================================
import "../c2-vsk-1219/_ohnePaie.js";   // EN PREMIER : la paie ni lue ni chargée
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { zeigen, karte, aufraeumen } from "../c2-vsk-1219/_scene.jsx";
import { weltA } from "../c2-vsk-1219/faelle-a.js";
import { V2_PERSONAL_OHNE_ID, personalOhneIdAn, textOhneIds, bedarfDoppeltOhneId, bedarfName, schichtZeit } from "../../modules/v2/anschluss/personalKeineId1220.js";
import { lauf, doppeltFall, doppeltKonflikte, segmentText } from "../../modules/v2/anschluss/echt.js";
import { mitDatenstand } from "../../modules/v2/anschluss/datenFehlen.js";
import { personalPruefen } from "../../modules/v2/personal/motor.js";
import { koennenTeilen } from "../../modules/v2/personal/fragen.js";

const SCHIRME = ["dossier", "lageVoll", "wochenplan", "krise", "vergleich"];
const HEUTE = "2026-12-15";
const ID_ROH = /KW\d\d-\d{4}\|\d+\|\d+/;
const NORD = "Baustelle Nord · Mo 14.12., 22–6 Uhr";
const SATZ_VORBEHALT = "Ja, unter Vorbehalt: beide Teams sind zusammen besetzbar, aber noch zu bestätigen (Nord, Süd).";

/** Rend les 5 écrans avec la carte de la scène (clés c2 « an ») + `extra` pour notre clé. */
function rendu(extra = {}) {
  const k = karte(true);
  delete k[V2_PERSONAL_OHNE_ID];
  Object.assign(k, extra);
  return SCHIRME.map((s) => zeigen(s, weltA(), { heute: HEUTE }));
}
/** Le lauf réel de weltA sous la carte de la scène, avec `extra` pour notre clé. */
function laufA(extra = {}) {
  const k = karte(true);
  delete k[V2_PERSONAL_OHNE_ID];
  Object.assign(k, extra);
  return lauf(weltA(), { heute: HEUTE });
}
/** La saisie réelle, sources personnel toutes lues (copie ; la saisie du lauf n'est pas touchée). */
function alleGelesen(l) {
  const e = structuredClone(l.a.eingabe);
  for (const q of Object.keys(e.quellen)) e.quellen[q] = "gelesen";
  return { ...l, a: { ...l.a, eingabe: e } };
}

beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date(`${HEUTE}T09:00:00Z`)); });
afterEach(() => { vi.useRealTimers(); aufraeumen(); });

describe("① AUS = octet sur les 5 écrans (référence : clé absente, même processus)", () => {
  it("absente, « aus », « ein », « AN », « », « true » → les 5 écrans identiques à l'octet", () => {
    const ref = rendu();
    expect(ref[0].text).toContain(SATZ_VORBEHALT);   // la phrase de koennenTeilen est bien à l'écran
    for (const v of ["aus", "ein", "AN", "", "true"]) {
      const r = rendu({ [V2_PERSONAL_OHNE_ID]: v });
      expect(personalOhneIdAn(), v).toBe(false);
      r.forEach((x, i) => expect(x.html, `${v} · ${SCHIRME[i]}`).toBe(ref[i].html));
    }
  });
  it("clé CASSÉE (la lecture de cette clé lève) → AUS, les 5 écrans identiques à l'octet", () => {
    const ref = rendu();
    const k = karte(true); delete k[V2_PERSONAL_OHNE_ID];
    Object.defineProperty(k, V2_PERSONAL_OHNE_ID, { configurable: true, enumerable: false, get() { throw new Error("clé cassée"); } });
    try {
      const r = SCHIRME.map((s) => zeigen(s, weltA(), { heute: HEUTE }));
      expect(personalOhneIdAn()).toBe(false);
      r.forEach((x, i) => expect(x.html, SCHIRME[i]).toBe(ref[i].html));
    } finally { delete k[V2_PERSONAL_OHNE_ID]; }
  });
});

describe("② AN à l'écran : aucun id de ces textes, ni dans le texte ni dans les attributs lus", () => {
  it("les 5 écrans AN : la phrase « Zwei Baustellen » intacte ; aucun id dans title / aria-label / alt / placeholder", () => {
    const an = rendu({ [V2_PERSONAL_OHNE_ID]: "an" });
    expect(an[0].text).toContain(SATZ_VORBEHALT);   // sans id connu dans le texte : la phrase ne bouge pas
    for (const [i, x] of an.entries()) {
      for (const satz of [/arbeitet bei [^.]*/g, /Bedarf \S+ wurde doppelt gemeldet/g, /Nicht prüfbar[^.]*/g]) {
        expect((x.text.match(satz) || []).filter((m) => ID_ROH.test(m)), `${SCHIRME[i]} · ${satz}`).toEqual([]);
      }
      expect([...x.html.matchAll(/\s(title|aria-label|alt|placeholder)="([^"]*)"/g)].filter((m) => ID_ROH.test(m[2])).map((m) => m[0]), SCHIRME[i]).toEqual([]);
    }
  });
});

describe("③ la vraie chaîne doppeltFall (Dossier « Zwei Baustellen ») : cas « Ja … arbeitet bei <id> »", () => {
  it("AUS (absente, « aus », cassée) → le texte du moteur, même chaîne ; il porte l'id (la contre-épreuve mord)", () => {
    const l = alleGelesen(laufA());
    const [k] = doppeltKonflikte(l);
    const moteur = koennenTeilen(l.a.eingabe, { ressourceId: k.ressourceId, engagementIds: k.engagementIds.slice(0, 2) }).text;
    expect(moteur).toMatch(new RegExp(`arbeitet bei ${ID_ROH.source}`));
    expect(doppeltFall(l, k).satz).toBe(moteur);
    karte(true)[V2_PERSONAL_OHNE_ID] = "aus";
    expect(doppeltFall(l, k).satz).toBe(moteur);
  });
  it("AN → « MA-01 arbeitet bei Baustelle Nord · Mo 14.12., 22–6 Uhr. », aucun id, le reste mot pour mot", () => {
    const l = alleGelesen(laufA({ [V2_PERSONAL_OHNE_ID]: "an" }));
    const [k] = doppeltKonflikte(l);
    const f = doppeltFall(l, k);
    expect(f.satz).toBe(`Ja. Beide Baustellen sind zusammen besetzt, keine Schicht bleibt offen; MA-01 arbeitet bei ${NORD}.`);
    expect(f.satz).not.toMatch(ID_ROH);
    expect(f.antwort).toBe("ja");
  });
});

describe("④ grund BEDARF_DOPPELT : vrai moteur, puis mitDatenstand", () => {
  const doppelt = (l) => {
    const e = structuredClone(l.a.eingabe);
    const b = e.bedarfe.find((x) => x.baustelle === "Nord");
    e.bedarfe.push(structuredClone(b));
    const v = personalPruefen(e).verdikte.find((x) => x.engagementId === b.engagementId);
    return { v, id: b.engagementId };
  };
  it("AUS → le même grund, même chaîne (l'id du moteur)", () => {
    const l = laufA();
    const { v, id } = doppelt(l);
    const g = v.gruende.find((x) => x.code === "BEDARF_DOPPELT");
    expect(g.text).toBe(`Bedarf ${id} wurde doppelt gemeldet und einmal gezählt.`);
    const neu = mitDatenstand(v, l.a);
    expect(neu.gruende.find((x) => x.code === "BEDARF_DOPPELT").text).toBe(g.text);
    expect(neu.gruende.map((x) => x.text)).toEqual(mitDatenstand(v, l.a).gruende.map((x) => x.text));
  });
  it("AN → « Bedarf Baustelle Nord · Mo 14.12., 22–6 Uhr wurde doppelt gemeldet und einmal gezählt. » ; les autres grunds inchangés", () => {
    const l = laufA();
    const { v } = doppelt(l);
    const aus = mitDatenstand(v, l.a);
    karte(true)[V2_PERSONAL_OHNE_ID] = "an";
    const an = mitDatenstand(v, l.a);
    expect(an.gruende.find((x) => x.code === "BEDARF_DOPPELT").text).toBe(`Bedarf ${NORD} wurde doppelt gemeldet und einmal gezählt.`);
    expect(an.gruende.filter((x) => x.code !== "BEDARF_DOPPELT")).toEqual(aus.gruende.filter((x) => x.code !== "BEDARF_DOPPELT"));
  });
});

describe("⑤ fonctions pures", () => {
  const SEG = { von: Date.UTC(2026, 11, 14, 21) / 60000, bis: Date.UTC(2026, 11, 15, 5) / 60000 };   // minutes (kern/zeit.js)
  const SEG2 = { von: Date.UTC(2026, 11, 16, 5, 30) / 60000, bis: Date.UTC(2026, 11, 16, 13) / 60000 };
  const B = [{ engagementId: "KW51-2026|0|0", baustelle: "Nord", segment: SEG }, { engagementId: "KW51-2026|1|0", baustelle: "", segment: SEG2 },
    { engagementId: "KW51-2026|1|10", baustelle: "West", segment: SEG }];
  const an = () => true, aus = () => false;
  it("schichtZeit = segmentText (échantillon, demi-heure comprise)", () => {
    for (const s of [SEG, SEG2]) expect(schichtZeit(s)).toBe(segmentText(s));
    expect(bedarfName(B[1])).toBe(segmentText(SEG2));
    expect(bedarfName({ engagementId: "x" })).toBe(null);
  });
  it("AUS → la même chaîne (toBe) pour les quatre formes ; AN → aucune des ids connus, le plus long d'abord", () => {
    const formen = [
      "Nein. Zusammen auf KW51-2026|1|0 bleibt 1 × 150 unbesetzt – das ganze Team (8 Std.) kann nicht arbeiten. MA-01 kann nur an einer Stelle arbeiten.",   // l. 50
      "Ja, unter Vorbehalt: beide Teams sind zusammen besetzbar, aber noch zu bestätigen (Nord, KW51-2026|1|0).",   // l. 57
      "Ja. Beide Baustellen sind zusammen besetzt, keine Schicht bleibt offen; MA-01 arbeitet bei KW51-2026|0|0 und KW51-2026|1|10.",   // l. 59
      "Bedarf KW51-2026|1|10 wurde doppelt gemeldet und einmal gezählt.",   // motor l. 127
    ];
    for (const t of formen) { expect(textOhneIds(t, B, aus)).toBe(t); expect(textOhneIds(t, B, an)).not.toMatch(ID_ROH); }
    expect(textOhneIds(formen[2], B, an)).toBe(`Ja. Beide Baustellen sind zusammen besetzt, keine Schicht bleibt offen; MA-01 arbeitet bei ${NORD} und Baustelle West · ${segmentText(SEG)}.`);
    expect(textOhneIds(formen[1], B, an)).toBe(`Ja, unter Vorbehalt: beide Teams sind zusammen besetzbar, aber noch zu bestätigen (Nord, ${segmentText(SEG2)}).`);
  });
  it("id inconnu, autre code, pas de texte → inchangé même sous AN ; AUS → le même objet grund", () => {
    expect(textOhneIds("bei KW52-2026|9|9.", B, an)).toBe("bei KW52-2026|9|9.");
    const g = { code: "BEDARF_DOPPELT", text: "Bedarf KW51-2026|0|0 wurde doppelt gemeldet und einmal gezählt." };
    expect(bedarfDoppeltOhneId(g, { eingabe: { bedarfe: B } }, aus)).toBe(g);
    const h = { code: "ANDERS", text: g.text };
    expect(bedarfDoppeltOhneId(h, { eingabe: { bedarfe: B } }, an)).toBe(h);
    expect(textOhneIds(undefined, B, an)).toBe(undefined);
  });
});
