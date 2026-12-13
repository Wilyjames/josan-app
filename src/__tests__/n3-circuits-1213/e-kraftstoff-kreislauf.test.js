// ============================================================
//  Z1 · LOT N3 (13.12.2026) — CIRCUIT (e) : Kraftstoff. Schicht bestätigt → Anfrage (cloche au Kraftstoff-Manager,
//  file kraftstoff_offen) → Freigabe/Auszahlung (cloche au MA, transaction + Tankbeleg « fehlt », file beleg_fehlt)
//  → relances 3 / 7 / 14 jours (tankbelegMahnungen, étage remplacé, escalade au Kraftstoff-Manager) → Beleg déposé
//  (la chasse s'arrête, la relance se retire) ; et la règle serveur (_ks_beleg_mahnungen_soll) sur le même état.
//  Joué par les portes réelles (planungRepository, bestaetigungRepository, kraftstoffRepository, notificationsRepository)
//  sur le magasin en mémoire. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, beforeAll, afterAll } from "vitest";
import * as F from "../../data/backendFlag.js";
import { MEM, setDemo } from "../../lib/storage.js";
import { weekEinsaetze, setBestaetigungsTor, emptyBlock } from "../../lib/woche.js";
import { planungRepository } from "../../data/repositories/planung.js";
import { bestaetigungRepository, CONF_KEY, CONF2_KEY } from "../../modules/bestaetigung/repository.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../../modules/kraftstoff/repository.js";
import { notificationsRepository, _resetDemo } from "../../modules/notifications/repository.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import {
  transaktionsPhase, belegFehlt, belegFehltSeitTagen, tankbelegMahnungen, kraftstoffOffenZahl, belegeFehlenZahl,
  auszahlungOhneBeleg, statusInfo,
} from "../../modules/kraftstoff/logic.js";
import { istOffen } from "../../modules/notifications/logic.js";
import { istProfil, ALLE_PROFILE } from "../../lib/roles.js";
import { entscheidungenFuer, zaehlerFuerMenue } from "../../lib/entscheidungen.js";
import { basisAufbauen, KONTEN } from "../droits-fuites/_basis.js";

const TAG = "30.11-06.12.26";
const MONDAY = "2026-11-30";
const MA = "Test Anna";
const MA_ID = "anna-a";          // l'id du compte Mitarbeiter inventé de la base PGlite (_basis.js)
const CHEF = "Test Kraftstoff-Manager";
const MI = 2;                    // mercredi 02.12.2026 : passé (la pièce est due)
const TAG_MS = 86400000;

function woche() {
  const b = emptyBlock();
  b.titles = Array(7).fill("");
  b.titles[MI] = "Test Baustelle Süd";
  b.addr = "Teststr. 5, 67346 Speyer";
  b.days[MI].uhrzeit = "07:00-15:00";
  b.pers = [{ perDay: Array(7).fill(null).map(() => ({ funktion: "SI", gemeldet: "", abgerechnet: "" })) }];
  b.pers[0].perDay[MI].gemeldet = MA;
  return { tag: TAG, monday: MONDAY, blocks: [b] };
}
const schicht = async () => { await bestaetigungRepository.list(TAG); return weekEinsaetze(await planungRepository.readWeek(TAG)).find((e) => e.name === MA && e.tag === MI); };
const bestaetige = async (e) => bestaetigungRepository.antwort({ tag: TAG, name: MA, schichtKey: `b${e.block}:t${e.tag}:p${e.pi}`, status: "bestaetigt", snap: null, quelle: "app" });
const anfrageVon = (e) => ({ maId: MA_ID, name: MA, schichtId: e.id, baustellen: [{ schichtId: e.id, baustelle: e.baustelle, primaer: true }],
  startAdresse: "Teststr. 5, 67346 Speyer", zielAdresse: "Testweg 12, 68159 Mannheim", betragVorschlag: 40 });
const glocken = async () => (await notificationsRepository.meldungenVomTyp()).filter(Boolean);
const leitstand = async () => (await kraftstoffRepository.leitstand()).anfragen;
const welt = (anfragen) => ({ jetzt: new Date().toISOString(), kraftstoffOffen: kraftstoffOffenZahl(anfragen), belegeFehlen: belegeFehlenZahl(anfragen) });
const regelnBei = (p, w) => entscheidungenFuer(p, w).filter((e) => ["kraftstoff_offen", "beleg_fehlt"].includes(e.regel) && !e.nichtGemessen).map((e) => [e.regel, e.ziel, e.n ?? e.anzahl ?? 1]);

/** Le circuit jusqu'à l'étape voulue : 1 = Anfrage, 2 = Freigabe/Auszahlung. */
async function bis(stufe) {
  const e0 = await schicht(); await bestaetige(e0);
  const a = await kraftstoffRepository.einreichen(anfrageVon(await schicht()));
  if (stufe < 2) return { a };
  const tx = await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 40, notiz: "Test ok", bearbeiter: CHEF });
  return { a, tx };
}

beforeEach(async () => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  _resetDemo();
  setVerlaufAkteur({ name: "Test Admin", rolle: "Administrator" });
  setBestaetigungsTor(null);
  await planungRepository.writeWeek(TAG, woche());
  MEM[CONF_KEY] = {}; MEM[CONF2_KEY] = {};
});
afterEach(() => F._readFromFuerBank({}));

describe("(e) ① Anfrage : la demande déposée sonne chez le Kraftstoff-Manager et entre dans sa file", () => {
  it("non confirmée : refusée au magasin, rien écrit, rien sonné", async () => {
    await expect(kraftstoffRepository.einreichen(anfrageVon(await schicht()))).rejects.toThrow(/Erst bestätigen/);
    expect((await leitstand()).length).toBe(0);
    expect((await glocken()).filter((n) => n.typ === "kraftstoff_anfrage")).toEqual([]);
  });
  it("confirmée : état « eingereicht » (chip orange) ; cloche dispo:kraftstoff wichtig qui compte ; file kraftstoff_offen = 1 au menu fuel", async () => {
    const { a } = await bis(1);
    const [x] = await leitstand();
    expect([x.status, statusInfo(x.status).farbe, transaktionsPhase(x), x.transaktion]).toEqual(["eingereicht", "orange", "eingereicht", null]);
    const g = (await glocken()).filter((n) => n.id === "ks-anfrage:" + a.id);
    expect(g.map((n) => [n.an, n.typ, n.prioritaet, n.titel, n.text])).toEqual([["dispo:kraftstoff", "kraftstoff_anfrage", "wichtig", "Neue Kraftstoff-Anfrage", "Test Anna — 40,00 €"]]);
    expect(istOffen(g[0])).toBe(true);
    expect(istProfil("kraftstoff")).toBe(true);
    const w = welt(await leitstand());
    expect([w.kraftstoffOffen, w.belegeFehlen]).toEqual([1, 0]);
    expect(regelnBei("kraftstoff", w)).toEqual([["kraftstoff_offen", "fuel", 1]]);
    expect(zaehlerFuerMenue("kraftstoff", w).fuel).toBe(1);
    // le Mitarbeiter-Profil Fahrgemeinschaft n'atteint pas l'écran fuel : il ne la reçoit pas
    expect(regelnBei("fahrgemeinschaft", w)).toEqual([]);
    const empfaenger = ALLE_PROFILE.filter((p) => regelnBei(p, w).length);
    expect(empfaenger).toContain("kraftstoff");
    expect(empfaenger).not.toContain("material");
  });
});

describe("(e) ② Freigabe / Auszahlung : l'argent part, le Tankbeleg est attendu", () => {
  it("transaction + Tankbeleg « fehlt » ; cloche au MA (wichtig, compte) ; kraftstoff_offen tombe, beleg_fehlt monte", async () => {
    const { a, tx } = await bis(2);
    expect(tx.betragFreigegeben).toBe(40);
    const [x] = await leitstand();
    expect([x.status, transaktionsPhase(x), x.transaktion.betrag, x.beleg.status]).toEqual(["angenommen", "freigegeben", 40, "fehlt"]);
    expect([belegFehlt(x), auszahlungOhneBeleg(x)]).toEqual([true, true]);
    const g = (await glocken()).filter((n) => n.typ === "kraftstoff_anfrage_angenommen");
    expect(g.map((n) => [n.an, n.prioritaet, n.titel])).toEqual([["ma:" + MA_ID, "wichtig", "Kraftstoff freigegeben: 40,00 €"]]);
    expect(g[0].text).toMatch(/^Gesendet: 40,00 €\./);
    expect(istOffen(g[0])).toBe(true);
    const w = welt(await leitstand());
    expect([w.kraftstoffOffen, w.belegeFehlen]).toEqual([0, 1]);
    expect(regelnBei("kraftstoff", w)).toEqual([["beleg_fehlt", "fuel", 1]]);
    expect(zaehlerFuerMenue("kraftstoff", w).fuel).toBe(1);
    // le double versement est refusé
    await expect(kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 40, notiz: "Test", bearbeiter: CHEF })).rejects.toThrow(/bereits bearbeitet/);
  });
});

describe("(e) ③ Tankbeleg manquant → relances 3 / 7 / 14 jours (KraftstoffWaechter : sendeAlle + raeumeAuf)", () => {
  it("J+2 rien ; J+3 « normal » (ne compte pas) ; J+7 wichtig (remplace J+3) ; J+14 kritisch au MA + wichtig au Kraftstoff-Manager", async () => {
    await bis(2);
    const [x] = await leitstand();
    const ab = Date.parse(x.transaktion.gesendetAm);
    const am = (d) => tankbelegMahnungen([x], new Date(ab + d * TAG_MS + 3600000));
    expect(belegFehltSeitTagen(x, new Date(ab + 2 * TAG_MS + 3600000))).toBe(2);
    expect(am(2)).toEqual({ meldungen: [], soll: [] });
    const bid = x.beleg.id;
    const z3 = am(3).meldungen;
    expect(z3.map((m) => [m.id, m.an, m.prioritaet, m.titel])).toEqual([[`ks-beleg-mahnung:${bid}:3`, "ma:" + MA_ID, "normal", "Tankbeleg fehlt noch"]]);
    expect(istOffen(z3[0])).toBe(false);    // « normal » : une relance polie, hors badge
    const z7 = am(7).meldungen;
    expect(z7.map((m) => [m.id, m.an, m.prioritaet, m.titel])).toEqual([[`ks-beleg-mahnung:${bid}:7`, "ma:" + MA_ID, "wichtig", "Tankbeleg seit einer Woche offen"]]);
    expect(istOffen(z7[0])).toBe(true);
    const z14 = am(14).meldungen;
    expect(z14.map((m) => [m.id, m.an, m.prioritaet])).toEqual([
      [`ks-beleg-mahnung:${bid}:14`, "ma:" + MA_ID, "kritisch"],
      [`ks-beleg-mahnung:${bid}:14:kf`, "dispo:kraftstoff", "wichtig"],
    ]);
    expect(z14.every(istOffen)).toBe(true);
    expect(z14[1].text).toMatch(/^Test Anna: ohne Beleg seit \d{2}\.\d{2}\.\d{4} — bitte klären\.$/);
    // le texte dit la date, jamais un compte : J+14 et J+20 portent le même texte (même étage, même id)
    expect(am(20).meldungen.map((m) => [m.id, m.text])).toEqual(z14.map((m) => [m.id, m.text]));

    // le tour du Wächter, joué avec les portes réelles : l'étage franchi remplace le précédent
    const tour = async (d) => { const { meldungen, soll } = am(d); if (meldungen.length) await notificationsRepository.sendeAlle(meldungen);
      await notificationsRepository.raeumeAuf({ praefix: "ks-beleg-mahnung:", typen: ["tankbeleg_mahnung"], sollIds: soll }); };
    const offen = async () => (await glocken()).filter((n) => n.typ === "tankbeleg_mahnung" && !n.zurueckgezogen_am).map((n) => n.id).sort();
    await tour(3);
    expect(await offen()).toEqual([`ks-beleg-mahnung:${bid}:3`]);
    await tour(7);
    expect(await offen()).toEqual([`ks-beleg-mahnung:${bid}:7`]);
    await tour(14);
    expect(await offen()).toEqual([`ks-beleg-mahnung:${bid}:14`, `ks-beleg-mahnung:${bid}:14:kf`]);
  });

  it("Beleg déposé : la chasse s'arrête (belegFehlt faux, beleg_fehlt tombe) ; le tour suivant retire les relances ; « bitte prüfen » au Kraftstoff-Manager", async () => {
    const { tx } = await bis(2);
    const [x0] = await leitstand();
    const ab = Date.parse(x0.transaktion.gesendetAm);
    const j14 = new Date(ab + 14 * TAG_MS + 3600000);
    await notificationsRepository.sendeAlle(tankbelegMahnungen([x0], j14).meldungen);
    await kraftstoffRepository.belegEinreichen({ maId: MA_ID, transaktionId: tx.transaktionId, dateiId: "test-datei", belegBetrag: 40 });
    const [x] = await leitstand();
    expect([x.beleg.status, transaktionsPhase(x), belegFehlt(x, j14), auszahlungOhneBeleg(x)]).toEqual(["eingereicht", "beleg_erhalten", false, false]);
    const { meldungen, soll } = tankbelegMahnungen([x], j14);
    expect([meldungen, soll]).toEqual([[], []]);
    await notificationsRepository.raeumeAuf({ praefix: "ks-beleg-mahnung:", typen: ["tankbeleg_mahnung"], sollIds: soll });
    expect((await glocken()).filter((n) => n.typ === "tankbeleg_mahnung" && !n.zurueckgezogen_am)).toEqual([]);
    const w = welt(await leitstand());
    expect([w.kraftstoffOffen, w.belegeFehlen]).toEqual([0, 0]);
    expect(regelnBei("kraftstoff", w)).toEqual([]);
    const pruef = (await glocken()).filter((n) => n.typ === "tankbeleg_eingereicht");
    expect(pruef.map((n) => [n.an, n.prioritaet, n.titel])).toEqual([["dispo:kraftstoff", "info", "Tankbeleg eingereicht — bitte prüfen"]]);
    expect(istOffen(pruef[0])).toBe(false);   // info : hors badge (constat, voir rapport)
  });

  it("un Belegverlust enregistré ou une Freigabe à 0 € closent la chasse ; une Schicht à venir n'est pas encore due", async () => {
    await bis(2);
    const [x] = await leitstand();
    const j8 = new Date(Date.parse(x.transaktion.gesendetAm) + 8 * TAG_MS);
    expect(tankbelegMahnungen([{ ...x, belegVerlust: { am: "2026-12-05" } }], j8).meldungen).toEqual([]);
    expect(tankbelegMahnungen([{ ...x, transaktion: { ...x.transaktion, betrag: 0 } }], j8).meldungen).toEqual([]);
    expect(belegFehlt({ ...x, schichtInfo: { datum: "2026-12-31" } }, new Date("2026-12-13T09:00:00Z"))).toBe(false);
  });
});

describe("(e) ④ la règle serveur sur le même état (PGlite, _ks_beleg_mahnungen_soll)", () => {
  let db, S, x;
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  const PRIO = { normal: "info", wichtig: "wichtig", kritisch: "kritisch" };   // l'enum serveur n'a pas « normal »
  beforeAll(async () => {
    db = await basisAufbauen();
    // l'état du magasin après Anfrage + Freigabe, produit par les portes réelles
    setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; _resetDemo(); setBestaetigungsTor(null);
    setVerlaufAkteur({ name: "Test Admin", rolle: "Administrator" });
    await planungRepository.writeWeek(TAG, woche()); MEM[CONF_KEY] = {}; MEM[CONF2_KEY] = {};
    await bis(2);
    S = JSON.parse(JSON.stringify(MEM[FUELREQ_KEY]));
    x = (await leitstand())[0];
  }, 600000);
  afterAll(async () => { await db?.close(); });

  it("J+3, J+7, J+14 : mêmes ids, destinataires, priorités, titres et textes que le navigateur", async () => {
    const ab = Date.parse(x.transaktion.gesendetAm);
    for (const d of [2, 3, 7, 14]) {
      const jetzt = new Date(ab + d * TAG_MS + 3600000);
      const js = tankbelegMahnungen([x], jetzt).meldungen.map((m) => [m.id, m.an, PRIO[m.prioritaet], m.titel, m.text]).sort();
      const srv = (await q("select * from public._ks_beleg_mahnungen_soll($1::jsonb, $2::timestamptz)", [JSON.stringify(S), jetzt.toISOString()]))
        .map((r) => [r.o_quelle, r.o_an, r.o_prio, r.o_titel, r.o_text]).sort();
      expect(srv).toEqual(js);
      expect(srv.length).toBe(d < 3 ? 0 : d < 14 ? 1 : 2);
    }
  }, 120000);
  it("le compte Mitarbeiter de la base porte bien ce maId (la cloche « ma: » a un destinataire réel)", () => {
    expect(KONTEN.ma.maId).toBe(MA_ID);
  });
});
