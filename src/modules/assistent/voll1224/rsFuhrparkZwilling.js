// ============================================================
//  WILY · LES GESTES DU JUMEAU AU FUHRPARK, DITS EN UNE PHRASE (A4, 25.12.2026) — « Gib Max ein freies Auto », « Setz für die Fahrt nach Hanau ein anderes Auto ein », TÜV, Werkstatt, Reparatur, Unterschrift, Führerschein, Tausch.
//  Ici, seulement : quelle chose est dite, et la carte. Le geste est celui du bouton (lib/zwilling/loesen/u-ressourcen.js) : même porte, mêmes contrôles, même retour. Rien n'est réglé une seconde fois.
// ============================================================
import { euro, euroGesagt } from "../../../lib/format.js";
import { anzeigeTag, berlinTag } from "../../../lib/dates.js"; import { fahrzeugeImSatz, fahrzeugWort } from "../../../lib/assistent/fahrzeugImSatz.js";
import { txt, klein, nein, tagLesen, periodeLesen, maVon } from "../handelnBueroHilfe.js"; import { personenImSatz } from "../handelnEmpfaenger.js"; import { holen, recht } from "./rsLesen.js"; import { antwortBauen } from "./rechnen.js";

const L = (l) => (Array.isArray(l) ? l.filter(Boolean) : []), rein = (s) => txt(s).replace(/[.!]+$/u, ""), AUTO = "(?:\\p{L}*fahrzeuge?|\\p{L}*autos?|\\p{L}*wagen|bus(?:se)?|transporter)", E = "(?!\\p{L})", V = "^(?:bitte\\s+)?";
const RE = Object.freeze({
  frei: new RegExp(`${V}(?:gib|teile?|weise?|such\\p{L}*|find\\p{L}*|nimm)\\s.*frei(?:e|es|en)\\s+(?:firmen)?${AUTO}${E}`, "iu"),
  fahrt: new RegExp(`${V}(?:setz\\p{L}*|gib|nimm|such\\p{L}*|tausch\\p{L}*)\\s.*(?:fahrt|fahrgemeinschaft)${E}.*(?:ander|frei|neu|ersatz)\\p{L}*\\s*${AUTO}${E}`, "iu"),
  tuev: /(?:^|\s)(?:tüv|tuev|hauptuntersuchung|hu)(?!\p{L})/iu, werkstatt: /(?:muss|soll|geht|gehört|kommt)\s+in\s+die\s+werkstatt$|^(?:bitte\s+)?(?:gib|bring|schick|stell|setz)\p{L}*\s.*in\s+die\s+werkstatt$/iu,
  repFrei: /^(?:bitte\s+)?(?:gib\s.*reparatur.*\sfrei|genehmig\p{L}*\s.*reparatur.*)$/iu, repVor: /^(?:bitte\s+)?(?:leg|gib|reich)\p{L}*\s.*reparatur.*(?:\svor|freigabe|leitung)/iu,
  unterschrift: /^(?:bitte\s+)?(?:forder|erinner|hol|verlang)\p{L}*\s.*(?:unterschrift.*übernahme|übernahme)/iu, schein: /^(?:bitte\s+)?(?:forder|verlang)\p{L}*\s.*führerschein.*\san$/iu, tausch: /^(?:bitte\s+)?tausch\p{L}*\s+(.+?)\s+gegen\s+(.+)$/iu, statt: /^(?:bitte\s+)?gib\s.*\sstatt\s+(?:dem\s+|des\s+|den\s+)?(.+?)\s+(?:den|das|die)\s+(.+)$/iu,
});
const FRAGE = /\?\s*$|^(?:(?:bei|an|mit|für|von)\s+(?:wem|welche\p{L}*)|wer|wie|was|wann|wo|welche\p{L}*|ist|hat|haben|warum|zeig\p{L}*|schreib\p{L}*|schick\p{L}*\s+(?:dem|der|den)\s+(?:team|leuten)|sag|frag)(?!\p{L})/iu, darf = (s) => s.length < 200 && !FRAGE.test(s) && !/:\s/u.test(s);
const ANDERMAL = /\d{1,2}\.\s?\d{1,2}\.|(?:^|\s)(?:morgen|übermorgen|nächste\p{L}*|kommende\p{L}*|(?:mon|diens|donners|frei|sams|sonn)tag|mittwoch|kw)(?!\p{L})/iu;   // « am 12.01. in die Werkstatt » est un Termin, pas un état d'aujourd'hui ; le Führerschein se demande ici au Fuhrpark, ailleurs comme un document
/** « Gib Max ein freies Auto » : le jumeau choisit ; l'ancienne remise de véhicule demanderait lequel. */
export const zwillingWagen = (roh) => { const s = rein(roh); return darf(s) && ([RE.frei, RE.fahrt, RE.repFrei, RE.repVor, RE.statt].some((r) => r.test(s)) || (RE.werkstatt.test(s) && !ANDERMAL.test(s))); };

const teile = async () => { const [T, FF] = await Promise.all([import("../../../lib/zwilling/loesen/u-ressourcen-tueren.js"), import("../../../lib/zwilling/loesen/freiesFahrzeug.js")]); return { HAUS: T.RS_HAUS, FF }; };
const wer = (o) => ({ drole: o.kontext.drole, schreibRechte: recht(o).schreibRechte, jetzt: o.jetzt });
const schritt = (o, ursache, loesung, dinge, eingabe, text, fest = false) => ({ porte: fest ? "zwillingDruckFest" : "zwillingDruck", args: { ursache, loesung, dinge, eingabe, ...recht(o) }, text });
const FEST = "Das lässt sich hier nicht zurücknehmen.";
/** Le véhicule dit, un seul ; sinon la question. */
async function wagen(o, satz = o.satz) {
  const r = await holen(o, "rsFuhrpark"); if (r.halt) return r; const l = fahrzeugeImSatz(satz, r.q.fahrzeuge); if (l.length === 1) return { q: r.q, f: l[0] };
  return { halt: l.length ? `${l.length} Fahrzeuge kommen in Frage. Nenn bitte das Kennzeichen.` : "Welches Fahrzeug? Nenn bitte das Kennzeichen oder den Namen.", ...(l.length ? { zeilen: l.slice(0, 8).map((f) => ["Fahrzeug", fahrzeugWort(f)]) } : {}) };
}
const halter = (q, f) => txt((L(q.zuordnungen).find((z) => z.fahrzeugId === f.id && z.mitarbeiterId === f.mitarbeiterId) || {}).mitarbeiterName);

/** Der Plan verlangt kein Auto, gesagt ist es trotzdem : das erste Fahrzeug, das ab dem Tag frei ist und fahren darf (S2 25.12). */
async function einFreies(o, person) {
  const r = await holen(o, "rsFuhrpark"); if (r.halt) return null; const gesagt = periodeLesen(o.satz, o.jetzt), heute = berlinTag(o.jetzt), wann = gesagt || { von: heute, bis: heute };   // ohne Tag : ab heute, der Satz unter der Karte sagt es
  const [{ fahrzeugNutzungssperre, fahrzeugWarnung }, { fahrzeugLesen }] = await Promise.all([import("../../fuhrpark/logic.js"), import("../handelnBuero.js")]), tag = (x) => (x ? berlinTag(new Date(x)) : "9999-12-31"), offen = !gesagt || (wann.von === wann.bis && /(?:^|\s)ab\s/iu.test(o.satz)), bis = offen ? "9999-12-31" : wann.bis;
  const frei = L(r.q.fahrzeuge).filter((f) => !f.deletedAt && !f.archiviert && !fahrzeugNutzungssperre(f, new Date(wann.von)) && !fahrzeugWarnung(f) && !L(r.q.zuordnungen).some((z) => z.fahrzeugId === f.id && z.mitarbeiterId && tag(z.von) <= bis && tag(z.bis) >= wann.von)); if (!frei.length) return { halt: "In dieser Zeit ist kein Fahrzeug frei." };
  const karte = await fahrzeugLesen({ ...o, satz: `Gib ${person.name} ${offen ? `ab ${anzeigeTag(wann.von)}` : wann.von === wann.bis ? `am ${anzeigeTag(wann.von)}` : `vom ${anzeigeTag(wann.von)} bis ${anzeigeTag(wann.bis)}`} das Fahrzeug ${txt(frei[0].kennzeichen)}`, welt: { ...o.welt, wissen: { ...(o.welt || {}).wissen, r_fuhrpark: ((o.welt || {}).wissen || {}).r_fuhrpark || r.q } } });
  return gesagt || !karte || karte.halt ? karte : { ...karte, offen: ["Du hast keinen Tag genannt, deshalb gilt es ab heute.", ...(karte.offen || [])] };
}
async function freiLesen(o, h) {
  const { HAUS, FF } = await teile(), alle = new RegExp("(?:^|\\s)(?:allen|alle|jedem|jeder)(?!\\p{L})", "iu").test(o.satz), p = h.person(o); if (p.halt) return { halt: p.halt }; if (!p.person && !alle) return { halt: "Für wen? Nenn bitte die Person, oder sag: Gib allen ein freies Auto." };
  let W, offen; try { W = await FF.bedarfWelt(HAUS, wer(o)); offen = await FF.offeneBedarfe(W, HAUS); } catch (e) { return { halt: txt(e && e.message) || "Der Plan ist gerade nicht gelesen. Es wird nichts geändert." }; }
  const l = alle ? offen : offen.filter((b) => txt(b.maId) === txt(p.person.maId)); if (!l.length && !alle) { const r = await einFreies(o, p.person); if (r) return r; } if (!l.length) return { halt: alle ? "Im Wochenplan fehlt gerade niemandem ein Fahrzeug." : `Im Wochenplan fehlt ${p.person.name} kein Fahrzeug. Soll es trotzdem eins sein, nenn bitte Fahrzeug und Zeitraum: Gib ${p.person.name} den Kleinwagen, von Montag bis Freitag` };
  const vergeben = [], gut = [], zeilen = []; for (const b of l) { const r = await FF.bedarfSchritte({ art: "fz-bedarf", id: b.schluessel.replace(/^fz-bedarf:/u, "") }, W, HAUS, "", vergeben); if (typeof r === "string") zeilen.push([b.name, r]); else { gut.push(b); vergeben.push(...r.map((x) => x.args)); zeilen.push([b.name, x1(r, b)]); } }
  if (!gut.length) return { halt: (zeilen[0] || [])[1], zeilen }; return { zeilen, offen: ["Zur Wahl standen nur Fahrzeuge, die an diesen Tagen frei sind, fahren dürfen und genug Plätze haben."], schritt: schritt(o, "fahrzeug", "fahrzeug-bedarf-frei", gut.map((b) => b.schluessel), "", gut.length === 1 ? `${gut[0].name} dieses Fahrzeug zuteilen` : `${gut.length} Personen ein freies Fahrzeug zuteilen`) };
}
const x1 = (r, b) => r.map((x) => txt(x.wer).replace(`${b.name}: `, "")).join(", ");
/** A4 26.12 : ist das neue Auto gesagt (« die Tour nach Hanau fährt mit Bus 2 »), gilt genau dieses, auch ohne gemeldetes Problem : dieselbe Karte wie « Auto tauschen ». Das kaputte Auto davor ist nicht das neue. */
const KAPUTT = /^[^,]*(?:^|\s)(?:kaputt|defekt|platt|werkstatt|tüv|zu\s+klein|springt\s+nicht[^,]*|ausgefallen|gesperrt)(?!\p{L})[^,]*,\s*/iu;
async function gesagtesAuto(o) {
  const W = o.lesen && o.lesen.fahrtWelt ? await o.lesen.fahrtWelt() : null, { wagenIm, A5C_HAUS_GESTEN } = await import("./haus-a5c.js"), autos = W && W.fuhr ? W.fuhr.fahrzeuge : [], rest = o.satz.replace(KAPUTT, ""), satz = wagenIm(rest, autos).length ? rest : o.satz;
  return wagenIm(satz.replace(/(?:^|\s)(?:an)?statt(?!\p{L}).*$/iu, ""), autos).length && !(satz === o.satz && KAPUTT.test(o.satz)) ? A5C_HAUS_GESTEN.find((g) => g.id === "fg_wagen").lesen({ ...o, satz }) : null;
}
async function fahrtLesen(o) {
  const g = await gesagtesAuto(o); if (g) return g;
  const { HAUS, FF } = await teile(), s = klein(o.satz), alle = await FF.offeneFahrten(HAUS, wer(o)); if (!alle.length) return { halt: "Bei keiner Fahrgemeinschaft ist gerade ein Fahrzeug-Problem offen." };
  const ort = alle.filter((x) => klein(x.fg.baustelle).split(/[\s,]+/u).some((w) => w.length > 3 && s.includes(w))), l = ort.length ? ort : /nach\s|\bin\s/iu.test(o.satz) ? [] : alle, zl = (x) => [anzeigeTag(x.fg.datum), `${txt(x.fg.baustelle)}, ${txt(x.fg.fahrer && x.fg.fahrer.name) || "Fahrer offen"}`];
  if (l.length !== 1) return { halt: l.length ? "Welche Fahrt? Nenn bitte die Baustelle." : "Dort ist kein Fahrzeug-Problem offen.", zeilen: alle.slice(0, 8).map(zl) }; const [x] = l; let f = null;
  if (/,\s+den\s+\S/iu.test(o.satz)) { const w = await wagen(o, o.satz.split(/,\s+den\s+/iu).at(-1)); if (w.halt) return { halt: w.halt, zeilen: w.zeilen || [zl(x)] }; f = w.f; }   // Z1 26.12 : das genannte Fahrzeug gilt ; Wily nahm ein anderes und sagte es nicht
  const r = await FF.fahrtSchritt({ art: "problem", id: x.p.id }, HAUS, wer(o), f ? f.id : ""); if (typeof r === "string") return { halt: f && /nicht mehr frei/u.test(r) ? `${fahrzeugWort(f)} ist für diese Fahrt nicht frei oder hat zu wenig Plätze. Es wird nichts geändert.` : r, zeilen: [zl(x)] };
  return { zeilen: [zl(x), ["Neues Fahrzeug", txt(r.wer).split(": ").at(-1)]], offen: [r.hinweis || "Fahrer und Mitfahrer bekommen Bescheid, das Problem ist geklärt."], schritt: schritt(o, "fahrzeug", "fahrzeug-fahrt-wagen", [{ id: `problem:${x.p.id}` }], r.args.neu.fahrzeugId, "Dieses Fahrzeug für die Fahrt einsetzen") };
}
async function tuevLesen(o) {
  const x = await wagen(o); if (x.halt) return x; const m = /(\d{1,2})\.(\d{1,2})\.(\d{4})?/u.exec(o.satz), mj = /(?:^|\s)(\d{1,2})[/.](\d{4})(?!\d)/u.exec(o.satz), z2 = (n) => String(n).padStart(2, "0"), tag = m ? (m[3] ? `${m[3]}-${z2(m[2])}-${z2(m[1])}` : tagLesen(m[0], o.jetzt)) : mj ? new Date(Date.UTC(+mj[2], +mj[1], 0)).toISOString().slice(0, 10) : null;
  const zeilen = [["Fahrzeug", fahrzeugWort(x.f)], ["TÜV bisher", x.f.tuevBis ? anzeigeTag(txt(x.f.tuevBis).slice(0, 10)) : "nicht eingetragen"]]; if (tag && tag < berlinTag(o.jetzt)) return { zeilen, halt: "Dieses Datum ist schon vorbei. Sag bitte das richtige Jahr." }; return tag ? { zeilen: [...zeilen, ["TÜV neu", anzeigeTag(tag)]], schritt: schritt(o, "fahrzeug", "fahrzeug-tuev", [`fahrzeug:${x.f.id}`], tag, "Den neuen TÜV eintragen") } : { halt: `Bis wann gilt er? Zum Beispiel: Der TÜV von ${fahrzeugWort(x.f)} ist gültig bis 01.12.2028`, zeilen };
}
const einfach = (loesung, text, ursache = "fahrzeug", mehr = () => ({})) => async (o) => { const x = await wagen(o); if (x.halt) return x; const h = halter(x.q, x.f), m = mehr(x, o); if (m.halt) return { halt: m.halt, zeilen: [["Fahrzeug", fahrzeugWort(x.f)]] }; return { zeilen: [["Fahrzeug", fahrzeugWort(x.f)], ...(h ? [["Fährt gerade", h]] : []), ...L(m.zeilen)], ...(m.offen ? { offen: m.offen } : {}), schritt: schritt(o, ursache, loesung, [`fahrzeug:${x.f.id}`], m.eingabe || "", text, !!m.fest) }; };
const werkstattLesen = einfach("fahrzeug-werkstatt", "Das Fahrzeug auf Werkstatt setzen", "fahrzeug", () => ({ offen: ["Bis es wieder fahrbereit gemeldet ist, wird es nicht vergeben."] }));
const reparaturFrei = einfach("fahrzeug-reparatur-freigeben", "Die Reparatur freigeben", "fahrzeug", (x) => { const e = L(x.q.ereignisse).filter((y) => y.typ === "panne" && y.fahrzeugId === x.f.id && y.panneStatus === "an_leitung"); return e.length ? { zeilen: [["Kosten", e.map((y) => (y.kosten == null ? "nicht eingetragen" : Number.isFinite(+y.kosten) ? euro(+y.kosten) : euroGesagt(y.kosten, true))).join(", ")]] } : { halt: "Hier wartet keine Reparatur auf eine Freigabe." }; });
const reparaturVor = einfach("fahrzeug-reparatur-geben", "Die Reparatur der Leitung vorlegen", "fahrzeug", (x, o) => { const m = /(\d[\d.]*(?:,\d{1,2})?)\s*(?:€|euro)/iu.exec(o.satz), n = txt(x.f.name).replace(/\s*\(.*$/u, "") || txt(x.f.kennzeichen), offen = L(x.q.ereignisse).filter((e) => e && !e.deletedAt && e.typ === "panne" && e.fahrzeugId === x.f.id && e.panneStatus !== "erledigt"); if (!offen.length) return { halt: `Bei ${n} ist keine Panne offen, also gibt es nichts vorzulegen. Melde sie zuerst, zum Beispiel: Panne eintragen für ${n}: Bremsen defekt` }; if (offen.every((e) => e.panneStatus === "an_leitung")) return { halt: "Diese Reparatur liegt schon bei der Leitung." }; return m ? { eingabe: m[1], fest: true, zeilen: [["Kosten", euroGesagt(m[1], true)]], offen: [FEST] } : { halt: "Was kostet die Reparatur? Häng bitte den Betrag an, zum Beispiel: 350 Euro." }; });
/** « die Unterschrift von Joris » : das Auto, das er gerade fährt (S2 25.12). */
const mitSeinemAuto = (lesen) => async (o, h) => { const r = await holen(o, "rsFuhrpark"); if (!r.halt && !fahrzeugeImSatz(o.satz, r.q.fahrzeuge).length) { const p = h.person(o).person, f = p && L(r.q.fahrzeuge).filter((x) => !x.deletedAt && txt(x.mitarbeiterId) === txt(p.maId)); if (f && f.length === 1) return lesen({ ...o, satz: `${o.satz} ${txt(f[0].kennzeichen)}` }, h); } return lesen(o, h); };
const unterschriftLesen = mitSeinemAuto(einfach("uebernahme-erinnern", "Um die Unterschrift bitten", "uebernahme", (x) => (halter(x.q, x.f) ? { offen: ["Die Person bekommt eine Nachricht."] } : { halt: "Dieses Fahrzeug hat gerade niemand." })));
async function scheinLesen(o, h) { const p = h.person(o); if (p.halt || !p.person) return { halt: p.halt || "Von wem? Nenn bitte die Person." }; return { zeilen: [["Person", p.person.name]], offen: ["Die Person bekommt eine Nachricht: Führerschein bitte beim Fuhrpark zeigen."], schritt: schritt(o, "termin", "termin-schein-fragen", [{ id: `schein:${p.person.maId}`, name: p.person.name }], "", `Den Führerschein von ${p.person.name} anfordern`) }; }
/** « Tausch Kombi 3 gegen Kastenwagen 1 », und beide fährt schon jemand : die zwei Personen tauschen (Tür fahrzeugTausch1225, mit Rückweg). */
async function fahrerTauschen(o, a, b) {
  const { fuehrerscheinSperrText, fahrzeugNutzungssperre } = await import("../../fuhrpark/logic.js"), wem = (x) => ({ maId: x.f.mitarbeiterId, name: halter(x.q, x.f) || txt(x.f.mitarbeiterName) || "Fahrer ohne Namen", fahrzeugId: x.f.id }), A = wem(a), B = wem(b);
  const ab = (/(?:^|\s)(ab\s+(?:morgen|übermorgen|\p{L}+tag|\d{1,2}\.\d{1,2}\.(?:\d{4})?))[.!]*$/iu.exec(o.satz) || [])[1];
  const zeilen = [[A.name, `${fahrzeugWort(a.f)} → ${fahrzeugWort(b.f)}`], [B.name, `${fahrzeugWort(b.f)} → ${fahrzeugWort(a.f)}`]], zu = [A, B].map((x) => fuehrerscheinSperrText((a.q.fuehrerscheine || {})[x.maId], x.name)).find(Boolean) || fahrzeugNutzungssperre(a.f) || fahrzeugNutzungssperre(b.f); if (zu) return { zeilen, halt: zu };
  return { zeilen, offen: ["Beide Fahrzeuge sind vergeben, deshalb tauschen die zwei.", ab ? `Der Tausch gilt sofort, nicht erst ${ab}.` : "Der Tausch gilt sofort.", "Beide bekommen eine Nachricht."], schritt: { porte: "fahrzeugTausch1225", args: { a: A, b: B, ...recht(o) }, text: "Die beiden Fahrzeuge tauschen" } };
}
const einePerson = (o) => { const p = personenImSatz(o.satz, maVon(o.welt)); return p.personen.length === 1 && !p.mehrdeutig.length ? p.personen[0] : null; };
async function tauschLesen(o) {
  const m = RE.tausch.exec(o.satz) || RE.statt.exec(o.satz), a = await wagen(o, m[1]); if (a.halt) return a; const b = await wagen(o, m[2]); if (b.halt) return b; if (a.f.id === b.f.id) return { halt: "Das ist zweimal dasselbe Fahrzeug." };
  const wer1 = einePerson(o); if (wer1 && txt(b.f.mitarbeiterId) === txt(wer1.maId)) return { fertig: true, halt: `${wer1.name} hat ${fahrzeugWort(b.f)} schon.`, zeilen: [["Person", wer1.name]] };   // S5 25.12 : sonst schlug die Karte das Gegenteil vor
  const { HAUS } = await teile(), { TUEREN } = await import("../../../lib/zwilling/loesen/u-ressourcen-tueren.js"), frei = HAUS && (await TUEREN.rsFreieFahrzeuge({ dinge: [`fahrzeug:${a.f.id}`] }, wer(o))), wem = halter(a.q, a.f); if (!wem) return { halt: `${fahrzeugWort(a.f)} hat gerade niemand.` };
  if (b.f.mitarbeiterId && a.f.mitarbeiterId && b.f.mitarbeiterId !== a.f.mitarbeiterId) return fahrerTauschen(o, a, b);   // beide sind vergeben : dann tauschen die zwei ihre Autos
  if (!frei.some(([id]) => id === b.f.id)) return { halt: `${fahrzeugWort(b.f)} ist nicht frei.`, zeilen: frei.slice(0, 6).map(([, w]) => ["Frei", w]), weiter: frei.length ? antwortBauen(`${fahrzeugWort(b.f)} ist nicht frei.`, { mehr: [`Frei sind: ${frei.slice(0, 6).map(([, w]) => w).join(", ")}`], chips: frei.slice(0, 4).map(([, w]) => ({ text: w, frage: `Tausch ${txt(a.f.kennzeichen) || fahrzeugWort(a.f)} gegen ${w.split(" · ")[0]}` })) }) : undefined };
  return { zeilen: [["Person", wem], ["Bisher", fahrzeugWort(a.f)], ["Ab heute", fahrzeugWort(b.f)]], schritt: schritt(o, "fahrzeug", "fahrzeug-tauschen", [`fahrzeug:${a.f.id}`], b.f.id, "Das Fahrzeug tauschen") };
}
/** `H.person` : la personne dite dans la phrase (handelnRessourcen.js). */
export const zwillingGesten = (H, FZ) => { const G = (id, titel, re, lesen, mehr = {}, passt = () => true) => ({ id, titel, ...FZ, ansichten: ["fzzuord", "fzliste", "fzuebersicht"], ...mehr, re, passt: (s, w, k) => darf(rein(s)) && re.test(rein(s)) && passt(rein(s), k), lesen: (o) => lesen({ ...o, satz: rein(o.satz) }, H) }); return Object.freeze([
  G("fz_fahrt", "Anderes Fahrzeug für die Fahrt", RE.fahrt, fahrtLesen, { ansichten: ["fahrgemeinschaft"], recht: ["fahrgemeinschaft"] }), G("fz_frei", "Freies Fahrzeug zuteilen", RE.frei, freiLesen),
  G("fz_repvor", "Reparatur vorlegen", RE.repVor, reparaturVor, {}, (s) => !RE.repFrei.test(s)), G("fz_repfrei", "Reparatur freigeben", RE.repFrei, reparaturFrei), G("fz_werkstatt", "In die Werkstatt geben", RE.werkstatt, werkstattLesen, {}, (s) => !ANDERMAL.test(s)),
  G("fz_tuev", "TÜV eintragen", RE.tuev, tuevLesen, {}, (s) => /\d/u.test(s) && !/\?|(?:^|\s)(?:sperr\p{L}*|abgelaufen)(?!\p{L})|(?:^|\s)(?:bis\s+)?wann(?!\p{L})/iu.test(s) && /gültig|gilt|läuft|bis(?!\p{L})|eintrag|^(?:bitte\s+)?trag/iu.test(s) && !/€|euro|kost/iu.test(s)), G("fz_unterschrift", "Unterschrift anfordern", RE.unterschrift, unterschriftLesen), G("fz_schein", "Führerschein anfordern", RE.schein, scheinLesen, {}, (_s, k) => !!k && k.drole === "fuhrpark"), G("fz_tausch", "Fahrzeug tauschen", RE.tausch, tauschLesen, {}, (s) => !/schicht/iu.test(s)), G("fz_statt", "Fahrzeug tauschen", RE.statt, tauschLesen),
]); };

async function druck({ ursache, loesung, dinge, eingabe, profil, schreibRechte, von } = {}) {
  const { ausfuehren, wissenLesen } = await import("../../../lib/zwilling/loesen/ausfuehren.js"), ich = { drole: profil, name: von, id: null, schreibRechte: schreibRechte || null, jetzt: new Date() }; await wissenLesen({ ursache, dinge, wer: ich }); const r = await ausfuehren({ ursache, loesung, dinge, eingabe, wer: ich });
  return r.ok ? { ok: true, zurueck: r.zurueck, getan: r.getan, ...(r.hinweis || r.nicht.length ? { hinweis: [r.hinweis, ...r.nicht.map(([, g]) => g)].filter(Boolean).join(" ") } : {}) } : nein("abgelehnt", r.text);
}
export const zwillingTueren = () => ({
  zwillingDruck: druck, zwillingDruckFest: druck,
  zwillingDruckZurueck: async ({ ergebnis, profil, schreibRechte, von } = {}) => { const e = ergebnis || {}; if (!e.zurueck) return nein("fest", e.hinweis || FEST); const { zuruecknehmen } = await import("../../../lib/zwilling/loesen/ausfuehren.js"), r = await zuruecknehmen(e.zurueck, e.getan || [], { drole: profil, name: von, id: null, schreibRechte: schreibRechte || null, jetzt: new Date() }); return r.ok ? { ok: true } : nein("abgelehnt", r.text); },
});
