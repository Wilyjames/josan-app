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
//  ① PRÄSENZ `state:dispopraesenz` : ein Objekt Sitzung → Eintrag
//     { email, name, drole, kontoId, seit, bis }. Gleiche Regel wie
//     `plan:praesenz:<tag>` (data/repositories/planung.js) : TTL 90 s, Takt
//     30 s nur bei sichtbarer Seite, beim Verlassen sofort weg. Dazu, je
//     E-Mail, EIN Merkzettel `z:<email>` = { email, name, drole, kontoId,
//     zuletzt } — « zuletzt gesehen » und das Konto, an das die Glocke geht.
//     Die Zahl der Merkzettel ist durch die Zahl der Dispo-Zugänge begrenzt.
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

export const PRAESENZ_KEY = "state:dispopraesenz";
export const NACHRICHTEN_KEY = "state:dispomsgs";
/** 90 s : drei verpasste Schläge, dann gilt man als offline. */
export const PRAESENZ_TTL_MS = 90000;
/** 30 s : der Takt, solange die Seite sichtbar ist. */
export const PRAESENZ_TAKT_MS = 30000;
export const ZULETZT_PRAEFIX = "z:";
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

/** Der Vorname — für die Glocke : « Neue Nachricht von Annie ». */
export function vorname(name, email = "") {
  const n = clean(name);
  if (n && !n.includes("@")) return n.split(/\s+/)[0];
  return clean(email).split("@")[0] || "Kollege";
}

// ------------------------------------------------------------
//  ① PRÄSENZ
// ------------------------------------------------------------

/** Nur die Sitzungseinträge (ohne Merkzettel), noch nicht abgelaufen. */
export function sitzungenLebend(roh, jetzt = Date.now()) {
  const o = roh && typeof roh === "object" && !Array.isArray(roh) ? roh : {};
  return Object.entries(o)
    .filter(([k, e]) => !k.startsWith(ZULETZT_PRAEFIX) && e && typeof e === "object"
      && em(e.email) && zahl(e.bis) > jetzt)
    .map(([sitzung, e]) => ({ sitzung, email: em(e.email), name: clean(e.name), drole: clean(e.drole),
      kontoId: clean(e.kontoId) || null, seit: e.seit || null, bis: zahl(e.bis) }));
}

/** Je E-Mail EIN Eintrag (zwei Tabs = eine Person), der früheste « seit ». */
export function praesenzJePerson(roh, jetzt = Date.now(), { ohneSitzung = null } = {}) {
  const je = new Map();
  for (const e of sitzungenLebend(roh, jetzt)) {
    if (ohneSitzung && e.sitzung === ohneSitzung) continue;
    const a = je.get(e.email);
    if (!a) { je.set(e.email, { ...e, sitzungen: 1 }); continue; }
    a.sitzungen += 1;
    if (String(e.seit || "") && (!a.seit || String(e.seit) < String(a.seit))) a.seit = e.seit;
    if (e.bis > a.bis) a.bis = e.bis;
    if (!a.name && e.name) a.name = e.name;
    if (!a.kontoId && e.kontoId) a.kontoId = e.kontoId;
  }
  return [...je.values()].sort((x, y) => String(x.seit || "").localeCompare(String(y.seit || "")));
}

/** Die Merkzettel : E-Mail → { name, drole, kontoId, zuletzt }. */
export function zuletztGesehen(roh) {
  const aus = {};
  const o = roh && typeof roh === "object" && !Array.isArray(roh) ? roh : {};
  for (const [k, e] of Object.entries(o)) {
    if (!k.startsWith(ZULETZT_PRAEFIX) || !e || typeof e !== "object") continue;
    const mail = em(e.email) || em(k.slice(ZULETZT_PRAEFIX.length));
    if (!mail) continue;
    aus[mail] = { email: mail, name: clean(e.name), drole: clean(e.drole), kontoId: clean(e.kontoId) || null,
      zuletzt: zahl(e.zuletzt) || null };
  }
  return aus;
}

/** Das Konto (profiles.id) eines Kollegen — aus seiner lebenden Sitzung oder
 *  seinem Merkzettel. `null`, wenn er sich seit der Einführung nie gezeigt hat. */
export function kontoIdVon(roh, email, jetzt = Date.now()) {
  const m = em(email);
  if (!m) return null;
  const lebend = praesenzJePerson(roh, jetzt).find((p) => p.email === m);
  if (lebend && lebend.kontoId) return lebend.kontoId;
  const z = zuletztGesehen(roh)[m];
  return (z && z.kontoId) || null;
}

/** Der neue Wert nach MEINEM Schlag : abgelaufene Sitzungen fallen, meine
 *  Sitzung wird (neu) gesetzt, mein Merkzettel nachgeführt. Rein. */
export function praesenzNachSchlag(roh, sitzung, ich, jetzt = Date.now()) {
  const alt = roh && typeof roh === "object" && !Array.isArray(roh) ? roh : {};
  const mail = em(ich && ich.email);
  if (!sitzung || !mail) return { wert: alt, geaendert: false };
  const vorher = alt[sitzung] && typeof alt[sitzung] === "object" ? alt[sitzung] : null;
  const gleich = !!vorher && em(vorher.email) === mail && clean(vorher.drole) === clean(ich.drole)
    && clean(vorher.name) === clean(ich.name) && clean(vorher.kontoId) === clean(ich.kontoId);
  // Ein Schlag, der nichts Neues sagt, schreibt nicht (wie plan:praesenz) —
  // sonst ginge der Schlüssel alle 30 s je Tab ins Netz.
  if (gleich && zahl(vorher.bis) > jetzt + PRAESENZ_TTL_MS / 3) return { wert: alt, geaendert: false };
  const neu = {};
  for (const [k, e] of Object.entries(alt)) {
    if (k.startsWith(ZULETZT_PRAEFIX)) { neu[k] = e; continue; }
    if (k === sitzung) continue;
    if (e && typeof e === "object" && zahl(e.bis) > jetzt) neu[k] = e;
  }
  neu[sitzung] = {
    email: mail, name: clean(ich.name), drole: clean(ich.drole), kontoId: clean(ich.kontoId) || null,
    seit: (gleich || (vorher && em(vorher.email) === mail)) && vorher.seit ? vorher.seit : new Date(jetzt).toISOString(),
    bis: jetzt + PRAESENZ_TTL_MS,
  };
  neu[ZULETZT_PRAEFIX + mail] = { email: mail, name: clean(ich.name), drole: clean(ich.drole),
    kontoId: clean(ich.kontoId) || (alt[ZULETZT_PRAEFIX + mail] && alt[ZULETZT_PRAEFIX + mail].kontoId) || null,
    zuletzt: jetzt };
  return { wert: neu, geaendert: true };
}

/** Der Wert nach meinem Abschied : meine Sitzung fällt sofort, der Merkzettel
 *  behält « zuletzt » = jetzt. Rein. */
export function praesenzNachAbschied(roh, sitzung, jetzt = Date.now()) {
  const alt = roh && typeof roh === "object" && !Array.isArray(roh) ? roh : {};
  if (!sitzung || !alt[sitzung]) return { wert: alt, geaendert: false };
  const neu = {};
  for (const [k, e] of Object.entries(alt)) {
    if (k === sitzung) continue;
    if (!k.startsWith(ZULETZT_PRAEFIX) && !(e && typeof e === "object" && zahl(e.bis) > jetzt)) continue;
    neu[k] = e;
  }
  const mail = em(alt[sitzung].email);
  const z = neu[ZULETZT_PRAEFIX + mail];
  if (mail && z) neu[ZULETZT_PRAEFIX + mail] = { ...z, zuletzt: jetzt };
  return { wert: neu, geaendert: true };
}

/** Die Liste für die Leiste : alle Dispo-Kollegen (ohne mich), online zuerst
 *  (nach « seit »), dann offline (nach « zuletzt », Name). */
export function teamListe({ dispoProfiles = {}, praesenz = {}, ich = "", jetzt = Date.now(), ungelesen = {} } = {}) {
  const me = em(ich);
  const lebend = new Map(praesenzJePerson(praesenz, jetzt).map((p) => [p.email, p]));
  const merk = zuletztGesehen(praesenz);
  const alle = new Map();
  for (const p of Object.values(dispoProfiles || {})) {
    const m = em(p && p.email);
    if (m) alle.set(m, { email: m, name: clean(p.name), drole: clean(p.drole) });
  }
  // Wer gerade da ist, aber (noch) kein Profil im Register hat, fehlt nicht.
  for (const p of lebend.values()) if (!alle.has(p.email)) alle.set(p.email, { email: p.email, name: p.name, drole: p.drole });
  const online = [], offline = [];
  for (const k of alle.values()) {
    if (k.email === me) continue;
    const l = lebend.get(k.email);
    const z = merk[k.email];
    const zeile = { ...k, name: k.name || (l && l.name) || (z && z.name) || "", drole: k.drole || (l && l.drole) || (z && z.drole) || "",
      online: !!l, seit: l ? l.seit : null, zuletzt: z ? z.zuletzt : null, ungelesen: zahl(ungelesen[k.email]) };
    (l ? online : offline).push(zeile);
  }
  online.sort((a, b) => String(a.seit || "").localeCompare(String(b.seit || "")) || a.email.localeCompare(b.email));
  offline.sort((a, b) => (zahl(b.zuletzt) - zahl(a.zuletzt)) || String(a.name || a.email).localeCompare(String(b.name || b.email), "de"));
  return { online, offline };
}

// ------------------------------------------------------------
//  ② NACHRICHTEN
// ------------------------------------------------------------
const liste = (x) => (Array.isArray(x) ? x : []);
const empfaenger = (m) => [...liste(m && m.to), ...liste(m && m.cc)].map(em).filter(Boolean);

/** Der Fehler einer Nachricht, oder null. */
export function nachrichtFehler(n) {
  const x = n || {};
  if (!em(x.from)) return "Kein Absender";
  if (!liste(x.to).map(em).filter(Boolean).length) return "Empfänger wählen";
  if (x.art && !NACHRICHT_ARTEN.includes(x.art)) return "Unbekannte Art";
  if (x.art === "empfehlung" && !clean(x.titel)) return "Titel der Empfehlung fehlt";
  if (!clean(x.text) && !clean(x.dateiId)) return "Nachricht eingeben";
  if (clean(x.text).length > TEXT_MAX) return "Nachricht zu lang";
  return null;
}

/** Eine neue Direktnachricht in der Form der Liste. Wirft bei Fehler. */
export function nachrichtBauen({ id, von, vonName = "", an, text = "", art = "nachricht", titel = "",
  dateiId = null, dateiName = null, bezug = null, ts = null } = {}) {
  const roh = {
    id: clean(id) || ("dm-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8)),
    from: clean(von), fromName: clean(vonName),
    to: (Array.isArray(an) ? an : [an]).map(em).filter(Boolean), cc: [],
    text: clean(text), ts: ts || new Date().toISOString(), readBy: [em(von)],
  };
  if (art && art !== "nachricht") roh.art = art;
  if (clean(titel)) roh.titel = clean(titel).slice(0, TITEL_MAX);
  if (clean(dateiId)) { roh.dateiId = clean(dateiId); roh.dateiName = clean(dateiName) || "Datei"; }
  if (bezug && clean(bezug.view)) roh.bezug = { view: clean(bezug.view), titel: clean(bezug.titel) || clean(bezug.view) };
  const f = nachrichtFehler({ ...roh, art: roh.art || "nachricht" });
  if (f) throw new Error(f);
  return roh;
}

/** Ist diese Nachricht ein Gespräch zwischen a und b (in beide Richtungen) ? */
export function zwischen(m, a, b) {
  const x = em(a), y = em(b);
  if (!m || !x || !y || x === y) return false;
  const von = em(m.from);
  return (von === x && empfaenger(m).includes(y)) || (von === y && empfaenger(m).includes(x));
}

/** Der Faden zwischen mir und dem Kollegen — älteste oben, neueste unten. */
export function faden(msgs, ich, kollege) {
  return liste(msgs).filter((m) => zwischen(m, ich, kollege))
    .sort((p, q) => String(p.ts || "").localeCompare(String(q.ts || "")));
}

/** Ungelesen : an mich (An oder CC), nicht von mir, mein Vermerk fehlt. */
export function istUngelesen(m, ich) {
  const me = em(ich);
  return !!m && !!me && em(m.from) !== me && empfaenger(m).includes(me)
    && !liste(m.readBy).map(em).includes(me);
}

/** Je Absender die Zahl meiner ungelesenen Nachrichten. */
export function ungelesenJeAbsender(msgs, ich) {
  const aus = {};
  for (const m of liste(msgs)) if (istUngelesen(m, ich)) aus[em(m.from)] = (aus[em(m.from)] || 0) + 1;
  return aus;
}

/** Die Ids, die beim Öffnen des Fadens als gelesen gelten. */
export function zuMarkieren(msgs, ich, kollege) {
  return faden(msgs, ich, kollege).filter((m) => em(m.from) === em(kollege) && istUngelesen(m, ich)).map((m) => m.id);
}

/** Mein Vermerk auf genau diesen Ids — die anderen bleiben dieselben Objekte. */
export function gelesenSetzen(msgs, ich, ids) {
  const me = em(ich);
  const set = new Set(liste(ids));
  return liste(msgs).map((m) => (m && set.has(m.id) && !liste(m.readBy).map(em).includes(me)
    ? { ...m, readBy: [...liste(m.readBy), me] } : m));
}

/** Gelesen-Quittung für MEINE Nachricht an den Kollegen. */
export function gelesenVom(m, kollege) {
  return !!m && liste(m.readBy).map(em).includes(em(kollege));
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
