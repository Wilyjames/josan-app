// ============================================================
//  M9 (30.11.2026) — TANKBELEG « IM AUFTRAG » (hochladen) : LE MOIS CLOS (monatsTor) ET LE DOUBLON (doppelTor)
//  JUGÉS AVANT LE FICHIER ET LE PROTOCOLE — belegStellvertretend.js einreichVorpruefen.
//  Sur la base (eab71a3d38), l'ordre était saveFile → kraftstoff_beleg_stellvertretend_protokollieren → belegEinreichen,
//  et belegEinreichen ne jugeait le mois (repository.js l.719) et le doublon (l.720) qu'APRÈS : 1 fichier + 1 ligne de
//  protocole serveur (ajout seul) restaient sans Beleg. Ici : refus du client, 0 fichier, 0 ligne.
//
//  ÉQUIVALENCE (ni plus strict ni plus large), cas par cas :
//   · mois : verdict du pré-contrôle = verdict de la porte du magasin (belegEinreichen, le vrai code) — le SERVEUR n'a
//     aucune garde de mois sur state:fuelreq.belege : l'écriture rejouée est acceptée même mois clos (témoin), et la
//     fonction serveur lohnmonat_geschlossen lit la même clôture KV que le client (colonne « srv-zu ») ;
//   · doublon : verdict du pré-contrôle = verdict de la porte du magasin = verdict du vrai serveur (trg_11
//     tankbeleg_doppel_pruefen, sur l'écriture rejouée par le compte Kraftstoff, RLS et déclencheurs actifs).
//  Le jour de Berlin : l'Anfrage du 30.11 à 23:30Z est du 01.12 (00:30 à Berlin) — décembre, pas novembre.
//
//  RÉEL : PGlite + TOUTES les migrations + seed + droits de production (m2-s-droits), la porte 901700, le protocole,
//  trg_11/trg_13/trg_17 ; le geste, la porte du magasin, abschlussRepository.istGeschlossen, einreichDoppel.
//  SIMULÉ : supabase.rpc (vers PGlite, sous la session du compte), le magasin KV du client (démo, MEM), prepFile et
//  saveFile (le fichier posé dans MEM avec son sha256, comme saveFile, ET dans app_state), schalterAn.
//  DONNÉES INVENTÉES : aucune personne, aucun montant réel. La clôture du mois est posée puis levée par le banc.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from "vitest";
import { createHash } from "node:crypto";
import fs from "node:fs";
import { weltAufbauen, als, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const karte = {};
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => karte[d] === "an" }));
vi.mock("../../../supabase.js", () => ({ supabase: { rpc: (...x) => rpcPglite(...x) } }));
let naechsteDatei = null;
vi.mock("../../../lib/files.js", async (orig) => ({ ...(await orig()),
  prepFile: async () => ({ name: "beleg.pdf", type: "application/pdf", data: naechsteDatei }),
  saveFile: (...x) => saveFilePglite(...x) }));

const { MEM, setDemo } = await import("../../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");
const { kraftstoffRepository, FUELREQ_KEY } = await import("../repository.js");
const { belegStellvertretend, einreichVorpruefen } = await import("../belegStellvertretend.js");

const datei = (txt) => { const b = Buffer.from("%PDF-1.4 banc vorpruefung " + txt); return { data: "data:application/pdf;base64," + b.toString("base64"), sha: createHash("sha256").update(b).digest("hex"), n: b.length }; };
const RPC = "kraftstoff_beleg_stellvertretend_protokollieren";
const ABSCHLUSS = "state:monatsabschluss";

let db; let wer = null;
const rpcAufrufe = []; const gespeichert = [];
let schloss = Promise.resolve();
const exklusiv = (fn) => { const p = schloss.then(fn, fn); schloss = p.catch(() => {}); return p; };
const q = async (s, p) => (await db.query(s, p)).rows;
async function rpcPglite(name, params) {
  const sitzung = wer; rpcAufrufe.push({ name, params: { ...params } });
  if (name !== RPC) return { data: null, error: { message: "rpc inconnue du banc : " + name } };
  return exklusiv(async () => {
    const keys = Object.keys(params);
    const sql = `select public.${RPC}(${keys.map((k, i) => `${k} => $${i + 1}`).join(", ")}) as r`;
    try { const r = await als(db, sitzung, () => db.query(sql, keys.map((k) => params[k]))); return { data: r.rows[0].r, error: null }; }
    catch (e) { return { data: null, error: { message: e.message, code: e.code } }; }
  });
}
async function roh(key, wert) {
  await db.exec("set session_replication_role = replica");
  try { await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [key, JSON.stringify(wert)]); }
  finally { await db.exec("set session_replication_role = origin"); }
}
/** saveFile simulé : comme saveFile (sha256 posé avec le fichier), dans MEM (le client) ET dans app_state (le serveur). */
async function saveFilePglite(id, f) {
  gespeichert.push(id);
  const sha = createHash("sha256").update(Buffer.from(f.data.split(",")[1], "base64")).digest("hex");
  MEM["file:" + id] = { ...f, sha256: sha };
  await exklusiv(() => roh("file:" + id, { ...f, sha256: sha }));
  return id;
}
async function stand(S) { await exklusiv(() => roh(FUELREQ_KEY, S)); MEM[FUELREQ_KEY] = structuredClone(S); }
/** La clôture du mois (le Lohn) : même valeur pour le client (MEM) et le serveur (app_state). */
async function abschluss(monate) {
  const v = Object.fromEntries(Object.entries(monate).map(([m, status]) => [m, { monat: m, status }]));
  MEM[ABSCHLUSS] = structuredClone(v); await exklusiv(() => roh(ABSCHLUSS, v));
}
async function nachspielen(S = MEM[FUELREQ_KEY], name = wer) {
  return exklusiv(async () => {
    try { const r = await als(db, name, () => db.query("update public.app_state set value = $2, version = version + 1 where key = $1 returning version", [FUELREQ_KEY, JSON.stringify(S)])); return { ok: r.rows.length }; }
    catch (e) { return { fehler: e.code, text: e.message }; }
  });
}
const srvZu = async (m) => (await exklusiv(() => q("select public.lohnmonat_geschlossen($1, '') as z", [m])))[0].z;
const protokoll = (tx) => exklusiv(() => q("select aktion, datei_id from public.kraftstoff_beleg_stellvertretend where transaktion_id = $1 order by am, id", [tx]));
const dateienImServer = (ids) => exklusiv(async () => (await q("select count(*)::int n from public.app_state where key = any($1)", [ids.map((i) => "file:" + i)]))[0].n);
const fehlerVon = async (p) => { try { await p; return null; } catch (e) { return String(e && e.message); } };
const sitzung = (name) => { wer = name; setVerlaufAkteur({ name: "Banc", drole: KONTEN[name].drole }); };

let lauf = 0;
/** Un monde neuf : une transaction cible (sans Beleg) et une transaction voisine d'un AUTRE Mitarbeiter avec son Beleg. */
function W({ anfrage = {}, ohneAnfrage = false, nachbar = {} } = {}) {
  const p = "v" + (++lauf);
  const an = { id: `${p}-an`, maId: `${p}-ma`, status: "ausgezahlt", betragFreigegeben: 40, besonderheit: true, createdAt: "2026-11-20T07:00:00.000Z", ...anfrage };
  return { p,
    S: { anfragen: ohneAnfrage ? [] : [an, { id: `${p}-an-n`, maId: `${p}-ma-n`, status: "beleg_erhalten", betragFreigegeben: 30, createdAt: "2026-11-02T07:00:00.000Z" }],
      transaktionen: [{ id: `${p}-tx`, anfrageId: `${p}-an`, maId: `${p}-ma`, betrag: 40, createdAt: an.createdAt },
        { id: `${p}-tx-n`, anfrageId: `${p}-an-n`, maId: `${p}-ma-n`, betrag: 30, createdAt: "2026-11-02T07:00:00.000Z" }],
      belege: [{ id: `${p}-b-n`, transaktionId: `${p}-tx-n`, dateiId: `${p}-d-n`, dateien: [`${p}-d-n`], dateienSha256: [], status: "eingereicht",
        belegBetrag: 30, betragGesendet: 30, createdAt: "2026-11-03T09:00:00.000Z", ...nachbar }],
      bewegungen: [], konten: {}, chats: [], rueckzahlungen: [], lohnabzuege: [], belegverluste: [], doppelVersuche: [], doppelFreigaben: [] } };
}
const tx = (w) => w.S.transaktionen[0];
const hochladen = (w, extra = {}) => belegStellvertretend({ repo: kraftstoffRepository, aktion: "hochladen", file: {}, transaktion: tx(w), maId: `${w.p}-ma`,
  eingang: "whatsapp", begruendung: "Foto per WhatsApp erhalten", eingangAm: null, belegDatum: null, belegBetrag: "40,00", liter: "",
  abweichungGrund: null, akteurName: "Banc Büro", ...extra });

beforeAll(async () => {
  db = await weltAufbauen();
  await q("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  await q("update public.app_config set value = value || jsonb_build_object('kraftstoff:beleg_stellvertretend', 'an') where key = 'read_from'");
}, 900_000);
afterAll(async () => { setVerlaufAkteur(null); await db?.close(); });
beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  for (const k of Object.keys(karte)) delete karte[k];
  karte["kraftstoff:beleg_stellvertretend"] = "an";
  setDemo(true);
  rpcAufrufe.length = 0; gespeichert.length = 0;
  await abschluss({});
  sitzung("kraftstoff");
});

// ------------------------------------------------------------
//  ① LE GESTE, DE BOUT EN BOUT — rouge sur la base (1 fichier + 1 ligne orpheline), vert ici (0 + 0)
// ------------------------------------------------------------
describe("① le geste « hochladen » ne laisse ni fichier ni ligne de protocole quand belegEinreichen refuserait", () => {
  it("mois clos (le Lohn a clos 2026-11) : refus « Monat 2026-11 ist abgeschlossen », 0 appel serveur, 0 fichier, 0 ligne", async () => {
    const w = W(); await stand(w.S); await abschluss({ "2026-11": "geschlossen" });
    naechsteDatei = datei("mois-clos").data;
    expect(await fehlerVon(hochladen(w))).toBe("Monat 2026-11 ist abgeschlossen — zuerst den Monat wieder öffnen");
    expect(rpcAufrufe).toHaveLength(0);                     // base : 1 (la ligne « hochladen » écrite)
    expect(gespeichert).toHaveLength(0);                    // base : 1 (le fichier déposé)
    expect(await protokoll(`${w.p}-tx`)).toEqual([]);
    expect(MEM[FUELREQ_KEY]).toEqual(w.S);
  }, 120_000);

  it("doublon (même photo que le Beleg d'un autre) : refus doppelTor, 0 appel, 0 fichier, 0 ligne — la trace du Leitstand est posée comme hier", async () => {
    const d = datei("doppel");
    const w = W({ nachbar: { dateienSha256: [d.sha] } }); await stand(w.S);
    naechsteDatei = d.data;
    const f = await fehlerVon(hochladen(w));
    expect(f).toBe("Dieser Tankbeleg wurde bereits am 03.11.2026 eingereicht (gleiche Datei). Ist es ein zweiter, echter Beleg, gibt ihn der Kraftstoff-Manager mit Grund frei.");
    expect(rpcAufrufe).toHaveLength(0);
    expect(gespeichert).toHaveLength(0);
    expect(await protokoll(`${w.p}-tx`)).toEqual([]);
    // la trace d'hier (doppelVersuchMerken) : un refus ouvert, par transaction, contre le Beleg voisin
    expect(MEM[FUELREQ_KEY].doppelVersuche).toMatchObject([{ schluessel: `tx:${w.p}-tx`, gegenBelegId: `${w.p}-b-n`, rang: "datei", status: "offen", weg: "app", maId: `${w.p}-ma`, dateienSha256: [d.sha] }]);
    expect({ ...MEM[FUELREQ_KEY], doppelVersuche: [] }).toEqual(w.S);
  }, 120_000);

  it("le chemin du Leitstand reste ouvert : le refus libéré (doppelbelegFreigeben), le même envoi passe — 1 ligne, la libération consommée, le serveur accepte", async () => {
    const d = datei("doppel-frei");
    const w = W({ nachbar: { dateienSha256: [d.sha] } }); await stand(w.S);
    naechsteDatei = d.data;
    await fehlerVon(hochladen(w));
    const v = MEM[FUELREQ_KEY].doppelVersuche[0];
    await kraftstoffRepository.doppelbelegFreigeben({ versuchId: v.id, grund: "Zweiter echter Beleg, gleiche Vorlage", rolle: "kraftstoff" });
    await stand(MEM[FUELREQ_KEY]);   // l'écriture de la libération, rejouée côté serveur
    const r = await hochladen(w);
    expect(rpcAufrufe).toHaveLength(1);
    expect((await protokoll(`${w.p}-tx`)).map((z) => z.aktion)).toEqual(["hochladen"]);
    const S = MEM[FUELREQ_KEY];
    expect(S.doppelFreigaben).toMatchObject([{ versuchId: v.id, verbrauchtVon: S.belege.find((b) => b.transaktionId === `${w.p}-tx`).id }]);
    expect(S.belege.find((b) => b.transaktionId === `${w.p}-tx`)).toMatchObject({ dateiId: r.dateiId, dateienSha256: [d.sha], stellvertretend: { protokollId: r.protokoll.id } });
    expect(await nachspielen()).toEqual({ ok: 1 });
  }, 120_000);

  it("la Sperre du Lohn posée puis LEVÉE (2026-11 geschlossen → offen) : le même dépôt passe — 1 ligne, le Beleg posé, le serveur accepte", async () => {
    const w = W(); await stand(w.S); await abschluss({ "2026-11": "geschlossen" });
    naechsteDatei = datei("gesperrt-dann-offen").data;
    expect(await fehlerVon(hochladen(w))).toBe("Monat 2026-11 ist abgeschlossen — zuerst den Monat wieder öffnen");
    await abschluss({ "2026-11": "offen" });
    const r = await hochladen(w);
    expect((await protokoll(`${w.p}-tx`)).map((z) => [z.aktion, z.datei_id])).toEqual([["hochladen", r.dateiId]]);
    expect(gespeichert).toEqual([r.dateiId]);
    expect(MEM[FUELREQ_KEY].belege.find((b) => b.transaktionId === `${w.p}-tx`)).toMatchObject({ status: "eingereicht", dateiId: r.dateiId, belegBetrag: 40 });
    expect(await nachspielen()).toEqual({ ok: 1 });
  }, 120_000);

  it("la bascule de mois à minuit à Berlin : Anfrage du 30.11 à 23:30Z (= 01.12, 00:30 à Berlin) — novembre clos : passe ; décembre clos : refus « Monat 2026-12 »", async () => {
    const w1 = W({ anfrage: { createdAt: "2026-11-30T23:30:00.000Z" } }); await stand(w1.S); await abschluss({ "2026-11": "geschlossen" });
    naechsteDatei = datei("bascule-1").data;
    const r = await hochladen(w1);
    expect((await protokoll(`${w1.p}-tx`)).map((z) => [z.aktion, z.datei_id])).toEqual([["hochladen", r.dateiId]]);
    rpcAufrufe.length = 0; gespeichert.length = 0;
    const w2 = W({ anfrage: { createdAt: "2026-11-30T23:30:00.000Z" } }); await stand(w2.S); await abschluss({ "2026-12": "geschlossen" });
    naechsteDatei = datei("bascule-2").data;
    expect(await fehlerVon(hochladen(w2))).toBe("Monat 2026-12 ist abgeschlossen — zuerst den Monat wieder öffnen");
    expect(rpcAufrufe).toHaveLength(0); expect(gespeichert).toHaveLength(0);
    expect(await protokoll(`${w2.p}-tx`)).toEqual([]);
  }, 120_000);
});

// ------------------------------------------------------------
//  ② MOIS : pré-contrôle = porte du magasin, cas par cas (et le serveur n'en juge pas)
// ------------------------------------------------------------
/** Le verdict de la porte du magasin : belegEinreichen, le vrai code, sur la vue du client (fichier déjà au magasin). */
async function torUrteil(S, t, d, dateiId) {
  MEM[FUELREQ_KEY] = structuredClone(S); MEM["file:" + dateiId] = { name: "b.pdf", type: "application/pdf", data: d.data, sha256: d.sha };
  try { await kraftstoffRepository.belegEinreichen({ maId: t.maId, transaktionId: t.id, dateiId, belegBetrag: 40, clientRequestId: "ksv:banc-" + dateiId, nurEigene: false, stellvertretend: null }); return { fehler: null, W: MEM[FUELREQ_KEY] }; }
  catch (e) { return { fehler: String(e.message) }; }
}
async function vorUrteil(S, t, d, dateiId, repo = kraftstoffRepository) {
  MEM[FUELREQ_KEY] = structuredClone(S);
  return fehlerVon(einreichVorpruefen({ repo, transaktionId: t.id, maId: t.maId, dateiId, sha256: d.sha, belegBetrag: 40 }));
}
const ANFRAGEN = [
  ["Schicht « 20.11.26 », dépôt en décembre", { besonderheit: false, schichtInfo: { datum: "20.11.26" }, createdAt: "2026-12-02T08:00:00.000Z" }, {}],
  ["Schicht illisible → dépôt", { besonderheit: false, schichtInfo: { datum: "bald" }, createdAt: "2026-11-15T08:00:00.000Z" }, {}],
  ["hiver : 30.11 23:30Z (01.12 00:30 Berlin)", { createdAt: "2026-11-30T23:30:00.000Z" }, {}],
  ["hiver : 30.11 22:59Z (30.11 23:59 Berlin)", { createdAt: "2026-11-30T22:59:00.000Z" }, {}],
  ["été : 31.07 23:30Z (01.08 01:30 Berlin)", { createdAt: "2026-07-31T23:30:00.000Z" }, {}],
  ["été : 31.07 21:30Z (31.07 23:30 Berlin)", { createdAt: "2026-07-31T21:30:00.000Z" }, {}],
  ["nuit du 25.10 : 24.10 22:30Z (25.10 00:30 CEST)", { createdAt: "2026-10-24T22:30:00.000Z" }, {}],
  ["après le 25.10 : 31.10 23:30Z (01.11 00:30 CET)", { createdAt: "2026-10-31T23:30:00.000Z" }, {}],
  ["instant SANS fuseau 30.11T23:30 (lu dans le fuseau ambiant, par la porte comme par la copie)", { createdAt: "2026-11-30T23:30:00" }, {}],
  ["jour seul 2026-11-30", { createdAt: "2026-11-30" }, {}],
  ["illisible", { createdAt: "kaputt" }, {}],
  ["sans Anfrage : tx.createdAt 30.11 23:30Z", { createdAt: "2026-11-30T23:30:00.000Z" }, { ohneAnfrage: true }],
];
const KLOTUREN = [{}, { "2026-11": "geschlossen" }, { "2026-12": "geschlossen" }, { "2026-11": "offen" }, { "2026-07": "geschlossen", "2026-08": "geschlossen", "2026-10": "geschlossen", "2026-11": "geschlossen", "2026-12": "geschlossen" }];

describe("② mois clos : le pré-contrôle rend EXACTEMENT le verdict de la porte du magasin (belegEinreichen) — le serveur n'a pas de garde de mois", () => {
  for (const failClosed of [false, true]) {
    it(`matrice ${ANFRAGEN.length} Anfragen × ${KLOTUREN.length} clôtures (lohn:sperre_failclosed ${failClosed ? "an" : "AUS"}) — verdict client = porte, texte pour texte ; srv-zu = clos du client`, async () => {
      if (failClosed) karte["lohn:sperre_failclosed"] = "an";
      const tabelle = [];
      let n = 0;
      for (const [name, anfrage, opt] of ANFRAGEN) for (const zu of KLOTUREN) {
        const w = W({ anfrage, ...opt }); const t = tx(w); const d = datei("m" + (++n)); const id = `${w.p}-neu`;
        await abschluss(zu);
        const vor = await vorUrteil(w.S, t, d, id);
        const tor = await torUrteil(w.S, t, d, id);
        tabelle.push({ name, zu: Object.keys(zu).filter((m) => zu[m] === "geschlossen").join(",") || "—", vor, tor: tor.fehler });
      }
      expect(tabelle.map((z) => [z.name, z.zu, z.vor])).toEqual(tabelle.map((z) => [z.name, z.zu, z.tor]));
      if (process.env.VORPRUEF_TABELLE) fs.appendFileSync(process.env.VORPRUEF_TABELLE, JSON.stringify({ teil: "monat", failClosed, tabelle }) + "\n");   // relevé pour le rapport (facultatif)
      // témoins : le mois jugé est celui de l'Anfrage, au jour de Berlin pour un instant
      const zeile = (name, zu) => tabelle.find((z) => z.name.startsWith(name) && z.zu === zu).vor;
      if (!failClosed) {
        expect(zeile("hiver : 30.11 23:30Z", "2026-11")).toBeNull();
        expect(zeile("hiver : 30.11 23:30Z", "2026-12")).toBe("Monat 2026-12 ist abgeschlossen — zuerst den Monat wieder öffnen");
        expect(zeile("hiver : 30.11 22:59Z", "2026-11")).toBe("Monat 2026-11 ist abgeschlossen — zuerst den Monat wieder öffnen");
        expect(zeile("été : 31.07 23:30Z", "2026-07,2026-08,2026-10,2026-11,2026-12")).toBe("Monat 2026-08 ist abgeschlossen — zuerst den Monat wieder öffnen");
        expect(zeile("été : 31.07 21:30Z", "2026-07,2026-08,2026-10,2026-11,2026-12")).toBe("Monat 2026-07 ist abgeschlossen — zuerst den Monat wieder öffnen");
        expect(zeile("nuit du 25.10", "2026-07,2026-08,2026-10,2026-11,2026-12")).toBe("Monat 2026-10 ist abgeschlossen — zuerst den Monat wieder öffnen");
        expect(zeile("après le 25.10", "2026-11")).toBe("Monat 2026-11 ist abgeschlossen — zuerst den Monat wieder öffnen");
        expect(zeile("Schicht « 20.11.26 »", "2026-11")).toBe("Monat 2026-11 ist abgeschlossen — zuerst den Monat wieder öffnen");
        expect(zeile("Schicht « 20.11.26 »", "2026-12")).toBeNull();
        expect(zeile("jour seul", "2026-11")).toBe("Monat 2026-11 ist abgeschlossen — zuerst den Monat wieder öffnen");
        expect(zeile("illisible", "2026-07,2026-08,2026-10,2026-11,2026-12")).toBeNull();   // le doute ne refuse jamais
        expect(zeile("sans Anfrage", "2026-12")).toBe("Monat 2026-12 ist abgeschlossen — zuerst den Monat wieder öffnen");
        expect(tabelle.filter((z) => z.zu === "—").every((z) => z.vor === null)).toBe(true);   // la Sperre levée (« offen ») et aucune clôture : rien ne bloque
      }
    }, 300_000);
  }

  it("le serveur : la clôture KV se lit pareil (lohnmonat_geschlossen = istGeschlossen) ; l'écriture de la porte, rejouée mois CLOS, est ACCEPTÉE — c'est la porte du magasin qui refuse", async () => {
    const w = W(); const t = tx(w); const d = datei("srv"); const id = `${w.p}-neu`;
    await stand(w.S);
    const offen = await torUrteil(w.S, t, d, id);   // l'écriture qu'aurait faite la porte, mois ouvert
    expect(offen.fehler).toBeNull();
    await abschluss({ "2026-11": "geschlossen" });
    expect([await srvZu("2026-11"), await srvZu("2026-12")]).toEqual([true, false]);
    const { abschlussRepository } = await import("../../abschluss/repository.js");
    expect([await abschlussRepository.istGeschlossen("2026-11"), await abschlussRepository.istGeschlossen("2026-12")]).toEqual([true, false]);
    expect(await nachspielen(offen.W)).toEqual({ ok: 1 });   // aucune garde serveur de mois sur state:fuelreq.belege
    await abschluss({ "2026-11": "offen" });
    expect(await srvZu("2026-11")).toBe(false);
  }, 120_000);
});

// ------------------------------------------------------------
//  ③ DOUBLON : pré-contrôle = porte du magasin = vrai serveur (trg_11), cas par cas
// ------------------------------------------------------------
/** L'écriture de la porte, telle qu'elle serait SANS son doppelTor : la porte jouée avec un fichier neutre, puis le
 *  Beleg neuf rendu au fichier du cas (dateienSha256) et, si la porte libère, la libération consommée comme freigabeVerbrauchen. */
async function serverUrteil(S, t, d, id, frei) {
  const neutral = datei("neutral-" + id);
  const r = await torUrteil(S, t, neutral, id);
  if (r.fehler) throw new Error("banc : la porte neutre refuse — " + r.fehler);
  const W2 = structuredClone(r.W);
  const b = W2.belege.find((x) => x.transaktionId === t.id);
  b.dateienSha256 = [d.sha];
  if (frei) { b.doppelFreigabeId = frei.id; W2.doppelFreigaben = [...W2.doppelFreigaben.filter((x) => x && x.id !== frei.id), { ...frei, verbrauchtVon: b.id, verbrauchtAm: b.createdAt }]; }
  await stand(S); await exklusiv(() => roh("file:" + id, { name: "b.pdf", type: "application/pdf", data: d.data }));
  const z = await nachspielen(W2);
  return z.ok ? null : z.fehler + " " + z.text;
}
const DOPPEL = [
  ["empreinte unique", () => ({}), false],
  ["même empreinte qu'un Beleg eingereicht d'un autre Mitarbeiter", (d) => ({ nachbar: { dateienSha256: [d.sha] } }), true],
  ["même empreinte, en MAJUSCULES", (d) => ({ nachbar: { dateienSha256: [d.sha.toUpperCase()] } }), true],
  ["même empreinte, Beleg voisin angenommen", (d) => ({ nachbar: { dateienSha256: [d.sha], status: "angenommen" } }), true],
  ["même empreinte, Beleg voisin au Papierkorb (geloescht)", (d) => ({ nachbar: { dateienSha256: [d.sha], geloescht: true } }), false],
  ["même empreinte, case voisine « fehlt »", (d) => ({ nachbar: { dateienSha256: [d.sha], status: "fehlt" } }), false],
];
describe("③ doublon : le pré-contrôle, la porte du magasin et le serveur (trg_11) rendent le même verdict", () => {
  it(`matrice ${DOPPEL.length + 5} cas — verdict client = porte (texte pour texte) ; refus serveur ⇔ refus client ; repo sans trace (repli pur) : même texte`, async () => {
    const tabelle = [];
    let n = 0;
    const fall = async (name, w, t, d, erwartet, frei = null) => {
      const id = `${w.p}-neu-${++n}`;
      const vor = await vorUrteil(w.S, t, d, id);
      const rein = await vorUrteil(w.S, t, d, id, null);
      const tor = (await torUrteil(w.S, t, d, id)).fehler;
      const srv = await serverUrteil(w.S, t, d, id + "-s", tor ? null : frei);
      tabelle.push({ name, vor, rein, tor, srv, erwartet });
    };
    for (const [name, fn, erwartet] of DOPPEL) { const d = datei("d" + (++n)); const w = W(fn(d)); await fall(name, w, tx(w), d, erwartet); }
    // la case « fehlt » de la MÊME transaction garde l'empreinte d'un Beleg retiré (stellvertretend « entfernen ») : le re-dépôt passe
    { const d = datei("eigen"); const w = W(); w.S.belege.push({ id: `${w.p}-b`, transaktionId: `${w.p}-tx`, dateiId: null, dateien: [], dateienSha256: [d.sha], status: "fehlt", createdAt: "2026-11-21T09:00:00.000Z" });
      await fall("même empreinte que la case « fehlt » de SA transaction (Beleg retiré)", w, tx(w), d, false); }
    // libérations du Leitstand (doppelFreigaben)
    const mitFrei = (d, f) => { const w = W({ nachbar: { dateienSha256: [d.sha] } }); const fr = { id: `${w.p}-fr`, schluessel: `tx:${w.p}-tx`, transaktionId: `${w.p}-tx`, gegenBelegId: `${w.p}-b-n`, rang: "datei", grund: "Zweiter echter Beleg", freigegebenVon: "kraftstoff", freigegebenAm: "2026-11-25T10:00:00.000Z", versuchId: null, verbrauchtVon: null, verbrauchtAm: null, ...f(w) }; w.S.doppelFreigaben = [fr]; return { w, fr }; };
    { const d = datei("frei-ok"); const { w, fr } = mitFrei(d, () => ({})); await fall("libération ouverte de CET envoi contre CE Beleg", w, tx(w), d, false, fr); }
    { const d = datei("frei-weg"); const { w, fr } = mitFrei(d, () => ({ verbrauchtVon: "anderer", verbrauchtAm: "2026-11-26T10:00:00.000Z" })); await fall("libération déjà consommée", w, tx(w), d, true, fr); }
    { const d = datei("frei-gegen"); const { w, fr } = mitFrei(d, (x) => ({ gegenBelegId: `${x.p}-b-autre` })); await fall("libération contre un AUTRE Beleg", w, tx(w), d, true, fr); }
    { const d = datei("frei-schl"); const { w, fr } = mitFrei(d, (x) => ({ schluessel: `tx:${x.p}-tx-n` })); await fall("libération d'un AUTRE envoi", w, tx(w), d, true, fr); }
    if (process.env.VORPRUEF_TABELLE) fs.appendFileSync(process.env.VORPRUEF_TABELLE, JSON.stringify({ teil: "doppel", tabelle }) + "\n");   // relevé pour le rapport (facultatif)
    expect(tabelle.map((z) => [z.name, z.vor])).toEqual(tabelle.map((z) => [z.name, z.tor]));            // client = porte, texte pour texte
    expect(tabelle.map((z) => [z.name, z.rein])).toEqual(tabelle.map((z) => [z.name, z.tor]));           // le repli pur (repo sans doppelVersuchVorab) : idem
    expect(tabelle.map((z) => [z.name, z.vor !== null])).toEqual(tabelle.map((z) => [z.name, z.srv !== null]));   // refus client ⇔ refus du vrai serveur
    expect(tabelle.map((z) => [z.name, z.vor !== null])).toEqual(tabelle.map((z) => [z.name, z.erwartet]));       // témoins
    for (const z of tabelle.filter((x) => x.srv)) expect(z.srv).toBe("23514 Dieser Tankbeleg wurde bereits eingereicht");
  }, 300_000);
});

// ------------------------------------------------------------
//  ④ « null » dans une liste : la porte du magasin lève (TypeError) APRÈS le protocole sur la base ; ici, AVANT
// ------------------------------------------------------------
describe("④ un « null » dans les listes que belegEinreichen parcourt : même levée, mais avant le fichier et le protocole", () => {
  for (const [liste, wo] of [["belege", (S) => { S.belege.push(null); }], ["anfragen", (S) => { S.anfragen.push(null); }], ["transaktionen (avant la cible)", (S) => { S.transaktionen.unshift(null); }]]) {
    it(`${liste} : pré-contrôle = porte (même message), 0 appel serveur, 0 fichier ; le serveur, lui, saute le « null »`, async () => {
      const w = W(); wo(w.S); const t = w.S.transaktionen.find((x) => x && x.id === `${w.p}-tx`); const d = datei("null-" + liste);
      const vor = await vorUrteil(w.S, t, d, `${w.p}-neu`);
      const tor = (await torUrteil(w.S, t, d, `${w.p}-neu`)).fehler;
      expect(vor).toBe(tor);
      expect(vor).toMatch(/^Cannot read properties of null/);
      await stand(w.S); naechsteDatei = d.data;
      const g = await fehlerVon(belegStellvertretend({ repo: kraftstoffRepository, aktion: "hochladen", file: {}, transaktion: t, maId: t.maId, eingang: "whatsapp",
        begruendung: "Foto per WhatsApp erhalten", belegBetrag: "40,00", akteurName: "Banc Büro" }));
      expect(g).toBe(tor);
      expect(rpcAufrufe).toHaveLength(0); expect(gespeichert).toHaveLength(0);
      expect(await protokoll(`${w.p}-tx`)).toEqual([]);
    }, 120_000);
  }
});

// ------------------------------------------------------------
//  ⑤ la copie des trois aides privées de repository.js est EXACTE (texte du code, commentaires ôtés)
// ------------------------------------------------------------
describe("⑤ monatAus, monatDerAnfrage, belegWer : la copie de belegStellvertretend.js = l'original de repository.js", () => {
  const code = (src, kopf) => {
    const i = src.indexOf(kopf); expect(i, kopf).toBeGreaterThan(-1);
    let tiefe = 0, j = src.indexOf("{", i);
    for (let k = j; k < src.length; k++) { if (src[k] === "{") tiefe++; else if (src[k] === "}" && --tiefe === 0) { j = k + 1; break; } }
    return src.slice(i, j).split("\n").map((l) => l.replace(/\s+\/\/.*$/, "").replace(/^\s*\/\/.*$/, "").trim()).filter(Boolean).join("\n");
  };
  const R = fs.readFileSync("src/modules/kraftstoff/repository.js", "utf8");
  const B = fs.readFileSync("src/modules/kraftstoff/belegStellvertretend.js", "utf8");
  it("monatAus", () => { expect(code(B, "function monatAus(roh) {")).toBe(code(R, "function monatAus(roh) {")); });
  it("monatDerAnfrage", () => { expect(code(B, "function monatDerAnfrage(a) {")).toBe(code(R, "function monatDerAnfrage(a) {")); });
  it("belegWer", () => { expect(code(B, "function belegWer(S, b) {")).toBe(code(R, "function belegWer(S, b) {")); });
  it("monatsTor : même borne, même doute, même texte", () => {
    const tor = code(R, "async function monatsTor(monat, ausweg) {").replace("async function monatsTor(monat, ausweg) {", "").replace(/\n\s*\+ \(ausweg \? ` oder \$\{ausweg\}` : ""\)\);/, ");").replace("`Monat ${monat} ist abgeschlossen — zuerst den Monat wieder öffnen`\n);", "`Monat ${monat} ist abgeschlossen — zuerst den Monat wieder öffnen`);");
    const vor = code(B, "async function monatsTorVorab(monat) {").replace("async function monatsTorVorab(monat) {", "").replace('(await import("../abschluss/repository.js")).abschlussRepository', "abschlussRepository");
    expect(vor).toBe(tor);
  });
});
