// ============================================================
//  PLANSPIEL · PLAN 1222 · SIMKERN — LA CRISE RÉELLE, POUR LA GESCHÄFTSFÜHRUNG (PRÉCISIONS DU CHEF n° 5 ; concept V2 ch. 9 ; PUR).
//  « Krise durchspielen » (konzeptKriseModell1221.js) rejoue la nuit la plus tendue ; ici c'est la crise qui arrive : les mêmes trois
//  cases, sur les événements posés, avec le moteur unique. État → temps qui reste → trois plans comparés → actions → ce qui est fait.
//    KRISE = { gelesen, grund, schreibt:false, satz, alarm, lage, fristen[], naechste: FRIST|null, plaene[3], empfohlen: key|null, ohneHandeln: { minuten, text }, nichtGelesen, ergebnis }
//    FRIST = { schichtId, baustelle, wann, restMinuten, restText, stufe: "laeuft"|"heute"|"zeit", minutenOffen, profil }     triées : la plus proche d'abord
//    PLAN  = { key:"bester"|"sicher"|"einfach", titel, fehlt, grund?, option?, vergleich?: { gerettet, sicher, offen, personen, schritte, vonHand } }
//  kriseVerfolgen(plan|option, standSpaeter) → { zeilen: [{ id, text, stand:"erledigt"|"offen"|"anders"|"nicht_gelesen" }], erledigt, gesamt, satz }
//  Aucun coût : le moteur n'en lit pas. Aucun nom de personne dans un texte.
// ============================================================
import { rechnen } from "./index.js";
import { liste, txt, gleich } from "./lesen.js";
import { stundenText, satzRein } from "./worte.js";
import { zelleLesen } from "./nachspielen.js";
import { ART } from "../hand/_vertrag.js";

export const PLAENE = Object.freeze({ bester: "Rettet die meisten Stunden", sicher: "Hat die meisten sicheren Stunden", einfach: "Braucht die wenigsten Schritte" });
/** « noch 5 Std. 20 Min. », « noch 2 Tage 3 Std. » : du temps d'horloge, pas des heures de travail. */
export function restText(min) {
  if (min <= 0) return "hat schon begonnen";
  const t = Math.floor(min / 1440), h = Math.floor((min % 1440) / 60), m = min % 60;
  return `noch ${[t ? `${t} ${t === 1 ? "Tag" : "Tage"}` : "", h ? `${h} Std.` : "", !t && m ? `${m} Min.` : ""].filter(Boolean).join(" ")}`;
}
const personenVon = (o) => new Set(o.schritte.map((s) => s.personId).filter(Boolean)).size;
const muehe = (o) => o.aktionen.length + o.handarbeit.length;
const vergleich = (o) => ({ gerettet: o.stunden.gerettet, sicher: o.stunden.sicher, offen: o.stunden.offen, personen: personenVon(o), schritte: muehe(o), vonHand: o.handarbeit.length });

/** Trois plans DIFFÉRENTS ; une case sans plan propre le dit, elle n'est jamais remplie par une copie. */
export function dreiPlaene(optionen) {
  const da = new Set(), nimm = (l) => l.find((o) => !da.has(o.id)) || null;
  const o = liste(optionen), bester = o[0] || null; if (bester) da.add(bester.id);
  // « sûr » et « simple » ne se disent que si c'est vrai face au premier plan
  const sicher = bester && nimm([...o].filter((x) => x.minutenSicher > bester.minutenSicher).sort((a, b) => b.minutenSicher - a.minutenSicher)); if (sicher) da.add(sicher.id);
  const einfach = bester && nimm([...o].filter((x) => muehe(x) < muehe(bester)).sort((a, b) => muehe(a) - muehe(b) || b.minutenGerettet - a.minutenGerettet)); if (einfach) da.add(einfach.id);
  const kein = !bester ? "Kein Plan rettet eine Stunde." : null;
  return [["bester", bester, kein], ["sicher", sicher, kein || "Der erste Plan ist schon der sicherste."], ["einfach", einfach, kein || "Der erste Plan ist schon der einfachste."]]
    .map(([key, option, grund]) => (option ? { key, titel: PLAENE[key], fehlt: false, option, vergleich: vergleich(option) } : { key, titel: PLAENE[key], fehlt: true, grund }));
}

export function kriseRechnen(eingang, ereignisse, opt = {}) {
  const r = rechnen(eingang, ereignisse, { ...opt, anzahl: Math.max(6, opt.anzahl || 0) });
  if (!r.gelesen) return { gelesen: false, grund: r.grund, schreibt: false, satz: r.grund, alarm: null, lage: null, fristen: [], naechste: null, plaene: [], empfohlen: null, ohneHandeln: null, nichtGelesen: r.nichtGelesen, ergebnis: r };
  const jetzt = r.gerechnetFuer.jetzt;
  const fristen = r.schichten.filter((s) => s.danach === "offen" && s.segment.bis > jetzt).map((s) => {
    const rest = s.segment.von - jetzt;
    return { schichtId: s.schichtId, baustelle: s.baustelle, wann: s.wann, restMinuten: Math.max(0, rest), restText: restText(rest), stufe: rest <= 0 ? "laeuft" : rest <= 1440 ? "heute" : "zeit", minutenOffen: s.minutenOffen,
      gruende: s.gruende.map((g) => g.text), profil: s.glied >= 5 ? "lnb" : s.gruende.some((g) => g.bedingung === "unterkunft") ? "unterkunft" : s.gruende.some((g) => g.bedingung === "fahrzeug") ? "fuhrpark" : "einsatzleiter" };
  }).sort((a, b) => a.restMinuten - b.restMinuten || (a.schichtId < b.schichtId ? -1 : 1));
  const plaene = dreiPlaene(r.optionen), naechste = fristen[0] || null, offen = fristen.reduce((n, f) => n + f.minutenOffen, 0);
  const satz = !fristen.length ? (r.summe.minuten > 0 ? `${stundenText(r.summe.minuten)} fehlen, aber keine kommende Schicht ist neu zu besetzen.` : "Keine Schicht ist in Gefahr.")
    : `${fristen.length} ${fristen.length === 1 ? "Schicht ist" : "Schichten sind"} in Gefahr, zusammen ${stundenText(offen)}. Die nächste: „${naechste.baustelle}“, ${naechste.restText}.`;
  return { gelesen: true, grund: null, schreibt: false, satz: satzRein(satz), alarm: r.alarm, lage: r.lage, fristen, naechste, plaene, empfohlen: r.optionen.length ? "bester" : null,
    ohneHandeln: { minuten: r.summe.minuten, text: r.summe.minuten > 0 ? `Ohne Handeln gehen ${stundenText(r.summe.minuten)} verloren.` : "Ohne Handeln geht keine Stunde verloren." }, nichtGelesen: r.nichtGelesen, ergebnis: r };
}

const WORT = { [ART.ersatz]: "Ersatz im Wochenplan", [ART.fahrzeug]: "Fahrzeug zuordnen", [ART.belegen]: "Bett belegen", [ART.mitfahren]: "Mitfahrt eintragen", [ART.planSenden]: "Plan senden", [ART.lnAnfordern]: "Leistungsnachweis anfordern" };
/** Ce qui est vraiment fait, relu dans l'état de l'app. Ce que l'état ne range pas (envoi, demande) : « nicht gelesen », jamais « erledigt ». */
export function kriseVerfolgen(plan, standSpaeter, { heute = null } = {}) {
  const o = plan && plan.option ? plan.option : plan, s = standSpaeter || {};
  const zeilen = liste(o && o.aktionen).map((a) => {
    const w = a.werte || {}, z = (stand) => ({ id: a.id, art: a.art, text: `${WORT[a.art] || "Schritt"}${a.objekt && a.objekt.name ? `: ${a.objekt.name}` : ""}`, stand });
    if (a.art === ART.ersatz) { const n = zelleLesen(s, w); return z(n == null ? (Array.isArray(s.weeks) ? "anders" : "nicht_gelesen") : gleich(n, w.ersatz) ? "erledigt" : gleich(n, w.abwesender) ? "offen" : "anders"); }
    if (a.art === ART.fahrzeug) { if (!s.fuhrpark) return z("nicht_gelesen"); const zu = liste(s.fuhrpark.zuordnungen).filter((x) => String(x.fahrzeugId) === String(w.fahrzeugId) && (!x.bis || !heute || txt(x.bis).slice(0, 10) >= heute)); return z(zu.some((x) => String(x.mitarbeiterId) === String(w.mitarbeiterId)) ? "erledigt" : "offen"); }
    if (a.art === ART.belegen) { if (!Array.isArray(s.unterkuenfte)) return z("nicht_gelesen"); const u = s.unterkuenfte.find((x) => String(x.id) === String(w.unterkunftId)); return z(u && liste(u.belegungen).some((b) => String(b.maId) === String(w.maId) && txt(b.von) <= w.von && (!b.bis || txt(b.bis) >= w.bis)) ? "erledigt" : "offen"); }
    return z("nicht_gelesen");
  });
  const erledigt = zeilen.filter((x) => x.stand === "erledigt").length, stumm = zeilen.filter((x) => x.stand === "nicht_gelesen").length;
  return { zeilen, erledigt, gesamt: zeilen.length, satz: !zeilen.length ? "Dieser Plan hat keinen Schritt in der App." : `${erledigt} von ${zeilen.length} Schritten erledigt${stumm ? `, ${stumm} hier nicht lesbar` : ""}.` };
}
