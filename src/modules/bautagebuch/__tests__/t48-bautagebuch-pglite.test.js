// ============================================================
//  T48 · BAUTAGEBUCH DE CHANTIER — le serveur (20261113432760) sous un vrai Postgres (PGlite,
//  TOUTES les migrations). Rouge sans la migration (aucune porte), vert avec.
//   ① AUS (sans le schalter) : toute porte refuse, rien n'est écrit
//   ② le Sakra de la Schicht écrit SA journée ; la Baustelle et le jour viennent du PLAN
//   ③ un autre Sakra (autre Baustelle) ne lit ni n'écrit cette Baustelle ; un MA simple non plus
//   ④ l'Einsatzleitung complète LA MÊME entrée ; l'ancienne valeur est gardée ; le rejeu ne double rien
//   ⑤ libération par élément, au bureau seulement ; un élément modifié perd sa libération
//   ⑥ une Behinderung nouvelle est rendue UNE fois (pour sa Meldung), jamais au rejeu
//   ⑦ la forme est jugée au serveur ; classe posée, aucun droit retiré, aucune policy
//  Données inventées.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, KONTEN, code } from "../../../__tests__/team-t2k/_welt.js";
import { migrationsListe, spielen } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";

const MIG = "20261113432760_t48_bautagebuch_eintrag.sql";
const WOCHE = "KW46-T48";
// La semaine du plan, forme rangée (lib/woche.js#packWeek) : bloc 0 « Bahnhof Probe » (Anna Sakra,
// Ben simple MA, le mercredi d = 2) ; bloc 1 « Brücke Muster » (Ben Sakra le même jour).
const zelle = (fn, name, maId) => [fn, name, "", "", maId];
const leer = () => Array(7).fill(null).map(() => []);
const pers = (d, z) => { const a = leer(); a[d] = z; return a; };
const PLAN = {
  tag: WOCHE, monday: "2026-11-08T23:00:00.000Z",
  blocks: [
    { a: "", rn: "", t: ["", "", "Bahnhof Probe", "", "", "", ""], d: [], p: [pers(2, zelle("SAKRA", "Anna Arndt", "anna-a")), pers(2, zelle("BUE", "Ben Bauer", "ben-b"))] },
    { a: "", rn: "", t: ["Brücke Muster", "", "", "", "", "", ""], d: [], p: [pers(2, zelle("SAKRA", "Ben Bauer", "ben-b"))] },
  ],
};
const ID = (n) => "00000000-0000-4000-8000-0000000048" + String(n).padStart(2, "0");

let db, rechteVorher;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const schalter = (an) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = (coalesce(public.app_config.value, '{}'::jsonb) - 'doku:bautagebuch') || excluded.value`,
  [JSON.stringify(an ? { "doku:bautagebuch": "an" } : {})]);
const schreiben = (wer, bi, eintrag, id = ID(1), d = 2) => als(db, wer, () => q(
  "select public.bautagebuch_schreiben($1, $2, $3, $4, $5::jsonb) r", [id, WOCHE, bi, d, JSON.stringify(eintrag)])).then((r) => r[0].r);
const lesen = (wer, bi, d = 2) => als(db, wer, () => q("select public.bautagebuch_schicht_lesen($1, $2, $3) r", [WOCHE, bi, d])).then((r) => r[0].r);
const liste = (wer) => als(db, wer, () => q("select public.bautagebuch_liste('2026-11-01', '2026-11-30') r")).then((r) => r[0].r);
const freigeben = (wer, id, k, frei) => als(db, wer, () => q("select public.bautagebuch_freigeben($1, $2, $3) r", [id, k, frei])).then((r) => r[0].r);
const RECHTE = "select permission, rolle::text r from public.role_permissions order by 1, 2";
const TAG1 = {
  wetter: "Regen", temperatur: 7.5, leistung: "Gleis 4 km 12,3–12,8 gestopft",
  behinderungen: [{ id: "b1", art: "zug_verspaetet", text: "Bauzug 40 min später" }],
  maengel: [{ id: "m1", text: "Schwelle 12,41 gerissen" }],
  fotos: [{ id: "f1", datei: "bautagebuch-foto-1", name: "km12.jpg" }],
  personal: [{ name: "Anna Arndt", funktion: "SAKRA" }, { name: "Ben Bauer", funktion: "BUE" }],
};

beforeAll(async () => {
  expect(migrationsListe()).toContain(MIG);
  db = await weltAufbauen({ ohne: [MIG] });
  rechteVorher = await q(RECHTE);
  await spielen(db, MIG);
  await q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value",
    ["plan:week:" + WOCHE, JSON.stringify(PLAN)]);
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("T48 · Bautagebuch de chantier, au serveur", () => {
  it("① AUS : écrire, lire, lister, libérer → 42501 ; rien n'est écrit", async () => {
    await schalter(false);
    expect(await code(schreiben("anna", 0, TAG1))).toBe("42501");
    expect(await code(lesen("anna", 0))).toBe("42501");
    expect(await code(liste("eva"))).toBe("42501");
    expect(await code(freigeben("eva", ID(1), "wetter", true))).toBe("42501");
    expect((await q("select count(*)::int n from public.bautagebuch_eintraege"))[0].n).toBe(0);
  });

  it("② EIN : le Sakra écrit SA journée ; Baustelle et jour lus dans le plan", async () => {
    await schalter(true);
    const r = await schreiben("anna", 0, TAG1);
    expect(r).toMatchObject({ id: ID(1), baustelle: "Bahnhof Probe", tag: "2026-11-11", wetter: "Regen", leistung: TAG1.leistung,
      verfasser_rolle: "sakra", verfasser_profil: KONTEN.anna.sub, freigaben: [], neu: true });
    expect(r.neue_behinderungen.map((x) => x.id)).toEqual(["b1"]);
    expect(Number(r.temperatur)).toBe(7.5);
    expect((await lesen("anna", 0)).maengel).toEqual(TAG1.maengel);
  });

  it("③ un autre Sakra ne lit ni n'écrit cette Baustelle ; un MA simple non plus ; anon non", async () => {
    expect(await code(lesen("ben", 0)), "Ben est Sakra de Brücke Muster, pas de Bahnhof Probe").toBe("42501");
    expect(await code(schreiben("ben", 0, { leistung: "fremd" }, ID(9)))).toBe("42501");
    expect(await code(liste("ben"))).toBe("42501");
    expect(await code(als(db, "ben", () => q("select * from public.bautagebuch_eintraege")))).toBe("42501");
    expect(await code(lesen(null, 0))).toBe("42501");
    expect(await code(lesen("anna", 0, 3)), "un autre jour, sans Schicht d'Anna").toBe("42501");
    // Ben écrit SA Baustelle : une autre entrée, qu'Anna ne lit pas
    const b = await schreiben("ben", 1, { leistung: "Brückenlager geprüft" }, ID(2));
    expect(b).toMatchObject({ baustelle: "Brücke Muster", tag: "2026-11-11" });
    expect(await code(lesen("anna", 1))).toBe("42501");
    expect(await code(freigeben("anna", ID(1), "wetter", true)), "le Sakra ne libère pas").toBe("42501");
  });

  it("④ l'Einsatzleitung complète LA MÊME entrée ; l'ancienne valeur est gardée ; le rejeu ne double rien", async () => {
    const r = await schreiben("eva", 0, { leistung: "Gleis 4 km 12,3–12,9 gestopft" }, ID(5));
    expect(r.id, "la même entrée, pas une seconde").toBe(ID(1));
    expect(r.leistung).toBe("Gleis 4 km 12,3–12,9 gestopft");
    expect(r.wetter, "un champ non envoyé reste").toBe("Regen");
    expect(r.korrekturen.at(-1)).toMatchObject({ feld: "leistung", vorher: TAG1.leistung, rolle: "buero", wer: "Eva Einsatz" });
    const nochmal = await schreiben("eva", 0, { leistung: "Gleis 4 km 12,3–12,9 gestopft" }, ID(5));
    expect(nochmal.schon).toBe(true);
    expect(nochmal.korrekturen.length).toBe(r.korrekturen.length);
    expect((await q("select count(*)::int n from public.bautagebuch_eintraege where baustelle = 'Bahnhof Probe'"))[0].n).toBe(1);
    expect((await liste("eva")).map((x) => x.baustelle).sort()).toEqual(["Bahnhof Probe", "Brücke Muster"]);
    expect((await liste("tom")).length, "Teamleiter (baustellen.write)").toBe(2);
  });

  it("⑤ libération par élément au bureau ; un élément modifié perd sa libération", async () => {
    await freigeben("eva", ID(1), "behinderung:b1", true);
    await freigeben("eva", ID(1), "foto:f1", true);
    const r = await freigeben("eva", ID(1), "leistung", true);
    expect(r.freigaben.sort()).toEqual(["behinderung:b1", "foto:f1", "leistung"]);
    expect(await code(freigeben("eva", ID(1), "mangel:gibtsnicht", true))).toBe("22023");
    const neu = await schreiben("anna", 0, { leistung: "Gleis 4 km 12,3–13,0 gestopft" });
    expect(neu.freigaben.sort(), "la Leistung a changé : plus libérée ; le reste oui").toEqual(["behinderung:b1", "foto:f1"]);
    const zurueck = await freigeben("eva", ID(1), "foto:f1", false);
    expect(zurueck.freigaben).toEqual(["behinderung:b1"]);
  });

  it("⑥ une Behinderung nouvelle est rendue une fois (sa Meldung), jamais au rejeu", async () => {
    const mit = { behinderungen: [...TAG1.behinderungen, { id: "b2", art: "material_fehlt", text: "Schotter fehlt" }] };
    const r = await schreiben("anna", 0, mit);
    expect(r.neue_behinderungen.map((x) => x.id)).toEqual(["b2"]);
    expect((await schreiben("anna", 0, mit)).neue_behinderungen).toEqual([]);
  });

  it("⑦ forme jugée au serveur ; classe posée, aucun droit retiré, aucune policy", async () => {
    expect(await code(schreiben("anna", 0, { wetter: "Hagel" }))).toBe("22023");
    expect(await code(schreiben("anna", 0, { temperatur: 99 }))).toBe("22023");
    expect(await code(schreiben("anna", 0, { behinderungen: [{ id: "x", art: "sonstiges", text: " " }] }))).toBe("22023");
    expect(await code(schreiben("anna", 0, { maengel: [{ id: "x", text: "a" }, { id: "x", text: "b" }] }))).toBe("22023");
    expect(await code(schreiben("anna", 0, { personal: [{ name: "" }] }))).toBe("22023");
    expect((await q("select klasse from public.tabellen_klassen where tabelle = 'bautagebuch_eintraege'"))[0]).toEqual({ klasse: "betrieb" });
    const nachher = await q(RECHTE);
    const schl = (x) => x.permission + "|" + x.r;
    expect(nachher.map(schl).sort()).toEqual(rechteVorher.map(schl).sort());
    expect((await q("select count(*)::int n from pg_policies where tablename = 'bautagebuch_eintraege'"))[0].n).toBe(0);
  });
});
