// Edge Function "notify" — miroir TABLES de la cloche (bascule 24.07).
// L'app émet ses notifications côté client (kv.sende → state:notifv2) ; en
// mode équipe elle appelle AUSSI cette fonction, qui route `an:` vers les
// profils et écrit la table `notifications` via notification_upsert
// (security definer — aucune policy INSERT client, durcissement P2 intact).
//
// Routage — réplique de passtZuWho (src/modules/notifications/logic.js) :
//   "ma:<idKV>"      → profils actifs dont mitarbeiter_id = idKV
//   "ma:*"           → tous les profils Mitarbeiter actifs
//   "dispo"          → tous les profils Disposition actifs (tronc commun ;
//                      le repli de clic reste côté client — sicheresZiel)
//   "dispo:<drole>"  → profils Disposition actifs dont drole/droles ∋ <drole>
//   "konto:<id>"     → LE seul profil actif dont profiles.id = <id> (Q21,
//                      03.09.2026 — l'adresse d'UN compte nommé)
//
// Confiance : tout profil AUTHENTIFIÉ et AKTIV peut émettre (parité exacte
// avec la cloche KV actuelle — outil interne). Longueurs bornées.
//
// 24.09.2026 — LA CHAINE PUSH (decision de Proprietaire, « Construire la chaine »).
// Ce qui entre ici part desormais aussi sur des TELEPHONES (push-dispatch,
// appele par l horloge). Trois consequences, et seulement elles :
//   · l avis porte son AUTEUR (`p_absender`, colonne notifications.absender_id) :
//     un push sur le telephone d un collegue a quelqu un derriere lui ;
//   · la diffusion a TOUS les salaries (`ma:*`) reste a la Disposition : un
//     salarie ecrit a un collegue nomme (Tausch, Fahrgemeinschaft), jamais a
//     toute la maison ;
//   · un meme auteur ne pose pas plus de 300 lignes en dix minutes (429) :
//     une boucle folle ne fait pas vibrer tous les telephones.
// Et une quatrieme porte, qui ne cree rien : `aktion: "zurueckziehen"`, pour
// qu un avis retire de la cloche (KV) ne parte pas quand meme sur un telephone.
// Elle aussi est BORNEE a son demandeur (ce qui lui est adresse, ce qu il a
// emis ; la Disposition garde la portee large) : un `quelle_id` est partage
// entre destinataires, donc un retrait non borne eteignait l avis de toute la
// maison. Les deux portes qui ecrivent passent par le meme plafond de 300.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// ---- f3:grenzen — AUDIT-SERVEUR S2/F3 (24.12.2026). Dieser Block steht wortgleich in jeder Funktion
//  (Bank : src/__tests__/ma2-edge-1224/edge-grenzen-1224.test.js).
//  fetchMitFrist : kein Ruf der Funktion an Base, Auth oder Ablage wartet ohne Ende (30 s, Antwort eingeschlossen).
//  Ein LESEN (GET, HEAD), das am Netz oder an 502/503/504 scheitert, wird EINMAL wiederholt ; ein Schreiben nie :
//  es kann angekommen sein. koerperLesen : ein zu grosser Koerper wird beim Lesen abgebrochen, nie ganz geladen.
const FRIST_MS = 30_000, WIEDERHOLEN_NACH_MS = 250;
async function fetchMitFrist(ziel: any, init: any = {}): Promise<Response> {
  const art = String(init?.method || ziel?.method || "GET").toUpperCase();
  const einmal = () => {
    const uhr = AbortSignal.timeout(FRIST_MS);
    return fetch(ziel, { ...init, signal: init?.signal ? AbortSignal.any([init.signal, uhr]) : uhr });
  };
  if (art !== "GET" && art !== "HEAD") return einmal();
  let r: Response | null = null;
  try { r = await einmal(); } catch (e) { if (init?.signal?.aborted) throw e; }
  if (r && ![502, 503, 504].includes(r.status)) return r;
  try { await r?.body?.cancel(); } catch { /* leer */ }
  await new Promise((weiter) => setTimeout(weiter, WIEDERHOLEN_NACH_MS));
  return einmal();
}
async function koerperLesen(req: Request, max: number): Promise<{ zuGross: boolean; wert: any }> {
  if (Number(req.headers.get("content-length") || 0) > max) return { zuGross: true, wert: undefined };
  try {
    const leser = req.body?.getReader();
    const teile: Uint8Array[] = [];
    let n = 0;
    while (leser) {
      const { done, value } = await leser.read();
      if (done) break;
      n += value.byteLength;
      if (n > max) { leser.cancel().catch(() => {}); return { zuGross: true, wert: undefined }; }
      teile.push(value);
    }
    return { zuGross: false, wert: JSON.parse(await new Blob(teile as BlobPart[]).text()) };
  } catch { return { zuGross: false, wert: undefined }; }
}
// ---- /f3:grenzen
const KOERPER_MAX = 256 * 1024;

// ---- s2:cors — LOT S2 (03.11.2026) : CORS nur für die Ursprünge der App.
//  Vorher « * » : jede Seite im Netz durfte diese Funktion aus dem Browser
//  eines angemeldeten Nutzers rufen und die Antwort lesen. Jetzt : Produktion
//  (josan-cockpit.de, www), Staging (workers.dev), die iOS-Schale
//  (capacitor://localhost, https://localhost) und die Entwicklung
//  (http://localhost / 127.0.0.1, jeder Port). Ein anderer Ursprung erhält
//  keinen Allow-Origin-Kopf (der Browser gibt die Antwort nicht heraus), seine
//  Vorab-Anfrage (OPTIONS) ein 403. Aufrufe ohne Origin (Server, Skripte)
//  bleiben, wie sie waren : der JWT entscheidet.
//  Dieser Block steht wortgleich in jeder Funktion, die der Browser ruft
//  (der Deploy lädt nur index.ts hoch) ; die Bank src/__tests__/s2/s2-edge-funktionen vergleicht sie.
const CORS_URSPRUENGE = [
  "https://josan-cockpit.de",
  "https://www.josan-cockpit.de",
  "https://josan-app-staging.josan-cockpit.workers.dev",
  "capacitor://localhost",
  "https://localhost",
];
function ursprungErlaubt(origin: string | null): boolean {
  const o = String(origin || "");
  return CORS_URSPRUENGE.includes(o) || /^http:\/\/(localhost|127\.0\.0\.1)(:[0-9]{1,5})?$/.test(o);
}
function corsKoepfe(origin: string | null): Record<string, string> {
  const k: Record<string, string> = {
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
  if (ursprungErlaubt(origin)) k["Access-Control-Allow-Origin"] = String(origin);
  return k;
}
async function mitCors(req: Request, behandeln: (req: Request) => Promise<Response>): Promise<Response> {
  const origin = req.headers.get("origin");
  if (req.method === "OPTIONS") {
    return new Response(ursprungErlaubt(origin) ? "ok" : "Ursprung nicht erlaubt",
      { status: ursprungErlaubt(origin) ? 200 : 403, headers: corsKoepfe(origin) });
  }
  const antwort = await behandeln(req);
  const h = new Headers(antwort.headers);
  for (const [k, v] of Object.entries(corsKoepfe(origin))) h.set(k, v);
  return new Response(antwort.body, { status: antwort.status, statusText: antwort.statusText, headers: h });
}
// ---- /s2:cors
const json = (obj: unknown, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json" } });

const clean = (s: unknown) => String(s ?? "").trim();
const UPSERT_PARALLEL = 10;   // S-EDGE-05 : destinataires écrits ensemble, par vagues
const FUNKTION_VERSION = "notify v14 (2026-12-24, S2-F3)";
const PRIOS = ["info", "wichtig", "kritisch"];
// n°344 (Wortlaut 173), BALAYAGE DE FAMILLE — la porte de la table était le
// site le plus grave : l'enum `notification_prioritaet` ne connaît que trois
// mots, donc un `hoch` émis par l'app tombait ici sur le repli `"info"` et
// l'avis perdait son devoir AVANT même d'atteindre push-dispatch. On traduit
// au SEUIL (`hoch` → `wichtig`), jamais chez l'émetteur : les producteurs
// continuent d'écrire `hoch` (Wortlaut 173, « INCHANGÉ »).
const prioNorm = (p: string) => (p === "hoch" ? "wichtig" : p);

// 03.09.2026 (Q21) — LA CINQUIÈME FORME D'ADRESSE, CÔTÉ SERVEUR.
// Le client la connaît depuis ce matin (src/modules/notifications/logic.js :
// KONTO_PRAEFIX / istKontoZiel / kontoAdresse, et `passtZuWho` la lit AVANT
// les deux régimes de service). Cette porte-ci, elle, la renvoyait en
// `400 an: unbekanntes Format` — repository.js l.912 nommait la limite :
// « un avis konto:<id> n'est PAS encore miroité dans la table ». Tant que
// `v2:read_from` lit le KV personne ne perd rien ; le jour de la bascule,
// c'est ici que l'avis se serait perdu. Miroir EXACT de `ma:<id>` — une
// colonne d'égalité, rien d'autre : là `mitarbeiter_id`, ici `id`, la clé
// primaire de `profiles` (= auth.users.id), celle que `saveRollen` manipule.
const KONTO_PRAEFIX = "konto:";
// `profiles.id` est de type `uuid` (baseline l.110) : une valeur qui n'en a
// pas la forme ne rend pas une liste vide, elle fait ÉCHOUER la requête
// (Postgres 22P02) et l'appelant lirait un 500 « le serveur est cassé » là
// où la faute est dans l'adresse. On la nomme donc en 400, avec son propre
// mot pour que le triage des logs ne la confonde pas avec un format inconnu.
// (À retirer le jour où `profiles.id` cesserait d'être un uuid.)
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// ---- s2:notifyRegeln — LOT S2 (03.11.2026) · M2.
//  ① EIN MITARBEITER ADRESSIERT NUR DIE DISPOSITION UND DIE SEINEN. Vorher
//     durfte jedes aktive Konto jedes Konto (`konto:<id>`) und jeden
//     Mitarbeiter (`ma:<id>`) mit beliebigem Titel anschreiben — auch auf das
//     Telefon (push-dispatch). Jetzt, für role = mitarbeiter :
//       · die Disposition (`dispo`, `dispo:<profil>`) : ja ;
//       · eine Person (`konto:<id>` / `ma:<id>`) : nur sich selbst oder wer
//         mit ihm in einer Unterhaltung steht (chat_kv_nachrichten : ein
//         Faden, in dem beide geschrieben haben) ;
//       · alles andere : 403. Die Disposition bleibt, wie sie war.
//     Gemessen (Prod 03.11.2026, 1 409 Avise von Mitarbeiter-Konten) : 4 gingen
//     an einen ANDEREN Mitarbeiter (dokument_ablauf), alle übrigen an die
//     Disposition oder an sich selbst.
//  ② DIE TYPEN SIND GESCHLOSSEN. Ein `typ` ausserhalb der Liste
//     (aus src/ gelesen + jeder in Prod/Staging je geschriebene Typ) oder der
//     Präfixe wird `nachricht` : das Avis kommt an, aber es gibt sich nicht für
//     einen anderen aus (z. B. `recht_geaendert`).
//  ③ GRENZEN : titel 200, text 600, id 160 (wie bisher), ziel höchstens
//     2 000 Zeichen JSON (sonst ohne ziel).
//  Der Block ist rein (keine Abfrage) ; die Bank src/__tests__/s2/s2-edge-funktionen spielt ihn.
const NOTIFY_TYPEN: string[] = [
  "abwesenheit_konflikt", "adresse_pruefen", "anfrage", "anschlag", "antrag_entfallen", "antrag_entschieden",
  "antrag_geloescht", "antrag_krank", "antrag_neu", "antrag_rueckfrage", "antrag_wiederhergestellt",
  "assistent_relais", "assistent_wache_eingetreten", "au_eingegangen", "au_fehlt", "aufgabe_erinnerung",
  "aufgabe_eskaliert", "aufgabe_geloescht", "aufgabe_geprueft", "aufgabe_organisation",
  "aufgabe_organisation_ok", "aufgabe_organisation_zurueckgezogen", "aufgabe_pruefung_aufgehoben",
  "aufgabe_rueckmeldung", "aufgabe_unzureichend", "aufgabe_wiedergeoeffnet", "aufgabe_zugewiesen",
  "azk_einstellung", "azk_korrektur", "backup_erstellt", "baustelle_geloescht", "baustelle_storniert",
  "beleg_fehlt", "bericht_anlage_nachgereicht", "bericht_gelesen", "bericht_gemeldet", "bestaetigung_offen",
  "bestaetigung_zurueckgenommen", "buero_geprueft", "buero_pruefung", "chat_nachricht", "checkin_korrigiert",
  "dashboards_zurueckgesetzt", "dispo_nachricht", "dokument_ablauf", "dokument_angefordert",
  "dokument_geloescht", "dokument_gesendet", "dokument_unklar", "dokument_unterschrieben",
  "dokument_unterschrieben_zurueck", "dokument_wiederhergestellt", "dokumentation",
  "dokumenttyp_wiederhergestellt", "dossier_entschieden", "dossier_weitergegeben",
  "einsatz_freigabe_angefordert", "einsatz_freigabe_neu_offen", "entscheidung_abgelehnt",
  "entscheidung_aufschub_zurueckgenommen", "entscheidung_geoeffnet", "entscheidung_geschlossen",
  "entscheidung_vertagt", "erinnerung", "ersatz_information", "fahrgemeinschaft_abgelehnt",
  "fahrgemeinschaft_adresse_pruefen", "fahrgemeinschaft_empfang", "fahrgemeinschaft_fahrer_ausgefallen",
  "fahrgemeinschaft_fahrer_fehlt", "fahrgemeinschaft_fahrzeug_problem", "fahrgemeinschaft_geaendert",
  "fahrgemeinschaft_kraftstoff_konflikt", "fahrgemeinschaft_storno", "fahrgemeinschaft_vorschlag",
  "fahrzeug_entzogen", "fahrzeug_tuev", "fahrzeug_zugeordnet", "funktionen_bestaetigt", "fz_anfrage",
  "fz_panne", "fz_protokoll", "fz_tuev", "ist_abweichung", "kette_freigabe_noetig",
  "kosten_wiederhergestellt", "kraftstoff_anfrage", "kraftstoff_anfrage_abgelehnt",
  "kraftstoff_anfrage_angenommen", "kraftstoff_anfrage_revision", "kraftstoff_aufrechnung",
  "kraftstoff_belegverlust", "kraftstoff_bewegung_storno", "kraftstoff_fehlendes_geld", "kraftstoff_freigabe",
  "kraftstoff_freigabe_korrigiert", "kraftstoff_lohnabzug", "kraftstoff_nachricht", "kraftstoff_rueckzahlung",
  "kraftstoff_ueber_schaetzung", "krank_aus_durchfuehrung", "krank_im_urlaub", "ln_abgelehnt",
  "ln_abgelehnt_eskalation", "ln_aktualisieren", "ln_akzeptanz_zurueck", "ln_akzeptiert", "ln_angefordert",
  "ln_eingereicht", "ln_entkoppelt", "ln_erwartung_bestaetigt", "ln_erwartung_zurueckgenommen",
  "ln_eskalation", "ln_klaerung", "ln_kw_geoeffnet", "ln_kw_geschlossen", "ln_phase",
  "ln_unterschrift_angefordert", "ln_unterwegs_reexamen", "lohn_abrechnung", "lohn_freigabe", "lohn_klaerung",
  "lohn_kondition", "lohn_regel", "lohn_sonderfall", "lohn_verfuegbar", "ma_notfall",
  "machbarkeit_angenommen", "material_ausgegeben", "material_baustelle_entfallen", "material_bestand_niedrig",
  "material_geplant", "material_mitgenommen", "material_nicht_erhalten",
  "material_nicht_erhalten_zurueckgezogen", "material_offen_nach_austritt", "material_rueckgabe_akzeptiert",
  "material_rueckgabe_faellig", "material_rueckgabe_pruefung", "material_storno",
  "material_uebergabe_fehlgeschlagen", "material_verbrauch_abweichend", "material_verbrauch_zurueckgenommen",
  "material_vorschlag_entschieden", "mitteilung", "nachricht", "nachtrag_abrechenbar", "nachtrag_eingereicht",
  "nachtrag_entschieden", "nachweis_erzeugt", "nicht_planbar", "nichtkonformitaet", "notenvorschlag_offen",
  "plan_import", "postfach_eingang", "psa_artikel_wiederhergestellt", "psa_bestellung_wiederhergestellt",
  "psa_lieferung_storniert", "push_probe", "qm_freigabe", "rechnung_bezahlt", "rechnung_zugeordnet",
  "recht_geaendert", "schicht_aenderung", "schicht_bestaetigung", "schicht_entfernt", "schicht_erfasst",
  "schicht_kritisch", "schicht_nicht_durchgefuehrt", "schicht_problem", "schicht_uhrzeit_geaendert",
  "schicht_zuweisung", "schulung_abgesagt", "schulung_angekuendigt", "schulung_wieder_angesetzt",
  "schulung_wiederhergestellt", "sonstiges", "statistik_befund", "statistik_daten_unvollstaendig",
  "statistik_entscheidung", "statistik_kosten_zurueck", "statistik_regeln", "statistik_stunden_ohne_ln",
  "statistik_zeitraum_geaendert", "statistik_zeitraum_zurueck", "statistik_zuordnungen_entschieden",
  "statistik_zuordnungen_zurueck", "stellungnahme_beantwortet", "stellungnahme_entschieden",
  "stellungnahme_offen", "tankbeleg_differenz", "tankbeleg_doppelt", "tankbeleg_doppelt_freigegeben",
  "tankbeleg_doppelt_verworfen", "tankbeleg_eingereicht", "tankbeleg_ergaenzt", "tankbeleg_fehlt",
  "tankbeleg_korrektur", "tankbeleg_mahnung", "tankbeleg_wiederhergestellt",
  "tankbeleg_zuordnung_freigegeben", "tausch", "tausch_anfrage", "tausch_entscheiden", "tausch_kollege",
  "tausch_umgesetzt", "tausch_umsetzen", "tausch_zurueckgezogen", "ueberstunden", "unterkunft_abgewaehlt",
  "unterkunft_bedarf_offen", "unterkunft_beendet", "unterkunft_belegung_beendet",
  "unterkunft_belegung_ohne_konto", "unterkunft_bett_doppelt", "unterkunft_entscheidung",
  "unterkunft_freigegeben", "unterkunft_haus_doppelt", "unterkunft_kapazitaet_unzureichend",
  "unterkunft_leerstand_warnung", "unterkunft_nachfass", "unterkunft_problem", "unterkunft_pruefung_kandidat",
  "unterkunft_suche_offen", "unterkunft_vertrag_beendet", "unterkunft_vertrag_storniert",
  "unterkunft_vertrag_wieder_geoeffnet", "unterkunft_zugewiesen", "unterkunft_zuordnung_beendet",
  "unterkunft_zuordnung_geaendert", "unterkunft_zuordnung_wieder_geoeffnet", "unterlage_angefordert",
  "urlaub_freigabe", "urlaub_storniert", "urlaub_uebertrag_verfall_aufgehoben", "verfuegbarkeit_anfrage",
  "verlauf_richtiggestellt", "vorschuss", "vorschuss_abgezogen", "vorschuss_genehmigt", "werksreset",
  "whatsapp_rueckmeldung", "woerterbuch_entschieden", "zeitbefund_gemeldet", "ziel_bewertet",
  "ziel_rueckmeldung", "ziel_unzureichend", "ziel_zugewiesen", "zuweisung_status"
];
const NOTIFY_TYP_PRAEFIXE: string[] = ["dokument_", "statistik_", "einsatz_freigabe_", "fahrgemeinschaft_"];
function typNorm(typ: unknown): string {
  const t = String(typ ?? "").trim().slice(0, 60);
  if (NOTIFY_TYPEN.includes(t)) return t;
  if (NOTIFY_TYP_PRAEFIXE.some((p) => t.startsWith(p) && /^[a-z0-9_]{1,60}$/.test(t) && t.length > p.length)) return t;
  return "nachricht";
}
const ZIEL_MAX = 2000;
function zielBegrenzt(ziel: unknown): Record<string, unknown> | null {
  if (!ziel || typeof ziel !== "object" || Array.isArray(ziel)) return null;
  try { return JSON.stringify(ziel).length <= ZIEL_MAX ? ziel as Record<string, unknown> : null; } catch { return null; }
}
/** Die Adresse, wie ein Mitarbeiter sie benutzen darf : `art` (konto | ma |
 *  dispo), `wer` (die Person) — oder null (gesperrt / unbekannt). */
function maAdresse(an: string): { art: string; wer: string } | null {
  const m = /^(konto|ma|dispo)(?::(.*))?$/.exec(String(an || ""));
  if (!m) return null;
  return { art: m[1], wer: m[2] ?? "" };
}
/** ① : darf dieser Mitarbeiter diese Adresse benutzen ? `teilnehmer` = die ids
 *  (Konto-ids und Mitarbeiter-ids) seiner Gesprächspartner ; `zielMa` = die
 *  mitarbeiter_id des Kontos hinter `konto:<id>` (falls bekannt). */
function maDarf(an: string, ich: { id: string; mitarbeiter_id?: string | null },
  teilnehmer: Set<string>, zielMa: string | null = null): boolean {
  const a = maAdresse(an);
  if (!a) return false;
  if (a.art === "dispo") return true;
  if (!a.wer || a.wer === "*") return false;
  if (a.art === "konto") return a.wer === ich.id || teilnehmer.has(a.wer) || (!!zielMa && teilnehmer.has(zielMa));
  return (!!ich.mitarbeiter_id && a.wer === ich.mitarbeiter_id) || teilnehmer.has(a.wer);
}
/** Braucht die Entscheidung die Gesprächspartner ? (eine Person, nicht man selbst) */
function maBrauchtTeilnehmer(an: string, ich: { id: string; mitarbeiter_id?: string | null }): boolean {
  const a = maAdresse(an);
  if (!a || a.art === "dispo" || !a.wer || a.wer === "*") return false;
  return a.art === "konto" ? a.wer !== ich.id : a.wer !== (ich.mitarbeiter_id || "");
}
// ---- /s2:notifyRegeln
// ---- zero-aus:ohneRecht — AUS-04 (11.11.2026). Pur : le banc
//  src/__tests__/zero-aus-edge-1111/ la joue. Vrai = l'envoi est de ceux
//  qu'un profil Dispo SANS DROIT ne fait plus quand l'interrupteur est EIN :
//  `ma:*` (toute prio), ou `konto:<un autre>` en kritisch.
const NOTIFY_OHNE_RECHT_SCHALTER = "notify.ohne_recht_nur_eigene";
function notifyOhneRechtBetroffen(an: string, ichId: string, prio: string): boolean {
  if (an === "ma:*") return true;
  const a = maAdresse(an);
  return !!a && a.art === "konto" && a.wer !== ichId && prio === "kritisch";
}
// ---- /zero-aus:ohneRecht

// ---- t24:rejeu — T24 (12.11.2026) · ENVOI GROUPÉ, SANS DOUBLON.
//  ① UN AVIS SANS `id` SE DOUBLAIT S'IL ÉTAIT REJOUÉ. Sans clé, la base
//     n'absorbe le doublon que tant que l'avis est NON LU (20261023000000) :
//     un rejeu (réseau, double clic, file client) après lecture, ou deux
//     rejeux simultanés, posaient une seconde ligne — et un second push.
//     Désormais, interrupteur read_from["notify:id_stabil"] = "ein" (AUS par
//     défaut), l'avis sans id reçoit une clé DÉTERMINISTE :
//       notify-rejeu:<sha256(auteur, adresse, typ, prio, titre, texte, cible,
//                           sichtbarAb, fenêtre de 10 min)>
//     Le même envoi rejoué dans la fenêtre (ou la précédente, si la ligne y
//     existe déjà chez ce destinataire) retombe sur LA MÊME ligne. Hors
//     fenêtre, un rappel identique redevient un avis nouveau (pas de bâillon).
//     Préfixe propre : il ne recoupe ni `auto-taeglich:` (T44), ni `kv:`, ni
//     aucune clé posée par l'app ; un avis qui porte un `id` n'est pas touché.
//  ② UN ENVOI À N DESTINATAIRES FAISAIT N APPELS. Un seul appel désormais :
//     notification_upsert_gruppe (20261113432310, ex-402170), qui joue
//     notification_upsert(_geplant) ligne à ligne, chaque ligne dans son
//     propre sous-bloc (un refus ne fait pas tomber les autres, il est
//     compté). Migration absente ou refus global : les vagues d'avant.
//  Banc : src/__tests__/t24/t24-notify-rejeu-gruppe.test.js (+ pglite).
const REJEU_PRAEFIX = "notify-rejeu:";
const REJEU_FENSTER_MS = 10 * 60 * 1000;
async function rejeuKennung(teile: unknown[], fenster: number): Promise<string> {
  const roh = new TextEncoder().encode(JSON.stringify([...teile, fenster]));
  const h = new Uint8Array(await crypto.subtle.digest("SHA-256", roh));
  return REJEU_PRAEFIX + Array.from(h, (x) => x.toString(16).padStart(2, "0")).join("");
}
// ---- /t24:rejeu

const behandeln = async (req: Request): Promise<Response> => {
  if (req.method !== "POST") return json({ error: "POST erwartet" }, 405);   // AUD-BACK-G6-027 (04.11.2026) : deutsch
  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const admin = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false }, global: { fetch: fetchMitFrist } });

    // ---- Auth : n'importe quel profil actif (parité cloche KV) ----
    const jwt = (req.headers.get("Authorization") || "").replace("Bearer ", "");
    if (!jwt) return json({ error: "Nicht angemeldet" }, 401);
    const { data: u, error: uErr } = await admin.auth.getUser(jwt);
    if (uErr || !u?.user) return json({ error: "Nicht angemeldet" }, 401);
    const { data: absender } = await admin.from("profiles")
      .select("id,aktiv,role,mitarbeiter_id").eq("id", u.user.id).maybeSingle();
    if (!absender || absender.aktiv === false) return json({ error: "Keine Berechtigung" }, 403);

    const gelesen = await koerperLesen(req, KOERPER_MAX);
    if (gelesen.zuGross) return json({ error: "Anfrage zu groß.", grund: "zu_gross" }, 413);
    const b = gelesen.wert ?? null;

    // ---- Le debit d un auteur. Il passe AVANT le retrait : les deux portes
    // qui suivent ecrivent dans `notifications`, et une boucle folle ne doit
    // pas plus marteler l une que l autre. ----
    const seit = new Date(Date.now() - 10 * 60 * 1000).toISOString();
    const { count: zuletzt } = await admin.from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("absender_id", absender.id).gt("created_at", seit);
    if ((zuletzt || 0) >= 300) return json({ error: "Zu viele Mitteilungen" }, 429);
    // LOT L (11.11.2026) — das Limit darüber zählt ZEILEN ; dieselbe Kennung mit wechselndem
    // Text neu zu schreiben fügt keine hinzu und scharft den Push jedes Mal neu. Wer nicht zur
    // Disposition gehört, wird deshalb auch nach AUFRUFEN gezählt (edge_drossel_zaehlen, Bereich
    // der Glocke ; 20261111111800). Fehlt die Tür oder antwortet sie nicht : wie bisher.
    if (absender.role !== "disposition") {
      try {
        const { data: frei, error: drosselFehler } = await admin.rpc("edge_drossel_zaehlen",
          { p_uid: absender.id, p_bereich: "notify", p_max: 200, p_fenster_s: 600 });
        if (!drosselFehler && frei === false) return json({ error: "Zu viele Mitteilungen" }, 429);
      } catch { /* wie bisher */ }
    }

    // ---- Le retrait : l avis n est plus a pousser (ni a montrer en tables) ----
    // IL EST BORNE A SON DEMANDEUR. Les `quelle_id` sont DETERMINISTES et
    // PARTAGES entre destinataires : l index unique porte sur
    // (empfaenger_id, quelle_id), pas sur `quelle_id` seul, et un meme
    // `ziel:<zid>:<r>` ou `fz-tuev:<fzid>:<stufe>` designe donc une ligne PAR
    // personne. Sans borne, ce POST — joue par le client service_role —
    // eteignait le push, et le jour de la bascule `tables` la cloche, de
    // toute la maison, pour n importe quel avis dont on devine la clef : la
    // symetrie exacte du trou que ① vient de fermer dans l autre sens.
    // La Disposition garde la portee large — elle adresse deja `ma:*`. Un
    // salarie ne retire que ce qui LUI est adresse (le menage de sa propre
    // cloche, NotificationCenter « Erledigte aufraeumen », atteignable sous la
    // coquille Mitarbeiter) ou ce qu il a lui-meme emis. `absender.id` sort de
    // `profiles.id` (uuid) : rien d autre n entre dans le filtre.
    // AUDIT-DROITS m-2 (07.11.2026) — LE CRITÈRE DU RETRAIT EST CELUI DE LA
    // RPC. glocke_zurueckziehen (droits-fuites 120100/120500, glocke-droits
    // 170100) borne une session SANS AUCUN DROIT (app_state_ma_sitzung : un
    // Mitarbeiter, OU un profil Dispo dont les rôles n'ont aucune ligne
    // role_permissions). Cette porte-ci bornait sur `role` seul : un profil
    // Dispo sans droit retirait encore toute cloche d'autrui par quelle_id.
    // Même mesure ici, pour l'uid du demandeur : rollen_von(uid), puis une
    // ligne role_permissions au moins. Toute erreur = « sans droit » (borné).
    // AUS-04 (audit serveur 11.11.2026) : la même mesure sert aussi à l'envoi
    // (plus bas) — une seule écriture du critère.
    const ohneRechtMessen = async (): Promise<boolean> => {
      let ohneRecht = true;
      const { data: rollen, error: rErr } = await admin.rpc("rollen_von", { p_uid: absender.id });
      if (!rErr && Array.isArray(rollen) && rollen.length) {
        const { data: rp, error: pErr } = await admin.from("role_permissions").select("rolle").in("rolle", rollen).limit(1);
        ohneRecht = !!pErr || !Array.isArray(rp) || rp.length === 0;
      }
      return ohneRecht;
    };
    if (b?.aktion === "zurueckziehen" && absender.role === "disposition") {
      absender.ohne_recht = await ohneRechtMessen();
    }
    if (b?.aktion === "zurueckziehen") {
      const ids = (Array.isArray(b?.ids) ? b.ids : []).map((x: unknown) => clean(x).slice(0, 120)).filter(Boolean).slice(0, 50);
      if (!ids.length) return json({ ok: true, zurueckgezogen: 0 });
      let qz = admin.from("notifications")
        .update({ zurueckgezogen_am: new Date().toISOString() })
        .in("quelle_id", ids).is("zurueckgezogen_am", null);
      if (absender.role !== "disposition" || absender.ohne_recht === true) {
        qz = qz.or(`empfaenger_id.eq.${absender.id},absender_id.eq.${absender.id}`);
      }
      const { data: weg, error: wErr } = await qz.select("id");
      if (wErr) {   // AUD-BACK-G6-026 (04.11.2026) : der rohe Text bleibt im Server-Protokoll
        console.error("notify zurueckziehen:", wErr.message);
        return json({ error: "Zurückziehen fehlgeschlagen (Details im Server-Protokoll)." }, 500);
      }
      return json({ ok: true, zurueckgezogen: (weg || []).length });
    }

    const an = clean(b?.an);
    // 08.10.2026, lot 522 : la cloche de la maison admet un avis qui n a
    // qu un texte ; le refuser ici en 400 perdait un avis legitime. Le titre
    // manquant se prend au texte, comme le client le fait desormais.
    const titel = (clean(b?.titel) || clean(b?.text)).slice(0, 200);
    if (!an || !titel) return json({ error: "an/titel fehlen" }, 400);

    // LA DIFFUSION A TOUS LES SALARIES RESTE A LA DISPOSITION — et le controle
    // est ICI, hors du bloc de routage. Ce bloc-la est EXTRAIT de ce fichier
    // et JOUE tel quel par le banc agenten-q21-edge-notify-konto-adresse
    // (`new Function("admin", "an", "json", …)`), qui n injecte pas `absender` :
    // une garde posee dedans y leve un ReferenceError et fait rougir une garde
    // qui n a rien a voir. L egalite ci-dessous a exactement l effet qu aurait
    // eu le prefixe des salaries suivi de l etoile, teste dans la branche ; et
    // le bloc de routage reste une fonction pure de son adresse.
    // (Ne pas recopier ici un litteral de code du bloc : le meme banc juge des
    // POSITIONS par indexOf — une citation en commentaire deplace la mesure.)
    if (an === "ma:*" && absender.role !== "disposition") return json({ error: "Keine Berechtigung" }, 403);

    // AUS-04 (audit serveur 11.11.2026) — UN PROFIL DISPO SANS AUCUN DROIT
    // diffusait comme la Disposition : `ma:*` (toute la maison) ou l'adresse
    // personnelle d'un AUTRE compte en priorité kritisch (push sur le
    // téléphone). Même critère que le retrait ci-dessus (rollen_von, puis une
    // ligne role_permissions ; toute erreur = sans droit). Derrière
    // l'interrupteur app_config read_from["notify.ohne_recht_nur_eigene"] = "ein" :
    // des émetteurs automatiques du client (Wächter) envoient en kritisch
    // depuis toute session Dispo, et le banc ne peut pas exclure qu'un tel
    // profil en porte un. AUS ou illisible : comme avant, mot pour mot.
    // (Adresse lue par maAdresse : aucun littéral du bloc de routage ici.)
    if (absender.role === "disposition" && notifyOhneRechtBetroffen(an, absender.id as string, prioNorm(clean(b?.prioritaet)))) {
      let schalterEin = false;
      try {
        const { data: cfg } = await admin.from("app_config").select("value").eq("key", "read_from").maybeSingle();
        schalterEin = (cfg?.value as Record<string, unknown> | null)?.[NOTIFY_OHNE_RECHT_SCHALTER] === "ein";
      } catch { /* AUS : wie bisher */ }
      if (schalterEin && await ohneRechtMessen()) {
        console.warn("notify: verweigert (Dispo ohne Recht)", { uid: absender.id, an: an.slice(0, 60) });
        return json({ error: "Dieses Profil hat keine Rechte — es kann keine Rundmitteilung und keine kritische Mitteilung an andere senden.",
          grund: "ohne_recht" }, 403);
      }
    }

    // S2 · M2 ① : ein Mitarbeiter adressiert die Disposition und die Seinen
    // (s2:notifyRegeln). Hier, VOR dem Routage, aus demselben Grund wie die
    // Garde darüber : der Routage-Block bleibt eine reine Funktion der Adresse.
    if (absender.role !== "disposition") {
      const ich = { id: absender.id as string, mitarbeiter_id: (absender.mitarbeiter_id as string | null) || null };
      const teilnehmer = new Set<string>();
      let zielMa: string | null = null;
      if (maBrauchtTeilnehmer(an, ich)) {
        const meine = [ich.id, ich.mitarbeiter_id].filter(Boolean) as string[];
        // AUDIT2 SERVEUR EDGE-2 (10.11.2026) : la base compte les Gesprächspartner
        // (notify_ma_teilnehmer, 20261110110400). Les deux lectures ci-dessous
        // étaient tronquées à 1 000 lignes SANS ordre : au-delà, un fil récent
        // manquait et l'avis légitime recevait 403. Elles restent le repli tant
        // que la migration n'est pas posée (l'appel rend alors une erreur).
        const { data: partner, error: partnerFehler } = await admin.rpc("notify_ma_teilnehmer", { p_ids: meine });
        if (!partnerFehler && Array.isArray(partner)) {
          for (const v of partner) if (v) teilnehmer.add(String(v));
        } else {
          const { data: faeden } = await admin.from("chat_kv_nachrichten").select("konv_id").in("von_id", meine).limit(1000);
          const konvIds = [...new Set((faeden || []).map((f: { konv_id: string }) => f.konv_id).filter(Boolean))];
          if (konvIds.length) {
            const { data: mit } = await admin.from("chat_kv_nachrichten").select("von_id").in("konv_id", konvIds).limit(10000);
            for (const z of mit || []) if (z.von_id) teilnehmer.add(String(z.von_id));
          }
        }
        const zielKonto = maAdresse(an);
        if (zielKonto && zielKonto.art === "konto" && UUID_RE.test(zielKonto.wer)) {
          const { data: zp } = await admin.from("profiles").select("mitarbeiter_id").eq("id", zielKonto.wer).maybeSingle();
          zielMa = zp?.mitarbeiter_id || null;
        }
      }
      if (!maDarf(an, ich, teilnehmer, zielMa)) return json({ error: "Keine Berechtigung" }, 403);
    }

    // ---- Routage an: → profils destinataires ----
    let q = admin.from("profiles").select("id").eq("aktiv", true);
    // 03.09.2026 (Q21) — l'adresse personnelle passe EN PREMIER, comme dans
    // `passtZuWho` : elle ne se lit ni comme un profil Dispo ni comme un
    // Mitarbeiter, et le rôle du compte visé n'entre pas en compte (le seul
    // filtre commun, `aktiv`, reste — un compte désactivé ne peut plus ouvrir
    // la cloche, lui écrire ne préviendrait personne).
    if (an.startsWith(KONTO_PRAEFIX)) {
      const kontoId = an.slice(KONTO_PRAEFIX.length);
      // `konto:` NU = faute d'émetteur, pas une diffusion : sans ce garde-fou
      // un préfixe vide serait une adresse valide (côté client `istKontoZiel`
      // le refuse déjà — même refus des deux côtés).
      if (!kontoId) return json({ error: "an: unbekanntes Format" }, 400);
      if (!UUID_RE.test(kontoId)) return json({ error: "an: unbekannte Konto-Id" }, 400);
      q = q.eq("id", kontoId);
    } else if (an.startsWith("ma:")) {
      const ziel = an.slice(3);
      q = ziel === "*" ? q.eq("role", "mitarbeiter") : q.eq("mitarbeiter_id", ziel);
    } else if (an === "dispo") {
      q = q.eq("role", "disposition");
    } else if (an.startsWith("dispo:")) {
      const drole = an.slice(6);
      // C15 · E22/38-15 (K1E-03) : `drole` ist ein PARAMETER, kein Filtertext.
      // In den Filter kommt nur ein einzelnes Profil-Token (Buchstaben,
      // Ziffern, `_`, `-`) ; `,` `.` `(` `)` `{` `}` `"` und Leerzeichen können
      // das `or` nicht mehr erweitern, und ein leeres Token (`droles.cs.{}`
      // traf JEDES Dispo-Konto) ist ein Fehler des Absenders wie das nackte `konto:`.
      // Jeder Profilname hat diese Form ; der Client prüft dasselbe Token
      // (notifyForm.js DROLE_TOKEN), mit demselben Wort.
      if (!/^[A-Za-z0-9_-]{1,60}$/.test(drole)) return json({ error: "an: unbekanntes Format" }, 400);
      q = q.eq("role", "disposition").or(`drole.eq.${drole},droles.cs.{${drole}}`);
    } else {
      return json({ error: "an: unbekanntes Format" }, 400);
    }
    const { data: empfaenger, error: eErr } = await q;
    if (eErr) {   // AUD-BACK-G6-026
      console.error("notify profiles:", eErr.message);
      return json({ error: "Empfänger konnten nicht gelesen werden (Details im Server-Protokoll)." }, 500);
    }

    // 06.11.2026 (relecture P2C, MJ3) : nur die Disposition plant (sichtbarAb) ; jeder andere : sofort.
    const sichtbarRoh = absender.role === "disposition" ? clean(b?.sichtbarAb) : "";
    const sichtbarAb = sichtbarRoh && Number.isFinite(Date.parse(sichtbarRoh)) ? new Date(sichtbarRoh).toISOString() : null;
    // LOT L (11.11.2026) — kein Überschreiben zwischen Absendern, wie glocke_senden (QCM E1 ②
    // und 20261111111800) : wer nicht zur Disposition gehört, ersetzt keine Glocke gleicher
    // Kennung, die ein ANDERER (oder der Server, ohne Absender) gestellt hat. Hinter demselben
    // Schalter (app_config read_from, glocke_fremde_fest) ; AUS oder nicht lesbar : wie bisher.
    const fremde = new Set<string>();
    const kennung = clean(b?.id).slice(0, 160);
    // T24 : read_from est lu UNE fois, par qui en a besoin (LOT L, T24 ①).
    let readFrom: Record<string, unknown> | null | undefined;
    const schalterLesen = async (): Promise<Record<string, unknown> | null> => {
      if (readFrom !== undefined) return readFrom;
      try {
        const { data: cfg } = await admin.from("app_config").select("value").eq("key", "read_from").maybeSingle();
        readFrom = (cfg?.value as Record<string, unknown> | null) || null;
      } catch { readFrom = null; }
      return readFrom;
    };
    if (absender.role !== "disposition" && kennung && (empfaenger || []).length) {
      try {
        if ((await schalterLesen())?.glocke_fremde_fest === "ein") {
          const { data: da } = await admin.from("notifications").select("empfaenger_id,absender_id")
            .eq("quelle_id", kennung).in("empfaenger_id", (empfaenger || []).map((p: { id: string }) => p.id));
          for (const z of da || []) if (z.absender_id !== absender.id) fremde.add(String(z.empfaenger_id));
        }
      } catch { /* wie bisher */ }
    }
    // M2.s-edge · 11.11.2026 (v11) — S-EDGE-05 : LES DESTINATAIRES NE FONT PLUS
    //  LA QUEUE. Un appel par destinataire, L'UN APRÈS L'AUTRE : `ma:*` (toute la
    //  maison) ou `dispo` attendaient N allers-retours en file. Chaque ligne est
    //  indépendante (clé (empfaenger_id, quelle_id)) : par vagues de
    //  UPSERT_PARALLEL. Le nombre d'appels ne change pas, l'attente si.
    //  S-EDGE-06 : UN REFUS DE LA BASE NE SE TAIT PLUS. Avant : `if (!error) n++`
    //  et rien d'autre — tout pouvait échouer, la réponse disait 200 « ok ».
    //  Le motif va au journal (sans titre ni texte de l'avis) ; la réponse
    //  compte les échecs, et quand AUCUNE ligne n'est écrite c'est un 500.
    //  T24 (12.11.2026) : un seul appel pour tous les destinataires (t24:rejeu ②) ;
    //  les vagues ci-dessous ne restent que le repli.
    const pTyp = typNorm(b?.typ);
    const pPrio = PRIOS.includes(prioNorm(clean(b?.prioritaet))) ? prioNorm(clean(b?.prioritaet)) : "info";
    const pText = clean(b?.text).slice(0, 600) || null;
    const pZiel = zielBegrenzt(b?.ziel);
    const ziele: { id: string }[] = [];
    for (const p of empfaenger || []) if (!fremde.has(String(p.id))) ziele.push(p);   // LOT L : la cloche d'un AUTRE absender reste
    // T24 ① : la clé déterministe d'un avis SANS id (interrupteur notify:id_stabil).
    const stabil = new Map<string, string>();
    if (!kennung && ziele.length && (await schalterLesen())?.["notify:id_stabil"] === "ein") {
      const teile = [absender.id, an, pTyp, pPrio, titel, pText, pZiel, sichtbarAb];
      const f = Math.floor(Date.now() / REJEU_FENSTER_MS);
      const jetzt = await rejeuKennung(teile, f), vorher = await rejeuKennung(teile, f - 1);
      const schonVorher = new Set<string>();
      try {
        const { data: da, error: daErr } = await admin.from("notifications").select("empfaenger_id")
          .eq("quelle_id", vorher).in("empfaenger_id", ziele.map((p: { id: string }) => p.id));
        if (!daErr) for (const z of da || []) schonVorher.add(String(z.empfaenger_id));
      } catch { /* fenêtre courante seule */ }
      for (const p of ziele) stabil.set(String(p.id), schonVorher.has(String(p.id)) ? vorher : jetzt);
    }
    const quelleVon = (p: { id: string }) => stabil.get(String(p.id)) ?? (clean(b?.id).slice(0, 160) || null);
    let n = 0, fehlgeschlagen = 0, gruppiert = false;
    if (ziele.length) {
      try {
        const { data: g, error: gErr } = await admin.rpc("notification_upsert_gruppe", {
          p_empfaenger: ziele.map((p: { id: string }) => p.id),
          p_quelle_ids: ziele.map(quelleVon),
          p_typ: pTyp, p_prioritaet: pPrio, p_titel: titel, p_text: pText, p_ziel: pZiel,
          p_absender: absender.id, p_sichtbar_ab: sichtbarAb,
        });
        const gg = g as { geschrieben?: number; fehlgeschlagen?: number; erster_fehler?: string } | null;
        if (!gErr && gg && Number.isFinite(gg.geschrieben)) {
          gruppiert = true;
          n = Number(gg.geschrieben);
          fehlgeschlagen = Number(gg.fehlgeschlagen) || 0;
          if (fehlgeschlagen) console.error("notify upsert:", String(gg.erster_fehler || ""));
        }
      } catch { /* repli : les vagues */ }
    }
    const einer = async (p: { id: string }): Promise<void> => {
      // 06.11.2026 · Dispo-Team, Erinnerung (Migration 20261106140000) : mit
      // einer Zeit die geplante Pforte ; ohne, die von gestern, unverändert.
      const { error } = await admin.rpc(sichtbarAb ? "notification_upsert_geplant" : "notification_upsert", {
        p_empfaenger: p.id,
        // T24 au 37 : le repli garde les expressions d'origine (même valeur que pTyp, pPrio, pText, pZiel,
        // fonctions pures) — s2-edge-funktionen ② les lit mot pour mot.
        p_typ: typNorm(b?.typ),
        p_prioritaet: PRIOS.includes(prioNorm(clean(b?.prioritaet)))
          ? prioNorm(clean(b?.prioritaet)) : "info",
        p_titel: titel,
        p_text: clean(b?.text).slice(0, 600) || null,
        p_ziel: zielBegrenzt(b?.ziel),
        // ABW-NOTIF-FZ-TUEV-DOPPELT-01 — une seule coupe (160) pour la même
        // clef que glocke_senden et la migration 20261023000000 ; T24 : la
        // clé déterministe d'un avis sans id passe avant (quelleVon).
        p_quelle_id: quelleVon(p),
        p_absender: absender.id,
        ...(sichtbarAb ? { p_sichtbar_ab: sichtbarAb } : {}),
      });
      if (!error) n++;
      else {
        fehlgeschlagen++;
        if (fehlgeschlagen === 1) console.error("notify upsert:", error.message);
      }
    };
    if (!gruppiert) {
      let welle: Promise<void>[] = [];
      for (const p of ziele) {
        welle.push(einer(p));
        if (welle.length >= UPSERT_PARALLEL) { await Promise.all(welle); welle = []; }
      }
      await Promise.all(welle);
    }
    if (fehlgeschlagen) console.error("notify upsert: fehlgeschlagen", fehlgeschlagen, "von", (empfaenger || []).length);
    if (fehlgeschlagen && n === 0)
      return json({ error: "Mitteilung konnte nicht gespeichert werden (Details im Server-Protokoll).", empfaenger: 0, fehlgeschlagen }, 500);
    return json({ ok: true, empfaenger: n, ...(fehlgeschlagen ? { fehlgeschlagen } : {}), ...(fremde.size ? { fremder_absender: fremde.size } : {}) });   // LOT L : + fremder_absender
  } catch (e) {
    // AUD-BACK-G6-026 (04.11.2026) : der rohe Text bleibt im Server-Protokoll.
    console.error("notify error:", e);
    return json({ error: "Interner Fehler — Details im Server-Protokoll." }, 500);
  }
};

Deno.serve((req) => mitCors(req, behandeln));
