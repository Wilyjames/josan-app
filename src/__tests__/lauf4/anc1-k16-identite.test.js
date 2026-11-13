// ============================================================
//  LAUF 4 · ANC1 · GARDE DE L'IDENTITÉ K16 (07.11.2026, remarque m-1 de C.rel-anc1)
//
//  Une ancre K16 garde un nom stable et porte l'identité À CÔTÉ (`data-id`,
//  `data-wert`). `leser-anker --pruefen` ne voit que le nom : retirer ou
//  déplacer l'identité ne rougit rien, alors que la recette ne vise plus la
//  bonne rangée ou le bon embranchement. Le banc lit la SOURCE : chaque pose
//  du paquet ANC1 se lit telle quelle, une fois, nom et identité ensemble.
// ============================================================
import { readFileSync } from "node:fs";
import { resolve } from "node:path"; import process from "node:process";
import { describe, it, expect } from "vitest";

const M = "src/modules/";
const POSES = {
  "kraftstoff/components/LeitstandBelege.jsx": [
    'data-anker="kraftstoff-tankbeleg-pruefen" data-wert="ocr" data-id={b.id}',
    'data-anker="kraftstoff-tankbeleg-pruefen" data-wert="korrigieren" data-id={b.id}',
    'data-anker="kraftstoff-belegverlust" data-wert="melden" data-id={a.beleg && a.beleg.id}',
    'data-anker="kraftstoff-belegverlust" data-wert="erfassen" data-id={a.beleg && a.beleg.id}',
    'data-anker="kraftstoff-aufrechnung" data-id={s.maId}',
    'data-anker="kraftstoff-lohnabzug-vorschlagen" data-id={s.maId}',
  ],
  "kraftstoff/components/LeitstandRueckzahlungen.jsx": [
    'data-anker="kraftstoff-rueckzahlung-anfordern" data-id={f.anfrage.id}',
    'data-anker="kraftstoff-rueckzahlung-erledigen" data-wert="zurueckgezahlt" data-id={r.id}',
    'data-anker="kraftstoff-rueckzahlung-erledigen" data-wert="aufgerechnet" data-id={r.id}',
    'data-anker="kraftstoff-nicht-zurueckgezahlt" data-id={r.id}',
  ],
  "kraftstoff/components/LeitstandAnfragen.jsx": [
    'data-anker="kraftstoff-wieder-oeffnen" data-id={a.id}',
    'data-anker="kraftstoff-freigabe-korrigieren" data-id={a.id}',
  ],
  "fahrgemeinschaft/components/FgStatistik.jsx": [
    'data-anker="fg-regeln" data-wert="aendern"',
    'data-anker="fg-regeln" data-wert="speichern"',
  ],
  // 07.11.2026, arbitrage C (llik) : chefin-rentab-defizit PAR LIGNE, sur ses cellules (le <tr> garde pm-rentabilitaet).
  "statistik/components/StatistikBereich.jsx": [
    'data-anker="chefin-rentab-defizit" data-id={r.baustelle} data-wert="erloes"',
    'data-anker="chefin-rentab-defizit" data-id={r.baustelle} data-wert="kosten"',
    'data-anker="chefin-rentab-defizit" data-id={r.baustelle} data-wert="gewinn"',
  ],
  "statistik/components/KostenInventar.jsx": [
    'data-anker="statistiker-kostenmodell-aendern" data-id={z.kategorie}',
  ],
  "lohn/components/LohnabzuegeTab.jsx": [
    'data-anker="lohn-abzuege-kraftstoff-decide" data-wert="bestaetigen" data-id={l.id}',
    'data-anker="lohn-abzuege-kraftstoff-decide" data-wert="ablehnen" data-id={l.id}',
  ],
  "material/components/MaterialVerfolgung.jsx": [
    'data-anker="material-storno-position" data-id={b.id}',
  ],
  "koordination/components/BerichtLeser.jsx": [
    'data-anker="bericht-leser-anlage" data-anlage-id={a.dateiId}',
    'data-anker="bericht-leser-anlage-entfernen" data-anlage-id={a.dateiId}',
  ],
  "koordination/components/GfCockpit.jsx": [
    'data-anker="chefin-bericht-archivieren" data-id={b.id}',
    'data-anker="chefin-bericht-wiederherstellen" data-id={b.id}',
  ],
  "koordination/components/TeamleiterBereich.jsx": [
    'data-anker="chefin-aufgabe-pruefen" data-id={t.id}',
    'data-anker="chefin-ziel-pruefen" data-id={z.id}',
    'data-anker="teamleiter-aufgabe-kommentare" data-id={t.id}',
    'data-anker="teamleiter-aufgabe-loeschen" data-id={t.id}',
    'data-anker="teamleiter-aufgabe-organisation" data-id={t.id}',
    'data-anker="teamleiter-ziel-loeschen" data-id={z.id}',
    'data-anker="teamleiter-ziel-pruefung" data-id={z.id}',
    // 07.11.2026 (tranché par A) : l'escalade « Aufgabe überfällig » mène à la tuile
    // qui pose le filtre überfällig, pas au jeton nu de la ligne.
    'data-anker={k.id === "ueberfaellig" ? "teamleiter-eskalation-aufgabe-fallige" : undefined}',
  ],
};

const lire = (f) => readFileSync(resolve(process.cwd(), M + f), "utf8");

describe("ANC1 · K16 : le nom et l'identité voyagent ensemble", () => {
  for (const [datei, poses] of Object.entries(POSES)) {
    const src = lire(datei);
    for (const p of poses) {
      it(`${datei.split("/").pop()} : ${p}`, () => {
        expect(src.split(p).length - 1).toBe(1);
      });
    }
  }
});

// 07.11.2026, remarque m-4 de C.rel-anc1 : l'ancre d'escalade n'est rendue que
// sur la tuile dont l'id vaut « ueberfaellig ». Renommer cet id ferait taire
// l'ancre sans bruit : le banc tient l'id ET la condition qui le lit.
describe("ANC1 · la tuile d'escalade existe sous l'id que l'ancre lit", () => {
  it("TAA_KPIS porte la tuile ueberfaellig, et l'ancre lit ce même id", () => {
    const T = lire("koordination/components/TeamleiterBereich.jsx");
    const kpis = T.slice(T.indexOf("const TAA_KPIS = ["), T.indexOf("];", T.indexOf("const TAA_KPIS = [")));
    expect(kpis).toContain('{ id: "ueberfaellig",');
    expect(T).toContain('k.id === "ueberfaellig" ? "teamleiter-eskalation-aufgabe-fallige"');
  });
});
