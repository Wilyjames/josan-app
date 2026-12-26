// JOSAN · Fragen des Katalogs : FAHRGEMEINSCHAFT (fg-f1 … fg-f9). Les calculs sont ceux de l'écran Fahrgemeinschaft (logic.js, menue.js).
// Jamais l'adresse privée d'une personne : le Treffpunkt eingetragen, sinon « nicht eingetragen ».
import { freiePlaetze, fgStatistik, fgImZeitraum, planEintraegeAm, fgAktualitaet } from "../../../../../modules/fahrgemeinschaft/logic.js";
import { fahrtenAm, anreiseAm } from "../../../../../modules/fahrgemeinschaft/fahrtenTag1225.js";
import { fahrtNachPlanaenderungListe } from "../../../../../modules/fahrgemeinschaft/menue.js";
import { fahrzeugNutzungssperre } from "../../../../../modules/fuhrpark/logic.js";
import { SITZE_STANDARD } from "../../../../../modules/fahrgemeinschaft/sitze.js";
import { weekEinsaetze, niemandVorOrt } from "../../../../woche.js";
import { satz, zahlWort, zeitraum, wochenIn, inZeit, istOrt, istPerson, tagWort, txt, liste, lebt, einmal, zahl, euro, plusTage, einTag, ding } from "../werkzeug.js";

const FG = { view: "fahrgemeinschaft" };
/** Sans jour dit : demain, comme la question du catalogue. */
const tagDer = (x) => (einTag(x) || plusTage(x.heute, 1));
const mehrere = (x) => x.f.zeit.genannt === "woche" || x.f.zeit.genannt === "spanne";
const tageDer = (x) => { if (!x.f.zeit.genannt && /#voll/.test(x.f.text)) return Array.from({ length: 7 }, (_, i) => plusTage(x.heute, i)); if (!mehrere(x)) return [tagDer(x)]; const z = zeitraum(x.f), t = []; for (let d = z.von; d <= z.bis; d = plusTage(d, 1)) if (d >= x.heute || z.bis < x.heute) t.push(d); return t; };
const wort = (x) => (!x.f.zeit.genannt && /#voll/.test(x.f.text) ? "In den nächsten 7 Tagen" : mehrere(x) ? zeitraum(x.f).wort : tagWort(tagDer(x)));
/** Beide Register, jedes Auto einmal (fahrtenTag1225.js : dieselbe Regel wie der Schirm und Smart). */
const STUNDE = ["null", "ein", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwölf"];
/** « Welche Fahrten starten vor sechs? », « nach 7 Uhr » → { vor, um: "06:00" } oder null. « vor zwei Tagen » ist keine Uhrzeit. */
export function uhrGrenze(roh) {
  const m = /(?:^|[^\p{L}])(vor|nach|ab)\s+(\d{1,2}(?:[:.]\d{2})?|ein|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|elf|zwölf)(\s+uhr)?(?=\s*(?:los|weg|ab|starten|fahren)?\s*[?.!]*$)/iu.exec(txt(roh)); if (!m) return null;
  const [h, min] = /^\d/.test(m[2]) ? m[2].split(/[:.]/) : [STUNDE.indexOf(m[2].toLowerCase()), "00"]; return +h > 24 ? null : { vor: m[1].toLowerCase() === "vor", um: `${String(+h).padStart(2, "0")}:${min || "00"}` };
}
export const fahrten = (x, tag) => fahrtenAm(x.q.fahrtListe.gemeinschaften, x.q.fahrtListe.hand, tag, x.heute);
const autoVon = (x, f) => liste(f.mitfahrer).length ? `, dabei: ${liste(f.mitfahrer).map((m) => txt(m.name)).join(", ")}` : ", allein";
/** Was an dieser Fahrt nicht stimmt, mit derselben Regel wie die Karte im Schirm (fgAktualitaet) : der Plan des Tages und das Fahrzeug. Ohne gelesenen Plan kein Wort dazu. */
export function probleme(x, f) {
  const g = f.fgId && x.q.fahrtListe.gemeinschaften.find((e) => e && e.id === f.fgId), plan = g ? planEintraegeAm(x.weeks, g.datum) : null; if (!g || !plan || !plan.length || g.datum < x.heute) return [];
  return einmal(fgAktualitaet(g, { eintraege: plan, fahrzeuge: x.q.fuhrpark ? liste(x.q.fuhrpark.fahrzeuge) : [], sperreFn: fahrzeugNutzungssperre }).map((p) => txt(p.text).split(" — ")[0]));
}
const problemText = (x, f) => { const p = probleme(x, f); return p.length ? `. Problem: ${p.join(", ")}` : ""; };
/** « Wie viele Leute sitzen im Auto von X? » : der Fahrer zählt mit ; X kann auch Mitfahrer sein. */
export function leuteImAuto(x) {
  if (!x.f.person) return { gemessen: true, rueckfrage: true, kopf: "In wessen Auto?", zeilen: [] };
  const tage = mehrere(x) ? tageDer(x) : [einTag(x) || x.heute], F = (t) => fahrten(x, t).filter((f) => istPerson(x, f.fahrerName, f.fahrerId) || liste(f.mitfahrer).some((m) => istPerson(x, m.name, m.maId))); let l = tage.flatMap(F), wann = mehrere(x) ? zeitraum(x.f).wort : tagWort(tage[0]);
  if (!l.length && !x.f.zeit.genannt) for (let i = 1; i <= 14 && !l.length; i += 1) { const t = plusTage(x.heute, i); l = F(t); if (l.length) wann = tagWort(t); }
  if (!l.length) return satz(`${wann}: Es ist keine Fahrt eingetragen für ${x.f.person}.`, [], { ziel: FG });
  const n = (f) => liste(f.mitfahrer).length + (txt(f.fahrerName) ? 1 : 0), zeile = (f) => ({ text: `${mehrere(x) ? `${tagWort(f.datum)}: ` : ""}${zahlWort(n(f), "Person", "Personen")} nach ${txt(f.baustelle) || txt(f.zielOrt)}, Fahrer: ${txt(f.fahrerName) || "offen"}${autoVon(x, f)}`, ziel: FG });
  return satz(l.length === 1 ? `${wann}: ${zahlWort(n(l[0]), "Person sitzt", "Personen sitzen")} im Auto ${istPerson(x, l[0].fahrerName, l[0].fahrerId) ? `von ${x.f.person}` : `mit ${x.f.person}`}, der Fahrer zählt mit.` : `${wann}: ${x.f.person} hat ${l.length} Fahrten.`, l.map(zeile), { ziel: FG });
}

/** « Wie viele Plätze sind am Montag im XX-UE 100 frei? » : nur dieses Auto, nach seinen Fahrten ; ohne Fahrt sagt Wily das, er rechnet keine leeren Sitze aus. */
export function platzImWagen(x) {
  const F = x.q.fuhrpark ? liste(x.q.fuhrpark.fahrzeuge).filter(lebt) : [], eng = (s) => txt(s).toLowerCase().replace(/[^\p{L}\d]/gu, ""), roh = eng(x.f.roh), w = F.filter((f) => eng(f.kennzeichen).length > 4 && roh.includes(eng(f.kennzeichen))); if (w.length !== 1) return null;
  const name = txt(w[0].kennzeichen), l = tageDer(x).flatMap((t) => fahrten(x, t)).filter((f) => f.fahrzeugId && f.fahrzeugId === w[0].id);
  if (!l.length) return satz(`${wort(x)}: Mit ${name} ist keine Fahrt eingetragen.`, [], { ziel: FG, grenze: "Freie Plätze zähle ich nur bei einer eingetragenen Fahrt." });
  const platz = (f) => (f.plaetze == null || f.plaetze === "" ? "die Plätze sind nicht eingetragen" : freiePlaetze(f) > 0 ? zahlWort(freiePlaetze(f), "Platz ist frei", "Plätze sind frei") : "kein Platz ist frei");
  return satz(l.length === 1 ? `${wort(x)}: Im ${name} ${platz(l[0]).replace(/^(.*?) (ist|sind) (.*)$/u, "$2 $1 $3")}.` : `${wort(x)}: ${name} hat ${l.length} Fahrten.`, l.map((f) => ({ text: `${mehrere(x) ? `${tagWort(f.datum)}: ` : ""}${txt(f.fahrerName) || "Fahrer offen"} nach ${txt(f.baustelle) || txt(f.zielOrt)}${l.length > 1 ? `, ${platz(f)}` : ""}${autoVon(x, f)}`, ziel: FG })), { ziel: FG });
}

export const FAHRT = {
  "fg-f1": {
    titel: "Fahrten", quelle: "Fahrgemeinschaften (bestätigte und eingetragene Fahrten)", braucht: ["fahrtListe"], gern: ["fuhrpark"],
    leser(x) {
      const grenzZeit = uhrGrenze(x.f.roh);
      const l = tageDer(x).flatMap((t) => fahrten(x, t)).filter((f) => istOrt(x, f.baustelle) && (istPerson(x, f.fahrerName, f.fahrerId) || liste(f.mitfahrer).some((m) => istPerson(x, m.name, m.maId)))).filter((f) => !/^allein/.test(x.f.text) || !liste(f.mitfahrer).length).filter((f) => !grenzZeit || (txt(f.abfahrtZeit) && (grenzZeit.vor ? txt(f.abfahrtZeit).padStart(5, "0") < grenzZeit.um : txt(f.abfahrtZeit).padStart(5, "0") >= grenzZeit.um))).sort((a, b) => txt(a.datum).localeCompare(txt(b.datum)) || txt(a.abfahrtZeit).localeCompare(txt(b.abfahrtZeit)));
      if (/^allein/.test(x.f.text)) return satz(`${wort(x)}: ${l.length ? zahlWort(l.length, "Person fährt", "Personen fahren") : "Niemand fährt"} ohne Mitfahrer.`, l.map((f) => ({ text: `${txt(f.fahrerName) || "Fahrer offen"} nach ${txt(f.baustelle) || txt(f.zielOrt)}`, ziel: FG })), { ziel: FG, grenze: "Gezählt sind eingetragene Fahrten." });
      if (/^ohnefahrer/.test(x.f.text)) { const o = l.filter((f) => !txt(f.fahrerName)); return satz(!l.length ? `${wort(x)}: Es ist keine Fahrt eingetragen.` : o.length ? `${wort(x)}: ${zahlWort(o.length, "Fahrt hat", "Fahrten haben")} keinen Fahrer.` : `${wort(x)}: Jede der ${zahlWort(l.length, "Fahrt", "Fahrten")} hat einen Fahrer.`, o.map((f) => ({ text: `${tagWort(f.datum)}: nach ${txt(f.baustelle) || txt(f.zielOrt)}${autoVon(x, f)}`, ziel: FG })), { ziel: FG, grenze: "Gezählt sind eingetragene Fahrten." }); }   // « Gibt es morgen Fahrten ohne Fahrer? »
      if (!l.length && x.f.person && !x.f.zeit.genannt) for (let i = 0; i < 14; i++) { const t = plusTage(x.heute, i), f = fahrten(x, t).find((g) => istOrt(x, g.baustelle) && (istPerson(x, g.fahrerName, g.fahrerId) || liste(g.mitfahrer).some((m) => istPerson(x, m.name, m.maId)))); if (f) { const selbst = istPerson(x, f.fahrerName, f.fahrerId); return satz(`${tagWort(t)}: ${x.f.person} ${selbst ? "fährt selbst" : `fährt mit ${txt(f.fahrerName) || "einem offenen Fahrer"}`} nach ${txt(f.baustelle) || txt(f.zielOrt)}${txt(f.abfahrtZeit) ? `, Abfahrt ${txt(f.abfahrtZeit)} Uhr` : ""}.`, [{ text: `Treffpunkt: ${txt(f.abfahrtOrt) || "nicht eingetragen"}`, ziel: FG }, ...(selbst ? [{ text: liste(f.mitfahrer).length ? `Dabei: ${liste(f.mitfahrer).map((m) => txt(m.name)).join(", ")}` : "Niemand fährt mit", ziel: FG }] : [])], { ziel: FG }); } }   // ohne Tag : die nächste Fahrt dieser Person
      if (!l.length && !x.f.person && x.f.baustelle && !x.f.zeit.genannt) {   // ohne Tag : die nächste Fahrt zu dieser Baustelle
        for (let i = 0; i < 14; i++) { const t = plusTage(x.heute, i), F = fahrten(x, t).filter((g) => istOrt(x, g.baustelle)); if (F.length) return satz(`Die nächste Fahrt nach ${x.f.baustelle} ist am ${tagWort(t)}${txt(F[0].abfahrtZeit) ? `, Abfahrt ${txt(F[0].abfahrtZeit)} Uhr` : ", noch ohne Abfahrtszeit"}.`, F.map((f) => ({ text: `${txt(f.fahrerName) || "Fahrer offen"}, ${txt(f.abfahrtOrt) ? `von ${txt(f.abfahrtOrt)}` : "Einstieg nicht eingetragen"}${autoVon(x, f)}${problemText(x, f)}`, ziel: FG })), { ziel: FG }); }
        return satz(`In den nächsten 14 Tagen ist keine Fahrt nach ${x.f.baustelle} eingetragen.`, [], { ziel: FG });
      }
      if (!l.length && grenzZeit) return satz(`${wort(x)}: Keine Fahrt startet ${grenzZeit.vor ? "vor" : "ab"} ${grenzZeit.um} Uhr.`, [], { ziel: FG });
      if (!l.length) return satz(`${wort(x)}: Es ist keine Fahrt eingetragen${x.f.person ? ` für ${x.f.person}` : ""}.`, [], { ziel: FG });
      const mehr = mehrere(x);
      if (x.f.person && l.length === 1) {   // « Wann muss X morgen los? », « Wer holt X ab? » : la phrase d'abord
        const f = l[0], selbst = istPerson(x, f.fahrerName, f.fahrerId), um = txt(f.abfahrtZeit) ? `um ${txt(f.abfahrtZeit)} Uhr` : "ohne eingetragene Uhrzeit";
        return satz(`${tagWort(f.datum)}: ${x.f.person} fährt ${um}${selbst ? "" : ` mit ${txt(f.fahrerName) || "einem offenen Fahrer"}`} nach ${txt(f.baustelle) || txt(f.zielOrt)}.`,
          [{ text: `Treffpunkt: ${txt(f.abfahrtOrt) || "nicht eingetragen"}`, ziel: FG }, ...(selbst ? [{ text: `Im Auto${autoVon(x, f)}`.replace("Auto, dabei", "Auto dabei").replace("Auto, allein", "Auto: niemand sonst"), ziel: FG }] : []), ...probleme(x, f).map((p) => ({ text: `Problem: ${p}`, ziel: FG }))], { ziel: FG });
      }
      if (/treffpunkt|treffen wir|einstieg/iu.test(txt(x.f.roh)) && !x.f.person) {   // S2 25.12 : « Wo ist der Treffpunkt am Montag? » : der Ort zuerst
        const O = new Map(); for (const f of l) { const k = txt(f.abfahrtOrt) || ""; O.set(k, [...(O.get(k) || []), f]); } const um = (f) => (txt(f.abfahrtZeit) ? `${txt(f.abfahrtZeit)} Uhr` : "ohne Uhrzeit"), eins = O.size === 1 && !O.has(""), zeiten = einmal(l.map(um));
        return satz(eins ? `${wort(x)}: Treffpunkt ist ${[...O.keys()][0]}, ${zeiten.length === 1 ? `Abfahrt ${zeiten[0]}` : `Abfahrt ${zeiten.sort().join(" und ")}`}${l.length > 1 ? `, für alle ${l.length} Fahrten` : ""}.` : `${wort(x)}: Es gibt ${O.size} Treffpunkte.`, l.map((f) => ({ text: `${txt(f.fahrerName) || "Fahrer offen"} nach ${txt(f.baustelle) || txt(f.zielOrt)}: ${eins ? um(f) : `${txt(f.abfahrtOrt) || "kein Treffpunkt eingetragen"}, ${um(f)}`}${autoVon(x, f)}`, ziel: FG })), { ziel: FG });
      }
      const mitProblem = l.filter((f) => probleme(x, f).length).length;
      return satz(`${wort(x)}: ${zahlWort(l.length, "Fahrt ist", "Fahrten sind")} eingetragen${mitProblem ? `, ${l.length === 1 ? "sie hat" : mitProblem === 1 ? "eine hat" : `${mitProblem} haben`} ein Problem` : ""}.`,
        l.map((f) => ({ text: `${mehr ? `${tagWort(f.datum)}: ` : ""}${txt(f.fahrerName) || "Fahrer offen"} fährt nach ${txt(f.baustelle) || txt(f.zielOrt)}, Abfahrt ${txt(f.abfahrtZeit) ? `${txt(f.abfahrtZeit)} Uhr` : "ohne Uhrzeit"}, ${txt(f.abfahrtOrt) ? `von ${txt(f.abfahrtOrt)}` : "Einstieg nicht eingetragen"}${autoVon(x, f)}${problemText(x, f)}`, ziel: FG })), { ziel: FG });
    },
  },
  "fg-f2": {
    titel: "Ohne Platz im Auto", quelle: "Wochenplan und Fahrgemeinschaften", braucht: ["plan", "fahrtListe"],
    leser(x) {
      const tage = tageDer(x), aus = [];
      let geplant = 0, selbst = 0;
      for (const t of tage) {
        const F = fahrten(x, t);
        for (const e of anreiseAm(x.weeks, F, t) || []) {
          if (!istOrt(x, e.baustelle) || !istPerson(x, e.name, e.maId)) continue;
          geplant += 1; if (e.fahrt === "auto") selbst += 1; if (e.fahrt) continue;
          aus.push({ t, e, da: F.some((f) => txt(f.baustelle).toLowerCase() === txt(e.baustelle).toLowerCase()) });
        }
      }
      const grenze = "Wer selbst fährt und das nicht eingetragen hat, steht hier auch.";
      const eigene = x.f.person && !aus.length ? tage.flatMap((t) => fahrten(x, t)).filter((f) => istPerson(x, f.fahrerName, f.fahrerId) || liste(f.mitfahrer).some((m) => istPerson(x, m.name, m.maId))) : [];
      if (eigene.length) return satz(`${wort(x)}: ${x.f.person} hat einen Platz.`, eigene.map((f) => ({ text: `${istPerson(x, f.fahrerName, f.fahrerId) ? "Fährt selbst" : `Mit ${txt(f.fahrerName) || "offenem Fahrer"}`} nach ${txt(f.baustelle) || txt(f.zielOrt)}, Abfahrt ${txt(f.abfahrtZeit) ? `${txt(f.abfahrtZeit)} Uhr` : "ohne Uhrzeit"}, Treffpunkt ${txt(f.abfahrtOrt) || "nicht eingetragen"}`, ziel: FG })), { ziel: FG });
      if (!geplant) return satz(`${wort(x)}: ${x.f.person ? `${x.f.person} ist nicht eingeplant` : "Es ist niemand eingeplant"}.`, [], { ziel: FG });
      if (!aus.length) return satz(x.f.person ? `${wort(x)}: ${x.f.person} kommt mit dem eigenen Auto, so steht es im Wochenplan.` : `${wort(x)}: Alle eingeplanten Personen haben einen Platz${selbst ? " oder kommen mit dem eigenen Auto" : ""}.`, [], { ziel: FG });
      const stellen = new Set(aus.map((a) => `${a.t}|${txt(a.e.baustelle).toLowerCase()}`));   // mehrere Tage oder Baustellen : das Register füllt nur vorhandene Autos, der alte Knopf stellt neue zusammen
      return satz(`${wort(x)}: ${zahlWort(einmal(aus.map((a) => a.e.name)).length, "Person hat", "Personen haben")} noch keinen Platz im Auto.`,
        aus.map((a) => ({ text: `${tage.length > 1 ? `${tagWort(a.t)}, ` : ""}${a.e.name}: ${a.e.baustelle}${a.da ? ", dorthin fährt schon ein Auto" : ", dorthin ist keine Fahrt eingetragen"}`, ziel: FG, ...(x.f.person || !txt(a.e.baustelle) || stellen.size !== 1 ? {} : ding(`ohnefahrt:${a.t}:${txt(a.e.baustelle)}`, txt(a.e.baustelle))) })), { ziel: FG, grenze });   // die Tür setzt alle dieser Baustelle in die Autos : nicht, wenn nur nach einer Person gefragt ist
    },
  },
  "fg-f3": {
    titel: "Fahrt nach Planänderung", quelle: "Wochenplan und Fahrgemeinschaften (Abgleich)", braucht: ["plan", "fahrtListe"],
    leser(x) {
      const z = x.f.zeit.genannt ? zeitraum(x.f) : { von: x.heute, bis: "9999-12-31", wort: "Ab heute" };
      const W = wochenIn(x, z), L = W.map((w) => fahrtNachPlanaenderungListe({ week: w, einsaetze: weekEinsaetze(w), fahrgemeinschaften: x.q.fahrtListe.gemeinschaften }));
      if (L.some((l) => l === undefined)) return { gemessen: true, leer: true, kopf: "Fahrt nach Planänderung: Das lässt sich nicht sicher sagen.", zeilen: [], grenze: "Im Wochenplan fehlt ein Datum, deshalb kann ich nicht sicher vergleichen.", ziel: FG };
      const l = L.flat().filter((f) => inZeit(f.tag, z) && istOrt(x, f.baustelle)).sort((a, b) => a.tag.localeCompare(b.tag));
      if (!l.length) return satz(`${z.wort}: Keine Fahrt ist wegen einer Planänderung zu prüfen.`, [], { ziel: FG });
      return satz(`${z.wort}: ${zahlWort(l.length, "Fahrt ist", "Fahrten sind")} nach einer Planänderung zu prüfen.`,
        l.map((f) => ({ text: `${tagWort(f.tag)}, ${f.baustelle}: nicht mehr eingeplant ${f.weg.join(", ")}${f.stand === "fahrer_weg" ? " (Fahrer)" : ""}${f.ohnePlatz.length ? `, ohne Platz ${f.ohnePlatz.join(", ")}` : ""}`, ziel: FG })), { ziel: FG });
    },
  },
  "fg-f4": {
    titel: "Gesparte Kilometer", quelle: "Fahrgemeinschaften (bestätigte Fahrten der Woche)", braucht: ["fahrtListe"],
    leser(x) {
      const z = zeitraum(x.f), art = x.f.zeit.genannt === "tag" ? "tag" : "woche";
      const alle = x.f.zeit.genannt === "monat" ? x.q.fahrtListe.gemeinschaften.filter((f) => f && inZeit(f.datum, z)) : fgImZeitraum(x.q.fahrtListe.gemeinschaften, z.von, art);
      const l = alle.filter((f) => istOrt(x, f.baustelle)), s = fgStatistik(l, [], x.q.fahrtListe.regeln);
      const zaehlt = l.filter((f) => ["Bestätigt", "Beendet"].includes(f.status)), ohne = zaehlt.filter((f) => f.kmErsparnis == null).length;
      if (!zaehlt.length) return satz(`${z.wort}: Es gibt keine bestätigte Fahrgemeinschaft, also keine gesparten Kilometer.`, [], { ziel: FG });
      if (ohne === zaehlt.length) return satz(`${z.wort}: Die Kilometer sind bei keiner Fahrgemeinschaft eingetragen.`, [], { ziel: FG });
      const km = (n) => `${zahl(n, Number.isInteger(n) ? 0 : 1)} km`;
      return satz(`${z.wort}: Die Fahrgemeinschaften sparen ${km(s.geschaetzt.km)}, davon ${km(s.bestaetigtReal.km)} schon gefahren.`,
        [{ text: `Kraftstoff: ${zahl(s.geschaetzt.liter, 1)} Liter, ${euro(s.geschaetzt.betrag)}`, ziel: FG }, ...Object.entries(s.jeBaustelle).map(([b, v]) => ({ text: `${b}: ${km(v.kmErsparnis)}, ${zahlWort(v.bestaetigt, "Fahrt", "Fahrten")}`, ziel: FG }))],
        { ziel: FG, grenze: ohne ? `Bei ${zahlWort(ohne, "Fahrgemeinschaft", "Fahrgemeinschaften")} fehlen die Kilometer. Geschätzte Werte.` : "Geschätzte Werte aus Entfernung und Verbrauch." });
    },
  },
  "fg-f5": {   // S2 26.12 : « ist im Auto von Enno noch Platz » : nur sein Auto
    titel: "Freie Plätze im Auto", quelle: "Fahrgemeinschaften (Plätze und Mitfahrer)", ansicht: "fahrgemeinschaft", braucht: ["fahrtListe"], gern: ["fuhrpark"],
    leser(x) {
      const wagen = platzImWagen(x); if (wagen) return wagen;
      const l = tageDer(x).flatMap((t) => fahrten(x, t)).filter((f) => istOrt(x, f.baustelle) && (!x.f.person || istPerson(x, f.fahrerName, f.fahrerId) || liste(f.mitfahrer).some((m) => istPerson(x, m.name, m.maId)))).map((f) => ({ f, frei: f.plaetze == null || f.plaetze === "" ? null : freiePlaetze(f) })), mehr = x.f.zeit.genannt === "woche";
      if (!l.length && x.f.person && !x.f.zeit.genannt) for (let i = 0; i < 14; i++) { const t = plusTage(x.heute, i), f = fahrten(x, t).find((g) => istPerson(x, g.fahrerName, g.fahrerId) || liste(g.mitfahrer).some((m) => istPerson(x, m.name, m.maId))); if (!f) continue; const n = f.plaetze == null || f.plaetze === "" ? null : freiePlaetze(f); return satz(`${tagWort(t)}, Auto ${istPerson(x, f.fahrerName, f.fahrerId) ? "von" : "mit"} ${x.f.person}: ${n == null ? "Die Plätze sind nicht eingetragen" : n > 0 ? `${zahlWort(n, "Platz ist", "Plätze sind")} noch frei` : "Das Auto ist voll"}.`, [{ text: `Nach ${txt(f.baustelle) || txt(f.zielOrt)}, es ist die nächste eingetragene Fahrt`, ziel: FG }], { ziel: FG }); }   // S2 26.12 : ohne Tag gilt die nächste Fahrt
      if (!l.length) return satz(x.f.person ? `${wort(x)}: Für ${x.f.person} ist keine Fahrt eingetragen.` : `${wort(x)}: Es ist keine Fahrt eingetragen.`, [], { ziel: FG });
      const da = l.filter((e) => e.frei > 0), offen = l.filter((e) => e.frei == null).length, n = da.reduce((s, e) => s + e.frei, 0);
      if (/^voll\b|#voll/.test(x.f.text) && offen < l.length) { const zu = l.filter((e) => e.frei != null && e.frei < 0); return satz(`${wort(x)}: ${zu.length ? zahlWort(zu.length, "Auto ist", "Autos sind") : "Kein Auto ist"} überfüllt.`, zu.map(({ f, frei }) => ({ text: `${txt(f.fahrerName) || "Fahrer offen"} nach ${txt(f.baustelle) || txt(f.zielOrt)}: ${zahlWort(-frei, "Person", "Personen")} zu viel`, ziel: FG })), { ziel: FG, grenze: offen ? `Bei ${zahlWort(offen, "Fahrt", "Fahrten")} sind die Plätze nicht eingetragen.` : `Geprüft: ${zahlWort(l.length, "Fahrt", "Fahrten")}.` }); }   // « Welches Auto ist überfüllt? »
      if (/^besetzt\b/.test(x.f.text) && offen < l.length) { const zu = l.filter((e) => e.frei != null && e.frei <= 0); return satz(`${wort(x)}: ${zu.length ? zahlWort(zu.length, "Auto ist", "Autos sind") : "Kein Auto ist"} voll.`, (zu.length ? zu : l).map(({ f, frei }) => ({ text: `${mehr ? `${tagWort(f.datum)}: ` : ""}${txt(f.fahrerName) || "Fahrer offen"} nach ${txt(f.baustelle) || txt(f.zielOrt)}: ${frei == null ? "Plätze nicht eingetragen" : frei > 0 ? zahlWort(frei, "Platz frei", "Plätze frei") : "voll"}`, ziel: FG })), { ziel: FG, ...(offen ? { grenze: `Bei ${zahlWort(offen, "Fahrt", "Fahrten")} sind die Plätze nicht eingetragen.` } : {}) }); }
      if (offen === l.length) return { gemessen: true, leer: true, kopf: `${wort(x)}: Bei keiner Fahrt sind die Plätze eingetragen.`, zeilen: [], grenze: "Deshalb nenne ich keine freien Plätze.", ziel: FG };
      return satz(`${wort(x)}${x.f.person ? `, Auto ${l.some((e) => istPerson(x, e.f.fahrerName, e.f.fahrerId)) ? "von" : "mit"} ${x.f.person}` : ""}: ${n ? `${zahlWort(n, "Platz ist", "Plätze sind")} noch frei, in ${zahlWort(da.length, "Auto", "Autos")}` : "Alle Autos sind voll"}.`,
        l.sort((a, b) => (b.frei ?? -1) - (a.frei ?? -1)).map(({ f, frei }) => ({ text: `${mehr ? `${tagWort(f.datum)}: ` : ""}${txt(f.fahrerName) || "Fahrer offen"} nach ${txt(f.baustelle) || txt(f.zielOrt)}: ${frei == null ? "Plätze nicht eingetragen" : frei ? zahlWort(frei, "Platz frei", "Plätze frei") : "voll"}`, ziel: FG })),
        { ziel: FG, ...(offen ? { grenze: `Bei ${zahlWort(offen, "Fahrt", "Fahrten")} sind die Plätze nicht eingetragen.` } : {}) });
    },
  },
  "fg-f6": {
    titel: "Fahrten ohne Bestätigung", quelle: "Fahrgemeinschaften (Stand jeder Fahrt)", ansicht: "fahrgemeinschaft", braucht: ["fahrtListe"],
    leser(x) {
      const z = x.f.zeit.genannt ? zeitraum(x.f) : { von: x.heute, bis: "9999-12-31", wort: "Ab heute" };
      const l = x.q.fahrtListe.gemeinschaften.filter((f) => f && ["Vorschlag", "Änderung erforderlich", "Problem"].includes(f.status) && inZeit(f.datum, z) && istOrt(x, f.baustelle)).sort((a, b) => txt(a.datum).localeCompare(txt(b.datum)));
      return satz(l.length ? `${z.wort}: ${zahlWort(l.length, "Fahrt ist", "Fahrten sind")} noch nicht bestätigt.` : `${z.wort}: Keine eingetragene Fahrt wartet auf eine Bestätigung.`,
        l.map((f) => ({ text: `${tagWort(f.datum)}: ${txt(f.fahrer && f.fahrer.name) || "Fahrer offen"} nach ${txt(f.baustelle)} (${f.status})`, ziel: FG })), { ziel: FG });
    },
  },
  "fg-f7": {
    titel: "Abgelehnte Fahrten", quelle: "Fahrgemeinschaften (Stand jeder Fahrt)", ansicht: "fahrgemeinschaft", braucht: ["fahrtListe"],
    leser(x) {
      const z = x.f.zeit.genannt ? zeitraum(x.f) : { von: x.heute, bis: "9999-12-31", wort: "Ab heute" }, l = x.q.fahrtListe.gemeinschaften.filter((f) => f && ["Abgelehnt", "Problem"].includes(f.status) && inZeit(f.datum, z) && istOrt(x, f.baustelle)).sort((a, b) => txt(a.datum).localeCompare(txt(b.datum)));
      return satz(`${z.wort}: ${l.length ? zahlWort(l.length, "Fahrt fällt aus oder hat ein Problem", "Fahrten fallen aus oder haben ein Problem") : "Keine Fahrt ist als ausgefallen eingetragen"}.`, l.map((f) => ({ text: `${tagWort(f.datum)}: ${txt(f.fahrer && f.fahrer.name) || "Fahrer offen"} nach ${txt(f.baustelle)} (${f.status})`, ziel: FG })), { ziel: FG });
    },
  },
  "fg-f8": {
    titel: "Wer am meisten fährt", quelle: "Fahrgemeinschaften (bestätigte und eingetragene Fahrten)", ansicht: "fahrgemeinschaft", braucht: ["fahrtListe"],
    leser(x) {
      if (/#zahl/.test(x.f.text)) {   // A5 25.12 : « Wie oft ist Joris selbst gefahren und wie oft mitgefahren? »
        const z = zeitraum(x.f, "monat"), F = []; if (!x.f.person) return { gemessen: true, rueckfrage: true, kopf: "Von welcher Person?", zeilen: [] }; for (let t = z.von, n = 0; t <= z.bis && n < 400; t = plusTage(t, 1), n++) for (const f of fahrten(x, t)) if (istOrt(x, f.baustelle)) F.push({ f, t });
        const selbst = F.filter(({ f }) => istPerson(x, f.fahrerName, f.fahrerId)), mit = F.filter(({ f }) => liste(f.mitfahrer).some((m) => istPerson(x, m.name, m.maId))), zeile = (wie) => ({ f, t }) => ({ text: `${tagWort(t)}: ${wie} nach ${txt(f.baustelle) || txt(f.zielOrt)}${wie === "mitgefahren" && txt(f.fahrerName) ? `, Fahrer ${txt(f.fahrerName)}` : ""}`, ziel: FG });
        return satz(selbst.length || mit.length ? `${x.f.person}, ${z.wort}: ${selbst.length} Mal selbst gefahren, ${mit.length} Mal mitgefahren.` : `${x.f.person}, ${z.wort}: Es ist keine Fahrt eingetragen, weder als Fahrer noch als Mitfahrer.`, [...selbst.map(zeile("gefahren")), ...mit.map(zeile("mitgefahren"))], { ziel: FG, max: 20, grenze: "Gezählt sind eingetragene Fahrten, geplante zählen mit." });
      }
      const z = zeitraum(x.f, "monat"), je = new Map(); for (let t = z.von, n = 0; t <= z.bis && n < 40; t = plusTage(t, 1), n++) for (const f of fahrten(x, t)) if (istOrt(x, f.baustelle) && txt(f.fahrerName)) je.set(txt(f.fahrerName), (je.get(txt(f.fahrerName)) || 0) + 1);
      const r = [...je].sort((a, b) => (x.f.wenig ? a[1] - b[1] : b[1] - a[1]) || a[0].localeCompare(b[0])); if (!r.length) return satz(`${z.wort}: Es ist keine Fahrt eingetragen.`, [], { ziel: FG });
      const oben = r.filter((e) => e[1] === r[0][1]).map((e) => e[0]);
      return satz(`${z.wort}: Am ${x.f.wenig ? "wenigsten" : "meisten"} ${oben.length > 1 ? "fahren" : "fährt"} ${oben.length > 3 ? `${oben.length} Personen` : oben.join(" und ")}, ${oben.length > 1 ? "je " : ""}${zahlWort(r[0][1], "Fahrt", "Fahrten")}.`, r.map(([n, m]) => ({ text: `${n}: ${zahlWort(m, "Fahrt", "Fahrten")}`, ziel: FG })), { ziel: FG, max: 20, grenze: "Gezählt sind eingetragene Fahrten, nicht Kilometer." });
    },
  },
  "fg-f9": {   // Plätze wie im Fuhrpark gerechnet (SITZE_STANDARD), der Fahrer zählt dazu
    titel: "Passen alle in ein Auto", quelle: "Wochenplan (eingeplante Personen je Baustelle)", ansicht: "fahrgemeinschaft", braucht: ["plan"], gern: ["fuhrpark"], gernNur: { fuhrpark: ["chefin", "master", "fuhrpark"] },
    leser(x) {
      const W = x.f.zeit.genannt === "woche" ? zeitraum(x.f) : null; if (W) {   // « in KW 1 » : je Tag die nötigen Fahrzeuge, der engste Tag zählt
        const T = []; for (let d = W.von; d <= W.bis; d = plusTage(d, 1)) { const m = new Map(); for (const e of planEintraegeAm(x.weeks, d) || []) if (!niemandVorOrt(e.status) && istOrt(x, e.baustelle)) { const k = txt(e.baustelle) || "ohne Baustelle"; if (!m.has(k)) m.set(k, new Set()); m.get(k).add(txt(e.maId) || txt(e.name)); } if (m.size) T.push({ d, n: [...m.values()].reduce((s, p) => s + Math.ceil(p.size / (SITZE_STANDARD.auto + 1)), 0), orte: m.size }); }
        if (!T.length) return satz(`${W.wort}: Es ist niemand eingeplant.`, [], { ziel: FG }); const viel = Math.max(...T.map((e) => e.n)), da = x.q.fuhrpark ? liste(x.q.fuhrpark.fahrzeuge).filter(lebt).length : 0;
        return satz(`${W.wort}: An einem Tag braucht ihr höchstens ${zahlWort(viel, "Auto", "Autos")}.${da ? ` Eingetragen sind ${zahlWort(da, "Fahrzeug", "Fahrzeuge")}.` : ""}`, T.map((e) => ({ text: `${tagWort(e.d)}: ${zahlWort(e.n, "Auto", "Autos")} für ${zahlWort(e.orte, "Baustelle", "Baustellen")}`, ziel: FG })), { ziel: FG, grenze: `Gerechnet mit ${SITZE_STANDARD.auto + 1} Plätzen im Auto, der Fahrer zählt mit.` });
      }
      const t = tagDer(x), je = new Map(), auto = SITZE_STANDARD.auto + 1, bus = SITZE_STANDARD.bus + 1; for (const e of planEintraegeAm(x.weeks, t) || []) if (!niemandVorOrt(e.status) && istOrt(x, e.baustelle)) { const k = txt(e.baustelle) || "ohne Baustelle"; if (!je.has(k)) je.set(k, new Set()); je.get(k).add(txt(e.maId) || txt(e.name)); }
      const r = [...je].map(([k, s]) => ({ k, n: s.size })).sort((a, b) => b.n - a.n || a.k.localeCompare(b.k)); if (!r.length) return satz(`${tagWort(t)}: Es ist niemand eingeplant.`, [], { ziel: FG });
      const wie = (n) => (n <= auto ? "passt in ein Auto" : n <= bus ? "braucht einen Bus oder zwei Autos" : `braucht mindestens ${Math.ceil(n / bus)} Busse`), gross = r.filter((e) => e.n > auto);
      return satz(r.length === 1 ? `${tagWort(t)}, ${r[0].k}: ${zahlWort(r[0].n, "Person", "Personen")}, das ${wie(r[0].n)}.` : `${tagWort(t)}: ${gross.length ? `Bei ${zahlWort(gross.length, "Baustelle", "Baustellen")} reicht ein Auto nicht` : "Bei jeder Baustelle passen alle in ein Auto"}.`, r.length === 1 ? [] : r.map((e) => ({ text: `${e.k}: ${zahlWort(e.n, "Person", "Personen")}, ${wie(e.n)}`, ziel: FG })), { ziel: FG, grenze: `Gerechnet mit ${auto} Plätzen im Auto und ${bus} im Bus, mit Fahrer. Wo die Personen einsteigen, ist nicht geprüft.` });
    },
  },
};
