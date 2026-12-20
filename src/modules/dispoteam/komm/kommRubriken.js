// ============================================================
//  08.11.2026 · KOMM-DESIGN-3 — les RUBRIQUES de Team (palette de Proprietaire :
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
import { ALLE_PROFILE } from "../../../lib/roles.js"; import { namensSchluessel } from "../../../lib/format.js";
import { CHAT_ABTEILUNGEN, abteilungEmpfaenger, abteilungKonvId } from "../../chat/logic.js";
import { abteilungIkone } from "../../../lib/abteilungIkonen.js";
import { antragEntscheidetWirklich, detailZumZeigen } from "../../antraege/logic.js";
import { schalterAn } from "../../../data/backendFlag.js";   // B17 : l'interrupteur komm:abwesenheit_maske   // audit 10.11 Urlaub m4 : le detail montré par la même porte (dates à l'allemande)
/** FIX-TEAM 09.11 : l'icône d'un service, par id puis par libellé ; le Posteingang commun (pas un service) → le rond neutre. */
export const dienstIkone = (id, label) => { const a = abteilungIkone(id); return a.label ? a : abteilungIkone(label); };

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
    ungelesen: !n.gelesen_am, erwaehnt: !!d.erwaehnt, aufgabe: ["task", "q", "rem"].includes(ty) || pvIc === "poll", ziel: n.ziel || null, chat: d.chat || null,
    // couture jeton R2 (k97p) : le type d'une cloche du Tagesbericht, pour le filtre « Aufgaben » (B4-2) ; toute autre ligne : l'objet d'hier
    ...(/^tagesbericht_/.test(String((n && n.typ) || "")) ? { typ: n.typ } : {}) };
}
/** Les Mitteilungen non lues d'un fil (`daten.chat`) : ouvrir le fil les lit (palette : la cloche 10 → 9 en ouvrant « Alle »). */
export function mitteilungenDesFadens(liste, chat) {
  if (!chat) return [];
  return (Array.isArray(liste) ? liste : []).filter((n) => n && !n.gelesen_am && n.daten && n.daten.chat === chat).map((n) => n.id);
}
export const MITTEILUNG_FILTER = Object.freeze([["alle", "Alle"], ["ungelesen", "Ungelesen"], ["erwaehnt", "Erwähnungen"], ["aufgaben", "Aufgaben"]]);
export function mitteilungenFiltern(zeilen, f) {
  return zeilen.filter((z) => f === "alle" || (f === "ungelesen" && z.ungelesen) || (f === "erwaehnt" && z.erwaehnt) || (f === "aufgaben" && (z.aufgabe || /^tagesbericht_(braucht_gf|weitergabe)$/.test(String(z.typ || "")))));
}

/** Les deux lettres d'une Abteilung (« LN », « KR »). */
export const abteilungKuerzel = (label) => String(label || "").replace(/[^A-Za-zÄÖÜäöü]/g, "").slice(0, 2).toUpperCase() || "?";

/** E4 (KOMM-DESIGN-9) · la couleur d'une Abteilung (ABTC de la palette), par jetons : einsatz bleu, LN indigo, Kraftstoff orange,
 *  Qualitätsstelle et Lohn violet, Verwaltung bordeaux, Material et Unterkunft brun, Fuhrpark teal, Fahrgemeinschaft bleu clair,
 *  Geschäftsführung ardoise — chacune assombrie juste assez pour ≥ 4,5:1 sur son fond teinté (A 11:18Z) ; une Abteilung inconnue prend l'ardoise des groupes. Le Posteingang des Mitarbeiter : la boîte, en or sombre. */
export const ABT_FARBE = Object.freeze({
  einsatzleitung: "var(--tm-name-0)", ln: "color-mix(in srgb,color-mix(in srgb,var(--tm-name-9),var(--tm-av-9)) 80%,var(--tm-nacht))", kraftstoff: "color-mix(in srgb,var(--tm-name-1) 78%,var(--tm-nacht))",
  qm: "var(--lila)", lohn: "var(--lila)", verwaltung: "var(--tm-bordeaux)", material: "color-mix(in srgb,color-mix(in srgb,var(--tm-name-8),var(--tm-blass)) 66%,var(--tm-nacht))",
  unterkunft: "color-mix(in srgb,var(--tm-name-8) 60%,var(--tm-tinte2))", fuhrpark: "color-mix(in srgb,var(--tm-name-5) 64%,var(--tm-nacht))", fahrgemeinschaft: "color-mix(in srgb,var(--tm-name-10) 71%,var(--tm-nacht))",
  chefin: "var(--tm-tinte2)", posteingang: "color-mix(in srgb,var(--tm-gold-mitte) 70%,var(--tm-tinte2))",
});
export const abteilungFarbe = (id) => ABT_FARBE[id] || "color-mix(in srgb,var(--st-info) 65%,var(--nacht-creme))";

/** Un fil du Posteingang → une ligne de postPanel. */
export function postZeile(f, jetzt = Date.now()) {
  const label = (f.abteilung && f.abteilung.label) || f.abteilungId || "Postfach";
  return { id: f.konvId, titel: label, kuerzel: abteilungKuerzel(label), farbe: abteilungFarbe(f.abteilungId), ikone: f.abteilungId === "posteingang" ? "inbox" : "", abt: dienstIkone(f.abteilungId, label),
    tm: f.letzteTs ? zeileZeit(f.letzteTs, jetzt) : "",
    pv: f.letzterText ? (f.letzterVon ? f.letzterVon + ": " : "") + f.letzterText : "", u: Number(f.ungelesen) || 0, archiviert: !!f.archiviert };
}

/** Anträge : types de la maquette (ANTR_T) ↔ `typ` de state:antraege. */
export const ANTRAG_TYP = Object.freeze({
  urlaub: { l: "Urlaub / Abwesenheit", i: "sun", c: "var(--tm-gold-mitte)" },
  krank: { l: "Krankmeldung (AU)", i: "med", c: "var(--km-antr-krank,var(--crit))" },
  // E5 (KOMM-DESIGN-9) : les couleurs d'ANTR_T — Tausch ardoise (--tm-name-7), Vorschuss violet (--lila), Gespräch lavande (--tm-av-11).
  tausch: { l: "Schicht-Tausch", i: "swap", c: "var(--tm-name-7)" },
  vorschuss: { l: "Vorschuss", i: "euro", c: "var(--km-antr-lila,var(--lila))" },
  gespraech: { l: "Mitarbeitergespräch", i: "talk", c: "var(--tm-av-11)" },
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
// ============================================================
//  P2 B17, 14.11.2026 — « abwesend » MONTRÉ AUSSI POUR LES CONGÉS, POUR QU'ON
//  NE DEVINE PLUS LA MALADIE. Décision du propriétaire (D-3, 06:59Z) ; forme
//  tranchée par M4 (12:13Z, cas (a)).
//
//  LA FUITE. Le serveur masque déjà une Krankmeldung pour un lecteur sans
//  droit santé : il rend `typ: "abwesend"`, et l'écran écrit « Abwesenheit ».
//  Mais un congé s'écrit « Urlaub / Abwesenheit » : les deux mots diffèrent,
//  donc « Abwesenheit » tout court ne peut vouloir dire qu'une maladie. Le
//  masque du serveur ne masquait rien.
//
//  LA RÈGLE. Sous EIN, `urlaub` se dit « Abwesenheit » pour un lecteur qui ne
//  DÉCIDE pas les congés — la même porte que l'écran Anträge et que
//  `antragFuerMich` (les droits injectés, sinon antragEntscheidetWirklich).
//  Le Teamleiter qui décide les congés garde « Urlaub / Abwesenheit ».
//  `krank` est INCHANGÉ : un lecteur à qui le serveur rend `typ: "krank"` a le
//  droit santé, sinon il aurait reçu `abwesend` ; masquer son seul libellé
//  serait du théâtre. Les types qui ne sont pas des absences ne bougent pas.
//  Ni `pv`, ni `status`, ni les dates ne changent : une période ne dit pas
//  pourquoi.
//  SOUS AUS, et sans lecteur passé, l'écran d'aujourd'hui mot pour mot.
//  Banc : src/__tests__/rappels-1114/b17-abwesenheit-maske.test.js.
//  Fiche : docs/schalter/komm-abwesenheit-maske.md.
// ============================================================
export const ABWESENHEIT_MASKE_SCHALTER = "komm:abwesenheit_maske";
const ABWESENHEIT_WORT = Object.freeze({ l: "Abwesenheit", i: "sun", c: "var(--tm-gold-mitte)" });
function abwesenheitMaskeAn({ an } = {}) {
  if (an !== undefined) return an === true;
  try { return schalterAn(ABWESENHEIT_MASKE_SCHALTER) === true; } catch { return false; }   // interrupteur illisible : AUS
}
/** Un Antrag → une ligne de antrPanel. `leser` = { drole, rechte, an } (B17). */
export function antragZeile(a, jetzt = Date.now(), leser = null) {
  let T = ANTRAG_TYP[a.typ] || (a.typ === "abwesend" ? { ...ABWESENHEIT_WORT } : ANTRAG_TYP.sonst);   // rev P085-5 : eine vom Server verdeckte Krankmeldung (typ « abwesend ») ist eine Abwesenheit, kein « Sonstiger Antrag »
  if (a.typ === "urlaub" && leser && leser.drole && abwesenheitMaskeAn(leser)
      && !antragFuerMich(a, leser.drole, leser.rechte || null)) T = { ...ABWESENHEIT_WORT };
  // KOMM-DESIGN-4 : la palette donne le jour ET l'heure (« Heute 06:58 », « Gestern 18:40 », « Di. 17:20 ») ; au-delà d'une semaine, la date.
  const tag = tagWort(a.erstellt, jetzt);
  const zeit = !tag ? "" : /^\d/.test(tag) ? tag : (tag === "Heute" || tag === "Gestern" ? tag : tag.slice(0, 2) + ".") + " " + uhr(a.erstellt);
  const zeitraum = a.von ? datumKurz(a.von) + (a.bis && a.bis !== a.von ? " – " + datumKurz(a.bis) : "") : "";
  return { id: a.id, name: a.name || "", ini: initialen(a.name), typ: T, titel: (a.name || "") + " · " + T.l, tm: zeit,
    pv: a.typ === "urlaub" && zeitraum ? zeitraum : detailZumZeigen(a.detail) || zeitraum || "", status: antragStatus(a) };
}

/** 08.11 KOMM-DESIGN-4 · l'en-tête des Anträge de la palette (« Angemeldet als … Du entscheidest: … » + qui décide chaque type),
 *  tiré des droits réels (antraege/logic.js : kannBearbeiten, antragEntscheider — l'écran Rechte) : rien d'écrit à la main.
 *  `entscheidet(drole, typ)` et `entscheider(typ)` sont injectés (bancs) ; `label(drole)` = DROLE_LABEL. Types dans l'ordre d'ANTRAG_TYP. */
/** L'ordre des profils dans la ligne des règles (palette) : du métier vers la direction — l'ordre du CATALOGUE des profils
 *  (lib/roles.js, ALLE_PROFILE : de la direction vers le métier) à l'envers ; aucun nom de profil écrit ici (rollen-inventar-wache). */
const katalogRang = (d) => { const i = ALLE_PROFILE.indexOf(d); return i < 0 ? -1 : i; };
const nachRang = (l) => [...l].sort((a, b) => (katalogRang(b) - katalogRang(a)) || String(a).localeCompare(String(b)));
/** Les Abteilungen dont la cloche sonne chez CE profil (ceux qui répondent : abteilungEmpfaenger), pas celles qu'il peut seulement lire. */
export const eigeneAbteilungen = (drole) => CHAT_ABTEILUNGEN.filter((a) => abteilungEmpfaenger(abteilungKonvId(a.id, "wer")).includes(drole));
export function antragRegeln(drole, { entscheidet, entscheider, label = (d) => d } = {}) {
  const typen = Object.keys(ANTRAG_TYP).filter((k) => k !== "sonst").concat("sonstige");
  const name = (k) => (ANTRAG_TYP[k === "sonstige" ? "sonst" : k] || ANTRAG_TYP.sonst).l;
  // les noms courts de la ligne des règles (palette : « Urlaub, Mitarbeitergespräch und Sonstiges: … · Krankmeldung: … »)
  const kurz = (k) => ({ urlaub: "Urlaub", krank: "Krankmeldung", sonstige: "Sonstiges" }[k] || name(k));
  const meine = typeof entscheidet === "function" ? typen.filter((k) => entscheidet(drole, k)).map(name) : [];
  const oder = (l) => (l.length > 1 ? l.slice(0, -1).join(", ") + " oder " + l[l.length - 1] : l[0] || "");
  const gruppen = [];
  for (const k of typen) {
    const wer = typeof entscheider === "function" ? oder(nachRang(entscheider(k) || []).map(label)) + (k === "tausch" ? ", nachdem der Kollege zugesagt hat" : "") : "";
    if (!wer) continue;
    const g = gruppen.find((x) => x.wer === wer);
    if (g) g.typen.push(kurz(k)); else gruppen.push({ wer, typen: [kurz(k)] });
  }
  const regeln = gruppen.map((g) => oder(g.typen).replace(" oder ", " und ") + ": " + g.wer);
  // la palette nomme le Teamleiter quand il ne décide rien (il le faisait avant les droits nommés)
  if (typeof entscheider === "function" && regeln.length && !typen.some((k) => (entscheider(k) || []).includes("teamleiter")))
    regeln[regeln.length - 1] += ". Der " + label("teamleiter") + " entscheidet keine Anträge.";
  return { meine, regeln };
}

/** 08.11 KOMM-DESIGN-6 · le jour d'une Frist comme la palette : « Heute », « Morgen », le jour de la semaine (≤ 6 jours), sinon « TT.MM. ». */
const WOCHENTAG = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
export function fristTag(iso, jetzt = Date.now()) {
  const d = iso ? new Date(iso) : null;
  if (!d || Number.isNaN(d.getTime())) return "";
  const h = new Date(jetzt); const t0 = new Date(h.getFullYear(), h.getMonth(), h.getDate()).getTime();
  const tage = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() - t0) / 86400000);
  if (tage === 0) return "Heute";
  if (tage === 1) return "Morgen";
  if (tage > 1 && tage <= 6) return WOCHENTAG[d.getDay()];
  return String(d.getDate()).padStart(2, "0") + "." + String(d.getMonth() + 1).padStart(2, "0") + ".";
}

/** Les statuts du module (koordination/logic.js statusInfo) → la pastille `.ast` de la palette (AUFG_ST). */
const AUFG_AST = { zugewiesen: "or", offen: "or", unzureichend: "or", blockiert: "rd", in_arbeit: "bl", erledigt: "gr", geprueft: "gr", storniert: "gy", verworfen: "gy" };
const AUFG_L = { erledigt: "erledigt · zu prüfen" };

/** 08.11 KOMM-DESIGN-6 · une tâche du module (sa ligne `teamAufgabeZeile`, et la tâche brute) → une ligne de aufgPanel :
 *  titre, jour de la Frist, « für dich · von MA-1 · Frist Freitag », pastille de statut, avatar (DU / Abteilung / porteur). */
export function aufgabeZeile(z, t, ich = {}, { jetzt = Date.now(), label = (d) => d } = {}) {
  const x = t || {};
  const mein = !!ich.kontoId && String(x.besitzerId || "") === String(ich.kontoId);
  const abt = !!z.abteilung;
  const fuer = mein ? "dich" : abt ? "Abteilung " + label(x.besitzerRolle) : z.traeger || label(x.besitzerRolle) || "";
  const von = x.gesetztVon ? (x.gesetztVon === "Du" ? "dir" : x.gesetztVon) : !x.zugewiesenVon ? "" : x.zugewiesenVon === ich.drole ? "dir" : label(x.zugewiesenVon);
  const tag = fristTag(z.frist, jetzt);
  const pv = [fuer ? "für " + fuer : "", von ? "von " + von : "", tag ? "Frist " + tag : "ohne Frist"].filter(Boolean).join(" · ");
  const name = mein ? "Du" : abt ? label(x.besitzerRolle) : z.traeger || "";
  return { id: z.id, titel: z.titel, tm: tag, pv, mein, abt, abtIk: abt && !mein ? dienstIkone(x.besitzerRolle, name) : null, name, ini: mein ? "DU" : initialen(name),
    status: { k: z.ueberfaellig ? "rd" : AUFG_AST[z.status] || "gy", l: z.ueberfaellig ? "Überfällig" : AUFG_L[z.status] || z.statusLabel || z.status },
    uebernehmbar: !!z.uebernehmbar };
}

/** 08.11 KOMM-DESIGN-6 · la suite de la phrase des droits du Profil (palette : « · „📢 An ALLE“, Anheften und Aufgaben zuweisen nur
 *  Administrator, Geschäftsführung, Teamleiter. »), tirée des droits réels passés en listes de profils ; les gestes qui ont les
 *  mêmes porteurs sont regroupés. `label(drole)` = DROLE_LABEL. */
export function profilRechteSatz(gesten, label = (d) => d) {
  const rang = (d) => (ALLE_PROFILE.indexOf(d) + 1 || 99);   // l'ordre du catalogue des profils (direction d'abord), aucun nom écrit ici
  const gruppen = [];
  for (const [geste, wer] of gesten) {
    const l = [...new Set(wer || [])].sort((a, b) => rang(a) - rang(b) || String(a).localeCompare(String(b)));
    if (!l.length) continue;
    const k = l.join(",");
    const g = gruppen.find((x) => x.k === k);
    if (g) g.gesten.push(geste); else gruppen.push({ k, l, gesten: [geste] });
  }
  const und = (x) => (x.length > 1 ? x.slice(0, -1).join(", ") + " und " + x[x.length - 1] : x[0]);
  return gruppen.map((g) => und(g.gesten) + " nur " + g.l.map(label).join(", ")).join(" · ");
}

/** 08.11 KOMM-DESIGN-6 · API g : MON statut dans la réponse de dispo_status_lesen ([{ id, wer, status }]). `undefined` = je n'y suis pas
 *  (l'annuaire décide) ; `null` = je suis là sans statut (« Verfügbar »). Le serveur cache déjà les statuts expirés. */
export function statusAusServer(liste, ich = {}) {
  const ids = [ich.kontoId, ich.id].filter(Boolean).map(String);
  const z = (Array.isArray(liste) ? liste : []).find((x) => x && ids.includes(String(x.id)));
  if (!z) return undefined;
  const st = z.status || null;
  return st && (st.text || st.emoji) ? { text: st.text || "", emoji: st.emoji || "", bis: st.bis || null } : null;
}

/** E8 (KOMM-DESIGN-9) · la deuxième ligne d'une Anforderung du panneau Dispo. Avec sa source (`quelle` de team_anforderungen_lesen,
 *  B.ks3 20261108270500 : { name, n, m }) : « Schwarzes Brett · 4 von 8 » ; sinon l'unique destinataire, ou le libellé du type,
 *  suivi de l'avancement « n erledigt » (comme avant). */
export function anforderungUnterzeile(r, quelle, titel = (x) => x) {
  if (quelle && quelle.name && Number.isFinite(quelle.n) && Number.isFinite(quelle.m)) return quelle.name + " · " + quelle.n + " von " + quelle.m;
  const e = (r && r.empfaenger) || [];
  return (e.length === 1 && e[0].name ? e[0].name : titel(r && r.titel)) + " · " + ((r && r.stand) || "") + " " + titel("erledigt");
}

/** KOMM-11 (APRÈS-A, ordre d'A 09.11 : « chaque Antrag rangé chez son décideur ») — les Anträge par service qui décide.
 *  `R` = { entscheidet(drole, typ), entscheider(typ), label(drole) } (mêmes droits que la ligne des règles) : ce que JE décide d'abord
 *  (« Du entscheidest »), puis un groupe par service décideur (le premier au rang), avec son icône. */
const OBERSTE = Object.freeze(["chefin", "master", "admin", "teamleiter"]);
export function antraegeNachDienst(antraege, drole, R = {}) {
  const lab = R.label || ((d) => d);
  const gruppen = new Map();
  for (const a of antraege || []) {
    const ich = typeof R.entscheidet === "function" && R.entscheidet(drole, a.typ);
    const alle = nachRang((typeof R.entscheider === "function" && R.entscheider(a.typ)) || []);
    const dienst = alle.filter((d) => !OBERSTE.includes(d));   // le service qui décide (Vorschuss → Lohnbuchhaltung), la GF seulement si personne d'autre
    const erster = ich ? "ich" : dienst[0] || alle[0] || "offen";
    if (!gruppen.has(erster)) gruppen.set(erster, { id: erster, ich: !!ich, label: ich ? "Du entscheidest" : erster === "offen" ? "Ohne Zuständigkeit" : lab(erster), antraege: [] });
    gruppen.get(erster).antraege.push(a);
  }
  const l = [...gruppen.values()].map((g) => ({ ...g, ik: dienstIkone(g.id, g.label) }));
  return l.sort((a, b) => (b.ich - a.ich) || String(a.label).localeCompare(String(b.label)));
}
/** Le compteur de Team (rail « Anträge ») : ce que CE profil décide — pas tous les Anträge ouverts. */
export const antragFuerMich = (a, drole, rechte = null) => (rechte ? (rechte[a.typ] || []).includes(drole) : antragEntscheidetWirklich(drole, a.typ));   // 11.11 (P017-2) : dieselbe Pforte wie der Schirm Anträge
/** Ouvrir L'Antrag cliqué : l'écran Anträge s'ouvre (go), puis sa ligne (.antrag-row[data-id]) est amenée au centre, marquée et focalisée. */
export function antragFokus(id, versuche = 40) {
  if (typeof document === "undefined" || !id) return;
  const e = document.querySelector('.antrag-row[data-id="' + String(id).replace(/["\\]/g, "") + '"]');
  if (!e) { if (versuche > 0) setTimeout(() => antragFokus(id, versuche - 1), 100); return; }
  for (const x of document.querySelectorAll(".antrag-row[data-fokus]")) x.removeAttribute("data-fokus");
  e.setAttribute("data-fokus", "1"); e.setAttribute("tabindex", "-1"); e.scrollIntoView({ block: "center" }); e.focus({ preventScroll: true });
} /** 11.11 (audit D9) : le Mitarbeiter d'un fil — l'id d'abord, le nom seulement à défaut (deux hommes du même nom). */ export const maFuer = (mitarbeiter, g) => { const L = Array.isArray(mitarbeiter) ? mitarbeiter : []; return L.find((x) => x && x.id && g && x.id === g.id) || L.find((x) => x && x.name && g && x.name === g.wer) || null; }; /** 11.11 (audit D10) : le texte « Info » saisi n'est vidé qu'APRÈS un enregistrement réussi. */ export async function eigenAbsenden(eigen, setzen, leeren) { const t = String(eigen || "").trim(); if (t && await setzen(t)) leeren(""); } /** rev P085-1 / P087-F1 : Team › Anträge nur mit der Ansicht « antr » — hinter dem Schalter read_from["komm:antraege_ansicht"] = "an" (Standard AUS : wie heute, jeder sieht die Rubrik ; docs/schalter/komm-antraege-ansicht.md). Ohne Liste der Ansichten (älterer Aufruf) : wie heute. */ export const ANTR_SCHALTER = "komm:antraege_ansicht"; export const antraegeSichtbar = (ansichten, schalterEin) => !schalterEin || !Array.isArray(ansichten) || ansichten.includes("antr"); /** 12.11.2026 (décision du propriétaire, A …bo4s) : sous read_from["komm:antraege_ansicht"] = "eigene", un profil SANS la vue « antr » GARDE la rubrique, avec SES demandes seulement — la règle « la mienne » du serveur (spec state:antraege) : maId égal à ma fiche, sinon (maId vide) le même nom. Valeur absente : aujourd'hui ; « an » : la règle du 11.11 (rubrique cachée), inchangée. */ export const ANTR_EIGENE = "eigene"; export const antraegeNurEigene = (ansichten, wert) => wert === ANTR_EIGENE && Array.isArray(ansichten) && !ansichten.includes("antr"); export function antraegeEigene(antraege, { maId = "", name = "" } = {}) { if (!Array.isArray(antraege)) return antraege; const id = String(maId == null ? "" : maId).trim(); const schl = name ? namensSchluessel(name) : ""; return antraege.filter((a) => { if (!a || typeof a !== "object") return false; const aId = String(a.maId == null ? "" : a.maId).trim(); return aId ? (!!id && aId === id) : (!!schl && namensSchluessel(a.name) === schl); }); }
