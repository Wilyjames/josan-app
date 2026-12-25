// ============================================================
//  MA-3 (24.12.2026) — LA JOURNÉE AU MICRO : « Ich bin vor Ort », « Ich mache Feierabend », « Mein Team ist da » (Sakra), « Schreib ins Bautagebuch: … »
//  (Sakra). Dits au micro sur le banc, Wily répondait « Diese Frage kenne ich nicht » ou montrait un bouton. Mêmes règles que la carte de la Schicht
//  (maDesign2/plan/Plan.jsx) : le jour de la Schicht, « vor Ort » dès 3 heures avant, Feierabend après « vor Ort ». `lesen` n'écrit rien ; portes : ma3Tueren.js.
// ============================================================
import { txt, klein } from "../handelnBueroHilfe.js"; import { berlinTag } from "../../../lib/dates.js";

export const MA3_TUER = Object.freeze({ PRAESENZ: "maPraesenz", TEAM: "maTeamDa", BUCH: "maBautagebuch" });
const PLAN_FEHLT = { halt: "Dein Plan lädt gerade nicht. Es wird nichts gesendet." };
const kahl = (s) => txt(s).replace(/^(?:(?:josan|w[iy]l+(?:[iy]e?|ey))[,:]?\s+|bitte\s+|(?:ok|okay|so|ja|hallo|hi|moin|guten\s+morgen)[\s,.!]+)+/iu, "").replace(/[\s.!]+$/u, "").replace(/\s+bitte$/iu, "");
const F = "(?:\\s+(?:jetzt|nun|gerade|eben|schon|gut|endlich|mal|alle|heute|auch|soweit|pünktlich|wieder))*";
const VOR_ORT = new RegExp(`^(?!da\\b)(?:(?:ich|wir)\\s+(?:bin|sind)${F}\\s+|bin${F}\\s+|sind${F}\\s+)?(?:vor\\s+ort|angekommen|da|auf\\s+(?:der\\s+)?(?:baustelle|arbeit)(?:\\s+angekommen)?|an\\s+der\\s+baustelle(?:\\s+angekommen)?)${F}$|^(?:melde?\\s+mich|ich\\s+melde\\s+mich)${F}\\s+(?:als\\s+)?vor\\s+ort$|^(?:ich|wir)\\s+(?:fangen?${F}\\s+an|hab\\S*${F}\\s+angefangen)${F}$`, "iu");
const ENDE = new RegExp(`^(?:(?:ich|wir)\\s+)?(?:(?:mache?n?|hab\\S*|melde?n?)${F}\\s+)?(?:meinen\\s+)?feierabend${F}(?:\\s+(?:gemacht|melden))?(?:\\s+für\\s+heute)?$|^(?:die|meine)\\s+schicht\\s+ist${F}\\s+(?:zu\\s+ende|beendet|vorbei|aus)$`, "iu");
const TEAM = /^(?:(?:mein|unser|das)\s+(?:ganzes\s+|ganze\s+)?team|(?:die|meine|unsere)\s+(?:ganze\s+)?(?:kolonne|mannschaft|leute|kollegen)|alle(?:\s+(?:leute|kollegen))?|wir)\s+(?:ist|sind)(?:\s+(?:jetzt|schon|alle|heute|wieder))*\s+(?:da|vor\s+ort|anwesend|komplett|vollzählig|vollständig)(?:\s+(?:da|angekommen))?$/iu;
const BUCH = /^(?:schreib\S*|trag\S*|notier\S*|setz\S*)\b.*?\b(?:ins?|in\s+das|im)\s+bautagebuch\b(?:\s+ein)?[\s:,]*(.*)$|^bautagebuch\s*[:,]\s*(.+)$/iu;
const nenn = (x, tag) => [tag, txt(x.e.von) && txt(x.e.bis) ? `${x.e.von}–${x.e.bis}` : txt(x.e.uhrzeit), txt(x.e.baustelle)].filter(Boolean).join(" · ");
const wieder = (s) => s.replace(/^dass\s+/iu, "").trim();
export const buchText = (satz) => { const m = BUCH.exec(kahl(satz)); const t = wieder(txt(m && (m[1] || m[2]))); return t ? `${t[0].toUpperCase()}${t.slice(1)}` : ""; };

/** Ma Schicht en cours ou d'aujourd'hui (la nuit commencée hier comprise). → { x } ou { halt }. */
async function jetztige(o, { ende = false } = {}) {
  const M = o.welt && o.welt.ma; const [{ meine }, { schichtVorbei }, { anzeigeTag }] = await Promise.all([import("./ma.js"), import("../../maDesign2/plan/vorbei.js"), import("../../../lib/dates.js")]); const alle = meine(M); if (!alle || !txt(M.maId)) return PLAN_FEHLT;
  const heute = berlinTag(o.jetzt), gestern = berlinTag(new Date(o.jetzt.getTime() - 864e5)); const da = alle.filter((x) => x.tag === heute || (x.tag === gestern && !schichtVorbei(x.e, x.week, o.jetzt))).filter((x) => !(M.fehlt && M.fehlt(new Date(`${x.tag}T12:00:00Z`))));
  if (!da.length) return { halt: "Heute hast du keine Schicht. Es gibt nichts zu melden." }; const { anwesenZeile } = await import("../../maHeute/tagesStand.js"); const stand = (x) => (M.anwesen && typeof M.anwesen === "object" ? anwesenZeile(M.anwesen, { id: x.e.id, name: txt(x.e.name), maId: txt(x.e.maId) || txt(M.maId) }) : null);
  const ort = da.filter((x) => txt(x.e.baustelle) && klein(o.satz).includes(klein(x.e.baustelle))); const l = ort.length ? ort : da; const x = l.length === 1 ? l[0] : (ende ? l.find((y) => (stand(y) || {}).st === "vorort") : l.find((y) => !stand(y) && !schichtVorbei(y.e, y.week, o.jetzt))) || l[0];
  return { M, x, stand: stand(x), zeile: ["Schicht", nenn(x, anzeigeTag(x.tag))] };
}
const wann = (ts) => { const d = ts ? new Date(ts) : null; return d && !Number.isNaN(d.getTime()) ? d.toLocaleTimeString("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" }) : ""; };
const praesenzLesen = (st) => async (o) => {
  const r = await jetztige(o, { ende: st === "feierabend" }); if (r.halt) return r; const { x, stand, zeile, M } = r, zeilen = [zeile, ["Meldung", st === "vorort" ? "Vor Ort" : "Feierabend"]]; if (!M.anwesen || typeof M.anwesen !== "object") return { halt: "Dein Stand von heute lädt gerade nicht. Es wird nichts gesendet.", zeilen };
  const da = stand && stand.st, um = wann(stand && stand.ts); if (da === st && stand.von !== "sakra") return { halt: `Das ist schon gemeldet${um ? `, um ${um} Uhr` : ""}.`, fertig: true, zeilen };
  if (st === "vorort" && da === "feierabend") return { halt: `Du hast${um ? ` um ${um} Uhr` : ""} schon Feierabend gemeldet.`, fertig: true, zeilen };
  if (st === "vorort") { const [{ schichtStartIso }, { vorOrtZuFrueh }] = await Promise.all([import("../../antraege/logic.js"), import("../../maHeute/vorOrtAb.js")]); const f = vorOrtZuFrueh(schichtStartIso(x.tag, txt(x.e.uhrzeit) || txt(x.e.von)), o.jetzt); if (f) return { halt: `Das geht ab ${f.ab} Uhr. Deine Schicht beginnt um ${f.beginn} Uhr.`, zeilen }; }
  if (st === "feierabend") { const { schichtStartIso } = await import("../../antraege/logic.js"), t = Date.parse(schichtStartIso(x.tag, txt(x.e.uhrzeit) || txt(x.e.von)) || ""); if (t > o.jetzt.getTime()) return { halt: `Deine Schicht beginnt erst um ${wann(t)} Uhr.`, zeilen }; }
  if (st === "feierabend" && da !== "vorort" && da !== "anwesend") return { halt: "Melde dich zuerst vor Ort. Sag dafür: Ich bin vor Ort", zeilen };
  return { zeilen, offen: ["Diese Meldung lässt sich nicht zurückholen."], schritt: { porte: MA3_TUER.PRAESENZ, args: { weekTag: x.week.tag, sid: x.e.id, st, anw: stand ? { st: stand.st, ts: stand.ts || null } : null }, text: st === "vorort" ? "Melden, dass du vor Ort bist" : "Deinen Feierabend melden" } };
};

export async function alsSakra(o) {
  const r = await jetztige(o); if (r.halt) return r; const { M, x } = r; const [{ sakraOf, weekEinsaetze }, { sakraBinIch, istIchZelle }] = await Promise.all([import("../../../lib/woche.js"), import("../../../lib/sakraMaId.js")]);
  const alle = weekEinsaetze(x.week), sak = sakraOf(x.week, x.e.block, x.e.tag, { mitarbeiter: Array.isArray(M.stamm) ? M.stamm : [] }, alle); if (!sakraBinIch(sak, { eins: alle, block: x.e.block, tag: x.e.tag }, M.name, M.maId)) return { halt: "Das macht der Sakra dieser Schicht.", zeilen: [r.zeile, ...(sak && txt(sak.name) ? [["Sakra", txt(sak.name)]] : [])] };
  return { ...r, team: alle.filter((y) => y.block === x.e.block && y.tag === x.e.tag && !istIchZelle(y, M.name, M.maId) && txt(y.name)) };
}
async function teamLesen(o) {
  const r = await alsSakra(o); if (r.halt) return r; const { M, x, team, zeile } = r; if (!M.anwesen || typeof M.anwesen !== "object") return { halt: "Die Anwesenheit deines Teams lädt gerade nicht. Es wird nichts gesendet.", zeilen: [zeile] };
  if (x.tag !== berlinTag(o.jetzt)) return { halt: "Das Team meldest du am Tag der Schicht.", zeilen: [zeile] }; if (!team.length) return { halt: "Auf dieser Schicht steht außer dir niemand im Plan.", zeilen: [zeile] };
  const { anwesenVon } = await import("../../maDesign2/plan/planGesten.js"); const st = (k) => { const a = anwesenVon(M.anwesen, k); return a && (typeof a === "object" ? a.st : a); }, offen = team.filter((k) => !st(k)), schon = team.filter((k) => st(k)); if (!offen.length) return { halt: "Dein Team ist schon gemeldet.", fertig: true, zeilen: [zeile] };
  return { zeilen: [zeile, ["Anwesend", offen.map((k) => txt(k.name)).join(", ")], ...(schon.length ? [["Schon gemeldet", schon.map((k) => `${txt(k.name)}: ${{ abwesend: "abwesend", feierabend: "Feierabend" }[st(k)] || "da"}`).join(", ")]] : [])], offen: ["Fehlt doch jemand, änderst du es auf der Schichtkarte."],
    schritt: { porte: MA3_TUER.TEAM, args: { weekTag: x.week.tag, sid: x.e.id, leute: offen.map((k) => k.id) }, text: offen.length === 1 ? "Einen Kollegen als anwesend melden" : `${offen.length} Kollegen als anwesend melden` } };
}
async function buchLesen(o) {
  const { schalterAn } = await import("../../../data/backendFlag.js"), { BAUTAGEBUCH_SCHALTER } = await import("../../bautagebuch/logic.js"); if (!schalterAn(BAUTAGEBUCH_SCHALTER)) return { halt: "Das Bautagebuch ist für dich noch nicht offen. Bitte frag das Büro." };
  const r = await alsSakra(o); if (r.halt) return r; const text = buchText(o.satz), zeilen = [r.zeile, ["Leistung", text || "fehlt"]]; if (!text) return { halt: "Was soll im Bautagebuch stehen? Zum Beispiel: Schreib ins Bautagebuch: Gleis 4 gestopft", zeilen };
  return { zeilen, offen: ["Was schon im Eintrag von heute steht, bleibt. Ändern kannst du alles im Bautagebuch."], schritt: { porte: MA3_TUER.BUCH, args: { weekTag: r.x.week.tag, sid: r.x.e.id, text }, text: "In das Bautagebuch von heute schreiben" } };
}

const NICHT = /\?|\b(?:nicht|kein\S*|nie|noch|bald|gleich|später|spaeter|wann|wo|wer|ob|außer|ausser|bis\s+auf|fehl\S*)\b/iu;
const g = (id, titel, auftrag, re, lesen, streng = true) => ({ id, titel, auftrag, re: { test: (s) => re.test(kahl(s)) && !(streng && NICHT.test(s)) }, lesen });
export const MA3_GESTEN = Object.freeze([
  g("ma_vorort", "Vor Ort melden", "vor-ort-melden", VOR_ORT, praesenzLesen("vorort")),
  g("ma_feierabend", "Feierabend melden", "feierabend-melden", ENDE, praesenzLesen("feierabend")),
  g("ma_team", "Team melden", "team-melden", TEAM, teamLesen),
  g("ma_buch", "Bautagebuch", "bautagebuch-schreiben", BUCH, buchLesen, false),
]);
