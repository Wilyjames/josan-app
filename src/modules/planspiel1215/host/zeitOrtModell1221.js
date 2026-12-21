// ============================================================
//  PLANSPIEL · L3 P-V2-ZEIT-ORT (compte 3, 21.12.2026) — le modèle PUR de la vue du lieu « Zeit » (host/ZeitOrtAnsicht1221.jsx) :
//  §2.3 (les deux libellés §10.2 et ce que chaque chiffre mesure, textes du moteur zeit/lage.js ; aucun chiffre lu ici) et
//  §16.8 (le tableau unique anschluss/neuberechnen.js#ZEILEN_168 et la décision du moteur, fix:v2_neubewerten_einheit_1220 AN).
//  Chargé seulement avec la vue (clé planspiel:v2_zeit_ort_1221 AN, à l'ouverture du lieu).
// ============================================================
import { deckungLibell, machbarkeitLibell } from "../../v2/ansicht/libellen/modell.js";
import { deckungUndMachbarkeit } from "../../v2/zeit/lage.js";
import { ZEIT_KOPIE_JETZT } from "../../v2/ansicht/zeit/kopie.js";
import { MS_JE_MINUTE } from "../../v2/kern/zeit.js";
import { ZEILEN_168, entscheidung168, neubewertenEinheitAn, ENTSCHEIDUNG_168 } from "../../v2/anschluss/neuberechnen.js";

/** Ce que le moteur 16.8 décide, en mots (fix:v2_neubewerten_einheit_1220 AN seulement). */
export const ENTSCHEIDUNG_WORT = Object.freeze({ neu_rechnen: "neu rechnen", neue_zustimmung: "neue Zustimmung einholen", beibehalten: "bleibt, wie es ist" });
export const AUS_TEXT = "nicht gelesen · Lesung aus";

/** §2.3 (pur) : les deux libellés et ce que chaque chiffre mesure ; aucun chiffre lu ici (« nicht gemessen »). */
export function teil23Modell() {
  const r = deckungUndMachbarkeit({ deckung: { personentageFehlen: 0, kw: 0 }, machbarkeit: { offen: 0 } });   // seulement misst / fehlt / erklaerung (textes du moteur)
  const je = Object.fromEntries(r.zeilen.map((z) => [z.key, { misst: z.misst, fehlt: z.fehlt }]));
  return { zeilen: [{ key: "deckung", libell: deckungLibell({}), ...je.deckung }, { key: "machbarkeit", libell: machbarkeitLibell({}), ...je.machbarkeit }], erklaerung: r.erklaerung };
}

/** §16.8 (pur) : le tableau unique ; `einheit` = la décision du moteur (fix:v2_neubewerten_einheit_1220 AN). */
export function teil168Modell({ einheit = neubewertenEinheitAn() } = {}) {
  return Object.keys(ZEILEN_168).map((k) => {
    const z = ZEILEN_168[k], r = ENTSCHEIDUNG_168[k] || {};
    const regel = einheit ? [ENTSCHEIDUNG_WORT[entscheidung168([k])], r.folgen ? `${ENTSCHEIDUNG_WORT[entscheidung168([k], { folgenGeaendert: true })]}, wenn sich die Folgen ändern` : ""].filter(Boolean).join(" · ") : null;
    return { key: k, aenderung: z.aenderung, invalidierung: z.invalidierung, entscheidung: z.entscheidung, regel };
  });
}

/** La minute « jetzt » de l'écran Zeit, comme v2ZeitDazu : données réelles → l'horloge ; sinon la minute de la copie de référence. */
export const zeitJetzt = (echt) => (echt ? Math.floor(Date.now() / MS_JE_MINUTE) : ZEIT_KOPIE_JETZT);
