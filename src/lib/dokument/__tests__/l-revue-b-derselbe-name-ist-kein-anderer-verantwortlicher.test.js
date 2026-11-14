// ============================================================
//  l-revue-b (11.11.2026) · n°49 — TROIS LECTURES D'UN NOM DANS UNE SEULE
//  PORTE, ET LE JUGE DE LA MAISON N'EN ÉTAIT AUCUNE.
//
//  `versenden` juge le droit du responsable de collecte avec `gleicherName`
//  (n°321/n°322 : `namensSchluessel` plie la casse ET les espaces) — puis,
//  juste après, elle retrouvait le candidat avec `===`, et à défaut avec un
//  `toLowerCase()` qui ne plie PAS les espaces ; et plus bas, elle comparait
//  l'ancien responsable au nouveau avec `===` tout court.
//
//  CE QUE ÇA FAISAIT, avec un nom du plan écrit « Anna  Muster » (deux
//  espaces — tapé à la main dans un plan de semaine, c'est le cas que
//  `namensSchluessel` existe pour absorber) :
//   ① le droit PASSE (`gleicherName`), mais le candidat n'est pas retrouvé :
//      la personne est rangée sans `maId`, sans `drole` et SANS SON MOTIF
//      (`grund: null` au lieu de `"schicht"`). Un refus nomme toujours son
//      motif ; une attribution aussi — c'est ce motif que l'écran montre et
//      que le journal garde ;
//   ② au clic suivant, la MÊME personne écrite autrement n'était plus « le
//      même responsable » : le garde-fou de Q-B1 ⑥ (« rien n'est tiré, rien
//      ne sonne, rien n'est écrit ») était contourné, un PDF était tiré pour
//      rien et la circulation notait un « gesendet » avec ZÉRO cloche — un
//      envoi que personne n'avait voulu.
//
//  Le banc ne monte aucune borne : il épingle le motif rangé et le fait que
//  le second clic reste une répétition.
//
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const GLOCKE = vi.hoisted(() => ({ lots: [] }));
vi.mock("../../../modules/notifications/repository.js", () => ({
  notificationsRepository: {
    async sendeAlle(liste) { GLOCKE.lots.push(liste); return liste; },
    async sende(n) { GLOCKE.lots.push([n]); return n; },
  },
}));

const { MEM, setDemo, sGet, sSeriell } = await import("../../storage.js");
const { setVerlaufAkteur, EVENTLOG_KEY } = await import("../../verlauf.js");
const { dokumentAblage, DOKUMENTE_KEY } = await import("../ablage.js");
const { UMLAUF_ART, SAMMEL_GRUND, sammelKandidaten } = await import("../vertrauen.js");
await import("jspdf");
await import("jspdf-autotable");

const GABARIT = {
  id: "P-VORLAGE-REVB49", version: "V0.1 (erfunden)", titel: "P-Prüfbogen Musterstadt",
  kopf: [{ feld: "akte", label: "AKTE" }],
  abschnitte: [{ art: "felder", titel: "A. Leistung", felder: [{ feld: "leistung_soll", label: "SOLL" }] }],
  unterschriften: [{ label: "Ort, Datum" }],
};
//  Le plan porte DEUX espaces. C'est la seule différence de tout ce banc.
const IM_PLAN = "Anna  Muster";
const GETIPPT = "Anna Muster";
const EINSAETZE = [{ id: "e1", datum: "2026-09-28", name: IM_PLAN, funktion: "150 SA",
  zweitfunktion: "", von: "06:00", bis: "14:00", status: "", sid: null }];
const LESER = { name: "Berta Muster", maId: "ma-berta", an: "ma-berta" };

const dok = async () => (await sGet(DOKUMENTE_KEY, []))[0];
//  Le journal s'écrit en file : on la vide avant de le lire.
async function spuren(aktion) {
  await sSeriell(EVENTLOG_KEY, async () => null);
  await sSeriell(EVENTLOG_KEY, async () => null);
  return (await sGet(EVENTLOG_KEY, [])).filter((x) => x.aktion === aktion);
}
const gesendetZeilen = (d) => (d.umlauf || []).filter((u) => u.art === UMLAUF_ART.GESENDET);

beforeEach(async () => {
  setDemo(true);
  GLOCKE.lots.length = 0;
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  setVerlaufAkteur({ name: "Clara Muster", drole: "disposition" });
  const e = await dokumentAblage.entwurfAnlegen({
    vorlage: GABARIT.id, vorlageVersion: GABARIT.version, akte: "AKTE-REVB49", baustelle: "28.09-04.10.26|0",
    zeitraum: { von: "2026-09-28", bis: "2026-10-04" },
    felder: { akte: { wert: "AKTE-REVB49", schicht: "plan", herkunft: "Aktenregister" },
      leistung_soll: { wert: "100 m", schicht: "plan", herkunft: "Wochenplan" } },
    von: "Clara Muster",
  });
  expect(e.refus, JSON.stringify(e.refus || {})).toBeFalsy();
});

describe("versenden · le même nom, écrit autrement, n'est pas un autre responsable", () => {
  it("témoin — le candidat existe bien, et il porte le nom du plan avec son motif", () => {
    const k = sammelKandidaten(EINSAETZE, GABARIT, { profile: null });
    expect(k.map((x) => [x.name, x.grund])).toEqual([[IM_PLAN, SAMMEL_GRUND.SCHICHT]]);
  });

  it("① le responsable admis garde SON MOTIF, même si l'écran a plié les espaces", async () => {
    const r = await dokumentAblage.versenden((await dok()).id, GABARIT, {
      empfaenger: [LESER], einsaetze: EINSAETZE, sammelverantwortlicher: GETIPPT, von: "Clara Muster",
    });
    expect(r.refus, JSON.stringify(r.refus || {})).toBeFalsy();
    expect(r.gesendet).toBe(1);
    // ← rouge avant : `grund: null`, le motif de l'admission était perdu.
    expect(r.sammelverantwortlicher.grund).toBe(SAMMEL_GRUND.SCHICHT);
    expect(r.sammelverantwortlicher.name, "le nom rangé est celui du candidat").toBe(IM_PLAN);
    expect((await dok()).sammelverantwortlicher.grund).toBe(SAMMEL_GRUND.SCHICHT);
  }, 60000);

  it("② le second clic reste une répétition : rien n'est tiré, rien ne sonne, rien n'est écrit", async () => {
    const un = await dokumentAblage.versenden((await dok()).id, GABARIT, {
      empfaenger: [LESER], einsaetze: EINSAETZE, sammelverantwortlicher: IM_PLAN, von: "Clara Muster",
    });
    expect(un.refus, JSON.stringify(un.refus || {})).toBeFalsy();
    const avant = await dok();
    expect(gesendetZeilen(avant)).toHaveLength(1);
    GLOCKE.lots.length = 0;

    //  Le MÊME geste, le nom écrit comme l'écran le plie.
    const deux = await dokumentAblage.versenden(avant.id, GABARIT, {
      empfaenger: [LESER], einsaetze: EINSAETZE, sammelverantwortlicher: GETIPPT, von: "Clara Muster",
    });
    expect(deux.refus, JSON.stringify(deux.refus || {})).toBeFalsy();
    // ← rouge avant : `wiederholung: false`, un PDF tiré et une ligne de plus.
    expect(deux.wiederholung).toBe(true);
    expect(deux.gesendet).toBe(0);
    expect(GLOCKE.lots.flat(), "aucune cloche").toHaveLength(0);

    const apres = await dok();
    expect(gesendetZeilen(apres), "la circulation ne note pas un envoi à personne").toHaveLength(1);
    expect(apres.ausgabe.dateiId).toBe(avant.ausgabe.dateiId);
    expect(apres.verteilt.am, "la marque de distribution ne se redate pas").toBe(avant.verteilt.am);
    expect(await spuren("ausgangsdokument_gesendet"), "un seul envoi raconté").toHaveLength(1);
    expect(await spuren("ausgangsdokument_exportiert"), "un seul tirage").toHaveLength(1);
  }, 60000);

  it("③ un VRAI changement de responsable reste un changement — le garde-fou ne ferme pas trop", async () => {
    const einsaetze2 = [...EINSAETZE, { ...EINSAETZE[0], id: "e2", name: "Cem Muster" }];
    await dokumentAblage.versenden((await dok()).id, GABARIT, {
      empfaenger: [LESER], einsaetze: einsaetze2, sammelverantwortlicher: IM_PLAN, von: "Clara Muster",
    });
    const avant = await dok();
    const deux = await dokumentAblage.versenden(avant.id, GABARIT, {
      empfaenger: [LESER], einsaetze: einsaetze2, sammelverantwortlicher: "Cem Muster", von: "Clara Muster",
    });
    expect(deux.refus, JSON.stringify(deux.refus || {})).toBeFalsy();
    expect(deux.wiederholung).toBe(false);
    expect(deux.sammelverantwortlicher.name).toBe("Cem Muster");
    expect(deux.sammelverantwortlicher.grund).toBe(SAMMEL_GRUND.SCHICHT);
  }, 60000);

  it("④ une personne hors liste est toujours refusée, et le refus nomme les candidats", async () => {
    const r = await dokumentAblage.versenden((await dok()).id, GABARIT, {
      empfaenger: [LESER], einsaetze: EINSAETZE, sammelverantwortlicher: "Dora Muster", von: "Clara Muster",
    });
    expect(r.refus && r.refus.code).toBe("sammelverantwortlicher_nicht_berechtigt");
    expect(JSON.stringify(r.refus)).toContain(IM_PLAN);
  }, 60000);
});
