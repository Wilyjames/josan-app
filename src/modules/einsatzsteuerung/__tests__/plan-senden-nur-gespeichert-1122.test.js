// ============================================================
//  HOTFIX 22.11.2026 (7) · « PLAN SENDEN » N'ENVOIE QUE CE QUI EST ENREGISTRÉ.
//  Ordre du propriétaire (22.11) : « Beaucoup de personnes ont eu des problèmes pour confirmer leur
//  Schicht. Corrige tout, même Plan senden. »
//
//  CONSTAT. `planAnAlleSenden` envoie la semaine DE L'ÉCRAN. Quand une écriture a été refusée
//  (blocage, autre appareil, droit) ou n'est pas encore partie, l'écran porte des Schichten que le
//  serveur n'a pas : l'homme reçoit « bitte bestätigen » pour une Schicht qui n'existe pas dans son
//  compte — il ne peut pas la confirmer.
//  CORRECTIF, clé planung:senden_nur_gespeichert_1122 (AUS par défaut) : avant d'envoyer, l'écran
//  est comparé à la semaine que cette page tient du serveur (`planBasis`). Une Schicht de l'écran
//  absente du serveur, même après une courte attente : rien ne part, et le message dit lesquelles.
//  Données inventées.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { emptyBlock } from "../../../lib/woche.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { SENDEN_NUR_GESPEICHERT_SCHALTER, sendenNurGespeichertAn, nichtGespeicherteSchichten, planNichtGespeichert } from "../planSendenGespeichert.js";

const zelle = (name, id) => ({ funktion: "100 SI", gemeldet: name, maId: id, abgerechnet: "", auto: "" });
const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
function woche(namen) {   // namen : { jour: nom }
  const b = emptyBlock();
  for (const d of Object.keys(namen)) { b.titles[d] = "Musterstadt"; b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "Musterbahn" }; }
  b.pers = [{ perDay: Array.from({ length: 7 }, (_, d) => (namen[d] ? zelle(namen[d], "ma-" + d) : leer())) }];
  return { tag: "16.11-22.11.26", monday: "2026-11-16", blocks: [b] };
}
const AN = () => schalterLeserSetzen(() => ({ [SENDEN_NUR_GESPEICHERT_SCHALTER]: "an" }));
const sofort = async () => {};
afterEach(() => schalterLeserSetzen(null));

describe("la clé", () => {
  it("son nom ; « an » seulement", () => {
    expect(SENDEN_NUR_GESPEICHERT_SCHALTER).toBe("planung:senden_nur_gespeichert_1122");
    for (const v of [undefined, "", "aus", "ein", true, "AN"]) { schalterLeserSetzen(() => ({ [SENDEN_NUR_GESPEICHERT_SCHALTER]: v })); expect(sendenNurGespeichertAn(), String(v)).toBe(false); }
    AN(); expect(sendenNurGespeichertAn()).toBe(true);
  });
});

describe("ce que l'écran porte et que le serveur n'a pas", () => {
  it("une Schicht en plus à l'écran, une personne changée : nommées ; l'écran en moins : rien", () => {
    const server = woche({ 0: "Anna Testperson" });
    expect(nichtGespeicherteSchichten(woche({ 0: "Anna Testperson" }), server)).toEqual([]);
    expect(nichtGespeicherteSchichten(woche({ 0: "Anna Testperson", 1: "Anna Testperson" }), server)).toEqual([{ name: "Anna Testperson", tag: 1 }]);
    expect(nichtGespeicherteSchichten(woche({ 0: "Bert Testperson" }), server)).toEqual([{ name: "Bert Testperson", tag: 0 }]);
    expect(nichtGespeicherteSchichten(woche({}), server)).toEqual([]);
  });
});

describe("la porte de « Plan senden »", () => {
  const ecran = woche({ 0: "Anna Testperson", 1: "Anna Testperson" });
  it("clé ÉTEINTE : rien n'est lu, rien n'est refusé (hier)", async () => {
    expect(await planNichtGespeichert(ecran, { basis: () => { throw new Error("ne doit pas être lu"); }, warten: sofort, lesen: async () => null })).toBe("");
  });
  it("clé ALLUMÉE : l'écran en avance sur le serveur → le motif, avec les Schichten ; rien ne part", async () => {
    AN();
    const r = await planNichtGespeichert(ecran, { basis: () => woche({ 0: "Anna Testperson" }), warten: sofort, lesen: async () => null });
    expect(r).toContain("noch nicht gespeichert"); expect(r).toContain("Anna Testperson (Di)"); expect(r).toContain("nichts gesendet");
  });
  it("clé ALLUMÉE : l'écriture arrive pendant l'attente → on envoie", async () => {
    AN(); let n = 0;
    expect(await planNichtGespeichert(ecran, { basis: () => (++n < 3 ? woche({ 0: "Anna Testperson" }) : ecran), warten: sofort, lesen: async () => null })).toBe("");
  });
  it("clé ALLUMÉE : écran et serveur pareils → on envoie ; base inconnue ou lecture tombée → on envoie (jamais un blocage inventé)", async () => {
    AN();
    expect(await planNichtGespeichert(ecran, { basis: () => ecran, warten: sofort, lesen: async () => null })).toBe("");
    expect(await planNichtGespeichert(ecran, { basis: () => null, warten: sofort, lesen: async () => null })).toBe("");
    expect(await planNichtGespeichert(ecran, { basis: () => { throw new Error("kaputt"); }, warten: sofort, lesen: async () => null })).toBe("");
  });
});

describe("22.11 (8) · la vérité est le SERVEUR, relu juste avant d'envoyer (plus seulement la base de cette page)", () => {
  const ecran = woche({ 0: "Anna Testperson", 1: "Anna Testperson" });
  it("la base de la page dit « pareil », mais le serveur relu n'a plus la Schicht (un autre appareil l'a retirée) → rien ne part", async () => {
    AN();
    const r = await planNichtGespeichert(ecran, { basis: () => ecran, lesen: async () => woche({ 0: "Anna Testperson" }), warten: sofort });
    expect(r).toContain("Anna Testperson (Di)"); expect(r).toContain("nichts gesendet");
  });
  it("TÉMOIN : serveur relu = écran → on envoie ; relecture tombée ou vide → la base de la page décide, comme avant", async () => {
    AN();
    expect(await planNichtGespeichert(ecran, { basis: () => ecran, lesen: async () => ecran, warten: sofort })).toBe("");
    expect(await planNichtGespeichert(ecran, { basis: () => ecran, lesen: async () => { throw new Error("kaputt"); }, warten: sofort })).toBe("");
    expect(await planNichtGespeichert(ecran, { basis: () => ecran, lesen: async () => null, warten: sofort })).toBe("");
  });
  it("TÉMOIN clé ÉTEINTE : le serveur n'est pas relu", async () => {
    expect(await planNichtGespeichert(ecran, { basis: () => ecran, lesen: async () => { throw new Error("ne doit pas être lu"); }, warten: sofort })).toBe("");
  });
});

describe("le câblage (planSenden.js)", () => {
  it("la porte est consultée avant tout envoi", () => {
    const Q = fs.readFileSync(path.join(process.cwd(), "src/modules/einsatzsteuerung/planSenden.js"), "utf8");
    expect(Q).toContain("{ const ng = await planNichtGespeichert(week); if (ng) { toast(ng, \"err\"); return false; } }");
  });
});
