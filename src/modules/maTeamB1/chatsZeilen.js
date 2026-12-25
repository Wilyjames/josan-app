// ============================================================
//  08.11.2026 · LAUF 4 · B1 — Team MA · « Chats » : la liste de la maquette (team.html#ma),
//  nourrie par les MAGASINS DE PROD, sans règle neuve (cmp/INTERACTIONS.md) :
//   · Bau-Fäden     : maBaustellen (chat/logic.js) + useSchichtUnread + dernier message du fil ;
//   · Alle Mitarbeiter (CH-04) : team_alle_* (teamServer.alleLesen) — pas de cloche (décision migration) ;
//   · Gruppen (D8 / AU-05) : team_gruppen (gruppenServer.meine) ; un groupe `unterweisung` : le MA LIT
//     et CONFIRME seulement (G7) — la pastille compte ses confirmations dues (`offen`) ;
//   · Abteilungen (CH-03 / D1 / MT-06) : meineAbteilungsFaeden (fil par Abteilung, toujours montré) ;
//   · Disposition : le fil msgs du MA (Dispo → MA : Mitteilungen ; non lu = from dispo && !rm) ;
//   · Sakra-Kanal (B1-r2) : kanalSichtFuerLeser de ln (useSakraKanal) — passé seulement si le MA est membre Sakra ;
//   · Schwarzes Brett (B1-r2) : useAnschlaege (liste visible du lecteur + ungelesen) ; Qualitätsstelle = fil d'Abteilung « qm ».
//  Ordre : l'équipe d'abord (Bau, Alle, Gruppen : le plus récent en tête), puis les Stellen dans
//  l'ordre de la maquette (DÉCIDÉ : la maquette ne trie pas les Stellen par heure).
//  Pur : aucune horloge (`jetzt` est passé), aucune écriture.
// ============================================================
import { gruppenKurz } from "./gesendetGruppen.js";
import { abteilungIkone } from "../../lib/abteilungIkonen.js";
import { trifft } from "../chat/teamHeld.js"; import { glockenFaden } from "../chat/privatFaeden.js"; import { klarerTitel, klarerText } from "../notifications/klareWorte1225.js";

export const STELLEN_REIHE = Object.freeze(["ln", "disposition", "sakra", "kraftstoff", "qm", "brett", "einsatzleitung", "material", "verwaltung",
  "lohn", "fuhrpark", "unterkunft", "fahrgemeinschaft", "chefin"]);
const ABT_LABEL = { einsatzleitung: "Einsatzleitung", lohn: "Lohnbuchhaltung", kraftstoff: "Kraftstoff", material: "Materialwirtschaft",
  fuhrpark: "Fuhrpark", verwaltung: "Verwaltung", ln: "LN-Management", disposition: "Disposition", qm: "Qualitätsstelle" };
const TAGE = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
const zwei = (n) => String(n).padStart(2, "0");
const tagAnfang = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

/** U2 (B1-r2, serveur 20261108260300) : la cloche « Unterweisung » (typ team_unterweisung, ziel {team:'gruppe', gruppe},
 *  texte fixe, jamais le message) croisée avec ce que rend team_gruppen : une Unterweisung est « bestätigt » quand
 *  la cloche a sonné pour ce groupe et qu'il ne reste aucune confirmation due (offen 0), ou que la cloche est accusée.
 *  Rend Map gruppeId → { glocken, bestaetigt }. Une Gruppe sans cloche n'a pas d'état (rien d'inventé). */
export function unterweisungGlocke(glocke = [], gruppen = []) {
  const g = new Map((gruppen || []).filter((x) => x && x.id).map((x) => [String(x.id), x]));
  const m = new Map();
  for (const n of glocke || []) {
    if (!n || n.typ !== "team_unterweisung") continue;
    const id = n.ziel && n.ziel.gruppe != null ? String(n.ziel.gruppe) : null;
    if (!id) continue;
    const e = m.get(id) || { glocken: 0, quittiert: true };
    e.glocken++; if (!n.bestaetigt_am) e.quittiert = false;
    m.set(id, e);
  }
  for (const [id, e] of m) { const gr = g.get(id); e.bestaetigt = (!!gr && Number(gr.offen || 0) === 0) || e.quittiert; delete e.quittiert; }
  return m;
}

/** « 06:58 » aujourd'hui, « Gestern », le jour de la semaine de 2 à 6 jours, dès 7 jours « 06.11. ». */
export function zeitWort(ts, jetzt) {
  const d = ts ? new Date(ts) : null;
  if (!d || Number.isNaN(d.getTime())) return "";
  const tage = Math.round((tagAnfang(jetzt) - tagAnfang(d)) / 86400000);
  if (tage <= 0) return `${zwei(d.getHours())}:${zwei(d.getMinutes())}`;
  if (tage === 1) return "Gestern";
  if (tage < 7) return TAGE[d.getDay()];   // TRANCHÉ rev-mateam D2 : à 7 jours la DATE (« 02.11. »), comme les fils B2 (tagPille) — « Montag » un lundi se lisait comme aujourd'hui (avant : B1-r5, team.png)
  return `${zwei(d.getDate())}.${zwei(d.getMonth() + 1)}.`;
}
const mitVon = (von, text) => (text ? (von ? `${von}: ${text}` : text) : "");
const zeit = (x) => (x ? new Date(x).getTime() || 0 : 0);

/** Les lignes de la liste Chats. Chaque ligne : { id, art, titel, vorschau, ts, zeit, ungelesen, dringend,
 *  kurz?, farbe?, konvId?, archiviert }. `art` : bau | direkt | alle | gruppe | unterweisung | abt | dispo. */
/** B1-r4 · coche BLEUE « lu par tous » (API B.k7-s, team_alle_lesen) : seulement MON message, et seulement si
 *  leser >= dispo + baustelle − 1 (l'auteur exclu des lecteurs). Sans `leser` ou sans `zaehler` (serveur pas posé) : faux,
 *  la coche reste simple. Sous viewAs rien n'est lu (teamLeser : alleLesen = nichts), il n'y a donc pas de ligne. */
export function vonAllenGelesen(nachricht, zaehler) {
  if (!nachricht || !nachricht.mein || typeof nachricht.leser !== "number" || !zaehler) return false;
  const n = (Number(zaehler.dispo) || 0) + (Number(zaehler.baustelle) || 0) - 1;
  return n > 0 && nachricht.leser >= n;
}

// FIX-TEAM · r35 ① (E1) : sans message, la ligne d'une Baustelle nomme les collègues de la Schicht (prénoms, comme MaChat).
const kollegen = (team) => {
  const n = (team || []).map((m) => String((m && m.name) || "").split(" ")[0]).filter(Boolean);
  return n.length ? "Mit " + n.join(", ") : "Nur du auf dieser Baustelle.";
};

// FIX-TEAM 09.11 (ordre de Proprietaire : « chaque Abteilung a son émoticône ») : couleur + pictogramme blanc de LA table partagée
// (src/lib/abteilungIkonen.js, lue aussi par la Dispo) — plus d'initiales ni de teinte pâle. `farbe` reste la donnée --c de la ligne.
const ikonFelder = (id, label) => { const ik = abteilungIkone(id); const k = ik.label ? ik : abteilungIkone(label); return { farbe: k.farbe, ikone: k.pfad, motiv: k.motiv }; };

export function chatsZeilen({ baustellen = [], unread = {}, letzte = {}, alle = null, gruppen = [], abtFaeden = [], privat = [], dispo = null, sakra = null, brett = null, glocke = [], jetzt = new Date() } = {}) {
  const uGlocke = unterweisungGlocke(glocke, gruppen);
  const team = [], stellen = [];
  for (const b of baustellen || []) {
    if (!b || !b.id) continue;
    const l = letzte[b.id] || null;
    team.push({ id: "bau:" + b.id, art: "bau", konvId: b.id, titel: String(b.baustelle || b.block || "Baustelle") + (b.zeitraumLabel ? " · " + b.zeitraumLabel : ""),   // BA09-F1 (P6, ba-01) : un fil par Schicht/semaine se distingue par sa période
      vorschau: l ? mitVon(l.von, l.text) : kollegen(b.teamOhneMich), ts: l ? l.ts : null, ungelesen: Number(unread[b.id]) || 0, archiviert: !!b.archiviert,
      ...((b.fragmente || []).length ? { fragmente: b.fragmente } : {}),   // A5 : une cloche d'un ancien fragment ouvre ce fil
      team: (b.teamOhneMich || []).map((t) => t && t.name).filter(Boolean) });   // FIX-TEAM 09.11 (B1) : les collègues du fil, pour « Privat schreiben »
  }
  // A5 (23.12) : les fils privés. Le même collègue sur deux chantiers a deux fils : la période les distingue, comme pour les Baustellen.
  const mal = new Map(); for (const p of privat || []) mal.set(p.partner, (mal.get(p.partner) || 0) + 1);
  for (const p of privat || []) {
    if (!p || !p.konvId) continue;
    const s = p.schicht || {};
    team.push({ id: "privat:" + p.konvId, art: "direkt", konvId: p.konvId, schicht: p.schicht || null, partner: p.partner,
      titel: p.partner + (mal.get(p.partner) > 1 && s.zeitraumLabel ? " · " + s.zeitraumLabel : ""),
      vorschau: mitVon(p.letzterVon && p.letzterVon !== p.partner ? "Du" : "Privat", p.letzterText || "Datei"), ts: p.letzteTs, ungelesen: Number(p.ungelesen) || 0,
      archiviert: !!s.archiviert && !(Number(p.ungelesen) > 0) });   // un mot non lu ne se cache pas dans « Archiviert »
  }
  if (alle && Array.isArray(alle.nachrichten)) {
    const ns = alle.nachrichten.filter(Boolean), l = ns[ns.length - 1] || null;
    team.push({ id: "alle", art: "alle", titel: (alle.profil && alle.profil.name) || "Alle Mitarbeiter", bild: (alle.profil && alle.profil.bild) || null,   // KOMM-12 : nom et photo du serveur (20261109110700)
      vorschau: l ? String(l.text || "") : "", ts: l ? l.am || l.ts : null,
      ungelesen: ns.filter((n) => !n.gelesen && !n.mein).length, dringend: true, archiviert: false,
      // B1-r4 : la coche de team.png = MON dernier message (team_alle_lesen rend `mein`) ; « lu par tous » n'existe pas au serveur
      eigene: !!(l && l.mein), vonAllen: vonAllenGelesen(l, alle.zaehler) });
  }
  for (const g of gruppen || []) {
    if (!g || !g.id) continue;
    const unt = g.typ === "unterweisung";
    team.push({ id: "gruppe:" + g.id, art: unt ? "unterweisung" : "gruppe", gruppeId: g.id, titel: String(g.name || "Gruppe"),
      /* AUDIT2-1113 A2-ma-05 : le serveur (team_gruppen_meine) nomme l'auteur dans `letzte.wer` et compte les non-lus dans `ungelesen` ; */ /* `offen` (confirmations dues) reste compté : la pastille prend le plus grand des deux. `von` / « Disposition » : repli d'avant. */ vorschau: g.letzte && g.letzte.text ? mitVon(g.letzte.wer || g.letzte.von || (unt ? "Disposition" : ""), g.letzte.text) : "", ts: g.letzte ? g.letzte.am : null,
      ungelesen: Math.max(Number(g.ungelesen) || 0, Number(g.offen) || 0), archiviert: false, ...(uGlocke.has(String(g.id)) ? { bestaetigt: uGlocke.get(String(g.id)).bestaetigt } : {}) });
  }
  for (const a of abtFaeden || []) {
    if (!a || !a.konvId) continue;
    const label = (a.abteilung && a.abteilung.label) || ABT_LABEL[a.abteilungId] || a.abteilungId;
    // (rev-mateam : « farbeLabel » calculé ici n'était lu nulle part — la teinte vient de ikonFelder)
    stellen.push({ id: "abt:" + a.abteilungId, art: "abt", schluessel: a.abteilungId, konvId: a.konvId, titel: label, kurz: gruppenKurz(label),
      ...ikonFelder(a.abteilungId, label), vorschau: mitVon(a.vomBuero ? "" : "Du", a.letzterText), ts: a.letzteTs,
      ungelesen: Number(a.ungelesen) || 0, archiviert: !!a.archiviert,
      // FIX-TEAM 09.11 (Proprietaire, prod) : un fil d'Abteilung sans message ni non-lu n'est pas une conversation — la liste le tait, la feuille « Neue Nachricht » le propose
      leer: !a.letzteTs && !(Number(a.ungelesen) > 0) });
  }
  if (dispo && Array.isArray(dispo.msgs)) {
    const ns = dispo.msgs.filter((m) => m && m.maId === dispo.maId).sort((x, y) => String(x.ts).localeCompare(String(y.ts)));
    const l = ns[ns.length - 1] || null;
    stellen.push({ id: "dispo", art: "dispo", schluessel: "disposition", titel: "Disposition", kurz: "DI", ...ikonFelder("disposition", "Disposition"),
      vorschau: l ? String(l.text || "") : "", ts: l ? l.ts : null, ungelesen: ns.filter((m) => m.from === "dispo" && !m.rm).length, archiviert: false, leer: !l });
  }
  if (sakra && Array.isArray(sakra.nachrichten)) {
    const l = sakra.nachrichten.filter(Boolean).slice().sort((x, y) => String(x.ts || "").localeCompare(String(y.ts || ""))).pop() || null;
    stellen.push({ id: "sakra", art: "sakra", schluessel: "sakra", titel: "Sakra-Kanal", vorschau: l ? mitVon(l.vonName, l.text) : "", ts: l ? l.ts : null,
      ungelesen: Number(sakra.bilanz && sakra.bilanz.ungelesen) || 0, archiviert: false });
  }
  if (brett && Array.isArray(brett.liste) && brett.liste.length) {
    const l = brett.liste.filter(Boolean).slice().sort((x, y) => String(x.ts || "").localeCompare(String(y.ts || ""))).pop() || null;
    stellen.push({ id: "brett", art: "brett", schluessel: "brett", titel: "Schwarzes Brett", vorschau: l ? mitVon(l.von, "Aushang: " + String(l.titel || "")) : "",
      ts: l ? l.ts : null, ungelesen: Number(brett.ungelesen) || 0, archiviert: false });
  }
  // FIX-TEAM 09.11 · ORDRE DE PROPRIETAIRE (A 00:12Z) : d'abord le CHAT DE SON CHANTIER (fils Baustelle, le plus récent en tête),
  // puis SES autres conversations qui ont des messages (Dispo, Alle, Gruppen, Sakra, Brett, Abteilungen écrites), par dernier message ;
  // les fils sans message (`leer`) ne sont pas des conversations : l'annuaire « Abteilungen » (verzeichnisZeilen) les porte.
  const neu = (x, y) => zeit(y.ts) - zeit(x.ts);
  const bau = team.filter((z) => z.art === "bau").sort(neu);
  const rest = [...team.filter((z) => z.art !== "bau"), ...stellen].sort((x, y) => neu(x, y) || rangVon(x) - rangVon(y) || x.titel.localeCompare(y.titel));
  return [...bau, ...rest].map((z) => ({ ...z, dringend: !!z.dringend, zeit: zeitWort(z.ts, jetzt) }));
}

const rangVon = (z) => { const i = STELLEN_REIHE.indexOf(z.schluessel); return i < 0 ? STELLEN_REIHE.length : i; };
/** L'annuaire « Abteilungen » (ordre de Proprietaire) : la Disposition puis TOUTES les Abteilungen qu'il peut contacter, même sans message,
 *  dans l'ordre des services (STELLEN_REIHE). Pur : une sélection des lignes de chatsZeilen. */
export function verzeichnisZeilen(zeilen = []) {
  const v = (zeilen || []).filter((z) => z && (z.art === "abt" || (z.art === "dispo" && !z.archiviert)));   // AUDIT2-1113 A2-ma-11 : une Abteilung reste joignable même si le bureau a classé le fil
  return v.sort((x, y) => (x.art === "dispo" ? -1 : y.art === "dispo" ? 1 : rangVon(x) - rangVon(y) || x.titel.localeCompare(y.titel)));
}

/** Les compteurs de l'en-tête : Chats = lignes non lues (non archivées), Archiviert = lignes archivées. */
export function chatsZahlen(zeilen) {
  const z = zeilen || [];
  return { chats: z.filter((x) => !x.archiviert && x.ungelesen > 0).length, archiviert: z.filter((x) => x.archiviert).length };
}

/** B1-r6 (M27) : le segment « Mitteilungen » — les cloches du MA (même source que la pastille : useNotifications) en lignes de la palette. */
// FIX-TEAM 09.11 · ORDRE DE PROPRIETAIRE (A 00:31Z, point 7 « plus de couleur ») : un Hinweis prend la couleur et le pictogramme
// de la Stelle dont il parle (même table que les Abteilungen) ; le titre décide d'abord, le texte ensuite ; rien de reconnu → la cloche.
const HINWEIS_STELLE = [
  [/schwarzes brett|aushang/i, "brett"], [/leistungsnachweis|(?:^|[^\p{L}])LN(?!\p{L})/iu, "ln"], [/lohn/i, "lohn"], [/tank|kraftstoff/i, "kraftstoff"],
  [/material/i, "material"], [/fahrzeug|fuhrpark|kfz/i, "fuhrpark"], [/unterkunft|hotel/i, "unterkunft"], [/fahrgemeinschaft/i, "fahrgemeinschaft"],
  [/unterweisung|sicherheit|qualit/i, "qualitaet"], [/schicht|einsatz|wochenplan|disposition/i, "disposition"], [/urlaub|krank|antrag|verwaltung/i, "verwaltung"],
];
// T7 (M2.audit-komm, ba-01) : « \b » ne connaît que l'ASCII — « Köln » contenait un « LN » isolé ; la borne est une lettre Unicode.
export function hinweisStelle(n) {
  for (const feld of [n && n.titel, n && n.text]) {
    const t = String(feld || "");
    const treffer = t && HINWEIS_STELLE.find(([re]) => re.test(t));
    if (treffer) return treffer[1];
  }
  return null;
}

// FIX-TEAM 09.11 · AUDIT DE PARITÉ G4 (A 00:35Z) : un Hinweis se touche — il mène à sa cible et passe « lu ».
// Cible (décision tranchée, sonde dorian : les avis portent souvent ziel.tab « antr », la page orpheline que Team remplace) :
// d'abord l'écran de sa Stelle (LN → LN dans Team, Kraftstoff → Tank…) ; sinon le `ziel.tab` de la notification ; « antr » → Gesendet
// de Team (la liste de ses Anträge) ; sinon rien (lu seulement).
const STELLE_ZIEL = Object.freeze({ disposition: { tab: "plan" }, kraftstoff: { tab: "tank" }, material: { tab: "material" },
  ln: { bereich: "ln" }, verwaltung: { ansicht: "sent" }, lohn: { tab: "profil" }, brett: { team: { art: "brett" } } });
export function hinweisZiel(n) {
/* AUDIT2-1113 A2-ma-12 : un avis de MESSAGE (« Neue Nachricht: <Stelle> », ziel.tab « chat », notifications/ereignisse.js */ /* chatNachrichtNotifs) mène aux Chats de Team — jamais à l'écran que le NOM de la Stelle évoque (Lohn → Profil, Einsatz → Plan…). */ const f = glockenFaden(n); if (f) return { team: { art: "faden", ...f } }; if (n && n.typ === "mitteilung") return { team: { art: "dispo" } }; if (n && /^anschlag(_|$)/.test(String(n.typ || ""))) return { team: { art: "brett" } }; /* A5 : LE fil, plus la liste */ if (n && n.ziel && n.ziel.tab === "chat") return { ansicht: "list" };   const st = hinweisStelle(n);
  if (st && STELLE_ZIEL[st]) return STELLE_ZIEL[st];
  const tab = n && n.ziel && typeof n.ziel.tab === "string" ? n.ziel.tab : "";
  if (tab === "antr") return { ansicht: "sent" };
  return tab ? { tab } : null;
}

export function mitteilungsZeilen(list = [], jetzt = new Date()) {
  return (list || []).filter(Boolean).map((n, i) => {
    const stelle = hinweisStelle(n);
    return { id: "mi-" + (n.id != null ? n.id : i), nid: n.id != null ? n.id : null, titel: klarerTitel(String(n.titel || "Mitteilung")), vorschau: klarerText(String(n.text || "")),
      zeit: zeitWort(n.erstellt_am || n.created_at || n.ts || null, jetzt), /* AUDIT2-1113 A2-ma-14 : les cloches de prod portent created_at */ ungelesen: !n.gelesen_am, typ: n.typ || null, ziel: hinweisZiel(n), ...(stelle ? { stelle, ...ikonFelder(stelle, "") } : {}) };
  });
}

/** FIX-TEAM 09.11 (audit G2) : une ligne de Team répond à la recherche de l'ancien MaChat (trifft : minuscules, sans accents) —
 *  titre, aperçu et collègues de la Baustelle. Vide : tout passe. */
export const sucheTrifft = (suche, r) => trifft(suche, r && r.titel, r && r.vorschau, ...((r && r.team) || []));
