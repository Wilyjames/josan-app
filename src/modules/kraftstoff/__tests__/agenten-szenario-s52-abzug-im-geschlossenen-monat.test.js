// ============================================================
//  05.09.2026 · SZENARIO S52 — LE REFUS DU MOIS CLOS DIT PAR OÙ PASSER.
//
//  CE QUE LE SCENARIO JOUE (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md, S52,
//  bord ①) : « Ven. 02.10, 09:30 — Krug tente une troisième retenue sur
//  09/2026 : refus, MOIS CLOS, avec la proposition de la porter en 10/2026.
//  Elle le fait ; la ligne naît en octobre, jamais en septembre. »
//  Et la cellule d'impact : « Abschluss · refus nommé + ligne née en 10/2026 ».
//
//  CE QUI ETAIT MESURE. `monatsTor` refusait — bien — et ne connaissait
//  qu'UNE sortie : « zuerst den Monat wieder öffnen ». Autrement dit, pour
//  une retenue de 15,80 € qui pouvait parfaitement attendre le mois suivant,
//  le seul chemin proposé était de DÉFAIRE une clôture. La seconde sortie
//  existait dans le magasin depuis toujours (la retenue porte son `monat`) ;
//  elle n'était nommée nulle part.
//
//  CE QUE CE BANC EPINGLE :
//   ① `folgeMonat` — le mois suivant, y compris le passage d'année ;
//   ② le refus de `lohnabzugVorschlagen` sur un mois clos nomme LES DEUX
//     sorties : rouvrir, ou porter la retenue sur le mois suivant ;
//   ③ la retenue portée sur le mois suivant PASSE, et naît bien sur ce
//     mois-là — jamais sur le mois arrêté ;
//   ④ les autres portes du module gardent MOT POUR MOT leur refus : elles
//     n'ont pas de mois suivant où se poser, on ne leur invente pas d'issue.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { kraftstoffRepository, folgeMonat } from "../repository.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { _resetDemo } from "../../notifications/repository.js";

const MA = { id: "ma-p-kowalski", name: "P-MA-KOWALSKI" };
import { berlinTag } from "../../../lib/dates.js";
//  le mois de la maison (Berlin), comme le code : en UTC, la 1re heure du mois tombait le mois d'avant (A.q-waechter, bancs datés)
const MONAT = berlinTag(new Date()).slice(0, 7);
const NAECHSTER = folgeMonat(MONAT);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});

const zu = () => abschlussRepository.schliessen({ monat: MONAT, akteur: "Frau Josan", rolle: "master" });

/** 50 € libérés, un Tankbeleg de 40 € : il reste 10 € à rendre. */
async function mitSchuld() {
  const a = await kraftstoffRepository.einreichen({
    maId: MA.id, name: MA.name, zielAdresse: "Hildesheim", betragVorschlag: 50 });
  await kraftstoffRepository.annehmen({
    anfrageId: a.id, betragFreigegeben: 50, notiz: "ok", bearbeiter: "Kraftstoff" });
  const u = await kraftstoffRepository.uebersicht(MA.id);
  const tx = u.anfragen.find((x) => x.id === a.id).transaktion;
  await kraftstoffRepository.belegEinreichen({
    maId: MA.id, transaktionId: tx.id, dateiId: "f-beleg", belegBetrag: 40 });
  return a.id;
}

describe("S52 ① · folgeMonat — le mois suivant, jamais devine", () => {
  it("septembre mene a octobre", () => { expect(folgeMonat("2026-09")).toBe("2026-10"); });
  it("decembre passe l'annee", () => { expect(folgeMonat("2026-12")).toBe("2027-01"); });
  it("ce qui n'est pas un mois ne rend aucune destination", () => {
    expect(folgeMonat("")).toBe("");
    expect(folgeMonat(null)).toBe("");
    expect(folgeMonat("2026-13")).toBe("");
    expect(folgeMonat("Oktober")).toBe("");
  });
});

describe("S52 ② · le refus du mois clos nomme LES DEUX sorties", () => {
  it("la retenue proposee sur un mois arrete est refusee, et le refus dit le mois suivant", async () => {
    await mitSchuld();
    await zu();
    let message = null;
    try {
      await kraftstoffRepository.lohnabzugVorschlagen({
        maId: MA.id, maName: MA.name, monat: MONAT,
        bearbeiter: "Sabine Krug", grund: "Rückzahlung Kraftstoff KW37" });
    } catch (e) { message = e.message; }
    expect(message, "un mois clos n'accepte pas d'ecriture").toBeTruthy();
    expect(message).toContain(MONAT);
    expect(message).toContain("abgeschlossen");
    expect(message, "la sortie historique reste").toContain("wieder öffnen");
    expect(message, "S52 : la seconde sortie est nommee").toContain(NAECHSTER);
  });

  it("③ portee sur le mois SUIVANT, la meme retenue passe — et naît sur ce mois-la", async () => {
    await mitSchuld();
    await zu();
    const abzug = await kraftstoffRepository.lohnabzugVorschlagen({
      maId: MA.id, maName: MA.name, monat: NAECHSTER,
      bearbeiter: "Sabine Krug", grund: "Rückzahlung Kraftstoff KW37" });
    expect(abzug.monat, "jamais sur le mois arrete").toBe(NAECHSTER);
    expect(abzug.status).toBe("vorgeschlagen");
    expect(abzug.grund).toBe("Rückzahlung Kraftstoff KW37");
    expect(abzug.betrag).toBe(10);
  });
});

describe("S52 ④ · les autres portes gardent mot pour mot leur refus", () => {
  it("une demande acceptee dans un mois clos est refusee SANS issue inventee", async () => {
    const a = await kraftstoffRepository.einreichen({
      maId: MA.id, name: MA.name, zielAdresse: "Hildesheim", betragVorschlag: 50 });
    await zu();
    let message = null;
    try {
      await kraftstoffRepository.annehmen({
        anfrageId: a.id, betragFreigegeben: 50, notiz: "ok", bearbeiter: "Kraftstoff" });
    } catch (e) { message = e.message; }
    expect(message).toBe(`Monat ${MONAT} ist abgeschlossen — zuerst den Monat wieder öffnen`);
    expect(message, "aucune porte ne recoit une issue qu'elle n'a pas").not.toContain(" oder ");
  });
});
