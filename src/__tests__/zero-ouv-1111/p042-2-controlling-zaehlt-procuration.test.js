// PREUVE (banc du parcours, sans « .rouge » : vert sur la prod 32b @59df7dbdb8) — était : dans « Controlling › Monat & Statistik » de la Verwaltung, une Schicht confirmée par procuration (clé conf2 à l'ancienne graphie) compte au chargement puis sort des heures dès que `bestaetigungRepository.list` repose la porte avec les cartes BRUTES — à verdir par la correction dans src/modules/bestaetigung/repository.js (l. 160, `setBestaetigungsTor({ conf, conf2 })` → cartes passées par schluesselKarteNormalisieren ; même cause que P002-1)
// ============================================================
//  PARCOURS 042 (Verwaltung) — 11.11.2026.
//
//  VU À L'ÉCRAN (monde de banc, profil Verwaltung, 1366×768) : novembre 2026,
//  « Mitarbeiter (2) — Stunden » : Bertil 30:00, Fabian 7:30 — Dorian absent
//  alors que sa Schicht du lundi 09.11 est confirmée (conf v1 ET conf2 par
//  procuration, clés `09.11-15.11.26_Dorian Hellmann`). Seule différence
//  avec Fabian (compté) : la casse de la clé. Clé mise en minuscules :
//  « Mitarbeiter (3) », Dorian 7:30. La Wochenbilanz (rapport de
//  planification, n°190) le compte, elle — l'écart entre les deux écrans
//  n'a donc ici pas la raison voulue (n°188 « ce qui COMPTE ») mais une clé.
//
//  MonatView (App.jsx ~l. 12534) filtre `allEinsaetze(data)` sur
//  `e.wirk.zaehlt`, donc sur la porte de confirmation (lib/woche.js
//  torBestaetigt, qui cherche la clé normalisée). Le banc rejoue exactement
//  ce filtre, sur la vraie porte et le vrai dépôt.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sSet } from "../../lib/storage.js";
import { allEinsaetze, setBestaetigungsTor } from "../../lib/woche.js";
import { schluesselKarteNormalisieren } from "../../lib/format.js";
import { bestaetigungRepository } from "../../modules/bestaetigung/repository.js";
import { NAME, woche, montag, schichtKey, vertretung } from "./p042-welt.js";

// Le filtre de MonatView, mot pour mot : ce qui COMPTE.
const monatStunden = (w) => allEinsaetze({ weeks: [w] }).filter((e) => e.wirk.zaehlt).map((e) => e.name);

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setBestaetigungsTor(null); });
afterEach(() => { setBestaetigungsTor(null); setDemo(false); for (const k of Object.keys(MEM)) delete MEM[k]; });

describe("Parcours 042 · ② Controlling : une Schicht confirmée par procuration compte, quel que soit l'ordre des lectures", () => {
  it("clé conf2 « <tag>_Nom Brut » : comptée au chargement ET après bestaetigungRepository.list", async () => {
    const w = woche();
    const roh2 = { [`${w.tag}_${NAME}`]: { ts: "2026-11-09T06:00:00.000Z", schichten: { [schichtKey(montag(w))]: vertretung() } } };
    await sSet("state:conf", {});
    await sSet("state:conf2", roh2);
    // chargement de l'App (conf2Geladen) : cartes normalisées
    setBestaetigungsTor({ conf: {}, conf2: schluesselKarteNormalisieren(roh2) });
    expect(monatStunden(w), "au chargement").toEqual([NAME]);
    // un écran relit la semaine (Lage, Wochenboard, Bestätigungen…)
    await bestaetigungRepository.list(w.tag);
    expect(monatStunden(w), "après bestaetigungRepository.list, la MÊME Schicht doit rester dans les heures du mois").toEqual([NAME]);
  });

  it("témoin (vert aujourd'hui) : clé normalisée, comptée avant et après", async () => {
    const w = woche();
    const c2 = { [`${w.tag}_${NAME.toLowerCase()}`]: { ts: "2026-11-09T06:00:00.000Z", schichten: { [schichtKey(montag(w))]: vertretung() } } };
    await sSet("state:conf", {});
    await sSet("state:conf2", c2);
    setBestaetigungsTor({ conf: {}, conf2: c2 });
    await bestaetigungRepository.list(w.tag);
    expect(monatStunden(w)).toEqual([NAME]);
  });
});
