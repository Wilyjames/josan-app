// ============================================================
//  Z1 · F5b (13.12.2026) — PLANUNG · MITTEILUNGEN (concept ch. 6 : « Eine Nachricht wird eine Aufgabe an ihrem
//  Objekt; offene Anfragen nach Wirkung gereiht »). Clé zwilling:modul_verhalten_1213. Logique PURE, aucune écriture.
//
//  Matière : les messages que l'écran tient déjà (`msgs`, filtrés par SA règle de visibilité `sichtbar`), le registre
//  des personnes et le Wochenplan (data.weeks). Le TEXTE d'un message n'est jamais repris (il peut parler de paie ou de
//  santé) : seuls le thème, l'attente et l'objet.
//   · OFFENE ANFRAGE : le dernier message visible d'un fil vient de la personne (personne n'a encore répondu) ;
//   · SON OBJET : la prochaine Schicht de cette personne au plan (jour, Baustelle) — c'est là que la réponse agit ;
//   · NACH WIRKUNG : Schicht aujourd'hui ou demain → rouge ; d'ici 3 jours ou thème « Problem » → orange ; sinon info ;
//     à rang égal, la Schicht la plus proche, puis l'attente la plus longue.
//  « wird eine Aufgabe » : aucune porte de cet écran ne crée de tâche — rien n'est créé ici ; la ligne nomme l'objet,
//  le geste ouvre le fil (le geste d'hier de l'écran).
// ============================================================
import { weekEinsaetze, geplanteSchicht } from "../../../lib/woche.js";
import { dayDate, isoDay } from "../../../lib/dates.js";
import { TOPICS, msgTopic } from "../../../lib/roles.js";
import { namensSchluessel } from "../../../lib/format.js";

const TAGE = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const plus = (t, n) => { const d = new Date(`${t}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const tageZwischen = (a, b) => Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 86400000);
const kurz = (t) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(t || "")); return m ? `${TAGE[new Date(`${t}T12:00:00Z`).getUTCDay()]} ${m[3]}.${m[2]}.` : ""; };
const warteText = (h) => (h < 1 ? "seit < 1 Std." : h < 48 ? `seit ${Math.floor(h)} Std.` : `seit ${Math.floor(h / 24)} Tagen`);

/** Les Schichten à venir (≥ heute, 14 jours) par personne : clés id:<maId> et n:<nom>. */
export function kommendeSchichten(weeks = [], heute = "") {
  const bis = plus(heute, 14);
  const m = new Map();
  const add = (k, s) => { if (!k) return; const l = m.get(k) || []; l.push(s); m.set(k, l); };
  for (const w of Array.isArray(weeks) ? weeks : []) {
    let l;
    try { l = weekEinsaetze(w); } catch { l = []; }
    for (const e of l) {
      if (!geplanteSchicht(e)) continue;
      const d = dayDate(w.monday, e.tag); const iso = d ? isoDay(d) : "";
      if (!iso || iso < heute || iso > bis) continue;
      const s = { iso, von: e.von || "", baustelle: e.baustelle || "" };
      if (e.maId) add(`id:${e.maId}`, s);
      if (e.name) add(`n:${namensSchluessel(e.name)}`, s);
    }
  }
  for (const l of m.values()) l.sort((a, b) => (a.iso + a.von).localeCompare(b.iso + b.von));
  return m;
}

/** Le Befund des Mitteilungen. `jetzt` : ms ; `heute` : jour de Berlin (ISO). */
export function msgsBefund({ msgs = [], mitarbeiter = [], weeks = [], sichtbar = () => true, heute = "", jetzt = Date.now(), oeffnen = null } = {}) {
  const sch = kommendeSchichten(weeks, heute);
  const zeilen = [];
  let ungelesen = 0;
  for (const ma of Array.isArray(mitarbeiter) ? mitarbeiter : []) {
    if (!ma || !ma.id) continue;
    const faden = (Array.isArray(msgs) ? msgs : []).filter((m) => m && m.maId === ma.id && m.ts && sichtbar(m));
    if (!faden.length) continue;
    const letzte = faden.reduce((a, b) => (String(b.ts) > String(a.ts) ? b : a));
    if (letzte.from !== "ma") continue;
    const offen = faden.filter((m) => m.from === "ma" && String(m.ts) > String((faden.filter((x) => x.from !== "ma").reduce((a, b) => (!a || String(b.ts) > String(a.ts) ? b : a), null) || {}).ts || ""));
    const neu = offen.some((m) => !m.rd);
    if (neu) ungelesen++;
    const erste = offen.reduce((a, b) => (String(b.ts) < String(a.ts) ? b : a), letzte);
    const h = Math.max(0, (Number(jetzt) - Date.parse(erste.ts)) / 3600000);
    const s = (sch.get(`id:${ma.id}`) || sch.get(`n:${namensSchluessel(ma.name || "")}`) || [])[0] || null;
    const tage = s ? tageZwischen(heute, s.iso) : null;
    const thema = msgTopic(letzte);
    const problem = thema === "problem";
    const ton = tage !== null && tage <= 1 ? "rot" : (tage !== null && tage <= 3) || problem ? "orange" : "info";
    const rang = ton === "rot" ? 0 : ton === "orange" ? 1 : 2;
    zeilen.push({
      key: ma.id, tag: TOPICS[thema] || "Allgemein", klein: warteText(h), wer: ma.name || "Person",
      was: s ? `Schicht ${kurz(s.iso)}${s.von ? ` ${s.von}` : ""}${s.baustelle && s.baustelle !== "—" ? ` · ${s.baustelle}` : ""}` : "keine Schicht in 14 Tagen",
      grund: tage === 0 ? "Antwort vor der Schicht heute nötig" : tage === 1 ? "Antwort vor der Schicht morgen nötig" : tage !== null && tage <= 3 ? `Schicht in ${tage} Tagen` : problem ? "Problem gemeldet, noch ohne Antwort" : "noch ohne Antwort",
      warum: [`${offen.length} Nachricht${offen.length === 1 ? "" : "en"} ohne Antwort${neu ? ", ungelesen" : ""}.`, s ? "Die Antwort wirkt auf diese Schicht: sie ist das Objekt der Anfrage." : "Kein Einsatz im Plan der nächsten 14 Tage."],
      ton, rang, tage: tage === null ? 99 : tage, h, maId: ma.id,
    });
  }
  zeilen.sort((a, b) => (a.rang - b.rang) || (a.tage - b.tage) || (b.h - a.h));
  const dringend = zeilen.filter((z) => z.ton === "rot").length;
  const erste = zeilen[0];
  return {
    titel: zeilen.length ? (dringend ? `${dringend} Anfrage${dringend === 1 ? "" : "n"} vor einer Schicht heute oder morgen` : `${zeilen.length} offene Anfrage${zeilen.length === 1 ? "" : "n"}, nach Wirkung gereiht`) : "Jede Anfrage hat ihre Antwort",
    sub: "Offen heißt: die letzte Nachricht im Faden kommt von der Person. Gereiht nach der nächsten Schicht, an der die Antwort wirkt; der Text bleibt im Faden.",
    ruhig: !zeilen.length,
    ruhigText: "Jede Anfrage in den sichtbaren Themen hat ihre Antwort",
    zahlen: [
      { n: zeilen.length, text: "offen", ton: zeilen.length ? "orange" : "ok" },
      { n: dringend, text: "vor Schicht", ton: dringend ? "rot" : "ok" },
      { n: ungelesen, text: "ungelesen", ton: ungelesen ? "orange" : "ok" },
    ],
    zeilen,
    listeLabel: "Offene Anfragen nach Wirkung",
    aktion: erste && typeof oeffnen === "function" ? { text: `Faden ${erste.wer} öffnen`, anker: "zwilling.msgs-oeffnen", los: () => oeffnen(erste.maId) } : null,
  };
}
