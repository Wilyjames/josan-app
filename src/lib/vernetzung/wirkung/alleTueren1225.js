// ============================================================
//  CONCEPT 1 N° 6 (25.12.2026, FONCTIONS-1) — DIE 147 ABLÄUFE, DIE IM REGISTER DER TÜREN FEHLTEN.
//  Schlüssel vernetzung:alle_tueren_1225 (AUS : nichts davon ist eingetragen, wie gestern).
//  Hier stehen die mit einer echten Tür : Auslöser (was gefunden wird), Angaben (der Entwurf, ohne Namen), Tür, Rückgängig. Warum die anderen keine haben : alleTuerenWarum1225.js.
//  Nichts Neues wird gebaut : jede Tür ist der Knopf, den ein Mensch heute schon drückt (die Lösungen des Zwillings, loesen/tueren.js, oder das Repository des Bildschirms).
//  Vor dem Schreiben wird neu gelesen. Ist der Fund weg, wird nichts geschrieben, und der Auftrag sagt warum. Rechte : die der Sitzung, die ausführt.
//  Allein geht nur, was die Stufe des Chefs erlaubt ; hier wird keine Stufe gestellt. Eine Folge ohne Angaben bleibt ein Hinweis (deckelFuer).
// ============================================================
import { berlinTag, berlinTagPlus, dayDate, isoDay } from "../../dates.js";
import { weekEinsaetze } from "../../woche.js";
import { darfSchreiben, schreibRechteAktuell, ROLE_TOPICS, msgTopic } from "../../roles.js";
import { sGetStand } from "../../storage.js";
import { lesungenGefallenSeitLaden } from "../../lesungGefallen.js";
import { packen, auspacken, mitBild, sagbar, RUECK_TEXT } from "../../rueckBild1224.js";
import { VORSCHAU_KETTE_SCHALTER } from "../../ketten/erneuerung.js";
import { fristKettenJetzt, fristKettenVollstaendig } from "../../ketten/fristKettenJetzt.js";
import { gesteRegistrieren } from "../gesten.js";
import { ausloeserRegistrieren, wirkungKarteLesen } from "../lauf.js";
import { ABLAUF_DOMAENE } from "../domaenen.gen.js";
import { ich } from "../ich.js";
import { wer } from "../wer.js";
import { projekteDeckeln } from "./projekte.js";
import { HINWEIS_GESTEN, AUSHANG_GESTE, NACHWEIS_GESTE, aushangLeser } from "./projekteHinweise1223.js";
import { kurzHash } from "../../../modules/zwillingZustand/kurzHash.js";
import { ALLE_TUEREN_WARUM } from "./alleTuerenWarum1225.js"; import { mitWorten, tuerenWorte, _worteVergessen } from "./tuerenWorte1225.js";

export const ALLE_TUEREN_SCHALTER = "vernetzung:alle_tueren_1225";
const L = (l) => (Array.isArray(l) ? l.filter(Boolean) : []), txt = (v) => String(v ?? "").trim(), klein = (v) => txt(v).toLowerCase();
const NACHTRAEGE = "state:nachtraege", RUECK = "Rückgängig (Zwilling)", WEG = "Das hat sich inzwischen geändert. Es wurde nichts geschrieben.", UNGELESEN = "Gerade nicht gelesen. Es wurde nichts geschrieben.";
const recht = (bereich) => { const i = ich(); try { return !!i && darfSchreiben(bereich, i.drole, schreibRechteAktuell()) === true; } catch { return false; } };

// ---------- was die Auslöser lesen ----------
const STUNDE = 3600000, GEMERKT = new Map();
/** Höchstens eine Lesung je Stunde und Konto : der Durchgang läuft alle fünf Minuten. Eine gefallene Lesung ist kein Fund und wird nicht behalten. */
async function jeStunde(was, lesen) {
  const i = ich(), k = `${was}:${i ? i.email || i.name : ""}`, z = GEMERKT.get(k); if (z && Date.now() - z.am < STUNDE) return z.wert;
  const vor = lesungenGefallenSeitLaden(), wert = await lesen(); if (lesungenGefallenSeitLaden() !== vor || !Array.isArray(wert)) throw new Error(`${was} nicht gelesen`);
  GEMERKT.set(k, { am: Date.now(), wert }); return wert;
}
/** 25.12. (COORD) : was beim Einschalten schon offen war, bleibt beim Menschen. Der erste Blick eines Kontos merkt sich die Abdrücke am Server (zwilling_tueren_anfang, 20261224019700) ;
 *  genommen wird nur, was danach entsteht. `liste` : ALLE gelesenen Funde der Tür, auch die gerade nicht machbaren. Keine Antwort : nichts wird genommen, der nächste Durchgang fragt wieder. */
const ANFANG = async (p_geste, p_schluessel) => { const { supabase } = await import("../../../supabase.js"), { data, error } = await supabase.rpc("zwilling_tueren_anfang", { p_geste, p_schluessel }); if (error || !Array.isArray(data)) throw new Error("Anfang nicht gelesen"); return data; };
let anfang = ANFANG; const NEU = new Map();
async function nurNeue(geste, liste, schluessel) {
  const l = liste.map((x) => [x, schluessel(x)]), i = ich(), k = `${geste}:${i ? i.email || i.name : ""}`, b = [...new Set(l.map(([, s]) => s))].sort(), z = NEU.get(k);
  const alt = z && z.b === b.join("|") ? z.alt : new Set(await anfang(geste, b)); NEU.set(k, { b: b.join("|"), alt }); return l.filter(([, s]) => !alt.has(s)).map(([x]) => x);
}
/** Nur für die Bänke : ein anderer Server für den ersten Blick ; null : der echte. */
export const _anfangSetzen = (f) => { anfang = f || ANFANG; NEU.clear(); };
/** Nur für die Bänke. */
export const _alleTuerenVergessen = () => { GEMERKT.clear(); NEU.clear(); _worteVergessen(); };
const plan = async () => { const { NACHWEIS_HAUS } = await import("../../zwilling/loesen/u-nachweise-tueren.js"), P = await NACHWEIS_HAUS.plan(); if (!P) throw new Error(UNGELESEN); return P; };
const stand = async (k, leer) => { const { wert, gefallen } = await sGetStand(k, leer); if (gefallen) throw new Error(`${k} nicht gelesen`); return wert == null ? leer : wert; };

/** Ein Kennzeichen trägt oft den Namen der Person oder die Art des Nachweises (person-…, …:dt-…) : in den Auftrag geht nur sein Abdruck, gesucht wird er beim Schreiben. */
const abdruck = (id) => kurzHash(txt(id));

// ---------- eine Tür des Zwillings (loesen) ----------
const loesen = async () => { const [{ ALLE_TUEREN }, { werJetzt }] = await Promise.all([import("../../zwilling/loesen/tueren.js"), import("../../zwilling/loesen/ausfuehren.js")]); return { T: ALLE_TUEREN, wer: werJetzt() }; };
async function druecken(porte, ding, ctx) {
  const { T, wer: w } = await loesen(), r = await T[porte]({ dinge: [ding] }, { ...w, name: wer(ctx) }); if (!L(r && r.getan).length) throw sagbar(WEG);   // der Grund der Tür nennt oft einen Namen : er bleibt hier
  return { ding, wieder: packen(r.zurueck) };
}
async function zurueckDruecken(e, ctx, erg = {}) {
  const z = auspacken(erg.wieder); if (!z) throw sagbar(RUECK_TEXT.ohne); const { T, wer: w } = await loesen(), r = await T[z.porte](z.args, { ...w, name: wer(ctx) }); if (!L(r && r.getan).length) throw sagbar(RUECK_TEXT.geaendert);
}
const perTuer = (porte) => ({ entwurf: (c) => ({ ding: txt(c.ding) }), ausfuehren: (e, ctx) => druecken(porte, e.ding, ctx), rueckGeht: mitBild, rueckgaengig: zurueckDruecken });

// ---------- die übereinstimmenden Schichten ----------
/** Was in einer Woche offen ist und zu Plan, Präsenz und Ist-Zeit passt ; wer abwesend gemeldet ist oder keine Akte hat, bleibt für einen Menschen. */
async function stimmige(P, w, H) {
  const [{ arbeitsliste }, { abwesenheitsPruefer }, { planRefVon }, { durchfuehrungAbgleich }, D, antraege, ist, anwesen] = await Promise.all([import("../../../modules/durchfuehrung/logic.js"), import("../../../modules/abwesenheit/deckung.js"), import("../../../modules/durchfuehrung/planTor.js"), import("../../../modules/zwillingRegler/verhalten/planIstAbgleich.js"), H.durch(), H.antraege(), stand("state:ist", {}), stand("state:anwesen", {})]);
  if (!antraege) throw new Error(UNGELESEN); const weg = abwesenheitsPruefer({ antraege, monday: w.monday }), maId = (n) => (L(P.sd.mitarbeiter).find((m) => klein(m.name) === klein(n)) || {}).id || null;
  const zeilen = arbeitsliste(w, (await D.list()) || {}, new Date(), weekEinsaetze(w)); return { D, zeilen, maId, planRefVon, stimmt: durchfuehrungAbgleich({ zeilen, ist, anwesen }).stimmt.filter((z) => !weg(z) && maId(z.name)) };
}
const HAUS = async () => (await import("../../zwilling/loesen/u-nachweise-tueren.js")).NACHWEIS_HAUS;

// ---------- eine Anfrage als Aufgabe ----------
/** Die angelegte Aufgabe geht zurück, solange niemand daran arbeitet. */
const aufgabeWeg = async (e, ctx, erg = {}) => { const t = L((await stand("state:koordination", {})).todos).find((x) => abdruck(x.id) === erg.aufgabe); if (!t || !["offen", "zugewiesen"].includes(t.status)) throw sagbar(t ? "Diese Aufgabe wird schon bearbeitet. Nichts zurückgenommen." : RUECK_TEXT.weg); await (await import("../../../modules/koordination/repository.js")).koordinationRepository.todoLoeschen(t.id, RUECK); };
const EL = "einsatzleiter", sichtbar = (m) => L(ROLE_TOPICS[EL]).includes(msgTopic(m));   // die Aufgabe geht an die Einsatzleitung : nur Themen, die sie liest (nie der Lohn)
const eineWoche = () => berlinTagPlus(berlinTag(new Date()), 7);   // eine zugewiesene Aufgabe braucht einen Termin (K23.9) ; ohne genannten Tag : eine Woche
async function anfragen() {
  const [{ anfrageAufgabenBefund }, msgs, P, K] = await Promise.all([import("../../../modules/zwillingRegler/verhalten/aufgabenZwilling.js"), stand("state:msgs", []), plan(), stand("state:koordination", {})]);
  return L(anfrageAufgabenBefund({ msgs, mitarbeiter: L(P.sd.mitarbeiter), weeks: P.weeks, sichtbar, heute: berlinTag(new Date()), todos: L(K.todos), drole: EL, darf: true, rolleOk: true }).zeilen).filter((z) => z.frei).map((z) => z.aufgabe);
}

// ---------- ein erfasster Fakt für die Notation ----------
async function fakten() {
  const [{ faktVorschlaege }, { notationRepository }, { verwaltungRepository }, { kraftstoffRepository }] = await Promise.all([import("../../../modules/zwillingRegler/q2/notationFakten.js"), import("../../../modules/notation/repository.js"), import("../../../modules/verwaltung/repository.js"), import("../../../modules/kraftstoff/repository.js")]);
  const [N, v, g, P] = await Promise.all([stand("state:notation", {}), verwaltungRepository.uebersicht(), kraftstoffRepository.leitstand(), stand("app:stammdaten", null)]); if (!P) throw new Error(UNGELESEN);
  return { notationRepository, liste: faktVorschlaege({ maDokumente: L(v && v.maDokumente), dokumentTypen: L(v && v.dokumentTypen), anfragen: L(g && g.anfragen), heute: berlinTag(new Date()), regeln: N.regeln, notenVorschlaege: L(N.notenVorschlaege), ereignisse: L(N.bewertungEreignisse), mitarbeiter: L(P.mitarbeiter) }) };
}

// ---------- fertige Projekte, Baustellen ohne Projekt ----------
async function fertige() {
  const [{ projekteRepository }, { projektFertig }, { abschlussOffen }, { lvDatenLaden }, P] = await Promise.all([import("../../../modules/projekte/repository.js"), import("../../../modules/projekte/projektFertig1224.js"), import("../../../modules/projekte/projektAbschlussOffen.js"), import("../../../modules/projekte/projektPremium.js"), plan()]);
  const [alle, nachtraege, lvDaten] = await Promise.all([projekteRepository.liste(), projekteRepository.nachtraege(), lvDatenLaden()]), heute = berlinTag(new Date());
  return { projekteRepository, liste: L(alle).filter((p) => txt(p.id) && !p.archiviert && !p.geloescht && projektFertig(p, heute) && !abschlussOffen({ projekt: p, weeks: P.weeks, nachtraege: L(nachtraege), lvDaten, heute }).length) };
}
/** Baustellen dieser und der nächsten Woche mit einer Nummer, einem Kunden und ohne Projekt. */
async function ohneProjekt() {
  const [{ projekteRepository }, { gehoertZuProjekt }, P] = await Promise.all([import("../../../modules/projekte/repository.js"), import("../../../modules/projekte/logic.js"), plan()]), heute = berlinTag(new Date()), bis = berlinTagPlus(heute, 7), alle = L(await projekteRepository.liste()), je = new Map();
  for (const w of P.weeks) for (const e of L(weekEinsaetze(w))) { const d = dayDate(w.monday, e.tag), iso = d ? isoDay(d) : ""; if (!iso || iso < heute || iso > bis || txt(e.status) === "Storniert" || !txt(e.baustelle)) continue; const k = klein(e.baustelle), x = je.get(k) || { ort: txt(e.baustelle), kunden: new Set(), nummer: false, hat: false }; if (txt(e.kunde)) x.kunden.add(txt(e.kunde)); x.nummer = x.nummer || !!(txt(e.anr) || txt(e.pnr)); x.hat = x.hat || alle.some((p) => gehoertZuProjekt(p, e)); je.set(k, x); }
  return [...je.values()].filter((x) => x.nummer && !x.hat && x.kunden.size === 1).map((x) => `ohne-projekt:${x.ort}`);
}

// ---------- die Kette einer Frist ----------
const KETTE = Object.freeze({ erneuerung_nachweis: ["D5.ketten.erneuerungNachweis", "ketten.nachweis_erneuern", "Kette für einen ablaufenden Nachweis öffnen"], erneuerung_tuev: ["D5.ketten.erneuerungTuev", "ketten.tuev_erneuern", "Kette für den TÜV öffnen"], erneuerung_fuehrerschein: ["D5.ketten.erneuerungFuehrerschein", "ketten.fuehrerschein_erneuern", "Kette für einen Führerschein öffnen"], erneuerung_material: ["D5.ketten.erneuerungMaterial", "ketten.materialrueckgabe_erneuern", "Kette für überfälliges Material öffnen"], ersatz_schichten: ["D5.ketten.ersatzSchichten", "ketten.ersatz_schichten_suchen", "Kette « Ersatz für die Schichten » öffnen"] });
const vorschlaege = (kette) => L(fristKettenJetzt()).flatMap((v) => L(v.vorschlaege).filter((k) => k.kette === kette).map((k) => ({ ...k.kontext, _frist: txt(v.frist), _tage: L(v.betroffen).map((b) => txt(b.tag).slice(0, 10)) })));
/** Was der Zwilling allein öffnen darf : eine Frist OHNE Datum bleibt beim Menschen (niemand weiß, ob der Nachweis noch trägt), und Ersatz wird nur gesucht, wenn eine Schicht NACH der Frist liegt. Das Datum einer medizinischen Frist steht nur hier (_frist), nie im Dossier. */
const darfAuf = (kette) => vorschlaege(kette).filter((k) => k._frist && (kette !== "ersatz_schichten" || k._tage.some((t) => t > k._frist)));
/** Je Person (sonst je Fahrzeug, je Material) eine Kette nach der anderen, die nächste Frist zuerst : zehn Nachweise einer Person sind nicht zehn Dossiers auf einmal. */
const zuOeffnen = (l) => { const da = new Set(); return [...l].sort((a, b) => a._frist.localeCompare(b._frist)).filter((k) => { const p = klein(k.person) || txt(k.objektId); return !da.has(p) && !!da.add(p); }); };
const kettenRepo = async () => import("../../ketten/repository.js");
const ketteGeste = ([kette, [ablauf, schritt, text]]) => ({ id: `ne.${ablauf.slice(3)}`, ablauf, schritt, text, darf: () => recht("kette"), braucht: ["objekt"],
  entwurf: (c) => ({ objekt: txt(c.objekt) }), bereit: async (e = {}) => fristKettenVollstaendig() || darfAuf(kette).some((k) => abdruck(k.objektId) === e.objekt),
  ausfuehren: async (e, ctx) => {
    const { _tage, _frist, ...kontext } = darfAuf(kette).find((k) => abdruck(k.objektId) === e.objekt) || {}; if (!_tage || !_frist) throw sagbar(WEG); const { kettenRepository } = await kettenRepo(), r = await kettenRepository.vorbereiten({ kette, kontext, von: wer(ctx), drole: (ich() || {}).drole });
    if (!r || r.refus || !r.neu) throw sagbar(WEG); return { kette: abdruck(r.kette.id), wieder: "ja" };   // schon offen : von jemand anderem, also nicht unsere
  }, rueckGeht: mitBild,
  rueckgaengig: async (e, ctx, erg = {}) => { const { kettenRepository } = await kettenRepo(), k = L(await kettenRepository.liste()).find((x) => abdruck(x.id) === erg.kette); if (!k || L(k.schritte).some((s) => s.freigabe || !["offen", "zu_genehmigen"].includes(s.stand))) throw sagbar(RUECK_TEXT.geaendert); const r = await kettenRepository.abbrechen({ ketteId: k.id, grund: RUECK, von: wer(ctx), drole: (ich() || {}).drole }); if (r && r.refus) throw sagbar(RUECK_TEXT.geaendert); },
  finden: async () => { if (!recht("kette") || !wirkungKarteLesen(VORSCHAU_KETTE_SCHALTER)) return []; if (!fristKettenVollstaendig()) return []; const l = zuOeffnen(await nurNeue(`ne.${ablauf.slice(3)}`, darfAuf(kette), (k) => `ne.kette:${kette}:${abdruck(k.objektId)}`)); if (!l.length) return [];   // erst wenn alle Quellen da sind : sonst gälte eine späte Quelle als neu
    const { kettenRepository, ketteId } = await kettenRepo(), da = new Set(L(await kettenRepository.liste()).map((k) => k.id)); return l.filter((k) => !da.has(ketteId(kette, k))).map((k) => ({ schluessel: `ne.kette:${kette}:${abdruck(k.objektId)}`, ctx: { objekt: abdruck(k.objektId) } })); } });

/** Die gemessenen « Fahrzeug fehlt » dieser Sitzung ; null : noch nicht gemessen, der Auftrag wartet. */
const bedarfe = async () => { const { messungJetzt } = await import("../../../modules/zwillingZustand/zustand.js"), M = messungJetzt(); return M && L(M.gemessen).includes("fahrzeug_bedarf") ? L(M.fakten).filter((f) => f.regel === "fahrzeug_bedarf").map((f) => `kompass:${txt(f.id).replace(/^kompass:/u, "")}`).filter((id) => /fz-bedarf:/u.test(id)) : null; };

// ---------- die Fahrgemeinschaft, die nicht mehr zum Plan passt ----------
const fahrten = async () => import("../../../modules/assistent/voll1224/haus-fahrten.js");
const unpassend = async () => { const { anpassenFuer } = await fahrten(), P = await plan(), l = await anpassenFuer({ weeks: P.weeks, stamm: P.sd, heute: berlinTag(new Date()) }); if (!l) throw new Error(UNGELESEN); return l; };
const fahrtStand = (t) => abdruck([t.id, t.vorher, t.nachher].join("|"));   // ändert sich der Plan noch einmal, ist es ein anderer Fund
const fahrtTun = async (name, args, ctx) => { const { fgTueren } = await fahrten(), i = ich() || {}; return fgTueren()[name]({ ...args, profil: i.drole, schreibRechte: schreibRechteAktuell(), von: wer(ctx) }); };

// ---------- eine abgelehnte Schicht ----------
/** Kommende Schichten, die eine eingeteilte Person abgelehnt hat (Bestätigung oder « Kann nicht » im Chat), dieselbe Lesung wie der Knopf « Ersatz holen » ; eine je Schicht, ohne Namen. */
async function abgelehnt() {
  const [{ kommendeSchichten, absagenLesen }, P] = await Promise.all([import("../../../modules/zwillingFolgen/ersatzLoesen.js"), plan()]), msgs = await stand("state:msgs", []), nein = await absagenLesen(kommendeSchichten(P.weeks), P.weeks, { msgs });
  return Object.entries(nein).map(([schicht, l]) => ({ schicht, wer: abdruck(L(l).map((p) => txt(p.maId) || klein(p.name)).sort().join("|")), namen: L(l).map((p) => txt(p.name)) }));
}

// ---------- was man vor dem Ja liest ----------
const W = tuerenWorte({ abdruck, fahrtStand, plan, bedarfe, unpassend, anfragen, fakten, abgelehnt, vorschlaege: (k) => vorschlaege(k), gelesen: fristKettenVollstaendig, projekte: async () => (await import("../../../modules/projekte/repository.js")).projekteRepository.liste(), aushaenge: () => aushangLeser(), nachtraege: () => stand(NACHTRAEGE, []) });
const WORT = { "rs.fuhrpark.fahrzeugVorschlagUebernehmen": W.fahrzeug, "pl.durchfuehrung.gesammeltFeststellen": W.gesammelt, "rs.fahrgemeinschaft.neuZusammensetzen": W.fahrt, "pl.koordination.anfrageAlsAufgabe": W.anfrage, "nt.notation.faktVorschlag": W.fakt, "pj.projekte.ablauf.projektAbschluss.projektArchivieren": W.projekt, "pj.projekte.ablauf.projektAufsetzen.projektAnlegen": W.ohneProjekt, "pj.projekte.ablauf.projektDoku.projektDokuSpeichern": W.doku, "ne.ketten.ersatzAbgelehnt.ersatzAbgelehntWeiter": W.absage, ...Object.fromEntries(Object.entries(KETTE).map(([k, [ablauf]]) => [`ne.${ablauf.slice(3)}`, W.kette(k)])), [AUSHANG_GESTE]: W.aushang, [NACHWEIS_GESTE]: W.nachtrag };

// ---------- die Türen ----------
export const ALLE_TUEREN_GESTEN = Object.freeze([
  { id: "rs.fuhrpark.fahrzeugVorschlagUebernehmen", ablauf: "D5.fuhrpark.fahrzeugVorschlagUebernehmen", schritt: "fuhrpark.zuordnenPeriode", text: "Freies Fahrzeug für die geplanten Tage zuteilen", darf: () => recht("fuhrpark"), braucht: ["ding"], ...perTuer("rsBedarfGeben"),
    bereit: async () => (await bedarfe()) !== null, ausfuehren: async (e, ctx) => { const id = L(await bedarfe()).find((x) => abdruck(x) === e.ding); if (!id) throw sagbar(WEG); const z = auspacken((await druecken("rsBedarfGeben", id, ctx)).wieder), l = L(z && z.args && z.args.schritte), nur = l.every((x) => x.porte === "rsPeriodeWeg");
      return { ding: e.ding, wieder: l.length && nur ? packen({ porte: z.porte, args: { schritte: l.map((x) => ({ ding: e.ding, porte: x.porte, args: { ruf: x.args.ruf } })) } }) : null }; },   // zum Zurücknehmen reicht die Nummer der Zuteilung : der Name bleibt draußen
    finden: async () => { const alle = recht("fuhrpark") ? await bedarfe() : null; if (!alle) return []; const morgen = berlinTagPlus(berlinTag(new Date()), 1), l = (await nurNeue("rs.fuhrpark.fahrzeugVorschlagUebernehmen", alle, (id) => `rs.fahrzeugBedarf:${abdruck(id)}`)).filter((id) => id.slice(-10) >= morgen); if (!l.length) return [];   // vorbei, bevor die Einspruchsfrist endet : nichts mehr zuzuteilen
      return (await jeStunde(`fahrzeug:${l.join("|")}`, async () => { const { T, wer: w } = await loesen(); return T.rsBedarfKann({ dinge: l }, w); })).map((id) => ({ schluessel: `rs.fahrzeugBedarf:${abdruck(id)}`, ctx: { ding: abdruck(id) } })); } },
  { id: "pl.durchfuehrung.gesammeltFeststellen", ablauf: "D5.durchfuehrung.gesammeltFeststellen", schritt: "durchfuehrung.alleDurchgefuehrt", text: "Schichten eintragen, bei denen Plan, Präsenz und Ist-Zeit übereinstimmen", darf: () => recht("durchfuehrung"), braucht: ["tag"], deckel: 3, deckelGrund: "Diese Feststellung zählt für den Lohn: nur nach Ja",
    entwurf: (c) => ({ tag: txt(c.tag), anzahl: Number(c.anzahl) || 0 }),
    ausfuehren: async (e, ctx) => {
      const P = await plan(), w = P.weeks.find((x) => x.tag === e.tag); if (!w) throw sagbar(WEG); const S = await stimmige(P, w, await HAUS()); if (!S.stimmt.length) throw sagbar(WEG); const l = S.stimmt.map((z) => ({ ...z, planRef: S.planRefVon(z), maId: S.maId(z.name), gesehen: z.status })), r = await S.D.alleDurchgefuehrt({ tag: w.tag, eintraege: l, akteur: wer(ctx) });
      const nicht = new Set([...L(r.uebersprungen), ...L(r.geaendert), ...L(r.abgesagt)].map((z) => `${z.maId}|${z.schichtKey}`)), gut = l.filter((z) => !nicht.has(`${z.maId}|${z.schichtKey}`)); if (!gut.length) throw sagbar(L(r.abgesagt).length ? "Diese Personen haben abgesagt. Es wurde nichts geschrieben." : "Der Monat ist abgeschlossen, oder es wurde inzwischen anders eingetragen. Es wurde nichts geschrieben."); return { tag: w.tag, anzahl: gut.length, wieder: packen(gut.map((z) => [z.maId, z.schichtKey])) };
    }, rueckGeht: mitBild,
    rueckgaengig: async (e, ctx, erg = {}) => { const P = await plan(), w = P.weeks.find((x) => x.tag === e.tag), l = auspacken(erg.wieder); if (!w || !l) throw sagbar(RUECK_TEXT.weg); const S = await stimmige(P, w, await HAUS()); let fehlt = 0; for (const [maId, schichtKey] of l) { const z = S.zeilen.find((x) => x.schichtKey === schichtKey && S.maId(x.name) === maId); if (!z || z.status !== "durchgefuehrt") { fehlt += 1; continue; } await S.D.setzen({ tag: w.tag, name: z.name, maId, schichtKey, schichtDatum: isoDay(z.datum), baustelle: z.baustelle, planRef: S.planRefVon(z), status: "offen", notiz: RUECK, akteur: wer(ctx), rolle: (ich() || {}).drole }); } if (fehlt) throw sagbar(RUECK_TEXT.geaendert); },
    finden: async () => (recht("durchfuehrung") ? jeStunde("gesammelt", async () => { const P = await plan(), heute = berlinTag(new Date()), ab = berlinTagPlus(heute, -13), H = await HAUS(), aus = []; for (const w of P.weeks) { const d = dayDate(w.monday, 0), mo = d ? isoDay(d) : ""; if (!mo || mo > heute || mo < ab) continue; const { stimmt } = await stimmige(P, w, H); if (stimmt.length) aus.push({ schluessel: `pl.gesammelt:${w.tag}:${heute}`, ctx: { tag: w.tag, anzahl: stimmt.length } }); } return aus; }) : []) },
  { id: "rs.fahrgemeinschaft.neuZusammensetzen", ablauf: "D5.fahrgemeinschaft.neuZusammensetzen", schritt: "fahrgemeinschaft.befund", text: "Fahrgemeinschaft dem Plan anpassen: Fahrer, Mitfahrer oder beenden", darf: () => recht("fahrgemeinschaft"), braucht: ["fahrt"],
    entwurf: (c) => ({ fahrt: txt(c.fahrt), tag: txt(c.tag) }),
    ausfuehren: async (e, ctx) => { const t = (await unpassend()).find((x) => fahrtStand(x) === e.fahrt); if (!t) throw sagbar(WEG); const r = await fahrtTun("fahrtenAnpassen", { teile: [t] }, ctx), neu = L(r && r.neu); if (!neu.length) throw sagbar(WEG); return { tag: t.tag, wieder: packen({ neu }) }; }, rueckGeht: mitBild,
    rueckgaengig: async (e, ctx, erg = {}) => { const z = auspacken(erg.wieder); if (!z) throw sagbar(RUECK_TEXT.ohne); const r = await fahrtTun("fahrtenAnpassenZurueck", { ergebnis: z }, ctx); if (!r || !r.ok) throw sagbar(RUECK_TEXT.geaendert); },
    finden: async () => (recht("fahrgemeinschaft") ? (await nurNeue("rs.fahrgemeinschaft.neuZusammensetzen", await jeStunde("fahrten", unpassend), (t) => `rs.fahrt:${fahrtStand(t)}`)).map((t) => ({ schluessel: `rs.fahrt:${fahrtStand(t)}`, ctx: { fahrt: fahrtStand(t), tag: t.tag } })) : []) },
  { id: "pl.koordination.anfrageAlsAufgabe", ablauf: "D5.koordination.anfrageAlsAufgabe", schritt: "koordination.todoSpeichern", text: "Offene Anfrage einer Person als Aufgabe an ihrer Schicht anlegen", darf: () => recht("koordination"), braucht: ["anfrage"],
    entwurf: (c) => ({ anfrage: txt(c.anfrage) }),
    ausfuehren: async (e, ctx) => { const a = (await anfragen()).find((x) => abdruck(x.clientRequestId) === e.anfrage); if (!a) throw sagbar("Die Anfrage ist beantwortet oder hat schon eine Aufgabe. Es wurde nichts geschrieben."); const { koordinationRepository } = await import("../../../modules/koordination/repository.js"), t = await koordinationRepository.todoSpeichern({ ...a, deadline: a.deadline || eineWoche(), quelle: "zugewiesen", zugewiesenVon: wer(ctx) }); return { aufgabe: abdruck(t && t.id), wieder: "ja" }; }, rueckGeht: mitBild,
    rueckgaengig: aufgabeWeg,
    finden: async () => (recht("koordination") ? (await nurNeue("pl.koordination.anfrageAlsAufgabe", await jeStunde("anfragen", anfragen), (a) => `pl.anfrage:${abdruck(a.clientRequestId)}`)).map((a) => ({ schluessel: `pl.anfrage:${abdruck(a.clientRequestId)}`, ctx: { anfrage: abdruck(a.clientRequestId) } })) : []) },
  { id: "nt.notation.faktVorschlag", ablauf: "D5.notation.faktVorschlag", schritt: "notation.faktVorschlagen", text: "Erfassten Fakt als Notenpunkt vorschlagen, zur Entscheidung", darf: () => recht("notation"), braucht: ["fakt"],
    entwurf: (c) => ({ fakt: txt(c.fakt) }),
    ausfuehren: async (e) => { const { notationRepository, liste } = await fakten(), x = liste.find((y) => abdruck(y.key) === e.fakt); if (!x) throw sagbar(WEG); const v = await notationRepository.faktVorschlagen(x); if (!v) throw sagbar(WEG); return { id: txt(v.id), wieder: "ja" }; }, rueckGeht: mitBild,
    rueckgaengig: async (e, ctx, erg = {}) => { const v = L((await stand("state:notation", {})).notenVorschlaege).find((x) => x.id === erg.id); if (!v || v.status !== "vorgeschlagen") throw sagbar(v ? "Darüber hat schon jemand entschieden. Nichts zurückgenommen." : RUECK_TEXT.weg); await (await import("../../../modules/notation/repository.js")).notationRepository.ereignisEntscheiden({ id: erg.id, entscheidung: "abgelehnt", begruendung: RUECK, wer: wer(ctx) }); },
    finden: async () => (recht("notation") ? (await nurNeue("nt.notation.faktVorschlag", await jeStunde("notenfakten", async () => (await fakten()).liste), (x) => `nt.fakt:${abdruck(x.key)}`)).map((x) => ({ schluessel: `nt.fakt:${abdruck(x.key)}`, ctx: { fakt: abdruck(x.key) } })) : []) },
  { id: "pj.projekte.ablauf.projektAbschluss.projektArchivieren", ablauf: "projekte.ablauf.projektAbschluss", schritt: "projekte.projektArchivieren", text: "Fertiges Projekt archivieren, wenn nichts mehr offen ist", darf: () => recht("projekte"), braucht: ["id"],
    entwurf: (c) => ({ id: txt(c.id) }),
    ausfuehren: async (e, ctx) => { const { projekteRepository, liste } = await fertige(); if (!liste.some((p) => p.id === e.id)) throw sagbar("Hier ist inzwischen wieder etwas offen. Es wurde nichts archiviert."); const am = new Date().toISOString(); await projekteRepository.aendern(e.id, { archiviert: true, archiviertAm: am, archiviertVon: wer(ctx) }, wer(ctx)); return { id: e.id, wieder: am }; }, rueckGeht: mitBild,
    rueckgaengig: async (e, ctx, erg = {}) => { const { projekteRepository } = await import("../../../modules/projekte/repository.js"); await projekteRepository.aendern(e.id, (p) => { if (!p.archiviert || p.archiviertAm !== erg.wieder) throw sagbar(RUECK_TEXT.geaendert); return { archiviert: false, archiviertAm: null, archiviertVon: null }; }, wer(ctx)); },
    finden: async () => (recht("projekte") ? (await nurNeue("pj.projekte.ablauf.projektAbschluss.projektArchivieren", await jeStunde("fertigeProjekte", async () => (await fertige()).liste), (p) => `pj.archiv:${p.id}:${txt(p.zeitraum && p.zeitraum.bis)}`)).map((p) => ({ schluessel: `pj.archiv:${p.id}:${txt(p.zeitraum && p.zeitraum.bis)}`, ctx: { id: p.id } })) : []) },
  { id: "pj.projekte.ablauf.projektAufsetzen.projektAnlegen", ablauf: "projekte.ablauf.projektAufsetzen", schritt: "projekte.projektAnlegen", text: "Projekt aus dem Wochenplan anlegen", darf: () => recht("projekte"), braucht: ["ding"], deckel: 3, deckelGrund: "Ob eine Baustelle ein eigenes Projekt ist, weiß nur ein Mensch: nur nach Ja", ...perTuer("nwProjektAnlegen"),
    finden: async () => (recht("projekte") ? (await jeStunde("ohneProjekt", ohneProjekt)).map((ding) => ({ schluessel: `pj.${ding}`, ctx: { ding } })) : []) },
  { id: "pj.projekte.ablauf.projektDoku.projektDokuSpeichern", ablauf: "projekte.ablauf.projektDoku", schritt: "projekte.projektDokuSpeichern", text: "Wochen-Dokumentation des Projekts als Entwurf anlegen", darf: () => recht("projekte"), braucht: ["id", "kw"], deckel: 3, deckelGrund: "Ein angelegtes Blatt lässt sich nicht löschen, nur ersetzen: nur nach Ja",
    entwurf: (c) => ({ id: txt(c.id), kw: txt(c.kw) }),
    ausfuehren: async (e) => { const M = await import("./projektDoku1225.js"), i = ich() || {}; if (!(await M.dokuDarf(i.drole))) throw sagbar("Dafür fehlt das Recht, oder die Dokumentation ist ausgeschaltet. Es wurde nichts geschrieben.");
      const [{ projekteRepository }, P, hinweise, ln, nachtraege] = await Promise.all([import("../../../modules/projekte/repository.js"), plan(), stand("state:hinweise", {}), stand("state:ln", {}), stand(NACHTRAEGE, [])]), projekt = L(await projekteRepository.liste()).find((p) => txt(p.id) === e.id);
      const anzahl = await M.dokuAnlegen({ projekt, kw: e.kw, weeks: P.weeks, quellen: { hinweise, ln, nachtraege, bautagebuch: async (von, bis) => (await import("../../../modules/bautagebuch/repository.js")).eintraegeFuerDoku({ von, bis }) } }); if (!anzahl) throw sagbar(WEG); return { anzahl }; },
    finden: async () => { if (!recht("projekte")) return []; const M = await import("./projektDoku1225.js"); if (!(await M.dokuDarf((ich() || {}).drole))) return []; const heute = berlinTag(new Date()); return (await jeStunde(`doku:${heute}`, async () => { const [{ projekteRepository }, P] = await Promise.all([import("../../../modules/projekte/repository.js"), plan()]); return M.dokuFehlt({ projekte: await projekteRepository.liste(), weeks: P.weeks, heute }); })).map((x) => ({ schluessel: `pj.doku:${x.id}:${x.kw}`, ctx: x })); } },
  { id: "ne.ketten.ersatzAbgelehnt.ersatzAbgelehntWeiter", ablauf: "D5.ketten.ersatzAbgelehnt", schritt: "ketten.ersatzAbgelehntWeiter", text: "Schicht abgelehnt: die nächste freie Person einsetzen", darf: () => recht("plan"), braucht: ["schicht", "wer"], deckel: 3, deckelGrund: "Die nächste Person bekommt sofort den Plan: nur nach Ja",
    entwurf: (c) => ({ schicht: txt(c.schicht), wer: txt(c.wer) }), bereit: async (e) => (await import("../../../modules/zwillingNacht/ersatzTun.js")).ersatzBereit({ weekTag: txt(e && e.schicht).split("|")[0] }),
    ausfuehren: async (e, ctx) => {
      if (!(await abgelehnt()).some((x) => x.schicht === e.schicht && x.wer === e.wer)) throw sagbar("Diese Schicht ist inzwischen besetzt, oder die Absage ist zurückgenommen. Es wurde nichts geschrieben."); const { T, wer: w } = await loesen(), r = await T.ersatzEinsetzen({ ursache: "absage", dinge: [{ id: e.schicht }] }, { ...w, name: wer(ctx) });
      if (!L(r && r.getan).length) throw sagbar("Dafür ist gerade niemand frei, oder der Plan ist nicht gelesen. Es wurde nichts geschrieben."); return { anzahl: L(r.namen).length }; },
    finden: async () => (recht("plan") ? (await jeStunde("abgelehnt", abgelehnt)).map((x) => ({ schluessel: `pl.absage:${x.schicht}:${x.wer}`, ctx: { schicht: x.schicht, wer: x.wer } })) : []) },
  ...Object.entries(KETTE).map(ketteGeste),
].map(({ finden, braucht, ...g }) => Object.freeze({ ...mitWorten(g, WORT[g.id]), finden, braucht, deckelFuer: (c = {}) => (!c.ereignis && braucht.every((k) => txt(c[k])) ? 4 : 1) })));   // das Ende eines anderen Ablaufs bringt diese Angaben nicht mit : dann nur ein Hinweis

// ---------- zwei Hinweise des Hauses (projekteHinweise1223.js) bekommen ihre Tür : gleicher Fund, gleiche Zeile, jetzt mit Knopf ----------
const ohneNachweis = async (id) => { const [{ hatNachweis }, l] = await Promise.all([import("../../../modules/projekte/nachtrag.js"), stand(NACHTRAEGE, [])]), n = L(l).find((x) => txt(x.id) === id); return n && ["pruefung", "eingereicht"].includes(n.status) && !hatNachweis(n) ? n : null; };
const HINWEIS_TUER = Object.freeze({
  [AUSHANG_GESTE]: { deckel: 3, deckelGrund: "Eine Erinnerung ist hinaus und lässt sich nicht zurückholen: nur nach Ja",
    ausfuehren: async (e) => { const x = (await aushangLeser()).find(({ a }) => txt(a.id) === e.aushangId); if (!x || !x.offen.length) throw sagbar("Alle haben den Aushang bestätigt, oder er gilt nicht mehr. Es wurde niemand erinnert."); const [{ erinnerungNotifs }, { notificationsRepository }] = await Promise.all([import("../../../modules/anschlaege/hooks.js"), import("../../../modules/notifications/repository.js")]), l = erinnerungNotifs(x.a, x.offen); if (!l.length) throw sagbar(WEG); await notificationsRepository.sendeAlle(l); return { anzahl: l.length }; } },
  [NACHWEIS_GESTE]: { deckel: 4, deckelGrund: null, text: "Nachtrag ohne Nachweis: als Aufgabe an das LN-Management geben",
    ausfuehren: async (e, ctx) => { const n = await ohneNachweis(e.id); if (!n) throw sagbar("Der Nachweis ist da, oder der Nachtrag ist entschieden. Es wurde nichts geschrieben."); const { koordinationRepository } = await import("../../../modules/koordination/repository.js"), ruf = `nachtrag-nachweis:${e.id}`; if (L((await stand("state:koordination", {})).todos).some((t) => txt(t.clientRequestId).startsWith(ruf) && !["erledigt", "geprueft", "storniert", "verworfen"].includes(t.status))) throw sagbar("Die Aufgabe steht schon beim LN-Management. Es wurde nichts geschrieben.");
      const t = await koordinationRepository.todoSpeichern({ titel: `Nachweis zum Nachtrag ${txt(n.nr)} beifügen`.replace(/\s+/gu, " "), besitzerRolle: "lnb", deadline: eineWoche(), quelle: "zugewiesen", zugewiesenVon: wer(ctx), prioritaet: "wichtig", clientRequestId: `${ruf}:${berlinTag(new Date())}` }); return { aufgabe: abdruck(t && t.id), wieder: "ja" }; }, rueckGeht: mitBild, rueckgaengig: aufgabeWeg },
});
const mitTuer = (g) => Object.freeze(mitWorten({ ...g, ...HINWEIS_TUER[g.id] }, WORT[g.id]));

/** Eine Zeile ohne Tür : der Bildschirm zeigt den Grund statt nichts. */
const PRAEFIX = Object.freeze({ verw: "vw", plan: "pl", terrain: "te", res: "rs", komm: "km", netz: "ne", geld: "gd", ln: "ln", projekte: "pj", notation: "nt" });
const zeile = ([ablauf, schritt, text, grund]) => ({ id: `${PRAEFIX[ABLAUF_DOMAENE[ablauf]] || "x"}.${ablauf.replace(/^D\d\./u, "")}.${schritt.slice(schritt.indexOf(".") + 1)}`, ablauf, schritt, text, entwurf: () => ({}), deckel: 1, deckelGrund: grund });
export function alleTuerenRegistrieren(domaene) {
  const eigen = domaene === "projekte" ? projekteDeckeln : (g) => g;   // dieselbe Grenze wie die übrigen Schritte der Projekte
  if (domaene === "projekte") for (const g of HINWEIS_GESTEN) if (HINWEIS_TUER[g.id]) gesteRegistrieren(eigen(mitTuer(g)));   // gleiche Kennung : ersetzt den Hinweis, sein Auslöser bleibt
  for (const z of ALLE_TUEREN_WARUM) if (ABLAUF_DOMAENE[z[0]] === domaene) gesteRegistrieren(eigen(zeile(z)));
  for (const { finden, ...g } of ALLE_TUEREN_GESTEN) { if (ABLAUF_DOMAENE[g.ablauf] !== domaene) continue; gesteRegistrieren(eigen(g)); ausloeserRegistrieren({ id: g.id, geste: g.id, domaene, ablauf: g.ablauf, schritt: g.schritt, finden }); }
}
/** Jeder Bereich trägt nach seinen eigenen Schritten auch diese ein, wenn der Schlüssel an ist. */
export const mitAllenTueren = (bereiche) => Object.fromEntries(Object.entries(bereiche).map(([d, m]) => [d, Object.freeze({ ...m, registrieren() { m.registrieren(); if (wirkungKarteLesen(ALLE_TUEREN_SCHALTER)) alleTuerenRegistrieren(d); } })]));
