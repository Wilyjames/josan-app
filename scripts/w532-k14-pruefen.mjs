// ============================================================
//  LA VÉRIFICATION DU CORRECTIF DES DATES DU PLAN (Wortlaut 532, LAUF 4, K14).
//
//  À lancer APRÈS chaque application de la migration 20261011140000 et de sa
//  réparation (`plandatum-reparatur.mjs`), sur le monde qu'on vient de toucher.
//
//  IL NE FAIT QUE LIRE. Aucune ligne, aucun réglage, aucun journal : chaque
//  requête est passée par `nurLesen`, qui refuse tout ce qui n'est pas un
//  `select` ou un `with`, et qui refuse aussi un mot d'écriture n'importe où
//  dans la requête. Le garde est écrit comme s'il était le processus : il ne
//  surveille pas un nom de fonction, il surveille le GESTE.
//
//  IL JUGE PAR LUI-MÊME, PAS PAR LA FONCTION QU'IL VÉRIFIE. Le verdict sur les
//  lignes est recalculé en SQL ordinaire (`at time zone 'Europe/Berlin'`), sans
//  appeler `plan_montag`. Il tourne donc AVANT la migration (pour mesurer
//  l'étendue du défaut) comme après (pour prouver qu'il n'en reste rien). Quand
//  la migration est là, il compare EN PLUS son propre compte à celui de
//  `plan_datum_bericht()` : deux mesures indépendantes qui doivent dire la même
//  chose. Un verdict qui ne parle qu'au nom de l'app ne prouve rien.
//
//  Une ligne par cas, et le motif avec elle. Sortie 0 si tous les cas qui
//  comptent sont verts, 1 s'il en reste un rouge.
//
//  Usage :
//    node scripts/w532-k14-pruefen.mjs staging
//    node scripts/w532-k14-pruefen.mjs production
//    node scripts/w532-k14-pruefen.mjs --faelle     (la liste des cas, sans monde)
// ============================================================
import process from "node:process";
import { pathToFileURL } from "node:url";

export const MONDES = Object.freeze(["staging", "production"]);
export const SCHALTER = Object.freeze(["--faelle"]);

/** Les cas relus, dans l'ordre de la sortie. Un libellé, et ce qu'il prouve. */
export const FAELLE = Object.freeze([
  ["①", "la migration est posée", "plan_montag, plan_montag_aus_tag, plan_datum_reparieren et plan_datum_reparatur_zurueck répondent dans ce monde"],
  ["②", "l'écrivain du plan est corrigé", "plan_woche_schreiben passe par plan_montag et ne porte plus ::timestamptz::date : une semaine enregistrée demain sera juste"],
  ["③", "la reprise du KV est corrigée", "uebernahme_plan_woche non plus, pour qu'un rejeu ne redécale pas ce qui vient d'être réparé"],
  ["④", "un lundi d'été est jugé à Berlin", "plan_montag('2026-10-18T22:00:00.000Z') rend le lundi 19.10, pas le dimanche 18"],
  ["⑤", "un lundi d'hiver aussi", "plan_montag('2026-12-13T23:00:00.000Z') rend le lundi 14.12 : l'heure d'hiver décale d'une heure de plus"],
  ["⑥", "minuit UTC reste ce qu'il est", "la forme de l'import Excel et des outils sans TZ ne doit pas basculer dans l'autre sens"],
  ["⑦", "une date nue reste ce qu'elle est", "« 2026-10-19 » est un jour, pas un instant : aucun fuseau ne s'y applique"],
  ["⑧", "un lundi illisible reste inconnu", "plan_montag rend null, et l'écrivain répond woche_ohne_montag au lieu d'inventer un jour"],
  ["⑨", "le lundi d'un tag ordinaire", "plan_montag_aus_tag('19.10-25.10.26') rend le 19.10.2026"],
  ["⑩", "le lundi d'un tag à cheval sur le Nouvel An", "sur « 28.12-03.01.27 » l'année écrite est celle du dimanche : le lundi est en 2026"],
  ["⑪", "les semaines en table", "monday recalculé à Berlin depuis kopf : combien sont justes, combien valent la veille, combien s'écartent autrement"],
  ["⑫", "les Schichten en table", "datum recalculé comme lundi + wochentag : même partage, et c'est la colonne que lisent la KW, la paie et la facturation"],
  ["⑬", "les deux mesures se rejoignent", "le compte de ce script et celui de plan_datum_bericht() disent la même chose (deux calculs indépendants)"],
  ["⑭", "le journal de la réparation", "combien de lignes, sous quel passage, et s'il reste un passage ouvert (la garde du passage unique)"],
  ["⑮", "les demandes de carburant", "celles qui sont comptabilisées sur une Schicht encore décalée : agg_kraftstoff et la rentabilité en dépendent"],
  ["⑯", "l'interrupteur du planning", "read_from.planung : « tables » veut dire que ces colonnes sont la vérité, « kv » qu'elles ne sont qu'une copie"],
]);

/** Le refus, ou null. Pur, pour le banc. */
export function argumenteFehler({ welt, unbekannt = [] }) {
  if (unbekannt.length) return `Unbekannte Angabe: ${unbekannt.join(" ")}`;
  if (!MONDES.includes(welt)) return "Welt muss staging oder production sein";
  return null;
}

/** LE GARDE. Une requête qui n'est pas une lecture ne part pas. Il regarde le
 *  geste (les mots qui écrivent), pas le nom de ce qu'on appelle. */
const SCHREIBT = /\b(insert|update|delete|truncate|drop|alter|create|grant|revoke|set\s+config|set_config|copy|vacuum|comment\s+on|refresh|call|do)\b/i;
export function nurLesen(sql) {
  const s = String(sql || "").trim();
  if (!/^(select|with)\b/i.test(s)) throw new Error(`lecture seule : une requête qui ne commence pas par select ou with (« ${s.slice(0, 40)}… »)`);
  const m = s.match(SCHREIBT);
  if (m) throw new Error(`lecture seule : « ${m[0]} » n'a rien à faire dans une vérification`);
  return s;
}

/** Le verdict d'un cas, dit en une ligne. */
export function zeile(marke, zustand, text) {
  const z = { gruen: "VERT ", rot: "ROUGE", info: "INFO " }[zustand] || "INFO ";
  return `${z} ${marke} ${text}`;
}

// Le jugement des lignes, en SQL ordinaire : il ne doit rien à la migration.
// Les deux gardes de forme (une date nue, un instant ISO) évitent qu'une valeur
// libre fasse échouer la requête entière.
const BEFUND = `
with w as (
  select pw.id, pw.tag, pw.monday as ist,
         case when nullif(pw.kopf ->> 'monday', '') ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
                then (pw.kopf ->> 'monday')::date
              when nullif(pw.kopf ->> 'monday', '') ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}T'
                then ((pw.kopf ->> 'monday')::timestamptz at time zone 'Europe/Berlin')::date
         end as soll
    from public.plan_wochen pw
   where pw.deleted_at is null
), wb as (
  select w.*, case when w.soll is null then 'ohne_soll'
                   when w.ist is null then 'ohne_soll'
                   when w.ist = w.soll then 'richtig'
                   when w.ist = w.soll - 1 then 'einen_tag_frueh'
                   else 'abweichend' end as befund
    from w
), sb as (
  select s.id, wb.tag, s.wochentag, s.datum,
         case when wb.soll is null or s.wochentag is null then 'ohne_soll'
              when s.datum = wb.soll + s.wochentag then 'richtig'
              when s.datum = wb.soll + s.wochentag - 1 then 'einen_tag_frueh'
              else 'abweichend' end as befund
    from public.schichten s join wb on wb.id = s.woche_id
)
select
  (select count(*) from wb) as w_gesamt,
  (select count(*) from wb where befund = 'richtig') as w_richtig,
  (select count(*) from wb where befund = 'einen_tag_frueh') as w_frueh,
  (select count(*) from wb where befund = 'abweichend') as w_ab,
  (select count(*) from wb where befund = 'ohne_soll') as w_ohne,
  (select count(*) from sb) as s_gesamt,
  (select count(*) from sb where befund = 'richtig') as s_richtig,
  (select count(*) from sb where befund = 'einen_tag_frueh') as s_frueh,
  (select count(*) from sb where befund = 'abweichend') as s_ab,
  (select count(*) from sb where befund = 'ohne_soll') as s_ohne,
  (select string_agg(x.t, ' · ') from (
     select wb.tag || ' porte ' || wb.ist || ', voulu ' || wb.soll as t from wb
      where befund in ('einen_tag_frueh', 'abweichend') order by wb.tag limit 6) x) as w_beispiele,
  (select string_agg(x.t, ' · ') from (
     select sb.tag || ' t' || sb.wochentag || ' porte ' || sb.datum || ', voulu ' || (sb.datum + 1) as t from sb
      where befund = 'einen_tag_frueh' order by sb.tag, sb.wochentag limit 6) x) as s_beispiele,
  (select count(*) from public.kraftstoff_anfragen k
    where (k.verbucht_tag is not null or k.verbucht_bs_tag is not null)
      and k.schicht_id in (select id from sb where befund = 'einen_tag_frueh')) as kraftstoff`;

const ZUSTAND = `select
  (select count(*) from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname in ('plan_montag','plan_montag_aus_tag','plan_datum_reparieren','plan_datum_reparatur_zurueck')) as k14_funktionen,
  (select count(*) from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'plan_woche_schreiben'
      and p.prosrc like '%plan_montag(%' and p.prosrc not like '%::timestamptz::date%') as schreiber_ok,
  (select count(*) from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'uebernahme_plan_woche'
      and p.prosrc like '%plan_montag(%' and p.prosrc not like '%::timestamptz::date%') as uebernahme_ok,
  (select value::jsonb ->> 'planung' from public.app_config where key = 'read_from') as planung`;

const PROBEN = `select
  public.plan_montag('2026-10-18T22:00:00.000Z')::text as sommer,
  public.plan_montag('2026-12-13T23:00:00.000Z')::text as winter,
  public.plan_montag('2026-10-19T00:00:00.000Z')::text as utc_mitternacht,
  public.plan_montag('2026-10-19')::text as nackt,
  (public.plan_montag('kein Datum') is null) as unlesbar,
  public.plan_montag_aus_tag('19.10-25.10.26')::text as tag_normal,
  public.plan_montag_aus_tag('28.12-03.01.27')::text as tag_neujahr`;

const JOURNAL = `select
  (select count(*) from public.plan_datum_reparatur) as zeilen,
  (select count(distinct lauf) from public.plan_datum_reparatur) as laeufe,
  (select count(*) from public.plan_datum_reparatur where zurueck_am is null) as offen,
  (select max(angewendet_am)::text from public.plan_datum_reparatur) as zuletzt`;

/** Toutes les requêtes que ce script peut envoyer. Exportées pour que le banc
 *  les passe une à une au garde : une lecture seule se prouve sur la liste
 *  complète, pas sur l'intention. */
export const ABFRAGEN = Object.freeze([ZUSTAND, PROBEN, BEFUND, JOURNAL, "select public.plan_datum_bericht() as r"]);

async function main() {
  const args = process.argv.slice(2);
  if (args.includes("--faelle")) {
    for (const [marke, titel, warum] of FAELLE) console.log(`${marke} ${titel} : ${warum}`);
    return;
  }
  const welt = args[0];
  const nein = argumenteFehler({ welt, unbekannt: args.slice(1).filter((a) => !SCHALTER.includes(a)) });
  if (nein) { console.error(`REFUS : ${nein}`); process.exitCode = 2; return; }

  const { sql } = await import("./v10/balayage/sql-mondes.mjs");
  const lies = async (abfrage) => (await sql(welt, nurLesen(abfrage)))[0] || {};
  const rot = [];
  const sag = (marke, zustand, text) => { console.log(zeile(marke, zustand, text)); if (zustand === "rot") rot.push(marke); };

  const z = await lies(ZUSTAND);
  console.log(`Monde : ${welt} (lecture seule, aucune écriture)`);
  const posee = Number(z.k14_funktionen) === 4;
  sag("①", posee ? "gruen" : "rot", `la migration 20261011140000 ${posee ? "est posée" : `N'EST PAS posée (${z.k14_funktionen}/4 fonctions)`}`);
  sag("②", Number(z.schreiber_ok) === 1 ? "gruen" : "rot",
    `plan_woche_schreiben ${Number(z.schreiber_ok) === 1 ? "lit son lundi par plan_montag" : "convertit ENCORE son lundi en UTC : une semaine enregistrée demain sera fausse"}`);
  sag("③", Number(z.uebernahme_ok) === 1 ? "gruen" : "rot",
    `uebernahme_plan_woche ${Number(z.uebernahme_ok) === 1 ? "aussi" : "porte ENCORE l'ancienne ligne : un rejeu redécalerait tout"}`);

  if (posee) {
    const p = await lies(PROBEN);
    const essais = [
      ["④", p.sommer === "2026-10-19", `un lundi d'été rend ${p.sommer} (voulu 2026-10-19)`],
      ["⑤", p.winter === "2026-12-14", `un lundi d'hiver rend ${p.winter} (voulu 2026-12-14)`],
      ["⑥", p.utc_mitternacht === "2026-10-19", `minuit UTC rend ${p.utc_mitternacht} (voulu 2026-10-19)`],
      ["⑦", p.nackt === "2026-10-19", `une date nue rend ${p.nackt} (voulu 2026-10-19)`],
      ["⑧", p.unlesbar === true || p.unlesbar === "t", "un lundi illisible reste inconnu (null), il n'est pas inventé"],
      ["⑨", p.tag_normal === "2026-10-19", `le tag 19.10-25.10.26 rend ${p.tag_normal} (voulu 2026-10-19)`],
      ["⑩", p.tag_neujahr === "2026-12-28", `le tag 28.12-03.01.27 rend ${p.tag_neujahr} (voulu 2026-12-28, l'année du dimanche est 2027)`],
    ];
    for (const [marke, ok, text] of essais) sag(marke, ok ? "gruen" : "rot", text);
  } else {
    for (const marke of ["④", "⑤", "⑥", "⑦", "⑧", "⑨", "⑩"]) sag(marke, "info", "pas jugé : la migration n'est pas posée dans ce monde");
  }

  const b = await lies(BEFUND);
  const wOk = Number(b.w_frueh) === 0;
  const sOk = Number(b.s_frueh) === 0;
  sag("⑪", wOk ? "gruen" : "rot", `semaines : ${b.w_gesamt} en table, ${b.w_richtig} justes, ${b.w_frueh} datées de la veille, ${b.w_ab} autrement, ${b.w_ohne} sans lundi lisible`
    + (b.w_beispiele ? ` [${b.w_beispiele}]` : ""));
  sag("⑫", sOk ? "gruen" : "rot", `Schichten : ${b.s_gesamt} en table, ${b.s_richtig} justes, ${b.s_frueh} datées de la veille, ${b.s_ab} autrement, ${b.s_ohne} sans jour`
    + (b.s_beispiele ? ` [${b.s_beispiele}]` : ""));

  if (posee) {
    const r = await lies("select public.plan_datum_bericht() as r");
    const app = (typeof r.r === "string" ? JSON.parse(r.r) : r.r) || {};
    const gleich = Number(app.wochen?.einen_tag_frueh) === Number(b.w_frueh)
      && Number(app.schichten?.einen_tag_frueh) === Number(b.s_frueh);
    sag("⑬", gleich ? "gruen" : "rot", gleich
      ? `les deux mesures se rejoignent (${b.w_frueh} semaines, ${b.s_frueh} Schichten de retard des deux côtés)`
      : `les deux mesures DIVERGENT : ce script compte ${b.w_frueh}/${b.s_frueh}, plan_datum_bericht() ${app.wochen?.einen_tag_frueh}/${app.schichten?.einen_tag_frueh}`);
    const j = await lies(JOURNAL);
    sag("⑭", "info", `journal de la réparation : ${j.zeilen} ligne(s), ${j.laeufe} passage(s), ${j.offen} non reprise(s)`
      + (j.zuletzt ? `, dernier le ${j.zuletzt}` : " (aucune réparation jouée)"));
  } else {
    sag("⑬", "info", "pas jugé : la migration n'est pas posée (une seule mesure disponible)");
    sag("⑭", "info", "pas jugé : le journal de la réparation n'existe pas encore");
  }

  const kOk = Number(b.kraftstoff) === 0;
  sag("⑮", kOk ? "gruen" : "rot", kOk
    ? "aucune demande de carburant comptabilisée sur une Schicht décalée"
    : `${b.kraftstoff} demande(s) de carburant comptabilisée(s) sur une Schicht encore décalée : agg_kraftstoff et la rentabilité sont faux d'autant`);
  sag("⑯", "info", `read_from.planung = ${z.planung ?? "kv (absent)"} : ces colonnes sont ${z.planung === "tables" ? "la vérité du planning" : "une copie, le magasin fait foi"}`);

  if (rot.length) {
    console.error(`\nIL RESTE ${rot.length} CAS ROUGE(S) : ${rot.join(" ")}. Les dates du plan ne sont pas en règle dans ce monde.`);
    process.exitCode = 1; return;
  }
  console.log("\nTOUS LES CAS SONT VERTS : le lundi est jugé à Berlin, et aucune ligne du plan ne porte la veille.");
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  main().catch((e) => { console.error(String((e && e.message) || e)); process.exitCode = 1; });
}
