// ============================================================
//  05.11.2026 · LOT 10 — LA CORRECTION DE FREIGABE ÉCRASAIT SANS RIEN DIRE.
//
//  Drehbuch du 02.12 (cas-sitzung-a / cas-sitzung-b, fuel) : deux sessions
//  ouvrent la même carte « angenommen ». A corrige ; B, qui avait lu AVANT
//  l'écriture de A, corrige à son tour. Le Drehbuch attend « version périmée :
//  la collision est nommée, rien n'est écrasé en silence ».
//
//  Mesuré sur la prod 4fcff129a et sur le train 3be2e1fb9 :
//  `kraftstoffRepository.freigabeKorrigieren` ne recevait AUCUNE version lue.
//  B écrivait par-dessus A ; le montant de A disparaissait, et le Mitarbeiter
//  recevait deux cloches contradictoires.
//
//  DÉCISION (coordinateur, délégation de le propriétaire) : une garde CAS. L'écran
//  passe le `stand` qu'il a lu (`freigabeStand`, logic.js) ; un `stand` qui
//  ne correspond plus est refusé avec une collision nommée. Sans `stand`,
//  l'ancien comportement reste (appelants qui ne lisent pas de version).
//  Le double clic (même montant, déjà écrit) reste un no-op, pas un refus.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { MEM, setDemo } from "../../../lib/storage.js";
import { kraftstoffRepository } from "../repository.js";
import * as logic from "../logic.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";

const MA = { id: "lot10-ma", name: "LOT10-MA" };
// Sur une base sans l'aide, la version lue n'existe pas : la porte l'ignore
// et le banc mesure le vrai défaut (B écrase), pas une TypeError.
const standVon = (a) => (typeof logic.freigabeStand === "function" ? logic.freigabeStand(a) : "ohne-helfer");
const ausLeitstand = async (id) =>
  (await kraftstoffRepository.leitstand()).anfragen.find((x) => x.id === id);
const korrekturGlocken = async () => (await notificationsRepository.list({ art: "ma", id: MA.id }))
  .filter((n) => /korrigiert/i.test((n.titel || "") + " " + (n.text || "")));

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});

async function angenommen(betrag = 30) {
  const a = await kraftstoffRepository.einreichen({
    maId: MA.id, maName: MA.name, name: MA.name, schichtId: null,
    besonderheit: true, besonderheitGrund: "Materialabholung", betragVorschlag: betrag,
    startAdresse: "Hauptstr. 12, 67059 Ludwigshafen", zielAdresse: "Industriestr. 40, 68169 Mannheim" });
  await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: betrag,
    notiz: "Standardroute", bearbeiter: "Murat Krug" });
  return a;
}
const korr = (anfrageId, betragNeu, stand, bearbeiter = "Murat Krug") =>
  kraftstoffRepository.freigabeKorrigieren({ anfrageId, betragNeu, grund: "Korrektur " + betragNeu,
    bearbeiter, rolle: "kraftstoff", ...(stand === undefined ? {} : { stand }) });

describe("LOT 10 — freigabeKorrigieren : une session périmée est refusée, collision nommée", () => {
  it("B, qui a lu avant l'écriture de A, est refusée ; le montant de A reste, une seule cloche", async () => {
    const a = await angenommen(30);
    const lueParA = standVon(await ausLeitstand(a.id));
    const lueParB = standVon(await ausLeitstand(a.id));

    await korr(a.id, 33.5, lueParA, "Session A");
    await expect(korr(a.id, 28, lueParB, "Session B"), "version périmée : la collision est nommée")
      .rejects.toThrow(/Kollision/);

    const k = await ausLeitstand(a.id);
    expect(k.betragFreigegeben, "rien n'est écrasé en silence").toBe(33.5);
    expect(k.revisionen || []).toHaveLength(1);
    expect(await korrekturGlocken()).toHaveLength(1);
  });

  it("A-B-A : le montant revenu à l'identique ne blanchit pas une lecture périmée", async () => {
    const a = await angenommen(30);
    const alt = standVon(await ausLeitstand(a.id));
    await korr(a.id, 33.5, standVon(await ausLeitstand(a.id)));
    await korr(a.id, 30, standVon(await ausLeitstand(a.id)));
    await expect(korr(a.id, 25, alt)).rejects.toThrow(/Kollision/);
    expect((await ausLeitstand(a.id)).betragFreigegeben).toBe(30);
  });

  it("la lecture fraîche passe ; le double clic (même montant, même lecture) reste un no-op", async () => {
    const a = await angenommen(30);
    const lu = standVon(await ausLeitstand(a.id));
    const r = await korr(a.id, 33.5, lu);
    expect(r.betragNeu).toBe(33.5);
    await expect(korr(a.id, 33.5, lu), "second clic : déjà écrit, rien à refuser").resolves.toBeTruthy();
    expect((await ausLeitstand(a.id)).revisionen || []).toHaveLength(1);
  });

  it("sans version lue, l'ancien comportement reste (appelant qui ne lit pas de version)", async () => {
    const a = await angenommen(30);
    await korr(a.id, 33.5);
    await korr(a.id, 28);
    expect((await ausLeitstand(a.id)).betragFreigegeben).toBe(28);
  });

  it("l'écran passe la version qu'il a lue à la porte", () => {
    const SRC = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..",
      "components", "LeitstandAnfragen.jsx"), "utf8");
    const aufruf = SRC.match(/await korrigieren\(\{[^}]*\}\)/);
    expect(aufruf && aufruf[0]).toMatch(/\bstand\b/);
  });
});
