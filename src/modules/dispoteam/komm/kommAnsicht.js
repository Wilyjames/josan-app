// ============================================================
//  08.11.2026 · KOMM-DESIGN — l'écran Team de la maquette de Wilfrid
//  (coord/uebergabe, maquettes/kommunikation/p/team-app.html), transposé tel quel.
//
//  Ce fichier est la VUE PURE : il traduit les données réelles (fil Dispo-Team
//  `dispomsgs`, groupe « Ganzes Team » gruppe:dispo, « Alle Mitarbeiter »,
//  Archiv Showroom) dans les mots et les formes de la maquette (lignes de la
//  liste, bulles, heures « 06:24 / Gestern / Dienstag / 04.11.2026 »).
//  Aucune lecture, aucune écriture : les branchements restent ceux de
//  DispoTeamPanel / DispoGruppe / AlleMitarbeiterKanal (passation KOMM-3).
// ============================================================

/** Les palettes de la maquette (team-app.html : AVC = fond de l'avatar, NAMEC = couleur du nom). */
export const AVC = Object.freeze(["#5B8FC7", "#ff8f6b", "#A8822F", "#a791f6", "#D9AE54", "#02a698", "#fd6c96", "#5f9ea0", "#B7832F", "#7b8cde", "#00a5f4", "#9A7BB0"]);
export const NAMEC = Object.freeze(["#2C5F9E", "#d35400", "#A8822F", "#8e44ad", "#c8901c", "#029d8f", "#e91e63", "#3E6680", "#b5651d", "#4E5D94", "#0288d1", "#a854b5"]);

/** Les genres de message de la maquette (TY / ORDER) et leur nom réel (dispoteam `art`). */
export const TY = Object.freeze({
  msg: { l: "Nachricht", i: "chats", art: "nachricht" },
  q: { l: "Frage", i: "q", ph: "Frage an das Team", art: "frage" },
  task: { l: "Aufgabe", i: "task", ph: "Was ist zu erledigen?", art: "aufgabe" },
  rec: { l: "Empfehlung", i: "thumb", ph: "Was empfiehlst du?", art: "empfehlung" },
  rem: { l: "Erinnerung", i: "alarm", ph: "Woran soll erinnert werden?", art: "erinnerung" },
  ver: { l: "Verweis", i: "site", ph: "Kurzer Hinweis zum Verweis (optional)", art: "verweis" },
});
export const ORDER = Object.freeze(["msg", "q", "task", "rec", "ver", "rem"]);
const ART_ZU_TY = Object.freeze({ nachricht: "msg", frage: "q", aufgabe: "task", empfehlung: "rec", erinnerung: "rem", verweis: "ver" });
export const tyVonArt = (art) => ART_ZU_TY[art] || "msg";
/** Fälligkeiten der Maquette (DUES) → Datum (JJJJ-MM-TT). */
export const DUES = Object.freeze(["Heute", "Morgen", "Freitag", "Nächste Woche"]);
export const QUICK = Object.freeze(["👍", "❤️", "😂", "😮", "😢", "🙏"]);
export const EMO = Object.freeze(["😀", "😂", "😊", "😍", "🤔", "😅", "😮", "😢", "🙏", "👍", "👎", "👏", "💪", "🙌", "🔥", "❤️", "✅", "❌", "⚠️", "👀", "📌", "⏰", "🚧", "🚚", "🏗️", "🔧", "📋", "📎", "☕", "🎉", "🌧️", "☀️", "📞", "💡", "🕐", "👷"]);

const WOCHENTAG = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
const zwei = (n) => String(n).padStart(2, "0");
const alsDatum = (ts) => new Date(typeof ts === "number" ? ts : String(ts || ""));
const tagZahl = (d) => d.getFullYear() * 10000 + d.getMonth() * 100 + d.getDate();

/** Le « jour » de la maquette : Heute | Gestern | Montag … (6 jours) | 04.11.2026. */
export function tagWort(ts, jetzt = Date.now()) {
  const d = alsDatum(ts);
  if (Number.isNaN(d.getTime())) return "";
  const j = new Date(jetzt);
  const diff = Math.round((tagZahl(j) === tagZahl(d) ? 0 : (new Date(j.getFullYear(), j.getMonth(), j.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 86400000));
  if (diff <= 0) return "Heute";
  if (diff === 1) return "Gestern";
  if (diff < 7) return WOCHENTAG[d.getDay()];
  return zwei(d.getDate()) + "." + zwei(d.getMonth() + 1) + "." + d.getFullYear();
}
export function uhr(ts) {
  const d = alsDatum(ts);
  return Number.isNaN(d.getTime()) ? "" : zwei(d.getHours()) + ":" + zwei(d.getMinutes());
}
/** L'heure d'une ligne de la liste : `m.day==='Heute' ? m.at : m.day`. */
export const zeileZeit = (ts, jetzt = Date.now()) => { const t = tagWort(ts, jetzt); return t === "Heute" ? uhr(ts) : t; };

/** Une couleur stable par personne (la maquette : une couleur par index ; ici : par clé). */
export function farbIndex(schluessel) {
  const s = String(schluessel || "");
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h % AVC.length;
}
export const avatarFarbe = (k) => AVC[farbIndex(k)];
export const nameFarbe = (k) => NAMEC[farbIndex(k)];
/** Deux lettres, comme la maquette (« M3 », « DU ») : initiales du prénom et du nom. */
export function initialen(name) {
  const w = String(name || "").trim().split(/\s+/).filter(Boolean);
  if (!w.length) return "?";
  return (w.length === 1 ? w[0].slice(0, 2) : w[0][0] + w[w.length - 1][0]).toUpperCase();
}

/** L'aperçu d'un message (preview de la maquette) : « Frage: … », « Aufgabe: … ». */
export function vorschau(m) {
  if (!m) return "";
  const ty = tyVonArt(m.art);
  const text = m.art === "audio" ? "🎤 Sprachnachricht" : String(m.titel ? m.titel + (m.text ? " · " + m.text : "") : m.text || m.inhalt || "");
  return (ty !== "msg" ? TY[ty].l + ": " : "") + text;
}

/** Les fils fixes de la liste, dans l'ordre de la maquette, épinglés. */
export const FIX = Object.freeze({ alle: "alle", team: "team", archiv: "archiv-showroom" });

/**
 * La liste « Chats » : épinglés d'abord (Alle Mitarbeiter, Ganzes Team), puis les
 * conversations réelles, la plus récente en haut. Chaque ligne a la forme de
 * rowShell : { id, art: "grp" | "dm", titel, farbe, ikone, ini, tm, pv, wer, u, urg, pin, mein, stand }.
 */
export function chatZeilen({ alle = null, gruppe = null, gruppeU = 0, gespraeche = [], teamGruppen = [], showroom = [], ich = {}, jetzt = Date.now(), filter = "alle", suche = "" } = {}) {
  const zeilen = [];
  const al = alle && alle.nachrichten ? alle.nachrichten : [];
  const la = al[al.length - 1] || null;
  zeilen.push({ id: FIX.alle, art: "grp", titel: "Alle Mitarbeiter", farbe: "#2C5F9E", ikone: "mega", pin: true, ts: la ? la.ts : "",
    tm: la ? zeileZeit(la.ts, jetzt) : "", wer: la && !la.mein ? (la.wer || "") + ": " : "", pv: la ? (la.zurueckgezogen ? "Nachricht zurückgezogen" : la.text || "") : (alle && alle.fehlt ? "gerade nicht lesbar" : ""),
    mein: !!(la && la.mein), u: alle ? alle.ungelesen || 0 : 0, urg: false, leer: !alle || !alle.mitglied });
  const gm = gruppe && gruppe.nachrichten ? gruppe.nachrichten : [];
  const lg = gm[gm.length - 1] || null;
  const vonMir = (m) => !!m && [ich.email, ich.kontoId].filter(Boolean).map((x) => String(x).toLowerCase()).some((x) => x === String(m.from || "").toLowerCase() || x === String(m.fromId || "").toLowerCase());
  zeilen.push({ id: FIX.team, art: "grp", titel: "Ganzes Team", farbe: "#A8822F", ikone: "group", pin: true, ts: lg ? lg.ts : "",
    tm: lg ? zeileZeit(lg.ts, jetzt) : "", wer: lg && !vonMir(lg) ? String(lg.fromName || "").split(" ")[0] + ": " : "",
    pv: lg ? vorschau(lg) : (gruppe && gruppe.bereit ? "" : "gerade nicht lesbar"), mein: vonMir(lg), u: gruppeU || 0, urg: false, leer: !gruppe || !gruppe.bereit });
  const dms = gespraeche.map((k) => ({ id: "dm:" + k.email, email: k.email, art: "dm", titel: k.anzeige || k.name || k.email, farbe: avatarFarbe(k.email), ini: initialen(k.anzeige || k.name),
    ts: k.letzte ? k.letzte.ts : "", tm: k.letzte ? zeileZeit(k.letzte.ts, jetzt) : "", wer: "", mein: !!(k.letzte && k.letzte.mein), stand: k.stand || null,
    pv: k.letzte ? (k.letzte.art ? k.letzte.art + ": " : "") + (k.letzte.inhalt || "") : "", u: k.ungelesen || 0, urg: !!k.dringend, pin: false }));
  // Les groupes team_gruppen (chat/gruppen.js) : une ligne par groupe, comme les autres fils.
  for (const g of Array.isArray(teamGruppen) ? teamGruppen : []) {
    if (!g || !g.id) continue;
    const l = g.letzte || null;
    dms.push({ id: "g:" + g.id, art: "grp", titel: g.name || "Gruppe", farbe: "#6b8fa3", ikone: "group", ts: l ? l.am : "", tm: l ? zeileZeit(l.am, jetzt) : "",
      wer: "", mein: false, pv: l ? (l.text == null ? "Nachricht zurückgezogen" : l.text) : "", u: Number(g.offen) || 0, urg: false, pin: false });
  }
  dms.sort((a, b) => String(b.ts).localeCompare(String(a.ts)));
  zeilen.push(...dms);
  const sr = Array.isArray(showroom) ? showroom : [];
  const ls = sr.reduce((x, p) => (!x || String(p && p.ts) > String(x.ts) ? p : x), null);
  zeilen.push({ id: FIX.archiv, art: "grp", titel: "Archiv Showroom", farbe: "#A8A396", ikone: "archive", pin: false, ts: "",
    tm: ls ? zeileZeit(ls.ts, jetzt) : "", wer: ls && ls.fromName ? String(ls.fromName).split(" ")[0] + ": " : "", pv: ls ? String(ls.text || "") : "Nur lesen · alte Beiträge des Showrooms",
    mein: false, u: 0, urg: false, leer: !sr.length });
  const q = String(suche || "").trim().toLowerCase();
  return zeilen.filter((z) => {
    if (q && !(z.titel + " " + z.pv).toLowerCase().includes(q)) return false;
    if (filter === "ungelesen") return z.u > 0;
    if (filter === "gruppen") return z.art !== "dm";
    if (filter === "aufgaben") return !!z.aufgabe;
    return true;
  });
}

/** Les bulles d'un fil, avec la pastille du jour (daypill) et `first` (premier d'une suite). */
export function blasen(msgs, { istMein = () => false, jetzt = Date.now() } = {}) {
  const aus = [];
  let tag = null, vorher = null;
  for (const m of Array.isArray(msgs) ? msgs : []) {
    if (!m) continue;
    const t = tagWort(m.ts, jetzt);
    if (t && t !== tag) { tag = t; aus.push({ tag: t }); vorher = null; }
    const mein = !!istMein(m);
    const k = mein ? "ich" : String(m.from || m.fromId || m.wer || "");
    aus.push({ m, mein, first: !vorher || vorher !== k });
    vorher = k;
  }
  return aus;
}

/** Fälligkeit der Maquette → Tag (JJJJ-MM-TT) relativ zu jetzt. */
export function faelligAus(due, jetzt = Date.now()) {
  const d = new Date(jetzt);
  const plus = (n) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); return x.getFullYear() + "-" + zwei(x.getMonth() + 1) + "-" + zwei(x.getDate()); };
  if (due === "Morgen") return plus(1);
  if (due === "Freitag") return plus(((5 - d.getDay()) + 7) % 7);
  if (due === "Nächste Woche") return plus(((8 - d.getDay()) % 7) || 7);
  return plus(0);
}

/** « 8 Dispo · 12 Baustelle · alle sehen alles » (en-tête de Alle Mitarbeiter, maquette). */
export function alleUntertitel(zaehler) {
  const z = zaehler || {};
  const d = Number(z.dispo || 0), b = Number(z.baustelle || z.mitarbeiter || 0);
  return d || b ? d + " Dispo · " + b + " Baustelle · alle sehen alles" : "alle sehen alles";
}
