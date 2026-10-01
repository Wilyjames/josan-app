// ============================================================
//  L5 · 01.10.2026 — LA RÉAUTHENTIFICATION DE L'HÔTE QUI QUITTE LE MODE
//  CLIENT (concept LN digital v1, §3.5 : « Quitter ce mode pour revenir au
//  profil exige une réauthentification de l'hôte »).
//
//  POURQUOI UN FICHIER À PART. `lib/dokument/kundenmodus.js` est pur ; ceci
//  parle au serveur d'authentification. Le client Supabase se charge À LA
//  DEMANDE (import dynamique) : ni l'écran du document ni ses bancs ne
//  tirent l'authentification au chargement.
//
//  CE QUE LA FONCTION PROUVE, ET CE QU'ELLE NE PROUVE PAS. Elle demande au
//  serveur si le mot de passe tapé est celui du compte DÉJÀ connecté sur cet
//  appareil (l'adresse vient de la session, jamais d'un champ que le client
//  pourrait remplir). Une réponse positive prouve que quelqu'un connaît ce
//  mot de passe — rien de plus, et c'est exactement ce que le concept
//  demande. Elle ne lit, n'écrit et ne garde aucun mot de passe.
//
//  QUATRE ISSUES, et chacune nomme ce qui reste possible :
//   · `{ ok: true }` ;
//   · `gastgeber_ohne_passwort` — rien tapé ;
//   · `gastgeber_ohne_netz` — pas de réseau, ou un serveur muet au-delà de
//     l'échéance (le n°S70 a mesuré qu'une connexion peut ne jamais
//     répondre) : la déconnexion reste ouverte ;
//   · `gastgeber_ohne_anmeldung` — pas de session sur cet appareil (démo,
//     mode local) : la déconnexion reste ouverte ;
//   · `gastgeber_nicht_bestaetigt` — le serveur a dit non.
//
//  Qui la lance : `KundenModusAusgang` (KundenModus.jsx), au geste
//  « Entsperren ». Qui reçoit : ce même écran, qui lève le verrou ou montre
//  le refus.
// ============================================================
import { ausgangRefus } from "./dokument/kundenmodus.js";

const ECHEANCE_MS = 15000;

export async function gastgeberPruefen(passwort, { online = null, laden = null } = {}) {
  const pw = String(passwort == null ? "" : passwort);
  if (!pw.trim()) return { refus: ausgangRefus("gastgeber_ohne_passwort") };
  const netz = online === null
    ? (typeof navigator !== "undefined" && navigator ? navigator.onLine !== false : true)
    : !!online;
  if (!netz) return { refus: ausgangRefus("gastgeber_ohne_netz") };
  let supabase;
  try {
    const m = typeof laden === "function" ? await laden() : await import("../supabase.js");
    supabase = m && m.supabase ? m.supabase : null;
  } catch { supabase = null; }
  if (!supabase || !supabase.auth) return { refus: ausgangRefus("gastgeber_ohne_anmeldung") };
  let email;
  try {
    const r = await supabase.auth.getSession();
    const s = r && r.data ? r.data.session : null;
    email = s && s.user && s.user.email ? String(s.user.email) : null;
  } catch { email = null; }
  if (!email) return { refus: ausgangRefus("gastgeber_ohne_anmeldung") };
  let uhr = null;
  const stille = new Promise((res) => { uhr = setTimeout(() => res({ stumm: true }), ECHEANCE_MS); });
  try {
    const r = await Promise.race([supabase.auth.signInWithPassword({ email, password: pw }), stille]);
    if (r && r.stumm) return { refus: ausgangRefus("gastgeber_ohne_netz") };
    if (r && r.error) {
      const st = r.error.status;
      // Un 400/401/422 est un « non » du serveur ; le reste (0, 5xx, réseau)
      // n'en est pas un, et ne se raconte pas comme un mauvais mot de passe.
      return { refus: ausgangRefus(st && st >= 400 && st < 500 ? "gastgeber_nicht_bestaetigt" : "gastgeber_ohne_netz") };
    }
    return { ok: true };
  } catch {
    return { refus: ausgangRefus("gastgeber_ohne_netz") };
  } finally { clearTimeout(uhr); }
}

/**
 *  LA SORTIE DE SECOURS QUAND L'HÔTE N'A PAS PASSÉ LA SIENNE. L'hôte de la
 *  maison (`App` → `MA`) tient déjà une déconnexion éprouvée (AuthGate,
 *  n°338/n°339) : c'est elle que MaDokument doit recevoir (`onAbmelden`,
 *  ligne d'hôte au rapport L5). Tant qu'elle n'est pas posée, celle-ci évite
 *  l'impasse : le magasin de session de CET appareil est vidé
 *  (`sitzungOertlichSchliessen`, supabase.js : aucun réseau requis), puis la
 *  page se recharge — et retombe sur l'écran de connexion, jamais sur le
 *  profil du Sakra.
 *
 *  POURQUOI PAS `auth.signOut` ICI. L'inventaire de la maison
 *  (`abmelden-nur-dieses-geraet.test.js`, ⑬) tient la liste fermée des appels
 *  à `signOut` : deux dans AuthGate, un dans supabase.js. Un quatrième, posé
 *  dans un fichier de secours, serait une porte de départ que personne ne
 *  classe. La vraie déconnexion reste celle de l'hôte ; celle-ci n'est que
 *  le vidage local que supabase.js expose déjà pour ce cas (S70).
 */
export async function gastgeberAbmelden({ laden = null, neuLaden = true } = {}) {
  let m;
  try { m = typeof laden === "function" ? await laden() : await import("../supabase.js"); } catch { m = null; }
  let ok = false;
  try {
    if (m && typeof m.sitzungOertlichSchliessen === "function") ok = Array.isArray(m.sitzungOertlichSchliessen());
  } catch { ok = false; }
  if (neuLaden && typeof location !== "undefined" && location && typeof location.reload === "function") {
    try { location.reload(); } catch { /* banc sans page */ }
  }
  return { ok };
}
