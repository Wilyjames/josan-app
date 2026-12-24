// JOSAN · ICH ALS MITARBEITER, die Fragen von MA-3 (S1, 24.12.2026) : was noch offen ist, meine Leistungsnachweise. Nur seine Daten.
import { schichtModell } from "../../../../planNachricht.js";
import { weekEinsaetze } from "../../../../woche.js";
import { gleicherName } from "../../../../format.js";
import { nurIchAn, eigeneEinsaetze } from "../../../../../modules/maHeute/nurIch1219.js";
import { satz, zahlWort, txt, liste, plusTage, tagWort, zeitraum, wochenIn, schichtenIn, nichtGelesen, ohnePlan } from "../werkzeug.js";

const HEUTE = { tab: "heute" }, PLAN = { tab: "plan" };
const GRUPPE = ["dringend", "heute oder morgen", "später"];
const zielTag = (e) => ({ tab: "plan", weekTag: (e.week || {}).tag, block: e.block, tag: e.tag });
const LN = { geprueft: "geprüft", abgelehnt: "abgelehnt", digital: "digital erfasst" };

export const MITARBEITER_MEHR = {
  "ma-f24": {
    titel: "Was für mich offen ist", quelle: "Heute (Noch offen)", braucht: ["maOffen"],
    leser(x) {
      const o = x.q.maOffen, l = liste(Array.isArray(o) ? o : o.liste), fehlt = Array.isArray(o) ? [] : liste(o.fehlt), grenze = fehlt.length ? `Gerade nicht gelesen: ${fehlt.join(", ")}. Vielleicht kommt noch etwas dazu.` : "", eng = l.filter((z) => z.g === 0).length, sauber = (s) => txt(s).replaceAll(" · ", ", ");
      if (!l.length) return fehlt.length ? nichtGelesen("Was für mich offen ist", grenze, HEUTE) : satz("Für dich ist gerade nichts offen.", [], { ziel: HEUTE });
      return satz(eng && eng < l.length ? `Für dich: ${l.length} Sachen offen, ${eng} davon dringend.` : `Für dich ${l.length === 1 ? "ist noch 1 Sache" : `sind noch ${l.length} Sachen`} offen${eng ? ", dringend" : ""}.`,   // MA-3 : auf der Karte steht die ganze Zahl vor « davon dringend »
        l.map((z) => ({ text: `${sauber(z.verb)}${z.zahl ? ` (${z.zahl})` : ""}${z.sub ? `: ${sauber(z.sub)}` : ""}${z.due ? `, ${sauber(z.due)}` : ""}${GRUPPE[z.g] && z.g === 0 && !/dringend/i.test(`${z.verb} ${z.sub} ${z.due}`) ? " (dringend)" : ""}`, ziel: HEUTE })), { ziel: HEUTE, max: 20, ...(grenze ? { grenze } : {}) });
    },
  },
  "ma-f25": {   // dieselbe Zeile wie im Plan (« LN: fehlt », « hochgeladen », « geprüft ») : nur für Schichten, deren LN er abgibt
    titel: "Meine Leistungsnachweise", quelle: "Mein Wochenplan und das LN-Management", braucht: ["plan", "maLn"],
    leser(x) {
      const id = txt(x.person.maId), name = txt(x.person.name); if (nurIchAn() && !id) return { gemessen: false, recht: true, kopf: "Dein Konto ist mit keiner Akte verbunden. Sag es der Verwaltung.", zeilen: [], ziel: PLAN };
      const z = x.f.zeit.genannt ? zeitraum(x.f) : { von: plusTage(x.heute, -14), bis: x.heute, wort: "In den letzten 14 Tagen" }; if (!wochenIn(x, z).length) return ohnePlan(x, this.titel, z, PLAN);
      const jetzt = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hourCycle: "h23", hour: "2-digit", minute: "2-digit" }).format(x.jetzt), fertig = (e) => e.iso < x.heute && !(e.iso === plusTage(x.heute, -1) && e.von && e.bis && e.bis <= e.von && e.bis > jetzt) || (e.iso === x.heute && (!e.bis || (!(e.von && e.bis <= e.von) && e.bis <= jetzt)));
      const alle = (eigeneEinsaetze(schichtenIn(x, z).filter((e) => gleicherName(e.name, name)), id) || []).filter(fertig).sort((a, b) => b.iso.localeCompare(a.iso)), ich = [], andere = new Set();
      for (const e of alle) { let m; try { m = schichtModell(e, { week: e.week, eins: weekEinsaetze(e.week), name, sd: x.sd, wochen: x.weeks }); } catch { m = null; } if (m && m.sakra && !m.sakra.du) andere.add(txt(m.sakra.name)); else ich.push(e); }
      if (!alle.length) return satz(`${z.wort}: Du hast keine beendete Schicht, also auch keinen Leistungsnachweis.`, [], { ziel: PLAN });
      if (!ich.length) return satz(`Deine Leistungsnachweise gibt der Sakra ab: ${[...andere].join(", ")}.`, [], { ziel: PLAN, grenze: "Du musst dafür nichts hochladen." });
      const st = (e) => { const r = x.q.maLn[`${e.week.tag}|${e.block}|${e.tag}`]; return r ? r.st || "hochgeladen" : "fehlt"; }, wort = (s) => (s === "fehlt" ? "fehlt" : LN[s] || "hochgeladen, noch nicht geprüft"), n = (f) => ich.filter((e) => f(st(e))).length, fehlt = n((s) => s === "fehlt"), ab = n((s) => s === "abgelehnt"), ok = n((s) => s === "geprueft"), da = ich.length - fehlt - ab - ok;
      const kopf = [fehlt ? `${zahlWort(fehlt, "Leistungsnachweis fehlt", "Leistungsnachweise fehlen")} noch` : "kein Leistungsnachweis fehlt", ab ? `${ab} abgelehnt` : "", da ? `${da} hochgeladen` : "", ok ? `${ok} geprüft` : ""].filter(Boolean).join(", ");
      const rang = (e) => ["fehlt", "abgelehnt"].indexOf(st(e)) + 1 || 9;
      return satz(`${z.wort}: ${kopf.charAt(0).toUpperCase()}${kopf.slice(1)}.`, [...ich].sort((a, b) => rang(a) - rang(b)).map((e) => ({ text: `${tagWort(e.iso)}, ${txt(e.baustelle)}: ${wort(st(e))}`, ziel: zielTag(e) })), { ziel: PLAN, max: 14, ...(andere.size ? { grenze: `Für andere Schichten gibt ihn der Sakra ab (${[...andere].join(", ")}).` } : {}) });
    },
  },
};
