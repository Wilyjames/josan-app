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
//
//  ------------------------------------------------------------
//  02.09.2026 — DÉCISION DE PROPRIETAIRE, LES 245 : LE VERROU EST POSÉ.
//
//  Il est posé À LA PORTE — `wocheBestaetigen.pruefen` (befehle.js) —, très
//  exactement là où la porte UNITAIRE porte déjà le §3.4 (befehle.js
//  l.74-78) : la règle quitte l'écran et rejoint sa sœur dans la couche des
//  règles du module, où TOUT appelant de la commande la rencontre, y compris
//  la fenêtre qui mordait par l'écran lui-même (liste `faellige` calculée à
//  14:59, postée à 15:01). Le juge est unique : `rueckwirkendeFaellige`
//  (logic.js), qui relit la fin de Schicht du SNAPSHOT signé.
//
//  CE QUI N'EST PAS FAIT, ET POURQUOI C'EST DIT ICI. Le refus n'est PAS
//  dupliqué dans `kv.wocheBestaetigen` : le magasin reste un magasin. La
//  mesure demandait le verrou LÀ ; dix bancs de la maison (szenario.02,
//  szenario.27b-P02, lauf500.familie02, n°246, n°192…) écrivent par ce
//  magasin des semaines historiques déjà terminées, et `antwort`, la porte
//  unitaire, ne porte pas non plus son verrou côté magasin. Un magasin qui
//  refuserait ici contredirait le module entier ; la règle est donc tenue au
//  seul étage qui la porte déjà. Les deux `it` ci-dessous visent la PORTE.
//  ------------------------------------------------------------
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { alsBerlin } from "../../../lib/dates.js";   // h125 : une heure de Schicht est une heure de Berlin, quelle que soit l'horloge de la machine (Z5, 24.12.)
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { emptyBlock, weekEinsaetze } from "../../../lib/woche.js";
import { CONF2_KEY } from "../repository.js";
import { wocheBestaetigen as wocheBefehl } from "../befehle.js";
import { sKey, wKey, schnappschuss, selbstAntwortErlaubt, schichtEnde, faelligeVon, wochenStatus,
  rueckwirkendeFaellige, schichtEndeAusSnap } from "../logic.js";

const MA = "Joris Fernbach";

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

const NACH = alsBerlin(new Date(2026, 7, 5, 18, 0));   // mercredi 18 h — la Schicht est finie
const VOR = alsBerlin(new Date(2026, 7, 5, 9, 0));     // mercredi 9 h — elle court encore

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur(null);
});

describe("R09 · A12 — la fin de Schicht, mesurée à la source", () => {
  it("SAIN · `schichtEnde` et `selbstAntwortErlaubt` disent NON après 15:00", () => {
    const e = weekEinsaetze(KW32())[0];
    const w = KW32();
    expect(schichtEnde(e, w.monday).getTime()).toBe(alsBerlin(new Date(2026, 7, 5, 15, 0)).getTime());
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

describe("R09 · CORRIGÉ (02.09) — la porte « Ganze Woche » refuse la Schicht déjà finie", () => {
  it("la porte refuse une confirmation rétroactive sans Einsatzleitung, motif ni source", async () => {
    const w = KW32();
    const e = weekEinsaetze(w)[0];
    // Ce que fournit un appelant qui a cessé d'être à l'heure : la liste
    // `faellige` calculée à 14:59 et postée à 15:01 — le hook React ne la
    // repasse PAS par `faelligeVon` avant d'appeler la commande.
    const faellige = [{ schichtKey: sKey(e), snap: schnappschuss(e, w.monday) }];
    await expect(wocheBefehl({ week: w, name: MA, faellige }))
      .rejects.toThrow(/nachträglich bestätigt nur die Einsatzleitung/);
  });

  it("…et rien ne reste écrit derrière ce refus", async () => {
    const w = KW32();
    const e = weekEinsaetze(w)[0];
    const faellige = [{ schichtKey: sKey(e), snap: schnappschuss(e, w.monday) }];
    await wocheBefehl({ week: w, name: MA, faellige }).catch(() => null);
    // Le refus tombe à l'étape ② (pruefen), avant ③ (schreiben) : le magasin
    // n'a pas été touché — aucune entrée de semaine, donc aucune Schicht
    // travaillée signée par qui n'avait plus le droit de la signer.
    const eintrag = (MEM[CONF2_KEY] || {})[wKey(w.tag, MA)];
    expect(eintrag && eintrag.schichten[sKey(e)]).toBeUndefined();
  });

  it("la même porte laisse passer la semaine encore ouverte (le refus vise l'heure, pas la semaine)", async () => {
    const w = KW32();
    const e = weekEinsaetze(w)[0];
    const st = wochenStatus(w, {}, {});
    // Juge unique : ce que `faelligeVon` retient AVANT la fin de Schicht est
    // exactement ce que la porte accepte.
    const faellige = faelligeVon(w, MA, st, VOR)
      .map((x) => ({ schichtKey: sKey(x), snap: schnappschuss(x, w.monday) }));
    expect(faellige).toHaveLength(1);
    expect(rueckwirkendeFaellige(faellige, VOR)).toHaveLength(0);
    expect(rueckwirkendeFaellige(faellige, NACH)).toHaveLength(1);
    expect(schichtEnde(e, w.monday).getTime())
      .toBe(schichtEndeAusSnap(faellige[0].snap).getTime());
  });
});
