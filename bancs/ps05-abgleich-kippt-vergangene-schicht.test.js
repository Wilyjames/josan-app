// ============================================================
//  AUDIT plan-schicht · PS-05 (06.11.2026, banc ROUGE sur a1f95e4a4)
//  Le rapprochement automatique des absences (`rueckRepository.abwesenheitAbgleichen`,
//  repository.js:901-961, lancé par le Wochenplan À LA LECTURE, legacy/App.jsx:7631-7644)
//  repasse en « pendeln » une Schicht CONFIRMÉE sans regarder si elle est PASSÉE ni si
//  son mois est CLOS (absenz.js:19-37). Une AU saisie après coup, ou un « nein » posé
//  par le MA dans sa propre Verfügbarkeit (state:verf, règle MA « gleich:{id} », sans
//  date), retire la Schicht de la paie (`torBestaetigt` : pendeln ≠ bestaetigt) d'un
//  mois déjà payé. La garde serveur « vorbei » (trg_15y) ne juge que les sessions MA.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { emptyBlock, weekEinsaetze } from "../../lib/woche.js";
import { bestaetigungRepository, rueckRepository, CONF2_KEY } from "../../modules/bestaetigung/repository.js";
import { sKey, schnappschuss, wochenStatus } from "../../modules/bestaetigung/logic.js";
import { dayDate, isoDay } from "../../lib/dates.js";
import { _resetDemo } from "../../modules/notifications/repository.js";

const MA = "Hans Probe", MA_ID = "ma-hans";
const mkPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });
/** Semaine du 05.10.2026 — PASSÉE, octobre CLOS. */
function mkWeek() {
  const b = emptyBlock();
  b.titles[1] = "Probe-Baustelle";
  b.days[1] = { ...b.days[1], uhrzeit: "07:00-15:00", kunde: "Probe" };
  const row = mkPers();
  row.perDay[1] = { funktion: "SIPO", gemeldet: MA, abgerechnet: "", auto: "" };
  b.pers.push(row);
  return { tag: "05.10-11.10.26", monday: new Date(2026, 9, 5).toISOString(), blocks: [b] };
}

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});

describe("PS-05 · le rapprochement d'absence défait une Schicht passée d'un mois clos", () => {
  it("Schicht du 06.10 confirmée et travaillée ; octobre clos ; « nein » posé le 06.11 → elle reste bestätigt", async () => {
    const w = mkWeek();
    const e = weekEinsaetze(w).find((x) => x.name === MA);
    expect(e, "la Schicht du banc existe").toBeTruthy();
    const snap = schnappschuss(e, w.monday);
    await bestaetigungRepository.antwort({ tag: w.tag, name: MA, schichtKey: sKey(e), status: "bestaetigt",
      snap, alleSchichten: [{ schichtKey: sKey(e), snap }] });
    MEM["state:monatsabschluss"] = JSON.stringify({ "2026-10": { status: "geschlossen" } });
    const isoTag = isoDay(dayDate(w.monday, e.tag));
    expect(isoTag).toBe("2026-10-06");
    const verf = { [MA_ID]: { [isoTag]: "nein" } };   // posé APRÈS coup
    const r = await rueckRepository.abwesenheitAbgleichen({ week: w, maId: (n) => (n === MA ? MA_ID : null),
      istAbwesend: (name, id, t) => (id && verf[id] && verf[id][t] === "nein" ? "nicht verfügbar" : null),
      jetzt: new Date("2026-11-06T20:00:00Z") });
    const { conf, conf2 } = await bestaetigungRepository.list(w.tag);
    expect({ faelle: r.faelle.length, st: wochenStatus(w, conf, conf2).get(e.id).st })
      .toEqual({ faelle: 0, st: "bestaetigt" });
    expect(MEM[CONF2_KEY]).toBeTruthy();
  });
});
