// ============================================================
//  PS-02 (audit plan-schicht, lot ps01-conf2, 07.11.2026) — UN REFUS VAUT
//  POUR LA VERSION REFUSÉE. Hans refuse sa Schicht 06:00-14:00 (« zu früh ») ;
//  la Dispo la déplace à 09:00-17:00 et clique « Plan senden ». Avant : la
//  Schicht restait « abgelehnt », planAnAlleSenden la retirait, personne
//  n'était demandé (Wortlaut 558 ③, et « quand un mitarbeiter reçoit une
//  proposition de schicht il doit pouvoir recevoir des notifications »).
//  Après : le refus porte l'empreinte de la version refusée (kv.antwort) ;
//  une version modifiée repart « offen » (statusFuer) et part au Plan senden.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { emptyBlock, weekEinsaetze, setBestaetigungsTor } from "../../lib/woche.js";
import { bestaetigungRepository, CONF2_KEY } from "../../modules/bestaetigung/repository.js";
import { statusFuer, sKey, schnappschuss, fingerprint, alleSchichtenVon, optimistischeAntwort } from "../../modules/bestaetigung/logic.js";
import { planAnAlleSenden } from "../../modules/einsatzsteuerung/planSenden.js";

const WEEK = { tag: "09.11-15.11.26", monday: "2026-11-09", blocks: [] };
const VORHER = { id: "09.11-15.11.26_0_1_0", name: "Hans Probe", maId: "ma-hans", block: 0, tag: 1, pi: 0,
  baustelle: "B1", uhrzeit: "06:00-14:00", weekTag: WEEK.tag, wirk: { zaehlt: true } };
const NACHHER = { ...VORHER, uhrzeit: "09:00-17:00" };
const STAMM = { mitarbeiter: [{ id: "ma-hans", name: "Hans Probe" }] };
const SNAP_VORHER = schnappschuss(VORHER, WEEK.monday);
// Le refus tel que kv.antwort l'écrit désormais : avec la version refusée.
const REFUS = { st: "abgelehnt", ts: "2026-11-05T18:00:00.000Z", quelle: "app", grund: "zu früh", v: fingerprint(SNAP_VORHER), snap: SNAP_VORHER };

async function senden(e, status) {
  const statusMap = new Map([[e.id, status]]);
  let msgs = [], glocken = [];
  const r = await planAnAlleSenden({ week: WEEK, wi: 0, hinweise: {}, stammdaten: STAMM, wochen: [], eins: [e],
    setMsgs: (f) => { msgs = f([]); return { ok: true }; }, setWaState: () => {}, toast: () => {},
    antraege: [], freigaben: null, statusMap, bestaetigen: async () => true,
    meldeAlle: async (l) => { glocken = l; return l; } });
  return { r, an: msgs.map((m) => m.name), glocke: JSON.stringify(glocken).includes("ma-hans") };
}

describe("PS-02 · refus puis modification : la nouvelle version est reposée", () => {
  it("① refusée PUIS modifiée (heure) : « offen », nouvelle version, le refus d'avant gardé en mémoire", () => {
    const s = statusFuer(NACHHER, WEEK.monday, undefined, REFUS, true);
    expect(s).toMatchObject({ st: "offen", neueVersion: true, vorher: "abgelehnt", vorherGrund: "zu früh" });
  });

  it("② « Plan senden » l'atteint : Mitteilung + cloche", async () => {
    expect(await senden(NACHHER, statusFuer(NACHHER, WEEK.monday, undefined, REFUS, true)))
      .toEqual({ r: true, an: ["Hans Probe"], glocke: true });
  });

  it("③ refusée et INCHANGÉE : reste « abgelehnt », et Plan senden ne la renvoie pas", async () => {
    const s = statusFuer(VORHER, WEEK.monday, undefined, REFUS, true);
    expect(s.st).toBe("abgelehnt");
    expect((await senden(VORHER, s)).an).toEqual([]);
  });

  it("④ refus ancien SANS empreinte : reste un refus (on ne re-sollicite pas sur une version inconnue)", () => {
    const alt = { ...REFUS }; delete alt.v; delete alt.snap;
    expect(statusFuer(NACHHER, WEEK.monday, undefined, alt, true).st).toBe("abgelehnt");
  });

  it("⑤ « pendeln » puis modifiée (lieu) : « offen » ; « bestaetigt » puis heure changée : reste bestätigt (ordre du 22.10)", () => {
    const pend = { ...REFUS, st: "pendeln", grund: undefined };
    expect(statusFuer({ ...VORHER, baustelle: "B2" }, WEEK.monday, undefined, pend, true)).toMatchObject({ st: "offen", vorher: "pendeln" });
    const ok = { st: "bestaetigt", ts: REFUS.ts, quelle: "app", v: REFUS.v, snap: SNAP_VORHER };
    expect(statusFuer(NACHHER, WEEK.monday, undefined, ok, true).st).toBe("bestaetigt");
  });
});

describe("PS-02 · le refus écrit porte sa version (magasin et vue optimiste)", () => {
  const NAME = "Hans Probe";
  function woche() {
    const b = emptyBlock();
    b.titles[1] = "B1";
    b.days[1] = { ...b.days[1], uhrzeit: "06:00-14:00" };
    b.pers.push({ perDay: Array(7).fill(null).map((_, d) => d === 1
      ? { funktion: "150 SA", gemeldet: NAME, abgerechnet: "", auto: "" }
      : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" }) });
    return { tag: "09.11-15.11.26", monday: new Date(2026, 10, 9).toISOString(), blocks: [b] };
  }
  beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; setBestaetigungsTor(null); });

  it("kv.antwort « abgelehnt » écrit v + snap ; la vue optimiste dit la même chose", async () => {
    const w = woche();
    const e = weekEinsaetze(w).find((x) => x.name === NAME);
    const vorher = await bestaetigungRepository.list(w.tag);
    await bestaetigungRepository.antwort({ tag: w.tag, name: NAME, schichtKey: sKey(e), status: "abgelehnt",
      grund: "zu früh", snap: schnappschuss(e, w.monday), alleSchichten: alleSchichtenVon(w, NAME) });
    const ein = Object.values(MEM[CONF2_KEY])[0].schichten[sKey(e)];
    expect(ein).toMatchObject({ st: "abgelehnt", grund: "zu früh", v: fingerprint(schnappschuss(e, w.monday)) });
    const opt = optimistischeAntwort(vorher, w, e, "abgelehnt", "zu früh");
    expect(Object.values(opt.conf2)[0].schichten[sKey(e)]).toMatchObject({ st: "abgelehnt", v: ein.v, snap: ein.snap });
  });
});
