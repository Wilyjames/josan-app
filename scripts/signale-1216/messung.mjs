#!/usr/bin/env node
// =============================================================================
// scripts/signale-1216/messung.mjs — SIGNALE 16.12 : les Glocken par profil et par type sur 30 jours, AVANT (prod, lecture
// seule) et APRÈS simulé avec la source (src/modules/signale1216/signalPlan.js) et la migration 20261216300000_signale_v2.
//   node scripts/signale-1216/messung.mjs --ref prod [--json]
// · NUR LESEND : chaque requête passe par `nurLesend` puis « begin transaction read only; … ; rollback; » avec read_only:true.
// · AGRÉGATS seulement : type, profil, comptes. Aucun id, aucun nom, aucun texte de cloche. Le jeton ne s'imprime jamais.
// · Paie : tout type dont le nom contient « lohn » est EXCLU dans le SQL (non lu).
// =============================================================================
import process from "node:process";
import { nurLesend, refErlaubt, PRODUKTION, STAGING } from "../domaenen/verlauf-messung.mjs";
import { planZeilen } from "./migration-schreiben.mjs";

export const ABFRAGEN = {
  // un groupe = (type, profil de l'adresse, profil du compte) ; faelle = faits distincts ; tage = (compte, jour) distincts
  gruppen: `select n.typ,
      case when n.an like 'dispo:%' then substr(n.an, 7) when n.an like 'konto:%' or n.an like 'ma:%' then 'person' else 'andere' end an_profil,
      coalesce(case when p.role = 'mitarbeiter' then 'mitarbeiter' else p.drole end, 'unbekannt') konto_profil,
      count(*)::int n, count(n.gelesen_am)::int gelesen,
      count(distinct coalesce(n.quelle_id, n.titel || '|' || (n.created_at at time zone 'Europe/Berlin')::date))::int faelle,
      count(distinct (n.empfaenger_id, (n.created_at at time zone 'Europe/Berlin')::date))::int tage
    from public.notifications n left join public.profiles p on p.id = n.empfaenger_id
   where n.created_at > now() - interval '30 days' and n.typ !~* 'lohn'
   group by 1, 2, 3`,
  schalter: `select k, coalesce((select value ->> k from public.app_config where key = 'read_from'), '(absent)') wert
    from unnest(array['concept:signale_v2_1216', 'netz:signal_einmal_1204', 'kraftstoff:lexoffice_1201', 'fix:nur_hauptprofil_1213']) k`,
};

async function lesen(ref, sql) {
  const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.SUPABASE_ACCESS_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query: `begin transaction read only; ${nurLesend(sql)}; rollback;`, read_only: true }),
    signal: AbortSignal.timeout(300_000),
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`${r.status} ${t.slice(0, 200)}`);
  return JSON.parse(t);
}

/** L'après simulé, par profil de compte : ce que le déclencheur laisse, plus ce que le porteur reçoit, digest en jours. */
export function simulieren(gruppen) {
  const plan = new Map(planZeilen().map((z) => [z.typ, z]));
  const vor = {}, nach = {}, push = { vor: 0, nach: 0 };
  const add = (o, k, n) => { o[k] = (o[k] || 0) + n; };
  const umgeleitet = new Map();   // typ → faits
  // les profils qui ont un titulaire principal (un compte de ce drole a reçu une cloche adressée à ce profil)
  const halter = new Set(gruppen.filter((g) => g.konto_profil === g.an_profil).map((g) => g.an_profil));
  for (const g of gruppen) {
    add(vor, g.konto_profil, g.n);
    push.vor += g.n;
    const z = plan.get(g.typ);
    if (!z) { add(nach, g.konto_profil, g.n); push.nach += g.n; continue; }
    const bureau = g.an_profil !== "person" && g.an_profil !== "andere";
    if (bureau && z.profile.length > 0 && !z.profile.includes(g.an_profil)) { umgeleitet.set(g.typ, Math.max(umgeleitet.get(g.typ) || 0, g.faelle)); continue; }
    if (bureau && g.an_profil === "master" && !z.profile.includes("master")) continue;
    if (bureau && g.konto_profil !== g.an_profil && !z.profile.includes(g.konto_profil) && halter.has(g.an_profil)) continue;
    if (z.kanal === "digest") { add(nach, g.konto_profil, g.tage); continue; }   // une Sammelmeldung par compte et par jour
    add(nach, g.konto_profil, g.n);
    if (z.kanal === "sofort") push.nach += g.n;
  }
  for (const [typ, faelle] of umgeleitet) {
    const z = plan.get(typ);
    for (const p of z.profile) add(nach, p, faelle);   // ≈ un compte par profil porteur
    if (z.kanal === "sofort") push.nach += faelle * z.profile.length;
  }
  return { vor, nach, push };
}

async function main() {
  const argv = process.argv.slice(2);
  const i = argv.indexOf("--ref");
  const ref = i >= 0 ? ({ prod: PRODUKTION, staging: STAGING }[argv[i + 1]] || argv[i + 1]) : null;
  if (!refErlaubt(ref)) { console.error("--ref <staging|prod>"); process.exit(2); }
  if (!process.env.SUPABASE_ACCESS_TOKEN) { console.error("SUPABASE_ACCESS_TOKEN fehlt"); process.exit(2); }
  const gruppen = await lesen(ref, ABFRAGEN.gruppen);
  const schalter = await lesen(ref, ABFRAGEN.schalter);
  const sim = simulieren(gruppen);
  const aus = { am: new Date().toISOString().slice(0, 16), schalter, ...sim, typen: gruppen.length };
  if (argv.includes("--json")) { console.log(JSON.stringify({ ...aus, gruppen }, null, 1)); return; }
  console.log(JSON.stringify(aus, null, 1));
}

if (process.argv[1] && process.argv[1].endsWith("messung.mjs")) main().catch((e) => { console.error(String((e && e.message) || e).slice(0, 300)); process.exit(1); });
