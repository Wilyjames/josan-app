// ============================================================
//  08.11.2026 · KOMM-DESIGN-3 — les RUBRIQUES de Team (palette de Wilfrid :
//  « Chats, Mitteilungen, Postfach, Aufgaben, Anträge et Anforderungen sont des
//  rubriques de Team »). Ici, la lecture seule : les données réelles de l'app →
//  les lignes des panneaux bellPanel / postPanel / antrPanel de la maquette.
//   · Mitteilungen = la cloche Dispo (useNotifications(glockeWer)) ;
//   · Postfach     = le Posteingang des Abteilungen (useAbteilungPosteingang,
//                    groupé par Mitarbeiter : posteingangNachMitarbeiter) ;
//   · Anträge      = state:antraege (Urlaub, Krank, Tausch, Vorschuss…).
//  Aucune donnée inventée : un champ absent laisse sa case vide.
// ============================================================
import { zeileZeit, initialen, tyVonArt, TY } from "./kommAnsicht.js";

/** Le nom de l'expéditeur d'une notification : `daten.von`, sinon le titre avant « · ». */
export const glockeAbsender = (n) => String((n && n.daten && (n.daten.vonName || n.daten.von)) || String((n && n.titel) || "").split(" · ")[0] || "Josan").trim();

/** Une notification → une ligne de bellPanel. */
export function mitteilungZeile(n, jetzt = Date.now()) {
  const d = (n && n.daten) || {};
  const ty = tyVonArt(d.art);
  const tags = [ty !== "msg" ? TY[ty].l : "", d.erwaehnt ? "Erwähnt" : "", n.prioritaet === "kritisch" ? "Dringend" : ""].filter(Boolean).join(" · ");
  const wer = glockeAbsender(n);
  return { id: n.id, wer, ini: initialen(wer), titel: String(n.titel || wer), tm: zeileZeit(n.created_at, jetzt), tags, pv: String(n.text || ""),
    ungelesen: !n.gelesen_am, erwaehnt: !!d.erwaehnt, aufgabe: ["task", "q", "rem"].includes(ty) || d.art === "umfrage", ziel: n.ziel || null, chat: d.chat || null };
}
export const MITTEILUNG_FILTER = Object.freeze([["alle", "Alle"], ["ungelesen", "Ungelesen"], ["erwaehnt", "Erwähnungen"], ["aufgaben", "Aufgaben"]]);
export function mitteilungenFiltern(zeilen, f) {
  return zeilen.filter((z) => f === "alle" || (f === "ungelesen" && z.ungelesen) || (f === "erwaehnt" && z.erwaehnt) || (f === "aufgaben" && z.aufgabe));
}

/** Les deux lettres d'une Abteilung (« LN », « KR »). */
export const abteilungKuerzel = (label) => String(label || "").replace(/[^A-Za-zÄÖÜäöü]/g, "").slice(0, 2).toUpperCase() || "?";

/** Un fil du Posteingang → une ligne de postPanel. */
export function postZeile(f, jetzt = Date.now()) {
  const label = (f.abteilung && f.abteilung.label) || f.abteilungId || "Postfach";
  return { id: f.konvId, titel: label, kuerzel: abteilungKuerzel(label), tm: f.letzteTs ? zeileZeit(f.letzteTs, jetzt) : "",
    pv: f.letzterText ? (f.letzterVon ? f.letzterVon + ": " : "") + f.letzterText : "", u: Number(f.ungelesen) || 0, archiviert: !!f.archiviert };
}

/** Anträge : types de la maquette (ANTR_T) ↔ `typ` de state:antraege. */
export const ANTRAG_TYP = Object.freeze({
  urlaub: { l: "Urlaub / Abwesenheit", i: "sun", c: "var(--tm-gold-mitte)" },
  krank: { l: "Krankmeldung (AU)", i: "med", c: "var(--crit)" },
  tausch: { l: "Schicht-Tausch", i: "swap", c: "var(--tm-tinte)" },
  vorschuss: { l: "Vorschuss", i: "euro", c: "var(--tm-bordeaux)" },
  gespraech: { l: "Mitarbeitergespräch", i: "talk", c: "var(--tm-bordeaux)" },
  sonst: { l: "Sonstiger Antrag", i: "task", c: "var(--tm-nacht)" },
});
const AST = Object.freeze({ eingereicht: ["offen", "or"], in_pruefung: ["in Prüfung", "bl"], beantragt: ["beantragt", "or"], kollege: ["wartet auf Kollegen", "or"],
  pruefung: ["in Prüfung", "bl"], rueckfrage: ["Rückfrage", "or"], genehmigt: ["genehmigt", "gr"], abgelehnt: ["abgelehnt", "rd"], storniert: ["storniert", "gy"] });
const ZU = ["abgelehnt", "storniert", "abgezogen", "umgesetzt", "entfallen", "zurueckgezogen"];
export const antragStatus = (a) => { const s = AST[a.status] || [a.status || "offen", "gy"]; return { l: a.typ === "krank" && a.status === "genehmigt" ? "bestätigt" : s[0], k: s[1] }; };
export const antragOffen = (a) => !ZU.includes(a.status) && !(["urlaub", "krank"].includes(a.typ) && a.status === "genehmigt");
export const antragZuEntscheiden = (a) => ["eingereicht", "in_pruefung", "beantragt", "pruefung"].includes(a.status) || (a.typ === "tausch" && a.status === "genehmigt");
export const ANTRAG_FILTER = Object.freeze([["todo", "Zu entscheiden"], ["offen", "Wartet"], ["zu", "Erledigt"], ["alle", "Alle"]]);
export function antragPasst(a, f) {
  return f === "alle" || (f === "todo" ? antragZuEntscheiden(a) : f === "offen" ? antragOffen(a) && !antragZuEntscheiden(a) : !antragOffen(a));
}
const datumKurz = (iso) => { const d = new Date(String(iso || "") + (String(iso || "").length === 10 ? "T12:00" : "")); if (Number.isNaN(d.getTime())) return "";
  return ["So.", "Mo.", "Di.", "Mi.", "Do.", "Fr.", "Sa."][d.getDay()] + ", " + String(d.getDate()).padStart(2, "0") + "." + String(d.getMonth() + 1).padStart(2, "0") + "." + d.getFullYear(); };
/** Un Antrag → une ligne de antrPanel. */
export function antragZeile(a, jetzt = Date.now()) {
  const T = ANTRAG_TYP[a.typ] || ANTRAG_TYP.sonst;
  const zeit = zeileZeit(a.erstellt, jetzt);
  const zeitraum = a.von ? datumKurz(a.von) + (a.bis && a.bis !== a.von ? " – " + datumKurz(a.bis) : "") : "";
  return { id: a.id, name: a.name || "", ini: initialen(a.name), typ: T, titel: (a.name || "") + " · " + T.l, tm: /^\d\d:\d\d$/.test(zeit) ? "Heute " + zeit : zeit,
    pv: a.typ === "urlaub" && zeitraum ? zeitraum : a.detail || zeitraum || "", status: antragStatus(a) };
}
