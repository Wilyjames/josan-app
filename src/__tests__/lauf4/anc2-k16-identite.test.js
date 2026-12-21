// ============================================================
//  LAUF 4 · ANC2 · GARDE DE L'IDENTITÉ K16 DANS App.jsx (07.11.2026)
//
//  Le paquet ANC2 (découpage d'ANC1, ceb832f98) pose 16 noms sur 22
//  éléments de src/legacy/App.jsx. Une ancre K16 garde un nom stable et
//  porte l'identité À CÔTÉ (`data-id`, `data-wert`). `leser-anker --pruefen`
//  ne voit que le nom : retirer l'identité ou la déplacer ne rougit rien,
//  alors que la recette ne vise plus la bonne rangée. Ce banc lit la SOURCE :
//  chaque pose se lit telle quelle, une fois, nom et identité ensemble.
//  Non posé, avec la raison : mitarbeiter-neue-version (l'annonce de version
//  n'est plus rendue dans App.jsx ; elle vit dans src/modules/pwa/).
// ============================================================
import { readFileSync } from "node:fs";
import { resolve } from "node:path"; import process from "node:process";
import { describe, it, expect } from "vitest";
import { quelle } from "../_quelle.js";   // T36 : App.jsx + écrans sortis (Stammdaten…)

const POSES = [
   "data-anker=\"einsatzleiter-cockpit-ist-zeiten\" data-id={id}",
   "data-anker=\"statistiker-socle-lecture\"",
   "data-anker=\"unterkunft-msgs\" data-id={m.id} data-wert={msgTopic(m)}",
   "data-anker=\"kraftstoff-auswertung-berechnen\" data-id={r.tag}",
   "data-anker=\"kraftstoff-whatsapp-bericht\" data-wert=\"woche\" data-id={r.tag}",
   "data-anker=\"kraftstoff-whatsapp-bericht\" data-wert=\"monat\" data-id={selM}",
   "data-anker=\"kraftstoff-whatsapp-bericht\" data-wert=\"kopieren\" data-id={selM}",
   "data-anker=\"kraftstoff-parametres\" data-wert=\"budget\"",
   "data-anker=\"material-message-equipe-jour\" data-id={bi}",
   "data-anker=\"material-kaskade-storno\" data-wert=\"woche\"",
   "data-anker=\"material-kaskade-storno\" data-wert=\"bestand\"",
   "data-anker=\"material-woche-position-editer\" data-id={bi+\":\"+mi}",
   "data-anker=\"material-bedarf-historie\" data-wert=\"vorschlag\" data-id={bi}",
   "data-anker=\"material-bedarf-historie\" data-wert=\"alle\" data-id={bi}",
   "data-anker=\"material-bedarf-historie\" data-wert=\"einzeln\" data-id={bi}",
   "data-anker=\"material-artikel-anlegen\"",
   "data-anker=\"material-artikel-supprimer\" data-id={a.id}",
   "data-anker=\"verwaltung-stamm-nouveau-mitarbeiter\" onClick={add}>{tt(\"+ Mitarbeiter\")}",
   "data-anker=\"statistiker-finanzen-rechnung\" data-id={r.wi+\"_\"+r.bi}",
   "data-anker=\"master-einladen\" data-id={m.id}",
   "data-anker=\"mitarbeiter-unterkunft\" data-id={u.id}",
   "data-anker=\"mitarbeiter-unterkunft\" data-wert=\"keine\""
  ]
;

const src = quelle();

describe("ANC2 · K16 : le nom et l'identité voyagent ensemble (App.jsx)", () => {
  for (const p of POSES) {
    it(p, () => {
      expect(src.split(p).length - 1).toBe(1);
    });
  }
});
