// P053-1, PARTIE ÉCRAN (parcours 053, 11.11.2026) — VERT : une retenue carburant PROPOSÉE pendant le mois M, puis M
// clôturé, garde une sortie à l'écran Lohn › Abzüge : sur le refus « Monat M ist abgeschlossen … », l'écran demande
// « Abzug auf <Folgemonat> buchen? » et, sur un oui, rappelle la porte avec `monat: folge`.
// Rouge avant : `ok()` n'appelait que `bestaetigen({ id })` et montrait le refus — la ligne restait « Wartet auf
// Entscheidung » pour toujours (seule issue : rouvrir une clôture de paie).
//
// La partie PORTE (kraftstoff/repository.js l. 1886, le refus qui nomme le mois suivant) n'est pas dans ce lot : son
// banc rouge est `abzug-vorschlag-vor-monatsschluss.rouge.test.js` sur `a/parcours-053-1111` (Correctifs G3).
// Ici : la VRAIE porte (magasin en mémoire), le vrai chemin de l'écran (`abzugBestaetigenMitAusweg`), données fabriquées.
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../lib/storage.js";
import { kraftstoffRepository, folgeMonat } from "../../modules/kraftstoff/repository.js";
import { abschlussRepository } from "../../modules/abschluss/repository.js";
import { _resetDemo } from "../../modules/notifications/repository.js";
import { abzugBestaetigenMitAusweg, auswegAusMonatsRefus } from "../../modules/lohn/abzugFolgeMonat.js";

const MA = { id: "p-ma-bank-053", name: "P-MA-BANK-053" };
const MONAT = new Date().toISOString().slice(0, 7);
const NAECHSTER = folgeMonat(MONAT);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});

/** 50 € libérés, Tankbeleg de 40 € : 10 € de dette ; la retenue est proposée tant que le mois est ouvert. */
async function vorgeschlagen() {
  const a = await kraftstoffRepository.einreichen({ maId: MA.id, name: MA.name, zielAdresse: "Hildesheim", betragVorschlag: 50 });
  await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 50, notiz: "ok", bearbeiter: "P-ROLLE-KRAFTSTOFF" });
  const tx = (await kraftstoffRepository.uebersicht(MA.id)).anfragen.find((x) => x.id === a.id).transaktion;
  const { beleg } = await kraftstoffRepository.belegEinreichen({ maId: MA.id, transaktionId: tx.id, dateiId: "f-beleg", belegBetrag: 40 });
  await kraftstoffRepository.belegPruefen({ belegId: beleg.id, bearbeiter: "P-ROLLE-KRAFTSTOFF" });
  return kraftstoffRepository.lohnabzugVorschlagen({ maId: MA.id, maName: MA.name, monat: MONAT, bearbeiter: "P-ROLLE-KRAFTSTOFF" });
}
const schliessen = (monat) => abschlussRepository.schliessen({ monat, akteur: "P-ROLLE-LOHN", rolle: "master" });
/** La porte comme le hook de l'écran l'appelle (`useLohnabzuege` ajoute le `bearbeiter`). */
const bestaetigen = (args) => kraftstoffRepository.lohnabzugBestaetigen({ bearbeiter: "P-Rolle-Lohn", ...args });
const zeile = async (id) => ((await kraftstoffRepository.lohnabzuege()) || []).find((l) => l.id === id);

describe("P053-1 écran · la retenue proposée avant la clôture garde une sortie", () => {
  it("témoin — mois ouvert : une seule confirmation, aucune seconde question, la retenue naît sur son mois", async () => {
    const v = await vorgeschlagen();
    const fragen = vi.fn(async () => true);
    const r = await abzugBestaetigenMitAusweg({ l: v, bestaetigen, fragen });
    expect(fragen).not.toHaveBeenCalled();
    expect(r.lohnabzug.status).toBe("bestaetigt");
    expect(r.lohnabzug.monat).toBe(MONAT);
    expect(r.geschlossenVon).toBeUndefined();
    expect(r.saldo).toBe(0);
  });

  it("mois clos, oui : l'écran nomme le mois clos et le suivant, la retenue naît sur le mois SUIVANT, rien dans le mois clos", async () => {
    const v = await vorgeschlagen();
    await schliessen(MONAT);
    const fragen = vi.fn(async () => true);
    const r = await abzugBestaetigenMitAusweg({ l: v, bestaetigen, fragen });
    expect(fragen).toHaveBeenCalledTimes(1);
    expect(fragen.mock.calls[0][0]).toEqual({ zu: MONAT, folge: NAECHSTER });
    expect(r.lohnabzug.status).toBe("bestaetigt");
    expect(r.lohnabzug.monat, "jamais sur le mois arrêté").toBe(NAECHSTER);
    expect(r.geschlossenVon).toBe(MONAT);
    expect(r.lohnabzug.betrag, "le montant est celui de la proposition — aucun chiffre changé").toBe(10);
    expect(r.lohnabzug.bestaetigtVon).toBe("P-Rolle-Lohn");
    expect(r.saldo).toBe(0);
    expect((await zeile(v.id)).monat).toBe(NAECHSTER);
  });

  it("mois clos, non : rien n'est écrit, la ligne attend toujours, la dette reste", async () => {
    const v = await vorgeschlagen();
    await schliessen(MONAT);
    const r = await abzugBestaetigenMitAusweg({ l: v, bestaetigen, fragen: async () => false });
    expect(r).toBeNull();
    expect((await zeile(v.id)).status).toBe("vorgeschlagen");
    expect((await kraftstoffRepository.uebersicht(MA.id)).saldo).toBe(-10);
  });

  it("le mois suivant est clos lui aussi : le refus de la porte remonte tel quel, rien n'est écrit (le verrou tient)", async () => {
    const v = await vorgeschlagen();
    await schliessen(MONAT);
    // Un mois futur ne se clôture pas par la porte (« Ein Monat in der Zukunft wird nicht geschlossen ») : on le dit clos à la lecture.
    const echt = abschlussRepository.istGeschlossen.bind(abschlussRepository);
    const spion = vi.spyOn(abschlussRepository, "istGeschlossen").mockImplementation(async (m) => (m === NAECHSTER ? true : echt(m)));
    let message = null;
    try { await abzugBestaetigenMitAusweg({ l: v, bestaetigen, fragen: async () => true }); } catch (e) { message = e.message; }
    spion.mockRestore();
    expect(message).toContain(`Monat ${NAECHSTER} ist abgeschlossen`);
    expect((await zeile(v.id)).status).toBe("vorgeschlagen");
    expect((await kraftstoffRepository.uebersicht(MA.id)).saldo).toBe(-10);
  });

  it("un autre refus (déjà tranchée) n'ouvre aucune question", async () => {
    const v = await vorgeschlagen();
    await bestaetigen({ id: v.id });
    const fragen = vi.fn(async () => true);
    let message = null;
    try { await abzugBestaetigenMitAusweg({ l: v, bestaetigen, fragen }); } catch (e) { message = e.message; }
    expect(message).toBe("Lohnabzug bereits bearbeitet");
    expect(fragen).not.toHaveBeenCalled();
  });

  it("le refus se lit au mot de la porte, avec ou sans la sortie qu'elle nommera (kraftstoff l. 1886)", () => {
    expect(auswegAusMonatsRefus("Monat 2026-10 ist abgeschlossen — zuerst den Monat wieder öffnen")).toEqual({ zu: "2026-10", folge: "2026-11" });
    expect(auswegAusMonatsRefus("Monat 2026-12 ist abgeschlossen — zuerst den Monat wieder öffnen oder den Abzug auf 2027-01 buchen")).toEqual({ zu: "2026-12", folge: "2027-01" });
    for (const m of ["Lohnabzug bereits bearbeitet", "", null, undefined, "Monat ist abgeschlossen"]) expect(auswegAusMonatsRefus(m)).toBeNull();
  });

  it("l'écran passe par ce chemin : `ok()` de LohnabzuegeTab n'appelle plus la porte nue", () => {
    const src = readFileSync("src/modules/lohn/components/LohnabzuegeTab.jsx", "utf8");
    const ok = src.slice(src.indexOf("const ok = async"), src.indexOf("const nein = async"));
    expect(ok).toContain("abzugBestaetigenMitAusweg({ l, bestaetigen, fragen:");
    expect(ok).not.toMatch(/await bestaetigen\(\{ id: l\.id \}\)/);
    expect(ok, "la seconde question est une vraie question, en rouge").toMatch(/frage\(\{ titel: `\$\{tt\("Abzug auf"\)\}/);
  });
});
