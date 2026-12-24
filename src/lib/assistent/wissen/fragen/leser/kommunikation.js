// JOSAN · Fragen des Katalogs : KOMMUNIKATION (kom-f1 … kom-f3). Jamais le texte d'un message : combien, qui, quand, et dans quel fil déjà ouvert à ce profil.
// kom-f3 : qui a OUVERT une cloche n'est lisible par personne d'autre ; ce que la maison mesure, c'est la Schicht changée et pas encore confirmée à nouveau (bestaetigung/logic.js).
import { wochenStatus } from "../../../../../modules/bestaetigung/logic.js";
import { weekEinsaetze } from "../../../../woche.js";
import { DROLE_LABEL } from "../../../../roles.js";
import { isoDay, dayDate } from "../../../../dates.js";
import { satz, zahlWort, datum, tagWort, txt, liste, einmal, zeitpunkt, plusTage, tagVon, istOrt, istPerson, uhr, zeitraum, inZeit, wochenIn, nichtGelesen, ohnePlan } from "../werkzeug.js";
import { seitWann } from "./planung.js";
import { abteilungIn } from "./koordination.js";

const MSGS = { view: "msgs" };
const autor = (m) => (txt(m.rolle) ? DROLE_LABEL[m.rolle] || "Büro" : txt(m.von).includes("@") ? "Büro" : txt(m.von) || "ohne Namen");
/** « seit 5 Stunden » : le nombre dit, sinon une heure. */
const ZAHLWORT = { zwei: 2, drei: 3, vier: 4, funf: 5, fuenf: 5, "fünf": 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, elf: 11, "zwölf": 12, zwolf: 12, zwoelf: 12 };   // Z0 24.12 : « seit zwei Stunden » wurde als eine Stunde gelesen
const stundenIn = (text) => { const m = /(\d{1,3})\s*(?:std|stunden?|heures?|h\b|hours?|saat|godzin|ore\b)/i.exec(txt(text)); if (m) return Math.max(1, +m[1]); const w = /\b(zwei|drei|vier|f(?:ü|ue|u)nf|sechs|sieben|acht|neun|zehn|elf|zw(?:ö|oe|o)lf)\s+stunden\b/i.exec(txt(text)); return w ? ZAHLWORT[w[1].toLowerCase()] || 1 : 1; };
const wartezeit = (min) => (min >= 2880 ? `${Math.floor(min / 1440)} Tagen` : min >= 120 ? `${Math.floor(min / 60)} Stunden` : "einer Stunde");

export const KOMMUNIKATION = {
  "kom-f1": {
    titel: "Chat der Baustelle", quelle: "Chat der Baustellen", braucht: ["bauChat"],
    leser(x) {
      const seit = seitWann(x), tag = x.f.zeit.genannt === "tag", bis = tag && seit < plusTage(x.heute, -1) ? seit : x.heute, wort = bis === seit ? `Am ${datum(seit)}` : `Seit ${datum(seit)}`;
      const je = new Map();
      for (const f of liste(x.q.bauChat).filter((y) => istOrt(x, y.baustelle))) for (const m of liste(f.nachrichten)) {
        const t = tagVon(m.ts); if (!t || t < seit || t > bis) continue; const k = txt(f.baustelle) || "ohne Baustelle", a = je.get(k) || []; a.push(m); je.set(k, a);
      }
      const l = [...je].map(([ort, ms]) => ({ ort, n: ms.length, wer: einmal(ms.map(autor)), zuletzt: ms.map((m) => txt(m.ts)).sort().pop() })).sort((a, b) => b.zuletzt.localeCompare(a.zuletzt)), n = l.reduce((s, y) => s + y.n, 0);
      const grenze = "Was geschrieben wurde, steht nur im Chat selbst.", ort = x.f.baustelle ? ` im Chat ${x.f.baustelle}` : "";
      if (!n) return satz(`${wort} gibt es keine neue Nachricht${ort || " in den Chats der Baustellen"}.`, [], { ziel: MSGS });
      return satz(`${wort}: ${zahlWort(n, "neue Nachricht", "neue Nachrichten")}${ort || ` in ${l.length === 1 ? "einem Chat" : `${l.length} Chats`}`}.`,
        l.map((y) => ({ text: `${y.ort}: ${zahlWort(y.n, "Nachricht", "Nachrichten")} von ${y.wer.join(", ")}, zuletzt ${zeitpunkt(y.zuletzt)}`, ziel: MSGS })), { ziel: MSGS, grenze });
    },
  },
  "kom-f2": {
    titel: "Unbeantwortete Nachrichten", quelle: "Postfächer der Abteilungen, die dein Profil lesen darf, und Mitarbeiter-Nachrichten", braucht: ["chatFaeden"], gern: ["maNachrichten"],
    leser(x) {
      const { faeden, abteilungen } = x.q.chatFaeden, ab = abteilungIn(x.f.text), h = stundenIn(x.f.text), ms = x.jetzt.getTime();
      // Z0 24.12 : die Mitarbeiter-Nachrichten (state:msgs), die das Büro noch nicht gelesen hat, zählen mit : « Jetzt erledigen » zählte 3, Wily sagte « keine ». Nach einer Abteilung gefragt : nur ihr Postfach.
      const post = ab ? [] : liste(x.q.maNachrichten).map((m) => ({ wer: m.wer, maId: m.maId, abteilung: "das Büro (Mitarbeiter-Nachrichten)", letzteTs: m.letzteTs }));
      if (!liste(abteilungen).length && !post.length) return { gemessen: false, recht: true, kopf: "Dein Profil hat kein eigenes Postfach für Mitarbeiter.", zeilen: [], ziel: MSGS };
      const l = [...liste(faeden).filter((f) => !f.archiviert && !f.vomBuero && (!ab || f.abteilungId === ab.id)), ...post].filter((f) => !x.f.person || istPerson(x, f.wer, f.maId))
        .map((f) => ({ ...f, min: (ms - Date.parse(f.letzteTs)) / 60000 })).filter((f) => f.min >= h * 60).sort((a, b) => b.min - a.min);
      const grenze = `Gezählt ist jede letzte Nachricht eines Mitarbeiters ohne Antwort danach, auch wenn sie keine Frage ist.${x.q.maNachrichten == null && !ab ? " Die Mitarbeiter-Nachrichten sind nicht gelesen." : " Bei den Mitarbeiter-Nachrichten zählt, was das Büro noch nicht gelesen hat."}`, wo = ab ? ` an ${ab.label}` : "";
      if (!l.length) return satz(`Keine Nachricht${wo} wartet seit mehr als ${wartezeit(h * 60)} auf Antwort.`, [], { ziel: MSGS, grenze });
      return satz(`${zahlWort(l.length, "Nachricht wartet", "Nachrichten warten")}${wo} seit mehr als ${wartezeit(h * 60)} auf Antwort, die älteste seit ${wartezeit(l[0].min)}.`,
        l.map((f) => ({ text: `${txt(f.wer)} an ${txt(f.abteilung)}: seit ${zeitpunkt(f.letzteTs)}`, ziel: MSGS })), { ziel: MSGS, grenze });
    },
  },
  "kom-f3": {
    titel: "Planänderung nicht bestätigt", quelle: "Wochenplan und Bestätigungen", braucht: ["plan", "bestStand"], auch: ["unbest"],
    leser(x) {
      const ziel = { view: "unbest" }, z = x.f.zeit.genannt ? zeitraum(x.f) : null, zeilen = [];
      const W = (z ? wochenIn(x, z) : x.weeks).filter((y) => y && y.monday && isoDay(dayDate(y.monday, 6)) >= x.heute);
      if (!W.length) return ohnePlan(x, this.titel, null, ziel);
      for (const w of W) {
        const st = wochenStatus(w, x.q.bestStand.conf, x.q.bestStand.conf2);
        for (const e of weekEinsaetze(w)) {
          const iso = isoDay(dayDate(w.monday, e.tag)); if (!e || !txt(e.name) || (st.get(e.id) || {}).st !== "geaendert" || iso < x.heute || (z && !inZeit(iso, z)) || !istOrt(x, e.baustelle) || !istPerson(x, e.name, e.maId)) continue;
          zeilen.push({ iso, name: txt(e.name), text: `${txt(e.name)}: ${tagWort(iso)}, ${txt(e.baustelle)}${uhr(e) ? `, ${uhr(e)}` : ""}` });
        }
      }
      const grenze = "Ob jemand die Meldung nur geöffnet hat, sehe ich nicht. Gezählt ist, wer die geänderte Schicht noch nicht neu bestätigt hat.", wer = einmal(zeilen.map((y) => y.name));
      if (!wer.length) return satz("Alle geänderten Schichten sind neu bestätigt.", [], { ziel, grenze });
      return satz(`${zahlWort(wer.length, "Person hat", "Personen haben")} eine geänderte Schicht noch nicht neu bestätigt.`, zeilen.sort((a, b) => a.iso.localeCompare(b.iso) || a.name.localeCompare(b.name)).map(({ text }) => ({ text, ziel })), { ziel, grenze });
    },
  },
};
