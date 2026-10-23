// ============================================================
//  BUGS-947 · L09 — QUATRE DÉFAUTS DU MAGASIN DES BESTÄTIGUNGEN.
//
//  S097-1 · la matérialisation de la confirmation v1 se refaisait à CHAQUE
//    écriture, donc une Schicht ajoutée après coup naissait « bestaetigt ».
//  S097-4 · `bloeckeVerschieben` décalait les clés de `schichten` et laissait
//    `gedeckt.schluessel` à l'ancien index.
//  S098-4 · `abwesenheitAbgleichen` écrivait la première entrée conf2 de la
//    semaine sans déplier la confirmation v1 : toute la semaine rougissait.
//  S097-2 · « Ganze Woche » s'inscrivait toujours sous le nom du salarié,
//    même en procuration.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verlaufListe, setVerlaufAkteur } from "../../../lib/verlauf.js";
import { emptyBlock, weekEinsaetze } from "../../../lib/woche.js";
import { bestaetigungRepository, rueckRepository, CONF_KEY, CONF2_KEY, FAELLE_KEY }
  from "../../../modules/bestaetigung/repository.js";
import { wKey, sKey, schnappschuss, wochenStatus } from "../../../modules/bestaetigung/logic.js";

const NOM = "Hans Müller";
const TAG = "03.08-09.08.26";
const K = wKey(TAG, NOM);

/** Une semaine dont chaque entrée `jours` pose un Kasten d'un jour pour NOM. */
function woche(jours) {
  const blocks = jours.map(([titel, d, uhr]) => {
    const b = emptyBlock();
    b.titles[d] = titel;
    b.days[d] = { ...b.days[d], uhrzeit: uhr, kunde: "InfraGo" };
    const row = { perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) };
    row.perDay[d] = { funktion: "100 SI", gemeldet: NOM, abgerechnet: "", auto: "" };
    b.pers.push(row);
    return b;
  });
  return { tag: TAG, monday: new Date(2026, 7, 3).toISOString(), blocks };
}

const alleSchichten = (w) => weekEinsaetze(w)
  .filter((e) => e.wirk.zaehlt || e.unbestaetigt)
  .map((e) => ({ schichtKey: sKey(e), snap: schnappschuss(e, w.monday) }));

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur(null);
});

describe("S097-1 · la confirmation v1 ne se déplie qu'UNE fois", () => {
  it("DÉFAUT · une Schicht ajoutée après la 1re écriture ne naît pas bestätigt", async () => {
    const w1 = woche([["Kaiserslautern", 1, "07:00-15:00"], ["Mannheim", 3, "06:00-14:00"]]);
    // La semaine est confirmée en v1 (l'écrivain historique : setConf legacy).
    MEM[CONF_KEY] = { [K]: "2026-08-01T10:00:00.000Z|app" };
    // 1re écriture : le refus du mardi déplie la semaine (les deux Schichten).
    await bestaetigungRepository.antwort({ tag: TAG, name: NOM, schichtKey: "b0:t1:p0",
      status: "abgelehnt", grund: "bin krank", alleSchichten: alleSchichten(w1) });
    expect(Object.keys(MEM[CONF2_KEY][K].schichten).sort()).toEqual(["b0:t1:p0", "b1:t3:p0"]);
    // La Disposition AJOUTE un troisième Kasten, puis une seconde écriture a lieu.
    const w2 = woche([["Kaiserslautern", 1, "07:00-15:00"], ["Mannheim", 3, "06:00-14:00"],
      ["Hanau", 5, "05:00-13:00"]]);
    await bestaetigungRepository.antwort({ tag: TAG, name: NOM, schichtKey: "b0:t1:p0",
      status: "pendeln", alleSchichten: alleSchichten(w2) });
    // MESURE : avant, « b2:t5:p0 » naissait `bestaetigt`, horodatée au
    // 01.08 — une Schicht que personne n'avait vue était signée.
    expect(MEM[CONF2_KEY][K].schichten["b2:t5:p0"]).toBeUndefined();
    const st = wochenStatus(w2, MEM[CONF_KEY], MEM[CONF2_KEY]);
    const neue = weekEinsaetze(w2).find((e) => sKey(e) === "b2:t5:p0");
    expect(st.get(neue.id).st).toBe("offen");
  });

  it("SAIN · le tout premier dépliage a toujours lieu", async () => {
    const w = woche([["Kaiserslautern", 1, "07:00-15:00"], ["Mannheim", 3, "06:00-14:00"]]);
    MEM[CONF_KEY] = { [K]: "2026-08-01T10:00:00.000Z|app" };
    await bestaetigungRepository.antwort({ tag: TAG, name: NOM, schichtKey: "b0:t1:p0",
      status: "abgelehnt", grund: "bin krank", alleSchichten: alleSchichten(w) });
    expect(MEM[CONF2_KEY][K].schichten["b1:t3:p0"].st).toBe("bestaetigt");
  });
});

describe("S097-4 · la couverture du §3.4 suit le splice", () => {
  it("DÉFAUT · gedeckt.schluessel est remappé comme les clés de schichten", async () => {
    MEM[CONF2_KEY] = { [K]: { ts: "2026-08-03T07:00:00.000Z",
      schichten: { "b0:t1:p0": { st: "bestaetigt", ts: "x" }, "b1:t3:p0": { st: "bestaetigt", ts: "x" } },
      gedeckt: { am: "2026-08-03T07:00:00.000Z", schluessel: ["b0:t1:p0", "b1:t3:p0"] } } };
    expect(await bestaetigungRepository.bloeckeVerschieben(TAG, 1)).toBe(1);
    expect(Object.keys(MEM[CONF2_KEY][K].schichten).sort()).toEqual(["b0:t1:p0", "b2:t3:p0"]);
    // MESURE : avant, la couverture restait ["b0:t1:p0","b1:t3:p0"] — le bloc
    // décalé passait « neue Schicht » et le clone laissé en b1 se lisait couvert.
    expect(MEM[CONF2_KEY][K].gedeckt.schluessel.sort()).toEqual(["b0:t1:p0", "b2:t3:p0"]);
  });

  it("SAIN · une entrée sans gedeckt reste sans gedeckt", async () => {
    MEM[CONF2_KEY] = { [K]: { ts: "x", schichten: { "b1:t3:p0": { st: "bestaetigt", ts: "x" } } } };
    await bestaetigungRepository.bloeckeVerschieben(TAG, 1);
    expect(MEM[CONF2_KEY][K].gedeckt).toBeUndefined();
  });
});

describe("S098-4 · un conflit d'absence ne repeint pas la semaine", () => {
  it("DÉFAUT · les autres Schichten restent bestätigt", async () => {
    const w = woche([["Kaiserslautern", 1, "07:00-15:00"], ["Mannheim", 3, "06:00-14:00"]]);
    MEM[CONF_KEY] = { [K]: "2026-08-01T10:00:00.000Z|app" };
    MEM[FAELLE_KEY] = [];
    const absent = (name, maId, isoTag) => (isoTag === "2026-08-04" ? "Urlaub genehmigt" : null);
    const r = await rueckRepository.abwesenheitAbgleichen({ week: w, istAbwesend: absent,
      maId: () => null, jetzt: new Date(2026, 7, 3, 9, 0) });
    expect(r.faelle).toHaveLength(1);
    const st = wochenStatus(w, MEM[CONF_KEY], MEM[CONF2_KEY]);
    const mardi = weekEinsaetze(w).find((e) => sKey(e) === "b0:t1:p0");
    const jeudi = weekEinsaetze(w).find((e) => sKey(e) === "b1:t3:p0");
    expect(st.get(mardi.id).st).toBe("pendeln");
    // MESURE : avant, le jeudi — confirmé par la v1 — retombait « offen ».
    expect(st.get(jeudi.id).st).toBe("bestaetigt");
  });
});

describe("S097-2 · la semaine confirmée en procuration le dit", () => {
  it("DÉFAUT · l'entrée porte stellvertretend et erfasst_von", async () => {
    const w = woche([["Kaiserslautern", 1, "07:00-15:00"]]);
    const n = await bestaetigungRepository.wocheBestaetigen({ tag: TAG, name: NOM,
      faellige: alleSchichten(w), alleSchichten: alleSchichten(w),
      stellvertretend: true, erfasstVon: "Piotr Zielinski" });
    expect(n).toBe(1);
    const e = MEM[CONF2_KEY][K].schichten["b0:t1:p0"];
    expect(e.stellvertretend).toBe(true);
    expect(e.erfasst_von).toBe("Piotr Zielinski");
    const l = await verlaufListe();
    const ligne = l.find((x) => x.aktion === "woche_bestaetigt");
    expect(ligne.akteur).toBe("Piotr Zielinski");
    expect(ligne.details.fuer).toBe(NOM);
  });

  it("SAIN · sans procuration, rien ne change", async () => {
    const w = woche([["Kaiserslautern", 1, "07:00-15:00"]]);
    await bestaetigungRepository.wocheBestaetigen({ tag: TAG, name: NOM,
      faellige: alleSchichten(w), alleSchichten: alleSchichten(w) });
    const e = MEM[CONF2_KEY][K].schichten["b0:t1:p0"];
    expect(e.stellvertretend).toBeUndefined();
    expect(e.erfasst_von).toBeUndefined();
    const l = await verlaufListe();
    expect(l.find((x) => x.aktion === "woche_bestaetigt").akteur).toBe(NOM);
  });
});
