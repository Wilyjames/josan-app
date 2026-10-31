// ============================================================
//  K3-DOKUMENT-VERSIONEN · DOK-SCHLANK A — UNE FICHE QU'AUCUN OPÉRATEUR JSON
//  NE PEUT TOUCHER EST **NOMMÉE**, PAS SAUTÉE EN SILENCE ET PAS MORTELLE.
//
//  LE FAIT, MESURÉ. Sur une valeur dont le TEXTE porte `\u0000` n'importe où
//  dans un sous-arbre, TOUT opérateur json lève « unsupported Unicode escape
//  sequence » : `->`, `->>`, `json_object_keys`, `::jsonb` — et même
//  `->> 'id'`, dont la valeur extraite est pourtant propre. Postgres
//  dés-échappe la valeur entière, et un octet nul n'existe pas dans `text`.
//  Seuls `json_typeof` et `::text` survivent.
//
//  POURQUOI ÇA COMPTE. Sans garde, UNE SEULE fiche de ce genre dans
//  `state:dokumente` aurait fait mourir la vue d'avant, le passage ET la
//  porte du client — au milieu de la transaction, avec un message que
//  personne n'aurait relié à sa cause. La règle travaille donc en `json` et
//  classe la fiche sur son TEXTE avant de poser la main sur du json.
//
//  CE N'EST PAS UNE RÉPARATION, C'EST UN FILET, et je le dis : une telle
//  fiche ne peut pas entrer dans la clé par une écriture d'aujourd'hui.
//  `dokument_setzen` fait `p_dok::jsonb`, et un UPDATE de `app_state` passe
//  par `kv_aenderungen` (miroir trg_95) et le Papierkorb (trg_93), qui lisent
//  l'ancienne ET la nouvelle valeur en `jsonb` — tous lèvent. Cette écriture
//  refusée, je l'ai mesurée à part et elle est au RENDU : je n'en fais pas
//  une assertion, parce que l'échec se produit DANS LE MOTEUR et que PGlite
//  le signale aussi hors de la promesse — le coureur de bancs compte alors
//  une erreur non rattrapée, même sous try/catch. Un banc qui rougit pour la
//  façon dont son harnais rapporte une panne attendue ne mesure plus rien.
//
//  La fiche est donc POSÉE par un INSERT sur une ligne absente (aucun
//  déclencheur AFTER UPDATE/DELETE ne la lit alors) — c'est l'état dans
//  lequel un import ancien ou une écriture hors app l'aurait laissée — et on
//  mesure ce que MES portes en font. Base PGlite PROPRE, à elle seule.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

const KEY = "demo:state:dokumente";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];

// La fiche v1 porte `\u0000` ; la v2, propre, fait foi.
const WELT = [
  { id: "n-v1", wurzel: "n", vorgaenger: null, version: 1, modellVersion: 1, vorlage: "p",
    vorlageVersion: "1", zustand: "Entwurf", felder: { c: { wert: "Nullbyte \u0000 mitten im Text" } },
    tabellen: null, zuErgaenzen: null, verlauf: [] },
  { id: "n-v2", wurzel: "n", vorgaenger: "n-v1", version: 2, modellVersion: 1, vorlage: "p",
    vorlageVersion: "1", zustand: "Entwurf", felder: { a: { wert: "sauber" } },
    tabellen: null, zuErgaenzen: null, verlauf: [] },
];
const TEXT = JSON.stringify(WELT);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  // INSERT, pas UPDATE : voir l'en-tête.
  await q("insert into public.app_state (key, value, version) values ($1, $2, 1)", [KEY, TEXT]);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("DOK-SCHLANK A · l'illisible est nommé", () => {
  it("le texte porte bien l'échappée, et c'est elle qui est en cause", () => {
    expect(TEXT).toContain("\\u0000");
  });

  it("① le plan NE MEURT PAS : il nomme l'illisible et laisse l'autre tranquille", async () => {
    const p = await q(`select id, geltend, haltegrund from public.dokumente_vorversionen_plan_text($1)
                       order by haltegrund, id`, [TEXT]);
    expect(p.length).toBe(2);
    const bad = p.find((x) => x.haltegrund === "unlesbar");
    expect(bad, "l'illisible est nommée").toBeTruthy();
    expect(bad.id, "on ne peut même pas lire son id").toBe(null);
    // « je ne sais pas » ne doit JAMAIS se lire comme « elle peut partir ».
    expect(bad.geltend).toBe(false);
    expect(p.find((x) => x.id === "n-v2").haltegrund).toBe("geltend");
    // Et surtout : aucune fiche n'est tenue pour sortable ici.
    expect(p.filter((x) => x.haltegrund === null)).toEqual([]);
  });

  it("② la vue d'avant la COMPTE — Deploy le voit AVANT le passage, pas pendant", async () => {
    const v = (await eins(`select public.dokumente_vorversionen_vorschau($1) as r`, [KEY])).r;
    expect(Number(v.gesamt)).toBe(2);
    expect(Number(v.auslagerbar)).toBe(0);
    expect(Number(v.gehalten)).toBe(1);
    expect(v.haltegruende.unlesbar).toBe(1);
  });

  it("③ le passage REFUSE, en le disant, et ne change RIEN", async () => {
    const vor = await eins("select value, version from public.app_state where key = $1", [KEY]);
    const r = (await eins(`select public.dokumente_vorversionen_auslagern($1, 1, null, 'lauf-unlesbar') as r`, [KEY])).r;
    expect(r.ok).toBe(false);
    expect(r.grund).toBe("unlesbare_fiche");
    expect(Number(r.unlesbar)).toBe(1);
    expect(r.hinweis, "le refus dit la cause, pas seulement le nom").toContain("u0000");
    const nach = await eins("select value, version from public.app_state where key = $1", [KEY]);
    expect(nach.value, "la clé est intacte, à l'octet").toBe(vor.value);
    expect(Number(nach.version)).toBe(Number(vor.version));
    // Pas même une ligne de passage pour un passage qui n'a pas eu lieu.
    expect((await q("select 1 from public.dokumente_auslagerung_laeufe where lauf = 'lauf-unlesbar'")).length).toBe(0);
    expect(Number((await eins("select count(*)::int as n from public.dokumente_versionen")).n)).toBe(0);
  });

  it("④ la chaîne se lit quand même, en DISANT ce qui manque", async () => {
    const k = (await eins(`select public.dokumente_versionen_lesen('n', true) as r`)).r;
    expect(k.da).toBe(true);
    expect(Number(k.im_kv)).toBe(1);
    expect(Number(k.unlesbar)).toBe(1);
    expect(k.kette.length).toBe(1);
    expect(k.kette[0].id).toBe("n-v2");
    // Une chaîne qui meurt vaut moins qu'une chaîne qui dit « il en manque ».
  });

  it("⑤ une fiche propre dans la même clé reste traitable : l'illisible ne contamine pas tout", async () => {
    // La garde est à l'échelle de la CLÉ pour le passage (on ne peut pas
    // recoudre par id ce qu'on ne peut pas lire), mais la RÈGLE, elle, juge
    // bien chaque fiche propre : v2 est reconnue comme la fassung qui fait foi.
    const p = await q(`select id, haltegrund from public.dokumente_vorversionen_plan($1) where id is not null`, [KEY]);
    expect(p).toEqual([{ id: "n-v2", haltegrund: "geltend" }]);
  });
});
