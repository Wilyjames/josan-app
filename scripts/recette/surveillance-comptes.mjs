// ============================================================
//  LAUF 4 · APRÈS — SURVEILLANCE DE LA PREMIÈRE HEURE APRÈS LE DÉPLOIEMENT DES ÉCRANS MA / KOMM.
//
//  NE LIT QUE DES COMPTES. Aucune ligne, aucun texte, aucun nom, aucun identifiant : chaque
//  requête rend un nombre (ou un nombre par domaine / rôle / action). Aucune écriture.
//
//  Réutilise les gardes de scripts/k4/notif-kv-messung.mjs (même API de gestion, mêmes refs) :
//    · `nurLesen` : un seul SELECT, ni `;`, ni commentaire, ni dollar, aucun mot d'écriture ou de
//      transaction — sinon la requête n'est même pas envoyée ;
//    · `begin transaction read only; … ; rollback;` autour de chaque requête ;
//    · `zugangPruefen` : ref de staging ou de production seulement (exit 2), jeton présent (exit 1),
//      VÉRIFIÉS AVANT tout appel réseau. Le jeton vient de l'environnement et n'est jamais affiché.
//
//  Usage (A, pas les lots) :
//    SUPABASE_ACCESS_TOKEN=… node scripts/recette/surveillance-comptes.mjs --ref <ref> [--fenster 15] [--versatz 0] [--json]
//    node scripts/recette/surveillance-comptes.mjs --trocken [--fenster 15]   → affiche les requêtes, aucun réseau
//  --fenster : minutes comptées (1–240, défaut 15) ; --versatz : décalage de la fenêtre dans le passé
//  (0–20160 min ; 10080 = la même fenêtre il y a 7 jours, la référence).
//  Exit 0 lu · 1 jeton absent · 2 ref refusée · 3 erreur de lecture (AUCUN verdict).
//  Les seuils et les gestes sont dans docs/AUTOPILOT/VT2609/LAUF-4/SURVEILLANCE-PROD-ECRANS.md.
// ============================================================
import process from "node:process";
import { nurLesen, zugangPruefen, STAGING } from "../k4/notif-kv-messung.mjs";

const zahl = (argv, k, d, min, max) => { const i = argv.indexOf(k); const n = i >= 0 ? Number(argv[i + 1]) : d; return Math.max(min, Math.min(max, Number.isFinite(n) ? Math.trunc(n) : d)); };
export const fenster = (argv) => zahl(argv, "--fenster", 15, 1, 240);
export const versatz = (argv) => zahl(argv, "--versatz", 0, 0, 20160);

/** Les requêtes de comptes. `f` et `v` sont des entiers bornés (jamais une chaîne de l'appelant). */
export function abfragen(f = 15, v = 0) {
  const F = Number(f) | 0, V = Number(v) | 0;
  const zeit = (col) => `${col} > now() - interval '${F + V} minutes' and ${col} <= now() - interval '${V} minutes'`;
  return {
    // M1 — erreurs client remontées (errorLog.js → logEreignis, domaene system, aktion client_fehler ; sante-prod S2)
    client_fehler: `select count(*)::bigint as n from public.event_log where ${zeit("am")} and domaene = 'system' and aktion = 'client_fehler' and not demo`,
    // M2 — écritures refusées : les gardes de l'app (torWache / schreibWache → zugriff_verweigert, par domaine et rôle)
    verweigert: `select coalesce(domaene, '?') as domaene, coalesce(rolle, '?') as rolle, count(*)::bigint as n from public.event_log where ${zeit("am")} and aktion like '%verweigert' and not demo group by 1, 2 order by 3 desc limit 20`,
    // M2b — écritures mises de côté par le client (file d'attente : conflit de version, rejet serveur)
    ausstand: `select aktion, count(*)::bigint as n from public.event_log where ${zeit("am")} and aktion like 'ausstand%' and not demo group by 1 order by 2 desc limit 10`,
    // M2c — collisions de version au serveur (compteur du jour, cumulatif : on compare deux lectures)
    kollisionen_heute: "select coalesce(sum(n), 0)::bigint as n from public.kv_kollision_zaehler where tag = current_date",
    // M3 — avis envoyés : cloches créées, dont celles parties en push
    glocken: `select count(*)::bigint as n, count(push_gesendet_am)::bigint as push from public.notifications where ${zeit("created_at")}`,
    // M4 — utilisateurs actifs : auteurs distincts au journal, profils distincts qui ont écrit (quittances)
    aktive_akteure: `select count(distinct akteur)::bigint as n from public.event_log where ${zeit("am")} and akteur is not null and not demo`,
    aktive_schreiber: `select count(distinct profil)::bigint as n, count(*)::bigint as schreibungen from public.schreib_quittungen where ${zeit("am")}`,
    // M5 — le Team MA parle-t-il ? Messages écrits par des comptes de rôle mitarbeiter (conversations + groupes Team).
    // Compte seul, ni texte ni auteur. Une panne d'affichage rattrapée par une barrière d'erreur ne laisse pas de client_fehler :
    // ce compte, lui, tombe à 0.
    ma_nachrichten: `select (select count(*) from public.nachrichten n join public.profiles p on p.id = n.autor_id where ${zeit("n.created_at")} and p.role = 'mitarbeiter')::bigint as n, (select count(*) from public.team_gruppen_nachrichten g join public.profiles p on p.id = g.von where ${zeit("g.am")} and p.role = 'mitarbeiter')::bigint as gruppen`,
  };
}

async function apiLesen(ref, token, query) {
  const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query: `begin transaction read only;\n${nurLesen(query)};\nrollback;` }),
    signal: AbortSignal.timeout(120_000),
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`API ${r.status} : ${t.slice(0, 160)}`);
  return JSON.parse(t);
}

/** Une lecture complète via `lesen(sql) → rows` (API ou PGlite, toujours en lecture seule). */
export async function lesungNehmen(lesen, q) {
  const aus = {};
  for (const [k, sql] of Object.entries(q)) aus[k] = await lesen(nurLesen(sql));
  return aus;
}

export function zeilen(l) {
  const n = (rows, k = "n") => Number((rows && rows[0] && rows[0][k]) || 0);
  const out = [
    `M1 client_fehler            ${n(l.client_fehler)}`,
    `M2 zugriff_verweigert       ${(l.verweigert || []).reduce((s, r) => s + Number(r.n), 0)}  ${(l.verweigert || []).map((r) => `${r.domaene}/${r.rolle}=${r.n}`).join(" ")}`,
    `M2b ausstand (client)       ${(l.ausstand || []).reduce((s, r) => s + Number(r.n), 0)}  ${(l.ausstand || []).map((r) => `${r.aktion}=${r.n}`).join(" ")}`,
    `M2c kollisionen (jour)      ${n(l.kollisionen_heute)}`,
    `M3 glocken / dont push      ${n(l.glocken)} / ${n(l.glocken, "push")}`,
    `M4 akteure / schreiber      ${n(l.aktive_akteure)} / ${n(l.aktive_schreiber)} (écritures ${n(l.aktive_schreiber, "schreibungen")})`,
    `M5 messages MA chat/gruppen ${n(l.ma_nachrichten)} / ${n(l.ma_nachrichten, "gruppen")}`,
  ];
  return out;
}

async function main() {
  const argv = process.argv.slice(2);
  const f = fenster(argv), v = versatz(argv);
  const q = abfragen(f, v);
  if (argv.includes("--trocken")) { for (const [k, sql] of Object.entries(q)) console.log(`${k}: ${nurLesen(sql)}`); return; }
  const z = zugangPruefen(argv, process.env);
  if (z.exit) { console.error(z.grund); process.exit(z.exit); }
  console.log(`Umgebung: ${z.ref === STAGING ? "Staging" : "Produktion"} · nur lesend · Fenster ${f} min · Versatz ${v} min · ${new Date().toISOString()}`);
  let l;
  try { l = await lesungNehmen((sql) => apiLesen(z.ref, z.token, sql), q); }
  catch (e) { console.error("Lesefehler, KEIN Urteil :", String((e && e.message) || e).slice(0, 200)); process.exit(3); }
  if (argv.includes("--json")) console.log(JSON.stringify(l, null, 1));
  else for (const s of zeilen(l)) console.log(s);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((e) => { console.error("Fehler, KEIN Urteil :", String((e && e.message) || e).slice(0, 200)); process.exit(3); });
}
