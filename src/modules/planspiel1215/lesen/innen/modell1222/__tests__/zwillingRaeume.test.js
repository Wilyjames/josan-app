// C2-PS-INNEN-W3 — les pièces du Zwilling (objets du modèle de MOTOR, raison exacte sans source) et « aucun objet arrêté sans geste ». Données inventées.
import { describe, it, expect } from "vitest";
import { ORTE } from "./_orte.js";
import { motorRaeume, zwillingRaeume, OHNE_QUELLE, EINZELN } from "../zwillingRaeume.js";
import { fensterDazu, handObjekt, SCHIRM_VON } from "../hilfeGesten.js";
import { vertragFehler } from "../_vertrag.js";
import { motorModell } from "../../../../host/plan1222/motor/modell.js";
import { probe, JETZT, KARTE } from "../../../../host/plan1222/motor/__tests__/_probe.js";
import { handFuer } from "../../../../host/plan1222/hand/gesten.js";

const motor = (mehr = {}, profil = "chefin") => motorModell({ ...probe(), ...mehr }, { jetzt: JETZT, profil });
const S = { netz: { pfad: "/tagesberichte_team", name: "Abläufe" }, zwilling: { pfad: "/mein_zwilling", name: "Mein Zwilling" }, regler: { pfad: "/zwilling_regler", name: "Regler" } };
const je = (r) => Object.fromEntries(r.objekte.map((o) => [o.id, o]));

describe("le bâtiment du Zwilling", () => {
  it("plus aucune pièce « Stand nicht gelesen » : des objets, ou la raison exacte", () => {
    for (const d of ["zwilling", "werkstatt"]) { const Z = ORTE[d](); expect(vertragFehler(Z)).toEqual([]);
      for (const s of Z.achse.stufen) expect(Z.objekte.some((o) => o.stufe === s.id) || (s.leerSatz && s.leer !== "Stand nicht gelesen"), `${d} ${s.name}: ${s.leer}`).toBeTruthy(); }
    const W = ORTE.werkstatt().achse.stufen, l = (id) => W.find((s) => s.id === id); expect([l("katalog").leer, l("fenster").leer]).toEqual([OHNE_QUELLE.katalog[0], OHNE_QUELLE.fenster[0]]);
  });
  it("les objets : ce que le modèle de MOTOR dit, ni plus ni moins", () => {
    const m = motor(), R = motorRaeume(m, { leitung: true, schirme: S, karte: KARTE });
    expect(R.stoerungen.objekte.length).toBe(m.stoerungen.da.length); expect(R.vorausschau.objekte.length).toBe(m.stoerungen.voraus.length); expect(R.vorschlaege.objekte.length).toBe(m.lauf.schlaegtVor.length);
    expect(R.haende.objekte.length).toBe(m.lauf.gebremst.length + m.lauf.einspruch.length + m.lauf.getan.length);
    const g = je(R.regler); expect(g["regler:k4"]).toMatchObject({ zustand: "offen", kurz: "Fehler klären" }); expect(g["regler:k2"].kurz).toBe("Stufe 3 möglich"); expect(g["regler:k5"]).toBeUndefined();   // Lohn : jamais une ligne
    expect(R.regler.objekte.filter((o) => /^regler:stufe/.test(o.id)).map((o) => o.grund)).toEqual(m.autonomie.jeStufe.filter((s) => s.anzahl).map((s) => `${s.anzahl} ${s.anzahl === 1 ? "Aktion" : "Aktionen"}`));
    expect(R.stimme.objekte[0].name).toBe("2 Glocken"); expect(R.zeit.objekte.map((o) => o.name)).toEqual(["Letzter Durchgang", "Nächster Durchgang"]);
    const u = je(R.umsetzung); expect(u["anschluss:7"]).toMatchObject({ zustand: "blockiert", kurz: "noch nicht verbunden" }); expect(u["schalter:alle"].grund).toBe("6 an, 1 nicht an");
    expect(JSON.stringify(R)).not.toMatch(/GEHEIM|undefined|NaN/); expect(JSON.stringify(R)).not.toMatch(/\d+,\d\d €/);
  });
  it("un geste du Netz se décide dans le Cockpit, un ordre du Zwilling dans « Mein Zwilling » ; sans le droit : aucun bouton", () => {
    const o = motorRaeume(motor(), { leitung: true, schirme: S }).vorschlaege.objekte, z = (x) => x.gesten[0] && decodeURIComponent(x.gesten[0].ziel);
    expect(z(o.find((x) => /netz/.test(x.id)))).toContain("/tagesberichte_team"); expect(z(o.find((x) => /auftrag/.test(x.id)))).toContain("/mein_zwilling");
    expect(motorRaeume(motor(), { leitung: true }).vorschlaege.objekte.flatMap((x) => x.gesten)).toEqual([]);
  });
  it("lecture tombée : « nicht gelesen » et nommée ; profil sans Leitung : dit pour qui ; jamais un zéro", () => {
    const leer = motorRaeume(null, { leitung: true }); for (const k of ["stoerungen", "regler", "vorschlaege", "stimme", "zeit", "umsetzung"]) { expect(leer[k].objekte, k).toEqual([]); expect(leer[k].leer[0], k).toBe("nicht gelesen"); }
    const ohne = motorRaeume(motor({ leitung: null, netzVerlauf: null, autonomie: null }, "teamleiter"), { leitung: false }); for (const k of ["regler", "stimme", "zeit"]) { expect(ohne[k].leer[0], k).toBe("nur für die Leitung"); expect(ohne[k].leer[1]).toContain("Geschäftsführung"); }
    const Z = zwillingRaeume({ achse: { stufen: [{ id: "regler", name: "Regler", leer: "Stand nicht gelesen" }] }, objekte: [], nichtGelesen: [] }, null, { leitung: true }); expect(Z.nichtGelesen).toEqual(["Regler"]); expect(zwillingRaeume(null, null)).toBeNull();
  });
  it("un passage en retard arrête la pièce Zeit ; erreurs répétées : « System » attend l'Administrator", () => {
    const p = probe(), R = motorRaeume(motor({ leitung: { ...p.leitung, letzter_lauf: new Date(JETZT - 5 * 3600000).toISOString() } }), { leitung: true, schirme: S, fehler: 2 });
    expect(R.zeit.objekte).toHaveLength(1); expect(R.zeit.objekte[0]).toMatchObject({ zustand: "blockiert", verantwortlich: "Administrator" });
    expect(je(R.umsetzung)["system:fehler"]).toMatchObject({ zustand: "offen", grund: "2 wiederholte Fehler in 14 Tagen" }); expect(je(motorRaeume(motor(), { fehler: 0 }).umsetzung)["system:fehler"].zustand).toBe("ok"); expect(je(motorRaeume(motor(), {}).umsetzung)["system:fehler"]).toBeUndefined();
  });
  it("beaucoup d'objets : comptés, jamais tus", () => {
    const m = motor(), viele = Array.from({ length: 40 }, (_, i) => ({ ...m.stoerungen.da[0], id: `x${i}` })), o = motorRaeume({ ...m, stoerungen: { ...m.stoerungen, da: viele } }, {}).stoerungen.objekte;
    expect(o).toHaveLength(EINZELN + 1); expect(o.at(-1).name).toBe(`${40 - EINZELN} weitere Störungen`);
  });
});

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
