// ============================================================
//  C2-PS-INNEN-W2 · 22.12.2026 — INTÉRIEUR « FAHRGEMEINSCHAFT » (clé planspiel:innen_modell_1222). Module PUR.
//  LA QUESTION : chacun arrive-t-il à sa Baustelle ? LE CHEMIN : sans trajet → proposition → à
//  adapter → accords → prêt au départ → roulé ; chaque trajet est dans la pièce de son étape, porte son jour (`tag`) et
//  `plaetze` (une case par siège : fahrer, zugesagt, wartet, frei, zuviel).
//  SOURCES (`gelesen`) : fahrgemeinschaften, vorschlaege, probleme, fahrten (écrites à la main), fahrzeuge, scheine (permis : inscrit ou non, jour de fin), autos (la case
//  « Auto » du Wochenplan), fzZuordnungen (qui tient quelle voiture), schichten, mitarbeiter, baustellen.
//  JAMAIS LUS : l'adresse et le texte du Treffpunkt (seulement « eingetragen » ou non), ablehnGrund, le texte d'un problème, euros.
//  C2-ANSCHLUSS-MITTEL 23.12.2026 : `wege` (host/innenWege1223.js) dit pour chaque personne sans Fahrt combien de kilomètres elle a, avec l'origine du nombre.
//  LES GESTES suivent le statut, comme FgVorschlaege.jsx : confirmer un Vorschlag ; « durchgeführt » seulement un trajet confirmé dont le
//  jour est venu ; rendre une confirmation, un refus, un trajet terminé, chacun par sa porte.
// ============================================================
import {
  txt, liste, istObj, tagAus, datumDe, plusTage, tageBis, mehr, reihe, zahl, gleich, woche, leser, personen,
  schichtenVon, stundenSumme, gestenMacher, bed, objekt, ordnen, darfDomaene, ohneRecht, baustellenIndex,
} from "./_hilfeW2.js";
import { mitBestand } from "./_bestandW2.js";
import { gebaeude, raum } from "./_gebaeudeW2.js";
import { lesenInnenFahrgemeinschaft } from "../../fahrgemeinschaft.js";
import { schichtZeit, uhrVon } from "../schichtZeit1223.js";
import { wegWort } from "./_weg1223.js";
import { fahrtRegel, FG_ZAEHLT, ohneDoppel } from "../fahrtRegel1223.js";

export const DOMAENE = "fahrgemeinschaft";
export const ANSICHTEN = Object.freeze(["fahrgemeinschaft"]);
export const FRAGE = "Kommt diese Woche jede und jeder zur Baustelle?";
const FG = "Fahrgemeinschaften", SCHICHT = "Schichten im Wochenplan", HAND = "Von Hand eingetragene Fahrten";
export const PLAN = Object.freeze({
  raeume: [
    raum("bedarf", "Ohne Fahrt", "tafel", "Fahrtafel", "Hier stehen die Einsätze, für die keine Fahrt eingetragen ist.", "Für jede eingeplante Person ist eine Fahrt eingetragen.", FG, HAND, SCHICHT),
    raum("vorschlag", "Vorschlag entscheiden", "schreibtisch", "Planungstisch", "Hier werden die Vorschläge bestätigt oder abgelehnt.", "Kein Vorschlag wartet auf die Entscheidung.", "Vorschläge", FG),
    raum("anpassen", "Fahrt anpassen", "pult", "Klärungspult", "Hier werden Probleme geklärt und Fahrten geändert.", "Keine Fahrt muss angepasst werden.", FG, "Gemeldete Probleme"),
    raum("zusage", "Zusagen holen", "pult", "Telefontisch", "Hier sagen die Mitfahrer zu.", "Keine Zusage fehlt.", FG),
    raum("abfahrt", "Bereit zur Abfahrt", "parkplatz", "Abfahrtsplatz", "Hier stehen die Fahrten, die losfahren können.", "Keine Fahrt steht bereit.", FG, HAND),
    raum("gefahren", "Gefahren", "regal", "Fahrtenbuch", "Hier wird eingetragen, dass die Fahrt stattgefunden hat.", "Diese Woche ist noch keine Fahrt vorbei.", FG, HAND),
  ],
  mitTag: true,
  tuer: { bedarf: "zusage", vorschlag: "zusage" }, zurueck: [["zusage", "anpassen", "Bei Absage: Fahrt anpassen"]],
  eingang: { domaene: "fuhrpark", name: "Fuhrpark" }, ausgang: { domaene: "profil/einsatzleiter", name: "Einsatzleitung" },
  ablauf: [[/probleme/, "anpassen"], [/pflege/, "zusage"], [/ablauf_fahrten/, "abfahrt"], [/einstellungen/, "bedarf"], [/./, "vorschlag"]],
  signal: [[/./, "anpassen"]],
});
const RAEUME = {
  sonst: ["gefahren", "fahrzeug", "weiterer Eintrag", "weitere Einträge"], fahrgemeinschaft: ["gefahren", "fahrzeug", "weitere Fahrt", "weitere Fahrten"],
  vorschlag: ["vorschlag", "fahrzeug", "weiterer Vorschlag", "weitere Vorschläge"], problem: ["anpassen", "nachricht", "weiteres Problem", "weitere Probleme"],
};

const V = "fahrgemeinschaft";
const G = {
  bestaetigen: ["fahrgemeinschaft.bestaetigen", "Fahrgemeinschaft bestätigen", V],
  ablehnen: ["fahrgemeinschaft.ablehnen", "Vorschlag ablehnen", V],
  ablehnungAufheben: ["fahrgemeinschaft.ablehnungAufheben", "Ablehnung aufheben", V],
  aendern: ["fahrgemeinschaft.fahrgemeinschaften.aendern", "Treffpunkt und Abfahrt ändern", V],
  fahrer: ["fahrgemeinschaft.fahrerWechseln", "Fahrer wechseln", V],
  aufheben: ["fahrgemeinschaft.bestaetigungAufheben", "Bestätigung zurücknehmen", V],
  aktivieren: ["fahrgemeinschaft.statusSetzen", "Wieder aktivieren", V],
  melden: ["fahrgemeinschaft.melden", "Problem melden", V],
  gefahren: ["fahrgemeinschaft.durchgefuehrtSetzen", "Als durchgeführt markieren", V],
  dochNicht: ["fahrgemeinschaft.durchgefuehrtSetzen", "Durchführung zurücknehmen", V],
  klaeren: ["fahrgemeinschaft.geklaert", "Problem klären", V],
  wiederOffen: ["fahrgemeinschaft.wiederOeffnen", "Problem wieder öffnen", V],
  anlegen: ["fahrgemeinschaft.anlegen", "Fahrt anlegen", V],
  einsteigen: ["fahrgemeinschaft.einsteigen", "Mitfahrer eintragen", V],
  aussteigen: ["fahrgemeinschaft.aussteigen", "Mitfahrer austragen", V],
  fahrtAendern: ["fahrgemeinschaft.fahrgemeinschaft.aendern", "Fahrt ändern", V],
  analyse: ["fahrgemeinschaft.speichern", "Vorschläge neu berechnen", V],
};
const PROBLEM = Object.freeze({ sonstiges: "Problem gemeldet", adresse_pruefen: "Treffpunkt prüfen", passagier_offen: "Mitfahrer offen", fahrer_ausgefallen: "Fahrer fällt aus", fahrzeug_problem: "Fahrzeug nicht nutzbar" });
const ZU = Object.freeze({ werkstatt: "in der Werkstatt", stillgelegt: "stillgelegt" });

export function modell({ gelesen = {}, heute = null, kw = null, rechte = null, profil = null, selbst = null, alt = null } = {}) {
  if (!darfDomaene(rechte, ANSICHTEN)) return ohneRecht(DOMAENE, FRAGE);
  const L = leser(gelesen), tag = tagAus(heute), g = woche(kw, heute);
  const FG = L.reihe("fahrgemeinschaften", "Fahrgemeinschaften"), VS = L.reihe("vorschlaege", "Vorschläge"), PR = L.reihe("probleme", "Gemeldete Probleme");
  const FTalle = L.reihe("fahrten", "Von Hand eingetragene Fahrten"), FT = FTalle && ohneDoppel(FTalle, liste(FG)), FZ = L.reihe("fahrzeuge", "Fahrzeuge"), S = L.reihe("schichten", "Schichten im Wochenplan"), FS = P0team(profil, selbst) ? L.reihe("scheine", "Führerscheine") : null;
  const AU = P0team(profil, selbst) ? L.reihe("autos", "Auto im Wochenplan") : null, AZ = P0team(profil, selbst) ? L.reihe("fzZuordnungen", "Zuordnung der Fahrzeuge") : null;
  if (!Array.isArray(L.q.mitarbeiter)) L.fehlt("Mitarbeiter");
  if (!g) L.fehlt("Kalenderwoche");
  if (!tag) L.fehlt("Heutiger Tag");
  const P = personen(profil, selbst, L.q.mitarbeiter), geste = gestenMacher(rechte), bauId = baustellenIndex(L.q.baustellen);
  const tage = g ? g.tage : [];
  const fz = new Map(liste(FZ).map((f) => [txt(f.id), f]));
  const objekte = [], imBild = new Map();
  let ohneStunden = false;

  const scheinVon = new Map(liste(FS).map((x) => [txt(x.maId), x]));
  /** Le trajet entier : du départ au retour (fin de la dernière Schicht des passagers) ; une nuit finit le lendemain. Heure inconnue : null. */
  const spanne = (f) => {
    const t = tagAus(f.datum), bid = bauId ? bauId(f.baustelle) : null; if (!t) return null;
    const sch = S && bid ? leuteVon(f).flatMap((p) => S.filter((s) => txt(p.maId) && txt(s.ma) === txt(p.maId) && tagAus(s.datum) === t && txt(s.baustelle) === bid && s.abwesend !== true)) : [];
    const enden = sch.map((s) => { const a = minuten(s.von), b = minuten(s.bis); return a == null || b == null ? null : b + (b <= a ? 1440 : 0); });
    const ab = minuten(f.abfahrtZeit || f.abfahrtEmpfohlen), bis = enden.length && enden.every((x) => x != null) ? Math.max(...enden) : null, start = ab == null ? null : tageBis(EPOCHE, t) * 1440 + ab;
    return { tag: t, start, ende: bis == null ? null : tageBis(EPOCHE, t) * 1440 + bis, zurueck: bis == null ? null : plusTage(t, bis >= 1440 ? 1 : 0), uhr: bis == null ? null : `${String(Math.floor((bis % 1440) / 60)).padStart(2, "0")}:${String(bis % 60).padStart(2, "0")}` };
  };
  const trifft = (a, b) => (a && b && a.start != null && b.start != null && a.ende != null && b.ende != null ? a.start < b.ende && b.start < a.ende : a && b && a.tag === b.tag ? null : false);
  const mitAuto = [...liste(FG).filter((f) => txt(f.status) === "Bestätigt").map((f) => ({ f, id: `fg:${txt(f.id)}` })), ...liste(FT).map((f) => ({ f, id: `fahrt:${txt(f.id)}` }))]
    .filter(({ f }) => txt(f.fahrzeugId) && txt(f.fahrzeugId) !== "privat" && !f.durchgefuehrt).map((x) => ({ ...x, sp: spanne(x.f) }));

  // Qui roule quand : une personne ne peut pas être dans deux trajets confirmés du même jour vers deux Baustellen.
  const alleFahrten = [
    ...liste(FG).filter((f) => FG_ZAEHLT.includes(txt(f.status))).map((f) => ({ f, art: "fg" })),
    ...liste(FT).map((f) => ({ f, art: "fahrt" })),
  ].map(({ f, art }) => ({ id: `${art}:${txt(f.id)}`, tag: tagAus(f.datum), bau: txt(f.baustelle), leute: leuteVon(f).map((p) => txt(p.maId)).filter(Boolean) }));

  const zeile = (f, art) => {
    const t = tagAus(f.datum);
    if (!txt(f.id) || !t || !tage.includes(t)) return;
    const fahrer = fahrerVon(f), mit = liste(f.mitfahrer).filter(istObj);
    if (!P.team && !leuteVon(f).some((p) => P.sicht(p.maId))) return;
    const st = art === "vorschlag" ? "Vorschlag" : art === "fahrt" ? "Fahrt" : txt(f.status) || "ohne Status";
    const aktiv = !["Abgelehnt", "Beendet"].includes(st), bs = txt(f.baustelle) || "Baustelle nicht eingetragen", bid = bauId ? bauId(f.baustelle) : null;
    const wer = (p, ersatz) => (p ? P.name(p.maId, p.name) || ersatz : null);
    const plaetze = zahl(f.plaetze) > 0 ? zahl(f.plaetze) : null, zuviel = plaetze != null && mit.length > plaetze;
    const kommt = (p) => !!(istObj(f.empfangen) && (f.empfangen[txt(p.maId)] || (!txt(p.maId) && f.empfangen[txt(p.name).toLowerCase()])));
    const warten = art === "fg" && st === "Bestätigt" ? mit.filter((m) => !kommt(m)) : [];
    const auto = txt(f.fahrzeugId) && f.fahrzeugId !== "privat" ? fz.get(txt(f.fahrzeugId)) || null : null;
    const privat = f.fahrzeugArt === "privat" || f.fahrzeugId === "privat";
    const tuev = auto ? tagAus(auto.tuevBis) : null;
    const sp = spanne(f), zurueck = (sp && sp.zurueck) || t;
    const autoZu = !auto ? null : ZU[txt(auto.status)] ? `Fahrzeug ist ${ZU[txt(auto.status)]}` : tuev && tuev < t ? `TÜV endet am ${datumDe(tuev)}, vor der Fahrt` : tuev && tuev < zurueck ? `TÜV endet am ${datumDe(tuev)}, vor der Rückfahrt` : null;
    const sitze = auto ? sitzplaetze(auto) : null, zuVielSitze = sitze != null && mit.length > sitze;   // places de passagers : le conducteur a la sienne en plus
    const scheinDa = fahrer && FS && txt(fahrer.maId) ? scheinVon.get(txt(fahrer.maId)) || null : null, scheinBis = scheinDa ? tagAus(scheinDa.gueltigBis) : null;
    const scheinWeg = scheinBis && scheinBis < t ? "vor der Fahrt" : scheinBis && scheinBis < zurueck ? "vor der Rückfahrt" : null, scheinFehlt = !!(fahrer && FS && txt(fahrer.maId) && !(scheinDa && scheinDa.eingetragen));
    const autoDoppelt = aktiv && auto ? mitAuto.filter((x) => x.id !== `${art}:${txt(f.id)}` && txt(x.f.fahrzeugId) === txt(f.fahrzeugId)).map((x) => ({ x, trifft: trifft(sp, x.sp) })) : [], autoZugleich = autoDoppelt.find((x) => x.trifft === true), autoUnklar = autoDoppelt.find((x) => x.trifft === null);
    const autoWeg = !!FZ && !!txt(f.fahrzeugId) && !privat && !auto;
    const weg = new Set(S && aktiv ? S.filter((s) => txt(s.ma) && tagAus(s.datum) === t && s.abwesend === true).map((s) => txt(s.ma)) : []), abwesend = (p) => !!p && weg.has(txt(p.maId));
    const fahrerWeg = abwesend(fahrer), mitWeg = mit.filter(abwesend);
    const nichtImPlan = S && bid && aktiv ? leuteVon(f).filter((p) => txt(p.maId) && !abwesend(p) && !S.some((s) => txt(s.ma) === txt(p.maId) && tagAus(s.datum) === t && txt(s.baustelle) === bid && s.abwesend !== true)) : [];
    const doppelt = aktiv ? leuteVon(f).filter((p) => txt(p.maId) && alleFahrten.some((x) => x.id !== `${art}:${txt(f.id)}` && x.tag === t && !gleich(x.bau, f.baustelle) && x.leute.includes(txt(p.maId)))) : [];
    const vorbei = !!(tag && t < tag), da = !!(tag && t <= tag);
    const abfahrt = txt(f.abfahrtZeit || (art === "vorschlag" ? f.abfahrtEmpfohlen : "")) || null, treff = !!txt(f.treffpunkt || f.abfahrtOrt || f.unterkunftName);
    const namen = (l) => reihe(l.map((p) => wer(p, "eine Person")));

    let zustand = "ok", grund = null, verantwortlich = "Fahrgemeinschaft";
    const nimm = (z, text, wer2 = "Fahrgemeinschaft") => { if (!grund) { zustand = z; grund = text; verantwortlich = wer2; } };
    if (aktiv && !f.durchgefuehrt) {
      if (!fahrer) nimm("blockiert", "Es ist kein Fahrer eingetragen.");
      if (fahrerWeg) nimm("blockiert", `${wer(fahrer, "Die fahrende Person")} ist an diesem Tag abwesend, die Fahrt braucht einen anderen Fahrer.`);
      if (autoWeg) nimm("blockiert", "Das Fahrzeug gibt es im Fuhrpark nicht mehr.", "Fuhrpark");
      if (autoZu) nimm("blockiert", `${autoZu}.`, "Fuhrpark");
      if (scheinWeg) nimm("blockiert", `Der Führerschein von ${wer(fahrer, "der fahrenden Person")} läuft ${scheinWeg} ab.`, "Fuhrpark");
      if (autoZugleich) nimm("blockiert", `Das Fahrzeug ist zur selben Zeit für die Fahrt nach ${txt(autoZugleich.x.f.baustelle) || "einer anderen Baustelle"} am ${datumDe(autoZugleich.x.sp.tag)} vergeben.`);
      if (zuviel) nimm("blockiert", `${mehr(mit.length, "Mitfahrer", "Mitfahrer")} auf ${mehr(plaetze, "Platz", "Plätze")}.`);
      if (zuVielSitze) nimm("blockiert", `Das Fahrzeug hat neben dem Fahrer ${mehr(sitze, "Platz", "Plätze")}, eingetragen sind ${mehr(mit.length, "Mitfahrer", "Mitfahrer")}.`);
      if (doppelt.length) nimm("blockiert", `${namen(doppelt)} fährt am selben Tag schon zu einer anderen Baustelle mit.`);
      if (st === "Problem") nimm("blockiert", "Es ist ein Problem gemeldet und noch nicht gelöst.");
      if (mitWeg.length) nimm("offen", `${namen(mitWeg)} ${mitWeg.length === 1 ? "ist" : "sind"} an diesem Tag abwesend und ${mitWeg.length === 1 ? "fährt" : "fahren"} nicht mit.`);
      if (nichtImPlan.length) nimm("offen", `${namen(nichtImPlan)} ${nichtImPlan.length === 1 ? "ist" : "sind"} an diesem Tag nicht auf ${bs} eingeplant.`, "Einsatzleitung");
      if (st === "Änderung erforderlich") nimm("offen", "Die Bestätigung wurde zurückgenommen, die Fahrt muss angepasst werden.");
      if (st === "Vorschlag") nimm("offen", f.simulation ? "Der Vorschlag enthält Schichten, die noch nicht bestätigt sind." : "Der Vorschlag wartet auf die Entscheidung.", f.simulation ? "Einsatzleitung" : "Fahrgemeinschaft");
      if (scheinFehlt && !vorbei) nimm("offen", `Für ${wer(fahrer, "die fahrende Person")} ist kein Führerschein eingetragen, bitte prüfen.`, "Fuhrpark");
      if (autoUnklar && !vorbei) nimm("offen", `Das Fahrzeug steht am selben Tag auch für ${txt(autoUnklar.x.f.baustelle) || "eine andere Baustelle"}; ohne Abfahrt und Schichtende ist nicht klar, ob beides geht.`);
      if (vorbei && st === "Bestätigt") nimm("offen", "Die Fahrt ist vorbei, ob sie stattfand, ist nicht eingetragen.");
      if (warten.length && !da) nimm("offen", `Die Zusage fehlt noch von ${namen(warten)}.`, warten.length === 1 ? wer(warten[0], "Mitfahrer") : "Mitfahrer");
    } else if (st === "Abgelehnt") { zustand = "ohne"; grund = "Der Vorschlag wurde abgelehnt."; }
    if (!grund) grund = f.durchgefuehrt ? "Die Fahrt hat stattgefunden." : st === "Beendet" ? (vorbei || !tag ? "Die Fahrgemeinschaft ist beendet." : "Die Fahrgemeinschaft wurde aufgelöst, sie fährt nicht.") : art === "fahrt" ? "Fahrer und Plätze passen." : "Bestätigt, Fahrer und Plätze passen.";

    const nichtSo = fahrerWeg || scheinWeg || autoZugleich || autoZu || autoWeg || zuVielSitze || doppelt.length;   // une fahrt qui ne peut pas rouler ne se confirme pas
    const gesten = art === "vorschlag" ? geste(!f.simulation && !zuviel && !nichtSo && fahrer ? G.bestaetigen : null, G.ablehnen)
      : art === "fahrt" ? geste(zuviel ? G.aussteigen : null, plaetze != null && mit.length < plaetze && !vorbei ? G.einsteigen : null, G.fahrtAendern, mit.length && !zuviel ? G.aussteigen : null)
        : st === "Bestätigt" ? geste(f.durchgefuehrt ? G.dochNicht : da ? G.gefahren : null, ...(f.durchgefuehrt ? [] : [G.aendern, G.fahrer, G.melden]), G.aufheben)
          : st === "Problem" || st === "Änderung erforderlich" ? geste(G.fahrer, G.aktivieren, G.aendern)
            : st === "Abgelehnt" ? geste(G.ablehnungAufheben) : st === "Beendet" ? geste(G.aktivieren) : [];
    // la pièce : l'étape où en est le trajet ; bloqué, il y reste, devant sa porte
    const raum = f.durchgefuehrt || vorbei ? "gefahren" : st === "Beendet" ? "anpassen" : st === "Vorschlag" || st === "Abgelehnt" ? "vorschlag"
      : st === "Problem" || st === "Änderung erforderlich" ? "anpassen" : warten.length && !da ? "zusage" : "abfahrt";
    const h = S ? stundenSumme(leuteVon(f).flatMap((p) => schichtenVon(S, p.maId, (x) => x === t) || [])) : null;
    if (S && h == null) ohneStunden = true;
    const id = `${art === "fg" ? "fahrgemeinschaft" : art}:${txt(f.id)}`;
    imBild.set(txt(f.id), { id, tag: t, raum });
    objekte.push({ ...objekt({
      id, art: "fahrzeug", name: `${art === "vorschlag" ? "Vorschlag" : "Fahrt"} nach ${bs}${auto ? ` · ${txt(auto.kennzeichen)}` : privat ? " · Privatwagen" : ""}`,
      stufe: raum, zustand, grund, verantwortlich, frist: zustand === "ok" ? null : t, stunden: h,
      links: [bid && `baustelle:${bid}`, txt(f.fahrzeugId) && !privat && `fahrzeug:${txt(f.fahrzeugId)}`, ...leuteVon(f).map((p) => P.link(p.maId))],
      bedingungen: [
        bed("fahrer", fahrer ? `Fahrer: ${wer(fahrer, "eingetragen")}${fahrerWeg ? ", abwesend" : ""}` : "Fahrer fehlt", (!!fahrer && !fahrerWeg) || "blockiert"),
        mitWeg.length ? bed("abwesend", `Abwesend: ${namen(mitWeg)}`, false) : null,
        bed("fahrzeug", privat ? "Privatwagen" : autoZu || (autoWeg ? "Fahrzeug fehlt im Fuhrpark" : txt(f.fahrzeugId) ? "Fahrzeug nutzbar" : "Fahrzeug nicht eingetragen"), autoZu || autoWeg ? "blockiert" : privat || auto ? "ok" : txt(f.fahrzeugId) ? null : false),
        fahrer && FS && bed("schein", scheinWeg ? `Führerschein läuft ${scheinWeg} ab` : scheinFehlt ? "Führerschein nicht eingetragen" : txt(fahrer.maId) ? "Führerschein für die ganze Fahrt gültig" : "Führerschein des Fahrers", scheinWeg ? "blockiert" : scheinFehlt ? false : txt(fahrer.maId) ? "ok" : null),
        auto && bed("frei", autoZugleich ? "Fahrzeug zugleich anders vergeben" : autoUnklar ? "Zweite Fahrt am selben Tag, Uhrzeit fehlt" : "Fahrzeug nur für diese Fahrt vergeben", autoZugleich ? "blockiert" : !autoUnklar),
        bed("plaetze", plaetze == null ? "Plätze nicht eingetragen" : `Fahrer und ${mit.length} von ${plaetze} Mitfahrern${zuVielSitze && !zuviel ? `, Fahrzeug hat nur ${sitze}` : ""}`, plaetze == null ? null : !(zuviel || zuVielSitze) || "blockiert"),
        S && bid ? bed("plan", nichtImPlan.length ? `Nicht eingeplant: ${namen(nichtImPlan)}` : "Alle an diesem Tag eingeplant", !nichtImPlan.length) : bed("plan", "Einsatz an diesem Tag", null),
        bed("abfahrt", abfahrt ? `Abfahrt ${abfahrt} Uhr` : "Abfahrtszeit fehlt", !!abfahrt),
        bed("rueckfahrt", sp && sp.uhr ? `Rückfahrt ab ${sp.uhr} Uhr${sp.zurueck === t ? "" : ` am ${datumDe(sp.zurueck)}`}` : "Rückfahrt: Schichtende nicht eingetragen", sp && sp.uhr ? "ok" : null),
        bed("treffpunkt", treff ? "Treffpunkt eingetragen" : "Treffpunkt fehlt", treff),
        art === "fg" && st === "Bestätigt" && bed("zusagen", mit.length ? `${mit.length - warten.length} von ${mit.length} Zusagen` : "Keine Mitfahrer", !warten.length),
      ],
      geplant: `${datumDe(t)}: ${bs}, ${mehr(mit.length, "Mitfahrer", "Mitfahrer")}${abfahrt ? `, Abfahrt ${abfahrt} Uhr` : ""}.`,
      getan: f.durchgefuehrt ? "Als durchgeführt eingetragen." : st === "Bestätigt" ? "Bestätigt." : st === "Fahrt" ? "Fahrt eingetragen." : `Stand: ${st}.`,
      beweise: art === "fg" && mit.length ? `${mit.length - warten.length} von ${mit.length} Zusagen liegen vor.` : f.durchgefuehrt ? "Der Eintrag „durchgeführt“." : "Keine.",
      fehlt: zustand === "ok" ? "Nichts." : grund, gesten: P.team ? gesten : [],
    }), tag: t, plaetze: [
      { zustand: fahrerWeg ? "abwesend" : fahrer ? "fahrer" : "leer", name: wer(fahrer, null) },
      ...mit.map((m, i) => ({ zustand: abwesend(m) ? "abwesend" : plaetze != null && i >= plaetze ? "zuviel" : art === "fg" && kommt(m) ? "zugesagt" : "wartet", name: wer(m, null) })),
      ...Array.from({ length: Math.max(0, (plaetze || 0) - mit.length) }, () => ({ zustand: "frei", name: null })),
    ] });
  };
  for (const f of liste(FG)) zeile(f, "fg");
  for (const f of liste(VS)) zeile(f, "vorschlag");
  for (const f of liste(FT)) zeile(f, "fahrt");

  for (const p of liste(PR)) {
    const ziel = imBild.get(txt(p.fgId)), offen = txt(p.status) !== "geklaert", t = tagAus(p.ts || p.createdAt);
    if (!txt(p.id) || (!P.team && !ziel) || (!offen && !ziel) || (!ziel && !(g && (!t || t <= g.bis)))) continue;
    const typ = PROBLEM[txt(p.typ).replace(/^fahrgemeinschaft_/, "")] || PROBLEM.sonstiges;
    objekte.push({ ...objekt({
      id: `problem:${txt(p.id)}`, art: "nachricht", name: typ, stufe: offen || !ziel ? "anpassen" : ziel.raum, zustand: offen ? "offen" : "ok",
      grund: offen ? `Gemeldet${t ? ` am ${datumDe(t)}` : ""}, noch nicht geklärt.` : "Geklärt.", verantwortlich: "Fahrgemeinschaft", frist: offen && ziel ? ziel.tag : null,
      links: [ziel && ziel.id], bedingungen: [bed("geklaert", offen ? "Noch nicht geklärt" : "Geklärt", !offen)],
      geplant: "Jedes Problem wird vor der Fahrt geklärt.", getan: offen ? "Noch nichts." : `Geklärt${tagAus(p.geklaertAm) ? ` am ${datumDe(p.geklaertAm)}` : ""}.`, beweise: "Die Meldung.",
      fehlt: offen ? "Die Klärung." : "Nichts.", gesten: P.team ? geste(offen ? G.klaeren : G.wiederOffen) : [],
    }), tag: ziel ? ziel.tag : tage.includes(t) ? t : tage[0] });
  }

  // Qui est prévu sur une Baustelle sans être dans aucun trajet. La case « Auto » du Wochenplan dit qui vient avec une voiture : cette personne
  // n'attend aucune Fahrt. Les autres : rien ne dit comment elles viennent, et on nomme la voiture déjà prévue sur leur Schicht.
  // Une Schicht (un Kasten, un jour) = un objet : la même règle et le même compte que l'Einsatzleitung (fahrtRegel1223.js).
  const wege = Array.isArray(L.q.wege) ? new Map(L.q.wege.filter(istObj).map((w) => [txt(w.ma), w])) : null;
  const weit = (m, ort) => { const w = wege && wege.get(m); return w && !w.zu ? `, ${wegWort(w.wege, ort)}` : ""; };
  const fahrtVon = fahrtRegel({ fahrgemeinschaften: FG, fahrten: FT, autos: AU, plan: liste(S).map((s) => ({ ma: s.ma, datum: s.datum, baustelle: s.baustelleName || s.baustelle })) });
  const wagenVon = (ma, t) => { const z = liste(AZ).find((x) => txt(x.mitarbeiterId) === ma && tagAus(x.von) && tagAus(x.von) <= t && (!tagAus(x.bis) || t <= tagAus(x.bis))); return z ? fz.get(txt(z.fahrzeugId)) || null : null; };
  if (P.team && S && FG && FT && tage.length) for (const t of tage) {
    if (tag && t < tag) continue;
    const je = new Map();
    for (const s of S) if (tagAus(s.datum) === t && txt(s.ma) && s.abwesend !== true && (txt(s.baustelle) || txt(s.baustelleName))) { const k = `${txt(s.baustelle) || txt(s.baustelleName)}|${s.kasten == null ? "" : s.kasten}`; je.set(k, [...(je.get(k) || []), s]); }
    for (const sch of je.values()) {
      const bid = txt(sch[0].baustelle), wo = bid || txt(sch[0].baustelleName), mehrere = [...je.values()].filter((l) => (txt(l[0].baustelle) || txt(l[0].baustelleName)) === wo).length > 1, eigen = mehrere ? `:${sch[0].kasten}` : "";
      const alle = [...new Set(sch.map((s) => txt(s.ma)))], dort = { vorbei: schichtZeit({ datum: t, von: sch[0].von, bis: sch[0].bis, heute: tag, uhr: tag ? uhrVon(tag) : null }).vorbei, baustelle: sch[0].baustelleName || sch[0].baustelle }, fahrt = (m) => fahrtVon(m, t, dort), offen = alle.filter((m) => fahrt(m) !== "fahrt"), selbstFahrt = offen.filter((m) => fahrt(m) === "auto"), pruefen = offen.filter((m) => fahrt(m) === "pruefen"), ohne = offen.filter((m) => !fahrt(m));
      const name = `${txt(sch[0].baustelleName) || "Baustelle"}${mehrere && txt(sch[0].von) ? `, ${txt(sch[0].von)} Uhr` : ""}`, wer = (m) => P.name(m) || "eine Person", stunden = (l) => { const h = stundenSumme(sch.filter((s) => l.includes(txt(s.ma)))); if (h == null) ohneStunden = true; return h; };
      if (selbstFahrt.length) {
        const zeilen = selbstFahrt.map((m) => {
          const s = FS ? scheinVon.get(m) || null : null, bis = s ? tagAus(s.gueltigBis) : null, w = wagenVon(m, t), auto = w ? ` mit ${txt(w.kennzeichen) || "einem Fahrzeug"}` : "";
          const st = !FS ? null : !(s && s.eingetragen) ? false : bis && bis < t ? "blockiert" : "ok";
          return { m, st, b: bed(`ma-${m}`, `${wer(m)} fährt selbst${auto}${st === false ? ", Führerschein nicht eingetragen" : st === "blockiert" ? ", Führerschein abgelaufen" : ""}`, st) };
        });
        const weg = zeilen.filter((z) => z.st === "blockiert").map((z) => z.m), leer = zeilen.filter((z) => z.st === false).map((z) => z.m);
        objekte.push({ ...objekt({
          id: `selbstfahrt:${t}:${wo}${eigen}`, art: "fahrzeug", name: `${name}: ${selbstFahrt.length === 1 ? "1 Person fährt" : `${selbstFahrt.length} Personen fahren`} selbst`, stufe: "abfahrt", zustand: weg.length ? "blockiert" : leer.length ? "offen" : "ok",
          grund: weg.length ? `Der Führerschein von ${reihe(weg.map(wer))} ist an diesem Tag abgelaufen.` : leer.length ? `Für ${reihe(leer.map(wer))} ist kein Führerschein eingetragen, bitte prüfen.` : "Im Wochenplan mit Auto eingeplant.",
          verantwortlich: weg.length || leer.length ? "Fuhrpark" : "Fahrgemeinschaft", frist: weg.length || leer.length ? t : null, stunden: stunden(selbstFahrt), links: [bid && `baustelle:${bid}`, ...selbstFahrt.map(P.link)], bedingungen: zeilen.map((z) => z.b),
          geplant: `${mehr(selbstFahrt.length, "Auto", "Autos")} für ${name}.`, getan: "Im Wochenplan ist „Auto“ angekreuzt.", beweise: "Der Wochenplan.", fehlt: weg.length || leer.length ? "Ein gültiger Führerschein." : "Nichts.", gesten: geste(ohne.length ? G.anlegen : null),
        }), tag: t });
      }
      if (pruefen.length) {   // un trajet est écrit, mais pas pour cette Baustelle : ni réglé, ni « ohne Fahrt »
        const F = [...new Set(pruefen.flatMap((m) => fahrtVon.zuPruefen(m, t, dort)))], orte = [...new Set(F.map((f) => (txt(f.baustelle) ? `„${txt(f.baustelle)}“` : "keine Baustelle")))], hand = F.every((f) => FT.includes(f));
        objekte.push({ ...objekt({
          id: `fahrtpruefen:${t}:${wo}${eigen}`, art: "schicht", name: `${name}: ${mehr(pruefen.length, "Person", "Personen")}, Fahrt da, Baustelle prüfen`, stufe: "anpassen", zustand: "offen",
          grund: `In der Fahrt steht ${reihe(orte)}, im Wochenplan „${txt(sch[0].baustelleName) || wo}“.`,
          verantwortlich: "Fahrgemeinschaft", frist: t, stunden: stunden(pruefen), links: [bid && `baustelle:${bid}`, ...F.map((f) => (imBild.get(txt(f.id)) || {}).id), ...pruefen.map(P.link)], bedingungen: pruefen.map((m) => bed(`ma-${m}`, `${P.name(m) || "Person"}: Fahrt da, Baustelle prüfen`, false)),
          geplant: `${mehr(alle.length, "Person", "Personen")} auf ${name}.`, getan: `Eine Fahrt an diesem Tag ist eingetragen.`, beweise: "Der Wochenplan und die eingetragenen Fahrten.",
          fehlt: "Die Baustelle der Fahrt, wie sie im Wochenplan steht.", gesten: geste(hand ? G.fahrtAendern : F.some((f) => txt(f.status) === "Bestätigt") ? G.melden : null),
        }), tag: t });
      }
      if (!ohne.length) continue;
      const da = alle.filter((m) => liste(AU).some((a) => txt(a.ma) === m && tagAus(a.datum) === t));
      objekte.push({ ...objekt({
        id: `ohnefahrt:${t}:${wo}${eigen}`, art: "schicht", name: `${name}: ${mehr(ohne.length, "Person", "Personen")} ohne eingetragene Fahrt`, stufe: "bedarf", zustand: da.length ? "offen" : "ohne",
        grund: da.length ? `${reihe(da.map(wer))} ${da.length === 1 ? "fährt" : "fahren"} mit Auto zur selben Schicht, eine Mitfahrt ist nicht eingetragen.` : AU ? "Kein Auto eingeplant und keine Fahrt eingetragen. Ob sie anders anreisen, ist nicht eingetragen." : "Ob sie selbst anreisen, wurde nicht gelesen.",
        verantwortlich: "Fahrgemeinschaft", frist: t, stunden: stunden(ohne), links: [bid && `baustelle:${bid}`, ...ohne.map(P.link)], bedingungen: [...ohne.map((m) => bed(`ma-${m}`, `${P.name(m) || "Person"}: keine Fahrt eingetragen${weit(m, txt(sch[0].baustelleName) || wo)}`, null)), !wege && istObj(L.q.quellenAm) && bed("wege", "Entfernung zur Baustelle nicht gelesen", null)],
        geplant: `${mehr(alle.length, "Person", "Personen")} auf ${name}.`, getan: `${alle.length - offen.length} davon mit eingetragener Fahrt${AU ? `, ${selbstFahrt.length} mit eigenem Auto` : ""}.`, beweise: "Der Wochenplan und die eingetragenen Fahrten.",
        fehlt: `Die Fahrt von ${reihe(ohne.map((m) => P.name(m) || "einer Person"))}.`, gesten: geste(G.analyse, G.anlegen),
      }), tag: t });
    }
  }
  // l'écran entièrement vide : ce qu'on y saisit, et ce que cela change
  if (P.team && FG && VS && FTalle && !FG.length && !VS.length && !FTalle.length) objekte.push({ ...objekt({
    id: "erfassen:fahrten", art: "dokument", name: "Noch keine Fahrt eingetragen", stufe: "vorschlag", zustand: "ohne", grund: "In der App gibt es noch keine Fahrgemeinschaft und keinen Vorschlag.", verantwortlich: "Fahrgemeinschaft",
    bedingungen: [bed("vorschlag", "Mit „Vorschläge neu berechnen“ sucht die App, wer zusammen fahren kann. Dafür braucht sie die Adressen der Personen und Baustellen", null), bed("anlegen", "Mit „Fahrt anlegen“ trägst du Fahrer, Mitfahrer, Treffpunkt und Abfahrt selbst ein", null), bed("danach", "Danach steht jede Person mit Fahrt nicht mehr im Raum „Ohne Fahrt“, und du siehst, wer noch zusagen muss", null)],
    geplant: "Jede eingeplante Person kommt zur Baustelle.", getan: "Noch nichts.", beweise: "Kein Eintrag in der App.", fehlt: "Die erste Fahrt.", gesten: geste(G.analyse, G.anlegen),
  }), tag: tag && tage.includes(tag) ? tag : tage[0] || null });
  if (ohneStunden) L.fehlt("Ende der Schichten (Stunden)");
  const heutig = alt || lesenInnenFahrgemeinschaft(L.q, { profil, heute, kw, rechte, selbst });
  return gebaeude({ domaene: DOMAENE, frage: FRAGE, kw: g ? g.kw : null, objekte: mitBestand(ordnen(objekte), heutig, { raeume: RAEUME }), nichtGelesen: L.nichtGelesen }, { plan: PLAN, alt: heutig });
}

const EPOCHE = "2020-01-01";
const minuten = (v) => { const m = /^(\d{1,2}):(\d{2})/.exec(txt(v)); return m && +m[1] < 24 && +m[2] < 60 ? +m[1] * 60 + +m[2] : null; };
/** Les places de passagers d'un véhicule, conducteur non compris (fahrgemeinschaft/logic.js#sitzplaetze). */
export const sitzplaetze = (f) => (zahl(f && f.sitze) > 0 ? Math.floor(zahl(f.sitze)) : txt(f && f.typ) === "bus" ? 8 : 4);
function P0team(profil, selbst) { return personen(profil, selbst, []).team; }
function fahrerVon(f) {
  if (istObj(f.fahrer)) return txt(f.fahrer.maId) || txt(f.fahrer.name) ? f.fahrer : null;
  return txt(f.fahrerId) || txt(f.fahrerName) ? { maId: f.fahrerId, name: f.fahrerName } : null;
}
function leuteVon(f) { return [fahrerVon(f), ...liste(f.mitfahrer)].filter(istObj); }
