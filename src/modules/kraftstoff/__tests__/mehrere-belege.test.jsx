// ============================================================
//  M9 · 01.12.2026 — HOTFIX « kraftstoff-mehrere-belege » : banc du magasin en mémoire (portes réelles).
//  Clé read_from["kraftstoff:mehrere_belege_1201"] (AUS par défaut). Données inventées, aucun nom de personne.
//  ① AUS : un scénario enregistré (annehmen → dépôt → Nachreichen → Prüfung ; une correction) rend EXACTEMENT
//     l'état state:fuelreq et l'écran du Leitstand enregistrés sur le commit de base (fixture JSON).
//  ② AN : dépôt du 1er ticket → teile[1] ; 2e, 3e ; « Offen » ; dépassement accepté (ueberzogen + avertissement) ;
//     dépôt encore possible tant que l'Anfrage n'est pas abgeschlossen ; rejeu (clientRequestId) ; même fichier → doppelTor ;
//     nurEigene ; Prüfung par Teil sans argent ; Teil abgelehnt exclu, les autres intacts ; clôture = UNE écriture ;
//     ÉQUIVALENCE DE PAIE Teile [30, 20] = Beleg unique 50 (freigegeben 50, 60, 40) ; clôture automatique ;
//     « abschließen » refusé tant qu'un Teil attend ; Prüfung directe refusée.
//  ③ Droits : Prüfen / Ablehnen / Abschließen refusés sans Schreibrecht « Kraftstoff ».
//  ④ Avec la Teilannahme (kraftstoff:beleg_teilannahme_1128, AN en prod) sur la même Anfrage et le même Beleg.
//  ⑤ Écrans : MA (liste, Offen, bouton, avertissement), Leitstand (Prüfen / Ablehnen / Beleg abschließen).
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";

const karte = {};
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => karte[d] === "an" }));
const rpc = vi.fn();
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
  it("AUS : les portes neuves n'écrivent rien (« nicht eingeschaltet »)", async () => {
    const t = await freigabe(50);
    await einreichen(t, 30, "d-1");
    const vor = JSON.stringify(S());
    await expect(teil(t, 20, "d-2")).rejects.toThrow(/nicht eingeschaltet/);
    await expect(kraftstoffRepository.belegTeilPruefen({ belegId: beleg(t).id, teilId: "x", ...KM })).rejects.toThrow(/nicht eingeschaltet/);
    await expect(kraftstoffRepository.belegTeilAblehnen({ belegId: beleg(t).id, teilId: "x", grund: "doppelt", kommentar: "Zweimal hochgeladen, bitte nur einmal", ...KM })).rejects.toThrow(/nicht eingeschaltet/);
    expect(JSON.stringify(S())).toBe(vor);
    expect(beleg(t).teile).toBeUndefined();
  });
});

describe("② AN — plusieurs Tankbelege sur une Anfrage", () => {
  beforeEach(() => { karte[SCHALTER] = "an"; });

  it("1er dépôt → teile[1], aucun euro ne bouge, Anfrage « beleg_erhalten »", async () => {
    const t = await freigabe(50);
    const r = await einreichen(t, 30, "d-1", { ocrBetrag: 29.5, ocrTickets: [{ datei: "a.jpg", betrag: 29.5 }] });
    expect(r.differenz).toBe(0);
    const b = beleg(t);
    expect(b.teile).toHaveLength(1);
    expect(b.teile[0]).toMatchObject({ betrag: 30, ocrBetrag: 29.5, status: "eingereicht", betragGeprueft: null, ueberzogen: false, dateien: ["d-1"], clientRequestId: "k-d-1" });
    expect(b).toMatchObject({ status: "eingereicht", belegBetrag: 0, verbuchtDifferenz: 0, betragAusgezahlt: 50, dateien: ["d-1"] });
    expect(S().bewegungen).toEqual([]);
    expect(anfrage(t).status).toBe("beleg_erhalten");
  });

  it("2e et 3e tickets tant que l'Anfrage est ouverte ; Offen suit ; dépassement accepté avec avertissement", async () => {
    const { offenBetrag, offenZeile } = await import("../mehrereBelege.js");
    const { euro } = await import("../../../lib/format.js");
    const t = await freigabe(50);
    await einreichen(t, 20, "d-1");
    expect(offenBetrag(beleg(t))).toBe(30);
    const r2 = await teil(t, 25, "d-2");
    expect(r2.ueberzogen).toBe(false);
    expect(offenZeile(beleg(t), euro)).toMatch(/^Offen: 5,00\s€ von 50,00\s€$/);
    const r3 = await teil(t, 15, "d-3");
    expect(r3.ueberzogen).toBe(true);
    expect(beleg(t).teile.map((x) => [x.betrag, x.ueberzogen])).toEqual([[20, false], [25, false], [15, true]]);
    expect(offenBetrag(beleg(t))).toBe(-10);
    expect(offenZeile(beleg(t), euro)).toMatch(/^überschritten um 10,00\s€$/);
    const r4 = await teil(t, 5, "d-4");   // décision (c) : jamais bloqué tant que l'Anfrage n'est pas abgeschlossen
    expect(r4.ueberzogen).toBe(true);
    expect(beleg(t).dateien).toEqual(["d-1", "d-2", "d-3", "d-4"]);
    expect(S().bewegungen).toEqual([]);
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
    const vor = JSON.stringify(beleg(t));
    const again = await teil(t, 10, "d-2");
    expect(again.schon).toBe(true);
    expect(JSON.stringify(beleg(t))).toBe(vor);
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

  it("Prüfung par Teil : aucun euro ne bouge ; un Teil refusé ne compte plus et les autres restent intacts", async () => {
    const t = await freigabe(60);
    await einreichen(t, 30, "d-1");
    await teil(t, 20, "d-2");
    await teil(t, 15, "d-3");
    const b0 = beleg(t);
    const [x1, x2, x3] = b0.teile;
    await kraftstoffRepository.belegTeilPruefen({ belegId: b0.id, teilId: x1.id, betragFinal: 28, ...KM });
    expect(S().bewegungen).toEqual([]);
    expect(beleg(t)).toMatchObject({ belegBetrag: 28, verbuchtDifferenz: 0, status: "eingereicht" });
    const vorAndere = JSON.stringify([beleg(t).teile[0], beleg(t).teile[2]]);
    await kraftstoffRepository.belegTeilAblehnen({ belegId: b0.id, teilId: x2.id, grund: "doppelt", kommentar: "Gleicher Tankvorgang zweimal fotografiert", ...KM });
    expect(JSON.stringify([beleg(t).teile[0], beleg(t).teile[2]])).toBe(vorAndere);
    expect(beleg(t).teile[1]).toMatchObject({ status: "abgelehnt", ablehnung: { grund: "doppelt" } });
    expect(beleg(t).dateien).toContain("d-2");   // les pièces du refusé restent
    const { offenBetrag } = await import("../mehrereBelege.js");
    expect(offenBetrag(beleg(t))).toBe(17);   // 60 − (28 geprüft + 15 eingereicht), le refusé exclu
    expect(S().bewegungen).toEqual([]);
    expect(anfrage(t).status).toBe("beleg_erhalten");
    await expect(kraftstoffRepository.belegAbschliessen({ belegId: b0.id, ...KM })).rejects.toThrow(/kein Teilbeleg mehr auf Prüfung wartet/);
    await kraftstoffRepository.belegTeilPruefen({ belegId: b0.id, teilId: x3.id, ...KM });
    expect(anfrage(t).status, "Σ geprüft 43 < 60 : pas de clôture automatique").toBe("beleg_erhalten");
    expect(S().bewegungen).toEqual([]);
    const r = await kraftstoffRepository.belegAbschliessen({ belegId: b0.id, ...KM });
    expect(r).toMatchObject({ betragFinal: 43, korrektur: -17 });
    expect(S().bewegungen).toHaveLength(1);   // UNE écriture, celle de la Prüfung existante
    expect(S().bewegungen[0]).toMatchObject({ betrag: -17, grund: "korrektur", refId: b0.id, maId: MA });
    expect(beleg(t)).toMatchObject({ status: "geprueft", belegBetrag: 43, verbuchtDifferenz: -17 });
    expect(anfrage(t).status).toBe("abgeschlossen");
    await expect(teil(t, 5, "d-5")).rejects.toThrow(/abgeschlossen/);
  });

  it("Prüfung directe (ancien chemin) refusée sur un Beleg à Teile — aucune double écriture", async () => {
    const t = await freigabe(50);
    await einreichen(t, 30, "d-1");
    await expect(kraftstoffRepository.belegPruefen({ belegId: beleg(t).id, ...KM })).rejects.toThrow(/mehreren Teilbelegen/);
    expect(S().bewegungen).toEqual([]);
    expect(beleg(t).status).toBe("eingereicht");
  });

  it("« Beleg nachreichen » sur un Beleg à Teile = un Teil de plus (aucun euro)", async () => {
    const t = await freigabe(50);
    await einreichen(t, 30, "d-1");
    const r = await kraftstoffRepository.belegErgaenzen({ transaktionId: t, dateiId: "d-2", belegBetrag: 20, clientRequestId: "n-1" }, "Probe Fahrer");
    expect(r.korrektur).toBe(0);
    expect(beleg(t).teile.map((x) => x.betrag)).toEqual([30, 20]);
    expect(S().bewegungen).toEqual([]);
  });

  it("clôture automatique dès que Σ geprüft ≥ freigegeben et que plus rien n'attend", async () => {
    const t = await freigabe(50);
    await einreichen(t, 30, "d-1");
    await teil(t, 20, "d-2");
    const [x1, x2] = beleg(t).teile;
    await kraftstoffRepository.belegTeilPruefen({ belegId: beleg(t).id, teilId: x1.id, ...KM });
    expect(anfrage(t).status).toBe("beleg_erhalten");
    const r = await kraftstoffRepository.belegTeilPruefen({ belegId: beleg(t).id, teilId: x2.id, ...KM });
    expect(r.abschluss).toMatchObject({ betragFinal: 50, korrektur: 0, automatisch: true });
    expect(beleg(t)).toMatchObject({ status: "geprueft", belegBetrag: 50, verbuchtDifferenz: 0 });
    expect(anfrage(t).status).toBe("abgeschlossen");
  });

  it("les gestes de l'ancien Beleg sont refusés clairement sur un Beleg à Teile (Ablehnen entier, fehlendes Geld)", async () => {
    karte["kraftstoff:beleg_ablehnen"] = "an";
    const t = await freigabe(50);
    await einreichen(t, 30, "d-1");
    await expect(kraftstoffRepository.belegAblehnen({ belegId: beleg(t).id, grund: "doppelt", kommentar: "Gleicher Tankvorgang zweimal", ...KM })).rejects.toThrow(/mehreren Teilbelegen/);
    await expect(kraftstoffRepository.vorschussFehlend({ transaktionId: t, grund: "Probe" }, "Probe KM", "kraftstoff")).rejects.toThrow(/mehreren Teilbelegen/);
    expect(rpc).not.toHaveBeenCalled();
    expect(S().bewegungen).toEqual([]);
  });

  it("pruefungWiederOeffnen après la clôture : l'Anfrage se rouvre, un ticket de plus, la seconde clôture rebooke le seul delta", async () => {
    const t = await freigabe(60);
    await einreichen(t, 50, "d-1");
    await kraftstoffRepository.belegTeilPruefen({ belegId: beleg(t).id, teilId: beleg(t).teile[0].id, ...KM });
    await kraftstoffRepository.belegAbschliessen({ belegId: beleg(t).id, ...KM });
    expect(saldo()).toBe(-10);
    await kraftstoffRepository.pruefungWiederOeffnen({ belegId: beleg(t).id, grund: "Zweites Ticket gefunden", ...KM });
    expect(anfrage(t).status).toBe("beleg_erhalten");
    await teil(t, 10, "d-2");
    await kraftstoffRepository.belegTeilPruefen({ belegId: beleg(t).id, teilId: beleg(t).teile[1].id, ...KM });   // Σ 60 ≥ 60 → clôture automatique
    expect(beleg(t)).toMatchObject({ status: "geprueft", belegBetrag: 60, verbuchtDifferenz: 0 });
    expect(saldo()).toBe(0);
    expect(S().bewegungen.map((b) => b.betrag)).toEqual([-10, 10]);
  });
});

describe("② PAIE — Teile [30, 20] = un Beleg unique de 50 (compte, Lohnabzug, Beleg, Anfrage)", () => {
  async function einzeln(F) {
    const t = await freigabe(F);
    await einreichen(t, 50, "d-1");
    await kraftstoffRepository.belegPruefen({ belegId: beleg(t).id, ...KM });
    return t;
  }
  async function teile(F) {
    karte[SCHALTER] = "an";
    const t = await freigabe(F);
    await einreichen(t, 30, "d-1");
    await teil(t, 20, "d-2");
    const [x1, x2] = beleg(t).teile;
    await kraftstoffRepository.belegTeilPruefen({ belegId: beleg(t).id, teilId: x1.id, ...KM });
    expect(S().bewegungen, "rien avant la clôture").toEqual([]);
    const r = await kraftstoffRepository.belegTeilPruefen({ belegId: beleg(t).id, teilId: x2.id, ...KM });
    if (!r.abschluss) await kraftstoffRepository.belegAbschliessen({ belegId: beleg(t).id, ...KM });
    return t;
  }
  const lohn = async () => {
    try { return (await kraftstoffRepository.lohnabzugVorschlagen({ maId: MA, maName: "Probe Fahrer", monat: "2026-12", bearbeiter: "Probe KM" })).betrag; }
    catch (e) { return e.message; }
  };
  const bild = async (t) => {
    const b = beleg(t);
    const auBeleg = S().bewegungen.filter((x) => x.refId === b.id);
    return { saldo: saldo(), lohnabzug: await lohn(), beleg: { status: b.status, belegBetrag: b.belegBetrag, verbuchtDifferenz: b.verbuchtDifferenz, betragAusgezahlt: b.betragAusgezahlt },
      anfrage: anfrage(t).status, summeAmBeleg: Math.round(auBeleg.reduce((s, x) => s + x.betrag, 0) * 100) / 100,
      bewegungenNachMonat: S().bewegungen.reduce((m, x) => ({ ...m, [x.maId + "|" + String(x.createdAt).slice(0, 7)]: Math.round(((m[x.maId + "|" + String(x.createdAt).slice(0, 7)] || 0) + x.betrag) * 100) / 100 }), {}) };
  };
  for (const F of [50, 60, 40]) {
    it(`freigegeben ${F} € : mêmes entrées de paie${F === 60 ? " (sous-couverture)" : F === 40 ? " (dépassement)" : ""}`, async () => {
      const a = await bild(await einzeln(F));
      for (const k of Object.keys(MEM)) delete MEM[k];
      _resetDemo();
      const b = await bild(await teile(F));
      expect(b).toEqual(a);
      if (F === 60) expect(b.saldo).toBe(-10);
      if (F === 40) expect(beleg(S().transaktionen[0].id).teile[1].ueberzogen).toBe(true);
    });
  }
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

describe("④ Avec la Teilannahme (kraftstoff:beleg_teilannahme_1128 AN, comme en prod)", () => {
  beforeEach(() => { karte[SCHALTER] = "an"; karte["kraftstoff:beleg_teilannahme_1128"] = "an"; karte["kraftstoff:beleg_ablehnen"] = "an"; });
  it("Teilannahme sur un Beleg à Teile : refus net AVANT la porte serveur, aucune écriture", async () => {
    const t = await freigabe(50);
    await einreichen(t, 30, "d-1");
    await teil(t, 20, "d-2");
    const vor = JSON.stringify(S());
    await expect(kraftstoffRepository.belegTeilAnnehmen({ belegId: beleg(t).id, angenommen: ["d-1"], betrag: 30, grund: "doppelt", kommentar: "Zweites Ticket gehört nicht dazu", ...KM })).rejects.toThrow(/mehreren Teilbelegen/);
    expect(rpc).not.toHaveBeenCalled();
    expect(JSON.stringify(S())).toBe(vor);
  });
  it("même Anfrage, Beleg d'avant la clé (sans Teile) : la Teilannahme et son Nachreichen marchent comme aujourd'hui ; le Teil refuse clairement", async () => {
    delete karte[SCHALTER];
    const t = await freigabe(50);
    await einreichen(t, 50, "d-1", { dateiIds: ["d-2"] });
    karte[SCHALTER] = "an";
    expect(beleg(t).teile).toBeUndefined();
    await expect(teil(t, 10, "d-3")).rejects.toThrow(/ohne Teilbelege/);
    rpc.mockImplementation(async () => ({ data: { id: "00000000-0000-4000-8000-00000000ab01", am: "2026-12-01T10:00:00.000Z", mitarbeiterId: MA, rolle: "kraftstoff" }, error: null }));
    await kraftstoffRepository.belegTeilAnnehmen({ belegId: beleg(t).id, angenommen: ["d-1"], betrag: 30, grund: "falsche Transaktion", kommentar: "Zweites Ticket gehört zu einer anderen Fahrt", ...KM });
    expect(beleg(t)).toMatchObject({ status: "geprueft", belegBetrag: 30 });
    expect(saldo()).toBe(-20);
    const r = await kraftstoffRepository.belegErgaenzen({ transaktionId: t, dateiId: "d-4", belegBetrag: 20, clientRequestId: "n-4" }, "Probe Fahrer");
    expect(r.korrektur).toBe(20);
    expect(beleg(t).teile).toBeUndefined();
    expect(saldo()).toBe(0);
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
});
