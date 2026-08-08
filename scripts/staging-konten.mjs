// ============================================================
//  RECRÉER LES COMPTES DE PRODUCTION DANS LE STAGING — 08.08.2026.
//
//  Le staging a sa propre base : les comptes de production n'y existent pas.
//  Ce script recopie les UTILISATEURS et leur PROFIL (rôle, sous-rôle,
//  droles[], rattachement Mitarbeiter) — jamais les données métier.
//
//  Il garde le MÊME identifiant (uuid) qu'en production : les profils, les
//  rattachements `mitarbeiter_id` et tout ce qui pointe sur un utilisateur
//  restent cohérents entre les deux mondes.
//
//  Les mots de passe sont GÉNÉRÉS ici — ceux de production ne sont ni lus,
//  ni copiables (Supabase ne stocke que leur empreinte). Ils sont écrits
//  dans `.env.staging.users`, ignoré par git (.gitignore : .env.*).
//
//  Rejouable : un compte déjà présent est mis à jour, pas dupliqué.
//
//  USAGE :  node scripts/staging-konten.mjs
//           node scripts/staging-konten.mjs --dry     (montre, n'écrit rien)
// ============================================================
import fs from "node:fs";
import process from "node:process";

const PROD = "uvtruhrykxkvjutbzkup";
const STAGING = "sbiwnyrmfroabvnbjslj";
const DRY = process.argv.includes("--dry");

const KEY_PROD = process.env.KEY_PROD;
const KEY_STAGING = process.env.KEY_STAGING;
if (!KEY_PROD || !KEY_STAGING) {
  console.error("KEY_PROD et KEY_STAGING (clés service_role) doivent être fournies.");
  process.exit(1);
}

const api = (ref, key) => async (chemin, opts = {}) => {
  const r = await fetch(`https://${ref}.supabase.co${chemin}`, {
    ...opts,
    headers: { apikey: key, Authorization: `Bearer ${key}`,
      "Content-Type": "application/json", ...(opts.headers || {}) },
  });
  const t = await r.text();
  let j = null;
  try { j = t ? JSON.parse(t) : null; } catch { /* texte brut */ }
  return { ok: r.ok, statut: r.status, corps: j, brut: t };
};
const prod = api(PROD, KEY_PROD);
const stag = api(STAGING, KEY_STAGING);

// ---------- 1. LIRE LA PRODUCTION ----------
const uRes = await prod("/auth/v1/admin/users?per_page=200");
if (!uRes.ok) { console.error("lecture users prod:", uRes.brut.slice(0, 200)); process.exit(1); }
const users = uRes.corps.users || [];

const pRes = await prod("/rest/v1/profiles?select=*");
if (!pRes.ok) { console.error("lecture profiles prod:", pRes.brut.slice(0, 200)); process.exit(1); }
const profils = new Map((pRes.corps || []).map((p) => [p.id, p]));

console.log(`Production : ${users.length} comptes · ${profils.size} profils\n`);

// ---------- 2. RECRÉER DANS LE STAGING ----------
// Mots de passe SIMPLES et retenables — josan001, josan002… Choix assumé :
// c'est un bac à sable sans une seule donnée réelle, et un mot de passe
// qu'on ne peut pas taper de tête ne sert à personne pour essayer.
// Ils n'ouvrent QUE le staging ; la production garde les siens, inchangés.
const motDePasse = (i) => "josan" + String(i + 1).padStart(3, "0");
const lignes = [];
let crees = 0, majs = 0, echecs = 0;

// Les profils Disposition d'abord — ce sont eux qu'on utilise pour essayer.
const rang = (u) => {
  const p = profils.get(u.id) || {};
  return (p.drole === "master" ? 0 : p.role === "disposition" ? 1 : 2);
};
users.sort((a, b) => rang(a) - rang(b) || String(a.email).localeCompare(String(b.email)));

for (const [i, u] of users.entries()) {
  const p = profils.get(u.id) || {};
  const mdp = motDePasse(i);
  const etiquette = `${p.role || "?"}/${p.drole || "—"}`;

  if (DRY) {
    console.log(`  [essai] ${u.email}  ${etiquette}`);
    continue;
  }

  // a) le compte — même uuid qu'en production
  let r = await stag("/auth/v1/admin/users", {
    method: "POST",
    body: JSON.stringify({ id: u.id, email: u.email, password: mdp,
      email_confirm: true }),
  });

  // déjà présent → on remet seulement le mot de passe
  if (!r.ok && /already|exist|duplicate/i.test(r.brut)) {
    r = await stag(`/auth/v1/admin/users/${u.id}`, {
      method: "PUT", body: JSON.stringify({ password: mdp, email_confirm: true }),
    });
    if (r.ok) majs++;
  } else if (r.ok) crees++;

  if (!r.ok) {
    echecs++;
    console.log(`  ✗ ${u.email} — ${r.statut} ${String(r.brut).slice(0, 110)}`);
    continue;
  }

  // b) le PROFIL, à l'identique (le trigger a pu en créer un vide : on écrase)
  const champs = {
    id: u.id, email: u.email,
    role: p.role ?? null, drole: p.drole ?? null, droles: p.droles ?? [],
    mitarbeiter_id: p.mitarbeiter_id ?? null, aktiv: p.aktiv ?? true,
    name: p.name ?? null, rolle: p.rolle ?? null,
  };
  const pr = await stag("/rest/v1/profiles?on_conflict=id", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify(champs),
  });
  if (!pr.ok) console.log(`  ⚠ profil ${u.email} — ${pr.statut} ${String(pr.brut).slice(0, 110)}`);

  lignes.push(`${(u.email || "").padEnd(34)} ${etiquette.padEnd(26)} ${mdp}`);
  console.log(`  ✓ ${(u.email || "").padEnd(34)} ${etiquette}`);
}

if (DRY) { console.log("\n(essai — rien n'a été écrit)"); process.exit(0); }

// ---------- 3. LES MOTS DE PASSE, DANS UN FICHIER IGNORÉ PAR GIT ----------
const entete = [
  "# ============================================================",
  "#  COMPTES DU STAGING — générés le 08.08.2026.",
  "#",
  "#  Ils n'ouvrent QUE https://josan-app-staging.josan-cockpit.workers.dev",
  "#  Les mots de passe de production ne sont pas lisibles (Supabase n'en",
  "#  garde que l'empreinte) : ceux-ci sont nouveaux et sans rapport.",
  "#",
  "#  Fichier ignoré par git (.gitignore : .env.*). Il n'existe nulle part",
  "#  ailleurs — le regénérer relance ce script.",
  "# ============================================================",
  "", "# e-mail                            rôle/sous-rôle             mot de passe",
].join("\n");
fs.writeFileSync(".env.staging.users", entete + "\n" + lignes.join("\n") + "\n");

console.log(`\n${crees} créé(s) · ${majs} mis à jour · ${echecs} échec(s)`);
console.log("Mots de passe → .env.staging.users (ignoré par git)");
