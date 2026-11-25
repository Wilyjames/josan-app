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
const fehlerText = (e, standard) => (e && typeof e.message === "string" && e.message.trim() ? e.message.trim() : standard);

/** Les Aufträge d'un jour, joints aux todos. → { datum, quittung_stunden, auftraege, abteilungen } | { fehler, code } */
export async function auftraegeLaden({ datum = null, jetzt = Date.now() } = {}) {
  const r = await repo.auftraegeLesen({ datum });
  if (istFehler(r)) return r;
  let todos = [];
  try { todos = await (await koord()).lesen(); } catch { todos = []; }
  return { ...r, auftraege: auftraegeMitAufgaben(r.auftraege, todos, jetzt) };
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
