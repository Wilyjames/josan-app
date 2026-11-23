// ============================================================
//  23.11.2026 · M3.w11 — clé 472 `bestaetigung:zuruecknehmen_refus_bleibt_1121` × lohn:ist_gilt_bestaetigt_1117.
//  La Disposition reprend la confirmation d'une semaine (mercredi confirmé, jeudi REFUSÉ) ; une Istzeit est
//  freigegeben pour les deux jours. La paie lit ensuite la conf2 relue (`statusMapAlle`, comme lohnMonatQuelle /
//  lnAbgleichVergleich / bueroEinsaetze) puis `statusMapMitIst` (istGilt AN) :
//   · clé 472 AN : le refus de jeudi RESTE dans conf2, donc jeudi reste « abgelehnt » et l'Ist ne le relève PAS
//     (« eine Ablehnung, ein Mensch, gewinnt ») ; mercredi, redevenu « offen », est relevé par l'Ist (durchIst).
//  · TÉMOIN clé 472 AUS : l'entrée de semaine part entière, refus compris — jeudi redevient « offen » et l'Ist le relève.
//  Vraies fonctions ; décor recopié du banc m8-nuit-1121/zuruecknehmen-refus-bleibt. MONDE INVENTÉ, aucun nom réel.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import { emptyBlock } from "../../lib/woche.js";
import { bestaetigungRepository } from "../../modules/bestaetigung/repository.js";
import { wKey } from "../../modules/bestaetigung/logic.js";
import { _kvBackend, _resetDemo, notificationsRepository } from "../../modules/notifications/repository.js";
import { schichtZuweisungNotif } from "../../modules/notifications/ereignisse.js";
import { planungRepository } from "../../data/repositories/planung.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { sGet } from "../../lib/storage.js";
import { weekEinsaetze } from "../../lib/woche.js";
import { statusMapAlle } from "../../modules/lohn/logic.js";
import { statusMapMitIst, IST_GILT_SCHALTER } from "../../modules/lohn/istGilt.js";
import { lohnEntscheidSetzen } from "../../lib/lohnEntscheide1111.js";

const KLE = "bestaetigung:zuruecknehmen_refus_bleibt_1121";
const TAG = "23.11-29.11.26";
const MONTAG = new Date(2026, 10, 23);
const NAME = "P-Bank-Ali";
const DISPO = { art: "dispo", drole: "einsatzleiter", name: "Bank-Dispo" };
const MA = { name: NAME, rolle: "mitarbeiter", drole: "mitarbeiter", maId: "M1" };
const snap = (d) => ({ d, u: "07:00-15:00", b: "BST-BANK-NORD", t: "", f: "200 HELFER" });
const MI = "b0:t2:p0";
const DO = "b0:t3:p0";

/** La semaine : P-Bank-Ali (fiche M1) mercredi et jeudi. */
function woche() {
  const b = emptyBlock();
  b.titles[2] = "BST-BANK-NORD"; b.titles[3] = "BST-BANK-NORD";
  b.days[2] = { ...b.days[2], uhrzeit: "07:00-15:00", kunde: "Kunde" };
  b.days[3] = { ...b.days[3], uhrzeit: "07:00-15:00", kunde: "Kunde" };
  const row = { perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) };
  row.perDay[2] = { funktion: "200 HELFER", gemeldet: NAME, maId: "M1", abgerechnet: "", auto: "" };
  row.perDay[3] = { funktion: "200 HELFER", gemeldet: NAME, maId: "M1", abgerechnet: "", auto: "" };
  b.pers.push(row);
  return { tag: TAG, monday: MONTAG.toISOString(), blocks: [b] };
}
const ruhe = async () => { for (let i = 0; i < 30; i++) await Promise.resolve(); await new Promise((r) => { setTimeout(r, 40); }); };
const glocken = async () => (await _kvBackend.list({ art: "ma", id: "M1" })).filter((n) => n.typ === "schicht_zuweisung" && !n.gelesen_am);
const deckt = (n, tag) => { const z = n.ziel || {}; return Array.isArray(z.schichten) && z.schichten.length ? z.schichten.some((x) => Number(x.tag) === tag) : Number(z.tag) === tag; };
/** La cloche repart en tâche de fond : on l'attend (borne 2 s), puis on lit. */
const glockenNach = async () => { for (let i = 0; i < 40; i++) { const g = await glocken(); if (g.some((n) => deckt(n, 2))) { await ruhe(); return glocken(); } await new Promise((r) => { setTimeout(r, 50); }); } return glocken(); };
const eintrag = () => (MEM["state:conf2"] || {})[wKey(TAG, NAME)] || null;
const antwort = async (schichtKey, status, grund, d, tag) => { setVerlaufAkteur(MA);
  await bestaetigungRepository.antwort({ tag: TAG, name: NAME, maId: "M1", schichtKey, status, grund, snap: snap(d), quelle: "app",
    baustelle: "BST-BANK-NORD", ziel: { weekTag: TAG, bi: 0, tag } }); await ruhe(); };

/** Le décor : semaine au magasin, plan envoyé (cloches posées), fiche ; mercredi confirmé, jeudi refusé (motif). */
async function decor({ refus = true } = {}) {
  setVerlaufAkteur(DISPO);
  await planungRepository.writeWeek(TAG, woche());
  MEM["app:stammdaten"] = { mitarbeiter: [{ id: "M1", name: NAME }] };
  MEM["state:wa"] = { [wKey(TAG, NAME)]: "2026-11-20T10:00:00.000Z" };
  for (const tag of [2, 3]) await notificationsRepository.sende(schichtZuweisungNotif("M1", "BST-BANK-NORD", { wi: 3, weekTag: TAG, block: 0, tag }));
  await ruhe();
  await antwort(MI, "bestaetigt", undefined, "2026-11-25", 2);
  if (refus) await antwort(DO, "abgelehnt", "Arzttermin", "2026-11-26", 3);
  else await antwort(DO, "bestaetigt", undefined, "2026-11-26", 3);
}
const reprendre = async () => { setVerlaufAkteur(DISPO); await bestaetigungRepository.zuruecknehmen(TAG, NAME, "falsche Woche"); await ruhe(); };


const IST_OK = { st: "ok", von: "07:00", bis: "15:00" };
/** Les ids d'Einsatz (clés de la statusMap et de state:ist) de mercredi et jeudi, par le vrai découpage du plan. */
function zellen() {
  const es = weekEinsaetze(woche());
  const mi = es.find((e) => e.name === NAME && e.block === 0 && Number(e.tag) === 2);   // b0:t2 (MI)
  const don = es.find((e) => e.name === NAME && e.block === 0 && Number(e.tag) === 3);   // b0:t3 (DO)
  expect(mi && don, "le plan porte mercredi et jeudi").toBeTruthy();
  return { mi: mi.id, don: don.id };
}
/** La carte de la paie depuis la conf2 RELUE, puis l'Ist (istGilt AN). */
async function karte() {
  const { mi, don } = zellen();
  const conf = (await sGet("state:conf", {})) || {};
  const conf2 = (await sGet("state:conf2", {})) || {};
  const sm = statusMapAlle({ weeks: [woche()] }, conf, conf2);
  const ist = { [mi]: IST_OK, [don]: IST_OK };
  return { mi, don, sm, mit: statusMapMitIst(sm, ist) };
}

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); setGlobalDemo(false); _resetDemo();
  vi.spyOn(console, "warn").mockImplementation(() => {});
  lohnEntscheidSetzen(IST_GILT_SCHALTER, true);
});
afterEach(() => { vi.restoreAllMocks(); _readFromFuerBank(null); setVerlaufAkteur(null); lohnEntscheidSetzen(IST_GILT_SCHALTER, null); });

describe("clé 472 × istGilt — la confirmation reprise, le refus reste, l'Ist ne le relève pas", () => {
  it("avant la reprise : mercredi « bestaetigt », jeudi « abgelehnt » (le décor)", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    await decor();
    const { mi, don, sm } = await karte();
    expect(sm.get(mi) && sm.get(mi).st).toBe("bestaetigt");
    expect(sm.get(don) && sm.get(don).st).toBe("abgelehnt");
  });

  it("clé 472 AN : jeudi reste « abgelehnt » et n'est PAS relevé ; mercredi est relevé (bestaetigt, durchIst)", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    await decor();
    await reprendre();
    const { mi, don, sm, mit } = await karte();
    expect(sm.get(don) && sm.get(don).st, "conf2 relue : le refus est resté").toBe("abgelehnt");
    expect(mit.get(don).st, "jeudi : le refus gagne sur l'Ist").toBe("abgelehnt");
    expect(mit.get(don).durchIst, "jeudi n'est pas relevé").toBeUndefined();
    expect(!sm.get(mi) || sm.get(mi).st === "offen", "mercredi : la confirmation est reprise").toBe(true);
    expect(mit.get(mi).st, "mercredi : relevé par l'Ist").toBe("bestaetigt");
    expect(mit.get(mi).durchIst).toBe(true);
  });

  it("TÉMOIN clé 472 AUS : l'entrée part entière — jeudi redevient « offen » et l'Ist le relève", async () => {
    _readFromFuerBank({});
    await decor();
    await reprendre();
    const { mi, don, sm, mit } = await karte();
    expect(!sm.get(don) || sm.get(don).st === "offen", "conf2 relue : le refus est parti").toBe(true);
    expect(mit.get(don).st, "jeudi : relevé par l'Ist").toBe("bestaetigt");
    expect(mit.get(don).durchIst).toBe(true);
    expect(mit.get(mi).st).toBe("bestaetigt");
    expect(mit.get(mi).durchIst).toBe(true);
  });
});
