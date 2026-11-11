// ============================================================
//  11.11.2026 · M1.c-kraft · P053-1 (parcours 053, MAJEUR) —
//  LA RETENUE PROPOSÉE AVANT LA CLÔTURE N'AVAIT PLUS DE SORTIE.
//
//  Joué : retenue proposée le 30 du mois M, mois M clôturé le 3 du mois
//  suivant. « Abzug bestätigen » → « Monat M ist abgeschlossen — zuerst den
//  Monat wieder öffnen ». La ligne restait « vorgeschlagen » pour toujours,
//  la dette restait, et le Kraftstoff ne pouvait pas reproposer (« bereits
//  vorgeschlagen »). La seule sortie nommée : défaire une clôture de paie.
//
//  La seconde sortie existe dans le magasin (`lohnabzugBestaetigen` prend
//  un `monat`, « le mois visé prime sur celui de la proposition ») ; elle
//  n'était pas nommée dans le refus. Même règle que S52 pour la proposition
//  (agenten-szenario-s52) : le refus du mois clos nomme le mois SUIVANT.
//
//  Ce que ce banc épingle :
//   ① le refus de la confirmation sur un mois clos nomme les deux sorties ;
//   ② rien n'est écrit par le refus (la ligne reste « vorgeschlagen », la
//     dette reste, aucune bewegung « lohnabzug ») ;
//   ③ la même retenue, confirmée sur le mois suivant, passe et porte ce
//     mois-là — jamais le mois clos ; la dette revient à zéro ;
//   ④ sans clôture, le texte et le mois ne bougent pas.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { kraftstoffRepository, folgeMonat } from "../repository.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { _resetDemo } from "../../notifications/repository.js";

const MA = { id: "ma-p-053", name: "P-MA-053" };
const MONAT = new Date().toISOString().slice(0, 7);
const NAECHSTER = folgeMonat(MONAT);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});

const zu = () => abschlussRepository.schliessen({ monat: MONAT, akteur: "P-Master", rolle: "master" });

/** 50 € libérés, Tankbeleg de 40 € : 10 € à rendre ; la retenue est PROPOSÉE sur le mois courant. */
async function vorgeschlagen() {
  const a = await kraftstoffRepository.einreichen({
    maId: MA.id, name: MA.name, zielAdresse: "Hildesheim", betragVorschlag: 50 });
  await kraftstoffRepository.annehmen({
    anfrageId: a.id, betragFreigegeben: 50, notiz: "ok", bearbeiter: "Kraftstoff" });
  const u = await kraftstoffRepository.uebersicht(MA.id);
  const tx = u.anfragen.find((x) => x.id === a.id).transaktion;
  await kraftstoffRepository.belegEinreichen({
    maId: MA.id, transaktionId: tx.id, dateiId: "f-beleg", belegBetrag: 40 });
  return kraftstoffRepository.lohnabzugVorschlagen({
    maId: MA.id, maName: MA.name, monat: MONAT, bearbeiter: "P-Rolle-Kraftstoff", grund: "Rückzahlung Kraftstoff" });
}
const zeile = async (id) => ((MEM["state:fuelreq"] || {}).lohnabzuege || []).find((l) => l.id === id);
const abzugBewegungen = () => ((MEM["state:fuelreq"] || {}).bewegungen || []).filter((b) => b.grund === "lohnabzug");

describe("P053-1 · confirmer une retenue dont le mois a été clôturé entre-temps", () => {
  it("① le refus nomme les DEUX sorties : rouvrir, ou porter sur le mois suivant", async () => {
    const abzug = await vorgeschlagen();
    await zu();
    let message = null;
    try { await kraftstoffRepository.lohnabzugBestaetigen({ id: abzug.id, bearbeiter: "P-Lohn" }); }
    catch (e) { message = e.message; }
    expect(message, "un mois clos n'accepte pas d'écriture").toBeTruthy();
    expect(message).toContain(`Monat ${MONAT} ist abgeschlossen`);
    expect(message, "la sortie historique reste").toContain("wieder öffnen");
    expect(message, "la seconde sortie est nommée").toBe(
      `Monat ${MONAT} ist abgeschlossen — zuerst den Monat wieder öffnen oder den Abzug auf ${NAECHSTER} buchen`);
  });

  it("② le refus n'écrit rien : ligne « vorgeschlagen », dette entière, aucune bewegung", async () => {
    const abzug = await vorgeschlagen();
    await zu();
    await kraftstoffRepository.lohnabzugBestaetigen({ id: abzug.id, bearbeiter: "P-Lohn" }).catch(() => {});
    expect((await zeile(abzug.id)).status).toBe("vorgeschlagen");
    expect((await zeile(abzug.id)).monat).toBe(MONAT);
    expect(abzugBewegungen()).toHaveLength(0);
  });

  it("③ portée sur le mois suivant, la retenue passe et naît sur ce mois-là", async () => {
    const abzug = await vorgeschlagen();
    await zu();
    const r = await kraftstoffRepository.lohnabzugBestaetigen({ id: abzug.id, bearbeiter: "P-Lohn", monat: NAECHSTER });
    expect(r.lohnabzug.status).toBe("bestaetigt");
    expect(r.lohnabzug.monat, "jamais le mois clos").toBe(NAECHSTER);
    expect(r.lohnabzug.betrag).toBe(10);
    expect(abzugBewegungen()).toHaveLength(1);
    expect(abzugBewegungen()[0].notiz).toContain(`mit Lohn ${NAECHSTER} verrechnet`);
  });

  it("④ témoin : sans clôture, la confirmation passe sur le mois proposé", async () => {
    const abzug = await vorgeschlagen();
    const r = await kraftstoffRepository.lohnabzugBestaetigen({ id: abzug.id, bearbeiter: "P-Lohn" });
    expect(r.lohnabzug.monat).toBe(MONAT);
    expect(r.verschobenVon).toBe(null);
  });
});
