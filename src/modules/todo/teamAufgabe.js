// ============================================================
//  07.11.2026 · TEAM-CHAT PHASE 2 · T2-n — UNE AUFGABE ATTRIBUÉE DANS TEAM
//  EST UNE AUFGABE DU MODULE (le propriétaire, v22 ; Abteilungen, v23).
//
//  · LA PORTE RESTE `todoFehler` (koordination/logic.js) : ce fichier ne fait
//    que BÂTIR la tâche ; tout refus (titre vide, rôle inconnu, date
//    illisible) sort de la porte du module, avec son motif.
//  · LE DROIT : seuls les rôles qui ont `todosall` (roles.js DISPO_ALLOW,
//    ou les vues effectives que l'appelant passe) créent une Aufgabe du
//    module. Sans ce droit — ou sans destinataire — elle reste dans le chat.
//  · LES DESTINATAIRES : une personne de la Dispo (porteur nommé,
//    `zugewiesen`), une Abteilung (`besitzerRolle` seule, `offen`, jusqu'à
//    « Für meine Abteilung übernehmen » → porteur + `in_arbeit`). Un
//    Mitarbeiter de chantier (`ma:<id>`) : seulement dans le chat pour
//    l'instant (voir `besitzer`), la carte MA est prête (`maKarte`).
//  · UNE SEULE SOURCE DE STATUT : la carte du chat ne stocke pas de statut,
//    elle LIT la tâche du module par (`refTabelle` = team_nachrichten,
//    `refId` = id du message).
//  · LE MITARBEITER NE LIT JAMAIS « AUFGABE » (v23) : `maKarte`.
//  Pur : aucune écriture ici — le dépôt (koordinationRepository.todoSpeichern)
//  écrit, et l'UI (B.dispo) appelle.
// ============================================================
import { clean } from "../../lib/format.js";
import { DISPO_ALLOW, DROLE_LABEL } from "../../lib/roles.js";
import { todoFehler, statusInfo, TODO_PRIO } from "../koordination/logic.js";

export const TEAM_AUFGABE_REF = "team_nachrichten";

/** Les Abteilungen de la Dispo proposées par « Zuweisen » (v23, CHAT_ABTEILUNGEN) —
 *  chacune est un rôle du module (KOORD_ROLLEN), sinon `todoFehler` la refuse. */
export const TEAM_ABTEILUNGEN = Object.freeze(["einsatzleiter", "lohn", "kraftstoff", "material", "fuhrpark", "verwaltung", "lnb", "unterkunft"]);

const OFFEN = ["offen", "zugewiesen", "in_arbeit", "blockiert", "unzureichend"];
const FERTIG = ["erledigt", "geprueft"];

/** `ansichten` = les vues du profil (DISPO_ALLOW[drole] ou les vues effectives). */
export function darfTeamAufgabeAnlegen(ansichten) {
  return Array.isArray(ansichten) && ansichten.includes("todosall");
}

/** Raccourci : les vues statiques d'un drole. */
export const darfTeamAufgabeAnlegenFuer = (drole) => darfTeamAufgabeAnlegen(DISPO_ALLOW[clean(drole)]);

function besitzer(an) {
  const a = an || {};
  if (a.person && clean(a.person.kontoId)) {
    return { besitzerRolle: clean(a.person.drole) || null, besitzerId: clean(a.person.kontoId), besitzerName: clean(a.person.name) || null, status: "zugewiesen" };
  }
  // Mitarbeiter de chantier (`ma:<id>`) : PAS d'Aufgabe du module tant que
  // « Erledigt melden » depuis l'Handy n'a pas de chemin serveur (écrire
  // state:koordination sous une session MA = un droit qui bouge, C.aud-droits).
  // Sans `besitzerRolle`, `darfAufgabeMelden` laisserait n'importe quel rôle
  // la déclarer faite : on ne pose pas une tâche que son porteur ne peut pas clore.
  if (a.ma && clean(a.ma.id)) return { nurImChat: "An Mitarbeiter vorerst nur im Chat" };
  if (clean(a.abteilung)) return { besitzerRolle: clean(a.abteilung), status: "offen" };
  return null;
}

/** La tâche du module pour un message « Aufgabe » de Team, ou la raison pour
 *  laquelle elle reste dans le chat. Jette le motif de `todoFehler`. */
export function teamAufgabeAusNachricht(m, { an = null, ansichten = null, vonDrole = null, vonName = "", kanalName = "" } = {}) {
  if (!m || !clean(m.id)) throw new Error("Keine Nachricht");
  const b = besitzer(an);
  if (!b) return { todo: null, nurImChat: true, grund: "Ohne Zuweisung nur im Chat" };
  if (b.nurImChat) return { todo: null, nurImChat: true, grund: b.nurImChat };
  if (!darfTeamAufgabeAnlegen(ansichten)) return { todo: null, nurImChat: true, grund: "Ohne Recht « Alle Aufgaben » nur im Chat" };
  const titel = clean(m.titel) || clean(m.text);
  const notiz = clean(m.text) && clean(m.text) !== titel ? clean(m.text) : "";
  const faellig = m.faellig ? new Date(m.faellig) : null;
  const todo = {
    titel,
    beschreibung: [notiz, "Aus Team" + (clean(kanalName) ? " · " + clean(kanalName) : "") + (clean(vonName) ? " · von " + clean(vonName) : "")].filter(Boolean).join("\n\n"),
    ...(b.besitzerRolle ? { besitzerRolle: b.besitzerRolle } : {}),
    ...(b.besitzerId ? { besitzerId: b.besitzerId } : {}),
    ...(b.besitzerName ? { besitzerName: b.besitzerName } : {}),
    prioritaet: TODO_PRIO.includes(m.prioritaet) ? m.prioritaet : "wichtig",
    status: b.status,
    quelle: "zugewiesen",
    zugewiesenVon: clean(vonDrole) || null,
    gesetztVon: clean(vonDrole) || null,   // REV-TODO 5 : un PROFIL (aufgabePoseur → cloche « erledigt », droit de prüfen), jamais un nom ; le nom va dans la description
    deadline: faellig && !Number.isNaN(faellig.getTime()) ? faellig.toISOString() : (m.faellig ? String(m.faellig) : null),
    refTabelle: TEAM_AUFGABE_REF,
    refId: clean(m.id),
    clientRequestId: "team-aufg-" + clean(m.id),
  };
  const fehler = todoFehler(todo);
  if (fehler) throw new Error(fehler);
  return { todo, nurImChat: false, grund: null };
}

/** « Für meine Abteilung übernehmen » : le patch à poser par todoSpeichern. */
export function fuerAbteilungUebernehmen(t, { kontoId, name = "", drole } = {}) {
  if (!t || !clean(t.besitzerRolle) || clean(t.besitzerRolle) !== clean(drole)) throw new Error("Nur die Abteilung kann übernehmen");
  if (clean(t.besitzerId)) throw new Error("Schon übernommen");
  if (!["offen", "zugewiesen"].includes(t.status)) throw new Error("Nicht mehr offen");
  if (!clean(kontoId)) throw new Error("Kein Konto");
  return { besitzerId: clean(kontoId), besitzerName: clean(name) || null, status: "in_arbeit" };
}

/** La carte du chat (côté Dispo) : le statut LU dans le module, jamais copié. */
export function teamAufgabeKarte(todos, nachrichtId) {
  const id = clean(nachrichtId);
  const t = id && Array.isArray(todos) ? todos.find((x) => x && x.refTabelle === TEAM_AUFGABE_REF && clean(x.refId) === id) : null;
  if (!t) return null;
  const s = statusInfo(t.status) || { label: String(t.status || ""), farbe: "grau" };
  return { aufgabeId: t.id, status: t.status, label: s.label, farbe: s.farbe, fertig: FERTIG.includes(t.status), text: "In Aufgaben · " + t.id };
}

/** La carte du Mitarbeiter (chat, Für dich) : JAMAIS le mot « Aufgabe ». */
export function maKarte(t, { kanalName = "" } = {}) {
  const x = t || {};
  const offen = OFFEN.includes(x.status);
  const stand = x.status === "unzureichend" ? "Bitte nachbessern"
    : FERTIG.includes(x.status) ? (x.status === "geprueft" ? "Erledigt · geprüft" : "Erledigt gemeldet")
    : ["storniert", "verworfen"].includes(x.status) ? "Zurückgezogen"
    : "Offen";
  const von = clean(DROLE_LABEL[clean(x.gesetztVon)] || x.gesetztVon);
  return {
    kopf: "Bitte erledigen",
    titel: clean(x.titel),
    von: von ? "Von " + von + (clean(kanalName) ? " · " + clean(kanalName) : "") : (clean(kanalName) || ""),
    stand,
    knopf: offen ? "Erledigt melden" : null,
  };
}

// ------------------------------------------------------------
//  MOD-TODO 10 (11.11.2026) — « ÜBERNEHMEN » RELIT AVANT D'ÉCRIRE.
//
//  L'écran jugeait « encore libre » sur la liste qu'il avait en mémoire, puis
//  renvoyait cette copie entière à la porte. Deux collègues de la même
//  Abteilung, deux téléphones : le second lisait « Übernommen », et son nom
//  REMPLAÇAIT celui du premier sans que personne l'apprenne — avec, au
//  passage, les champs de sa copie périmée par-dessus ceux du magasin.
//  Le geste relit donc le magasin (`lesen`), juge sur la tâche FRAÎCHE
//  (`fuerAbteilungUebernehmen` : « Schon übernommen », « Nicht mehr offen »)
//  et n'écrit que si elle est encore à prendre. Toujours pur : la lecture et
//  l'écriture sont celles que l'appelant lui donne.
// ------------------------------------------------------------
export async function abteilungsUebernahme({ id, ich = {}, lesen, speichern }) {
  const todos = await lesen();
  const frisch = (Array.isArray(todos) ? todos : []).find((x) => x && x.id === id);
  if (!frisch) throw new Error("Aufgabe nicht gefunden");
  const patch = fuerAbteilungUebernehmen(frisch, ich);
  return speichern({ ...frisch, ...patch });
}
