// ============================================================
//  S5-LAGE · 23.12.2026 — « Kann nicht » am Telefon schreibt nur eine Nachricht (state:msgs) ; der Plan sagt weiter « bestätigt ».
//  Die Lage nennt diese Absage mit ihrer Uhrzeit (C2-UEBUNG, M1). Dieselbe Regel wie das Telefon (maHeute/tagesStand.js#absageOffen) :
//  zurückgenommen, « Ich kann doch kommen » oder danach bestätigt ⇒ keine Absage mehr. Rein, ohne Lesung ; der Grund bleibt in der Nachricht.
//  Recht : nur wer « Mitteilungen » öffnen darf und das Thema der Nachricht liest (roles.js), wie bisher.
// ============================================================
import { dateLabel, isoDay } from "../../lib/dates.js";
import { msgTopic, themenVon } from "../../lib/roles.js";
import { absageOffen } from "../maHeute/tagesStand.js";
import { KRANK_WARTET, krankZuerstAn } from "../abwesenheit/ersatzSchichten.js";

/** → (einsatz, datum) => Uhrzeit der Nachricht (ISO) oder null ; null statt der Funktion : dieses Profil liest keine Mitteilungen. */
/** A1 (24.12, antraege:krank_zuerst_1224) : une Krankmeldung pas encore bestätigt compte comme une Absage de ces jours-là ; le mot reste « Absage », la maladie n'est pas nommée ici.
 *  Droit : seulement qui ouvre déjà « Anträge ». → ISO ou null. */
function krankAm(antraege, e, datum) {
  const iso = isoDay(datum), a = e && e.maId && iso ? antraege.find((x) => x && x.typ === "krank" && KRANK_WARTET.includes(x.status) && x.maId === e.maId && String(x.von || "").slice(0, 10) <= iso && iso <= String(x.bis || x.von || "").slice(0, 10)) : null;
  return a ? String(a.erstellt || a.ts || "") : null;
}
export function absageLeser({ msgs, drole, erlaubt = [], statusMap = null, antraege = null }) {
  const krank = krankZuerstAn() && Array.isArray(antraege) && erlaubt.includes("antr") ? antraege : null;
  if (!Array.isArray(msgs) || !erlaubt.includes("msgs")) return krank ? (e, datum) => krankAm(krank, e, datum) : null;
  const themen = themenVon(drole), nur = msgs.filter((m) => m && m.from === "ma" && themen.includes(msgTopic(m)));
  return (e, datum) => {
    const m = e && e.maId ? absageOffen({ msgs: nur, maId: e.maId, baustelle: e.baustelle, tagText: dateLabel(datum), bst: (statusMap && statusMap.get && statusMap.get(e.id)) || null }) : null;
    return m ? m.ts || "" : krank ? krankAm(krank, e, datum) : null;
  };
}
const uhr = (ts) => { const d = new Date(ts); return ts && !Number.isNaN(d.getTime()) ? d.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" }) : ""; };
/** « Absage gemeldet 06:10 », « 2 Absagen gemeldet, zuletzt 06:10 ». */
export function absageText(liste) {
  const l = liste || [], u = uhr([...l].sort().pop());
  if (!l.length) return "";
  return l.length === 1 ? `Absage gemeldet${u ? ` ${u}` : ""}` : `${l.length} Absagen gemeldet${u ? `, zuletzt ${u}` : ""}`;
}
