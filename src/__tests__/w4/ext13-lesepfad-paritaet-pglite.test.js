// ============================================================
//  EXT-13 (28.10.2026) · LE CHEMIN TABLES EN UN PASSAGE — PARITÉ.
//  Migration 20261030130000. Le Los : « BYTE-GLEICH : für jede Domäne und
//  Rolle liefert der neue Pfad exakt dasselbe wie kv » — sur le monde VT2609
//  et sur un monde à la taille de la Production (_ext13-welten.js).
//
//  « Exakt dasselbe », tel que la coordination l'a fixé (PR #16, 28.10) : jsonb
//  ne garde ni l'ordre des clés ni les blancs du texte KV (le chemin tables
//  d'avant non plus) ; la comparaison est canonique. Pour chaque domaine
//  (material, conf2, conf, fuelreq, fuhrpark, notation) et chaque compte
//  (master, lohn, Mitarbeiter) :
//   ① clé lisible : la porte en tables rend, octet pour octet, le texte
//     canonique du KV (value::jsonb::text) ET le texte de l'ancienne
//     recomposition (kvl_zusammensetzen) ; même version, même da, quelle
//     « tabellen » ;
//   ② clé refusée (le Mitarbeiter : fuelreq, fuhrpark, notation) : la part,
//     octet pour octet celle du mode kv (app_state_eigen_lesen) ;
//     ①② aussi par la porte versionnée du navigateur (20261029160300) : une
//     version ancienne rend la même ligne, la version tenue « unveraendert » ;
//   ③ une écriture KV, une ligne de miroir changée ou retirée sans version :
//     la porte rend toujours la recomposition des tables d'à présent ;
//   ④ tous les domaines du registre (lese-faelle.json, a puis b) : la
//     recomposition en un passage = l'ancienne, au texte près ;
//   ⑤ droits : les fonctions internes fermées aux rôles d'API ; la porte
//     reste aux authentifiés ; rien n'est écrit par une lecture tables.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import process from "node:process";
import path from "node:path";
import { weltVT2609, prodGroesse, basisBauen, kvSchreiben, modusSetzen, tuer, tuerVersioniert, KONTEN, DOMAENEN, SCHLUESSEL } from "./_ext13-welten.js";

const FAELLE = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/__tests__/w4/lese-faelle.json"), "utf8"));
let db, VT, PROD;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const kanonisch = async (key) => (await eins("select value::jsonb::text t from public.app_state where key = $1", [key])).t;
const alterText = async (d, key) => (await eins(`select public.kvl_zusammensetzen(q.spec, public.kvl_zeilen($1, $2), true, f.form)::text t
  from public.kv_lese_quellen q, public.kv_lese_form f where q.domaene = $1 and f.schluessel = $2`, [d, key])).t;

beforeAll(async () => {
  VT = await weltVT2609();
  PROD = prodGroesse(VT);
  db = await basisBauen();
}, 600000);
afterAll(async () => { if (db) await db.close(); });

async function weltPruefen(name, welt) {
  await modusSetzen(db, "kv");
  await kvSchreiben(db, welt);
  expect((await eins("select count(*)::int n from public.kv_spiegel_fehler")).n, `${name} : erreurs de miroir`).toBe(0);
  const kv = {};
  for (const [r, k] of Object.entries(KONTEN)) for (const d of DOMAENEN) kv[`${d}/${r}`] = await tuer(db, k, SCHLUESSEL[d]);
  await modusSetzen(db, "tables");
  let lesbar = 0, eigen = 0;
  for (const [r, k] of Object.entries(KONTEN)) {
    for (const d of DOMAENEN) {
      const key = SCHLUESSEL[d], vorher = kv[`${d}/${r}`], was = `${name}/${d}/${r}`;
      const neu = await tuer(db, k, key);
      expect(vorher.quelle, `${was} : mode kv`).toMatch(/^(kv|eigen)$/);
      // la porte versionnée du navigateur (160300) : une version ancienne passe par la porte, même ligne
      expect(await tuerVersioniert(db, k, key, Number(vorher.version) - 1), `${was} : porte versionnée`).toEqual(neu);
      if (vorher.quelle === "eigen") {
        expect(neu, `${was} : part`).toEqual(vorher);   // ② octet pour octet
        eigen += 1;
        continue;
      }
      expect(await tuerVersioniert(db, k, key, vorher.version), `${was} : version tenue`)
        .toEqual({ key, value: null, version: vorher.version, da: true, quelle: "unveraendert", abweichung: null });
      // ① la valeur entière
      expect({ quelle: neu.quelle, version: neu.version, da: neu.da, abweichung: neu.abweichung }, was)
        .toEqual({ quelle: "tabellen", version: vorher.version, da: true, abweichung: null });
      expect(neu.value, `${was} : = KV (canonique)`).toBe(await kanonisch(key));
      expect(neu.value, `${was} : = ancienne recomposition`).toBe(await alterText(d, key));
      lesbar += 1;
    }
  }
  return { lesbar, eigen };
}

describe("EXT-13 · ① ② même texte que le KV, pour chaque domaine et chaque compte", () => {
  it("monde VT2609", async () => {
    // material et conf2/conf lisibles par les trois ; fuelreq, fuhrpark, notation : la part du Mitarbeiter
    // 28.10.2026 · train-r35 : depuis 20261029180000 (fix/r34-lesen-a4-a8, A4/A8, gewollt) material est aussi une part
    // du MA — une paire passe de « lisible » à « part », toujours comparée octet pour octet.
    // 06.11.2026 · droits-fuites B1 (20261106120000) : conf et conf2 sont des parts du MA — deux paires de plus.
    expect(await weltPruefen("VT2609", VT)).toEqual({ lesbar: 12, eigen: 6 });
  }, 300000);

  it("monde à la taille de la Production (86 MA ; material ≥ 300 entrées / 250 Ko)", async () => {
    expect(JSON.stringify(PROD.material).length).toBeGreaterThan(250000);
    expect(PROD.material.inventar.length + PROD.material.bewegungen.length + PROD.material.rueckgaben.length + PROD.material.audit.length)
      .toBeGreaterThanOrEqual(300);
    expect(PROD.fuelreq.anfragen.length + PROD.fuelreq.transaktionen.length + PROD.fuelreq.belege.length).toBeGreaterThanOrEqual(200);
    expect(PROD.fuhrpark.fahrzeuge.length + PROD.fuhrpark.zuordnungen.length + PROD.fuhrpark.kfzKosten.length).toBeGreaterThanOrEqual(150);
    expect(await weltPruefen("Prod", PROD)).toEqual({ lesbar: 12, eigen: 6 });   // droits-fuites B1 : conf, conf2
  }, 300000);
});

describe("EXT-13 · ③ la porte suit les tables", () => {
  const key = SCHLUESSEL.material;
  const lies = () => tuer(db, KONTEN.master, key);

  it("une écriture KV, puis une ligne du miroir changée et retirée sans version", async () => {
    const m = JSON.parse((await eins("select value from public.app_state where key = $1", [key])).value);
    m.inventar.unshift({ id: "ext13-neu", name: "Neu im Lager", kategorie: "technik", bestand: 2 });
    await kvSchreiben(db, { material: m });
    let z = await lies();
    expect(z.value).toBe(await kanonisch(key));
    expect(JSON.parse(z.value).inventar[0].id).toBe("ext13-neu");
    const vorher = z.value;
    await q(`update public.material_kv_eintraege set daten = daten || '{"notiz": "ext13 aligné"}'
              where quelle = $1 and teil = 'inventar' and eintrag_id = 'ext13-neu'`, [key]);
    z = await lies();
    expect(z.value).toBe(await alterText("material", key));
    expect(JSON.parse(z.value).inventar[0].notiz).toBe("ext13 aligné");
    const zeile = await eins("select teil, eintrag_id, daten, kv_version from public.material_kv_eintraege where quelle = $1 and eintrag_id = 'ext13-neu'", [key]);
    await q("delete from public.material_kv_eintraege where quelle = $1 and eintrag_id = 'ext13-neu'", [key]);
    z = await lies();
    expect(JSON.parse(z.value).inventar.some((e) => e.id === "ext13-neu")).toBe(false);
    expect(z.value).toBe(await alterText("material", key));
    await q("insert into public.material_kv_eintraege (quelle, teil, eintrag_id, daten, kv_version) values ($1, $2, $3, $4, $5)",
      [key, zeile.teil, zeile.eintrag_id, JSON.stringify({ ...zeile.daten, notiz: undefined }), zeile.kv_version]);
    expect((await lies()).value).toBe(vorher);
  });
});

describe("EXT-13 · ④ tous les domaines du registre : en un passage = l'ancienne recomposition", () => {
  it("lese-faelle.json, valeurs a puis b, miroir et forme posés", async () => {
    const doms = await q("select domaene, spiegel from public.kv_lese_quellen order by domaene");
    let gepruef = 0, einpass = 0;
    for (const { domaene: d, spiegel } of doms) {
      const fall = FAELLE[d];
      if (!fall) continue;
      await q(`insert into public.app_config (key, value) values ('kv_spiegel', $1::jsonb)
        on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value`, [JSON.stringify({ [spiegel]: "an" })]);
      for (const wert of [fall.a, fall.b]) {
        if (wert === undefined) continue;
        await q(`insert into public.app_state (key, value, version) values ($1, $2, coalesce((select max(version) from public.app_state), 0) + 1)
          on conflict (key) do update set value = excluded.value, version = excluded.version`, [fall.key, JSON.stringify(wert)]);
        await q("select public.kv_lese_paritaet($1, true)", [d]);
        const r = await eins(`select public.kvl_wert_text($1, $2, q.spec, f.form) neu,
            public.kvl_zusammensetzen(q.spec, public.kvl_zeilen($1, $2), true, f.form)::text alt,
            public.kvl_quelle_sql($1) is not null einpass
          from public.kv_lese_quellen q, public.kv_lese_form f where q.domaene = $1 and f.schluessel = $2`, [d, fall.key]);
        expect(r, `${d} : forme posée`).toBeDefined();
        expect(r.neu, d).toBe(r.alt);
        gepruef += 1;
        if (r.einpass) einpass += 1;
      }
    }
    expect(gepruef).toBeGreaterThan(60);
    expect(einpass).toBeGreaterThan(30);
  }, 120000);
});

describe("EXT-13 · ⑤ droits", () => {
  it("les fonctions internes sont fermées aux rôles d'API ; la porte reste aux authentifiés", async () => {
    for (const rolle of ["anon", "authenticated"]) {
      for (const f of ["kvl_quelle_sql(text)", "kvl_wert_sql(text)", "kvl_wert_text(text, text, jsonb, jsonb)"]) {
        expect((await eins("select has_function_privilege($1, $2, 'execute') b", [rolle, "public." + f])).b, `${rolle} ${f}`).toBe(false);
      }
    }
    expect((await eins("select has_function_privilege('authenticated', 'public.kv_tabellen_lesen(text[])', 'execute') b")).b).toBe(true);
    expect((await eins("select has_function_privilege('anon', 'public.kv_tabellen_lesen(text[])', 'execute') b")).b).toBe(false);
  });
});
