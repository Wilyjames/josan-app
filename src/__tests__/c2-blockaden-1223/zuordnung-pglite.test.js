// C2-BLOCKADEN (23.12.2026) — 20261223144100 : « Zuordnungsvorschläge suchen » au serveur. DONNÉES INVENTÉES.
// L'ÉPREUVE : un Tankbeleg dont le véhicule et le jour ne laissent qu'une Fahrt reçoit UNE proposition ; deux possibles, les deux, triées ;
// aucune, la raison. Jamais une Zuordnung sans une personne. Et les indices déjà connus de l'app donnent le même résultat que son code.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { weltAufbauen, als, code, KONTEN } from "../m2-s-droits/_welt.js";
import { vorschlaegeFuer } from "../../lib/dokument/vorschlaege.js";
import { kaestenAusWochen } from "../../modules/ln/postfachAdapter.js";
import { einsaetzeAusWochen } from "../../modules/datencenter/vorschlagLauf.js";
import { normZeiger, zeigerId } from "../../lib/dokument/register.js";
import { unpackWeek } from "../../lib/woche.js";

const KEY = "zuordnung:suchen_server_1223", NAME = "20261223144100_zuordnung_suchen_server_1223", TAG = "14.12-20.12.26";
const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
let W;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0].r;
const schalter = (v) => q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [JSON.stringify({ [KEY]: v })]);
const setzen = async (k, v) => {
  await q("set session_replication_role = replica");
  await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [k, JSON.stringify(v)]);
  await q("set session_replication_role = origin");
};
const zeiger = async () => JSON.parse((await q("select value from public.app_state where key = 'state:dokumentregister_zeiger'"))[0].value);
const offen = async (w) => (await zeiger()).filter((z) => z.wurzel === w && z.herkunft === "vorschlag" && !z.geschlossenAm);
const suchen = (n = 200) => eins("select public.zuordnung_suchen_1223($1) r", [n]);
const grund = async (w) => (await q("select stand, grund from public.zuordnung_suche_1223 where wurzel = $1", [w]))[0];
const punkte = (z) => z.indizien.find((i) => i.art === "treffer").werte.punkte;

// une semaine : 4 Kästen, un jour vide = null
const BL = [
  { t: "Musterbahnhof A", anr: "A-100", tage: [0, 1], pers: ["Erika Probe"] }, { t: "Musterbahnhof B", anr: "A-200", tage: [0, 1, 2], pers: ["Max Muster"] },
  { t: "Musterbahnhof C", anr: "A-1000", tage: [2], pers: ["Max Muster"] }, { t: "Musterbahnhof D", anr: "A-300", tage: [3], pers: ["Erika Probe"], status: "Storniert" },
];
const woche = () => ({ tag: TAG, monday: "2026-12-14T00:00:00.000Z", blocks: BL.map((b) => ({ a: "", rn: "", t: Array(7).fill(b.t),
  d: Array.from({ length: 7 }, (_, d) => (b.tage.includes(d) ? ["07:00-15:00", "Kunde", b.anr, "", "", "", b.status || "", "", "", "", "", "", ""] : ["", "", "", "", "", "", "", "", "", "", "", "", ""])),
  p: b.pers.map((n) => Array.from({ length: 7 }, (_, d) => (b.tage.includes(d) ? ["Sipo", n, "", ""] : ["", "", "", ""]))), m: [] })) });
async function planSetzen() {
  await q("set session_replication_role = replica");
  await q("delete from public.plan_wochen");
  const bst = await eins("insert into public.baustellen (name) values ('Musterbahnhof') returning id r");
  const w = woche(), wid = await eins("insert into public.plan_wochen (tag, monday, kopf) values ($1, '2026-12-14', $2) returning id r", [TAG, JSON.stringify({ tag: TAG, monday: w.monday })]);
  for (const [bi, b] of w.blocks.entries()) {
    const bid = await eins("insert into public.plan_bloecke (woche_id, block_index, kasten, zeilen_anzahl) values ($1, $2, $3, $4) returning id r", [wid, bi, JSON.stringify({ a: "", rn: "", t: b.t }), b.p.length]);
    for (let d = 0; d < 7; d++) {
      const sid = await eins("insert into public.schichten (woche_id, block_id, block_index, wochentag, roh, baustelle_id, datum) values ($1, $2, $3, $4, $5, $6, date '2026-12-14' + $4::int) returning id r", [wid, bid, bi, d, JSON.stringify(b.d[d]), bst]);
      for (const [pi, p] of b.p.entries()) await q("insert into public.schicht_zeilen (schicht_id, zeilen_index, roh) values ($1, $2, $3)", [sid, pi, JSON.stringify(p[d])]);
    }
  }
  await q("set session_replication_role = origin");
}
/** une demande, son versement et son Beleg, inscrits au registre avec le lien de leur entrée (ce que fait le vrai semis). */
const stueck = (id, { fz = null, tag = "2026-12-14", schichtId = null, info = null, wer = "Niemand Bekannt", name = "beleg.jpg", tankstelle = "", betrag = null, modul = "tb" } = {}) => ({ id, modul, name, wer,
  anfrage: { id: `a-${id}`, name: wer, fahrzeugId: fz, schichtId, schichtInfo: info, besonderheit: !schichtId, createdAt: `${tag}T09:00:00.000Z`, status: "abgeschlossen" },
  tx: { id: `t-${id}`, anfrageId: `a-${id}` }, beleg: { id, transaktionId: `t-${id}`, createdAt: `${tag}T10:00:00.000Z`, erfasstVon: wer, tankstelle, belegBetrag: betrag } });
const wurzelVon = (s) => (s.modul === "tb" ? `tb:${s.id}` : `anf:a-${s.id}`);
const eintragLink = (s) => { const ziel = s.modul === "tb" ? { art: "beleg", id: s.id } : { art: "antrag", id: `a-${s.id}` }, rolle = s.modul === "tb" ? "betrifft" : "anlageZu";
  return normZeiger({ id: zeigerId(wurzelVon(s), ziel, rolle), wurzel: wurzelVon(s), ziel, rolle, herkunft: "quelle", bestaetigt: true, gesetztAm: "2026-12-14T00:00:00Z" }); };
async function bestand(stuecke, { fahrten = [], fgn = [], zeigerMehr = [], zuordnung = {} } = {}) {
  await q("delete from public.zuordnung_suche_1223"); await q("delete from public.notifications");
  await setzen("state:fuelreq", { anfragen: stuecke.map((s) => s.anfrage), transaktionen: stuecke.map((s) => s.tx), belege: stuecke.filter((s) => s.modul === "tb").map((s) => s.beleg) });
  await setzen("state:dokumentregister", stuecke.map((s) => ({ wurzel: wurzelVon(s), name: s.name, geloescht: false, herkunft: { modul: s.modul, quelleIds: [wurzelVon(s)] } })));
  await setzen("state:dokumentregister_zeiger", [...stuecke.map(eintragLink), ...zeigerMehr]);
  await setzen("state:fahrgemeinschaft", { fahrten }); await setzen("state:fahrgemeinschaften", fgn); await setzen("state:tankbelegzuordnung", zuordnung);
}
const fahrt = (id, fz, datum, baustelle, abfahrtZeit = "06:00") => ({ id, fahrzeugId: fz, datum, baustelle, abfahrtZeit });

beforeAll(async () => { W = await weltAufbauen(); await planSetzen(); }, 1_800_000);
afterAll(async () => { if (W) await W.close(); });
beforeEach(async () => { await schalter("an"); });

describe("véhicule et jour", () => {
  it("une seule Fahrt : exactement une proposition, non confirmée, avec sa raison et son score ; rejouer n'ajoute rien", async () => {
    await bestand([stueck("b1", { fz: "fz-1" })], { fahrten: [fahrt("f1", "fz-1", "2026-12-14", " musterbahnhof  a"), fahrt("f2", "fz-2", "2026-12-14", "Musterbahnhof B"), fahrt("f3", "fz-1", "2026-12-15", "Musterbahnhof B")] });
    expect(await suchen()).toMatchObject({ geprueft: 1, gesetzt: 1, ohne: [] });
    const v = await offen("tb:b1");
    expect(v).toHaveLength(1);
    expect(v[0]).toMatchObject({ id: `tb:b1>kasten:${TAG}|0>betrifft`, ziel: { art: "kasten", id: `${TAG}|0` }, rolle: "betrifft", bestaetigt: false, geschlossenAm: null });
    expect(v[0].indizien.map((i) => i.text)).toEqual(["Sicherheit 80 von 100", "Dieses Fahrzeug hatte am 14.12.2026 genau eine Fahrt: Musterbahnhof A"]);
    expect(normZeiger(v[0])).toEqual(v[0]);   // la forme exacte de l'app : la porte de l'app la relit sans rien perdre
    const vor = await zeiger();
    expect(await suchen()).toMatchObject({ geprueft: 0, gesetzt: 0 }); expect(await zeiger()).toEqual(vor);
  });
  it("deux Fahrten possibles : les deux, la première partie d'abord ; la Schicht de la demande passe devant", async () => {
    const F = [fahrt("f2", "fz-1", "2026-12-14", "Musterbahnhof B", "14:00"), fahrt("f1", "fz-1", "2026-12-14", "Musterbahnhof A", "05:00")];
    await bestand([stueck("b1", { fz: "fz-1" }), stueck("b2", { fz: "fz-1", schichtId: `${TAG}_1_0_0`, info: { baustelle: "Musterbahnhof B" } })], { fahrten: F });
    expect(await suchen()).toMatchObject({ geprueft: 2, gesetzt: 4 });
    const a = await offen("tb:b1"), b = await offen("tb:b2");
    expect(a.map((z) => [z.ziel.id, punkte(z)])).toEqual([[`${TAG}|0`, 50], [`${TAG}|1`, 50]]);
    expect(a.map((z) => z.indizien[0].text)).toEqual(["Sicherheit 50 von 100, Möglichkeit 1 von 2", "Sicherheit 50 von 100, Möglichkeit 2 von 2"]);
    expect(b.map((z) => [z.ziel.id, punkte(z)])).toEqual([[`${TAG}|1`, 95], [`${TAG}|0`, 50]]);
  });
  it("aucune : la raison est dite, pièce par pièce", async () => {
    await bestand([stueck("o1", {}), stueck("o2", { fz: "fz-9" }), stueck("o3", { fz: "fz-1", tag: "2026-12-17" }), stueck("o4", { fz: "privat" }), stueck("o5", { fz: "fz-7" })],
      { fahrten: [fahrt("f1", "fz-1", "2026-12-17", "Musterbahnhof D"), fahrt("f2", "fz-7", "2026-12-14", "Gibt es nicht")], fgn: [{ id: "g", status: "Abgelehnt", fahrzeugId: "fz-9", datum: "2026-12-14", baustelle: "Musterbahnhof A" }] });
    const r = await suchen();
    expect(r).toMatchObject({ geprueft: 5, gesetzt: 0 });
    expect(r.ohne).toEqual([{ grund: "kein Fahrzeug eingetragen", anzahl: 2 }, { grund: "die Fahrt führt zu keiner Baustelle im Plan", anzahl: 2 }, { grund: "das Fahrzeug hatte an dem Tag keine Fahrt", anzahl: 1 }]);
    expect(await grund("tb:o2")).toEqual({ stand: "kein_treffer", grund: "kein Treffer, weil das Fahrzeug am 14.12.2026 keine Fahrt hatte" });
    expect((await grund("tb:o1")).grund).toBe("kein Treffer, weil kein Fahrzeug eingetragen ist");
    expect((await grund("tb:o3")).grund).toBe("kein Treffer, weil die Fahrt am 17.12.2026 zu keiner Baustelle im Plan führt");   // storniert
  });
  it("une Fahrgemeinschaft confirmée compte ; la même Fahrt des deux côtés ne compte qu'une fois ; la pièce jointe d'une demande aussi", async () => {
    await bestand([stueck("b1", { fz: "fz-1" }), stueck("p1", { fz: "fz-1", modul: "anf" })], { fahrten: [fahrt("f1", "fz-1", "2026-12-14", "Musterbahnhof A")],
      fgn: [{ id: "g1", status: "Bestätigt", fahrzeugId: "fz-1", datum: "2026-12-14", baustelle: "Musterbahnhof A" }] });
    expect(await suchen()).toMatchObject({ geprueft: 2, gesetzt: 2 });
    for (const w of ["tb:b1", "anf:a-p1"]) expect((await offen(w)).map(punkte)).toEqual([80]);
  });
});

describe("ce que la recherche ne touche pas", () => {
  it("confirmé par une personne, déjà rangé au Kraftstoff, écarté avant : pas de proposition", async () => {
    const S = ["h", "q", "k", "w", "m"].map((id) => stueck(id, { fz: "fz-1" })), Z = (id, o) => normZeiger({ wurzel: `tb:${id}`, ziel: { art: "kasten", id: `${TAG}|1` }, rolle: "betrifft", herkunft: "hand", bestaetigt: true, ...o });
    await bestand(S, { fahrten: [fahrt("f1", "fz-1", "2026-12-14", "Musterbahnhof A")], zuordnung: { k: { baustelleKey: `${TAG}|1` }, m: { baustelleKey: `${TAG}|0`, automatisch: true, status: "vorschlag" } },
      zeigerMehr: [Z("h"), Z("q", { herkunft: "quelle" }), Z("w", { ziel: { art: "kasten", id: `${TAG}|0` }, herkunft: "vorschlag", bestaetigt: false, geschlossenAm: "2026-12-15T00:00:00Z", grund: "falsch" })] });
    const r = await suchen();
    expect(r).toMatchObject({ geprueft: 3, gesetzt: 1, zugeordnet: 1 });   // h et q ne sont même pas regardés
    for (const id of ["h", "q", "k", "w"]) expect(await offen(`tb:${id}`), id).toEqual([]);
    expect((await grund("tb:w")).grund).toBe("kein Treffer, weil eine Person den Vorschlag schon verworfen hat"); expect(await offen("tb:m")).toHaveLength(1);
  });
  it("une personne choisit une des deux : l'autre se ferme avec la raison ; rien n'est effacé", async () => {
    await bestand([stueck("b1", { fz: "fz-1" })], { fahrten: [fahrt("f1", "fz-1", "2026-12-14", "Musterbahnhof A"), fahrt("f2", "fz-1", "2026-12-14", "Musterbahnhof B", "14:00")] });
    await suchen(); const l = await zeiger(); l.find((z) => z.ziel.id === `${TAG}|1`).bestaetigt = true; await setzen("state:dokumentregister_zeiger", l);
    expect(await suchen()).toMatchObject({ geschlossen: 1, gesetzt: 0 });
    const n = await zeiger(); expect(n).toHaveLength(3); expect(n.find((z) => z.ziel.id === `${TAG}|0`)).toMatchObject({ grund: "Eine andere Zuordnung wurde bestätigt", geschlossenVon: "Zwilling" });
    expect(await eins("select count(*)::int r from public.notifications where typ = 'dokumentregister_vorschlag' and zurueckgezogen_am is null")).toBe(0);
  });
  it("au plus 200 pièces par passage, les autres au suivant ; une seule cloche groupée ; un échec de lecture n'écrit rien", async () => {
    await bestand(Array.from({ length: 230 }, (_, i) => stueck(`n${i}`, { fz: "fz-1" })), { fahrten: [fahrt("f1", "fz-1", "2026-12-14", "Musterbahnhof A")] });
    expect(await suchen(5000)).toMatchObject({ geprueft: 200, gesetzt: 200 }); expect(await suchen()).toMatchObject({ geprueft: 30, gesetzt: 30 });
    const g = await q("select empfaenger_id, text from public.notifications where typ = 'dokumentregister_vorschlag' and zurueckgezogen_am is null");
    expect(new Set(g.map((x) => x.empfaenger_id)).size).toBe(g.length); expect(g.length).toBeGreaterThan(0); expect(g[0].text).toBe("230 Vorschläge warten auf ein Ja oder Nein.");
    await bestand([stueck("b1", { fz: "fz-1" })]); await q("set session_replication_role = replica"); await q("update public.app_state set value = 'kaputt' where key = 'state:fuelreq'"); await q("set session_replication_role = origin");
    const vor = await zeiger(); expect(await suchen()).toMatchObject({ nicht_gelesen: true }); expect(await zeiger()).toEqual(vor);
  });
  it("clé éteinte : rien ; droits : écrire les documents, sinon refus", async () => {
    await bestand([stueck("b1", { fz: "fz-1" })], { fahrten: [fahrt("f1", "fz-1", "2026-12-14", "Musterbahnhof A")] }); await schalter("aus");
    expect(await suchen()).toEqual({ aus: true }); expect(await offen("tb:b1")).toEqual([]); await schalter("an");
    const rufe = (wer) => als(W, wer, () => W.query("select public.zuordnung_suchen_1223(200) r"));
    expect(KONTEN.verwaltung).toBeTruthy();
    for (const wer of ["ma", "ohne", "inaktiv"]) expect(await code(rufe(wer)), wer).toBe("42501");
    expect((await rufe("verwaltung")).rows[0].r).toMatchObject({ gesetzt: 1 });
    expect(await code(als(W, "verwaltung", () => W.query("select * from public.zuordnung_suche_1223")))).toBe("42501");
    expect(await code(als(W, "verwaltung", () => W.query("select * from public.zuordnung_kandidaten_1223(200)")))).toBe("42501");
  });
});

describe("le même calcul que l'app", () => {
  it("A-Nummer lue sur la pièce, personne à un seul endroit ce jour-là : mêmes cibles que vorschlaegeFuer", async () => {
    const NAMEN = ["A-100 quittung.jpg", "a-100_x.pdf", "A-1000.pdf", "XA-200.pdf", "beleg a-200 b.pdf", "A-300.pdf", "nichts.jpg", "A-100 A-200.pdf"], WER = ["Erika Probe", "max  muster", "Max Muster", "MAX MUSTER", "Niemand Bekannt"];
    const S = []; let i = 0;
    for (const name of NAMEN) for (const wer of WER) for (const tag of ["2026-12-14", "2026-12-16", "2026-12-17", "2026-12-20", "2026-12-21"]) S.push(stueck(`v${i++}`, { name, wer, tag }));
    await bestand(S); await suchen(); 
    const nachServer = new Map(); const w = [unpackWeek(woche())];
    const zs = await zeiger(); for (const z of zs) if (z.herkunft === "vorschlag") nachServer.set(`${z.wurzel}>${z.ziel.id}`, z.indizien.filter((x) => x.art !== "treffer").map((x) => x.art).sort());
    const L = S.slice(0, 200).map((s) => ({ wurzel: wurzelVon(s), name: s.name, eingangAm: s.beleg.createdAt, anzeige: { wer: s.wer } }));
    const app = new Map(vorschlaegeFuer(L, { kaesten: kaestenAusWochen(w), einsaetze: einsaetzeAusWochen(w), zeiger: S.map(eintragLink) }).map((v) => [`${v.wurzel}>${v.ziel.id}`, v.indizien.map((x) => x.art).sort()]));
    expect(app.size).toBeGreaterThan(40); expect(Object.fromEntries(nachServer)).toEqual(Object.fromEntries(app));
  });
  it("le même ticket déjà rangé (station, montant, jour) prête sa Baustelle ; jamais son propre lien de Beleg", async () => {
    const S = [stueck("x", { tankstelle: "Muster Tank", betrag: 41.5 }), stueck("y", { tankstelle: "muster tank", betrag: 41.5 }), stueck("z", { tankstelle: "Muster Tank", betrag: 41.51 })];
    await bestand(S, { zeigerMehr: [normZeiger({ wurzel: "tb:x", ziel: { art: "kasten", id: `${TAG}|2` }, rolle: "betrifft", herkunft: "hand", bestaetigt: true })] }); await suchen();
    expect((await offen("tb:y")).map((z) => [z.ziel, punkte(z)])).toEqual([[{ art: "kasten", id: `${TAG}|2` }, 70]]); expect(await offen("tb:z")).toEqual([]);
  });
});

describe("retour", () => {
  it("l'inverse retire la fonction et garde les propositions ; re-aller deux fois", async () => {
    const vor = await zeiger(); await W.exec(lies(`supabase/rollback/${NAME}_inverse.sql`));
    expect(await eins("select to_regprocedure('public.zuordnung_suchen_1223(integer)') is null r")).toBe(true); expect(await zeiger()).toEqual(vor);
    for (let i = 0; i < 2; i++) await W.exec(lies(`supabase/migrations/${NAME}.sql`));
    expect(await eins("select to_regprocedure('public.zuordnung_suchen_1223(integer)') is not null r")).toBe(true);
  });
});
