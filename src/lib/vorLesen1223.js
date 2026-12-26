// ============================================================
//  Z4 · 23.12.2026 — LE MITARBEITER : SES DONNÉES PARTENT PENDANT QUE LE CODE ARRIVE.
//  read_from["perf:ma_vorlesen_1223"] === "an" (AUS par défaut ; fiche docs/schalter/perf-ma-vorlesen-1223.md).
//
//  Mesuré (360, processeur ÷ 4, 4G) : le téléphone ne demandait ses données qu'une fois tout le code arrivé (4,7 s), puis en cinq vagues
//  l'une derrière l'autre — chacune un aller-retour. Or ce sont chaque fois les mêmes demandes.
//
//  · On RETIENT, sur l'appareil, les demandes de lecture du dernier démarrage de CE compte : leur adresse et leur corps, jamais une réponse.
//  · Au démarrage suivant on les lance ensemble. Quand l'app fait exactement la même demande, elle reçoit la réponse déjà partie. Une
//    demande différente part comme hier.
//  · QUAND : les droits dès que la carte des interrupteurs est lue ; tout le reste au moment où le canal
//    temps réel `app_state_rt` se branche. Ce canal est celui de l'app (un seul, plusieurs abonnés, supabase.js `subscribe`) : on l'ouvre
//    seulement plus tôt, avant que le code soit là. Un changement fait ailleurs est donc annoncé dès la première donnée : pas de trou
//    entre la lecture et l'écoute. Pas de canal après KANAL_GEDULD_MS : elles partent quand même, comme hier sans canal.
//  · Le partage est celui de la maison (planspielFassung/direkt/leseFenster.js, comme lib/startLesen1223.js) et ses gardes valent telles
//    quelles : une écriture, une erreur, un signal temps réel, un canal qui se branche, 15 s → on redemande. Le serveur décide des droits
//    à chaque demande, avec la session du moment : rien n'est élargi.
//  · Une demande lancée d'avance et que l'app n'a pas faite est oubliée et n'est plus lancée.
//  · Un autre compte, la déconnexion : la fenêtre se vide, la liste de l'autre n'est pas jouée.
//  Z1 · 24.12.2026 : la liste s'arrêtait à 24 demandes, le démarrage en fait une quarantaine : la fin partait encore en une ou deux vagues de plus. 48 maintenant.
//  MA-TELEFON 25.12.2026 : une ouverture courte (regarder, fermer) ne retenait rien — la liste attendait 1,5 s de silence. Elle se range maintenant au fil de l'eau et à la fermeture ;
//  tant que le démarrage n'est pas fini, ce qui a été lancé d'avance et pas encore demandé y reste : une ouverture courte ne raccourcit pas la liste.
//  Et elle part dès que la session est là, si CET appareil a lu la clé « an » la dernière fois (data/vorLesenKarte1223.js#vorLesenVorKarte), sans attendre la carte (84 Ko).
//  A5 · 26.12.2026 : AU BUREAU AUSSI, sous sa propre clé `perf:buero_vorlesen_1226` (AUS par défaut ; fiche docs/schalter/perf-buero-vorlesen-1226.md). Le code vient de l'appareil, mais à 400 kbit/s
//  les lectures de la Lage se suivaient pendant 14 s. Mêmes règles, mêmes gardes ; en plus les lectures et les écritures du Zwilling que perf:start_lesen_1223 connaît déjà (prouvées sur la base du banc).
//  Le premier démarrage d'un appareil sur une ligne lente : le code met 45 s, la fenêtre était déjà fermée et rien n'était retenu. Sans liste, le temps compte maintenant depuis la première lecture de l'app.
// ============================================================
import { leseFensterAuf, leseSchluessel } from "../modules/planspielFassung/direkt/leseFenster.js";
import { aufKanalVerbunden, kanalZustand } from "./kanalstatus.js";
import { letzteRolleLesen } from "./letzteRolle.js"; import { START_LESER, START_NUR_ZWILLING } from "./startLesen1223.js";

export const MA_VORLESEN_SCHALTER = "perf:ma_vorlesen_1223";
export const BUERO_VORLESEN_SCHALTER = "perf:buero_vorlesen_1226";
/** La clé qui vaut pour cet appareil : celle du dernier profil. */
export const vorLesenSchalter = (rolle = letzteRolleLesen()) => (rolle && rolle !== "mitarbeiter" ? BUERO_VORLESEN_SCHALTER : MA_VORLESEN_SCHALTER);
export const VORLESEN_ABLAGE = "josan:vorlesen1223";
export const FENSTER_ZU_MS = 15_000;   // au-delà, l'app lit comme hier
export const MERKEN_MS = 12_000;       // ce que l'app demande dans ce temps est « le démarrage »
export const KANAL = "app_state_rt", KANAL_GEDULD_MS = 2500, ABLEGEN_NACH_MS = 1500;
export const HOECHSTENS = 48, ZEICHEN_HOECHSTENS = 36_000, NIE_HOECHSTENS = 60;
export const BUERO_HOECHSTENS = 96, BUERO_ZEICHEN = 72_000, OHNE_LISTE_MS = 180_000, BUERO_PAKET = 12;   // le bureau fait 70 à 80 lectures avant sa Lage
/** Des lectures dont le nom ne suit pas la règle « _lesen ». Chacune est STABLE en base (banc). */
export const MA_LESER = Object.freeze(["chat_faden_bilanz"]);
// Jamais retenu sur l'appareil : la photo d'une personne (sa clé porte un nom).
const NICHT = /foto(:|%3A)/i;
// La carte et le profil : la porte les demande elle-même, avant tout le reste. Les relancer serait les lire deux fois.
const PORTE = /^\/(app_config|profiles)\b/;
// Les droits : l'app les demande avant tout le reste, sans attendre de canal.
const SOFORT = /\/(rechte_katalog|role_permissions)\b/;

const lies = (sp) => { try { const o = JSON.parse(sp.getItem(VORLESEN_ABLAGE) || "null"); return o && o.v === 1 && Array.isArray(o.liste) ? o : null; } catch { return null; } };
const kurz = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return h.toString(36); };
const kopfListe = (h) => { const aus = []; try { new Headers(h || {}).forEach((v, k) => { if (/^(accept|accept-profile|content-profile|content-type|prefer|range|range-unit)$/.test(k)) aus.push([k, v]); }); } catch { /* sans en-têtes */ } return aus; };

let schon = false;
/**
 * Une fois par chargement de la page. `konto` = l'id du compte de la session. Rend { gespielt, fertig(), zu() } ou null.
 * `hoeren` : l'abonnement au canal du magasin (window.storage.subscribe).
 * `fertig()` range la liste pour la prochaine fois (appelé seul après MERKEN_MS).
 */
export function vorLesenStarten(client, konto, { rolle = letzteRolleLesen(), hoeren = null, kanal = () => kanalZustand(KANAL), speicher = typeof localStorage === "undefined" ? null : localStorage, uhr = setTimeout } = {}) {
  const rest = client && client.rest;
  if (schon || !konto || !speicher || !rolle || !rest || typeof rest.fetch !== "function") return null;
  schon = true; const buero = rolle !== "mitarbeiter", LESER = buero ? [...MA_LESER, ...START_LESER] : MA_LESER, hoechstens = buero ? BUERO_HOECHSTENS : HOECHSTENS, zeichen = buero ? BUERO_ZEICHEN : ZEICHEN_HOECHSTENS;
  const wurzel = String(rest.url || "").replace(/\/$/, ""), alt = lies(speicher), mein = alt && alt.konto === konto ? alt : { liste: [], nie: [] };
  const nie = new Set(Array.isArray(mein.nie) ? mein.nie : []), gespielt = new Map(), gesehen = new Map(); let offen = true, merkt = true;
  const f = leseFensterAuf(client, { leser: LESER, ...(buero ? { nurZwilling: START_NUR_ZWILLING } : {}) }), lesen = rest.fetch;
  // ce que l'app demande passe ici d'abord : on note, on ne change rien
  const notieren = (u, o) => {
    if (merkt) try {
      const k = leseSchluessel(u, o, LESER), url = String(u || "");
      if (k && url.startsWith(wurzel + "/") && !gesehen.has(k) && gesehen.size < hoechstens && !NICHT.test(url + (o && o.body || "")) && !PORTE.test(url.slice(wurzel.length)))
        gesehen.set(k, { m: String((o && o.method) || "GET").toUpperCase(), u: url.slice(wurzel.length), ...(o && o.body ? { b: o.body } : {}), h: kopfListe(o && o.headers) }), spaeterAblegen(), SOFORT.test(url) || uhren();
    } catch { /* noter ne casse jamais une lecture */ }
    return lesen(u, o);
  };
  let gestellt = false; const uhren = () => { if (gestellt) return; gestellt = true; uhr(() => fertig(), MERKEN_MS); uhr(() => zu(), FENSTER_ZU_MS); };   // sans liste : dès la première lecture de l'app
  const alteListe = [];   // celle de la dernière fois, relue plus bas
  const ablegen = () => {
    const liste = []; let n = 0;
    for (const e of [...gesehen.values(), ...(merkt ? alteListe.filter((x) => !gesehen.has(x.k)).map((x) => x.e) : [])].slice(0, hoechstens)) { n += e.u.length + (e.b || "").length; if (n > zeichen) break; liste.push(e); }
    try { if (liste.length) speicher.setItem(VORLESEN_ABLAGE, JSON.stringify({ v: 1, konto, liste, nie: [...nie].slice(-NIE_HOECHSTENS) })); } catch { /* mémoire pleine : comme hier */ }
  };
  let ablage = null; const jetztAblegen = () => { if (merkt && gesehen.size) ablegen(); }, spaeterAblegen = () => { if (ablage == null) ablage = uhr(() => { ablage = null; jetztAblegen(); }, ABLEGEN_NACH_MS); };   // l'app peut être fermée avant la fin du démarrage
  const beimGehen = () => { if (document.visibilityState !== "visible") jetztAblegen(); }; if (typeof document !== "undefined") document.addEventListener("visibilitychange", beimGehen); if (typeof window !== "undefined" && window.addEventListener) window.addEventListener("pagehide", jetztAblegen);
  rest.fetch = notieren;
  const liste = alteListe;
  for (const e of mein.liste.slice(0, hoechstens)) try {
    if (!e || typeof e.u !== "string" || !e.u.startsWith("/") || PORTE.test(e.u) || !/^(GET|POST)$/.test(e.m)) continue;
    const u = wurzel + e.u, o = { method: e.m, headers: Object.fromEntries(e.h || []), ...(e.b ? { body: e.b } : {}) }, k = leseSchluessel(u, o, LESER);
    if (k && !nie.has(kurz(k))) liste.push({ e, k, u, o, sofort: SOFORT.test(e.u) });   // null : plus une lecture reconnue → jamais lancée d'ici
  } catch { /* une entrée illisible ne retient pas les autres */ }
  const werfen = (l) => { const p = []; if (offen) for (const e of l) if (!gesehen.has(e.k)) { gespielt.set(e.k, 1); p.push(Promise.resolve(lesen(e.u, e.o)).catch(() => {})); } return p; };
  // au bureau par paquets, dans l'ordre où l'app les demande : 55 à la fois (200 Ko) retardaient à 400 kbit/s les premières, celles que la Lage attend
  const spielen = (l) => { if (!buero) { werfen(l); return; } const rest = l.slice(BUERO_PAKET), p = werfen(l.slice(0, BUERO_PAKET)); if (rest.length) Promise.all(p).then(() => spielen(rest)); };
  let hoert = false; try { const z = kanal(); hoert = !!z && z.status === "SUBSCRIBED"; } catch { /* pas de canal */ }
  // Le premier branchement du magasin : ce qui a été lu avant est oublié, tout ce que l'app n'a pas encore demandé part. Tout autre canal : on oublie (règle de Z5).
  const stumm = aufKanalVerbunden((name) => { f.vergessen(); if (name === KANAL && !hoert) { hoert = true; spielen(liste); } });
  let taub = null; try { if (typeof hoeren === "function" && liste.length) taub = hoeren(() => {}); } catch { /* sans canal : la patience ci-dessous */ }
  spielen(hoert ? liste : liste.filter((e) => e.sofort));
  if (!hoert && liste.length) uhr(() => { if (!hoert) spielen(liste.filter((e) => !e.sofort)); }, KANAL_GEDULD_MS);

  const fertig = () => { if (!merkt) return; merkt = false; clearTimeout(ablage); for (const k of gespielt.keys()) if (!gesehen.has(k)) nie.add(kurz(k)); ablegen(); };
  const zu = () => { if (!offen) return; offen = false; if (typeof document !== "undefined") document.removeEventListener("visibilitychange", beimGehen); if (typeof window !== "undefined" && window.removeEventListener) window.removeEventListener("pagehide", jetztAblegen); stumm(); if (typeof taub === "function") taub(); if (rest.fetch === notieren) rest.fetch = lesen; f.zu(); if (abo) try { abo.unsubscribe(); } catch { /* déjà parti */ } };
  // une autre personne sur le même téléphone : rien de la première ne reste, et sa liste n'est pas mêlée à la mienne
  let abo = null;
  try { abo = client.auth.onAuthStateChange((_e, s) => { if (!s || !s.user || s.user.id !== konto) { merkt = false; f.vergessen(); setTimeout(zu, 0); } }).data.subscription; } catch { /* sans auth (banc) */ }
  if (mein.liste.length) uhren(); else uhr(uhren, OHNE_LISTE_MS);
  return { gespielt: () => gespielt.size, fertig, zu, aus: () => { merkt = false; clearTimeout(ablage); zu(); }, stand: f.stand };   // aus : la clé vient d'être lue éteinte, rien n'est rangé
}
/** La liste quitte l'appareil (clé éteinte). */
export function vorLesenVergessen(speicher = typeof localStorage === "undefined" ? null : localStorage) { try { if (speicher && speicher.getItem(VORLESEN_ABLAGE) != null) speicher.removeItem(VORLESEN_ABLAGE); } catch { /* fermé */ } }
/** Pour les bancs. */
export function _vorLesenNeu() { schon = false; }
