// 23.12.2026 — les sept réponses d'une suppression à moitié faite (INFO-STANDARD : was, wen, seit wann, warum, Folge, was tun
//  und wer, woher). PUR : tout vient du constat (lib/loeschReste.js). Une réponse absente se dit, jamais une case vide.
import { tt } from "../i18n.js";
import { klartextBreit } from "./klartextBreit.js";

const mz = (n, eins, viele) => `${n} ${tt(n === 1 ? eins : viele)}`;
const FOLGE = {
  positionen: ["In dieser Planwoche können Chats und Stunden in der falschen Zeile stehen", "Chats oder Stunden der Zeilen darunter können in der falschen Zeile stehen. Ohne Entscheidung lässt sich in dieser Planwoche nichts löschen."],
  reste: ["Teile von ihr stehen noch in Listen und Summen", "Was noch da ist, zählt weiter in Listen und Summen mit, obwohl die Baustelle nicht mehr geplant ist."],
  stuecke: ["Ihr fehlen vielleicht Chats oder Dateien", "Die Baustelle steht noch in der Planung, aber Chats oder Dateien von ihr können schon fehlen."],
  name: ["Die App weiß nicht, welche Baustelle gemeint war", "Der Name wurde damals nicht mitgespeichert. Die App kann nicht nachsehen, was noch da ist."],
};
const RAT = {
  positionen: "Erst die Zeilen dieser Planwoche ansehen: stimmen Stunden und Chats, dann „Behalten“.",
  reste: "„Fertig löschen“ zeigt zuerst, was noch gelöscht wird. „Behalten“ lässt alles, wie es ist.",
  stuecke: "Soll sie weg, in der Einsatzplanung neu löschen. Soll sie bleiben, „Behalten“.",
  name: "„Behalten“ schließt die Zeile, es wird nichts gelöscht.",
};

/** Le motif noté au journal, sans code du serveur : « 42501 … » n'aide personne. */
const grundText = (roh) => klartextBreit(tt(String(roh || "").replace(/^\s*[0-9A-Z]{5}\b[\s:·-]*/, ""))).trim() || tt("Der Server hat das Löschen abgelehnt.");

export function loeschRestAntworten({ eintrag = {}, lage = {}, warum = "stuecke", geprueftAm = null } = {}, zeit = String) {
  const name = (eintrag.ziele || []).join(", ") || tt("Name nicht gespeichert");
  const [kurz, lang] = FOLGE[warum] || FOLGE.stuecke;
  const wo = [lage.kaesten ? `${mz(lage.kaesten, "Zeile in der Planung", "Zeilen in der Planung")}${(lage.wochen || []).length ? ` (${lage.wochen.slice(0, 2).join(", ")}${lage.wochen.length > 2 ? `, ${tt("und")} ${lage.wochen.length - 2} ${tt("weitere")}` : ""})` : ""}` : "",
    lage.tabellen === "steht" ? tt("Einträge in den Tabellen") : "", !lage.kaesten && lage.dateien ? mz(lage.dateien, "Datei", "Dateien") : "",
    !lage.kaesten && (lage.speicher || []).length ? mz(lage.speicher.length, "Liste nennt sie noch", "Listen nennen sie noch") : ""].filter(Boolean);
  const grund = Object.values(eintrag.fehler || {}).map((f) => f && f.grund).filter(Boolean)[0];
  return {
    name, rat: tt(RAT[warum] || RAT.stuecke), was: `${name}: ${tt("Löschen wurde nicht fertig")}`, seit: eintrag.begonnenAm ? zeit(eintrag.begonnenAm) : tt("Zeit nicht gespeichert"), folgeKurz: tt(kurz), folge: tt(lang),
    zeilen: [
      [tt("Noch da"), wo.length ? wo.join(" · ") : tt("nichts gefunden")],
      [tt("Begonnen"), `${eintrag.begonnenAm ? zeit(eintrag.begonnenAm) : tt("Zeit nicht gespeichert")} · ${eintrag.wer || tt("Name nicht gespeichert")}`],
      [tt("Warum"), grund ? grundText(grund) : tt("Verbindung oder Fenster ging zu, bevor alles gelöscht war.")],
      [tt("Folge"), tt(lang)],
      [tt("Was tun"), `${tt(RAT[warum] || RAT.stuecke)} ${tt("Dran: Administrator.")}`],
      [tt("Woher"), `${tt("aus dem Löschprotokoll")}${geprueftAm ? `, ${tt("nachgesehen")} ${zeit(geprueftAm)}` : ""}`],
    ],
  };
}

/** L'aperçu de « Fertig löschen » en mots simples : ce qui part encore, compté. */
export function loeschRestVorschauText(v) {
  const z = (v && v.zweige) || {}, dran = new Set((v && v.nurZweige) || []), chat = z.chat || {}, tab = z.tabellen || {};
  const zeilen = [
    dran.has("chat") && chat.leeren ? mz(chat.leeren, "Chat-Verlauf", "Chat-Verläufe") : "",
    dran.has("dateien") && z.dateien ? mz(z.dateien, "Datei", "Dateien") : "",
    dran.has("speicher") && ((v && v.reste) || []).length ? mz(v.reste.length, "Liste, in der sie noch steht", "Listen, in denen sie noch steht") : "",
    dran.has("glocke") && (z.glocke || {}).zurueckziehen ? mz(z.glocke.zurueckziehen, "Benachrichtigung", "Benachrichtigungen") : "",
    dran.has("tabellen") ? (tab.gelesen && !tab.verweigert ? (tab.zeilen ? mz(tab.zeilen, "Eintrag in den Tabellen", "Einträge in den Tabellen") : "") : tt("Einträge in den Tabellen: nicht gelesen")) : "",
  ].filter(Boolean);
  return zeilen.length ? zeilen.map((x) => `· ${x}`).join("\n") : tt("Es ist nichts mehr übrig. Nur der Vorgang wird geschlossen.");
}
