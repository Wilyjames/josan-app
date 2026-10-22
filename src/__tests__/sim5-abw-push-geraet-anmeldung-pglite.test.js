// ============================================================
//  ABW-PUSH-GERAET-ANMELDUNG-01 — « ACCEPTER DOIT SUFFIRE » : L'ESSAI PART À
//  L'INSTANT, ET IL DIT CE QU'IL A FAIT.
//
//  Famille A19, maillon 4 et dernier. Mission X05 MISSING REASON.
//  Correctif : supabase/migrations/20261022224000_sim5_push_probe_geht_sofort.sql
//  (ÉCRITE, JAMAIS APPLIQUÉE). Aucun droit touché.
//
//  CE QUE LE CAHIER DEMANDE, et ce que la mesure a trouvé de chaque point :
//
//  ① « l'appareil s'enregistre côté serveur sous le compte » — TENU. Le geste
//     explicite (`subscribeToPush`) passe `einwilligung: true`, et
//     `push_geraet_eintragen` nomme ses cinq issues ('aktiv', 'eingetragen',
//     'uebernommen', 'frei', 'abgelehnt'). Rien à corriger ici.
//
//  ② « un envoi d'essai PART AUSSITÔT et arrive » — ✗ IL NE PARTAIT PAS.
//     `push_probe_anfordern` insérait une ligne et rendait « ok: true ». La
//     livraison attendait le prochain tic de pg_cron. Or la carte promet à
//     l'écran « sie kommt in spätestens einer Minute » (PushOptIn.jsx:63) et
//     « du wirst SOFORT informiert » (l.77) — et le staging mesurait des
//     passes de 6 à 87 s avec 34 « job startup timeout » (`ade37d826`). Deux
//     promesses chiffrées que la chaîne ne tenait pas.
//     ⚠ ET L'EXEMPTION EXISTAIT DÉJÀ : `push_uhr_ticken(p_probe := true)`
//     saute la garde des 55 secondes (l.79), le contrôle « horloge éteinte »
//     (l.40) et — depuis `20261022221000` — mon verrou consultatif. Elle a été
//     écrite pour exactement ce bouton. Le bouton ne l'appelait pas.
//     C'est le bouton dont la carte dit elle-même qu'il est « la preuve que la
//     personne peut se donner elle-même » : une preuve qui met une minute et
//     demie n'en est pas une.
//
//  ③ « un appareil muet est marqué sans bloquer les autres » — TENU, et je le
//     dis plutôt que de le compter comme un défaut : `push-dispatch/index.ts`
//     classe CHAQUE abonnement séparément (ok / tot / abgelehnt / rest, l.241),
//     supprime les morts (l.259), marque les refusés (l.264) et LÈVE la marque
//     de ceux qui ont reçu (l.268) — `for (const id of servies) refusees.delete(id)`
//     protège même un appareil servi ailleurs. Rien à corriger.
//
//  ④ « l'écran le dit en cinq langues » — TENU pour ce que la carte dit déjà :
//     les huit chaînes de `PushOptIn.jsx` sont traduites dans les CINQ langues
//     (fr, en, tr, pl, ro). Mesuré.
//
//  ⑤ « un refus ou un blocage Chrome/APK est nommé AVEC LE GESTE pour le
//     lever » — ✗ PAS POUR LES NOTIFICATIONS, alors que la maison sait le
//     faire. Elle a, traduit en cinq langues et sur TROIS plateformes, le
//     motif exact pour la caméra et le micro (`kamera.js:28-31`) : bureau
//     (« l'icône dans la barre d'adresse »), Android (« Chrome ⋮ →
//     Einstellungen → Website-Einstellungen → … → Zulassen », et le repli
//     « Android-Einstellungen → Apps → Chrome → Berechtigungen ») et iOS
//     (« iPhone-Einstellungen → Safari → … »). La carte push n'a qu'UNE ligne
//     sans plateforme ni chemin. → `BLANC-O4-PUSH-05`, avec les textes prêts.
//
//  CE BANC TIENT LE MAILLON ②, qui est dans la base. Le ⑤ est de l'écran et
//  demande les cinq langues : je ne les invente pas (voir le fix §5).
//
//  Décor et chargement des migrations : le modèle de la maison. Joué seul.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";

const ROOT = process.cwd();
const MIG = path.join(ROOT, "supabase", "migrations");
const URL_OK = "https://bancpushabcdefghijkl.supabase.co/functions/v1/push-dispatch";

const DECOR = `
  create schema if not exists extensions;
  create extension if not exists pgcrypto schema extensions;
  create schema if not exists vault;
  create table vault.secrets (id uuid primary key default gen_random_uuid(), name text unique,
    description text, secret text not null, created_at timestamptz default now());
  create view vault.decrypted_secrets as select id, name, description, secret as decrypted_secret from vault.secrets;
  create function vault.create_secret(new_secret text, new_name text default null,
    new_description text default '', new_key_id uuid default null) returns uuid language sql as $$
    insert into vault.secrets (name, description, secret) values (new_name, new_description, new_secret) returning id $$;
  create schema if not exists cron;
  create table cron.job (jobid bigserial primary key, jobname text unique, schedule text, command text, active boolean default true);
  create table cron.job_run_details (runid bigserial primary key, end_time timestamptz);
  create function cron.schedule(job_name text, schedule text, command text) returns bigint language sql as $$
    insert into cron.job (jobname, schedule, command) values (job_name, schedule, command)
    on conflict (jobname) do update set schedule = excluded.schedule, command = excluded.command
    returning jobid $$;
  create schema if not exists net;
  create table net.aufrufe (id bigserial primary key, url text, body jsonb, headers jsonb, timeout int);
  create table net._http_response (id bigint primary key, status_code int, timed_out boolean, error_msg text);
  create function net.http_post(url text, body jsonb default '{}', params jsonb default '{}',
    headers jsonb default '{}', timeout_milliseconds int default 5000) returns bigint language sql as $$
    insert into net.aufrufe (url, body, headers, timeout) values (url, body, headers, timeout_milliseconds) returning id $$;
  create schema if not exists supabase_migrations;
  create table supabase_migrations.schema_migrations (version text primary key, statements text[], name text);
`;
const ohneSupabaseExtension = (sql) =>
  sql.replace(/^create extension if not exists pg_(cron|net)\b[^;]*;$/gim, "-- (banc) extension retiree");
const VORHER = { "20260912160000_ln_und_rechnungen_prozesstabellen.sql": "20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql" };

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const un = async (sql, p) => (await q(sql, p))[0];

const MA = "00000000-0000-4000-8000-0000000000e1";
const SANS = "00000000-0000-4000-8000-0000000000e2";   // un compte sans appareil
const ENDPOINT = "https://fcm.googleapis.com/fcm/send/banc-geraet-anmeldung-0001";

const als = async (sub) =>
  db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub, role: "authenticated" })]);
/** Le bouton « Testbenachrichtigung senden », tel que la carte l'appelle. */
const essai = async (endpoint = ENDPOINT) =>
  (await un("select public.push_probe_anfordern($1, $2, $3) as r",
    [endpoint, "Josan Cockpit", "Push funktioniert auf diesem Gerät."])).r;
const appels = async () => Number((await un("select count(*) as c from net.aufrufe")).c);

/** L'horloge prête : allumée, adressée, avec son secret. La FORME de l'adresse
 *  est contrainte par la maison (vingt caractères de sous-domaine) — le banc
 *  s'y conforme au lieu d'inventer une URL que la contrainte refuserait. */
const horlogePrete = async () => {
  const g = await un("select count(*)::int c from vault.secrets where name = 'push_dispatch_secret'");
  if (g.c === 0) await db.query("select vault.create_secret($1, $2)", ["s3cret-de-banc", "push_dispatch_secret"]);
  await db.exec(`update public.push_uhr
     set aktiv = true, dispatch_url = '${URL_OK}',
         letzter_erfolg = now(), letzter_aufruf = null, letzte_anfrage = null where id = 1`);
};

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const dateien = fs.readdirSync(MIG).filter((f) => f.endsWith(".sql")).sort()
    .filter((f) => !Object.values(VORHER).includes(f))
    .flatMap((f) => (VORHER[f] ? [VORHER[f], f] : [f]));
  for (const f of dateien) {
    try { await db.exec(ohneSupabaseExtension(fs.readFileSync(path.join(MIG, f), "utf8"))); }
    catch (e) { throw new Error(`${f} : ${String(e.message || e).split("\n")[0]}`, { cause: e }); }
  }
  await db.exec("set timezone to 'UTC'");
  await db.exec(`
    insert into auth.users (id, email) values ('${MA}', 'geraet@beispiel.de'), ('${SANS}', 'sans@beispiel.de');
    insert into public.profiles (id, email, role, aktiv) values
      ('${MA}', 'geraet@beispiel.de', 'mitarbeiter', true),
      ('${SANS}', 'sans@beispiel.de', 'mitarbeiter', true);
    insert into public.push_subscriptions (profile_id, endpoint, keys, zuletzt_bestaetigt_am)
      values ('${MA}', '${ENDPOINT}', '{"p256dh":"x","auth":"y"}', now());
  `);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("ABW-PUSH-GERAET-ANMELDUNG-01 · l'essai part à l'instant", () => {
  it("① l'exemption de sonde existait déjà dans la maison — trois gardes qu'elle saute", () => {
    const src = fs.readFileSync(path.join(MIG, "20260925090000_push_kette_zustellung.sql"), "utf8");
    const corps = src.slice(src.indexOf("create or replace function public.push_uhr_ticken"));
    // l'horloge éteinte, et la garde des 55 secondes : deux exemptions écrites
    // AVANT ce lot, par la maison, pour un bouton qui ne s'en servait pas.
    expect(corps, "l'horloge éteinte ne retient pas la sonde").toMatch(/if not u\.aktiv and not p_probe then/);
    expect(corps, "la garde des 55 secondes non plus").toMatch(/if not p_probe and u\.letzter_aufruf is not null/);
    // et la troisième est la mienne, du maillon 1.
    const garde = fs.readFileSync(path.join(MIG, "20261022221000_sim5_push_uhr_ticken_ohne_stau.sql"), "utf8");
    expect(garde, "le verrou consultatif exempte la sonde aussi").toMatch(/if not p_probe\s*\n\s*and not pg_catalog\.pg_try_advisory_xact_lock/);
  });

  it("② l'essai SORT dans le même appel — et il le dit", async () => {
    await als(MA);
    await horlogePrete();
    await db.exec("delete from net.aufrufe");
    const avant = await appels();
    const r = await essai();
    expect(r.ok, "l'essai est accepté").toBe(true);
    expect(r.id, "et il porte l'id de sa ligne").toBeTruthy();
    // LE POINT : un appel sortant, DANS LE MÊME APPEL. Avant ce lot, zéro.
    expect(await appels() - avant, "un appel sortant, tout de suite").toBe(1);
    const a = await un("select url, timeout from net.aufrufe order by id desc limit 1");
    expect(a.url, "vers l'adresse de la chaîne").toBe(URL_OK);
    // ET LE RETOUR NE PROMET PLUS PLUS QU'IL NE SAIT : `tic` dit le verdict.
    expect(r.tic, "le verdict du tic est rendu").toBeTruthy();
    expect(String(r.tic), "et ce n'est pas un échec").not.toMatch(/^fehler/);
  });

  it("③ la ligne de l'essai est bien là, et elle ne vise QUE cet appareil", async () => {
    const abo = await un("select id from public.push_subscriptions where endpoint = $1", [ENDPOINT]);
    const n = await un(`select typ, prioritaet::text as prio, empfaenger_id, ziel, titel
                          from public.notifications where typ = 'push_probe'
                         order by created_at desc limit 1`);
    expect(n.typ).toBe("push_probe");
    expect(n.empfaenger_id, "pour ce compte").toBe(MA);
    expect(n.ziel.nur_abo, "et pour CET abonnement seul").toBe(abo.id);
  });

  it("④ la cadence tient : un essai par minute, donc ce chemin ne martèle pas", async () => {
    await als(MA);
    const avant = await appels();
    const r = await essai();
    expect(r.ok, "le second essai est refusé").toBe(false);
    expect(r.grund, "et il dit pourquoi").toBe("zu_oft");
    // un refus ne sort pas : le répartiteur n'est pas appelé pour rien.
    expect(await appels() - avant, "aucun appel sortant").toBe(0);
  });

  it("⑤ sans appareil, l'essai est refusé par son nom — et rien ne sort", async () => {
    await als(SANS);
    const avant = await appels();
    const r = await essai();
    expect(r.ok).toBe(false);
    expect(r.grund, "le motif est nommé").toBe("kein_abo");
    expect(await appels() - avant, "aucun appel").toBe(0);
    expect(await un("select count(*) as c from public.notifications where empfaenger_id = $1", [SANS])
      .then((x) => Number(x.c)), "et aucune ligne écrite").toBe(0);
  });

  it("⑥ si le tic ÉCHOUE, la ligne SURVIT et le motif est rendu", async () => {
    // Le tic sort de la base : il peut échouer. La ligne doit survivre, sinon
    // un essai raté ferait disparaître l'essai lui-même — et le prochain tic
    // du cron n'aurait plus rien à livrer.
    await db.exec(`delete from public.notifications where typ = 'push_probe'`);
    await db.exec(`create or replace function net.http_post(url text, body jsonb default '{}',
        params jsonb default '{}', headers jsonb default '{}', timeout_milliseconds int default 5000)
      returns bigint language plpgsql as $$ begin
        raise exception 'banc: la passerelle est muette' using errcode = '58000'; end $$`);
    await als(MA);
    await db.exec("update public.push_uhr set letzte_anfrage = null, letzter_aufruf = null where id = 1");
    const r = await essai();
    expect(r.ok, "l'essai est quand même pris").toBe(true);
    expect(String(r.tic), "et le motif de l'échec est rendu").toMatch(/^fehler: /);
    expect(String(r.tic), "avec le texte de la base, pas un mot vague").toContain("muette");
    // LA LIGNE SURVIT : c'est tout l'objet du bloc à exception.
    expect(Number((await un(`select count(*) as c from public.notifications
                               where typ = 'push_probe' and empfaenger_id = $1`, [MA])).c),
      "la ligne de l'essai est toujours là").toBe(1);
    // on rend la passerelle du décor, pour ne pas léguer la panne aux voisines.
    await db.exec(`create or replace function net.http_post(url text, body jsonb default '{}',
        params jsonb default '{}', headers jsonb default '{}', timeout_milliseconds int default 5000)
      returns bigint language sql as $$
        insert into net.aufrufe (url, body, headers, timeout)
        values (url, body, headers, timeout_milliseconds) returning id $$`);
  });
});

describe("ABW-PUSH-GERAET-ANMELDUNG-01 · ce qui était déjà tenu, et que je ne compte pas pour un défaut", () => {
  it("⑦ l'inscription nomme ses cinq issues, et le geste explicite consent", () => {
    const src = fs.readFileSync(path.join(MIG, "20260925090000_push_kette_zustellung.sql"), "utf8");
    const corps = src.slice(src.indexOf("create or replace function public.push_geraet_eintragen"),
      src.indexOf("create or replace function public.push_geraet_austragen"));
    for (const issue of ["'abgelehnt'", "'aktiv'", "'frei'", "'eingetragen'", "'uebernommen'"])
      expect(corps, `l'issue ${issue} est nommée`).toContain(issue);
    // et les quatre refus durs portent un code, pas un silence.
    expect(corps, "non connecté").toMatch(/nicht angemeldet.*28000/s);
    expect(corps, "profil inactif").toMatch(/kein aktives Profil.*42501/s);
    expect(corps, "service push inconnu").toMatch(/unbekannter Push-Dienst.*22023/s);
    expect(corps, "clés invalides").toMatch(/Schlüssel ungültig.*22023/s);

    // le geste EXPLICITE de la carte consent : accepter suffit, il n'y a pas
    // de second geste à trouver.
    // le geste EXPLICITE part de `push.js` et consent dans `repository.js` :
    // `subscribeToPush` appelle `savePushSubscription`, qui pose
    // `einwilligung: true`. Il n'y a donc PAS de second geste a trouver —
    // accepter suffit, et c'est la moitie du cahier qui etait deja tenue.
    const push = fs.readFileSync(path.join(ROOT, "src", "modules", "notifications", "push.js"), "utf8");
    const geste = push.slice(push.indexOf("export async function subscribeToPush"));
    expect(geste, "le geste demande la permission").toContain("Notification.requestPermission()");
    expect(geste, "un refus du navigateur est NOMME").toMatch(/grund: "verweigert"/);
    expect(geste, "puis il inscrit par la porte serveur").toContain("savePushSubscription");
    const repo = fs.readFileSync(path.join(ROOT, "src", "modules", "notifications", "repository.js"), "utf8");
    expect(repo, "et c'est la que le consentement est pose").toMatch(
      /savePushSubscription\(sub, userAgent\)[\s\S]{0,200}einwilligung: true/);
  });

  it("⑧ un appareil muet est marqué sans bloquer les autres — déjà tenu par le Worker", () => {
    const w = fs.readFileSync(path.join(ROOT, "supabase", "functions", "push-dispatch", "index.ts"), "utf8");
    // chaque abonnement est classé SÉPARÉMENT : un mort n'emporte pas ses voisins.
    expect(w, "quatre classes par abonnement").toMatch(/klasse === "ok"[\s\S]{0,220}"tot"[\s\S]{0,220}"abgelehnt"/);
    expect(w, "les morts partent").toMatch(/from\("push_subscriptions"\)\.delete\(\)\.in\("id", \[\.\.\.tote\]\)/);
    expect(w, "les refusés sont marqués").toMatch(/abgelehnt_am: new Date\(\)\.toISOString\(\)/);
    expect(w, "et la marque se LÈVE pour qui a reçu").toMatch(/abgelehnt_am: null[\s\S]{0,120}servies/);
    // un appareil servi ailleurs n'est pas marqué refusé pour autant.
    expect(w, "servi quelque part = pas refusé").toContain("for (const id of servies) refusees.delete(id)");
  });

  it("⑨ l'écran dit déjà ses huit phrases dans les CINQ langues", async () => {
    const A = (await import("../i18n.auto.js")).default;
    const L = Object.keys(A);
    expect(L.sort(), "fr, en, tr, pl, ro").toEqual(["en", "fr", "pl", "ro", "tr"]);
    const phrases = [
      "Testbenachrichtigung angefordert — sie kommt in spätestens einer Minute.",
      "Push-Benachrichtigungen sind aktiv — du wirst sofort informiert, wenn sich dein Plan ändert.",
      "Vom Browser blockiert — bitte Benachrichtigungen in den Browser-Einstellungen erlauben.",
      "Zu viele Versuche — bitte einen Moment warten und erneut versuchen.",
      "Aktivierung fehlgeschlagen",
      "Testbenachrichtigung senden",
      "Benachrichtigungen aktivieren",
      "Benachrichtigungen aktiviert ✓",
    ];
    for (const p of phrases)
      expect(L.filter((l) => !A[l] || !A[l][p]), `« ${p.slice(0, 44)}… » manque en`).toEqual([]);
  });

  it("⑩ mais le GESTE pour lever un blocage n'existe que pour la caméra et le micro", () => {
    // La maison SAIT nommer un blocage de site avec son chemin, sur trois
    // plateformes et en cinq langues — elle le fait pour la caméra et le
    // micro, et PAS pour les notifications. C'est BLANC-O4-PUSH-05 : le banc
    // fige l'écart pour qu'il se voie, et le fix §5 porte les textes prêts.
    const k = fs.readFileSync(path.join(ROOT, "src", "modules", "material", "kamera.js"), "utf8");
    expect(k, "bureau : l'icône de la barre d'adresse").toContain("Adressleiste auf das Symbol");
    expect(k, "Android/Chrome : le chemin complet").toContain("Chrome öffnen, ⋮ → Einstellungen → Website-Einstellungen");
    expect(k, "et le repli quand Chrome lui-même n'a pas le droit").toContain("Android-Einstellungen → Apps → Chrome → Berechtigungen");
    expect(k, "iOS : Safari").toContain("iPhone-Einstellungen → Safari");

    const carte = fs.readFileSync(path.join(ROOT, "src", "modules", "notifications", "components", "PushOptIn.jsx"), "utf8");
    expect(carte, "la carte push n'a aucun chemin Chrome").not.toContain("Website-Einstellungen");
    expect(carte, "ni de variante Android").not.toMatch(/verweigert_android/);
    expect(carte, "ni de variante iOS").not.toMatch(/verweigert_ios/);
  });
});
