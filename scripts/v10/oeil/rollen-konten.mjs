// ============================================================
//  V10 · LES COMPTES DE TEST PAR RÔLE (A1 — LES DROITS DU LIEU).
//
//  Ordre de le propriétaire du 28.08 : « ok cree les comptes de test pour les
//  roles ». Ce que ce script débloque : la branche AUTHENTIFIÉE d'A1,
//  restée structurellement bloquée depuis le 27.08 — « qui ouvre le
//  Lohn, qui lit, qui écrit, qui clôture » ne se prouve qu'en jouant
//  CHAQUE rôle à l'écran, et la production ne portait qu'un seul rôle
//  de test (droleListe replie sur ["master"]).
//
//  LES SEPT RÔLES, choisis pour couvrir A1 sur plusieurs Reviere — les
//  cinq d'origine (Lohn, R01) plus deux ajoutés le 28.08 pour R12
//  (Fuhrpark, Wortlaut 23) :
//    · master        Administrator      — voit TOUT, diagnose comprise
//    · chefin        Geschäftsführung   — voit tout SAUF diagnose
//    · lohn          Lohnbuchhaltung    — le métier : lohnauto+lohn+lohnmonat+loehne
//    · einsatzleiter Einsatzleitung     — le SUIVI de la paie, en LECTURE (Q23,
//                                          migration 20260902190000) ; côté
//                                          Fuhrpark, accès (Wortlaut 11) mais
//                                          LECTURE SEULE
//    · verwaltung    Verwaltung         — témoin négatif de la PAIE : il écrit
//                                          son territoire (verwaltung.write,
//                                          migration 20260902180000), jamais la paie
//    · kraftstoff    Kraftstoff         — Fuhrpark ENTIER en LECTURE SEULE (Wortlaut 23) ;
//                                          témoin de K-0166 : depuis le 02.09 il
//                                          n'écrit PLUS state:verwaltung
//    · fuhrpark      Fuhrpark           — le métier : Fuhrpark ENTIER, ÉCRIT
//
//  CE QUE LES DEUX MIGRATIONS DU 02.09.2026 ONT CHANGÉ SOUS CES COMPTES —
//  l'en-tête décrivait un état disparu ; il est remis à jour, pas effacé :
//   · 20260902180000 (n°403, part restante) : l'ÉCRITURE de state:verwaltung a
//     désormais son propre prédicat, `app_state_schreibbar`. Neuf rôles sur
//     seize la perdent — dont kraftstoff, le rôle qui avait servi à mesurer
//     K-0166 (POST → 201 sur un territoire dont il ne voit aucun écran) ;
//   · 20260902190000 (Q23) : `einsatzleiter` entre dans la serrure de la paie
//     en LECTURE (`lohn.select`), et l'écriture devient `lohn.write` — les
//     trois rôles qui écrivaient hier (lohn, geschaeftsfuehrung, administrator)
//     et personne d'autre.
//  DONC : le compte `einsatzleiter` n'est plus le témoin « lohnauto seul ». Il
//  est le témoin qui LIT le suivi Büro/Baustelle (`nurSuivi`, LohnBereich.jsx
//  l.1156) et à qui l'ÉCRITURE doit être refusée — un meilleur témoin qu'hier,
//  puisqu'il sépare les deux moitiés de la serrure. Ces comptes ne portent
//  aucun droit par eux-mêmes : ils portent un `drole`, et c'est la base qui
//  juge. Ce bloc dit ce qu'ils PROUVENT, jamais ce qu'ils accordent.
//
//  ── 03.09.2026, MATIN · LES TROIS MIGRATIONS QUI CHANGENT CE QUE CES
//  COMPTES PROUVENT (le propriétaire a tranché les 31 règles en bloc) ──
//   · 20260903031700 (rolle_aus_drole) : `unterkunft`, `fahrgemeinschaft` et
//     `projektmanager` reçoivent enfin leur RÔLE SERVEUR — le jeton porte le
//     claim `user_role`. Sans compte de test, personne ne pouvait le voir.
//   · 20260903090000 (Q13) : ces trois-là passent de ZÉRO à leurs permissions
//     MIROIR de l'écran — `plan.select` + `mitarbeiter.select` pour les trois,
//     `presence.select` pour les deux satellites, `fuhrpark.select` pour la
//     Fahrgemeinschaft, `rentabilitaet.select` pour le Projektmanager. Et
//     JAMAIS `lohn.select`, `lohnsatz.select`, `verwaltung.write`,
//     `personal.select` : c'est ce « faux ailleurs » qui se mesure.
//   · 20260903091000 (Q15) : la paie a désormais DEUX ÉTAGES. `lohnsatz.select`
//     (les taux nominatifs) reste aux trois rôles d'hier — administrator,
//     geschaeftsfuehrung, lohn ; `einsatzleiter` garde `lohn.select` (le suivi
//     et ses euros, Q16) et PERD `state:lohnsaetze`. Le compte `einsatzleiter`
//     devient donc le témoin de la COUPURE elle-même : un rôle qui lit un étage
//     et pas l'autre. C'est n370-serrure-kontrolle.mjs qui en juge.
//
//  LE SECRET : un seul mot de passe, tiré au hasard à la création,
//  posé au coffre DPAPI de Windows (%USERPROFILE%\JosanV10\
//  rollen-konten.credential.xml, chiffré pour ce compte Windows seul).
//  Il ne passe JAMAIS par une sortie, un fichier du dépôt, un registre
//  ou git — même doctrine que le coffre du n°181. Un compte déjà
//  présent n'est PAS re-créé ni son mot de passe changé.
//
//  CE QUE CE SCRIPT NE FAIT PAS : toucher un compte réel. Il ne crée et
//  ne modifie que les adresses @josan-test.invalid ci-dessous — les sept de
//  la campagne, les TROIS de Q13 (03.09) et le Mitarbeiter de q26.
//  Ces comptes partent au reset final, comme les P-R01-*.
//
//  Usage : node scripts/v10/oeil/rollen-konten.mjs [--pruefen]
//  Sortie : VERT/ROUGE, et le compte rendu par rôle. Jamais un secret.
//  Code de sortie : 0 si tout est posé, 1 dès qu'un rôle est en échec ou
//  manquant (02.09 — la dernière ligne annonçait « VERT » même après des
//  rouges par rôle, et `process.exit` coupait la sortie avant qu'elle
//  s'écoule sur un tuyau ; le verdict compte désormais ses propres échecs).
// ============================================================
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { homedir } from "node:os";
import process from "node:process";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const NUR_PRUEFEN = process.argv.includes("--pruefen");

export const ROLLEN = [
  { drole: "master", mail: "p-rolle-master@josan-test.invalid", was: "Administrator — voit tout, diagnose comprise" },
  { drole: "chefin", mail: "p-rolle-chefin@josan-test.invalid", was: "Geschaeftsfuehrung — tout sauf diagnose" },
  { drole: "lohn", mail: "p-rolle-lohn@josan-test.invalid", was: "Lohnbuchhaltung — le metier de la paie" },
  // 02.09 · migration 20260902190000 (Q23) : l'Einsatzleitung LIT la paie.
  { drole: "einsatzleiter", mail: "p-rolle-einsatzleiter@josan-test.invalid", was: "Einsatzleitung — LIT le suivi de la paie, ne l'ecrit pas (Q23)" },
  { drole: "verwaltung", mail: "p-rolle-verwaltung@josan-test.invalid", was: "Verwaltung — temoin negatif de la paie ; ecrit son propre territoire" },
  // 02.09 · migration 20260902180000 (n403) : kraftstoff perd verwaltung.write.
  { drole: "kraftstoff", mail: "p-rolle-kraftstoff@josan-test.invalid", was: "Kraftstoff — Fuhrpark en lecture seule ; n'ecrit plus state:verwaltung (K-0166)" },
  { drole: "fuhrpark", mail: "p-rolle-fuhrpark@josan-test.invalid", was: "Fuhrpark — le metier, Fuhrpark entier en ecriture" },
];

// ============================================================
//  03.09.2026 · LES TROIS PROFILS DE Q13 — CEUX QUI EXISTAIENT POUR LA BASE
//  ET N'Y POUVAIENT RIEN.
//
//  La migration 20260903090000 leur a donne leurs permissions MIROIR ; aucune
//  n'est prouvable sans un compte qui porte le drole. Ils sont declares A PART
//  de ROLLEN, et non fondus dedans, pour une raison de mesure : les sept
//  au-dessus existent en production depuis le 28.08 (une connexion refusee y
//  est un ROUGE), ces trois-la naissent avec ce tick (une connexion refusee y
//  est une PRECONDITION manquante — le compte n'est pas encore cree). Deux
//  faits opposes ne se disent pas sous le meme mot.
//
//  Ce qu'ils prouvent, une fois crees et joues (n370-serrure-kontrolle.mjs) :
//  authorize() VRAI sur leur miroir, FAUX partout ailleurs — et jamais un euro
//  de paie ni une piece du personnel.
// ============================================================
export const ROLLEN_Q13 = [
  { drole: "unterkunft", mail: "p-rolle-unterkunft@josan-test.invalid", neu: true,
    was: "Unterkunft (Q13) — plan+mitarbeiter+presence en lecture, rien d'autre" },
  { drole: "fahrgemeinschaft", mail: "p-rolle-fahrgemeinschaft@josan-test.invalid", neu: true,
    was: "Fahrgemeinschaft (Q13) — les trois memes + la flotte en lecture" },
  { drole: "projektmanager", mail: "p-rolle-projektmanager@josan-test.invalid", neu: true,
    was: "Projektmanager (Q13) — plan+mitarbeiter+rentabilitaet, aucun cout deplace" },
  // 05.09.2026 (20 h) — ORDRE DE LE PROPRIÉTAIRE : « tu crees les vrais profils qu il faut » pour
  // confirmer les corrections a l ecran. Les QUATRE profils Dispo qui n avaient encore
  // aucun compte de mesure : la matrice DISPO_ALLOW en compte quatorze, la campagne
  // n en jouait que dix. Meme coffre, meme mot de passe, meme prefixe.
  { drole: "teamleiter", mail: "p-rolle-teamleiter@josan-test.invalid", neu: true,
    was: "Teamleiter — Koordination, Ziele, Aufgaben, Berichte, Eskalationen ; decide l Urlaub (n96)" },
  { drole: "material", mail: "p-rolle-material@josan-test.invalid", neu: true,
    was: "Material — Lager, QR, Ausgabe, Rueckgabe, Verlust, Schaden ; un seul droit material (decision 17)" },
  { drole: "statistiker", mail: "p-rolle-statistiker@josan-test.invalid", neu: true,
    was: "Statistiker — la rentabilite sans les noms ; ni plan ni paie nominative" },
  { drole: "lnb", mail: "p-rolle-lnb@josan-test.invalid", neu: true,
    was: "LN-Management — les Leistungsnachweise, la Rechnung rattachee, jamais le Tankgeld" },
  // 08.10.2026 — LE SEIZIEME PROFIL, POUR LE LAUF 3 (concept du test d entreprise,
  // §8 voie 6). le propriétaire a lance cette commande le 08.10 pour creer le compte du
  // Qualitaetsmanagement, et rien n est ne : le profil existait dans l app
  // (roles.js#DROLE_ORDER, admin-accounts le connait depuis la clause 328) mais
  // pas dans cette liste. Quatrieme fois qu une liste de profils en oublie un.
  { drole: "qm", mail: "p-rolle-qm@josan-test.invalid", neu: true,
    was: "Qualitaetsmanagement — Abweichungen, Massnahmen, QM-Freigabe ; lit le Lohn sans l ecrire (309)" },
];

/** Les comptes de ROLE, tous ensemble : les sept de la campagne et les trois
 *  de Q13. La creation et `--pruefen` les traitent pareil ; seules les SONDES
 *  distinguent le compte historique du compte neuf. */
export const ALLE_ROLLEN = [...ROLLEN, ...ROLLEN_Q13];

// ============================================================
//  q26 / K-1334 — LE COMPTE MITARBEITER DE TEST (le propriétaire, 02.09 : « oui cree »).
//
//  Un compte de role Dispo ne sert a RIEN pour les ecrans du MITARBEITER : sa
//  Kraftstoff-Anfrage, ses propres Antraege, sa semaine se jouent depuis
//  l'autre porte de l'Anmeldung. Faute d'un tel compte, le volet l.238 de
//  RETEST-QUEUE.md (R12) etait injouable — K-0263, K-1380.
//
//  Ce n'est PAS un profil Dispo : `role = 'mitarbeiter'`, `drole = null`, et
//  `mitarbeiter_id` qui pointe le temoin. C'est exactement ce que pose
//  l'action « invite » de l'ecran Stammdaten (src/legacy/App.jsx l.8544),
//  sans courriel envoye a un domaine .invalid qui n'existe pas.
//
//  Le temoin : P-R01-VOLLZEIT (w3a8s42), le plus charge des temoins de
//  campagne — documents, Einsaetze, Nachweis, Urlaubskonto. Si le reset de
//  septembre l'emporte, SEULE cette ligne change : le compte reste, on le
//  repointe.
//
//  Il porte le MEME mot de passe que les comptes de role (un seul coffre,
//  jamais deux secrets a tenir).
// ============================================================
export const MITARBEITER_KONTEN_BASIS = [
  { mail: "p-rolle-mitarbeiter@josan-test.invalid", mitarbeiterId: "w3a8s42",
    was: "Mitarbeiter de test (q26) — temoin P-R01-VOLLZEIT" },
];
// ============================================================
//  10.09.2026 — LES QUINZE MITARBEITER DU CAHIER COMPLET (VT2609).
//  `--vt2609` ajoute un compte par homme du sol src/__tests__/vt2609/welt/
//  datensatz.json (ids m01…m15, tels que le semis les pose dans les
//  Stammdaten du staging). Même coffre, même mot de passe, même profil
//  Mitarbeiter (role mitarbeiter, drole null, mitarbeiter_id = l'id du sol).
//  Ces comptes partent au cleanup de la campagne (cahier, bloc BG, étape 7).
// ============================================================
export const VT2609_KONTEN = Array.from({ length: 15 }, (_, i) => {
  const nr = String(i + 1).padStart(2, "0");
  return { mail: `p-vt2609-m${nr}@josan-test.invalid`, mitarbeiterId: `m${nr}`,
    was: `VT2609 M${nr} — Mitarbeiter du cahier complet` };
});
export const MIT_VT2609 = process.argv.includes("--vt2609");
export const MITARBEITER_KONTEN = MIT_VT2609 ? [...MITARBEITER_KONTEN_BASIS, ...VT2609_KONTEN] : MITARBEITER_KONTEN_BASIS;

// ============================================================
//  LE PROFIL POSE, ET LE MANQUE NOMME (03.09 — reparation de q26).
//
//  CE QUI S'ETAIT PASSE. Le compte Mitarbeiter de q26 a bien ete cree le
//  02.09 a 15:55:29 (auth.users, courriel confirme) et n'a JAMAIS recu sa
//  ligne de profil : 0 ligne dans public.profiles, mesure du 03.09. Cause :
//  `public.profiles.droles` est NOT NULL (defaut '{}'), et ce seul compte
//  posait `droles: null`. Le POST tombait, le PATCH de secours renvoyait le
//  MEME null et tombait pareil ; l'identite restait, orpheline. Les sept
//  comptes de role, eux, passent `droles: [drole]` — et les sept ont leur
//  profil. Le differentiel designe la ligne.
//
//  Les deux profils se construisent donc ICI, une fois, exportes et mesures
//  au banc (src/__tests__/agenten-rollen-q26-mitarbeiter-konto.test.js) :
//  une colonne NOT NULL ne se decouvre pas en production.
// ============================================================

/** Le profil d'un compte de ROLE : un Dispo, `drole` et `droles` alignes. */
export const profilFuerRolle = (uid, r) => ({
  id: uid, email: r.mail, role: "disposition",
  drole: r.drole, droles: [r.drole], aktiv: true,
});

/** Le profil d'un compte MITARBEITER : aucune Dispo, mais un rattachement.
 *  `droles` vaut [] et jamais null — c'est exactement le defaut de la
 *  colonne, dit en clair plutot que laisse au hasard d'une omission. */
export const profilFuerMitarbeiter = (uid, m) => ({
  id: uid, email: m.mail, role: "mitarbeiter",
  drole: null, droles: [], mitarbeiter_id: m.mitarbeiterId, aktiv: true,
});

/** CE QUI MANQUE A UN COMPTE POUR SERVIR, en une phrase — ou null s'il sert.
 *
 *  Jusqu'au 03.09, `--pruefen` ne regardait que `auth.users` : il imprimait
 *  « present » et « VERT · 8/8 » sur un compte sans profil, incapable
 *  d'ouvrir un seul ecran. Un garde-fou qui atteste l'identite et jamais le
 *  profil ne mesure pas ce qu'il promet. Il regarde les deux, maintenant.
 *
 *  @param soll  ce qu'on attend : { mail, role, drole?, mitarbeiterId? }
 *  @param ist   la ligne de public.profiles, ou undefined si elle manque
 */
export function kontoLuecke(soll, ist) {
  if (!ist) return "identite creee, mais AUCUNE ligne de profil";
  if (ist.role !== soll.role) return `profil au mauvais role (lu ${ist.role || "vide"}, attendu ${soll.role})`;
  if (ist.aktiv !== true) return "profil inactif";
  if (soll.role === "mitarbeiter") {
    if (!ist.mitarbeiter_id) return "profil Mitarbeiter sans rattachement (mitarbeiter_id vide)";
    if (ist.mitarbeiter_id !== soll.mitarbeiterId) {
      return `rattache au mauvais temoin (lu ${ist.mitarbeiter_id}, attendu ${soll.mitarbeiterId})`;
    }
  } else if (ist.drole !== soll.drole) {
    return `profil au mauvais drole (lu ${ist.drole || "vide"}, attendu ${soll.drole})`;
  }
  return null;
}

const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");

/** Le jeton de gestion (sbp_), par le pont process-a-process. */
function jetonLesen() {
  const j = execFileSync("powershell.exe",
    ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", join(repo, "scripts", "v10", "balayage", "jeton-lesen.ps1")],
    { encoding: "utf8" }).trim();
  if (!j.startsWith("sbp_")) throw new Error("jeton sbp_ absent du coffre Windows (npx supabase login)");
  return j;
}

// 10.09.2026 — UN SEUL BUILD, DEUX MONDES : .env porte les deux adresses.
// `--staging` vise la base de test (VITE_SUPABASE_URL_STAGING) ; sans lui,
// la production (VITE_SUPABASE_URL_PRODUKTION, repli VITE_SUPABASE_URL),
// exactement comme avant. Le sol de staging se pose avec les MÊMES comptes
// et le MÊME mot de passe du coffre : les sondes n'ont rien à savoir.
export const IST_STAGING = process.argv.includes("--staging");
function refLesen() {
  const env = readFileSync(join(repo, ".env"), "utf8");
  const lire = (n) => { const m = env.match(new RegExp(n + "\\s*=\\s*\"?https://([a-z0-9]+)\\.supabase\\.co")); return m ? m[1] : null; };
  const ref = IST_STAGING ? lire("VITE_SUPABASE_URL_STAGING")
    : (lire("VITE_SUPABASE_URL_PRODUKTION") || lire("VITE_SUPABASE_URL"));
  if (!ref) throw new Error(`ref projet ${IST_STAGING ? "STAGING" : "production"} introuvable dans .env`);
  return ref;
}

/** La cle service_role, EN MEMOIRE SEULEMENT — jamais ecrite, jamais imprimee. */
async function serviceKey(jeton, ref) {
  const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/api-keys`, { headers: { Authorization: `Bearer ${jeton}` } });
  if (!r.ok) throw new Error(`api-keys: HTTP ${r.status}`);
  // 02.09 — `.find` sur une reponse qui n'est pas un tableau jetait un
  // « x.find is not a function » qui ne disait rien de la cause reelle
  // (une erreur d'API rendue en objet). On nomme ce qu'on a recu.
  const liste = await r.json();
  if (!Array.isArray(liste)) throw new Error(`api-keys: reponse inattendue (${typeof liste})`);
  const k = liste.find((x) => x.name === "service_role");
  if (!k || !k.api_key) throw new Error("cle service_role introuvable");
  return k.api_key;
}

/** Le mot de passe partage : lu au coffre s'il existe, sinon tire et pose. */
function geheimnis() {
  const lire = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", `
    if (Test-Path '${COFFRE}') {
      $c = Import-Clixml '${COFFRE}'
      $b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password)
      try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) }
      finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }
    }`], { encoding: "utf8" });
  if (lire.trim()) return { pw: lire.trim(), neu: false };

  const pw = "Pv10-" + randomBytes(18).toString("base64url");
  execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", `
    $d = Split-Path -Parent '${COFFRE}'
    if (-not (Test-Path $d)) { New-Item -ItemType Directory -Force $d | Out-Null }
    $s = ConvertTo-SecureString $env:JOSAN_PW_TMP -AsPlainText -Force
    $c = New-Object System.Management.Automation.PSCredential('p-rolle', $s)
    $c | Export-Clixml -Path '${COFFRE}' -Force`],
  { encoding: "utf8", env: { ...process.env, JOSAN_PW_TMP: pw } });
  return { pw, neu: true };
}

const auth = (url, key, methode, corps) => fetch(url, {
  method: methode,
  headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
  body: corps ? JSON.stringify(corps) : undefined,
});

const main = async () => {
  const jeton = jetonLesen();
  const ref = refLesen();
  console.log(`cible ${IST_STAGING ? "STAGING" : "PRODUCTION"} · projet ${ref.slice(0, 4)}…`);
  const key = await serviceKey(jeton, ref);
  const base = `https://${ref}.supabase.co`;

  // ---------- Les comptes existants ----------
  // 02.09 — le commentaire disait « l'API admin pagine par 1000 » et le code
  // ne lisait QU'UNE page : un compte au-dela de la premiere se lisait ABSENT,
  // puis sa creation se faisait refuser (« already registered ») et le role
  // passait en ROUGE sans qu'aucun droit n'ait bouge. On pagine pour de bon,
  // avec une BORNE : une boucle qui suit un serveur n'a pas le droit d'etre
  // infinie, et une page vide ou une page qui se repete arrete tout.
  const vorhanden = new Map();
  for (let seite = 1; seite <= 20; seite++) {
    const rListe = await auth(`${base}/auth/v1/admin/users?page=${seite}&per_page=1000`, key, "GET");
    if (!rListe.ok) throw new Error(`liste des comptes (page ${seite}): HTTP ${rListe.status}`);
    const users = (await rListe.json()).users || [];
    for (const u of users) vorhanden.set(String(u.email || "").toLowerCase(), u.id);
    if (users.length < 1000) break;
    if (seite === 20) console.log("  note : 20 000 comptes lus, la pagination s'arrete la (borne de securite).");
  }
  // La cle du registre est en minuscules : on cherche de la meme facon.
  const bekannt = (mail) => vorhanden.get(String(mail).toLowerCase());

  // Ce qu'on attend de chaque compte : son identite ET son profil.
  // 03.09 (Q13) : les trois profils neufs entrent dans le controle comme dans
  // la creation — un compte qu'on cree et qu'on ne verifie pas n'existe qu'a
  // moitie (la lecon de q26 : identite posee, profil jamais ecrit).
  const ALLE = [
    ...ALLE_ROLLEN.map((r) => ({ mail: r.mail, etikett: r.drole, role: "disposition", drole: r.drole })),
    ...MITARBEITER_KONTEN.map((m) => ({ mail: m.mail, etikett: "mitarbeiter", role: "mitarbeiter", mitarbeiterId: m.mitarbeiterId })),
  ];

  if (NUR_PRUEFEN) {
    // 03.09 — ce controle ne lisait QUE auth.users : il declarait « present »
    // un compte sans profil, donc inutilisable. Il lit les deux tables.
    const uids = ALLE.map((r) => bekannt(r.mail)).filter(Boolean);
    const profile = new Map();
    if (uids.length) {
      const rProf = await auth(`${base}/rest/v1/profiles?select=id,email,role,drole,mitarbeiter_id,aktiv`
        + `&id=in.(${uids.join(",")})`, key, "GET");
      if (!rProf.ok) throw new Error(`lecture des profils : HTTP ${rProf.status}`);
      for (const p of await rProf.json()) profile.set(p.id, p);
    }

    let gut = 0;
    for (const r of ALLE) {
      const uid = bekannt(r.mail);
      if (!uid) { console.log(`  ABSENT   ${r.etikett.padEnd(14)} ${r.mail} — aucune identite`); continue; }
      const luecke = kontoLuecke(r, profile.get(uid));
      if (luecke) console.log(`  INCOMPLET ${r.etikett.padEnd(13)} ${r.mail} — ${luecke}`);
      else { gut += 1; console.log(`  ok       ${r.etikett.padEnd(14)} ${r.mail}`); }
    }
    console.log(`${gut === ALLE.length ? "VERT" : "ROUGE"} · ${gut}/${ALLE.length} compte(s) utilisable(s) `
      + `(identite ET profil).`);
    // 02.09 — `process.exit()` coupait le processus avant que la sortie posee
    // sur un tuyau soit ecoulee : le verdict se perdait quand l'appelant
    // capturait stdout. On pose le CODE et on laisse Node finir de parler.
    process.exitCode = gut === ALLE.length ? 0 : 1;
    return;
  }

  const { pw, neu } = geheimnis();
  console.log(`coffre : ${neu ? "mot de passe TIRE et pose" : "mot de passe deja pose, reutilise"} (${COFFRE})`);

  // 02.09 — `fehler` manquait : un role refuse imprimait ROUGE puis `continue`,
  // et la derniere ligne annoncait quand meme « VERT ». Un verdict qui ignore
  // ses propres rouges est pire qu'aucun verdict. Il compte, et il decide.
  let crees = 0, deja = 0, fehler = 0;
  // 03.09 (Q13) : dix comptes de role, plus le Mitarbeiter de q26.
  for (const r of ALLE_ROLLEN) {
    let uid = bekannt(r.mail);
    if (uid) { deja += 1; }
    else {
      // email_confirm: le compte est utilisable tout de suite, aucun
      // courriel n'est envoye a un domaine .invalid qui n'existe pas.
      const c = await auth(`${base}/auth/v1/admin/users`, key, "POST",
        { email: r.mail, password: pw, email_confirm: true });
      if (!c.ok) { fehler += 1; console.log(`  ROUGE ${r.drole} — creation refusee (HTTP ${c.status}) : ${(await c.text()).slice(0, 160)}`); continue; }
      uid = (await c.json()).id;
      crees += 1;
    }
    // Le profil Dispo, exactement comme l'Edge admin-accounts le pose
    // (role disposition, drole ET droles alignes — coherence multi-profils).
    const profil = profilFuerRolle(uid, r);
    const p = await auth(`${base}/rest/v1/profiles?on_conflict=id`, key, "POST", profil);
    // 201 cree, 409 deja la (on repasse alors en PATCH pour aligner le role)
    if (!p.ok) {
      const { id, ...ohneId } = profil;
      const up = await auth(`${base}/rest/v1/profiles?id=eq.${uid}`, key, "PATCH", ohneId);
      if (!up.ok) { fehler += 1; console.log(`  ROUGE ${r.drole} — profil non pose (HTTP ${up.status}) : ${(await up.text()).slice(0, 160)}`); continue; }
    }
    // `uid` est forcement pose ici (sinon le `continue` ci-dessus a joue) :
    // le ternaire d'avant ne rendait jamais sa branche vide.
    console.log(`  ok    ${r.drole.padEnd(14)} ${r.was}`);
  }

  // ---------- q26 : le(s) compte(s) MITARBEITER, autre porte, autre profil ----------
  for (const m of MITARBEITER_KONTEN) {
    let uid = bekannt(m.mail);
    if (uid) { deja += 1; }
    else {
      const c = await auth(`${base}/auth/v1/admin/users`, key, "POST",
        { email: m.mail, password: pw, email_confirm: true });
      if (!c.ok) { fehler += 1; console.log(`  ROUGE mitarbeiter — creation refusee (HTTP ${c.status}) : ${(await c.text()).slice(0, 160)}`); continue; }
      uid = (await c.json()).id;
      crees += 1;
    }
    const profil = profilFuerMitarbeiter(uid, m);
    const p = await auth(`${base}/rest/v1/profiles?on_conflict=id`, key, "POST", profil);
    if (!p.ok) {
      const { id, ...ohneId } = profil;
      const up = await auth(`${base}/rest/v1/profiles?id=eq.${uid}`, key, "PATCH", ohneId);
      if (!up.ok) { fehler += 1; console.log(`  ROUGE mitarbeiter — profil non pose (HTTP ${up.status}) : ${(await up.text()).slice(0, 160)}`); continue; }
    }
    console.log(`  ok    ${"mitarbeiter".padEnd(14)} ${m.was}`);
  }

  const total = ALLE_ROLLEN.length + MITARBEITER_KONTEN.length;
  console.log(`${fehler === 0 ? "VERT" : "ROUGE"} · ${crees} compte(s) cree(s), ${deja} deja present(s), `
    + `${fehler} en echec, ${total} compte(s) au total.`);
  if (fehler > 0) process.exitCode = 1;
};

// Le main ne tourne QUE si ce fichier est appele directement. Sans cette
// garde, un simple `import { ROLLEN }` (rollen-probe.mjs le fait) rejouait
// toute la creation de comptes en production — mesure du 28.08, attrape
// au premier usage. Un module qui AGIT a l'import n'est pas un module.
// 08.10.2026, 18 h 15 — LA CIBLE SE NOMME, ELLE NE SE DEVINE PLUS. Un
// `--help` lancé pour « voir si l'outil démarre » a créé cinq comptes de test
// en PRODUCTION : l'outil ignorait l'option inconnue et sa cible par défaut
// était la production. Désormais : `--help` ou `-h` rend l'usage et ne fait
// rien ; sans `--staging` ni `--prod` explicite, l'outil refuse ; une option
// inconnue refuse aussi. Mémoire : rollen-konten-help-ecrit-la-production.
export const OPTIONEN = ["--staging", "--prod", "--pruefen", "--vt2609", "--help", "-h"];
export function zielPruefen(argv) {
  const opts = argv.filter((a) => a.startsWith("-"));
  if (opts.includes("--help") || opts.includes("-h")) return { hilfe: true };
  const unbekannt = opts.filter((a) => !OPTIONEN.includes(a));
  if (unbekannt.length) return { refus: `option inconnue : ${unbekannt.join(" ")}` };
  const st = opts.includes("--staging"), pr = opts.includes("--prod");
  if (st && pr) return { refus: "--staging et --prod ensemble : une seule cible" };
  if (!st && !pr) return { refus: "aucune cible : ecrire --staging (base de test) ou --prod (production), jamais par defaut" };
  return { ziel: st ? "staging" : "prod" };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const z = zielPruefen(process.argv.slice(2));
  if (z.hilfe) {
    console.log("usage : node scripts/v10/oeil/rollen-konten.mjs --staging|--prod [--pruefen] [--vt2609]\n"
      + "  --staging  comptes de test sur la base de test\n  --prod     comptes de test en PRODUCTION\n"
      + "  --pruefen  lecture seule\n  --vt2609   aussi les quinze Mitarbeiter de la campagne\nRien n'a ete fait.");
    process.exit(0);
  }
  if (z.refus) { console.log(`REFUS · ${z.refus}. Rien n'a ete fait.`); process.exit(2); }
  main().catch((e) => { console.log(`ROUGE · ${e.message}`); process.exit(1); });
}
