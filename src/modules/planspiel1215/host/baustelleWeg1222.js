// ============================================================
//  PLANSPIEL · « EINE BAUSTELLE FÄLLT WEG » (C2-KONZEPT, 22.12.2026, trou T7 de PLANSPIEL-KONZEPT-ABDECKUNG-1221).
//  Clé planspiel:baustelle_weg_1222, livrée AUS (fiche docs/schalter/planspiel-baustelle-weg-1222.md).
//  « Baustelle fällt weg » n'existait nulle part (ni app ni Planspiel). Le calcul est celui du moteur des Szenarien
//  (v2/resilienz/ersatz.js `besteZuteilung`, déjà utilisé par « Jemand fällt aus ») sur la semaine réelle lue
//  (szenarienEcht/modell.js `wocheLesen`) : AUCUNE règle neuve.
//   aujourd'hui = le verdict de la lecture pour chaque autre Schicht de la semaine (`l.r.verdikte`) : « nicht möglich » = ouverte ;
//   nachher     = la Baustelle retirée (besoins et affectations : ses personnes sont libres), les autres affectations FIXES (`fest`),
//                 le moteur cherche à couvrir les Schichten ouvertes (elles repartent de zéro, comme dans `entfernen`).
//  → ce qui disparaît (Schichten, heures), qui devient libre (et quand), les Schichten d'ailleurs qui DEVIENNENT couvrables
//    (et par qui), celles qui restent ouvertes. Rien n'est écrit : c'est une copie lue, le plan ne change pas.
//  Pur : aucun réseau, aucune base, aucune paie.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { besteZuteilung } from "../../v2/resilienz/ersatz.js"; import { werMitVorbehalt } from "../../v2/resilienz/ersatzEcht.js";   // ERSATZ-ECHT : les réserves (« Verfügbarkeit nicht erfasst ») ; sans elles, le nom seul
import { mitJahr, funktionText, nichtGelesen, personenDerWoche, doppelt } from "../../v2/ansicht/szenarienEcht/modell.js";
import { berlinTeile } from "../../v2/kern/zeit.js";

export const BAUSTELLE_WEG_SCHALTER = "planspiel:baustelle_weg_1222";
export const baustelleWegAn = (an = schalterAn) => { try { return an(BAUSTELLE_WEG_SCHALTER) === true; } catch { return false; } };

const liste = (x) => (Array.isArray(x) ? x : []);
const txt = (v) => (v == null ? "" : String(v)).trim();
const OHNE_NAME = "Baustelle ohne Namen";
const tagIso = (seg) => (seg && Number.isFinite(seg.von) ? berlinTeile(seg.von).tag : "");
const inWoche = (w) => (b) => { const t = tagIso(b && b.segment); return !!t && t >= w.von && t <= w.bis; };
const dauer = (seg) => (seg && Number.isFinite(seg.von) && Number.isFinite(seg.bis) && seg.bis > seg.von ? seg.bis - seg.von : 0);
export const stundenText = (min) => `${String(Math.round(min / 6) / 10).replace(".", ",")} Std.`;
const tagWort = (seg) => mitJahr(seg).split(",")[0];
const kopfZahl = (b) => liste(b && b.posten).reduce((s, x) => s + (Number.isInteger(x && x.anzahl) ? x.anzahl : 1), 0) || 1;
/** « 1 × 100 SI, 1 × 150 SA » : les postes d'un besoin, en mots (codes de la maison). */
export const postenText = (b) => liste(b && b.posten).map((x) => `${Number.isInteger(x && x.anzahl) ? x.anzahl : 1} × ${funktionText(x && x.funktion)}`).join(", ") || "Posten nicht gelesen";

/** Les Baustellen de la semaine lue (celles qui ont au moins un besoin dans la semaine), triées. → [{ schluessel, name }] */
export function baustellenDerWoche(w) {
  if (!w || !w.gelesen) return [];
  const e = w.l.a.eingabe;
  const namen = [...new Set(liste(e.bedarfe).filter(inWoche(w)).map((b) => txt(b.baustelle) || OHNE_NAME))];
  return namen.sort((a, b) => a.localeCompare(b, "de")).map((n) => ({ schluessel: n, name: n }));
}

/**
 * « Eine Baustelle fällt weg » sur la semaine lue. `rechnen` : le moteur (banc : un moteur témoin).
 * → null (rien à calculer) | { fehler, zeilen:[] } | { name, offenVorher, weg:{ schichten, stunden, zeilen }, frei:[{ name, tage }],
 *    zeilen:[{ wo, wann, tag, zustand, zustandText, wer, posten }] (les Schichten d'ailleurs qui deviennent couvrables),
 *    nochOffen:[{ wo, wann }], nichtGelesen }
 */
export function baustelleWeg(w, name, { rechnen = besteZuteilung } = {}) {
  if (!w || !w.gelesen || !txt(name)) return null;
  const e = w.l.a.eingabe;
  const woche = inWoche(w);
  const bedarfe = liste(e.bedarfe);
  const vonBaustelle = (b) => (txt(b.baustelle) || OHNE_NAME) === name;
  const hier = bedarfe.filter((b) => vonBaustelle(b));
  if (!hier.filter(woche).length) return null;
  const hierIds = new Set(hier.map((b) => b.engagementId));
  const mitBedarf = new Set(bedarfe.map((b) => b.engagementId));
  // les affectations d'un engagement lu seulement (même règle que fix:szenarien_ausfall_fenster_1222)
  const zut = liste(e.zuteilungen).filter((z) => z && mitBedarf.has(z.engagementId));
  const andereWoche = [...new Set(bedarfe.filter((b) => !hierIds.has(b.engagementId) && woche(b)).map((b) => b.engagementId))].sort();
  const verdikt = new Map(liste(w.l && w.l.r && w.l.r.verdikte).map((v) => [v.engagementId, v.zustand]));
  const offen = andereWoche.filter((id) => verdikt.get(id) === "nicht_moeglich");
  const offenSet = new Set(offen);
  const weltOhne = { bedarfe: bedarfe.filter((b) => !hierIds.has(b.engagementId)), ressourcen: e.ressourcen, quellen: e.quellen };
  let nachher;
  try {
    nachher = offen.length ? rechnen(weltOhne, { engagements: offen, fest: zut.filter((z) => !hierIds.has(z.engagementId) && !offenSet.has(z.engagementId)) }) : { gedeckt: [], offen: [], zuteilungen: [] };
  } catch {
    //  Comme « Jemand fällt aus » : le moteur refuse quand le plan réel porte déjà une double affectation — on le DIT, avec la
    //  personne (règle des noms) ; rien n'est calculé à sa place.
    let d = []; try { d = doppelt(w); } catch { d = []; }
    return { zeilen: [], name, fehler: d.length ? `Im Plan ist jemand doppelt eingeteilt (${d.join("; ")}). Erst wenn das geklärt ist, kann die Simulation hier rechnen.`
      : "Für diese Auswahl kann die Simulation nicht rechnen. Nichts wird angenommen." };
  }
  const namen = new Map(personenDerWoche(w).map((p) => [p.schluessel, p.name]));
  const nameVon = (id) => namen.get(id) || "eine Person";
  const erster = new Map(); for (const b of bedarfe) if (!erster.has(b.engagementId)) erster.set(b.engagementId, b);
  // ce qui disparaît : les besoins de la Baustelle dans la semaine
  const wegZeilen = hier.filter(woche).sort((a, b) => a.segment.von - b.segment.von)
    .map((b) => ({ wann: mitJahr(b.segment), posten: postenText(b) }));
  const wegMin = hier.filter(woche).reduce((s, b) => s + dauer(b.segment) * kopfZahl(b), 0);   // Personenstunden : durée × postes
  const wegSchichten = new Set(hier.filter(woche).map((b) => b.engagementId)).size;
  // qui devient libre : les personnes affectées à la Baustelle dans la semaine, avec leurs jours
  const frei = new Map();
  for (const z of zut.filter((x) => hierIds.has(x.engagementId))) {
    const b = erster.get(z.engagementId); if (!b || !woche(b)) continue;
    const t = tagWort(z.segment || b.segment); const n = nameVon(z.ressourceId);
    if (!frei.has(n)) frei.set(n, new Set()); frei.get(n).add(t);
  }
  const neu = liste(nachher.gedeckt).filter((id) => offenSet.has(id));
  const zeilen = neu.map((id) => {
    const b = erster.get(id) || {};
    const hierZ = liste(nachher.zuteilungen).filter((z) => z.engagementId === id);
    const wer = [...new Set(werMitVorbehalt(hierZ, nameVon))], offenNoch = hierZ.some((z) => liste(z.vorbehalt).length);
    return { wo: txt(b.baustelle) || OHNE_NAME, wann: mitJahr(b.segment), tag: tagWort(b.segment), von: b.segment ? b.segment.von : 0,
      zustand: offenNoch ? "zu_bestaetigen" : "bereit", zustandText: offenNoch ? "wird deckbar, noch zu bestätigen" : "wird deckbar", wer: wer.join(", ") || "ohne neue Person", posten: postenText(b) };
  }).sort((a, b) => a.von - b.von).map(({ von, ...x }) => x);
  const nachherGedeckt = new Set(liste(nachher.gedeckt));
  const nochOffen = offen.filter((id) => !nachherGedeckt.has(id)).map((id) => { const b = erster.get(id) || {}; return { wo: txt(b.baustelle) || OHNE_NAME, wann: mitJahr(b.segment) }; });
  return {
    name, zeilen, nochOffen, offenVorher: offen.length, nichtGelesen: nichtGelesen(w),
    weg: { schichten: wegSchichten, stunden: stundenText(wegMin), zeilen: wegZeilen },
    frei: [...frei.entries()].map(([n, t]) => ({ name: n, tage: [...t].join(", ") })).sort((a, b) => a.name.localeCompare(b.name, "de")),
  };
}
