// ============================================================
//  C2-PS-INNEN-W2 · 22.12.2026 — L'ENDROIT EXACT DE L'ÉCRAN OUVERT (clé planspiel:innen_modell_1222 ; AUS : personne n'appelle ce module).
//  Un geste de l'intérieur ouvre le bon écran, mais celui-ci s'ouvre sur son premier onglet, et la Fahrgemeinschaft sur aujourd'hui : la
//  proposition de demain n'y est pas. Ici : à l'arrivée, on appuie sur l'onglet du geste (son propre bouton) et on pose le jour de l'objet
//  dans le champ « Tag » de l'écran, comme la personne le ferait ;
//  puis on amène la ligne de l'objet sous les yeux, si l'écran marque ses lignes. Aucun écran n'est modifié ; rien n'est enregistré.
//  La personne touche l'écran avant : on ne bouge plus rien.
// ============================================================
const R = (vor, seg, ...gesten) => gesten.map((g) => [g, vor + seg]);
const FG = "fg.reiter-", KF = "kraftstoff.reiter-", UK = "unterkunft.seg-", MQ = "material.verfolgung-tab-";
export const REITER = Object.freeze(Object.fromEntries([
  ...R(FG, "fahrten", "fahrgemeinschaft.anlegen", "fahrgemeinschaft.einsteigen", "fahrgemeinschaft.aussteigen", "fahrgemeinschaft.fahrgemeinschaft.aendern"),
  ...R(FG, "probleme", "fahrgemeinschaft.geklaert", "fahrgemeinschaft.wiederOeffnen"),
  ...R(KF, "belege", "kraftstoff.erinnern", "kraftstoff.belegStellvertretend", "kraftstoff.belegverlustErfassen", "kraftstoff.belegverlustZuruecknehmen", "kraftstoff.belegPruefen", "kraftstoff.belegAblehnen", "kraftstoff.belegTeilAnnehmen", "kraftstoff.pruefungWiederOeffnen", "kraftstoff.tankbelegWiederherstellen"),
  ...R(KF, "rueck", "kraftstoff.rueckzahlungErledigen", "kraftstoff.vorschussFehlend", "kraftstoff.rueckzahlungWiederOeffnen"),
  ...R(UK, "haeuser", "unterkunft.belegungAendern", "unterkunft.freigeben", "unterkunft.belegungWiederOeffnen", "unterkunft.aufenthaltEntfernen"),
  ...R(UK, "uebersicht", "unterkunft.nachfassBestaetigen"),
  ...R(UK, "zuordnungen", "unterkunft.unterkunftZuordnung.anlegen", "unterkunft.unterkunftZuordnung.aendern", "unterkunft.unterkunftZuordnung.beenden"),
  ...R(UK, "vertraege", "unterkunft.unterkunftVertrag.aendern", "unterkunft.unterkunftVertrag.beenden"),
  ...R(MQ, "pruefung", "material.rueckgabeEntscheiden", "material.rueckgabeNeuEntscheiden"),
  ...R(MQ, "journal", "material.ausgabeStornieren", "material.fehlschlagVerbuchen", "material.fehlschlagAufheben", "material.annahmeKorrigieren"),
]));
const TAG_ORT = "/fahrgemeinschaft", TAG_FELD = '[data-anker="fahrgemeinschaft"] .kf-lt-akt input[type="date"]';
/** La ligne d'un objet dans son écran, par les marques que l'écran porte déjà (recherche, ancres). */
export const zeileVon = (id) => { const m = /^(anfrage|panne|unfall):([\w-]+)$/.exec(id || ""); return m ? (m[1] === "anfrage" ? `[data-anfrage="${m[2]}"]` : `[data-fuhrpark-key="${m[2]}"]`) : null; };
const istTag = (t) => typeof t === "string" && /^\d{4}-\d{2}-\d{2}$/.test(t);

let HALT = null;
export function zielReiterHalt() { if (HALT) HALT(); }

/** Après l'ouverture de `pfad` : l'onglet du geste et le jour de l'objet, dès que l'écran est là (20 s au plus). */
export function zielReiterStellen(pfad, { geste = null, tag = null, id = null } = {}, fenster = typeof window !== "undefined" ? window : null) {
  zielReiterHalt();
  const reiter = REITER[geste] || null, mitTag = istTag(tag) && String(pfad).startsWith(TAG_ORT);
  const zeile = zeileVon(id);
  if (!fenster || (!reiter && !mitTag && !zeile)) return false;
  const d = fenster.document, start = fenster.location.pathname; let rest = 200, uhr = null, offenR = !!reiter, offenT = mitTag, offenZ = zeile;
  const ende = () => { if (uhr) fenster.clearTimeout(uhr); d.removeEventListener("pointerdown", ende, true); d.removeEventListener("keydown", ende, true); if (HALT === ende) HALT = null; };
  const schritt = () => {
    uhr = null;
    if (!fenster.location.pathname.startsWith(String(pfad).split(/[?#]/)[0]) && fenster.location.pathname !== start) return ende();
    if (offenR) { const k = d.querySelector(`[data-anker="${reiter}"]`); if (k) { offenR = false; k.click(); } }
    if (offenT) { const f = d.querySelector(TAG_FELD); if (f) { offenT = false; if (f.value !== tag) { Object.getOwnPropertyDescriptor(fenster.HTMLInputElement.prototype, "value").set.call(f, tag); f.dispatchEvent(new fenster.Event("input", { bubbles: true })); } } }
    // la ligne de l'objet, une fois l'onglet là : amenée au milieu de l'écran
    if (offenZ && !offenR && !offenT) { const z = d.querySelector(offenZ); if (z) { offenZ = null; z.scrollIntoView({ block: "center" }); } }
    if ((!offenR && !offenT && !offenZ) || --rest <= 0) return ende();
    uhr = fenster.setTimeout(schritt, 100); return undefined;
  };
  HALT = ende; d.addEventListener("pointerdown", ende, true); d.addEventListener("keydown", ende, true);
  uhr = fenster.setTimeout(schritt, 0); return true;
}
