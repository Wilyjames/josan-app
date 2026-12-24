// ZWILLING-LOHN 1223 (Z4, constat de S1 du 23.12) — LE MOIS SANS UN SEUL MONTANT, pour un profil qui n'a pas « Beträge je Person ». PUR.
//  Hier l'écran ne les montrait pas, mais la lecture les rendait quand même à qui l'appelle (Josan, Entscheidungen). Ici une LISTE BLANCHE : seuls les champs
//  nommés sortent (qui, combien de choses, où ça en est) ; un champ nouveau d'un moteur de la paie reste dedans tant que personne ne l'a nommé ici.
import { freigabeSchluessel, freigabeVeraltet } from "../repository.js";
import { lohnZeileFreigabeId } from "../lohnGruppeMaId.js";

const nur = (felder) => (x) => (x && typeof x === "object" ? Object.fromEntries(felder.filter((f) => x[f] !== undefined).map((f) => [f, x[f]])) : x);
const alle = (l, felder) => (Array.isArray(l) ? l.map(nur(felder)) : null);
const WER = ["id", "maId", "mitarbeiterId", "name", "maName", "monat", "status"];

export function ohneBetraege(D) {
  if (!D || D.darf === false || D.jePerson) return D;
  const rows = D.res && Array.isArray(D.res.rows) ? D.res.rows : null, frei = {};
  // une Freigabe périmée (le Brutto a changé depuis) se juge ici, avec le montant ; dehors il n'en reste que le oui ou le non
  const zeileZu = new Map((rows || []).map((A) => [freigabeSchluessel(D.monat, lohnZeileFreigabeId(D.sd, A.name, A)), A]));
  for (const [k, f] of Object.entries(D.freigaben || {})) {
    const z = zeileZu.get(k);
    frei[k] = { ...nur(WER)(f), ...(z && freigabeVeraltet(f, z) ? { status: "veraltet" } : {}) };
  }
  const person = (m) => ({ ...nur(["id", "maId", "name", "vertrag", "aktiv", "austritt"])(m), ...(Array.isArray(m && m.vertragVerlauf) ? { vertragVerlauf: m.vertragVerlauf.map(nur(["bis", "vertrag"])) } : {}) });
  const sd = D.sd || {}, S = (D.abschluss && Object.fromEntries(Object.entries(D.abschluss).map(([m, x]) => [m, nur(["monat", "status", "geschlossenAm", "geschlossenVon", "wiedergeoeffnetAm"])(x)]))) || null;
  return {
    darf: true, jePerson: false, monat: D.monat, planFehlt: D.planFehlt, planFrueher: D.planFrueher, sperren: D.sperren, ungeprueft: D.ungeprueft,
    sd: { mitarbeiter: (sd.mitarbeiter || []).map(person), ...(sd.austritte ? { austritte: Object.fromEntries(Object.entries(sd.austritte).map(([k, m]) => [k, person(m)])) } : {}) },
    res: rows ? { rows: rows.map((A) => ({ ...nur(["maId", "name", "ohneSatz"])(A), ...(A.auszahlung != null && +A.auszahlung <= 0 ? { nichts: true } : {}) })) } : null, ...(D.auszahlungen !== undefined ? { auszahlungen: alle(D.auszahlungen, ["monat", "person", "bezahltAm", "von", "ts", "zurueck"]) } : {}), freigaben: D.freigaben ? frei : null, abschluss: S,
    // « noch offen : ja » suffit à compter ; combien reste dedans
    zeilen: Array.isArray(D.zeilen) ? D.zeilen.map((z) => ({ ...nur(["maId", "name"])(z), vorschussOffen: +z.vorschussOffen > 0 })) : null,
    anomalien: alle(D.anomalien, ["maId", "name", "typ", "schwere", "ziel"]), blocker: D.blocker ? nur(["gesamt", "ohneSatz", "anomalienHoch", "namen"])(D.blocker) : null,
    antraege: alle(D.antraege, [...WER, "typ", "von", "bis", "deletedAt"]), klaerungen: alle(D.klaerungen, [...WER, "nummer", "frist"]),
    vorschussBeantragt: alle(D.vorschussBeantragt, [...WER, "typ", "datum", "createdAt"]), vorschuesseOffen: alle(D.vorschuesseOffen, [...WER, "typ", "abzugFaellig", "createdAt"]),
    kraftstoffOffen: alle(D.kraftstoffOffen, WER), fuhrparkOffen: alle(D.fuhrparkOffen, WER), exporte: alle(D.exporte, ["id", "monat", "typ", "art", "status", "ts"]), abrechnungen: alle(D.abrechnungen, ["id", "maId", "name", "monat"]),
    pruefung: D.pruefung ? { ...nur(["bereit"])(D.pruefung), punkte: (D.pruefung.punkte || []).map(nur(["id", "offen", "label"])) } : null, offen: D.offen,
    azk: Array.isArray(D.azk) ? D.azk.map((x) => ({ ...nur(["maId", "name", "neu"])(x), entscheidAbbau: nur(["wert"])(x.entscheidAbbau), entscheidFolge: nur(["wert"])(x.entscheidFolge) })) : null, konditionen: null, abweichung: null, vormonatBrutto: null, stunden: D.stunden || null, ungesehen: D.ungesehen || null,   // stunden1224 : deux fonctions, qui rendent des heures ; le taux seulement avec « Beträge je Person »
  };
}
