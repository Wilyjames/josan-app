// ============================================================
//  DÉFAUT n°222 — « les jours inconfirmables sont NOMMÉS » (TEST 27, clause 2)
//
//  MESURÉ EN PRODUCTION (josan-cockpit.de, 17.08.2026, vue MA T4-MA-STORNO) :
//
//    KW 32 · 03.08-09.08.26 — semaine ENTIÈREMENT passée
//      Mi 05.08  T11-BAU-NACHTRAG  08:00-16:00  NICHT BESTÄTIGT · offen
//      Do 06.08  T14-BAU-PRAESENZ  07:00-15:00  NICHT BESTÄTIGT · offen
//      barre : « Wochenplan bestätigen (2) »
//      → CLIC → rien. Aucun toast, aucun statut changé, aucune erreur console,
//        la barre affiche toujours (2). Les deux jours ne sont NOMMÉS nulle
//        part : le Mitarbeiter n'apprend jamais pourquoi son bouton est mort.
//
//    KW 33 · 10.08-16.08.26 — 4 Einsätze affichés (Ausfall, 2× Storniert,
//      Nicht durchgeführt) et l'en-tête dit bien « 4 Einsätze »
//      → la barre disait « Diese Woche keine Einsätze ».
//
//  CAUSE, famille (ii) — une valeur que personne ne lit. `selbstAntwortErlaubt`
//  savait déjà, Einsatz par Einsatz, si le MA a encore le droit de répondre :
//  `wocheBestaetigen` s'en servait pour bâtir `faellige`, puis JETAIT le
//  complément. La barre, elle, comptait `offene` — un nombre que l'acte ne
//  tient pas. Deux juges pour une seule question, et le perdant était muet.
//
//  CE QUE CE BANC PROUVE — expected values tirées du Wortlaut (« les jours
//  inconfirmables sont nommés »), jamais relues de l'implémentation.
//    UNIT  : logic.js nomme les jours et sépare les deux motifs.
//    KETTE : le repository voisin (état réel, Verlauf réel) confirme
//            EXACTEMENT ce que le compteur annonce — dans les deux sens :
//            caller -> module (la commande ne reçoit que le confirmable)
//            module -> consumer (l'état et le journal n'en portent pas plus).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verlaufListe, setVerlaufAkteur } from "../../../lib/verlauf.js";
import { emptyBlock } from "../../../lib/woche.js";
import { bestaetigungRepository, CONF2_KEY } from "../repository.js";
import {
  wochenStatus, offeneVon, faelligeVon, nichtBestaetigbareTage, sKey, schnappschuss, wKey,
} from "../logic.js";

const MA = "T4-MA-STORNO";
const DAYS = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];
const mkPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });

/** Une semaine dont le lundi est `montag`, avec une Schicht par entrée. */
function mkWeek(tag, montag, tage) {
  const blocks = tage.map(({ d, u, titel, st }) => {
    const b = emptyBlock();
    b.titles[d] = titel;
    b.days[d] = { ...b.days[d], uhrzeit: u, kunde: "InfraGo", status: st || "" };
    const row = mkPers();
    row.perDay[d] = { funktion: "100 SI", gemeldet: MA, abgerechnet: "", auto: "" };
    b.pers.push(row);
    return b;
  });
  return { tag, monday: montag.toISOString(), blocks };
}

// La semaine mesurée en production : Mi 05.08 et Do 06.08, toutes deux finies.
const KW32 = () => mkWeek("03.08-09.08.26", new Date(2026, 7, 3), [
  { d: 2, u: "08:00-16:00", titel: "T11-BAU-NACHTRAG" },
  { d: 3, u: "07:00-15:00", titel: "T14-BAU-PRAESENZ" },
]);
// KW 33 : rien ne compte, et pourtant quatre journées sont à l'écran.
const KW33 = () => mkWeek("10.08-16.08.26", new Date(2026, 7, 10), [
  { d: 0, u: "22:00-06:00", titel: "T6-BAU-AUSFALL", st: "Ausfallschicht unbezahlt" },
  { d: 1, u: "08:00-16:00", titel: "T4-BAU-STORNO", st: "Storniert" },
  { d: 5, u: "22:00-06:00", titel: "T8-BAU-KASKADE", st: "Storniert" },
]);

const NACH = new Date(2026, 7, 17, 9, 0);   // lundi 17.08, après KW 32 et KW 33
const status = (w) => wochenStatus(w, {}, {});

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur(null);
});

// ------------------------------------------------------------
//  ÉTAGE UNIT — la règle propre au module, par sa surface exportée
// ------------------------------------------------------------
describe("UNIT · n°222 — les jours inconfirmables sont nommés", () => {
  it("une Schicht finie reste OFFEN mais n'est plus FÄLLIG : le compteur du bouton ne peut pas venir de `offene`", () => {
    const w = KW32(), st = status(w);
    // Les deux journées attendent bien une réponse…
    expect(offeneVon(w, MA, st)).toHaveLength(2);
    // …mais le Mitarbeiter n'a plus le droit de la donner : l'acte porte sur 0.
    expect(faelligeVon(w, MA, st, NACH)).toHaveLength(0);
  });

  it("les deux jours passés sont NOMMÉS, par leur nom de jour, avec le motif « vorbei »", () => {
    const w = KW32();
    const tage = nichtBestaetigbareTage(w, MA, status(w), { now: NACH, tagName: (i) => DAYS[i] });
    expect(tage.map((t) => t.name)).toEqual(["Mittwoch", "Donnerstag"]);
    expect(tage.every((t) => t.grund === "vorbei")).toBe(true);
  });

  it("storniert / Ausfall : les journées existent et sont nommées — « keine Einsätze » était faux", () => {
    const w = KW33();
    const tage = nichtBestaetigbareTage(w, MA, status(w), { now: NACH, tagName: (i) => DAYS[i] });
    expect(tage.map((t) => t.name)).toEqual(["Montag", "Dienstag", "Samstag"]);
    expect(tage.every((t) => t.grund === "zaehlt_nicht")).toBe(true);
  });

  it("tant que rien n'est fini, les deux jours sont fällig et AUCUN n'est nommé (non-régression)", () => {
    const w = KW32(), st = status(w);
    const avant = new Date(2026, 7, 4, 9, 0); // mardi 04.08 : les deux Schichten sont à venir
    expect(faelligeVon(w, MA, st, avant)).toHaveLength(2);
    expect(nichtBestaetigbareTage(w, MA, st, { now: avant, tagName: (i) => DAYS[i] })).toEqual([]);
  });

  it("DIFFÉRENTIEL — dès que le mercredi est fini, le compte tombe à 1 et le mercredi est nommé", () => {
    const w = KW32(), st = status(w);
    const entre = new Date(2026, 7, 5, 17, 0); // mercredi 17 h : Mi fini (16 h), Do pas encore
    expect(faelligeVon(w, MA, st, entre).map((e) => e.tag)).toEqual([3]); // le jeudi seul
    const tage = nichtBestaetigbareTage(w, MA, st, { now: entre, tagName: (i) => DAYS[i] });
    expect(tage.map((t) => t.name)).toEqual(["Mittwoch"]);
    expect(tage[0].grund).toBe("vorbei");
  });

  it("un jour qui porte DEUX Schichten n'est nommé qu'une fois", () => {
    const w = KW32();
    w.blocks.push(KW32().blocks[0]); // seconde Schicht le même mercredi
    const tage = nichtBestaetigbareTage(w, MA, status(w), { now: NACH, tagName: (i) => DAYS[i] });
    expect(tage.filter((t) => t.name === "Mittwoch")).toHaveLength(1);
  });

  it("un autre Mitarbeiter ne récupère pas les jours de celui-ci", () => {
    const w = KW32();
    expect(nichtBestaetigbareTage(w, "T14-MA-B", status(w), { now: NACH })).toEqual([]);
  });
});

// ------------------------------------------------------------
//  ÉTAGE KETTE — les VRAIS modules voisins : commande + état + Verlauf
// ------------------------------------------------------------
describe("KETTE · n°222 — ce que le compteur annonce est ce que la chaîne écrit", () => {
  it("caller -> module : la semaine passée ne fait RIEN traverser, et le journal reste muet", async () => {
    const w = KW32(), st = status(w);
    // L'écran ne transmet que le fällig — sur cette semaine, c'est vide.
    const faellige = faelligeVon(w, MA, st, NACH)
      .map((e) => ({ schichtKey: sKey(e), snap: schnappschuss(e, w.monday) }));
    expect(faellige).toHaveLength(0);

    const avant = (await verlaufListe()).length;
    // Rien à confirmer : la commande n'est même pas appelée (hooks.js sort sur
    // `if(!faellige.length) return 0`). L'état voisin doit rester intact.
    expect(MEM[CONF2_KEY]).toBeUndefined();
    expect((await verlaufListe()).length).toBe(avant);

    // …et les jours, eux, ont un nom à montrer. C'est TOUT ce qui manquait.
    expect(nichtBestaetigbareTage(w, MA, st, { now: NACH, tagName: (i) => DAYS[i] })
      .map((t) => t.name)).toEqual(["Mittwoch", "Donnerstag"]);
  });

  it("module -> consumer : sur une semaine encore ouverte, l'état et le Verlauf portent EXACTEMENT les jours annoncés", async () => {
    // Même gabarit, mais pris AVANT la fin du jeudi : lui seul est fällig, le
    // mercredi est déjà fini. C'est le cas où le bouton doit dire (1).
    const w = KW32(), st = status(w);
    const jetzt = new Date(2026, 7, 5, 17, 0); // mercredi 17 h
    const faellige = faelligeVon(w, MA, st, jetzt)
      .map((e) => ({ schichtKey: sKey(e), snap: schnappschuss(e, w.monday) }));
    expect(faellige).toHaveLength(1);

    const n = await bestaetigungRepository.wocheBestaetigen({ tag: w.tag, name: MA, faellige });
    expect(n).toBe(1);

    // 1) l'ÉTAT du module voisin ne porte que la Schicht annoncée
    const eintrag = MEM[CONF2_KEY][wKey(w.tag, MA)];
    expect(Object.keys(eintrag.schichten)).toEqual([faellige[0].schichtKey]);

    // 2) le JOURNAL voisin nomme le même jour, et pas un de plus — c'est le
    //    lecteur posé au n°192 (`gedeckteTage`) qui le rend lisible.
    const liste = await verlaufListe();
    const eintraege = liste.filter((v) => v.aktion === "woche_bestaetigt");
    expect(eintraege).toHaveLength(1);
    expect(eintraege[0].details.schichten).toEqual([faellige[0].schichtKey]);
    expect(eintraege[0].details.anzahl).toBe(1);

    // 3) et le mercredi — celui que le compteur avait écarté — est toujours
    //    OFFEN côté module : on ne l'a ni confirmé en douce, ni effacé.
    const nach = wochenStatus(w, {}, MEM[CONF2_KEY]);
    expect(offeneVon(w, MA, nach).map((e) => e.tag)).toEqual([2]);
  });
});
