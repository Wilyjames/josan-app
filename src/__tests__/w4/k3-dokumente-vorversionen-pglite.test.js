// ============================================================
//  K3-DOKUMENT-VERSIONEN · DOK-SCHLANK A (#43 6533023223, Ergänzung 6533064417)
//  — LA MIGRATION 20261031124000 CONTRE PGLITE, AVEC TOUTES LES MIGRATIONS.
//
//  LE FAIT MESURÉ EN PRODUCTION (Deploy, lecture seule, 30.10.2026 20:15Z) :
//  `state:dokumente` porte 1055 fiches et 8,4 Mo pour 171 CHAÎNES. 880 fiches
//  (87 %, 7,3 Mo) sont des versions dépassées, jusqu'à 71 par chaîne — dont
//  674 nées dans la seule semaine du 26.10. La clé entière est lue au
//  démarrage et réécrite à chaque geste.
//
//  LE ROUGE EST MESURÉ ICI, PAS SUPPOSÉ. Ce banc monte DEUX bases : celle de
//  la BASE (toutes les migrations SAUF la mienne) et celle du KOPF (toutes).
//  ① dit ce que la base ne sait pas faire. Les autres cas se jouent sur le
//  kopf. Je préfère cette forme au « le module n'existe pas, le fichier ne
//  charge pas » : un rouge d'import ne prouve rien sur une règle.
//
//  CE QUE CE BANC PÈSE, ET POURQUOI CHAQUE CAS EXISTE.
//   ① la base ne connaît ni la table ni les portes (le rouge, mesuré) ;
//   ② LA RÈGLE DU SERVEUR EST CELLE DU CLIENT, fiche par fiche — y compris
//      la fiche piège dont la signature n'est pas un data-URL. Deux règles
//      qui divergent, ce sont deux règles ;
//   ③ les NOMBRES de la vue d'avant sont ceux du client, et ils PRÉDISENT la
//      taille d'après (même unité : la ligne KV, séparateurs compris) ;
//   ④ `--erwartet` qui ne tombe pas : RIEN ne change, à l'octet ;
//   ⑤ le passage : la version qui fait foi et les versions tenues restent,
//      les autres sont dans l'archive AVEC LEUR TEXTE À L'OCTET ;
//   ⑥ la chaîne reste LISIBLE EN ENTIER après le passage (clé + archive), et
//      le client la recompose sans trou ni doublon ;
//   ⑦ le RETOUR est byte-gleich, et il range l'archive derrière lui, y
//      compris sur du texte qui se recopie mal (⑦bis) ;
//   ⑧ le retour REFUSE quand quelqu'un a écrit après le passage : il
//      n'efface pas le travail d'un autre ;
//   ⑨ les DROITS : `authenticated` ne peut pas faire le passage, la table de
//      sauvegarde ne lui est pas visible, l'archive suit `dateien.select` ;
//   ⑩ LA NOTBREMSE (trg_19) EST ENTIÈRE : une écriture entière d'un client
//      qui laisse tomber un id est toujours refusée. Et le PAPIERKORB
//      (trg_93) dépose bien la fiche sortie — je ne le désarme pas, c'est la
//      garde payée par les 127 documents du 28.10 — mais sa ligne DIT
//      pourquoi elle est là, sinon 880 lignes d'un coup se liraient comme
//      une suppression de masse ;
//   ⑪ la porte automatique refuse la version qui fait foi et toute version
//      tenue, en NOMMANT le motif ;
//   ⑫ aucun droit existant n'a changé : les permissions de la base et du
//      kopf sont la MÊME liste.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { auslagerPlan, auslagerBilanz, ketteVereinen } from "../../lib/dokument/versionenArchiv.js";

const MEINE = "20261031124000";
const KEY = "state:dokumente";
const ADMIN = "00000000-0000-4000-8000-0000d0c00001";
const MA = "00000000-0000-4000-8000-0000d0c00002";

let kopf, basis;
const q = async (db, sql, p) => (await db.query(sql, p)).rows;
const eins = async (db, sql, p) => (await q(db, sql, p))[0];

/** Le même geste qu'un navigateur : claims `authenticated`, rôle de table. */
async function als(db, sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}

async function aufbauen(dateien) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of dateien) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q(db, "insert into auth.users (id, email) values ($1, 'admin@k3dok.test'), ($2, 'ma@k3dok.test')", [ADMIN, MA]);
  await q(db, "insert into public.profiles (id, email, role, drole, rolle) values ($1, 'admin@k3dok.test', 'disposition', 'administrator', 'administrator')", [ADMIN]);
  await q(db, "insert into public.profiles (id, email, role, drole, rolle) values ($1, 'ma@k3dok.test', 'mitarbeiter', 'mitarbeiter', 'mitarbeiter')", [MA]);
  return db;
}

// ------------------------------------------------------------
//  LE MONDE : 4 chaînes. La forme de Prod en petit — beaucoup de versions
//  dépassées nues, et quelques-unes qu'on ne touche JAMAIS.
// ------------------------------------------------------------
const fiche = (id, extra = {}) => ({
  id, wurzel: extra.wurzel || id, vorgaenger: null, version: 1, modellVersion: 1,
  vorlage: "JOS-QM-CL-BAU-001", vorlageVersion: "3", akte: "A-1", zustand: "Entwurf",
  felder: { a: { wert: "x" } }, tabellen: null, zuErgaenzen: null, verlauf: [], ...extra,
});
const kette = (w, n, je = () => ({})) => Array.from({ length: n }, (_, i) => fiche(`${w}-v${i + 1}`, {
  wurzel: w, vorgaenger: i ? `${w}-v${i}` : null, version: i + 1, ...je(i + 1),
}));
const WELT = [
  // A : 5 versions nues → 4 partent.
  ...kette("a", 5),
  // B : v2 signée, v3 fait foi → v1 part, v2 est TENUE.
  ...kette("b", 3, (v) => (v === 2 ? { unterschriften: [{ zone: "z", name: "N", zeit: "t", bild: "data:image/png;base64,AA" }] } : {})),
  // C : v1 envoyée, v2 tirée, v3 fait foi → RIEN ne part.
  ...kette("c", 3, (v) => (v === 1 ? { zustand: "gesendet" } : v === 2 ? { ausgabe: { dateiId: "f1", name: "n" } } : {})),
  // D : LE PIÈGE. v1 porte une signature dont le `bild` n'est pas un data-URL :
  // `normDokument` la jetterait. Le serveur compte le tableau tel qu'il est.
  ...kette("d", 2, (v) => (v === 1 ? { unterschriften: [{ zone: "z", name: "N", zeit: "t", bild: "kein-data-url" }] } : {})),
];
const TEXT = JSON.stringify(WELT);
const AUSLAGERBAR = 5;   // a-v1..v4 + b-v1
const V0 = 11;           // la version de départ de la ligne KV

const legen = async (db, text = TEXT, v = V0) =>
  q(db, `insert into public.app_state (key, value, version) values ($1, $2, $3)
         on conflict (key) do update set value = excluded.value, version = excluded.version`, [KEY, text, v]);
const zeile = async (db) => eins(db, "select value, version from public.app_state where key = $1", [KEY]);
const plan = async (db) => q(db, `select id, wurzel, version, geltend, haltegrund, bytes, daten_text
                                    from public.dokumente_vorversionen_plan_text($1) order by id`, [TEXT]);

beforeAll(async () => {
  const alle = migrationsListe();
  const vorher = alle.filter((f) => !f.startsWith(MEINE));
  expect(alle.length - vorher.length, "genau EINE Migration von mir").toBe(1);
  [kopf, basis] = await Promise.all([aufbauen(alle), aufbauen(vorher)]);
  await legen(kopf);
  await legen(basis);
}, 600000);
afterAll(async () => { if (kopf) await kopf.close(); if (basis) await basis.close(); });

describe("① LE ROUGE, MESURÉ : la base ne connaît ni la table ni les portes", () => {
  it("la table, la sauvegarde et les cinq portes manquent sur la base, et sont là sur le kopf", async () => {
    const tabellen = ["dokumente_versionen", "dokumente_auslagerung_laeufe"];
    const portes = ["dokumente_versionen_ts", "dokumente_vorversionen_plan_text", "dokumente_vorversionen_plan",
      "dokumente_vorversionen_vorschau", "dokumente_vorversionen_auslagern",
      "dokumente_vorversionen_rueckweg", "dokumente_versionen_lesen", "dokument_version_archivieren"];
    for (const t of tabellen) {
      expect((await q(basis, "select 1 from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relname = $1", [t])).length, `BASE : ${t}`).toBe(0);
      expect((await q(kopf, "select 1 from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relname = $1", [t])).length, `KOPF : ${t}`).toBe(1);
    }
    for (const f of portes) {
      expect((await q(basis, "select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = $1", [f])).length, `BASE : ${f}`).toBe(0);
      expect((await q(kopf, "select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = $1", [f])).length, `KOPF : ${f}`).toBeGreaterThan(0);
    }
    // Et ce n'est pas qu'un nom qui manque : la base ne peut pas répondre.
    await expect(q(basis, `select public.dokumente_vorversionen_vorschau($1)`, [KEY])).rejects.toThrow();
  });

  it("sur la base, les 880 versions dépassées restent dans la clé : il n'y a AUCUN chemin pour les sortir", async () => {
    const z = await zeile(basis);
    expect(JSON.parse(z.value).length).toBe(WELT.length);
    // Le seul retrait existant est `dokumente_entfernen` — et c'est une
    // SUPPRESSION (Papierkorb, trg_93). Ce n'est pas ce qu'on veut : la
    // chaîne doit rester lisible.
    expect((await q(basis, "select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'dokumente_entfernen'")).length).toBe(1);
  });
});

describe("② la règle du SERVEUR est celle du CLIENT, fiche par fiche", () => {
  it("les deux rendent le même verdict et le même motif pour chacune des 13 fiches", async () => {
    const server = await plan(kopf);
    const client = auslagerPlan(WELT);
    expect(server.length).toBe(WELT.length);
    expect(server.length).toBe(client.length);
    for (const s of server) {
      const c = client.find((x) => x.id === s.id);
      expect(c, `fiche ${s.id} connue du client`).toBeTruthy();
      expect([s.id, s.geltend, s.haltegrund]).toEqual([c.id, c.geltend, c.haltegrund]);
      expect(s.wurzel).toBe(c.wurzel);
      expect(Number(s.version)).toBe(c.version);
    }
  });

  it("LE PIÈGE : une signature qui n'est pas un data-URL TIENT sa version, des deux côtés", async () => {
    const s = (await plan(kopf)).find((x) => x.id === "d-v1");
    const c = auslagerPlan(WELT).find((x) => x.id === "d-v1");
    expect(s.haltegrund).toBe("unterschrift");
    expect(c.haltegrund).toBe("unterschrift");
  });

  it("la version qui fait foi est UNE par chaîne, et elle n'est jamais sortable", async () => {
    const g = (await plan(kopf)).filter((p) => p.geltend);
    expect(g.map((p) => p.id).sort()).toEqual(["a-v5", "b-v3", "c-v3", "d-v2"]);
    for (const p of g) expect(p.haltegrund).toBe("geltend");
  });

  it("exactement 5 fiches peuvent partir, et ce sont celles-là", async () => {
    const weg = (await plan(kopf)).filter((p) => p.haltegrund === null).map((p) => p.id);
    expect(weg.sort()).toEqual(["a-v1", "a-v2", "a-v3", "a-v4", "b-v1"]);
    expect(weg.length).toBe(AUSLAGERBAR);
  });
});

describe("③ les nombres de la vue d'avant", () => {
  it("ils sont ceux du client, et ils PRÉDISENT la taille d'après, dans la même unité", async () => {
    const v = (await eins(kopf, `select public.dokumente_vorversionen_vorschau($1) as r`, [KEY])).r;
    const b = auslagerBilanz(WELT);
    expect([v.gesamt, v.ketten, v.geltend, v.auslagerbar, v.gehalten])
      .toEqual([b.gesamt, b.ketten, b.geltend, b.auslagerbar, b.gehalten]);
    expect(v.haltegruende).toEqual(b.haltegruende);
    expect(Number(v.version)).toBe(V0);
    expect(Number(v.schon_archiviert)).toBe(0);
    // L'unité : `bytes_vorher` est la ligne KV entière, pas la somme des fiches.
    expect(Number(v.bytes_vorher)).toBe(new TextEncoder().encode(TEXT).length);
    expect(Number(v.bytes_nachher)).toBeLessThan(Number(v.bytes_vorher));
  });
});

describe("④ `--erwartet` qui ne tombe pas : rien ne change, à l'octet", () => {
  it("un nombre attendu faux arrête tout et laisse la clé IDENTIQUE", async () => {
    const vor = await zeile(kopf);
    const r = (await eins(kopf, `select public.dokumente_vorversionen_auslagern($1, $2, 999, 'lauf-falsch') as r`, [KEY, V0])).r;
    expect(r.ok).toBe(false);
    expect(r.grund).toBe("abweichung");
    expect([Number(r.erwartet), Number(r.gefunden)]).toEqual([999, AUSLAGERBAR]);
    const nach = await zeile(kopf);
    expect(nach.value).toBe(vor.value);
    expect(Number(nach.version)).toBe(Number(vor.version));
    expect(Number(await eins(kopf, "select count(*)::int as n from public.dokumente_versionen").then((x) => x.n))).toBe(0);
    // …et aucune ligne de passage n'a été ouverte pour un passage qui n'a pas eu lieu.
    expect((await q(kopf, "select 1 from public.dokumente_auslagerung_laeufe where lauf = 'lauf-falsch'")).length).toBe(0);
  });

  it("une version attendue fausse (quelqu'un a écrit) est une collision, pas un écrasement", async () => {
    const vor = await zeile(kopf);
    const r = (await eins(kopf, `select public.dokumente_vorversionen_auslagern($1, $2, null, 'lauf-cas') as r`, [KEY, V0 + 99])).r;
    expect(r.ok).toBe(false);
    expect(r.grund).toBe("kollision");
    expect((await zeile(kopf)).value).toBe(vor.value);
  });
});

describe("⑤ le passage", () => {
  it("5 partent, 8 restent, et l'archive porte leur TEXTE À L'OCTET", async () => {
    const vor = await zeile(kopf);
    const r = (await eins(kopf, `select public.dokumente_vorversionen_auslagern($1, $2, $3, 'lauf-eins') as r`, [KEY, V0, AUSLAGERBAR])).r;
    expect(r.ok).toBe(true);
    expect([Number(r.ausgelagert), Number(r.geblieben), Number(r.gesamt)]).toEqual([AUSLAGERBAR, WELT.length - AUSLAGERBAR, WELT.length]);
    expect(Number(r.version)).toBe(V0 + 1);

    const nach = await zeile(kopf);
    const liste = JSON.parse(nach.value);
    expect(liste.length).toBe(WELT.length - AUSLAGERBAR);
    // Ce qui RESTE : toutes les fiches qui faisaient foi, toutes les tenues.
    expect(liste.map((d) => d.id).sort()).toEqual(["a-v5", "b-v2", "b-v3", "c-v1", "c-v2", "c-v3", "d-v1", "d-v2"]);
    // Et elles ont gardé leur octet : aucune n'a été relue par jsonb.
    for (const d of liste) {
      const urspruenglich = WELT.find((x) => x.id === d.id);
      expect(JSON.stringify(d), `fiche ${d.id} inchangée`).toBe(JSON.stringify(urspruenglich));
    }
    // L'ARCHIVE : les 5, avec le texte EXACT qu'elles avaient dans la liste.
    const arch = await q(kopf, "select id, wurzel, version, daten_text, lauf from public.dokumente_versionen where key = $1 order by id", [KEY]);
    expect(arch.map((a) => a.id)).toEqual(["a-v1", "a-v2", "a-v3", "a-v4", "b-v1"]);
    for (const a of arch) {
      expect(a.lauf).toBe("lauf-eins");
      expect(a.daten_text).toBe(JSON.stringify(WELT.find((x) => x.id === a.id)));
    }
    // LA SAUVEGARDE est là, et c'est la valeur ENTIÈRE d'avant.
    const l = await eins(kopf, "select * from public.dokumente_auslagerung_laeufe where lauf = 'lauf-eins'");
    expect(l.vorher_text).toBe(vor.value);
    expect([Number(l.anzahl_vorher), Number(l.anzahl_ausgelagert)]).toEqual([WELT.length, AUSLAGERBAR]);
    expect([Number(l.kv_version_vorher), Number(l.kv_version_nachher)]).toEqual([V0, V0 + 1]);
    // RIEN N'EST SUPPRIMÉ : clé + archive = la liste d'avant, exactement.
    expect([...liste.map((d) => d.id), ...arch.map((a) => a.id)].sort()).toEqual(WELT.map((d) => d.id).sort());
  });

  it("un passage du même nom ne se rejoue pas en silence", async () => {
    await expect(q(kopf, `select public.dokumente_vorversionen_auslagern($1, $2, null, 'lauf-eins')`, [KEY, V0 + 1]))
      .rejects.toThrow(/existe déjà/);
  });

  it("un deuxième passage ne trouve plus rien à sortir, et le dit sans rien changer", async () => {
    const vor = await zeile(kopf);
    const r = (await eins(kopf, `select public.dokumente_vorversionen_auslagern($1, $2, 0, 'lauf-leer') as r`, [KEY, Number(vor.version)])).r;
    expect(r.ok).toBe(true);
    expect(r.nichts_zu_tun).toBe(true);
    expect((await zeile(kopf)).value).toBe(vor.value);
  });
});

describe("⑥ la chaîne reste lisible EN ENTIER après le passage", () => {
  it("clé + archive rendent les 5 versions de « a », sans trou ni doublon", async () => {
    const r = (await eins(kopf, `select public.dokumente_versionen_lesen('a', false) as r`)).r;
    expect(r.da).toBe(true);
    expect([Number(r.im_kv), Number(r.im_archiv)]).toEqual([1, 4]);
    expect(r.quelle).toBe("kv+archiv");
    // Le client recompose, et c'est LUI qui trie (objekt.js#versionsOrdnung).
    const g = ketteVereinen(r.kette.filter((d) => d.id === "a-v5"), r.kette);
    expect(g.map((d) => d.version)).toEqual([1, 2, 3, 4, 5]);
    expect(new Set(g.map((d) => d.id)).size).toBe(5);
    // Et le CONTENU archivé est celui d'origine.
    // OÙ L'OCTET COMPTE, ET OÙ IL NE COMPTE PAS — je le dis ici pour que
    // personne ne croie la garde plus large qu'elle n'est. `daten_text` est
    // byte-gleich dans la TABLE (cas ⑤) et c'est lui que le retour réécrit
    // (cas ⑦) : c'est là que l'octet est une promesse. En LECTURE de chaîne,
    // la porte rend `daten_text::jsonb` et le client passe par
    // `normDokument` — l'ordre des clés n'est donc plus celui du navigateur,
    // et il n'a pas à l'être : un écran lit des champs, pas des octets.
    const a1 = WELT.find((x) => x.id === "a-v1");
    expect(g[0].id).toBe("a-v1");
    expect(g[0].felder).toEqual(a1.felder);
    expect(g[0].vorlage).toBe(a1.vorlage);
    expect(g[0].akte).toBe(a1.akte);
    expect(g[0].zustand).toBe(a1.zustand);
    expect(g[0].wurzel).toBe("a");
    // …et le texte gardé dans la table, lui, EST l'octet d'origine.
    expect((await eins(kopf, "select daten_text from public.dokumente_versionen where key = $1 and id = 'a-v1'", [KEY])).daten_text)
      .toBe(JSON.stringify(a1));
  });

  it("une chaîne dont rien n'est parti se lit comme avant, et le dit", async () => {
    const r = (await eins(kopf, `select public.dokumente_versionen_lesen('c', false) as r`)).r;
    expect([Number(r.im_kv), Number(r.im_archiv)]).toEqual([3, 0]);
    expect(r.quelle).toBe("kv");
  });

  it("une racine inconnue n'invente rien", async () => {
    const r = (await eins(kopf, `select public.dokumente_versionen_lesen('gibt-es-nicht', false) as r`)).r;
    expect(r.da).toBe(false);
    expect(r.kette).toEqual([]);
  });
});

describe("⑦ et ⑧ le retour", () => {
  it("⑧ il REFUSE quand quelqu'un a écrit après le passage", async () => {
    const z = await zeile(kopf);
    await q(kopf, "update public.app_state set value = value, version = version + 1 where key = $1", [KEY]);
    const r = (await eins(kopf, `select public.dokumente_vorversionen_rueckweg($1, 'lauf-eins') as r`, [KEY])).r;
    expect(r.ok).toBe(false);
    expect(r.grund).toBe("kollision");
    // L'archive n'a pas bougé : les fiches restent lisibles.
    expect(Number((await eins(kopf, "select count(*)::int as n from public.dokumente_versionen")).n)).toBe(AUSLAGERBAR);
    // on remet la version là où le passage l'avait laissée
    await q(kopf, "update public.app_state set version = $2 where key = $1", [KEY, Number(z.version)]);
  });

  it("⑦ il réécrit la sauvegarde À L'OCTET et range l'archive du passage", async () => {
    const r = (await eins(kopf, `select public.dokumente_vorversionen_rueckweg($1, 'lauf-eins') as r`, [KEY])).r;
    expect(r.ok).toBe(true);
    expect(r.byte_gleich).toBe(true);
    expect(Number(r.zurueck)).toBe(AUSLAGERBAR);
    // LA PREUVE : la clé est le texte de départ, octet pour octet.
    expect((await zeile(kopf)).value).toBe(TEXT);
    expect(Number((await eins(kopf, "select count(*)::int as n from public.dokumente_versionen")).n)).toBe(0);
    const l = await eins(kopf, "select zurueckgenommen_am from public.dokumente_auslagerung_laeufe where lauf = 'lauf-eins'");
    expect(l.zurueckgenommen_am).toBeTruthy();
  });

  it("il ne se rejoue pas, et un passage inconnu est nommé", async () => {
    expect((await eins(kopf, `select public.dokumente_vorversionen_rueckweg($1, 'lauf-eins') as r`, [KEY])).r.grund).toBe("schon_zurueckgenommen");
    expect((await eins(kopf, `select public.dokumente_vorversionen_rueckweg($1, 'gibt-es-nicht') as r`, [KEY])).r.grund).toBe("lauf_unbekannt");
  });
});

describe("⑦bis L'OCTET TIENT SUR DU TEXTE DIFFICILE", () => {
  // JE NE LAISSE PAS CETTE QUESTION AU PRÜFER. Toute la promesse du retour est
  // « byte-gleich », et elle passe par deux recopies de TEXTE. Du texte
  // ordinaire ne prouve rien là : il faut ce qui se recopie mal — hors ASCII,
  // guillemets et antislashs échappés, saut de ligne dans une chaîne, échappée
  // \u, séparateurs de ligne Unicode.
  const schwer = [
    { id: "s-v1", wurzel: "s", version: 1, vorlage: "p", zustand: "Entwurf",
      felder: { a: { wert: "Grüße aus Köln — ÄÖÜäöüß, €, »guillemets«, 中文, عربى, 🧱🏗️" } } },
    { id: "s-v2", wurzel: "s", vorgaenger: "s-v1", version: 2, vorlage: "p", zustand: "Entwurf",
      felder: { a: { wert: 'Anführungszeichen " und Antislash \\ und \\" beides' },
                b: { wert: "Zeile 1\nZeile 2\tTab\rCR" },
                c: { wert: "Steuerzeichen \u001f und \u2028\u2029 und \u00ad" } } },
    { id: "s-v3", wurzel: "s", vorgaenger: "s-v2", version: 3, vorlage: "p", zustand: "Entwurf",
      felder: { a: { wert: "x" } } },
  ];
  const TXT = JSON.stringify(schwer);
  const DKEY = "demo:state:dokumente";
  const legen = (t) => q(kopf, `insert into public.app_state (key, value, version) values ($1, $2, 1)
                                on conflict (key) do update set value = excluded.value, version = 1`, [DKEY, t]);

  it("un monde de caractères difficiles sort et revient à l'octet", async () => {
    await legen(TXT);
    const p = await q(kopf, "select id, haltegrund from public.dokumente_vorversionen_plan_text($1) order by id", [TXT]);
    expect(p.map((x) => [x.id, x.haltegrund])).toEqual([["s-v1", null], ["s-v2", null], ["s-v3", "geltend"]]);

    const r = (await eins(kopf, `select public.dokumente_vorversionen_auslagern($1, 1, 2, 'lauf-schwer') as r`, [DKEY])).r;
    expect(r.ok).toBe(true);
    expect(Number(r.ausgelagert)).toBe(2);
    for (const id of ["s-v1", "s-v2"]) {
      const a = await eins(kopf, "select daten_text from public.dokumente_versionen where key = $1 and id = $2", [DKEY, id]);
      expect(a.daten_text, `archive ${id}`).toBe(JSON.stringify(schwer.find((x) => x.id === id)));
    }
    // La fiche qui RESTE n'a pas été relue par jsonb au passage.
    const bleibt = JSON.parse((await eins(kopf, "select value from public.app_state where key = $1", [DKEY])).value);
    expect(bleibt.length).toBe(1);
    expect(JSON.stringify(bleibt[0])).toBe(JSON.stringify(schwer[2]));
    // La chaîne se lit entière, archive comprise.
    const k = (await eins(kopf, `select public.dokumente_versionen_lesen('s', true) as r`)).r;
    expect([Number(k.im_kv), Number(k.im_archiv), Number(k.unlesbar)]).toEqual([1, 2, 0]);
    expect(ketteVereinen([], k.kette).map((d) => d.version)).toEqual([1, 2, 3]);

    const z = (await eins(kopf, `select public.dokumente_vorversionen_rueckweg($1, 'lauf-schwer') as r`, [DKEY])).r;
    expect(z.ok).toBe(true);
    expect(z.byte_gleich).toBe(true);
    expect((await eins(kopf, "select value from public.app_state where key = $1", [DKEY])).value,
      "la clé est le texte de départ, octet pour octet").toBe(TXT);
    await q(kopf, "delete from public.dokumente_versionen where key = $1", [DKEY]);
  });

});

describe("⑨ les droits", () => {
  it("`authenticated` ne peut NI faire le passage NI le retour, même administrateur", async () => {
    await als(kopf, ADMIN, async () => {
      await expect(q(kopf, `select public.dokumente_vorversionen_auslagern($1, $2, null, 'lauf-client')`, [KEY, V0])).rejects.toThrow(/permission denied|42501/i);
      await expect(q(kopf, `select public.dokumente_vorversionen_rueckweg($1, 'lauf-eins')`, [KEY])).rejects.toThrow(/permission denied|42501/i);
    });
  });

  it("la table de SAUVEGARDE n'est pas visible d'un client : elle porte toutes les fiches", async () => {
    expect((await q(kopf, "select 1 from public.dokumente_auslagerung_laeufe")).length).toBeGreaterThan(0);   // service_role
    await als(kopf, ADMIN, async () => {
      expect((await q(kopf, "select 1 from public.dokumente_auslagerung_laeufe")).length).toBe(0);
    });
    // RLS active, et AUCUNE policy : c'est ce qui la ferme.
    const t = await eins(kopf, "select c.relrowsecurity as rls, (select count(*)::int from pg_policies p where p.tablename = 'dokumente_auslagerung_laeufe') as policies from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relname = 'dokumente_auslagerung_laeufe'");
    expect(t.rls).toBe(true);
    expect(Number(t.policies)).toBe(0);
  });

  it("l'archive suit `dateien.select` — la même matrice que `ausgangsdokumente`, pas une seconde", async () => {
    const pol = await q(kopf, "select policyname, qual, with_check from pg_policies where tablename = 'dokumente_versionen' order by policyname");
    expect(pol.map((p) => p.policyname)).toEqual(["dokumente_versionen_schreiben", "dokumente_versionen_select"]);
    expect(JSON.stringify(pol)).toContain("dateien.select");
    expect(JSON.stringify(pol)).toContain("dateien.write");
    // Un Mitarbeiter, qui n'a pas `dateien.select`, ne lit pas l'archive.
    await q(kopf, `insert into public.dokumente_versionen (key, id, wurzel, version, daten_text)
                   values ($1, 'probe-recht', 'probe', 1, '{"id":"probe-recht"}')`, [KEY]);
    await als(kopf, MA, async () => {
      expect((await q(kopf, "select 1 from public.dokumente_versionen")).length).toBe(0);
    });
    await als(kopf, ADMIN, async () => {
      expect((await q(kopf, "select 1 from public.dokumente_versionen")).length).toBe(1);
    });
    await q(kopf, "delete from public.dokumente_versionen where id = 'probe-recht'");
  });

  it("les deux tables ont leur CLASSE et leur clé source — donc la Sicherung les prend", async () => {
    const k = await q(kopf, "select tabelle, klasse, quelle_key from public.tabellen_klassen where tabelle in ('dokumente_versionen','dokumente_auslagerung_laeufe') order by tabelle");
    expect(k).toEqual([
      { tabelle: "dokumente_auslagerung_laeufe", klasse: "betrieb", quelle_key: KEY },
      { tabelle: "dokumente_versionen", klasse: "betrieb", quelle_key: KEY },
    ]);
  });
});

describe("⑩ la Notbremse est entière, et ce n'est pas une suppression", () => {
  it("une écriture ENTIÈRE d'un client qui laisse tomber un id est toujours refusée", async () => {
    const ohne = JSON.stringify(WELT.filter((d) => d.id !== "a-v1"));
    await als(kopf, ADMIN, async () => {
      await expect(q(kopf, "update public.app_state set value = $2 where key = $1", [KEY, ohne]))
        .rejects.toThrow(/dokumente_schrumpfen_verboten/);
    });
    expect((await zeile(kopf)).value).toBe(TEXT);
  });

  it("la porte automatique sort UNE version dépassée, et la ligne du Papierkorb DIT que ce n'est pas une suppression", async () => {
    const korbVor = Number((await eins(kopf, "select count(*)::int as n from public.papierkorb")).n);
    const v = Number((await zeile(kopf)).version);
    const r = await als(kopf, ADMIN, async () =>
      (await eins(kopf, `select public.dokument_version_archivieren($1, 'a-v1', $2) as r`, [KEY, v])).r);
    expect(r.ok).toBe(true);
    expect(Number(r.version)).toBe(v + 1);
    const liste = JSON.parse((await zeile(kopf)).value);
    expect(liste.map((d) => d.id)).not.toContain("a-v1");
    expect(liste.length).toBe(WELT.length - 1);
    // Elle est dans l'archive, avec son texte — pas dans la corbeille.
    const a = await eins(kopf, "select daten_text, lauf from public.dokumente_versionen where key = $1 and id = 'a-v1'", [KEY]);
    expect(a.daten_text).toBe(JSON.stringify(WELT.find((x) => x.id === "a-v1")));
    expect(a.lauf).toBe("automatisch");
    // LE PAPIERKORB A FAIT SON TRAVAIL, et c'est bien ainsi : rien ne quitte
    // la clé en silence (EXT-21, la leçon des 127 documents du 28.10). Je ne
    // le désarme pas. Mais sa ligne DIT pourquoi elle est là, sinon la
    // corbeille se lirait comme « 880 documents supprimés ».
    expect(Number((await eins(kopf, "select count(*)::int as n from public.papierkorb")).n)).toBe(korbVor + 1);
    const korb = await eins(kopf, "select grund, quelle, eintrag_id from public.papierkorb where eintrag_id = 'a-v1' order by entfernt_am desc limit 1");
    expect(korb.grund).toContain("ins Archiv");
    expect(korb.grund).toContain("NICHT geloescht");
    expect(korb.quelle).toBe("schreiben");
    // …et la chaîne est toujours entière.
    const k = (await eins(kopf, `select public.dokumente_versionen_lesen('a', false) as r`)).r;
    expect(ketteVereinen([], k.kette).map((d) => d.version)).toEqual([1, 2, 3, 4, 5]);
  });

  it("⑪ elle refuse la version qui fait foi et toute version tenue, en NOMMANT le motif", async () => {
    const v = Number((await zeile(kopf)).version);
    const faelle = [["a-v5", "geltend"], ["b-v2", "unterschrift"], ["c-v1", "zustand:gesendet"], ["c-v2", "ausgabe"], ["d-v1", "unterschrift"]];
    for (const [id, grund] of faelle) {
      const r = await als(kopf, ADMIN, async () =>
        (await eins(kopf, `select public.dokument_version_archivieren($1, $2, $3) as r`, [KEY, id, v])).r);
      expect(r.ok, `${id} doit être refusée`).toBe(false);
      expect(r.grund).toBe("gehalten");
      expect(r.haltegrund, `motif de ${id}`).toBe(grund);
    }
    // Rien n'a bougé pendant ces cinq refus.
    expect(Number((await zeile(kopf)).version)).toBe(v);
    const r = await als(kopf, ADMIN, async () =>
      (await eins(kopf, `select public.dokument_version_archivieren($1, 'gibt-es-nicht', $2) as r`, [KEY, v])).r);
    expect(r.grund).toBe("fiche_fehlt");
  });
});

describe("⑫ aucun droit existant n'a changé", () => {
  it("les permissions de la base et du kopf sont la MÊME liste", async () => {
    const lesen = async (db) => q(db, "select rolle::text as rolle, permission from public.role_permissions order by rolle, permission");
    expect(await lesen(kopf)).toEqual(await lesen(basis));
  });

  it("le catalogue des droits est le même, et aucune policy existante n'a bougé", async () => {
    const katalog = async (db) => q(db, "select recht, art, gruppe, standard::text as standard, unentziehbar::text as unentziehbar from public.rechte_katalog order by recht");
    expect(await katalog(kopf)).toEqual(await katalog(basis));
    const policies = async (db) => q(db, "select tablename, policyname, qual, with_check from pg_policies where tablename <> 'dokumente_versionen' order by tablename, policyname");
    expect(await policies(kopf)).toEqual(await policies(basis));
  });
});
