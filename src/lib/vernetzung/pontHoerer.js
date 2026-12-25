// ============================================================
//  LOT 56 (18.12.2026, B) — LE PONT, sa partie toujours chargée (petite, une seule feuille importée) : l'oreille.
//  Clé vernetzung:pont_1218 (+ concept:vernetzung_1217 et vernetzung:ereignis_1217). Clé AUS : pont.js n'est jamais chargé,
//  l'oreille est vide, pontGemeldet ne fait rien — l'app est la même.
//  · pontGemeldet(art, name, args, ergebnis, vonZwilling) : un point de passage (Verlauf, RPC, dépôt) dit qu'un écrivain a
//    réussi. Rien si l'oreille est vide, rien si c'est le Zwilling qui agit (sa fin est déjà signalée par ablaufEndeMelden).
//  · alsZwilling(f) : ausfuehren.js marque ce que le Zwilling fait lui-même ; zwillingAm() se lit AU MOMENT DE L'APPEL.
//  · pontKarteGekommen(karte) : appelé par leser.js à chaque carte ; installe le pont (import de pont.js) au passage à AN,
//    vide l'oreille au passage à AUS (les enveloppes posées restent, muettes) et la rend au retour à AN.
// ============================================================
//  · K7 25.12.2026 (ordre COORD) — RIEN NE SE PERD AVANT LUI. Le pont descend après l'écran : un geste fait avant son arrivée attend dans une petite file et
//    repart une seule fois. Trois sortes, comme les trois points de passage du pont : le signal direct (pontGemeldet), une méthode de dépôt (pontFrueh, posé par
//    seriellesRepository, mitWache et les deux dépôts simples), un RPC suivi (pontFruehRpc, posé par supabase.js). Une seule fois : l'enveloppe d'ici se tait
//    dès que celle du pont est posée sur la même méthode (pontUebernommen) ; un appel parti avant reste à elle, un appel d'après est au pont.
//    En mémoire seulement ; clé AUS : la file est vidée ; un autre compte : ses gestes ne partent pas.
// ============================================================
import { verlaufAkteur } from "../akteurKarte.js";
export const PONT_SCHALTER = "vernetzung:pont_1218";
/** Les RPC suivis (pont.gen.js et pontDomaenen) ; pont-frueh.test.js les tient égaux. Nommés ici : le pont n'est pas encore là pour le dire. */
export const PONT_RPC_NAMEN = new Set("arbeitsunfall_krank_verknuepfen gespraech_termin_verschieben konto_akte_verknuepfen ln_mail_eingang_erledigen ln_nummer_ziehen ma_chat_status_setzen netz_echt_fortsetzen netz_pause_fragt_fortsetzen netz_profil_verteilung_uebernehmen netz_schritt_erledigt netz_signal_schwelle_anwenden projekt_doku_speichern schicht_bestaetigen smart_dauerauftrag_setzen tagesbericht_ablauf_weitergabe_eintragen tagesbericht_auftrag_abteilung_setzen tagesbericht_auftrag_anlegen tagesbericht_erinnern tagesbericht_fenster_schreiben tagesbericht_hinweis_angaben_schreiben tagesbericht_kann_nicht tagesbericht_uebergabe_schreiben team_checkin_korrigieren lexoffice_schluessel_setzen woche_bestaetigen ma_status_melden tagesbericht_text_schwaerzen netz_steuerung_anwenden tagesbericht_ziele_schreiben tagesbericht_zielgespraech_schreiben bautagebuch_schreiben".split(" "));
/** Les méthodes de dépôt suivies (pont.gen.js et pontDomaenen), sans leur dépôt ; même banc. Une autre méthode n'est pas touchée. */
export const PONT_METHODEN = new Set("abgleichen aendern anfrageKorrigieren annahmeKorrigieren aufrechnungFreischalten baustellenQrEntziehen beenden belegErgaenzen belegen belegverlustErfassen berichtSpeichern bestaetigen bewegungBuchen dokumentPruefen durchgefuehrtSetzen empfangBestaetigen entscheiden erfassen erinnern erstellen fahrzeugAnfrageErledigen faktenGesehen fallErledigt funktionenBestaetigen genehmigungZuruecknehmen konsolidieren lohnabzugVorschlagen mehrleistungBestaetigen mehrleistungMelden mitarbeiterEntfernt monatArchivieren nachfassen nachtragNachweisErgaenzen nachtragStatus panneStatusSetzen protokollAnlegen punktGeprueft rueckblickSetzen rueckgabeEinreichen sakraMeldung setzen stornoKaskade tankbelegWiederherstellen todoOrganisation uebergabeBestaetigen vorbereiten zielRueckmelden zuordnungSetzen zuruecknehmen".split(" "));
export const FRUEH_MAX = 200;
let aus = false, schlange = [], nehmer = {}, uebernommen = new WeakMap();
const konto = () => { const a = verlaufAkteur(); return a ? [a.id, a.name, a.drole].map((x) => x ?? "").join("|") : null; };
/** art : "direkt" | "depot" | "rpc". Le pont est là : tout de suite ; sinon la file. */
function merken(art, e) {
  if (aus) return;
  if (nehmer[art]) { try { nehmer[art](e); } catch { /* jamais vers le geste */ } return; }
  if (schlange.length < FRUEH_MAX) schlange.push({ art, e, wer: konto() });
}
/** Le pont prend une sorte : ce qui attendait part, dans l'ordre, une fois. */
export function pontNehmen(art, f) {
  if (art !== "direkt") nehmer[art] = f;   // un signal direct va à l'oreille ; tant qu'elle dort il attend ici
  const l = schlange.filter((x) => x.art === art); schlange = schlange.filter((x) => x.art !== art);
  const jetzt = konto(); for (const x of l) if (x.wer === null || jetzt === null || x.wer === jetzt) { try { f(x.e); } catch { /* le suivant part quand même */ } }
}
export const pontWartet = () => schlange.length;
/** Le pont a posé son enveloppe : à partir de cet instant, c'est lui qui entend cette méthode. */
export function pontUebernommen(objekt, methode) { if (!uebernommen.has(objekt)) uebernommen.set(objekt, new Set()); uebernommen.get(objekt).add(methode); }
const beimPont = (o, m) => { const s = uebernommen.get(o); return !!s && s.has(m); };
/** Un dépôt, à sa naissance : chaque méthode suivie est entendue jusqu'à ce que le pont la prenne. L'appel et sa valeur passent tels quels. */
export function pontFrueh(objekt) {
  for (const m of Object.keys(objekt)) {
    const f = objekt[m]; if (typeof f !== "function" || !PONT_METHODEN.has(m) || f.__frueh) continue;
    const h = function (...args) {
      if (aus || beimPont(objekt, m)) return f.apply(this, args);
      const z = zwillingAm(), wert = f.apply(this, args), fertig = (v) => { if (!z) merken("depot", { objekt, methode: m, args, wert: v }); };
      if (wert && typeof wert.then === "function") wert.then(fertig, () => {}); else fertig(wert);
      return wert;
    };
    h.__frueh = f; objekt[m] = h;
  }
  return objekt;
}
/** Un fichier qui remplace une méthode par une plus large (fuhrpark · protokollAnlegen) appelle l'ancienne nue, puis repasse par pontFrueh : un geste, un signal. */
export const pontRoh = (f) => (f && f.__frueh) || f;
/** Bancs : cette méthode est-elle entendue avant le pont ? */
export const pontFruehAm = (o, m) => !!(o && o[m] && o[m].__frueh);
/** supabase.rpc, à la naissance du client : seulement les noms suivis ; la requête part une fois, sa réponse passe telle quelle. */
export function pontFruehRpc(client) {
  const orig = client.rpc; if (typeof orig !== "function") return client;
  client.rpc = function (name, args, ...rest) {
    const q = orig.call(this, name, args, ...rest); if (aus || !PONT_RPC_NAMEN.has(name) || beimPont(client, "rpc") || zwillingAm() || !q || typeof q.then !== "function") return q;
    const then = q.then.bind(q); let einmal = false;
    q.then = (ok, nein) => then((r) => { if (r && !r.error && !einmal) { einmal = true; merken("rpc", { name, args, wert: r.data }); } return ok ? ok(r) : r; }, nein);
    return q;
  };
  return client;
}
let hoerer = null;
let gemerkt = null;   // l'oreille posée par l'installation, gardée quand la clé repasse AUS (rendue au retour à AN)
let zwilling = 0;
let installiert = null;

export const pontHoererSetzen = (f) => { hoerer = typeof f === "function" ? f : null; if (hoerer) { gemerkt = hoerer; nachholen(); } };
const nachholen = () => pontNehmen("direkt", (e) => pontGemeldet(e.art, e.name, e.args, e.ergebnis, false));
export const pontHoert = () => hoerer !== null;
export const zwillingAm = () => zwilling > 0;
/** Ce que le Zwilling fait lui-même ne repasse pas par le pont. */
export async function alsZwilling(f) { zwilling += 1; try { return await f(); } finally { zwilling -= 1; } }
/** Un écrivain du pont a réussi. Jamais d'exception. */
export function pontGemeldet(art, name, args, ergebnis, vonZwilling = zwillingAm()) {
  if (vonZwilling) return;
  if (!hoerer) return merken("direkt", { art, name, args, ergebnis });
  try { Promise.resolve(hoerer(art, name, args, ergebnis)).catch(() => {}); } catch { /* le geste humain ne casse jamais */ }
}
/** LOT 57 : un module dit lui-même « cet Ablauf vient de finir » (quand sa fin est une fonction exportée, qu'on ne peut pas
 *  envelopper du dehors). Clé AUS : rien. */
export const pontEnde = (ablauf, ref = null, objekt = null) => pontGemeldet("ende", ablauf, { ref, objekt });
const an = (k) => !!k && typeof k === "object" && k["concept:vernetzung_1217"] === "an" && k["vernetzung:ereignis_1217"] === "an" && k[PONT_SCHALTER] === "an";
/** leser.js · à chaque carte. Hors navigateur (bancs) : `laden` explicite seulement. */
export function pontKarteGekommen(karte, laden = null) {
  if (!an(karte)) { hoerer = null; aus = !!karte && typeof karte === "object"; if (aus) schlange = []; return null; }
  aus = false;
  if (hoerer) return null;
  if (gemerkt) { hoerer = gemerkt; nachholen(); return null; }   // déjà installé : l'oreille revient, rien n'est rechargé
  if (!laden && typeof window === "undefined") return null;
  if (!installiert) installiert = (laden || (() => import("./pont.js").then((m) => m.pontInstallieren())))();
  return Promise.resolve(installiert).catch(() => { installiert = null; });
}
/** Bancs : remise à zéro. */
export function _bancPontLeeren() { hoerer = null; gemerkt = null; zwilling = 0; installiert = null; aus = false; schlange = []; nehmer = {}; uebernommen = new WeakMap(); }
