// ============================================================
//  JOSAN, 24.12.2026 — « Sag allen in Hanau Bescheid: … » et « Schick dem Team in Hanau die Adresse ».
//
//  Avant : le mot « Bescheid » faisait de la phrase une « Wache » (« sag mir Bescheid, wenn … »), et « die Adresse » restait
//  un message sans texte. Ici : l'équipe se lit dans le plan (Baustelle + jour), le texte est celui dit après le deux-points,
//  ou l'adresse de la Baustelle telle que le plan la porte. Rien n'est deviné : sans Baustelle, sans équipe ou sans adresse,
//  la carte le dit et rien ne part. Un message par personne, par la porte « sende », après le « Ja ».
// ============================================================
import { ausserIm } from "./ausser1226.js"; import { txt, klein, maVon, sdVon, TAGWORT, tagLesen, nachrichten, orteImSatz } from "../handelnBueroHilfe.js";
import { teamAmTag } from "../handelnEmpfaenger.js";
import { isoDay, dayDate, berlinTag, anzeigeTag } from "../../../lib/dates.js";

const WEM = "(?:allen?|(?:dem|das)\\s+(?:ganzen?\\s+)?team|(?:der|die)\\s+(?:ganzen?\\s+)?(?:mannschaft|kolonne|truppe)|(?:den\\s+)?leuten)";
const RE = new RegExp(`^(?:bitte\\s+)?(?:sag|gib|schick|send|informier|benachrichtig)\\S*\\s+(?:bitte\\s+)?${WEM}(?=[\\s,:]|$)`, "iu");
const kopfVon = (s) => { const i = s.search(/:\s/u); return i > 0 ? s.slice(0, i) : s; };
const ADRESSE = /\b(?:adresse|anschrift)\b/iu;
/** Seulement « Bescheid » ou « die Adresse » : un message à l'équipe avec « eine Nachricht: … » reste le chemin d'hier, comme les rappels des non-confirmés. */
const passt = (s) => { const k = kopfVon(s); return (/\bbescheid\b/iu.test(k) || ADRESSE.test(k)) && !/\bbest(?:ä|ae)tig|\bnachweis/iu.test(k) && !/\ballen\s+(?:fahrer|besatzung|mitfahrer|autos|fahrgemeinschaft)/iu.test(k); };   // « Sag allen Fahrern Bescheid » : die Abfahrt je Auto (haus-a5.js)
/** La phrase est-elle un de ces deux ordres ? (pur ; `unterwegs.js` la laisse alors au geste, qui lit l'équipe et l'adresse dans le plan) */
export const teamSatz = (s) => RE.test(String(s || "")) && passt(String(s || ""));
const BSP = "Zum Beispiel: Sag allen in Hanau am Montag Bescheid: Treffpunkt ist um 5 Uhr";
const tageVon = (w) => Array.from({ length: 7 }, (_, d) => isoDay(dayDate(w.monday, d)));

async function teamLesen(o) {
  const s = o.satz, kopf = kopfVon(s), i = s.search(/:\s/u), eigen = i > 0 ? txt(s.slice(i + 1)).replace(/^["„“»«]+|["“”»«]+$/gu, "") : "";
  const weeks = o.welt && o.welt.data && Array.isArray(o.welt.data.weeks) ? o.welt.data.weeks : null; if (!weeks) return { halt: "Der Plan ist nicht gelesen. Es wird nichts gesendet." };
  const ort = orteImSatz(kopf, o.welt)[0]; if (!ort) return { halt: `Für welche Baustelle? ${BSP}` };
  const m = new RegExp(`(?:^|\\s)(${TAGWORT})(?=$|[\\s,.!?])`, "iu").exec(kopf), heute = berlinTag(o.jetzt); let iso = m ? tagLesen(m[1], o.jetzt) : null;
  if (m && !iso) return { halt: "Dieser Tag ist schon vorbei.", zeilen: [["Baustelle", ort]] };
  // Sans jour dit : le prochain jour où cette Baustelle a une équipe dans le plan, à partir d'aujourd'hui.
  if (!iso) iso = weeks.flatMap((w) => (w && w.monday ? tageVon(w) : [])).filter((t) => t >= heute).sort().find((t) => (teamAmTag(o.welt, ort, t) || []).length) || null;
  const zeilen = [["Baustelle", ort], ...(iso ? [["Einsatztag", anzeigeTag(iso)]] : [])];
  if (!iso) return { halt: `Ab heute steht für ${ort} niemand im Plan.`, zeilen };
  const a = ausserIm(s, maVon(o.welt)); if (a && a.mehrdeutig.length) return { halt: `Mehrere Personen heißen so: ${a.mehrdeutig.join(", ")}. Wen soll ich auslassen? Nenn bitte den ganzen Namen.`, zeilen };   // S1 26.12 : « Sag allen außer Hanno in Hanau Bescheid: … »
  const ganz = teamAmTag(o.welt, ort, iso), team = a && ganz ? ganz.filter((p) => !a.namen.some((n) => klein(n) === klein(p.name))) : ganz; if (a) zeilen.push(["Nicht dabei", a.namen.join(", ")]); if (a && ganz && ganz.length && !team.length) return { halt: "Dann bleibt niemand übrig.", zeilen }; if (!team) return { halt: `Für den ${anzeigeTag(iso)} ist im Plan keine Woche geladen. Es wird nichts gesendet.`, zeilen }; if (!team.length) return { halt: `Am ${anzeigeTag(iso)} ist in ${ort} niemand eingeplant.`, zeilen };
  let text = eigen;
  if (!text && ADRESSE.test(kopf)) {
    const w = weeks.find((x) => x && x.monday && tageVon(x).includes(iso)), d = w ? tageVon(w).indexOf(iso) : -1, b = w ? (w.blocks || []).find((x) => x && klein((x.titles || [])[d]) === klein(ort)) : null;
    const { einsatzAdresse } = await import("../../unterkunft/kwBelegung.js"); const sd = sdVon(o.welt); const adr = txt(einsatzAdresse(b && b.addr, (sd && sd.baustellenAdr) || {}, ort));
    if (!adr) return { halt: `Zu ${ort} steht keine Adresse im Plan. Trag sie im Kasten ein, oder schreib sie nach einem Doppelpunkt.`, zeilen: [...zeilen, ["An", team.map((p) => p.name).join(", ")]] };
    const zeit = txt(b && b.days && b.days[d] && b.days[d].uhrzeit); const tp = txt(b && b.days && b.days[d] && b.days[d].tp); text = `${ort}, ${anzeigeTag(iso)}${zeit ? `, ${zeit} Uhr` : ""}. Adresse: ${adr}${tp && klein(tp) !== klein(adr) ? `. Treffpunkt: ${tp}` : ""}`;
  }
  if (!text) return { halt: `Es fehlt der Text. Schreib ihn nach einem Doppelpunkt. ${BSP}`, zeilen: [...zeilen, ["An", team.map((p) => p.name).join(", ")]] };
  return nachrichten(team.map((p) => ({ name: p.name, maId: p.maId, text })), { kontext: o.kontext, welt: o.welt, zeilen });
}

export const TEAM_GESTEN = Object.freeze([
  { id: "team", titel: "Team benachrichtigen", auftrag: "nachricht-senden", ansichten: ["plan"], re: RE, passt, lesen: teamLesen },
]);
