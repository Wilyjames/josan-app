// ============================================================
//  M9 · 01.12.2026 — HOTFIX « kraftstoff-mehrere-belege » : banc du magasin en mémoire (portes réelles).
//  Clé read_from["kraftstoff:mehrere_belege_1201"] (AUS par défaut). Données inventées, aucun nom de personne.
//  ① AUS : un scénario enregistré (annehmen → dépôt → Nachreichen → Prüfung ; une correction) rend EXACTEMENT
//     l'état state:fuelreq et l'écran du Leitstand enregistrés sur le commit de base (fixture JSON).
//  ② AN : dépôt du 1er ticket → teile[1], l'écart posé COMME AUJOURD'HUI ; 2e, 3e ; « Offen » ; dépassement accepté
//     (ueberzogen + avertissement) ; dépôt possible tant que l'Anfrage n'est pas abgeschlossen ; rejeu ; doppelTor ;
//     nurEigene ; Prüfung / refus / correction par Teil, les autres intacts ; UNE écriture par geste ; clôture auto.
//  ② PAIE DIFFÉRENTIELLE (revue M3) : À CHAQUE GESTE (dépôt, chaque Teil, Prüfung, refus, clôture, réouverture,
//     nouvelle décision) compte, Rückforderung, Lohnabzug proposé puis confirmé (abzuegeJeMitarbeiter) = ceux d'UN Beleg
//     unique déposé, sous AUS, pour la même somme (Σ eingereicht + geprüft) — freigegeben 50, 60, 40.
//  ③ Droits : Prüfen / Ablehnen / Abschließen / Teilannahme refusés sans Schreibrecht « Kraftstoff ».
//  ④ Coexistence (revue M3) : Teilannahme 1128 Teil par Teil, Ablehnung du Beleg entier, ersetzen / entfernen
//     stellvertretend ; clé remise AUS : Teile décidables, aucun neuf ; mode tables (v2:write_to) : aucune écriture.
//  ⑤ Écrans : MA (liste, Offen, bouton, avertissement), Leitstand (Prüfen / Ablehnen / corriger / Beleg abschließen),
//     maB3 (TankBelegAkte, liste), et les lecteurs de belegBetrag (Bücher, Baustellen-Postfach, Datencenter) = Σ.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";

const karte = {};
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => karte[d] === "an" }));
const rpc = vi.fn();
const schreibZaehler = vi.hoisted(() => ({ keys: [], tabellen: false }));
vi.mock("../../../lib/storage.js", async (orig) => {
  const m = await orig();
  return { ...m, sSet: (k, ...x) => { schreibZaehler.keys.push(k); return m.sSet(k, ...x); }, dualSchreiben: () => schreibZaehler.tabellen || m.dualSchreiben() };
});
vi.mock("../../../supabase.js", () => ({ supabase: { rpc: (...x) => rpc(...x) } }));

const { MEM, setDemo, sSet } = await import("../../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");
const { kraftstoffRepository, FUELREQ_KEY } = await import("../repository.js");
const { _resetDemo, notificationsRepository } = await import("../../notifications/repository.js");
const { saldoAus } = await import("../logic.js");
const { default: LeitstandBelege } = await import("../components/LeitstandBelege.jsx");
const { BelegUpload, BelegNachreichen } = await import("../components/MeineAnfragen.jsx");

const SCHALTER = "kraftstoff:mehrere_belege_1201";
const FIXTURE = path.join(process.cwd(), "src/modules/kraftstoff/__tests__/mehrere-belege-aus.fixture.json");
const MA = "ma-probe-1";
const KM = { bearbeiter: "Probe KM", rolle: "kraftstoff" };
const S = () => MEM[FUELREQ_KEY];
const saldo = (maId = MA) => saldoAus(S().bewegungen.filter((b) => b.maId === maId));

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  for (const k of Object.keys(karte)) delete karte[k];
  setDemo(true); _resetDemo();
  setVerlaufAkteur({ name: "Banc", rolle: "Administrator" });
  rpc.mockReset();
});
afterEach(() => { vi.useRealTimers(); });

async function freigabe(betrag = 50, { anfrageId = "an-1", maId = MA } = {}) {
  await sSet(FUELREQ_KEY, {
    ...(S() || {}),
    anfragen: [...((S() && S().anfragen) || []), { id: anfrageId, maId, name: "Probe Fahrer", status: "eingereicht", betragVorschlag: betrag, createdAt: "2026-11-30T07:00:00.000Z" }],
    transaktionen: (S() && S().transaktionen) || [], belege: (S() && S().belege) || [], bewegungen: (S() && S().bewegungen) || [],
    konten: {}, chats: [], rueckzahlungen: [], lohnabzuege: [], belegverluste: [],
  });
  const r = await kraftstoffRepository.annehmen({ anfrageId, betragFreigegeben: betrag, notiz: "ok", bearbeiter: "Probe KM" });
  return r.transaktionId;
}
const beleg = (txId) => S().belege.find((b) => b.transaktionId === txId);
const anfrage = (txId) => S().anfragen.find((a) => a.id === S().transaktionen.find((t) => t.id === txId).anfrageId);
const einreichen = (txId, betrag, d, extra = {}) => kraftstoffRepository.belegEinreichen({ maId: MA, transaktionId: txId, dateiId: d, belegBetrag: betrag, clientRequestId: "k-" + d, ...extra });
const teil = (txId, betrag, d, extra = {}) => kraftstoffRepository.belegTeilHinzufuegen({ maId: MA, transaktionId: txId, dateiId: d, betrag, clientRequestId: "k-" + d, ...extra });

/** Normalise un état : uuids → alias par ordre d'apparition, instants ISO → "<ts>". */
function normal(x) {
  const alias = new Map();
  const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/;
  const walk = (v) => {
    if (Array.isArray(v)) return v.map(walk);
    if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, w]) => [k, walk(w)]));
    if (typeof v === "string" && UUID.test(v)) { if (!alias.has(v)) alias.set(v, "id-" + alias.size); return alias.get(v); }
    if (typeof v === "string" && ISO.test(v)) return "<ts>";
    return v;
  };
  return walk(x);
}
const htmlNormal = (h) => { const alias = new Map(); return h.replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi, (m) => { if (!alias.has(m)) alias.set(m, "id-" + alias.size); return alias.get(m); }); };

/** Le scénario AUS enregistré : deux Anfragen, dépôt, Nachreichen, Prüfung, correction. Rend état + écrans. */
async function ausSzenario() {
  vi.useFakeTimers({ now: new Date("2026-12-01T09:00:00.000Z"), toFake: ["Date"] });
  const t1 = await freigabe(50, { anfrageId: "an-1" });
  await einreichen(t1, 30, "d-1", { ocrBetrag: 29.9, ocrTickets: [{ datei: "t1.jpg", betrag: 29.9 }] });
  await kraftstoffRepository.belegErgaenzen({ transaktionId: t1, dateiId: "d-2", belegBetrag: 20, clientRequestId: "n-1" }, "Probe Fahrer");
  const t2 = await freigabe(60, { anfrageId: "an-2" });
  await einreichen(t2, 50, "d-3");
  const lt0 = await kraftstoffRepository.leitstand();
  const ltF = { ...lt0, belegPruefen: () => {}, belegAblehnen: () => {}, pruefungWiederOeffnen: () => {}, chatSenden: () => {} };
  const leitstandVor = htmlNormal(renderToStaticMarkup(<LeitstandBelege lt={ltF} drole="kraftstoff" wer="Probe KM" toast={() => {}} />));
  await kraftstoffRepository.belegPruefen({ belegId: beleg(t1).id, ...KM });
  await kraftstoffRepository.belegPruefen({ belegId: beleg(t2).id, betragFinal: 45, ...KM });
  const lt1 = await kraftstoffRepository.leitstand();
  const leitstandNach = htmlNormal(renderToStaticMarkup(<LeitstandBelege lt={{ ...lt1, belegPruefen: () => {}, pruefungWiederOeffnen: () => {}, chatSenden: () => {} }} drole="kraftstoff" wer="Probe KM" toast={() => {}} />));
  const a2 = { ...anfrage(t2), transaktion: S().transaktionen.find((t) => t.id === t2), beleg: beleg(t2) };
  const ma = renderToStaticMarkup(<><BelegUpload anfrage={{ ...a2, beleg: null }} onEinreichen={() => {}} /><BelegNachreichen anfrage={a2} onErgaenzen={() => {}} /></>);
  return { state: normal(S()), saldo: saldo(), leitstandVor, leitstandNach, ma };
}

describe("① AUS — l'app d'aujourd'hui à l'octet (fixture enregistrée sur le commit de base)", () => {
  it("le scénario enregistré rend exactement le même state:fuelreq et les mêmes écrans", async () => {
    const ist = await ausSzenario();
    if (process.env.MEHRERE_BELEGE_AUFNEHMEN) fs.writeFileSync(process.env.MEHRERE_BELEGE_AUFNEHMEN, JSON.stringify(ist, null, 1));
    const soll = JSON.parse(fs.readFileSync(FIXTURE, "utf8"));
    expect(ist.state).toEqual(soll.state);
    expect(ist.saldo).toBe(soll.saldo);
    expect(ist.leitstandVor).toBe(soll.leitstandVor);
    expect(ist.leitstandNach).toBe(soll.leitstandNach);
    expect(ist.ma).toBe(soll.ma);
    expect(JSON.stringify(ist.state)).not.toContain("teile");
  });
  it("AUS : les portes neuves n'écrivent rien (pas de Teil neuf ; un Beleg sans Teile n'a rien à décider)", async () => {
    const t = await freigabe(50);
    await einreichen(t, 30, "d-1");
    const vor = JSON.stringify(S());
    await expect(teil(t, 20, "d-2")).rejects.toThrow(/nicht eingeschaltet/);
    await expect(kraftstoffRepository.belegTeilPruefen({ belegId: beleg(t).id, teilId: "x", ...KM })).rejects.toThrow(/keine Teilbelege/);
    await expect(kraftstoffRepository.belegTeilAblehnen({ belegId: beleg(t).id, teilId: "x", grund: "doppelt", kommentar: "Zweimal hochgeladen, bitte nur einmal", ...KM })).rejects.toThrow(/keine Teilbelege/);
    await expect(kraftstoffRepository.belegAbschliessen({ belegId: beleg(t).id, ...KM })).rejects.toThrow(/keine Teilbelege/);
    expect(JSON.stringify(S())).toBe(vor);
    expect(beleg(t).teile).toBeUndefined();
  });
});

describe("② AN — plusieurs Tankbelege sur une Anfrage", () => {
  beforeEach(() => { karte[SCHALTER] = "an"; });

  it("1er dépôt → teile[1] ; l'écart est posé COMME AUJOURD'HUI (tankbeleg_differenz), Anfrage « beleg_erhalten »", async () => {
    const t = await freigabe(50);
    const r = await einreichen(t, 30, "d-1", { ocrBetrag: 29.5, ocrTickets: [{ datei: "a.jpg", betrag: 29.5 }] });
    expect(r.differenz).toBe(-20);
    const b = beleg(t);
    expect(b.teile).toHaveLength(1);
    expect(b.teile[0]).toMatchObject({ betrag: 30, ocrBetrag: 29.5, status: "eingereicht", betragGeprueft: null, ueberzogen: false, dateien: ["d-1"], clientRequestId: "k-d-1" });
    expect(b).toMatchObject({ status: "eingereicht", belegBetrag: 30, verbuchtDifferenz: -20, betragAusgezahlt: 50, dateien: ["d-1"] });
    expect(saldo()).toBe(-20);
    expect(anfrage(t).status).toBe("beleg_erhalten");
  });

  it("2e et 3e tickets tant que l'Anfrage est ouverte ; Offen suit ; dépassement accepté avec avertissement ; le compte suit", async () => {
    const { offenBetrag, offenZeile } = await import("../mehrereBelege.js");
    const { euro } = await import("../../../lib/format.js");
    const t = await freigabe(50);
    await einreichen(t, 20, "d-1");
    expect(offenBetrag(beleg(t))).toBe(30);
    expect(saldo()).toBe(-30);
    const r2 = await teil(t, 25, "d-2");
    expect(r2).toMatchObject({ ueberzogen: false, korrektur: 25 });
    expect(saldo()).toBe(-5);
    expect(offenZeile(beleg(t), euro)).toMatch(/^Offen: 5,00\s€ von 50,00\s€$/);
    const r3 = await teil(t, 15, "d-3");
    expect(r3).toMatchObject({ ueberzogen: true, korrektur: 5 });
    expect(beleg(t).teile.map((x) => [x.betrag, x.ueberzogen])).toEqual([[20, false], [25, false], [15, true]]);
    expect(offenBetrag(beleg(t))).toBe(-10);
    expect(offenZeile(beleg(t), euro)).toMatch(/^überschritten um 10,00\s€$/);
    const r4 = await teil(t, 5, "d-4");   // décision (c) : jamais bloqué tant que l'Anfrage n'est pas abgeschlossen
    expect(r4).toMatchObject({ ueberzogen: true, korrektur: 0 });
    expect(beleg(t)).toMatchObject({ dateien: ["d-1", "d-2", "d-3", "d-4"], belegBetrag: 65, verbuchtDifferenz: 0 });
    expect(saldo()).toBe(0);
    expect(S().bewegungen.filter((x) => x.grund === "korrektur").map((x) => x.notiz)).toEqual(["Beleg nachgereicht: 45,00 €", "Beleg nachgereicht: 60,00 €"]);
    const glocken = await notificationsRepository.list({ art: "dispo", drole: "kraftstoff" });
    expect(glocken.some((n) => /übersteigt den freigegebenen Betrag/.test(n.text || ""))).toBe(true);
  });

  it("rejeu (même clientRequestId) → aucun doublon ; même fichier → doppelTor ; même empreinte → doppelTor", async () => {
    const { saveFile } = await import("../../../lib/files.js");
    const t = await freigabe(50);
    await saveFile("d-1", { name: "a.pdf", type: "application/pdf", data: "data:application/pdf;base64,QUFB", sha256: "a".repeat(64) });
    await saveFile("d-9", { name: "b.pdf", type: "application/pdf", data: "data:application/pdf;base64,QUFB", sha256: "a".repeat(64) });
    await einreichen(t, 20, "d-1");
    await teil(t, 10, "d-2");
    const vor = JSON.stringify(S());
    const again = await teil(t, 10, "d-2");
    expect(again.schon).toBe(true);
    expect(JSON.stringify(S())).toBe(vor);
    await expect(teil(t, 10, "d-2", { clientRequestId: "autre" })).rejects.toMatchObject({ code: "DOPPELBELEG" });
    await expect(teil(t, 10, "d-9", { clientRequestId: "autre-2" })).rejects.toMatchObject({ code: "DOPPELBELEG" });
    expect(beleg(t).teile).toHaveLength(2);
  });

  it("nurEigene : le ticket d'un autre Mitarbeiter est refusé ; sans fichier refusé ; avant le 1er dépôt refusé", async () => {
    const { BELEG_NUR_EIGENE_TEXT, BELEG_OHNE_DATEI_TEXT } = await import("../repository.js");
    const t = await freigabe(50);
    await expect(teil(t, 10, "d-0")).rejects.toThrow(/zuerst den Beleg senden/);
    await einreichen(t, 20, "d-1");
    await expect(teil(t, 10, "d-2", { maId: "ma-fremd", nurEigene: true })).rejects.toThrow(BELEG_NUR_EIGENE_TEXT);
    await expect(teil(t, 10, null)).rejects.toThrow(BELEG_OHNE_DATEI_TEXT);
    expect(beleg(t).teile).toHaveLength(1);
  });

  it("Prüfung / refus par Teil : le compte suit à chaque geste, les autres Teile restent intacts, UNE écriture par geste", async () => {
    const t = await freigabe(60);
    await einreichen(t, 30, "d-1");
    await teil(t, 20, "d-2");
    await teil(t, 15, "d-3");
    expect(saldo()).toBe(0);
    const b0 = beleg(t);
    const [x1, x2, x3] = b0.teile;
    schreibZaehler.keys.length = 0;
    await kraftstoffRepository.belegTeilPruefen({ belegId: b0.id, teilId: x1.id, betragFinal: 28, ...KM });
    expect(beleg(t)).toMatchObject({ belegBetrag: 63, verbuchtDifferenz: 0, status: "eingereicht" });
    const vorAndere = JSON.stringify([beleg(t).teile[0], beleg(t).teile[2]]);
    const r2 = await kraftstoffRepository.belegTeilAblehnen({ belegId: b0.id, teilId: x2.id, grund: "doppelt", kommentar: "Gleicher Tankvorgang zweimal fotografiert", ...KM });
    expect(r2.korrektur).toBe(-17);
    expect(saldo()).toBe(-17);
    expect(JSON.stringify([beleg(t).teile[0], beleg(t).teile[2]])).toBe(vorAndere);
    expect(beleg(t).teile[1]).toMatchObject({ status: "abgelehnt", ablehnung: { grund: "doppelt" }, dateien: ["d-2"] });
    expect(beleg(t)).toMatchObject({ belegBetrag: 43, verbuchtDifferenz: -17, dateien: ["d-1", "d-3"] });
    const { offenBetrag } = await import("../mehrereBelege.js");
    expect(offenBetrag(beleg(t))).toBe(17);
    expect(anfrage(t).status).toBe("beleg_erhalten");
    await expect(kraftstoffRepository.belegAbschliessen({ belegId: b0.id, ...KM })).rejects.toThrow(/kein Teilbeleg mehr auf Prüfung wartet/);
    await kraftstoffRepository.belegTeilPruefen({ belegId: b0.id, teilId: x3.id, ...KM });
    expect(anfrage(t).status, "Σ geprüft 43 < 60 : pas de clôture automatique").toBe("beleg_erhalten");
    const r = await kraftstoffRepository.belegAbschliessen({ belegId: b0.id, ...KM });
    expect(r).toMatchObject({ betragFinal: 43, korrektur: 0 });
    expect(saldo()).toBe(-17);
    expect(beleg(t)).toMatchObject({ status: "geprueft", belegBetrag: 43, verbuchtDifferenz: -17 });
    expect(anfrage(t).status).toBe("abgeschlossen");
    const fuel = schreibZaehler.keys.filter((k) => k === FUELREQ_KEY).length;
    expect(fuel, "Prüfen, Ablehnen, Prüfen, Abschließen : quatre gestes, quatre écritures").toBe(4);
    await expect(teil(t, 5, "d-5")).rejects.toThrow(/abgeschlossen/);
  });

  it("clôture automatique : la Prüfung du dernier Teil ET la clôture partent en UNE écriture", async () => {
    const t = await freigabe(50);
    await einreichen(t, 30, "d-1");
    await teil(t, 20, "d-2");
    const [x1, x2] = beleg(t).teile;
    await kraftstoffRepository.belegTeilPruefen({ belegId: beleg(t).id, teilId: x1.id, ...KM });
    expect(anfrage(t).status).toBe("beleg_erhalten");
    schreibZaehler.keys.length = 0;
    const r = await kraftstoffRepository.belegTeilPruefen({ belegId: beleg(t).id, teilId: x2.id, ...KM });
    const fuel = schreibZaehler.keys.filter((k) => k === FUELREQ_KEY).length;
    expect(fuel).toBe(1);
    expect(r.abschluss).toMatchObject({ betragFinal: 50, korrektur: 0, automatisch: true });
    expect(beleg(t)).toMatchObject({ status: "geprueft", belegBetrag: 50, verbuchtDifferenz: 0 });
    expect(anfrage(t).status).toBe("abgeschlossen");
  });

  it("Prüfung directe (ancien chemin) refusée sur un Beleg à Teile — aucune double écriture", async () => {
    const t = await freigabe(50);
    await einreichen(t, 30, "d-1");
    const vor = JSON.stringify(S());
    await expect(kraftstoffRepository.belegPruefen({ belegId: beleg(t).id, ...KM })).rejects.toThrow(/mehreren Teilbelegen/);
    expect(JSON.stringify(S())).toBe(vor);
  });

  it("« Beleg nachreichen » sur un Beleg à Teile = un Teil de plus, rebooké comme un Nachreichen d'aujourd'hui", async () => {
    const t = await freigabe(50);
    await einreichen(t, 30, "d-1");
    const r = await kraftstoffRepository.belegErgaenzen({ transaktionId: t, dateiId: "d-2", belegBetrag: 20, clientRequestId: "n-1" }, "Probe Fahrer");
    expect(r.korrektur).toBe(20);
    expect(beleg(t).teile.map((x) => x.betrag)).toEqual([30, 20]);
    expect(saldo()).toBe(0);
  });

  it("« Prüfung wieder öffnen » : un Teil DÉJÀ décidé se corrige (geprüft → abgelehnt → geprüft), l'historique reste", async () => {
    const t = await freigabe(60);
    await einreichen(t, 50, "d-1");
    await teil(t, 20, "d-2");
    const [x1, x2] = beleg(t).teile;
    await kraftstoffRepository.belegTeilPruefen({ belegId: beleg(t).id, teilId: x1.id, ...KM });
    await kraftstoffRepository.belegTeilAblehnen({ belegId: beleg(t).id, teilId: x2.id, grund: "falsche Transaktion", kommentar: "Gehört zu einer anderen Fahrt", ...KM });
    await kraftstoffRepository.belegAbschliessen({ belegId: beleg(t).id, ...KM });
    expect(saldo()).toBe(-10);
    await expect(kraftstoffRepository.belegTeilPruefen({ belegId: beleg(t).id, teilId: x2.id, ...KM })).rejects.toThrow(/nicht prüfbar/);
    await kraftstoffRepository.pruefungWiederOeffnen({ belegId: beleg(t).id, grund: "Zweites Ticket doch richtig", ...KM });
    expect(anfrage(t).status).toBe("beleg_erhalten");
    const r = await kraftstoffRepository.belegTeilPruefen({ belegId: beleg(t).id, teilId: x2.id, betragFinal: 10, ...KM });   // Σ 60 ≥ 60 → clôture automatique
    expect(r.abschluss).toMatchObject({ automatisch: true });
    expect(beleg(t).teile[1]).toMatchObject({ status: "geprueft", betragGeprueft: 10 });
    expect(beleg(t).teile[1].ablehnung).toBeUndefined();
    expect(beleg(t).teile[1].entscheidungen).toEqual([expect.objectContaining({ status: "abgelehnt", ablehnung: expect.objectContaining({ grund: "falsche Transaktion" }) })]);
    expect(beleg(t)).toMatchObject({ status: "geprueft", belegBetrag: 60, verbuchtDifferenz: 0 });
    expect(saldo()).toBe(0);
    await kraftstoffRepository.pruefungWiederOeffnen({ belegId: beleg(t).id, grund: "Erstes Ticket korrigieren", ...KM });
    await kraftstoffRepository.belegTeilPruefen({ belegId: beleg(t).id, teilId: x1.id, betragFinal: 45, ...KM });
    expect(beleg(t).teile[0].entscheidungen).toHaveLength(1);
    expect(saldo()).toBe(-5);
  });
});

describe("② PAIE DIFFÉRENTIELLE — à chaque geste, Teile = un Beleg unique déposé sous AUS pour la même somme", () => {
  const kopie = () => JSON.parse(JSON.stringify(MEM));
  const zurueck = (snap) => { for (const k of Object.keys(MEM)) delete MEM[k]; Object.assign(MEM, snap); };
  /** compte, Rückforderung, Lohnabzug proposé et confirmé (lu par la paie) — sans rien laisser derrière. */
  async function geld(t) {
    const { rueckforderungBetrag: rf } = await import("../logic.js");
    const { abzuegeJeMitarbeiter } = await import("../../lohn/logic.js");
    const snap = kopie();
    const b = beleg(t);
    const out = { saldo: saldo(), rueckforderung: rf(anfrage(t), b), belegBetrag: b.belegBetrag, verbuchtDifferenz: b.verbuchtDifferenz, anfrageOffen: anfrage(t).status !== "abgeschlossen" };
    try {
      const v = await kraftstoffRepository.lohnabzugVorschlagen({ maId: MA, maName: "Probe Fahrer", monat: "2026-12", bearbeiter: "Probe KM" });
      out.lohnabzug = v.betrag;
      await kraftstoffRepository.lohnabzugBestaetigen({ id: S().lohnabzuege[S().lohnabzuege.length - 1].id, bearbeiter: "Probe Lohn", monat: "2026-12" });
      const m = abzuegeJeMitarbeiter({ kraftstoff: S().lohnabzuege, monat: "2026-12" });
      out.lohnMonat = Object.fromEntries([...m.entries()].map(([k, v2]) => [String(k), v2]));
    } catch (e) { out.lohnabzug = e.message; }
    zurueck(snap);
    return out;
  }
  /** la référence : sous AUS, UN Beleg déposé pour `summe` (geprüft si `zu`), dans un monde neuf. */
  async function referenz(F, summe, zu) {
    const snap = kopie();
    const an = karte[SCHALTER];
    delete karte[SCHALTER];
    for (const k of Object.keys(MEM)) delete MEM[k];
    try {
      const t = await freigabe(F);
      await einreichen(t, summe, "r-1");
      if (zu) await kraftstoffRepository.belegPruefen({ belegId: beleg(t).id, ...KM });
      return await geld(t);
    } finally { zurueck(snap); if (an) karte[SCHALTER] = an; }
  }
  const pruefe = async (F, t, schritt) => {
    const { summeGezaehlt } = await import("../mehrereBelege.js");
    const b = beleg(t);
    expect(b.belegBetrag, schritt + " : belegBetrag = Σ").toBe(summeGezaehlt(b));
    const ist = await geld(t);
    const soll = await referenz(F, b.belegBetrag, b.status === "geprueft");
    expect(ist, `${schritt} (freigegeben ${F}, Σ ${b.belegBetrag})`).toEqual(soll);
    return ist;
  };
  for (const F of [50, 60, 40]) {
    it(`freigegeben ${F} € : dépôt, 2e et 3e Teil, Prüfung corrigée, refus, Prüfung, clôture, réouverture, nouvelle décision`, async () => {
      karte[SCHALTER] = "an";
      const t = await freigabe(F);
      await einreichen(t, 30, "d-1");                 await pruefe(F, t, "dépôt 30");
      await teil(t, 20, "d-2");                       await pruefe(F, t, "Teil 20");
      await teil(t, 15, "d-3");                       await pruefe(F, t, "Teil 15");
      const [x1, x2, x3] = beleg(t).teile;
      const id = () => beleg(t).id;
      await kraftstoffRepository.belegTeilPruefen({ belegId: id(), teilId: x1.id, betragFinal: 28, ...KM });   await pruefe(F, t, "Teil 1 geprüft à 28");
      await kraftstoffRepository.belegTeilAblehnen({ belegId: id(), teilId: x2.id, grund: "doppelt", kommentar: "Gleicher Tankvorgang zweimal", ...KM });   await pruefe(F, t, "Teil 2 abgelehnt");
      const r = await kraftstoffRepository.belegTeilPruefen({ belegId: id(), teilId: x3.id, ...KM });   await pruefe(F, t, "Teil 3 geprüft" + (r.abschluss ? " (clôture auto)" : ""));
      if (!r.abschluss) { await kraftstoffRepository.belegAbschliessen({ belegId: id(), ...KM });   await pruefe(F, t, "clôture"); }
      expect(beleg(t).status).toBe("geprueft");
      await kraftstoffRepository.pruefungWiederOeffnen({ belegId: id(), grund: "Teil 2 doch richtig", ...KM });   await pruefe(F, t, "réouverture");
      const r2 = await kraftstoffRepository.belegTeilPruefen({ belegId: id(), teilId: x2.id, ...KM });   await pruefe(F, t, "Teil 2 re-décidé geprüft");
      if (!r2.abschluss) { await kraftstoffRepository.belegAbschliessen({ belegId: id(), ...KM });   await pruefe(F, t, "2e clôture"); }
      if (F === 40) expect(beleg(t).teile[2].ueberzogen).toBe(true);
    });
  }
  it("Rückforderung et fehlendes Geld pendant que des Teile sont ouverts : la même chose qu'un Beleg unique", async () => {
    karte[SCHALTER] = "an";
    const t = await freigabe(60);
    await einreichen(t, 30, "d-1");
    await teil(t, 10, "d-2");
    const ist = await pruefe(60, t, "Teile ouverts");
    expect(ist.rueckforderung).toBe(40);
    const snap = kopie();
    const r = await kraftstoffRepository.vorschussFehlend({ transaktionId: t, grund: "Rest nicht belegt" }, "Probe KM", "kraftstoff").then((x) => x, (e) => ({ fehler: e.message }));
    const nachTeile = saldo();
    zurueck(snap);
    delete karte[SCHALTER];
    for (const k of Object.keys(MEM)) delete MEM[k];
    const t2 = await freigabe(60);
    await einreichen(t2, 40, "r-1");
    const r2 = await kraftstoffRepository.vorschussFehlend({ transaktionId: t2, grund: "Rest nicht belegt" }, "Probe KM", "kraftstoff").then((x) => x, (e) => ({ fehler: e.message }));
    expect(Boolean(r.fehler)).toBe(Boolean(r2.fehler));
    expect(nachTeile).toBe(saldo());
  });
});

describe("③ Droits — sans Schreibrecht « Kraftstoff », ni Prüfung, ni Ablehnung, ni clôture", () => {
  beforeEach(() => { karte[SCHALTER] = "an"; });
  it("rôle sans écriture Kraftstoff : les trois portes refusent, rien ne change", async () => {
    const t = await freigabe(50);
    await einreichen(t, 30, "d-1");
    const b = beleg(t);
    const vor = JSON.stringify(S());
    for (const rolle of ["lohn", "einsatzleiter"]) {
      await expect(kraftstoffRepository.belegTeilPruefen({ belegId: b.id, teilId: b.teile[0].id, rolle, bearbeiter: "x" })).rejects.toThrow(/Kein Schreibrecht/);
      await expect(kraftstoffRepository.belegTeilAblehnen({ belegId: b.id, teilId: b.teile[0].id, grund: "doppelt", kommentar: "Gleicher Tankvorgang zweimal", rolle, bearbeiter: "x" })).rejects.toThrow(/Kein Schreibrecht/);
      await expect(kraftstoffRepository.belegAbschliessen({ belegId: b.id, rolle, bearbeiter: "x" })).rejects.toThrow(/Kein Schreibrecht/);
    }
    expect(JSON.stringify(S())).toBe(vor);
  });
});

describe("④ Coexistence — Teilannahme 1128, Ablehnung entière, ersetzen / entfernen, clé remise AUS, mode tables", () => {
  beforeEach(() => { karte[SCHALTER] = "an"; karte["kraftstoff:beleg_teilannahme_1128"] = "an"; karte["kraftstoff:beleg_ablehnen"] = "an"; });
  const prot = (x = {}) => ({ data: { id: "00000000-0000-4000-8000-00000000ab01", am: "2026-12-01T10:00:00.000Z", mitarbeiterId: MA, rolle: "kraftstoff", ...x }, error: null });

  it("Teilannahme sur un Beleg à Teile : Teil par Teil (acceptés geprüft, refusés abgelehnt), KV seul, le reste ouvert ; le MA complète", async () => {
    const t = await freigabe(50);
    await einreichen(t, 30, "d-1");
    await teil(t, 20, "d-2");
    expect(saldo()).toBe(0);
    const r = await kraftstoffRepository.belegTeilAnnehmen({ belegId: beleg(t).id, angenommen: ["d-1"], betrag: 30, grund: "falsche Transaktion", kommentar: "Zweites Ticket gehört zu einer anderen Fahrt", ...KM });
    expect(rpc).not.toHaveBeenCalled();
    expect(r).toMatchObject({ korrektur: -20, rest: 20 });
    expect(beleg(t).teile.map((x) => [x.status, x.betragGeprueft])).toEqual([["geprueft", 30], ["abgelehnt", null]]);
    expect(beleg(t).teile[1].ablehnung).toMatchObject({ grund: "falsche Transaktion", teilannahme: true });
    expect(beleg(t)).toMatchObject({ status: "eingereicht", belegBetrag: 30, verbuchtDifferenz: -20, dateien: ["d-1"] });
    expect(saldo()).toBe(-20);
    expect(anfrage(t).status).toBe("beleg_erhalten");
    await teil(t, 20, "d-3");
    expect(saldo()).toBe(0);
    const r3 = await kraftstoffRepository.belegTeilPruefen({ belegId: beleg(t).id, teilId: beleg(t).teile[2].id, ...KM });
    expect(r3.abschluss).toMatchObject({ automatisch: true, betragFinal: 50 });
  });

  it("Teilannahme : un Teilbeleg à moitié accepté, ou plusieurs acceptés hors de leur somme → refus net, rien écrit", async () => {
    const t = await freigabe(50);
    await einreichen(t, 30, "d-1", { dateiIds: ["d-1b"] });
    await teil(t, 20, "d-2");
    await teil(t, 10, "d-3");
    const vor = JSON.stringify(S());
    await expect(kraftstoffRepository.belegTeilAnnehmen({ belegId: beleg(t).id, angenommen: ["d-1"], betrag: 15, grund: "doppelt", kommentar: "Ein Foto doppelt hochgeladen", ...KM })).rejects.toThrow(/nur zusammen/);
    await expect(kraftstoffRepository.belegTeilAnnehmen({ belegId: beleg(t).id, angenommen: ["d-1", "d-1b", "d-2"], betrag: 45, grund: "doppelt", kommentar: "Drittes Ticket doppelt hochgeladen", ...KM })).rejects.toThrow(/je Teilbeleg/);
    expect(JSON.stringify(S())).toBe(vor);
  });

  it("Ablehnung du Beleg ENTIER à Teile : le protocole serveur, le compte repris, les Teile dans l'entrée du refus ; nouveau dépôt possible", async () => {
    const t = await freigabe(50);
    await einreichen(t, 30, "d-1");
    await teil(t, 10, "d-2");
    expect(saldo()).toBe(-10);
    rpc.mockImplementation(async () => prot());
    const r = await kraftstoffRepository.belegAblehnen({ belegId: beleg(t).id, grund: "unleserlich", kommentar: "Beide Fotos unscharf, bitte neu", ...KM });
    expect(rpc).toHaveBeenCalledTimes(1);
    expect(r.korrektur).toBe(10);
    expect(saldo()).toBe(0);
    expect(beleg(t).status).toBe("fehlt");
    expect(beleg(t).teile).toBeUndefined();
    expect(beleg(t).ablehnungen[0].teile.map((x) => x.betrag)).toEqual([30, 10]);
    expect(anfrage(t).status).toBe("angenommen");
    await einreichen(t, 50, "d-5");
    expect(beleg(t).teile).toHaveLength(1);
    expect(beleg(t).ablehnungen[0].teile).toHaveLength(2);
    expect(saldo()).toBe(0);
  });

  it("entfernen / ersetzen stellvertretend : les Teile partent dans ersetzteTeile ; ersetzen laisse UN Teil au montant du Beleg", async () => {
    const { kraftstoffStellvertretend } = await import("../repository.js");
    const p = { id: "p-1", am: "2026-12-01T10:00:00.000Z", grund: "Falsches Foto" };
    const marke = { eingang: "papier", protokollId: "p-1" };
    const t = await freigabe(50);
    await einreichen(t, 30, "d-1");
    await teil(t, 10, "d-2");
    const vorSaldo = saldo();
    await kraftstoffStellvertretend.belegStellvertretendAnwenden({ aktion: "ersetzen", transaktionId: t, anfrageId: anfrage(t).id, dateiId: "d-9", sha256: "f".repeat(64), marke, protokoll: p });
    expect(beleg(t).teile).toHaveLength(1);
    expect(beleg(t).teile[0]).toMatchObject({ dateien: ["d-9"], betrag: 40, status: "eingereicht", stellvertretend: marke });
    expect(beleg(t).ersetzteTeile.map((x) => x.betrag)).toEqual([30, 10]);
    expect(beleg(t)).toMatchObject({ belegBetrag: 40, dateien: ["d-9"] });
    expect(saldo()).toBe(vorSaldo);
    await kraftstoffStellvertretend.belegStellvertretendAnwenden({ aktion: "entfernen", transaktionId: t, anfrageId: anfrage(t).id, marke, protokoll: p });
    expect(beleg(t).status).toBe("fehlt");
    expect(beleg(t).teile).toBeUndefined();
    expect(beleg(t).ersetzteTeile).toHaveLength(3);
  });

  it("ersetzen au non-couvert (Teilannahme AN) sur un Beleg à Teile : la pièce neuve = l'unique Teil, au montant saisi", async () => {
    const { ersetzenMitBetrag } = await import("../repository.js");
    const t = await freigabe(50);
    await einreichen(t, 30, "d-1");
    await teil(t, 10, "d-2");
    const r = await ersetzenMitBetrag({ transaktionId: t, dateiId: "d-9", sha256: "f".repeat(64), marke: { eingang: "papier" }, archivEintrag: { grund: "Probe" }, betrag: 45 });
    expect(beleg(t).teile.map((x) => [x.betrag, x.dateien[0]])).toEqual([[45, "d-9"]]);
    expect(beleg(t)).toMatchObject({ belegBetrag: 45, verbuchtDifferenz: -5 });
    expect(saldo()).toBe(-5);
    expect(r.beleg.teile).toHaveLength(1);
  });

  it("clé remise AUS : aucun Teil neuf (ni Nachreichen), mais les Teile posés restent décidables jusqu'à la clôture", async () => {
    const { belegModus } = await import("../../maB3/tankBeleg.js");
    const t = await freigabe(50);
    await einreichen(t, 30, "d-1");
    await teil(t, 25, "d-2");
    delete karte[SCHALTER];
    const vor = JSON.stringify(S());
    await expect(teil(t, 5, "d-3")).rejects.toThrow(/nicht eingeschaltet/);
    await expect(kraftstoffRepository.belegErgaenzen({ transaktionId: t, dateiId: "d-3", belegBetrag: 5, clientRequestId: "n-3" }, "Probe Fahrer")).rejects.toThrow(/nicht eingeschaltet/);
    expect(JSON.stringify(S())).toBe(vor);
    expect(belegModus({ ...anfrage(t), transaktion: S().transaktionen[0], beleg: beleg(t) })).toBeNull();
    const [x1, x2] = beleg(t).teile;
    await kraftstoffRepository.belegTeilPruefen({ belegId: beleg(t).id, teilId: x1.id, ...KM });
    await kraftstoffRepository.belegTeilAblehnen({ belegId: beleg(t).id, teilId: x2.id, grund: "doppelt", kommentar: "Gleicher Tankvorgang zweimal", ...KM });
    expect(saldo()).toBe(-20);
    await kraftstoffRepository.belegAbschliessen({ belegId: beleg(t).id, ...KM });
    expect(beleg(t).status).toBe("geprueft");
    expect(anfrage(t).status).toBe("abgeschlossen");
  });

  it("mode tables (v2:write_to = tables) : aucune porte des Teile n'écrit ; le dépôt reste celui d'aujourd'hui (sans Teile)", async () => {
    const t = await freigabe(50);
    await einreichen(t, 30, "d-1");
    await teil(t, 10, "d-2");
    const t2 = await freigabe(50, { anfrageId: "an-2" });
    schreibZaehler.tabellen = true;
    try {
      const vor = JSON.stringify(S());
      await expect(teil(t, 5, "d-3")).rejects.toThrow(/Tabellen-Modus/);
      await expect(kraftstoffRepository.belegErgaenzen({ transaktionId: t, dateiId: "d-3", belegBetrag: 5, clientRequestId: "n-3" }, "Probe Fahrer")).rejects.toThrow(/Tabellen-Modus/);
      await expect(kraftstoffRepository.belegTeilPruefen({ belegId: beleg(t).id, teilId: beleg(t).teile[0].id, ...KM })).rejects.toThrow(/Tabellen-Modus/);
      await expect(kraftstoffRepository.belegTeilAblehnen({ belegId: beleg(t).id, teilId: beleg(t).teile[0].id, grund: "doppelt", kommentar: "Gleicher Tankvorgang zweimal", ...KM })).rejects.toThrow(/Tabellen-Modus/);
      await expect(kraftstoffRepository.belegAbschliessen({ belegId: beleg(t).id, ...KM })).rejects.toThrow(/Tabellen-Modus/);
      expect(JSON.stringify(S())).toBe(vor);
      await einreichen(t2, 30, "d-7").catch(() => {});
      expect(beleg(t2) && beleg(t2).teile).toBeUndefined();
    } finally { schreibZaehler.tabellen = false; }
  });
});

describe("③b Droits sur la Teilannahme et l'Ablehnung entière d'un Beleg à Teile", () => {
  beforeEach(() => { karte[SCHALTER] = "an"; karte["kraftstoff:beleg_teilannahme_1128"] = "an"; karte["kraftstoff:beleg_ablehnen"] = "an"; });
  it("rôle sans écriture Kraftstoff : refus, rien ne change", async () => {
    const t = await freigabe(50);
    await einreichen(t, 30, "d-1");
    await teil(t, 20, "d-2");
    const vor = JSON.stringify(S());
    await expect(kraftstoffRepository.belegTeilAnnehmen({ belegId: beleg(t).id, angenommen: ["d-1"], betrag: 30, grund: "doppelt", kommentar: "Zweites Ticket doppelt", rolle: "lohn", bearbeiter: "x" })).rejects.toThrow(/Berechtigung/);
    await expect(kraftstoffRepository.belegAblehnen({ belegId: beleg(t).id, grund: "doppelt", kommentar: "Zweites Ticket doppelt", rolle: "lohn", bearbeiter: "x" })).rejects.toThrow(/Berechtigung/);
    expect(JSON.stringify(S())).toBe(vor);
  });
});

describe("⑤ Écrans", () => {
  const ui = () => import("../components/Teilbelege.jsx");
  beforeEach(() => { karte[SCHALTER] = "an"; });
  const maKarte = (t) => ({ ...anfrage(t), transaktion: S().transaktionen.find((x) => x.id === t), beleg: beleg(t) });
  it("MA : tickets et statuts, « Offen », bouton « Weiteren Tankbeleg hochladen », avertissement ; aucun uuid à l'écran", async () => {
    const t = await freigabe(40);
    await einreichen(t, 30, "d-1");
    await teil(t, 20, "d-2");
    const { TeilbelegeMa } = await ui();
    const html = renderToStaticMarkup(<TeilbelegeMa anfrage={maKarte(t)} onTeilHinzufuegen={() => {}} />);
    expect(html).toContain("Tankbeleg 1");
    expect(html).toContain("Tankbeleg 2");
    expect(html).toContain("überschritten um 10,00");
    expect(html).toContain("übersteigt den freigegebenen Betrag");
    expect(html).toContain("Weiteren Tankbeleg hochladen");
    expect(html).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}/);
    expect(html).not.toContain("<select");
    const html2 = renderToStaticMarkup(<TeilbelegeMa anfrage={{ ...maKarte(t), status: "abgeschlossen" }} onTeilHinzufuegen={() => {}} />);
    expect(html2).not.toContain("Weiteren Tankbeleg hochladen");
    expect(renderToStaticMarkup(<TeilbelegeMa anfrage={maKarte(t)} onTeilHinzufuegen={() => {}} nurLesen />)).not.toContain("Weiteren Tankbeleg hochladen");
  });
  it("Leitstand : chaque Teil avec Prüfen / Ablehnen, « Beleg abschließen » gelé tant qu'un Teil attend ; la Prüfung d'un Beleg unique n'apparaît pas", async () => {
    const t = await freigabe(50);
    await einreichen(t, 30, "d-1");
    await teil(t, 20, "d-2");
    const { TeilbelegePruefung } = await ui();
    const lt = { ...(await kraftstoffRepository.leitstand()), belegPruefen: () => {}, belegTeilPruefen: () => {}, belegTeilAblehnen: () => {}, belegAbschliessen: () => {}, chatSenden: () => {} };
    const html = renderToStaticMarkup(<LeitstandBelege lt={lt} drole="kraftstoff" wer="Probe KM" toast={() => {}} />);
    expect(html).toContain('data-anker="kraftstoff.teilbelege-pruefung"');
    expect(html).not.toContain('data-anker="kraftstoff.beleg-pruefung"');
    expect((html.match(/data-anker="kraftstoff.teilbeleg-pruefen"/g) || []).length).toBe(2);
    expect((html.match(/data-anker="kraftstoff.teilbeleg-ablehnen"/g) || []).length).toBe(2);
    expect(html).toMatch(/data-anker="kraftstoff.beleg-abschliessen" disabled=""/);
    const lohn = renderToStaticMarkup(<TeilbelegePruefung a={maKarte(t)} belegTeilPruefen={() => {}} belegTeilAblehnen={() => {}} belegAbschliessen={() => {}} drole="lohn" />);
    expect(lohn).toMatch(/data-anker="kraftstoff.teilbeleg-pruefen" disabled=""/);
  });
  it("Leitstand : un Teil décidé se corrige (« Entscheidung ändern ») ; Ablehnen entier et Teilannahme restent là (clés AN)", async () => {
    karte["kraftstoff:beleg_teilannahme_1128"] = "an"; karte["kraftstoff:beleg_ablehnen"] = "an";
    const t = await freigabe(60);
    await einreichen(t, 30, "d-1");
    await teil(t, 20, "d-2");
    await kraftstoffRepository.belegTeilPruefen({ belegId: beleg(t).id, teilId: beleg(t).teile[0].id, ...KM });
    const lt = { ...(await kraftstoffRepository.leitstand()), belegPruefen: () => {}, belegTeilPruefen: () => {}, belegTeilAblehnen: () => {}, belegAbschliessen: () => {},
      belegAblehnen: () => {}, belegTeilAnnehmen: () => {}, chatSenden: () => {} };
    const html = renderToStaticMarkup(<LeitstandBelege lt={lt} drole="kraftstoff" wer="Probe KM" toast={() => {}} />);
    expect((html.match(/data-anker="kraftstoff.teilbeleg-aendern"/g) || []).length).toBe(1);
    expect((html.match(/data-anker="kraftstoff.teilbeleg-pruefen"/g) || []).length).toBe(1);
    expect(html).toContain('data-anker="kraftstoff.beleg-ablehnen"');
    expect(html).toContain('data-anker="kraftstoff.beleg-teilannahme"');
    expect(html).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}<\//);
  });
  it("maB3 : TankBelegAkte montre les Teile, l'ouvert et le dépôt du suivant ; la liste lit Σ et le nombre", async () => {
    const { default: TankBelegAkte } = await import("../../maB3/TankBelegAkte.jsx");
    const t = await freigabe(40);
    await einreichen(t, 30, "d-1");
    await teil(t, 20, "d-2");
    const html = renderToStaticMarkup(<TankBelegAkte anfrage={maKarte(t)} toast={() => {}} onTeilHinzufuegen={() => {}} />);
    expect(html).toContain("50,00");
    expect(html).toContain('data-anker="kraftstoff.teilbelege-ma"');
    expect(html).toContain("überschritten um 10,00");
    expect(html).toContain("Weiteren Tankbeleg hochladen");
    expect(renderToStaticMarkup(<TankBelegAkte anfrage={maKarte(t)} toast={() => {}} />)).not.toContain("Weiteren Tankbeleg hochladen");
  });
});

describe("⑤b Lecteurs de belegBetrag : Σ des Teile = le Beleg unique de même somme (Bücher, Baustellen-Postfach, Datencenter)", () => {
  async function bilder(t) {
    const { vorgaengeAus } = await import("../../dokumentation/buecher/kraftstoff.js");
    const { postfachKraftstoff } = await import("../../dateien/logic.js");
    const { sammleDokumente } = await import("../../datencenter/logic.js");
    const b = beleg(t);
    const v = vorgaengeAus(S()).find((x) => x.beleg && x.beleg.id === b.id);
    const kasten = { key: "k-1", title: "Probe Baustelle", addr: "", anrs: [] };
    const p = postfachKraftstoff(S(), kasten, { [b.id]: { baustelleKey: "k-1" } }).belege.find((x) => x.belegId === b.id);
    const d = sammleDokumente({ fuelreq: S() }).filter((x) => x.kategorie === "tankbeleg");
    return { buch: { belegBetrag: v.belegBetrag, differenz: v.differenz }, postfach: { belegBetrag: p.belegBetrag, dateien: p.dateien.length },
      datencenter: d.map((x) => [x.betragCt, String(x.name).replace(/ \(\d\/\d\)$/, "")]) };
  }
  it("après dépôt, 2e Teil, refus d'un Teil : mêmes montants que le Beleg unique ; les pièces du Teil refusé sortent", async () => {
    karte[SCHALTER] = "an";
    const t = await freigabe(60);
    await einreichen(t, 30, "d-1");
    await teil(t, 20, "d-2");
    await teil(t, 5, "d-3");
    await kraftstoffRepository.belegTeilAblehnen({ belegId: beleg(t).id, teilId: beleg(t).teile[2].id, grund: "doppelt", kommentar: "Gleicher Tankvorgang zweimal", ...KM });
    const ist = await bilder(t);
    delete karte[SCHALTER];
    for (const k of Object.keys(MEM)) delete MEM[k];
    const t2 = await freigabe(60);
    await einreichen(t2, 30, "r-1");
    await kraftstoffRepository.belegErgaenzen({ transaktionId: t2, dateiId: "r-2", belegBetrag: 20, clientRequestId: "n-r2" }, "Probe Fahrer");
    const soll = await bilder(t2);
    expect(ist).toEqual(soll);
    expect(ist.buch).toEqual({ belegBetrag: 50, differenz: -10 });
    expect(ist.postfach.dateien).toBe(2);
  });
});
