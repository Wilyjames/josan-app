// ============================================================
//  08.11.2026 · KOMM-DESIGN — l'écran Team de la maquette de Proprietaire
//  (coord/uebergabe, maquettes/kommunikation/p/team-app.html), transposé tel quel.
//
//  Ce fichier est la VUE PURE : il traduit les données réelles (fil Dispo-Team
//  `dispomsgs`, groupe « Ganzes Team » gruppe:dispo, « Alle Mitarbeiter »,
//  Archiv Showroom) dans les mots et les formes de la maquette (lignes de la
//  liste, bulles, heures « 06:24 / Gestern / Dienstag / 04.11.2026 »).
//  Aucune lecture, aucune écriture : les branchements restent ceux de
//  DispoTeamPanel / DispoGruppe / AlleMitarbeiterKanal (passation KOMM-3).
// ============================================================

/** Les palettes de la maquette (AVC = fond de l'avatar, NAMEC = couleur du nom) : les 12 couleurs de la palette Team de Proprietaire,
 *  posées en C.teamAv0–11 et C.teamName0–11 (tokens.js) et lues ici par les jetons --tm-av-* / --tm-name-* (team-tokens.js) : aucun hex dans Team. */
// KOMM-DESIGN-9 (A 11:18Z, contraste ≥ 4,5:1) : --km-av-* = la même teinte assombrie juste assez sous l'initiale blanche, posée dans les
// rubriques seulement (kommRubriken.css, .km-rubrik) ; ailleurs, la couleur de la palette.
export const AVC = Object.freeze(Array.from({ length: 12 }, (_, i) => `var(--km-av-${i},var(--tm-av-${i}))`));
export const NAMEC = Object.freeze(Array.from({ length: 12 }, (_, i) => `var(--tm-name-${i})`));
/** Les fonds des avatars de groupe (cav de la maquette). E20 (KOMM-DESIGN-9) : Alle, Eingänge et Brett sur des jetons FIXES
 *  (--tm-name-0 = le bleu de la palette, violet = --tm-name-3 assombri) : --st-info, --lila et --flaeche basculent en sombre et
 *  rendaient un fond pâle sous une icône blanche. */
export const GRP = Object.freeze({"alle": "var(--tm-name-0)", "brett": "color-mix(in srgb,var(--tm-name-3) 70%,var(--tm-tinte2))", "team": "color-mix(in srgb,var(--akzent) 55%,var(--st-warn))", "eingang": "var(--tm-name-0)", "site": "color-mix(in srgb,var(--akzent) 80%,var(--tm-bordeaux))", "siteZu": "var(--tm-wm-we)", "gruppe": "color-mix(in srgb,var(--st-info) 65%,var(--nacht-creme))", "archiv": "var(--tm-wm-we)", "sakra": "color-mix(in srgb,var(--st-info) 70%,var(--tm-tinte2))"});

/** Les genres de message de la maquette (TY / ORDER) et leur nom réel (dispoteam `art`). */
export const TY = Object.freeze({
  msg: { l: "Nachricht", i: "chats", art: "nachricht" },
  q: { l: "Frage", i: "q", ph: "Frage an das Team", kurz: "Frage", art: "frage" },
  task: { l: "Aufgabe", i: "task", ph: "Was ist zu erledigen?", kurz: "Aufgabe", art: "aufgabe" },
  rec: { l: "Empfehlung", i: "thumb", ph: "Was empfiehlst du?", kurz: "Empfehlung", art: "empfehlung" },
  rem: { l: "Erinnerung", i: "alarm", ph: "Woran soll erinnert werden?", kurz: "Erinnerung", art: "erinnerung" },
  ver: { l: "Verweis", i: "site", ph: "Kurzer Hinweis zum Verweis (optional)", kurz: "Hinweis (optional)", art: "verweis" },
});
export const ORDER = Object.freeze(["msg", "q", "task", "rec", "ver", "rem"]);
const ART_ZU_TY = Object.freeze({ nachricht: "msg", frage: "q", aufgabe: "task", empfehlung: "rec", erinnerung: "rem", verweis: "ver" });
export const tyVonArt = (art) => ART_ZU_TY[art] || "msg";
/** Fälligkeiten der Maquette (DUES) → Datum (JJJJ-MM-TT). */
export const DUES = Object.freeze(["Heute", "Morgen", "Freitag", "Nächste Woche"]);
export const QUICK = Object.freeze(["👍", "❤️", "😂", "😮", "😢", "🙏", "✅"]);   // 7 avec ✅, comme REAKTIONEN_SCHNELL (modern.js, décision A 08.11)

/** KOMM-DESIGN-10 · masquage du bloc du haut (demande de Proprietaire) : la pastille du bouton = la somme des compteurs que le bloc
 *  masqué cache — rail (Chats, Mitteilungen, Postfach, Aufgaben, Anträge, Anforderung) et ligne « Archiviert ». La puce
 *  « Ungelesen N » répète Chats : comptée une fois. Rouge si une pastille cachée est rouge (Dringend non lu, Anforderung en retard). */
export function kopfZahlen({ zahl = {}, chatsU = 0, archivU = 0, dringend = false, railFest = false, nurChats = false } = {}) {
  const n = (x) => (Number.isFinite(Number(x)) && Number(x) > 0 ? Number(x) : 0);
  // 09.11 · A (a) : `railFest` valait « au bureau le rail reste visible ». Depuis §46 (kommRahmen.css:1540) le bouton masque le rail
  // à TOUTES les largeurs : KommTeam ne passe plus `railFest`, et la pastille porte bien la somme de ce qui est caché. Le drapeau
  // reste pour l'écran qui garderait le rail (aucun aujourd'hui) — c'est la seule façon de ne RIEN perdre quand la barre est repliée. `nurChats` (24.12., fix:team_chats_zahl_1224) :
  if (nurChats) { const andere = n(zahl.bell) + n(zahl.post) + n(zahl.aufg) + n(zahl.antr) + n(zahl.outbox), summe = n(chatsU) + n(archivU); return { summe, rot: summe > 0 && !!dringend, andere, andereRot: n(zahl.outbox) > 0 }; }   // le nombre à côté de « Chats » = les chats ; le reste : un point sans nombre
  const summe = (railFest ? 0 : n(chatsU) + n(zahl.bell) + n(zahl.post) + n(zahl.aufg) + n(zahl.antr) + n(zahl.outbox)) + n(archivU);
  return { summe, rot: summe > 0 && (!!dringend || (!railFest && n(zahl.outbox) > 0)) };
}
export const KOPF_KEY = "komm.team.kopf";
/** Sans choix gardé : masqué au téléphone, MONTRÉ au bureau (`bureau`, ≥ 1024 — décision de A 09.11 02:31Z, recherche et puces comme la
 *  maquette) ; « auf » / « zu » gardés par appareil l'emportent (localStorage indisponible : le défaut de l'écran). */
export function kopfZuLesen(speicher, bureau = false) { try { const v = (speicher || window.localStorage).getItem(KOPF_KEY); return v === "auf" ? false : v === "zu" ? true : !bureau; } catch { return !bureau; } }
export function kopfZuSchreiben(zu, speicher) { try { (speicher || window.localStorage).setItem(KOPF_KEY, zu ? "zu" : "auf"); } catch { /* stockage indisponible : le choix vit pour la séance */ } }
/** HOTFIX 11.11 · « quand on ouvre Team, version desktop, version Dispo, ça s'ouvre avec les menus cachés » (ordre de Proprietaire,
 *  capture du bureau, josan-cockpit.de, profil Dispo, en montrant LA BARRE DE RUBRIQUES de Team). Au bureau ET sur tablette
 *  (`bureau` = le seuil BUREAU de komm/vollbildWunsch.js), CHAQUE ouverture de Team replie la barre : le choix ne survit pas à
 *  l'ouverture, exactement comme le plein écran (hotfix 14:55Z). Ailleurs (téléphone) rien ne bouge : le défaut de l'écran
 *  (`breit`) et le choix gardé par appareil, comme avant. */
export function kopfZuStart({ bureau = false, breit = false, speicher } = {}) { return bureau ? true : kopfZuLesen(speicher, breit); }
/** Le même hotfix côté écriture : au bureau le choix vit pour l'ouverture seulement — rien n'est gardé. Au téléphone, comme avant. */
export function kopfZuMerken(zu, { bureau = false, speicher } = {}) { if (!bureau) kopfZuSchreiben(zu, speicher); }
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
// L'annuaire (l'ordre des dispoprofiles) : la couleur suit l'index, comme P[id].c de la maquette.
let VERZ = null;
/** KommTeam pose l'annuaire : une liste de { email, kontoId, name } dans l'ordre. */
export function verzeichnisSetzen(liste) {
  VERZ = new Map();
  (Array.isArray(liste) ? liste : []).forEach((p, i) => { for (const k of [p && p.email, p && p.kontoId, p && p.id, p && p.name]) if (k) VERZ.set(String(k).trim().toLowerCase(), i); });
}
const verzIndex = (k) => (VERZ && VERZ.has(String(k || "").trim().toLowerCase()) ? VERZ.get(String(k).trim().toLowerCase()) % AVC.length : farbIndex(k));
export const avatarFarbe = (k) => AVC[verzIndex(k)];
export const nameFarbe = (k) => NAMEC[verzIndex(k)];
/** Deux lettres, comme la maquette (« M3 », « DU ») : initiales du prénom et du nom. */
export function initialen(name) {
  const w = String(name || "").trim().split(/\s+/).filter(Boolean);
  if (!w.length) return "?";
  // Les personnes anonymes « MA-n » (palette Team) : « M3 », puis « 10 », « 17 » — les initiales de la maquette (PL).
  const ma = /^MA-(\d+)$/i.exec(w.join(" "));
  if (ma) return ma[1].length === 1 ? "M" + ma[1] : ma[1].slice(-2);
  return (w.length === 1 ? w[0].slice(0, 2) : w[0][0] + w[w.length - 1][0]).toUpperCase();
}

/** L'aperçu d'un message (preview de la maquette) : « Frage: … », « Aufgabe: … ». */
/** E14 (inventaire) : le texte riche de la palette (`fmt`) — lien http(s), *gras*, _italique_, ~barré~, `code`, @Du / @MA-n — en morceaux
 *  [type, texte] (type "" = texte simple ; "a" b i s code mention), rendus en éléments React (jamais de HTML injecté). */
const RICH = /(https?:\/\/[^\s<]+)|\*([^*\n]+)\*|(^|\s)_([^_\n]+)_|~([^~\n]+)~|`([^`\n]+)`|@(Du|MA-\d+)\b/g;
export function textTeile(x) {
  const s = String(x == null ? "" : x), out = [];
  let i = 0;
  for (const m of s.matchAll(RICH)) {
    let von = m.index;
    if (m[3] !== undefined && m[4] !== undefined) von += m[3].length;   // l'espace avant _x_ reste du texte
    if (von > i) out.push(["", s.slice(i, von)]);
    if (m[1]) out.push(["a", m[1]]);
    else if (m[2] !== undefined) out.push(["b", m[2]]);
    else if (m[4] !== undefined) out.push(["i", m[4]]);
    else if (m[5] !== undefined) out.push(["s", m[5]]);
    else if (m[6] !== undefined) out.push(["code", m[6]]);
    else out.push(["mention", "@" + m[7]]);
    i = m.index + m[0].length;
  }
  if (i < s.length) out.push(["", s.slice(i)]);
  return out;
}
/** `plain` de la palette : l'aperçu d'une ligne sans les marques du texte riche. */
export const ohneZeichen = (x) => String(x == null ? "" : x).replace(/[*_~`]/g, "");

export function vorschau(m) {
  if (!m) return "";
  const ty = tyVonArt(m.art);
  const text = m.art === "audio" ? "🎤 Sprachnachricht" : String(m.titel ? m.titel + (m.text ? " · " + m.text : "") : m.text || m.inhalt || "");
  return (ty !== "msg" && !(ty === "ver" && text) ? TY[ty].l + ": " : "") + text;
}

/** Les fils fixes de la liste, dans l'ordre de la maquette, épinglés. */
export const FIX = Object.freeze({ alle: "alle", team: "team", archiv: "archiv-showroom", brett: "brett", eingang: "eingaenge", sakra: "sakra-kanal" });   // HOTFIX 13.11 (propriétaire) : le Sakra-Kanal, fil du Team bureau
/** E8 (KOMM-10) : la source (bezug.konv, serveur 270500) d'une Anforderung posée depuis le fil `cur` — Alle, Schwarzes Brett, Ganzes Team
 *  (= la Dispo-Gruppe) ou un groupe Team ; un DM ou un fil sans source connue du serveur : null (l'Anforderung part sans source). */
export function anforderungBezug(cur) {
  const c = String(cur || "");
  if (c === FIX.alle) return { konv: "alle" };
  if (c === FIX.brett) return { konv: "brett" };
  if (c === FIX.team) return { konv: "dispo_gruppe" };
  const m = /^g:([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i.exec(c);
  return m ? { konv: "gruppe:" + m[1].toLowerCase() } : null;
}

/**
 * La liste « Chats » : épinglés d'abord (Alle Mitarbeiter, Ganzes Team), puis les
 * conversations réelles, la plus récente en haut. Chaque ligne a la forme de
 * rowShell : { id, art: "grp" | "dm", titel, farbe, ikone, ini, tm, pv, wer, u, urg, pin, mein, stand }.
 */
/** B10 : la pastille rouge d'un groupe Team = des messages Dringend non lus. Le champ `dringend_ungelesen` de team_gruppen_meine est
 *  à construire chez B : absent (serveur actuel) = pas de rouge ; présent = affiché, sans autre geste (comme `erledigt`, 260970). */
export function dringendUngelesen(g) { return !!g && Number(g.dringend_ungelesen) > 0; }
/** B10 : Alle Mitarbeiter — un message Dringend (team_alle_lesen, 260600) que je n'ai pas lu et pas écrit. */
export function alleDringendUngelesen(nachrichten) { return (Array.isArray(nachrichten) ? nachrichten : []).some((n) => n && n.dringend === true && !n.gelesen && !n.mein && !n.zurueckgezogen); }

export function chatZeilen({ alle = null, gruppe = null, gruppeU = 0, gespraeche = [], teamGruppen = [], showroom = [], ich = {}, jetzt = Date.now(), filter = "alle", suche = "", archiv = null, brett = null, eingaenge = null, baustellen = null, maFaeden = null, alleProfil = null, abteilungName = () => "", meinArchiv = null, meineMerker = null, sakra = null, bsStunden = null } = {}) {   // AUTO-KOMM (14.12) : bsStunden (kommNachStunden.js) range le côté Baustellen par heures en jeu ; null : l'ordre d'hier
  // HOTFIX 09.11 (Proprietaire, via A) : DEUX CÔTÉS, jamais mélangés — `seite` "dispo" (Büro : Ganzes Team, collègues, groupes
  //  Dispo, Archiv) puis "ma" (Alle Mitarbeiter, Brett, chantiers, fils des Mitarbeiter). Le tri par dernier message se fait
  //  DANS chaque côté ; les épinglés restent en tête de LEUR côté.
  const zeilen = [];
  const al = alle && alle.nachrichten ? alle.nachrichten : [];
  const la = al[al.length - 1] || null;
  zeilen.push({ id: FIX.alle, seite: "ma", art: "grp", titel: (alleProfil && alleProfil.name) || "Alle Mitarbeiter", bild: (alleProfil && alleProfil.bild) || null, farbe: GRP.alle,   /* KOMM-12 : nom et photo du serveur (20261109110700) */
    ikone: "mega", pin: true, ts: la ? la.ts : "",
    tm: la ? zeileZeit(la.ts, jetzt) : "", wer: la && !la.mein ? (la.wer || "") + ": " : "", pv: la ? (la.zurueckgezogen ? "Nachricht zurückgezogen" : la.text || "") : (alle && alle.fehlt ? "gerade nicht lesbar" : ""),
    mein: !!(la && la.mein), u: alle ? alle.ungelesen || 0 : 0, urg: !!(alle && alle.dringendU), leer: !alle || !alle.mitglied });
  // Schwarzes Brett (state:anschlaege) : le dernier Aushang, épinglé (D10).
  if (Array.isArray(brett)) {
    const b = brett.reduce((x, a) => (!x || String(a && a.ts) > String(x.ts) ? a : x), null);
    zeilen.push({ id: FIX.brett, seite: "ma", art: "grp", titel: "Schwarzes Brett", farbe: GRP.brett, ikone: "pin", pin: true, ts: b ? b.ts : "", tm: b ? zeileZeit(b.ts, jetzt) : "",
      wer: b && b.von ? b.von + ": " : "", pv: b ? "Aushang: " + (b.titel || "") : nichtAllesGeladen("state:anschlaege") ? "gerade nicht lesbar" : "Keine Aushänge", mein: false, u: 0, urg: false });
  }
  // HOTFIX 13.11 (propriétaire : « le Sakra-Kanal doit aller également sur Team ») : le canal LN-Management ↔ Sakras, une ligne
  //  épinglée du côté Mitarbeiter, seulement quand KommTeam la passe (rôles du domaine « sakra », jamais en viewAs).
  if (sakra && Array.isArray(sakra.nachrichten)) zeilen.push(sakraZeile(sakra, jetzt));
  const gm = gruppe && gruppe.nachrichten ? gruppe.nachrichten : [];
  const lg = gm[gm.length - 1] || null;
  const vonMir = (m) => !!m && [ich.email, ich.kontoId].filter(Boolean).map((x) => String(x).toLowerCase()).some((x) => x === String(m.from || "").toLowerCase() || x === String(m.fromId || "").toLowerCase());
  /* KOMM-12 (ordre de Proprietaire) : le nom et la photo du groupe viennent du serveur quand 20261109100000 est posée ;
     sans elle gruppeProfil rend « Dispo » et aucune photo, et la ligne garde exactement l'aspect d'avant. */
  const gp = (gruppe && gruppe.profil) || null;
  zeilen.push({ id: FIX.team, seite: "dispo", art: "grp", titel: (gp && gp.vomServer && gp.name) || "Ganzes Team", bild: gp ? gp.bild : null, farbe: GRP.team, ikone: "group", pin: true, ts: lg ? lg.ts : "",
    tm: lg ? zeileZeit(lg.ts, jetzt) : "", wer: lg && !vonMir(lg) ? String(lg.fromName || "").split(" ")[0] + ": " : "",
    pv: lg ? vorschau(lg) : (gruppe && (gruppe.bereit || gruppe.unklar) ? "" : "gerade nicht lesbar"), mein: vonMir(lg), u: gruppeU || 0, urg: false, leer: !gruppe || !gruppe.bereit });
  // HOTFIX 09.11 : « Eingänge von Mitarbeitern » n'est PLUS une ligne de chat — c'est un flux d'avis AUTOMATIQUES
  //  (« Eingang: Urlaubsantrag · weiter in Anträge ») ; chaque Eingang vit dans Anfragen / Postfach. Rien n'est effacé.
  void eingaenge; void abteilungName;
  const dms = gespraeche.map((k) => ({ id: "dm:" + k.email, seite: "dispo", email: k.email, art: "dm", titel: k.anzeige || k.name || k.email, farbe: avatarFarbe(k.email), ini: initialen(k.anzeige || k.name),
    ts: k.letzte ? k.letzte.ts : "", tm: k.letzte ? zeileZeit(k.letzte.ts, jetzt) : "", wer: "", mein: !!(k.letzte && k.letzte.mein), stand: k.stand || null,
    pv: k.letzte ? (k.letzte.art ? k.letzte.art + ": " : "") + (k.letzte.inhalt || "") : "", u: k.ungelesen || 0, urg: !!k.dringend, pin: false, aufgabe: !!k.aufgabe }));
  // Les groupes team_gruppen (chat/gruppen.js) : une ligne par groupe, comme les autres fils.
  // KOMM-DESIGN-6 · couleur des groupes comme cav de la palette (dispo = --tm-name-9, einsatz = --tm-name-0, les autres = GRP.gruppe) :
  // par rang STABLE dans la liste des groupes du serveur (les deux premiers non archivés), via les jetons --tm-name-9 / --tm-name-0.
  const grpFarben = ["var(--tm-name-9)", "var(--tm-name-0)"];
  let grpRang = 0;
  for (const g of Array.isArray(teamGruppen) ? teamGruppen : []) {
    if (!g || !g.id) continue;
    const grpFarbe = (!g.archiviert && grpFarben[grpRang++]) || GRP.gruppe;
    const l = g.letzte || null;
    // HOTFIX 09.11 : un groupe est du côté Dispo ; une Unterweisung s'adresse aux Mitarbeiter
    // HOTFIX 10.11 (Proprietaire : « mettre une photo dans un groupe qu'on vient de créer ne marche pas ») : la photo du groupe
    // (team_gruppen_meine → bild) suit la ligne ; sans elle, le rond restait le pictogramme.
    dms.push({ id: "g:" + g.id, seite: g.typ === "unterweisung" ? "ma" : "dispo", art: "grp", titel: g.name || "Gruppe", bild: g.bild || null, farbe: grpFarbe, ikone: "group", ts: l ? l.am : "", tm: l ? zeileZeit(l.am, jetzt) : "",
      // KOMM-DESIGN-6 · API f (B.k7-s) : `ungelesen` (non-lus) quand le serveur le rend, sinon `offen` (confirmations dues) ;
      // l'auteur en préfixe sauf pour mes messages (`letzte.mein`).
      wer: l && l.wer && !l.mein ? l.wer + ": " : "", mein: !!(l && l.mein), pv: l ? (l.text == null ? "Nachricht zurückgezogen" : l.text) : "",
      u: Number.isFinite(g.ungelesen) ? g.ungelesen : Number(g.offen) || 0, urg: dringendUngelesen(g), pin: false, archiviert: !!g.archiviert });
  }
  // 08.11 KOMM-DESIGN-4 · les fils de chantier de la semaine (chat/logic.js wochenFaeden, BS-014 de la palette) :
  // { faden, letzte (dernier message du fil, chat/repository), u (non-lus, useSchichtUnread) }.
  for (const b of Array.isArray(baustellen) ? baustellen : []) {
    const f = b && b.faden; if (!f || !f.id) continue;
    const l = b.letzte || null;
    dms.push({ id: "bs:" + f.id, seite: "bs", konvId: f.id, art: "grp", titel: f.baustelle || "Baustelle", farbe: f.archiviert ? GRP.siteZu : avatarFarbe(f.baustelle || f.id), ikone: "site",   // KOMM-12 (Proprietaire : « pourquoi les couleurs ne sont pas là ? ») : chaque chantier SA couleur
      ts: l ? l.ts : "", tm: l ? zeileZeit(l.ts, jetzt) : "", wer: l && l.wer ? l.wer + ": " : "", mein: false,
      pv: l ? (l.zurueckgezogen ? "Nachricht zurückgezogen" : String(l.text || (l.dateiName ? "📎 " + l.dateiName : ""))) : (f.zeitraumLabel || ""),
      u: Number(b.u) || 0, urg: false, pin: false, archiviert: !!f.archiviert });
  }
  // 09.11 · KOMM-12 (Proprietaire) : les fils Dispo ↔ Mitarbeiter (l'ancien écran « Nachrichten ») sont DANS Team — maFaeden.js
  for (const f of Array.isArray(maFaeden) ? maFaeden : []) {
    const ma = f && f.ma; if (!ma || !ma.id) continue;
    const l = f.letzte || null;
    dms.push({ id: "ma:" + ma.id, seite: "ma", maId: ma.id, art: "ma", titel: ma.name || ma.id, farbe: avatarFarbe(ma.id), ini: initialen(ma.name || ""),
      ts: l ? l.ts : "", tm: l ? zeileZeit(l.ts, jetzt) : "", wer: "", mein: !!(l && l.from === "dispo"), pv: l ? String(l.text || "") : "",
      u: Number(f.u) || 0, urg: false, pin: false });
  }
  dms.sort((a, b) => String(b.ts).localeCompare(String(a.ts)));
  zeilen.push(...dms);
  const sr = Array.isArray(showroom) ? showroom : [];
  const ls = sr.reduce((x, p) => (!x || String(p && p.ts) > String(x.ts) ? p : x), null);
  zeilen.push({ id: FIX.archiv, seite: "dispo", art: "grp", titel: "Archiv Showroom", farbe: GRP.archiv, ikone: "archive", pin: false, ts: "",
    tm: ls ? zeileZeit(ls.ts, jetzt) : "", wer: ls && ls.fromName ? String(ls.fromName).split(" ")[0] + ": " : "", pv: ls ? String(ls.text || "") : "Nur lesen · alte Beiträge des Showrooms",
    mein: false, u: 0, urg: false, leer: !sr.length, archiviert: true });
  // les deux côtés, dans l'ordre : Dispo puis Mitarbeiter (sort stable : épinglés, puis le plus récent d'abord, gardés)
  // HOTFIX 09.11 (Proprietaire, 21:53) : TROIS côtés — Disposition, Mitarbeiter, Baustellen (les chats de chantier ont le leur)
  const gemerkt = mitMeinenMerkern(zeilen, meineMerker);   // KOMM-12 ⑧ (112300) : mes épinglés en tête de leur côté, mes favoris
  const getrennt = mitMeinemArchiv([...gemerkt.filter((z) => z.seite !== "ma" && z.seite !== "bs"), ...gemerkt.filter((z) => z.seite === "ma"), ...bsNachStunden(gemerkt.filter((z) => z.seite === "bs"), bsStunden)], meinArchiv);
  const q = String(suche || "").trim().toLowerCase();
  // « Archiviert » (chatsPanel de la maquette) : `archiv` true = seulement les archivés, false = seulement les autres, null = tous.
  return getrennt.filter((z) => {
    if (archiv !== null && !!z.archiviert !== archiv) return false;
    if (q && !(z.titel + " " + z.pv).toLowerCase().includes(q)) return false;
    if (filter === "ungelesen") return z.u > 0;
    if (filter === "gruppen") return z.art !== "dm" && z.art !== "ma";
    if (filter === "aufgaben") return !!z.aufgabe;
    if (filter === "favoriten") return !!z.favorit;
    return true;
  });
}

/** KOMM-12 lot ③ (20261109112000) : MON archive. Une ligne déjà archivée par le serveur (groupe fermé, chantier clos,
 *  Archiv Showroom) le reste ; `persoenlich` dit qu'elle est rangée par moi — je peux l'en sortir. */
export function mitMeinemArchiv(zeilen, meine) {
  if (!meine || !meine.size) return zeilen;
  return zeilen.map((z) => (meine.has(z.id) && !z.archiviert ? { ...z, archiviert: true, persoenlich: true } : z));
}

/** KOMM-12 lot ⑧ (20261109112300) : MES marques. Un chat que j'épingle porte l'épingle et monte juste après les fils fixes
 *  (Ganzes Team, Alle, Brett — déjà épinglés d'office), le plus récemment épinglé d'abord ; l'ordre du reste ne bouge pas.
 *  `favorit` sert la puce « Favoriten ». Sans marques : la liste telle quelle. */
export function mitMeinenMerkern(zeilen, merker) {
  if (!merker || !merker.size) return zeilen;
  return zeilen.map((z, i) => {
    const m = merker.get(z.id), fest = !!z.pin;
    const neu = m ? { ...z, favorit: !!m.favorit, ...(m.angeheftet_am && !fest ? { pin: true, angeheftet: m.angeheftet_am } : {}) } : z;
    return { z: neu, i, rang: fest ? 0 : neu.angeheftet ? 1 : 2 };
  }).sort((a, b) => a.rang - b.rang || (a.rang === 1 ? String(b.z.angeheftet).localeCompare(String(a.z.angeheftet)) : 0) || a.i - b.i)
    .map((x) => x.z);
}

/** HOTFIX 13.11 : la ligne « Sakra-Kanal » — le dernier message que CE lecteur voit (kanalSichtFuerLeser), ses non-lus. */
export function sakraZeile(sakra, jetzt = Date.now()) {
  const n = sakra && Array.isArray(sakra.nachrichten) ? sakra.nachrichten : [];
  const l = n[n.length - 1] || null;
  const mein = !!(l && sakra.michId && l.vonId === sakra.michId);
  return { id: FIX.sakra, seite: "ma", art: "grp", titel: "Sakra-Kanal", farbe: GRP.sakra, ikone: "group", pin: true, ts: l ? l.ts : "",
    tm: l ? zeileZeit(l.ts, jetzt) : "", wer: l && !mein && l.vonName ? String(l.vonName).split(" ")[0] + ": " : "",
    pv: l ? (l.zurueckgenommen ? "Nachricht zurückgenommen" : l.text || "") : "Noch keine Nachrichten", mein, u: (sakra && sakra.ungelesen) || 0, urg: false };
}
/** HOTFIX 09.11 : le titre de chaque côté de la liste des chats. */
export const SEITEN = Object.freeze({ dispo: "Disposition", ma: "Mitarbeiter", bs: "Baustellen" });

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
  // AUDIT-FIX modB 08.12 (B09) : le jour de BERLIN (lib/dates.js), pas celui de l'appareil — à 00:30 à Berlin un poste en UTC est encore la veille.
  const t = berlinTeile(new Date(jetzt)) || berlinTeile(new Date());
  const heute = t.jahr + "-" + zwei(t.monat) + "-" + zwei(t.tag);
  const wt = new Date(Date.UTC(t.jahr, t.monat - 1, t.tag)).getUTCDay();
  const plus = (n) => berlinTagPlus(heute, n);
  if (due === "Morgen") return plus(1);
  if (due === "Freitag") return plus(((5 - wt) + 7) % 7);
  if (due === "Nächste Woche") return plus(((8 - wt) % 7) || 7);
  return plus(0);
}
import { bsNachStunden } from "./kommNachStunden.js";   // AUTO-KOMM (14.12) : concept §5/§6, listes par heures en jeu
import { berlinTeile, berlinTagPlus } from "../../../lib/dates.js"; import { nichtAllesGeladen } from "../../../lib/planUngelesen.js";

/** « 8 Dispo · 12 Baustelle · alle sehen alles » (en-tête de Alle Mitarbeiter, maquette). */
/** 09.11 · Vollbild ⑥ (capture de prod de Proprietaire : « I., O., A., … ») : la ligne des membres d'un groupe. Le prénom de chacun (le premier
 *  mot qui n'est pas une initiale) ; si un seul membre n'a qu'une initiale, la ligne dit « 23 Mitglieder » — jamais une suite d'initiales. */
export function mitgliederZeile(namen, tt = (x) => x) {
  // Audit métier 10.11.2026 (ecrans-roles m5) : une entrée peut être { name, rolle } ; deux prénoms identiques
  // (« Leo, Leo ») se distinguent par leur rôle — sinon par l'initiale du nom de famille.
  const roh = (namen || []).map((n) => (n && typeof n === "object" ? { name: n.name, rolle: n.rolle || "" } : { name: n, rolle: "" }));
  const vor = roh.map((n) => String(n.name || "").trim().split(/\s+/).find((w) => w.replace(/[.,]/g, "").length > 1 && !/\.$/.test(w)) || "");
  if (!vor.length) return tt("Du");
  if (vor.some((v) => !v)) return (vor.length + 1) + " " + tt("Mitglieder");
  const doppelt = (v) => vor.filter((x) => x === v).length > 1;
  const zusatz = (i) => { const r = roh[i].rolle && vor.filter((x, j) => x === vor[i] && roh[j].rolle === roh[i].rolle).length === 1 ? tt(roh[i].rolle) : "";
    const w = String(roh[i].name || "").trim().split(/\s+/); const ini = w.length > 1 ? w[w.length - 1].charAt(0).toUpperCase() + "." : "";
    return r || ini; };
  return vor.map((v, i) => (doppelt(v) && zusatz(i) ? `${v} (${zusatz(i)})` : v)).join(", ") + ", " + tt("Du");
}

export function alleUntertitel(zaehler) {
  const z = zaehler || {};
  const d = Number(z.dispo || 0), b = Number(z.baustelle || z.mitarbeiter || 0);
  return d || b ? d + " Dispo · " + b + " Baustelle · alle sehen alles" : "alle sehen alles";
}

/** Les fonds de chat de la palette (WALLS), en jetons --tm-wall-* (tokens.js, hex de la palette — E17 : les jetons approchés étaient plus pâles).
 *  Le 1er est le fond de la charte (le fil reste blanc, comme dk-einstellungen) ; les autres teintent le fil par --wallc. */
export const WALLS = Object.freeze([0, 1, 2, 3, 4, 5].map((i) => "var(--tm-wall-" + i + ")")); /** 11.11 (Audit K3) : nach Zeit sortiert, ohne je zu werfen — eine Zeile ohne lesbare Zeit steht vorn. */ export const nachZeitSicher = (l) => (Array.isArray(l) ? l : []).slice().sort((a, b) => (Date.parse(a && a.ts) || 0) - (Date.parse(b && b.ts) || 0)); /** 11.11 (F09) : was « Erinnern » sagt — der Server rendet die ZAHL der wirklich gesendeten Erinnerungen ; 0 = keine neue (ohne eine einzelne Ursache zu nennen). Ohne Zahl (älterer Server) : wie bisher. */ export const ERINNERT_KEINE = "Keine neue Erinnerung gesendet"; export const erinnertSatz = (n) => (typeof n === "number" && n <= 0 ? ERINNERT_KEINE : "Erinnerung gesendet"); /** 11.11 (Audit C6) : der Zeitpunkt einer Erinnerung (lokal, « JJJJ-MM-TTTHH:MM ») ; « Freitag » an einem Freitag, dessen Uhrzeit schon vorbei ist, meint den NÄCHSTEN Freitag — sonst klingelte sie sofort. */ export function erinnerungAb(due, zeit, jetzt = Date.now()) { const hm = zeit || "08:00", tag = faelligAus(due, jetzt); if (due !== "Freitag" || !(Date.parse(tag + "T" + hm) <= jetzt)) return tag + "T" + hm; return faelligAus("Freitag", new Date(jetzt).setDate(new Date(jetzt).getDate() + 7)) + "T" + hm; } /** 11.11 (rev, H1 chat F20-H1) : « Alle Mitarbeiter » lesen — null (kein Mitglied) leert, eine PANNE (Ablehnung) lässt den gezeigten Faden stehen. */ export const alleLesenBehalten = (lesen, setzen) => Promise.resolve().then(lesen).then((r) => setzen(r || null), (e) => { console.warn("[komm] Alle lesen", e); }); /** 11.11 (rev B5, Team) : ein Zitat auf eine im SELBEN Faden zurückgenommene Nachricht zeigt ihren Text nicht mehr — wie chat/teamZitate.js (ZITAT_WEG, weg: true). Die Eingabe bleibt unberührt. */ export const zitatWegMarkieren = (l) => { const liste = Array.isArray(l) ? l : []; const weg = new Set(liste.filter((m) => m && m.zurueckgezogen).map((m) => m.id)); return weg.size ? liste.map((m) => (m && m.zitat && weg.has(m.zitat.id) && !m.zitat.weg ? { ...m, zitat: { ...m.zitat, text: "Nachricht zurückgezogen", weg: true } } : m)) : liste; }; /** 11.11 (rev, F20-H3) : « Dringend » in einer Team-Gruppe — nur ihr Verwalter (Server 20261108270300 team_gruppe_dringend_senden). */ export const gruppeDringendOk = (g) => !!(g && g.verwalter);
