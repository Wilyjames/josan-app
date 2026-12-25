// ============================================================
//  FONCTIONS-1 · 25.12.2026 — WAS MAN VOR DEM JA LIEST (Schlüssel vernetzung:alle_tueren_1225).
//  Der Auftrag trägt nur Abdrücke, nie einen Namen. Bis hier stand deshalb « Schicht: KW 53|0|4 · Wer: 1x9k… » in der Liste : niemand konnte entscheiden.
//  Hier wird der Fund beim Anzeigen neu gelesen, mit den Rechten dieser Sitzung, und als Satz gesagt (`worauf`, wie beim Lohn). Es wird nichts gespeichert.
//  Eine medizinische Frist nennt weder Art noch Datum : es steht nur da, was das Dossier selbst sagt.
// ============================================================
import { dayDate, isoDay } from "../../dates.js";
import { ich } from "../ich.js";
import { nurVorschlagAn, PLANUNG } from "../nurVorschlag1225.js";

const L = (l) => (Array.isArray(l) ? l.filter(Boolean) : []), txt = (v) => String(v ?? "").trim();
const tagWort = (v) => { const m = /^(\d{4})-(\d\d)-(\d\d)/u.exec(txt(v)); return m ? `${m[3]}.${m[2]}.${m[1]}` : ""; };
const satz = (...t) => [...new Set(t.map(txt).filter(Boolean))].join(" · "), spanne = (von, bis) => (von && bis && von !== bis ? `${tagWort(von)} bis ${tagWort(bis)}` : tagWort(von || bis));
const zahl = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;
export const WORTE = Object.freeze({ weg: "Nicht mehr offen", ungelesen: "Gerade nicht gelesen", recht: "Nur für Zuständige lesbar" });

const FRISCH = 60000, GELESEN = new Map();
/** Zehn Aufträge derselben Tür lesen einmal, nicht zehnmal. Eine gefallene Lesung wird nicht behalten. */
const einmal = (was, lesen) => { const z = GELESEN.get(was); if (z && Date.now() - z.am < FRISCH) return z.p; const p = Promise.resolve().then(lesen); GELESEN.set(was, { am: Date.now(), p }); p.catch(() => GELESEN.delete(was)); return p; };
export const _worteVergessen = () => GELESEN.clear();

/** Die Sätze je Tür. `H` : dieselben Leser wie Fund und Schritt (alleTueren1225.js). */
export const tuerenWorte = (H) => {
  const lies = (was) => einmal(was, H[was]), name = async (id) => { const m = L((await lies("plan")).sd.mitarbeiter).find((x) => txt(x.id) === id); return txt(m && m.name); };
  const projekt = async (id) => { const p = L(await lies("projekte")).find((x) => txt(x.id) === txt(id)); return p ? txt(p.titel) || txt(p.name) || L(p.anrs).map(txt).join(", ") || "Projekt ohne Titel" : ""; };
  return {
    fahrzeug: async (e) => {
      const l = await lies("bedarfe"); if (!l) return WORTE.ungelesen; const m = /fz-bedarf:\d{4}-\d\d-\d\d:(.+):(\d{4}-\d\d-\d\d)_(\d{4}-\d\d-\d\d)$/u.exec(L(l).find((x) => H.abdruck(x) === e.ding) || ""); if (!m) return "";
      return satz(await name(m[1]) || "Person nicht gefunden", spanne(m[2], m[3]));
    },
    gesammelt: async (e) => satz(e.tag, zahl(Number(e.anzahl) || 0, "Schicht", "Schichten")),
    fahrt: async (e) => {
      const t = L(await lies("unpassend")).find((x) => H.fahrtStand(x) === e.fahrt); if (!t) return e.tag ? satz(tagWort(e.tag), WORTE.weg) : "";
      return satz(t.ort, tagWort(t.tag), t.nachher === "ende" ? "die Fahrt wird beendet" : "Fahrer oder Mitfahrer werden dem Plan angepasst");
    },
    anfrage: async (e) => { const a = L(await lies("anfragen")).find((x) => H.abdruck(x.clientRequestId) === e.anfrage); return a ? txt(a.titel) : ""; },
    fakt: async (e) => { const x = L((await lies("fakten")).liste).find((y) => H.abdruck(y.key) === e.fakt); return x ? satz(await name(txt(x.mitarbeiterId)) || "Person nicht gefunden", x.notiz) : ""; },
    projekt: async (e) => projekt(e.id),
    doku: async (e) => { const p = await projekt(e.id), m = /^(\d{4})-W(\d\d)$/u.exec(txt(e.kw)); return p ? satz(p, m ? `KW ${Number(m[2])}/${m[1]}` : e.kw) : ""; },
    ohneProjekt: async (e) => txt(e.ding).replace(/^ohne-projekt:/u, ""),
    absage: async (e) => {
      const [kw, block, tag] = txt(e.schicht).split("|"), w = L((await lies("plan")).weeks).find((x) => txt(x.tag) === kw), b = w && L(w.blocks)[Number(block)]; if (!b) return "";
      const ort = txt((b.titles || [])[Number(tag)]), d = dayDate(w.monday, Number(tag)), x = L(await lies("abgelehnt")).find((y) => y.schicht === e.schicht && y.wer === e.wer);
      return satz(ort, d ? tagWort(isoDay(d)) : "", x ? `abgelehnt von ${L(x.namen).join(", ")}` : WORTE.weg);
    },
    kette: (kette) => async (e) => { const k = H.vorschlaege(kette).find((x) => H.abdruck(x.objektId) === e.objekt); if (!k && !H.gelesen()) return WORTE.ungelesen; return k ? satz(k.person, k.name, k.baustelle, k.frist ? `Frist ${tagWort(k.frist)}` : "", k.schichten ? zahl(k.schichten, "Schicht", "Schichten") : "") : ""; },
    aushang: async (e) => { const x = L(await lies("aushaenge")).find(({ a }) => txt(a.id) === txt(e.aushangId)); return x ? satz(x.a.titel || "Aushang", x.offen.length ? `${zahl(x.offen.length, "Bestätigung fehlt", "Bestätigungen fehlen")}` : WORTE.weg) : ""; },
    nachtrag: async (e) => { const n = L(await lies("nachtraege")).find((x) => txt(x.id) === txt(e.id)); return n ? satz(`Nachtrag ${txt(n.nr)}`.trim(), n.titel || n.text) : ""; },
  };
};
/** 25.12. (ordre du Chef) : l'Einsatzleitung dit Ja à toute la planification, elle lit donc aussi de quoi il s'agit. */
const liest = (g) => !g.darf || g.darf() === true || (nurVorschlagAn() && PLANUNG.includes(g.ablauf) && (ich() || {}).drole === "einsatzleiter");
/** Eine Tür mit ihrem Satz : ohne Recht wird nichts gelesen, ein gefallenes Lesen zeigt nie den rohen Abdruck. */
export const mitWorten = (g, wort) => (wort ? { ...g, worauf: async (e = {}) => { if (!liest(g)) return WORTE.recht; try { return (await wort(e)) || WORTE.weg; } catch { return WORTE.ungelesen; } } } : g);
