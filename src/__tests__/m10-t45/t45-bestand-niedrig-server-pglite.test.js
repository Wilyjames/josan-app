// ============================================================
//  M10 · LOT T4b (04.12.2026) — « Mindestbestand unterschritten » mené par le serveur (20261204200140) et fait du
//  Netz (groupe D2 « material », 20261204200150).
//  PGlite, toutes les migrations, droits de production. DONNÉES INVENTÉES (ids « a-* », noms « Test … »).
//   ① AUS : tick {lauf: aus}, rien écrit ; D2 sans clé : []
//   ② horloge arrêtée / illisible / absente / inventaire vide (« leer » : ni émission ni retrait)
//   ③ AN : parité avec MaterialWaechter (bestandNiedrigNotifikationen sur artikelStand(...).imLager, lecture du
//      magasin inventarMitVerbrauch) — mêmes ids, titres, textes, priorités ; et sur 400 articles tirés au sort
//   ④ un fait = une sonnerie : la cloche du navigateur compte ; le chiffre suit EN PLACE ; porteur du jour
//   ⑤ la sortie : retrait (zurueckgezogen_am), jamais un DELETE ; le retour du fait ressuscite, sauf n°1064
//   ⑥ le Netz : D2 → netzLauf → « Ablauf starten: materialbestellung » (S102, niveau 1)
//   ⑦ volume · ⑧ droits · ⑨ inverses (200150 puis 200140)
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, KONTEN, code } from "../droits-fuites/_basis.js";
import { artikelStand } from "../../modules/material/logic.js";
import { inventarMitVerbrauch } from "../../modules/material/verbrauchsart.js";
import { bestandNiedrigNotifikationen } from "../../modules/notifications/ereignisse.js";
import { netzLauf } from "../../lib/zwilling/netzLauf.js";
import { drahtKatalog } from "../../lib/zwilling/drahtVorschlaege.js";
import KERN from "../../lib/zwilling/netzKern.gen.json";
import MODELLE from "../../lib/zwilling/katalogModelle.gen.json";

const J = "2026-12-04T09:47:00.000Z";
const SCHLUESSEL = "material:bestand_niedrig_server_1204";
const B = (o) => ({ ts: "2026-11-20T07:00:00.000Z", ...o });
const MAT = {
  inventar: [
    { id: "a-leer", name: "Test Bake", bestand: 2, mindest: 3 },               // 2 dehors → 0 → kritisch
    { id: "a-knapp", name: "Test Kegel", bestand: 10, mindest: 8 },            // 3 dehors → 7 → wichtig
    { id: "a-ok", name: "Test Gitter", bestand: 10, mindest: 5 },              // 10 → rien
    { id: "a-ohne", name: "Test Lampe", bestand: 0 },                          // sans mindest → rien
    { id: "a-def", name: "Test Funk", bestand: 5, mindest: 3 },                // 3 rendus defekt → 2 → wichtig
    { id: "a-verb", name: "Test Tafel", bestand: 10, mindest: 6, verbrauchsart: "Verbrauchbar" },   // 8 dehors, 6 posés → 4 − 2 = 2
    { id: "a-str", name: "", bestand: 4, mindest: "5" },                       // mindest texte, sans nom → « Material »
    { id: "a-dez", name: "Test Kabel", bestand: "2,5", mindest: 3 },           // décimale à virgule
    { id: "a-gleich", name: "Test Zaun", bestand: 5, mindest: 5 },             // pas « < » → rien
    { name: "Test ohne Id", bestand: 0, mindest: 2 },                          // sans id → rien (aucun id stable)
  ],
  bewegungen: [
    B({ id: "b1", artikelId: "a-leer", typ: "ausgabe", menge: 2, baustelle: "Test Nord" }),
    B({ id: "b2", artikelId: "a-knapp", typ: "ausgabe", menge: "3 Stk", baustelle: "Test Süd" }),
    B({ id: "b3", artikelId: "a-def", typ: "ausgabe", menge: 3, baustelle: "Test Nord" }),
    B({ id: "b4", artikelId: "a-def", typ: "rueckgabe", menge: 3, baustelle: "test nord", zustand: "defekt" }),
    B({ id: "b5", artikelId: "a-verb", typ: "ausgabe", menge: 8, baustelle: "Test Nord" }),
  ],
  verbrauch: [{ id: "v1", artikelId: "a-verb", menge: 6, schicht: { baustelle: "Test Nord" } }],
};
const browser = (m) => {   // MaterialWaechter : la lecture du magasin (inventarMitVerbrauch), puis la règle
  const inv = inventarMitVerbrauch(m.inventar, m.verbrauch);
  return bestandNiedrigNotifikationen(inv, (a) => artikelStand(a, m.bewegungen).imLager).filter((n) => n.id);
};
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const setzen = (k, v) => q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [k, typeof v === "string" ? v : JSON.stringify(v)]);
const schalter = (cle, wert) => db.exec(wert == null
  ? `update public.app_config set value = value - '${cle}' where key = 'read_from'`
  : `insert into public.app_config (key, value) values ('read_from', '{"${cle}": "${wert}"}'::jsonb) on conflict (key) do update set value = public.app_config.value || '{"${cle}": "${wert}"}'::jsonb`);
const ticken = async (jetzt = J) => (await q("select public.material_bestand_ticken($1::timestamptz) r", [jetzt]))[0].r;
const zeilen = () => q("select empfaenger_id, an, quelle_id, prioritaet::text p, titel, text, ziel, zurueckgezogen_am from public.notifications where typ = 'material_bestand_niedrig' order by quelle_id, empfaenger_id");
const offen = async () => (await zeilen()).filter((x) => !x.zurueckgezogen_am);
const alle = async () => (await q("select count(*)::int n from public.notifications"))[0].n;
const soll = async (m) => q("select o_quelle id, o_prio p, o_titel titel, o_text text, o_ziel ziel from public._mat_bestand_soll($1::jsonb) order by 1", [JSON.stringify(m)]);
const d2 = async () => (await q("select public.tagesbericht_netz_ereignisse_material() r"))[0].r;

beforeAll(async () => {
  db = await basisAufbauen();
  await setzen("state:material", MAT);
  await q("update public.waechter_uhr set aktiv = true where id = 1");
  await db.exec(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), '')::date, (now() at time zone 'Europe/Berlin')::date) $$;`);
  await q("select set_config('tb.heute', '2026-12-04', false)");
}, 600000);
afterAll(async () => { await db?.close(); });

describe("T4b Bestand · ① AUS : hier, à l'octet", () => {
  it("clé absente / « aus » : aus, aucune ligne ; D2 sans clé : []", async () => {
    const n0 = await alle();
    expect(await ticken()).toEqual({ lauf: "aus" });
    await schalter(SCHLUESSEL, "aus");
    expect(await ticken()).toEqual({ lauf: "aus" });
    await schalter("tagesbericht:netz", "an");
    expect(await d2()).toEqual([]);
    await schalter("tagesbericht:netz", null); await schalter(SCHLUESSEL, null);
    expect(await alle()).toBe(n0);
  });
});

describe("T4b Bestand · ② ce qui ne tourne pas, ce qui ne se lit pas", () => {
  it("uhr_aus / nicht_gelesen / ohne_material / leer : rien écrit, rien retiré", async () => {
    await schalter(SCHLUESSEL, "an");
    const n0 = await alle();
    await q("update public.waechter_uhr set aktiv = false where id = 1");
    try { expect(await ticken()).toEqual({ lauf: "uhr_aus" }); } finally { await q("update public.waechter_uhr set aktiv = true where id = 1"); }
    await setzen("state:material", "{kaputt");
    expect(await ticken()).toEqual({ lauf: "nicht_gelesen" });
    await q("delete from public.app_state where key = 'state:material'");
    expect(await ticken()).toEqual({ lauf: "ohne_material" });
    await setzen("state:material", { inventar: [], bewegungen: [] });
    expect(await ticken()).toEqual({ lauf: "leer" });
    expect(await alle()).toBe(n0);
    await setzen("state:material", MAT);
    await schalter(SCHLUESSEL, null);
  });
});

describe("T4b Bestand · ③ AN : la règle du navigateur, à l'octet", () => {
  it("parité sur le jeu nommé : ids, titres, textes, priorités, ziel", async () => {
    const js = browser(MAT);
    expect(js.map((n) => n.id)).toEqual(["material-bestand:a-leer", "material-bestand:a-knapp", "material-bestand:a-def",
      "material-bestand:a-verb", "material-bestand:a-str", "material-bestand:a-dez"]);
    const s = await soll(MAT);
    expect(s.map((x) => [x.id, x.p, x.titel, x.text, x.ziel]).sort()).toEqual(js.map((n) => [n.id, n.prioritaet, n.titel, n.text, n.ziel]).sort());
    expect(s.find((x) => x.id === "material-bestand:a-leer")).toMatchObject({ p: "kritisch", titel: "Material nicht verfügbar", text: "Test Bake: Bestand 0, Mindestbestand 3 — bitte nachbestellen." });
    expect(s.find((x) => x.id === "material-bestand:a-str").text).toBe("Material: Bestand 4, Mindestbestand 5 — bitte nachbestellen.");
    expect(s.find((x) => x.id === "material-bestand:a-dez").text).toBe("Test Kabel: Bestand 2.5, Mindestbestand 3 — bitte nachbestellen.");
  });
  it("parité sur 400 articles tirés au sort (mouvements, défauts, consommables, formes de quantités)", async () => {
    let seed = 12045; const r = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
    const pick = (a) => a[Math.floor(r() * a.length)];
    const BS = ["Test Nord", "test nord", "Test Süd", " Test Süd ", "", "Test Mitte"];
    const MENGE = [1, 2, 3, "2 Stk", "1,5", "4.25", 0, -1, "x", null, 7];
    const inventar = Array.from({ length: 400 }, (_, i) => ({ id: `z${i}`, name: r() < 0.2 ? "" : `Test Art ${i}`,
      bestand: pick([0, 1, 3, 5, 8, 12, "6", "2,5", null]), ...(r() < 0.85 ? { mindest: pick([0, 1, 2, 4, 6, "3", "2.5", "x", 10]) } : {}),
      ...(r() < 0.3 ? { verbrauchsart: pick(["Verbrauchbar", "verbrauchbar ", "Gebrauchsgut"]) } : {}) }));
    const bewegungen = Array.from({ length: 3000 }, (_, i) => B({ id: `m${i}`, artikelId: `z${Math.floor(r() * 400)}`,
      typ: pick(["ausgabe", "ausgabe", "rueckgabe", "verlust", "schaden", "defekt_erledigt", "verbrauch"]), menge: pick(MENGE),
      baustelle: pick(BS), ...(r() < 0.25 ? { zustand: pick(["defekt", "beschaedigt"]) } : {}), ...(r() < 0.05 ? { quelle: "transfer" } : {}) }));
    const verbrauch = Array.from({ length: 300 }, (_, i) => ({ id: `w${i}`, artikelId: `z${Math.floor(r() * 400)}`, menge: pick([1, 2, "3", 0.5]),
      schicht: { baustelle: pick(BS) }, ...(r() < 0.1 ? { storniert: true } : {}) }));
    for (const m of [{ inventar, bewegungen, verbrauch }, { inventar, bewegungen: bewegungen.filter((b) => b.typ !== "verbrauch"), verbrauch }]) {
      const js = browser(m);
      const s = await soll(m);
      expect(js.length).toBeGreaterThan(50);
      expect(s.map((x) => [x.id, x.p, x.titel, x.text]).sort()).toEqual(js.map((n) => [n.id, n.prioritaet, n.titel, n.text]).sort());
    }
  }, 120000);
});

describe("T4b Bestand · ④ un fait = une sonnerie ; le chiffre suit en place ; porteur du jour", () => {
  it("sans porteur : dispo:material ; la cloche du navigateur compte ; rejouer = 0", async () => {
    // une cloche déjà posée par le navigateur pour a-leer (même id, chiffre d'hier)
    await q(`insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, ziel, quelle_id)
      values ($1, 'dispo:material', 'material_bestand_niedrig', 'wichtig', 'Mindestbestand unterschritten', 'Test Bake: Bestand 1, Mindestbestand 3 — bitte nachbestellen.', '{"view":"material"}', 'material-bestand:a-leer')`, [KONTEN.material.sub]);
    await schalter(SCHLUESSEL, "an");
    const r = await ticken();
    expect([r.lauf, r.an, r.soll, r.schon, r.neu, r.zurueckgezogen]).toEqual(["gelaufen", "dispo:material", 6, 1, 5, 0]);
    const z = await offen();
    const leer = z.filter((x) => x.quelle_id === "material-bestand:a-leer");
    expect(leer.map((x) => [x.empfaenger_id, x.p, x.text])).toEqual([[KONTEN.material.sub, "kritisch", "Test Bake: Bestand 0, Mindestbestand 3 — bitte nachbestellen."]]);   // en place, pas une seconde
    expect([...new Set(z.filter((x) => x.quelle_id !== "material-bestand:a-leer").map((x) => x.empfaenger_id))].sort()).toEqual([KONTEN.master.sub, KONTEN.material.sub].sort());
    const n = (await zeilen()).length;
    const r2 = await ticken();
    expect([r2.neu, r2.gesetzt, r2.schon, r2.zurueckgezogen]).toEqual([0, 0, 6, 0]);
    expect((await zeilen()).length).toBe(n);
    await schalter(SCHLUESSEL, null);
  });
  it("porteur du jour de material_logistik présent : le fait va quand même à dispo:material, l'adresse d'aujourd'hui (M10-A1, décision M3 ; hier du lot : au porteur seul)", async () => {
    await db.exec(`insert into public.tagesbericht_funktionen (id, name, position) values ('material_logistik', 'Material & Logistik', 8) on conflict (id) do nothing;
      insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab)
        values ('00000000-0000-4000-8000-0000000c4521', '${KONTEN.lnb.sub}', 'material_logistik', 'haupt', '2026-01-01');`);
    await schalter(SCHLUESSEL, "an");
    await setzen("state:material", { ...MAT, inventar: [...MAT.inventar, { id: "a-neu", name: "Test Neu", bestand: 1, mindest: 2 }] });
    const r = await ticken();
    expect([r.an, r.neu, r.schon]).toEqual(["dispo:material", 1, 6]);   // M10-A1 (décision M3) (lot : "traeger")
    const dm = (await db.query("select array(select public.glocke_empfaenger('dispo:material')) e")).rows[0].e.map(String).sort();   // M10-A1 (décision M3) : les destinataires de dispo:material (lot : le porteur seul)
    expect(dm).not.toContain(KONTEN.lnb.sub);
    expect((await offen()).filter((x) => x.quelle_id === "material-bestand:a-neu").map((x) => [x.an, String(x.empfaenger_id)]).sort()).toEqual(dm.map((e) => ["dispo:material", e]));
    await schalter(SCHLUESSEL, null);
  });
});

describe("T4b Bestand · ⑤ la sortie : retirer, jamais effacer ; le retour du fait", () => {
  it("réassort : retrait (zurueckgezogen_am) ; le fait revient : la cloche revient ; n°1064 : non", async () => {
    await schalter(SCHLUESSEL, "an");
    const n0 = await alle();
    const auf = { ...MAT, inventar: [...MAT.inventar.map((a) => a.id === "a-knapp" ? { ...a, bestand: 20 } : a), { id: "a-neu", name: "Test Neu", bestand: 1, mindest: 2 }] };
    await setzen("state:material", auf);
    const r = await ticken();
    expect(r.zurueckgezogen).toBe(2);          // a-knapp : master + material
    expect(await alle()).toBe(n0);             // aucune ligne effacée
    expect((await offen()).some((x) => x.quelle_id === "material-bestand:a-knapp")).toBe(false);
    // le fait revient
    await setzen("state:material", { ...MAT, inventar: [...MAT.inventar, { id: "a-neu", name: "Test Neu", bestand: 1, mindest: 2 }] });
    const r2 = await ticken();
    expect(r2.neu).toBe(1);
    const dm2 = (await db.query("select array(select public.glocke_empfaenger('dispo:material')) e")).rows[0].e;   // M10-A1 (décision M3)
    expect((await offen()).filter((x) => x.quelle_id === "material-bestand:a-knapp").map((x) => x.an)).toEqual(dm2.map(() => "dispo:material"));   // M10-A1 (lot : [konto:<porteur>])
    const n1 = await alle();
    expect(n1).toBe(n0 + dm2.length);          // M10-A1 : une cloche par destinataire de dispo:material (lot : n0 + 1, le porteur) ; les deux retirées restent là
    // n°1064 : une cloche retirée ne ressuscite pas
    await setzen("state:material", auf); await ticken();
    await schalter("glocke:keine_auferstehung_1064", "an");
    await setzen("state:material", { ...MAT, inventar: [...MAT.inventar, { id: "a-neu", name: "Test Neu", bestand: 1, mindest: 2 }] });
    const r3 = await ticken();
    expect([r3.neu, r3.gesetzt]).toEqual([1, 0]);
    expect((await offen()).some((x) => x.quelle_id === "material-bestand:a-knapp")).toBe(false);
    expect(await alle()).toBe(n1);             // retirer n'efface rien ; 1064 ne ressuscite rien
    expect((await zeilen()).filter((x) => x.quelle_id === "material-bestand:a-knapp").length).toBe(3);
    await schalter("glocke:keine_auferstehung_1064", null);
    await setzen("state:material", MAT);
    await schalter(SCHLUESSEL, null);
  });
});

describe("T4b Bestand · ⑥ le Netz : un fait, une proposition, niveau 1", () => {
  it("D2 sous la clé → netzLauf → Ablauf starten: materialbestellung (S102), après le « Ja »", async () => {
    await schalter("tagesbericht:netz", "an"); await schalter(SCHLUESSEL, "an");
    const fakten = await d2();
    expect(fakten).toEqual(["a-def", "a-dez", "a-knapp", "a-leer", "a-str", "a-verb"].map((o) => ({ typ: "material:bestand_niedrig", objekt: o })));
    await schalter("material:miete_ende_server_1204", "an");
    expect((await d2()).filter((f) => f.typ === "material:bestand_niedrig").length).toBe(6);   // les deux clés : chaque fait reste le sien
    await schalter("material:miete_ende_server_1204", null);
    const lage = { heute: "2026-12-04", feiertage: [], funktionen: [{ id: "material_logistik", name: "material_logistik", position: 1 }], aufgaben: [],
      ablaeufe: MODELLE.modelle, glocken: [], dossiers: [], entscheidungen: [{ draht_id: "S102", entscheidung: "ja", stufe: 2 }], ereignisse: fakten };
    expect(netzLauf({ lage, register: KERN.register, vorschlaege: drahtKatalog(false) }).zeilen).toEqual([]);
    const an = netzLauf({ lage, register: KERN.register, vorschlaege: drahtKatalog(false, { [SCHLUESSEL]: true }) });
    expect(an.zeilen.map((z) => [z.draht_id, z.tun, z.ablauf_id, z.stufe])).toEqual(Array.from({ length: 6 }, () => ["S102", "starten", "materialbestellung", 1]));
    const w = await q("select public.tagesbericht_netz_vorschlaege_schreiben($1::jsonb, $2::timestamptz, $3::jsonb) r", [JSON.stringify(an.zeilen), J, "{}"]);
    expect(w[0].r).toEqual({ neu: 6, schon_da: 0, ungueltig: 0 });
    await schalter(SCHLUESSEL, null); await schalter("tagesbericht:netz", null);
  });
});

describe("T4b Bestand · ⑦ volume", () => {
  it("2 000 articles, 10 000 mouvements : < 1 s ; plafond 500", async () => {
    const inventar = Array.from({ length: 2000 }, (_, i) => ({ id: `v${i}`, name: `Test ${i}`, bestand: 3, mindest: 5 }));
    const bewegungen = Array.from({ length: 10000 }, (_, i) => B({ id: `x${i}`, artikelId: `v${i % 2000}`, typ: i % 3 ? "ausgabe" : "rueckgabe", menge: 1, baustelle: `Test ${i % 7}` }));
    await setzen("state:material", { inventar, bewegungen });
    await schalter(SCHLUESSEL, "an");
    const t0 = performance.now();
    expect((await q("select count(*)::int n from public._mat_bestand_soll((select value::jsonb from public.app_state where key = 'state:material'))"))[0].n).toBe(2000);
    const regelMs = performance.now() - t0;
    const r = await ticken();
    if (process.env.T45_ZEIGEN) process.stdout.write(`BESTAND VOLUMEN ${JSON.stringify(r)} regel_ms=${regelMs.toFixed(0)}\n`);
    expect(r.soll).toBe(2000);
    expect(r.gesetzt).toBe(500);
    expect(r.dauer_ms).toBeLessThan(1000);
    const r2 = await ticken();                 // le passage suivant : 500 déjà là (mis à jour en place), 500 de plus
    if (process.env.T45_ZEIGEN) process.stdout.write(`BESTAND VOLUMEN-2 ${JSON.stringify(r2)}\n`);
    expect([r2.schon, r2.gesetzt]).toEqual([500, 500]);
    expect(r2.dauer_ms).toBeLessThan(1000);
    await setzen("state:material", MAT);
    await schalter(SCHLUESSEL, null);
  }, 180000);
});

describe("T4b Bestand · ⑧ droits", () => {
  it("personne n'exécute la règle ni le tick ; SECURITY DEFINER, search_path ''", async () => {
    for (const k of ["material", "chefin", "master", "ma"]) {
      expect(await als(db, k, () => code(q("select * from public._mat_bestand_soll('{}'::jsonb)")))).toBe("42501");
      expect(await als(db, k, () => code(q("select public.material_bestand_ticken(now())")))).toBe("42501");
      expect(await als(db, k, () => code(q("select public._mat_js_zahl('1'::jsonb)")))).toBe("42501");
    }
    expect((await q("select has_function_privilege('service_role', 'public.material_bestand_ticken(timestamptz)', 'execute') t"))[0].t).toBe(false);
    const sd = await q("select p.proname, p.prosecdef, p.proconfig from pg_proc p where p.proname in ('_mat_bestand_soll', 'material_bestand_ticken') order by 1");
    expect(sd.map((x) => [x.proname, x.prosecdef, x.proconfig])).toEqual([["_mat_bestand_soll", true, ["search_path=\"\""]], ["material_bestand_ticken", true, ["search_path=\"\""]]]);
  });
});

describe("T4b Bestand · ⑨ inverses", () => {
  it("200150 puis 200140 : les fonctions tombent, aucune ligne effacée", async () => {
    const n0 = await alle();
    const rb = (f) => db.exec(fs.readFileSync(path.join(process.cwd(), "supabase/rollback", f), "utf8"));
    await db.exec("update public.app_config set value = value - 'fuhrpark:tuev_60_server_1204' - 'fuhrpark:fuehrerschein_60_server_1204' - 'fuhrpark:adac_frist_1204' - 'material:miete_ende_server_1204' - 'material:bestand_niedrig_server_1204' where key = 'read_from'");   // M10-A1 intégration 4 : les inverses refusent 55000 sous clé AN (banc a1-t45-inverse-garde) — on éteint d'abord, comme la fiche le demande
    await rb("20261204200150_netz_d2_material_inverse.sql");
    await rb("20261204200140_material_bestand_niedrig_server_inverse.sql");
    expect((await q(`select to_regprocedure('public.material_bestand_ticken(timestamptz)') a, to_regprocedure('public._mat_bestand_soll(jsonb)') b,
      to_regprocedure('public._mat_js_zahl(jsonb)') c, to_regprocedure('public._mat_menge(jsonb)') d`))[0]).toMatchObject({ a: null, b: null, c: null });
    expect((await q("select to_regprocedure('public._mat_menge(jsonb)') d"))[0].d).not.toBeNull();
    expect(await alle()).toBe(n0);
  });
});
