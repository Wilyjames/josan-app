import { vorStichtag } from "../notifications/stichtag.js";
import { nameAusEmail } from "../../lib/roles.js";   // 06.11.2026 : jamais un e-mail comme nom   // 03.11.2026 : non-lus comptés à partir du 01.11.2026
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
export const NACHRICHT_ARTEN = ["nachricht", "empfehlung"];
export const TEXT_MAX = 4000;
export const TITEL_MAX = 140;
/** Glocken-Typ der Direktnachricht (notifications/state:notifv2). */
export const DM_GLOCKE_TYP = "dispo_nachricht";

const clean = (s) => String(s == null ? "" : s).trim();
export const em = (e) => clean(e).toLowerCase();
const zahl = (x) => (Number.isFinite(Number(x)) ? Number(x) : 0);

/** Initialen für den Avatar : « Annie Kunz » → « AK », « leo@x » → « LE ». */
export function initialen(name, email = "") {
  const n = clean(name) || clean(email).split("@")[0];
  const teile = n.split(/[\s._-]+/).filter(Boolean);
  if (!teile.length) return "?";
  const s = teile.length > 1 ? teile[0][0] + teile[teile.length - 1][0] : teile[0].slice(0, 2);
  return s.toUpperCase();
}

/** Der Vorname — für die Glocke : « Neue Nachricht von Annie ». Nie die Adresse. */
export function vorname(name, email = "") {
  const n = clean(name);
  if (n && !n.includes("@")) return n.split(/\s+/)[0];
  const v = nameAusEmail(n.includes("@") ? n : email).split(" ")[0] || "";
  return v && !v.endsWith(".") ? v : "Kollege";
}

/** 06.11.2026 · Inhaber : « qu'on ne voie plus les e-mails ; tous ceux de la
 *  Dispo doivent avoir au moins un prénom ». Der Anzeigename einer Dispo-Person :
 *  Name → aus der Adresse (nameAusEmail) → Profil → « Kollege ». NIE die Adresse. */
export function anzeigeName(k, profilName = () => "") {
  const n = clean(k && k.name);
  return (n && !n.includes("@") ? n : "") || nameAusEmail(k && k.email) || nameAusEmail(n) || clean(profilName(k && k.drole)) || "Kollege";
}

// ------------------------------------------------------------
//  ① PRÄSENZ
// ------------------------------------------------------------

/** Was ich in den Kanal lege : Name (nie eine Adresse), Schirm, seit wann. */
export function praesenzNutzlast(ich, ansicht = "", seit = "") {
  const name = clean(ich && ich.name);
  return { name: name.includes("@") ? "" : name, ansicht: clean(ansicht), seit: clean(seit) };
}

const namensForm = (n) => clean(n).toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ");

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
      if (!a) { je.set(schluessel, { email, name, kontoId: kid || null, ansicht: clean(meta && meta.ansicht), seit, sitzungen: 1 }); continue; }
      a.sitzungen += 1;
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
  const lebend = new Map(personenVon(praesenz).filter((p) => em(p.email)).map((p) => [em(p.email), { ...p, email: em(p.email) }]));
  // Im Kanal, aber keinem Eintrag des Registers zuzuordnen : mit seinem Namen
  // sichtbar (online), ohne Adresse — also nicht anschreibbar.
  const ohneAdresse = personenVon(praesenz).filter((p) => !em(p.email) && p.kontoId)
    .map((p) => ({ email: "", kennung: "konto:" + p.kontoId, name: clean(p.name), drole: "", online: true, seit: p.seit || null, zuletzt: null, ungelesen: 0 }));
  const merk = (praesenz && praesenz.zuletzt && typeof praesenz.zuletzt === "object") ? praesenz.zuletzt : {};
  const alle = new Map();
  for (const p of Object.values(dispoProfiles || {})) {
    const m = em(p && p.email);
    if (m) alle.set(m, { email: m, id: em(p.id || p.kontoId) || null, name: clean(p.name), drole: clean(p.drole) });
  }
  // Wer gerade da ist, aber (noch) kein Profil im Register hat, fehlt nicht.
  for (const p of lebend.values()) if (!alle.has(p.email)) alle.set(p.email, { email: p.email, id: em(p.kontoId) || null, name: p.name, drole: "" });
  const online = [], offline = [];
  for (const k of alle.values()) {
    if (k.email === me) continue;
    const l = lebend.get(k.email);
    const z = zahl(merk[k.email]) || null;
    const zeile = { ...k, name: anzeigeName({ name: k.name || (l && l.name) || "", email: k.email }), drole: k.drole || "",
      online: !!l, seit: l ? l.seit : null, zuletzt: z, ungelesen: zahl(ungelesen[k.email]) + (k.id ? zahl(ungelesen[k.id]) : 0) };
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
export function letzteNachrichten(msgs, ich, kollegen) {
  const me = kennungen(ich);
  const aus = new Map();
  if (!me.length) return aus;
  const wem = new Map();
  for (const k of liste(kollegen)) if (k && k.email) for (const x of kennungen(k)) if (!me.includes(x)) wem.set(x, k.email);
  for (const m of liste(msgs)) {
    if (!m) continue;
    const von = absender(m), an = empfaenger(m);
    const ziele = trifft(von, me) ? an : (trifft(an, me) ? von : null);
    if (!ziele) continue;
    for (const e of new Set(ziele.map((x) => wem.get(x)).filter(Boolean))) {
      const a = aus.get(e);
      if (!a || String(m.ts || "") > String(a.ts || "")) aus.set(e, m);
    }
  }
  return aus;
}

/** Die einzeilige Vorschau : { mein, art: "" | "Empfehlung" | "Datei", inhalt, ts }. */
export function nachrichtVorschau(m, ich) {
  if (!m) return null;
  const zeile = (s) => clean(s).replace(/\s+/g, " ").slice(0, 120);
  const empf = m.art === "empfehlung";
  const art = empf ? "Empfehlung" : (clean(m.dateiId) ? "Datei" : "");
  const inhalt = empf ? zeile(m.titel || m.text) : zeile(m.text || (m.dateiId ? m.dateiName : ""));
  return { mein: istVon(m, ich), art, inhalt, ts: m.ts || null };
}

/** Die drei Gruppen der linken Liste. `team` = teamListe(...). */
export function teamGruppen({ team = {}, msgs = [], ich = null, suche = "", profilName = (d) => d } = {}) {
  const on = liste(team.online), off = liste(team.offline);
  const alle = [...on, ...off];
  const letzte = letzteNachrichten(msgs, ich, alle);
  const gespraeche = [], online = [], rest = [];
  for (const k of alle) {
    if (!suchePasst(k, suche, profilName)) continue;
    const m = k.email ? letzte.get(k.email) : null;
    if (m) gespraeche.push({ ...k, letzte: nachrichtVorschau(m, ich) });
    else if (k.online) online.push(k);
    else rest.push(k);
  }
  gespraeche.sort((a, b) => String(b.letzte.ts || "").localeCompare(String(a.letzte.ts || "")) || nachName(a, b));
  rest.sort((a, b) => String(profilName(a.drole) || "").localeCompare(String(profilName(b.drole) || ""), "de") || nachName(a, b));
  return { gespraeche, online, team: rest, zahlOnline: on.length, zahlTeam: alle.length,
    treffer: gespraeche.length + online.length + rest.length };
}

/** Das leere Gespräch rechts : bis zu `n` Abkürzungen — Fäden, Online, dann der Rest. */
export function schnellwahl(gruppen, n = 4) {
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

/** Der Fehler einer Nachricht, oder null. */
export function nachrichtFehler(n) {
  const x = n || {};
  if (!em(x.from) && !em(x.fromId)) return "Kein Absender";
  if (![...liste(x.to), ...liste(x.toIds)].map(em).filter(Boolean).length) return "Empfänger wählen";
  if (x.art && !NACHRICHT_ARTEN.includes(x.art)) return "Unbekannte Art";
  if (x.art === "empfehlung" && !clean(x.titel)) return "Titel der Empfehlung fehlt";
  if (!clean(x.text) && !clean(x.dateiId)) return "Nachricht eingeben";
  if (clean(x.text).length > TEXT_MAX) return "Nachricht zu lang";
  return null;
}

/** Eine neue Direktnachricht in der Form der Liste. Wirft bei Fehler.
 *  `von` / `an` : Adresse oder { email, id } — mit id wird über das Konto
 *  adressiert (fromId, toIds), die Adresse bleibt daneben (alte Leser). */
export function nachrichtBauen({ id, von, vonName = "", an, text = "", art = "nachricht", titel = "",
  dateiId = null, dateiName = null, bezug = null, ts = null } = {}) {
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
export function faden(msgs, ich, kollege) {
  return liste(msgs).filter((m) => zwischen(m, ich, kollege))
    .sort((p, q) => String(p.ts || "").localeCompare(String(q.ts || "")));
}

/** Ungelesen : an mich (An oder CC), nicht von mir, mein Vermerk fehlt. */
export function istUngelesen(m, ich) {
  const me = kennungen(ich);
  return !!m && me.length > 0 && !vorStichtag(m.ts) && !trifft(absender(m), me) && trifft(empfaenger(m), me)
    && !trifft(liste(m.readBy).map(em), me);
}

/** Je Absender (Adresse) die Zahl meiner ungelesenen Nachrichten. */
export function ungelesenJeAbsender(msgs, ich) {
  const aus = {};
  for (const m of liste(msgs)) {
    if (!istUngelesen(m, ich)) continue;
    const k = em(m.from) || em(m.fromId);
    aus[k] = (aus[k] || 0) + 1;
  }
  return aus;
}

/** Die Ids, die beim Öffnen des Fadens als gelesen gelten. */
export function zuMarkieren(msgs, ich, kollege) {
  const k = kennungen(kollege);
  return faden(msgs, ich, kollege).filter((m) => trifft(absender(m), k) && istUngelesen(m, ich)).map((m) => m.id);
}

/** Mein Vermerk auf genau diesen Ids — die anderen bleiben dieselben Objekte.
 *  Vermerkt werden Adresse UND Konto (der Showroom liest die Adresse). */
export function gelesenSetzen(msgs, ich, ids) {
  const me = kennungen(ich).reverse();
  const set = new Set(liste(ids));
  return liste(msgs).map((m) => {
    if (!m || !set.has(m.id)) return m;
    const da = liste(m.readBy).map(em);
    const fehlt = me.filter((k) => !da.includes(k));
    return fehlt.length ? { ...m, readBy: [...liste(m.readBy), ...fehlt] } : m;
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
const ohneReadBy = (m) => { const { readBy: _r, ...rest } = m || {}; return JSON.stringify(rest); };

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
    aus.push({ ...felder, readBy: vereinigt(m.readBy, mn.readBy) });
  }
  for (const m of n.values()) if (!a.has(m.id) && !sIds.has(m.id)) aus.push(m);   // neu
  return aus;
}

// ------------------------------------------------------------
//  ④ EMPFEHLUNG → AUFGABE (koordinationRepository.todoSpeichern)
// ------------------------------------------------------------
/** Die Aufgabe, die der EMPFÄNGER aus einer Empfehlung übernimmt. Eine
 *  Aufgabe je Empfehlung (`clientRequestId` = Id der Nachricht). */
export function empfehlungAlsAufgabe(m, { drole, name = "", vonDrole = null } = {}) {
  if (!m || m.art !== "empfehlung") throw new Error("Keine Empfehlung");
  if (!clean(drole)) throw new Error("Kein Profil");
  const beschreibung = [clean(m.text),
    m.bezug && m.bezug.titel ? "Bezug: " + clean(m.bezug.titel) : "",
    "Empfehlung von " + (clean(m.fromName) || em(m.from))].filter(Boolean).join("\n\n");
  return {
    titel: clean(m.titel) || clean(m.text).slice(0, 80) || "Empfehlung",
    beschreibung, besitzerRolle: clean(drole), besitzerName: clean(name) || null,
    prioritaet: "wichtig", status: "offen", quelle: "zugewiesen",
    zugewiesenVon: clean(vonDrole) || null, gesetztVon: clean(m.fromName) || em(m.from) || null,
    clientRequestId: "dm-empf-" + m.id,
    dateien: m.dateiId ? [{ dateiId: m.dateiId, name: m.dateiName || "Datei" }] : [],
  };
}

/** Die Nachricht, mit dem Vermerk der übernommenen Aufgabe. */
export function aufgabeVermerkt(msgs, id, aufgabeId, jetzt = new Date().toISOString()) {
  return liste(msgs).map((m) => (m && m.id === id ? { ...m, aufgabe: { id: clean(aufgabeId), am: jetzt } } : m));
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
export function dmGlocke(m, kontoId) {
  const k = clean(kontoId);
  if (!m || !m.id || !k) return null;
  const wer = vorname(m.fromName, m.from);
  return {
    id: "dm:" + m.id + ":konto:" + k,
    an: "konto:" + k,
    typ: DM_GLOCKE_TYP,
    prioritaet: "wichtig",
    titel: (m.art === "empfehlung" ? "Neue Empfehlung von " : "Neue Nachricht von ") + wer,
    text: "Im Dispo-Team öffnen, um sie zu lesen.",
    ziel: { dispoTeam: em(m.from) },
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
  if (diff < 3600000) return "vor " + Math.round(diff / 60000) + " Min.";
  const tag = (x) => x.getFullYear() * 10000 + x.getMonth() * 100 + x.getDate();
  if (tag(d) === tag(new Date(jetzt))) return "heute " + uhrzeit(t);
  if (tag(d) === tag(new Date(jetzt - 86400000))) return "gestern " + uhrzeit(t);
  return zwei(d.getDate()) + "." + zwei(d.getMonth() + 1) + ". " + uhrzeit(t);
}

/** Das Fenster öffnen — von überall (Leiste, Glocke). Die Kopfleiste hört zu. */
export const OEFFNEN_EREIGNIS = "dispoteam:oeffnen";
export function dispoTeamOeffnen(email = "") {
  try {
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
