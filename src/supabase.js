// Client Supabase + "mode Team" + temps réel.
// L'app stocke ses données dans app_state (clé -> valeur), centralisé et partagé.
import { createClient } from "@supabase/supabase-js"; import { LIVE_SPUR, liveSpurAnlegen } from "./lib/liveSpur1225.js"; import { mitNetzAntwort } from "./lib/netzAntwort1226.js"; import { pontFruehRpc } from "./lib/vernetzung/pontHoerer.js"; import { netzOderWeiter } from "./lib/netzOderWeiter.js"; import { intentFuer } from "./lib/schreibIntent.js"; import { kollisionMerken } from "./lib/kollisionSpur.js"; import { fehlerZaehlerFetch, fehlerZaehlerSenderSetzen, fehlerWortschatzSetzen } from "./lib/fehlerZaehler.js"; import { FEHLER_WORTSCHATZ } from "./lib/fehlerWortschatz.js"; fehlerWortschatzSetzen(FEHLER_WORTSCHATZ);   /* N1 (13.12) : la liste blanche des messages de refus (sans elle, aucun message) */   // EXT-33 S03 · 29.10 Kollisions-Spur
import { umgebungVonHost } from "./lib/umgebung.js"; import { HOSTS_PRODUKTION } from "./lib/umgebung.js"; import { nullZeilenIstRefus, nurLesenRefus } from "./lib/nullZeilenRefus.js"; // T6-S (23.10) : module-feuille, sans import
// n°342 — le statut du canal temps réel, lu au lieu d'être jeté. Module-feuille
// sans aucun import : rien à craindre de l'ordre d'évaluation des chunks (n°98).
import { kanalStatusLeser, kanalAbsichtlichSchliessen, kanalZustand } from "./lib/kanalstatus.js"; import { eigenesEcho } from "./lib/eigenesEcho1226.js"; import { frischeFetch as frischeKern, frischEreignis, istLeseRpc } from "./lib/frische.js"; import { antwortSpurFetch } from "./lib/antwortSpur.js"; /* 24.12 : la trace des écritures sans réponse enveloppe la fraîcheur */ function frischeFetch(f) { return antwortSpurFetch(frischeKern(f)); } import { startFristFetch } from "./lib/startFrist1225.js"; import { sitzungLesen, sitzungVomGeraet } from "./lib/sitzungGeraet1225.js"; import { teilenFetch } from "./lib/startTeilen1223.js";   // LOT FRAÎCHEUR 11.11 (lesen:frische_15s, AUS)
// S70 (05.09) — le geste que `signOut()` refuse de faire précisément quand on
// en a besoin. Module-feuille sans aucun import, lui aussi (n°98).
import { sitzungsSchluessel, sitzungMagazinLeeren, sitzungsSpeicher } from "./lib/sitzungsmagazin.js"; import { sitzungErneuernFetch, sitzungHaengtAn } from "./lib/sitzungErneuern.js"; import { bilanzUnsicher } from "./lib/chatBilanzUnsicher.js"; import { vieleNurNeues, leihenBauen, leiheNachholen } from "./lib/nurNeues1224.js"; import { tabellenSchluessel, ueberTabellenLesen, tuerKontoSetzen, tuerGelesen, tuerNehmen } from "./data/kvTabellenLesen.js"; let leseModus = null; const parTuer = (k) => tabellenSchluessel([k], leseModus).length > 0; tuerKontoSetzen(() => aktuellesKonto);   /* R3.4 P5a : le tampon de la porte suit le compte connecté */ import("./data/backendFlag.js").then((m) => { leseModus = m.modusFuer; }).catch((e) => console.warn("[w4-lesen] backendFlag nicht ladbar — alles bleibt beim KV", e)); const tuerKeys = (l) => tabellenSchluessel(l, leseModus);   // 27.10.2026 W4 Lese-Umstellung : les clés miroitées se relisent par leurs tables (read_from["kvs:<d>"]) ; backendFlag par import dynamique (n°98) ; ligne neutre : supabase.js est cité par numéro de ligne (LAUF 4)
// W4 (27.10.2026) — la part du Mitarbeiter des clés partagées (lib/kvEigen.js). Module-feuille sans import (n°98).
import { eigenSchluessel, eigenGedaechtnis, eigenLesen, eigenSchreiben, eigenVieleLesen } from "./lib/kvEigen.js"; import { ganzStattTeil, ganzNachRefus } from "./lib/kvEigen.js"; import { gemerkteTeile, nebeneinander } from "./lib/leseStufen1223.js"; import { eigenVorabAn } from "./lib/eigenVorab.js"; import { sitzungErzwungen, sitzungNurAusfall } from "./lib/sitzung-tot.js"; import { mitFrist } from "./lib/ladeWache.js"; import { eigenVorab } from "./lib/eigenVorab.js";   // K4-MA-SPINNER (Hotfix 15) · AUD-D20-G5-003 : la part du MA part avec la ligne

// ------------------------------------------------------------
//  UN SEUL BUILD, DEUX MONDES (10.09.2026).
//
//  Jusqu'ici l'adresse Supabase, la clé publiable et le marqueur
//  VITE_UMGEBUNG étaient CUITS dans le bundle : le build staging et le build
//  production différaient (4 fichiers sur 78 : renommages du minifieur, badge
//  présent d'un seul côté), et rien ne prouvait qu'un test joué sur staging
//  parlait du code de production. Désormais les deux mondes sont cuits
//  ENSEMBLE et le choix se fait À L'EXÉCUTION, par le nom d'hôte
//  (lib/umgebung.js) : le même `dist` part vers les deux Workers, et les
//  78 fichiers servis sont identiques à l'octet — le hash `index-*.js`
//  servi par josan-cockpit.de et par le Worker staging est LE MÊME.
//
//  Le garde-fou de déploiement (scripts/deploy-guard.mjs) vérifie que le
//  bundle porte bien les DEUX adresses et l'aiguillage par hôte. Les clés
//  sont PUBLIABLES (faites pour le navigateur ; RLS protège les données) :
//  embarquer les deux n'expose rien de plus qu'avant. Un hôte staging sans
//  son adresse ne retombe JAMAIS sur la production : il refuse de démarrer,
//  en le disant.
//
//  Variables (.env, cuites au `npm run build`) : VITE_SUPABASE_URL_PRODUKTION,
//  VITE_SUPABASE_KEY_PRODUKTION, VITE_SUPABASE_URL_STAGING,
//  VITE_SUPABASE_KEY_STAGING. Les anciennes VITE_SUPABASE_URL / _KEY restent
//  lues comme repli du monde de production. 12.11.2026 (train 34) : PLUS AUCUN
//  repli codé en dur ; sans adresse, le build échoue (scripts/lib/banc-ohne-prod.mjs).
// ------------------------------------------------------------
const WELTEN = {
  produktion: {
    url: import.meta.env.VITE_SUPABASE_URL_PRODUKTION || import.meta.env.VITE_SUPABASE_URL
      || "",
    key: import.meta.env.VITE_SUPABASE_KEY_PRODUKTION || import.meta.env.VITE_SUPABASE_KEY
      || "",
  },
  staging: {
    url: import.meta.env.VITE_SUPABASE_URL_STAGING || "",
    key: import.meta.env.VITE_SUPABASE_KEY_STAGING || "",
  },
};
export const UMGEBUNG = umgebungVonHost(typeof location !== "undefined" ? location.hostname : "",
  { dev: !!import.meta.env.DEV, lokal: import.meta.env.VITE_UMGEBUNG }); keinRueckfallAufProduktion(UMGEBUNG, WELTEN, typeof location !== "undefined" ? location.hostname : "", typeof window !== "undefined" ? window.Capacitor : null);   /* M1.ba-14 12.11 (M2) : hors de l'hôte de production, AUCUN repli vers la prod — l'app refuse de démarrer et le dit (fonction en fin de fichier : aucune ligne citée ne bouge) */
export const IST_STAGING = UMGEBUNG !== "produktion";
const welt = WELTEN[UMGEBUNG] || WELTEN.produktion; if (!IST_STAGING && (!welt.url || !welt.key)) throw new Error(`[${UMGEBUNG}] Adresse oder Schlüssel fehlen im Build (VITE_SUPABASE_URL_PRODUKTION / VITE_SUPABASE_KEY_PRODUKTION) — kein Rückfall im Quelltext (Zug 34).`);
if (IST_STAGING && (!welt.url || !welt.key))
  throw new Error(`[${UMGEBUNG}] Adresse oder Schlüssel fehlen im Build `
    + "(VITE_SUPABASE_URL_STAGING / VITE_SUPABASE_KEY_STAGING) — kein Rückfall auf die Produktion.");

export const supabase = createClient(welt.url, welt.key, { global: { fetch: fehlerZaehlerFetch(frischeFetch(teilenFetch(ohneSitzungFetch(() => SAMMLER || demoWeltFetch(mitNetzAntwort(globalThis.fetch)))))) }, auth: { storage: sitzungsSpeicher((() => { try { return typeof window !== "undefined" ? window.localStorage : null; } catch { return null; } })()) } }); try { pontFruehRpc(supabase); } catch { /* double de banc */ } /* C5 (14.11) : le magasin de session d'auth-js passe par l'adaptateur — magasin plein, la session tient (interrupteur anmeldung:speicher_voll_raeumen, AUS) */ try { if (supabase.rest && typeof supabase.rest.fetch === "function") supabase.rest.fetch = leseBremse(einmalReprise(ohneReprisesHorsLigne(supabase.rest.fetch))); } catch { /* client sans `rest` (double de banc) : comme avant */ } try { const a = supabase.auth; if (a && typeof a.fetch === "function" && a.storage) a.fetch = sitzungErneuernFetch(a.fetch, { gespeichert: () => JSON.parse(a.storage.getItem(a.storageKey) || "null") }); } catch { /* double de banc : comme avant */ } /* K11 23.12 (fix:sitzung_haengt_1223, AUS) : par-dessus le fetch de `global`, la seule session */   /* 046-7 (11.11.2026) : hors ligne (navigator.onLine === false), UN essai part, et son échec n'est pas retenté par postgrest-js (3 reprises 1 s · 2 s · 4 s par GET : « Speichern » grisé 14 s) — l'erreur reste celle du réseau, seul `code` arrête les reprises ; en ligne, rien ne change */ function ohneReprisesHorsLigne(f) { return (u, o) => { const p = f(u, o); const vorher = typeof navigator !== "undefined" && navigator.onLine === false; return p && typeof p.then === "function" ? p.then((r) => { netzAntwort(); return r; }, (e) => { if (istNetzRejet(e)) netzTotMelden(); if (vorher || netzTotJetzt()) { try { if (e && typeof e === "object" && e.code == null) e.code = "ABORT_ERR"; } catch { /* erreur gelée */ } } throw e; }) : p; }; } import { netzTotMelden, netzAntwort, netzTotJetzt, istNetzRejet } from "./data/netzTot.js"; import { einmalReprise } from "./data/leseReprise.js"; import { leseBremse, leseBremseNamenSetzen } from "./data/leseBremse.js"; leseBremseNamenSetzen(istLeseRpc);   /* PR-off-l-03 suite (12.11, M2.fautes-app) : réseau mort, onLine vrai — interrupteur start_wache_netz_tot (AUS : comme avant) */ import { ohneSitzungFetch } from "./lib/ohneSitzungWache.js"; import { sammelFetch, SAMMLER_SCHALTER } from "./data/leseSammler.js"; import { readFromKarte as karteLesen } from "./lib/schalterKarte.js"; var SAMMLER = sammelFetch((u, o) => demoWeltFetch(mitNetzAntwort(globalThis.fetch))(u, o), { an: () => karteLesen()[SAMMLER_SCHALTER] !== "aus" }); /* HOTFIX 25.12 (LOTS-VILLE) : was im selben Augenblick gelesen wird, geht in einer Anfrage hinaus ; « aus » hält es an */ import { demoWeltFetch } from "./lib/demoWeltNetz.js"; import { netzGesperrt } from "./lib/demoWeltNetz.js"; if (netzGesperrt()) supabase.realtime.connect = () => {};   // AUDIT 09.11 ⑤ : dans le harnais DEV, le temps réel n'ouvre aucun WebSocket (les canaux restent muets)   // FIX-TANK 08.11 : en monde palette (DEV), rien ne part vers la base   // PERF-0311 Zusatz ③ (03.11.2026) : sans session, aucune requête app_state ni RPC ne part (Prod : 244 × 401/jour en anon) — réponse 401 locale
// L'ŒIL SAIT OÙ IL EST, MÊME SANS SESSION : le monde choisi et l'adresse
// publique de son projet sont lisibles sur la page (`window.__JOSAN_WELT__`).
// Lu par les sondes « ohne Sitzung » et par toute vérification à l'écran
// après une publication — la page de connexion ne parle pas encore à la
// base, et sans ce marqueur rien ne disait à quel monde elle parlerait.
// Rien de secret : la clé n'y est pas, seule l'adresse, déjà publique.
if (typeof window !== "undefined")
  window.__JOSAN_WELT__ = Object.freeze({ umgebung: UMGEBUNG, projekt: welt.url }); try { if (supabase.rest && typeof supabase.rest.fetch === "function") supabase.rest.fetch = startFristFetch(supabase.rest.fetch); } catch { /* double de banc */ }   // 25.12 : réseau très lent au départ, l'app s'ouvre avec ses copies ; tout dehors, l'attente d'une session à renouveler compte aussi

// ============================================================
//  COLLISIONS ENTRE NAVIGATEURS — compare-and-swap sur la table unique.
//
//  Tout passe par app_state (clé → valeur), et chaque écriture est un cycle
//  LIRE → MODIFIER → ÉCRIRE. Dans un seul onglet, la file sSeriell (storage.js)
//  empêche deux cycles de se chevaucher. Entre DEUX NAVIGATEURS, elle ne peut
//  rien : les deux lisent le même état, les deux le réécrivent, et le premier
//  disparaît sans bruit — un `upsert` ne demande jamais si quelqu'un est passé
//  entre-temps.
//
//  Remède, sans quitter la table unique : chaque ligne porte une VERSION.
//  L'écriture ne passe que si la version est restée celle qu'on a lue. Sinon
//  c'est une collision : storage.js relit et REJOUE la mutation entière.
//
//  Compatibilité : tant que la colonne `version` n'existe pas en base, on
//  retombe sur l'ancien upsert. L'app marche donc avant ET après la migration,
//  dans n'importe quel ordre de déploiement.
// ============================================================
let versionSpalteDa = null;   // null = pas encore su, true/false = constaté
// Wortlaut 531 : le canal temps réel unique et ses abonnés (voir `subscribe`).
let echtzeitKanal = null;
let eigenesEchoLauf = null; function echtzeitMelden(change) { if (change.key) echtzeitZuletzt.set(change.key, Date.now()); try { frischEreignis(change.key ? { key: change.key } : null); } catch { /* LOT FRAÎCHEUR : la tête gardée de cette clé est oubliée */ } for (const h of [...echtzeitHoerer]) { try { h(change); } catch { /* un abonné ne doit jamais interrompre le canal temps réel */ } } } const echtzeitHoerer = new Set(); const echtzeitZuletzt = new Map();   // PERF-0311 ② : l'heure du dernier changement annoncé par clé (stillSeit, fin du fichier)

const OHNE_SPALTE = (e) =>
  !!e && /column .*version.* does not exist|42703/i.test(e.message || e.code || "");

// ------------------------------------------------------------
//  n°339 — LE STATUT HTTP EST LE FAIT, ET IL ÉTAIT JETÉ ICI.
//
//  `postgrest-js` rend `{ data, error, status }` et fait `error =
//  JSON.parse(body)` : le CORPS seul, sans le statut. Ces fonctions
//  jetaient `error` — donc le statut mourait sur cette ligne.
//
//  Ce que ça coûtait, mesuré en production le 22.08 : sur une session
//  morte, `supabase-js` retombe sur le rôle `anon`, et le serveur répond
//    401 {"code":"42501", "message":"permission denied for table app_state",
//         "hint":"GRANT SELECT ON public.app_state TO anon;"}
//  Le corps dit « droits insuffisants » — ce qui, pour un compte VIVANT,
//  arrive en 403 et ne doit surtout PAS déconnecter. Seul le statut sépare
//  les deux : 401 = « je ne sais pas qui tu es », 403 = « je sais, et non ».
//  Sans lui, la première mesure a fabriqué un correctif inerte.
// ------------------------------------------------------------
const mitStatus = (error, status) => {
  try { if (error && typeof error === "object" && error.status == null) error.status = status; }
  catch { /* erreur gelée : tant pis, le code reste */ }
  return error;
};

// ============================================================
//  03.09.2026, agents — QUI EST CONNECTÉ, EN UN MOT ET SANS ATTENDRE.
//  (R24 · A10⑧ : « rien ne se rejoue au mauvais compte ».)
//
//  La file d'attente hors ligne de `storage.js` doit SIGNER chaque saisie du
//  compte qui l'a produite — sinon un téléphone de chantier qui change de
//  main renvoie la saisie de l'homme d'AVANT sous la session de celui
//  d'APRÈS. `storage.js` n'a pas le droit d'importer ce client (défaut n°98,
//  ordre d'évaluation des chunks) et l'écriture ne peut pas attendre un
//  `await getSession()` : le lien passe donc par où passe déjà tout le reste,
//  l'objet installé sur `window`, et la réponse est SYNCHRONE.
//
//  `onAuthStateChange` est la source : il parle à l'ouverture de session, à
//  la fermeture, au rafraîchissement du jeton, et il émet `INITIAL_SESSION`
//  au démarrage. `getSession()` ne sert que de premier remplissage, et
//  seulement s'il arrive AVANT lui — jamais après, pour ne pas ressusciter
//  un compte que `SIGNED_OUT` vient d'éteindre.
// ============================================================
let aktuellesKonto = null;
let kontoGemeldet = false;
try {
  supabase.auth.onAuthStateChange((_ereignis, s) => {
    kontoGemeldet = true;
    if (!s && _ereignis === "INITIAL_SESSION") s = sitzungVomGeraet(supabase.auth); aktuellesKonto = (s && s.user && s.user.id) || null;   // 25.12 : réseau muet, la session enregistrée dit toujours qui écrit
  });
  sitzungLesen(supabase.auth)
    .then(({ data }) => {
      if (kontoGemeldet) return;
      aktuellesKonto = (data && data.session && data.session.user && data.session.user.id) || null;
    })
    .catch((e) => { console.warn("[auth] Sitzung beim Start nicht lesbar", e); });
} catch (e) {
  // Sans identité, la file retombe sur son comportement d'avant (rien n'est
  // marqué, rien n'est garé) : elle ne doit surtout pas cesser de fonctionner.
  console.warn("[auth] Kontobindung der Warteschlange nicht verfügbar", e);
}

// ------------------------------------------------------------
//  S70 (05.09.2026) — LA SORTIE DE SECOURS DU DÉPART VOULU.
//
//  `signOut()` retire la session locale dans la plupart des cas, et le 403
//  de `/auth/v1/logout?scope=global` ne l'en empêche PAS (`auth-js` 2.110.2
//  range 401/403/404 parmi les statuts qu'il ignore avant de retirer). Mais
//  deux formes d'échec, mesurées au banc de la maison, la LAISSENT en
//  magasin : le magasin refusé (la porte jette) et le jeton périmé sans
//  réseau (`{ error }` rendu en 25,3 s, aucun `SIGNED_OUT`). Dans ces deux
//  cas la personne a demandé à sortir, l'écran lui montre un sablier sans
//  fin, et la session de l'homme d'avant reste sur l'appareil.
//
//  Cette fonction ne remplace pas `signOut()` : elle le SUIT, et seulement
//  quand il a échoué. Elle rend la liste des clés retirées — la preuve du
//  geste, pas une promesse.
// ------------------------------------------------------------
export function sitzungOertlichSchliessen() {
  const magazin = (() => { try { return window.localStorage; } catch { return null; } })();
  return sitzungMagazinLeeren(magazin, sitzungsSchluessel(welt.url));
}

// ------------------------------------------------------------
//  12.10.2026, LAUF 4 (relevé VT2609 n°99) — CE MODULE NE PREND PAS LA PLACE
//  D'UN MAGASIN DÉJÀ POSÉ.
//
//  L'adaptateur s'installait sur `window.storage` au CHARGEMENT du module,
//  sans jamais regarder s'il y avait déjà quelqu'un. Or ce module se charge
//  aussi pour des raisons qui n'ont rien à voir avec le magasin : il suffit
//  que `ladeKonfig()` (data/backendFlag.js) lise le drapeau de migration
//  `read_from` pour que `await import("./supabase.js")` parte — et, au retour,
//  le magasin de l'appelant avait disparu, remplacé en silence.
//
//  MESURÉ : le cas S94 « 10:01 la plaque est pleine » mettait 21,4 s au lieu
//  de quelques centaines de millisecondes. La doublure du banc remplacée,
//  trois lectures partaient vers le vrai Supabase, échouaient faute d'accès et
//  réessayaient trois fois (1 s, 2 s, 4 s = 7 s par clé) avant de retomber sur
//  MEM. Au second passage, plus rien : l'import en cache ne rejoue pas son
//  effet de bord — un défaut qui ne se montre qu'une fois est un défaut qui
//  vit longtemps.
//
//  LA GARDE : l'objet est NOMMÉ, et il ne s'installe que si la place est
//  libre. Celui qui a posé son magasin le garde ; l'`import` ne change plus
//  la nature du magasin sous les pieds de son appelant. Ses propres lectures
//  passent par le nom, et non plus par `window.storage`, pour qu'il reste
//  cohérent avec lui-même même quand il n'est pas celui qui est exposé.
// ------------------------------------------------------------
// W4 (27.10.2026) — la part d'une clé partagée que la RLS cache (lib/kvEigen.js).
const eigenGelesen = gemerkteTeile(eigenGedaechtnis());   // 23.12 : die Namen der verborgenen Zeilen bleiben auf dem Gerät (lib/leseStufen1223.js ; AUS : nur für diese Sitzung, wie bisher)
// R3.5 (EXT-14) : le compte du JETON de la session, lu à la source — un changement
// de compte sans événement (onAuthStateChange muet) ne doit pas hériter des parts
// du compte d'avant. Sans session lisible : null, donc pas de raccourci.
async function sitzungsKonto() {
  try { const { data } = await sitzungLesen(supabase.auth, 800); return (data && data.session && data.session.user && data.session.user.id) || null; }
  catch { return null; }
}
async function eigenTeil(key, sig, vor) {   // M3.perf-double (12.11.2026) : `vor` = la part déjà lue AVEC la ligne (lib/eigenVorab.js) — mêmes contrôles, mêmes marques
  if (!eigenSchluessel(key)) return null;
  const t = vor !== undefined ? vor : await eigenLesen(supabase, key, { abbruch: (q) => mitAbbruch(q, sig), mitStatus, teilen: sig ? null : aktuellesKonto });   // LOT C : gleiche Part, gleiches Konto, schon unterwegs → dieselbe Antwort
  if (t && aktuellesKonto && !eigenGelesen.hat(aktuellesKonto, key) && await sitzungsKonto() === aktuellesKonto) { const g = (await ganzStattTeil(supabase, { [key]: t }, { abbruch: (q) => mitAbbruch(q, sig), merk: eigenGelesen, konto: aktuellesKonto, mitarbeiter: eigenVorabAn() }))[key]; if (g) { eigenGelesen.vergessen(aktuellesKonto, key); return g; } }   // 046-1 · P096-04 (11.11.2026) : ligne née entre la lecture de la ligne et celle de la part → lecture NORMALE, jamais marquée (lib/kvEigen.js#ganzStattTeil)
  if (t) eigenGelesen.merken(aktuellesKonto, key, t); else { eigenGelesen.vergessen(aktuellesKonto, key); eigenGelesen.leerMerken(aktuellesKonto, key); }   // M3.perf-double : part VIDE retenue — la prochaine lecture la fait partir AVEC la ligne
  return t;
}
const SUPABASE_SPEICHER = {
  /** Le compte connecté MAINTENANT (id de session), ou null. Lu par la file
   *  hors ligne de `storage.js` pour signer chaque saisie. Synchrone : une
   *  écriture ne peut pas attendre un aller-retour d'authentification. */
  kontoId() { return aktuellesKonto; }, get sammelt() { return karteLesen()[SAMMLER_SCHALTER] !== "aus"; },   /* HOTFIX 25.12 : data/leseSammler.js */
  /** r35 (27.10.2026) : la clé a-t-elle été lue EN PART (projection) par ce compte ? La sauvegarde
   *  le note : une part restaurée écraserait la valeur entière (lib/backup.js#sammleBackup). */
  alsTeilGelesen(key) { return eigenGelesen.hat(aktuellesKonto, key); }, teilSchluessel(key) { return eigenSchluessel(key); }, async teilVorlesen(key) { if (eigenSchluessel(key) && !eigenGelesen.hat(aktuellesKonto, key)) await SUPABASE_SPEICHER.get(key); },   // r35 : la file relit la part avant de rejouer (storage.js, fin du fichier)
  // Lire une clé -> { value, version, da } ou null
  async get(key, _frisch, opts) { const sig = opts && opts.signal; if (tabellenSchluessel([key], leseModus).length) { const ueber = await ueberTabellenLesen(supabase, [key], sig); if (ueber && ueber[key]) { const { eigen, ...z } = ueber[key]; if (eigen) eigenGelesen.merken(aktuellesKonto, key, z); else eigenGelesen.vergessen(aktuellesKonto, key); if (z.version != null && !eigen) versionSpalteDa = true; return z.da ? z : null; } }   // 26.10.2026 W2 S03 — la borne de lecture coupe aussi le fetch ; 27.10.2026 W4 : la porte remplace app_state (même requête, même forme, version du KV → le CAS de set() s'arme) ; refusée → la part (eigen : on écrira sur elle) ; sans réponse : app_state
    eigenGelesen.fuer(aktuellesKonto); if (aktuellesKonto && eigenGelesen.hat(aktuellesKonto, key) && await sitzungsKonto() === aktuellesKonto) { const t = await eigenTeil(key, sig); if (t) return t; }   // R3.5 Lohn-Perf : une clé hors porte déjà lue « en part » par CE compte (vérifié sur le jeton de la session, pas sur la seule variable) va droit à sa part ; part absente → la ligne, comme avant
    if (versionSpalteDa !== false) { const maTeil = eigenVorab(supabase, [key], { abbruch: (q) => mitAbbruch(q, sig) }); const leerTeil = !eigenVorabAn() && eigenGelesen.leer(aktuellesKonto, key) ? eigenLesen(supabase, key, { abbruch: (q) => mitAbbruch(q, sig), mitStatus, teilen: sig ? null : aktuellesKonto }).catch(() => undefined) : null;   // M3.perf-double (12.11.2026) : part constatée VIDE pour ce compte → elle part AVEC la ligne (même RPC que eigenTeil, partagée en vol), prise seulement si la ligne revient absente ; échec → eigenTeil comme avant   // PR-ma-l-02 (11.11.2026) : profil Mitarbeiter, clé partagée → la part part AVEC la ligne (prise seulement si la ligne revient absente, comme getViele / lib/eigenVorab.js)
      const { data, error, status } = await mitAbbruch(supabase
        .from("app_state").select("value,version,updated_at").eq("key", key), sig).maybeSingle();
      if (!error) {
        versionSpalteDa = true;
        if (data) { eigenGelesen.vergessen(aktuellesKonto, key); return { value: data.value, version: data.version, am: data.updated_at || null, da: true }; }   // EGRESS-WEITERE : `am` sert à `sGet` (lib/storage.js) — version ET heure égales, la valeur n'est pas relue
        { if (leerTeil) { const t = await leerTeil; if (t !== undefined) return eigenTeil(key, sig, t); } const vt = maTeil.angestossen ? await maTeil.nehmen([key]) : null; if (vt) { const z = vt[key] || null; if (z) eigenGelesen.merken(aktuellesKonto, key, z); else eigenGelesen.vergessen(aktuellesKonto, key); return z; } }   // PR-ma-l-02 : la part anticipée, mêmes marques que eigenTeil ; échec ou non lancée → eigenTeil
        return eigenTeil(key, sig);   // W4 : ligne cachée → la part, pour les clés partagées seulement
      }
      if (!OHNE_SPALTE(error)) throw mitStatus(error, status);
      versionSpalteDa = false;      // base pas encore migrée : on continue sans
    }
    const { data, error, status } = await mitAbbruch(supabase
      .from("app_state").select("value").eq("key", key), sig).maybeSingle();
    if (error) throw mitStatus(error, status);
    return data ? { value: data.value, version: null, da: true } : eigenTeil(key, sig);
  },

  // ----------------------------------------------------------
  //  08.10.2026 · clause 480 — LIRE UNE FAMILLE DE CLEFS EN UN SEUL
  //  ALLER-RETOUR.
  //
  //  POURQUOI. Le journal archivé cesse de vivre dans UNE valeur géante
  //  (`state:eventlog_archiv`, mesurée à 1,46 Mo en production et 3,54 Mo au
  //  staging le 08.10) et s'écrit désormais par TRANCHES DE JOUR
  //  (`lib/verlauf.js`). Une tranche par jour, c'est au bout d'un an trois
  //  cent soixante-cinq clefs : les relire une par une par `get` ferait trois
  //  cent soixante-cinq allers-retours à l'ouverture du Verlauf, et l'écran
  //  paierait en latence ce que la base gagne en écritures. Un `like` sur la
  //  clef les rend toutes en une requête, pour les mêmes octets qu'avant.
  //
  //  LE PLAFOND EST ÉCRIT, et c'est un piège connu de PostgREST : sans
  //  `limit`, la réponse est tronquée au défaut du serveur (mille lignes) SANS
  //  erreur — une archive muette à partir de la mille et unième tranche. On
  //  demande donc explicitement de quoi tenir des années, et l'appelant
  //  (`sGetPraefix`) sait dire quand le plafond a été atteint.
  //
  //  LECTURE SEULE, et aucune version : les tranches des jours passés ne sont
  //  plus jamais réécrites. Seule la tranche du JOUR COURANT est écrite, et
  //  celle-là passe par `sGet`/`sSet` comme n'importe quelle clef, avec sa
  //  version, son compare-and-swap et sa garde de lecture fraîche.
  // ----------------------------------------------------------
  // 26.10.2026 · PERF WP3 — PLUSIEURS CLEFS NOMMÉES EN UN ALLER-RETOUR.
  // Mesuré au repos : 126 `GET app_state?key=eq.foto:<id>`, un par avatar
  // monté, la plupart vides. Une seule lecture `key=in.(…)` les rend toutes ;
  // une clef absente n'est simplement pas dans la réponse. Même forme que
  // `get` pour chaque ligne ({ value, version, da }), et la même retombée
  // sans colonne `version`. Le plafond (`VIELE_MAX`) tient l'URL courte.
  VIELE_MAX: 60,
  async getViele(keys, opts) { const sig = opts && opts.signal; eigenGelesen.fuer(aktuellesKonto);   // W2 S03
    let liste = [...new Set((Array.isArray(keys) ? keys : []).filter((k) => typeof k === "string" && k))];
    if (!liste.length) return {};
    if (liste.length > SUPABASE_SPEICHER.VIELE_MAX) throw new Error("getViele : trop de clefs (" + liste.length + ")");
    const aus = {}; const tk = tabellenSchluessel(liste, leseModus); const ueber = tk.length ? await ueberTabellenLesen(supabase, tk, sig) : null; if (ueber) { for (const [k, { eigen, ...z }] of Object.entries(ueber)) { if (eigen) eigenGelesen.merken(aktuellesKonto, k, z); else eigenGelesen.vergessen(aktuellesKonto, k); if (z.version != null && !eigen) versionSpalteDa = true; if (z.da) aus[k] = z; } liste = liste.filter((k) => !(k in ueber)); if (!liste.length) return aus; }   // 27.10.2026 W4 : les clés miroitées par la porte, en une requête ; refusées et le reste : app_state
    if (versionSpalteDa !== false) { const maVorab = eigenVorabAn(); const schon = (k) => eigenGelesen.hat(aktuellesKonto, k) || eigenGelesen.leer(aktuellesKonto, k); const part = maVorab || liste.some(schon); const mit = (k) => schon(k) || (eigenSchluessel(k) && !eigenGelesen.sichtbar(aktuellesKonto, k)); const vorab = eigenVorab(supabase, maVorab ? liste : liste.filter(mit), { an: part, abbruch: (q) => mitAbbruch(q, sig), mitStatus });   /* Q11 (13.12.2026) : QUAND la part anticipée part de toute façon (`part` : règle d'hier), elle emmène aussi les clés partagées dont la ligne n'a JAMAIS été vue lisible par ce compte (eigenGelesen.sichtbar) — un appel au lieu de deux (part anticipée + reste) ; sans part anticipée, rien ne part en plus (ligne lisible : jamais de part) ; prise inchangée (ligne absente seulement) */ /* PR-dispo-l-02 (11.11.2026) : tout profil — une clé déjà lue EN PART par ce compte (eigenGelesen) fait partir sa part AVEC les lignes (une vague au lieu de deux), même règle de prise (ligne absente seulement), même repli */   // AUD-D20-G5-003 (04.11.2026) : profil Mitarbeiter → la part démarre AVEC les lignes, prise seulement pour les lignes absentes (lib/eigenVorab.js)
      const { data, error, status } = await mitAbbruch(supabase
        .from("app_state").select("key,value,version,updated_at").in("key", liste), sig);
      if (!error) {
        versionSpalteDa = true;
        for (const z of Array.isArray(data) ? data : []) {
          if (z && typeof z.key === "string" && eigenGelesen.leer(aktuellesKonto, z.key)) eigenGelesen.vergessen(aktuellesKonto, z.key); if (z && typeof z.key === "string" && eigenSchluessel(z.key)) eigenGelesen.sichtbarMerken(aktuellesKonto, z.key);   /* Q11 : ligne lisible → plus de part anticipée pour elle */   /* M3.perf-double : ligne revenue lisible → plus de part anticipée pour elle */ if (z && typeof z.key === "string") aus[z.key] = { value: z.value, version: z.version, am: z.updated_at || null, da: true };   // EGRESS-NOTIF-2 : `am` comme dans `get` — `sGetViele` garde notifv2/conf2 (VERSIONS_GEPRUEFT) avec version ET heure
        }
        { const offen = liste.filter((k) => !aus[k] && eigenSchluessel(k)); const teile = await eigenVieleLesen(supabase, offen, { abbruch: (q) => mitAbbruch(q, sig), mitStatus, vorab }); const ganz = !aktuellesKonto || !offen.some((k) => teile[k] && !eigenGelesen.hat(aktuellesKonto, k)) || await sitzungsKonto() !== aktuellesKonto ? {} : await ganzStattTeil(supabase, Object.fromEntries(offen.filter((k) => teile[k] && !eigenGelesen.hat(aktuellesKonto, k)).map((k) => [k, teile[k]])), { abbruch: (q) => mitAbbruch(q, sig), merk: eigenGelesen, konto: aktuellesKonto, mitarbeiter: eigenVorabAn() }); for (const k of offen) { const t = teile[k]; if (ganz[k]) { eigenGelesen.vergessen(aktuellesKonto, k); aus[k] = ganz[k]; } else if (t) { eigenGelesen.merken(aktuellesKonto, k, t); aus[k] = t; } else { eigenGelesen.vergessen(aktuellesKonto, k); eigenGelesen.leerMerken(aktuellesKonto, k); } } }   // W4 ; R3.3 P1 : les parts partent ensemble (avant : une après l'autre, dans la vague groupée du démarrage) · R3.5.5 EXT-27 H4 : en UN appel (app_state_eigen_viele_lesen, ≤ 64 clés ; serveur sans la porte : une par une, kvEigen.js#eigenVieleLesen)
        return aus;
      }
      if (!OHNE_SPALTE(error)) throw mitStatus(error, status);
      versionSpalteDa = false;
    }
    const { data, error, status } = await mitAbbruch(supabase
      .from("app_state").select("key,value").in("key", liste), sig);
    if (error) throw mitStatus(error, status);
    for (const z of Array.isArray(data) ? data : []) {
      if (z && typeof z.key === "string") aus[z.key] = { value: z.value, version: null, da: true };
    }
    return aus;
  },

  PRAEFIX_MAX: 20000,
  async getPraefix(praefix) {
    // 08.10.2026 · chaîne 14 : LA PORTE REFUSAIT LE SEUL PRÉFIXE QU'ON LUI
    // DONNE. La garde d'origine refusait tout préfixe portant `_`, joker de
    // `like` ; or la famille qu'elle sert s'appelle
    // `state:eventlog_archiv_tag_`, quatre soulignés. En production, chaque
    // appel aurait levé : la sauvegarde refusée, la sortie d'usine refusée,
    // et le Verlauf rendu sans aucune entrée archivée depuis le déploiement.
    // Les bancs ne le voyaient pas : leurs doublures de `window.storage` ne
    // portaient pas cette garde.
    // LE MOTIF N'EST PAS ÉCHAPPÉ, il est FILTRÉ. `_` dans `like` accepte
    // n'importe quel caractère, donc aussi le souligné : la requête rend un
    // sur-ensemble de la famille, jamais un sous-ensemble. On le ramène à la
    // famille exacte ici, par `startsWith`, plutôt que de compter sur un
    // échappement que PostgREST transmettrait ou non. `%` et `*` (que
    // PostgREST lit comme `%`) restent refusés : eux élargiraient sans borne.
    // Le plafond se juge sur ce que le serveur a RENDU, avant le filtre : une
    // réponse coupée reste dite coupée.
    if (typeof praefix !== "string" || !praefix || /[%*]/.test(praefix)) {
      throw new Error("getPraefix : préfixe vide ou portant un joker (% ou *) : " + praefix);
    }
    // 26.10.2026 · D01 (audit Welle 2) — LE LIKE NE PRENAIT PAS L'INDEX SOUS
    // RLS. `textlike` n'est pas leakproof : pour `authenticated`, Postgres
    // évalue app_state_lesbar(key) sur TOUTES les lignes avant le filtre
    // (Seq Scan, 201 ms mesurés sur Staging ; 26 % du temps DB). La RPC
    // app_state_praefix_lesen borne par les opérateurs de motif, leakproof,
    // et prend l'index (3,2 ms). Même RLS (SECURITY INVOKER), même famille.
    // Repli sur l'ancien LIKE tant que la RPC n'est pas posée (PGRST202).
    let { data, error, status } = typeof supabase.rpc === "function"
      ? await supabase.rpc("app_state_praefix_lesen", { p_praefix: praefix, p_limit: SUPABASE_SPEICHER.PRAEFIX_MAX })
      : { error: { code: "PGRST202" } };
    if (error && (error.code === "PGRST202" || error.code === "42883" || status === 404)) {
      ({ data, error, status } = await supabase
        .from("app_state").select("key,value")
        .like("key", praefix + "%")
        .order("key", { ascending: true })
        .limit(SUPABASE_SPEICHER.PRAEFIX_MAX));
    }
    if (error) throw mitStatus(error, status);
    const roh = Array.isArray(data) ? data : [];
    const zeilen = roh.filter((z) => z && typeof z.key === "string" && z.key.startsWith(praefix));
    return { zeilen, abgeschnitten: roh.length >= SUPABASE_SPEICHER.PRAEFIX_MAX, gelesen: roh.length, letzter: roh.length ? roh[roh.length - 1].key : null };   // P16 : de quoi reprendre la page (voir en fin de fichier)
  },

  /** Écrit la clé. `erwartung` = { da, v } tel que lu ; absent ou version
   *  inconnue → écriture inconditionnelle (comportement d'avant).
   *  Lève { kollision: true } quand quelqu'un a écrit entre-temps ; un refus de droit (42501) quand la RLS a filtré la ligne (T6-S, lib/nullZeilenRefus.js). */
  async set(key, value, erwartung) { const supabase = intentKlient(key, value);   // EXT-33 S03 : en-tête d'intention, Schalter allumé seulement (fin du fichier)
    // W4 (27.10.2026) — une clé lue « en part » par CE compte s'écrit en part :
    // le serveur fond ce que l'écran a construit dans la valeur complète.
    if (eigenGelesen.hat(aktuellesKonto, key)) { try { return await eigenSchreiben(supabase, key, value, erwartung, { mitStatus, merk: eigenGelesen, konto: aktuellesKonto, streng: !eigenVorabAn() }); } catch (e) { const g = await ganzNachRefus(supabase, key, e, erwartung, { merk: eigenGelesen, konto: aktuellesKonto }); if (!g) throw e; erwartung = g; } }   // 046-1 · P096-04 · P044-1 (11.11.2026) : refus ou « unveraendert » d'une part alors que ce compte lit la ligne ENTIÈRE → la marque tombe ; part lue = ligne → l'écriture continue ci-dessous par REST (CAS sur la version lue), sinon collision retenue (lib/kvEigen.js#ganzNachRefus)   // SANS COLLISION 1 : clé bougée, part intacte → le rappel (lib/kvEigenZeile.js)
    // ----------------------------------------------------------
    //  05.09.2026 · S97 — LA COLLISION SAVAIT DIRE « NON », PAS DIRE
    //  CONTRE QUOI.
    //
    //  Le scénario demande que le conflit nomme « auteur, heure et valeur du
    //  serveur ». Les deux `throw` ci-dessous ne portaient QUE la clef ; la
    //  ligne qui vient de gagner est pourtant là, à un `select` de distance,
    //  avec sa `version` et son `updated_at`. On la relit et on l'accroche à
    //  l'erreur — `kollisionsText.js` en fait la phrase.
    //
    //  BEST-EFFORT, JAMAIS BLOQUANT : si cette relecture échoue à son tour
    //  (RLS, réseau reparti), l'erreur part comme avant, sans `serverStand`.
    //  Un refus ne doit pas changer de nature parce qu'on a voulu l'expliquer.
    //
    //  L'AUTEUR N'Y EST PAS, et ce n'est pas un oubli : `app_state` porte
    //  key/value/version/updated_at et AUCUNE colonne d'auteur (baseline
    //  20260717000000, l.97). Le nommer demanderait une migration — un geste
    //  de Proprietaire. On ne le devine pas.
    // ----------------------------------------------------------
    const serverStand = async (k) => {
      try {
        const sel = versionSpalteDa === true ? "value,version,updated_at" : "value,updated_at";
        const { data, error } = await supabase
          .from("app_state").select(sel).eq("key", k).maybeSingle();
        if (!error && data) {
          return { value: data.value, version: data.version == null ? null : data.version,
            updated_at: data.updated_at || null };
        }
      } catch (e) { console.warn("[storage] Serverstand nach Kollision nicht lesbar", e); }
      return null;
    };
    const kollisionsFehler = async (k) => {
      const f = new Error("Kollision: " + k);
      f.kollision = true;
      const stand = await serverStand(k); if (nullZeilenIstRefus(stand, kannCas && erwartung)) return nurLesenRefus(k);   // T6-S (23.10, décision de Proprietaire) : zéro ligne touchée ET la version relue = l'attendue → personne n'a écrit, la RLS a filtré la ligne : un REFUS, pas une collision. Version autre (a) ou ligne illisible (c) : collision, comme avant. Voir lib/nullZeilenRefus.js.
      if (stand) f.serverStand = stand;
      return f;
    };
    const jetzt = new Date().toISOString();
    const kannCas = versionSpalteDa === true && erwartung && erwartung.v != null && erwartung.da;

    if (kannCas) {
      const { data, error, status } = await supabase
        .from("app_state")
        .update({ value, version: erwartung.v + 1, updated_at: jetzt })
        .eq("key", key).eq("version", erwartung.v)
        .select("version");
      if (error) { if (!OHNE_SPALTE(error)) throw mitStatus(error, status); versionSpalteDa = false; }
      else if (data && data.length) return { version: data[0].version };
      else { throw await kollisionsFehler(key); }
    }

    // Clé neuve (jamais lue en base) : l'insert échoue si un autre l'a créée
    // entre-temps — c'est exactement la collision qu'on veut voir.
    if (versionSpalteDa === true && erwartung && erwartung.da === false) {
      const { data, error, status } = await supabase
        .from("app_state").insert({ key, value, version: 1, updated_at: jetzt }).select("version");
      if (!error && data && data.length) return { version: data[0].version };
      if (error && /duplicate key|23505/i.test(error.message || error.code || "")) {
        throw await kollisionsFehler(key);
      }
      if (error && !OHNE_SPALTE(error)) throw mitStatus(error, status);
      if (error) versionSpalteDa = false;
    }

    if (eigenSchluessel(key) && leseGefallen.has(key)) { await netzOderWeiter(() => SUPABASE_SPEICHER.get(key)); leseGefallen.add(key); } if (eigenSchluessel(key) && leseGefallen.has(key)) throw Object.assign(await kollisionsFehler(key), { leseGefallen: true }); if (versionSpalteDa !== false && (!eigenSchluessel(key) || blindRefus(key))) { const ohne = await ohneErwartungSchreiben(supabase, key, value, jetzt, kollisionsFehler, erwartung, eigenSchluessel(key)); if (ohne) return ohne; }   // H2 · supabase.js:1104 (06.11.2026) : l'attente donnée voyage jusqu'au CAS, une lecture tombée n'écrit jamais par-dessus (fin du fichier) · 03.11.2026 · PERF-0311 Zusatz ① (audit collisions Prod) : plus d'upsert « dernier qui écrit gagne » quand la version est inconnue — insert si absente, sinon CAS sur la version RELUE (fin du fichier). Clé « à part » : l'upsert d'avant (son 403 mène à la part, K08.3b) ; base sans colonne version : idem
    const { error, status } = await supabase
      .from("app_state").upsert({ key, value, updated_at: jetzt });
    if (error) throw mitStatus(error, status); return { version: null };
  },
  // ----------------------------------------------------------
  //  n°339 — LA PORTE DE SORTIE D'UNE SESSION MORTE.
  //
  //  `storage.js` sait reconnaître un 401 (`istSitzungTot`) mais n'a pas le
  //  droit d'importer ce client : il a payé le n°98 pour avoir dépendu de
  //  l'ordre d'évaluation des chunks. Le lien passe donc par où passe déjà
  //  tout le reste — l'objet installé ici, sur `window`.
  //
  //  `scope: "local"` : la session est DÉJÀ refusée par le serveur, lui
  //  redemander de la révoquer ne ferait qu'un 401 de plus. On la retire
  //  ici, `SIGNED_OUT` part, et l'écran de connexion dit ce qu'il sait dire
  //  depuis le n°338 : « Deine Sitzung ist abgelaufen. » Aucune règle
  //  nouvelle — le déclencheur qui manquait, rien d'autre.
  // ----------------------------------------------------------
  //  ⚠ ET POURQUOI `signOut` NE SUFFIT PAS — MESURÉ, PAS SUPPOSÉ.
  //
  //  Deuxième correctif inerte du même jour : la porte était bien appelée
  //  (+25,87 s après la perturbation, sur le PREMIER 401), elle rendait la
  //  main dans la même milliseconde, sans erreur… et la session restait en
  //  magasin, l'écran restait le cockpit, les 401 continuaient.
  //
  //  La raison est dans `auth-js` : `signOut()` passe par `_useSession`,
  //  qui tente d'abord de rafraîchir. Quand le rafraîchissement est
  //  impossible — c'est-à-dire EXACTEMENT notre cas — il remonte l'erreur
  //  et `_signOut` sort AVANT `_removeSession()`. Autrement dit : la seule
  //  fonction qui sait fermer une session refuse de le faire précisément
  //  quand la session est morte. Elle ne jette pas, elle ne dit rien.
  //
  //  On la tente quand même (elle marche quand la session est vivante),
  //  puis on ANNONCE le fait à l'écran nous-mêmes, sans dépendre de
  //  `SIGNED_OUT`. C'est le déclencheur qui manquait — la règle de ce que
  //  l'écran doit alors dire reste celle du n°338, inchangée.
  async sitzungBeenden() {
    // 14.10.2026, Proprietaire : « quand on fait un update pendant que quelqu'un
    // travaille, ça le déconnecte ». Un 401 arrive aussi quand le jeton d'accès
    // est périmé et que son renouvellement n'a pas encore eu lieu (auth-js
    // rend alors `session: null`, la requête part en `anon`). Avant de fermer
    // la session, on la RENOUVELLE une fois : si elle revit, personne n'est
    // déconnecté, et la file repart seule. Seul un refus définitif (4xx, ou
    // « refresh token » / « session » dans le motif) ferme la porte comme avant.
    try {
      const { data, error } = sitzungErzwungen() ? { data: null, error: { status: 401, message: "session: 401 nach Refresh ohne Wirkung" } } : await mitFrist((async () => await supabase.auth.refreshSession())(), 8000).catch(() => ({ data: null, error: { status: 0, message: "Refresh: Zeitüberschreitung" } }));   // K4-MA-SPINNER : genau EIN Refresh je 401-Welle, mit Frist ; danach Abmeldung
      if (!error && data && data.session) { console.info("[auth] Sitzung erneuert — niemand wird abgemeldet"); return false; }
      const st = error && Number(error.status);
      if (error && !(st >= 400 && st < 500) && !/refresh token|session/i.test(String(error.message || ""))) {
        console.warn("[auth] Sitzung konnte nicht erneuert werden (vorübergehend) — nicht beendet", error); if (sitzungHaengtAn()) sitzungNurAusfall(); return false; }
    } catch (e) { console.warn("[auth] Erneuern der Sitzung unmöglich — nicht beendet", e); return false; }
    // 03.09.2026, agents (R24 · A10⑧) — plus personne n'est là, et on le dit
    // AVANT le `signOut` : ci-dessus, `_signOut` sort parfois sans émettre
    // `SIGNED_OUT` (session déjà morte). Sans cette ligne, une saisie faite
    // entre-temps serait signée d'un compte qui vient de partir.
    aktuellesKonto = null; kontoGemeldet = true;
    try { await supabase.auth.signOut({ scope: "local" }); }
    catch (e) { console.warn("[auth] Sitzung konnte nicht beendet werden", e); }
    try { window.dispatchEvent(new CustomEvent("josan:sitzung-tot")); }
    catch { /* pas de DOM : rien à annoncer */ }
    return true;
  },
  // Temps réel : appelle onChange() à chaque modification faite par un autre utilisateur
  // ----------------------------------------------------------
  //  n°342 — `.subscribe()` REND UN STATUT, ET IL PARTAIT À LA POUBELLE.
  //
  //  Mesuré en production le 26.08, deux onglets : un `phx_join` refusé
  //  (`phx_reply {"status":"error"}`, trois fois de suite) laisse le socket
  //  OUVERT, les heartbeats répondant « ok », l'écran intact et la console
  //  VIDE. Les données continuaient d'arriver — par le filet des 15 s, à
  //  +7,7 s au lieu de +0,3 s — donc rien n'était perdu, et RIEN ne disait
  //  que le temps réel était mort. On lit le statut, on ne change rien
  //  d'autre : ni le filet, ni le débounce, ni la relance de Phoenix.
  // ----------------------------------------------------------
  // ----------------------------------------------------------
  //  10.10.2026 · Wortlaut 531 — UN CANAL, PLUSIEURS ÉCOUTEURS.
  //
  //  `supabase.channel(nom)` REND LE CANAL DÉJÀ OUVERT quand le nom existe
  //  (realtime-js 2.110, RealtimeClient.channel). Le second abonné (le
  //  Datencenter, `useQuellenSynchron`) recevait donc le canal de l'app, déjà
  //  rejoint, et `.on("postgres_changes")` y LÈVE (« cannot add callbacks
  //  after subscribe() ») : l'erreur tombait dans son `catch` muet. Pire, si le
  //  canal était en erreur au moment où le Datencenter s'ouvrait, `.on` passait,
  //  et quitter le Datencenter appelait `removeChannel` sur LE canal de toute
  //  l'app : le temps réel mourait jusqu'au rechargement, marqué « fermé par
  //  nous », donc sans un mot à la console.
  //  Désormais : un seul canal, ouvert au premier abonné, fermé au départ du
  //  dernier ; chaque abonné reçoit chaque changement.
  // ----------------------------------------------------------
  subscribe(onChange) {
    if (typeof onChange !== "function") return () => {};
    echtzeitHoerer.add(onChange);
    if (!echtzeitKanal) { if (!eigenesEchoLauf) eigenesEchoLauf = eigenesEcho((key) => echtzeitMelden({ key, eventType: "UPDATE", eigen: true }));
      echtzeitKanal = supabase
        .channel("app_state_rt")
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "app_state_signal" },
          (payload) => {
            const change = {
              key: (payload && payload.new && payload.new.key)
                || (payload && payload.old && payload.old.key) || null,
              eventType: payload && payload.eventType,
            };
            if (change.key && eigenesEchoLauf) eigenesEchoLauf.da(change.key);
            echtzeitMelden(change);   // A6 26.12 : dasselbe Signal gibt sich die App selbst, wenn der Server nach einer eigenen Schreibung schweigt (lib/eigenesEcho1226.js)

          }
        )
        .subscribe(kanalStatusLeser("app_state_rt"));
    }
    return () => {
      if (!echtzeitHoerer.delete(onChange) || echtzeitHoerer.size || !echtzeitKanal) return;
      const kanal = echtzeitKanal;
      echtzeitKanal = null; if (eigenesEchoLauf) { eigenesEchoLauf.stop(); eigenesEchoLauf = null; }
      // Le `CLOSED` qui suit vient de NOUS : il est attendu, il ne s'annonce pas.
      kanalAbsichtlichSchliessen("app_state_rt");
      supabase.removeChannel(kanal);
    };
  },

  // ----------------------------------------------------------
  //  10.10.2026 · Wortlaut 531 — CE QUI A BOUGÉ, SANS LES VALEURS.
  //
  //  Quand le canal temps réel est refusé, l'app ne voyait les écritures des
  //  autres qu'au filet de deux minutes, qui relit TOUT. Cette lecture-ci ne
  //  rend que la clé, la version et l'heure des lignes écrites depuis `seit` :
  //  quelques dizaines d'octets par ligne, et l'appelant ne relit que les clés
  //  qui ont changé. `updated_at` est posé par le navigateur qui écrit (aucun
  //  déclencheur en base) : l'appelant prend donc une marge, et juge par la
  //  version, pas par l'heure seule.
  // ----------------------------------------------------------
  async aenderungenSeit(seit) {
    const sel = versionSpalteDa === false ? "key,updated_at" : "key,version,updated_at";
    const { data, error, status } = await supabase
      .from("app_state").select(sel).gt("updated_at", seit)
      .order("updated_at", { ascending: true }).limit(1000);
    if (error) throw mitStatus(error, status);
    return Array.isArray(data) ? data : [];
  },

  // 26.10.2026 · W2 P05/P09 — LA VERSION D'UNE CLEF, SANS SA VALEUR. Quelques
  // octets au lieu de la valeur entière (`state:dokumente` : 6 Mo ; un `file:`
  // relu en entier pour vérifier son dépôt). `da` = une valeur NON NULLE est au
  // serveur. `updated_at` voyage avec : l'`upsert` inconditionnel (plus haut)
  // change la valeur SANS toucher `version`, l'heure, elle, bouge toujours.
  // `null` = on ne sait pas (base sans colonne `version`) : l'appelant relit
  // alors la valeur comme avant (`sKopf`, lib/storage.js).
  async kopf(key) {
    if (versionSpalteDa !== true) return null;
    const { data, error, status } = await supabase
      .from("app_state").select("version,updated_at").eq("key", key).not("value", "is", null).maybeSingle();
    if (error) throw mitStatus(error, status);
    return data ? { version: data.version, am: data.updated_at || null, da: true } : { version: null, am: null, da: false };
  },
}; nebeneinander(SUPABASE_SPEICHER, tuerKeys);   // 23.12 : Tür der Tabellen und app_state zugleich (lib/leseStufen1223.js)

/** L'adaptateur de CE module, pour qui le veut nommément (un banc qui mesure
 *  le vrai aller-retour, un appelant qui compare les deux magasins). */
export const supabaseSpeicher = SUPABASE_SPEICHER; /* LIVE 25.12.2026 : les gestes sans ligne au Verlauf en reçoivent une, sous sa clé */ liveSpurAnlegen(supabase, { an: () => !!readFromKarteFn && (readFromKarteFn() || {})[LIVE_SPUR] === "an", speicher: SUPABASE_SPEICHER }); import { appTorSetzen } from "./modules/v2/kern/appTor.js"; appTorSetzen({ supabase: () => supabase, v2Zufuhr: () => import("./lib/v2Zufuhr.js"), unterkunft: () => import("./modules/unterkunft/entscheidung.js") }); import("./modules/v2/anschluss/vertretungSicht1219.js").catch(() => null);   // A61 (QUELLEN) : la porte V2 sans chaîne vers la paie (kern/appTor.js) ; A61 (C) : la Zufuhr de QuellenBand, hors V2
// La garde du n°99 : la place est prise, on n'y touche pas.
if (!window.storage) window.storage = SUPABASE_SPEICHER;
else if (window.storage !== SUPABASE_SPEICHER) {
  console.warn("[supabase] window.storage était déjà posé — l'adaptateur Supabase ne le remplace pas (relevé n°99).");
}

console.log("✅ Supabase — Mode Team + Temps réel aktiv");

// Temps réel v2 : abonnements aux TABLES elles-mêmes (canal tabellen_rt,
// src/data/realtimeTabellen.js). COUPÉ par le rollback du 24.07, puis
// STILLGELEGT — AUD-BACK-G6-022 (Lot E4, 05.11.2026, décision du propriétaire) :
// la branche qui l'allumait sous la drapeau manuel localStorage
// v2:write_to = "tables" est retirée, et les onze tables de KARTE quittent la
// publication (migration 20261105030400_audit_e4_g6_022_realtime_publikation.sql).
// Le canal app_state_rt ci-dessus synchronise les navigateurs ; rechte_rt plus bas.

// W4 · 27.10.2026 — la table des droits (role_permissions) : lue à la connexion,
// relue à chaque changement (Realtime). Sans elle, chaque porte garde la règle
// du code ; un échec de lecture ne retire jamais un droit.
try {
  if (!/[?&]dev=/.test(window.location.search)) {
    import("./lib/rechte.js")
      .then((m) => m.starteRechte(supabase))
      .catch((e) => console.warn("[rechte]", e));
  }
} catch { /* environnement sans window : rien à faire */ }

// ============================================================
//  SIM5 · OPT-01 (23.10.2026, O4) — LA LECTURE BORNÉE D'UNE FAMILLE DE
//  TRANCHES.
//
//  Ordre de Proprietaire du 23.10, 04 h 43 (CONSIGNES §0 bis, 38267cb2f) : « toute
//  requête > 100 ms vue dans pg_stat_statements du staging se nomme et se
//  corrige ». La principale a relevé la seule qui dépasse :
//  `select key, value from app_state where key like $1` — 213 appels, 274 ms
//  en moyenne, 737 ms au maximum. C'est `getPraefix` ci-dessus, appelée six
//  fois par `lib/verlauf.js` sur deux familles d'une tranche PAR JOUR : la
//  famille grandit sans fin, et chaque lecture la prend entière pour n'en
//  montrer qu'un mois.
//
//  CE QUE LA BORNE AJOUTE À UN INDEX, et pourquoi les deux ne sont pas la
//  même chose : un index `text_pattern_ops` (posé à côté par « Essai cloud »)
//  rend le `like 'x%'` indexable ; une BORNE `>=`/`<=` est servie par l'index
//  btree ORDINAIRE de la colonne, quelle que soit la collation de la base. Et
//  la borne a un gain que l'index n'a pas : elle ne RAMÈNE PAS les octets des
//  jours qu'on ne montre pas — or c'est `key,value` qu'on demande, et `value`
//  porte des tranches entières de journal.
//
//  PAS DE SENTINELLE EN FIN DE BORNE, et c'est mesuré plutôt que supposé : la
//  clef d'une tranche est EXACTEMENT `praefix + <jour>` (dix caractères) ou
//  `praefix + "ohne-datum"` (verlauf.js:85 et :266). `lte(praefix + bis)`
//  prend donc la tranche de `bis` elle-même et rien de plus. Une sentinelle
//  (`￿`) couvrirait un suffixe qui n'existe pas, au prix d'un caractère
//  exotique dans une URL — le banc OPT-01 vérifie la forme des clefs au lieu
//  de parier dessus.
//
//  LE RESTE EST MOT POUR MOT `getPraefix` : même garde sur les jokers, même
//  plafond explicite (un PostgREST sans `limit` tronque à mille lignes SANS
//  erreur), même filtre `startsWith` après coup, même façon de dire qu'on a
//  été coupé. Une seule règle de lecture pour une seule famille.
//
//  AJOUTÉE APRÈS LA DERNIÈRE LIGNE, et non dans l'objet : `src/supabase.js`
//  est cité par numéro jusqu'à la ligne 476, et l'écrire dans le littéral
//  aurait décalé ces citations. C'est le MÊME objet que `window.storage`
//  (l.494) : la porte est donc là pour tous ses appelants.
// ============================================================
SUPABASE_SPEICHER.getBereich = async function getBereich(praefix, von, bis) {
  if (typeof praefix !== "string" || !praefix || /[%*]/.test(praefix)) {
    throw new Error("getBereich : préfixe vide ou portant un joker (% ou *) : " + praefix);
  }
  const a = String(von == null ? "" : von), b = String(bis == null ? "" : bis);
  if (!a || !b || a > b) {
    throw new Error("getBereich : bornes absentes ou inversées : " + a + " … " + b);
  }
  const { data, error, status } = await supabase
    .from("app_state").select("key,value")
    .gte("key", praefix + a)
    .lte("key", praefix + b)
    .order("key", { ascending: true })
    .limit(SUPABASE_SPEICHER.PRAEFIX_MAX);
  if (error) throw mitStatus(error, status);
  const roh = Array.isArray(data) ? data : [];
  const zeilen = roh.filter((z) => z && typeof z.key === "string" && z.key.startsWith(praefix));
  return { zeilen, abgeschnitten: roh.length >= SUPABASE_SPEICHER.PRAEFIX_MAX, gelesen: roh.length, letzter: roh.length ? roh[roh.length - 1].key : null };   // P16 : de quoi reprendre la page (voir en fin de fichier)
};

// ============================================================
//  26.10.2026 · W2 P16 — LE PLAFOND QUI NE SE DIT PAS, ET LA LECTURE CIBLÉE.
//
//  ① LA RÉPONSE COUPÉE SANS LE DIRE. `getPraefix`/`getBereich` demandent
//  `limit(PRAEFIX_MAX = 20000)` et ne se disent coupées qu'à 20 000 lignes.
//  Or PostgREST plafonne TOUTE réponse à son `max_rows` (1 000 par défaut chez
//  Supabase), quelle que soit la limite demandée : au-delà de mille tranches,
//  la réponse s'arrêtait à mille, `abgeschnitten` restait `false`, et les
//  tranches les PLUS RÉCENTES (l'ordre est croissant) manquaient en silence —
//  au Verlauf comme à la sauvegarde. L'archive s'écrit par HEURE depuis le
//  25.10 (verlauf.js#archivScheibeKey) : 24 lignes par jour, mille vers le
//  début décembre. On REPREND donc la lecture après la dernière clef rendue
//  (`gt`, même collation que l'`order by`) tant qu'une page est pleine au sens
//  de ce plafond ; une famille de moins de mille lignes ne paie rien de plus.
//  Au-delà de `SEITEN_MAX` pages, la réponse reste DITE coupée.
//
//  ② LA LECTURE CIBLÉE (`getPraefixMit`). La marque de rectification et la
//  carte Erfahrung lisaient l'archive ENTIÈRE (≈ 33 Mo logiques) pour n'en
//  garder qu'une poignée d'entrées. Le serveur ne rend ici que les tranches
//  dont le texte porte un des jetons (code d'action, identifiant) : un
//  sur-ensemble, que l'appelant trie au jeton près. Les jetons sont des mots
//  simples (`[A-Za-z0-9_-]`), vérifiés : aucun métacaractère n'atteint la
//  regex du serveur.
// ============================================================
leihenBauen(SUPABASE_SPEICHER, { konto: () => aktuellesKonto, puffer: (k) => puffer(k), tuerGelesen, tuerNehmen, versionDa: () => { versionSpalteDa = true; } }); /* Z1 24.12.2026 : ce que la page a lu, prêté au fil de calcul (lib/nurNeues1224.js) */ SUPABASE_SPEICHER.SEITE_MIN = 1000;
SUPABASE_SPEICHER.SEITEN_MAX = 50;
SUPABASE_SPEICHER.JETONS_MAX = 40;
// 03.11.2026 · PERF-0311 ① — la page passe par app_state_praefix_lesen (D01) : `like` n'est pas leakproof, la RLS
// (app_state_lesbar) tombait sur TOUTE la table avant lui (Prod, chefin : Seq Scan 442 ms ; par la RPC, bornes ~>=~/~<~
// sur l'index : 26,7 ms). `nach` et `muster` filtrent la sortie de la RPC (même RLS, SECURITY INVOKER : mêmes lignes).
// La plage `von/bis` reste en REST (text_ge/text_le sont leakproof). RPC absente (PGRST202/42883/404) : le `like` d'avant.
let praefixSeiteTuerFehlt = false;
const seiteLesen = async (auftrag) => {
  const { praefix, von = null, bis = null, nach = null, muster = null } = auftrag;
  if ((von == null || bis == null) && !praefixSeiteTuerFehlt && typeof supabase.rpc === "function") {
    let q = supabase.rpc("app_state_praefix_lesen", { p_praefix: praefix, p_limit: SUPABASE_SPEICHER.PRAEFIX_MAX });
    if (nach != null) q = q.gt("key", nach);
    if (muster) q = q.filter("value", "match", muster);
    const { data, error, status } = await q.order("key", { ascending: true }).limit(SUPABASE_SPEICHER.PRAEFIX_MAX);
    if (!error) {
      const roh = Array.isArray(data) ? data : [];
      return { zeilen: roh.filter((z) => z && typeof z.key === "string" && z.key.startsWith(praefix)),
        gelesen: roh.length, letzter: roh.length ? roh[roh.length - 1].key : null };
    }
    if (error.code === "PGRST202" || error.code === "42883" || status === 404) praefixSeiteTuerFehlt = true;
    else throw mitStatus(error, status);
  }
  return seiteLesenLike(auftrag);
};
const seiteLesenLike = async ({ praefix, von = null, bis = null, nach = null, muster = null }) => {
  let q = supabase.from("app_state").select("key,value");
  q = von != null && bis != null
    ? q.gte("key", praefix + von).lte("key", praefix + bis)
    : q.like("key", praefix + "%");
  if (nach != null) q = q.gt("key", nach);
  if (muster) q = q.filter("value", "match", muster);
  const { data, error, status } = await q.order("key", { ascending: true }).limit(SUPABASE_SPEICHER.PRAEFIX_MAX);
  if (error) throw mitStatus(error, status);
  const roh = Array.isArray(data) ? data : [];
  return { zeilen: roh.filter((z) => z && typeof z.key === "string" && z.key.startsWith(praefix)),
    gelesen: roh.length, letzter: roh.length ? roh[roh.length - 1].key : null };
};
/** Reprend après la première page tant que le plafond du serveur a pu couper. */
const seitenFortsetzen = async (erste, auftrag) => {
  const zeilen = [...erste.zeilen];
  let r = erste, seiten = 1;
  while (r.gelesen >= SUPABASE_SPEICHER.SEITE_MIN && r.letzter != null) {
    if (seiten >= SUPABASE_SPEICHER.SEITEN_MAX) return { zeilen, abgeschnitten: true };
    r = await seiteLesen({ ...auftrag, nach: r.letzter });
    seiten += 1;
    zeilen.push(...r.zeilen);
  }
  return { zeilen, abgeschnitten: false };
};
const praefixEinzeln = SUPABASE_SPEICHER.getPraefix;
const bereichEinzeln = SUPABASE_SPEICHER.getBereich;
SUPABASE_SPEICHER.getPraefix = async function getPraefixSeitenweise(praefix) {
  const erste = await praefixEinzeln.call(SUPABASE_SPEICHER, praefix);
  return seitenFortsetzen(erste, { praefix });
};
SUPABASE_SPEICHER.getBereich = async function getBereichSeitenweise(praefix, von, bis) {
  const erste = await bereichEinzeln.call(SUPABASE_SPEICHER, praefix, von, bis);
  return seitenFortsetzen(erste, { praefix, von: String(von), bis: String(bis) });
};
SUPABASE_SPEICHER.getPraefixMit = async function getPraefixMit(praefix, jetons) {
  if (typeof praefix !== "string" || !praefix || /[%*]/.test(praefix)) {
    throw new Error("getPraefixMit : préfixe vide ou portant un joker (% ou *) : " + praefix);
  }
  const liste = [...new Set(Array.isArray(jetons) ? jetons : [])];
  if (!liste.length) return { zeilen: [], abgeschnitten: false };
  if (liste.some((j) => typeof j !== "string" || !/^[A-Za-z0-9_-]+$/.test(j))) {
    throw new Error("getPraefixMit : jeton illisible");
  }
  const nachKey = new Map();
  let abgeschnitten = false;
  for (let i = 0; i < liste.length; i += SUPABASE_SPEICHER.JETONS_MAX) {
    const auftrag = { praefix, muster: liste.slice(i, i + SUPABASE_SPEICHER.JETONS_MAX).join("|") };
    const r = await seitenFortsetzen(await seiteLesen(auftrag), auftrag);
    abgeschnitten = abgeschnitten || r.abgeschnitten;
    for (const z of r.zeilen) nachKey.set(z.key, z);
  }
  const zeilen = [...nachKey.values()].sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
  return { zeilen, abgeschnitten };
};

// 26.10.2026 · W2 S03 — la borne de lecture (storage.js `mitLeseFrist`) coupe aussi
// le fetch : le signal descend jusqu'à PostgREST. Une doublure sans `abortSignal`
// (bancs) passe telle quelle.
function mitAbbruch(q, sig) {
  return sig && q && typeof q.abortSignal === "function" ? q.abortSignal(sig) : q;
}

// 27.10.2026 · R3.2 — getPraefixMit sans regex : la RPC app_state_praefix_marken ne rend que les
// tranches marquées par un jeton (aktion/id, 20261029150000), même contrat (sur-ensemble), même RLS.
// Staging : la regex sur l'archive coûtait 808 ms en moyenne. Repli sur la regex si la RPC manque.
// En fin de fichier : ce fichier est cité par numéro de ligne.
const praefixMitRegex = SUPABASE_SPEICHER.getPraefixMit;
SUPABASE_SPEICHER.getPraefixMit = async function getPraefixMitMarken(praefix, jetons) {
  if (typeof supabase.rpc !== "function" || typeof praefix !== "string" || !praefix || /[%*]/.test(praefix)) {
    return praefixMitRegex.call(SUPABASE_SPEICHER, praefix, jetons);
  }
  const liste = [...new Set(Array.isArray(jetons) ? jetons : [])];
  if (!liste.length || liste.some((j) => typeof j !== "string" || !/^[A-Za-z0-9_-]+$/.test(j))) {
    return praefixMitRegex.call(SUPABASE_SPEICHER, praefix, jetons);
  }
  const zeilen = [];
  let nach = null;
  for (let seite = 0; ; seite += 1) {
    if (seite >= SUPABASE_SPEICHER.SEITEN_MAX) return { zeilen, abgeschnitten: true };
    const { data, error, status } = await supabase.rpc("app_state_praefix_marken",
      { p_praefix: praefix, p_jetons: liste, p_nach: nach, p_limit: SUPABASE_SPEICHER.PRAEFIX_MAX });
    if (error && (error.code === "PGRST202" || error.code === "42883" || status === 404)) {
      return praefixMitRegex.call(SUPABASE_SPEICHER, praefix, jetons);
    }
    if (error) throw mitStatus(error, status);
    const roh = Array.isArray(data) ? data : [];
    zeilen.push(...roh.filter((z) => z && typeof z.key === "string" && z.key.startsWith(praefix)));
    if (roh.length < SUPABASE_SPEICHER.SEITE_MIN || !roh.length) return { zeilen, abgeschnitten: false };
    nach = roh[roh.length - 1].key;
  }
};

// ============================================================
//  R3.3 · PERF P3 (27.10.2026) — UNE FICHE S'ÉCRIT SEULE.
//  `storage.sSet(clé, liste, { dok })` passe ici quand UNE fiche de la liste
//  change (lib/dokument/ablage.js). Le serveur la pose à sa place par
//  `dokument_setzen` (migration 20261029160200 : SECURITY INVOKER, même RLS,
//  même compare-and-swap sur la version lue) : 8,7 Ko montent au lieu de la
//  liste entière, et le miroir range ce seul document.
//  La clé entière (`set`, ci-dessus) reste le chemin dès que la porte ne
//  s'applique pas : clé lue en part, version inconnue, clé jamais lue, autre
//  clé, porte absente (PGRST202/404) — et sur un refus « kollision » de la
//  porte, que `set` rejoue et NOMME comme aujourd'hui (collision ou refus
//  de la RLS, lib/nullZeilenRefus.js). Démo et hors ligne n'arrivent jamais
//  ici : storage.js écrit la mémoire, la file rejoue la clé entière.
// ============================================================
const DOK_TEIL_SCHLUESSEL = /^(demo:)?state:dokumente$/;
let dokTeilTuerFehlt = false;
SUPABASE_SPEICHER.setTeil = async function setTeil(key, value, erwartung, teil) {
  const passt = !dokTeilTuerFehlt && DOK_TEIL_SCHLUESSEL.test(key) && teil && teil.dok && typeof teil.dok === "object"
    && typeof teil.dok.id === "string" && teil.dok.id && versionSpalteDa === true
    && erwartung && erwartung.da && erwartung.v != null && !eigenGelesen.hat(aktuellesKonto, key);
  if (passt) {
    const { data, error, status } = await supabase.rpc("dokument_setzen", { p_key: key, p_dok: JSON.stringify(teil.dok), p_version: erwartung.v });
    if (!error && data && data.ok) return data.cas === "fiche" ? { version: data.version, cas: "fiche" } : { version: data.version, teil: true };   // EXT-28 D2 : `cas: fiche` = écrite sur la version courante (CAS de la fiche) — storage.js relit
    if (error && (error.code === "PGRST202" || error.code === "42883" || status === 404)) dokTeilTuerFehlt = true;
    else if (error) throw mitStatus(error, status);
    if (data && data.grund === "kollision") kollisionMerken(key);   // « kollision » (ou ligne cachée par la RLS) : la clé entière rejoue et nomme le cas. 29.10 : la Kollisions-Spur en garde le nom (Schalter AUS = rien)
  }
  return SUPABASE_SPEICHER.set(key, value, erwartung);
}; SUPABASE_SPEICHER.entfernen = async function entfernen(key, ids, erwartung, grund) { if (!DOK_TEIL_SCHLUESSEL.test(key)) throw new Error("entfernen : clé non admise " + key); const { data, error, status } = await supabase.rpc("dokumente_entfernen", { p_key: key, p_ids: ids, p_version: erwartung && erwartung.v != null ? erwartung.v : null, p_grund: grund || null }); if (error) throw mitStatus(error, status); return data || { ok: false, grund: "leer" }; }; SUPABASE_SPEICHER.dokSetzen = async function dokSetzen(key, dok, version) { if (!DOK_TEIL_SCHLUESSEL.test(key)) throw new Error("dokSetzen : clé non admise " + key); const { data, error, status } = await supabase.rpc("dokument_setzen", { p_key: key, p_dok: JSON.stringify(dok), p_version: version }); if (error) throw mitStatus(error, status); return data || { ok: false, grund: "leer" }; }; SUPABASE_SPEICHER.setMitEntfernen = async function setMitEntfernen(key, value, erwartung, ids, grund) { let v = erwartung && erwartung.v != null ? erwartung.v : null; if (v == null) { if (erwartung && erwartung.da === false) return SUPABASE_SPEICHER.set(key, value, erwartung); let z = versionSpalteDa === true && !eigenGelesen.hat(aktuellesKonto, key) && !parTuer(key) ? await SUPABASE_SPEICHER.kopf(key) : null; if (!z || !z.da) z = await SUPABASE_SPEICHER.get(key, true); if (!z || z.version == null) return SUPABASE_SPEICHER.set(key, value, erwartung); v = z.version;   /* S-INDEX-13 (11.11.2026) : la version seule (kopf : version,updated_at) — avant, la valeur entière (clés-listes de plusieurs Mo) ; part, porte ou ligne absente : get comme avant */ } const { data, error, status } = await supabase.rpc("app_state_setzen_mit_entfernen", { p_key: key, p_wert: value, p_version: v, p_entfernen: ids, p_grund: grund || null }); if (error) throw mitStatus(error, status); if (!data || !data.ok) { const kol = new Error("Kollision: " + key); kol.kollision = true; try { const z = await SUPABASE_SPEICHER.get(key, true); kol.serverStand = z ? { value: z.value, version: z.version == null ? null : z.version } : null; } catch (x) { console.warn("[storage] Serverstand nach Kollision nicht lesbar", x); } throw kol; } return { version: data.version }; };   // EXT-19 (3.5.4, Listen-Wache, ligne neutre) — `setMitEntfernen` : l'écriture entière d'une clé gardée qui RETIRE des entrées nommées (RPC app_state_setzen_mit_entfernen, 290000) ; sans version lue : la version relue (la Wache refuse toute autre perte) · EXT-19 (3.5.2, ligne neutre : liens LAUF 4 citent ce fichier par ligne) — `entfernen` : la geste de suppression (RPC dokumente_entfernen, 250100 ; la Notbremse trg_19 refuse tout autre retrait) ; `dokSetzen` : le rejeu de la file pour state:dokumente, fiche par fiche, sans repli sur l'écriture entière
/** Banc : la porte comme au premier appel. */
SUPABASE_SPEICHER._dokTeilFuerBank = () => { dokTeilTuerFehlt = false; };   // propriété, pas `export` (fin du fichier jouée par des bancs)

// ============================================================
//  R3.3 · PERF P5a (27.10.2026) — UN CHANGEMENT DE VUE NE RETÉLÉCHARGE PAS
//  CE QUI N'A PAS BOUGÉ.
//  Mesuré en production 3.2.1 (master, PC normal) : chaque changement de vue
//  relisait 0,8 à 2,9 Mo, même sans donnée propre à la vue — `sGet` relit la
//  clé entière à chaque montage (state:dokumente ≈ 2 Mo, plan:week, …).
//  Ici, l'hôte garde la DERNIÈRE valeur lue de chaque clé avec sa version, et
//  la relecture demande la ligne « seulement si sa version a changé »
//  (`version=neq.<lue>`) : même aller-retour, mêmes droits (RLS de
//  l'appelant), et 0 octet de valeur quand rien n'a bougé. La forme rendue à
//  `sGet` ne change pas ({ value, version, da }) : CAS, miroir, file d'attente
//  restent ceux d'avant.
//  HORS DU TAMPON : les clés lues par la porte des tables (P4), les clés lues
//  « en part » (eigenGelesen), une base sans colonne version, les petites
//  valeurs (< PUFFER_MIN : rien à gagner). Changement de compte : vidé.
//  LIMITE CONNUE : une ligne SUPPRIMÉE au serveur (ou que la RLS cesse de
//  montrer) pendant la session reste lue depuis le tampon jusqu'au
//  rechargement — le client ne supprime jamais de ligne app_state.
// ============================================================
const PUFFER_MIN = 256;   // PERF-0311 ② (03.11.2026) : 2048 → 256 — la lecture conditionnelle vaut pour presque toute clé (en dessous, rien à gagner) ; 685 k lectures pleines `key=eq` relevées en Prod
const lesePuffer = new Map();
let lesePufferKonto;
const puffer = (konto = aktuellesKonto) => { if (lesePufferKonto !== konto) { lesePuffer.clear(); lesePufferKonto = konto; } return lesePuffer; };   // 03.11 (train 2, rls-lesen-smoke ②) : la lecture passe le compte du JETON (sitzungsKonto, R3.5) — un changement de compte sans événement ne sert plus la copie de l'autre
const pufferbar = (key) => versionSpalteDa === true && !parTuer(key) && !eigenGelesen.hat(aktuellesKonto, key);   // parTuer (l.10) : la porte des tables (P4)
const vollGet = SUPABASE_SPEICHER.get;
// Lectures SIMULTANÉES d'une même clé (staging, master : state:dokumente lu 4×
// au démarrage, en parallèle — le tampon n'a encore rien) : une seule requête,
// sa réponse pour tous. Une écriture de la clé coupe le partage (la lecture
// suivante repart) : personne ne reçoit une réponse partie avant son écriture.
const laufend = new Map();
const abgebrochen = (sig) => { const e = new Error("abgebrochen"); e.name = "AbortError"; e.grund = sig && sig.reason; return e; };
SUPABASE_SPEICHER.get = function get(key, frisch, opts) {
  const sig = opts && opts.signal;
  if (sig && sig.aborted) return Promise.reject(abgebrochen(sig));
  let e = laufend.get(key);
  if (!e || e.konto !== aktuellesKonto) {
    // La requête partagée a sa propre borne : elle n'est coupée que quand
    // TOUS ceux qui l'attendent ont abandonné (chacun garde sa borne à lui).
    const ctrl = new AbortController();
    e = { konto: aktuellesKonto, ctrl, warten: 0 };
    e.p = pufferGet.call(this, key, frisch, { ...(opts || {}), signal: ctrl.signal });
    laufend.set(key, e);
    const weg = () => { if (laufend.get(key) === e) laufend.delete(key); };
    e.p.then(weg, weg);
  }
  const eintrag = e;
  eintrag.warten += 1;
  if (!sig) return eintrag.p.finally(() => { eintrag.warten -= 1; });
  return new Promise((ok, nein) => {
    let fertig = false;
    const los = () => {
      if (fertig) return; fertig = true; eintrag.warten -= 1;
      if (eintrag.warten <= 0) { eintrag.ctrl.abort(sig.reason); if (laufend.get(key) === eintrag) laufend.delete(key); }
      nein(abgebrochen(sig));
    };
    sig.addEventListener("abort", los, { once: true });
    eintrag.p.then((r) => { if (fertig) return; fertig = true; eintrag.warten -= 1; sig.removeEventListener("abort", los); ok(r); },
      (x) => { if (fertig) return; fertig = true; eintrag.warten -= 1; sig.removeEventListener("abort", los); nein(x); });
  });
};
async function pufferGet(key, frisch, opts) {
  const p = puffer((await sitzungsKonto()) || aktuellesKonto || null);
  const alt = p.get(key);
  if (alt && pufferbar(key)) {
    const { data, error, status } = await mitAbbruch(supabase
      .from("app_state").select("value,version,updated_at").eq("key", key).neq("version", alt.version), opts && opts.signal).maybeSingle();
    if (error) throw mitStatus(error, status);
    if (!data) return { value: alt.value, version: alt.version, am: alt.am || null, da: true };   // PERF-0311 ② : `am` voyage aussi depuis le tampon — sans lui, sGet (VERSIONS_GEPRUEFT) oubliait sa copie et ne revenait plus jamais à la tête seule
    if (typeof data.value === "string" && data.value.length >= PUFFER_MIN && data.version != null) p.set(key, { value: data.value, version: data.version, am: data.updated_at || null });
    else p.delete(key);
    return { value: data.value, version: data.version, am: data.updated_at || null, da: true };
  }
  const r = await vollGet.call(this, key, frisch, opts);
  if (r && r.da && r.version != null && typeof r.value === "string" && r.value.length >= PUFFER_MIN && pufferbar(key)) p.set(key, { value: r.value, version: r.version, am: r.am || null });
  else p.delete(key);
  return r;
}   if (typeof SUPABASE_SPEICHER.getViele === "function") vieleNurNeues(SUPABASE_SPEICHER, { zeilen: () => supabase.from("app_state"), puffer: async () => puffer((await sitzungsKonto()) || aktuellesKonto || null), pufferbar, ab: PUFFER_MIN, mitAbbruch, mitStatus });   // Z1 24.12.2026 : la même garde pour un lot de clés (lib/nurNeues1224.js)
// Notre propre écriture devient la valeur connue à sa nouvelle version : la vue
// suivante ne retélécharge pas ce que cet onglet vient d'envoyer. EXT-19/EXT-18 (3.5.2) : SAUF après `setTeil` — la liste de
// l'onglet périmée empoisonnait le tampon sous la version neuve (Vorfall 578 → 451) ; après setTeil le tampon est VIDÉ.
for (const name of ["set", "setTeil", "setMitEntfernen"]) {   // 3.5.4 : la geste des clés gardées vide aussi le tampon
  const echt = SUPABASE_SPEICHER[name];
  SUPABASE_SPEICHER[name] = async function (key, value, ...rest) {
    const p = puffer();
    p.delete(key);
    laufend.delete(key);
    const r = await echt.call(this, key, value, ...rest);
    if (name === "set" && r && r.version != null && typeof value === "string" && value.length >= PUFFER_MIN && pufferbar(key)) p.set(key, { value, version: r.version });
    return r;
  };
}
// Banc : vider le tampon. Propriété et non `export` : la fin de ce fichier est jouée telle quelle par des bancs (new Function).
SUPABASE_SPEICHER._lesePufferFuerBank = () => { lesePuffer.clear(); return lesePuffer; };

// 28.10.2026 · EXT-33 · S03 — l'intention d'écriture voyage en EN-TÊTE
// (`x-schreib-intent`, lu par trg_97_schreib_quittung, 20261030400100). L'intention
// de la clé vient de la file (lib/storage.js → lib/schreibIntent.js) et n'existe
// que Schalter `v2:schreib_quittung` allumé — sans elle, `intentKlient` rend le
// client tel quel et la requête part comme avant. `quittung` demande au
// serveur si l'intention est arrivée. Banc : lib/__tests__/ext33-s03-schreib-quittung.test.js
function intentKlient(key, wert) {
  const intent = intentFuer(key, wert);
  if (!intent) return supabase;
  const basis = supabase;
  return Object.assign(Object.create(basis), {
    from(tabelle) {
      const b = basis.from(tabelle);
      for (const m of ["update", "insert", "upsert"]) {
        const f = b[m].bind(b);
        b[m] = (...a) => { const r = f(...a); return r && typeof r.setHeader === "function" ? r.setHeader("x-schreib-intent", String(intent)) : r; };
      }
      return b;
    }, rpc(fn, args, o) { const r = basis.rpc(fn, args, o); return /^app_state_eigen_schreiben(_eintrag|_zeile)?$/.test(fn) && r && typeof r.setHeader === "function" ? r.setHeader("x-schreib-intent", String(intent)) : r; },   // K3-GPT-S03 (30.10) : l'écriture EN PART (lib/kvEigen.js) porte aussi l'intention — sinon jamais de quittance pour elle · LOT B (11.11) : les portes neuves de la part aussi (_eintrag appelée d'abord pour fuelreq/antraege/sonstige_antraege, _zeile au rappel)
  });
}
SUPABASE_SPEICHER.quittung = async function quittung(intent) {
  const { data, error, status } = await supabase.rpc("schreib_quittung", { p_intent: intent });
  if (error) throw mitStatus(error, status);
  return data || null;
};
// EXT-32 (28.10.2026, audit P08) : les métadonnées des pièces file:% sans leurs octets (RPC app_state_datei_meta,
// SECURITY INVOKER). Lève si la RPC manque (PGRST202) : sDateiMeta retombe alors sur la lecture groupée.
SUPABASE_SPEICHER.dateiMeta = async function dateiMeta(keys) {
  let { data, error, status } = await supabase.rpc(SUPABASE_SPEICHER._dateiMetaAlt ? "app_state_datei_meta" : "app_state_datei_meta_kopf", { p_keys: keys }); if (error && !SUPABASE_SPEICHER._dateiMetaAlt && (error.code === "PGRST202" || error.code === "42883" || status === 404)) { SUPABASE_SPEICHER._dateiMetaAlt = true; ({ data, error, status } = await supabase.rpc("app_state_datei_meta", { p_keys: keys })); }   // LOT F (11.11.2026) : la porte neuve (20261111106100 : la tête sans les octets) ; serveur d'avant → l'ancienne, pour toujours
  if (error) throw mitStatus(error, status);
  return Array.isArray(data) ? data : [];
};
// EXT-32 (28.10.2026, audit P10/P11) : le bilan de fils chat:konv:% au serveur (rpc chat_faden_bilanz, SECURITY
// INVOKER). Un groupe qui contient une part propre (kvEigen) ou une clé lue par une table est dit `unsicher` : la
// RPC ne voit que app_state, le client le relit comme avant. Lève si la RPC manque (PGRST202).
SUPABASE_SPEICHER.chatBilanz = async function chatBilanz(gruppen, mich, dedup) {
  const { data, error, status } = await supabase.rpc("chat_faden_bilanz", { p_gruppen: gruppen, p_mich: mich ?? null, p_dedup: dedup !== false });
  const unsicher = error ? [] : bilanzUnsicher(gruppen, data, { eigen: eigenSchluessel, tabelle: parTuer, zeile: (k) => !!(liesZeileModul && liesZeileModul.liesZeileFuer(k)) });   // HOTFIX 15.11 (lenteur, chaîne du chat) : lib/chatBilanzUnsicher.js — un fil lu par la porte des lignes que le serveur ne trouve pas est absent, plus « unsicher » (≈ 940 fils candidats inexistants n'étaient relus que pour rien, 16 lots de 60)
  if (error) throw mitStatus(error, status);
  return { zeilen: Array.isArray(data) ? data : [], unsicher };
};

// ============================================================
//  29.10.2026 · KOLLISIONS-SPUR (Koordinator #20 6491754570) — le COMPTE des
//  collisions par clé, sans valeur ni id : rpc kollision_zaehlen
//  (20261031090000), qui plie les clés au serveur et ne fait rien tant que
//  `app_config.kollision_spur` n'est pas 'an'. Appelé par lib/kollisionSpur.js
//  seul, au plus une fois par minute, au plus 20 clés ; une erreur remonte à
//  l'appelant, qui l'avale (fire-and-forget).
// ============================================================
SUPABASE_SPEICHER.kollisionZaehlen = async function kollisionZaehlen(keys) {
  const { data, error, status } = await supabase.rpc("kollision_zaehlen", { p_keys: keys });
  if (error) throw mitStatus(error, status);
  return data;
};

// ============================================================
//  EXT Domänen E (29.10.2026, K3-DOMAENEN, #20 6492572997 ②) — SCHREIBEN JE
//  EINTRAG pour state:dossiers, plan:praesenz:<Woche>, state:lohnsaetze.
//  Derrière `read_from["<d>:cas"] = "eintrag"` (data/backendFlag.js
//  casJeEintrag), ÉTEINT par défaut : sans lui, `set` est celui d'avant.
//  Allumé : l'hôte garde la DERNIÈRE valeur lue/écrite de ces clés avec sa
//  version (la base) ; une écriture dont la version attendue EST celle de la
//  base envoie seulement les entrées changées (lib/kvEintraege.js) à
//  rpc kv_eintraege_setzen (migration 20261031070100), qui vérifie chaque
//  entrée contre ce que l'onglet avait lu (CAS par entrée). Deux comptes sur
//  deux entrées différentes : plus de collision.
//  Réponse `cas: "fiche"` (version neuve portant les entrées des autres, ou
//  texte serveur ≠ texte envoyé) : storage.js relit la clé (même ligne que
//  EXT-28 D2). Repli sur la clé entière : base inconnue ou d'une autre
//  version, clé lue « en part », démo, porte absente (PGRST202/404), et sur
//  « kollision » — que `set` rejoue et NOMME comme aujourd'hui.
//  Ajouté EN FIN DE FICHIER (supabase.js cité par numéro de ligne, LAUF 4) ;
//  imports dynamiques : la fin de ce fichier est jouée par des bancs.
// ============================================================
let kvEintraegeModul = null; let casJeEintragFn = null; let eintragTuerFehlt = false;
import("./lib/kvEintraege.js").then((m) => { kvEintraegeModul = m; }).catch((e) => console.warn("[e-eintrag] lib/kvEintraege.js nicht ladbar — die Schlüssel E schreiben ganz, wie heute", e));
import("./data/backendFlag.js").then((m) => { casJeEintragFn = m.casJeEintrag; readFromKarteFn = m.readFromKarte; karteFehltFn = () => m.karteFehlt(); }).catch((e) => console.warn("[e-eintrag] backendFlag nicht ladbar — Schalter <d>:cas gilt als aus", e));
const eintragBasis = new Map();
const eintragSpecFuer = (key) => (kvEintraegeModul ? kvEintraegeModul.eintragSpec(key) : null);
const eintragBasisMerken = (key, r) => {
  if (r && r.da !== false && typeof r.value === "string" && r.version != null && !eigenGelesen.hat(aktuellesKonto, key)) eintragBasis.set(key, { konto: aktuellesKonto, value: r.value, version: r.version });
  else eintragBasis.delete(key);
};
const eintragGet = SUPABASE_SPEICHER.get;
SUPABASE_SPEICHER.get = async function get(key, frisch, opts) {
  const r = await eintragGet.call(this, key, frisch, opts);
  if (eintragSpecFuer(key)) eintragBasisMerken(key, r);
  return r;
};
const eintragSet = SUPABASE_SPEICHER.set;
SUPABASE_SPEICHER.set = async function set(key, value, erwartung) {
  const spec = eintragSpecFuer(key);
  if (!spec) return eintragSet.call(this, key, value, erwartung);
  const b = eintragBasis.get(key);
  eintragBasis.delete(key);
  const an = !eintragTuerFehlt && typeof casJeEintragFn === "function" && casJeEintragFn(spec.domaene) && typeof value === "string"
    && versionSpalteDa === true && erwartung && erwartung.da && erwartung.v != null && b && b.konto === aktuellesKonto
    && b.version === erwartung.v && !eigenGelesen.hat(aktuellesKonto, key);
  const plan = an ? kvEintraegeModul.eintragAenderungen(key, b.value, value) : null;
  if (plan) {
    const { data, error, status } = await supabase.rpc("kv_eintraege_setzen", { p_key: key, p_aenderungen: plan.aenderungen, p_version: erwartung.v });
    if (!error && data && data.ok) {
      if (data.cas !== "fiche" && plan.text === value) { eintragBasis.set(key, { konto: aktuellesKonto, value, version: data.version }); return { version: data.version }; }
      return { version: data.version, cas: "fiche" };
    }
    if (error && (error.code === "PGRST202" || error.code === "42883" || status === 404)) eintragTuerFehlt = true;
    else if (error) throw mitStatus(error, status);
  }
  const r = await eintragSet.call(this, key, value, erwartung);
  if (r && r.version != null && typeof value === "string") eintragBasisMerken(key, { value, version: r.version });
  return r;
};
/** Banc : la base et la porte comme au premier appel. */
SUPABASE_SPEICHER._eintragFuerBank = () => { eintragBasis.clear(); eintragTuerFehlt = false; return eintragBasis; };
// K3-COCKPIT-08 · K08.3b (30.10.2026, fin de fichier : liens LAUF 4) — la
// première écriture d'une clé « à part » dont la ligne manque encore part par
// REST et tombe sur la SELECT-Policy (403) ; après ce refus, la part l'écrit
// (lib/kvEigen.js#teilRueckfall). Le refus d'une clé lue entière reste un refus.
const teilRueckfallSet = SUPABASE_SPEICHER.set;
SUPABASE_SPEICHER.set = async function set(key, value, erwartung) {
  try { return await teilRueckfallSet.call(this, key, value, erwartung); }
  catch (e) {
    const { teilRueckfall } = await import("./lib/kvEigen.js");   // pas d'import statique ici : la ligne 12 est celle que les trains complètent, et des bancs relisent cette fin de fichier par new Function
    if (!teilRueckfall(key, e, erwartung) || /\bnicht_planbar\b/.test(String((e && e.message) || ""))) throw e;   // 12.11 · M2 (Plansperre, 20261111429950 ③) : un refus JUGÉ (42501 nicht_planbar) n est pas la SELECT-Policy — la part répondait « n a pas de part » et le motif se perdait
    const r = await eigenSchreiben(intentKlient(key, value), key, value, erwartung, { mitStatus });
    eigenGelesen.merken(aktuellesKonto, key); eigenGelesen.geschrieben(aktuellesKonto, key, value, r && r.version);
    return r;
  }
};
// K1-BAU-ZEILE-B (01.11.2026, fin de fichier : liens LAUF 4) — LESEN AUS DEN ZEILEN : read_from["lies_zeile.<d>"] = "ein"
// (avec schreib_zeile.<d>) → la porte kv_zeilen_lesen (20261101570000) ; réponse « blob », porte absente, réseau : le chemin
// d'aujourd'hui (lib/liesZeile.js). La part du Mitarbeiter ne passe jamais par les lignes ; la base du CAS je Eintrag est notée.
import("./lib/liesZeile.js").then((m) => { liesZeileModul = m; if (typeof SUPABASE_SPEICHER.get === "function") m.zeilenLesenUmhuellen(SUPABASE_SPEICHER, { rpc: (n, a) => supabase.rpc(n, a), konto: () => aktuellesKonto, eigen: (k) => eigenGelesen.hat(aktuellesKonto, k), nachLesen: (k, r) => { if (eintragSpecFuer(k)) eintragBasisMerken(k, r); } }); leiheNachholen(); }).catch((e) => console.warn("[lies-zeile] lib/liesZeile.js nicht ladbar — alles liest den Blob, wie heute", e));

// ============================================================
//  03.11.2026 · PERF-0311 ② — LA ECHTZEIT ATTESTE CE QUI N'A PAS BOUGÉ.
//  `stillSeit(key, ab)` : vrai seulement si le canal app_state_rt est ouvert
//  ET vivant (SUBSCRIBED) depuis avant `ab`, et qu'aucun changement de `key`
//  n'est arrivé depuis `ab`. Lu par lib/storage.js#echtzeitStill pour servir
//  une copie confirmée il y a moins de 15 s sans aller-retour. Un canal fermé,
//  refusé, rouvert après `ab` ou jamais ouvert : faux — on relit comme avant.
// ============================================================
SUPABASE_SPEICHER.stillSeit = function stillSeit(key, ab) {
  if (!echtzeitKanal || !Number.isFinite(ab)) return false;
  let z; try { z = kanalZustand("app_state_rt"); } catch { return false; }
  if (!z || z.status !== "SUBSCRIBED" || !z.seit || !(Date.parse(z.seit) <= ab)) return false;
  const zuletzt = echtzeitZuletzt.get(key);
  return !(zuletzt >= ab);
}; SUPABASE_SPEICHER.stillZeugnis = function stillZeugnis() { const z = echtzeitKanal ? kanalZustand("app_state_rt") : null, seit = z && z.status === "SUBSCRIBED" ? Date.parse(z.seit) : NaN; return seit > 0 ? { seit, keys: [...echtzeitZuletzt] } : null; };   // Z1 25.12 (lesen:still_1225, AUS) : la même preuve, à remettre au Worker (lib/frische.js)
let liesZeileModul = null; SUPABASE_SPEICHER.abwesendStillSeit = function abwesendStillSeit(key, ab) { if (typeof key !== "string" || !key || !liesZeileModul) return false; try { if (eigenSchluessel(key) || parTuer(key) || liesZeileModul.liesZeileDomaene(key)) return false; } catch { return false; } return SUPABASE_SPEICHER.stillSeit(key, ab) === true; };   // LOT H (03.11.2026) — L'ABSENCE ATTESTÉE : vrai seulement si la clé est lue de la LIGNE app_state (ni porte de tables kv_tabellen_lesen, ni part du Mitarbeiter, ni lignes kv_zeilen_lesen — leurs écritures ne passent pas toutes par app_state_signal) ET que stillSeit(key, ab) tient ; lu par lib/storage.js#abwesendGilt (une clé lue absente n'est pas relue tant que rien n'a été signalé) ; modules pas encore chargés ou doute : faux, on relit comme avant ; ligne neutre (LAUF 4) /** Banc : la porte paginée comme au premier appel. */
SUPABASE_SPEICHER._praefixSeiteFuerBank = () => { praefixSeiteTuerFehlt = false; };

// ============================================================
//  03.11.2026 · PERF-0311 Zusatz ① (audit collisions Prod) — L'ÉCRITURE SANS
//  VERSION CONNUE N'ÉCRASE PLUS EN SILENCE.
//  `set()` retombait sur `upsert` (le dernier qui écrit gagne) dès que
//  l'appelant n'avait pas de version : clé jamais lue dans cet onglet, lecture
//  tombée, entrée de file d'avant le 03.09. Désormais : la version est RELUE
//  (quelques octets), puis
//   · ligne absente → insert (un autre l'a créée entre-temps : 23505 → collision) ;
//   · ligne présente → CAS sur la version relue (`version=eq.<v>`, ou
//     `version=is.null` pour une ligne d'avant la colonne) : deux écrivains
//     concurrents → un seul passe, l'autre reçoit la collision, que storage.js
//     traite comme aujourd'hui (oubli de la version, relecture, rejeu de la
//     mutation par sSeriell, ou retenue en file) ; 0 ligne touchée sur la
//     version relue = refus de la RLS (lib/nullZeilenRefus.js), comme le CAS.
//  Rend null quand la base n'a pas la colonne : l'upsert d'avant.
// ============================================================
async function ohneErwartungSchreiben(sb, key, value, jetzt, kollisionsFehler, erwartung, eigen) {
  const { data: zeile, error: le, status: ls } = await sb.from("app_state").select("version").eq("key", key).maybeSingle();
  if (le) { if (OHNE_SPALTE(le)) { versionSpalteDa = false; return null; } throw mitStatus(le, ls); }
  versionSpalteDa = true; if (!zeile && eigen) return null;   // LOT G 2 (11.11.2026) : clé « à part » dont la ligne n'est pas visible (absente, ou cachée au Mitarbeiter) — l'upsert d'avant, dont le 403 mène à la part
  // H2 · supabase.js:1104 (06.11.2026) — FERMÉ EN CAS DE DOUTE. (b) Une attente DONNÉE (la version sur laquelle la
  // valeur a été composée — p. ex. celle qui date le miroir) vaut contre la ligne, même quand la colonne n'était pas
  // encore connue de la page (`kannCas` faux) : on ne la remplace jamais par la version relue. (a) Sans attente, une
  // clé dont la dernière lecture de CETTE session est tombée (`leseGefallen`) n'est pas écrite par-dessus une ligne
  // existante : la valeur vient d'un miroir ou d'un repli. Collision, nommée par `set` ; storage.js la garde en file.
  const erw = erwartung && typeof erwartung === "object" ? erwartung : null;
  const erwV = erw && erw.da && erw.v != null && Number.isFinite(Number(erw.v)) ? Number(erw.v) : null;
  if (zeile && erw && erw.da === false) throw await kollisionsFehler(key);
  if (!zeile && erwV != null) throw await kollisionsFehler(key);
  if (zeile && erwV == null && leseGefallen.has(key)) throw Object.assign(await kollisionsFehler(key), { leseGefallen: true }); if (zeile && erwV == null && !gelesenSitzung.has(key) && blindRefus(key)) { const kol = await kollisionsFehler(key); if (kol && kol.serverStand && kol.serverStand.value === value) return { version: kol.serverStand.version == null ? null : kol.serverStand.version }; throw Object.assign(kol, { ohneLesen: true }); }   // H2 tour 2 : refus « lecture tombée » — personne n'a relu, storage.js garde la saisie en file · LOT G 2 (11.11.2026, inventaire B1/B2) : une clé JAMAIS lue par cette session ne s'écrit plus par-dessus une ligne existante — collision portant l'état du serveur (storage.js relit et rejoue, ou garde en file) ; même valeur déjà au serveur : rien à écrire. Interrupteur read_from["schreib_ohne_lesen"] = "refus", AUS par défaut (fin du fichier)
  if (!zeile) {
    const { data, error, status } = await sb.from("app_state").insert({ key, value, version: 1, updated_at: jetzt }).select("version");
    if (!error) return { version: data && data.length && data[0].version != null ? data[0].version : 1 };
    if (/duplicate key|23505/i.test(error.message || error.code || "")) { const kol = await kollisionsFehler(key); throw kol; }
    throw mitStatus(error, status);
  }
  const v = erwV != null ? erwV : zeile.version == null ? null : Number(zeile.version);
  let q = sb.from("app_state").update({ value, version: (v == null ? 0 : v) + 1, updated_at: jetzt }).eq("key", key);
  q = v == null ? q.is("version", null) : q.eq("version", v);
  const { data, error, status } = await q.select("version");
  if (error) throw mitStatus(error, status);
  if (data && data.length) return { version: data[0].version };
  // 0 ligne : version relue de nouveau égale → la RLS a refusé (T6-S) ; sinon un autre est passé : la collision, nommée par `set`
  let jetztV; try { const r = await sb.from("app_state").select("version").eq("key", key).maybeSingle(); jetztV = r && !r.error && r.data ? r.data : null; } catch { jetztV = null; }
  if (v != null && nullZeilenIstRefus(jetztV, { da: true, v })) throw nurLesenRefus(key);
  const kol = await kollisionsFehler(key); throw kol;
}
// H2 · supabase.js:1104 (06.11.2026) — les clés dont la DERNIÈRE lecture (get / getViele) de cette session est tombée ;
// levée par la lecture réussie suivante. Lu par `ohneErwartungSchreiben` et `set` (clé « à part »).
const leseGefallen = new Set(); const gelesenSitzung = new Set();   // LOT G 2 : les clés lues AVEC SUCCÈS (get / getViele) par cette session
{ const getRoh = SUPABASE_SPEICHER.get, vieleRoh = SUPABASE_SPEICHER.getViele;
  SUPABASE_SPEICHER.get = async function get(key, ...rest) { try { const r = await getRoh.call(this, key, ...rest); leseGefallen.delete(key); gelesenSitzung.add(key); return r; } catch (e) { leseGefallen.add(key); throw e; } };
  if (typeof vieleRoh === "function") SUPABASE_SPEICHER.getViele = async function getViele(keys, ...rest) { try { const r = await vieleRoh.call(this, keys, ...rest); for (const k of Array.isArray(keys) ? keys : []) { leseGefallen.delete(k); gelesenSitzung.add(k); } return r; } catch (e) { for (const k of Array.isArray(keys) ? keys : []) leseGefallen.add(k); throw e; } }; }
// ============================================================
//  S-INDEX-16 (11.11.2026, A.l-supakv) — LES CLÉS D'UNE FAMILLE, SANS LEURS VALEURS.
//  `storage.js#sSchluesselPraefix` appelle `window.storage.schluesselPraefix(praefix)` si elle existe. Avant :
//  `backup.js#h3AlteTeileLeeren` rapatriait toutes les VALEURS du filet (une photo entière de la maison) pour
//  n'en garder que les clés. Lecture par la RPC `app_state_praefix_schluessel` (clés seules, mêmes bornes
//  ~>=~/~<~ que app_state_praefix_lesen, même RLS) ; pas de REST gte/lt : hors collation C, une borne
//  « préfixe || '￿' » peut exclure des clés. RPC absente (PGRST202/42883/404) : getPraefix, comme avant.
//  Une erreur LÈVE (illisible n'est pas vide). Rend { schluessel: string[], abgeschnitten: boolean }.
// ============================================================
let schluesselTuerFehlt = false;
SUPABASE_SPEICHER.schluesselPraefix = async function schluesselPraefix(praefix) {
  if (typeof praefix !== "string" || !praefix || /[%*]/.test(praefix)) {
    throw new Error("schluesselPraefix : préfixe vide ou portant un joker (% ou *) : " + praefix);
  }
  if (!schluesselTuerFehlt && typeof supabase.rpc === "function") {
    const { data, error, status } = await supabase.rpc("app_state_praefix_schluessel", { p_praefix: praefix, p_limit: SUPABASE_SPEICHER.PRAEFIX_MAX });
    if (!error) {
      const roh = Array.isArray(data) ? data : [];
      return { schluessel: roh.map((z) => (z && typeof z === "object" ? z.key : z)).filter((k) => typeof k === "string" && k.startsWith(praefix)),
        abgeschnitten: roh.length >= SUPABASE_SPEICHER.PRAEFIX_MAX };
    }
    if (error.code === "PGRST202" || error.code === "42883" || status === 404) schluesselTuerFehlt = true;
    else throw mitStatus(error, status);
  }
  const r = await SUPABASE_SPEICHER.getPraefix(praefix);
  return { schluessel: (r && Array.isArray(r.zeilen) ? r.zeilen : []).map((z) => z.key), abgeschnitten: !!(r && r.abgeschnitten) };
};
// ============================================================
//  11.11.2026 · LOT G 2 — L'ÉCRITURE SANS LECTURE PRÉALABLE (inventaire du 10.11, B1 et B2).
//  B1 : `ohneErwartungSchreiben` relisait la seule VERSION d'une clé que ce navigateur n'avait jamais lue, puis
//       écrivait dessus — la valeur n'avait pas été composée sur l'état du serveur.
//  B2 : une clé « à part » (EIGEN_SCHLUESSEL) sans version connue partait en `upsert` nu, dernier-écrit-gagne,
//       même pour un compte qui voit la ligne entière.
//  Derrière `app_config.read_from["schreib_ohne_lesen"] = "refus"` (absent ou autre valeur : AUS, le chemin
//  d'aujourd'hui à l'octet) : sans attente donnée, une clé jamais lue avec succès par cette session et dont la
//  ligne EXISTE est refusée par une collision qui porte l'état du serveur — sauf si le serveur porte déjà
//  exactement la valeur. Les clés « une entité = une clé » (file:, foto:, geo:, geoadr:, route:, backup:) restent
//  hors de la garde : les remplacer est leur usage. Limite dite : une base sans colonne `version` garde l'upsert.
//  Runbook : docs/schalter/schreib-ohne-lesen.md · Banc : src/__tests__/lot-g-1111/schreib-ohne-lesen.test.js
// ============================================================
let readFromKarteFn = null; let karteFehltFn = null;   // 23.12.2026 (C4-ABNAHME-3) : app_config pas encore lue → la garde tient, comme allumée : non lu n'est pas éteint, et l'écrasement était silencieux
const BLIND_FREI = /^(demo:)?(file|foto|geo|geoadr|route|backup):/;
function blindRefus(key) {
  try { return !!readFromKarteFn && (readFromKarteFn().schreib_ohne_lesen === "refus" || (!!karteFehltFn && karteFehltFn() === true)) && !BLIND_FREI.test(String(key || "")); } catch { return false; }
}
/** Banc : pose la lecture de la carte read_from (ou la retire) et oublie les clés lues. */
SUPABASE_SPEICHER._schreibOhneLesenFuerBank = (fn) => { readFromKarteFn = fn || null; gelesenSitzung.clear(); };   /* M1.ba-14 12.11 (M2) : l.53 */ function keinRueckfallAufProduktion(umgebung, welten, hostname, cap) { const nein = (text) => { startSchirmSagt(text); throw new Error(text); }; if (!welten[umgebung]) nein(`[${umgebung}] Unbekannte Umgebung — kein Rückfall auf die Produktion (nur josan-cockpit.de).`); if (umgebung !== "produktion") return; const h = String(hostname || "").trim().toLowerCase(); if (HOSTS_PRODUKTION.includes(h)) return; let nativ; try { nativ = !!(cap && typeof cap.isNativePlatform === "function" && cap.isNativePlatform()); } catch { nativ = false; } if (nativ) return; if (!String(welten.produktion.url || "").trim()) nein(`[${umgebung}] Adresse fehlt im Build (VITE_SUPABASE_URL_PRODUKTION / VITE_SUPABASE_KEY_PRODUKTION) — kein Rückfall auf die Produktion.`); /* 13.11 (s-rouges37) : adresse ABSENTE : refus qui NOMME la variable (avant : « ohne Host ») */ let ziel; try { ziel = new URL(String(welten.produktion.url || "")).hostname.toLowerCase(); } catch { ziel = ""; } const tot = ["127.0.0.1", "localhost", "::1", "[::1]", "0.0.0.0", "bank.supabase.co"].includes(ziel) || /\.(invalid|test|localhost)$/.test(ziel); if (tot) return; nein(`[${h || "ohne Host"}] Die Produktionsdatenbank ist nur von ${HOSTS_PRODUKTION.join(" / ")} aus erreichbar — kein Rückfall auf die Produktion.`); } /* le throw au chargement laisse l'écran de démarrage (#boot0, index.html) seul : il dit POURQUOI, sous l'ancre de public/boot-wache.js (qui n'ajoute alors pas son « Server nicht erreichbar ») */ function startSchirmSagt(text) { try { const d = typeof document !== "undefined" ? document : null; const b = d && d.getElementById ? d.getElementById("boot0") : null; if (!b || b.querySelector("[data-anker='boot.wache']")) return; const box = d.createElement("div"); box.setAttribute("role", "alert"); box.setAttribute("data-anker", "boot.wache"); box.setAttribute("data-grund", "umgebung"); box.setAttribute("style", "margin-top:22px;text-align:center;color:#D8DFE9;font:600 var(--fs-lg,15px)/1.55 system-ui,sans-serif;max-width:340px;padding:0 12px"); const t = d.createElement("div"); t.setAttribute("style", "font-weight:800;font-size:var(--fs-xl);margin-bottom:6px"); t.textContent = "Die App startet hier nicht"; const u = d.createElement("div"); u.setAttribute("style", "color:#9AA6B5"); u.textContent = text; box.appendChild(t); box.appendChild(u); (b.querySelector(".b0c") || b).appendChild(box); } catch { /* écran muet : l'erreur part quand même */ } }
// L-REFUS-9 · ba04-7 (12.11.2026, fin de fichier : liens LAUF 4) — LE 403 ATTENDU NE PART PLUS, DERRIÈRE UN INTERRUPTEUR.
// La première écriture d'une clé « à part » dont la ligne manque (lue absente, `erwartung.da === false`, pas lue en part)
// part par REST (`insert … select("version")`) ; quand la session ne peut pas LIRE la ligne, le RETURNING tombe sur la
// SELECT-Policy (et `app_state_einfuegen_nur_lesbar`) : 403 en console, puis K08.3b la rejoue par app_state_eigen_schreiben.
// C'est CONNU d'avance : le serveur le dit (`app_state_lesbar(p_key)`, exec authenticated). Réponse `false` → la part
// d'emblée, avec les mêmes marques que K08.3b. Réponse `true`, erreur, ou part refusée → le chemin d'avant.
// INTERRUPTEUR `app_config.read_from["ecrire:direkt_part"] = "ein"` (docs/schalter/ecrire-direkt-part.md), AUS par
// défaut : AUS, `set` rend la promesse MÊME de l'écriture d'avant (fonction non async, aucun appel de plus) — mot pour mot.
const vorDirektPart = SUPABASE_SPEICHER.set;
SUPABASE_SPEICHER.set = function setDirektPart(key, value, erwartung) {
  if (!direktPartAn()) return vorDirektPart.call(this, key, value, erwartung);
  return direktPartSet.call(this, key, value, erwartung);
};
function direktPartAn() {
  try { return !!readFromKarteFn && (readFromKarteFn() || {})["ecrire:direkt_part"] === "ein"; } catch { return false; }
}
async function direktPartSet(key, value, erwartung) {
  if (await direktUeberPart(key, erwartung)) {
    try {
      const r = await eigenSchreiben(intentKlient(key, value), key, value, erwartung, { mitStatus });
      eigenGelesen.merken(aktuellesKonto, key); eigenGelesen.geschrieben(aktuellesKonto, key, value, r && r.version);
      return r;
    } catch (e) { if (e && e.kollision) throw e; /* part refusée, réseau : le chemin d'avant juge */ }
  }
  return vorDirektPart.call(this, key, value, erwartung);
}
async function direktUeberPart(key, erwartung) {
  try {
    if (!eigenSchluessel(key) || !erwartung || erwartung.da !== false || eigenGelesen.hat(aktuellesKonto, key)) return false;
    const { data, error } = await supabase.rpc("app_state_lesbar", { p_key: key });
    return !error && data === false;
  } catch { return false; }
}

// ============================================================
//  30.11.2026 · CLIENT-FEHLER-ZÄHLER (M3) — l'envoi du compteur anonyme des refus
//  (lib/fehlerZaehler.js, branché sur le fetch du client ci-dessus) : rpc
//  client_fehler_zaehlen (20261130040000). Appelé au plus une fois par minute,
//  derrière read_from["diag:fehler_zaehler"] (AUS par défaut). Une erreur remonte
//  au module, qui l'avale ; cette requête-ci n'est jamais comptée.
//  Ajouté EN FIN DE FICHIER (supabase.js cité par numéro de ligne).
// ============================================================
fehlerZaehlerSenderSetzen(async (eintraege) => {
  const { data, error, status } = await supabase.rpc("client_fehler_zaehlen", { p_eintraege: eintraege });
  if (error) throw mitStatus(error, status);
  return data;
});
