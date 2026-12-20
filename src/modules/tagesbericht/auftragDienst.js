// ============================================================
//  TAGESBERICHT · G1 — LE GESTE D'UN AUFTRAG, en deux temps (serveur du module, PUIS le todo existant).
//  · senden : ① tagesbericht_auftrag_anlegen (le serveur juge : leitung, porte e18_01 scharf, fonction,
//    Abteilung, Frist, besetzt) ; ② le todo du MÊME id par la porte existante des todos
//    (koordinationRepository.todoSpeichern) — sauf s'il existe déjà (rejeu : rien de double).
//  · quittieren : ① tagesbericht_auftrag_uebernehmen (une quittance par Auftrag ; PT409 « Schon übernommen », rendu sous KONFLIKT_CODE) ;
//    ② le todo RELU puis patché { besitzerId, besitzerName, status « in_arbeit » } (comme
//    abteilungsUebernahme : on juge sur la tâche fraîche).
//  · laden : les Aufträge du serveur joints à leurs todos (titre, statut) — l'état vient des deux.
//  Ne lève jamais : la donnée, ou { fehler, code } (et `schritt` : "server" | "aufgabe" quand le second temps
//  a manqué — l'Auftrag existe, le todo est à reprendre par « Erneut versuchen », même id, sans double).
//  Aucun lien paie.
// ============================================================
import { tagesberichtRepository as repo, istFehler } from "./repository.js";
import { auftragTodo, auftraegeMitAufgaben, uebernahmePatch } from "./auftrag.js";
import { berlinTagPlus, heuteIso } from "../../lib/dates.js"; import { fehlerKlartext } from "../../lib/fehlerKlartext.js";   // N1 (13.12)

/** N1 (13.12) : la fenêtre que le serveur accepte (tagesbericht_auftraege_lesen : 60 jours en arrière, 7 en avant, jour de
 *  Berlin). Hors de cette fenêtre, la lecture ne part pas (22023 évité, compteur client_fehler du 01.12). */
export const AUFTRAG_FENSTER = Object.freeze({ zurueck: 60, voraus: 7 });
export function auftragDatumImFenster(datum, heute = heuteIso()) {
  if (!datum) return true;
  const von = berlinTagPlus(heute, -AUFTRAG_FENSTER.zurueck), bis = berlinTagPlus(heute, AUFTRAG_FENSTER.voraus);
  if (!von || !bis || !/^\d{4}-\d{2}-\d{2}$/.test(String(datum))) return true;   // jour illisible : le serveur juge
  return datum >= von && datum <= bis;
}

let bancKoord = null;
/** Bancs : poser un magasin des todos simulé ({ lesen() → todos, speichern(t) → todo, akteur() → { drole, name, kontoId } }). */
export function _bancKoordSetzen(k) { bancKoord = k || null; }

async function koord() {
  if (bancKoord) return bancKoord;
  const [{ koordinationRepository }, verlauf, storage] = await Promise.all([
    import("../koordination/repository.js"), import("../../lib/verlauf.js"), import("../../lib/storage.js")]);
  return {
    async lesen() { const u = await koordinationRepository.uebersicht(); return (u && u.todos) || []; },
    speichern: (t) => koordinationRepository.todoSpeichern(t),
    akteur() {
      const a = (typeof verlauf.verlaufAkteur === "function" && verlauf.verlaufAkteur()) || {};
      let kontoId = "";
      try { kontoId = storage.kontoAktuell() || ""; } catch { kontoId = ""; }
      return { drole: a.drole || null, name: a.name || "", kontoId };
    },
  };
}
const fehlerText = (e, standard) => (e && typeof e.message === "string" && e.message.trim() ? fehlerKlartext(e.message.trim()) : standard);   // N1 : jamais le texte technique brut

/** Les Aufträge d'un jour, joints aux todos. → { datum, quittung_stunden, auftraege, abteilungen, aufgabenGelesen }
 *  | { datum, auftraege: [], ausserhalb: true } (jour hors de la fenêtre du serveur : aucune lecture) | { fehler, code }.
 *  N1 (13.12) : si les todos ne se lisent pas, `aufgabenGelesen: false` — l'état (erledigt, in Arbeit) n'est alors pas sûr,
 *  et l'écran le dit au lieu de montrer un état deviné. */
export async function auftraegeLaden({ datum = null, jetzt = Date.now(), heute = heuteIso() } = {}) {
  if (!auftragDatumImFenster(datum, heute)) return { datum, quittung_stunden: null, auftraege: [], ausserhalb: true, aufgabenGelesen: true };
  const r = await repo.auftraegeLesen({ datum });
  if (istFehler(r)) return r;
  let todos = [];
  let aufgabenGelesen = true;
  try { todos = await (await koord()).lesen(); } catch { todos = []; aufgabenGelesen = false; }
  return { ...r, auftraege: auftraegeMitAufgaben(r.auftraege, todos, jetzt), aufgabenGelesen };
}

/** La leitung envoie un Auftrag. → { auftrag, todo } | { fehler, code, schritt } */
export async function auftragSenden({ id, titel, beschreibung = "", funktion, funktionName = "", frist } = {}) {
  const a = await repo.auftragAnlegen({ id, funktion, frist });
  if (istFehler(a)) return { ...a, schritt: "server" };
  try {
    const k = await koord();
    const da = (await k.lesen()).find((t) => t && t.id === a.id);
    if (da) return { auftrag: a, todo: da };
    const todo = auftragTodo({ id: a.id, titel, beschreibung, rolle: a.rolle, frist: a.frist, vonDrole: k.akteur().drole, funktionName });
    return { auftrag: a, todo: await k.speichern(todo) };
  } catch (e) {
    return { fehler: fehlerText(e, "Aufgabe nicht angelegt — bitte erneut versuchen."), code: null, schritt: "aufgabe", auftrag: a };
  }
}

/** « Übernehmen ». → { auftrag, todo } | { fehler, code, schritt } */
export async function auftragQuittieren({ id } = {}) {
  const a = await repo.auftragUebernehmen({ id });
  if (istFehler(a)) return { ...a, schritt: "server" };
  try {
    const k = await koord();
    const frisch = (await k.lesen()).find((t) => t && t.id === id);
    if (!frisch) throw new Error("Aufgabe nicht gefunden");
    const ich = k.akteur();
    if (frisch.besitzerId && frisch.besitzerId === ich.kontoId && frisch.status === "in_arbeit") return { auftrag: a, todo: frisch };
    return { auftrag: a, todo: await k.speichern(uebernahmePatch(frisch, { kontoId: ich.kontoId, name: ich.name })) };
  } catch (e) {
    return { fehler: fehlerText(e, "Aufgabe nicht aktualisiert — bitte erneut versuchen."), code: null, schritt: "aufgabe", auftrag: a };
  }
}

/** L'Abteilung d'une fonction (leitung). → { funktion_id, rolle } | { fehler, code } */
export function abteilungSetzen({ funktion, rolle }) {
  return repo.auftragAbteilungSetzen({ funktion, rolle });
}
