// =============================================================================
// supabase/nur-produktion/20261027_pins_entfernen.mjs — les PIN quittent le serveur
// =============================================================================
// UNE CORRECTION DE DONNÉES, PAS UNE MIGRATION. Décision du Inhaber (27.10.2026,
// Release 3.2 ; confirmée 03.11.2026 : « PIN = retirer + masquer ») : la
// connexion PIN est morte (Login.onDispo / onMA refusent, src/legacy/App.jsx ;
// aucun code client ne lit `pin` ni `dispoPin`), les PIN n'ont plus de raison
// d'être stockés. EXÉCUTÉ PAR LE DEPLOY-AGENT / L'INHABER SEUL.
//
// MIS À JOUR PAR LE LOT S2 (03.11.2026) — le script n'avait jamais tourné :
//  · il posait une SAUVEGARDE EN CLAIR (s0x_sicherung._backup_pins_20261027 :
//    art, ref, wert) — une nouvelle table de PIN lisibles. RETIRÉE : la
//    preuve est un COMPTE avant / après par catégorie, journalisé (nombres
//    seulement). Il n'y a donc PLUS DE RETOUR : un PIN retiré ne revient pas
//    (la porte PIN est morte ; c'est le but). Si une ancienne sauvegarde
//    _backup_pins_20261027 existe, elle est SUPPRIMÉE dans le même bloc.
//  · il ignorait le miroir kv_zeilen (schluessel 'app:stammdaten', une ligne
//    par fiche, 46 PIN en Prod au 03.11) : la nouvelle version de la clé le
//    réécrit par trg_97_u1_kv_zeilen_blob ; ce qui y resterait est retiré
//    directement, puis tout est recompté.
//  · PRÉCONDITION : la migration 20261103180300_s2_pin_maskieren.sql est
//    posée (trigger trg_00_geheim_maskieren sur event_log). Sans elle, vider
//    mitarbeiter.pin ferait écrire l'ANCIEN PIN au journal par audit_zeile.
//    Absente → rien n'est écrit.
//
// CE QUI EST RETIRÉ (le Demo — clés demo:* et demoData.js — n'est pas touché) :
//   app:stammdaten.dispoPin                 la clé disparaît
//   app:stammdaten.rollen{rôle: PIN}        chaque PIN devient "" (= rôle sans PIN)
//   app:stammdaten.mitarbeiter[].pin        le champ disparaît
//   public.kv_zeilen (app:stammdaten).pin   le champ disparaît (miroir)
//   public.mitarbeiter.pin                  null (mode tables)
//
// L'ORDRE :
//  ① trockenlauf : un NOMBRE par catégorie, jamais une valeur ;
//  ② `--ja --erwartet <n>` : n = le total du trockenlauf ; si la base a bougé,
//     rien n'est écrit ;
//  ③ un bloc SQL atomique : précondition, table, clé (nouvelle version),
//     miroir ; chaque nombre est revérifié (il en reste un → tout est annulé) ;
//     une ligne de journal (nombres seulement).
//
//   node supabase/nur-produktion/20261027_pins_entfernen.mjs --ref <ref>                      trockenlauf
//   node supabase/nur-produktion/20261027_pins_entfernen.mjs --ref <ref> --ja --erwartet <n>  écrire
// Aucune valeur de PIN n'est lue hors SQL ni imprimée ; le jeton
// (SUPABASE_ACCESS_TOKEN) ne s'imprime jamais.
// Banc : src/__tests__/w4/pins-entfernen-pglite.test.js
// =============================================================================
import process from "node:process";

const PRODUKTION = "uvtruhrykxkvjutbzkup";
const STAGING = "sbiwnyrmfroabvnbjslj";

export const SCHLUESSEL = "app:stammdaten";
export const ALTE_SICHERUNG = "s0x_sicherung._backup_pins_20261027";
export const MASKE_TRIGGER = "trg_00_geheim_maskieren";
export const KATEGORIEN = ["dispoPin", "rolle", "fiche_kv", "kv_zeile", "fiche_tabelle"];
export const GRUND = "Inhaber 27.10.2026 / 03.11.2026 : PIN-Anmeldung abgeschaltet, PINs vom Server entfernt (dispoPin, Rollen-PINs, Fichen-PINs, kv_zeilen, mitarbeiter.pin). Keine Sicherung (nur Zahlen).";

const lit = (s) => "'" + String(s).replace(/'/g, "''") + "'";

/** Ce qui porte un PIN : une ligne par PIN (art, ref). Lecture seule ; la
 *  valeur n'est jamais sélectionnée. */
export const PINS_CTE = `
  sd as (select a.value::jsonb v from public.app_state a where a.key = ${lit(SCHLUESSEL)}),
  pins as (
    select 'dispoPin'::text art, ''::text ref from sd
     where nullif(sd.v ->> 'dispoPin', '') is not null
    union all
    select 'rolle', r.key from sd, jsonb_each(case when jsonb_typeof(sd.v -> 'rollen') = 'object' then sd.v -> 'rollen' else '{}' end) r
     where nullif(r.value #>> '{}', '') is not null
    union all
    select 'fiche_kv', coalesce(nullif(e.x ->> 'id', ''), '#' || (e.n - 1))
      from sd, jsonb_array_elements(case when jsonb_typeof(sd.v -> 'mitarbeiter') = 'array' then sd.v -> 'mitarbeiter' else '[]' end)
           with ordinality e(x, n)
     where jsonb_typeof(e.x) = 'object' and nullif(e.x ->> 'pin', '') is not null
    union all
    select 'kv_zeile', z.eintrag_id from public.kv_zeilen z
     where z.schluessel = ${lit(SCHLUESSEL)} and jsonb_typeof(z.daten) = 'object' and nullif(z.daten ->> 'pin', '') is not null
    union all
    select 'fiche_tabelle', m.id::text from public.mitarbeiter m where nullif(m.pin, '') is not null)`;

export function trockenSql() {
  return `with ${PINS_CTE}
  select k.art, coalesce(c.n, 0)::int n,
         exists (select 1 from pg_trigger t where t.tgrelid = 'public.event_log'::regclass and t.tgname = ${lit(MASKE_TRIGGER)}) as maske,
         (to_regclass(${lit(ALTE_SICHERUNG)}) is not null) as alte_sicherung
    from (values ${KATEGORIEN.map((k) => `(${lit(k)})`).join(", ")}) k(art)
    left join (select art, count(*) n from pins group by art) c on c.art = k.art
   order by k.art`;
}

export function anwendenSql({ erwartet, akteur = "Deploy-Agent (PINs entfernen)" }) {
  if (!Number.isInteger(erwartet) || erwartet < 0) throw new Error("erwartet : nombre entier attendu");
  return `do $pe$
declare v_n int; v_tab int; v_rest int; v_v jsonb; v_neu jsonb; v_vor jsonb; v_alt boolean;
begin
  if not exists (select 1 from pg_trigger t where t.tgrelid = 'public.event_log'::regclass and t.tgname = ${lit(MASKE_TRIGGER)}) then
    raise exception 'PINs : trigger ${MASKE_TRIGGER} absent (migration 20261103180300 non posée) — rien n''est écrit';
  end if;
  lock table public.app_state in share row exclusive mode;
  lock table public.mitarbeiter in share row exclusive mode;
  lock table public.kv_zeilen in share row exclusive mode;
  with ${PINS_CTE}
  -- les nombres portent le préfixe n_ : une clé « dispoPin » serait masquée par le journal
  select coalesce(jsonb_object_agg('n_' || art, n), '{}'), coalesce(sum(n), 0)::int into v_vor, v_n
    from (select art, count(*) n from pins group by art) x;
  if v_n <> ${erwartet} then
    raise exception 'PINs : % PIN(s) en base, le trockenlauf en comptait ${erwartet} — rien n''est écrit', v_n;
  end if;
  if v_n = 0 and to_regclass(${lit(ALTE_SICHERUNG)}) is null then
    raise notice 'PINs : aucun PIN — rien à faire';
    return;
  end if;

  -- ① la table (mode tables) ; audit_zeile journalise, trg_00_geheim_maskieren masque
  update public.mitarbeiter set pin = null where nullif(pin, '') is not null;
  get diagnostics v_tab = row_count;
  if v_tab <> coalesce((v_vor ->> 'n_fiche_tabelle')::int, 0) then
    raise exception 'PINs : % fiche(s) de table vidée(s) au lieu de % — annulé', v_tab, coalesce((v_vor ->> 'n_fiche_tabelle')::int, 0);
  end if;

  -- ② la clé : sans dispoPin, rollen à "", fiches sans pin ; une version de plus
  select a.value::jsonb into v_v from public.app_state a where a.key = ${lit(SCHLUESSEL)};
  if v_v is not null and (coalesce((v_vor ->> 'n_dispoPin')::int, 0) + coalesce((v_vor ->> 'n_rolle')::int, 0)
                          + coalesce((v_vor ->> 'n_fiche_kv')::int, 0)) > 0 then
    v_neu := v_v - 'dispoPin';
    if jsonb_typeof(v_v -> 'rollen') = 'object' then
      v_neu := jsonb_set(v_neu, '{rollen}', coalesce((select jsonb_object_agg(r.key, '') from jsonb_each(v_v -> 'rollen') r), '{}'));
    end if;
    if jsonb_typeof(v_v -> 'mitarbeiter') = 'array' then
      v_neu := jsonb_set(v_neu, '{mitarbeiter}', coalesce((select jsonb_agg(case when jsonb_typeof(x) = 'object' then x - 'pin' else x end order by n)
                                                             from jsonb_array_elements(v_v -> 'mitarbeiter') with ordinality t(x, n)), '[]'));
    end if;
    update public.app_state set value = v_neu::text, version = coalesce(version, 0) + 1, updated_at = now()
     where key = ${lit(SCHLUESSEL)};
  end if;

  -- ③ le miroir : ce que trg_97_u1_kv_zeilen_blob n'aurait pas réécrit
  update public.kv_zeilen set daten = daten - 'pin'
   where schluessel = ${lit(SCHLUESSEL)} and jsonb_typeof(daten) = 'object' and daten ? 'pin';

  with ${PINS_CTE} select count(*) into v_rest from pins;
  if v_rest > 0 then
    raise exception 'PINs : il en reste % après l''écriture — annulé', v_rest;
  end if;

  -- ④ une ancienne sauvegarde en clair (jamais posée en Prod au 03.11) disparaît
  v_alt := to_regclass(${lit(ALTE_SICHERUNG)}) is not null;
  if v_alt then
    execute 'drop table ${ALTE_SICHERUNG}';
  end if;

  insert into public.event_log (am, typ, domaene, aktion, akteur_name, grund, payload, demo, quelle_key)
  values (now(), 'sicherung.pins_entfernt', 'rechte', 'pins_entfernt', ${lit(akteur)}, ${lit(GRUND)},
          jsonb_build_object('vorher', v_vor, 'gesamt', v_n, 'nachher', 0, 'sicherung', 'keine (nur Zahlen)',
                             'alte_sicherung_geloescht', v_alt,
                             'skript', 'supabase/nur-produktion/20261027_pins_entfernen.mjs'),
          false, 'r32_pins_entfernen');
  raise notice 'PINs : % retiré(s)', v_n;
end $pe$;`;
}

async function sql(ref, query) {
  const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.SUPABASE_ACCESS_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
    signal: AbortSignal.timeout(300_000),
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`API ${r.status} : ${t.slice(0, 400)}`);
  return JSON.parse(t);
}

async function main() {
  const argv = process.argv.slice(2);
  const i = argv.indexOf("--ref");
  const ref = i >= 0 ? argv[i + 1] : null;
  if (argv.includes("--rollback")) {
    console.error("Kein Rückweg : die PINs werden ohne Sicherung entfernt (Entscheid Inhaber 03.11.2026, Lot S2).");
    process.exit(2);
  }
  if (![PRODUKTION, STAGING].includes(ref)) {
    console.error("--ref <référence du projet> obligatoire (staging ou production, en toutes lettres).");
    process.exit(2);
  }
  if (!process.env.SUPABASE_ACCESS_TOKEN) { console.error("SUPABASE_ACCESS_TOKEN fehlt."); process.exit(2); }
  const zeilen = await sql(ref, trockenSql());
  const maske = zeilen.some((z) => z.maske);
  console.log(`Trockenlauf ${ref === PRODUKTION ? "PRODUKTION" : "STAGING"} · Maske (20261103180300): ${maske ? "da" : "FEHLT"}`
    + ` · alte Sicherung: ${zeilen.some((z) => z.alte_sicherung) ? "JA (wird gelöscht)" : "nein"}`);
  for (const z of zeilen) console.log(`  ${z.art.padEnd(14)} ${String(z.n).padStart(4)}`);
  const gesamt = zeilen.reduce((s, z) => s + Number(z.n || 0), 0);
  console.log(`  gesamt         ${String(gesamt).padStart(4)}`);
  if (!argv.includes("--ja")) { console.log(`Nichts geschrieben (ohne --ja). Zum Schreiben : --ja --erwartet ${gesamt}`); return; }
  if (!maske) { console.error("Abbruch : Migration 20261103180300_s2_pin_maskieren.sql zuerst anwenden."); process.exit(3); }
  const j = argv.indexOf("--erwartet");
  const erwartet = j >= 0 ? Number(argv[j + 1]) : NaN;
  if (!Number.isInteger(erwartet)) { console.error("--erwartet <n> obligatoire (la zahl du trockenlauf)."); process.exit(2); }
  if (erwartet !== gesamt) { console.error(`Abbruch : trockenlauf ${gesamt}, erwartet ${erwartet} — nichts geschrieben.`); process.exit(3); }
  await sql(ref, anwendenSql({ erwartet }));
  const danach = await sql(ref, trockenSql());
  const rest = danach.reduce((s, z) => s + Number(z.n || 0), 0);
  console.log(`${erwartet} PINs entfernt ; danach gezählt : ${rest}.`);
  if (rest !== 0) process.exitCode = 1;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((e) => { console.error(String((e && e.message) || e)); process.exit(1); });
}
