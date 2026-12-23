// ============================================================
//  PLANSPIEL · C2-PS-KONZEPT-KRISE P1 (21.12.2026) — LE MODÈLE PUR de la section « Krise durchspielen » (concept V2 ch. 9).
//  Aucun moteur neuf : la chaîne existante du Vergleich réel, appelée telle quelle —
//    v2/ansicht/inverse/reelWelt.js#zielEcht (appStand → realZustand → la nuit la plus tendue → zielSuche : référence,
//    sparsam, robust ; montants : betraegeFuer, chefin et master seulement) ;
//    v2/ziel/lesen/realZustand.js (sans juge) pour NOMMER les Baustellen de cette nuit (marques de la ville).
//  9.1 état de départ  = la nuit la plus tendue de la semaine lue (Schichten, fonctions, postes ouverts, réserve) ;
//  9.2 ce que comprend le moteur = pour chaque fonction : Bedarf, offen, Reserve, Spielraum ; le goulot ;
//  9.3 trois plans      = les trois variantes du moteur (titre, état, heures possibles, coûts lus ou « nicht gemessen ») ;
//  9.4 épreuve          = la perturbation proposée (« la Verstärkung de cette nuit sagt ab ») : quel plan la tient.
//  Sur une COPIE : zielEcht ne rend rien à l'app (`schreibt: false`). Une source absente → « nicht gelesen ». Aucun montant
//  inventé : le texte des coûts est celui du moteur (« nicht gemessen » quand aucun prix n'est lu).
//  PUR : aucune horloge (`heute` est passé), aucune lecture hors arguments, aucune écriture.
// ============================================================
import { zielEcht, datumText } from "../../v2/ansicht/inverse/reelWelt.js";
import { realZustand } from "../../v2/ziel/lesen/realZustand.js";
import { TAGE_STANDARD } from "../../v2/ziel/angespannt.js";
import { TITEL } from "../../v2/ziel/varianten.js";
import { plusTage, ueberlappt } from "../../v2/kern/index.js";
import { FUNKTIONS_KATALOG } from "../../../lib/funktionen.js";

export const NICHT_GELESEN = "nicht gelesen";
/** Le métier écrit en toutes lettres : « 275 » ne dit rien à personne. Un code inconnu reste tel quel. */
export const berufName = (c) => (FUNKTIONS_KATALOG.find((k) => k.code === String(c)) || {}).name || String(c == null ? "" : c);
export const BAND = "Nur durchgespielt: nichts wird im Einsatzplan geändert, nichts gebucht, nichts gesendet.";
export const ZUSTAND_WORT = Object.freeze({ bereit: "bereit", zu_bestaetigen: "zu bestätigen", nicht_moeglich: "nicht möglich" });
const liste = (v) => (Array.isArray(v) ? v : []);
const txt = (v) => (v == null ? "" : String(v)).trim();
/** Le texte des coûts du moteur, sans « 0 € » trompeur : « 0 € bekannt · 3 Betrag nicht gemessen » → « nicht gemessen (3 Beträge ohne Preis) ». */
/** Le texte du moteur sans « 0 € » trompeur quand des prix manquent (P2). */
export const ohneNullEuro = (t) => txt(t).replace(/0(?:,00)?\s*€\s*bekannt\s*·\s*(\d+)\s*Betr(?:ag|äge)\s*nicht gemessen/g, (_, n) => `nicht gemessen (${n} ${n === "1" ? "Betrag" : "Beträge"} ohne Preis)`);
export function kostenText(t) {
  const k = txt(t);
  if (!k) return "nicht gemessen";
  const m = /^0(?:,00)?\s*€\s*bekannt\s*·\s*(\d+)\s*Betr/.exec(k);
  if (m) return `nicht gemessen (${m[1]} ${m[1] === "1" ? "Betrag" : "Beträge"} ohne Preis)`;
  return k;
}

/** Les Baustellen (noms lus du plan) qui ont une Schicht dans la nuit `segment`. Sans plan : []. */
export function baustellenDerNacht(stand, { heute, segment, zustand = realZustand } = {}) {
  if (!segment || !stand || !Array.isArray(stand.weeks) || !stand.weeks.length) return [];
  try {
    const rz = zustand({ wochen: stand.weeks, stammdaten: stand.sd || null, verf: stand.verf || null, von: heute, bis: plusTage(heute, TAGE_STANDARD), mitRichter: false });
    const n = new Set(liste(rz && rz.zustand && rz.zustand.engagements).filter((e) => e && e.segment && ueberlappt(e.segment, segment)).map((e) => txt(e.baustelle)).filter(Boolean));
    return [...n].sort((a, b) => a.localeCompare(b, "de"));
  } catch { return []; }
}

/**
 * La crise de la semaine réelle, en trois plans. → { gelesen:false, grund } ou
 * { gelesen:true, ausgang, verstehen, stoerung, plaene[3], satz, hinweise, nichtGelesen, stadt:{ baustellen } , schreibt:false }
 */
export function kriseDurchspielen(stand, { heute, rolle = null, ziel = zielEcht, zustand = realZustand } = {}) {
  let z;
  try { z = ziel(stand, { heute, mitStoerung: true, rolle, rang: false }); } catch { return Object.freeze({ gelesen: false, grund: `${NICHT_GELESEN}: die Simulation konnte nicht rechnen.`, schreibt: false }); }
  if (!z || !z.gelesen) return Object.freeze({ gelesen: false, grund: (z && z.grund) || NICHT_GELESEN, schreibt: false });
  const n = z.nacht || {};
  const a = n.angespannt || null;
  const baustellen = a ? baustellenDerNacht(stand, { heute, segment: a.segment, zustand }) : [];
  const ausgang = a ? {
    datum: a.datum, schichten: a.schichten, engpass: a.engpass || NICHT_GELESEN, offen: a.offen,
    baustellen: baustellen.length ? baustellen : null,
    text: `Engste Nacht der Woche: ${a.datum}, ${a.schichten} ${a.schichten === 1 ? "Schicht" : "Schichten"}${baustellen.length ? ` (${baustellen.join(", ")})` : ""}.`,
  } : { datum: null, text: txt(n.text) || `${NICHT_GELESEN}: keine Nachtschicht in dieser Woche.` };
  const verstehen = a ? liste(a.funktionen).map((f) => ({ funktion: f.funktion, bedarf: f.bedarf, offen: f.offen, reserve: f.reserve, spielraum: f.spielraum,
    text: `${berufName(f.funktion)}: ${f.bedarf} gebraucht, ${f.offen} offen, ${f.reserve} frei in Reserve → Spielraum ${f.spielraum}.` })) : [];
  const hinweise = liste(z.hinweise).map(ohneNullEuro).filter(Boolean);
  const da = new Map(liste(z.varianten).map((v) => [v.key, v]));
  //  Toujours TROIS cases (concept 9.3) : la variante que le moteur ne rend pas est dite, avec SA raison (ses hinweise), jamais remplie.
  const plaene = ["referenz", "sparsam", "robust"].map((key) => {
    const v = da.get(key);
    if (!v) {
      const grund = hinweise.find((h) => (key === "robust" ? /robust|übersteht/i : /sparsam|keine variante/i).test(h));
      return { key, titel: TITEL[key], fehlt: true, zustand: null, zustandText: "kein eigener Plan",
        text: grund || (key === "robust" && !n.stoerung ? "Keine Störung vorgeschlagen: kein robuster Plan gesucht." : "Der Plan findet keine eigene Lösung dafür."), haelt: null };
    }
    return { key, titel: v.titel, fehlt: false, zustand: v.zustand, zustandText: ZUSTAND_WORT[v.zustand] || NICHT_GELESEN,
      stunden: txt(v.stunden) || NICHT_GELESEN, kosten: kostenText(v.kosten), mehr: /nicht gemessen/.test(kostenText(v.kosten)) ? null : txt(v.mehr) || null,
      haelt: z.vorschlagAktiv ? v.widersteht === true : null };
  });
  return Object.freeze({
    gelesen: true, schreibt: false, kopie: true,
    ausgang, verstehen,
    goulot: a && a.engpass ? `Engpass: ${berufName(a.engpass)}. Fehlt dort eine Person, kann das ganze Team der Schicht nicht arbeiten.` : null,
    stoerung: n.stoerung ? txt(n.stoerung.text) : null,
    plaene, satz: ohneNullEuro(z.satz), hinweise,
    betraegeVerborgen: !!z.betraegeVerborgen,
    nichtGelesen: [...liste(z.quellenFehlen), ...liste(z.wochen && z.wochen.fehlt).map((d) => `Woche ab ${datumText(d)}`)],
    stadt: { baustellen },
  });
}
