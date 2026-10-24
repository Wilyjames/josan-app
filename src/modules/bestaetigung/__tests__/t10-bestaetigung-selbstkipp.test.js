// ============================================================
//  T10 · 24.10.2026 — « Quand je confirme le Schicht ça prend, après ça
//  remet Non confirmé » (plainte MA du 24.10, via Thierry).
//
//  Mesuré dans docs/RENDUS/plainte-ma-24-10.md : l'effet A2 de
//  `src/legacy/App.jsx` (l.7653) porte `best.statusMap` dans ses dépendances,
//  et ce Map est NEUF à chaque refetch de la query ["bestaetigung", tag] — y
//  compris le refetch que la confirmation du MA déclenche elle-même
//  (`hooks.js:89`, `refresh()` en fin d'`antworten()`). L'effet rappelle donc
//  `abwesenheitAbgleichen` DANS LE MÊME CYCLE DE RENDU, et si le MA porte
//  déjà une indisponibilité ce jour-là, la Schicht qu'il vient de confirmer
//  repasse aussitôt en « pendeln » : le ✓ s'affiche un instant, puis ⏳.
//
//  Ce banc pèse les deux moitiés de la correction :
//   1. une confirmation ne se renverse plus dans le passage qu'elle provoque ;
//   2. la détection de conflit A2 reste ENTIÈRE — un changement réel d'absence
//      ou de disponibilité, survenu APRÈS la confirmation, rebascule bien en
//      « pendeln » avec son motif.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { emptyBlock, weekEinsaetze } from "../../../lib/woche.js";
import { bestaetigungRepository, rueckRepository, CONF2_KEY, FAELLE_KEY } from "../repository.js";
import { sKey, schnappschuss, wochenStatus } from "../logic.js";
import { dayDate, isoDay } from "../../../lib/dates.js";
import { _resetDemo } from "../../notifications/repository.js";

const mkPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });

/** Une semaine à venir, un seul homme, une seule Schicht qui compte. */
function mkWeek() {
  const b = emptyBlock();
  b.titles[0] = "Kaiserslautern Hbf";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-19:00", kunde: "InfraGo" };
  const row = mkPers();
  row.perDay[0] = { funktion: "100 SI", gemeldet: "Dorian Hellmann", abgerechnet: "", auto: "" };
  b.pers.push(row);
  return { tag: "02.11-08.11.26", monday: new Date(2026, 10, 2).toISOString(), blocks: [b] };
}

const MA_ID = "dorian-hellmann";
const maId = (name) => (name === "Dorian Hellmann" ? MA_ID : null);

/** Le MÊME `istAbwesend` que l'effet A2 (App.jsx:7656-7662) : une Abwesenheit
 *  genehmigt (carte `abs`) OU `verf[id][isoTag] === "nein"`. */
const istAbwesendVon = (abs, verf) => (name, id, isoTag) => {
  if (!isoTag) return null;
  const a = abs.get(`${name}|${isoTag}`);
  if (a) return a;
  const v = id && verf && verf[id] && verf[id][isoTag];
  return v === "nein" ? "nicht verfügbar" : null;
};

/** Le refetch de la query ["bestaetigung", tag] : il rend le statusMap que
 *  l'écran lit — et, par `kv.list`, il réarme la porte de confirmation
 *  (`setBestaetigungsTor`) dont dépend `wirk.zaehlt`. C'est lui, en
 *  changeant la référence du Map, qui redéclenche l'effet A2. */
const refetch = async (w) => {
  const { conf, conf2 } = await bestaetigungRepository.list(w.tag);
  return wochenStatus(w, conf, conf2);
};

/** L'effet A2 tel qu'il tourne : un refetch vient de passer, puis l'effet
 *  appelle l'abgleich. `jetzt` = l'instant de CE passage. */
const a2Passage = async (w, istAbwesend, jetzt) => {
  await refetch(w);
  return rueckRepository.abwesenheitAbgleichen({ week: w, istAbwesend, maId,
    ...(jetzt ? { jetzt } : {}) });
};

const bestaetige = async (w, e) => {
  const snap = schnappschuss(e, w.monday);
  await bestaetigungRepository.antwort({ tag: w.tag, name: e.name, schichtKey: sKey(e),
    status: "bestaetigt", snap, alleSchichten: [{ schichtKey: sKey(e), snap }] });
};

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});

describe("T10 · la confirmation du MA ne se renverse plus elle-même", () => {
  it("conf2 vide + verf 'nein' déjà posé : la Schicht confirmée TIENT après le passage A2 qu'elle déclenche", async () => {
    const w = mkWeek();
    const e = weekEinsaetze(w).find((x) => x.name === "Dorian Hellmann");
    expect(e.wirk.zaehlt, "la Schicht du banc doit compter").toBe(true);
    const isoTag = isoDay(dayDate(w.monday, e.tag));
    // L'incohérence de production : la Zuweisung est planifiée alors qu'une
    // indisponibilité est DÉJÀ enregistrée pour ce jour-là.
    const verf = { [MA_ID]: { [isoTag]: "nein" } };
    const istAbwesend = istAbwesendVon(new Map(), verf);
    expect(MEM[CONF2_KEY], "conf2 part vide").toBeUndefined();

    // Le MA confirme.
    await bestaetige(w, e);
    expect((await refetch(w)).get(e.id).st, "le ✓ est écrit").toBe("bestaetigt");

    // Exactement l'enchaînement de l'effet A2 : sa propre confirmation a
    // changé la référence de `best.statusMap`, l'effet retourne — sans tick,
    // sans le moindre changement d'absence ni de disponibilité.
    await a2Passage(w, istAbwesend);

    expect((await refetch(w)).get(e.id).st,
      "la confirmation que le MA vient de donner doit tenir — pas de retour immédiat à « Non confirmé »")
      .toBe("bestaetigt");
    expect(MEM[FAELLE_KEY] || [],
      "et aucun planungs_fall ne s'ouvre sur le dos de sa propre confirmation")
      .toHaveLength(0);
  });

  it("la détection A2 reste entière : un 'nein' posé APRÈS la confirmation rebascule en pendeln, avec son motif", async () => {
    const w = mkWeek();
    const e = weekEinsaetze(w).find((x) => x.name === "Dorian Hellmann");
    const isoTag = isoDay(dayDate(w.monday, e.tag));

    // Le MA confirme une Schicht sans aucun conflit : le passage A2 que sa
    // confirmation déclenche ne trouve rien.
    await bestaetige(w, e);
    const r0 = await a2Passage(w, istAbwesendVon(new Map(), {}));
    expect(r0.faelle, "rien à basculer sans conflit").toHaveLength(0);
    expect((await refetch(w)).get(e.id).st).toBe("bestaetigt");

    // PUIS la Disposition saisit l'indisponibilité — un vrai changement de
    // `verf`, qui redéclenche l'effet A2 un moment plus tard (10 min).
    const verf = { [MA_ID]: { [isoTag]: "nein" } };
    const r = await a2Passage(w, istAbwesendVon(new Map(), verf),
      new Date(Date.now() + 10 * 60000));

    expect(r.faelle, "le conflit est documenté").toHaveLength(1);
    const map = await refetch(w);
    expect(map.get(e.id).st, "le vert devenu faux repasse bien en pendeln").toBe("pendeln");
    expect(map.get(e.id).grund).toMatch(/Abwesenheit \(nicht verfügbar\)/);
  });

  it("une Abwesenheit genehmigt saisie après coup bascule aussi — le chemin `abs` n'est pas désarmé", async () => {
    const w = mkWeek();
    const e = weekEinsaetze(w).find((x) => x.name === "Dorian Hellmann");
    const isoTag = isoDay(dayDate(w.monday, e.tag));
    await bestaetige(w, e);
    await a2Passage(w, istAbwesendVon(new Map(), {}));
    const abs = new Map([[`Dorian Hellmann|${isoTag}`, "Urlaub"]]);
    const r = await a2Passage(w, istAbwesendVon(abs, {}),
      new Date(Date.now() + 10 * 60000));
    expect(r.faelle).toHaveLength(1);
    const map = await refetch(w);
    expect(map.get(e.id).st).toBe("pendeln");
    expect(map.get(e.id).grund).toMatch(/Abwesenheit \(Urlaub\)/);
  });
});
