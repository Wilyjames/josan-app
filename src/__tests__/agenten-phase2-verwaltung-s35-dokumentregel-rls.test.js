// ============================================================
//  S35, LE RÉSIDU (05.09.2026) — LA PORTE RÉSEAU DU RÉGIME DOCUMENTAIRE,
//  MESURÉE SUR UN VRAI POSTGRES.
//
//  CE QUE LE SCÉNARIO S35 DEMANDE (SZENARIEN-100-TERRAIN, « Dokumentpflicht ») :
//  la Verwaltung bascule le régime des documents (`dokumentRegel`) à 20 h 50,
//  l'Einsatzleitung essaie et se fait refuser. Le rendu du 04.09 laissait DEUX
//  points ouverts, et ce banc mesure le second (35.fix.json, `offen` ①) :
//  « app:stammdaten n'est pas fermé par RLS … un rôle qui déposerait le BLOB
//  entier par REST écrirait encore dokumentRegel. Fermer la clé demande une
//  migration (modèle n403 / state:personalakte) — hors de ce chantier, nommée
//  ici. » Elle est écrite : 20260905093000_s35_dokumentregel_serverseitig.sql.
//
//  POURQUOI CE BANC EXISTE, ET CE QU'IL NE PROUVE PAS. Il monte un VRAI
//  Postgres (PGlite, en mémoire, aucun accès à la production), applique la
//  migration TELLE QUELLE — son corps est lu dans `supabase/migrations/`, donc
//  si quelqu'un la change, ce banc suit — et INTERROGE la base, rôle par rôle.
//  Il ne dit PAS que la migration a été APPLIQUÉE à l'exploitation : un fichier
//  au dépôt n'est pas un droit en base (leçon n°367), et l'application reste un
//  geste de le propriétaire.
//
//  DOUBLE APPLICATION. C'est la règle de la maison depuis n°403 : une migration
//  se rejoue. Elle est donc passée DEUX fois, et l'état mesuré après la
//  seconde — c'est exactement ce qui avait attrapé, le 02.09, la Personalakte
//  qui se VIDAIT au second passage.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { DOKUMENTREGEL_ROLLEN, darfDokumentRegel } from "../lib/roles.js";

const MIG = path.resolve(process.cwd(), "supabase", "migrations");
const DATEI = "20260905093000_s35_dokumentregel_serverseitig.sql";
const sql = fs.readFileSync(path.join(MIG, DATEI), "utf8");

/** Profil de l'application → rôle serveur (traduction du 03.09,
 *  20260903031700_rolle_aus_drole_drei_profile). La liste de l'app et celle de
 *  la base doivent dire LA MÊME CHOSE : c'est ce que ce banc vérifie. */
const SERVERROLLE = {
  master: "administrator", chefin: "geschaeftsfuehrung",
  teamleiter: "teamleiter", verwaltung: "verwaltung",
};

let db;
const quote = (s) => "'" + String(s).replace(/'/g, "''") + "'";

/** Écrire `app:stammdaten` SOUS un rôle donné, comme le ferait un client REST.
 *  Rend `null` si l'écriture passe, le message du refus sinon. */
async function schreibeAls(rolle, blob) {
  await db.exec(`select set_config('josan.rolle', ${quote(rolle)}, false);`);
  // Le trigger laisse passer ce qui n'a AUCUN JWT (migrations, semis, fonctions
  // serveur). Un client en a toujours un : on le pose, même minimal.
  await db.exec(`select set_config('request.jwt.claims', ${quote(JSON.stringify({ rolle }))}, false);`);
  try {
    await db.query(
      `insert into public.app_state (key, value) values ('app:stammdaten', $1)
         on conflict (key) do update set value = excluded.value`,
      [JSON.stringify(blob)]);
    return null;
  } catch (e) { return String(e.message || e); }
}

const gelesen = async () => {
  const r = await db.query(`select value from public.app_state where key = 'app:stammdaten'`);
  return r.rows.length ? JSON.parse(r.rows[0].value) : null;
};

/** Poser un état de départ SANS client (le chemin des semis) : le trigger le
 *  laisse passer, et c'est ce qu'on veut pour construire le décor. */
async function setzeOhneClient(blob) {
  await db.exec(`select set_config('request.jwt.claims', '', false);`);
  await db.query(
    `insert into public.app_state (key, value) values ('app:stammdaten', $1)
       on conflict (key) do update set value = excluded.value`,
    [JSON.stringify(blob)]);
}

beforeAll(async () => {
  db = new PGlite();
  // Le décor minimal : la table du KV, celle des permissions, et les deux
  // lecteurs de JWT que `public.authorize` consulte (20260724160000). Ici le
  // « JWT » est un réglage de session — c'est le seul point feint du banc.
  await db.exec(`
    create schema if not exists public;
    -- Un PGlite nu n'a pas les roles de Supabase : les GRANT ... TO
    -- AUTHENTICATED de la migration tomberaient. On les cree vides — c'est le
    -- meme decor minimal que le banc RLS de la paie (n°370 / Q15).
    do $r$ begin
      if not exists (select 1 from pg_roles where rolname = 'authenticated')
        then create role authenticated; end if;
      if not exists (select 1 from pg_roles where rolname = 'service_role')
        then create role service_role; end if;
    end $r$;
    create table public.app_state (
      key text primary key, value text, updated_at timestamptz not null default now());
    create table public.role_permissions (
      rolle text not null, permission text not null,
      primary key (rolle, permission));
    create or replace function public.jwt_rolle() returns text
      language sql stable as $$ select coalesce(current_setting('josan.rolle', true), '') $$;
    create or replace function public.jwt_rollen() returns text[]
      language sql stable as $$ select array[coalesce(current_setting('josan.rolle', true), '')] $$;
    create or replace function public.authorize(p_permission text) returns boolean
      language sql stable as $$
        select exists (select 1 from public.role_permissions rp
          where rp.permission = p_permission
            and (rp.rolle::text = public.jwt_rolle()
              or rp.rolle::text = any (public.jwt_rollen()))) $$;
  `);
  // `security definer` / `set search_path` n'ont pas de sens sur un PGlite nu
  // (pas de rôle postgres séparé) ; le CORPS, lui, est celui du dépôt.
  const korpus = sql.replace(/security definer set search_path = public, pg_temp/g, "");
  await db.exec(korpus);           // 1re application
  await db.exec(korpus);           // 2e application — IDEMPOTENCE
}, 60000);

afterAll(async () => { if (db) await db.close(); });

// ------------------------------------------------------------
//  ① LA DOUBLE APPLICATION NE CASSE RIEN, ET NE DOUBLE RIEN.
// ------------------------------------------------------------
describe("① S35 · la migration se rejoue sans rien casser", () => {
  it("les quatre droits sont posés UNE fois, pas deux", async () => {
    const r = await db.query(`select rolle::text as rolle, count(*)::int as n
      from public.role_permissions where permission = 'dokumentregel.write'
      group by 1 order by 1`);
    expect(r.rows.map((x) => x.rolle))
      .toEqual(["administrator", "geschaeftsfuehrung", "teamleiter", "verwaltung"]);
    for (const x of r.rows) expect(x.n, x.rolle + " a deux lignes").toBe(1);
  });

  it("le trigger existe une SEULE fois sur app_state", async () => {
    const r = await db.query(`select tgname from pg_trigger
      where tgrelid = 'public.app_state'::regclass and not tgisinternal
      order by 1`);
    expect(r.rows.filter((x) => x.tgname === "trg_10_dokumentregel_wache")).toHaveLength(1);
  });
});

// ------------------------------------------------------------
//  ② LA LISTE DE LA BASE EST CELLE DE L'APPLICATION — mot pour mot.
//
//  C'est le garde-fou du n°389 : les deux profils perdus le 09.08 sont nés
//  d'un écart entre la matrice de l'app et celle du serveur, resté muet 25
//  jours. Ici les deux listes se lisent CÔTE À CÔTE, à la source.
// ------------------------------------------------------------
describe("② S35 · le serveur dit exactement ce que l'application dit", () => {
  it("les quatre profils de `DOKUMENTREGEL_ROLLEN` sont les quatre rôles de la migration", async () => {
    const r = await db.query(`select rolle::text as rolle from public.role_permissions
      where permission = 'dokumentregel.write' order by 1`);
    expect(DOKUMENTREGEL_ROLLEN.map((p) => SERVERROLLE[p]).sort())
      .toEqual(r.rows.map((x) => x.rolle));
    // …et l'Einsatzleitung n'y est pas : c'est le refus que S35 attend d'elle.
    expect(darfDokumentRegel("einsatzleiter")).toBe(false);
    expect(r.rows.some((x) => x.rolle === "einsatzleiter")).toBe(false);
  });
});

// ------------------------------------------------------------
//  ③ LE DÉPÔT DU BLOB ENTIER — la mesure du 04.09, refaite.
// ------------------------------------------------------------
describe("③ S35 · le blob déposé par le réseau ne bascule plus le régime", () => {
  it("l'Einsatzleitung ne peut PLUS écrire `dokumentRegel` par un dépôt de blob", async () => {
    await setzeOhneClient({ dokumentRegel: "nur_pflicht", loehne: {}, mitarbeiter: [] });
    const fehler = await schreibeAls("einsatzleiter",
      { dokumentRegel: "auch_fehlend", loehne: {}, mitarbeiter: [] });
    expect(fehler, "le régime a basculé sans droit — c'est la faille de S35").toBeTruthy();
    expect(fehler).toContain("Keine Berechtigung");
    // Et RIEN n'a bougé : un refus ne laisse pas une moitié d'écriture.
    expect((await gelesen()).dokumentRegel).toBe("nur_pflicht");
  });

  it("… et la Verwaltung, elle, bascule le régime — c'est son métier (S35, 20 h 50)", async () => {
    const fehler = await schreibeAls("verwaltung",
      { dokumentRegel: "auch_fehlend", loehne: {}, mitarbeiter: [] });
    expect(fehler).toBeNull();
    expect((await gelesen()).dokumentRegel).toBe("auch_fehlend");
    // Le retour aussi : « toute décision reste révisable » (règle du 04.09).
    expect(await schreibeAls("verwaltung",
      { dokumentRegel: "nur_pflicht", loehne: {}, mitarbeiter: [] })).toBeNull();
    expect((await gelesen()).dokumentRegel).toBe("nur_pflicht");
  });

  it("les trois autres profils du droit passent, et eux seuls", async () => {
    for (const p of DOKUMENTREGEL_ROLLEN) {
      const rolle = SERVERROLLE[p];
      expect(await schreibeAls(rolle,
        { dokumentRegel: "auch_fehlend", loehne: {}, mitarbeiter: [] }), rolle).toBeNull();
      expect(await schreibeAls(rolle,
        { dokumentRegel: "nur_pflicht", loehne: {}, mitarbeiter: [] }), rolle).toBeNull();
    }
    for (const rolle of ["einsatzleiter", "lohn", "kraftstoff", "mitarbeiter", "statistiker"]) {
      const f = await schreibeAls(rolle,
        { dokumentRegel: "auch_fehlend", loehne: {}, mitarbeiter: [] });
      expect(f, `« ${rolle} » a bascule le regime par le reseau`).toBeTruthy();
    }
  });
});

// ------------------------------------------------------------
//  ④ « UNE PANNE À LA PLACE D'UNE FAILLE » — CE QUE LA PORTE NE FERME PAS.
//
//  C'est la moitié la plus importante : fermer `app:stammdaten` en entier
//  casserait la cascade d'une Baustelle, la restauration d'une sauvegarde et
//  l'édition d'un salarié. Seul le CHAMP est gardé, et seulement quand il
//  CHANGE — ces trois bancs le prouvent depuis le rôle qui n'a AUCUN droit sur
//  le régime.
// ------------------------------------------------------------
describe("④ S35 · tout le reste du blob passe, pour tout le monde, comme avant", () => {
  it("un profil sans le droit écrit le blob tant qu'il ne touche pas au régime", async () => {
    await setzeOhneClient({ dokumentRegel: "nur_pflicht", loehne: { m1: 18 }, mitarbeiter: [] });
    const fehler = await schreibeAls("einsatzleiter",
      { dokumentRegel: "nur_pflicht", loehne: { m1: 19 }, mitarbeiter: [{ id: "m1" }] });
    expect(fehler, "le champ n'a pas bougé : rien à refuser").toBeNull();
    expect((await gelesen()).loehne.m1).toBe(19);
  });

  it("un blob SANS le champ, écrit par-dessus un blob qui n'en avait pas, passe", async () => {
    await setzeOhneClient({ loehne: {}, mitarbeiter: [] });
    expect(await schreibeAls("kraftstoff", { loehne: {}, mitarbeiter: [{ id: "m2" }] })).toBeNull();
  });

  it("…mais faire DISPARAÎTRE le champ est un changement, et il est refusé", async () => {
    await setzeOhneClient({ dokumentRegel: "auch_fehlend", loehne: {}, mitarbeiter: [] });
    const f = await schreibeAls("einsatzleiter", { loehne: {}, mitarbeiter: [] });
    expect(f, "effacer la règle en silence rendrait la garde inutile").toBeTruthy();
    expect((await gelesen()).dokumentRegel).toBe("auch_fehlend");
  });

  it("les AUTRES clés du KV ne sont pas jugées par cette porte", async () => {
    await db.exec(`select set_config('josan.rolle', 'einsatzleiter', false);`);
    await db.exec(`select set_config('request.jwt.claims', '{"rolle":"einsatzleiter"}', false);`);
    await db.query(`insert into public.app_state (key, value)
      values ('state:verwaltung', $1)
      on conflict (key) do update set value = excluded.value`,
    [JSON.stringify({ dokumentRegel: "auch_fehlend" })]);
    const r = await db.query(`select value from public.app_state where key = 'state:verwaltung'`);
    expect(JSON.parse(r.rows[0].value).dokumentRegel,
      "la porte du régime déborde sur une clé qui n'est pas la sienne").toBe("auch_fehlend");
  });

  it("un blob ILLISIBLE ne fait pas tomber une écriture légitime", async () => {
    await db.exec(`select set_config('request.jwt.claims', '', false);`);
    await db.query(`insert into public.app_state (key, value) values ('app:stammdaten', 'kaputt')
      on conflict (key) do update set value = excluded.value`);
    // Le régime d'un blob illisible est « aucun » : y ÉCRIRE un régime est donc
    // un changement, et il se refuse ; écrire un blob sans régime passe.
    expect(await schreibeAls("kraftstoff", { loehne: {} }), "le texte illisible fait tomber la porte")
      .toBeNull();
  });
});
