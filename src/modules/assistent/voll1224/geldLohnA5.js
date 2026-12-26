// JOSAN HANDELN 12 (A5, 24.12.2026) — les ordres du Lohn : libérer un Lohn (ou tous), reprendre une Freigabe, rouvrir un mois, accorder un Vorschuss, retenir un Vorschuss,
// dire à une personne que sa Lohnabrechnung est là, faire le fichier DATEV. Chaque porte est celle de l'écran : elle juge le droit, le mois clos et les verrous ; rien ne part sans le « Ja ».
import { gruppeIm, jeder } from "./alleJe1226.js"; import { abzugMonatIm, abzugTeil, monatPasst } from "./abzugMonat1226.js";
import { txt, klein, nein, stand, nachrichten, RUECKNAHME, maVon, darf } from "../handelnBueroHilfe.js"; import { personenImSatz } from "../handelnEmpfaenger.js";
import { eine, euro, betragIm, monatText, kurz, wer, spur, MONATE, tagWort } from "./geldHilfe.js";
import { monatDesSatzes, lesenMonat } from "./geldMonat.js"; import { darfLohnKette } from "../../../lib/lohnRecht1223.js";
import { berlinTag, heuteIso } from "../../../lib/dates.js"; import { KEIN_GRUND } from "../../antraege/ohneGrund.js";
import { rechtOderStandard } from "../../../lib/rechteSpeicher.js";
/** Qui décide un Vorschuss : le même droit que la porte (`kannBearbeiten`, antraege/logic.js). */
const entscheidetVorschuss = (d) => { try { return rechtOderStandard("antraege.vorschuss_entscheiden", d, ["master", "chefin", "lohn"]); } catch { return false; } };

export const LOHN5_TUER = Object.freeze({ FREI: "loehneFreigeben", ZURUECK: "lohnFreigabeWeg", ALLE_ZURUECK: "lohnFreigabenWeg", AUF: "lohnMonatOeffnen", VORSCHUSS: "vorschussGenehmigen", VORSCHUSS_NEIN: "vorschussAblehnen", ABZUG: "vorschussVomLohn", ABZUG_WEG: "vorschussAbzugWeg", DATEV: "datevErstellen" });
const NICHT = "Der Lohn dieses Monats ist nicht ganz gelesen. Es wird nichts geändert.";
const cent = (v) => Math.round((Number(v) || 0) * 100);
const lohnRepo = async () => (await import("../../lohn/repository.js")).lohnRepository;
const antragRepo = async () => (await import("../../antraege/repository.js")).sonstigeAntraegeRepository;
/** Ce qui suit « : », « wegen », « weil » ou « Grund » : le motif que l'écran demande aussi. */
const grundIm = (satz) => txt((/(?::\s+|\bwegen\s+|\bweil\s+|\bgrund:?\s+)(.+?)[.!]*$/iu.exec(satz) || [])[1]);
/** La phrase sans son motif : un nom ou un mois dans le motif ne compte pas. */
const ohneGrund = (satz) => txt(satz.replace(/(?::\s+|,?\s*\bwegen\s+|,?\s*\bweil\s+|,?\s*\bgrund:?\s+).+$/iu, ""));
const NUR_EINE = "Bitte nur eine Person nennen.";
/** Le mois est lu en entier : le même « non » que l'écran avant une Freigabe ou un fichier. */
function ungelesen(D) {
  if (!D || D.darf === false) return "Das gehört nicht zu deinem Bereich.";
  if (D.planFehlt || D.planFrueher) return `Nicht gelesen: ${D.planFehlt || D.planFrueher}. Es wird nichts geändert.`;
  if (!D.jePerson) return "Das kann nur, wer die Beträge je Person sieht.";
  return D.res && D.freigaben ? null : NICHT;
}
const lesen = (o, monat) => (o.lesen.lohnMonat || lesenMonat)(monat, o.kontext.drole);
async function zeilenVon(D) { const { lohnZeileFreigabeId } = await import("../../lohn/lohnGruppeMaId.js"); return ((D.res && D.res.rows) || []).map((A) => ({ A, id: txt(lohnZeileFreigabeId(D.sd, A.name, A)), name: txt(A.name) })); }

// ---- 1. den Lohn freigeben -------------------------------------------------
const pruefen = async (D, l) => (await import("../../lohn/sammelfreigabe.js")).lohnSammelRepository.sammelPruefen({ monat: D.monat, kandidaten: l.map((x) => ({ name: x.name, mitarbeiterId: x.id, auszahlung: x.A.auszahlung })), stammdaten: D.sd, lohnRes: D.res });
const stempelVon = (l) => JSON.stringify(l.map((x) => [x.id, cent(x.A.brutto), cent(x.A.auszahlung)]).sort((a, b) => a[0].localeCompare(b[0])));
/** « Lohn-Freigabe gesperrt (Schicht ohne Stundensatz): Max Muster — 21× ohne Satz » → « Schicht ohne Stundensatz (21×) » : der Name steht schon davor. */
const grundKurz = ({ name, grund }) => { const m = /^Lohn-Freigabe gesperrt \((.+?)\):\s*(.*)$/u.exec(txt(grund)); if (!m) return txt(grund); const rest = txt(m[2].replace(txt(name), "")).replace(/^[\s—–:,-]+/u, "").replace(/\s+ohne Satz$/u, ""); return rest ? `${m[1]} (${rest})` : m[1]; };
async function freiLesen(o) {
  const g = gruppeIm(o.satz, o.welt); if (g && g.halt) return { halt: g.halt }; const raus = g && !g.leute ? g.raus : [], dabei = raus.length ? [["Nicht dabei", raus.join(", ")]] : []; if (raus.length) o = { ...o, satz: g.satz };   // S1 26.12 : « alle Löhne außer Hanno » (alleJe1226.js)
  let p = eine(o.satz, o), viele = null; if (p.halt === NUR_EINE) { viele = personenImSatz(o.satz, maVon(o.welt)).personen; p = { person: null }; }   // « Gib den Lohn von Max Muster und Erika Beispiel frei » : mehrere Personen, eine Karte
  if (p.halt) return p; const alle = !viele && /\b(?:alle\w*|löhne\w*|abrechnungen)\b/iu.test(o.satz);
  if (!p.person && !alle && !viele) return { halt: "Für wen? Zum Beispiel: Gib den Lohn von Max Muster frei. Oder: Gib alle Löhne im November frei" };
  const D = await lesen(o, monatDesSatzes(o.satz, o.jetzt)); const halt = ungelesen(D); const zeilen = D && D.monat ? [["Monat", monatText(D.monat)]] : []; if (halt) return { halt, zeilen };
  const da = await zeilenVon(D); const passt = (x, q) => x.id === q.maId || (!x.id && klein(x.name) === klein(q.name)), l = viele ? da.filter((x) => viele.some((q) => passt(x, q))) : p.person ? da.filter((x) => passt(x, p.person)) : da.filter((x) => !maVon(o.welt).some((m) => raus.includes(txt(m.name)) && passt(x, { maId: txt(m.id), name: m.name })));
  if (viele) { const ohne = viele.filter((q) => !l.some((x) => passt(x, q))); if (ohne.length) return { zeilen, halt: `${kurz(ohne.map((q) => q.name))}: in diesem Monat keine Abrechnung bei den Baustellen.` }; }
  if (!l.length) return { zeilen, halt: p.person ? `${p.person.name} hat in diesem Monat keine Abrechnung bei den Baustellen.` : "In diesem Monat gibt es keine Abrechnung." };
  const r = await pruefen(D, l); if (r.monatZu) return { zeilen, halt: r.monatZu }; const frei = l.filter((x) => r.frei.some((f) => f.mitarbeiterId === x.id)); const draussen = r.draussen.map((x) => `${x.name}: ${grundKurz(x)}`);
  if (!frei.length) return { zeilen, halt: draussen.length ? `Nicht freigegeben. ${kurz(draussen, 3)}` : p.person ? `Der Lohn von ${p.person.name} ist schon freigegeben.` : "Alle Löhne sind schon freigegeben." };
  const summe = frei.reduce((s, x) => s + cent(x.A.auszahlung), 0) / 100; const n = frei.length;
  return { zeilen: [...zeilen, [n === 1 ? "Person" : `Personen (${n})`, kurz(frei.map((x) => x.name), 20)], [n === 1 ? "Auszahlung" : "Auszahlung zusammen", euro(summe)], ...dabei, ...(r.schon.length ? [["Schon freigegeben", kurz(r.schon.map((x) => x.name))]] : [])],
    offen: [...draussen.slice(0, 8).map((x) => `Nicht dabei: ${x}`), ...(draussen.length > 8 ? [`Und ${draussen.length - 8} weitere sind nicht dabei.`] : []), ...(D.monat >= heuteIso().slice(0, 7) ? ["Der Monat läuft noch. Ändert sich ein Betrag, zählt die Freigabe nicht mehr."] : []), `${n === 1 ? "Die Person bekommt" : "Jede Person bekommt"} die Nachricht „Lohn freigegeben“.`],
    schritt: { porte: LOHN5_TUER.FREI, args: { monat: D.monat, ids: frei.map((x) => x.id), stempel: stempelVon(frei), ...wer(o) }, text: n === 1 ? `Den Lohn von ${frei[0].name} für ${monatText(D.monat)} freigeben` : `${n} Löhne für ${monatText(D.monat)} freigeben` } };
}
/** Der Monat wird EINMAL gelesen, während die Freigabe schon ihre Prüfungen liest (sammelfreigabe.js, `laden` ; Z4 25.12.2026 : langsames Netz, vorher dreizehn Gänge hintereinander).
 *  `wahl` (die Stadt) : () → { D, ids, bruttos } oder { abbruch } ; sonst sagt die Karte den Monat und die Personen. */
async function freigeben({ monat = null, ids = [], stempel = null, bruttos = null, wahl = null, profil, schreibRechte, von } = {}) {
  if (!darfLohnKette(profil)) return nein("nicht_gelesen", ungelesen(null)); const { lohnSammelRepository } = await import("../../lohn/sammelfreigabe.js");
  const laden = async () => {
    const w = wahl ? await wahl() : { ids, bruttos, D: await lesenMonat(monat, profil) }; if (w.abbruch) return w; const { D } = w, halt = ungelesen(D); if (halt) return { abbruch: nein("nicht_gelesen", halt) };
    const l = (await zeilenVon(D)).filter((x) => w.ids.includes(x.id));
    if (stempel != null ? stempelVon(l) !== stempel : l.length !== w.ids.length || l.some((x) => cent(x.A.brutto) !== cent((w.bruttos || {})[x.id]))) return { abbruch: nein("geaendert", "Ein Betrag hat sich inzwischen geändert. Es wurde nichts freigegeben.") };
    return { monat: D.monat, kandidaten: l.map((x) => ({ name: x.name, mitarbeiterId: x.id, auszahlung: x.A.auszahlung })), nur: w.ids, stammdaten: D.sd, lohnRes: D.res };
  };
  const r = await lohnSammelRepository.sammelFreigeben({ laden, akteur: von, drole: profil, schreibRechte }); if (r.abbruch) return r.abbruch;
  const rest = r.draussen.map((x) => `${x.name}: ${x.grund}`); if (!r.freigegeben.length) return r.schon.length && !rest.length ? { ok: true, neu: [], hinweis: "War schon freigegeben." } : nein("nicht_frei", rest.length ? kurz(rest, 3) : "Es wurde nichts freigegeben.");
  return { ok: true, neu: r.freigegeben.map((x) => [x.mitarbeiterId, x.freigabeTs]), hinweis: [r.wartet ? "Die Freigabe wartet noch auf den Server." : "", rest.length ? `Nicht freigegeben: ${kurz(rest, 3)}` : ""].filter(Boolean).join(" · ") || null };
}

// ---- 2. eine Freigabe zurücknehmen -------------------------------------------
const FREMD = /\b(?:urlaub\w*|kraftstoff\w*|tank\w*|antr[aä]g\w*|vorschuss\w*|vorschüsse\w*|dokument\w*|nachweis\w*|leistungsnachweis\w*|lns?|plan\w*|schicht\w*|kosten\w*|fahrzeug\w*|konto\w*)\b/iu;
const ist = (f) => !!f && f.status === "freigegeben";
/** « Nimm alle Freigaben im November zurück: … » (A6 25.12.) : derselbe Weg wie der Knopf im Lohn-Monat (SammelRuecknahmeKnopf.jsx), mit seinem Schalter ; der Monat wird immer genannt. */
const SAMMEL = "lohn:sammelruecknahme", sammelAn = async () => (await import("../../../data/backendFlag.js")).schalterAn(SAMMEL) === true;
async function alleZurueckLesen(o, satz, grund) {
  const m = monatDesSatzes(satz, o.jetzt); if (!m) return { halt: "Welchen Monat? Zum Beispiel: Nimm alle Freigaben im November zurück: Stunden fehlen" }; const zeilen = [["Monat", monatText(m)]]; if (!(await sammelAn())) return { zeilen, halt: "Alle auf einmal ist nicht eingeschaltet. Nenn eine Person." };
  const karte = await (o.lesen.freigaben ? o.lesen.freigaben() : stand("state:lohnfreigabe", {})), zu = await (o.lesen.abschluss ? o.lesen.abschluss() : stand("state:monatsabschluss", {})); if (!karte || !zu) return { halt: "Die Freigaben sind nicht gelesen. Es wird nichts geändert." };
  const l = Object.values(karte).filter((f) => ist(f) && f.monat === m && txt(f.mitarbeiterId)); if (!l.length) return { zeilen, halt: `Für ${monatText(m)} ist kein Lohn freigegeben.` };
  if ((zu[m] || {}).status === "geschlossen") return { zeilen, halt: `${monatText(m)} ist abgeschlossen. Das geht: zuerst den Monat wieder öffnen, sag: Öffne den Monat ${monatText(m)} wieder: Lohnabrechnung fehlt` };
  const leute = maVon(o.welt), name = (f) => txt((leute.find((x) => txt(x.id) === txt(f.mitarbeiterId)) || {}).name) || txt(f.name) || "ohne Namen"; zeilen.push([l.length === 1 ? "Person" : `Personen (${l.length})`, kurz(l.map(name), 20)]);
  if (!grund) return { zeilen, halt: `Dafür braucht es einen Grund. Zum Beispiel: Nimm alle Freigaben im ${monatText(m)} zurück: Stunden fehlen` };
  return { zeilen: [...zeilen, ["Grund", grund]], offen: ["Diese Löhne werden dann nicht ausgezahlt, bis jemand sie wieder freigibt.", `${l.length === 1 ? "Die Person bekommt" : "Jede Person bekommt"} eine Nachricht mit diesem Grund.`],
    schritt: { porte: LOHN5_TUER.ALLE_ZURUECK, args: { monat: m, liste: l.map((f) => ({ id: txt(f.mitarbeiterId), name: name(f), ts: f.freigabeTs || null, brutto: f.brutto ?? null })), grund, ...wer(o) }, text: `${l.length === 1 ? "Eine Freigabe" : `${l.length} Freigaben`} für ${monatText(m)} zurücknehmen` } };
}
async function zurueckLesen(o) {
  if (/\b(?:alle|sämtliche)\b|\bfreigaben\b/iu.test(ohneGrund(o.satz)) && !personenImSatz(ohneGrund(o.satz), maVon(o.welt)).personen.length) return alleZurueckLesen(o, ohneGrund(o.satz), grundIm(o.satz));
  const satz = ohneGrund(o.satz); const grund = grundIm(o.satz); const p = eine(satz, o, { muss: "Von wem? Zum Beispiel: Nimm die Freigabe von Max Muster zurück: Stunden fehlen" }); if (p.halt) return p;
  const karte = await (o.lesen.freigaben ? o.lesen.freigaben() : stand("state:lohnfreigabe", {})); const zu = await (o.lesen.abschluss ? o.lesen.abschluss() : stand("state:monatsabschluss", {})); if (!karte || !zu) return { halt: "Die Freigaben sind nicht gelesen. Es wird nichts geändert." };
  const m = monatDesSatzes(satz, o.jetzt); const l = Object.values(karte).filter((f) => ist(f) && txt(f.mitarbeiterId) === p.person.maId && (!m || f.monat === m)).sort((a, b) => txt(b.monat).localeCompare(txt(a.monat)));
  if (!l.length) return { halt: `Der Lohn von ${p.person.name} ist ${m ? `für ${monatText(m)} ` : ""}nicht freigegeben.` };
  const f = l.find((x) => ((zu[x.monat] || {}).status) !== "geschlossen"); const zeilen = [["Person", p.person.name], ["Monat", monatText((f || l[0]).monat)]];
  if (!f) return { zeilen, halt: `${monatText(l[0].monat)} ist abgeschlossen. Das geht: zuerst den Monat wieder öffnen, sag: Öffne den Monat ${monatText(l[0].monat)} wieder: Lohnabrechnung fehlt` };
  if (!grund) return { zeilen, halt: `Dafür braucht es einen Grund. Zum Beispiel: Nimm die Freigabe von ${p.person.name} zurück: Stunden fehlen` };
  return { zeilen: [...zeilen, ["Freigegeben", [f.freigabeTs ? tagWort(berlinTag(new Date(f.freigabeTs))) : "", txt(f.freigegebenVon)].filter(Boolean).join(", ")], ["Grund", grund]], offen: [`${p.person.name} bekommt eine Nachricht mit diesem Grund.`],
    schritt: { porte: LOHN5_TUER.ZURUECK, args: { monat: f.monat, maId: p.person.maId, ts: f.freigabeTs || null, brutto: f.brutto ?? null, grund, ...wer(o) }, text: `Die Freigabe von ${p.person.name} für ${monatText(f.monat)} zurücknehmen` } };
}

// ---- 3. einen Monat wieder öffnen ---------------------------------------------
async function aufLesen(o) {
  const satz = ohneGrund(o.satz); const grund = grundIm(o.satz); const m = monatDesSatzes(satz, o.jetzt); const S = await (o.lesen.abschluss ? o.lesen.abschluss() : stand("state:monatsabschluss", {})); if (!S) return { halt: "Der Abschluss ist nicht gelesen. Es wird nichts geändert." };
  if (!m) return { halt: "Welchen Monat? Zum Beispiel: Öffne den November wieder: Stunden fehlen" }; const ab = S[m]; const zeilen = [["Monat", monatText(m)]]; const bsp = `Zum Beispiel: Öffne ${monatText(m)} wieder: Stunden fehlen`;
  if (!ab || ab.status !== "geschlossen") return { zeilen, halt: `${monatText(m)} ist nicht abgeschlossen. Es gibt nichts zu öffnen.` };
  if (!grund) return { zeilen, halt: `Dafür braucht es einen Grund. ${bsp}` };
  const [{ ausgezahltFrageNoetig }, { schalterAn }] = await Promise.all([import("../../lohn/lohnAusgleich.js"), import("../../../lib/schalterKarte.js")]); const frage = schalterAn("lohn:schon_ausgezahlt_frage_1224") && ausgezahltFrageNoetig(ab);
  const ausgezahlt = /\b(?:noch\s+)?nicht\s+(?:aus)?(?:ge|be)?zahlt\b/iu.test(o.satz) ? "nein" : /\bschon\s+(?:aus)?(?:ge|be)?zahlt\b/iu.test(o.satz) ? "ja" : null;
  if (frage && !ausgezahlt) return { zeilen, halt: `Wurde dieser Monat schon ausgezahlt? Sag es bitte dazu. Zum Beispiel: Öffne ${monatText(m)} wieder: Stunden fehlen, schon ausgezahlt` };
  return { zeilen: [...zeilen, ["Grund", grund], ...(frage ? [["Schon ausgezahlt", ausgezahlt === "ja" ? "ja" : "nein"]] : [])], offen: ["Stunden, Sätze und Zuschläge dieses Monats lassen sich danach wieder ändern.", "Das steht mit deinem Namen und dem Grund im Verlauf. Zurück geht es nur mit einem neuen Abschluss."],
    schritt: { porte: LOHN5_TUER.AUF, args: { monat: m, am: ab.geschlossenAm || null, grund, ausgezahlt: frage ? ausgezahlt : null, ...wer(o) }, text: `${monatText(m)} wieder öffnen` } };
}

// ---- 4. und 5. Vorschuss : genehmigen, vom Lohn abziehen ---------------------------
const vorschuesse = async (o) => { if (o.lesen.vorschuesse) return o.lesen.vorschuesse(); const [u, { leseFehlerFuer }] = await Promise.all([(await antragRepo()).uebersicht(), import("../../../lib/leseFehler.js")]); return u && Array.isArray(u.antraege) && !leseFehlerFuer("state:sonstige_antraege") ? u.antraege : null; };
const seine = (l, p) => l.filter((a) => a && a.typ === "vorschuss" && !a.geloescht && !a.deletedAt && (a.mitarbeiterId ? txt(a.mitarbeiterId) === p.maId : klein(a.name) === klein(p.name)));
const VOR_NICHT = "Die Vorschüsse sind nicht gelesen. Es wird nichts geändert.";
/** L'antrag de cette personne qui attend une réponse : un seul, ou la raison de s'arrêter. */
async function wartenderVorschuss(o, satz, { muss, folge, wort }) {
  const p = eine(satz, o, { muss }), nur = o.nur && o.nur.antrag; if (p.halt) return p; const { kannBearbeiten, antragWartetAufEntscheidung } = await import("../../antraege/logic.js");
  if (!kannBearbeiten(o.kontext.drole, "vorschuss")) return { halt: "Einen Vorschuss entscheidet die Lohnbuchhaltung oder die Geschäftsführung." }; const alle = await vorschuesse(o); if (!alle) return { halt: VOR_NICHT };
  const betrag = betragIm(satz); const l = seine(alle, p.person).filter((a) => antragWartetAufEntscheidung(a.status) && (!nur || a.id === nur)); const zeilen = [["Person", p.person.name], ...(l.length ? [["Wartet auf Antwort", l.map((a) => euro(a.betrag)).join(", ")]] : [])];
  if (Number.isNaN(betrag)) return { zeilen, halt: "Bitte nur einen Betrag nennen." };
  if (!l.length) return { zeilen, halt: `Von ${p.person.name} wartet kein Vorschuss-Antrag.${folge}`, keiner: betrag != null };
  const t = betrag == null ? l : l.filter((a) => cent(a.betrag) === cent(betrag)); if (!t.length) return { zeilen, halt: `Beantragt ${l.length === 1 ? "ist" : "sind"} ${l.map((a) => euro(a.betrag)).join(" und ")}. ${wort} wird genau der beantragte Betrag.${wort === "Genehmigt" && l.length === 1 ? ` Das geht: Genehmige den Vorschuss von ${p.person.name}` : ""}` };
  if (t.length > 1) return { zeilen, halt: "Es warten mehrere Anträge. Nenn bitte den Betrag dazu." };
  return { person: p.person, a: t[0], zeilen: [["Person", p.person.name], ["Betrag", euro(t[0].betrag)], ...(txt(t[0].grund) ? [["Grund", txt(t[0].grund)]] : [])] };
}
async function vorschussLesen(o) {
  const w = await wartenderVorschuss(o, o.satz, { muss: "Für wen? Zum Beispiel: Genehmige den Vorschuss von Max Muster", folge: " Den Antrag stellt die Person selbst in der App, dann kannst du ihn genehmigen.", wort: "Genehmigt" }); if (w.halt) return w.keiner && darf(["lohn"], o.kontext) ? (await import("./geldStundenA5.js")).vorNeuLesen(o) : w;   /* ohne Antrag, mit Betrag : gleich eintragen (A6 25.12) */ const { a, person } = w;
  const ab = abzugTeil(o.satz, o.jetzt), mp = ab && monatPasst(ab, (await import("../../antraege/logic.js")).abzugFaelligkeit(o.jetzt.toISOString()).slice(0, 7), "Abzug im"); if (mp && mp.halt) return { zeilen: w.zeilen, halt: mp.halt };   // S1 26.12 : « Abzug im Februar » (abzugMonat1226.js)
  return { zeilen: mp ? [...w.zeilen, ["Abzug vom Lohn", monatText(mp.monat)]] : w.zeilen, offen: ["Wily überweist kein Geld. Abgezogen wird der Betrag später vom Lohn.", `${person.name} bekommt eine Nachricht.`],
    schritt: { porte: LOHN5_TUER.VORSCHUSS, args: { id: a.id, betrag: a.betrag, status: a.status, ...(mp ? { abzugMonat: mp.monat } : {}), ...wer(o) }, text: `Den Vorschuss von ${euro(a.betrag)} für ${person.name} genehmigen${mp ? `, Abzug im Lohn ${monatText(mp.monat)}` : ""}` } };
}
async function vorschussNeinLesen(o) {
  const w = await wartenderVorschuss(o, ohneGrund(o.satz), { muss: "Für wen? Zum Beispiel: Lehne den Vorschuss von Max Muster ab: der letzte ist noch offen", folge: "", wort: "Abgelehnt" }); if (w.halt) return w; const { a, person } = w; const grund = grundIm(o.satz);
  // A1 (25.12, COORD) : le motif est facultatif ici, comme à l'écran ; la personne lit alors « Kein Grund angegeben. »
  return { zeilen: [["Person", person.name], ["Betrag", euro(a.betrag)], ["Dein Grund", grund || "keiner angegeben"]], offen: [`${person.name} bekommt eine Nachricht${grund ? " mit deinem Grund" : ""}.`],
    schritt: { porte: LOHN5_TUER.VORSCHUSS_NEIN, args: { id: a.id, betrag: a.betrag, status: a.status, grund: grund || KEIN_GRUND, ...wer(o) }, text: `Den Vorschuss von ${euro(a.betrag)} für ${person.name} ablehnen` } };
}
/** Le Brutto encore libre du mois d'échéance : la même limite que l'écran « Lohnabzüge ». `undefined` : pas lisible, donc rien ne part. */
async function grenzeIm(monat, name, maId, alle, profil, lesenD = lesenMonat) {
  const D = await lesenD(monat, profil); if (!D || D.darf === false || !D.res || D.planFehlt) return undefined; const A = D.res.rows.find((x) => txt(x.maId) === maId) || D.res.rows.find((x) => klein(x.name) === klein(name)); if (!A) return null;
  const { abzugVerfuegbar } = await import("../../lohn/abzugVerfuegbar.js"); const [{ kraftstoffRepository }, { fuhrparkAbzugRepository }] = await Promise.all([import("../../kraftstoff/repository.js"), import("../../lohn/fuhrparkAbzug.js")]);
  const [kraftstoff, fuhrpark, pfaendungen] = await Promise.all([kraftstoffRepository.lohnabzuege(null), fuhrparkAbzugRepository.bestaetigte(), import("../../lohn/pfaendung.js").then((p) => p.pfaendungRepository.stand())]); return abzugVerfuegbar({ name, maId, monat, zeilen: D.res.rows, vorschuesse: alle, kraftstoff: kraftstoff || [], fuhrpark: fuhrpark || [], pfaendungen });
}
/** « Storniere den Abzug von … : doppelt abgezogen » : la coupe la plus récente d'un Vorschuss revient, avec le motif dit. La porte de la maison (`abzugStornieren`) garde le droit et le mois clos. */
const abzuegeEines = (a) => (Array.isArray(a.abzuege) && a.abzuege.length ? a.abzuege : a.abzugMonat ? [{ monat: a.abzugMonat, betrag: a.abzugBetrag }] : []);
async function abzugWegLesen(o) {
  const satz = ohneGrund(o.satz); const p = eine(satz, o, { muss: "Von wem? Zum Beispiel: Storniere den Abzug von Max Muster: doppelt abgezogen" }); if (p.halt) return p; const alle = await vorschuesse(o); if (!alle) return { halt: VOR_NICHT };
  const l = seine(alle, p.person).flatMap((a) => abzuegeEines(a).map((z, stelle) => ({ a, z, stelle }))).sort((x, y) => txt(y.z.monat).localeCompare(txt(x.z.monat))); const zeilen = [["Person", p.person.name]];
  if (!l.length) return { zeilen, halt: `Bei ${p.person.name} ist kein Vorschuss vom Lohn abgezogen. Abzüge für Kraftstoff und Schäden nimmt die Lohnbuchhaltung unter „Lohnabzüge“ zurück.` };
  const { a, z, stelle } = l[0]; zeilen.push(["Abzug", `${euro(z.betrag)} im Lohn ${monatText(txt(z.monat).slice(0, 7))}`]); if (l.length > 1) zeilen.push(["Weitere Abzüge", l.slice(1).map((x) => `${euro(x.z.betrag)} (${monatText(txt(x.z.monat).slice(0, 7))})`).join(", ")]);
  const grund = grundIm(o.satz); if (!grund) return { zeilen, halt: `Dafür braucht es einen Grund. Zum Beispiel: Storniere den Abzug von ${p.person.name}: doppelt abgezogen` };
  return { zeilen: [...zeilen, ["Dein Grund", grund]], offen: ["Der Vorschuss ist danach wieder offen und kann neu abgezogen werden.", ...(l.length > 1 ? ["Zurückgenommen wird der neueste Abzug."] : [])],
    schritt: { porte: LOHN5_TUER.ABZUG_WEG, args: { id: a.id, stelle, abzug: z, grund, ...wer(o) }, text: `Den Abzug von ${euro(z.betrag)} bei ${p.person.name} zurücknehmen` } };
}
/** « in 3 Raten » : wie viele Raten, sonst 0. */
const ratenIm = (satz) => { const n = Number((/\bin\s+(\d{1,2})\s+(?:gleichen\s+)?raten\b/iu.exec(satz) || [])[1] || 0); return n >= 2 && n <= 24 ? n : 0; };
const faelligVon = async (a) => txt(a.abzugFaellig || (await import("../../antraege/logic.js")).abzugFaelligkeit(a.entschiedenAm || a.updatedAt || a.createdAt)).slice(0, 7);
async function abzugLesen(o) {
  const satz = ohneGrund(o.satz); const p = eine(satz, o, { muss: "Von wem? Zum Beispiel: Zieh den Vorschuss von Max Muster vom Lohn ab" }); if (p.halt) return p; const alle = await vorschuesse(o); if (!alle) return { halt: VOR_NICHT };
  const { abzugStand } = await import("../../antraege/logic.js"); const l = seine(alle, p.person).filter((a) => a.status === "genehmigt" && (!(o.nur && o.nur.antrag) || a.id === o.nur.antrag)).map((a) => ({ a, s: abzugStand(a, o.jetzt) })).filter((x) => x.s && x.s.rest > 0); const betrag = betragIm(satz); const zeilen = [["Person", p.person.name]];
  if (Number.isNaN(betrag)) return { zeilen, halt: "Bitte nur einen Betrag nennen." };
  if (!l.length) return { zeilen, halt: `${p.person.name} hat keinen genehmigten Vorschuss, der noch offen ist. Kraftstoff und Schäden zieht die Lohnbuchhaltung unter „Lohnabzüge“ ab.` };
  const genau = l.length > 1 && betrag != null ? l.filter((x) => cent(x.s.rest) === cent(betrag)) : l;   // plusieurs Vorschüsse ouverts : le montant dit lequel
  if (genau.length !== 1) return { zeilen: [...zeilen, ["Offen", l.map((x) => euro(x.s.rest)).join(", ")]], halt: `Es sind mehrere Vorschüsse offen. Das geht: nenn den offenen Betrag dazu, zum Beispiel: Zieh ${p.person.name} ${euro(l[0].s.rest)} ab` };
  const { a, s } = genau[0], raten = betrag == null ? ratenIm(satz) : 0; const nimm = raten ? Math.ceil(cent(s.rest) / raten) / 100 : betrag == null ? s.rest : betrag; const frueh = await faelligVon(a), gesagt = abzugMonatIm(satz, o.jetzt), mp = monatPasst(gesagt, frueh, `Zieh den Vorschuss von ${p.person.name} vom Lohn ab im`); if (mp.halt) return { zeilen: [...zeilen, ["Noch offen", euro(s.rest)]], halt: mp.halt }; const monat = mp.monat, dann = monat > frueh; zeilen.push(["Noch offen", euro(s.rest)], ["Abziehen", euro(nimm)], ["Lohn", monatText(monat)]);
  if (nimm > s.rest) return { zeilen, halt: `Es sind nur noch ${euro(s.rest)} offen. Das geht: Zieh ${p.person.name} ${euro(s.rest)} ab` }; const grund = grundIm(o.satz) || (raten ? `in ${raten} Raten vereinbart` : ""); const teil = cent(nimm) !== cent(s.rest); if (raten) zeilen.push(["Rate", `1 von ${raten}`]);
  if (teil && !grund) return { zeilen, halt: `Das ist nur ein Teil. Dafür braucht es einen Grund. Zum Beispiel: Zieh ${p.person.name} ${euro(nimm)} ab: in Raten vereinbart` };
  const frei = await (o.lesen.grenze ? o.lesen.grenze() : grenzeIm(monat, p.person.name, p.person.maId, alle, o.kontext.drole, o.lesen.lohnMonat)); if (frei === undefined) return { zeilen, halt: NICHT };
  if (frei != null && cent(frei) < cent(nimm)) return { zeilen: [...zeilen, ["Im Lohn noch frei", euro(frei)]], halt: frei > 0 ? `So viel gibt der Lohn dieses Monats nicht her. Das geht: Zieh ${p.person.name} ${euro(frei)} ab: der Rest folgt im nächsten Monat` : "Im Lohn dieses Monats ist nichts mehr frei. Der Abzug geht im nächsten Lohn-Monat." };
  return { zeilen: [...zeilen, ...(grund ? [["Grund", grund]] : [])], offen: [...(raten ? [`Jetzt geht nur die erste Rate ab. Die nächste ziehst du im nächsten Lohn-Monat ab, sag dann: Zieh ${p.person.name} ${euro(Math.min(nimm, s.rest - nimm))} ab: in ${raten} Raten vereinbart`] : []), ...(teil ? [`Offen bleiben danach ${euro((cent(s.rest) - cent(nimm)) / 100)}.`] : []), ...(dann && frei == null ? [`Der Lohn ${monatText(monat)} ist noch nicht gerechnet. Ob er für den ganzen Abzug reicht, siehst du dann bei den Lohnabzügen.`] : []), "Ist der Lohn dieses Monats schon freigegeben, zählt der Abzug im nächsten Monat.", `${p.person.name} bekommt eine Nachricht.`],
    schritt: { porte: LOHN5_TUER.ABZUG, args: { id: a.id, maId: p.person.maId, name: p.person.name, betrag: nimm, rest: s.rest, monat, ...(dann ? { spaeter: true } : {}), grund: teil ? grund : "", ...wer(o) }, text: `${euro(nimm)} Vorschuss vom Lohn ${dann ? `${monatText(monat)} ` : ""}von ${p.person.name} abziehen` } };
}

// ---- 6. die Lohnabrechnung : sagen, dass sie da ist ---------------------------------
async function abrechnungLesen(o) {
  const g = o.nur ? null : gruppeIm(o.satz, o.welt); if (g && g.halt) return { halt: g.halt }; const raus = g ? g.raus : []; if (raus.length) o = { ...o, satz: g.satz }; if (g && g.leute && !g.einer) { const l = []; for (const person of g.leute) { const r = await abrechnungLesen({ ...o, satz: g.satz, nur: { person } }); if (r.halt) return r; l.push(r); } return { ...l[0], zeilen: [["An", g.leute.map((q) => q.name).join(", ")], ...l[0].zeilen.filter(([k]) => k !== "An")], offen: [...new Set(l.flatMap((r) => r.offen || []))], schritte: l.flatMap((r) => r.schritte) }; }
  const alle = !o.nur && /\b(?:allen|alle|jedem)\b/iu.test(o.satz); const p = eine(o.satz, o, alle ? undefined : { muss: "An wen? Zum Beispiel: Schick Max Muster seine Lohnabrechnung" }); if (p.halt) return p; const l = await (o.lesen.abrechnungen ? o.lesen.abrechnungen() : stand("state:lohn", [])); if (!Array.isArray(l)) return { halt: "Die Lohnabrechnungen sind nicht gelesen. Es wird nichts gesendet." };
  const m = monatDesSatzes(o.satz, o.jetzt); const text = (monat) => `Deine Lohnabrechnung für ${monatText(monat)} liegt in der App.`;
  if (!p.person) {   // « allen » : ein Monat, jede Person einmal ; ohne Monat der letzte abgelegte
    const da = l.filter((a) => a && !a.deletedAt && txt(a.monat)); const monat = m || da.map((a) => txt(a.monat)).sort().at(-1); const weg = maVon(o.welt).filter((q) => raus.includes(txt(q.name))), sein = da.filter((a) => a.monat === monat && !weg.some((q) => (a.maId ? txt(a.maId) === txt(q.id) : klein(a.name) === klein(q.name)))); if (!sein.length) return { zeilen: monat ? [["Monat", monatText(monat)]] : [], halt: `${monat ? `Für ${monatText(monat)} ist` : "Es ist"} keine Lohnabrechnung in der App abgelegt. Leg sie zuerst unter „Lohnabrechnungen“ ab.` };
    return nachrichten(sein.map((a) => ({ name: txt(a.name), maId: txt(a.maId), text: text(monat) })), { ...o, zeilen: [["Monat", monatText(monat)], ...(raus.length ? [["Nicht dabei", raus.join(", ")]] : [])] });
  }
  const sein = l.filter((a) => a && !a.deletedAt && (a.maId ? txt(a.maId) === p.person.maId : klein(a.name) === klein(p.person.name)) && (!m || a.monat === m)).sort((a, b) => txt(b.monat).localeCompare(txt(a.monat)));
  if (!sein.length) return { zeilen: [["Person", p.person.name], ...(m ? [["Monat", monatText(m)]] : [])], halt: `Für ${p.person.name} ist ${m ? `für ${monatText(m)} ` : ""}keine Lohnabrechnung in der App abgelegt. Leg sie zuerst unter „Lohnabrechnungen“ ab.` };
  return nachrichten([{ name: p.person.name, maId: p.person.maId, text: text(sein[0].monat) }], { ...o, zeilen: [["Monat", monatText(sein[0].monat)]] });
}

// ---- 7. die DATEV-Datei -------------------------------------------------------
/** Le même contenu et les mêmes « non » que le bouton « DATEV » du Lohn-Monat. */
async function datevLage(D) {
  const halt = ungelesen(D); if (halt) return { halt }; const [L, { istFreigegeben, freigabeSchluessel }, { freigabeWartetStand }, { datevPnrPruefliste }, { datevPrueflingeZeilen }, { datevOhnePnrListe }, { lohnZeileFreigabeId }] = await Promise.all([import("../../lohn/logic.js"), import("../../lohn/repository.js"), import("../../lohn/freigabeWartet.js"), import("../../../lib/datevPersonalnr.js"), import("../../lohn/lohnBereichFiche.js"), import("../../lohn/datevOhnePnr.js"), import("../../lohn/lohnGruppeMaId.js")]);
  const wartet = new Set(freigabeWartetStand().split("\n")); const istFrei = (name, A = null) => { const id = lohnZeileFreigabeId(D.sd, name, A); return !wartet.has(freigabeSchluessel(D.monat, id)) && istFreigegeben(D.freigaben, D.monat, id, A); }; const auswahl = L.freigabeAuswahl(D.res, istFrei); const ab = (D.abschluss || {})[D.monat] || null;
  if (!auswahl.rows.length) return { halt: `Für ${monatText(D.monat)} ist noch kein Lohn freigegeben. Erst danach gibt es eine Datei. Sag zum Beispiel: Gib alle Löhne im ${monatText(D.monat)} frei` };
  const ohne = datevPnrPruefliste(datevPrueflingeZeilen(D.sd, auswahl.rows), D.sd); if (ohne.length) return { halt: `Ohne gültige DATEV-Personalnummer: ${kurz(ohne.map((x) => txt(x && x.name) || txt(x)), 8)}. Das geht: sag zum Beispiel: Trag bei ${txt(ohne[0] && ohne[0].name) || txt(ohne[0])} die Personalnummer 4711 ein` };
  const w = D.abweichung; const anders = !!w && ((w.damals != null && Math.abs(w.differenz) >= 1) || (w.auszahlungDifferenz != null && Math.abs(w.auszahlungDifferenz) >= 1)); const leer = datevOhnePnrListe(D.res, D.sd, { istFrei });
  return { auswahl, inhalt: () => L.csvDatev(D.res, D.sd, ab, { istFrei }), offen: [...(auswahl.ohneFreigabe.length ? [`Ohne Freigabe, nicht in der Datei (${auswahl.ohneFreigabe.length}): ${kurz(auswahl.ohneFreigabe, 8)}`] : []), ...(leer.length ? [`Ohne Personalnummer in der Datei: ${kurz(leer.map((x) => x.name), 8)}`] : []), ...(anders ? ["Der Monat hat sich seit dem Abschluss verändert. Die Datei zeigt den aktuellen Stand."] : [])],
    stempel: JSON.stringify([auswahl.rows.map((A) => [txt(A.maId || A.name), cent(A.brutto), cent(A.auszahlung)]), (ab && ab.status) || "offen"]) };
}
async function datevLesen(o) {
  const D = await lesen(o, monatDesSatzes(o.satz, o.jetzt)); const l = await datevLage(D); const zeilen = D && D.monat ? [["Monat", monatText(D.monat)]] : []; if (l.halt) return { halt: l.halt, zeilen };
  return { zeilen: [...zeilen, ["Personen", String(l.auswahl.rows.length)], ["Brutto", euro(l.auswahl.rows.reduce((s, A) => s + cent(A.brutto), 0) / 100)]], offen: [...l.offen, "Nur die Baustellen. Die Datei des Büros machst du im Lohn-Büro.", "Die Datei kommt auf dieses Gerät. Wily schickt sie niemandem."], schritt: { porte: LOHN5_TUER.DATEV, args: { monat: D.monat, stempel: l.stempel, ...wer(o) }, text: `Die DATEV-Datei für ${monatText(D.monat)} erstellen` } };
}

// ---- « alle », « alle außer Hanno », « Max und Erika » (S1 26.12, alleJe1226.js) ------------------------------
const NUR_FEST = /^(?:bitte\s+)?(?:genehmig|bewillig|erlaub)/iu, einmal = { vorschuesse: (o) => vorschuesse(o), lohnMonat: (o, m, d) => lesenMonat(m, d) };
/** Jeder Antrag, der wartet ; mit einem Betrag auf « gib » oder « zahl » jede Person (vorNeuLesen trägt ein). */
const wartet = async (o, g, da) => { const alle = await o.lesen.vorschuesse(); if (!alle) return { halt: VOR_NICHT }; const { antragWartetAufEntscheidung } = await import("../../antraege/logic.js"), b = betragIm(o.satz), hat = (p) => seine(alle, p).filter((a) => antragWartetAufEntscheidung(a.status) && (b == null || !NUR_FEST.test(o.satz) || cent(a.betrag) === cent(b)));
  return da.flatMap((person) => { const l = hat(person); return (b == null || NUR_FEST.test(o.satz) || l.length > 1) && l.length ? l.map((a) => ({ person, antrag: a.id })) : g.leute || (b != null && !NUR_FEST.test(o.satz)) ? [{ person }] : []; }); };
const offene = async (o, g, da) => { const alle = await o.lesen.vorschuesse(); if (!alle) return { halt: VOR_NICHT }; const { abzugStand } = await import("../../antraege/logic.js"); return da.flatMap((person) => { const l = seine(alle, person).filter((a) => a.status === "genehmigt" && (abzugStand(a, o.jetzt) || {}).rest > 0); return l.length ? l.map((a) => ({ person, antrag: a.id })) : g.leute ? [{ person }] : []; }); };
const vorschussJe = jeder(vorschussLesen, { lesen: einmal, wer: wartet, je: /^(?:Betrag|Grund)$/u, keiner: "Es wartet kein Vorschuss-Antrag." }), vorschussNeinJe = jeder(vorschussNeinLesen, { lesen: einmal, wer: (o, g, da) => wartet({ ...o, satz: `Genehmige ${o.satz}` }, g, da), je: /^Betrag$/u, keiner: "Es wartet kein Vorschuss-Antrag." });
const abzugJe = jeder(abzugLesen, { lesen: einmal, wer: offene, je: /^(?:Abziehen|Lohn)$/u, keiner: "Kein genehmigter Vorschuss ist noch offen." });

const MONATSNAME = `(?:${MONATE.join("|")})`; const LOHNWORT = /\b(?:lohn|löhne\w*|lohnabrechnung\w*|abrechnung\w*|gehalt|gehälter\w*)\b/iu;
export const LOHN5_GESTEN = Object.freeze([
  { id: "lohn-freigeben", titel: "Lohn freigeben", auftrag: "aufgabe-zuweisen", ansichten: ["lohnmonat"], recht: ["lohn"], re: /^(?:bitte\s+)?(?:gib|gebe?)\b.*\bfrei\s*[.!]*$|^(?:den\s+|die\s+|alle\s+)*(?:lohn|löhne)\b.*\bfreigeben\s*[.!]*$/iu, passt: (s) => LOHNWORT.test(s), lesen: freiLesen },
  { id: "lohn-freigabe-weg", titel: "Freigabe zurücknehmen", auftrag: "aufgabe-zuweisen", ansichten: ["lohnmonat"], recht: ["lohn"], re: /^(?:bitte\s+)?(?:nimm|nehme?|zieh|ziehe)\b.*\b(?:lohn-?)?freigaben?\b.*\bzurück\b|^(?:die\s+)?(?:lohn-?)?freigabe\b.*\bzurücknehmen\b/iu, passt: (s) => !FREMD.test(ohneGrund(s)), lesen: zurueckLesen },
  { id: "lohn-monat-auf", titel: "Monat wieder öffnen", auftrag: "aufgabe-zuweisen", ansichten: ["lohnmonat"], recht: ["abschluss"], re: new RegExp(`^(?:bitte\\s+)?(?:öffne|mach|mache)\\s+(?:bitte\\s+)?(?:den\\s+)?(?:(?:letzten\\s+)?(?:lohn-?\\s?)?monat\\b|${MONATSNAME}).*\\b(?:wieder|erneut|noch\\s*mal)\\b`, "iu"), lesen: aufLesen },
  { id: "vorschuss-abzug", titel: "Vorschuss vom Lohn abziehen", auftrag: "aufgabe-zuweisen", ansichten: ["lohn"], recht: ["lohn_abzuege"], re: /^(?:bitte\s+)?(?:zieh|ziehe)\b(?!.*\bzurück\b).*\bab(?=\s*(?:[.!:,]|$|wegen\b|weil\b))/iu, passt: (s) => /\d\s*(?:€|euro\b)|\bvorschuss|\bvorschüsse|\bvom\s+(?:lohn|gehalt)\b/iu.test(s), lesen: abzugJe },
  { id: "abzug-weg", titel: "Abzug zurücknehmen", auftrag: "aufgabe-zuweisen", ansichten: ["lohn"], recht: ["lohn_abzuege"], re: /^(?:bitte\s+)?(?:storniere?|lösche?|streiche?|nimm|nehme?|mach\w*)\b[^?]*\b(?:abzug|lohnabzug)\b[^?]*$|^(?:den\s+)?(?:abzug|lohnabzug)\b[^?]*\b(?:stornieren|zurücknehmen|löschen|streichen|rückgängig(?:\s+machen)?)\s*[.!]*$/iu, passt: (s) => /\b(?:storn|lösch|streich|zurück|rückgängig|weg\b)/iu.test(s), lesen: abzugWegLesen },
  { id: "vorschuss-ja", titel: "Vorschuss genehmigen", auftrag: "aufgabe-zuweisen", ansichten: ["lohn", "antr"], wer: entscheidetVorschuss, re: /^(?:bitte\s+)?(?:zahle?|gib|gebe?|genehmige?|bewillige?|erlaube?)\b.*\bvorschuss\b(?!.*\?\s*$)|^(?:den\s+|der\s+)?vorschuss\b.*\b(?:genehmigen|bewilligen|geht\s+(?:klar|in\s+ordnung)|ist\s+(?:ok|okay|in\s+ordnung))\s*[.!]*$/iu, lesen: vorschussJe },
  { id: "vorschuss-nein", titel: "Vorschuss ablehnen", auftrag: "aufgabe-zuweisen", ansichten: ["lohn", "antr"], wer: entscheidetVorschuss, re: /^(?:bitte\s+)?lehne?\b.*\bvorschuss\b.*\bab\b|^(?:den\s+)?vorschuss\b.*\bablehnen\b/iu, lesen: vorschussNeinJe },
  { id: "lohnabrechnung-da", titel: "Lohnabrechnung mitteilen", auftrag: "nachricht-senden", ansichten: ["lohn"], recht: ["lohn"], re: /^(?:bitte\s+)?(?:schicke?|sende?|verschicke?)\b(?!.*\b(?:kunde|leistungsnachweis))[^:]*\b(?:lohnabrechnung(?:en)?|lohnzettel|gehaltsabrechnung(?:en)?|abrechnung(?:en)?)\s*(?:\b(?:für|vom|von|im|des)\b[^:]*)?[.!]*$/iu, lesen: abrechnungLesen },
  { id: "datev-datei", titel: "DATEV-Datei erstellen", auftrag: "aufgabe-zuweisen", ansichten: ["lohnmonat"], recht: ["lohn"], re: /^(?:bitte\s+)?(?:erstelle?|erzeuge?|mache?|exportiere?|bereite?|lade?|zieh|ziehe)\b.*\bdatev\b(?!.*\b(?:personal)?nummer)|^(?:die\s+)?datev\b.*\b(?:erstellen|erzeugen|exportieren|machen)\s*[.!]*$/iu, lesen: datevLesen },
]);

/** « Gib den Lohn von … frei », « Schick … seine Lohnabrechnung » : ein Auftrag, keine diktierte Nachricht (`unterwegs.js`). */
export const istLohnOrdre = (s) => LOHN5_GESTEN.some((g) => g.re.test(s) && (!g.passt || g.passt(s)));

export const lohn5Tueren = () => ({
  [LOHN5_TUER.FREI]: freigeben,
  loehneFreigebenZurueck: async ({ monat, profil, schreibRechte, ergebnis, von } = {}) => {
    const l = (ergebnis && ergebnis.neu) || []; if (!l.length) return nein("nichts", "Hier ist nichts zurückzunehmen: der Lohn war schon freigegeben.");
    const { nicht } = await (await lohnRepo()).freigabenZuruecknehmen({ monat, liste: l.map(([mitarbeiterId, ts]) => ({ mitarbeiterId, ts })), grund: RUECKNAHME, akteur: von, drole: profil, schreibRechte }), offen = nicht.length;
    return offen ? nein("teilweise", `${offen} von ${l.length} Freigaben ließen sich nicht zurücknehmen.`) : { ok: true };
  },
  [LOHN5_TUER.ZURUECK]: async ({ monat, maId, ts, grund, profil, schreibRechte, von } = {}) => {
    const { freigabeSchluessel } = await import("../../lohn/repository.js"); const s = await stand("state:lohnfreigabe", {}); if (!s) return nein("nicht_gelesen", NICHT); const f = s[freigabeSchluessel(monat, maId)];
    if (!ist(f)) return { ok: true, neu: false, hinweis: "Dieser Lohn ist nicht mehr freigegeben." }; if ((f.freigabeTs || null) !== ts) return nein("geaendert", "Der Lohn wurde inzwischen neu freigegeben. Es wurde nichts geändert.");
    await (await lohnRepo()).freigabeZuruecknehmen({ monat, mitarbeiterId: maId, grund, akteur: von, drole: profil, schreibRechte }); return { ok: true, neu: true };
  },
  [LOHN5_TUER.ALLE_ZURUECK]: async ({ monat, liste = [], grund, profil, schreibRechte, von } = {}) => {
    const { freigabeSchluessel } = await import("../../lohn/repository.js"), s = await stand("state:lohnfreigabe", {}); if (!s) return nein("nicht_gelesen", NICHT);
    if (liste.some((x) => { const f = s[freigabeSchluessel(monat, x.id)]; return !ist(f) || (f.freigabeTs || null) !== x.ts; })) return nein("geaendert", "Die Freigaben haben sich inzwischen geändert. Es wurde nichts zurückgenommen.");
    const r = await (await import("../../lohn/sammelfreigabe.js")).lohnSammelRepository.sammelZuruecknehmen({ monat, kandidaten: liste.map((x) => ({ mitarbeiterId: x.id, name: x.name })), grund, akteur: von, drole: profil, schreibRechte });
    if (r.aus) return nein("aus", "Alle auf einmal ist nicht eingeschaltet."); const rest = r.uebersprungen.map((x) => `${x.name}: ${x.grund}`); return r.zurueckgenommen.length ? { ok: true, weg: r.zurueckgenommen.map((x) => x.mitarbeiterId), hinweis: rest.length ? `Nicht zurückgenommen: ${kurz(rest, 3)}` : null } : nein("nichts", rest.length ? kurz(rest, 3) : "Es wurde nichts zurückgenommen.");
  },
  lohnFreigabenWieder: async ({ monat, liste = [], profil, schreibRechte, ergebnis, von } = {}) => {
    const l = liste.filter((x) => ((ergebnis && ergebnis.weg) || []).includes(x.id)); if (!l.length) return nein("nichts", "Hier ist nichts zurückzunehmen."); if (l.some((x) => x.brutto == null)) return nein("geaendert", "Ein freigegebener Betrag ist nicht bekannt. Bitte im Lohn-Monat neu freigeben.");
    const r = await freigeben({ monat, ids: l.map((x) => x.id), bruttos: Object.fromEntries(l.map((x) => [x.id, x.brutto])), profil, schreibRechte, von }); return r.ok ? { ok: true, hinweis: r.hinweis } : r;
  },
  lohnFreigabeWieder: async ({ monat, maId, brutto, profil, schreibRechte, ergebnis, von } = {}) => {
    if (!ergebnis || !ergebnis.neu) return nein("nichts", "Hier ist nichts zurückzunehmen: der Lohn war nicht freigegeben."); if (brutto == null) return nein("geaendert", "Der freigegebene Betrag ist nicht bekannt. Bitte im Lohn-Monat neu freigeben.");
    const r = await freigeben({ monat, ids: [maId], bruttos: { [maId]: brutto }, profil, schreibRechte, von }); return r.ok ? { ok: true } : r;
  },
  [LOHN5_TUER.AUF]: async ({ monat, am, grund, ausgezahlt, profil, schreibRechte, von } = {}) => {
    const S = await stand("state:monatsabschluss", {}); if (!S) return nein("nicht_gelesen", NICHT); const x = S[monat]; if (!x || x.status !== "geschlossen") return { ok: true, hinweis: `${monatText(monat)} ist schon offen.` };
    if ((x.geschlossenAm || null) !== am) return nein("geaendert", "Der Monat wurde inzwischen neu abgeschlossen. Es wurde nichts geöffnet."); const { abschlussRepository } = await import("../../abschluss/repository.js");
    await abschlussRepository.oeffnen({ monat, grund, akteur: von, rolle: profil, schreibRechte, ...(ausgezahlt ? { ausgezahlt } : {}) }); return { ok: true };
  },
  [LOHN5_TUER.VORSCHUSS]: async ({ id, betrag, status, abzugMonat = null, profil } = {}) => {
    const l = await vorschuesse({ lesen: {} }); if (!l) return nein("nicht_gelesen", VOR_NICHT); const a = l.find((x) => x && x.id === id); if (!a) return nein("weg", "Diesen Antrag gibt es nicht mehr."); if (a.status === "genehmigt") return { ok: true, neu: false, hinweis: "Dieser Vorschuss ist schon genehmigt." };
    if (a.status !== status || cent(a.betrag) !== cent(betrag)) return nein("geaendert", "Der Antrag wurde inzwischen geändert. Es wurde nichts genehmigt."); const r = await (await antragRepo()).antragBearbeiten({ id, status: "genehmigt", notiz: "", bearbeitetVon: profil, ...(abzugMonat ? { abzugMonat } : {}) }); return { ok: true, neu: true, am: (r && r.updatedAt) || null };
  },
  [LOHN5_TUER.VORSCHUSS_NEIN]: async ({ id, betrag, status, grund, profil } = {}) => {
    const l = await vorschuesse({ lesen: {} }); if (!l) return nein("nicht_gelesen", VOR_NICHT); const a = l.find((x) => x && x.id === id); if (!a) return nein("weg", "Diesen Antrag gibt es nicht mehr."); if (a.status === "abgelehnt") return { ok: true, neu: false, hinweis: "Dieser Vorschuss ist schon abgelehnt." };
    if (a.status !== status || cent(a.betrag) !== cent(betrag)) return nein("geaendert", "Der Antrag wurde inzwischen geändert. Es wurde nichts abgelehnt."); const r = await (await antragRepo()).antragBearbeiten({ id, status: "abgelehnt", notiz: grund, bearbeitetVon: profil }); return { ok: true, neu: true, am: (r && r.updatedAt) || null };
  },
  vorschussAblehnenZurueck: async ({ id, profil, ergebnis } = {}) => {
    if (!ergebnis || !ergebnis.neu) return nein("nichts", "Hier ist nichts zurückzunehmen: der Vorschuss war schon abgelehnt."); const l = await vorschuesse({ lesen: {} }); const a = l && l.find((x) => x && x.id === id); if (!a) return nein("nicht_gelesen", VOR_NICHT); if (a.status !== "abgelehnt" || (a.updatedAt || null) !== ergebnis.am) return nein("geaendert", "Der Antrag wurde inzwischen geändert. Es wird nichts überschrieben.");
    await (await antragRepo()).antragBearbeiten({ id, status: "pruefung", notiz: RUECKNAHME, bearbeitetVon: profil }); return { ok: true };
  },
  vorschussGenehmigenZurueck: async ({ id, profil, ergebnis, von } = {}) => {
    if (!ergebnis || !ergebnis.neu) return nein("nichts", "Hier ist nichts zurückzunehmen: der Vorschuss war schon genehmigt."); const l = await vorschuesse({ lesen: {} }); const a = l && l.find((x) => x && x.id === id); if (!a) return nein("nicht_gelesen", VOR_NICHT); if (a.status !== "genehmigt" || (a.updatedAt || null) !== ergebnis.am) return nein("geaendert", "Der Antrag wurde inzwischen geändert. Es wird nichts überschrieben.");
    await (await antragRepo()).genehmigungZuruecknehmen({ id, grund: RUECKNAHME, akteur: von, rolle: profil }); return { ok: true };
  },
  [LOHN5_TUER.ABZUG]: async ({ id, maId, name, betrag, rest, monat, spaeter = false, grund, profil, schreibRechte, von } = {}) => {
    const l = await vorschuesse({ lesen: {} }); if (!l) return nein("nicht_gelesen", VOR_NICHT); const a = l.find((x) => x && x.id === id); if (!a) return nein("weg", "Diesen Vorschuss gibt es nicht mehr."); const { abzugStand } = await import("../../antraege/logic.js"); const s = abzugStand(a, new Date());
    if (a.status !== "genehmigt" || !s || cent(s.rest) !== cent(rest)) return nein("geaendert", "Der Vorschuss wurde inzwischen geändert. Es wurde nichts abgezogen."); const frei = await grenzeIm(monat, name, maId, l, profil); if (frei === undefined) return nein("nicht_gelesen", NICHT);
    const n = await (await antragRepo()).vorschussAbziehen({ id, abgezogenVon: von, ...(spaeter ? { monat } : {}), betrag, aenderungsGrund: grund, verfuegbar: frei, rolle: profil, schreibRechte }); const z = (n.abzuege || []).at(-1) || {};
    return { ok: true, neu: true, stelle: (n.abzuege || []).length - 1, abzug: z, hinweis: `Abgezogen: ${euro(z.betrag)} im Lohn ${monatText(z.monat)}` };
  },
  [LOHN5_TUER.ABZUG_WEG]: async ({ id, stelle, abzug, grund, profil, schreibRechte, von } = {}) => {
    const l = await vorschuesse({ lesen: {} }); if (!l) return nein("nicht_gelesen", VOR_NICHT); const a = l.find((x) => x && x.id === id); if (!a) return nein("weg", "Diesen Vorschuss gibt es nicht mehr."); const da = abzuegeEines(a).some((z) => txt(z.monat) === txt(abzug && abzug.monat) && cent(z.betrag) === cent(abzug && abzug.betrag));
    if (!da) return nein("geaendert", "Dieser Abzug ist schon zurückgenommen oder geändert. Es wurde nichts gemacht."); await (await antragRepo()).abzugStornieren({ id, abzugIndex: stelle, abzug, grund, akteur: von, rolle: profil, schreibRechte });
    return { ok: true, hinweis: `Zurückgenommen: ${euro(abzug.betrag)} im Lohn ${monatText(txt(abzug.monat).slice(0, 7))}` };
  },
  vorschussVomLohnZurueck: async ({ id, profil, schreibRechte, ergebnis, von } = {}) => {
    if (!ergebnis || !ergebnis.neu) return nein("nichts", "Hier ist nichts zurückzunehmen."); await (await antragRepo()).abzugStornieren({ id, abzugIndex: ergebnis.stelle, abzug: ergebnis.abzug, grund: RUECKNAHME, akteur: von, rolle: profil, schreibRechte }); return { ok: true };
  },
  [LOHN5_TUER.DATEV]: async ({ monat, stempel, profil, von } = {}) => {
    const l = await datevLage(await lesenMonat(monat, profil)); if (l.halt) return nein("nicht_bereit", l.halt); if (l.stempel !== stempel) return nein("geaendert", "Der Lohn hat sich seit der Karte geändert. Es wurde keine Datei erstellt.");
    const [{ lohnDateiname, csvMitBom }, { dateiAusgeben }, { lohnExportAblegen }] = await Promise.all([import("../../../lib/export/brand.js"), import("../../../lib/dateiAusgabe.js"), import("../../dateien/lohnexport.js")]);
    const datei = lohnDateiname("DATEV_Lohn", "monat", monat); const inhalt = l.inhalt(); await dateiAusgeben({ blob: new Blob([csvMitBom(datei, inhalt)], { type: "text/csv;charset=utf-8" }), name: datei });
    const ref = { modul: "Lohn-Monat", monat, datei, mitarbeiter: l.auswahl.rows.length, ohneFreigabe: l.auswahl.ohneFreigabe.length }; await spur({ domaene: "lohn", aktion: "export_datev", akteur: von, ref }); await lohnExportAblegen("datev", ref, { inhalt, akteur: von, drole: profil });
    return { ok: true, hinweis: `Erstellt: ${datei}` };
  },
});
