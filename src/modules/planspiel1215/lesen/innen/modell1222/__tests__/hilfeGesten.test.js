// C2-PS-INNEN-W3 — « aucun objet arrêté sans geste » dans tous les bâtiments, et les erreurs répétées de l'app dans « Umsetzung ». Données inventées.
import { describe, it, expect } from "vitest";
import { ORTE } from "./_orte.js";
import { fensterDazu, handObjekt, systemDazu, SCHIRM_VON } from "../hilfeGesten.js";
import { vertragFehler } from "../_vertrag.js";
import { handFuer } from "../../../../host/plan1222/hand/gesten.js";

describe("aucun objet arrêté sans geste", () => {
  const PROFIL = { chefin: 1, statistiker: 1, projektmanager: 1, administrator: "master", teamleiter: 1 };
  const e = (d) => (d === "werkstatt" ? { domaene: "zwilling" } : PROFIL[d] ? { domaene: "profil", ziel: PROFIL[d] === 1 ? d : PROFIL[d] } : { domaene: d });
  it.each(Object.keys(ORTE))("%s : chaque objet arrêté a un écran, ou le nom de celui qui le tient", (d) => {
    for (const rechte of [Object.values(SCHIRM_VON).map((s) => s.view), []]) for (const o of fensterDazu(ORTE[d](), e(d), rechte).objekte.filter((x) => x.zustand === "blockiert")) {
      expect(o.gesten.length, `${d} ${o.id}`).toBeGreaterThan(0); for (const g of o.gesten) expect(g.ziel || g.wer, `${d} ${o.id}`).toBeTruthy(); }
  });
  it.each(Object.keys(ORTE))("%s : la main unique connaît chaque objet arrêté ou en attente", (d) => { for (const o of ORTE[d]().objekte.filter((x) => ["blockiert", "offen"].includes(x.zustand))) expect(handFuer(handObjekt(o)).length, o.id).toBeGreaterThan(0); });
  it("un geste déjà là reste seul ; en ordre ou pièce : rien ; un identifiant de l'app garde son type, le reste est une tâche", () => {
    const o = { id: "x:1", zustand: "blockiert", gesten: [{ id: "g", name: "G", ziel: "/x" }] }; expect(fensterDazu({ objekte: [o] }, { domaene: "finanzen" }, ["finanzen"]).objekte[0]).toBe(o);
    expect(handObjekt({ id: "fahrzeug:f1", name: "Wagen", zustand: "ok" })).toBeNull(); expect(handObjekt({ id: "r", raum: true, zustand: "blockiert" })).toBeNull();
    expect(handObjekt({ id: "fahrzeug:f1", name: "Wagen", zustand: "offen" })).toEqual({ typ: "fahrzeug", id: "f1", name: "Wagen" }); expect(handObjekt({ id: "ohnebett:m1", name: "Anna Muster · kein Bett eingetragen", zustand: "offen" })).toEqual({ typ: "person", id: "m1", name: "Anna Muster" });
    expect(handFuer(handObjekt({ id: "rechnung:MUSTER-1", name: "Rechnung", zustand: "blockiert" })).map((g) => g.name)).toEqual(["Aufgabe zuweisen"]);
  });
});

describe("« System » : les erreurs répétées de la Diagnose dans la Werkstatt", () => {
  const system = (n, rechte = ["diagnose"]) => systemDazu(ORTE.werkstatt(), n, rechte).objekte.find((o) => o.id === "system:fehler");
  it("lues : l'objet dit le nombre, zéro compris ; l'écran seulement à qui l'ouvre ; le contrat tient", () => {
    expect(system(2)).toMatchObject({ stufe: "umsetzung", zustand: "offen", grund: "2 wiederholte Fehler in 14 Tagen", gesten: [{ name: "Diagnose öffnen" }] });
    expect(system(0)).toMatchObject({ zustand: "ok", grund: "Keine wiederholten Fehler in 14 Tagen", gesten: [] }); expect(system(1, []).gesten).toEqual([]);
    expect(vertragFehler(systemDazu(ORTE.werkstatt(), 2, []))).toEqual(vertragFehler(ORTE.werkstatt()));
  });
  it("pas lues, ou un autre bâtiment : rien n'est inventé", () => { const W = ORTE.werkstatt(), Z = ORTE.zwilling(); expect(systemDazu(W, null)).toBe(W); expect(systemDazu(Z, 3)).toBe(Z); });
});
