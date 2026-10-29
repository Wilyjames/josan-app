// =============================================================================
// scripts/w2-kv/kv-spiegel.mjs — PLAN KV (audit Welle 2), étapes 2 à 12
// =============================================================================
// Le backfill et la parité des miroirs KV → tables (migrations 20261026230000…
// 230400). Par défaut : PARITÉ SEULE, LECTURE SEULE, sur la Production
// (décision du Inhaber : tout ce qui est Supabase se mesure sur la Production).
//
//   node scripts/w2-kv/kv-spiegel.mjs paritaet [<domaine>|glocke|plan|alle]
//   node scripts/w2-kv/kv-spiegel.mjs paritaet alle --staging
//
// ÉCRIRE (réservé au Deploy-Agent, après libération par la coordination) —
// exige la référence EN TOUTES LETTRES et --ja, jamais un défaut :
//   node scripts/w2-kv/kv-spiegel.mjs schalter <domaine> an|aus --ref <ref> --ja
//   node scripts/w2-kv/kv-spiegel.mjs anwenden <domaine> --ref <ref> --ja
// Ordre d'un domaine : schalter an → anwenden → paritaet (0 écart exigé).
// Retour en arrière : schalter aus (le miroir se coupe, rien n'est effacé).
//
// 29.10.2026 (K3-STORAGE, #36 6491376466, Paket D) — LA FORME COMMUNE (kv4) SEULE :
//   node scripts/w2-kv/kv-spiegel.mjs vorschau <domaine> [--staging]      LECTURE SEULE (read only + rollback) :
//        par clé de kv_lese_quellen, ce que `kv4` ferait — einfuegen = fehlt,
//        aendern = abweichend, entfernen = ueberzaehlig (kv4_paritaet).
//   node scripts/w2-kv/kv-spiegel.mjs kv4 <domaine> --ref <ref> --ja
//        aligne la table kv4 de chaque clé (kv4_spiegeln, alt NULL), RIEN D'AUTRE :
//        ni l'ancien miroir (uebernahme_bestaetigungen, material_inventar, kaskaden),
//        ni le KV (lu seulement). Miroir coupé = rien. Idempotent : un second passage
//        ne change aucune ligne. Puis la parité kv4 (0 écart attendu).
//   Pourquoi pas `anwenden` : il rejoue aussi l'ancien miroir, déjà à parité en Prod.
//
// 29.10.2026 (K3-STORAGE, #36 6492194091) — L'HISTORIQUE SEUL (table kaskaden), après 20261031020000 :
//   node scripts/w2-kv/kv-spiegel.mjs historie-vorschau kaskaden [--staging]   LECTURE SEULE : kvs_kaskaden_paritaet()
//   node scripts/w2-kv/kv-spiegel.mjs historie kaskaden --ref <ref> --ja
//        rejoue kvs_kaskaden(NULL, valeur, version, clé) : SEULE la table kaskaden
//        (ni kv4, ni le KV, ni sentinelle) ; miroir coupé = rien ; idempotent.
//        La prochaine écriture du journal fait la même chose ; ce geste n'attend pas.
//
// 29.10.2026 (K3-STORAGE, #36 6493029266) — LES LIGNES OUVERTES QUE LE KV NE PORTE PLUS (offen_ohne_kv) :
//   node scripts/w2-kv/kv-spiegel.mjs historie-offen-vorschau kaskaden [--staging]   LECTURE SEULE : chaque ligne
//        ouverte de kaskaden (posée par le miroir) dont le KV ne porte plus l'entrée (même source_key) :
//        empreinte de l'id, begonnen_am, id encore au KV (sous un autre début) oui/non, ouverte au KV oui/non.
//   node scripts/w2-kv/kv-spiegel.mjs historie-offen-schliessen kaskaden --erwartet <N> --ref <ref> --ja
//        offen = false sur EXACTEMENT ces lignes, et seulement si leur nombre vaut N (sinon rien).
//        beendet_am reste ce qu'il est (NULL : on n'invente pas l'heure) ; daten intact ; rien n'est effacé ;
//        seulement la table kaskaden. Règle : le KV est la source ; il garde TOUTES les intentions ouvertes
//        (beschneiden ne coupe que les fermées) ; une ligne qu'il ne porte plus n'est plus ouverte.
//
// La sortie ne porte que des comptes et des empreintes : aucune valeur, aucune
// adresse. Le jeton (SUPABASE_ACCESS_TOKEN) ne s'imprime jamais.
// =============================================================================
const PRODUKTION = "uvtruhrykxkvjutbzkup";
const STAGING = "sbiwnyrmfroabvnbjslj";
export const DOMAENEN = ["dokumente", "praesenz", "dispoprofile", "dossiers", "kaskaden", "sentinelle", "zeitbefunde", "bestaetigungen",
  "stammdaten", "lohnsaetze", "verwaltung",
  // Lot 4 (2026102701xxxx)
  "chat", "msgs", "dispomsgs", "lnanfragen", "akten", "ln", "qualis", "psaq", "wa", "notifstatus", "geo", "geoadr", "route", "dokumentationen", "lohnkonfig", "lohnabschluss", "lohnklaerung", "lohnkosten", "erinner", "koordination", "notation", "rechnreg", "rechnungzuordnung", "bareme", "dokumentregister", "dokumentregister_zeiger", "ist", "elkontrolle", "warueck", "hinweise", "verf", "fuelwk", "fuelreq", "tankbelegzuordnung", "antraege", "sonstige_antraege", "personalakte", "fuhrpark",
  // Stufe C du DB-Agent (2026102700xxxx)
  "unterkunft_entscheidungen", "material"];
/** L'historique qu'on peut rejouer seul : domaine → (fonction du miroir historique, clé, parité). */
export const HISTORIE = Object.freeze({ kaskaden: { funktion: "kvs_kaskaden", schluessel: "state:kaskade_journal", paritaet: "kvs_kaskaden_paritaet" } });
// Parité seule, sans miroir (20261026231300) : le plan.
const NUR_PARITAET = { glocke: "glocke_kv_paritaet", plan: "kvs_plan_paritaet" };

const argv = process.argv.slice(2);
const opt = (n) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : null; };

async function sql(ref, query) {
  const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.SUPABASE_ACCESS_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
    signal: AbortSignal.timeout(300_000),
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`API ${r.status} : ${t.slice(0, 200)}`);
  return JSON.parse(t);
}

/** Le SQL de chaque geste — exporté pour le banc (aucune valeur n'y entre
 *  sans passer par la liste fermée des domaines). */
export function sqlFuer(geste, domaene, wert) {
  if (geste === "paritaet" && NUR_PARITAET[domaene]) return `select public.${NUR_PARITAET[domaene]}() as r`;
  if (geste === "historie-offen-vorschau" || geste === "historie-offen-schliessen") {
    const h = HISTORIE[domaene];
    if (!h || domaene !== "kaskaden") throw new Error("historie-offen : nur kaskaden");
    const kv = `select 'kv:' || (e ->> 'id') || '|' || coalesce(e ->> 'begonnenAm', '') as sk, e ->> 'id' as id,
        coalesce(case when jsonb_typeof(e -> 'offen') = 'boolean' then (e ->> 'offen')::boolean end, public.kv_ts(e ->> 'beendetAm') is null) as offen
      from public.app_state a, jsonb_array_elements(a.value::jsonb) e
     where a.key = '${h.schluessel}' and public.kv_lesbar(a.value, 'liste') and jsonb_typeof(e) = 'object' and coalesce(e ->> 'id', '') <> ''`;
    const kandidaten = `select k.source_key, k.kaskade_id, k.begonnen_am, k.beendet_am from public.kaskaden k
      where k.offen and k.daten is not null
        and exists (select 1 from public.app_state a where a.key = '${h.schluessel}' and public.kv_lesbar(a.value, 'liste'))
        and not exists (select 1 from kv where kv.sk = k.source_key)`;
    if (geste === "historie-offen-vorschau") {
      return `with kv as (${kv}), z as (${kandidaten})
        select left(md5(z.kaskade_id), 12) as id_md5, z.begonnen_am, z.beendet_am,
               exists (select 1 from kv where kv.id = z.kaskade_id) as id_im_kv,
               exists (select 1 from kv where kv.id = z.kaskade_id and kv.offen) as id_offen_im_kv
          from z order by z.begonnen_am`;
    }
    const n = Number(wert);
    if (!Number.isInteger(n) || n < 1 || n > 1000) throw new Error("historie-offen-schliessen : --erwartet <N> (1..1000)");
    return `with kv as (${kv}), z as (${kandidaten}),
        ok as (select count(*) = ${n} as ok from z),
        u as (update public.kaskaden k set offen = false, updated_at = now()
                from z, ok where ok.ok and k.source_key = z.source_key and k.offen
              returning k.source_key)
      select (select count(*) from z)::int as kandidaten, (select count(*) from u)::int as geschlossen, ${n} as erwartet`;
  }
  if (geste === "historie-vorschau" || geste === "historie") {
    const h = HISTORIE[domaene];
    if (!h) throw new Error(`historie : nur ${Object.keys(HISTORIE).join(", ")}`);
    if (geste === "historie-vorschau") return `select public.${h.paritaet}() as r`;
    return `select public.${h.funktion}(null, a.value, a.version, a.key) as r
      from public.app_state a where a.key = '${h.schluessel}' and public.kv_spiegel_an('${domaene}')`;
  }
  if (!DOMAENEN.includes(domaene)) throw new Error(`domaine inconnu : ${domaene}`);
  if (geste === "paritaet") return `select public.kv_spiegel_angleichen('${domaene}', false) as r`;
  if (geste === "vorschau") return `select q.domaene, q.schluessel, public.kv_spiegel_an(q.spiegel) as spiegel_an,
      public.kv4_paritaet(q.spiegel, q.tabelle, q.spec, q.schluessel, q.praefix) as p
    from public.kv_lese_quellen q where q.spiegel = '${domaene}' and q.zeilen = 'kv4' order by q.domaene`;
  if (geste === "kv4") return `with q as (select * from public.kv_lese_quellen where spiegel = '${domaene}' and zeilen = 'kv4'
        and public.kv_spiegel_an(spiegel))
    select q.domaene, a.key, a.version,
           public.kv4_spiegeln(q.spiegel, q.tabelle, q.spec, null, a.value, a.version, a.key) as r
      from q join public.app_state a
        on (not q.praefix and a.key = q.schluessel) or (q.praefix and left(a.key, length(q.schluessel)) = q.schluessel)
     order by q.domaene, a.key`;
  if (geste === "anwenden") return `select public.kv_spiegel_angleichen('${domaene}', true) as r`;
  if (geste === "schalter") {
    if (wert === "an") {
      return `insert into public.app_config (key, value) values ('kv_spiegel', '{"${domaene}":"an"}'::jsonb)
        on conflict (key) do update set value = public.app_config.value || excluded.value returning value as r`;
    }
    if (wert === "aus") return `update public.app_config set value = value - '${domaene}' where key = 'kv_spiegel' returning value as r`;
    throw new Error("schalter : an ou aus");
  }
  throw new Error(`geste inconnu : ${geste}`);
}

async function main() {
  const [geste, ziel = "alle", wert] = argv;
  if (geste === "paritaet") {
    const ref = argv.includes("--staging") ? STAGING : PRODUKTION;
    const liste = ziel === "alle" ? [...DOMAENEN, ...Object.keys(NUR_PARITAET)] : [ziel];
    for (const d of liste) {
      try {
        const [z] = await sql(ref, sqlFuer("paritaet", d));
        console.log(d.padEnd(13), JSON.stringify(NUR_PARITAET[d] ? z.r : z.r.paritaet));
      } catch (e) {
        console.log(d.padEnd(13), "nicht messbar :", String(e.message).slice(0, 160));
      }
    }
    return;
  }
  if (geste === "historie-offen-vorschau") {
    const ref = argv.includes("--staging") ? STAGING : PRODUKTION;
    const zeilen = await sql(ref, `begin transaction read only;\n${sqlFuer("historie-offen-vorschau", ziel)};\nrollback;`);
    console.log("historie-offen", ziel, `${zeilen.length} Zeile(n)`);
    for (const z of zeilen) console.log("  ", z.id_md5, `begonnen ${z.begonnen_am}`, `beendet ${z.beendet_am ?? "—"}`, `id_im_kv=${z.id_im_kv}`, `id_offen_im_kv=${z.id_offen_im_kv}`);
    return;
  }
  if (geste === "historie-vorschau") {
    const ref = argv.includes("--staging") ? STAGING : PRODUKTION;
    const [z] = await sql(ref, `begin transaction read only;\n${sqlFuer("historie-vorschau", ziel)};\nrollback;`);
    console.log("historie", ziel, JSON.stringify(z.r));
    return;
  }
  if (geste === "vorschau") {
    const ref = argv.includes("--staging") ? STAGING : PRODUKTION;
    for (const z of await sql(ref, `begin transaction read only;\n${sqlFuer("vorschau", ziel)};\nrollback;`)) {
      console.log(z.domaene.padEnd(18), z.schluessel.padEnd(16), `spiegel=${z.spiegel_an ? "an" : "aus"}`,
        JSON.stringify({ einfuegen: z.p.fehlt, aendern: z.p.abweichend, entfernen: z.p.ueberzaehlig, kv: z.p.kv, tabelle: z.p.tabelle,
          unlesbar: z.p.unlesbar, fehler_24h: z.p.fehler_24h }));
    }
    return;
  }
  if (geste === "anwenden" || geste === "schalter" || geste === "kv4" || geste === "historie" || geste === "historie-offen-schliessen") {
    const ref = opt("--ref");
    if (!ref || ![PRODUKTION, STAGING].includes(ref) || !argv.includes("--ja")) {
      console.error("Écrire exige --ref <référence du projet> et --ja (Deploy-Agent seulement).");
      process.exit(2);
    }
    if (geste === "historie-offen-schliessen") {
      const [z] = await sql(ref, sqlFuer("historie-offen-schliessen", ziel, opt("--erwartet")));
      console.log("historie-offen-schliessen", ziel, JSON.stringify(z));
      if (z.geschlossen !== z.erwartet) { console.error(`nichts geschlossen : ${z.kandidaten} Kandidat(en), erwartet ${z.erwartet}`); process.exitCode = 1; }
      const [p] = await sql(ref, `begin transaction read only;\n${sqlFuer("historie-vorschau", ziel)};\nrollback;`);
      console.log("nachher", ziel, JSON.stringify(p.r));
      return;
    }
    if (geste === "historie") {
      const zeilen = await sql(ref, sqlFuer("historie", ziel));
      console.log("historie", ziel, zeilen.length ? JSON.stringify(zeilen[0].r) : "nichts : Spiegel aus oder keine Clef");
      const [p] = await sql(ref, `begin transaction read only;\n${sqlFuer("historie-vorschau", ziel)};\nrollback;`);
      console.log("nachher", ziel, JSON.stringify(p.r));
      return;
    }
    if (geste === "kv4") {
      const zeilen = await sql(ref, sqlFuer("kv4", ziel));
      if (!zeilen.length) console.log("kv4", ziel, "nichts : Spiegel aus oder keine Clef");
      for (const z of zeilen) console.log("kv4", z.domaene.padEnd(18), z.key.padEnd(16), `v${z.version}`, JSON.stringify(z.r));
      for (const z of await sql(ref, `begin transaction read only;\n${sqlFuer("vorschau", ziel)};\nrollback;`)) {
        console.log("nachher", z.domaene.padEnd(18), JSON.stringify({ fehlt: z.p.fehlt, abweichend: z.p.abweichend, ueberzaehlig: z.p.ueberzaehlig, kv: z.p.kv, tabelle: z.p.tabelle }));
      }
      return;
    }
    const [z] = await sql(ref, sqlFuer(geste, ziel, wert));
    console.log(geste, ziel, JSON.stringify(geste === "anwenden" ? { gelesen: z.r.schluessel_gelesen, paritaet: z.r.paritaet } : z.r));
    return;
  }
  console.error("usage : paritaet [domaine|alle] [--staging] | vorschau <domaine> [--staging] | schalter <domaine> an|aus --ref <ref> --ja | anwenden <domaine> --ref <ref> --ja | kv4 <domaine> --ref <ref> --ja | historie-vorschau kaskaden [--staging] | historie kaskaden --ref <ref> --ja | historie-offen-vorschau kaskaden [--staging] | historie-offen-schliessen kaskaden --erwartet <N> --ref <ref> --ja");
  process.exit(2);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((e) => { console.error(String(e.message || e)); process.exit(1); });
}
