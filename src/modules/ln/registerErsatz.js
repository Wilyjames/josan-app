// ============================================================
//  EXT-05 · 28.10.2026 — LE REGISTRE REMPLAÇAIT TOUT LE RECHNUNGSAUSGANG
//  SANS RIEN DEMANDER.
//
//  `FinanzenView#upReg` (App.jsx) lit le classeur et écrit aussitôt
//  `state:rechnreg` : le registre ENTIER de la maison est remplacé par la
//  nouvelle feuille. Un seul toast après coup (« N Rechnungen (vorher M) ») :
//  aucune question, aucun compte des factures remplacées, nouvelles ou
//  disparues, et pas un mot sur les Kästen dont la facture n'existe plus.
//  Un vieux fichier chargé par erreur retirait l'Erlös des chantiers en
//  silence.
//
//  CE QUI RESTE, ET CE QUI SE PERD. Les Zuordnungen vivent au Kasten
//  (`block.rechnr`) et dans le sidecar d'audit (`state:rechnungzuordnung`),
//  jamais dans le registre : le remplacement ne les touche pas. Mais une
//  facture absente du nouveau registre laisse son Kasten « zugeordnet » SANS
//  montant (`rechnungAbgleich`, `imRegister: false`), et `buildGeld` ne lui
//  verse plus rien. C'est ce que la question doit nommer AVANT d'écrire.
//
//  Le calcul vit ici, pas dans la coquille : App.jsx ne garde que l'appel,
//  sur ses lignes existantes (« remplacer, jamais insérer »).
// ============================================================
import { clean, euro } from "../../lib/format.js";
import { isRegStorno, kaestenJeRechnungsNr, nrmBst } from "../../lib/geld.js"; import { registerV5An, registerZusammenfuehren, bilanzZeilen } from "./registerV5.js";   // HOTFIX 13.11 (propriétaire) : EIN = fusion, rien ne se perd

const cent = (x) => Math.round((Number(x) || 0) * 100);
const ausCent = (c) => c / 100;

/** nr → ligne, avec la même clef que tous les lecteurs du registre
 *  (`regByNr` : `clean(nr)`, la dernière ligne l'emporte). */
function nachNr(rows) {
  const m = new Map();
  (Array.isArray(rows) ? rows : []).forEach((r) => {
    const nr = r && r.nr != null ? clean(String(r.nr)) : "";
    if (nr) m.set(nr, r);
  });
  return m;
}

/** Somme encaissée nette, Storno exclus (même règle que `buildGeld`). */
function eingSumme(m) {
  let c = 0;
  m.forEach((r) => { if (!isRegStorno(r.status)) c += cent(r.eingNetto); });
  return ausCent(c);
}

/** Une ligne a-t-elle changé d'une façon qui touche l'argent ou le statut ? */
const geaendert = (a, b) =>
  cent(a.eingNetto) !== cent(b.eingNetto) || cent(a.netto) !== cent(b.netto)
  || cent(a.brutto) !== cent(b.brutto) || clean(a.status) !== clean(b.status);

/** Les chantiers (noms distincts) qui portent explicitement ce numéro. */
function baustellenVon(kaesten) {
  const namen = [];
  const gesehen = new Set();
  (kaesten || []).forEach((k) => {
    const n = nrmBst(k.titel);
    if (!n || gesehen.has(n)) return;
    gesehen.add(n);
    namen.push(k.titel);
  });
  return namen;
}

/**
 *  Ce que le remplacement du registre change, compté.
 *  @param altRows  `rechnreg.rows` actuel (ou null : jamais importé)
 *  @param neuRows  les lignes du classeur qu'on s'apprête à écrire
 *  @param data     le plan (`data.weeks`) — pour les Kästen qui portent un numéro
 *  @returns { alt, neu, ersetzt, geaendert, hinzu, wegfallend, wegfallendNr,
 *             zugeordnetWeg, zugeordnetStorniert, eingAlt, eingNeu }
 */
export function registerVergleich(altRows, neuRows, data, an = registerV5An()) {
  const alt = nachNr(altRows);
  const neu = nachNr(neuRows);
  const kaesten = kaestenJeRechnungsNr(data);
  let ersetzt = 0, geaendertN = 0, hinzu = 0;
  const wegfallendNr = [];
  const zugeordnetWeg = [];
  const zugeordnetStorniert = [];
  const sammeln = (ziel, nr, r) => {
    const namen = baustellenVon(kaesten[nr]);
    if (namen.length) ziel.push({ nr, betrag: ausCent(cent(r.eingNetto)), baustellen: namen });
  };
  alt.forEach((a, nr) => {
    const b = neu.get(nr);
    if (!b) {
      wegfallendNr.push(nr);
      if (!isRegStorno(a.status)) sammeln(zugeordnetWeg, nr, a);
      return;
    }
    ersetzt++;
    if (geaendert(a, b)) geaendertN++;
    if (!isRegStorno(a.status) && isRegStorno(b.status)) sammeln(zugeordnetStorniert, nr, a);
  });
  neu.forEach((_, nr) => { if (!alt.has(nr)) hinzu++; });
  const nachNummer = (x, y) => x.nr.localeCompare(y.nr, "de", { numeric: true });
  return {
    alt: alt.size, neu: neu.size, ersetzt, geaendert: geaendertN, hinzu,
    wegfallend: wegfallendNr.length,
    wegfallendNr: wegfallendNr.sort((x, y) => x.localeCompare(y, "de", { numeric: true })),
    zugeordnetWeg: zugeordnetWeg.sort(nachNummer),
    zugeordnetStorniert: zugeordnetStorniert.sort(nachNummer),
    eingAlt: eingSumme(alt), eingNeu: eingSumme(neu),
    // HOTFIX 13.11 · EIN : l'import FUSIONNE — rien ne « fällt weg », le bilan dit ce qui change.
    ...(an ? { bilanz: registerZusammenfuehren(altRows, neuRows).bilanz } : {}),
  };
}

const LISTE_MAX = 8;
const liste = (xs) => (xs.length > LISTE_MAX
  ? `${xs.slice(0, LISTE_MAX).join(", ")} … (+${xs.length - LISTE_MAX})`
  : xs.join(", "));
const mitKasten = (xs) => liste(xs.map((z) => `${z.nr} (${z.baustellen.join(", ")} · ${euro(z.betrag)})`));
const rechnungWort = (n) => (n === 1 ? "zugeordnete Rechnung" : "zugeordnete Rechnungen");

/**
 *  La question posée AVANT d'écrire le nouveau registre — les options de
 *  `frage()` (lib/frage.js). `null` au premier import : rien n'est remplacé,
 *  il n'y a rien à demander.
 *
 *  Une facture déjà attribuée qui disparaît (ou devient Storno) retire de
 *  l'argent à un chantier : la boîte passe alors en `gefahr` et exige le mot
 *  ERSETZEN — un geste distrait ne doit pas suffire. Sinon un clic confirme.
 */
export function registerErsatzFrage(v) {
  if (!v || !v.alt) return null;
  if (v.bilanz) {   // HOTFIX 13.11 · EIN : fusion par numéro, aucune facture effacée, les Zuordnungen restent
    const zeilen = [`Bisher ${v.alt} Rechnungen · neue Datei ${v.neu} Rechnungen`, ...bilanzZeilen(v.bilanz)];
    if (v.zugeordnetStorniert.length) zeilen.push(`${v.zugeordnetStorniert.length} ${rechnungWort(v.zugeordnetStorniert.length)} im neuen Register storniert — sie zählen nicht mehr im Geldeingang: ${mitKasten(v.zugeordnetStorniert)}`);
    zeilen.push("Keine Rechnung wird gelöscht; geänderte Werte bleiben im Verlauf der Rechnung. Die Zuordnungen bleiben erhalten.");
    return { titel: "Rechnungsausgang aktualisieren?", text: "Die neue Datei wird mit dem bisherigen Rechnungsausgang zusammengeführt (nach Rechnungsnummer).",
      details: zeilen.join("\n"), okLabel: "Register aktualisieren", gefahr: false };
  }
  const verlust = v.zugeordnetWeg.length + v.zugeordnetStorniert.length > 0;
  const zeilen = [
    `Bisher ${v.alt} Rechnungen · neue Datei ${v.neu} Rechnungen`,
    `${v.ersetzt} ${v.ersetzt === 1 ? "bleibt" : "bleiben"} (${v.geaendert} davon mit geändertem Betrag oder Status)`,   // MOD-LN 1111 · 18 : « 1 bleibt / kommt / fällt », pas « 1 bleiben »
    `${v.hinzu} ${v.hinzu === 1 ? "kommt" : "kommen"} neu hinzu`,
    v.wegfallend ? `${v.wegfallend} ${v.wegfallend === 1 ? "fällt" : "fallen"} weg: ${liste(v.wegfallendNr)}` : "0 fallen weg",
  ];
  if (v.zugeordnetWeg.length) {
    zeilen.push(`${v.zugeordnetWeg.length} ${rechnungWort(v.zugeordnetWeg.length)} `
      + `${v.zugeordnetWeg.length === 1 ? "fällt" : "fallen"} weg — der Kasten behält die Nummer, `
      + `verliert aber den Betrag: ${mitKasten(v.zugeordnetWeg)}`);
  }
  if (v.zugeordnetStorniert.length) {
    zeilen.push(`${v.zugeordnetStorniert.length} ${rechnungWort(v.zugeordnetStorniert.length)} `
      + `im neuen Register storniert — bitte am Kasten ändern: ${mitKasten(v.zugeordnetStorniert)}`);
  }
  zeilen.push(`Eingegangen netto: ${euro(v.eingAlt)} → ${euro(v.eingNeu)}`);
  zeilen.push("Die Zuordnungen an den Kästen bleiben erhalten.");
  return {
    titel: "Rechnungsausgang ersetzen?",
    text: "Die neue Datei ersetzt den ganzen Rechnungsausgang des Hauses.",
    details: zeilen.join("\n"),
    okLabel: "Register ersetzen",
    gefahr: v.wegfallend > 0 || verlust,
    ...(verlust ? { wort: "ERSETZEN" } : {}),
  };
}
