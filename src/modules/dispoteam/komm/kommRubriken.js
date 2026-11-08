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
import { zeileZeit, initialen, tyVonArt, TY, tagWort, uhr } from "./kommAnsicht.js";

/** Le nom de l'expéditeur d'une notification : `daten.von`, sinon le titre avant « · ». */
export const glockeAbsender = (n) => String((n && n.daten && (n.daten.vonName || n.daten.von)) || String((n && n.titel) || "").split(" · ")[0] || "Josan").trim();

/** Une notification → une ligne de bellPanel. */
export function mitteilungZeile(n, jetzt = Date.now()) {
  const d = (n && n.daten) || {};
  const ty = tyVonArt(d.art);
  const tags = [ty !== "msg" ? TY[ty].l : "", d.erwaehnt ? "Erwähnt" : "", n.prioritaet === "kritisch" ? "Dringend" : ""].filter(Boolean).join(" · ");
  const wer = glockeAbsender(n);
  // L'emoji de tête d'un aperçu (🎤 Sprachnachricht, 📊 Umfrage) → l'icône de la maquette (pvIcon : mic / poll) ; le texte reste.
  const roh = String(n.text || ""), kopf = /^(🎤|📊)\uFE0F?\s*/u.exec(roh);
  const pvIc = kopf ? (kopf[1] === "🎤" ? "mic" : "poll") : d.art === "audio" ? "mic" : d.art === "umfrage" ? "poll" : null;
  return { id: n.id, wer, ini: initialen(wer), titel: String(n.titel || wer), tm: zeileZeit(n.created_at, jetzt), tags, pv: kopf ? roh.slice(kopf[0].length) : roh, pvIc,
    ungelesen: !n.gelesen_am, erwaehnt: !!d.erwaehnt, aufgabe: ["task", "q", "rem"].includes(ty) || pvIc === "poll", ziel: n.ziel || null, chat: d.chat || null };
}
/** Les Mitteilungen non lues d'un fil (`daten.chat`) : ouvrir le fil les lit (palette : la cloche 10 → 9 en ouvrant « Alle »). */
export function mitteilungenDesFadens(liste, chat) {
  if (!chat) return [];
  return (Array.isArray(liste) ? liste : []).filter((n) => n && !n.gelesen_am && n.daten && n.daten.chat === chat).map((n) => n.id);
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
  // KOMM-DESIGN-4 : la palette donne le jour ET l'heure (« Heute 06:58 », « Gestern 18:40 », « Di. 17:20 ») ; au-delà d'une semaine, la date.
  const tag = tagWort(a.erstellt, jetzt);
  const zeit = !tag ? "" : /^\d/.test(tag) ? tag : (tag === "Heute" || tag === "Gestern" ? tag : tag.slice(0, 2) + ".") + " " + uhr(a.erstellt);
  const zeitraum = a.von ? datumKurz(a.von) + (a.bis && a.bis !== a.von ? " – " + datumKurz(a.bis) : "") : "";
  return { id: a.id, name: a.name || "", ini: initialen(a.name), typ: T, titel: (a.name || "") + " · " + T.l, tm: zeit,
    pv: a.typ === "urlaub" && zeitraum ? zeitraum : a.detail || zeitraum || "", status: antragStatus(a) };
}

/** 08.11 KOMM-DESIGN-4 · l'en-tête des Anträge de la palette (« Angemeldet als … Du entscheidest: … » + qui décide chaque type),
 *  tiré des droits réels (antraege/logic.js : kannBearbeiten, antragEntscheider — l'écran Rechte) : rien d'écrit à la main.
 *  `entscheidet(drole, typ)` et `entscheider(typ)` sont injectés (bancs) ; `label(drole)` = DROLE_LABEL. Types dans l'ordre d'ANTRAG_TYP. */
export function antragRegeln(drole, { entscheidet, entscheider, label = (d) => d } = {}) {
  const typen = Object.keys(ANTRAG_TYP).filter((k) => k !== "sonst").concat("sonstige");
  const name = (k) => (ANTRAG_TYP[k === "sonstige" ? "sonst" : k] || ANTRAG_TYP.sonst).l;
  // les noms courts de la ligne des règles (palette : « Urlaub, Mitarbeitergespräch und Sonstiges: … · Krankmeldung: … »)
  const kurz = (k) => ({ urlaub: "Urlaub", krank: "Krankmeldung", sonstige: "Sonstiges" }[k] || name(k));
  const meine = typeof entscheidet === "function" ? typen.filter((k) => entscheidet(drole, k)).map(name) : [];
  const oder = (l) => (l.length > 1 ? l.slice(0, -1).join(", ") + " oder " + l[l.length - 1] : l[0] || "");
  const gruppen = [];
  for (const k of typen) {
    const wer = typeof entscheider === "function" ? oder((entscheider(k) || []).map(label)) : "";
    if (!wer) continue;
    const g = gruppen.find((x) => x.wer === wer);
    if (g) g.typen.push(kurz(k)); else gruppen.push({ wer, typen: [kurz(k)] });
  }
  return { meine, regeln: gruppen.map((g) => oder(g.typen).replace(" oder ", " und ") + ": " + g.wer) };
}
