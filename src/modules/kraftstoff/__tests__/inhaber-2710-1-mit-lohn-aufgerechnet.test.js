// ============================================================
//  27.10.2026 — ENTSCHEID DES INHABERS (1), Kraftstoff : « Mit Lohn
//  aufgerechnet » geht über die LOHNABRECHNUNG. Die Quittung muss eine echte
//  Lohnzeile im Lohn des Monats erzeugen — nachvollziehbar, einmalig (kein
//  Doppelabzug) und mit Rückweg beim Wieder-Öffnen.
//
//  Gemessen vorher : `rueckzahlungErledigen` legte nur das Etikett ab
//  (`erledigtArt`, übersetzt) ; kein Lohnabzug, keine Lohnzeile — das Geld
//  wurde nirgends abgezogen. Ein zweiter Klick quittierte ein zweites Mal.
//
//  Die Lohnzeile ist ein `lohnabzuege[]`-Eintrag (`bestaetigt`, Monat der
//  Quittung) : genau der Weg, den `abzuegeJeMitarbeiter` (lohn/logic.js) schon
//  liest und den der DATEV-Export als Lohnart 2000 schreibt. Er trägt keine
//  Kontobewegung : die Rückzahlung ist eine eigene Forderung, keine Schuld des
//  Kraftstoff-Kontos.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../repository.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { _resetDemo } from "../../notifications/repository.js";
import { abzuegeJeMitarbeiter } from "../../lohn/logic.js";
import { berlinTag } from "../../../lib/dates.js";

const ANNA = { id: "ma-anna", name: "Anna Muster" };
const MONAT = berlinTag(new Date()).slice(0, 7);  //  mois/jour de Berlin, comme le code (bancs datés, A.q-waechter)
const KF = { bearbeiter: "Kraftstoff-Manager", rolle: "kraftstoff" };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});

const S = async () => (await sGet(FUELREQ_KEY, null)) || {};
const lohnVon = async () => abzuegeJeMitarbeiter({ kraftstoff: (await S()).lohnabzuege || [], monat: MONAT })
  .get(ANNA.name) || 0;
const saldo = async () => (await kraftstoffRepository.uebersicht(ANNA.id)).saldo;

async function offeneRueckzahlung() {
  const a = await kraftstoffRepository.einreichen({
    maId: ANNA.id, name: ANNA.name, zielAdresse: "Speyer", betragVorschlag: 50 });
  await kraftstoffRepository.annehmen({
    anfrageId: a.id, betragFreigegeben: 50, notiz: "ok", bearbeiter: "Kraftstoff" });
  return kraftstoffRepository.rueckzahlungAnfordern({ anfrageId: a.id, maId: ANNA.id,
    maName: ANNA.name, betrag: 50, grund: "Schicht entfallen", bearbeiter: "Kraftstoff" });
}

describe("Inhaber 27.10 (1) — „mit Lohn aufgerechnet“ ist eine Lohnzeile", () => {
  it("die Quittung legt EINE bestätigte Lohnzeile im Monat an, die der Lohn abzieht", async () => {
    const r = await offeneRueckzahlung();
    const vorher = await saldo();
    const neu = await kraftstoffRepository.rueckzahlungErledigen({ id: r.id,
      art: "mit Lohn aufgerechnet", mitLohn: true, ...KF });
    const l = ((await S()).lohnabzuege || []);
    expect(l).toHaveLength(1);
    expect(l[0]).toMatchObject({ maId: ANNA.id, maName: ANNA.name, betrag: 50, monat: MONAT,
      status: "bestaetigt", rueckzahlungId: r.id });
    expect(neu.lohnabzugId).toBe(l[0].id);
    expect(await lohnVon()).toBe(50);
    expect(await saldo(), "keine Kontobewegung : die Forderung ist keine Kontoschuld").toBe(vorher);
  });

  it("einmalig : eine erledigte Rückzahlung wird nicht ein zweites Mal quittiert", async () => {
    const r = await offeneRueckzahlung();
    await kraftstoffRepository.rueckzahlungErledigen({ id: r.id, art: "mit Lohn aufgerechnet", mitLohn: true, ...KF });
    await expect(kraftstoffRepository.rueckzahlungErledigen({ id: r.id,
      art: "mit Lohn aufgerechnet", mitLohn: true, ...KF })).rejects.toThrow(/bereits erledigt/);
    expect(((await S()).lohnabzuege || [])).toHaveLength(1);
    expect(await lohnVon()).toBe(50);
  });

  it("Rückweg : Wieder-Öffnen storniert die Lohnzeile, erneutes Aufrechnen legt wieder genau eine an", async () => {
    const r = await offeneRueckzahlung();
    await kraftstoffRepository.rueckzahlungErledigen({ id: r.id, art: "mit Lohn aufgerechnet", mitLohn: true, ...KF });
    const offen = await kraftstoffRepository.rueckzahlungWiederOeffnen({ id: r.id,
      grund: "falscher Mitarbeiter", ...KF });
    expect(offen.status).toBe("offen");
    expect(offen.lohnabzugId).toBeNull();
    const l = (await S()).lohnabzuege;
    expect(l[0]).toMatchObject({ status: "storniert", stornoGrund: "falscher Mitarbeiter" });
    expect(await lohnVon()).toBe(0);
    await kraftstoffRepository.rueckzahlungErledigen({ id: r.id, art: "mit Lohn aufgerechnet", mitLohn: true, ...KF });
    expect(((await S()).lohnabzuege || []).filter((x) => x.status === "bestaetigt")).toHaveLength(1);
    expect(await lohnVon()).toBe(50);
  });

  it("„zurückgezahlt“ legt keine Lohnzeile an", async () => {
    const r = await offeneRueckzahlung();
    await kraftstoffRepository.rueckzahlungErledigen({ id: r.id, art: "zurückgezahlt", ...KF });
    expect(((await S()).lohnabzuege || [])).toHaveLength(0);
  });

  it("die Lohnzeile hat EINEN Rückweg : der Storno im Lohn verweist auf die Rückzahlung", async () => {
    const r = await offeneRueckzahlung();
    const neu = await kraftstoffRepository.rueckzahlungErledigen({ id: r.id, art: "mit Lohn aufgerechnet", mitLohn: true, ...KF });
    const vorher = await saldo();
    await expect(kraftstoffRepository.lohnabzugStornieren({ id: neu.lohnabzugId, grund: "x",
      bearbeiter: "Lohn", rolle: "lohn" })).rejects.toThrow(/Rückzahlung/);
    expect(await saldo()).toBe(vorher);
    expect(await lohnVon()).toBe(50);
  });

  // AUDIT 08.12.2026 (G17) : hier refusée, l'Aufrechnung d'un mois clos pose sa ligne dans le PREMIER mois ouvert.
  it("abgeschlossener Lohnmonat : die Lohnzeile geht in den ersten offenen Monat (G17, 08.12)", async () => {
    const r = await offeneRueckzahlung();
    await abschlussRepository.schliessen({ monat: MONAT, akteur: "Frau Josan", rolle: "master" });
    const neu = await kraftstoffRepository.rueckzahlungErledigen({ id: r.id, art: "mit Lohn aufgerechnet", mitLohn: true, ...KF });
    expect(neu.status).toBe("erledigt");
    const l = ((await S()).lohnabzuege || []).find((x) => x.id === neu.lohnabzugId);
    expect(l && l.monat).not.toBe(MONAT);
  });

  it("der Knopf „Mit Lohn aufgerechnet“ sagt es der Tür", () => {
    const src = fs.readFileSync(path.resolve(process.cwd(),
      "src/modules/kraftstoff/components/LeitstandRueckzahlungen.jsx"), "utf8");
    expect(src).toMatch(/erledigen\(r, tt\("mit Lohn aufgerechnet"\), true\)/);
    expect(src).toMatch(/lt\.rueckzahlungErledigen\(\{ id: r\.id, art, mitLohn \}\)/);
  });
});
