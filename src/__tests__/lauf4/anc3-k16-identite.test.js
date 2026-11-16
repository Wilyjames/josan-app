// ============================================================
//  LAUF 4 · ANC3 · GARDE DE L'IDENTITÉ K16 (07.11.2026, vague 2)
//
//  Même garde qu'anc1-k16-identite, pour le paquet ANC3 (Fahrgemeinschaft,
//  Unterkunft Verträge, Material MA, Leitstand Zuordnung). Une ancre
//  K16 garde un nom stable et porte l'identité À CÔTÉ (`data-id`, `data-wert`,
//  `data-ma`). `leser-anker --pruefen` ne voit que le nom : retirer l'identité
//  ne rougit rien. Le banc lit la SOURCE : chaque pose se lit telle quelle,
//  une fois, nom et identité ensemble.
// ============================================================
import { readFileSync } from "node:fs";
import { resolve } from "node:path"; import process from "node:process";
import { describe, it, expect } from "vitest";

const M = "src/modules/";
const POSES = {
  "fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx": [
    'data-anker="fg-fahrt-anlegen" data-id={f.id}',
    'data-anker="fg-einsteigen" data-id={f.id} data-wert="mitfahrer"',
    'data-anker="fg-einsteigen" data-id={f.id} data-wert="einsteigen"',
    'data-anker="fg-aussteigen" data-id={f.id} data-ma={m.maId || m.name}',
    'data-anker="fg-fahrt-loeschen" data-id={f.id}',
    'data-anker="fg-fahrt-wiederherstellen" data-wert="papierkorb"',
    'data-anker="fg-fahrt-wiederherstellen" data-id={f.id}',
    'data-anker="fg-fahrt-anlegen" data-wert="anlegen"',
  ],
  "unterkunft/components/UnterkunftVertraege.jsx": [
    'data-anker="unterkunft-zahlung-korrigieren" data-id={z.id}',
    'data-anker="unterkunft-faelligkeit-loeschen" data-id={z.id}',
    'data-anker="unterkunft-vertrag-beenden" data-id={v.id}',
    'data-anker="unterkunft-vertrag-wieder-oeffnen" data-id={v.id}',
    'data-anker="unterkunft-vertrag-anlegen"',
    'data-anker="unterkunft-regeln" data-wert="aendern"',
    'data-anker="unterkunft-regeln" data-wert="speichern"',
  ],
  "material/components/MaterialMaBereich.jsx": [
    'data-anker="material-ma-uebergabe-bestaetigen" data-id={b.id} data-wert="voll"',
    'data-anker="material-ma-uebergabe-bestaetigen" data-id={b.id} data-wert="teil"',
    'data-anker="material-ma-uebergabe-bestaetigen" data-id={b.id} data-wert="teilweise"',
    'data-anker="material-ma-rueckgabe-einreichen" data-id={a.id}',
    'data-anker="material-ma-mein-verlauf" data-id={b.id}',
    'data-anker="material-ma-mitnehmen" data-id={artikel.id} data-wert="oeffnen"',
    'data-anker="material-ma-mitnehmen" data-id={artikel.id} data-wert="buchen"',
  ],
  "kraftstoff/components/LeitstandZuordnung.jsx": [
    'data-anker="kraftstoff-zuordnung-manuell" data-id={t.belegId} data-wert="zuordnen"',
    'data-anker="kraftstoff-zuordnung-manuell" data-id={t.belegId} data-wert="waehlen"',
    'data-anker="kraftstoff-zuordnung-auto" data-id={t.belegId}',
    'data-anker="kraftstoff-zuordnung-auto" data-wert="alle"',
    'data-anker="kraftstoff-zuordnung-aufheben" data-id={t.belegId}',
  ],
};

const lire = (f) => readFileSync(resolve(process.cwd(), M + f), "utf8");

describe("ANC3 · K16 : le nom et l'identité voyagent ensemble", () => {
  for (const [datei, poses] of Object.entries(POSES)) {
    const src = lire(datei);
    for (const p of poses) {
      it(`${datei.split("/").pop()} : ${p}`, () => {
        expect(src.split(p).length - 1).toBe(1);
      });
    }
  }
});
