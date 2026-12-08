// ============================================================
//  M9 L5-v2 (30.11.2026) · C24 — UN GESPRÄCH ACCORDÉ S'ARRÊTAIT SUR LA DÉCISION : NI RENDEZ-VOUS, NI TÂCHE.
//
//  Le MA demande un Mitarbeitergespräch (`state:antraege`, typ `gespraech`), un bureau le passe à `genehmigt`
//  (`abwesenheitTor.entscheiden`, repository.js l.187), le MA reçoit « genehmigt »… et plus rien : personne n'a la
//  charge de fixer la date (INVENTAIRE C24, « fin sans fin »). Sous l'interrupteur, la décision réussie a une suite :
//   ① RENDEZ-VOUS — si la demande porte un moment (`termin`, un instant ISO avec fuseau ; ou `von` « AAAA-MM-JJ » +
//     `uhrzeit` « HH:MM », lus à Berlin) ET le profil du demandeur (`profilId`, uuid) : un Termin « Gespräch » dans le
//     fil à deux, par la porte EXISTANTE public.dispo_chat_termin_anlegen (20261108240400 ; SECURITY DEFINER,
//     authenticated, le serveur juge : membre du fil, −1 j … +365 j, 20 / 24 h). Le fil : `terminFaden` (la règle de
//     l'app, zielgespraechTermin.js), jamais recopiée. L'id est FIXE par demande (`gs-<id>`) : le serveur rend la
//     même id à qui la renvoie — un rejeu ne crée pas de doublon.
//     LIMITE DE LA PORTE (lue dans sa migration) : un fil `dispo:dm:` n'admet que deux membres Dispo actifs ; un
//     Mitarbeiter n'y entre pas (42501, « partenaire non Dispo »). Aucune porte existante ne pose un Termin dans
//     le fil d'un MA pour un bureau (ma_chat_termin_anlegen exige un compte MA). Et le formulaire du Gespräch
//     n'a AUJOURD'HUI aucun champ de date (« Thema / Wunschtermin », texte libre) : ce chemin est prêt, il ne
//     s'ouvre que pour une demande qui porte les deux.
//   ② SINON (pas de moment, pas de profil, ou la porte refuse) : UNE TÂCHE C43 (koordination, `todoSpeichern`,
//     mécanisme client existant) chez le profil qui décide : « Gespräch vereinbaren — <Name> », quelle `selbst`
//     (sa propre tâche : aucune Frist imposée), clef d'envoi `gespraech:<id>` — un rejeu ne crée pas une seconde
//     tâche (l'idiome `clientRequestId` de todoSpeichern). Le Thema n'est JAMAIS recopié (il peut être personnel).
//     Sans profil de session parmi les rôles de la coordination : rien.
//
//  INTERRUPTEUR `antraege:gespraech_termin_1130`, AUS (un rendez-vous ou une tâche nouvelle est visible).
//   · AUS (défaut, clé absente, autre valeur, erreur de lecture) : rien, octet pour octet — rien n'est chargé ;
//   · "an" : après une décision `genehmigt` RÉUSSIE d'un `gespraech`, en tâche de fond, sans jamais lever.
//  Interrupteur CLIENT : fiche docs/schalter/antraege-gespraech-termin-1130.md.
//  Banc : src/__tests__/l5/gespraech-termin-pglite.test.js
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { clean } from "../../lib/format.js";

export const GESPRAECH_TERMIN = "antraege:gespraech_termin_1130";
export const GESPRAECH_TERMIN_TITEL = "Gespräch";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Le seul lecteur de la clé ; toute erreur de lecture = AUS. */
export function gespraechTerminAn() {
  try { return schalterAn(GESPRAECH_TERMIN) === true; } catch { return false; }
}

/** L'id FIXE du Termin d'une demande (forme du serveur ^[A-Za-z0-9_-]{6,80}$), ou "". Pure. */
export function gespraechTerminId(antragId) {
  const s = clean(antragId).replace(/[^A-Za-z0-9_-]/g, "_").slice(0, 77);
  return s ? "gs-" + s.padEnd(3, "_") : "";
}

/** Le moment du Gespräch (instant ISO), ou null : `termin` avec fuseau, ou `von` + `uhrzeit` lus à Berlin. */
export function gespraechBeginn(antrag, berlinZeitpunkt) {
  const a = antrag || {};
  const t = clean(a.termin);
  if (t && /T\d{2}:\d{2}/.test(t) && /(Z|[+-]\d{2}:?\d{2})$/.test(t)) {
    const d = new Date(t);
    return Number.isNaN(d.getTime()) ? null : d.toISOString();
  }
  const tag = clean(a.von).slice(0, 10), uhr = clean(a.uhrzeit);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tag) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(uhr) || typeof berlinZeitpunkt !== "function") return null;
  const d = berlinZeitpunkt(tag, uhr);
  return d && !Number.isNaN(d.getTime()) ? d.toISOString() : null;
}

/** La tâche C43 d'un Gespräch accordé, ou null (sans id, ou rôle de session hors coordination). Pure. */
export function gespraechAufgabe(antrag, drole, rollen) {
  const id = clean(antrag && antrag.id), r = clean(drole);
  if (!id || !r || !Array.isArray(rollen) || !rollen.includes(r)) return null;
  return { titel: "Gespräch vereinbaren — " + (clean(antrag.name) || "Mitarbeiter"), besitzerRolle: r,
    beschreibung: null, quelle: "selbst", prioritaet: "info", clientRequestId: "gespraech:" + id };
}

let bancClient = null;
/** Banc seulement : un client Supabase simulé. */
export function _bancGespraechClientSetzen(c) { bancClient = c || null; }

/** La suite d'un Gespräch accordé : { art: "termin", id } | { art: "aufgabe", id } | null. Ne lève jamais. */
export async function gespraechFolge(antrag, { client = bancClient, aufgabeSpeichern = null, drole = null, rollen = null } = {}) {
  try {
    const zg = await import("../tagesbericht/zielgespraechTermin.js"); const ma = await gespraechTerminMaVersuch(antrag, { client });   if (ma) return ma;   // M9 C24 (30.11) : sous antraege:gespraech_termin_ma_1130 (AUS = rien, rien n'est chargé), le décideur saisit date, heure, lieu → un VRAI Termin avec le MA (gespraech_termin_ma_anlegen) ; sans date ou refus de la porte : la suite d'hier (①, puis la tâche C43), inchangée
    const beginn = gespraechBeginn(antrag, zg.berlinZeitpunkt);
    const person = clean(antrag && antrag.profilId);
    const tid = gespraechTerminId(antrag && antrag.id);
    if (beginn && UUID.test(person) && tid) {
      try {
        const sb = client || (await import("../../supabase.js")).supabase;
        const { data: s } = await sb.auth.getSession();
        const ich = s && s.session && s.session.user ? s.session.user.id : null;
        const faden = await zg.terminFaden(ich, person);
        if (faden) {
          const { data, error } = await sb.rpc("dispo_chat_termin_anlegen", { p_faden: faden, p_id: tid, p_titel: GESPRAECH_TERMIN_TITEL, p_beginn: beginn, p_ort: null });
          if (!error) return { art: "termin", id: data || tid };
          console.warn("[gespraech] Termin", error && error.message);
        }
      } catch (e) { console.warn("[gespraech] Termin", e); }
    }
    // ② la tâche : le profil de SESSION (jamais un champ de l'appelant), la porte C43 existante
    let r = drole, liste = rollen, speichern = aufgabeSpeichern;
    if (!r) { const { verlaufAkteur } = await import("../../lib/verlauf.js"); const ak = verlaufAkteur(); r = ak && ak.drole; }
    if (!liste) liste = (await import("../koordination/logic.js")).KOORD_ROLLEN;
    const vorlage = gespraechAufgabe(antrag, r, liste);
    if (!vorlage) return null;
    if (!speichern) { const { koordinationRepository } = await import("../koordination/repository.js"); speichern = (t) => koordinationRepository.todoSpeichern(t); }
    const t = await speichern(vorlage);
    return { art: "aufgabe", id: (t && t.id) || vorlage.clientRequestId };
  } catch (e) { console.warn("[gespraech] Folge", e); return null; }
}

/** Pour la porte : rend `ok` tel quel ; Gespräch accordé + clé allumée → la suite, en tâche de fond. */
export function gespraechTerminNach(ok, antrag, status, { an = gespraechTerminAn(), ...o } = {}) {
  if (!ok || !an || status !== "genehmigt" || !antrag || antrag.typ !== "gespraech" || antrag.status === "genehmigt") return ok;
  try { letzteFolge = Promise.resolve(gespraechFolge(antrag, o)).catch((e) => { console.warn("[gespraech] Folge", e); return null; }); }
  catch (e) { console.warn("[gespraech] Folge", e); }
  return ok;
}

let letzteFolge = null;
/** Banc seulement : la dernière suite lancée en tâche de fond (null : aucune). On l'attend au lieu de deviner un délai. */
export function _bancGespraechFolgeAbwarten() { return letzteFolge || Promise.resolve(null); }
/** Banc seulement : oublie la dernière suite (chaque cas part de zéro). */
export function _bancGespraechFolgeVergessen() { letzteFolge = null; }

// ============================================================
//  M9 (30.11.2026) · C24 — LE RENDEZ-VOUS AVEC LE MITARBEITER (helpers, ajoutés en fin de fichier).
//  La porte d'hier (dispo_chat_termin_anlegen) refuse un MA comme partenaire, et le formulaire du Gespräch n'a pas
//  de date : un Gespräch de MA finissait TOUJOURS en tâche C43. Sous `antraege:gespraech_termin_ma_1130` (AUS), au
//  moment où le décideur accorde un Gespräch qui porte un maId, une boîte lui demande date + heure (datetime-local,
//  lu en heure de BERLIN, quel que soit le fuseau du poste), une fin facultative et le lieu ; puis la porte NEUVE
//  public.gespraech_termin_ma_anlegen (20261130170300) juge tout (décideur, genehmigt, compte du MA, bornes) et
//  pose le Termin `gs-<id>` que le MA lit dans ses Anträge (MaAntragAktionen) et sonne chez lui, sans le Thema.
//  Pas de date saisie, boîte fermée, ou refus de la porte : null → la suite d'hier continue, octet pour octet.
//  Fiche : docs/schalter/antraege-gespraech-termin-ma-1130.md · Bancs : src/__tests__/l5/gespraech-termin-ma-*.test.js
// ============================================================
import { berlinInstant, berlinTeile } from "../../lib/dates.js"; import { gespraechTerminFragen } from "./gespraechTerminFrage.js";

export const GESPRAECH_TERMIN_MA = "antraege:gespraech_termin_ma_1130";

/** Le seul lecteur client de la clé MA ; toute erreur de lecture = AUS. */
export function gespraechTerminMaAn() {
  try { return schalterAn(GESPRAECH_TERMIN_MA) === true; } catch { return false; }
}

/** « AAAA-MM-JJTHH:MM » (un champ datetime-local) lu en heure LOCALE DE BERLIN → instant ISO (Z), ou null.
 *  Indépendant du fuseau du poste (berlinInstant, lib/dates.js). Une heure qui n'existe pas à Berlin (le saut de
 *  mars, un 30 février) ou une autre forme : null — jamais un instant deviné. */
export function gespraechLokalNachIso(lokal) {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::00)?$/.exec(clean(lokal));
  if (!m) return null;
  const [j, mo, t, h, mi] = m.slice(1).map(Number);
  const d = berlinInstant(j, mo, t, h, mi);
  const z = d && berlinTeile(d);
  if (!z || z.jahr !== j || z.monat !== mo || z.tag !== t || z.stunde !== h || z.minute !== mi) return null;
  return d.toISOString();
}

/** La saisie de la boîte → les arguments de la porte, ou null (pas de date lisible). `bis` : « HH:MM » le même jour. */
export function gespraechMaEingabe(antwort) {
  const a = antwort || {};
  const beginn = gespraechLokalNachIso(a.lokal);
  if (!beginn) return null;
  const bis = clean(a.bis);
  const ende = /^([01]\d|2[0-3]):[0-5]\d$/.test(bis) ? gespraechLokalNachIso(clean(a.lokal).slice(0, 10) + "T" + bis) : null;
  return { p_beginn: beginn, p_ende: ende && ende > beginn ? ende : null, p_ort: clean(a.ort).slice(0, 60) || null };
}

let bancFragen = null;
/** Banc seulement : la boîte simulée (antrag → { lokal, bis, ort } | null). */
export function _bancGespraechMaFragenSetzen(f) { bancFragen = typeof f === "function" ? f : null; }

/** Le Termin avec le MA : { art: "termin", id, mit: "ma" } | null (clé AUS, pas de maId, pas de date, refus). Ne lève jamais. */
export async function gespraechTerminMaVersuch(antrag, { client = bancClient, fragen = bancFragen, an = gespraechTerminMaAn() } = {}) {
  try {
    if (an && antrag && antrag.typ === "gespraech" && clean(antrag.id) && !clean(antrag.maId) && gespraechTermin2An()) return await gespraechTerminWahlVersuch(antrag, { client });   if (!an || !antrag || antrag.typ !== "gespraech" || !clean(antrag.id) || !clean(antrag.maId)) return null;   // M9 C24-2 (hier : sous antraege:gespraech_termin_2_1201, un Gespräch SANS maId ouvre le choix du MA — jamais le nom ; sans choix : null, la tâche C43 d'hier ; clé AUS : la ligne d'hier, inchangée)
    const frage = fragen || gespraechTerminFragen;
    const args = gespraechMaEingabe(await frage(antrag));
    if (!args) return null;
    const sb = client || (await import("../../supabase.js")).supabase;
    const { data, error } = await sb.rpc("gespraech_termin_ma_anlegen", { p_antrag_id: clean(antrag.id), ...args });
    if (error) { console.warn("[gespraech] Termin MA", error && error.message); return null; }
    gespraechTermineVergessen();
    return { art: "termin", id: data || gespraechTerminId(antrag.id), mit: "ma" };
  } catch (e) { console.warn("[gespraech] Termin MA", e); return null; }
}

let termineMerk = null;
/** Les Gesprächstermine de la session (MA demandeur ou décideur), lus au plus une fois par minute ; [] si la porte refuse. */
// ma-audit-fix-1208 G5 — « ILLISIBLE » N'EST PAS « AUCUN TERMIN ». Une lecture refusée rendait [] — la ligne se taisait comme
// s'il n'y avait rien — et ce [] restait en mémoire une minute. Elle rend désormais une liste VIDE MARQUÉE (`unlesbar: true`,
// les appelants qui font `(l || []).find` ne voient pas de différence) et n'est PAS gardée : la lecture suivante réessaie.
export function unlesbareListe() { const l = []; Object.defineProperty(l, "unlesbar", { value: true }); return l; }
export const istUnlesbar = (l) => !!(l && l.unlesbar === true);
export const GESPRAECH_UNLESBAR_TEXT = "Gesprächstermin konnte nicht gelesen werden — bitte später erneut öffnen.";
export function gespraechTermineLesen({ client = bancClient, jetzt = Date.now() } = {}) {
  if (termineMerk && jetzt - termineMerk.am < 60000) return termineMerk.p;
  const p = (async () => {
    try {
      const sb = client || (await import("../../supabase.js")).supabase;
      const { data, error } = await sb.rpc("gespraech_termine_lesen");
      return !error && Array.isArray(data) ? data : unlesbareListe();
    } catch { return unlesbareListe(); }
  })();
  const merk = { am: jetzt, p }; termineMerk = merk;
  p.then((l) => { if (istUnlesbar(l) && termineMerk === merk) termineMerk = null; });
  return p;
}
/** Oublie la lecture (après une pose, et pour le banc). */
export function gespraechTermineVergessen() { termineMerk = null; termine2Merk = null; }   // M9 C24-2 (hier : la lecture avec état, lesen_2, s'oublie avec)

/** La ligne du MA est-elle à chercher ? (clé, Gespräch accordé, pas une vue empruntée — la porte lit auth.uid()). Pure. */
export function gespraechTerminMaZeigen(antrag, nurLesen = false, an = gespraechTerminMaAn()) {
  return !!(an && !nurLesen && antrag && antrag.typ === "gespraech" && antrag.status === "genehmigt" && clean(antrag.id));
}

/** La ligne du MA : « 15.12.2026, 23:30 – 00:30 · Ort · mit Name », ou "" (pas de Termin lisible). Pure. */
export function gespraechTerminText(t, berlinZeit) {
  if (!t || !t.beginn || typeof berlinZeit !== "function") return "";
  const von = berlinZeit(t.beginn);
  if (!von || von === "—") return "";
  const e = t.ende ? berlinTeile(t.ende) : null;
  const bis = e ? ` – ${String(e.stunde).padStart(2, "0")}:${String(e.minute).padStart(2, "0")}` : "";
  return [von + bis, clean(t.ort), clean(t.mit_name) ? "mit " + clean(t.mit_name) : ""].filter(Boolean).join(" · ");
}

// ============================================================
//  M9 (30.11.2026) · C24-2 — LE GESPRÄCHSTERMIN VIT : verschieben, absagen, bestätigen, choix du MA (helpers, fin de fichier).
//  Sous `antraege:gespraech_termin_2_1201` (AUS) ET `antraege:gespraech_termin_ma_1130` : AUS = rien n'est lu, rien
//  n'est appelé, le rendu d'hier octet pour octet. Les portes NEUVES (20261130235100) jugent tout : décideur (règle
//  c15_e21), MA de la ligne (auth.uid()), version (PT409), bornes ; les cloches partent du serveur, jamais le Thema.
//   · le décideur déplace (gespraech_termin_verschieben) ou annule (gespraech_termin_absagen) — GespraechTerminEntscheiderZeile ;
//   · le MA confirme (gespraech_termin_bestaetigen), sous sa demande (GespraechTerminMaZeile) et sur Heute (GespraechTerminHeuteKarte) ;
//   · un Gespräch SANS maId : la boîte du décideur propose les comptes MA actifs (gespraech_termin_ma_konten), sans
//     présélection — JAMAIS deviné par le nom ; sans choix, la tâche C43 d'hier, mot pour mot.
//  Fiche : docs/schalter/antraege-gespraech-termin-2-1201.md · Bancs : src/__tests__/l5/gespraech-termin-2-*.test.*
// ============================================================
export const GESPRAECH_TERMIN_2 = "antraege:gespraech_termin_2_1201";

/** Le seul lecteur client de la clé C24-2 ; toute erreur de lecture = AUS. Exige aussi C24 (gespraech_termin_ma_1130). */
export function gespraechTermin2An() {
  try { return schalterAn(GESPRAECH_TERMIN_2) === true && gespraechTerminMaAn(); } catch { return false; }
}

/** Un instant → « AAAA-MM-JJTHH:MM » en heure de BERLIN (pour pré-remplir un datetime-local), ou "". Pure. */
export function gespraechIsoNachLokal(iso) {
  const z = iso ? berlinTeile(iso) : null;
  if (!z) return "";
  const p = (n) => String(n).padStart(2, "0");
  return `${z.jahr}-${p(z.monat)}-${p(z.tag)}T${p(z.stunde)}:${p(z.minute)}`;
}

/** L'état d'un Termin lu par gespraech_termine_lesen_2 : { abgesagt, bestaetigt, verschoben }. Pure. */
export function gespraechTerminZustand(t) {
  const x = t || {};
  return { abgesagt: !!x.abgesagt, bestaetigt: !x.abgesagt && !!x.bestaetigt, verschoben: Number(x.version) > 1 };
}

/** Les mots de l'état (« verschoben · bestätigt », « abgesagt », « noch nicht bestätigt »). Pure. */
export function gespraechTerminZustandWorte(t) {
  const z = gespraechTerminZustand(t);
  if (z.abgesagt) return ["abgesagt"];
  return [...(z.verschoben ? ["verschoben"] : []), z.bestaetigt ? "bestätigt" : "noch nicht bestätigt"];
}

/** Les mots de l'état, traduits (des clés littérales : le garde des langues les voit). */
export function gespraechZustandText(t) {
  const z = gespraechTerminZustand(t);
  if (z.abgesagt) return tt("abgesagt");
  return [z.verschoben ? tt("verschoben") : "", z.bestaetigt ? tt("bestätigt") : tt("noch nicht bestätigt")].filter(Boolean).join(" · ");
}

/** Le Termin est-il à montrer sur Heute ? MA (pas le décideur), pas abgesagt, pas fini, jour de Berlin dans [aujourd'hui, +7]. Pure. */
export function gespraechTerminHeuteZeigen(t, jetzt = new Date()) {
  if (!t || t.eigene || t.abgesagt || !t.beginn) return false;
  const fin = Date.parse(t.ende || t.beginn);
  if (!Number.isFinite(fin) || fin <= jetzt.getTime()) return false;
  const n = berlinTageDiff(jetzt, t.beginn);
  return n !== null && n >= 0 && n <= 7;
}

/** Le prochain Termin du MA pour Heute, ou null. Pure. */
export function gespraechTerminHeute(liste, jetzt = new Date()) {
  const l = (Array.isArray(liste) ? liste : []).filter((t) => gespraechTerminHeuteZeigen(t, jetzt));
  l.sort((a, b) => Date.parse(a.beginn) - Date.parse(b.beginn) || String(a.id).localeCompare(String(b.id)));
  return l[0] || null;
}

let termine2Merk = null;
/** Les Gesprächstermine de la session AVEC leur état (lesen_2), lus au plus une fois par minute ; [] si la porte refuse. */
export function gespraechTermine2Lesen({ client = bancClient, jetzt = Date.now() } = {}) {
  if (termine2Merk && jetzt - termine2Merk.am < 60000) return termine2Merk.p;
  const p = (async () => {
    try {
      const sb = client || (await import("../../supabase.js")).supabase;
      const { data, error } = await sb.rpc("gespraech_termine_lesen_2");
      return !error && Array.isArray(data) ? data : unlesbareListe();
    } catch { return unlesbareListe(); }
  })();
  const merk = { am: jetzt, p }; termine2Merk = merk;
  p.then((l) => { if (istUnlesbar(l) && termine2Merk === merk) termine2Merk = null; });   // G5 : un échec n'est pas gardé
  return p;
}
/** Oublie les deux lectures (après une écriture, et pour le banc). */
export function gespraechTermine2Vergessen() { gespraechTermineVergessen(); }

/** Le message d'un refus de porte, pour l'écran (jamais le message brut du serveur). Pure. */
export function gespraechTerminFehlerText(error) {
  const c = error && error.code;
  if (c === "PT409") return "Der Termin wurde inzwischen geändert — bitte neu laden.";
  if (c === "42501") return "Keine Berechtigung.";
  if (c === "55000") return "Diese Funktion ist ausgeschaltet.";
  if (c === "22023") return "Termin ungültig (Zeit, Ende, Ort oder abgesagt).";
  return "Termin konnte nicht gespeichert werden.";
}

async function gespraechRpc(fn, args, client) {
  try {
    const sb = client || bancClient || (await import("../../supabase.js")).supabase;
    const { data, error } = await sb.rpc(fn, args);
    if (error) { console.warn("[gespraech] " + fn, error && error.message); gespraechTermine2Vergessen(); return { ok: false, fehler: gespraechTerminFehlerText(error), code: error.code || null }; }   // ma-audit-fix-1208 G5 : sur refus (PT409 : le Termin a changé), la relecture doit LIRE — pas la minute gardée
    gespraechTermine2Vergessen();
    return { ok: true, data };
  } catch (e) { console.warn("[gespraech] " + fn, e); gespraechTermine2Vergessen(); return { ok: false, fehler: gespraechTerminFehlerText(null), code: null }; }
}

/** Le décideur déplace : la saisie de la boîte (lokal, bis, ort) → { ok, data: version } | { ok: false, fehler }. */
export async function gespraechTerminVerschieben(t, antwort, { client = null } = {}) {
  const args = gespraechMaEingabe(antwort);
  if (!t || !clean(t.id) || !args) return { ok: false, fehler: "Bitte Datum und Uhrzeit wählen.", code: null };
  return gespraechRpc("gespraech_termin_verschieben", { p_id: clean(t.id), p_version: Number(t.version) || 1, ...args }, client).then((r) => (r && r.ok === false && r.code === "54000" ? { ...r, fehler: GESPRAECH_VERSCHIEBEN_GRENZE } : r));   // M9 (01.12) : le plafond de 20261201000200 (54000, sous antraege:gespraech_termin_3_1201 seulement) dit en clair (hier : le texte générique)
}
/** Le décideur annule (idempotent côté serveur). */
export function gespraechTerminAbsagen(t, { client = null } = {}) {
  if (!t || !clean(t.id)) return Promise.resolve({ ok: false, fehler: gespraechTerminFehlerText(null), code: null });
  return gespraechRpc("gespraech_termin_absagen", { p_id: clean(t.id) }, client);
}
/** Le MA confirme la version qu'il voit. */
export function gespraechTerminBestaetigen(t, { client = null } = {}) {
  if (!t || !clean(t.id)) return Promise.resolve({ ok: false, fehler: gespraechTerminFehlerText(null), code: null });
  return gespraechRpc("gespraech_termin_bestaetigen", { p_id: clean(t.id), p_version: Number(t.version) || 1 }, client);
}

/** Les comptes MA actifs pour le choix du décideur ([] si la porte refuse). */
export async function gespraechMaKontenLesen({ client = bancClient } = {}) {
  try {
    const sb = client || (await import("../../supabase.js")).supabase;
    const { data, error } = await sb.rpc("gespraech_termin_ma_konten");
    return !error && Array.isArray(data) ? data.filter((k) => k && UUID.test(String(k.id || ""))) : [];
  } catch { return []; }
}

let bancWahlFragen = null;
/** Banc seulement : la boîte du choix simulée ({ name, konten } → { lokal, bis, ort, ma } | null). */
export function _bancGespraechWahlFragenSetzen(f) { bancWahlFragen = typeof f === "function" ? f : null; }

/** Gespräch SANS maId : le décideur choisit le compte (aucune présélection) → { art: "termin", id, mit: "ma" } | null. Ne lève jamais. */
export async function gespraechTerminWahlVersuch(antrag, { client = bancClient, fragen = bancWahlFragen } = {}) {
  try {
    if (!gespraechTermin2An() || !antrag || antrag.typ !== "gespraech" || !clean(antrag.id) || clean(antrag.maId)) return null;
    const konten = await gespraechMaKontenLesen({ client });
    if (!konten.length) return null;
    const frage = fragen || ((a, k) => gespraechTermin2Fragen({ modus: "wahl", name: a && a.name, konten: k }));
    const antwort = await frage(antrag, konten);
    const ma = clean(antwort && antwort.ma);
    const args = gespraechMaEingabe(antwort);
    if (!args || !konten.some((k) => k.id === ma)) return null;
    const sb = client || (await import("../../supabase.js")).supabase;
    const { data, error } = await sb.rpc("gespraech_termin_ma_anlegen_gewaehlt", { p_antrag_id: clean(antrag.id), p_ma_profil: ma, ...args });
    if (error) { console.warn("[gespraech] Termin MA gewählt", error && error.message); return null; }
    gespraechTermine2Vergessen();
    return { art: "termin", id: data || gespraechTerminId(antrag.id), mit: "ma" };
  } catch (e) { console.warn("[gespraech] Termin MA gewählt", e); return null; }
}

/** La ligne du décideur est-elle à chercher ? (les deux clés, Gespräch accordé, pas une vue empruntée). Pure. */
export function gespraechTerminEntscheiderZeigen(antrag, nurLesen = false, an = gespraechTermin2An()) {
  return !!(an && !nurLesen && antrag && antrag.typ === "gespraech" && antrag.status === "genehmigt" && clean(antrag.id));
}
import { berlinTageDiff } from "../../lib/dates.js"; import { gespraechTermin2Fragen } from "./gespraechTerminFrage.js"; import { tt } from "../../i18n.js";

// M9 (01.12) : le refus du plafond des déplacements (20261201000200, 54000) — sous AUS, le serveur ne le rend jamais.
export const GESPRAECH_VERSCHIEBEN_GRENZE = "Der Termin wurde schon 5-mal verschoben — bitte absagen und neu vereinbaren.";
