// ============================================================
//  TAGESBERICHT · G2 — LE CODE GÉNÉRIQUE `funktion_folge` DU MOTEUR DE CHAÎNES (clé tagesbericht:ablauf).
//  Ce que src/lib/ketten/repository.js lit de G2, et SEULEMENT sous la clé (read_from["tagesbericht:modul"]
//  ET read_from["tagesbericht:ablauf"] = "an") :
//    · folgeDefinition(code, kontext)   la définition d'un dossier `funktion_folge`, construite depuis la
//      COPIE FIGÉE de son contexte (même mécanisme que mitLektionSchritten) ; clé AUS ou autre code : null ;
//    · folgeAufgabenKette(code)          sa ligne de la table des chaînes à tâches (id du dossier, refus) ;
//    · folgeAusfuehren(kette, code, opt) l'exécutant d'une étape : la tâche chez qui porte la fonction ce jour ;
//    · folgeVorgaengerLesen(kette, d)    l'étape d'avant est-elle FAITE ? (true | false | null = non lu) —
//      ce que le refus `vorgaenger_offen` (kette.js) attend.
//  Clé AUS : aucune de ces fonctions ne rend quoi que ce soit au moteur → les chaînes existantes, au bit près.
// ============================================================
import { ketteDefinition, OHNE_TUER } from "../../lib/ketten/kette.js";
import { schalterAn } from "../../lib/schalterKarte.js";
import { berlinTag } from "../../lib/dates.js";
import {
  FOLGE_KETTE, folgeSchrittCode, folgeBedingung, folgeKontextFehler, folgeDossierTeil, folgeAufgabeId,
  folgeAufgabeEntwurf, empfaengerAus, aufgabeFertig,
  schrittMitProfil, profilEmpfaengerAus,   // PROFIL lot 1 (clé netz:profil_empfang_1206 ; AUS : jamais atteints)
} from "./ablauf.js";

export { FOLGE_KETTE };
export const ABLAUF_SCHALTER = "tagesbericht:ablauf";

/** G2 est-il allumé ? Les DEUX clés ; sans carte, carte illisible : faux. */
export function ablaufSchalterAn() {
  try { return schalterAn("tagesbericht:modul") === true && schalterAn(ABLAUF_SCHALTER) === true; } catch { return false; }
}

const istFolge = (code) => String(code == null ? "" : code).trim() === FOLGE_KETTE;

/** La définition d'un dossier `funktion_folge`, ou null (clé AUS, autre code, contexte incomplet). */
export function folgeDefinition(code, kontext) {
  if (!istFolge(code) || !ablaufSchalterAn()) return null;
  if (folgeKontextFehler(kontext)) return null;
  const ss = kontext.folge.schritte;
  try {
    return ketteDefinition({
      code: FOLGE_KETTE, label: "kette.funktion_folge", folge: true,
      schritte: ss.map((s) => ({
        nr: s.nr, code: folgeSchrittCode(s.nr), label: "kette.schritt.funktion_folge",
        wirkung: "kette.wirkung.funktion_folge", tor: "todoRepository.todoSpeichern",
        // P5 : la chaîne pose une tâche, le geste de la fonction (paie comprise) se fait hors d'ici — aucun lien
        zielTor: OHNE_TUER, bereich: "koordination", umkehrbar: true, zugewiesen: true, traeger: null,
        kern: s.nr === 1, vorbedingungen: [], bedingungCode: folgeBedingung(s.nr),
      })),
    });
  } catch { return null; }
}

/** La ligne de la table des chaînes à tâches (repository.js AUFGABEN_KETTEN), ou null (clé AUS, autre code). */
export function folgeAufgabenKette(code) {
  if (!istFolge(code) || !ablaufSchalterAn()) return null;
  return FOLGE_AUFGABEN_KETTE;
}
const FOLGE_AUFGABEN_KETTE = Object.freeze({
  id: (k) => folgeDossierTeil(k),
  pflicht: (k) => (folgeKontextFehler(k) ? "ohne_ablauf" : null),
  titel: Object.freeze({}),
});

/** L'étape d'avant est-elle faite ? Sa tâche au statut erledigt | geprueft. Étape 1 : vrai. Lecture en
 *  échec : null (non lu = bloquant, piège ③). `todos` peut être fourni (bancs, appelant qui vient de lire). */
export async function folgeVorgaengerLesen(kette, schritt, { todos = null } = {}) {
  const nr = Number(schritt && schritt.nr) || 0;
  if (nr <= 1) return true;
  let liste = todos;
  if (!Array.isArray(liste)) {
    try {
      const { todoRepository } = await import("../todo/repository.js");
      const u = await todoRepository.uebersicht();
      liste = u && Array.isArray(u.todos) ? u.todos : null;
    } catch { liste = null; }
  }
  if (!Array.isArray(liste)) return null;
  const t = liste.find((x) => x && x.id === folgeAufgabeId(kette.id, nr - 1)) || null;
  return aufgabeFertig(t);
}

let bancEmpfaenger = null;
/** Bancs : poser la résolution du porteur (fn(funktion_id, datum) → réponse serveur), sinon la RPC. */
export function _bancEmpfaengerSetzen(fn) { bancEmpfaenger = typeof fn === "function" ? fn : null; }

/** La réponse du serveur : qui porte `funktion` le `datum` (tagesbericht_ablauf_empfaenger, règle de D1 côté serveur). */
export async function empfaengerLesen(funktion, datum) {
  if (bancEmpfaenger) return bancEmpfaenger(funktion, datum);
  const { ablaufRepository } = await import("./ablaufRepository.js");
  return ablaufRepository.empfaenger({ funktion, datum });
}

let bancProfil = null;
/** Bancs : poser la lecture « le profil a-t-il un membre » (fn(profil) → réponse serveur), sinon la RPC. */
export function _bancProfilSetzen(fn) { bancProfil = typeof fn === "function" ? fn : null; }

/** PROFIL lot 1 : la réponse du serveur (netz_profil_empfang) — un nombre de membres actifs, jamais un nom. */
export async function profilEmpfangLesen(profil) {
  if (bancProfil) return bancProfil(profil);
  const { ablaufRepository } = await import("./ablaufRepository.js");
  return ablaufRepository.profilEmpfang({ profil });
}

/**
 * L'EXÉCUTANT d'une étape (moteur, après le oui) : la tâche chez la personne qui porte la fonction aujourd'hui.
 * Une tâche déjà posée (relais par geste, rejeu) n'est JAMAIS réécrite : son porteur a pu avancer.
 * → { ok, ergebnis } | { ok: false, fehler: { code } }   (code : nicht_besetzt | empfaenger_ungelesen ; mehrdeutig = garde client, le serveur rend 0 ou 1 porteur)
 */
export async function folgeAusfuehren(kette, code, { person = null, drole = null, heute = null } = {}) {
  const nr = Number(String(code).replace(/^folge_/, "")) || 0;
  const tag = heute || berlinTag(new Date());
  const { todoRepository } = await import("../todo/repository.js");
  const u = await todoRepository.uebersicht();
  const todos = u && Array.isArray(u.todos) ? u.todos : [];
  const id = folgeAufgabeId(kette.id, nr);
  const da = todos.find((t) => t && t.id === id) || null;
  if (da) return { ok: true, ergebnis: { tor: "todoRepository.todoSpeichern", aufgabe: id, schonDa: true, von: person } };
  const s = (kette.kontext.folge.schritte || []).find((x) => x && x.nr === nr);
  if (!s) return { ok: false, fehler: { code: "unbekannt" } };
  const e = schrittMitProfil(s)   // PROFIL lot 1 : étape à profil → la tâche du profil (ou de la Leitung s'il est vide) ; sinon la règle d'hier
    ? profilEmpfaengerAus(await profilEmpfangLesen(s.profil), s.profil)
    : empfaengerAus(await empfaengerLesen(s.funktion_id, tag));
  if (e.refus) return { ok: false, fehler: { code: e.refus.code, text: e.refus.text } };
  let akteurRolle = drole;
  if (!akteurRolle) { try { const { verlaufAkteur } = await import("../../lib/verlauf.js"); const a = verlaufAkteur(); akteurRolle = a && a.drole ? a.drole : null; } catch { akteurRolle = null; } }
  const entwurf = folgeAufgabeEntwurf({ kette, nr, empfaengerId: e.id, von: person, drole: akteurRolle, heute: tag,
    vorgaengerId: nr > 1 ? folgeAufgabeId(kette.id, nr - 1) : null, ...(e.rolle ? { rolle: e.rolle } : {}) });
  const t = await todoRepository.todoSpeichern(entwurf);
  return { ok: !!(t && t.id), ergebnis: { tor: "todoRepository.todoSpeichern", aufgabe: (t && t.id) || id, von: person } };
}
