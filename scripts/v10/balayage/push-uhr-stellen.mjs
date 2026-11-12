// ============================================================
//  L HORLOGE DU PUSH, MISE A L HEURE DANS UN MONDE.
//
//  24.09.2026, decision de le propriétaire (« Construire la chaine »). Les deux
//  migrations 20260925090000 (la chaine) et 20260925090100 (l horloge) sont
//  les memes pour les deux mondes ; ce qui differe est l ADRESSE de
//  push-dispatch (https://<ref>.supabase.co/functions/v1/push-dispatch), et le
//  moment ou l on leve l interrupteur. Cet outil fait ces deux gestes, et
//  seulement apres avoir verifie que TOUT le reste est la.
//
//  Sans --anwenden, il LIT et dit ce qu il ferait. Rien d autre.
//    node scripts/v10/balayage/push-uhr-stellen.mjs staging
//    node scripts/v10/balayage/push-uhr-stellen.mjs staging --anwenden
//    node scripts/v10/balayage/push-uhr-stellen.mjs staging --aus --anwenden   (l interrupteur tombe)
//
//  CE QU IL VERIFIE AVANT D ECRIRE (un seul manque suffit a refuser) :
//   ① la chaine : les fonctions push_uhr_ticken, push_kette_bereit,
//     push_dispatch_tor, push_geraet_eintragen ; la ligne push_uhr ; le secret
//     « push_dispatch_secret » dans Vault (compte par son NOM, jamais lu) ;
//     notification_upsert refermee a authenticated ;
//   ② l horloge : pg_cron et pg_net installes, la tache « push-uhr » active ;
//   ③ la fonction de bord push-dispatch : deployee, verify_jwt=false, et son
//     corps servi porte la porte `push_dispatch_tor` (une version d avant
//     repondrait 401 a chaque tic) ;
//   ④ les secrets VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT presents
//     (par leurs NOMS ; posés par push-schluessel-setzen.mjs) ;
//   ⑤ la facade : le schema net n est PAS expose par PostgREST, et aucune
//     fonction hors net appelable par anon ou authenticated n appelle net.http.
//     L ouverture de pg_net a PUBLIC est DITE, en avertissement : elle est
//     vraie et elle n est pas reparable depuis le projet (voir le bloc du
//     02.10 devant planen()).
//  PUIS : l adresse est posee, une SONDE part (le tic avec p_probe), et
//  l interrupteur ne se leve que si la fonction de bord a rendu un pouls
//  reussi dans les quarante-cinq secondes. Sinon il reste bas, et l outil dit
//  pourquoi (le pouls porte son motif : vapid_fehlt, http_401, …).
//
//  AUCUN SECRET NE PASSE ICI : Vault n est jamais lu (on compte un nom), les
//  secrets des fonctions ne se lisent que par leurs noms, le jeton de gestion
//  ne s imprime pas. Codes de sortie : 0 fait (ou lecture sans refus) ·
//  1 echec · 2 refus.
// ============================================================
import process from "node:process";
import { istEinstieg } from "../moteur/einstieg.mjs";

export const MONDES = ["staging", "production"];
export const VAPID = ["VAPID_PUBLIC_KEY", "VAPID_PRIVATE_KEY", "VAPID_SUBJECT"];
const API = "https://api.supabase.com/v1/projects";

export const dispatchUrl = (ref) => `https://${ref}.supabase.co/functions/v1/push-dispatch`;
export const URL_RE = /^https:\/\/[a-z0-9]{20}\.supabase\.co\/functions\/v1\/push-dispatch$/;

export function drapeauLesen(argv) {
  const a = argv.slice(2);
  const pos = a.filter((x) => !x.startsWith("--"));
  const bekannt = ["--anwenden", "--aus"];
  return {
    welt: MONDES.includes(pos[0]) ? pos[0] : null,
    anwenden: a.includes("--anwenden"),
    aus: a.includes("--aus"),
    unbekannt: [...a.filter((x) => x.startsWith("--") && !bekannt.includes(x)), ...pos.slice(1)],
  };
}

//  La lecture : UNE requete, rien que des SELECT, et des booleens ou des
//  compteurs en sortie. Les blocs qui touchent cron et net passent par
//  to_regclass : un monde sans l extension rend « faux », pas une erreur.
export const LESEN = `
select
  (select count(*)::int from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname in ('push_uhr_ticken','push_kette_bereit','push_dispatch_tor','push_geraet_eintragen','push_faellige_beanspruchen','push_ergebnis_melden','push_uhr_melden')) as funktionen,
  (to_regclass('public.push_uhr') is not null) as uhr_tabelle,
  (select count(*)::int from vault.secrets where name = 'push_dispatch_secret') as geheimnis,
  coalesce((select has_function_privilege('authenticated', p.oid, 'execute') from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'notification_upsert' limit 1), false) as upsert_offen,
  exists (select 1 from pg_extension where extname = 'pg_cron') as pg_cron,
  exists (select 1 from pg_extension where extname = 'pg_net') as pg_net,
  (to_regnamespace('net') is not null and exists (
    select 1 from pg_namespace n, aclexplode(n.nspacl) a
     where n.nspname = 'net' and a.grantee = 0 and a.privilege_type = 'USAGE')) as net_public,
  coalesce((select string_agg(n.nspname || '.' || p.proname, ', ' order by n.nspname, p.proname)
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where n.nspname <> 'net' and p.prosrc ilike '%net.http%'
     and p.prorettype <> 'pg_catalog.event_trigger'::regtype
     and (has_function_privilege('anon', p.oid, 'execute')
       or has_function_privilege('authenticated', p.oid, 'execute'))), '') as net_tueren,
  (select count(*)::int from push_subscriptions) as abos
`;
export const LESEN_UHR = `
select aktiv, dispatch_url is not null as adresse, dispatch_url,
  floor(extract(epoch from now() - letzter_tick))::int as tick_vor_s,
  floor(extract(epoch from now() - letzter_erfolg))::int as erfolg_vor_s,
  letzter_lauf, letzter_lauf_ok, letzter_grund, letzte_zahlen,
  public.push_kette_bereit() as bereit
from public.push_uhr where id = 1
`;
export const LESEN_JOB = `select jobname, schedule, active from cron.job where jobname in ('push-uhr','push-uhr-kehraus') order by jobname`;
export const LESEN_OFFEN = `select coalesce(push_ergebnis, 'offen') as ergebnis, count(*)::int as n
  from public.notifications where created_at > now() - interval '24 hours' group by 1 order by 1`;

// ============================================================
//  02.10.2026 · LE REFUS SUR pg_net CHANGE DE MESURE, PARCE QUE L ANCIENNE
//  NE POUVAIT PLUS ETRE LEVEE PAR PERSONNE.
//
//  L outil refusait sur has_schema_privilege('authenticated','net','usage').
//  Mesure au staging ce matin : ce droit ne vient pas d une attribution a
//  « authenticated », il vient de PUBLIC. L ACL du schema net porte
//  « =U/supabase_admin », et les fonctions de net portent « =X/supabase_admin »
//  SANS aucune entree nominative, pas meme pour postgres. Donc les deux
//  « revoke … from anon, authenticated » de la migration de l horloge ne
//  retirent rigoureusement RIEN, et ils reussissent en silence, parce qu un
//  revoke qui ne retire rien ne leve pas d erreur.
//
//  ET LE SEUL RETRAIT QUI MORDRAIT CASSERAIT LA CHAINE. public.push_uhr_ticken
//  est SECURITY DEFINER, appartient a postgres, et atteint net.http_post par
//  le droit de PUBLIC, par lui seul. Retirer PUBLIC de net.* arreterait le tic
//  de chaque minute. Le remede naif casse ce qu il protege.
//
//  Ni l un ni l autre n est a notre portee : net appartient a supabase_admin,
//  postgres n en est pas membre et rolsuper vaut false. Un refus doit dire
//  « repare ceci » ; celui la disait « abandonne ».
//
//  CE QUE L OUTIL MESURE DESORMAIS est ce qui est SOUS NOTRE MAIN, et qui peut
//  se degrader par notre faute :
//   · le schema net n est pas dans les schemas exposes par PostgREST ;
//   · aucune fonction hors net, appelable par anon ou authenticated, n appelle
//     net.http.
//  L ouverture de net a PUBLIC reste DITE, en avertissement, avec sa raison :
//  elle est vraie, elle n est pas reparable ici, et elle ne doit pas se taire.
//
//  UNE FONCTION event_trigger N EST PAS UNE PORTE. extensions.grant_pg_net_access
//  porte « =X » donc anon et authenticated ont l execute, mais PostgreSQL
//  refuse d appeler hors d un event trigger une fonction qui rend event_trigger.
//  La compter rendrait le nouveau refus aussi ineluctable que l ancien ; elle
//  est donc ecartee par sa FORME (prorettype), jamais par son nom.
//
//  Le constat entier, avec les ACL brutes et les temoins :
//  docs/AUTOPILOT/PG-NET-LE-TROU-QUI-NE-SE-REFERME-PAS.md
// ============================================================
/** Le plan : l etat lu en entree, les refus et les avertissements en sortie. Pur. */
export function planen({ basis, job, fn, secrets, rest, aus }) {
  const refus = [];
  const warnungen = [];
  if (!basis) return { refus: ["la base n a pas pu etre lue"], warnungen };
  if (basis.funktionen < 7 || !basis.uhr_tabelle) refus.push("la chaine n est pas posee : appliquer d abord supabase/migrations/20260925090000_push_kette_zustellung.sql");
  if (basis.geheimnis !== 1) refus.push(`le secret « push_dispatch_secret » de Vault : ${basis.geheimnis} trouve(s), 1 attendu (il nait par la migration de la chaine)`);
  if (basis.upsert_offen) refus.push("notification_upsert est encore executable par authenticated : la migration de la chaine n a pas pris");
  if (aus) return { refus, warnungen }; // baisser l interrupteur ne demande rien d autre
  if (!basis.pg_cron || !basis.pg_net) refus.push(`l horloge n est pas posee (pg_cron ${basis.pg_cron ? "oui" : "NON"}, pg_net ${basis.pg_net ? "oui" : "NON"}) : appliquer supabase/migrations/20260925090100_push_kette_die_uhr.sql`);
  else if (!job || !job.some((j) => j.jobname === "push-uhr" && j.active)) refus.push("la tache pg_cron « push-uhr » est absente ou inactive");
  if (basis.net_tueren) refus.push(`une fonction hors du schema net, appelable par anon ou authenticated, appelle net.http : ${basis.net_tueren}. Tant que pg_net est ouvert a PUBLIC, cette fonction est une porte vers l exterieur ouverte a la facade : la refermer (revoke execute … from anon, authenticated) ou lui retirer son appel`);
  if (!rest) refus.push("les schemas exposes par PostgREST n ont pas pu etre lus (API de gestion) : on ne sait pas si le schema net est atteignable depuis la facade, et on n ecrit pas sur un inconnu");
  else if (rest.schemas.includes("net")) refus.push("le schema net est EXPOSE par PostgREST : avec pg_net ouvert a PUBLIC, la cle anon lit net._http_response (les reponses HTTP de la base, en-tetes et corps compris) et ecrit dans net.http_request_queue. Retirer net de db_schema dans les reglages du projet");
  if (basis.net_public) warnungen.push("pg_net est ouvert a PUBLIC (usage du schema net, et tous droits sur net._http_response et net.http_request_queue). Ce n est PAS reparable ici : net appartient a supabase_admin, postgres n en est pas membre, et le seul retrait qui mordrait retirerait aussi le droit dont push_uhr_ticken se sert. Ce qui est sous notre main est mesure, et dit a la ligne « facade » : les schemas exposes par PostgREST, et les portes vers net.http ouvertes a anon ou authenticated. Fond du dossier : docs/AUTOPILOT/PG-NET-LE-TROU-QUI-NE-SE-REFERME-PAS.md");
  if (!fn || fn.da === false) refus.push("push-dispatch n est pas deployee : node scripts/v10/balayage/rz-fonction-deployer.mjs <monde> push-dispatch --no-verify-jwt");
  else if (fn.da === null) refus.push("l etat de push-dispatch n a pas pu etre lu");
  else {
    if (fn.verify_jwt) refus.push("push-dispatch exige un JWT (verify_jwt=true) : l horloge serait refusee a la porte");
    if (!fn.tor) refus.push("le corps servi de push-dispatch ne porte pas `push_dispatch_tor` : c est une version d avant la chaine, elle repondrait 401 a chaque tic. Deployer la version du depot");
  }
  if (!secrets) refus.push("les noms des secrets de la fonction n ont pas pu etre lus");
  else {
    const fehlt = VAPID.filter((n) => !secrets.includes(n));
    if (fehlt.length) refus.push(`secrets absents : ${fehlt.join(", ")} (node scripts/v10/balayage/push-schluessel-setzen.mjs beide --anwenden)`);
  }
  return { refus, warnungen };
}

const warten = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * @param {string[]} argv
 * @param {{ sql?: Function, refs?: Record<string,string>, token?: string, fetch?: Function,
 *   log?: Function, err?: Function, laden?: Function, pause?: Function, geduld?: number }} [d]
 * @returns {Promise<number>}
 */
export async function hauptlauf(argv, d = {}) {
  const log = d.log || ((...x) => console.log(...x));
  const err = d.err || ((...x) => console.error(...x));
  const D = drapeauLesen(argv);
  if (!D.welt || D.unbekannt.length) {
    err(D.unbekannt.length ? `argument inconnu : ${D.unbekannt.join(" ")}` : "monde attendu : staging ou production");
    err("node scripts/v10/balayage/push-uhr-stellen.mjs <staging|production> [--aus] [--anwenden]");
    return 1;
  }
  let { sql, refs, token } = d;
  //  02.10.2026 · LE JETON SE LIT PAR jeton(), JAMAIS PAR m.token.
  //  sql-mondes.mjs n exporte AUCUN token : il exporte la FONCTION jeton()
  //  (environnement, puis ~/.supabase/access-token, puis le pont PowerShell).
  //  Lu par l ancien nom, le jeton valait undefined, l API de gestion
  //  refusait, et les deux controles qui en dependent sortaient « illisible »
  //  dans les DEUX mondes : la version de push-dispatch servie, et les noms
  //  des trois secrets VAPID. Le garde tenait, mais il refusait pour une
  //  cause qui n etait pas celle du monde. Un outil qui ne sait plus lire son
  //  jeton accuse la production a sa place. push-schluessel-setzen.mjs porte
  //  la meme lecture, c est elle qui fait foi.
  if (!sql || !refs || !token) {
    const m = await (d.laden || (() => import("./sql-mondes.mjs")))();
    sql = sql || m.sql; refs = refs || m.refs; token = token || (typeof m.jeton === "function" ? m.jeton() : m.token);
  }
  const f = d.fetch || fetch;
  const pause = d.pause || warten;
  const ref = refs[D.welt];
  if (!ref) { err(`adresse du monde ${D.welt} absente de .env`); return 1; }
  const url = dispatchUrl(ref);
  if (!URL_RE.test(url)) { err("adresse de push-dispatch de forme inattendue : on n ecrit rien"); return 1; }
  const q1 = async (text) => { const r = await sql(D.welt, text); return Array.isArray(r) ? r[0] : null; };

  log(`push-uhr-stellen · ${D.welt} (${ref.slice(0, 4)}…) · ${D.anwenden ? (D.aus ? "ANWENDEN : interrupteur BAS" : "ANWENDEN : adresse, sonde, interrupteur") : "LECTURE (sans --anwenden, rien ne s ecrit)"}`);

  // ① ② la base
  let basis = null, job = null, uhr = null, offen = null;
  try { basis = await q1(LESEN); } catch (e) { err(`lecture de la base : ${String(e.message || e).slice(0, 200)}`); }
  if (basis && basis.pg_cron) { try { job = await sql(D.welt, LESEN_JOB); } catch { job = null; } }
  if (basis && basis.uhr_tabelle && basis.funktionen >= 7) {
    try { uhr = await q1(LESEN_UHR); } catch { uhr = null; }
    try { offen = await sql(D.welt, LESEN_OFFEN); } catch { offen = null; }
  }
  // ③ ④ la fonction de bord et les NOMS de ses secrets
  const H = { Authorization: `Bearer ${token}` };
  let fn = { da: null };
  try {
    const r = await f(`${API}/${ref}/functions/push-dispatch`, { headers: H });
    if (r.status === 404) fn = { da: false };
    else if (r.ok) {
      const j = await r.json();
      fn = { da: true, version: j.version, verify_jwt: j.verify_jwt, status: j.status, tor: false };
      const b = await f(`${API}/${ref}/functions/push-dispatch/body`, { headers: H });
      if (b.ok) fn.tor = (await b.text()).includes("push_dispatch_tor");
    }
  } catch { fn = { da: null }; }
  let secrets = null;
  try {
    const r = await f(`${API}/${ref}/secrets`, { headers: H });
    if (r.ok) secrets = (await r.json()).map((x) => String(x.name));
  } catch { secrets = null; }
  //  Les schemas que PostgREST expose. ATTENTION, ET C EST POURQUOI ON NE
  //  GARDE QU UN CHAMP : la reponse de cet endpoint porte AUSSI le jwt_secret
  //  du monde, en clair. Il ne doit ni s imprimer, ni entrer dans un objet
  //  qu un log, une trace ou un message d erreur pourrait rendre. On en extrait
  //  db_schema et on laisse mourir le reste avec la reponse.
  let rest = null;
  try {
    const r = await f(`${API}/${ref}/postgrest`, { headers: H });
    if (r.ok) {
      const j = await r.json();
      rest = { schemas: String((j && j.db_schema) || "").split(",").map((s) => s.trim()).filter(Boolean) };
    }
  } catch { rest = null; }

  log(`chaine   : ${basis ? `${basis.funktionen}/7 fonctions, push_uhr ${basis.uhr_tabelle ? "oui" : "NON"}, secret Vault ${basis.geheimnis}, notification_upsert ${basis.upsert_offen ? "OUVERT a authenticated" : "refermee"}, ${basis.abos} appareil(s) inscrit(s)` : "illisible"}`);
  log(`horloge  : ${basis ? `pg_cron ${basis.pg_cron ? "oui" : "NON"}, pg_net ${basis.pg_net ? "oui" : "NON"}${basis.net_public ? " (ouvert a PUBLIC)" : ""}, taches ${job ? job.map((j) => `${j.jobname} ${j.schedule} ${j.active ? "active" : "INACTIVE"}`).join(" ; ") || "aucune" : "—"}` : "illisible"}`);
  log(`facade   : ${rest ? `PostgREST expose ${rest.schemas.join(", ")}${rest.schemas.includes("net") ? " (net EXPOSE)" : ""}` : "schemas exposes illisibles"}${basis ? `, portes vers net.http ${basis.net_tueren || "aucune"}` : ""}`);
  log(`fonction : ${fn.da ? `push-dispatch v${fn.version} verify_jwt=${fn.verify_jwt} ${fn.status}, porte push_dispatch_tor ${fn.tor ? "servie" : "ABSENTE du corps servi"}` : fn.da === false ? "push-dispatch ABSENTE" : "illisible"}`);
  log(`secrets  : ${secrets ? VAPID.map((n) => `${n} ${secrets.includes(n) ? "oui" : "NON"}`).join(", ") : "illisibles"}`);
  if (uhr) {
    log(`uhr      : aktiv=${uhr.aktiv}, adresse ${uhr.adresse ? (uhr.dispatch_url === url ? "posee (celle de ce monde)" : "posee, mais PAS celle de ce monde") : "absente"}, dernier tic il y a ${uhr.tick_vor_s ?? "—"} s, dernier tour reussi il y a ${uhr.erfolg_vor_s ?? "—"} s, dernier motif « ${uhr.letzter_grund || "—"} »`);
    log(`bereit   : ${JSON.stringify(uhr.bereit)}`);
  }
  if (offen) log(`24 h     : ${offen.map((o) => `${o.ergebnis} ${o.n}`).join(", ") || "aucun avis"}`);

  const { refus, warnungen } = planen({ basis, job, fn, secrets, rest, aus: D.aus });
  //  Un avertissement se dit AVANT les refus et meme quand il n y en a aucun :
  //  il porte ce qui est vrai, pas reparable ici, et qui ne doit pas se taire.
  for (const w of warnungen || []) log(`ACHTUNG : ${w}`);
  if (refus.length) {
    for (const r of refus) err(`REFUS : ${r}`);
    err("RIEN n a ete ecrit.");
    return 2;
  }
  if (!D.anwenden) { log(D.aus ? "sans --anwenden : l interrupteur n est pas touche." : `sans --anwenden : rien n est ecrit. Avec : adresse ${url}, sonde, puis interrupteur leve si la sonde revient.`); return 0; }

  if (D.aus) {
    await sql(D.welt, "update public.push_uhr set aktiv = false, geaendert_am = now() where id = 1");
    const nach = await q1(LESEN_UHR);
    log(`interrupteur BAS : aktiv=${nach && nach.aktiv}, bereit=${JSON.stringify(nach && nach.bereit)}. Les cartes cessent de dire « aktiv » au prochain chargement ; le miroir s arrete en cinq minutes au plus.`);
    return nach && nach.aktiv === false ? 0 : 1;
  }

  // l adresse, puis la sonde, puis l interrupteur
  await sql(D.welt, `update public.push_uhr set dispatch_url = '${url}', geaendert_am = now() where id = 1`);
  const avant = await q1("select letzter_lauf from public.push_uhr where id = 1");
  const t0 = avant && avant.letzter_lauf ? Date.parse(avant.letzter_lauf) : 0;
  const tic = await q1("select public.push_uhr_ticken(true) as r");
  log(`sonde    : tic « ${tic && tic.r} »`);
  if (!tic || (tic.r !== "probe" && tic.r !== "aufgerufen")) {
    err(`la sonde n est pas partie (« ${tic && tic.r} ») : interrupteur laisse bas`);
    return 1;
  }
  let puls = null;
  for (let i = 0; i < (d.geduld || 15); i++) {
    await pause(3000);
    const z = await q1("select letzter_lauf, letzter_lauf_ok, letzter_grund from public.push_uhr where id = 1");
    if (z && z.letzter_lauf && Date.parse(z.letzter_lauf) > t0) { puls = z; break; }
    // un echec HTTP (401, 404, 500) ne rend pas de pouls : le tic suivant le lit
    if (i === 5) await q1("select public.push_uhr_ticken(true) as r");
  }
  if (!puls || !puls.letzter_lauf_ok) {
    const z = await q1("select letzter_grund, letzter_lauf_ok from public.push_uhr where id = 1");
    err(`la sonde n a pas rendu de pouls reussi (motif « ${(puls && puls.letzter_grund) || (z && z.letzter_grund) || "aucune reponse"} ») : interrupteur laisse BAS`);
    return 1;
  }
  await sql(D.welt, "update public.push_uhr set aktiv = true, geaendert_am = now() where id = 1");
  const nach = await q1(LESEN_UHR);
  log(`interrupteur LEVE : aktiv=${nach && nach.aktiv}, bereit=${JSON.stringify(nach && nach.bereit)}`);
  return nach && nach.bereit && nach.bereit.eingerichtet === true ? 0 : 1;
}

if (istEinstieg(import.meta.url, process.argv[1])) {
  hauptlauf(process.argv).then((c) => { process.exitCode = c; })
    .catch((e) => { console.error(`ECHEC : ${String((e && e.message) || e).slice(0, 300)}`); process.exitCode = 1; });
}
