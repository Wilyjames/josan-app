// ============================================================
//  PLANSPIEL 1222 · ville-chiffres — LA FIABILITÉ DE LA SOURCE (concept V2 6.2, 13.3). PUR.
//  Les six états et la conséquence permise : v2/zeit/zeitachse.js#quelleBewerten et v2/zeit/audit13.js#schluesseNachQuellen.
//  Les deux axes d'une valeur (nature, fraîcheur) : v2/modell/achsen62.js#qualifizieren. Ce fichier nomme les sources de chaque gare.
// ============================================================
import { quelleBewerten } from "../../../../v2/zeit/zeitachse.js";
import { schluesseNachQuellen } from "../../../../v2/zeit/audit13.js";
import { qualifizieren, STANDARD_FRISCHE } from "../../../../v2/modell/achsen62.js";
import { minuten } from "../stunde/_vertrag.js";
import { minuteVon } from "./zeit.js";

export const Q = Object.freeze({ plan: "Wochenplan", best: "Bestätigungen", durch: "Durchführung", ln: "Leistungsnachweise", ist: "Freigabe der Zeiten", lv: "LV-Tracker", faelle: "Offene Fälle" });
const BRAUCHT = { 1: ["plan"], 2: ["plan"], 3: ["plan", "best"], 4: ["plan", "durch"], 5: ["plan", "durch", "ln"], 6: ["ist"], 7: ["lv"] };
const SICHT = { [Q.plan]: "weeks", [Q.ln]: "lnState", [Q.ist]: "istState" };   // les parties datées de plan1222/quellen (fix:planspiel_quellen_halten_1222)

/**
 * @param quellenListe  app.quellenStand() : l'état daté de plan1222/quellen, ou null (clé AUS)
 * @param widerspruch   widersprueche(...) : les Schichten dont deux sources disent le contraire
 */
export function quellenBewerten({ stand, daten = null, quellenListe = null, widerspruch = [] }, jetzt) {
  const um = minuteVon(stand.gelesenAm), da = (x) => !!x && typeof x === "object";
  const leit = Array.isArray(quellenListe) ? quellenListe.find((x) => x.quelle === "leitstand") : null, teil = (name) => (leit && Array.isArray(leit.teile) ? leit.teile.find((t) => t.teil === SICHT[name]) : null);
  const g = (nr) => stand.glieder[nr - 1], gez = stand.schichten.filter((s) => s.gezaehlt), sum = (l) => l.reduce((n, s) => n + minuten(s.stunden), 0);
  // la part couverte : les Schichten comptées dont l'étape a une réponse (oui ou non), en minutes
  const deckung = (nr) => { const l = gez.filter((s) => s.stufen[nr - 1] !== "nein" && s.stufen[nr - 1] != null); return { von: sum(l), mit: sum(l.filter((s) => s.stufen[nr] === "ja" || s.stufen[nr] === "nein")) }; };
  const roh = [
    { name: Q.plan, gelesen: !!(daten && Array.isArray(daten.weeks)), zeilen: stand.schichten.length },
    { name: Q.best, gelesen: g(3).messung.ist != null },
    { name: Q.durch, gelesen: !!(daten && daten.wahr && da(daten.wahr.durch)) || g(4).messung.ist != null && !g(4).messung.geschaetzt, deckung: deckung(4), widerspruch: widerspruch.length > 0 },
    { name: Q.ln, gelesen: !!(daten && da(daten.lnState)), deckung: deckung(5) },
    { name: Q.ist, gelesen: g(6).messung.ist != null },
    { name: Q.lv, gelesen: g(7).messung.ist != null },
    { name: Q.faelle, gelesen: !stand.bedingungen.every((b) => b.messung.ist == null), um: minuteVon((stand.bedingungen.find((b) => b.messung.istZeit) || { messung: {} }).messung.istZeit) },
  ];
  return roh.map((q) => {
    const t = teil(q.name), gehalten = t && t.zustand === "gehalten", am = gehalten ? minuteVon(t.gelesenAm) : q.um || um;
    const verboten = !!(leit && leit.zustand === "kein_recht");
    const voll = q.deckung ? q.deckung.von === 0 || q.deckung.mit === q.deckung.von : true;
    const b = quelleBewerten({ name: q.name, erlaubt: verboten ? false : undefined, gelesen: q.gelesen, zeilen: q.zeilen, vollstaendig: voll, widerspruch: q.widerspruch, stand: am, maxAlter: STANDARD_FRISCHE.veraltetMin }, jetzt);
    return { ...b, um: b.zustand === "nicht erlaubt" ? null : am, deckung: b.zustand === "nicht erlaubt" ? null : q.deckung || null, roh: { name: q.name, erlaubt: verboten ? false : undefined, gelesen: q.gelesen, vollstaendig: voll, widerspruch: q.widerspruch, stand: am, maxAlter: STANDARD_FRISCHE.veraltetMin } };
  });
}

/** Une gare : ses deux axes, et ce que ses sources permettent de conclure. */
export function gliedVertrauen(stand, nr, quellen, jetzt) {
  const g = stand.glieder[nr - 1], m = g.messung, namen = BRAUCHT[nr].map((k) => Q[k]), eigene = quellen.filter((q) => namen.includes(q.name));
  const art = m.ist == null ? "nicht_gemessen" : m.geschaetzt ? "geschaetzt" : stand.fenster && stand.fenster.vorschau && nr > 1 ? "prognose" : "gemessen";
  const q = qualifizieren({ wert: m.ist, einheit: "Std.", art, quelle: m.istQuelle, stand: m.istZeit, umfang: stand.fenster && stand.fenster.text, ...(m.geschaetzt ? { methode: "Beobachter", intervall: g.schaetzung && g.schaetzung.von != null ? { unten: g.schaetzung.von, oben: g.schaetzung.bis } : null } : {}) },
    { gelesenAm: minuteVon(m.istZeit), widerspruch: eigene.some((x) => x.zustand === "widerspruch") }, jetzt);
  const [schluss] = schluesseNachQuellen([{ id: `g${nr}`, text: `„${g.label}“`, braucht: namen.map((quelle, i) => ({ quelle, fest: i === namen.length - 1 })) }], quellen.map((x) => x.roh), jetzt);
  return { art, frische: q.frische, frischeText: q.frischeText, schluss, quellen: eigene };
}
export const ART_WORT = Object.freeze({ gemessen: "gemessen", geschaetzt: "geschätzt", prognose: "vorhergesagt", nicht_gemessen: "unbekannt" });
