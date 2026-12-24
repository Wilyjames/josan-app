// ============================================================
//  PLANSPIEL · C2-PS-KONZEPT-KRISE P3 (compte 2, 21.12.2026) — LE MODÈLE PUR du « jumeau inversé et de la résilience »
//  (concept V2 ch. 8) dans le lieu « Der Zwilling » (zw.tuerme : « vergleicht mit dem Ziel »). Aucun moteur neuf :
//   8.1 Ziel suchen      → v2/ansicht/inverse/reelWelt.js#zielEcht (le mandat : feste Zusagen + la nuit la plus tendue
//                          comme Störung, gardée ou retirée par la personne) ;
//   8.2 Reihenfolge      → le même appel avec `rang: true` (v2/ziel/abwaegungRang.js#rangReihenfolge : ordre ① … ⑥) ;
//   8.3 Fragilität       → v2/resilienz/fragilitaet.js#einzelpunkte sur la lecture réelle de la semaine
//                          (v2/ansicht/szenarienEcht/modell.js#wocheLesen) : chaque personne retirée à son tour, les Schichten
//                          qui tombent sans repli ; noms selon la règle des noms (personenDerWoche) ;
//   8.4 Fristen          → v2/ansicht/fristen/fristenEcht.js#fristenEchtLesen (les échéances lues, la plus proche d'abord) ;
//   8.5 Strategie        → reelWelt.js#strategieReal, 30 ou 90 jours, montants pour la Geschäftsführung seulement.
//  Sur une COPIE (aucun moteur ne rend rien à l'app). Une source absente → « nicht gelesen ». Aucun montant inventé.
//  PUR : `heute` et les lectures sont passés ; aucune écriture.
// ============================================================
import { zielEcht, strategieReal, datumText } from "../../v2/ansicht/inverse/reelWelt.js";
import { wocheLesen, personenDerWoche, mitJahr, doppelt } from "../../v2/ansicht/szenarienEcht/modell.js";
import { einzelpunkte } from "../../v2/resilienz/fragilitaet.js";
import { werteEchtAn } from "../lesen/werteEcht1222.js";

export const NICHT_GELESEN = "nicht gelesen";
export const BAND = "Nur durchgespielt: nichts wird geändert, gebucht oder gesendet.";
/** L'ordre 8.2, dit à l'écran (le texte des critères de v2/ziel/abwaegungRang.js). */
export const REIHENFOLGE = Object.freeze([
  "Pflichten und geltende Rechte",
  "Feste Zusagen halten",
  "Möglichst viel neuer Dienst, der wirklich trägt",
  "Reserve erhalten und die nächste Störung aushalten",
  "Bekannte Mehrkosten, dann unbekannte Kosten",
  "Möglichst wenige Änderungen und offene Abhängigkeiten",
]);
export const MAX_PERSONEN = 40;
const ZUSTAND_WORT = Object.freeze({ bereit: "bereit", zu_bestaetigen: "zu bestätigen", nicht_moeglich: "nicht möglich" });
const liste = (v) => (Array.isArray(v) ? v : []);
const txt = (v) => (v == null ? "" : String(v)).trim();
/** Le texte du moteur sans « 0 € » trompeur quand des prix manquent (« 0 € bekannt · 3 Betrag nicht gemessen »). */
export const ohneNullEuro = (t) => txt(t).replace(/0(?:,00)?\s*€\s*bekannt\s*·\s*(\d+)\s*Betr(?:ag|äge)\s*nicht gemessen/g, (_, n) => `nicht gemessen (${n} ${n === "1" ? "Betrag" : "Beträge"} ohne Preis)`);
const kostenText = (t) => { const k = txt(t); const m = /^0(?:,00)?\s*€\s*bekannt\s*·\s*(\d+)\s*Betr/.exec(k); return !k ? "nicht gemessen" : m ? `nicht gemessen (${m[1]} ${m[1] === "1" ? "Betrag" : "Beträge"} ohne Preis)` : k; };

/** 8.1 + 8.2 : le mandat et les variantes classées. → { gelesen:false, grund } | { gelesen, mandat, varianten[], satz, hinweise, nichtGelesen } */
export function zielSuchen(stand, { heute, mitStoerung = true, rolle = null, ziel = zielEcht } = {}) {
  let z;
  try { z = ziel(stand, { heute, mitStoerung, rolle, rang: true }); } catch { return { gelesen: false, grund: `${NICHT_GELESEN}: die Suche konnte nicht rechnen.` }; }
  if (!z || !z.gelesen) return { gelesen: false, grund: (z && z.grund) || NICHT_GELESEN };
  const n = z.nacht || {};
  return {
    gelesen: true,
    mandat: [
      "Ziel: die Woche mit allen festen Zusagen halten.",
      n.angespannt ? `Robustheit: die engste Nacht (${n.angespannt.datum}) muss eine Absage aushalten${mitStoerung ? "" : " — von dir herausgenommen"}.` : "Robustheit: keine Nachtschicht, keine Störung vorzuschlagen.",
      // JUMEAU-1, 24.12. (N8) : la phrase suit la lecture. Le registre des Qualifikationen est lu (fix:krise_reserve_echt_1222) : il est le levier ; sinon elle le dit.
      liste(z.quellenFehlen).includes("Qualifikationen") ? "Hebel: nur Personen, die die Funktion im Plan schon tragen (Qualifikationen nicht gelesen)." : "Hebel: Personen, die frei und nicht abwesend sind und die Funktion laut Qualifikationsregister oder Plan tragen.",
      z.betraegeVerborgen ? "Beträge: nur für die Geschäftsführung sichtbar." : "Beträge: sichtbar, soweit ein Preis gelesen ist.",
    ],
    stoerungMoeglich: !!n.stoerung, mitStoerung: mitStoerung && !!n.stoerung,
    varianten: liste(z.varianten).map((v, i) => ({ platz: v.platz || i + 1, key: v.key, titel: v.titel, zustand: ZUSTAND_WORT[v.zustand] || NICHT_GELESEN,
      stunden: txt(v.stunden) || NICHT_GELESEN, kosten: kostenText(v.kosten), haelt: z.vorschlagAktiv ? v.widersteht === true : null })),
    satz: ohneNullEuro(z.satz), hinweise: liste(z.hinweise).map(ohneNullEuro).filter(Boolean),
    nichtGelesen: [...liste(z.quellenFehlen), ...liste(z.wochen && z.wochen.fehlt).map((d) => `Woche ab ${datumText(d)}`)],
  };
}

/** 8.3 : les points uniques de rupture de la semaine lue. → { gelesen:false, grund } | { gelesen, zeilen[], geprueft, baustellen[] } */
export function fragilitaet(stand, { heute, profil = null, selbst = null, rechnen = einzelpunkte, woche = wocheLesen, echt = werteEchtAn } = {}) {
  let w;
  try { w = woche(stand, { heute, profil, selbst }); } catch { w = null; }
  if (!w || !w.gelesen) return { gelesen: false, grund: `${NICHT_GELESEN}: der Wochenplan ist nicht geladen.` };
  const e = w.l.a.eingabe;
  const personen = personenDerWoche(w).slice(0, MAX_PERSONEN);
  if (!personen.length) return { gelesen: true, zeilen: [], geprueft: 0, baustellen: [], text: "Niemand ist diese Woche eingeteilt: nichts zu prüfen." };
  const bedarf = new Map(liste(e.bedarfe).map((b) => [b.engagementId, b]));
  //  fix:planspiel_werte_echt_1222 AN (recette 60, D10) : les affectations de la semaine d'avant, lues sans leur besoin, ne partent plus
  //  comme Schichten au moteur (il levait) ; elles restent « occupées » (repos), comme dans « Jemand fällt aus ». AUS : l'appel d'hier.
  const plan = echt() ? { zuteilungen: liste(e.zuteilungen).filter((x) => x && bedarf.has(x.engagementId)), belegt: liste(e.zuteilungen).filter((x) => x && !bedarf.has(x.engagementId)) } : { zuteilungen: e.zuteilungen };
  let r;
  try { r = rechnen({ bedarfe: e.bedarfe, ressourcen: e.ressourcen, quellen: e.quellen }, plan, { kritisch: personen.map((p) => p.schluessel) }); }
  catch {   // le moteur refuse un plan qui porte déjà une double affectation : on le DIT, avec les personnes (règle des noms), rien n'est calculé à sa place
    let d; try { d = doppelt(w); } catch { d = []; }
    return { gelesen: true, zeilen: [], geprueft: personen.length, baustellen: [], doppelt: d,
      text: d.length ? `Im Plan ist jemand doppelt eingeteilt (${d.join("; ")}). Erst wenn das geklärt ist, kann die Prüfung rechnen. Nichts wird angenommen.` : "Für diesen Plan kann die Prüfung nicht rechnen. Nichts wird angenommen." };
  }
  const name = new Map(personen.map((p) => [p.schluessel, p.name]));
  const zeilen = liste(r.zeilen).filter((z) => z.einzelpunkt).map((z) => {
    const schichten = z.faellt.map((id) => bedarf.get(id)).filter(Boolean);
    return { wer: name.get(z.ressourceId) || "eine Person", anzahl: z.faellt.length, mehrere: z.mehrere,
      wo: [...new Set(schichten.map((s) => txt(s.baustelle) || "Baustelle ohne Namen"))].sort((a, b) => a.localeCompare(b, "de")),
      wann: schichten.map((s) => (s.segment ? mitJahr(s.segment) : NICHT_GELESEN)).slice(0, 3) };
  });
  const baustellen = [...new Set(zeilen.flatMap((z) => z.wo))].sort((a, b) => a.localeCompare(b, "de"));
  return { gelesen: true, zeilen, geprueft: personen.length, baustellen,
    text: zeilen.length ? `${zeilen.length} von ${personen.length} Personen sind ein Einzelpunkt: fehlt eine davon, fällt mindestens eine Schicht ohne Ersatz.` : `Keine der ${personen.length} Personen ist ein Einzelpunkt: für jede gibt es Ersatz im Plan.` };
}

/** 8.4 : les échéances lues (la plus proche d'abord). `lesen` = fristenEchtLesen. */
export function fristen(lesen) {
  let b;
  try { b = lesen(); } catch { b = null; }
  if (!b || !b.gelesen) return { gelesen: false, grund: (b && b.grund) || NICHT_GELESEN, zeilen: [] };
  return { gelesen: true, zeilen: liste(b.zeilen).slice(0, 8).map((z) => ({ text: `${z.art} · ${z.quelle}`, frist: z.fristText, rest: z.rest, schwere: z.schwereText })),
    mehr: Math.max(0, liste(b.zeilen).length - 8), verborgen: b.verborgen || 0, ohneFrist: b.ohneFrist || 0 };
}

/** 8.5 : la stratégie 30 / 90 jours (Geschäftsführung). */
export function strategie(stand, { heute, horizontTage = 30, rolle = null, rechnen = strategieReal } = {}) {
  let s;
  try { s = rechnen(stand, { heute, horizontTage, rolle }); } catch { return { gelesen: false, grund: `${NICHT_GELESEN}: die Strategie konnte nicht rechnen.` }; }
  if (!s || !s.gelesen) return { gelesen: false, grund: (s && s.grund) || NICHT_GELESEN };
  const e = s.ergebnis || {};
  return { gelesen: true, funktion: s.funktion || NICHT_GELESEN, basis: txt(e.basisText) || NICHT_GELESEN,
    optionen: liste(e.optionen).map((o) => ({ id: o.id, label: o.label, ab: datumText(o.verfuegbarAb), mehr: txt(o.text).split(" mehr")[0], kosten: o.kosten && o.kosten.betrag != null ? o.kosten.text : "nicht gemessen", annahmen: liste(o.annahmen) })),
    nichtGelesen: [...liste(s.nichtGelesen), ...liste(s.wochen && s.wochen.fehlt).map((d) => `Woche ab ${datumText(d)}`)] };
}
