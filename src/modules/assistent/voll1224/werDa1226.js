// WILY · « WER IST DA? » — KARTEN UND ANTWORTEN (A1, 26.12.2026, Ordre du Chef 17:15 und 17:23). Clé `plan:verfuegbarkeit_woche_1226` : AUS, und alles geht den Weg von gestern.
// Dieselbe Tür wie die Liste im Wochenplan (Server : verfuegbarkeit_woche_setzen, _pruefen, _lesen ; er prüft das Recht noch einmal), dieselbe Regel wie Smart und Zwilling (lib/verfuegbarkeit/regel1226.js).
// Ohne ein Wort der Einsatzleitung gilt die Liste der Mitarbeiter ; Wily sagt dann dazu, dass die Woche noch nicht geprüft ist. Der Wochenplan ändert sich nie durch eine dieser Karten.
import { STUFE } from "../../../lib/assistent/auftraege.js"; import { txt, nein, maVon, stand } from "../handelnBueroHilfe.js"; import { schichten } from "../handelnBueroMehr.js"; import { anzeigeTag, berlinTag, berlinTagPlus, isoWeek } from "../../../lib/dates.js"; import { antwortBauen } from "./rechnen.js"; import { schreiben } from "./rsLesen.js"; import { werDaLesen, zeitIm, zeitWort } from "./werDaWort1226.js"; import { personLage, pruefenZeilen, tageDer, wegZeilen, wochentag } from "../../verfuegbarkeit1226/form.js"; import { werIstDaAn } from "../../verfuegbarkeit1226/schalter.js";

export const WERDA_SCHREIBT = Object.freeze(["einsatzleiter", "chefin", "master", "verwaltung"]);
const NICHT = "Die Liste „Wer ist da?“ ist gerade nicht gelesen. Es wird nichts geändert.", BLEIBT = "Der Wochenplan ändert sich nicht.", ALLE = [1, 2, 3, 4, 5, 6, 7], WT = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const wtag = (iso) => new Date(`${iso}T12:00:00Z`).getUTCDay() || 7, montag = (iso) => berlinTagPlus(iso, 1 - wtag(iso)), kw = (iso) => `KW ${isoWeek(new Date(`${iso}T12:00:00Z`))}`, menge = (l) => [...new Set(l)].sort((a, b) => a - b), leute = (l, n = 12) => (l.length > n ? `${l.slice(0, n).join(", ")} und ${l.length - n} weitere` : l.join(", ")), personen = (n) => (n === 1 ? "1 Person" : `${n} Personen`);

/** Der Zeitraum → je Woche die Tage : [{ woche, tage }], `tage` null für die ganze Woche. Rein. */
export function wochenAus(zeit) {
  const l = zeit.tage ? zeit.tage : []; if (!zeit.tage) for (let t = zeit.von; t <= zeit.bis; t = berlinTagPlus(t, 1)) l.push(t);
  const m = new Map(); for (const t of l) { const w = montag(t); m.set(w, [...(m.get(w) || []), wtag(t)]); } return [...m].map(([woche, tage]) => ({ woche, tage: menge(tage).length === 7 ? null : menge(tage) }));
}
/** Was für eine Person in einer Woche gilt ; « weg » dauert, bis eine neuere Zeile etwas anderes sagt. */
export function zeileFuer(zeilen, maId, woche) { const l = (zeilen || []).filter((z) => z && txt(z.ma_id) === txt(maId) && z.woche <= woche).sort((a, b) => b.woche.localeCompare(a.woche)), z = l[0]; return z && (z.woche === woche || z.stand === "weg") ? z : null; }
/** « erwartet » : der Stand, den die Karte gelesen hat ; hat inzwischen jemand anders geschrieben, schreibt der Server nichts. */
const erwartet = (neu, zeilen) => neu.map((n) => { const z = (zeilen || []).find((x) => x && txt(x.ma_id) === n.ma_id && x.woche === n.woche); return { ...n, erwartet: (z && z.am) || null }; });
const standWort = (z) => (!z || !z.stand ? "noch nicht geprüft" : z.stand === "da" ? "verfügbar" : z.stand === "weg" ? "arbeitet nicht mehr hier" : `nicht verfügbar${z.tage ? ` (${z.tage.map((t) => WT[t - 1]).join(", ")})` : ""}`);
/** Die neuen Zeilen. « nein » nimmt Tage dazu, « ja » nimmt sie weg ; was schon so steht, wird nicht geschrieben. → { neu, tageOhneWoche } */
export function neueZeilen({ was, maId, zeit, zeilen, grund = null }) {
  const neu = []; let tageOhneWoche = false;
  if (was === "nein") for (const { woche, tage } of wochenAus(zeit)) {
    const alt = zeileFuer(zeilen, maId, woche); if (alt && alt.stand === "weg") continue; const t = tage && alt && alt.stand === "nicht" ? (alt.tage ? menge([...alt.tage, ...tage]) : null) : tage, z = { ma_id: maId, woche, stand: "nicht", tage: t && t.length === 7 ? null : t, grund: grund || (alt && alt.stand === "nicht" && alt.grund) || null };
    if (!alt || alt.stand !== "nicht" || JSON.stringify(alt.tage || null) !== JSON.stringify(z.tage) || (alt.grund || null) !== z.grund) neu.push(z);
  } else {
    const ab = zeit.offen, erste = montag(zeit.von), spaeter = ab ? (zeilen || []).filter((z) => z && txt(z.ma_id) === txt(maId) && z.woche > erste && z.stand === "nicht").map((z) => ({ woche: z.woche, tage: null })) : [];
    const l = ab ? [{ woche: erste, tage: wtag(zeit.von) === 1 ? null : ALLE.filter((t) => t >= wtag(zeit.von)) }, ...spaeter] : wochenAus(zeit);
    for (const { woche, tage } of l) {
      const alt = zeileFuer(zeilen, maId, woche); if (alt && alt.stand === "da") continue; const war = !alt ? [] : alt.tage || ALLE, rest = tage ? war.filter((t) => !tage.includes(t)) : [];
      if (!alt && tage && !ab) { tageOhneWoche = true; continue; } neu.push({ ma_id: maId, woche, stand: rest.length ? "nicht" : "da", tage: rest.length ? rest : null, grund: rest.length ? alt.grund || null : null });
    }
  }
  return { neu, tageOhneWoche };
}
const lies = (s, o) => werDaLesen(s, { welt: o.welt, jetzt: o.jetzt || new Date() });
const wer = (o, name) => maVon(o.welt).find((m) => m && m.aktiv !== false && txt(m.name) === name) || null;
/** Zwei mit demselben Vornamen : fragen, nie raten. */
function welcher(o, r) { if (!r.mehrdeutig) return null; const s = txt(o.satz), teil = (n) => n.split(/\s+/u).find((w) => new RegExp(`(?:^|[^\\p{L}])${w.replace(/[^\p{L}\d-]/gu, "")}(?!\\p{L})`, "iu").test(s)); return { halt: "Wen meinst du?", weiter: antwortBauen("Wen meinst du?", { chips: r.mehrdeutig.slice(0, 6).map((n) => ({ text: n, frage: s.replace(new RegExp(`(^|[^\\p{L}])${teil(n) || n}(?!\\p{L})`, "iu"), `$1${n}`) })) }) }; }
const einsaetze = (o, name, zeit) => { const bis = zeit.bis || berlinTagPlus(zeit.von, 6); let l; try { l = schichten(o, name, zeit.von, bis); } catch { l = []; } return zeit.tage ? l.filter((x) => zeit.tage.includes(x.t)) : l; };
const imPlan = (l) => l.map((x) => [anzeigeTag(x.t), x.ort].filter(Boolean).join(", "));

async function standLesen(o) {
  const r = lies(o.satz, o); if (!r || !["nein", "ja"].includes(r.was)) return { halt: "Zum Beispiel: Bruno ist nächste Woche nicht da" }; const w = welcher(o, r); if (w) return w; const jetzt = o.jetzt || new Date(), heute = berlinTag(jetzt), zeit = r.zeit || { von: montag(heute), bis: berlinTagPlus(montag(heute), 6) }, ist = r.was === "ja";
  if (zeit.bis && zeit.bis < heute) return { halt: "Diese Zeit ist schon vorbei. Es wird nichts geändert." };
  if (!ist && zeit.offen) { const mo = montag(zeit.von), n = r.personen.join(" und "), sind = r.personen.length > 1 ? "sind" : "ist", so = berlinTagPlus(mo, 6); return { halt: "Bis wann?", weiter: antwortBauen(`Bis wann ${sind} ${n} nicht da?`, { chips: [["Nur diese eine Woche", so], ["Zwei Wochen", berlinTagPlus(so, 7)], ["Vier Wochen", berlinTagPlus(so, 21)]].map(([text, bis]) => ({ text: `${text}, bis ${anzeigeTag(bis)}`, frage: `${n} ${sind} vom ${anzeigeTag(zeit.von)} bis ${anzeigeTag(bis)} nicht da${r.grund ? `, ${r.grund}` : ""}` })) }) }; }
  const q = await o.lesen.wdZeilen({ von: montag(zeit.von), bis: montag(zeit.bis || berlinTagPlus(zeit.von, 364)) }); if (!q || !Array.isArray(q.zeilen)) return { halt: NICHT }; if (q.darf_schreiben === false) return { halt: "Dein Profil liest diese Liste, es ändert sie nicht." };
  const zeilen = [[r.personen.length > 1 ? "Personen" : "Person", r.personen.join(", ")], ["Zeit", zeitWort(zeit)]], neu = [], offen = [], bisher = []; let ohne = false;
  for (const name of r.personen) { const m = wer(o, name); if (!m || !txt(m.id)) return { halt: `${name} steht nicht in der Liste der Mitarbeiter.`, zeilen }; const x = neueZeilen({ was: r.was, maId: txt(m.id), zeit, zeilen: q.zeilen, grund: r.grund || null }); neu.push(...x.neu); ohne = ohne || x.tageOhneWoche; bisher.push(`${r.personen.length > 1 ? `${name}: ` : ""}${standWort(zeileFuer(q.zeilen, m.id, montag(zeit.von)))}`); if (!ist) { const l = einsaetze(o, name, zeit).filter((s) => s.t >= heute); if (l.length) offen.push(`${name} steht dann noch im Wochenplan: ${leute(imPlan(l), 4)}. Sag danach zum Beispiel: Nimm ${name} am ${anzeigeTag(l[0].t)} aus dem Plan.`); } }
  if (!neu.length) return ohne ? { halt: "Für einzelne Tage brauche ich nur zu wissen, wann jemand nicht da ist.", zeilen, weiter: antwortBauen("Verfügbar gilt für die ganze Woche. Einzelne Tage sagst du mir, wenn jemand nicht da ist", { chips: [{ text: `Ganze ${kw(zeit.von)} verfügbar`, frage: `${r.personen.join(" und ")} ${r.personen.length > 1 ? "sind" : "ist"} in ${kw(zeit.von)} verfügbar` }] }) } : { halt: "Das steht schon so in der Liste.", fertig: true, zeilen: [...zeilen, ["Stand", bisher.join("; ")]] };
  zeilen.push(["Bisher", bisher.join("; ")], ["Neu", ist ? "verfügbar" : "nicht verfügbar"]); if (r.grund && !ist) zeilen.push(["Grund", r.grund]);
  return { zeilen, offen: [...offen, BLEIBT], schritt: { porte: "werDaSetzen1226", args: { zeilen: erwartet(neu, q.zeilen), profil: o.kontext.drole }, text: ist ? "Als verfügbar eintragen" : "Als nicht verfügbar eintragen" } };
}
async function wegLesen(o) {
  const r = lies(o.satz, o); if (!r || r.was !== "weg") return { halt: "Zum Beispiel: Bruno arbeitet nicht mehr hier" }; const w = welcher(o, r); if (w) return w; const heute = berlinTag(o.jetzt || new Date()), woche = montag(heute), q = await o.lesen.wdZeilen({ von: woche, bis: berlinTagPlus(woche, 728) }); if (!q || !Array.isArray(q.zeilen)) return { halt: NICHT }; if (q.darf_schreiben === false) return { halt: "Dein Profil liest diese Liste, es ändert sie nicht." };
  const neu = [], offen = []; for (const name of r.personen) { const m = wer(o, name); if (!m || !txt(m.id)) return { halt: `${name} steht nicht in der Liste der Mitarbeiter.` }; const l0 = wegZeilen(q.zeilen, txt(m.id), woche); if (l0.length === 1 && (zeileFuer(q.zeilen, m.id, woche) || {}).stand === "weg") continue; neu.push(...l0); const l = einsaetze(o, name, { von: heute, bis: berlinTagPlus(heute, 60) }); if (l.length) offen.push(`${name} steht noch im Wochenplan: ${leute(imPlan(l), 4)}.`); }
  const zeilen = [[r.personen.length > 1 ? "Personen" : "Person", r.personen.join(", ")]]; if (!neu.length) return { halt: "Das steht schon so in der Liste. Den Austritt trägt die Verwaltung ein.", fertig: true, zeilen };
  return { zeilen: [...zeilen, ["Neu", "Arbeitet nicht mehr hier"], ["Danach", "wird nicht mehr vorgeschlagen"]], offen: ["Die Verwaltung bekommt die Aufgabe, den Austritt einzutragen.", "Konto und Lohn bleiben, wie sie sind. Es wird nichts gelöscht.", ...offen, BLEIBT], schritt: { porte: "werDaSetzen1226", args: { zeilen: erwartet(neu, q.zeilen), profil: o.kontext.drole }, text: "„Arbeitet nicht mehr hier“ eintragen" } };
}
const geprueftVon = (q, woche) => ((q && q.geprueft) || []).find((g) => g && g.woche === woche) || null;
async function geprueftLesen(o) {
  const r = lies(o.satz, o); if (!r || r.was !== "geprueft") return { halt: "Zum Beispiel: Die nächste Woche ist geprüft" }; const woche = montag(r.zeit.von), q = await o.lesen.wdZeilen({ von: berlinTagPlus(woche, -7), bis: woche }); if (!q || !Array.isArray(q.zeilen)) return { halt: NICHT }; if (q.darf_schreiben === false) return { halt: "Dein Profil liest diese Liste, es ändert sie nicht." };
  const zeilen = [["Woche", zeitWort({ von: woche, bis: berlinTagPlus(woche, 6) })]], g = geprueftVon(q, woche); if (g) return { halt: `Diese Woche ist schon geprüft${txt(g.von_name) ? `, von ${txt(g.von_name)}` : ""}.`, fertig: true, zeilen }; const L = await o.lesen.wdWoche(woche, o, q); if (!L) return { halt: NICHT, zeilen }; const neu = pruefenZeilen({ personen: L, zeilen: q.zeilen, woche }), dann = new Map(neu.map((x) => [x.ma_id, x.stand])), z = zaehlen(L.map((x) => (x.ungeprueft && dann.has(x.id) ? { ...x, ungeprueft: false, wort: dann.get(x.id) === "nicht" ? "nein" : x.wort } : x)));
  return { zeilen: [...zeilen, ["Verfügbar", personen(z.da.length)], ["Nicht verfügbar", personen(z.nicht.length)]], offen: [neu.length ? `Für ${personen(neu.length)} gilt weiter, was letzte Woche eingetragen war.` : "", z.offen.length ? `${personen(z.offen.length)} ohne eigenen Eintrag: Dort gilt die Mitarbeiterliste.` : ""].filter(Boolean), schritt: { porte: "werDaGeprueft1226", args: { woche, zeilen: erwartet(neu, q.zeilen), profil: o.kontext.drole }, text: "Die Woche als geprüft eintragen" } };
}
/** Eine Person in dieser Woche, aus der Lage der Liste (verfuegbarkeit1226/form.js) : `ja`, `nein` oder `teils` ; `ungeprueft` : die Einsatzleitung hat noch nichts gesagt, die Mitarbeiterliste gilt. `tage` : nur diese. Kein Wort über eine Krankheit. */
export function wortVon(l, woche, tage = null) {
  const alle = tageDer(woche), t = (tage || alle.slice(0, 5)).filter((x) => alle.includes(x)), fort = new Set(l.fort || []), nein = new Set(l.nein || []), weg = l.stand === "weg", nicht = l.stand === "nicht", nr = new Set(l.tageNicht || []), aus = (d) => weg || nicht || fort.has(d) || (l.stand === "teils" ? nr.has(wochentag(d)) : !l.stand && nein.has(d));
  const n = t.filter(aus), wort = !n.length ? "ja" : n.length === t.length ? "nein" : "teils", tg = (x) => x.map((d) => WT[wochentag(d) - 1]).join(", "), grund = l.z && l.z.grund ? `, ${l.z.grund}` : "";
  const text = weg ? "arbeitet nicht mehr hier" : nicht ? `nicht verfügbar${grund}` : wort === "ja" ? "" : [l.stand === "teils" ? `nicht da: ${tg(alle.filter((d) => nr.has(wochentag(d))))}${grund}` : "", (l.urlaub || []).some((d) => t.includes(d)) ? `Urlaub: ${tg(t.filter((d) => l.urlaub.includes(d)))}` : "", (l.krank || []).some((d) => t.includes(d)) ? `abwesend: ${tg(t.filter((d) => l.krank.includes(d)))}` : "", !l.stand && n.some((d) => nein.has(d)) ? `hat selbst Nein gesagt: ${tg(n.filter((d) => nein.has(d)))}` : ""].filter(Boolean).join(" · ");
  return { id: l.id, name: l.name, wort, text, ungeprueft: !l.stand && !l.ganzFort };
}
export function zaehlen(L) { const n = (f) => L.filter(f).map((x) => x.name); return { da: n((x) => x.wort !== "nein"), nicht: n((x) => x.wort === "nein"), teils: L.filter((x) => x.wort === "teils"), offen: n((x) => x.ungeprueft) }; }
async function frageLesen(o) {
  const r = lies(o.satz, o); if (!r || !/^frage_/u.test(r.was)) return { halt: "Zum Beispiel: Wer ist nächste Woche verfügbar?" }; const w = welcher(o, r); if (w) return w; const woche = montag(r.zeit.von), q = await o.lesen.wdZeilen({ von: woche, bis: woche }), L = q && Array.isArray(q.zeilen) ? await o.lesen.wdWoche(woche, o, q, r.zeit) : null; if (!L) return { halt: "Die Liste „Wer ist da?“ ist gerade nicht gelesen." };
  const wann = zeitWort(r.zeit.tage || r.zeit.bis !== berlinTagPlus(woche, 6) ? r.zeit : { von: woche, bis: berlinTagPlus(woche, 6) }), g = geprueftVon(q, woche), ungeprueft = g ? "" : "Die Woche ist noch nicht geprüft", z = zaehlen(L), schreibt = q.darf_schreiben !== false && WERDA_SCHREIBT.includes(o.kontext.drole), andere = (text, frage) => ({ text, frage }), W = kw(woche);
  const chips = [r.was !== "frage_ja" && andere("Wer ist verfügbar?", `Wer ist in ${W} verfügbar?`), r.was !== "frage_nein" && andere("Wer ist nicht verfügbar?", `Wer ist in ${W} nicht verfügbar?`), r.was !== "frage_offen" && z.offen.length && !g && andere("Wer ist nicht geprüft?", `Wer ist in ${W} noch nicht geprüft?`), schreibt && !g && r.was === "frage_offen" && andere(`${W} als geprüft eintragen`, `${W} ist geprüft`), z.offen.length && !g && andere("Liste öffnen", `Öffne „Wer ist da?“ für ${W}`)].filter(Boolean);
  if (r.was === "frage_person") { const l = r.personen.map((n) => L.find((x) => x.name === n) || { name: n, wort: "", text: "" }); const am = r.zeit.tage || r.zeit.von === r.zeit.bis ? `am ${wann.replace(/, (?=[^,]*$)/u, " und am ")}` : /^KW/u.test(wann) ? `in ${wann}` : r.zeit.bis ? `vom ${wann}` : wann; return { antwort: antwortBauen(l.map((x) => `${x.name} ist ${am} ${x.wort === "nein" ? "nicht verfügbar" : x.wort === "teils" ? "nur an einigen Tagen verfügbar" : x.wort ? "verfügbar" : "nicht in der Liste der Mitarbeiter"}`).join(". "), { mehr: [...l.map((x) => (x.text ? x.text : "")), l.some((x) => x.ungeprueft && x.wort !== "nein") ? "Laut Mitarbeiterliste, noch nicht geprüft" : ""], chips }) }; }
  if (r.was === "frage_offen") return { antwort: antwortBauen(z.offen.length ? `${wann}: ${personen(z.offen.length)} noch nicht geprüft` : `${wann}: Alle sind geprüft`, { mehr: [leute(z.offen), z.offen.length ? "Bis dahin gilt die Mitarbeiterliste" : "", g ? `Die Woche ist geprüft${txt(g.von_name) ? `, von ${txt(g.von_name)}` : ""}` : ungeprueft], chips }) };
  const l = r.was === "frage_ja" ? z.da : z.nicht, teils = r.was === "frage_ja" && z.teils.length ? `Nur an einigen Tagen: ${leute(z.teils.map((x) => `${x.name}${x.text ? ` (${x.text})` : ""}`), 6)}` : "";
  return { antwort: antwortBauen(`${wann}: ${l.length ? `${personen(l.length)} ${r.was === "frage_ja" ? "" : "nicht "}verfügbar` : r.was === "frage_ja" ? "Niemand ist verfügbar" : "Alle sind verfügbar"}`, { mehr: [leute(l, 20), teils, r.was === "frage_ja" && z.offen.length && z.offen.length < l.length ? `Davon ${personen(z.offen.length)} laut Mitarbeiterliste, noch nicht geprüft` : "", ungeprueft], chips }) };
}
const OEFFNEN = /^(?:bitte\s+)?(?:öffne|zeig\p{L}*|geh\s+(?:zu|auf))\s+(?:(?:mir|bitte|mal|die|der|liste)\s+)*[„"»']?wer\s+ist\s+da\s*\??\s*[“"«']?(?:\s+(?:für|in|von)\s+(.+?))?[\s.!?]*$/iu;
async function oeffnenLesen(o) { const m = OEFFNEN.exec(txt(o.satz)), z = m && m[1] ? zeitIm(m[1], o.jetzt || new Date()) : null, woche = z && z.von ? montag(z.von) : null; return { zeilen: [["Liste", "Wer ist da?"], ["Woche", woche ? kw(woche) : "die Woche im Plan"]], schritt: { porte: "werDaOeffnen1226", args: { woche }, text: "Die Liste im Wochenplan öffnen" } }; }
const an = werIstDaAn, schreibt = (d) => WERDA_SCHREIBT.includes(d), liest = (l) => (s, welt) => an() && l.includes((werDaLesen(s, { welt }) || {}).was);
export const WERDA_GESTEN = Object.freeze([
  { id: "wd_stand", titel: "Verfügbarkeit eintragen", auftrag: "plan-schreiben", wer: schreibt, re: /\S/u, passt: liest(["nein", "ja"]), lesen: standLesen }, { id: "wd_weg", titel: "Arbeitet nicht mehr hier", auftrag: "plan-schreiben", wer: schreibt, re: /\S/u, passt: liest(["weg"]), lesen: wegLesen },
  { id: "wd_geprueft", titel: "Woche geprüft", auftrag: "plan-schreiben", wer: schreibt, re: /\S/u, passt: liest(["geprueft"]), lesen: geprueftLesen }, { id: "wd_frage", titel: "Wer ist da?", auftrag: "plan-schreiben", ansichten: ["plan"], re: /\S/u, passt: liest(["frage_ja", "frage_nein", "frage_offen", "frage_person"]), lesen: frageLesen },
  { id: "wd_oeffnen", titel: "Wer ist da? öffnen", auftrag: "oeffnen", stufe: STUFE.ZEIGEN, ansichten: ["plan"], re: OEFFNEN, passt: () => an(), lesen: oeffnenLesen }]);
const KARTE = { nein: "wd_stand", ja: "wd_stand", weg: "wd_weg", geprueft: "wd_geprueft" };
/** Der gesagte Satz → die Karte oder die Antwort, vor den anderen Lesern ; sonst null. */
export function werDaSatz(satz, { welt = null, jetzt = new Date() } = {}) { if (!an()) return null; if (OEFFNEN.test(txt(satz))) return `⇢g:wd_oeffnen ${txt(satz)}`; const r = werDaLesen(satz, { welt, jetzt }); return r ? `⇢g:${KARTE[r.was] || "wd_frage"} ${txt(satz)}` : null; }

const rpc = async (name, args) => { const { supabase } = await import("../../../supabase.js"), { data, error } = await supabase.rpc(name, args); if (error) throw error; const { queryClient } = await import("../../../data/queryClient.js"); void queryClient.invalidateQueries({ queryKey: ["verfuegbarkeit-woche"] }); return data; };   // die Liste im Plan und die Rechnungen lesen gleich neu
export const WERDA_LESEN = Object.freeze({
  wdZeilen: async ({ von, bis }) => { try { const { lesen } = await import("../../verfuegbarkeit1226/tuer.js"), d = await lesen(von, bis); return { zeilen: d.zeilen, geprueft: d.geprueft, darf_schreiben: d.darf }; } catch { return null; } },
  /** Dieselben Personen und dieselbe Lage wie die Liste : Stammdaten, Anträge, Freigaben, eigenes Wort, Plan. */
  wdWoche: async (woche, o, q, zeit = null) => {
    const [{ personenVon }, { personenLage }, verf] = await Promise.all([import("../../verfuegbarkeit1226/personen.js"), import("../../abwesenheit/trittAn1224.js"), stand("state:verf", {})]), lage = personenLage() || {}, antraege = Array.isArray(lage.antraege) ? lage.antraege : await stand("state:antraege", []); if (!verf || !Array.isArray(antraege)) return null;
    const heute = berlinTag(o.jetzt || new Date()), tage = zeit && (zeit.tage || zeit.bis !== berlinTagPlus(woche, 6)) ? zeit.tage || [zeit.von] : null; return personenVon({ mitarbeiter: maVon(o.welt), antraege, freigaben: lage.freigaben || null, verf, weeks: (o.welt && o.welt.data && o.welt.data.weeks) || null, woche, heute }).map((p) => wortVon(personLage(p, { zeilen: q.zeilen, woche, heute }), woche, tage));
  },
});
const darfNicht = (profil) => (schreibt(profil) ? null : nein("kein_recht", "Dein Profil darf das nicht ändern.")), GEAENDERT = "Die Liste wurde inzwischen geändert. Es wird nichts überschrieben.";
/** Türen. `ruf` : der Server, oder der eines Bancs. */
export const werDaTueren = (ruf = rpc) => {
  const setzen = async (zeilen) => { const d = await ruf("verfuegbarkeit_woche_setzen", { p_zeilen: zeilen }); return d && (d.konflikt || []).length ? { zu: nein("geaendert", GEAENDERT) } : { vorher: (d && d.vorher) || [], neu: (d && d.zeilen) || [] }; };
  /** Zurück : genau die Zeilen von vorher, und nur, wenn seither niemand etwas anderes geschrieben hat. */
  const zurueck = ({ vorher = [], neu = [] }) => setzen(vorher.map(({ ma_id, woche, stand, tage = null, grund = null }) => { const n = neu.find((x) => x.ma_id === ma_id && x.woche === woche); return { ma_id, woche, stand: stand || null, tage, grund, erwartet: (n && n.am) || null }; }));
  return {
    werDaOeffnen1226: async ({ woche = null } = {}) => { (await import("../../verfuegbarkeit1226/oeffnen.js")).werIstDaOeffnen(woche); return { ok: true }; },
    werDaSetzen1226: async ({ zeilen = [], profil } = {}) => darfNicht(profil) || (zeilen.length ? schreiben(async () => { const d = await setzen(zeilen); return d.zu || { ok: true, ...d }; }) : nein("leer", "Es ist nichts zu ändern.")),
    werDaSetzen1226Zurueck: async ({ profil, ergebnis } = {}) => { const zu = darfNicht(profil); if (zu) return zu; if (!ergebnis || !(ergebnis.vorher || []).length) return nein("weg", "Der Stand davor ist nicht mehr da. Es ist nichts geändert."); return schreiben(async () => (await zurueck(ergebnis)).zu || { ok: true }); },
    werDaGeprueft1226: async ({ woche, zeilen = [], profil } = {}) => darfNicht(profil) || schreiben(async () => { const d = zeilen.length ? await setzen(zeilen) : { vorher: [], neu: [] }; if (d.zu) return d.zu; await ruf("verfuegbarkeit_woche_pruefen", { p_woche: woche, p_an: true }); return { ok: true, ...d }; }),
    werDaGeprueft1226Zurueck: async ({ woche, profil, ergebnis } = {}) => darfNicht(profil) || schreiben(async () => { const d = ergebnis && (ergebnis.vorher || []).length ? await zurueck(ergebnis) : {}; if (d.zu) return d.zu; await ruf("verfuegbarkeit_woche_pruefen", { p_woche: woche, p_an: false }); return { ok: true }; }),
  };
};
