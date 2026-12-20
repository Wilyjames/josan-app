// ============================================================
//  V2 · ÉCRANS · tafelZusatz/artTafel.js (compte 3, K-CONCEPT-TAFEL, lot messwert-art, 20.12.2026) — concept 6.2, l.388-394 :
//  « chaque valeur dit si elle est mesurée, estimée, prévue, simulée ou inconnue ; l'estimée porte ≈, sa méthode et son
//  intervalle s'il existe » (Mesurée : valeur, source, date, périmètre · Estimée : ≈, méthode, intervalle si disponible ·
//  Prévue : horizon, date de calcul, hypothèses · Simulée : scénario, dépendances · Inconnue : tiret, motif, responsable,
//  prochaine vérification).
//  Le moteur existait sans écran : modell/wahrheit06.js `messwertVoll62` (non modifié). Ici : la nature de chaque valeur de la
//  Tafel, lue dans le `bild` déjà construit (tafelBild + les ajouts de TafelZusatz.jsx), jamais recalculée autrement.
//   · les pourcentages (bild.achsen / bild.prozente) : « Gemessen » (source, Stand, Umfang) ou « Unbekannt » (tiret, Grund,
//     zuständig, nächste Prüfung) — jamais 0 : une valeur sans source se dit « nicht gelesen » ;
//   · le gain de chaque mesure (bild.gewinn, T5) : « Simuliert » (Szenario, Abhängigkeiten : la personne n'a pas encore
//     accepté) ;
//   · `artZeile` sait aussi dire « Geschätzt » (≈, Methode, Intervall s'il existe), « Prognose » : aucune valeur de la Tafel
//     n'est aujourd'hui estimée ni prévue, elles ne sont donc pas montrées (rien d'inventé).
//  Rien d'écrit ; aucun nom, aucune ville, aucun montant de paie. Clé concept:v2_messwert_art_1220, livrée AUS (fiche
//  docs/schalter/concept-v2-messwert-art-1220.md) : AUS → rien n'est calculé ni rendu (TafelZusatz.jsx), écran à l'octet.
//  Importeur de modell/wahrheit06.js ajouté au banc audit06-1219 (lot messwert-art, clé concept:v2_messwert_art_1220).
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { messwertVoll62 } from "../../modell/wahrheit06.js";
import { messwertText } from "../../modell/messung.js";
import { STANDARD_UNBEKANNT } from "../tafel/tafelWelt.js";
import { datumAnzeige } from "../datumAnzeige.js";

export const V2_MESSWERT_ART = "concept:v2_messwert_art_1220";
export const messwertArtAn = () => { try { return schalterAn(V2_MESSWERT_ART) === true; } catch { return false; } };

/** Le mot de la nature (premier axe, concept 6.2). */
export const ART_WORT = Object.freeze({ gemessen: "Gemessen", geschaetzt: "Geschätzt", prognose: "Prognose", simuliert: "Simuliert", nicht_gemessen: "Unbekannt" });

const liste = (v) => (Array.isArray(v) ? v : []);
const txt = (v) => (v == null ? "" : String(v)).trim();
const zahlDe = (x) => String(Math.round(x * 100) / 100).replace(".", ",");
const zahlAus = (t) => { const n = Number(String(t || "").replace(/[^\d,.-]/g, "").replace(",", ".")); return Number.isFinite(n) && /\d/.test(String(t || "")) ? n : null; };

/**
 * Une valeur → sa nature, son texte et ce que la nature exige (messwertVoll62). Ce qui manque est dit, jamais comblé.
 * @param o  { wert, einheit, art, quelle, stand, umfang, methode, intervall, horizont, berechnetAm, annahmen, szenario,
 *             abhaengigkeiten, motiv, verantwortlich, naechstePruefung }
 * @returns { art, wort, text, fehlt, vollstaendig }
 */
export function artZeile(o = {}) {
  const v = messwertVoll62(o);
  const a = v.angaben || {};
  const teile = [messwertText(v)];
  if (v.art === "gemessen") teile.push(`Quelle: ${a.quelle || "nicht gelesen"}`, `Stand: ${a.stand ? datumAnzeige(a.stand) : "nicht gelesen"}`, `Umfang: ${a.umfang || "nicht gelesen"}`);
  else if (v.art === "geschaetzt") teile.push(`Methode: ${a.methode || "nicht gelesen"}`, a.intervall ? `Intervall: ${zahlDe(a.intervall.unten)}–${zahlDe(a.intervall.oben)}` : "Intervall: nicht verfügbar");
  else if (v.art === "prognose") teile.push(`Horizont: ${a.horizont || "nicht gelesen"}`, `berechnet am: ${a.berechnetAm ? datumAnzeige(a.berechnetAm) : "nicht gelesen"}`, `Annahmen: ${liste(a.annahmen).join("; ") || "nicht gelesen"}`);
  else if (v.art === "simuliert") teile.push(`Szenario: ${a.szenario || "nicht gelesen"}`, `Abhängigkeiten: ${liste(a.abhaengigkeiten).join("; ") || "nicht gelesen"}`);
  else teile.push(`zuständig: ${a.verantwortlich || "nicht gelesen"}`, `nächste Prüfung: ${a.naechstePruefung || "nicht gelesen"}`);
  if (v.fehlt.length) teile.push(`es fehlt: ${v.fehlt.join(", ")}`);
  return { art: v.art, wort: ART_WORT[v.art], text: teile.join(" · "), fehlt: v.fehlt, vollstaendig: v.vollstaendig };
}

/**
 * La nature de chaque valeur du bild de la Tafel.
 * @param b  bild = tafelBild(...) (+ gewinn de TafelZusatz) ; sans `prozente` : aucune ligne
 * @returns { zeilen: [{ key, name, art, wort, text, fehlt, vollstaendig }] }
 */
export function artTafel(b = {}) {
  const gelesen = liste(b.quellen).filter((q) => q && q.frische !== "nicht gelesen" && q.frische !== "nicht erlaubt").map((q) => txt(q.k)).filter(Boolean).join(", ");
  const stand = b.stand && b.stand !== "nicht gelesen" ? String(b.stand) : null;
  const zeilen = liste(b.prozente).map((z) => {
    const gemessen = z.zustand === "gemessen" && zahlAus(z.quote) != null;
    const r = artZeile(gemessen
      ? { wert: zahlAus(z.quote), einheit: "%", art: "gemessen", quelle: gelesen || null, stand, umfang: b.umfang || null }
      : { wert: null, einheit: "%", motiv: z.zustand === "nicht_gelesen" ? "Quelle nicht gelesen" : z.zustand === "ohne_bezug" ? "ohne Bezug" : "kein Wert berechenbar",
        verantwortlich: STANDARD_UNBEKANNT.verantwortlich, naechstePruefung: STANDARD_UNBEKANNT.naechstePruefung });
    return { key: txt(z.key), name: txt(z.name), ...r };
  });
  const g = b.gewinn && b.gewinn.gelesen ? b.gewinn : null;
  if (g) for (const m of liste(g.massnahmen)) {
    const r = artZeile({ wert: Number.isFinite(m.netto) ? m.netto : null, einheit: "Std.", art: "simuliert", szenario: `nur diese Maßnahme auf dem gelesenen Plan, ${txt(g.fenster)}`,
      abhaengigkeiten: [`${txt(m.label)}: noch nicht bestätigt`], motiv: "Gewinn nicht gelesen", verantwortlich: STANDARD_UNBEKANNT.verantwortlich, naechstePruefung: STANDARD_UNBEKANNT.naechstePruefung });
    zeilen.push({ key: `gewinn:${txt(m.label)}`, name: `Gewinn · ${txt(m.label)}`, ...r });
  }
  return { zeilen };
}
