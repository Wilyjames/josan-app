// ============================================================
//  C2-PS-INTERIEURS-3 · 22.12.2026 — LES CONTENUS D'AUJOURD'HUI de chaque bâtiment (clé planspiel:innen_modell_1222). PUR. Ordre de COORD2, 22.12 :
//  « les intérieurs montrent l'app d'aujourd'hui : signaux de signalPlan.js, Abläufe du Katalog 1217 ». Les intérieurs lisaient déjà le Katalog,
//  mais les Abläufe du Mitarbeiter, du serveur et une partie de ceux de l'Einsatzleitung n'avaient aucune pièce, et chaque lieu montrait ses
//  signaux sous leurs noms d'avant. Ici : chaque Ablauf et chaque signal du jour a son lieu et sa pièce ; un signal d'avant prend son nom du jour
//  (signalPlan.js#neuVon) et garde son compte. Rien n'est retiré. La Lohnabrechnung reste dehors (elle n'a pas de bâtiment dans la ville).
// ============================================================
import KATALOG from "../../ablaeufeKatalog1217.gen.json";
import { neuVon, SIGNALE, signalVon } from "../../../../signale1216/signalPlan.js";
import { liste, txt } from "../_innen.js";

/** Le métier → son lieu ; « profil:x » = la maison d'un profil. */
const PROFIL_LIEU = Object.freeze({ mitarbeiter: "mitarbeiter", einsatzleiter: "profil:einsatzleiter", fuhrpark: "fuhrpark", unterkunft: "unterkunft", fahrgemeinschaft: "fahrgemeinschaft", kraftstoff: "kraftstoff", material: "material",
  verwaltung: "verwaltung", qm: "qm", lnb: "berichte", projektmanager: "profil:projektmanager", statistiker: "profil:statistiker", teamleiter: "profil:teamleiter", chefin: "profil:chefin", master: "profil:master" });
/** Ce que le serveur fait seul, rangé par matière. */
const BEREICH_LIEU = Object.freeze({ plan: "wochenplan", ln: "berichte", geld: "finanzen", komm: "kommunikation", netz: "zwilling", verw: "verwaltung", notation: "qm", terrain: "baustelle", projekte: "projekte" });
const SACHE = [[/kraftstoff|tank/i, "kraftstoff"], [/unterkunft|miete fällig/i, "unterkunft"], [/fahrgemeinschaft/i, "fahrgemeinschaft"], [/fahrzeug|tüv|führerschein|adac|panne/i, "fuhrpark"], [/material|bestand|rückgabe|übergabe|qr/i, "material"]];
export const lieuVonAblauf = (a) => (a.profil === "lohn" ? null : a.profil === "system" ? (a.bereich === "res" ? (SACHE.find(([re]) => re.test(a.name)) || [0, "zwilling"])[1] : BEREICH_LIEU[a.bereich] || "zwilling") : PROFIL_LIEU[a.profil] || "zwilling");
/** Les lieux d'un signal : ceux des profils qui le reçoivent ; « traeger », « auftraggeber », « jedes » = chacun, donc la Kommunikation. */
export const lieueVonSignal = (s) => [...new Set(s.an.map((p) => PROFIL_LIEU[p] || (p === "lohn" ? null : "kommunikation")).filter(Boolean))];

/** La pièce d'un contenu, d'après son nom ; la dernière ligne vaut pour le reste. */
const SCHICHT = [[/leistungsnachweis|\bln\b|tagesbericht|nachmelden|reklamier|bautagebuch|nachweise? (hinter|vor)/i, "nachweis"], [/bestätig|zusag|beantwort|antwort|erinner|senden|unbestätigt/i, "bestaetigung"], [/material|unterkunft|fahr|panne|kraftstoff|tank|psa|einweisung|ausstatten|unterweis/i, "vorbereitung"], [/durchführ|check-in|präsenz|schichttag|ist-zeit|ist weicht/i, "einsatz"], [/lösch|entfern|stornier|zurücknehm/i, "ablage"], [/krank|abwesen|ersatz|tausch|absage|urlaub|ausgefallen|abgelehnt/i, "besetzung"], [/./, "bedarf"]];
export const RAUM = Object.freeze({
  wochenplan: SCHICHT, baustelle: SCHICHT,
  mitarbeiter: [[/krank|urlaub|abwesen|\bau\b/i, "abwesend"], ...SCHICHT.map(([re, r]) => [re, r === "vorbereitung" ? "bereit" : r === "bedarf" ? "ablage" : r])],
  "profil:einsatzleiter": SCHICHT.map(([re, r]) => [re, { vorbereitung: "bereitstellung", einsatz: "durchfuehrung", ablage: "bedarf" }[r] || r]),
  berichte: [[/klärung|abgelehnt|korrektur/i, "korrektur"], [/rücklauf|prüf|zuordn/i, "pruefung"], [/tagesbericht/i, "tagesberichte"], [/abrechenbar|versenden|rechnung/i, "fertig"], [/./, "offen"]],
  fuhrpark: [[/panne|rechnung|werkstatt|schaden/i, "werkstatt"], [/anfrag|bedarf|fehlt/i, "anfrage"], [/zugeordnet|zuordnung/i, "vergeben"], [/./, "pruefen"]],
  kraftstoff: [[/beleg fehlt|nachricht/i, "beleg"], [/beleg|prüf/i, "pruefung"], [/freigabe erteilt|schätzung/i, "freigegeben"], [/lexoffice|lexware/i, "fertig"], [/./, "angefragt"]],
  fahrgemeinschaft: [[/problem|ausgefallen/i, "anpassen"], [/änderung/i, "vorschlag"], [/antwort|zusage/i, "zusage"], [/./, "bedarf"]],
  unterkunft: [[/problem/i, "klaeren"], [/vertrag|miete|kündig/i, "auszug"], [/prüf/i, "bestaetigen"], [/entscheidung|zugewiesen|abgewählt/i, "zuweisen"], [/./, "bedarf"]],
  material: [[/bestand|bestell/i, "beschaffen"], [/miet|rückgabe|kaution|zurück/i, "rueckgabe"], [/übergabe|erhalten/i, "unterwegs"], [/verloren|defekt/i, "ausfall"], [/lager|qr/i, "lager"], [/./, "bedarf"]],
  verwaltung: [[/läuft ab|ablauf|frist/i, "bald"], [/fehlt/i, "abgelaufen"], [/eingereicht|auffäll|prüf/i, "ungeprueft"], [/./, "empfang"]],
  qm: [[/einweis|unterweis|kontrolle/i, "vorher"], [/wirksam/i, "wirksamkeit"], [/frist|maßnahme/i, "massnahme"], [/bewert/i, "bewertet"], [/./, "festgestellt"]],
  finanzen: [[/überfällig|mahn/i, "ueberfaellig"], [/bezahlt|abgleich/i, "bezahlt"], [/./, "offen"]],
  kommunikation: [[/aufgabe|auftrag|schritt|anforderung|übergabe|weitergabe/i, "aufgabe"], [/frage|antwort|entscheidung/i, "frage"], [/./, "ungelesen"]],
  projekte: [[/nachtrag/i, "nt_vorbereiten"], [/./, "laeuft"]],
  zwilling: [[/fehler|störung/i, "stoerungen"], [/glocke|wächter|signal|erkennen/i, "sinne"], [/analyse|vorschau/i, "vorausschau"], [/vorschlag|vorschläge/i, "vorschlaege"], [/demo|probe/i, "probe"], [/woche|sicher/i, "gedaechtnis"], [/./, "haende"]],
});
const raumVon = (lieu, name, da) => { const r = (RAUM[lieu] || []).find(([re]) => re.test(name)); return r && da.has(r[1]) ? r[1] : da.keys().next().value; };

/** Le modèle avec, dans ses pièces, tous les Abläufe et tous les signaux d'aujourd'hui de ce lieu. `lieu` : le domaine, ou « profil:<x> ». */
export function heuteErgaenzen(M, lieu) {
  const stufen = liste(M && M.achse && M.achse.stufen); if (!stufen.length || M.verweigert) return M;
  const da = new Set(stufen.map((s) => s.id)), aus = [], namen = new Set(), dazu = (x) => { const k = `${x.art}|${x.name}`; if (x.art === "ablauf" || x.art === "signal") { if (namen.has(k)) return; namen.add(k); } aus.push(x); };
  for (const x of liste(M.inhalte)) {
    const code = x.art === "signal" ? txt(x.id).replace(/^signal:/, "").replace(/:\d+$/, "") : null, neu = code && !signalVon(code) ? neuVon(`regel:${code}`) || neuVon(`glocke:${code}`) : null;
    const gleich = neu && aus.find((y) => y.art === "signal" && y.name === neu.name);
    if (gleich) { if (typeof x.anzahl === "number") gleich.anzahl = Math.max(gleich.anzahl || 0, x.anzahl); continue; }   // garde:null-ok deux règles d'avant pour un seul signal : le plus grand compte lu
    dazu(neu ? { ...x, name: neu.name } : { ...x });
  }
  const leer = { stand: null, anzahl: null, links: [], ziel: null };
  for (const a of KATALOG.ablaeufe) if (lieuVonAblauf(a) === lieu) dazu({ ...leer, id: `ablauf:${a.id}`, art: "ablauf", name: a.name, stufe: raumVon(lieu, a.name, da), stand: a.profil === "system" ? "macht der Server von allein" : null });
  for (const s of SIGNALE) if (lieueVonSignal(s).includes(lieu)) dazu({ ...leer, id: `signal:${s.typ}`, art: "signal", name: s.name, stufe: raumVon(lieu, s.name, da), stand: txt(s.wann) || null });
  return { ...M, inhalte: aus, achse: { ...M.achse, stufen: M.achse.stufen.map((s) => (s.raum ? s : { ...s, inhalte: aus.filter((x) => x.stufe === s.id) })) } };
}
