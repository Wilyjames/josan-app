// ============================================================
//  06.11.2026 · DISPO-TEAM — DIE MODERNE NACHRICHT (Teil 4).
//  Inhaber : « une messagerie moderne ». REINE LOGIK, kein React, kein Netz.
//
//  4.1 HAKEN — ein grauer : gesendet, gespeichert, noch nicht zugestellt ;
//      zwei graue : ein Gerät des Empfängers hat sie bekommen (`zugestellt`,
//      vom EMPFÄNGER geschrieben, eine gebündelte Schreibung je Öffnen oder
//      Empfang) ; zwei blaue : gelesen. Uhr : in der lokalen Warteschlange ;
//      « ! » : nicht gesendet.
//  4.2 AKTIV / ABWESEND / OFFLINE — über den bestehenden Präsenzkanal, ein
//      Feld mehr (`zustand`, `abwesendSeit`), nur bei Wechsel gesendet.
//  4.3 STATUS — `status:{text, emoji, bis}` im EIGENEN Eintrag von
//      state:dispoprofiles. Abgelaufen : verschwindet, ohne Schreibung.
//  4.4 REAKTIONEN — `reaktionen:{emoji:[konto…]}` in der Nachricht, über den
//      Unterschied (nachrichtenZusammenfuehren) ; ein zweiter Klick nimmt sie.
//  4.5 « schreibt… », Zitat, Tagestrenner — KEIN Bearbeiten, KEIN Löschen.
// ============================================================
import { kennungen, em, uhrzeit, istVon, geplant, istTestkonto } from "./logic.js";
import { personName } from "../../lib/roles.js";

const clean = (s) => String(s == null ? "" : s).trim();
const liste = (x) => (Array.isArray(x) ? x : []);
const objekt = (x) => (x && typeof x === "object" && !Array.isArray(x) ? x : {});
const empfaengerVon = (m) => [...liste(m && m.toIds), ...liste(m && m.to), ...liste(m && m.cc)].map(em).filter(Boolean);

// ------------------------------------------------------------
//  4.1 HAKEN
// ------------------------------------------------------------
/** Der Schlüssel, unter dem ICH vermerke : das Konto, sonst die Adresse. */
export const meinSchluessel = (ich) => kennungen(ich)[0] || "";

const amVon = (karte, wer) => {
  const k = objekt(karte), ks = kennungen(wer);
  const t = ks.map((x) => k[x]).filter(Boolean).sort();
  return t[0] || null;
};
export const zugestelltAm = (m, kollege) => amVon(m && m.zugestellt, kollege);
export const gelesenAm = (m, kollege) => amVon(m && m.gelesenAm, kollege);

/** Was noch zuzustellen ist : an mich, nicht von mir, fällig, ohne meinen Vermerk. */
export function zuzustellen(msgs, ich, jetzt = Date.now()) {
  const me = kennungen(ich);
  if (!me.length) return [];
  return liste(msgs).filter((m) => m && m.id && !istVon(m, ich) && !geplant(m, jetzt)
    && empfaengerVon(m).some((x) => me.includes(x)) && !zugestelltAm(m, ich)).map((m) => m.id);
}

/** Meinen Zustell-Vermerk auf diese Ids — die anderen bleiben dieselben Objekte. */
export function zugestelltSetzen(msgs, ich, ids, jetzt = new Date().toISOString()) {
  const k = meinSchluessel(ich), set = new Set(liste(ids));
  if (!k || !set.size) return liste(msgs);
  return liste(msgs).map((m) => (m && set.has(m.id) && !zugestelltAm(m, ich) ? { ...m, zugestellt: { ...objekt(m.zugestellt), [k]: jetzt } } : m));
}

/** « wartet » (Uhr) | « fehler » (!) | « gesendet » (✓) | « zugestellt » (✓✓) | « gelesen » (✓✓ blau). */
export function hakenStand(m, kollege, lokal = null) {
  if (lokal === "wartet" || lokal === "fehler") return lokal;
  if (!m) return "gesendet";
  const gelesen = liste(m.readBy).map(em).some((x) => kennungen(kollege).includes(x));
  if (gelesen) return "gelesen";
  return zugestelltAm(m, kollege) ? "zugestellt" : "gesendet";
}

/** « Zugestellt 15:42 · Gelesen 15:44 » — nur, was bekannt ist. */
export function quittungText(m, kollege) {
  const z = zugestelltAm(m, kollege), g = gelesenAm(m, kollege);
  const stand = hakenStand(m, kollege);
  const teile = [];
  if (z) teile.push("Zugestellt " + uhrzeit(z));
  else if (stand === "gesendet") teile.push("Gesendet " + uhrzeit(m && m.ts) + " · noch nicht zugestellt");
  if (g) teile.push("Gelesen " + uhrzeit(g));
  else if (stand === "gelesen") teile.push("Gelesen");
  return teile.join(" · ");
}

/** Zwei Zeit-Karten { schlüssel: ts } : vereinigt, je Schlüssel die FRÜHERE Zeit. */
export function zeitKartenVereinigen(a, b) {
  const aus = { ...objekt(a) };
  for (const [k, t] of Object.entries(objekt(b))) {
    if (!clean(k) || !t) continue;
    if (!aus[k] || String(t) < String(aus[k])) aus[k] = t;
  }
  return Object.keys(aus).length ? aus : undefined;
}

// ------------------------------------------------------------
//  4.2 AKTIV / ABWESEND / OFFLINE
// ------------------------------------------------------------
export const AKTIV_GRENZE_MS = 5 * 60 * 1000;
/** Der Zustand dieses Tabs : sichtbar und eine Geste vor < 5 min → « aktiv ». */
export function aktivZustand({ sichtbar = true, letzte = 0, jetzt = Date.now() } = {}) {
  return sichtbar && jetzt - Number(letzte || 0) < AKTIV_GRENZE_MS ? "aktiv" : "abwesend";
}
/** Mehrere Sitzungen einer Person : aktiv, wenn EINE aktiv ist ; sonst abwesend
 *  seit der jüngsten Abwesenheit. */
export function zustandVereinigen(a, b) {
  const za = (a && a.zustand) || "aktiv", zb = (b && b.zustand) || "aktiv";
  if (za === "aktiv" || zb === "aktiv") return { zustand: "aktiv", abwesendSeit: null };
  const s = [a && a.abwesendSeit, b && b.abwesendSeit].filter(Boolean).sort();
  return { zustand: "abwesend", abwesendSeit: s[s.length - 1] || null };
}

const tagZahl = (d) => d.getFullYear() * 10000 + d.getMonth() * 100 + d.getDate();   const gesternZahl = (jetzt) => { const h = new Date(jetzt); return tagZahl(new Date(h.getFullYear(), h.getMonth(), h.getDate() - 1)); };   // 11.11 (Audit D1) : der Kalendertag davor, nie « jetzt − 24 h » (Zeitumstellung)
/** « heute 12:45 », « gestern 17:40 », « 03.11. 09:12 ». */
export function tagUndZeit(ts, jetzt = Date.now()) {
  const d = new Date(typeof ts === "number" ? ts : String(ts || ""));
  if (Number.isNaN(d.getTime())) return "";
  if (tagZahl(d) === tagZahl(new Date(jetzt))) return "heute " + uhrzeit(d.getTime());
  if (tagZahl(d) === gesternZahl(jetzt)) return "gestern " + uhrzeit(d.getTime());
  return String(d.getDate()).padStart(2, "0") + "." + String(d.getMonth() + 1).padStart(2, "0") + ". " + uhrzeit(d.getTime());
}

/** Für Liste und Kopf : { stufe: "aktiv"|"abwesend"|"offline", text }. */
export function anwesenheit(k, jetzt = Date.now()) {
  if (!k || !k.online) return { stufe: "offline", text: k && k.zuletzt ? "zuletzt " + tagUndZeit(k.zuletzt, jetzt) : "nicht verbunden" };
  if (k.zustand === "abwesend") return { stufe: "abwesend", text: k.abwesendSeit ? "abwesend seit " + uhrzeit(k.abwesendSeit) : "abwesend" };
  return { stufe: "aktiv", text: "aktiv" };
}

// ------------------------------------------------------------
//  4.3 STATUS
// ------------------------------------------------------------
export const STATUS_MAX = 80;
export const STATUS_SCHNELL = Object.freeze([
  { emoji: "📅", text: "Im Termin" }, { emoji: "🏗️", text: "Auf Baustelle" }, { emoji: "☕", text: "Pause" },
  { emoji: "🤒", text: "Krank" }, { emoji: "🌴", text: "Urlaub" },
]);
export const STATUS_DAUER = Object.freeze([
  { id: "stunde", wort: "1 Stunde" }, { id: "heute", wort: "heute" }, { id: "offen", wort: "bis ich es ändere" },
]);

/** { text, emoji, bis } — oder null (leer). Wirft nie. */
export function statusBauen({ text = "", emoji = "", dauer = "offen" } = {}, jetzt = Date.now()) {
  const t = clean(text).slice(0, STATUS_MAX), e = clean(emoji).slice(0, 16);
  if (!t && !e) return null;
  let bis = null;
  if (dauer === "stunde") bis = new Date(jetzt + 3600000).toISOString();
  else if (dauer === "heute") { const d = new Date(jetzt); d.setHours(23, 59, 59, 999); bis = d.toISOString(); }
  return { text: t, emoji: e, bis };
}

/** Der gültige Status, oder null — abgelaufen heißt : nicht da (keine Schreibung). */
export function statusGueltig(s, jetzt = Date.now()) {
  if (!s || typeof s !== "object") return null;
  const t = clean(s.text).slice(0, STATUS_MAX), e = clean(s.emoji).slice(0, 16);
  if (!t && !e) return null;
  if (s.bis) { const b = Date.parse(s.bis); if (!Number.isFinite(b) || b <= jetzt) return null; }
  return { text: t, emoji: e, bis: s.bis || null };
}
export const statusZeile = (s) => (s ? [s.emoji, s.text].filter(Boolean).join(" ") : "");

/** Das Register mit MEINEM Status — nur mein Eintrag ändert sich (dieselben
 *  Objekte für alle anderen). Ohne eigenen Eintrag : unverändert. */
export function statusSetzen(dispoProfiles, ich, status) {
  const alle = objekt(dispoProfiles), mail = em(ich && ich.email);
  const schluessel = Object.keys(alle).find((k) => em(alle[k] && alle[k].email) === mail || em(k) === mail);
  if (!mail || !schluessel) return alle;
  const rest = { ...objekt(alle[schluessel]) }; delete rest.status;
  return { ...alle, [schluessel]: status ? { ...rest, status } : rest };
}

/** Der Status eines Kollegen aus dem Register (über Adresse oder Konto). */
export function statusVon(dispoProfiles, k, jetzt = Date.now()) {
  const ks = kennungen(k);
  const p = Object.values(objekt(dispoProfiles)).find((x) => x && (ks.includes(em(x.email)) || ks.includes(em(x.id || x.kontoId))));
  return statusGueltig(p && p.status, jetzt);
}

// ------------------------------------------------------------
//  4.4 REAKTIONEN, GROSSE EMOJIS
// ------------------------------------------------------------
export const REAKTIONEN_SCHNELL = Object.freeze(["👍", "❤️", "😂", "😮", "😢", "🙏", "✅"]);   // ✅ : 260700 (B.k7-s), décision A 08.11

/** Meine Reaktion umschalten : da → weg (alle meine Kennungen), sonst dazu. */
export function reaktionUmschalten(msgs, id, emoji, ich) {
  const e = clean(emoji), k = meinSchluessel(ich), me = kennungen(ich);
  if (!e || !k) return liste(msgs);
  return liste(msgs).map((m) => {
    if (!m || m.id !== id) return m;
    const r = objekt(m.reaktionen), da = liste(r[e]).map(em);
    const neu = da.some((x) => me.includes(x)) ? da.filter((x) => !me.includes(x)) : [...da, k];
    const rest = { ...r }; delete rest[e];
    const reaktionen = neu.length ? { ...rest, [e]: neu } : rest;
    const ohne = { ...m }; delete ohne.reaktionen;
    return Object.keys(reaktionen).length ? { ...ohne, reaktionen } : ohne;
  });
}

/** Der Unterschied alt → neu der Reaktionen, auf den Stand des Servers. */
export function reaktionenZusammenfuehren(server, alt, neu) {
  const s = objekt(server), a = objekt(alt), n = objekt(neu);
  const aus = {};
  for (const e of new Set([...Object.keys(s), ...Object.keys(a), ...Object.keys(n)])) {
    const la = liste(a[e]).map(em), ln = liste(n[e]).map(em);
    const plus = ln.filter((x) => !la.includes(x)), minus = la.filter((x) => !ln.includes(x));
    const l = [...new Set([...liste(s[e]).map(em).filter((x) => !minus.includes(x)), ...plus])].filter(Boolean);
    if (l.length) aus[e] = l;
  }
  return Object.keys(aus).length ? aus : undefined;
}

/** Für die Blase : [{ emoji, zahl, mein }] in der Reihenfolge der Schnellwahl, dann der Rest. */
export function reaktionenListe(m, ich) {
  const r = objekt(m && m.reaktionen), me = kennungen(ich);
  const rang = (e) => { const i = REAKTIONEN_SCHNELL.indexOf(e); return i < 0 ? 99 : i; };
  return Object.entries(r).map(([emoji, l]) => ({ emoji, zahl: liste(l).length, mein: liste(l).map(em).some((x) => me.includes(x)) }))
    .filter((x) => x.zahl > 0).sort((p, q) => rang(p.emoji) - rang(q.emoji));
}

/** Neue Reaktionen ANDERER auf MEINE Nachrichten (alt → neu) : [{ m, emoji, von }]. */
export function neueReaktionen(alt, neu, ich) {
  const a = new Map(liste(alt).filter((m) => m && m.id).map((m) => [m.id, m])), me = kennungen(ich);
  const aus = [];
  for (const m of liste(neu)) {
    if (!m || !istVon(m, ich)) continue;
    const ra = objekt(a.get(m.id) && a.get(m.id).reaktionen);
    for (const [emoji, l] of Object.entries(objekt(m.reaktionen))) {
      for (const von of liste(l).map(em)) if (!me.includes(von) && !liste(ra[emoji]).map(em).includes(von)) aus.push({ m, emoji, von });
    }
  }
  return aus;
}

/** Die Id der Reaktions-Glocke : EINE je (Nachricht, Reagierender, Empfänger) —
 *  ein anderes Emoji ersetzt sie (Upsert), nie eine zweite Zeile. */
export const reaktionGlockeId = (m, von, kontoId) => "dm:" + clean(m && m.id) + ":reaktion:" + em(von) + ":konto:" + clean(kontoId);
/** Die Glocke einer Reaktion : « Reaktion von <Name>: 👍 » — nie der Text, nur an
 *  den AUTOR, nie an mich selbst. `von` : mein Schlüssel ; `kontoId` : das Konto des Autors. */
export function reaktionGlocke(m, emoji, kontoId, werName, von = "", ich = null) {
  const k = clean(kontoId);
  if (!m || !m.id || !k || !clean(emoji)) return null;
  if (ich && istVon(m, ich)) return null;                                     // meine eigene Nachricht
  if (istTestkonto(m.from) || istTestkonto(ich && ich.email)) return null;     // nie ein Push von / an ein Testkonto
  return {
    id: reaktionGlockeId(m, von || "?", k), an: "konto:" + k, typ: "dispo_nachricht", prioritaet: "info",
    titel: "Reaktion von " + (clean(werName) || "Kollege") + ": " + clean(emoji),
    text: "Im Dispo-Team öffnen.", ziel: { dispoTeam: "" },
  };
}
/** Meine Reaktionen auf diese Nachricht (Emojis, Reihenfolge der Liste). */
export function meineReaktionen(m, ich) {
  const me = kennungen(ich);
  return Object.entries(objekt(m && m.reaktionen)).filter(([, l]) => liste(l).map(em).some((x) => me.includes(x))).map(([e]) => e);
}

// ------------------------------------------------------------
//  Die Vorschau der Liste : « 👍 auf deine Nachricht », solange ich den Faden
//  nicht geöffnet habe. Gesehen merkt sich NUR dieses Gerät (keine Schreibung,
//  kein Ungelesen in der Pastille).
// ------------------------------------------------------------
//  07.11.2026 · m-k (relecture C.rel-dt) : la marque ne porte PLUS l'e-mail du collègue.
//  Le 3e champ est une empreinte courte de sa kennung (« # » + FNV-1a 32 bits, base 36) :
//  stable, assez pour reconnaître « déjà vu » sur CET appareil, et on n'en relit pas l'adresse.
//  Une marque de l'ancienne forme (id|emoji|kennung en clair) se réécrit à la lecture
//  (gesehenLesen) : aucune réaction déjà vue ne réapparaît, et l'e-mail quitte l'appareil.
export const kennungsId = (von) => {
  const s = em(von);
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return "#" + h.toString(36);
};
export const reaktionsMarke = (m, emoji, von) => clean(m && m.id) + "|" + clean(emoji) + "|" + kennungsId(von);
/** Une marque lue sur l'appareil, ramenée à la forme sans e-mail (l'ancienne forme est réécrite, la nouvelle est rendue telle quelle). */
export function markeOhneKennung(marke) {
  const s = String(marke == null ? "" : marke), i = s.lastIndexOf("|");
  if (i < 0) return s;
  const von = s.slice(i + 1);
  return von.startsWith("#") ? s : s.slice(0, i + 1) + kennungsId(von);
}
//  Le magasin des marques vues — SEULEMENT cet appareil (localStorage), 500 marques au plus.
export const GESEHEN_KEY = "josan.dispoteam.reaktionen.gesehen";
const speicherVon = (sp) => sp || (typeof globalThis !== "undefined" && globalThis.localStorage) || null;
export function gesehenLesen(sp) {
  const speicher = speicherVon(sp);
  try {
    const roh = speicher ? JSON.parse(speicher.getItem(GESEHEN_KEY) || "[]") : [];
    const l = Array.isArray(roh) ? roh.map(String) : [];
    const neu = l.map(markeOhneKennung);
    if (neu.some((x, i) => x !== l[i])) gesehenMerken(new Set(neu), speicher);   // ancienne forme : réécrite tout de suite
    return new Set(neu);
  } catch { return new Set(); }
}
export function gesehenMerken(set, sp) {
  const speicher = speicherVon(sp);
  try { if (speicher) speicher.setItem(GESEHEN_KEY, JSON.stringify([...set].map(markeOhneKennung).slice(-500))); } catch { /* privates Fenster */ }
}
/** { kennung des Reagierenden : emoji } — die jüngste ungesehene Reaktion je Kollege auf MEINE Nachrichten. */
export function offeneReaktionen(msgs, ich, gesehen = new Set()) {
  const me = kennungen(ich), aus = {};
  for (const m of liste(msgs)) {
    if (!m || !istVon(m, ich)) continue;
    for (const [emoji, l] of Object.entries(objekt(m.reaktionen))) {
      for (const von of liste(l).map(em)) if (!me.includes(von) && !gesehen.has(reaktionsMarke(m, emoji, von))) aus[von] = emoji;
    }
  }
  return aus;
}
/** Alle Reaktions-Marken eines Fadens (beim Öffnen : gesehen). */
export function reaktionsMarken(msgs) {
  const aus = [];
  for (const m of liste(msgs)) for (const [emoji, l] of Object.entries(objekt(m && m.reaktionen))) for (const von of liste(l)) aus.push(reaktionsMarke(m, emoji, von));
  return aus;
}

/** 4.3 · Den Status schreiben — NUR den eigenen. Ein Versuch für jemand anderen
 *  wird abgewiesen, BEVOR geschrieben wird. Rendet die Promise des Setters. */
export function statusSpeichern({ dispoProfiles, ich, fuer, status, schreiben, rpc = null }) {
  if (!ich || !em(ich.email) || em(fuer && fuer.email) !== em(ich.email)) throw new Error("Nur der eigene Status");
  // M4 (relecture P4) : au serveur, SEULEMENT mon statut — dispo_status_setzen (20261106150050) ne touche que
  // l'entrée de l'appelant ; l'annuaire n'est jamais réécrit en entier.
  if (typeof rpc === "function") {
    const s = status || {};
    return rpc("dispo_status_setzen", { p_text: clean(s.text).slice(0, STATUS_MAX), p_emoji: clean(s.emoji).slice(0, 16), p_bis: s.bis || null });
  }
  const neu = statusSetzen(dispoProfiles, ich, status);
  const alle = objekt(dispoProfiles);
  const geaendert = Object.keys(neu).filter((k) => neu[k] !== alle[k]);
  if (!geaendert.length) throw new Error("Kein eigener Eintrag im Dispo-Verzeichnis");
  if (geaendert.length !== 1 || em(neu[geaendert[0]] && neu[geaendert[0]].email) !== em(ich.email)) throw new Error("Nur der eigene Status");
  return schreiben(neu);
}

/** m7 (relecture finale) : enregistrer MON statut et, en mode serveur, poser tout de suite la vue
 *  locale avec la réponse de dispo_status_setzen (le Realtime de l'annuaire suit) — sans jamais
 *  réécrire l'annuaire. En démo, le setter fait déjà la vue. */
export async function meinStatusSpeichern({ dispoProfiles, ich, status, schreiben, rpc = null, lokal }) {
  const antwort = await statusSpeichern({ dispoProfiles, ich, fuer: ich, status, schreiben, rpc });
  if (typeof rpc === "function" && typeof lokal === "function") {
    lokal(statusSetzen(dispoProfiles, ich, antwort && typeof antwort === "object" ? antwort : null));
  }
  return antwort;
}

/** m-b : die Argumente, mit denen das Panel (MeinStatus) meinStatusSpeichern ruft — im Server-Modus
 *  mit der RPC UND der lokalen Sicht (m7). Gebankt (dispoteam-p4-korrektur). */
export const meinStatusAufruf = ({ dispoProfiles, ich, status, setDispoProfiles, setLokal, rpc = null }) =>
  ({ dispoProfiles, ich, status, schreiben: setDispoProfiles, rpc, lokal: (v) => setLokal({ basis: dispoProfiles, sicht: v }) });

const SEGMENTE = typeof Intl !== "undefined" && Intl.Segmenter ? new Intl.Segmenter("de", { granularity: "grapheme" }) : null;
const BILD = /\p{Extended_Pictographic}|\p{Regional_Indicator}/u;
/** Eine Nachricht aus 1 bis 3 Emojis (und Leerraum) → groß. */
export function nurEmojis(text) {
  const t = String(text == null ? "" : text).replace(/\s+/g, "");
  if (!t || t.length > 40) return false;
  const teile = SEGMENTE ? [...SEGMENTE.segment(t)].map((x) => x.segment) : [...t];
  if (!SEGMENTE) return false;
  return teile.length >= 1 && teile.length <= 3 && teile.every((g) => BILD.test(g));
}

// ------------------------------------------------------------
//  4.5 « schreibt… », Zitat, Tagestrenner
// ------------------------------------------------------------
export const SCHREIBT_TAKT_MS = 3000;
export const SCHREIBT_AUS_MS = 6000;
/** Darf jetzt ein « schreibt » raus ? (höchstens einer je 3 s) */
export const schreibtFaellig = (letzte, jetzt = Date.now()) => !letzte || jetzt - letzte >= SCHREIBT_TAKT_MS;
/** Schreibt der Kollege mir gerade ? (`signale` : { konto: { an, ts } }) */
export function schreibtGerade(signale, kollege, ich, jetzt = Date.now()) {
  if (istTestkonto(kollege && kollege.email) || istTestkonto(ich && ich.email)) return false;
  const me = kennungen(ich);
  return kennungen(kollege).some((k) => {
    const s = objekt(signale)[k];
    return !!s && me.includes(em(s.an)) && jetzt - Number(s.ts || 0) < SCHREIBT_AUS_MS;
  });
}

export const ZITAT_MAX = 120;
/** Das Zitat einer Nachricht, wie die Antwort es trägt. */
export function zitatBauen(m) {
  if (!m || !clean(m.id)) return null;
  const text = clean(m.text) || clean(m.titel) || (m.dateiName ? "📎 " + clean(m.dateiName) : "") || (m.art === "audio" ? "🎤 Sprachnachricht" : "");
  // m3 (relecture P4) : jamais l'e-mail comme « von » — sans fromId, pas de citation.
  if (!clean(m.fromId) || clean(m.fromId).includes("@")) return null;
  return { id: clean(m.id), von: em(m.fromId), name: clean(m.fromName), text: text.slice(0, ZITAT_MAX) };
}
export function zitatNorm(z) {
  if (!z || !clean(z.id) || !clean(z.von) || clean(z.von).includes("@")) return null;
  return { id: clean(z.id), von: em(z.von), name: clean(z.name).includes("@") ? "" : clean(z.name).slice(0, 80), text: clean(z.text).slice(0, ZITAT_MAX) };
}

/** m3 : le nom d'une citation — par la fonction de nom unique (personName), jamais une adresse ;
 *  ma propre citation porte MON nom ; sinon le nom du collègue donné, sinon « Kollege ». */
export function zitatName(z, ich = null, kollegeName = "") {
  if (!z) return "";
  if (ich && kennungen(ich).includes(em(z.von))) return personName(clean(ich.email), null, clean(ich.name));
  const n = clean(z.name);
  return n ? personName("", null, n) : clean(kollegeName) || "Kollege";
}

/** M14 (relecture P4) : une écriture à la fois ; une demande pendant le vol est relancée APRÈS (la dernière gagne). */
export function zustellerBauen(lauf) {
  let fliegt = false, nochmal = null;
  const anstossen = (arg) => {
    if (fliegt) { nochmal = { arg }; return; }
    fliegt = true;
    let p;
    try { p = Promise.resolve(lauf(arg)); } catch { p = Promise.resolve(); }
    p.catch(() => {}).finally(() => {
      fliegt = false;
      if (nochmal) { const n = nochmal; nochmal = null; anstossen(n.arg); }
    });
  };
  return { anstossen };
}

const WOCHENTAG = ["So.", "Mo.", "Di.", "Mi.", "Do.", "Fr.", "Sa."];
const MONAT = ["Jan.", "Feb.", "März", "Apr.", "Mai", "Juni", "Juli", "Aug.", "Sep.", "Okt.", "Nov.", "Dez."];
/** « Heute », « Gestern », « Mo., 3. Nov. » (anderes Jahr : « Mo., 3. Nov. 2025 »). */
export function tagTrenner(ts, jetzt = Date.now()) {
  const d = new Date(typeof ts === "number" ? ts : String(ts || ""));
  if (Number.isNaN(d.getTime())) return "";
  const j = new Date(jetzt);
  if (tagZahl(d) === tagZahl(j)) return "Heute";
  if (tagZahl(d) === gesternZahl(jetzt)) return "Gestern";
  return WOCHENTAG[d.getDay()] + ", " + d.getDate() + ". " + MONAT[d.getMonth()] + (d.getFullYear() !== j.getFullYear() ? " " + d.getFullYear() : "");
}
/** Der Faden mit Trennern : [{ tag, m }] — `tag` nur an der ersten Nachricht eines Tages. */
export function mitTagen(msgs, jetzt = Date.now()) {
  let vorher = null;
  return liste(msgs).map((m) => {
    const t = tagTrenner(m && m.ts, jetzt);
    const tag = t && t !== vorher ? t : null;
    if (t) vorher = t;
    return { tag, m };
  });
}

// ------------------------------------------------------------
//  07.11.2026 · TEAM (onglet de Kommunikation, prototype B.design v6) : la mise
//  en forme du texte — *gras*, _italique_, ~barré~, `code` — et les mentions
//  @Nom. SEULEMENT à l'affichage : le texte enregistré reste le texte tapé
//  (aucune balise, aucun HTML ; le rendu passe par des nœuds React, jamais par
//  innerHTML). Une mention n'envoie rien à personne (pas de cloche « Erwähnung » :
//  c'est une demande du serveur, phase 2).
// ------------------------------------------------------------
const FORMAT_MUSTER = /(\*[^*\n]+\*)|(_[^_\n]+_)|(~[^~\n]+~)|(`[^`\n]+`)|(@[\p{L}\p{N}][\p{L}\p{N}.-]*)/gu;
const FORMAT_ART = { "*": "fett", "_": "kursiv", "~": "durch", "`": "code" };
/** Le texte → [{ t, art }] où art ∈ null | "fett" | "kursiv" | "durch" | "code" | "erwaehnung". */
export function textTeile(text) {
  const s = String(text == null ? "" : text), aus = [];
  let pos = 0;
  const rein = (t, art = null) => { if (!t) return; const l = aus[aus.length - 1]; if (!art && l && !l.art) l.t += t; else aus.push({ t, art }); };
  for (const m of s.matchAll(FORMAT_MUSTER)) {
    const roh = m[0], i = m.index, vor = i > 0 ? s[i - 1] : "";
    // Un signe collé à un mot (mot_clé, a*b*c, e-mail@hôte) n'ouvre rien.
    if (vor && /[\p{L}\p{N}]/u.test(vor)) continue;
    rein(s.slice(pos, i));
    if (roh[0] === "@") rein(roh, "erwaehnung");
    else rein(roh.slice(1, -1), FORMAT_ART[roh[0]]);
    pos = i + roh.length;
  }
  rein(s.slice(pos));
  return aus;
}

//  07.11 · Team : les puces « Alle / Ungelesen / Gruppen » (prototype v6) — un filtre de la LISTE, rien d'enregistré.
export const TEAM_FILTER = Object.freeze([["alle", "Alle"], ["ungelesen", "Ungelesen"], ["gruppen", "Gruppen"]]);
export function teamFiltern(gruppen, filter, gInfo = null) {
  const leer = { ...gruppen, gespraeche: [], online: [], team: [], ehemalige: [] };
  if (filter === "gruppen") return { gruppen: { ...leer, treffer: gInfo ? 1 : 0 }, mitGruppe: !!gInfo };
  if (filter === "ungelesen") {
    const g = gruppen.gespraeche.filter((k) => k.ungelesen > 0), mitGruppe = !!gInfo && gInfo.ungelesen > 0;
    return { gruppen: { ...leer, gespraeche: g, treffer: g.length + (mitGruppe ? 1 : 0) }, mitGruppe };
  }
  return { gruppen, mitGruppe: !!gInfo };
}

//  07.11.2026 · Team, règle de Proprietaire : le bandeau « activer les notifications »
//  n'est visible QUE tant qu'elles sont désactivées sur cet appareil ; une fois
//  actives, plus aucun rappel. Aucun « Später » enregistré (aucune clé écrite :
//  la clé de l'accueil MA n'est jamais touchée — question M1 close).
//  « inaktiv » : on peut activer ici ; « verweigert » : le navigateur bloque, on dit où.
//  Tout le reste (aktiv, pas de support, pas de service worker, chaîne pas prête) : rien.
export const teamPushHinweisSichtbar = (status) => status === "inaktiv" || status === "verweigert";
