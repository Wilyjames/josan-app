// ============================================================
//  R3 — LES FICHES DE state:dokumente ÉCRASÉES LE 30.10 PAR UNE FUSION
//  AUTOMATIQUE, REPOSÉES PAR dokument_setzen (CAS PAR FICHE) QUAND LA v2
//  MANQUE AUSSI EN LIGNE (ausgangsdokumente). Décision :
//  src/lib/reparatur/r3Dokumente.js. Cadre : ./_rahmen.mjs.
//
//  USAGE (la fenêtre du journal est obligatoire, en ISO)
//    node scripts/reparatur/r3-dokumente.mjs --abfragen --von=2026-10-30T07:50:00Z --bis=2026-10-30T08:00:00Z
//    node scripts/reparatur/r3-dokumente.mjs --welt=staging --von=… --bis=… [--erwartet=2] --lesen-aus=<f.json>
//    node scripts/reparatur/r3-dokumente.mjs --welt=staging --von=… --bis=… [--erwartet=2]             (plan)
//    node scripts/reparatur/r3-dokumente.mjs --welt=staging --von=… --bis=… [--erwartet=2] --anwenden  (VERROUILLÉ)
//    node scripts/reparatur/r3-dokumente.mjs --welt=staging --pruefen=<ts>
// ============================================================
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { argvLesen, akteurArg, akteurPruefen, porteOeffnen, sichtBeweisen, vorDemSchreiben, photoFuerPruefen, laufen, refus, lit, jsonOderNull, zeitstempel, relecture, PHOTO_PREFIX, REPARATUR_FREIGEGEBEN } from "./_rahmen.mjs";
import { r3Plan, r3Entscheiden, entscheidungKern, gleich } from "../../src/lib/reparatur/r3Dokumente.js";

const WERKZEUG = "r3-dokumente";
const KEY = "state:dokumente";
const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/;

//  La fenêtre du journal, et les écrasements qu'elle porte (une ligne par entrée).
const FILT = (von, bis) => `aktion = 'ausstand_automatisch_zusammengefuehrt' and coalesce(ref_text, payload->>'ref', payload->'details'->>'key') = ${lit(KEY)} and am >= ${lit(von)}::timestamptz and am < ${lit(bis)}::timestamptz`;
const UB = "coalesce(ev.payload->'details', ev.payload)->'ueberschrieben'";
const UEBER = (von, bis) => `select ev.id as eid, ev.am, u.o, u.x->>'pfad' as pfad, u.x->>'vorher' as vorher, u.x->>'nachher' as nachher,
    row_number() over (order by ev.am, ev.id, u.o) as rn
  from public.event_log ev, jsonb_array_elements(case when jsonb_typeof(${UB}) = 'array' then ${UB} else '[]'::jsonb end) with ordinality u(x, o)
  where ${FILT(von, bis).replace(/\b(aktion|ref_text|payload|am)\b/g, "ev.$1")}`;
const PARSE = (t) => `(case when ${t} is null or right(${t}, 1) = '…' then null else (${t})::jsonb end)`;

/** --abfragen : des FAITS (booléens, comptes), aucune valeur de fiche ni du journal. */
export function r3Abfragen(von, bis) {
  const fakten = `with recursive ev as (${UEBER(von, bis)}),
  p as (select pfad, min(rn) as pos,
      (array_agg(vorher order by rn))[1] as vorher, (array_agg(nachher order by rn desc))[1] as nachher,
      substring(pfad from '^\\[([^\\]]+)\\]') as roh_id, coalesce(substring(pfad from '^\\[[^\\]]+\\](.*)$'), '') as rest
    from ev group by pfad),
  s as (select p.pfad, m.n, m.r[1] as k, m.r[2] as idk from p, regexp_matches(p.rest, '\\.([^.\\[\\]]+)|\\[([^\\]]+)\\]', 'g') with ordinality m(r, n)),
  pg as (select p.*, (select count(*) from s where s.pfad = p.pfad) as nseg,
      p.roh_id is not null and p.rest = coalesce((select string_agg(case when s.k is not null then '.' || s.k else '[' || s.idk || ']' end, '' order by s.n) from s where s.pfad = p.pfad), '') as gueltig
    from p),
  pid as (select pg.*, case when pg.gueltig then pg.roh_id else '?' || pg.pfad end as id from pg),
  fi as (select distinct on (x.e->>'id') x.e->>'id' as id, x.e as fiche from public.app_state a, jsonb_array_elements(a.value::jsonb) with ordinality x(e, o)
      where a.key = ${lit(KEY)} and jsonb_typeof(x.e) = 'object' and x.e->>'id' in (select id from pid) order by x.e->>'id', x.o desc),
  r as (select pid.pfad, 0::bigint as n, f.fiche as val, '{}'::text[] as ip, (f.fiche is not null) as da from pid left join fi f on f.id = pid.id where pid.gueltig
    union all
    select r.pfad, r.n + 1,
      case when s.k is not null then (case when jsonb_typeof(r.val) = 'object' then r.val -> s.k end)
        else (select a.e from jsonb_array_elements(case when jsonb_typeof(r.val) = 'array' then r.val else '[]'::jsonb end) with ordinality a(e, o) where jsonb_typeof(a.e) = 'object' and a.e->>'id' = s.idk order by a.o limit 1) end,
      r.ip || case when s.k is not null then s.k
        else (select (a.o - 1)::text from jsonb_array_elements(case when jsonb_typeof(r.val) = 'array' then r.val else '[]'::jsonb end) with ordinality a(e, o) where jsonb_typeof(a.e) = 'object' and a.e->>'id' = s.idk order by a.o limit 1) end,
      case when s.k is not null then jsonb_typeof(r.val) = 'object' and r.val ? s.k
        else exists (select 1 from jsonb_array_elements(case when jsonb_typeof(r.val) = 'array' then r.val else '[]'::jsonb end) a(e) where jsonb_typeof(a.e) = 'object' and a.e->>'id' = s.idk) end
    from r join s on s.pfad = r.pfad and s.n = r.n + 1 where r.da),
  e as (select pid.id, pid.pfad, pid.pos, ${PARSE("pid.vorher")} as vor, ${PARSE("pid.nachher")} as nach,
      case when pid.vorher is null then 'null' when right(pid.vorher, 1) = '…' then 'coupee' else 'ok' end as vor_art,
      fin.da, fin.val as jetzt, fin.ip, row_number() over (partition by pid.id order by pid.pos) as k
    from pid left join lateral (select r.da, r.val, r.ip from r where r.pfad = pid.pfad and r.n = pid.nseg) fin on true where pid.gueltig),
  v (id, k, doc) as (select f.id, 0::bigint, f.fiche from fi f
    union all
    select v.id, v.k + 1, case when e.vor_art <> 'ok' or not coalesce(e.da, false) then v.doc when cardinality(e.ip) = 0 then e.vor else jsonb_set(v.doc, e.ip, e.vor, false) end
    from v join e on e.id = v.id and e.k = v.k + 1),
  v2 as (select distinct on (id) id, doc from v order by id, k desc)
  select pid.id,
    (select f.fiche is not null from fi f where f.id = pid.id) is true as aktuell_da,
    (select coalesce(jsonb_agg(jsonb_build_object('pfad', e.pfad, 'vor', e.vor_art, 'da', coalesce(e.da, false),
        'gleich_vor', coalesce(e.vor_art = 'ok' and e.da and e.jetzt = e.vor, false),
        'gleich_nach', coalesce(e.da and e.nach is not null and e.jetzt = e.nach, false)) order by e.k), '[]'::jsonb) from e where e.id = pid.id) as eintraege,
    coalesce((select jsonb_typeof(v2.doc) = 'object' and v2.doc->>'id' = pid.id from v2 where v2.id = pid.id), false) as v2_ist_fiche,
    exists (select 1 from public.ausgangsdokumente z where z.id = pid.id) as zeile_da,
    coalesce((select z.daten = v2.doc from public.ausgangsdokumente z, v2 where z.id = pid.id and v2.id = pid.id), false) as zeile_hat_v2,
    coalesce((select f.fiche = v2.doc from fi f, v2 where f.id = pid.id and v2.id = pid.id), false) as kv_hat_v2
  from (select id, min(pos) as pos from pid group by id) pid order by pid.pos`;
  return {
    ereignisse: `select id::text as id, am, rolle, case when jsonb_typeof(coalesce(payload->'details', payload)->'ueberschrieben') = 'array' then jsonb_array_length(coalesce(payload->'details', payload)->'ueberschrieben') else 0 end as eintraege from public.event_log where ${FILT(von, bis)} order by am, id`,
    version: `select version from public.app_state where key = ${lit(KEY)}`,
    fakten,
  };
}
/** Les VALEURS, lues en direct au seul moment d'écrire (jamais dans un fichier). */
export function r3Werte(von, bis) {
  const ids = `select distinct substring(u.pfad from '^\\[([^\\]]+)\\]') from (${UEBER(von, bis)}) u`;
  return {
    ereignisse: `select id::text as id, am, rolle, payload from public.event_log where ${FILT(von, bis)} order by am, id`,
    fichen: `select e as fiche from public.app_state a, jsonb_array_elements(a.value::jsonb) e where a.key = ${lit(KEY)} and e->>'id' in (${ids})`,
    zeilen: `select id, version, updated_at, daten from public.ausgangsdokumente where id in (${ids}) order by id`,
  };
}
export const ausFakten = (rows) => rows.map((r) => ({ id: r.id, aktuellDa: r.aktuell_da === true, v2IstFiche: r.v2_ist_fiche === true,
  zeileDa: r.zeile_da === true, zeileHatV2: r.zeile_hat_v2 === true, kvHatV2: r.kv_hat_v2 === true,
  eintraege: (jsonOderNull(r.eintraege) || []).map((e) => ({ pfad: e.pfad, vor: e.vor, da: e.da === true, gleichVor: e.gleich_vor === true, gleichNach: e.gleich_nach === true })) }));
const claims = (id) => `with c as materialized (select set_config('request.jwt.claims', ${lit(JSON.stringify({ sub: String(id), role: "authenticated" }))}, true) as x)`;

async function r3(argv, { sqlTuer = null, freigabe = false } = {}) {
  const { argOf, hatFlag } = argvLesen(argv);
  const von = argOf("von"), bis = argOf("bis");
  const lesenAus = argOf("lesen-aus"), pruefen = argOf("pruefen");
  if (hatFlag("abfragen")) {
    if (!ISO.test(von) || !ISO.test(bis)) refus("REFUS : --abfragen demande --von et --bis en ISO (ex. 2026-10-30T07:50:00Z).");
    console.log(JSON.stringify(r3Abfragen(von, bis), null, 2)); return;
  }
  if (lesenAus && (hatFlag("anwenden") || pruefen)) refus("REFUS : --lesen-aus est un essai à blanc ; --anwenden et --pruefen y sont interdits. Rien n'est lu ni écrit.");
  if (pruefen && hatFlag("anwenden")) refus("REFUS : --pruefen ne fait que lire.");
  if (hatFlag("anwenden") && !(REPARATUR_FREIGEGEBEN || freigabe)) refus("REFUS : --anwenden est verrouillé dans le code jusqu'au signal du coordinateur (REPARATUR_FREIGEGEBEN = false). Rien n'est lu ni écrit.");
  const akteurId = (hatFlag("anwenden") || argOf("pruefen")) ? akteurArg(argOf) : null;
  const weltKurz = argOf("welt");
  if (!["prod", "staging"].includes(weltKurz)) refus("REFUS : --welt=prod ou --welt=staging, sans valeur par défaut.");
  const porte = porteOeffnen({ weltKurz, lesenAus, sqlTuer });
  if (lesenAus) console.log(`ESSAI À BLANC : toute lecture vient de ${lesenAus} ; aucune base n'est touchée.`);

  if (pruefen) {
    const photoKey = `${PHOTO_PREFIX}r3:${pruefen}`;
    const p = await photoFuerPruefen(porte, photoKey);
    const ak = [{ id: await akteurPruefen(porte, akteurId, { testErlaubt: hatFlag("testkonto-erlaubt") }) }];
    const ecarts = [];
    //  06.11 (écriture prod) : dokument_setzen passe par dokumente_fiches_direkt
    //  quand le rattrapage est allumé — kv_zeilen et le miroir portent la v2 tout
    //  de suite, le TEXTE de app_state seulement après dokumente_blob_nachziehen
    //  (pg_cron). La VÉRITÉ est donc kv_zeilen + miroir ; le texte (et
    //  dokument_lesen, qui le lit en mode kv/dual) n'est un écart que s'il n'est
    //  pas déclaré en retard ou si la vérité ne porte pas la v2. C'est dit.
    //  06.11 (relecture du coordinateur) : le retard se juge PAR FICHE — la table
    //  ne porte qu'un état par clé (veraltet, seit = 1re écriture non rattrapée) ;
    //  une fiche n'est en retard que si sa ligne kv_zeilen a été écrite depuis
    //  `seit`. Écrite avant : le texte devrait déjà la porter.
    const stand = await porte.abfrage("blob_stand", `select veraltet, seit from public.dokumente_blob_stand where key = ${lit(KEY)}`);
    const veraltet = !!(stand[0] && stand[0].veraltet === true);
    const seit = stand[0] && stand[0].seit ? Date.parse(stand[0].seit) : null;
    //  Le miroir allumé : une fiche sans ligne ausgangsdokumente est un écart.
    const spiegelAn = (await porte.abfrage("spiegel_an", "select public.kv_spiegel_an('dokumente') as an")).some((x) => x.an === true);
    let imRueckstand = 0;
    for (const f of (p.plan || []).filter((x) => x.art === "reposer")) {
      const zl = await porte.abfrage(`zeile:${f.id}`, `select daten, geaendert_am from public.kv_zeilen where schluessel = ${lit(KEY)} and eintrag_id = ${lit(f.id)}`);
      const sp = await porte.abfrage(`spiegel:${f.id}`, `select daten from public.ausgangsdokumente where id = ${lit(f.id)}`);
      if (zl.some((z) => !gleich(jsonOderNull(z.daten), f.v2))) ecarts.push(`${f.id} : kv_zeilen n'est pas la v2`);
      if (sp.length && sp.some((z) => !gleich(jsonOderNull(z.daten), f.v2))) ecarts.push(`${f.id} : le miroir ausgangsdokumente n'est pas la v2`);
      if (!sp.length && spiegelAn) ecarts.push(`${f.id} : aucune ligne au miroir ausgangsdokumente (miroir allumé)`);
      const wahr = zl.length > 0 && zl.every((z) => gleich(jsonOderNull(z.daten), f.v2)) && (sp.length > 0 || !spiegelAn) && sp.every((z) => gleich(jsonOderNull(z.daten), f.v2));
      const seitherGeschrieben = seit == null || zl.some((z) => Date.parse(z.geaendert_am) >= seit);
      const nachzug = veraltet && wahr && seitherGeschrieben;
      if (veraltet && wahr && !seitherGeschrieben) ecarts.push(`${f.id} : sa ligne kv_zeilen est antérieure au retard déclaré (écrite avant ${new Date(seit).toISOString()}) — le texte devrait la porter`);
      let zurueck = false;
      const kv = await porte.abfrage(`kv:${f.id}`, `select e as fiche from public.app_state a, jsonb_array_elements(a.value::jsonb) e where a.key = ${lit(KEY)} and e->>'id' = ${lit(f.id)}`);
      const kvGut = kv.length === 1 && gleich(jsonOderNull(kv[0].fiche), f.v2);
      //  Sans ligne kv_zeilen, le texte fait foi. Texte déclaré en retard, aucune
      //  ligne et un texte qui n'est pas la v2 : rien ne porte la vérité.
      if (!zl.length && veraltet && !kvGut) { ecarts.push(`${f.id} : aucune ligne kv_zeilen alors que le texte est déclaré en retard (et le texte n'est pas la v2)`); continue; }
      if (kv.length !== 1 && !nachzug) ecarts.push(`${f.id} : ${kv.length} fiche(s) dans ${KEY}`);
      else if (kv.length !== 1 || !gleich(jsonOderNull(kv[0].fiche), f.v2)) { if (nachzug) zurueck = true; else ecarts.push(`${f.id} : la fiche du KV n'est pas la v2`); }
      const r = await porte.abfrage(`lesen:${f.id}`, `${claims(ak[0].id)} select public.dokument_lesen(${lit(f.id)}) as r from c`);
      const d = jsonOderNull(r[0] ? r[0].r : null);
      if (!d || !d.da) { if (nachzug) zurueck = true; else ecarts.push(`${f.id} : dokument_lesen ne la trouve pas`); }
      else if (!gleich(d.dokument, f.v2)) { if (nachzug) zurueck = true; else ecarts.push(`${f.id} : dokument_lesen (quelle ${d.quelle}) ne rend pas la v2`); }
      if (zurueck) imRueckstand += 1;
    }
    if (imRueckstand) console.log(`  ⏳ texte de state:dokumente en retard (dokumente_blob_stand.veraltet = true) pour ${imRueckstand} fiche(s) : la vérité lue est kv_zeilen + miroir, qui portent la v2 ; dokumente_blob_nachziehen (pg_cron) rattrapera le texte — relancer --pruefen plus tard pour le voir aussi.`);
    console.log(`PRÜFUNG ${photoKey} : ${ecarts.length} écart(s) (${(p.plan || []).filter((x) => x.art === "reposer").length} fiche(s) reposée(s))`);
    for (const e of ecarts) console.log(`  ✗ ${e}`);
    if (ecarts.length) refus("", 1);
    return;
  }

  if (!ISO.test(von) || !ISO.test(bis)) refus("REFUS : --von et --bis (ISO) bornent les lignes du journal ; sans fenêtre, rien n'est lu.");
  const Q = r3Abfragen(von, bis);
  const ereignisse = await porte.abfrage("ereignisse", Q.ereignisse);
  const ver = await porte.abfrage("version", Q.version);
  const plan = r3Entscheiden(ausFakten(await porte.abfrage("fakten", Q.fakten)));
  console.log(`\nR3 · monde « ${weltKurz} » · ${KEY} version ${ver[0] ? ver[0].version : "absente"} · journal ${von} → ${bis} : ${ereignisse.length} ligne(s) (${[...new Set(ereignisse.map((e) => e.rolle || "?"))].join(", ") || "aucune"}) · décision sur FAITS`);
  for (const f of plan) console.log(`  ${{ reposer: "+", rien: "=", beiseite: "!" }[f.art]} ${f.id} : ${f.art === "beiseite" ? "MISE DE CÔTÉ pour le propriétaire — " : ""}${f.grund}${f.pfade ? ` [${f.pfade.join(", ")}]` : ""}`);
  for (const e of ereignisse) console.log(`    journal ${e.am instanceof Date ? e.am.toISOString() : e.am} · ${e.rolle || "?"} · ${e.eintraege} écrasement(s)`);
  const erwartet = argOf("erwartet");
  //  06.11 (essai prod) : une fenêtre mal posée rendait 0 ligne. Zéro ligne
  //  quand on en attend : refus nommé, pas « rien à faire ».
  if (!ereignisse.length && (!erwartet || Number(erwartet) > 0)) refus(`REFUS : la fenêtre ${von} → ${bis} ne rend AUCUNE ligne du journal${erwartet ? ` alors que --erwartet=${erwartet}` : ""}. Vérifier l'heure (event_log.am est en UTC). Rien n'est écrit.`);
  if (erwartet && Number(erwartet) !== plan.length) refus(`REFUS : ${plan.length} fiche(s) nommée(s) par le journal, --erwartet=${erwartet}. Rien n'est écrit.`);
  const nSetzen = plan.filter((f) => f.art === "reposer").length;
  if (!hatFlag("anwenden")) { console.log(`\n${nSetzen} fiche(s) à reposer. Rien n'a été écrit. Ajouter --anwenden pour appliquer.`); return; }
  if (!nSetzen) { console.log("Rien à reposer."); return; }
  if (!ver[0]) refus(`REFUS : ${KEY} est absente.`);

  await sichtBeweisen(porte, { freigabe });
  const ak = [{ id: await akteurPruefen(porte, akteurId, { testErlaubt: hatFlag("testkonto-erlaubt") }) }];
  //  LES VALEURS, relues maintenant par la même porte ; leur décision doit
  //  être celle des faits, sinon rien n'est écrit.
  const W = r3Werte(von, bis);
  const wertePlan = r3Plan({ ereignisse: await porte.abfrage("werte:ereignisse", W.ereignisse),
    fichen: (await porte.abfrage("werte:fichen", W.fichen)).map((r) => jsonOderNull(r.fiche)), zeilen: await porte.abfrage("werte:zeilen", W.zeilen) });
  if (JSON.stringify(entscheidungKern(wertePlan)) !== JSON.stringify(entscheidungKern(plan))) refus("REFUS : la décision sur les valeurs n'est pas celle des faits (le monde a bougé, ou une valeur s'écrit autrement en jsonb). Rien n'est écrit.", 1);
  const zuSetzen = wertePlan.filter((f) => f.art === "reposer");
  const ts = zeitstempel(), photoKey = `${PHOTO_PREFIX}r3:${ts}`;
  await vorDemSchreiben(porte, { hatFlag, freigabe }, photoKey, { werkzeug: WERKZEUG, am: new Date().toISOString(), welt: weltKurz,
    grund: "R3 : fiches de state:dokumente écrasées par une fusion automatique, v2 reposée", von, bis, version: ver[0].version,
    plan: wertePlan.map((f) => ({ id: f.id, art: f.art, grund: f.grund, aktuell: f.aktuell || null, v2: f.v2 || null })) });
  let version = Number(ver[0].version);
  const fertig = [];
  for (const f of zuSetzen) {
    //  La fiche relue juste avant : si elle a bougé depuis le plan, on s'arrête.
    const jetzt = await porte.abfrage(`jetzt:${f.id}`, `select a.version, e as fiche from public.app_state a, jsonb_array_elements(a.value::jsonb) e where a.key = ${lit(KEY)} and e->>'id' = ${lit(f.id)}`);
    if (jetzt.length !== 1 || !gleich(jsonOderNull(jetzt[0].fiche), f.aktuell)) refus(`ARRÊT : ${f.id} a bougé depuis le plan. Reposées : ${fertig.join(", ") || "aucune"}. Photo ${photoKey}.`, 1);
    const r = await porte.schreiben(`${claims(ak[0].id)} select public.dokument_setzen(${lit(KEY)}, ${lit(JSON.stringify(f.v2))}, ${Number(jetzt[0].version)}) as r from c`);
    const e = jsonOderNull(r && r[0] ? r[0].r : null) || {};
    if (!e.ok) refus(`ARRÊT : dokument_setzen a refusé ${f.id} (${JSON.stringify(e)}). Reposées : ${fertig.join(", ") || "aucune"}. Photo ${photoKey}.`, 1);
    version = e.version ?? version;
    fertig.push(f.id);
    console.log(`  · ${f.id} reposée (version ${version}${e.cas ? `, CAS ${e.cas}` : ""})`);
  }
  console.log(`\nFait : ${fertig.length} fiche(s) reposée(s). Relecture : ${relecture("r3-dokumente.mjs", weltKurz, ts, { akteur: akteurId, testkonto: hatFlag("testkonto-erlaubt") })}`);
}

export const main = (argv = process.argv.slice(2), opts) => laufen(r3, argv, opts);
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) main().then((c) => process.exit(c));
