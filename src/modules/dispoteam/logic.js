import { vorStichtag } from "../notifications/stichtag.js";
import { nameAusEmail, nameSauber, personName } from "../../lib/roles.js";   // 06.11.2026 : jamais un e-mail comme nom
import { adresseBauen } from "../../lib/navigation/adresse.js";
import { audioFehler, audioText } from "./audio/vertrag.js";   // 06.11.2026 · Sprachnachricht (Los dispoteam-audio, BRANCHEMENT.md)
import { zeitKartenVereinigen, reaktionenZusammenfuehren, zustandVereinigen, zitatNorm } from "./modern.js";   // 06.11.2026 · Teil 4   // 06.11.2026 : Verweis → dieselbe Adresse wie Retour/Lien   // 03.11.2026 : non-lus comptés à partir du 01.11.2026
// ============================================================
//  03.11.2026 · DISPO-TEAM — WER IST DA, UND EIN WORT AN IHN.
//
//  Inhaber : « On doit pouvoir voir les collaborateurs qui travaillent à la
//  Disposition qui sont connectés … quand on clique sur un collaborateur
//  connecté, on peut lui envoyer un message, joindre une pièce jointe, faire
//  une recommandation. Tout doit être bien synchronisé. »
//
//  REINE LOGIK (kein Magazin, kein React) — der Banc liest sie direkt.
//
//  ① PRÄSENZ — KEIN SCHLÜSSEL, KEINE ZEILE IN DER DATENBANK (Koordination
//     03.11.2026). Sie lebt im flüchtigen, PRIVATEN Kanal von Supabase
//     Realtime (Presence, `dispo-praesenz`, hooks.js) — nur Dispo-Konten
//     treten bei (Policy auf realtime.messages, 20261103140000). Schlüssel =
//     das Konto (profiles.id), Nutzlast NUR { name, ansicht, seit } : keine
//     Adresse, kein Streuwert. Die Zuordnung Konto → Profil im Register
//     (state:dispoprofiles) geht über das Konto, wenn das Register es trägt,
//     sonst über den eindeutigen Namen ; gelingt keine, steht der Eintrag
//     mit seinem Namen da (sichtbar, aber ohne Adresse nicht anschreibbar).
//     « zuletzt gesehen » merkt sich nur der eigene Tab (praesenzSpeicher.js).
//
//  ② NACHRICHTEN `state:dispomsgs` (dieselbe Liste wie der Showroom) :
//     { id, from, fromName, to:[], cc:[], text, ts, readBy:[] } — kompatibel
//     erweitert um art ("nachricht" | "empfehlung"), titel, dateiId,
//     dateiName, bezug { view, titel }, aufgabe { id, am }. Alte Nachrichten
//     bleiben lesbar : jedes neue Feld ist optional.
//
//  ③ ZUSAMMENFÜHREN statt Überschreiben : der Showroom schrieb die ganze
//     Liste (`setDispoMsgs`) — zwei Absender gleichzeitig, und eine Nachricht
//     ging verloren. `nachrichtenZusammenfuehren(server, alt, neu)` wendet nur
//     den UNTERSCHIED alt → neu auf die frisch gelesene Serverliste an
//     (neue Nachricht anhängen, gelesen-Vermerke vereinigen, gelöschte
//     entfernen) — in der Warteschlange der Schlüssels (repository.js).
// ============================================================

export const NACHRICHTEN_KEY = "state:dispomsgs";
/** Der Kanal der Präsenz (Supabase Realtime Presence, flüchtig). */
export const PRAESENZ_KANAL = "dispo-praesenz";
// 06.11.2026 · Inhaber : « il doit y avoir plus d'options, pas seulement
// Empfehlung » — sechs Arten (Koordination 06.11). Alte Einträge ohne `art`
// sind « nachricht » ; eine UNBEKANNTE Art liest sich als « nachricht »
// (anzeigeArt) — ein älterer Client zeigt immer mindestens den Text.
export const NACHRICHT_ARTEN = ["nachricht", "frage", "aufgabe", "empfehlung", "verweis", "erinnerung", "audio"];
/** Arten, die nur das Mikrofon erzeugt — nie ein Reiter des Composers. */
export const NUR_MIKRO = Object.freeze(["audio"]);
/** 06.11.2026 · Inhaber : « seuls la Geschäftsführung, le Teamleiter et
 *  l'Admin peuvent DONNER une Aufgabe » — DIE EINZIGE Liste (roles.js
 *  DROLE_LABEL : chefin, teamleiter, master). Empfehlung → « als Aufgabe
 *  übernehmen » bleibt allen offen : der Empfänger nimmt sie für sich. */
export const AUFGABE_GEBER = Object.freeze(["chefin", "teamleiter", "master"]);
export const darfAufgabeGeben = (drole) => AUFGABE_GEBER.includes(String(drole == null ? "" : drole).trim());
/** Was ein Verweis zeigen darf — nur Daten, die schon geladen sind. */
export const VERWEIS_TYPEN = ["baustelle", "schicht", "mitarbeiter", "fahrzeug", "dokument"];
export const FRAGE_STANDARD = Object.freeze(["Ja", "Nein"]);
export const ANTWORTEN_MAX = 4;
/** Der Anhang (Büroklammer) bleibt bei Nachricht, Frage, Aufgabe — und wie bisher bei der Empfehlung. */
export const DATEI_ARTEN = Object.freeze(["nachricht", "frage", "aufgabe", "empfehlung"]);
/** Ein Verweis kann auch eine Nachricht, eine Frage oder eine Aufgabe begleiten. */
export const VERWEIS_DAZU = Object.freeze(["nachricht", "frage", "aufgabe"]);
/** Die Knöpfe der Leiste für dieses Profil : « Aufgabe » FEHLT, wer keine geben darf. */
export function composerArten(drole) {
  return NACHRICHT_ARTEN.filter((a) => !NUR_MIKRO.includes(a) && (a !== "aufgabe" || darfAufgabeGeben(drole)));
}
export const TEXT_MAX = 4000;
export const TITEL_MAX = 140;
/** Glocken-Typ der Direktnachricht (notifications/state:notifv2). */
export const DM_GLOCKE_TYP = "dispo_nachricht";

const clean = (s) => String(s == null ? "" : s).trim();
export const em = (e) => clean(e).toLowerCase();
/** 06.11.2026 (Regel Proprietaire, vorrangig) : ein Testkonto der Produktion
 *  (@josan-test.invalid) erscheint NIRGENDS in der Nachrichtenwelt — Liste,
 *  Empfänger, Gruppe, Haken, « schreibt… », Glocke/Push. EINE Prüfung ; die SQL-
 *  Schwester heißt public.ist_testkonto (20261106140100). */
export const TESTKONTO_DOMAIN = "@josan-test.invalid";
export const istTestkonto = (email) => em(email).endsWith(TESTKONTO_DOMAIN);
const zahl = (x) => (Number.isFinite(Number(x)) ? Number(x) : 0);

/** Initialen für den Avatar : « Annie Kunz » → « AK », « leo@x » → « LE ». */
export function initialen(name, email = "") {
  const n = clean(name) || clean(email).split("@")[0];
  const teile = n.split(/[\s._-]+/).filter(Boolean);
  if (!teile.length) return "?";
  const s = teile.length > 1 ? teile[0][0] + teile[teile.length - 1][0] : teile[0].slice(0, 2);
  return s.toUpperCase();
}

/** Der Name für Glocke und Push : 06.11 (relecture P2C, MJ1) der VOLLE Name —
 *  « Neue Nachricht von Anna Meier ». Über LA Funktion der Namen (roles.js
 *  personName) : nie die Adresse, nie eine Funktionsadresse (« Gemeinsames Konto »). */
export function vorname(name, email = "") {
  return personName(clean(email), null, clean(name));
}

/** 06.11.2026 · Inhaber : « qu'on ne voie plus les e-mails ; tous ceux de la
 *  Dispo doivent avoir au moins un prénom ». Der Anzeigename einer Dispo-Person :
 *  Name → aus der Adresse (nameAusEmail) → Profil → « Kollege ». NIE die Adresse. */
export function anzeigeName(k, profilName = () => "") {
  const n = clean(k && k.name);
  // 06.11 (relecture P2C, B1) : LA Funktion der Namen ; ohne Name und ohne Adresse (nur im Kanal) das Profil.
  if (!nameSauber(n) && !clean(k && k.email) && !nameAusEmail(n)) return clean(profilName(k && k.drole)) || "Kollege";
  const voll = personName(clean(k && k.email), null, n);
  return voll === "Kollege" ? clean(profilName(k && k.drole)) || voll : voll;   // m1 : im Fenster lieber das Profil als « Kollege »
}

// ------------------------------------------------------------
//  ① PRÄSENZ
// ------------------------------------------------------------

/** Was ich in den Kanal lege : Name (nie eine Adresse), Schirm, seit wann. */
export function praesenzNutzlast(ich, ansicht = "", seit = "", { zustand = "aktiv", abwesendSeit = "" } = {}) {
  const name = clean(ich && ich.name);
  const aus = { name: name.includes("@") ? "" : name, ansicht: clean(ansicht), seit: clean(seit) };
  // 06.11 · Teil 4.2 : ein Feld mehr im SELBEN Kanal — « abwesend » (keine Geste seit 5 min, oder Tab verborgen).
  if (zustand === "abwesend") { aus.zustand = "abwesend"; if (clean(abwesendSeit)) aus.abwesendSeit = clean(abwesendSeit); }
  return aus;
}

const namensForm = (n) => clean(n).toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/ß/g, "ss").replace(/\s+/g, " ");   // 06.11 (m2) : ß = ss

/** `channel.presenceState()` ({ konto: [meta…] }) → je Person EIN Eintrag
 *  { email, name, kontoId, ansicht, seit, sitzungen }. Die E-Mail kommt aus
 *  dem Register : über das Konto (id/kontoId des Eintrags, oder `ich`), sonst
 *  über einen Namen, den genau EIN Eintrag trägt. Ohne Zuordnung : email "". */
export function praesenzAusKanal(state, dispoProfiles = {}, ich = null) {
  const jeKonto = new Map(), jeName = new Map(), doppelt = new Set();
  for (const p of Object.values(dispoProfiles || {})) {
    const m = em(p && p.email);
    if (!m) continue;
    for (const k of [p.kontoId, p.id, p.profilId]) if (clean(k)) jeKonto.set(clean(k), m);
    const n = namensForm(p.name);
    if (n) { if (jeName.has(n) && jeName.get(n) !== m) doppelt.add(n); else jeName.set(n, m); }
  }
  if (ich && clean(ich.kontoId) && em(ich.email)) jeKonto.set(clean(ich.kontoId), em(ich.email));
  const je = new Map();
  for (const [konto, metas] of Object.entries(state && typeof state === "object" ? state : {})) {
    const kid = clean(konto);
    for (const meta of liste(metas)) {
      const name = clean(meta && meta.name);
      const n = namensForm(name);
      const email = jeKonto.get(kid) || (n && !doppelt.has(n) ? jeName.get(n) : "") || "";
      const schluessel = email || "konto:" + kid;
      const seit = clean(meta && meta.seit) || null;
      const a = je.get(schluessel);
      const z = { zustand: meta && meta.zustand === "abwesend" ? "abwesend" : "aktiv", abwesendSeit: clean(meta && meta.abwesendSeit) || null };
      if (!a) { je.set(schluessel, { email, name, kontoId: kid || null, ansicht: clean(meta && meta.ansicht), seit, sitzungen: 1, ...z }); continue; }
      a.sitzungen += 1;
      Object.assign(a, zustandVereinigen(a, z));
      if (seit && (!a.seit || seit < a.seit)) a.seit = seit;
      if (!a.name && name) a.name = name;
    }
  }
  return [...je.values()].sort((x, y) => String(x.seit || "").localeCompare(String(y.seit || "")));
}

/** Die Präsenz, wie die Schirme sie lesen : { personen: [...], zuletzt: { email: ms } }. */
const personenVon = (praesenz) => liste(praesenz && praesenz.personen);

/** Das Konto (profiles.id) eines Kollegen, solange er im Kanal ist ; sonst null. */
export function kontoIdVon(praesenz, email) {
  const m = em(email);
  const p = m && personenVon(praesenz).find((x) => em(x.email) === m);
  return (p && p.kontoId) || null;
}

/** Die Liste für die Leiste : alle Dispo-Kollegen (ohne mich), online zuerst
 *  (nach « seit »), dann offline (nach « zuletzt », Name). */
export function teamListe({ dispoProfiles = {}, praesenz = {}, ich = "", ungelesen = {} } = {}) {
  const me = em(ich);
  if (istTestkonto(me)) return { online: [], offline: [] };   // ein Testkonto sieht niemanden
  const lebend = new Map(personenVon(praesenz).filter((p) => em(p.email)).map((p) => [em(p.email), { ...p, email: em(p.email) }]));
  // Im Kanal, aber keinem Eintrag des Registers zuzuordnen : mit seinem Namen
  // sichtbar (online), ohne Adresse — also nicht anschreibbar.
  const ohneAdresse = personenVon(praesenz).filter((p) => !em(p.email) && p.kontoId)
    .map((p) => ({ email: "", kennung: "konto:" + p.kontoId, name: clean(p.name), drole: "", online: true, seit: p.seit || null, zuletzt: null, ungelesen: 0 }));
  const merk = (praesenz && praesenz.zuletzt && typeof praesenz.zuletzt === "object") ? praesenz.zuletzt : {};
  const alle = new Map();
  for (const p of Object.values(dispoProfiles || {})) {
    const m = em(p && p.email);
    if (m && !istTestkonto(m)) alle.set(m, { email: m, id: em(p.id || p.kontoId) || null, name: clean(p.name), drole: clean(p.drole) });
  }
  // Wer gerade da ist, aber (noch) kein Profil im Register hat, fehlt nicht.
  for (const p of lebend.values()) if (!alle.has(p.email) && !istTestkonto(p.email)) alle.set(p.email, { email: p.email, id: em(p.kontoId) || null, name: p.name, drole: "" });
  const online = [], offline = [];
  for (const k of alle.values()) {
    if (k.email === me) continue;
    const l = lebend.get(k.email);
    const z = zahl(merk[k.email]) || null;
    // 06.11 (relecture m1) : kein « Kollege » hier — der Schirm fällt dann auf das Profil zurück.
    const zeile = { ...k, name: nameSauber(k.name) || nameSauber(l && l.name) || nameAusEmail(k.email), drole: k.drole || "",
      online: !!l, seit: l ? l.seit : null, zuletzt: z,
      ...(l ? { zustand: l.zustand || "aktiv", abwesendSeit: l.abwesendSeit || null } : {}), ungelesen: zahl(ungelesen[k.email]) + (k.id ? zahl(ungelesen[k.id]) : 0) };
    (l ? online : offline).push(zeile);
  }
  online.push(...ohneAdresse);
  online.sort((a, b) => String(a.seit || "").localeCompare(String(b.seit || "")) || (a.email || a.kennung).localeCompare(b.email || b.kennung));
  offline.sort((a, b) => (zahl(b.zuletzt) - zahl(a.zuletzt)) || anzeigeName(a).localeCompare(anzeigeName(b), "de"));
  return { online, offline };
}

// ------------------------------------------------------------
//  ①b 06.11.2026 · DIE GANZE DISPOSITION, NICHT NUR WER ONLINE IST.
//  Inhaber (06.11) : « pour l'instant ça ne prend que ceux qui sont
//  online … améliore le concept ». Drei Gruppen aus dem, was schon geladen
//  ist (Register, Präsenz, Nachrichten) — KEINE neue Abfrage :
//    « Gespräche » (es gibt einen Faden ; neueste zuerst, mit Vorschau),
//    « Online » (verbunden, ohne Faden ; nach « seit »),
//    « Team » (alle anderen ; nach Profil, dann Name).
//  Nur Einträge aus teamListe — also nie ein Mitarbeiter, nie ich.
// ------------------------------------------------------------
const suchForm = (s) => namensForm(s);
const nameVon = (k) => anzeigeName(k);
const nachName = (a, b) => nameVon(a).localeCompare(nameVon(b), "de");

/** Passt der Kollege zur Suche (Name oder Profil ; ohne Groß/klein, ohne Akzente) ? */
export function suchePasst(k, suche, profilName = (d) => d) {
  const q = suchForm(suche);
  if (!q) return true;
  return [anzeigeName(k), k && k.drole, profilName(k && k.drole)]
    .some((x) => suchForm(x).includes(q));
}

/** In EINEM Durchgang : je Kollege (email) meine letzte Nachricht mit ihm.
 *  Dieselbe Regel wie `zwischen` (Adresse ODER Konto). */
export function letzteNachrichten(msgs, ich, kollegen, jetzt = Date.now(), dringend = null) {
  const me = kennungen(ich);
  const aus = new Map();
  if (!me.length) return aus;
  const wem = new Map();
  for (const k of liste(kollegen)) if (k && k.email) for (const x of kennungen(k)) if (!me.includes(x)) wem.set(x, k.email);
  for (const m of liste(msgs)) {
    if (!m || !sichtbarFuer(m, ich, jetzt)) continue;
    const von = absender(m), an = empfaenger(m);
    const ziele = selbstNotiz(m, ich) ? [em(m.kontext)] : trifft(von, me) ? an : (trifft(an, me) ? von : null);
    if (!ziele) continue;
    // 06.11 : eine ungelesene dringende Nachricht hebt die Zeile an den Kopf der Gespräche.
    if (dringend && m.dringend && istUngelesen(m, ich, jetzt)) for (const x of ziele) if (wem.get(x)) dringend.add(wem.get(x));
    for (const e of new Set(ziele.map((x) => wem.get(x)).filter(Boolean))) {
      const a = aus.get(e);
      if (!a || String(m.ts || "") > String(a.ts || "")) aus.set(e, m);
    }
  }
  return aus;
}

/** Die einzeilige Vorschau : { mein, art: "" | "Empfehlung" | "Datei", inhalt, ts }. */
export function nachrichtVorschau(m, ich) {
  if (!m) return null; if (m.zurueckgezogen) return { mein: istVon(m, ich), art: "", inhalt: "Nachricht zurückgezogen", ts: m.ts || null };   // rev P067-4 : ein zurückgenommener DM — die Liste sagt es, statt leer zu bleiben
  const zeile = (s) => clean(s).replace(/\s+/g, " ").slice(0, 120);
  const empf = m.art === "empfehlung" || m.art === "aufgabe";
  const ART_WORT = { empfehlung: "Empfehlung", frage: "Frage", aufgabe: "Aufgabe", verweis: "Verweis", erinnerung: "Erinnerung" };
  const art = ART_WORT[m.art] || (clean(m.dateiId) ? "Datei" : "");
  const inhalt = empf ? zeile(m.titel || m.text) : zeile(m.text || (m.dateiId ? m.dateiName : ""));
  return { mein: istVon(m, ich), art, inhalt, ts: m.ts || null };
}

/** Die drei Gruppen der linken Liste. `team` = teamListe(...). */
/** 06.11 (Relecture M3) : die aktiven Adressen aus der Konten-Lesung, oder
 *  null, wenn sie nicht vorliegt (dann gilt das Register wie bisher). */
export function aktiveAdressen(konten) {
  if (!Array.isArray(konten)) return null;
  return new Set(konten.filter((k) => k && k.aktiv).map((k) => em(k.email)).filter(Boolean));
}

export function teamGruppen({ team = {}, msgs = [], ich = null, suche = "", profilName = (d) => d, jetzt = Date.now(), konten = null } = {}) {
  const aktiv = aktiveAdressen(konten);
  const weg = (k) => !!aktiv && !!k.email && !aktiv.has(k.email);
  const on = liste(team.online).filter((k) => !weg(k)), off = liste(team.offline);
  // AUDIT-1111 komm D3 : un compte désactivé ENCORE en ligne passe aussi par la boucle
  // (sinon son fil disparaît alors que ses non-lus restent comptés) ; il y devient « Ehemalige ».
  const alle = [...on, ...off, ...liste(team.online).filter((k) => weg(k))];
  const schonEhemalig = new Set();
  const dringend = new Set();
  const letzte = letzteNachrichten(msgs, ich, [...liste(team.online), ...off], jetzt, dringend);
  const gespraeche = [], online = [], rest = [], ehemalige = [];
  let zahlTeam = 0;
  for (const k of alle) {
    // Gelöscht oder deaktiviert : nicht mehr im Team, nicht mehr anschreibbar ;
    // ein Faden mit ihm bleibt lesbar (« Ehemalige », nur lesen).
    if (weg(k)) {
      const m = letzte.get(k.email);
      if (schonEhemalig.has(k.email)) continue;
      schonEhemalig.add(k.email);
      if (m && suchePasst(k, suche, profilName)) ehemalige.push({ ...k, online: false, ehemalig: true, letzte: nachrichtVorschau(m, ich) });
      continue;
    }
    zahlTeam += 1;
    if (!suchePasst(k, suche, profilName)) continue;
    const m = k.email ? letzte.get(k.email) : null;
    if (m) gespraeche.push({ ...k, letzte: nachrichtVorschau(m, ich), dringend: dringend.has(k.email) });
    else if (k.online) online.push(k);
    else rest.push(k);
  }
  gespraeche.sort((a, b) => (Number(!!b.dringend) - Number(!!a.dringend)) || String(b.letzte.ts || "").localeCompare(String(a.letzte.ts || "")) || nachName(a, b));
  rest.sort((a, b) => String(profilName(a.drole) || "").localeCompare(String(profilName(b.drole) || ""), "de") || nachName(a, b));
  ehemalige.sort((a, b) => String(b.letzte.ts || "").localeCompare(String(a.letzte.ts || "")));
  return { gespraeche, online, team: rest, ehemalige, zahlOnline: on.length, zahlTeam,
    treffer: gespraeche.length + online.length + rest.length + ehemalige.length };
}

/** 06.11 (Relecture m6) : die Suche filtert die schon berechneten Gruppen —
 *  keine zweite Runde über alle Nachrichten je Tastendruck. */
export function gruppenFiltern(g, suche, profilName = (d) => d) {
  if (!suchForm(suche)) return g;
  const f = (l) => liste(l).filter((k) => suchePasst(k, suche, profilName));
  const aus = { ...g, gespraeche: f(g.gespraeche), online: f(g.online), team: f(g.team), ehemalige: f(g.ehemalige) };
  aus.treffer = aus.gespraeche.length + aus.online.length + aus.team.length + aus.ehemalige.length;
  return aus;
}

/** Das leere Gespräch rechts : bis zu `n` Abkürzungen — Fäden, Online, dann der Rest. */
export function schnellwahl(gruppen, n = 4) {   // nie ein Ehemaliger
  const g = gruppen || {};
  return [...liste(g.gespraeche), ...liste(g.online), ...liste(g.team)].filter((k) => k && k.email).slice(0, n);
}

/** Der Titel des leeren Gesprächs : still nur, wenn es niemanden im Team gibt. */
export function leerTitel(zahlTeam) {
  return zahl(zahlTeam) > 0 ? "Mit wem möchtest du sprechen?" : "Gerade ist es still im Team";
}

/** Der Hinweis in der Eingabe, wenn der Kollege offline ist ; sonst null. */
export function offlineHinweis(k) {
  if (!k || k.online || !k.email) return null;
  return anzeigeName(k) + " ist gerade offline — die Nachricht wartet beim nächsten Öffnen";
}

// ------------------------------------------------------------
//  ② NACHRICHTEN
// ------------------------------------------------------------
const liste = (x) => (Array.isArray(x) ? x : []);
/** Die Kennungen einer Person : « email » oder { email, id } — die id (Konto,
 *  profiles.id, aus state:dispoprofiles seit 20261103140100) ZUERST gemeint,
 *  die Adresse für alles, was vorher geschrieben wurde. Kleinbuchstaben. */
export function kennungen(x) {
  if (!x) return [];
  if (typeof x !== "object") return [em(x)].filter(Boolean);
  return [...new Set([em(x.id || x.kontoId), em(x.email)].filter(Boolean))];
}
const absender = (m) => [em(m && m.fromId), em(m && m.from)].filter(Boolean);
const empfaenger = (m) => [...liste(m && m.toIds), ...liste(m && m.to), ...liste(m && m.cc)].map(em).filter(Boolean);
const trifft = (werte, wer) => wer.some((k) => werte.includes(k));
/** Eine Liste von Empfängern (Adressen oder { email, id }) → { to, toIds }. */
const adressieren = (an) => {
  const to = [], toIds = [];
  for (const x of (Array.isArray(an) ? an : [an])) {
    if (x && typeof x === "object") {
      const id = em(x.id || x.kontoId), mail = em(x.email);
      if (id && !toIds.includes(id)) toIds.push(id);
      if (mail && !to.includes(mail)) to.push(mail);   // die Adresse bleibt : der Showroom (App.jsx) liest nur sie
    } else if (em(x) && !to.includes(em(x))) to.push(em(x));
  }
  return { to, toIds };
};

/** Die Antworten einer Frage : zwei bis vier, eindeutig ; sonst « Ja / Nein ». */
export function antwortenNorm(a) {
  const l = [...new Set(liste(a).map((x) => clean(x).slice(0, 40)).filter(Boolean))].slice(0, ANTWORTEN_MAX);
  return l.length >= 2 ? l : [...FRAGE_STANDARD];
}
/** { typ, id, label } — oder null. Zusätzliche Felder (tag, bi, tagIdx) bleiben, wenn sie da sind. */
export function verweisNorm(v) {
  if (!v || !VERWEIS_TYPEN.includes(v.typ) || !clean(v.id)) return null;
  const aus = { typ: v.typ, id: clean(v.id), label: clean(v.label).slice(0, 120) || clean(v.id) };
  if (clean(v.tag)) aus.tag = clean(v.tag);
  if (Number.isInteger(v.bi)) aus.bi = v.bi;
  if (Number.isInteger(v.tagIdx)) aus.tagIdx = v.tagIdx;
  return aus;
}

/** Der Fehler einer Nachricht, oder null. */
export function nachrichtFehler(n) {
  const x = n || {};
  if (!em(x.from) && !em(x.fromId)) return "Kein Absender";
  if (![...liste(x.to), ...liste(x.toIds)].map(em).filter(Boolean).length) return "Empfänger wählen";
  if ([x.from, ...liste(x.to), ...liste(x.cc)].some(istTestkonto)) return "Testkonten nehmen nicht am Dispo-Team teil";
  if (x.art && !NACHRICHT_ARTEN.includes(x.art)) return "Unbekannte Art";
  if (x.art === "empfehlung" && !clean(x.titel)) return "Titel der Empfehlung fehlt";
  if (x.art === "aufgabe" && !clean(x.titel)) return "Titel der Aufgabe fehlt";
  if (x.art === "frage" && !clean(x.text)) return "Frage eingeben";
  if (x.art === "frage" && (liste(x.antworten).length < 2 || liste(x.antworten).length > ANTWORTEN_MAX)) return "Zwei bis vier Antworten";
  if (x.art === "verweis" && !(x.verweis && clean(x.verweis.id))) return "Verweis wählen";
  if (x.art === "erinnerung" && !Number.isFinite(Date.parse(x.sichtbarAb || ""))) return "Zeitpunkt der Erinnerung fehlt";
  if (x.art === "audio") { const f = audioFehler(x.audio); if (f) return f; }
  if (!clean(x.text) && !clean(x.dateiId)) return "Nachricht eingeben";
  if (clean(x.text).length > TEXT_MAX) return "Nachricht zu lang";
  return null;
}

/** Eine neue Direktnachricht in der Form der Liste. Wirft bei Fehler.
 *  `von` / `an` : Adresse oder { email, id } — mit id wird über das Konto
 *  adressiert (fromId, toIds), die Adresse bleibt daneben (alte Leser). */
export function nachrichtBauen({ id, von, vonName = "", an, text = "", art = "nachricht", titel = "",
  dateiId = null, dateiName = null, bezug = null, ts = null,
  antworten = null, faellig = "", verweis = null, sichtbarAb = "", dringend = false, kontext = "", zitat = null, audio = null } = {}) {
  const ich = von && typeof von === "object" ? von : { email: von };
  const { to, toIds } = adressieren(an);
  const roh = {
    id: clean(id) || ("dm-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8)),
    from: clean(ich.email), fromName: clean(vonName),
    to, cc: [],
    text: clean(text), ts: ts || new Date().toISOString(), readBy: kennungen(ich).reverse(),
  };
  if (em(ich.id || ich.kontoId)) roh.fromId = em(ich.id || ich.kontoId);
  if (toIds.length) roh.toIds = toIds;
  if (art && art !== "nachricht") roh.art = art;
  if (clean(titel)) roh.titel = clean(titel).slice(0, TITEL_MAX);
  if (clean(dateiId)) { roh.dateiId = clean(dateiId); roh.dateiName = clean(dateiName) || "Datei"; }
  if (bezug && clean(bezug.view)) roh.bezug = { view: clean(bezug.view), titel: clean(bezug.titel) || clean(bezug.view) };
  // 06.11.2026 · die sechs Arten — jedes Feld optional, alte Leser lesen weiter den Text.
  if (art === "frage") roh.antworten = antwortenNorm(antworten);
  if (art === "aufgabe" && clean(faellig) && Number.isFinite(Date.parse(clean(faellig)))) roh.faellig = clean(faellig);
  const v = verweisNorm(verweis);
  if (v) roh.verweis = v;
  if (art === "erinnerung" && Number.isFinite(Date.parse(clean(sichtbarAb)))) roh.sichtbarAb = new Date(clean(sichtbarAb)).toISOString();
  if (dringend) roh.dringend = true;
  if (art === "audio" && audio && typeof audio === "object") roh.audio = { dateiId: clean(audio.dateiId), mime: clean(audio.mime),
    dauerMs: Math.round(Number(audio.dauerMs) || 0), wellenform: Array.isArray(audio.wellenform) ? audio.wellenform.slice() : audio.wellenform };
  if (!roh.text && art === "audio" && roh.audio) roh.text = audioText(roh.audio.dauerMs);
  // Eine Erinnerung ist für den Empfänger noch nicht gelesen — auch, wenn ich es selbst bin.
  if (art === "erinnerung") roh.readBy = [];
  if (em(kontext)) roh.kontext = em(kontext);
  // 06.11 · Teil 4.5 : « Antworten » — das Zitat der Nachricht, auf die geantwortet wird.
  const z = zitatNorm(zitat);
  if (z) roh.zitat = z;
  // Ein älterer Client zeigt nur `text` : nie leer, wenn es etwas zu sagen gibt.
  if (!roh.text && art === "aufgabe") roh.text = clean(titel);
  if (!roh.text && v) roh.text = "Verweis: " + v.label;
  const f = nachrichtFehler({ ...roh, art: roh.art || "nachricht" });
  if (f) throw new Error(f);
  return roh;
}

/** Ist diese Nachricht ein Gespräch zwischen a und b (in beide Richtungen) ?
 *  a, b : Adresse oder { email, id } — eine alte Nachricht (nur Adressen) und
 *  eine neue (über das Konto) gehören in DENSELBEN Faden. */
export function zwischen(m, a, b) {
  const x = kennungen(a), y = kennungen(b);
  if (!m || !x.length || !y.length || trifft(x, y)) return false;
  const von = absender(m), an = empfaenger(m);
  return (trifft(von, x) && trifft(an, y)) || (trifft(von, y) && trifft(an, x));
}

/** Kommt diese Nachricht von dieser Person (Adresse oder Konto) ? */
export function istVon(m, wer) { return !!m && trifft(absender(m), kennungen(wer)); }

/** Der Faden zwischen mir und dem Kollegen — älteste oben, neueste unten. */
export function faden(msgs, ich, kollege, jetzt = Date.now()) {
  const k = kennungen(kollege);
  return liste(msgs).filter((m) => (zwischen(m, ich, kollege) || (selbstNotiz(m, ich) && k.includes(em(m.kontext))))
    && sichtbarFuer(m, ich, jetzt))
    .sort((p, q) => String(p.ts || "").localeCompare(String(q.ts || "")));
}

// ------------------------------------------------------------
//  ②b 06.11.2026 · ERINNERUNG, FRAGE, AUFGABE, DRINGEND.
// ------------------------------------------------------------
/** Eine Erinnerung an mich selbst (von mir, an mich), im Faden eines Kollegen (`kontext`). */
export function selbstNotiz(m, ich) {
  const me = kennungen(ich);
  return !!m && me.length > 0 && trifft(absender(m), me) && empfaenger(m).length > 0 && empfaenger(m).every((x) => me.includes(x));
}
/** Noch geplant (sichtbarAb in der Zukunft) ? */
export function geplant(m, jetzt = Date.now()) {
  const t = Date.parse((m && m.sichtbarAb) || "");
  return Number.isFinite(t) && t > jetzt;
}
/** Vor `sichtbarAb` sieht nur der Absender die Erinnerung (« geplant für … »). */
export function sichtbarFuer(m, ich, jetzt = Date.now()) {
  return !!m && (!geplant(m, jetzt) || istVon(m, ich));
}
/** Die Art, wie der Schirm sie zeigt : unbekannt → « nachricht » ; eine Aufgabe
 *  von jemandem, der keine geben darf → « nachricht » (Abwehr beim Lesen). */
export function anzeigeArt(m, dispoProfiles = {}, konten = null) {
  const a = (m && m.art) || "nachricht";
  if (!NACHRICHT_ARTEN.includes(a)) return "nachricht";
  if (a === "aufgabe" && !aufgabeGueltig(m, dispoProfiles, konten)) return "nachricht";
  return a;
}
/** Das Profil des Absenders im Register (über Adresse oder Konto). */
export function profilVon(dispoProfiles, m) {
  const von = absender(m);
  return Object.values(dispoProfiles || {}).find((p) => p && von.some((k) => k === em(p.email) || k === em(p.id || p.kontoId))) || null;
}
/** Darf der Absender dieser Aufgabe Aufgaben geben ? (Register, nie die Nachricht selbst.) */
export function aufgabeGueltig(m, dispoProfiles = {}, konten = null) {
  if (!m || m.art !== "aufgabe") return false;
  // 06.11 (relecture P2C, mn1) : liegt die SERVER-Lesung vor (dispo_team_konten), zählt NUR sie —
  // das Register und `from` schreibt der Client. Ein aktives Konto mit Geber-Profil, sonst keine Aufgabe.
  if (Array.isArray(konten)) {
    // Mit Konto (fromId) gilt NUR das Konto — eine zusätzlich gefälschte Adresse zählt nicht.
    const k = em(m.fromId) ? konten.find((x) => x && em(x.id) === em(m.fromId)) : konten.find((x) => x && em(x.email) === em(m.from));
    return !!k && k.aktiv !== false && darfAufgabeGeben(k.drole);
  }
  const p = profilVon(dispoProfiles, m);
  return !!p && darfAufgabeGeben(p.drole);
}
/** Die Antwort des Empfängers setzen — eine, änderbar, bis der Fragende sie gesehen hat. */
export function antwortSetzen(msgs, id, wert, wer, jetzt = new Date().toISOString()) {
  const k = kennungen(wer);
  return liste(msgs).map((m) => {
    if (!m || m.id !== id || m.art !== "frage") return m;
    if (!liste(m.antworten).includes(wert) || trifft(absender(m), k) || !trifft(empfaenger(m), k)) return m;
    if (m.antwort && m.antwort.gesehen) return m;
    return { ...m, antwort: { wert, am: jetzt, von: em(wer && typeof wer === "object" ? wer.email : wer) } };
  });
}
/** Meine Frage hat eine Antwort, die ich noch nicht gesehen habe. */
export function antwortOffen(m, ich) {
  return !!m && m.art === "frage" && !!m.antwort && !m.antwort.gesehen && istVon(m, ich);
}
/** Beim Öffnen des Fadens : die Antworten als gesehen vermerken. */
export function antwortenGesehen(msgs, ich, kollege, jetzt = new Date().toISOString()) {
  const ids = new Set(faden(msgs, ich, kollege).filter((m) => antwortOffen(m, ich)).map((m) => m.id));
  if (!ids.size) return liste(msgs);
  return liste(msgs).map((m) => (m && ids.has(m.id) ? { ...m, antwort: { ...m.antwort, gesehen: jetzt } } : m));
}
/** Der Stand einer Aufgabe in der Blase. */
/** 11.11 (Audit K14) : gibt es in meinem Faden mit dem Kollegen eine Aufgabe, die noch offen ist ? (die Puce « Aufgaben » der Liste) */ export const offeneAufgabeMit = (msgs, ich, kollege, jetzt = Date.now()) => faden(msgs, ich, kollege, jetzt).some((m) => m.art === "aufgabe" && !m.zurueckgezogen && !(m.aufgabe && m.aufgabe.status === "erledigt")); export function aufgabeErledigtSetzen(msgs, id, jetzt = new Date().toISOString()) {
  return liste(msgs).map((m) => (m && m.id === id && m.aufgabe && m.aufgabe.id ? { ...m, aufgabe: { ...m.aufgabe, status: "erledigt", erledigtAm: jetzt } } : m));
}

/** Ungelesen : an mich (An oder CC), nicht von mir, mein Vermerk fehlt. */
export function istUngelesen(m, ich, jetzt = Date.now()) {
  const me = kennungen(ich);
  if (!m || !me.length || vorStichtag(m.ts) || geplant(m, jetzt)) return false;
  // 06.11 : eine fällige Erinnerung an mich selbst zählt wie eine Nachricht an mich.
  const vonMir = trifft(absender(m), me) && !(m.sichtbarAb && selbstNotiz(m, ich));
  return !vonMir && trifft(empfaenger(m), me) && !trifft(liste(m.readBy).map(em), me);
}

/** Je Absender (Adresse) die Zahl meiner ungelesenen Nachrichten. */
export function ungelesenJeAbsender(msgs, ich, jetzt = Date.now()) {
  const aus = {};
  const plus = (k) => { if (k) aus[k] = (aus[k] || 0) + 1; };
  for (const m of liste(msgs)) {
    // 06.11 : die Antwort auf meine Frage kommt beim Fragenden als Ungelesenes an.
    if (antwortOffen(m, ich)) plus(em(m.antwort.von));
    if (!istUngelesen(m, ich, jetzt)) continue;
    plus(selbstNotiz(m, ich) ? em(m.kontext) || em(m.from) : em(m.from) || em(m.fromId));
  }
  return aus;
}

/** Die Ids, die beim Öffnen des Fadens als gelesen gelten. */
export function zuMarkieren(msgs, ich, kollege) {
  const k = kennungen(kollege);
  return faden(msgs, ich, kollege).filter((m) => (trifft(absender(m), k) || selbstNotiz(m, ich)) && istUngelesen(m, ich)).map((m) => m.id);
}

/** Mein Vermerk auf genau diesen Ids — die anderen bleiben dieselben Objekte.
 *  Vermerkt werden Adresse UND Konto (der Showroom liest die Adresse). */
export function gelesenSetzen(msgs, ich, ids, jetzt = new Date().toISOString()) {
  const me = kennungen(ich).reverse();
  const set = new Set(liste(ids));
  const k = kennungen(ich)[0];
  return liste(msgs).map((m) => {
    if (!m || !set.has(m.id)) return m;
    const da = liste(m.readBy).map(em);
    const fehlt = me.filter((x) => !da.includes(x));
    if (!fehlt.length) return m;
    // 06.11 · Teil 4.1 : wann gelesen (für « Gelesen 15:44 ») — gelesen heißt auch zugestellt.
    const am = { [k]: jetzt };
    return { ...m, readBy: [...liste(m.readBy), ...fehlt], gelesenAm: zeitKartenVereinigen(m.gelesenAm, am),
      zugestellt: zeitKartenVereinigen(m.zugestellt, am) };
  });
}

/** Gelesen-Quittung für MEINE Nachricht an den Kollegen. */
export function gelesenVom(m, kollege) {
  return !!m && trifft(liste(m.readBy).map(em), kennungen(kollege));
}

// ------------------------------------------------------------
//  ③ ZUSAMMENFÜHREN — der Unterschied alt → neu, auf die Serverliste.
// ------------------------------------------------------------
const vereinigt = (a, b) => [...new Set([...liste(a), ...liste(b)].map(em).filter(Boolean))];
// 06.11 · Teil 4 : Vermerke (gelesen, zugestellt) und Reaktionen werden FELD FÜR FELD
// zusammengeführt — nie das Feld eines anderen Geräts mit einem alten Bild überschrieben.
const OHNE = ["readBy", "zugestellt", "gelesenAm", "reaktionen"];
const ohneReadBy = (m) => { const rest = { ...(m || {}) }; for (const k of OHNE) delete rest[k]; return JSON.stringify(rest); };
const vermerkeSetzen = (aus, felder) => { for (const [k, v] of Object.entries(felder)) { if (v === undefined) delete aus[k]; else aus[k] = v; } return aus; };

/** h2-bis : was ein Abgleich an der Serverliste geändert hat — Zahlen, nie Inhalte
 *  (für die Zeile im Verlauf). */
export function abgleichZahlen(vorher, nachher) {
  const a = new Set(liste(vorher).map((m) => m && m.id)), b = new Set(liste(nachher).map((m) => m && m.id));
  return { neu: [...b].filter((id) => !a.has(id)).length, weg: [...a].filter((id) => !b.has(id)).length };
}

export function nachrichtenZusammenfuehren(server, alt, neu) {
  const s = liste(server).filter((m) => m && m.id);
  const a = new Map(liste(alt).filter((m) => m && m.id).map((m) => [m.id, m]));
  const n = new Map(liste(neu).filter((m) => m && m.id).map((m) => [m.id, m]));
  const weg = new Set([...a.keys()].filter((id) => !n.has(id)));
  const sIds = new Set(s.map((m) => m.id));
  const aus = [];
  for (const m of s) {
    if (weg.has(m.id)) continue;                 // ausdrücklich gelöscht
    const mn = n.get(m.id), ma = a.get(m.id);
    if (!mn || mn === ma) { aus.push(m); continue; }
    const felder = ma && ohneReadBy(ma) === ohneReadBy(mn) ? m : { ...m, ...mn };
    aus.push(vermerkeSetzen({ ...felder, readBy: vereinigt(m.readBy, mn.readBy) }, {
      zugestellt: zeitKartenVereinigen(m.zugestellt, mn.zugestellt),
      gelesenAm: zeitKartenVereinigen(m.gelesenAm, mn.gelesenAm),
      // m5 (relecture P4) : sans « alt », la base du diff est VIDE — on ajoute, on ne retire rien aux autres.
      reaktionen: reaktionenZusammenfuehren(m.reaktionen, ma ? ma.reaktionen : {}, mn.reaktionen),
    }));
  }
  for (const m of n.values()) if (!a.has(m.id) && !sIds.has(m.id)) aus.push(m);   // neu
  return aus;
}

// ------------------------------------------------------------
//  ④ EMPFEHLUNG → AUFGABE (koordinationRepository.todoSpeichern)
// ------------------------------------------------------------
/** 06.11 (relecture M1) : der Name des Absenders — nie seine Adresse, auch nicht
 *  aus einem alten fromName, der eine Adresse war. */
export const absenderName = (m) => nameSauber(m && m.fromName) || nameAusEmail(m && m.from) || "Kollege";

/** Die Aufgabe, die der EMPFÄNGER aus einer Empfehlung übernimmt. Eine
 *  Aufgabe je Empfehlung (`clientRequestId` = Id der Nachricht). */
export function empfehlungAlsAufgabe(m, { drole, name = "", vonDrole = null } = {}) {
  if (!m || m.art !== "empfehlung") throw new Error("Keine Empfehlung");
  if (!clean(drole)) throw new Error("Kein Profil");
  const beschreibung = [clean(m.text),
    m.bezug && m.bezug.titel ? "Bezug: " + clean(m.bezug.titel) : "",
    "Empfehlung von " + absenderName(m)].filter(Boolean).join("\n\n");
  return {
    titel: clean(m.titel) || clean(m.text).slice(0, 80) || "Empfehlung",
    beschreibung, besitzerRolle: clean(drole), besitzerName: clean(name) || null,
    prioritaet: "wichtig", status: "offen", quelle: "zugewiesen",
    zugewiesenVon: clean(vonDrole) || null, gesetztVon: absenderName(m),
    clientRequestId: "dm-empf-" + m.id,
    dateien: m.dateiId ? [{ dateiId: m.dateiId, name: m.dateiName || "Datei" }] : [],
  };
}

/** 06.11.2026 · Die direkte Aufgabe (art « aufgabe ») — DERSELBE Weg wie die
 *  Empfehlung : der EMPFÄNGER legt sie über koordinationRepository an, und nur,
 *  wenn der Absender sie geben darf (aufgabeGueltig). Eine je Nachricht. */
export function nachrichtAlsAufgabe(m, { drole, name = "", vonDrole = null, dispoProfiles = {}, besitzerId = null } = {}) {
  if (!m || m.art !== "aufgabe") return empfehlungAlsAufgabe(m, { drole, name, vonDrole });
  if (!aufgabeGueltig(m, dispoProfiles)) throw new Error("Keine Aufgabe : der Absender darf keine Aufgaben geben");
  if (!clean(drole)) throw new Error("Kein Profil");
  const notiz = clean(m.text) !== clean(m.titel) ? clean(m.text) : "";
  return {
    titel: clean(m.titel) || "Aufgabe",
    beschreibung: [notiz, "Aufgabe von " + absenderName(m)].filter(Boolean).join("\n\n"),
    besitzerRolle: clean(drole), besitzerName: clean(name) || null, ...(clean(besitzerId) ? { besitzerId: clean(besitzerId) } : {}),
    prioritaet: m.dringend ? "kritisch" : "wichtig", status: "offen", quelle: "zugewiesen",
    zugewiesenVon: clean(vonDrole) || null, gesetztVon: absenderName(m),
    deadline: m.faellig ? new Date(m.faellig).toISOString() : null,
    clientRequestId: "dm-aufg-" + m.id,
    dateien: m.dateiId ? [{ dateiId: m.dateiId, name: m.dateiName || "Datei" }] : [],
  };
}

/** Die Nachricht, mit dem Vermerk der übernommenen Aufgabe (Stand « offen »). */
export function aufgabeVermerkt(msgs, id, aufgabeId, jetzt = new Date().toISOString()) {
  return liste(msgs).map((m) => (m && m.id === id ? { ...m, aufgabe: { id: clean(aufgabeId), am: jetzt, ...(m.art === "aufgabe" ? { status: "offen" } : {}) } } : m));
}

// ------------------------------------------------------------
//  ⑤ DIE GLOCKE — nur an das KONTO des Empfängers (`konto:<id>`).
//
//  WARUM NICHT `dispo:<drole>` : diese Adresse erreicht ALLE Träger des
//  Profils und dazu das Administrator-Profil (notifications/logic.js, n°59) —
//  eine private Nachricht würde so zu einer Mitteilung an Dritte. `konto:<id>`
//  ist die einzige persönliche Adresse der Disposition (Q21) ; das Konto kennt
//  die Präsenz (jede Dispo-Sitzung trägt `kontoId`). Kennt sie es nicht (der
//  Kollege war seit der Einführung nie da), gibt es KEINE Glocke : er sieht
//  die Nachricht mit ihrem Zähler, sobald er die App öffnet.
//  Die Glocke trägt NIE den Text — nur « Neue Nachricht von <Vorname> ».
// ------------------------------------------------------------
/** 06.11 · Der kurze Titel je Art — nie der Text, nie eine Adresse. */
export const GLOCKE_TITEL = Object.freeze({
  nachricht: "Neue Nachricht von ", frage: "Neue Frage von ", aufgabe: "Neue Aufgabe von ",
  empfehlung: "Neue Empfehlung von ", verweis: "Neuer Verweis von ", erinnerung: "Erinnerung von ",
  antwort: "Antwort von ", audio: "Sprachnachricht von ",
});
export function dmGlocke(m, kontoId, { art = null, wer: werName = null } = {}) {
  const k = clean(kontoId);
  if (!m || !m.id || !k) return null;
  if ([m.from, ...liste(m.to), ...liste(m.cc)].some(istTestkonto)) return null;   // nie ein Push von / an ein Testkonto
  const a = art || (NACHRICHT_ARTEN.includes(m.art) ? m.art : "nachricht");
  const wer = werName || vorname(m.fromName, m.from);
  return {
    id: "dm:" + m.id + (a === "antwort" ? ":antwort:" + clean(m.antwort && m.antwort.am) : "") + ":konto:" + k,
    an: "konto:" + k,
    typ: DM_GLOCKE_TYP,
    prioritaet: m.dringend ? "kritisch" : "wichtig",   // 06.11 : « Dringend » = die höchste Stufe der Kette
    titel: (GLOCKE_TITEL[a] || GLOCKE_TITEL.nachricht) + wer,
    text: "Im Dispo-Team öffnen, um sie zu lesen.",
    ziel: { dispoTeam: a === "antwort" ? em(m.antwort && m.antwort.von) : em(m.from) },
    // 06.11 · Teil C : eine Erinnerung klingelt erst ab `sichtbarAb` — die Uhr (push-uhr) liefert sie dann.
    ...(a !== "antwort" && m.sichtbarAb ? { sichtbarAb: m.sichtbarAb } : {}),
  };
}

// ------------------------------------------------------------
//  ⑥ ZEIT — « seit 09:12 », « vor 5 Min. », « gestern 17:40 ».
// ------------------------------------------------------------
const zwei = (n) => String(n).padStart(2, "0");
const alsDatum = (ts) => new Date(typeof ts === "number" ? ts : String(ts || ""));
export function uhrzeit(ts) {
  const d = alsDatum(ts);
  return Number.isNaN(d.getTime()) ? "" : zwei(d.getHours()) + ":" + zwei(d.getMinutes());
}
export function zeitLabel(ts, jetzt = Date.now()) {
  const d = alsDatum(ts);
  const t = d.getTime();
  if (Number.isNaN(t)) return "";
  const diff = Math.max(0, jetzt - t);
  if (diff < 60000) return "gerade eben";
  if (diff < 3600000) return "vor " + Math.floor(diff / 60000) + " Min.";   // 11.11 (Audit D2) : volle Minuten — nie « vor 60 Min. »
  const tag = (x) => x.getFullYear() * 10000 + x.getMonth() * 100 + x.getDate();
  if (tag(d) === tag(new Date(jetzt))) return "heute " + uhrzeit(t);
  const h = new Date(jetzt); if (tag(d) === tag(new Date(h.getFullYear(), h.getMonth(), h.getDate() - 1))) return "gestern " + uhrzeit(t);   // 11.11 (Audit D1) : der KALENDERTAG davor — « jetzt − 24 h » fiel nach dem 23-Stunden-Sonntag auf den Samstag
  return zwei(d.getDate()) + "." + zwei(d.getMonth() + 1) + ". " + uhrzeit(t);
}

// ------------------------------------------------------------
//  ⑦ 06.11.2026 · VERWEIS — ein Objekt der App statt eines Bildschirmfotos.
//  Nur, was SCHON geladen ist (data.weeks, data.stammdaten, der Cache von
//  Fuhrpark und Dokumentregister) : keine neue Abfrage. Das Ziel ist eine
//  Adresse der Maison (lib/navigation/adresse.js) : dieselbe, die Retour und
//  ein geteilter Link öffnen ; `go` urteilt wie immer über das Recht.
// ------------------------------------------------------------
const tageWort = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const blockName = (b, d = null) => clean(d != null ? (b && b.titles || [])[d] : (b && b.titles || []).find(Boolean));

/** Alle Kandidaten : { typ, id, label, … } — gefiltert nach `suche`. */
export function verweisKandidaten({ data = null, fahrzeuge = [], dokumente = [] } = {}, suche = "", max = 40) {
  const aus = [];
  for (const w of liste(data && data.weeks)) {
    liste(w && w.blocks).forEach((b, bi) => {
      const titel = blockName(b);
      if (!titel || !w.tag) return;
      aus.push({ typ: "baustelle", id: w.tag + "|" + bi, tag: w.tag, bi, label: titel + " · " + clean(w.tag) });
      liste(b.titles).forEach((t, d) => { if (clean(t)) aus.push({ typ: "schicht", id: w.tag + "|" + bi + "|" + d, tag: w.tag, bi, tagIdx: d, label: clean(t) + " · " + (tageWort[d] || d) + " · " + clean(w.tag) }); });
    });
  }
  for (const m of liste(data && data.stammdaten && data.stammdaten.mitarbeiter)) if (m && m.id != null && clean(m.name)) aus.push({ typ: "mitarbeiter", id: String(m.id), label: clean(m.name) });
  for (const f of liste(fahrzeuge)) if (f && f.id != null) aus.push({ typ: "fahrzeug", id: String(f.id), label: clean(f.kennzeichen || f.name || f.bezeichnung) || String(f.id) });
  for (const d of liste(dokumente)) { const id = d && (d.id || d.wurzel); if (id != null) aus.push({ typ: "dokument", id: String(id), label: clean(d.titel || d.name || d.dateiName || d.art) || String(id) }); }
  const q = suchForm(suche);
  return (q ? aus.filter((k) => suchForm(k.label).includes(q) || suchForm(k.typ).includes(q)) : aus).slice(0, max);
}

/** Wohin ein Verweis führt, und ob es das Objekt noch gibt.
 *  { da: true | false | null (nicht geladen — man weiß es nicht), label, ziel } */
export function verweisAufloesen(v, { data = null, fahrzeuge = null, dokumente = null } = {}) {
  const x = verweisNorm(v);
  if (!x) return { da: false, label: "", ziel: null };
  const weeks = data && Array.isArray(data.weeks) ? data.weeks : null;
  if (x.typ === "baustelle" || x.typ === "schicht") {
    if (!weeks) return { da: null, label: x.label, ziel: { view: "plan" } };
    const [tag, biS, dS] = x.id.split("|");
    const w = weeks.find((y) => y && y.tag === (x.tag || tag));
    const bi = Number.isInteger(x.bi) ? x.bi : Number(biS);
    const b = w && liste(w.blocks)[bi];
    const name = b && (x.typ === "schicht" ? blockName(b, Number.isInteger(x.tagIdx) ? x.tagIdx : Number(dS)) : blockName(b));
    return name ? { da: true, label: x.label, ziel: { view: "plan", montag: w.monday, objekt: { art: "kasten", bi } } } : { da: false, label: x.label, ziel: null };
  }
  if (x.typ === "mitarbeiter") {
    const ma = data && data.stammdaten && Array.isArray(data.stammdaten.mitarbeiter) ? data.stammdaten.mitarbeiter : null;
    if (!ma) return { da: null, label: x.label, ziel: null };
    return ma.some((m) => m && String(m.id) === x.id) ? { da: true, label: x.label, ziel: { view: "bestaetigungen", objekt: { art: "person", id: x.id } } } : { da: false, label: x.label, ziel: null };
  }
  const quelle = x.typ === "fahrzeug" ? fahrzeuge : dokumente;
  if (!Array.isArray(quelle)) return { da: null, label: x.label, ziel: x.typ === "fahrzeug" ? { view: "fzliste" } : { view: "datencenter" } };
  const da = quelle.some((y) => y && String(x.typ === "fahrzeug" ? y.id : (y.id || y.wurzel)) === x.id);
  if (!da) return { da: false, label: x.label, ziel: null };
  return { da: true, label: x.label, ziel: x.typ === "fahrzeug" ? { view: "fzliste" } : { view: "datencenter", objekt: { art: "datencenter", dok: x.id } } };
}

/** Der Pfad des Ziels ("/" ohne Ziel). */
export const verweisPfad = (ziel) => (ziel ? adresseBauen(ziel) : "/"); /** 11.11 (Audit K5) : NUR die Baustellen — erst filtern, dann kürzen (vorher : 60 Kandidaten samt Schichten, dann gefiltert → nur die ersten Wochen wählbar). */ export const baustellenKandidaten = (quellen, max = 200) => verweisKandidaten(quellen || {}, "", Infinity).filter((k) => k.typ === "baustelle").slice(0, max);

/** Das Ziel öffnen : dieselbe Adresse wie Retour (popstate), ohne App.jsx. */
export function verweisOeffnen(ziel) {
  const pfad = verweisPfad(ziel);
  if (pfad === "/" || typeof window === "undefined") return false;
  try {
    window.history.pushState({ josanOrt: pfad }, "", pfad + window.location.search);
    window.dispatchEvent(typeof PopStateEvent === "function" ? new PopStateEvent("popstate", { state: { josanOrt: pfad } }) : new Event("popstate"));
    return true;
  } catch { return false; }
}

/** HOTFIX 11.11 (Team-Glocke) : la cible d'une cloche → le fil de KommTeam. Le groupe Dispo
 *  (« gruppe:dispo ») ouvre le fil Team, un groupe Team (« g:<id> ») son fil, « alle » le fil Alle,
 *  une adresse la conversation à deux (« dm:<email> »). Avant : tout partait en « dm:… ». */
export function dtZielFaden(a) {
  if (/^(?:ma|bs):./i.test(String(a || "").trim())) return String(a).trim();   // SMART-3 26.12 : der Chat einer Person oder einer Baustelle, mit seiner Kennung wie sie ist (Groß und Klein zählt)
  const z = em(a);
  if (!z) return null;
  if (z === "gruppe:dispo" || z === "team") return "team";
  if (z === "alle" || z === "sakra-kanal") return z;   // HOTFIX 21.11 : « sakra-kanal » = FIX.sakra (kommAnsicht.js) — le lien LN « Im Team öffnen » ouvre le fil Sakra
  if ((z.startsWith("g:") && z.length > 2) || (z.startsWith("dm:") && z.length > 3)) return z;   // MA-1 26.12 : « dm:<adresse> » ist schon der Faden (zielZuFaden), nicht « dm:dm:… »
  if (z.startsWith("anf:") && z.length > 4) return z;   // 24.12 : la réponse à « Kannst du einspringen? » ouvre sa carte (panneau Anforderungen)
  return "dm:" + z;
}
/** « anf:<id> » → l'id (en minuscules, comme em()), sinon "". */
export const dtZielAnfrage = (a) => { const z = em(a); return z.startsWith("anf:") ? z.slice(4) : ""; };

/** Das Fenster öffnen — von überall (Leiste, Glocke). Die Kopfleiste hört zu. */
export const OEFFNEN_EREIGNIS = "dispoteam:oeffnen";
let dtAusstehend = null; export function dtAusstehendNehmen() { const e = dtAusstehend; dtAusstehend = null; return e; }   /* 09.11 Proprietaire : la cible attend l'écran Team (KommTeam la prend au montage) */ export function dispoTeamOeffnen(email = "") {
  dtAusstehend = (/^(?:ma|bs):./i.test(String(email || "").trim()) ? String(email).trim() : em(email)) || null; try {
    if (typeof window !== "undefined" && typeof CustomEvent === "function")
      window.dispatchEvent(new CustomEvent(OEFFNEN_EREIGNIS, { detail: { email: em(email) } }));
  } catch { /* ohne Fenster kein Ereignis */ }
}

/** 03.11.2026 · Diagnose (coordination) : « Dispo-Präsenz : SUBSCRIBED /
 *  CHANNEL_ERROR <raison> / TIMED_OUT, n en ligne » — pour voir la cause sans
 *  deviner. `zustand` = kanalZustand(PRAESENZ_KANAL) ; `praesenz` = le magasin. */
export function praesenzDiagnose(zustand, praesenz) {
  const n = personenVon(praesenz).length;
  if (!zustand || !zustand.status) return { status: "NICHT GEÖFFNET", grund: null, online: n, text: "nicht geöffnet · " + n + " online" };
  const grund = zustand.status === "SUBSCRIBED" ? null : (zustand.grund || null);
  return { status: zustand.status, grund, online: n, text: zustand.status + (grund ? " " + grund : "") + " · " + n + " online" };
}
