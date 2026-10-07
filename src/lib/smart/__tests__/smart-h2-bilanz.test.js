// ============================================================
//  SMART v2 · LOT H, PARTIE 2 — LA BOUCLE FERMÉE (« Was hat Josan diese
//  Woche verhindert ? »).
//
//  Les files sortent de la VRAIE `entscheidungen()`, l'empreinte d'un refus
//  de la VRAIE `faktAbdruck` : aucune forme supposée.
//
//  CE BANC TIENT :
//   ① « angenommen » SEULEMENT si la tâche a disparu, que sa source a répondu,
//     ET qu'un geste tracé la touche dans la période ;
//   ② TÉMOIN : la même disparition SANS geste se dit « verschwunden » ; une
//     source muette aussi, avec sa raison ;
//   ③ un report : revenu, résolu, ou encore repoussé ;
//   ④ un refus garde son motif, et dit si le fait est encore là ou s'est
//     aggravé ;
//   ⑤ les décisions nommées de la période, avec leur motif ;
//   ⑥ trois états ; une source non lue ne fait pas une liste vide.
// ============================================================
import { describe, it, expect } from "vitest";
import { bilanzFuer, BILANZ_STAND, DANACH } from "../bilanz.js";
import { entscheidungen } from "../../entscheidungen.js";
import { faktAbdruck } from "../../kompass.js";

const JETZT = "2026-10-07T08:00:00.000Z";
const ZR = { von: "2026-10-05", bis: "2026-10-11" };
const file = (welt) => entscheidungen({ jetzt: JETZT, ...welt });
const problem = (sid, name = "Musterstadt") => ({ sid, name, baustelle: name });

// Avant : deux Schichten à problème. Après : la première a disparu.
const VORHER = file({ problemSchichten: [problem("s1"), problem("s2")] });
const NACHHER = file({ problemSchichten: [problem("s2")] });
const ID1 = VORHER.find((e) => !e.nichtGemessen && e.objekte && JSON.stringify(e).includes("s1")).id;
const ID2 = VORHER.find((e) => !e.nichtGemessen && e.id !== ID1 && e.regel === "schicht_problem").id;

describe("Bilanz · ① ② ce qui a disparu", () => {
  it("le monde du banc porte bien deux faits avant, un après", () => {
    expect(VORHER.filter((e) => e.regel === "schicht_problem" && !e.nichtGemessen)).toHaveLength(2);
    expect(NACHHER.filter((e) => e.regel === "schicht_problem" && !e.nichtGemessen)).toHaveLength(1);
  });
  it("① avec un geste tracé dans la période : angenommen, avec sa source et sa date", () => {
    const b = bilanzFuer({ entscheidungenVorher: VORHER, entscheidungenNachher: NACHHER, zeitraum: ZR,
      verlauf: [{ ts: "2026-10-06T10:00:00.000Z", aktion: "assistent_auftrag_ausgefuehrt", akteur: "Gerda Muster", ref: ID1 }],
      aufschuebe: [], akten: [] });
    expect(b.angenommen.liste).toEqual([{ id: ID1, regel: "schicht_problem", text: expect.any(String),
      quelle: "verlauf", aktion: "assistent_auftrag_ausgefuehrt", wer: "Gerda Muster", zeit: "2026-10-06T10:00:00.000Z" }]);
    expect(b.verschwunden.liste).toEqual([]);
  });
  it("② TÉMOIN : sans geste, ou avec un geste hors période, « verschwunden, Ursache nicht gemessen »", () => {
    const ohne = bilanzFuer({ entscheidungenVorher: VORHER, entscheidungenNachher: NACHHER, zeitraum: ZR,
      verlauf: [{ ts: "2026-09-01T10:00:00.000Z", aktion: "x", ref: ID1 }], aufschuebe: [], akten: [] });
    expect(ohne.angenommen.liste).toEqual([]);
    expect(ohne.verschwunden.liste.map((v) => [v.id, v.grund])).toEqual([[ID1, "ohne_geste"]]);
  });
  it("② une source muette après : la cause est « quelle_stumm », jamais « angenommen »", () => {
    const stumm = file({});
    const b = bilanzFuer({ entscheidungenVorher: VORHER, entscheidungenNachher: stumm, zeitraum: ZR,
      verlauf: [{ ts: "2026-10-06T10:00:00.000Z", aktion: "x", ref: ID1 }], aufschuebe: [], akten: [] });
    expect(b.angenommen.liste).toEqual([]);
    expect(b.verschwunden.liste.every((v) => v.grund === "quelle_stumm")).toBe(true);
  });
});

describe("Bilanz · ③ ④ reports et refus", () => {
  const e2 = NACHHER.find((e) => e.id === ID2);
  it("③ un report échu revient, un report qui court est encore repoussé, une tâche partie est résolue", () => {
    const b = bilanzFuer({ entscheidungenVorher: VORHER, entscheidungenNachher: NACHHER, zeitraum: ZR, verlauf: [], akten: [],
      aufschuebe: [
        { id: ID2, art: "vertagt", grund: "Kunde ruft zurück", bis: "2026-10-06", wer: "Gerda Muster", zeit: "2026-10-05T09:00:00Z" },
        { id: ID2, art: "vertagt", grund: "nach dem Termin", bis: "2026-10-20", zeit: "2026-10-06T09:00:00Z" },
        { id: ID1, art: "vertagt", grund: "morgen", bis: "2026-10-06", zeit: "2026-10-05T09:00:00Z" },
      ] });
    expect(b.vertagt.liste.map((v) => v.danach)).toEqual([DANACH.WIEDER_DA, DANACH.NOCH_VERTAGT, DANACH.GELOEST]);
  });
  it("④ un refus garde son motif ; le fait encore là, ou aggravé", () => {
    const leicht = { ...e2, schwere: "info" };
    const b = bilanzFuer({ entscheidungenVorher: VORHER, entscheidungenNachher: NACHHER, zeitraum: ZR, verlauf: [], akten: [],
      aufschuebe: [
        { id: ID2, art: "abgelehnt", grund: "kein Problem", zeit: "2026-10-05T09:00:00Z", abdruck: faktAbdruck(e2) },
        { id: ID2, art: "abgelehnt", grund: "war harmlos", zeit: "2026-10-05T10:00:00Z", abdruck: faktAbdruck(leicht) },
      ] });
    expect(b.abgelehnt.liste.map((v) => [v.grund, v.danach])).toEqual([
      ["kein Problem", DANACH.TROTZDEM_DA], ["war harmlos", DANACH.VERSCHAERFT]]);
  });
});

describe("Bilanz · ⑤ ⑥ décisions et états", () => {
  it("⑤ une décision nommée de la période, avec son motif ; elle n'est pas comptée comme disparue", () => {
    const b = bilanzFuer({ entscheidungenVorher: VORHER, entscheidungenNachher: NACHHER, zeitraum: ZR, verlauf: [], aufschuebe: [],
      akten: [{ id: ID1, grund: "Schicht wurde storniert", wer: "Gerda Muster", zeit: "2026-10-06T08:00:00Z" },
        { id: "alt", grund: "vor der Woche", zeit: "2026-09-01T08:00:00Z" }] });
    expect(b.geschlossen.liste.map((g) => [g.id, g.grund])).toEqual([[ID1, "Schicht wurde storniert"]]);
    expect(b.verschwunden.liste).toEqual([]);
  });
  it("⑥ trois états, et une source non lue le dit dans SA liste", () => {
    expect(bilanzFuer({}).stand).toBe(BILANZ_STAND.NICHT_GELESEN);
    const leer = bilanzFuer({ entscheidungenVorher: NACHHER, entscheidungenNachher: NACHHER, verlauf: [], aufschuebe: [], akten: [], zeitraum: ZR });
    expect(leer.stand).toBe(BILANZ_STAND.LEER);
    expect(leer.vollstaendig).toBe(true);
    const teil = bilanzFuer({ entscheidungenVorher: VORHER, entscheidungenNachher: NACHHER, verlauf: null, aufschuebe: [], akten: [], zeitraum: ZR });
    expect(teil.angenommen.gelesen).toBe(false);
    expect(teil.verschwunden.liste[0].grund).toBe("verlauf_nicht_gelesen");
    expect(teil.vollstaendig).toBe(false);
  });
});
