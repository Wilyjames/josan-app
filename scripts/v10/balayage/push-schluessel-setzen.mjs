// ============================================================
//  LA PAIRE VAPID DU WEB PUSH, POSÉE UNE FOIS POUR LES DEUX MONDES.
//
//  24.09.2026, décision de le propriétaire (« corrige et fait selon ton vorschlag ») :
//  l'ancre mitarbeiter-push (Profil › Benachrichtigungen) restait BLOCKED sur
//  « Push ist auf diesem Server noch nicht eingerichtet » : état
//  `kein_schluessel` de push.js#pushSupport, parce que le build n'embarque
//  aucune `VITE_VAPID_PUBLIC_KEY`. La proposition accordée :
//    · une paire VAPID (ECDH P-256, base64url comme web-push) ;
//    · la clé PUBLIQUE dans .env, d'où `npm run build` la cuit dans le paquet.
//      Le build est UNIQUE pour le staging et la production
//      (docs/EIN-BUILD-ZWEI-WELTEN.md) : elle part aussi en production, et
//      c'est accepté ;
//    · VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT en secrets des DEUX
//      projets Supabase, lus par la fonction de bord push-dispatch
//      (supabase/functions/push-dispatch/index.ts).
//
//  24.09.2026 (chaine push « horloge », decision de le propriétaire « Construire la
//  chaine ») — PLUS DE PUSH_DISPATCH_SECRET ICI. Le secret de l appel
//  planifie NAIT dans Vault (migration 20260925090000, gen_random_bytes) et
//  n en sort jamais : l horloge signe un horodatage (HMAC), push-dispatch fait
//  verifier la signature par la base (push_dispatch_tor). Un secret pose par
//  cet outil aurait ete un second secret, orphelin, que personne ne lit.
//
//  CE QUE CE FICHIER S'INTERDIT, ET POURQUOI :
//   ① LA CLÉ PRIVÉE NE S'IMPRIME JAMAIS. Elle
//     naît dans ce processus, part dans le corps d'UNE requête vers
//     l'API de gestion, et meurt avec lui. Aucun fichier, aucun journal,
//     aucun message d'erreur : un texte rendu par l'API ou par une exception
//     qui porte ne serait-ce qu'un MORCEAU de six signes d'une valeur envoyée
//     (ou du jeton) est retenu en entier, seul le statut sort
//     (`ohneBruchstueck`). La relecture se fait par les NOMS
//     et par les EMPREINTES : l'API rend, pour chaque secret, le sha256 de sa
//     valeur (mesuré au staging le 24.09 sur SUPABASE_URL), qu'on compare en
//     mémoire à ce qu'on vient de poser, et dont on n'imprime que « conforme ».
//   ② RIEN NE S'ÉCRIT SANS --anwenden. Sans lui, l'outil LIT (noms des
//     secrets, état de push-dispatch, ligne de .env) et dit ce qu'il ferait.
//   ③ UNE SEULE PAIRE POUR LES DEUX MONDES. Le build ne porte qu'une clé
//     publique ; elle doit être la moitié de la clé privée de CHAQUE monde,
//     sinon le service push refuse les envois d'un des deux. Or la clé privée
//     ne se relit pas (l'API ne rend que son empreinte) : une paire ne peut
//     donc être posée dans deux mondes que PAR UN MÊME LANCEMENT. D'où :
//       · `beide` est le chemin normal ;
//       · un monde seul est refusé si l'autre porte déjà une paire (elle ne
//         serait pas la même, --ersetzen ou non) ;
//       · un monde qui porte déjà l'un des quatre secrets n'est pas écrasé
//         sans --ersetzen (une paire neuve rend caducs tous les abonnements
//         pris avec l'ancienne : chaque appareil devra se réabonner).
//   ④ .env : UNE LIGNE, ET SEULEMENT ELLE. Sauvegarde `.env.bak-<date>` avant,
//     remplacement de la seule ligne VITE_VAPID_PUBLIC_KEY (ou ajout si elle
//     manque), fins de ligne conservées, relecture : toute autre ligne doit
//     ressortir identique, sinon la sauvegarde est remise.
//
//  Usage :
//    node scripts/v10/balayage/push-schluessel-setzen.mjs beide                 (lecture : ce qu'il ferait)
//    node scripts/v10/balayage/push-schluessel-setzen.mjs beide --anwenden
//    node scripts/v10/balayage/push-schluessel-setzen.mjs beide --anwenden --ersetzen
//    node scripts/v10/balayage/push-schluessel-setzen.mjs staging|production [--anwenden]
//    option : --subject=mailto:… (défaut : le contact de l'Impressum)
//  Codes de sortie : 0 fait (ou lecture sans refus) · 1 échec · 2 refus.
// ============================================================
import { createECDH, createHash } from "node:crypto";
import { Buffer } from "node:buffer";
import { readFileSync, writeFileSync, copyFileSync, existsSync, constants as FS } from "node:fs";
import { join, dirname, basename } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import process from "node:process";
//  Le point d entree se juge par chemin resolu, jamais par suffixe (K-1799).
import { istEinstieg } from "../moteur/einstieg.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const REPO = join(ICI, "..", "..", "..");

export const MONDES = ["staging", "production"];
export const GEHEIMNISSE = ["VAPID_PUBLIC_KEY", "VAPID_PRIVATE_KEY", "VAPID_SUBJECT"];
export const ENV_NAME = "VITE_VAPID_PUBLIC_KEY";
export const FUNKTION = "push-dispatch";
//  Le contact d'exploitant exigé par la spécification VAPID : celui de
//  l'Impressum (public/impressum.html), pas le repli codé dans push-dispatch.
export const SUBJECT_STANDARD = "mailto:info@josan-gmbh.de";
const API = "https://api.supabase.com/v1/projects";
//  24.09.2026 (relecture, puis chaine « horloge ») — CE QUE LA CLÉ CHANGE À
//  L'ÉCRAN DES SALARIÉS. Son absence tenait lieu d'interrupteur « serveur pas
//  prêt » (PushOptIn.jsx, état kein_schluessel). Avec la chaîne, la carte ne
//  dit plus « aktiv » sur la seule foi de la clé : elle relit la chaîne de SON
//  monde (push_kette_bereit) et reste « nicht in Betrieb » tant qu'elle n'est
//  pas prête. L'outil le dit à chaque lancement, dans les deux modes.
export const PROD_WARNUNG = "dès que .env porte la clé, TOUT déploiement de production fait depuis ce .env la sert. Un build qui porte la chaîne (push_kette_bereit) montre alors, dans un monde dont la chaîne n'est pas prête, « Push-Benachrichtigungen sind auf diesem Server gerade nicht in Betrieb », et « Benachrichtigungen aktivieren » seulement quand elle l'est. Un build d'AVANT la chaîne dirait « aktiv » sans rien livrer : la clé ne part donc qu'avec le code de la chaîne, et la mise en service de la production (push-uhr-stellen.mjs production --anwenden) attend l'accord de le propriétaire";

export const sha256 = (s) => createHash("sha256").update(String(s)).digest("hex");
/** L'empreinte courte d'une valeur PUBLIQUE, pour la montrer sans la recopier. */
export const abdruck = (s) => sha256(s).slice(0, 12);

// ------------------------------------------------------------
//  LES DRAPEAUX
// ------------------------------------------------------------
const BEKANNT = ["--anwenden", "--ersetzen"];
export function drapeauLesen(argv) {
  const a = argv.slice(2);
  const pos = a.filter((x) => !x.startsWith("--"));
  const welt = pos[0] || null;
  const welten = welt === "beide" ? [...MONDES] : MONDES.includes(welt) ? [welt] : null;
  const subj = a.find((x) => x.startsWith("--subject="));
  return {
    welt, welten,
    anwenden: a.includes("--anwenden"),
    ersetzen: a.includes("--ersetzen"),
    subject: subj ? subj.slice("--subject=".length) : SUBJECT_STANDARD,
    unbekannt: [...a.filter((x) => x.startsWith("--") && !BEKANNT.includes(x) && !x.startsWith("--subject=")), ...pos.slice(1)],
  };
}
export const subjectGueltig = (s) => /^mailto:[^@\s]+@[^@\s]+\.[^@\s]+$/.test(s) || /^https:\/\/[^\s]+$/.test(s);

// ------------------------------------------------------------
//  LA PAIRE — web-push s'il est installé, sinon node:crypto, au même format
//  (web-push#generateVAPIDKeys : clé publique non compressée de 65 octets,
//  clé privée de 32 octets complétée à gauche, base64url sans remplissage).
// ------------------------------------------------------------
export function vapidPaarErzeugen() {
  try {
    const wp = createRequire(import.meta.url)("web-push");
    const k = wp.generateVAPIDKeys();
    return { publicKey: k.publicKey, privateKey: k.privateKey, quelle: "web-push" };
  } catch { /* pas installé : la même chose par node:crypto */ }
  const ecdh = createECDH("prime256v1");
  ecdh.generateKeys();
  let priv = ecdh.getPrivateKey();
  if (priv.length < 32) priv = Buffer.concat([Buffer.alloc(32 - priv.length), priv]);
  return { publicKey: ecdh.getPublicKey().toString("base64url"), privateKey: priv.toString("base64url"), quelle: "node:crypto (ECDH P-256)" };
}

/** null si la paire est saine, sinon le motif (sans aucune valeur). */
export function paarPruefen({ publicKey, privateKey }) {
  const pub = Buffer.from(String(publicKey || ""), "base64url");
  const priv = Buffer.from(String(privateKey || ""), "base64url");
  if (pub.length !== 65 || pub[0] !== 4) return "clé publique : 65 octets non compressés (0x04…) attendus";
  if (priv.length !== 32) return "clé privée : 32 octets attendus";
  if (String(publicKey).length !== 87 || String(privateKey).length !== 43) return "longueurs base64url inattendues (87 et 43 signes)";
  try {
    const e = createECDH("prime256v1");
    e.setPrivateKey(priv);
    if (!e.getPublicKey().equals(pub)) return "la clé publique ne dérive pas de la clé privée";
  } catch { return "la clé privée n'est pas un scalaire P-256 valide"; }
  return null;
}


/** Retire toute valeur secrète ENTIÈRE d'un texte (seconde barrière : voir
 *  `ohneBruchstueck`, qui passe avant). */
export function maskieren(text, geheim) {
  let t = String(text == null ? "" : text);
  for (const g of geheim || []) if (g && g.length >= 8) t = t.split(g).join("«masqué»");
  return t;
}

//  24.09.2026 (relecture) — UN MORCEAU EST DÉJÀ UNE FUITE. `maskieren` ne
//  retire que la valeur ENTIÈRE : une API qui rend « invalid payload: » suivi
//  des 200 premiers signes du corps reçu laissait passer les 30 premiers
//  signes de la clé privée, en clair, dans le journal de la session. Un texte
//  qui a pu VOIR une valeur envoyée (réponse du POST, exception de la requête
//  ou de l'écriture) ne se montre donc que s'il n'en porte AUCUN morceau de
//  BRUCHSTUECK signes ; sinon il est retenu en entier, et seul le statut HTTP
//  sort. Six signes base64url sont 36 bits, six signes hexadécimaux 24 : un
//  faux positif (un identifiant de requête qui croiserait six signes du
//  secret) ne coûte que le texte, jamais la valeur.
export const BRUCHSTUECK = 6;
export const ZURUECKGEHALTEN = "(texte retenu : il porte un morceau d'une valeur envoyée)";
export function ohneBruchstueck(text, geheim) {
  const t = String(text == null ? "" : text);
  for (const g of geheim || []) {
    const s = String(g || "");
    for (let i = 0; i + BRUCHSTUECK <= s.length; i++) if (t.includes(s.slice(i, i + BRUCHSTUECK))) return ZURUECKGEHALTEN;
  }
  return t;
}
/** Le texte montrable : jugé EN ENTIER (avant toute coupe), puis coupé. */
export const zeigbar = (text, geheim, n = 300) => maskieren(ohneBruchstueck(text, geheim), geheim).slice(0, n);

// ------------------------------------------------------------
//  .env — une ligne, et seulement elle.
// ------------------------------------------------------------
const ENV_RE = new RegExp(String.raw`^\s*` + ENV_NAME + String.raw`\s*=`);
const ohneCR = (l) => (l.endsWith("\r") ? l.slice(0, -1) : l);

/** Les lignes VITE_VAPID_PUBLIC_KEY de .env : indices et valeur (sans guillemets). */
export function envLesen(text) {
  const zeilen = String(text).split("\n");
  const treffer = [];
  zeilen.forEach((l, i) => { if (ENV_RE.test(ohneCR(l))) treffer.push(i); });
  const wert = treffer.length === 1
    ? ohneCR(zeilen[treffer[0]]).replace(ENV_RE, "").trim().replace(/^["']|["']$/g, "") || null
    : null;
  return { anzahl: treffer.length, indices: treffer, wert };
}

/** Le texte de .env avec la seule ligne de la clé posée. Les autres lignes
 *  ressortent octet pour octet ; la ligne remplacée garde sa fin de ligne. */
export function envSetzen(text, wert) {
  const t = String(text);
  const eol = t.includes("\r\n") ? "\r\n" : "\n";
  const zeile = `${ENV_NAME}="${wert}"`;
  const { anzahl, indices } = envLesen(t);
  if (anzahl > 1) throw new Error(`.env porte ${anzahl} lignes ${ENV_NAME} : laquelle ferait foi ? à corriger à la main d'abord`);
  const zeilen = t.split("\n");
  if (anzahl === 1) {
    const i = indices[0];
    zeilen[i] = zeile + (zeilen[i].endsWith("\r") ? "\r" : "");
    return { text: zeilen.join("\n"), art: "remplacée", zeile: i + 1 };
  }
  const neu = t === "" ? zeile + eol : t.endsWith("\n") ? t + zeile + eol : t + eol + zeile + eol;
  return { text: neu, art: "ajoutée", zeile: neu.split("\n").length - 1 };
}

/** Relecture : une seule ligne, la bonne valeur, et tout le reste intact.
 *  Remplacement : toutes les autres lignes identiques OCTET POUR OCTET, à la
 *  même place. Ajout : les lignes d'avant, dans le même ordre, et la nouvelle
 *  en plus (la dernière ligne d'un fichier sans saut final en gagne un). */
export function envPruefen(vorher, nachher, wert) {
  const n = envLesen(nachher);
  if (n.anzahl !== 1 || n.wert !== wert) return `la ligne ${ENV_NAME} relue n'est pas celle qu'on a posée (${n.anzahl} ligne(s))`;
  const v = envLesen(vorher);
  const a = String(vorher).split("\n");
  const b = String(nachher).split("\n");
  if (v.anzahl === 1) {
    if (v.indices[0] !== n.indices[0] || a.length !== b.length) return "la ligne remplacée a changé de place, ou le nombre de lignes a bougé";
    if (a.some((l, i) => i !== n.indices[0] && l !== b[i])) return "une autre ligne de .env a bougé";
    return null;
  }
  const norm = (arr) => { const x = arr.map(ohneCR); if (x.length && x[x.length - 1] === "") x.pop(); return x; };
  const na = norm(a);
  const nb = norm(b);
  nb.splice(n.indices[0], 1);
  if (na.length !== nb.length || na.some((l, i) => l !== nb[i])) return "une autre ligne de .env a bougé";
  return null;
}

export function backupName(jetzt = new Date()) {
  const p = (x) => String(x).padStart(2, "0");
  return `.env.bak-${jetzt.getFullYear()}${p(jetzt.getMonth() + 1)}${p(jetzt.getDate())}-${p(jetzt.getHours())}${p(jetzt.getMinutes())}${p(jetzt.getSeconds())}`;
}

// ------------------------------------------------------------
//  L'API DE GESTION — lire (GET) et poser (POST), rien d'autre.
// ------------------------------------------------------------
async function secretsLesen(f, token, ref) {
  try {
    const r = await f(`${API}/${ref}/secrets`, { headers: { Authorization: `Bearer ${token}` } });
    if (!r.ok) return { ok: false, status: r.status };
    const j = await r.json();
    if (!Array.isArray(j)) return { ok: false, status: r.status };
    //  `value` est l'empreinte sha256 de la valeur : elle reste en mémoire.
    return { ok: true, status: r.status, liste: j.map((x) => ({ name: String(x.name), digest: String(x.value || "") })) };
  } catch (e) { return { ok: false, status: 0, fehler: String((e && e.message) || e).slice(0, 160) }; }
}

async function secretsSetzen(f, token, ref, paare, geheim) {
  try {
    const r = await f(`${API}/${ref}/secrets`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(paare),
    });
    const t = r.ok ? "" : await r.text().catch(() => "");
    return { ok: r.ok, status: r.status, text: zeigbar(t, geheim, 300) };
  } catch (e) { return { ok: false, status: 0, text: zeigbar(String((e && e.message) || e), geheim, 200) }; }
}

async function funktionLesen(f, token, ref) {
  try {
    const r = await f(`${API}/${ref}/functions/${FUNKTION}`, { headers: { Authorization: `Bearer ${token}` } });
    if (r.status === 404) return { da: false };
    if (!r.ok) return { da: null, status: r.status };
    const j = await r.json();
    return { da: true, version: j.version, verify_jwt: j.verify_jwt, status: j.status };
  } catch (e) { return { da: null, fehler: String((e && e.message) || e).slice(0, 160) }; }
}

// ------------------------------------------------------------
//  LE PLAN — pur : l'état lu et les drapeaux en entrée, les refus et les
//  avis en sortie. Rien ne s'écrit si `refus` n'est pas vide.
// ------------------------------------------------------------
export function planen({ welten, ersetzen, zustand, env }) {
  const refus = [], avis = [];
  if (!env.datei) refus.push(".env est absent : le build n'aurait pas la clé, et les adresses des deux mondes y vivent");
  else if (env.anzahl > 1) refus.push(`.env porte ${env.anzahl} lignes ${ENV_NAME} : laquelle ferait foi ? à corriger à la main d'abord`);
  const autres = MONDES.filter((w) => !welten.includes(w));
  for (const w of [...welten, ...autres]) {
    const z = zustand[w];
    if (!z || !z.ok) refus.push(`l'état des secrets de ${w} n'a pas pu être lu (${[z && z.status ? "HTTP " + z.status : null, z && z.fehler].filter(Boolean).join(", ") || "motif non rendu"}) : on n'écrit pas à l'aveugle`);
  }
  if (refus.length) return { refus, avis };
  for (const w of welten) {
    const da = zustand[w].vorhanden;
    if (da.length && !ersetzen) {
      refus.push(`${w} porte déjà ${da.join(", ")} : une paire neuve rendrait caducs les abonnements pris avec l'actuelle. Pour la remplacer : --ersetzen${welten.length === 1 ? " (et dans les deux mondes : `beide --ersetzen`)" : ""}`);
    }
  }
  for (const w of autres) {
    const da = zustand[w].vorhanden.filter((n) => n === "VAPID_PUBLIC_KEY" || n === "VAPID_PRIVATE_KEY");
    if (da.length) {
      refus.push(`${w} porte déjà une paire (${da.join(", ")}) : une paire neuve pour ${welten[0]} seul ne serait pas la sienne, et le build unique ne porte qu'une clé publique. Chemin : \`beide${ersetzen ? " --ersetzen" : ""}\` (${ersetzen ? "renouvelle la paire des deux mondes" : "avec --ersetzen, puisque les secrets existent"})`);
    }
  }
  if (refus.length) return { refus, avis };
  if (autres.length) {
    avis.push(`${autres[0]} ne pourra PAS recevoir cette paire plus tard (la clé privée ne se relit pas) : l'équiper demandera \`beide --ersetzen\`, qui renouvellera aussi celle de ${welten[0]}`);
  }
  if (env.wert) {
    const d = sha256(env.wert);
    const porteurs = MONDES.filter((w) => zustand[w].pubDigest === d);
    if (!porteurs.length) avis.push(`la clé de .env (empreinte ${abdruck(env.wert)}) n'a sa moitié privée dans aucun monde lu : elle est orpheline et sera remplacée`);
    else if (ersetzen) avis.push(`la clé actuelle de .env est celle de ${porteurs.join(" et ")} : les appareils abonnés avec elle devront se réabonner (Profil › Benachrichtigungen) après le prochain déploiement`);
  }
  return { refus, avis };
}

// ------------------------------------------------------------
//  LE COURS
// ------------------------------------------------------------
const USAGE = "node scripts/v10/balayage/push-schluessel-setzen.mjs <staging|production|beide> [--anwenden] [--ersetzen] [--subject=mailto:…]";

function fonctionAvis(w, fn) {
  if (fn.da === false) return `${w} : ${FUNKTION} ABSENTE → node scripts/v10/balayage/rz-fonction-deployer.mjs ${w} ${FUNKTION} --no-verify-jwt`;
  if (fn.da === null) return `${w} : état de ${FUNKTION} illisible (${fn.status || fn.fehler || "?"}) → node scripts/v10/balayage/rz-fonctions-etat.mjs ${w}`;
  if (fn.verify_jwt) return `${w} : ${FUNKTION} v${fn.version} exige un JWT (verify_jwt=true) : l'appel de l'horloge, qui ne présente aucun JWT mais un horodatage signé, serait refusé à la porte → node scripts/v10/balayage/rz-fonction-deployer.mjs ${w} ${FUNKTION} --no-verify-jwt`;
  return `${w} : ${FUNKTION} v${fn.version} en ligne, verify_jwt=false, ${fn.status} : rien à déployer, la fonction lit ses secrets à chaque appel`;
}

/**
 * @param {string[]} argv
 * @param {{ refs?: Record<string,string>, token?: string, fetch?: Function, envPfad?: string,
 *   jetzt?: () => Date, log?: Function, err?: Function, paarErzeugen?: Function,
 *   geheimErzeugen?: Function, laden?: Function }} [d]
 * @returns {Promise<number>} le code de sortie
 */
export async function hauptlauf(argv, d = {}) {
  const log = d.log || ((...x) => console.log(...x));
  const err = d.err || ((...x) => console.error(...x));
  const D = drapeauLesen(argv);
  if (!D.welten || D.unbekannt.length) {
    err(D.unbekannt.length ? `argument inconnu : ${D.unbekannt.join(" ")}` : "monde attendu : staging, production ou beide");
    err(USAGE);
    return 1;
  }
  if (!subjectGueltig(D.subject)) { err(`--subject invalide (« mailto:adresse » ou « https://… » attendu)`); return 1; }

  //  La porte des deux mondes n'est ouverte qu'ici : `sql-mondes.mjs` lit le
  //  jeton au chargement, et un appel sans monde ne doit rien lire du tout.
  let { refs, token } = d;
  if (!refs || !token) { const m = await (d.laden || (() => import("./sql-mondes.mjs")))(); refs = refs || m.refs; token = token || (typeof m.jeton === "function" ? m.jeton() : m.token); }
  const f = d.fetch || fetch;
  const envPfad = d.envPfad || join(REPO, ".env");
  const jetzt = d.jetzt || (() => new Date());

  log(`push-schluessel-setzen · mondes : ${D.welten.join(" + ")} · mode : ${D.anwenden ? "ANWENDEN" + (D.ersetzen ? " + ersetzen" : "") : "LECTURE (sans --anwenden, rien ne s'écrit)"}`);

  // ① .env
  const envDa = existsSync(envPfad);
  const envVorher = envDa ? readFileSync(envPfad, "utf8") : "";
  const envZ = { datei: envDa, ...envLesen(envVorher) };
  log(`.env (${envPfad}) : ${!envDa ? "ABSENT" : envZ.anzahl === 0 ? `aucune ligne ${ENV_NAME}` : envZ.anzahl > 1 ? `${envZ.anzahl} lignes ${ENV_NAME}` : (envZ.wert ? `${ENV_NAME} présente (empreinte ${abdruck(envZ.wert)}, ${envZ.wert.length} signes)` : `${ENV_NAME} présente mais VIDE`)}`);

  // ② les deux mondes, toujours LUS tous les deux (la règle ③ en dépend)
  const zustand = {}, fn = {};
  for (const w of MONDES) {
    const ref = refs[w];
    if (!ref) { zustand[w] = { ok: false, status: null, fehler: "adresse absente de .env" }; fn[w] = { da: null }; log(`${w} : adresse inconnue`); continue; }
    const s = await secretsLesen(f, token, ref);
    const liste = s.ok ? s.liste : [];
    const vorhanden = GEHEIMNISSE.filter((n) => liste.some((x) => x.name === n));
    const pub = liste.find((x) => x.name === "VAPID_PUBLIC_KEY");
    zustand[w] = { ok: s.ok, status: s.status, fehler: s.fehler, vorhanden, pubDigest: pub ? pub.digest : null };
    fn[w] = await funktionLesen(f, token, ref);
    const wieEnv = pub && envZ.wert ? (pub.digest === sha256(envZ.wert) ? "oui" : "NON") : "—";
    log(`${w} (${ref.slice(0, 4)}…) : ${s.ok ? `secrets du push : ${vorhanden.length ? vorhanden.join(", ") : "aucun"} · VAPID_PUBLIC_KEY = clé de .env : ${wieEnv}` : `secrets illisibles (HTTP ${s.status}${s.fehler ? ", " + s.fehler : ""})`} · ${fn[w].da ? `${FUNKTION} v${fn[w].version} verify_jwt=${fn[w].verify_jwt} ${fn[w].status}` : fn[w].da === false ? `${FUNKTION} absente` : `${FUNKTION} illisible`}`);
  }

  // ③ le plan
  const { refus, avis } = planen({ welten: D.welten, ersetzen: D.ersetzen, zustand, env: envZ });
  log("PLAN :");
  log(`  · générer UNE paire VAPID P-256 dans ce processus (${(() => { try { createRequire(import.meta.url).resolve("web-push"); return "web-push"; } catch { return "web-push absent : node:crypto, même format"; } })()})`);
  for (const w of D.welten) log(`  · ${w} : poser ${GEHEIMNISSE.join(", ")} (sujet ${D.subject})${zustand[w] && zustand[w].vorhanden && zustand[w].vorhanden.length ? " — REMPLACE l'existant" : ""}`);
  log(`  · .env : ligne ${ENV_NAME} ${envZ.anzahl === 1 ? "remplacée" : "ajoutée"}, sauvegarde ${backupName(jetzt())} d'abord`);
  for (const a of avis) log(`  ⚠ ${a}`);
  log(`  ⚠ ${PROD_WARNUNG}`);
  if (refus.length) {
    for (const r of refus) err(`REFUS : ${r}`);
    err("RIEN n'a été écrit.");
    return 2;
  }
  if (!D.anwenden) {
    for (const w of D.welten) log(`  fonction : ${fonctionAvis(w, fn[w])}`);
    log("sans --anwenden : RIEN n'a été écrit.");
    return 0;
  }

  // ④ la paire, née ici
  const paar = (d.paarErzeugen || vapidPaarErzeugen)();
  const kaputt = paarPruefen(paar);
  if (kaputt) { err(`paire refusée avant toute écriture : ${kaputt}`); return 1; }
  //  Le jeton de gestion en fait partie : il part dans chaque en-tête.
  const geheim = [paar.privateKey, token];
  log(`paire générée (${paar.quelle || "?"}) : clé publique ${paar.publicKey.slice(0, 8)}… (${paar.publicKey.length} signes, empreinte ${abdruck(paar.publicKey)}) ; la clé privée ne s'imprime pas`);

  //  Tout ce qui suit a VU les valeurs : une exception imprevue ne sort que
  //  par `zeigbar`, jamais par le `catch` du point d entree.
  try {
    // ⑤ les secrets, monde par monde ; au premier échec on s'arrête
    const gesetzt = [];
    for (const w of D.welten) {
      const paare = [
        { name: "VAPID_PUBLIC_KEY", value: paar.publicKey },
        { name: "VAPID_PRIVATE_KEY", value: paar.privateKey },
        { name: "VAPID_SUBJECT", value: D.subject },
      ];
      const r = await secretsSetzen(f, token, refs[w], paare, geheim);
      if (!r.ok) {
        err(`ÉCHEC ${w} : HTTP ${r.status} ${r.text}`);
        if (gesetzt.length) err(`PAIRE INCOMPLÈTE : ${gesetzt.join(", ")} porte(nt) la paire, ${w} non. .env n'est PAS écrit. Rejouer : node scripts/v10/balayage/push-schluessel-setzen.mjs beide --anwenden --ersetzen`);
        else err("aucun monde n'a été écrit ; .env non plus.");
        return 1;
      }
      gesetzt.push(w);
      log(`${w} : secrets posés (HTTP ${r.status})`);
    }

    // ⑥ .env : sauvegarde, une ligne, relecture
    let envOk = false;
    const bak = join(dirname(envPfad), backupName(jetzt()));
    try {
      copyFileSync(envPfad, bak, FS.COPYFILE_EXCL);
      const neu = envSetzen(envVorher, paar.publicKey);
      writeFileSync(envPfad, neu.text, "utf8");
      const relu = readFileSync(envPfad, "utf8");
      const fehler = envPruefen(envVorher, relu, paar.publicKey);
      if (fehler) {
        copyFileSync(bak, envPfad);
        err(`.env : ${fehler} — la sauvegarde ${basename(bak)} est remise`);
      } else {
        envOk = true;
        log(`.env : sauvegarde ${basename(bak)} · ligne ${ENV_NAME} ${neu.art} (ligne ${neu.zeile}) · relue conforme`);
      }
    } catch (e) {
      err(`.env non écrit : ${zeigbar(String((e && e.message) || e), geheim, 200)}`);
    }
    if (!envOk) {
      //  La clé PUBLIQUE n'est pas un secret (elle est dans le paquet servi) :
      //  sans elle, les secrets posés n'ont pas de build qui leur réponde.
      err(`à poser À LA MAIN dans .env (une ligne) : ${ENV_NAME}="${paar.publicKey}"`);
    }

    // ⑦ relecture : les noms, et des empreintes qui ne s'impriment pas
    let conforme = true;
    log("RELECTURE (noms seulement) :");
    for (const w of D.welten) {
      const s = await secretsLesen(f, token, refs[w]);
      if (!s.ok) { conforme = false; err(`  ${w} : relecture impossible (HTTP ${s.status})`); continue; }
      const soll = { VAPID_PUBLIC_KEY: paar.publicKey, VAPID_PRIVATE_KEY: paar.privateKey, VAPID_SUBJECT: D.subject };
      const namen = s.liste.map((x) => x.name);
      const autres = namen.filter((n) => !GEHEIMNISSE.includes(n)).length;
      const faux = GEHEIMNISSE.filter((n) => { const x = s.liste.find((y) => y.name === n); return !x || x.digest !== sha256(soll[n]); });
      if (faux.length) conforme = false;
      log(`  ${w} : ${GEHEIMNISSE.filter((n) => namen.includes(n)).join(", ")}${autres ? ` (+ ${autres} autres)` : ""} · empreintes conformes ${GEHEIMNISSE.length - faux.length}/${GEHEIMNISSE.length}${faux.length ? " — NON CONFORMES : " + faux.join(", ") : ""}`);
    }
    for (const w of D.welten) log(`  fonction : ${fonctionAvis(w, fn[w])}`);
    log(`SUITE : npm run build (depuis CE .env), déploiement, puis BE-BUILD.txt refixé. ${PROD_WARNUNG}. Ensuite, dans chaque monde : node scripts/v10/balayage/push-uhr-stellen.mjs <monde> (lecture), puis --anwenden (adresse, sonde, interrupteur). Le secret de l'appel planifié ne passe pas par cet outil : il naît dans Vault et y reste`);
    return conforme && envOk ? 0 : 1;
  } catch (e) {
    err(`ÉCHEC après la naissance de la paire : ${zeigbar(String((e && e.message) || e), geheim, 200)}`);
    return 1;
  }
}

if (istEinstieg(import.meta.url, process.argv[1])) {
  hauptlauf(process.argv).then((c) => { process.exitCode = c; })
    .catch((e) => { console.error(`ÉCHEC : ${String((e && e.message) || e).slice(0, 300)}`); process.exitCode = 1; });
}
