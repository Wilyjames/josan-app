// ============================================================
//  R09 · MESURE — « GANZE WOCHE » N'A PAS DE VERROU RÉTROACTIF.
//
//  CE QUI L'A FAIT NAÎTRE. Le dossier R9 (A12 · LE TEMPS, A13 · LA TRACE)
//  demande que la confirmation tardive soit tenue par la même règle des deux
//  côtés : « après la fin de la Schicht, le Mitarbeiter ne répond plus
//  lui-même — seule l'Einsatzleitung inscrit, et elle passe par le chemin
//  stellvertretend, qui exige motif et source » (befehle.js l.74-78).
//  Le magasin `repository.js` se déclare lui-même, l. 107-110, « le point de
//  passage unique — donc le dernier verrou », en nommant la fuite déjà payée
//  une fois : JOSAN-P1-023, « la cloche du Mitarbeiter appelle ce repository
//  DIRECTEMENT, sans passer par la commande ».
//
//  CE QUI EST MESURÉ. La porte unitaire (`schichtBestaetigen`) porte le
//  verrou. La porte de la SEMAINE ne le porte NULLE PART : ni dans
//  `wocheBestaetigen.pruefen` (befehle.js l.114-118, qui ne vérifie que
//  « faellige non vide »), ni dans `kv.wocheBestaetigen` (repository.js
//  l.136-161, qui écrit tout ce qu'on lui tend). Le filtre existe UNIQUEMENT
//  dans le hook React (`faelligeVon`, hooks.js l.68). Une règle qui ne vit
//  que dans un écran n'est pas une règle : c'est une habitude de cet écran.
//
//  Rien n'est supposé : la semaine est construite avec `emptyBlock`, les
//  Einsätze sortent de `weekEinsaetze`, et l'écriture est relue dans MEM.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { emptyBlock, weekEinsaetze } from "../../../lib/woche.js";
import { bestaetigungRepository, CONF2_KEY } from "../repository.js";
import { sKey, wKey, schnappschuss, selbstAntwortErlaubt, schichtEnde, faelligeVon, wochenStatus } from "../logic.js";

const MA = "Bertan Bogazkaya";

/** Semaine du lundi 03.08.26 : UNE Schicht le mercredi 07:00-15:00. */
function KW32() {
  const b = emptyBlock();
  b.titles[2] = "Kaiserslautern Hbf";
  b.days[2] = { ...b.days[2], uhrzeit: "07:00-15:00", kunde: "InfraGo", tp: "Gleis 1" };
  const row = { perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) };
  row.perDay[2] = { funktion: "100 SI", gemeldet: MA, abgerechnet: "", auto: "" };
  b.pers.push(row);
  return { tag: "03.08-09.08.26", monday: new Date(2026, 7, 3).toISOString(), blocks: [b] };
}

const NACH = new Date(2026, 7, 5, 18, 0);   // mercredi 18 h — la Schicht est finie
const VOR = new Date(2026, 7, 5, 9, 0);     // mercredi 9 h — elle court encore

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur(null);
});

describe("R09 · A12 — la fin de Schicht, mesurée à la source", () => {
  it("SAIN · `schichtEnde` et `selbstAntwortErlaubt` disent NON après 15:00", () => {
    const e = weekEinsaetze(KW32())[0];
    const w = KW32();
    expect(schichtEnde(e, w.monday).getTime()).toBe(new Date(2026, 7, 5, 15, 0).getTime());
    expect(selbstAntwortErlaubt(e, w.monday, VOR)).toBe(true);
    expect(selbstAntwortErlaubt(e, w.monday, NACH)).toBe(false);
  });

  it("SAIN · le hook filtre : `faelligeVon` ne rend plus rien après la fin", () => {
    const w = KW32();
    const st = wochenStatus(w, {}, {});
    expect(faelligeVon(w, MA, st, VOR)).toHaveLength(1);
    expect(faelligeVon(w, MA, st, NACH)).toHaveLength(0);
  });
});

describe("R09 · DÉFAUT — le magasin signe une Schicht déjà finie par la porte « Ganze Woche »", () => {
  it.fails("le dernier verrou refuse une confirmation rétroactive sans Einsatzleitung, motif ni source", async () => {
    const w = KW32();
    const e = weekEinsaetze(w)[0];
    // Ce que fournirait un appelant qui n'est pas le hook React : la cloche du
    // Mitarbeiter, un rejeu hors-ligne, une liste `faellige` calculée à 14:59
    // et postée à 15:01. Aucun de ces chemins ne repasse par `faelligeVon`.
    const faellige = [{ schichtKey: sKey(e), snap: schnappschuss(e, w.monday) }];
    await expect(bestaetigungRepository.wocheBestaetigen({
      tag: w.tag, name: MA, monday: w.monday, faellige,
      alleSchichten: faellige,
    })).rejects.toThrow();
  });

  it.fails("…et rien ne reste écrit derrière un refus qui n'a pas eu lieu", async () => {
    const w = KW32();
    const e = weekEinsaetze(w)[0];
    const faellige = [{ schichtKey: sKey(e), snap: schnappschuss(e, w.monday) }];
    await bestaetigungRepository.wocheBestaetigen({
      tag: w.tag, name: MA, monday: w.monday, faellige, alleSchichten: faellige,
    }).catch(() => null);
    const eintrag = (MEM[CONF2_KEY] || {})[wKey(w.tag, MA)];
    // MESURE : l'entrée existe, `st:'bestaetigt'`, `quelle:'app'`, signée du
    // Mitarbeiter lui-même — une Schicht travaillée mercredi, confirmée par la
    // personne qui n'avait plus le droit de le faire, sans motif ni source.
    expect(eintrag && eintrag.schichten[sKey(e)]).toBeUndefined();
  });
});
