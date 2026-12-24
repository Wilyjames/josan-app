// GF-21 · COCKPIT-TEST K23.7 (train 41) — « un même fait vu TROIS jours sur VINGT-HUIT n'est plus
// un fait : c'est un problème d'organisation ». Derrière l'interrupteur AUS
// `read_from["koordination:befund_wiederkehr"] = "an"`.
//
// Les cinq promesses :
//   ① AUS (le défaut) : la porte n'écrit RIEN et ne pose AUCUNE tâche ;
//   ② EIN : au troisième jour DISTINCT, une Aufgabe « wichtig » naît pour le Teamleiter ;
//   ③ deux passages le même matin ne font pas deux occurrences, et la fenêtre oublie le vieux ;
//   ④ après la tâche, le compteur de CE fait repart à zéro — elle ne renaît pas le lendemain ;
//   ⑤ la tâche passe par la PORTE des tâches, et K23.9 (GF-19) ne lui réclame pas de Termin.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { koordinationRepository, KOORD_KEY } from "../repository.js";
import { faktenVerlaufLauf } from "../faktenVerlauf.js";
import {
  wiederkehrTage, istWiederkehrend, wiederkehrendeFakten, wiederkehrAufgabe, todoFehler,
  BEFUND_WIEDERKEHR_SCHALTER, befundWiederkehrAn, WIEDERKEHR_MAL, WIEDERKEHR_TAGE,
  WIEDERKEHR_REF_TABELLE, FRIST_PFLICHT_SCHALTER,
} from "../logic.js";

const ein = (extra = {}) => schalterLeserSetzen(() => ({ [BEFUND_WIEDERKEHR_SCHALTER]: "an", ...extra }));
const FAKT = { id: "f1", text: "Lieferung fehlt", ziel: "material" };
const lies = async () => (MEM[KOORD_KEY] ? JSON.parse(JSON.stringify(MEM[KOORD_KEY])) : null);

// rot-o (11.12, PIN) : bombe de date — la fenêtre de 28 jours se compte depuis l'horloge (wiederkehrTage, jetzt = new Date()) ;
// les jours du banc (12.–15.11.2026) en sont sortis le 11.12. L'horloge (Date seule) est figée au matin du 15.11.2026,
// le lendemain du troisième jour : mêmes jours, mêmes assertions, même règle.
beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-15T08:00:00Z")); });
afterEach(() => vi.useRealTimers());
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });
afterEach(() => schalterLeserSetzen(null));

describe("GF-21 · les deux nombres de l'entscheid, nommés une seule fois", () => {
  it("la clé, le seuil et la fenêtre", () => {
    expect(BEFUND_WIEDERKEHR_SCHALTER).toBe("koordination:befund_wiederkehr");
    expect(WIEDERKEHR_MAL).toBe(2);   // 24.12 : « qui revient » = la deuxième fois (hier 3)
    expect(WIEDERKEHR_TAGE).toBe(28);
    expect(befundWiederkehrAn()).toBe(false);   // carte vide = AUS
  });
});

describe("GF-21 · la règle, sans magasin", () => {
  const jetzt = new Date("2026-11-14T08:00:00Z");
  it("③ la fenêtre dédouble, trie et oublie le vieux", () => {
    expect(wiederkehrTage(["2026-11-10", "2026-11-10", "2026-11-12"], { jetzt })).toEqual(["2026-11-10", "2026-11-12"]);
    expect(wiederkehrTage(["2026-09-01", "2026-11-12"], { jetzt })).toEqual(["2026-11-12"]);   // hors des 28 jours
    expect(wiederkehrTage(null, { jetzt })).toEqual([]);
    expect(wiederkehrTage(["  ", ""], { jetzt })).toEqual([]);
  });
  it("③ deux jours DISTINCTS, pas deux passages", () => {
    expect(istWiederkehrend(["2026-11-10", "2026-11-10", "2026-11-10"], { jetzt })).toBe(false);
    expect(istWiederkehrend(["2026-11-10", "2026-11-11"], { jetzt })).toBe(true);
    expect(istWiederkehrend(["2026-09-01", "2026-11-12"], { jetzt })).toBe(false);
  });
  it("wiederkehrendeFakten ne garde que ceux qui ont franchi le seuil, le plus répété d'abord", () => {
    const v = [
      { faktId: "a", tage: ["2026-11-10"] },
      { faktId: "b", tage: ["2026-11-10", "2026-11-11", "2026-11-12", "2026-11-13"] },
      { faktId: "c", tage: ["2026-11-10", "2026-11-11", "2026-11-12"] },
    ];
    expect(wiederkehrendeFakten(v, { jetzt }).map((e) => e.faktId)).toEqual(["b", "c"]);
    expect(wiederkehrendeFakten(null, { jetzt })).toEqual([]);
  });
  it("⑤ la tâche dit que le problème est la RÉPÉTITION, et K23.9 ne lui réclame pas de Termin", () => {
    const a = wiederkehrAufgabe({ faktId: "f1", text: "Lieferung fehlt", tage: ["2026-11-10", "2026-11-11", "2026-11-12"] });
    expect(a.besitzerRolle).toBe("teamleiter");
    expect(a.prioritaet).toBe("wichtig");
    expect(a.quelle).toBe("auto_vorschlag");
    expect(a.refTabelle).toBe(WIEDERKEHR_REF_TABELLE);
    expect(a.refId).toBe("f1");
    expect(a.titel).toBe("Organisatorisches Problem klären: Lieferung fehlt");
    expect(a.beschreibung).toContain("3× in 4 Wochen");
    expect(wiederkehrAufgabe({})).toBe(null);
    expect(wiederkehrAufgabe(null)).toBe(null);
    // K23.9 (GF-19) allumé en même temps : un auto_vorschlag n'est confié par personne
    schalterLeserSetzen(() => ({ [FRIST_PFLICHT_SCHALTER]: "an" }));
    expect(todoFehler(a)).toBe(null);
  });
  it("le journal pur : un jour par jour, et le compteur repart après le seuil", () => {
    const base = { verlauf: [{ faktId: "f1", tage: ["2026-11-12", "2026-11-13"], gemeldet: [] }], fakten: [FAKT] };
    const r = faktenVerlaufLauf({ ...base, heute: "2026-11-14", jetzt: () => "T" });
    expect(r.faellig.map((e) => e.faktId)).toEqual(["f1"]);
    expect(r.verlauf[0].tage).toEqual([]);                 // ④ remis à zéro
    expect(r.verlauf[0].gemeldet).toEqual(["T"]);          // signalement daté
    // le même matin une seconde fois : rien de neuf
    const r2 = faktenVerlaufLauf({ verlauf: r.verlauf, fakten: [FAKT], heute: "2026-11-14", jetzt: () => "T2" });
    expect(r2.faellig).toEqual([]);
    expect(r2.verlauf[0].tage).toEqual(["2026-11-14"]);
    // sans fait mesuré, le journal n'est pas touché
    expect(faktenVerlaufLauf({ verlauf: r.verlauf, fakten: [], heute: "2026-11-14" }).verlauf).toEqual(r.verlauf);
  });
});

describe("GF-21 · la porte, avec le magasin", () => {
  it("① AUS : rien n'est écrit, aucune tâche n'est posée", async () => {
    for (const tag of ["2026-11-12", "2026-11-13", "2026-11-14"]) {
      expect(await koordinationRepository.faktenGesehen({ fakten: [FAKT], tag })).toEqual({ neueAufgaben: [] });
    }
    const S = await lies();
    expect(S === null || !(S.faktenVerlauf || []).length).toBe(true);
    expect((await koordinationRepository.uebersicht()).todos.filter((t) => t.refTabelle === WIEDERKEHR_REF_TABELLE)).toEqual([]);
  });

  it("② EIN : rien le premier jour, une Aufgabe au deuxième", async () => {
    ein();
    expect((await koordinationRepository.faktenGesehen({ fakten: [FAKT], tag: "2026-11-12" })).neueAufgaben).toEqual([]);
    expect((await koordinationRepository.faktenGesehen({ fakten: [FAKT], tag: "2026-11-12" })).neueAufgaben).toEqual([]);   // le même jour vu deux fois : toujours un jour
    const r = await koordinationRepository.faktenGesehen({ fakten: [FAKT], tag: "2026-11-13" });
    expect(r.neueAufgaben.length).toBe(1);
    const t = r.neueAufgaben[0];
    expect(t.besitzerRolle).toBe("teamleiter");
    expect(t.prioritaet).toBe("wichtig");
    expect(t.refTabelle).toBe(WIEDERKEHR_REF_TABELLE);
    expect(t.refId).toBe("f1");
    // ⑤ elle est passée par la porte des tâches : elle est dans la liste, avec un id
    const liste = (await koordinationRepository.uebersicht()).todos.filter((x) => x.refTabelle === WIEDERKEHR_REF_TABELLE);
    expect(liste.length).toBe(1);
    expect(liste[0].id).toBeTruthy();
  });

  it("④ pas deux fois la même : tâche encore ouverte, puis compteur reparti à zéro", async () => {
    ein();
    for (const tag of ["2026-11-13", "2026-11-14"]) await koordinationRepository.faktenGesehen({ fakten: [FAKT], tag });
    // le lendemain, la tâche est encore ouverte : rien ne s'empile
    const r = await koordinationRepository.faktenGesehen({ fakten: [FAKT], tag: "2026-11-15" });
    expect(r.neueAufgaben).toEqual([]);
    expect((await koordinationRepository.uebersicht()).todos.filter((x) => x.refTabelle === WIEDERKEHR_REF_TABELLE).length).toBe(1);
    // et le journal est bien reparti de zéro : un seul jour noté depuis
    const S = await lies();
    expect(S.faktenVerlauf.find((e) => e.faktId === "f1").tage).toEqual(["2026-11-15"]);
  });

  it("un fait sans identifiant n'entre jamais au journal", async () => {
    ein();
    expect(await koordinationRepository.faktenGesehen({ fakten: [{ text: "sans id" }], tag: "2026-11-14" })).toEqual({ neueAufgaben: [] });
    expect(await koordinationRepository.faktenGesehen({})).toEqual({ neueAufgaben: [] });
    const S = await lies();
    expect(S === null || !(S.faktenVerlauf || []).length).toBe(true);
  });
});
