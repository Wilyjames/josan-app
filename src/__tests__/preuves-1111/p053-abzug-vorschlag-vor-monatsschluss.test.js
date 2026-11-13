// ROUGE VOULU : une retenue carburant PROPOSÉE pendant le mois M, puis M clôturé — la Lohnbuchhaltung ne peut plus ni
// la confirmer ni la refuser ; le refus ne nomme qu'une sortie (« zuerst den Monat wieder öffnen ») et l'écran ne
// propose rien d'autre — à verdir par la correction dans src/modules/kraftstoff/repository.js (lohnabzugBestaetigen,
// l. 1886 : `await monatsTor(zielMonat)` sans `ausweg`) ET src/modules/lohn/components/LohnabzuegeTab.jsx (l. 80-95,
// `ok()` : sur ce refus, proposer « auf <Folgemonat> buchen » et rappeler `bestaetigen({ id, monat: folge })`).
//
// PARCOURS 053, 11.11.2026, au navigateur (1366 × 768, monde de banc local, compte p-rolle-lohn) : retenue de 9,90 €
// proposée le 30.10 sur 2026-10, octobre clôturé le 03.11 → « Abzug bestätigen » → toast « Monat 2026-10 ist
// abgeschlossen — zuerst den Monat wieder öffnen » ; « Ablehnen » → même toast. La ligne reste « Wartet auf
// Entscheidung » pour toujours, la dette reste, et le Kraftstoff ne peut pas la reproposer (« bereits vorgeschlagen »).
// Seule issue offerte : DÉFAIRE une clôture de paie pour 9,90 €.
//
// La maison a déjà tranché ce cas pour la PROPOSITION (S52, banc agenten-szenario-s52 : « le refus du mois clos nomme
// le mois SUIVANT — la retenue n'oblige personne à rouvrir une clôture ») et pour le mois LIBÉRÉ (décision du 10.11 :
// la retenue est reportée au mois suivant). La CONFIRMATION d'une proposition antérieure à la clôture n'a ni l'un ni
// l'autre. Le verrou reste (banc agenten-bauB : un mois clos n'est jamais écrit) — ce banc ne demande que la sortie.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { kraftstoffRepository, folgeMonat } from "../../modules/kraftstoff/repository.js";
import { abschlussRepository } from "../../modules/abschluss/repository.js";
import { _resetDemo } from "../../modules/notifications/repository.js";

const MA = { id: "p-ma-bank-053", name: "P-MA-BANK-053" };
const MONAT = new Date().toISOString().slice(0, 7);
const NAECHSTER = folgeMonat(MONAT);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});

/** 50 € libérés, Tankbeleg de 40 € : 10 € de dette ; la retenue est proposée tant que le mois est ouvert. */
async function vorgeschlagenDannZu() {
  const a = await kraftstoffRepository.einreichen({ maId: MA.id, name: MA.name, zielAdresse: "Hildesheim", betragVorschlag: 50 });
  await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 50, notiz: "ok", bearbeiter: "P-ROLLE-KRAFTSTOFF" });
  const tx = (await kraftstoffRepository.uebersicht(MA.id)).anfragen.find((x) => x.id === a.id).transaktion;
  const { beleg } = await kraftstoffRepository.belegEinreichen({ maId: MA.id, transaktionId: tx.id, dateiId: "f-beleg", belegBetrag: 40 });
  await kraftstoffRepository.belegPruefen({ belegId: beleg.id, bearbeiter: "P-ROLLE-KRAFTSTOFF" });
  const v = await kraftstoffRepository.lohnabzugVorschlagen({ maId: MA.id, maName: MA.name, monat: MONAT, bearbeiter: "P-ROLLE-KRAFTSTOFF" });
  await abschlussRepository.schliessen({ monat: MONAT, akteur: "P-ROLLE-LOHN", rolle: "master" });
  return v;
}

describe("PARCOURS 053 · la retenue proposée avant la clôture garde une sortie", () => {
  it("confirmée comme l'écran l'appelle ({ id } seul) : le refus nomme le mois suivant, rien n'est écrit", async () => {
    const v = await vorgeschlagenDannZu();
    expect(v.status).toBe("vorgeschlagen");
    let message = null;
    try { await kraftstoffRepository.lohnabzugBestaetigen({ id: v.id, bearbeiter: "P-ROLLE-LOHN" }); }
    catch (e) { message = e.message; }
    expect(message, "le mois clos n'est jamais écrit (bauB)").toContain("abgeschlossen");
    expect((await kraftstoffRepository.uebersicht(MA.id)).saldo, "rien n'est écrit").toBe(-10);
    expect(message, "S52 : la seconde sortie est nommée — porter la retenue sur le mois suivant").toContain(NAECHSTER);
  });

  it("portée sur le mois suivant, la même confirmation passe et naît sur ce mois-là", async () => {
    const v = await vorgeschlagenDannZu();
    const r = await kraftstoffRepository.lohnabzugBestaetigen({ id: v.id, bearbeiter: "P-ROLLE-LOHN", monat: NAECHSTER });
    expect(r.lohnabzug.status).toBe("bestaetigt");
    expect(r.lohnabzug.monat, "jamais sur le mois arrêté").toBe(NAECHSTER);
    expect(r.saldo).toBe(0);
  });
});
