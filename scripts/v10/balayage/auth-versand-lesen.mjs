// ============================================================
//  V10 · L'ENVOI DES COURRIELS D'AUTHENTIFICATION — LECTURE SEULE.
//  (Wortlaut 335, 01.10.2026 : « corrirge egalement le serveur stmp pour l
//   envoie des mails en production ».)
//
//  CE QUE CET OUTIL FAIT : il LIT, dans les deux mondes, le réglage d'envoi
//  de l'authentification Supabase (serveur SMTP, port, expéditeur, quota,
//  adresses de retour) et les dernières erreurs d'envoi du journal. Il
//  n'écrit RIEN, dans aucun monde, et il n'a aucun drapeau pour le faire.
//
//  CE QU'IL NE MONTRE JAMAIS : le mot de passe SMTP (l'API le masque déjà ;
//  ici le champ n'est pas lu du tout), ni l'identifiant SMTP en entier.
//
//  Usage : node scripts/v10/balayage/auth-versand-lesen.mjs [staging|production]
// ============================================================
import { refs, jeton } from "./sql-mondes.mjs";

const API = "https://api.supabase.com/v1/projects";
const welten = process.argv[2] ? [process.argv[2]] : ["staging", "production"];
const kopf = { Authorization: `Bearer ${jeton()}` };
const kurz = (v) => (v == null || v === "" ? "(vide)" : String(v));
const maske = (v) => (v ? String(v).replace(/^(.{3}).*(@.*)?$/, (m, a, b) => `${a}…${b || ""}`) : "(vide)");

for (const welt of welten) {
  const ref = refs[welt];
  if (!ref) { console.log(`${welt} : référence absente`); continue; }
  console.log(`\n── ${welt.toUpperCase()} (${ref.slice(0, 4)}…)`);
  try {
    const r = await fetch(`${API}/${ref}/config/auth`, { headers: kopf, signal: AbortSignal.timeout(60_000) });
    if (!r.ok) { console.log(`   réglage illisible : HTTP ${r.status}`); continue; }
    const c = await r.json();
    const eigen = !!(c.smtp_host && c.smtp_user);
    console.log(`   SMTP propre           : ${eigen ? "OUI" : "NON (service interne de Supabase : n'envoie qu'aux membres du projet, quelques courriels par heure)"}`);
    console.log(`   serveur · port        : ${kurz(c.smtp_host)} · ${kurz(c.smtp_port)}`);
    console.log(`   identifiant           : ${maske(c.smtp_user)}`);
    console.log(`   mot de passe posé     : ${c.smtp_pass ? "oui" : "NON"}`);
    console.log(`   expéditeur            : ${kurz(c.smtp_sender_name)} <${kurz(c.smtp_admin_email)}>`);
    console.log(`   délai entre 2 envois  : ${kurz(c.smtp_max_frequency)} s`);
    console.log(`   quota par heure       : ${kurz(c.rate_limit_email_sent)}`);
    console.log(`   courriel activé       : ${kurz(c.external_email_enabled)} · confirmation automatique : ${kurz(c.mailer_autoconfirm)}`);
    console.log(`   Site URL              : ${kurz(c.site_url)}`);
    console.log(`   adresses de retour    : ${kurz(c.uri_allow_list)}`);
  } catch (e) { console.log(`   réglage illisible : ${e.message}`); }
  // Les dernières erreurs d'envoi du journal d'authentification (24 h).
  try {
    const sql = "select timestamp, event_message from auth_logs where event_message ilike '%mail%' and (event_message ilike '%error%' or event_message ilike '%fail%' or event_message ilike '%smtp%') order by timestamp desc limit 8";
    const u = `${API}/${ref}/analytics/endpoints/logs?sql=${encodeURIComponent(sql)}`;
    const r = await fetch(u, { headers: kopf, signal: AbortSignal.timeout(60_000) });
    if (!r.ok) { console.log(`   journal illisible : HTTP ${r.status}`); continue; }
    const j = await r.json();
    // Un journal qui répond « erreur » n'est pas un journal SANS erreur d'envoi :
    // il n'a pas été lu, et cela se dit (mesuré le 01.10 : « Backend error »).
    if (j && j.error) { console.log(`   journal illisible : ${String(j.error).slice(0, 120)}`); continue; }
    const zeilen = (j && j.result) || [];
    console.log(`   erreurs d'envoi au journal (24 h) : ${zeilen.length}`);
    for (const z of zeilen) {
      let m = String(z.event_message || "");
      try { const o = JSON.parse(m); m = [o.msg, o.error, o.path].filter(Boolean).join(" · "); } catch { /* texte brut */ }
      const t = new Date(Number(z.timestamp) / 1000).toISOString().slice(0, 16).replace("T", " ");
      console.log(`     ${t}  ${m.replace(/[\w.+-]+@[\w.-]+/g, "<adresse>").slice(0, 220)}`);
    }
  } catch (e) { console.log(`   journal illisible : ${e.message}`); }
}
process.exit(0);
