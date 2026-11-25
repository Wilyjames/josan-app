// ============================================================
//  TAGESBERICHT · G1 — AUFTRAG (commandement de la Geschäftsführung à une FONCTION), règles PURES.
//  Concept TB.2 v7 §4 G ; axe T6 §2.1–2.2 ; serveur 20261125260000_tagesbericht_auftrag.sql.
//
//  LA FORME : un Auftrag EST un objet todo existant de state:koordination.todos — écrit par la porte
//  existante (koordinationRepository.todoSpeichern), avec les champs qui existent déjà :
//    id = l'id de l'Auftrag (« tba-… »), titel, beschreibung, besitzerRolle = l'Abteilung de la fonction,
//    deadline = la Frist, status « offen », quelle « zugewiesen », zugewiesenVon / gesetztVon = le profil
//    de la leitung, refTabelle « tagesbericht_auftraege », refId = l'id.
//  Aucun champ neuf dans le todo (la liste blanche de koordination/repository.js ne bouge pas) : l'adresse
//  « fonction », la Frist jugée au serveur et le journal de réception (empfang) vivent dans les tables du
//  module, reliées par l'id. « Übernehmen » = la quittance au serveur PUIS le patch du todo
//  ({ besitzerId, besitzerName, status « in_arbeit » }) — le même geste que « Für meine Abteilung übernehmen ».
//
//  Rien ici n'écrit ; rien ne lit le réseau. Aucun lien paie.
// ============================================================
import { KOORD_ROLLEN, todoFehler } from "../koordination/logic.js";
import { DROLE_LABEL } from "../../lib/roles.js";

/** Délai avant que les remplaçants voient un Auftrag non quittancé (= tagesbericht_auftrag_quittung_stunden(), banc). */
export const QUITTUNG_STUNDEN = 4;
/** Le lien du todo vers le module (refTabelle). */
export const AUFTRAG_REF = "tagesbericht_auftraege";
/** La forme d'un id d'Auftrag (= check de la table). */
export const AUFTRAG_ID_MUSTER = /^tba-[a-z0-9-]{8,60}$/;
/** Une Frist au plus un an plus loin (serveur : 366 jours). */
export const FRIST_MAX_TAGE = 366;

const clean = (v) => (v == null ? "" : String(v).trim());

/** Un id neuf, frappé quand le formulaire s'ouvre (double tap = un seul Auftrag, comme clientRequestId). */
export function neueAuftragId(zufall = null) {
  let z = clean(zufall);
  if (!z) {
    try { z = globalThis.crypto && typeof globalThis.crypto.randomUUID === "function" ? globalThis.crypto.randomUUID() : ""; } catch { z = ""; }
  }
  if (!z) z = Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 12);
  const id = ("tba-" + z.toLowerCase().replace(/[^a-z0-9-]/g, "")).slice(0, 64);
  return AUFTRAG_ID_MUSTER.test(id) ? id : "tba-" + Date.now().toString(36).padStart(8, "0");
}

/** Les Abteilungen proposées (KOORD_ROLLEN, avec leur libellé). */
export function abteilungOptionen() {
  return KOORD_ROLLEN.map((r) => ({ value: r, label: DROLE_LABEL[r] || r }));
}
export const abteilungLabel = (r) => (r ? DROLE_LABEL[r] || r : "");

/** « JJJJ-MM-TT » + « HH:MM » (heure locale du navigateur) → ISO, ou null. */
export function fristAus(datum, zeit) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(clean(datum)) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(clean(zeit))) return null;
  const d = new Date(`${clean(datum)}T${clean(zeit)}:00`);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

/** Les refus du formulaire, les mêmes mots que le serveur ; null = envoyable. */
export function auftragFehler({ titel, funktionId, rolle, frist } = {}, jetzt = Date.now()) {
  if (!clean(titel)) return "Titel ist Pflicht";
  if (!clean(funktionId)) return "Funktion wählen";
  if (!clean(rolle)) return "Funktion ohne Abteilung — bitte zuerst eine Abteilung zuordnen";
  if (!KOORD_ROLLEN.includes(clean(rolle))) return "Unbekannte Rolle";
  if (!clean(frist)) return "Frist fehlt — ein Auftrag braucht eine Frist";
  const t = new Date(frist).getTime();
  if (Number.isNaN(t)) return "Bitte Datum wählen.";
  if (t <= jetzt) return "Frist liegt in der Vergangenheit";
  if (t > jetzt + FRIST_MAX_TAGE * 86_400_000) return "Frist zu weit (höchstens ein Jahr)";
  return null;
}

/** Le todo d'un Auftrag : l'objet todo EXISTANT, sans champ neuf. Jette le motif de `todoFehler`. */
export function auftragTodo({ id, titel, beschreibung = "", rolle, frist, vonDrole = null, funktionName = "" } = {}) {
  if (!AUFTRAG_ID_MUSTER.test(clean(id))) throw new Error("Auftrag-ID ungültig");
  const von = clean(vonDrole) || null;
  const zeile = "Auftrag an Funktion" + (clean(funktionName) ? " · " + clean(funktionName) : "");
  const todo = {
    id: clean(id),
    titel: clean(titel),
    beschreibung: [clean(beschreibung), zeile].filter(Boolean).join("\n\n"),
    besitzerRolle: clean(rolle),
    prioritaet: "wichtig",
    status: "offen",
    quelle: "zugewiesen",
    zugewiesenVon: von,
    gesetztVon: von,
    deadline: frist || null,
    refTabelle: AUFTRAG_REF,
    refId: clean(id),
  };
  const f = todoFehler(todo);
  if (f) throw new Error(f);
  return todo;
}

/** « Übernehmen » : le patch du todo (porteur + in_arbeit). Refuse ce que la porte refuserait. */
export function uebernahmePatch(todo, { kontoId, name = "" } = {}) {
  const t = todo || {};
  if (!clean(t.id)) throw new Error("Aufgabe nicht gefunden");
  if (clean(t.besitzerId) && clean(t.besitzerId) !== clean(kontoId)) throw new Error("Schon übernommen");
  if (!["offen", "zugewiesen", "in_arbeit"].includes(t.status)) throw new Error("Nicht mehr offen");
  if (!clean(kontoId)) throw new Error("Kein Konto");
  return { id: t.id, besitzerId: clean(kontoId), besitzerName: clean(name) || null, status: "in_arbeit" };
}

const ERLEDIGT = ["erledigt", "geprueft"];
const WEG = ["storniert", "verworfen"];

/**
 * L'état d'un Auftrag, lu du serveur (empfang, ohne_quittung, frist) ET de son todo (statut).
 * → "erledigt" | "zurueckgezogen" | "ueberfaellig" | "uebernommen" | "ohne_quittung" | "offen"
 */
export function auftragZustand(a, todo, jetzt = Date.now()) {
  const s = todo && todo.status;
  if (ERLEDIGT.includes(s)) return "erledigt";
  if (WEG.includes(s)) return "zurueckgezogen";
  const frist = a && a.frist ? new Date(a.frist).getTime() : NaN;
  if (!Number.isNaN(frist) && frist < jetzt) return "ueberfaellig";
  if (a && a.empfang) return "uebernommen";
  if (a && a.ohne_quittung) return "ohne_quittung";
  return "offen";
}
export const ZUSTAND_TEXT = Object.freeze({
  offen: "Offen", ohne_quittung: "Ohne Quittung", uebernommen: "Übernommen", ueberfaellig: "Überfällig",
  erledigt: "Erledigt", zurueckgezogen: "Zurückgezogen",
});

/** Les Aufträge (serveur) joints à leurs todos (par id), avec l'état ; les todos inconnus restent null. */
export function auftraegeMitAufgaben(auftraege, todos, jetzt = Date.now()) {
  const nachId = new Map((Array.isArray(todos) ? todos : []).filter((t) => t && t.id).map((t) => [t.id, t]));
  return (Array.isArray(auftraege) ? auftraege : []).map((a) => {
    const todo = nachId.get(a.id) || null;
    return { ...a, todo, titel: todo ? clean(todo.titel) : "", zustand: auftragZustand(a, todo, jetzt) };
  });
}

/** Ce que voit une personne de bureau : sans les Aufträge faits ou retirés. */
export function offeneFuerMich(liste) {
  return (Array.isArray(liste) ? liste : []).filter((a) => a && a.zustand !== "erledigt" && a.zustand !== "zurueckgezogen");
}

/** La tuile de la leitung : par fonction, offen / ohne Quittung / überfällig / übernommen (jamais par personne). */
export function auftragUebersicht(liste) {
  const m = new Map();
  for (const a of Array.isArray(liste) ? liste : []) {
    if (!a) continue;
    const k = a.funktion_id;
    if (!m.has(k)) m.set(k, { funktion_id: k, funktion: a.funktion || k, offen: 0, ohne_quittung: 0, ueberfaellig: 0, uebernommen: 0 });
    const z = m.get(k);
    if (a.zustand === "offen") z.offen += 1;
    else if (a.zustand === "ohne_quittung") z.ohne_quittung += 1;
    else if (a.zustand === "ueberfaellig") z.ueberfaellig += 1;
    else if (a.zustand === "uebernommen") z.uebernommen += 1;
  }
  return [...m.values()].sort((a, b) => String(a.funktion).localeCompare(String(b.funktion), "de"));
}

/** « 26.11.2026, 14:00 » (heure locale). */
export function fristText(frist) {
  const d = frist ? new Date(frist) : null;
  if (!d || Number.isNaN(d.getTime())) return "—";
  const zwei = (n) => String(n).padStart(2, "0");
  return `${zwei(d.getDate())}.${zwei(d.getMonth() + 1)}.${d.getFullYear()}, ${zwei(d.getHours())}:${zwei(d.getMinutes())}`;
}
