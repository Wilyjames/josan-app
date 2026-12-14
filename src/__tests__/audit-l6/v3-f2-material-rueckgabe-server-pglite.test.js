// ============================================================
//  VAGUE 3 · F2 point 4 (30.11.2026) — C14 : « Material-Rückgabe fällig » mené par le serveur
//  (20261130194100, famille material-rueckgabe, interrupteur material:rueckgabe_server_1130 AUS).
//  PGlite, toutes les migrations, droits de production. Un seul monde : SANS 194100 (le rouge : aucune
//  règle serveur, le tick ne connaît pas la famille, le CHECK la refuse), puis AVEC. DONNÉES INVENTÉES.
//   ① PARITÉ : _mat_rg_soll rend, à trois instants, exactement ce que rend la sentinelle d'aujourd'hui
//      (offeneRueckgaben + traegerVon de MaterialWaechter + rueckgabeFaelligNotifikationen) : ids,
//      destinataires, titres, textes, ziel, priorité ; et C4 (ruheMeldungen) quand la famille se repose
//   ② l'interrupteur : AUS → {lauf:"aus"}, rien écrit ; le tick ne mène la famille que si elle est dans
//      uebernommen ; le navigateur ne cède que si la clé ET uebernommen la portent
//   ③ AN : les cloches arrivent (ma:<id> sur le compte, un ma sans compte dévié « ohne App-Konto »), rejouer
//      n'écrit rien, aucun doublon ; un fait éteint est retiré (jamais effacé) ; 1064 : pas de résurrection
//   ④ le CHECK admet material-rueckgabe, refuse toujours une famille sans meneur ; la migration est rejouable
//   ⑤ VAGUE 4 G1 (20261130196300) : les semaines STOCKÉES (packWeek : « t », « d », la forme de la prod) — le serveur les
//      lit comme le navigateur après unpackWeek. Rouge sans 196300 : « Einsatz beendet » ne tombait jamais (prod 30.11 :
//      1 cloche :ma du navigateur, soll serveur 0).
// ============================================================
import { describe, it, expect, beforeAll, afterAll, afterEach } from "vitest";
import fs from "node:fs";
import { basisAufbauen, KONTEN } from "../droits-fuites/_basis.js";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";
import { offeneRueckgaben, traegerAnteile } from "../../modules/material/logic.js";
import { inventarMitVerbrauch } from "../../modules/material/verbrauchsart.js";
import { rueckgabeFaelligNotifikationen } from "../../modules/notifications/ereignisse.js";
import { ruheMeldungen } from "../../modules/tagesbericht/vorratRuhe.js";
import { clean } from "../../lib/format.js";
import { packWeek, unpackWeek } from "../../lib/woche.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { materialRueckgabeServerFuehrt, MATERIAL_RUECKGABE_SERVER_SCHALTER } from "../../modules/material/rueckgabeServer.js";

const M = "20261130194100_material_rueckgabe_server.sql";
const M196 = "20261130196300_material_rueckgabe_gepackte_wochen.sql";
const SCH = MATERIAL_RUECKGABE_SERVER_SCHALTER;
const MA = [
  { id: "anna-a", name: "Anna Arndt" },            // le compte « ma » de la base
  { id: "ma-zwei", name: "Zweiter Träger" },       // sans compte : la déviation « ohne App-Konto »
  { id: "ma-drei", name: "Dritte Person" },
];
const B = (o) => ({ menge: 1, ...o });
const MAT = {
  inventar: [
    { id: "art-bake", name: "Absperrbake", bestand: 20 },
    { id: "art-kegel", name: "Leitkegel", bestand: 30 },
    { id: "art-funk", name: "Funkgerät", bestand: 5 },
    { id: "art-stor", name: "Warnleuchte", bestand: 5 },
    { id: "art-pruef", name: "Absperrgitter", bestand: 8 },
    { id: "art-verb", name: "Sh2-Tafel", bestand: 40, verbrauchsart: "Verbrauchbar" },
    { id: "art-weg", name: "Schutzzaun", bestand: 6 },
    { id: "art-anon", name: "", bestand: 3 },
    { id: "art-verl", name: "Lampe", bestand: 6 },
    { id: "art-neu", name: "Kabeltrommel", bestand: 2 },
    { id: 7, name: "Nummernartikel", bestand: 4 },
  ],
  bewegungen: [
    // Bake : deux porteurs sur « Baustelle Nord » (finie le 24.11), un retour partiel nommé
    B({ id: "b1", artikelId: "art-bake", typ: "ausgabe", menge: 3, baustelle: "Baustelle Nord", empfaenger: "Anna Arndt", empfaengerId: "anna-a", ts: "2026-11-10T07:00:00.000Z" }),
    B({ id: "b2", artikelId: "art-bake", typ: "ausgabe", menge: "2 Stk", baustelle: "baustelle  nord", empfaenger: "Zweiter Träger", ts: "2026-11-12T07:00:00.000Z" }),
    B({ id: "b3", artikelId: "art-bake", typ: "rueckgabe", menge: 1, baustelle: "Baustelle Nord", wer: "Zweiter Träger", ts: "2026-11-20T15:00:00.000Z" }),
    // Kegel : chantier qui tourne (planifié jusqu'au 05.12), dehors depuis le 15.11 → 7 jours
    B({ id: "k1", artikelId: "art-kegel", typ: "ausgabe", menge: "1.000", baustelle: "Süd", empfaenger: "Dritte Person", empfaengerId: "ma-drei", ts: "2026-11-15T06:30:00.000Z" }),
    B({ id: "k2", artikelId: "art-kegel", typ: "ausgabe", menge: "4,5", baustelle: "Mitte", empfaenger: "Anna Arndt", empfaengerId: "anna-a", ts: "2026-11-28T06:30:00.000Z" }),
    // Funk : unités numérotées ; le retour de l'unité 1 décharge celui qui la tenait, pas l'opérateur
    B({ id: "f1", artikelId: "art-funk", typ: "ausgabe", menge: 1, einheitNr: 1, baustelle: "Baustelle Nord", empfaenger: "Dritte Person", empfaengerId: "ma-drei", ts: "2026-11-11T07:00:00.000Z" }),
    B({ id: "f2", artikelId: "art-funk", typ: "ausgabe", menge: 1, einheitNr: 2, baustelle: "Baustelle Nord", empfaenger: "Anna Arndt", empfaengerId: "anna-a", ts: "2026-11-13T07:00:00.000Z" }),
    B({ id: "f3", artikelId: "art-funk", typ: "rueckgabe", menge: 1, einheitNr: 1, baustelle: "Baustelle Nord", wer: "Lager", ts: "2026-11-21T07:00:00.000Z" }),
    // Warnleuchte : une sortie stornée et sa contre-écriture
    B({ id: "s1", artikelId: "art-stor", typ: "ausgabe", menge: 2, baustelle: "Baustelle Nord", empfaenger: "Anna Arndt", empfaengerId: "anna-a", ts: "2026-11-09T07:00:00.000Z", storniert: true }),
    B({ id: "s2", artikelId: "art-stor", typ: "rueckgabe", menge: 2, baustelle: "Baustelle Nord", wer: "Lager", stornoVon: "s1", ts: "2026-11-09T08:00:00.000Z" }),
    B({ id: "s3", artikelId: "art-stor", typ: "ausgabe", menge: 1, baustelle: "Baustelle Nord", empfaenger: "Anna Arndt", empfaengerId: "anna-a", ts: "2026-11-09T09:00:00.000Z" }),
    // Gitter : tout est en Prüfung
    B({ id: "p1", artikelId: "art-pruef", typ: "ausgabe", menge: 2, baustelle: "Baustelle Nord", empfaenger: "Anna Arndt", empfaengerId: "anna-a", ts: "2026-11-14T07:00:00.000Z" }),
    // Sh2 : consommable renseigné, 6 posés sur 8 (state:material.verbrauch)
    B({ id: "v1", artikelId: "art-verb", typ: "ausgabe", menge: 8, baustelle: "Baustelle Nord", empfaenger: "Anna Arndt", empfaengerId: "anna-a", ts: "2026-11-16T07:00:00.000Z" }),
    // Schutzzaun : le Kasten supprimé (S77), plus de plan
    B({ id: "w1", artikelId: "art-weg", typ: "ausgabe", menge: 2, baustelle: "Weg-Baustelle", empfaenger: "Anna Arndt", empfaengerId: "anna-a", ts: "2026-11-25T07:00:00.000Z", baustelleEntfallen: true, baustelleEntfallenAm: "2026-11-21T10:00:00.000Z" }),
    // sans nom d'article, sans chantier ; un porteur inconnu des Stammdaten
    B({ id: "a1", artikelId: "art-anon", typ: "ausgabe", menge: 1, empfaenger: "Niemand Bekannt", ts: "2026-11-01T07:00:00.000Z" }),
    // Lampe : une perte nommée décharge celui qu'elle nomme
    B({ id: "l1", artikelId: "art-verl", typ: "ausgabe", menge: 2, baustelle: "Baustelle Nord", empfaenger: "Anna Arndt", empfaengerId: "anna-a", ts: "2026-11-10T07:00:00.000Z" }),
    B({ id: "l2", artikelId: "art-verl", typ: "ausgabe", menge: 2, baustelle: "Baustelle Nord", empfaenger: "Dritte Person", empfaengerId: "ma-drei", ts: "2026-11-12T07:00:00.000Z" }),
    B({ id: "l3", artikelId: "art-verl", typ: "verlust", menge: 1, baustelle: "Baustelle Nord", empfaenger: "Anna Arndt", ts: "2026-11-19T07:00:00.000Z" }),
    // Kabeltrommel : sortie d'hier, rien de dû ; l'article à id numérique, sur le chantier fini
    B({ id: "n1", artikelId: "art-neu", typ: "ausgabe", menge: 1, baustelle: "Mitte", empfaenger: "Anna Arndt", empfaengerId: "anna-a", ts: "2026-11-29T07:00:00.000Z" }),
    B({ id: "z1", artikelId: 7, typ: "ausgabe", menge: 1.25, baustelle: "Baustelle Nord", empfaenger: "Anna Arndt", empfaengerId: "anna-a", ts: "2026-11-18T07:00:00.000Z" }),
  ],
  rueckgaben: [{ id: "r1", artikelId: "art-pruef", baustelle: "Baustelle Nord", menge: 2, status: "pruefung", maId: "anna-a" },
    { id: "r2", artikelId: "art-bake", baustelle: "Baustelle Nord", menge: 1, status: "akzeptiert" }],
  verbrauch: [{ id: "vb1", artikelId: "art-verb", menge: 6, schicht: { baustelle: "Baustelle Nord" } }, { id: "vb2", artikelId: "art-verb", menge: 3, storniert: true, baustelle: "Baustelle Nord" }],
};
const T = (o) => ({ uhrzeit: "07:00", ...o });
const WOCHEN = [
  { monday: "2026-11-16", blocks: [{ titles: ["Baustelle Nord"], days: [T(), T(), T(), T(), T(), null, null] }] },
  { monday: "2026-11-23", blocks: [{ titles: ["  baustelle NORD ", "", ""], days: [T(), T({ uhrzeit: "" , marken: { geplant: "x" } }), {}, null, null, null, null] },
    { titles: ["Süd"], days: [T(), T(), T(), T(), T(), null, null] }, null] },
  { monday: "2026-11-30", blocks: [{ titles: ["", "Süd"], days: [null, null, null, null, T(), null, null] }, { titles: ["Mitte"], days: [T(), null, null, null, null, null, null] }] },
];
const INSTANTE = ["2026-11-30T10:00:00.000Z", "2026-11-24T22:59:58.000Z", "2026-12-08T09:00:00.000Z"];
// ⑤ la forme STOCKÉE (plan:week:* en prod) ; le navigateur la lit dépliée (planung.js → unpackWeek)
const GEPACKT = WOCHEN.map((w) => packWeek({ tag: w.monday, ...w, blocks: w.blocks.filter(Boolean) }));
const ENTPACKT = GEPACKT.map(unpackWeek);

// la sentinelle d'aujourd'hui (MaterialWaechter.jsx), mot pour mot
function sentinelle(m, wochen, mitarbeiter, jetzt, ruhe = []) {
  const inventar = inventarMitVerbrauch(m.inventar, m.verbrauch);   // repository.js : la lecture du magasin
  const offen = offeneRueckgaben(inventar, m.bewegungen, wochen, new Date(jetzt), m.rueckgaben);
  const traegerVon = (o, menge = Math.round(((o.menge || 0) - (o.inPruefung || 0)) * 100) / 100) =>
    traegerAnteile(m.bewegungen, { artikelId: o.artikelId, baustelle: o.baustelle, menge }).anteile.map((t) => {
      const ausId = clean(t.bewegung && t.bewegung.empfaengerId);
      const x = !ausId && t.name && (mitarbeiter || []).find((y) => clean(y.name).toLowerCase() === clean(t.name).toLowerCase());
      return { id: ausId || (x && x.id) || null, name: t.name, menge: t.menge };
    });
  const notifs = ruheMeldungen(rueckgabeFaelligNotifikationen(offen, traegerVon), ruhe);
  const letzte = new Map(); for (const n of notifs) letzte.set(n.id, n);
  return [...letzte.values()].map((n) => ({ an: n.an, quelle: n.id, prio: n.prioritaet, titel: n.titel, text: n.text, ziel: n.ziel }))
    .sort((x, y) => (x.quelle < y.quelle ? -1 : x.quelle > y.quelle ? 1 : 0));
}
let db; const rot = {};
const q = async (sql, p) => (await db.query(sql, p)).rows;
const soll = async (m, jetzt, ruht = false, wochen = WOCHEN) => (await q("select * from public._mat_rg_soll($1::jsonb, $2::jsonb, $3::jsonb, $4::timestamptz, $5)",
  [JSON.stringify(m), JSON.stringify(wochen), JSON.stringify(MA), jetzt, ruht]))
  .map((r) => ({ an: r.o_an, quelle: r.o_quelle, prio: r.o_prio, titel: r.o_titel, text: r.o_text, ziel: r.o_ziel }))
  .sort((x, y) => (x.quelle < y.quelle ? -1 : x.quelle > y.quelle ? 1 : 0));
const schalter = (an) => q(an
  ? `insert into public.app_config (key, value) values ('read_from', '{"${SCH}": "an"}'::jsonb) on conflict (key) do update set value = public.app_config.value || '{"${SCH}": "an"}'::jsonb`
  : `update public.app_config set value = value - '${SCH}' where key = 'read_from'`);
const setze = async (key, v) => q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [key, JSON.stringify(v)]);
const aktiv = () => q("select quelle_id, an, empfaenger_id, text, daten from public.notifications where typ = 'material_rueckgabe_faellig' and zurueckgezogen_am is null order by quelle_id, empfaenger_id");

beforeAll(async () => {
  db = await basisAufbauen({ ohne: [M, M196, "20261204202220_netz_material_rueckgabe_lage.sql", "20261213200000_n3_lv_verbrauch_server.sql", "20261214170100_res_psa_netz.sql"] });   // FUSION POSE 3 (14.12) : 170100 (AUTO-RES) exige tagesbericht_netz_an / autopilot_darf / _mat_js_zahl (900300, 120400, 200140) — hors de ce monde, comme 200000   // Z1 (13.12) : 200000 (N3) exige _mat_js_s de 194100 (sa garde lève) — hors de ce monde sans 194100, comme 202220   // M40-T6AB (04.12) lot T6a-bis : 202220 exige 196300 (sa garde) — hors de ce monde qui rejoue 194100/196300 (hier : [M, M196])
  await setze("state:material", MAT);
  await setze("plan:index", WOCHEN.map((w) => w.monday));
  for (const w of WOCHEN) await setze("plan:week:" + w.monday, w);
  const sd = (await q("select value from public.app_state where key = 'app:stammdaten'"))[0];
  const roh = sd ? (typeof sd.value === "string" ? JSON.parse(sd.value) : sd.value) : {};
  await setze("app:stammdaten", { ...(roh && typeof roh === "object" ? roh : {}), mitarbeiter: MA });
  await q("update public.waechter_uhr set aktiv = true where id = 1");
  rot.fn = (await q("select to_regprocedure('public._mat_rg_soll(jsonb, jsonb, jsonb, timestamptz, boolean)') is not null f"))[0].f;
  try { await q("update public.waechter_uhr set uebernommen = uebernommen || array['material-rueckgabe'] where id = 1"); rot.check = "ok"; } catch (e) { rot.check = e.code; }
  for (let i = 0; i < 2; i++) await spielen(db, M);   // rejouable
  rot.gepackt = [];
  for (const jetzt of INSTANTE) rot.gepackt.push(await soll(MAT, jetzt, false, GEPACKT));   // ⑤ le rouge : 194100 seule
  rot.mit196 = fs.existsSync("supabase/migrations/" + M196);
  if (rot.mit196) for (let i = 0; i < 2; i++) await spielen(db, M196);   // rejouable
}, 600000);
afterAll(async () => { await db?.close(); });
afterEach(() => { _readFromFuerBank({}); });

describe("V3 F2 · C14 ① la règle serveur = la sentinelle", () => {
  it("SANS 194100 (rouge) : aucune règle serveur, le CHECK refuse la famille", () => {
    expect(rot.fn).toBe(false);
    expect(rot.check).toBe("23514");
  });
  it("le jeu de données couvre les cas (Einsatz fini, 7 jours, unités, storno, Prüfung, Verbrauch, S77, inconnu, perte)", () => {
    const js = sentinelle(MAT, WOCHEN, MA, INSTANTE[0]);
    const ids = js.map((x) => x.quelle);
    expect(ids).toEqual(expect.arrayContaining([
      "material-rg-faellig:art-bake:baustelle-nord:2026-11-10:ma:anna-a", "material-rg-faellig:art-bake:baustelle-nord:2026-11-10:ma:ma-zwei",
      "material-rg-faellig:art-bake:baustelle-nord:2026-11-10:dispo", "material-rg-faellig:art-kegel:süd:2026-11-15:dispo",
      "material-rg-faellig:art-funk:baustelle-nord:2026-11-13:ma:anna-a", "material-rg-faellig:art-weg:weg-baustelle:2026-11-25:dispo",
      "material-rg-faellig:art-anon:—:2026-11-01:dispo", "material-rg-faellig:7:baustelle-nord:2026-11-18:ma:anna-a"]));
    expect(ids.some((x) => x.includes("art-pruef") || x.includes("art-neu") || x.includes(":ma:ma-drei") && x.includes("art-funk"))).toBe(false);
    expect(js.find((x) => x.quelle.endsWith("art-verb:baustelle-nord:2026-11-16:dispo")).text).toBe("Sh2-Tafel · 2 · Baustelle Nord — Einsatz beendet, Material noch draußen. Zurückholen oder Träger anschreiben.");
    expect(js.find((x) => x.quelle === "material-rg-faellig:art-kegel:süd:2026-11-15:dispo").text).toBe("Leitkegel · 1000 · Süd — seit über 7 Tagen draußen (Einsatz läuft noch). Zurückholen oder Träger anschreiben.");
  });
  for (const jetzt of INSTANTE) {
    it(`PARITÉ à ${jetzt} : ids, destinataires, titres, textes, ziel, priorité`, async () => {
      const js = sentinelle(MAT, WOCHEN, MA, jetzt);
      expect(await soll(MAT, jetzt)).toEqual(js);
    });
  }
  it("PARITÉ C4 : la famille au repos, la cloche :dispo se tait (les cloches aux MA restent)", async () => {
    const js = sentinelle(MAT, WOCHEN, MA, INSTANTE[0], ["material_rueckgabe_ueberfaellig"]);
    expect(js.every((x) => x.an !== "dispo:material")).toBe(true);
    expect(await soll(MAT, INSTANTE[0], true)).toEqual(js);
  });
  it("PARITÉ sur des variantes : mouvements en désordre, retour sans nom, Verbrauch égaré dans les mouvements", async () => {
    const v1 = { ...MAT, bewegungen: [...MAT.bewegungen].reverse() };
    const v2 = { ...MAT, bewegungen: [...MAT.bewegungen, B({ id: "b4", artikelId: "art-bake", typ: "rueckgabe", menge: 1, baustelle: "Baustelle Nord", ts: "2026-11-22T07:00:00.000Z" })] };
    const v3 = { ...MAT, bewegungen: [...MAT.bewegungen, B({ id: "v2", artikelId: "art-verb", typ: "verbrauch", menge: 7, baustelle: "baustelle nord", ts: "2026-11-20T07:00:00.000Z" })] };
    for (const m of [v1, v2, v3]) expect(await soll(m, INSTANTE[0])).toEqual(sentinelle(m, WOCHEN, MA, INSTANTE[0]));
  });
});

describe("V4 G1 · C14 ⑤ les semaines STOCKÉES (packWeek), comme en prod", () => {
  it("le jeu stocké n'a ni « days » ni « titles » ; dépliée, la sentinelle y voit les mêmes cloches que sur la forme dépliée", () => {
    expect(GEPACKT.every((w) => w.blocks.every((b) => !("days" in b) && !("titles" in b) && Array.isArray(b.d) && Array.isArray(b.t)))).toBe(true);
    for (const jetzt of INSTANTE) expect(sentinelle(MAT, ENTPACKT, MA, jetzt)).toEqual(sentinelle(MAT, WOCHEN.map((w) => ({ ...w, blocks: w.blocks.filter(Boolean) })), MA, jetzt));
    expect(sentinelle(MAT, ENTPACKT, MA, INSTANTE[0]).filter((x) => x.an.startsWith("ma:")).length).toBeGreaterThan(0);
  });
  it("SANS 196300 (rouge) : sur la forme stockée, le serveur ne voit aucune fin de chantier — pas une cloche « Einsatz beendet »", () => {
    const js = sentinelle(MAT, ENTPACKT, MA, INSTANTE[0]);
    expect(rot.gepackt[0]).not.toEqual(js);
    expect(rot.gepackt[0].some((x) => x.an.startsWith("ma:"))).toBe(false);
    expect(js.filter((x) => x.an.startsWith("ma:")).every((x) => !rot.gepackt[0].some((y) => y.quelle === x.quelle))).toBe(true);
  });
  for (const jetzt of INSTANTE) {
    it(`AVEC 196300 · PARITÉ à ${jetzt} sur la forme stockée : ids, destinataires, titres, textes, ziel, priorité`, async () => {
      expect(rot.mit196).toBe(true);
      expect(await soll(MAT, jetzt, false, GEPACKT)).toEqual(sentinelle(MAT, ENTPACKT, MA, jetzt));
    });
  }
  it("AVEC 196300 · PARITÉ C4 sur la forme stockée (la famille au repos)", async () => {
    expect(await soll(MAT, INSTANTE[0], true, GEPACKT)).toEqual(sentinelle(MAT, ENTPACKT, MA, INSTANTE[0], ["material_rueckgabe_ueberfaellig"]));
  });
  it("AVEC 196300 · la forme dépliée garde la priorité : un bloc qui porte les deux formes se lit par « days » / « titles »", async () => {
    const beide = WOCHEN.map((w, i) => ({ ...w, blocks: w.blocks.filter(Boolean).map((b, j) => ({ ...GEPACKT[i].blocks[j], ...b })) }));
    expect(await soll(MAT, INSTANTE[0], false, beide)).toEqual(await soll(MAT, INSTANTE[0]));
  });
});

describe("V3 F2 · C14 ② l'interrupteur et la passation", () => {
  it("clé AUS : le meneur rend {lauf:'aus'} et n'écrit rien ; famille hors de uebernommen : le tick ne l'appelle pas", async () => {
    await schalter(false);
    expect((await q("select public.material_rueckgabe_fuehren($1::timestamptz) r", [INSTANTE[0]]))[0].r).toEqual({ lauf: "aus" });
    expect(await aktiv()).toEqual([]);
    await schalter(true);
    try {
      await q("select public.waechter_uhr_ticken()");
      const z = (await q("select letzte_zahlen z from public.waechter_uhr where id = 1"))[0].z;
      expect(z).not.toHaveProperty("material_rueckgabe");
      expect(await aktiv()).toEqual([]);
    } finally { await schalter(false); }
  });
  it("le navigateur ne cède que si la clé ET uebernommen portent la famille", () => {
    const mit = { aktiv: true, uebernommen: ["ks-beleg-mahnung", "uk-bedarf", "material-rueckgabe"] };
    const ohne = { aktiv: true, uebernommen: ["ks-beleg-mahnung", "uk-bedarf"] };
    expect(materialRueckgabeServerFuehrt(mit)).toBe(false);                  // clé AUS (état livré)
    _readFromFuerBank({ [SCH]: "an" });
    expect(materialRueckgabeServerFuehrt(ohne)).toBe(false);
    expect(materialRueckgabeServerFuehrt({ ...mit, aktiv: false })).toBe(false);
    expect(materialRueckgabeServerFuehrt(mit)).toBe(true);
  });
  it("la sentinelle lit bien cette condition (et la clé seule ne lui fait rien taire)", () => {
    const src = fs.readFileSync("src/modules/material/components/MaterialWaechter.jsx", "utf8");
    expect(src).toContain("const server = materialRueckgabeServerSchalterAn() && materialRueckgabeServerFuehrt(await waechterUhrLesen());");
    expect(src).toContain("const lot = [...notifs, ...bestandNotifs].slice(server ? notifs.length : 0);");
    expect(src).toContain("if (!server) await notificationsRepository.raeumeAuf({ praefix: RUECKGABE_FAELLIG_PRAEFIX,");
  });
});

describe("V3 F2 · C14 ③ AN : le serveur mène", () => {
  it("le tick pose les cloches de la règle, sur les comptes ; le MA sans compte est dévié « ohne App-Konto »", async () => {
    await schalter(true);
    await q("update public.waechter_uhr set uebernommen = array['ks-beleg-mahnung', 'uk-bedarf', 'material-rueckgabe'] where id = 1");
    const r = (await q("select public.material_rueckgabe_fuehren($1::timestamptz) r", [INSTANTE[0]]))[0].r;
    expect(r.lauf).toBe("gelaufen");
    const js = sentinelle(MAT, WOCHEN, MA, INSTANTE[0]);
    expect(r.soll).toBe(js.length);
    const z = await aktiv();
    expect([...new Set(z.map((x) => x.quelle_id))].sort()).toEqual(js.map((x) => x.quelle).sort());
    const anna = z.filter((x) => x.empfaenger_id === KONTEN.ma.sub).map((x) => x.quelle_id);
    expect(anna).toEqual(js.filter((x) => x.an === "ma:anna-a").map((x) => x.quelle).sort());
    expect(z.filter((x) => x.an === "dispo:material" && x.empfaenger_id === KONTEN.material.sub).length).toBe(js.filter((x) => x.an === "dispo:material").length);
    const umg = z.filter((x) => x.quelle_id.endsWith(":ma:ma-zwei"));
    expect(umg.length).toBeGreaterThan(0);
    expect(umg.every((x) => x.an === "dispo:verwaltung" && /ohne App-Konto — Absperrbake · /.test(x.text) && x.daten.umgeleitet_von === "ma:ma-zwei")).toBe(true);
    // aucun doublon (un avis par compte et par id)
    expect(new Set(z.map((x) => x.quelle_id + "|" + x.empfaenger_id)).size).toBe(z.length);
  });
  it("rejouer n'écrit rien ; le tick appelle la famille", async () => {
    const n = (await aktiv()).length;
    expect((await q("select public.material_rueckgabe_fuehren($1::timestamptz) r", [INSTANTE[0]]))[0].r.geschrieben).toBe(0);
    await q("select public.waechter_uhr_ticken()");
    const zahlen = (await q("select letzte_zahlen z from public.waechter_uhr where id = 1"))[0].z;
    expect(zahlen.material_rueckgabe.lauf).toBe("gelaufen");
    expect((await aktiv()).length).toBeGreaterThan(0);
    expect(n).toBeGreaterThan(0);
  });
  it("un fait éteint est retiré (zurueckgezogen_am, pas de DELETE) ; 1064 AN : il ne revient pas à l'identique", async () => {
    await q("select public.material_rueckgabe_fuehren($1::timestamptz)", [INSTANTE[0]]);
    const vorher = (await q("select count(*)::int n from public.notifications where typ = 'material_rueckgabe_faellig'"))[0].n;
    const zurueck = { ...MAT, bewegungen: [...MAT.bewegungen, B({ id: "k9", artikelId: "art-kegel", typ: "rueckgabe", menge: 1000, baustelle: "Süd", wer: "Dritte Person", ts: "2026-11-29T07:00:00.000Z" })] };
    await setze("state:material", zurueck);
    const r = (await q("select public.material_rueckgabe_fuehren($1::timestamptz) r", [INSTANTE[0]]))[0].r;
    expect(r.zurueckgezogen).toBeGreaterThan(0);
    expect((await aktiv()).some((x) => x.quelle_id.startsWith("material-rg-faellig:art-kegel:"))).toBe(false);
    expect((await q("select count(*)::int n from public.notifications where typ = 'material_rueckgabe_faellig'"))[0].n).toBe(vorher);
    await q(`update public.app_config set value = value || '{"glocke:keine_auferstehung_1064": "an"}'::jsonb where key = 'read_from'`);
    await setze("state:material", MAT);
    await q("select public.material_rueckgabe_fuehren($1::timestamptz)", [INSTANTE[0]]);
    expect((await aktiv()).some((x) => x.quelle_id.startsWith("material-rg-faellig:art-kegel:"))).toBe(false);
    await q(`update public.app_config set value = value - 'glocke:keine_auferstehung_1064' where key = 'read_from'`);
    await q("select public.material_rueckgabe_fuehren($1::timestamptz)", [INSTANTE[0]]);
    expect((await aktiv()).some((x) => x.quelle_id.startsWith("material-rg-faellig:art-kegel:"))).toBe(true);
  });
  it("V4 G1 · semaines stockées (packWeek) dans plan:week:*, comme en prod : le meneur pose ce que pose la sentinelle", async () => {
    for (const w of GEPACKT) await setze("plan:week:" + w.tag, w);
    try {
      await q("select public.material_rueckgabe_fuehren($1::timestamptz)", [INSTANTE[0]]);
      const js = sentinelle(MAT, ENTPACKT, MA, INSTANTE[0]);
      expect([...new Set((await aktiv()).map((x) => x.quelle_id))].sort()).toEqual(js.map((x) => x.quelle).sort());
    } finally { for (const w of WOCHEN) await setze("plan:week:" + w.monday, w); }
  });
  it("source vide : ni émission ni retrait (n°266)", async () => {
    const n = (await aktiv()).length;
    await setze("state:material", { ...MAT, inventar: [] });
    try {
      expect((await q("select public.material_rueckgabe_fuehren($1::timestamptz) r", [INSTANTE[0]]))[0].r.lauf).toBe("leer");
      expect((await aktiv()).length).toBe(n);
    } finally { await setze("state:material", MAT); await schalter(false); }
  });
});

describe("V3 F2 · C14 ④ le CHECK", () => {
  it("material-rueckgabe admise ; une famille sans meneur reste refusée (23514)", async () => {
    let code = "ok";
    try { await q("update public.waechter_uhr set uebernommen = array['ks-beleg-mahnung','uk-bedarf','uk-leerstand'] where id = 1"); } catch (e) { code = e.code; }
    expect(code).toBe("23514");
    await q("update public.waechter_uhr set uebernommen = array['ks-beleg-mahnung','uk-bedarf','material-rueckgabe'] where id = 1");
    await q("update public.waechter_uhr set uebernommen = array['ks-beleg-mahnung','uk-bedarf'] where id = 1");
  });
});
