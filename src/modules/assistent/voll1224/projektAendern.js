// S2, 24.12.2026 (ordre du Chef : Wily fait TOUS les ordres) — UN PROJET ET SES NACHTRÄGE CHANGENT PAR LA PHRASE : budget, début, fin, Kunde, Soll-Stunden ; un Nachtrag se corrige, avance, se paie ; une variante s'accepte.
// Les portes sont celles de l'écran « Projekte » (projekte/repository.js), avec leurs droits. Le retour vérifie d'abord que personne n'a écrit entre-temps.
import { txt, klein, nein, RUECKNAHME, tagLesen, datumZahlen } from "../handelnBueroHilfe.js";
import { anzeigeTag, berlinTag } from "../../../lib/dates.js"; import { euro, zahlAusDe } from "../../../lib/format.js";
import { kurz, ohneEnde, enthaelt, projektName, nummern, einProjekt, mitOrt, projektFinden, monatEnde, Halt, mitHalt } from "./projektHilfe.js";
import { antwortBauen } from "./rechnen.js";

export const AENDERN_TUER = Object.freeze({ FELD: "projektFeldAendern", SCHRITT: "nachtragSchritt", ANGABE: "nachtragAngabe", ZAHLUNG: "nachtragBezahlt", VARIANTE: "varianteAnnehmen" });
const kopfZeilen = (p) => [["Projekt", projektName(p)], ...(nummern(p) ? [["Nummer", nummern(p)]] : [])];
const offenVon = (l) => l.filter((p) => p && !p.archiviert && !p.geloescht);
const GELD = /(\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d+(?:,\d{1,2})?)\s*(tausend|t(?:€|sd)|k)?\s*(?:€|euros?|eur)?(?![\p{L}\d.,])/giu;
/** Der Betrag nach dem Feldwort ; Projektnummern und Daten zählen nicht. */
export function betragIm(satz, ohne = []) {
  let s = ` ${datumZahlen(satz)} `; for (const w of ohne.map(txt).filter(Boolean)) s = s.split(w).join(" "); s = s.replace(/\d{1,2}\.\d{1,2}\.(?:\d{2,4})?/gu, " ").replace(/\b[pa]-?\d+\S*/giu, " ").replace(/\bkw\s*\d+/giu, " ").replace(/\d+(?:,\d+)?\s*(?:prozent|%|stunden|std\.?|h\b)/giu, " ");
  const l = [...s.matchAll(GELD)].map((m) => ({ n: zahlAusDe(m[1]) * (m[2] ? 1000 : 1), klar: /€|eur/iu.test(m[0]) || /\./u.test(m[1]) })).filter((x) => Number.isFinite(x.n)); const klar = l.filter((x) => x.klar); const w = klar.length ? klar : l; return w.length === 1 ? w[0].n : w.length ? NaN : null;
}
const MONAT = "jan(?:uar)?|feb(?:ruar)?|märz|apr(?:il)?|mai|juni|juli|aug(?:ust)?|sep(?:tember)?|okt(?:ober)?|nov(?:ember)?|dez(?:ember)?"; const MONATE = ["jan", "feb", "mär", "apr", "mai", "jun", "jul", "aug", "sep", "okt", "nov", "dez"];
/** « bis 22. Januar », « bis Ende Februar », « zum Jahresende » → ISO ; sinon null. */
export function endeIm(satz, jetzt) {
  const s = datumZahlen(satz), heute = berlinTag(jetzt); if (/\bjahresende\b|\bende\s+(?:des\s+)?jahres\b|\bsilvester\b/iu.test(s)) return `${heute.slice(0, 4)}-12-31`;
  const m = new RegExp(`\\b(ende|anfang|mitte)\\s+(${MONAT})(?![\\p{L}])(?:\\s+(20\\d{2}))?`, "iu").exec(s); if (m) { const mo = String(MONATE.indexOf(klein(m[2]).slice(0, 3)) + 1).padStart(2, "0"); let j = m[3] || heute.slice(0, 4); if (!m[3] && `${j}-${mo}` < heute.slice(0, 7)) j = String(Number(j) + 1); return /^ende/iu.test(m[1]) ? monatEnde(`${j}-${mo}`) : `${j}-${mo}-${/^anfang/iu.test(m[1]) ? "01" : "15"}`; }
  const d = /\b(?:bis(?:\s+zum)?|zum|auf(?:\s+den)?|ab|am|vom?)\s+(?:den\s+)?(\d{1,2}\.\d{1,2}\.(?:\d{4}|\d{2})?|heute|morgen|(?:nächsten?\s+)?(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag))/iu.exec(s); if (!d) return null; const g = /^(\d{1,2})\.(\d{1,2})\.(20\d{2})$/u.exec(d[1]); return g ? `${g[3]}-${g[2].padStart(2, "0")}-${g[1].padStart(2, "0")}` : tagLesen(d[1], jetzt);
}

// ---- 1. eine Angabe am Projekt ------------------------------------------------------------------------------
const WERT = { budget: (v) => euro(v || 0), bis: (v) => (v ? anzeigeTag(v) : "keins"), von: (v) => (v ? anzeigeTag(v) : "keiner"), kunde: (v) => txt(v) || "keiner" }, NAME = { budget: "Budget", bis: "Ende", von: "Beginn", kunde: "Kunde" };
const liesFeld = (p, f) => (f === "budget" ? Number((p.budget || {}).gesamt) || 0 : f === "kunde" ? txt(p.kunde) : txt((p.zeitraum || {})[f]));
const FELD_BSP = "Zum Beispiel: Setz das Budget vom Projekt Hanau Nord auf 85.000 Euro. Oder: Verlängere das Projekt Hanau Nord bis 22.01.2027";
export const feldIm = (s) => (/\bbudget\b/iu.test(s) ? "budget" : /\b(?:auftraggeber|kunden?)\b.*\bauf\b/iu.test(s) ? "kunde" : /\b(?:beginn\S*|start\S*)\b/iu.test(s) ? "von" : /\bverläng\S*|\bend(?:e|datum|et|en)\b|\bläuft\s+bis\b|\bbis\b/iu.test(s) ? "bis" : null);
async function feldLesen(o) {
  const alle = await o.lesen.pjProjekte(); if (!alle) return { halt: "Die Projekte sind nicht gelesen. Es wird nichts geändert." }; const r = einProjekt(o.satz, offenVon(alle), FELD_BSP); if (r.halt) return r;
  const p = r.projekt, feld = feldIm(o.satz), zeilen = mitOrt(kopfZeilen(p), o); if (!feld) return { halt: `Was soll sich ändern? ${FELD_BSP}`, zeilen };
  let neu; if (feld === "budget") { neu = betragIm(o.satz, [r.genannt, p.pnr, ...(p.anrs || []), projektName(p)]); if (neu == null || !Number.isFinite(neu)) return { halt: `Auf welchen Betrag? ${FELD_BSP}`, zeilen }; }
  else if (feld === "kunde") { neu = ohneEnde((/\bauf\s+(?:den\s+kunden\s+)?(.+)$/iu.exec(o.satz) || [])[1] || ""); if (!neu) return { halt: "Welcher Kunde?", zeilen }; } else { neu = endeIm(o.satz, o.jetzt); if (!neu) return { halt: `Welcher Tag? ${FELD_BSP}`, zeilen }; }
  const alt = liesFeld(p, feld), z = { ...(p.zeitraum || {}), [feld]: neu }; if ((feld === "bis" || feld === "von") && txt(z.von) && txt(z.bis) && z.bis < z.von) return { halt: `Das Ende läge vor dem Beginn (${anzeigeTag(z.von)} bis ${anzeigeTag(z.bis)}).`, zeilen };
  if (String(alt) === String(neu)) return { halt: `Das steht schon so: ${NAME[feld]} ${WERT[feld](neu)}.`, zeilen };
  return { zeilen: [...zeilen, [NAME[feld], WERT[feld](neu)], ["Bisher", WERT[feld](alt)]], offen: [feld === "bis" || feld === "von" ? "Am Wochenplan ändert sich nichts. Die Schichten planst du dort." : "Am Wochenplan ändert sich nichts."], schritt: { porte: AENDERN_TUER.FELD, args: { id: p.id, feld, alt, neu }, text: `${NAME[feld]} auf ${WERT[feld](neu)} setzen` } };
}

// ---- 2. der Nachtrag, von dem die Rede ist --------------------------------------------------------------------
const STATUS = { erfasst: "erfasst", pruefung: "in Prüfung", eingereicht: "beim Kunden", genehmigt: "genehmigt", abgelehnt: "abgelehnt", abgerechnet: "abgerechnet", storniert: "storniert" };
const ntZeile = (n) => [txt(n.nr), txt(n.betreff), euro(n.betrag || 0), STATUS[n.status] || n.status].filter(Boolean).join(", ");
/** Der genannte Nachtrag steht woanders : sein Stand, und der nächste Schritt als Knopf. */
const NAECHST = { erfasst: ["Zur Prüfung geben", (nr) => `Gib den Nachtrag ${nr} zur Prüfung`], abgelehnt: ["Noch mal prüfen", (nr) => `Gib den Nachtrag ${nr} zur Prüfung`], pruefung: ["Beim Kunden einreichen", (nr) => `Reich den Nachtrag ${nr} ein`], eingereicht: ["Genehmigen", (nr) => `Akzeptier den Nachtrag ${nr}`], genehmigt: ["Abrechnen", (nr) => `Rechne den Nachtrag ${nr} ab`] };
const naechsterSchritt = (n, zeilen) => { const nr = txt(n.nr), x = NAECHST[n.status], halt = `Der Nachtrag ${nr} ist gerade: ${STATUS[n.status] || n.status}. ${x ? "Zuerst kommt dieser Schritt." : "Dieser Schritt geht hier nicht mehr."}`; return { halt, zeilen: [...zeilen, ["Nachtrag", ntZeile(n)]], ...(x ? { weiter: antwortBauen(halt, { mehr: [ntZeile(n)], chips: [{ text: x[0], frage: x[1](nr) }] }) } : {}) }; };
async function nachtragWaehlen(o, passt, bsp) {
  const [alle, projekte] = await Promise.all([o.lesen.pjNachtraege(), o.lesen.pjProjekte()]); if (!alle || !projekte) return { halt: "Die Nachträge sind nicht gelesen. Es wird nichts geändert." };
  const gibt = alle.filter((n) => n && n.status !== "storniert"), nr = gibt.filter((n) => txt(n.nr) && enthaelt(o.satz, n.nr)), p = projektFinden(o.satz, offenVon(projekte)).projekt, rein = nr.length ? nr : p ? gibt.filter((n) => n.projektId === p.id) : gibt;
  const wort = rein.length > 1 ? rein.filter((n) => txt(n.betreff) && enthaelt(o.satz, n.betreff)) : [], l = (wort.length ? wort : rein), ja = l.filter(passt);
  const zeilen = p ? mitOrt(kopfZeilen(p), o) : []; if (!l.length) return { halt: p ? "In diesem Projekt gibt es keinen Nachtrag." : "Es gibt keinen Nachtrag.", zeilen }; const gesagt = (/(?:^|[^\p{L}\d])(N-?\s?\d+)(?!\d)/iu.exec(o.satz) || [])[1]; if (gesagt && !nr.length) return { halt: `Den Nachtrag ${gesagt.toUpperCase()} gibt es nicht.`, zeilen: [...zeilen, ["Nachträge", kurz(l.map(ntZeile))]] };
  if (!ja.length && l.length === 1) return naechsterSchritt(l[0], zeilen); if (ja.length !== 1) return { halt: ja.length ? `Welcher Nachtrag? Nenn bitte die Nummer. ${bsp}` : "Kein Nachtrag steht gerade an der Stelle, an der das geht.", zeilen: [...zeilen, ["Nachträge", kurz((ja.length ? ja : l).map(ntZeile))]] };
  const n = ja[0], pr = projekte.find((x) => x && x.id === n.projektId); return { n, zeilen: [...(pr ? kopfZeilen(pr) : []), ["Nachtrag", `${txt(n.nr)} ${txt(n.betreff)}`.trim()], ["Betrag", euro(n.betrag || 0)], ["Stand", STATUS[n.status] || n.status]] };
}
const GRUND = /[,;.]?\s*\b(?:weil|wegen|grund:?|begründung:?|denn)\s+(.+)$/iu, NACH = /\b(?:ab|zurück)\s*,\s*(.+)$/iu;
const SCHRITTE = [
  ["storniert", /\bstorn/iu, "stornieren", ["erfasst", "pruefung", "genehmigt"]], ["abgelehnt", /\babgelehnt\b|\blehne?\b.*\bab\b|\bablehn/iu, "ablehnen", ["eingereicht"]], ["genehmigt", /\bgenehmig|\bfreigeb|\bgib\b.*\bfrei\b|\bakzeptier|\bangenommen\b/iu, "genehmigen", ["eingereicht"]],
  ["abgerechnet", /\babrechn|\brechne?\b.*\bab\b|\babgerechnet\b|\bberechne\b/iu, "abrechnen", ["genehmigt"]], ["eingereicht", /\beinreich|\bgereicht\b|\breich\S*\b.*\bein\b|\ban\s+den\s+kunden\b|\bbeim\s+kunden\b/iu, "beim Kunden einreichen", ["pruefung"]], ["pruefung", /\bprüf|\bnoch\s*mal\s+ansehen\b/iu, "zur Prüfung geben", ["erfasst", "eingereicht", "abgelehnt"]]];
export const schrittIm = (s) => SCHRITTE.find(([, re]) => re.test(s)) || null;
const RUECK = { pruefung: "erfasst", abgelehnt: null, genehmigt: null, eingereicht: "pruefung" };   // ce que le circuit de la maison laisse reprendre d'un seul pas
async function schrittLesen(o) {
  const bsp = "Zum Beispiel: Lehn den Nachtrag N-003 ab, weil die Begründung fehlt", s = schrittIm(o.satz); if (!s) return { halt: bsp }; const [nach, , wort, von] = s; const w = await nachtragWaehlen(o, (n) => von.includes(n.status), bsp); if (!w.n) return w; const { n, zeilen } = w;
  const g = GRUND.exec(o.satz) || (nach === "abgelehnt" || nach === "storniert" ? NACH.exec(o.satz) : null), grund = g ? ohneEnde(g[1]) : "", rn = (/\brechnung(?:snummer|\s*(?:nr\.?|nummer))?:?\s+([A-Z\d][\w/-]*\d[\w/-]*)/iu.exec(o.satz) || [])[1] || "";
  const gf = ["chefin", "master"].includes(o.kontext.drole); if (["genehmigt", "abgelehnt"].includes(nach) && !gf) return { halt: "Über einen Nachtrag entscheidet nur die Geschäftsführung.", zeilen };
  if (["abgelehnt", "storniert"].includes(nach) && !grund) return { halt: `Warum möchtest du ihn ${wort}? ${bsp}`, zeilen }; if (nach === "abgerechnet" && !rn) return { halt: "Mit welcher Rechnung? Zum Beispiel: Rechne den Nachtrag N-003 mit Rechnung RE-2026-114 ab", zeilen };
  const zu = nach === "pruefung" && n.status === "abgelehnt" ? null : nach === "pruefung" && n.status === "eingereicht" ? null : RUECK[nach] || null;
  return { zeilen: [...zeilen, ["Danach", STATUS[nach]], ...(grund ? [["Begründung", grund]] : []), ...(rn ? [["Rechnung", rn]] : [])], offen: [zu ? "" : "Mit einem Knopf zurücknehmen lässt sich das nicht. Es steht danach im Verlauf des Nachtrags.", nach === "eingereicht" ? "Wily vermerkt nur, dass er beim Kunden ist. Verschickt wird nichts." : nach === "abgerechnet" ? "Eine Rechnung schreibt Wily damit nicht. An Lexoffice geht nichts." : ""].filter(Boolean),
    schritt: { porte: AENDERN_TUER.SCHRITT, args: { id: n.id, stand: n.status, nach, grund, rechnung: rn, gf, zurueck: zu }, text: `Den Nachtrag ${txt(n.nr)} ${wort}` } };
}

// ---- 3. Betrag, Menge oder Begründung eines Nachtrags ; 4. Geld ist da ------------------------------------------------
async function angabeLesen(o) {
  const bsp = "Zum Beispiel: Setz den Betrag vom Nachtrag N-003 auf 1.200 Euro"; const w = await nachtragWaehlen(o, (n) => ["erfasst", "pruefung"].includes(n.status), bsp); if (!w.n) return w; const { n, zeilen } = w;
  const b = (/\bbegründung\b.*?(?::|\bauf\b|(?:\b|\B(?=[äöüÄÖÜ]))ändern?\s+in\b)\s*(.+)$/iu.exec(o.satz) || [])[1], betr = (/\bbetreff\b.*?(?::|\bauf\b|\bin\b)\s*(.+)$/iu.exec(o.satz) || [])[1], geld = b || betr ? null : betragIm(o.satz, [n.nr]);
  const f = b ? ["begruendung", ohneEnde(b), "Begründung"] : betr ? ["betreff", ohneEnde(betr), "Betreff"] : Number.isFinite(geld) && geld != null ? ["betrag", geld, "Betrag"] : null; if (!f) return { halt: `Was soll sich ändern? ${bsp}`, zeilen };
  const zeig = (v) => (f[0] === "betrag" ? euro(v || 0) : txt(v) || "leer"), alt = n[f[0]] ?? null; if (String(alt) === String(f[1])) return { halt: "Das steht schon so.", zeilen };
  return { zeilen: [...zeilen.filter((z) => z[0] !== f[2]), [f[2], zeig(f[1])], ["Bisher", zeig(alt)]], schritt: { porte: AENDERN_TUER.ANGABE, args: { id: n.id, feld: f[0], alt, neu: f[1] }, text: `${f[2]} am Nachtrag ${txt(n.nr)} ändern` } };
}
async function zahlungLesen(o) {
  const bsp = "Zum Beispiel: Der Nachtrag N-003 ist bezahlt, 1.200 Euro am 20.12."; const w = await nachtragWaehlen(o, (n) => n.status === "abgerechnet", bsp); if (!w.n) return w; const { n, zeilen } = w, b = betragIm(o.satz, [n.nr]), betrag = Number.isFinite(b) && b != null ? b : Number(n.betrag) || 0, d = /(\d{1,2}\.\d{1,2}\.(?:\d{2,4})?)/u.exec(datumZahlen(o.satz)), heute = berlinTag(o.jetzt); let tag = heute;
  if (d) { const m = /^(\d{1,2})\.(\d{1,2})\.(\d{2,4})?/u.exec(d[1]), j = m[3] ? (m[3].length === 2 ? `20${m[3]}` : m[3]) : heute.slice(0, 4); tag = `${j}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`; if (tag > heute && !m[3]) tag = `${Number(j) - 1}${tag.slice(4)}`; }
  return { zeilen: [...zeilen, ["Eingegangen", euro(betrag)], ["Am", anzeigeTag(tag)]], offen: ["Mit einem Knopf zurücknehmen lässt sich ein Zahlungseingang nicht."], schritt: { porte: AENDERN_TUER.ZAHLUNG, args: { id: n.id, betrag, datum: tag }, text: `Den Zahlungseingang von ${euro(betrag)} eintragen` } };
}
// ---- 5. eine gespeicherte Variante annehmen ----------------------------------------------------------------------
async function varianteLesen(o) {
  const bsp = "Zum Beispiel: Nimm die Variante für Hanau Nord an: nur mit zwei Fahrzeugen, weil der Kunde den Termin hält"; const alle = await o.lesen.pjProjekte(); if (!alle) return { halt: "Die Projekte sind nicht gelesen. Es wird nichts geändert." }; const r = einProjekt(o.satz.split(/:\s/u)[0], offenVon(alle), bsp); if (r.halt) return r;
  const p = r.projekt, zeilen = mitOrt(kopfZeilen(p), o), l = (p.varianten || []).filter((v) => v && v.status !== "verworfen" && v.status !== "angenommen"); if (l.length !== 1) return { halt: l.length ? "Mehrere Varianten liegen da. Die Wahl triffst du im Projekt, dort stehen sie nebeneinander." : "In diesem Projekt liegt keine offene Variante.", zeilen };
  const t = ohneEnde(o.satz.split(/:\s/u).slice(1).join(": ")), g = GRUND.exec(o.satz), grund = g ? ohneEnde(g[1]) : "", bed = ohneEnde(t.replace(GRUND, "")).split(/\s*(?:;|,\s+und\s+|,)\s*/u).filter(Boolean); if (!bed.length || !grund) return { halt: `Wily braucht die Bedingung und den Grund. ${bsp}`, zeilen };
  return { zeilen: [...zeilen, ["Variante", txt(l[0].option)], ["Bedingungen", kurz(bed)], ["Begründung", grund]], offen: ["Der Wochenplan ändert sich damit noch nicht."], schritt: { porte: AENDERN_TUER.VARIANTE, args: { projektId: p.id, varianteId: l[0].id, bedingungen: bed, grund, profil: o.kontext.drole }, text: "Den Auftrag mit dieser Variante annehmen" } };
}

const NT = /\bnachtr(?:ag|ags|äge|ägen)(?![\p{L}])/iu, KEIN_MANN = /\b(?:aufenthalt|vertrag|miete|aufgabe|krank|urlaub|schicht|stundensatz|unterkunft|bagger|gerät|befristung|frist)\w*/iu;
const g = (id, titel, recht, re, lesen, passt) => ({ id, titel, auftrag: "aufgabe-zuweisen", ansichten: ["projekte"], recht, re, lesen, ...(passt ? { passt } : {}) });
export const AENDERN_GESTEN = Object.freeze([
  g("nt_bezahlt", "Zahlung zum Nachtrag eintragen", ["nachtrag"], /\bnachtrag\b.*(?:\b|\B(?=[äöüÄÖÜ]))(?:bezahlt|überwiesen|eingegangen|zahlung\S*)\b/iu, zahlungLesen),
  g("nt_angabe", "Nachtrag ändern", ["nachtrag"], /^(?:bitte\s+)?(?:setz|änder|korrigier|erhöh|senk|stell|mach|schreib)\S*\b.*\bnachtrag\b/iu, angabeLesen, (s) => /\b(?:auf|betrag|begründung|betreff)\b/iu.test(s) && !/^(?:bitte\s+)?(?:schreib|mach)\S*\s+(?:ein|mir)/iu.test(s)),
  g("nt_schritt", "Nachtrag weiterführen", ["nachtrag", "nachtrag_entscheiden", "ln"], /^(?:bitte\s+)?(?:lehn|genehmig|gib|reich|rechne|stornier|akzeptier|nimm|schick|setz|prüf|leg)\S*\b.*\bnachtrag\b|\bnachtrag\b.*\b(?:ablehnen|genehmigen|freigeben|einreichen|abrechnen|stornieren|genehmigt|abgelehnt|eingereicht)\b/iu, schrittLesen, (s) => NT.test(s) && !!schrittIm(s) && !/^(?:bitte\s+)?leg\S*\s.*\ban\b/iu.test(s)),
  g("var_annehmen", "Variante annehmen", ["nachtrag_entscheiden"], /^(?:bitte\s+)?(?:nimm|akzeptier|genehmig)\S*\b.*\bvariante\b/iu, varianteLesen),
  g("pj_feld", "Projekt ändern", ["projekte"], /^(?:bitte\s+)?(?:setz|stell|änder|erhöh|senk|kürz|verläng|verschieb|leg)\S*\b.*(?:\bbudget\b|\b(?:projekts?|auftrags?|baustelle)\b.*\b(?:bis|auf|zum|ab)\b)|^(?:das\s+)?budget\b.*\b(?:auf|ist\s+jetzt)\b/iu, feldLesen, (s) => !!feldIm(s) && !/^(?:bitte\s+)?leg\p{L}*\s(?:[^,:]*\s)?an(?!\p{L})/iu.test(s) && !NT.test(s) && !(KEIN_MANN.test(s) && !/\bbudget\b/iu.test(s)) && !/\babgeschlossen\b|\bscan\b|\bwarn/iu.test(s)),
]);

const repo = async () => (await import("../../projekte/repository.js")).projekteRepository; const ntVon = async (r, id) => ((await r.nachtraege()) || []).find((n) => n && n.id === id) || null, WEG = () => nein("weg", "Diesen Nachtrag gibt es nicht mehr."), ANDERS = () => nein("geaendert", "Daran wurde inzwischen gearbeitet. Es wird nichts geändert.");
const setzFeld = async ({ id, feld, von, auf, wer }) => mitHalt(async () => { const r = await repo(); if (!((await r.liste()) || []).some((p) => p && p.id === id && !p.geloescht)) return nein("weg", "Dieses Projekt gibt es nicht mehr.");
  await r.aendern(id, (p) => { if (String(liesFeld(p, feld)) !== String(von)) throw new Halt("geaendert", "Das Projekt wurde inzwischen geändert. Bitte noch einmal fragen."); return feld === "budget" ? { budget: { ...(p.budget || {}), gesamt: auf } } : feld === "kunde" ? { kunde: auf } : { zeitraum: { ...(p.zeitraum || {}), [feld]: auf } }; }, wer);
  const da = ((await r.liste()) || []).find((p) => p && p.id === id); return da && String(liesFeld(da, feld)) === String(auf) ? { ok: true } : nein("nicht_gespeichert", "Die Änderung ist nicht angekommen. Bitte noch einmal versuchen."); });
export function aendernTueren() {
  return {
    [AENDERN_TUER.FELD]: ({ id, feld, alt, neu, von: wer } = {}) => setzFeld({ id, feld, von: alt, auf: neu, wer }),
    projektFeldZurueck: ({ id, feld, alt, neu, von: wer } = {}) => setzFeld({ id, feld, von: neu, auf: alt, wer }),
    [AENDERN_TUER.SCHRITT]: async ({ id, stand, nach, grund, rechnung, gf, von: wer } = {}) => { const r = await repo(), n = await ntVon(r, id); if (!n) return WEG(); if (n.status !== stand) return ANDERS(); if (nach === "abgerechnet") await r.nachtragAbrechnen(id, rechnung, wer); else await r.nachtragStatus(id, nach, wer, grund || "", { istGf: !!gf }); const d = await ntVon(r, id); return d && d.status === nach ? { ok: true } : nein("nicht_gespeichert", "Der neue Stand ist nicht angekommen."); },
    nachtragSchrittZurueck: async ({ id, nach, zurueck, gf, von: wer } = {}) => { if (!zurueck) return nein("nicht_moeglich", "Diesen Schritt nimmt nur das Projekt selbst zurück."); const r = await repo(), n = await ntVon(r, id); if (!n) return WEG(); if (n.status !== nach) return ANDERS(); await r.nachtragStatus(id, zurueck, wer, RUECKNAHME, { istGf: !!gf }); return { ok: true }; },
    [AENDERN_TUER.ANGABE]: async ({ id, feld, alt, neu, von: wer } = {}) => { const r = await repo(), n = await ntVon(r, id); if (!n) return WEG(); if (String(n[feld] ?? "") !== String(alt ?? "")) return ANDERS(); await r.nachtragAendern(id, { [feld]: neu }, wer); return { ok: true }; },
    nachtragAngabeZurueck: async ({ id, feld, alt, neu, von: wer } = {}) => { const r = await repo(), n = await ntVon(r, id); if (!n) return WEG(); if (String(n[feld]) !== String(neu)) return ANDERS(); await r.nachtragAendern(id, { [feld]: alt ?? "" }, wer); return { ok: true }; },
    [AENDERN_TUER.ZAHLUNG]: async ({ id, betrag, datum, von: wer } = {}) => { await (await repo()).nachtragZahlung({ id, betrag: String(betrag).replace(".", ","), datum, hinweis: "über Wily" }, wer); return { ok: true }; },
    [AENDERN_TUER.VARIANTE]: async ({ projektId, varianteId, bedingungen, grund, profil, von: wer } = {}) => { await (await repo()).varianteAnnehmen(projektId, varianteId, { bedingungen, grund }, wer, { drole: profil }); return { ok: true }; },
    varianteAnnahmeWeg: async ({ projektId, varianteId, profil, von: wer } = {}) => { await (await repo()).varianteVerwerfen(projektId, varianteId, RUECKNAHME, wer, { drole: profil }); return { ok: true }; },
  };
}
