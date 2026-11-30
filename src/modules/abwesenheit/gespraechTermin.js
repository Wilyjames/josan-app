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
    const zg = await import("../tagesbericht/zielgespraechTermin.js");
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
