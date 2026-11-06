// ============================================================
//  R1 — LES AVIS « unterkunft_freigegeben » RESTÉS DANS state:notifv2,
//  RÉINJECTÉS DANS LA TABLE notifications PAR LA PORTE DE L'APP
//  (glocke_senden, un avis par appel, la règle de dédoublonnage de l'app).
//  Décision : src/lib/reparatur/r1Glocken.js. Cadre : ./_rahmen.mjs.
//
//  USAGE
//    node scripts/reparatur/r1-glocken.mjs --abfragen
//    node scripts/reparatur/r1-glocken.mjs --welt=staging [--am=2026-11-02] [--erwartet=12] --lesen-aus=<f.json>
//    node scripts/reparatur/r1-glocken.mjs --welt=staging [--am=…] [--erwartet=…]            (plan, lecture)
//    node scripts/reparatur/r1-glocken.mjs --welt=staging [--am=…] [--erwartet=…] --anwenden (VERROUILLÉ)
//    node scripts/reparatur/r1-glocken.mjs --welt=staging --pruefen=<ts>
// ============================================================
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { argvLesen, akteurArg, akteurPruefen, porteOeffnen, sichtBeweisen, vorDemSchreiben, photoFuerPruefen, laufen, refus, lit, jsonOderNull, zeitstempel, PHOTO_PREFIX, REPARATUR_FREIGEGEBEN } from "./_rahmen.mjs";
import { R1_TYP, r1Plan, r1Pruefen } from "../../src/lib/reparatur/r1Glocken.js";

const WERKZEUG = "r1-glocken";

/** La règle de public.glocke_empfaenger(p_an), copiée à l'identique (sans appel de fonction). */
export const EMPFAENGER_REGEL = (an) => `(case
       when ${an} like 'konto:%' and substr(${an}, 7) <> '' then p.id::text = substr(${an}, 7)
       when ${an} = 'ma:*' then p.role = 'mitarbeiter'
       when ${an} like 'ma:%' then p.mitarbeiter_id = substr(${an}, 4) and substr(${an}, 4) <> ''
       when ${an} = 'dispo' then p.role = 'disposition'
       when ${an} like 'dispo:%' and substr(${an}, 7) <> '' then
         (coalesce(p.role, '') <> 'mitarbeiter' and (p.drole = substr(${an}, 7) or p.drole = 'master'))
         or substr(${an}, 7) = any (coalesce(p.droles, '{}')) or 'master' = any (coalesce(p.droles, '{}'))
       else false end) is true`;
/** Les lectures, toutes nommées et statiques : le fichier de --abfragen. */
export const R1_ABFRAGEN = {
  notifv2: "select value, version from public.app_state where key = 'state:notifv2'",
  tabelle: `select id, quelle_id, an, typ, titel, text, ziel, daten->>'ref' as ref, gelesen_am, zurueckgezogen_am from public.notifications where typ = ${lit(R1_TYP)} order by created_at, id`,
  //  06.11 (essai prod) : le rôle read-only ne peut pas EXÉCUTER glocke_empfaenger
  //  (42501). La même règle (20261029180800_r35_ma_konto_ohne_dispo_marke), en
  //  SQL pur sur profiles ; banc d'équivalence dans reparatur-r1-pglite. Ce
  //  compte n'est qu'un aperçu : l'écriture passe par glocke_senden, qui
  //  appelle la vraie fonction.
  empfaenger: `select x.an, (select count(*) from public.profiles p where p.aktiv and ${EMPFAENGER_REGEL("x.an")}) as n from (select distinct e->>'an' as an from public.app_state s, jsonb_array_elements(s.value::jsonb) e where s.key = 'state:notifv2' and jsonb_typeof(s.value::jsonb) = 'array' and e->>'typ' = ${lit(R1_TYP)}) x order by x.an`,
};

const claims = (id) => `with c as materialized (select set_config('request.jwt.claims', ${lit(JSON.stringify({ sub: String(id), role: "authenticated" }))}, true) as x)`;

async function r1(argv, { sqlTuer = null, freigabe = false } = {}) {
  const { argOf, hatFlag } = argvLesen(argv);
  if (hatFlag("abfragen")) { console.log(JSON.stringify(R1_ABFRAGEN, null, 2)); return; }
  const lesenAus = argOf("lesen-aus"), pruefen = argOf("pruefen");
  if (lesenAus && (hatFlag("anwenden") || pruefen)) refus("REFUS : --lesen-aus est un essai à blanc ; --anwenden et --pruefen y sont interdits. Rien n'est lu ni écrit.");
  if (pruefen && hatFlag("anwenden")) refus("REFUS : --pruefen ne fait que lire.");
  if (hatFlag("anwenden") && !(REPARATUR_FREIGEGEBEN || freigabe)) refus("REFUS : --anwenden est verrouillé dans le code jusqu'au signal du coordinateur (REPARATUR_FREIGEGEBEN = false). Rien n'est lu ni écrit.");
  const akteurId = hatFlag("anwenden") ? akteurArg(argOf) : null;
  const weltKurz = argOf("welt");
  if (!["prod", "staging"].includes(weltKurz)) refus("REFUS : --welt=prod ou --welt=staging, sans valeur par défaut.");
  const porte = porteOeffnen({ weltKurz, lesenAus, sqlTuer });
  if (lesenAus) console.log(`ESSAI À BLANC : toute lecture vient de ${lesenAus} ; aucune base n'est touchée.`);

  if (pruefen) {
    const photoKey = `${PHOTO_PREFIX}r1:${pruefen}`;
    const p = await photoFuerPruefen(porte, photoKey);
    const ids = (p.lot || []).map((n) => n.id);
    const zeilen = ids.length ? await porte.abfrage("nachher", `select id, quelle_id, an, typ, titel, text, ziel, daten->>'ref' as ref, zurueckgezogen_am from public.notifications where quelle_id = any(array[${ids.map(lit).join(", ")}]::text[])`) : [];
    const ecarts = r1Pruefen(p.lot, zeilen);
    console.log(`PRÜFUNG ${photoKey} : ${ecarts.length} écart(s) (${ids.length} avis, ${zeilen.length} ligne(s) en table)`);
    for (const e of ecarts) console.log(`  ✗ ${e}`);
    if (ecarts.length) refus("", 1);
    return;
  }

  const kv = await porte.abfrage("notifv2", R1_ABFRAGEN.notifv2);
  const notifv2 = jsonOderNull(kv[0] ? kv[0].value : null);
  if (kv.length && !Array.isArray(notifv2)) refus("REFUS : state:notifv2 n'est pas une liste. Rien n'est écrit.");
  const tabelle = await porte.abfrage("tabelle", R1_ABFRAGEN.tabelle);
  const empf = await porte.abfrage("empfaenger", R1_ABFRAGEN.empfaenger);
  const am = argOf("am");
  const plan = r1Plan({ notifv2, tabelle, am });
  console.log(`\nR1 · monde « ${weltKurz} » · state:notifv2 version ${kv[0] ? kv[0].version : "absente"} · typ ${R1_TYP}${am ? ` · créés le ${am}` : ""}`);
  console.log(`  dans le KV : ${plan.kandidaten.length} ; déjà en table : ${plan.vorhanden.length} ; à réinjecter : ${plan.lot.length}`);
  const nVon = new Map(empf.map((e) => [e.an, Number(e.n)]));
  for (const n of plan.kandidaten) {
    const da = plan.vorhanden.find((v) => v.id === n.id);
    console.log(`  ${da ? "=" : "+"} ${n.id} → ${n.an} (${nVon.has(n.an) ? `${nVon.get(n.an)} compte(s)` : "destinataire non lu"}) · créé ${n.created_at || "?"}${da ? ` · DÉJÀ EN TABLE (${da.zeilen.join(", ")})` : ""}`);
  }
  if (plan.doppelt.length) refus(`REFUS : identifiants en double dans state:notifv2 : ${plan.doppelt.join(", ")}. Rien n'est écrit.`);
  const erwartet = argOf("erwartet");
  if (erwartet && Number(erwartet) !== plan.kandidaten.length) refus(`REFUS : ${plan.kandidaten.length} avis trouvés, --erwartet=${erwartet}. Rien n'est écrit.`);
  if (plan.vorhanden.length) refus(`REFUS : ${plan.vorhanden.length} avis existent déjà en table (ci-dessus, « = »). La preuve « aucun en table » manque : rien n'est écrit.`);
  const ohne = plan.lot.filter((n) => !nVon.get(n.an));
  if (ohne.length) console.log(`  ⚠ ${ohne.length} destinataire(s) sans compte : glocke_senden les dévie vers dispo:verwaltung (règle de l'app, W2 27.10)`);
  if (!hatFlag("anwenden")) { console.log("\nRien n'a été écrit. Ajouter --anwenden pour appliquer."); return; }
  if (!plan.lot.length) { console.log("Rien à réinjecter."); return; }

  //  L'ÉCRITURE : verrou, visibilité, photo ; puis un avis par appel, chacun
  //  revérifié absent juste avant (la porte de l'app ne double pas un avis
  //  à `quelle_id`, mais la preuve est demandée avant d'écrire).
  await sichtBeweisen(porte, { freigabe });
  const ak = [{ id: await akteurPruefen(porte, akteurId, { testErlaubt: hatFlag("testkonto-erlaubt") }) }];
  const ts = zeitstempel(), photoKey = `${PHOTO_PREFIX}r1:${ts}`;
  await vorDemSchreiben(porte, { hatFlag, freigabe }, photoKey, { werkzeug: WERKZEUG, am: new Date().toISOString(), welt: weltKurz,
    grund: "R1 : avis restés dans state:notifv2, réinjectés dans notifications", notifv2Version: kv[0] ? kv[0].version : null,
    tabelleVorher: tabelle.map((z) => z.id), akteur: ak[0].id, lot: plan.lot });
  const fertig = [];
  for (const n of plan.lot) {
    const vor = await porte.abfrage(`vorher:${n.id}`, `select count(*) as n from public.notifications where quelle_id = ${lit(n.id)} or (typ = ${lit(n.typ)} and an = ${lit(n.an)} and daten->>'ref' is not distinct from ${n.ref == null ? "null" : lit(n.ref)})`);
    if (Number(vor[0] && vor[0].n) !== 0) refus(`ARRÊT : ${n.id} est apparu en table entre le plan et l'écriture. Écrits : ${fertig.join(", ") || "aucun"}. Photo ${photoKey}.`, 1);
    const r = await porte.schreiben(`${claims(ak[0].id)} select public.glocke_senden(${lit(JSON.stringify([n]))}::jsonb) as r from c`);
    const e = jsonOderNull(r && r[0] ? r[0].r : null) || {};
    if (e.geschrieben !== 1 || (e.fremder_absender || []).length) refus(`ARRÊT : glocke_senden a rendu ${JSON.stringify(e)} pour ${n.id}. Écrits : ${fertig.join(", ") || "aucun"}. Photo ${photoKey}.`, 1);
    fertig.push(n.id);
    console.log(`  · ${n.id} → ${n.an} : ${e.empfaenger} ligne(s)${(e.umgeleitet || []).length ? " (déviée vers dispo:verwaltung)" : ""}`);
  }
  console.log(`\nFait : ${fertig.length} avis réinjectés. Relecture : node scripts/reparatur/r1-glocken.mjs --welt=${weltKurz} --pruefen=${ts}`);
}

export const main = (argv = process.argv.slice(2), opts) => laufen(r1, argv, opts);
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) main().then((c) => process.exit(c));
