// ============================================================
//  V2 · C2-EQUIPE (lot 3, compte 2) — NOUVEAU CHANTIER : LA MODIFICATION CHIFFRÉE ET LES HYPOTHÈSES DE L'A/B (concept 7.7).
//  AJOUT SEULEMENT : `neueBaustellePruefen`, `vergleichAB` et `variante` ne changent pas. Ce fichier y ajoute ce que
//  7.7 demande encore :
//   · « Variante sans solution. Proposer une modification précise et CHIFFRÉE, telle qu'obtenir un renfort pour lundi
//     ou négocier un autre créneau » : le renfort est rejoué sur copie (fictif, donc « zu bestätigen ») et l'on dit
//     combien de Std. il rend ; l'autre date est la date possible la plus proche ;
//   · « Toute division de l'équipe exige une règle du projet qui l'autorise » : jamais proposée sans `teilbar: true` ;
//   · « L'utilisateur voit quelles hypothèses ont été modifiées et les effets sur les contrats protégés ».
//  Copie seulement : rien n'est écrit, réservé ni envoyé ; aucun projet n'est créé (Projekte : manuell).
//  PUR.
// ============================================================
import { neueBaustellePruefen, vergleichAB } from "./neueBaustelle.js";
import { gesamtPruefen, variante, ZUSTAND } from "./gesamt.js";
import { stundenText as std, tagVon } from "../kern/index.js";

const liste = (x) => (Array.isArray(x) ? x : []);
const TAG_MS = 86400000;
const tagAbstand = (a, b) => Math.abs(Date.UTC(...a.split("-").map((n, i) => Number(n) - (i === 1 ? 1 : 0))) - Date.UTC(...b.split("-").map((n, i) => Number(n) - (i === 1 ? 1 : 0)))) / TAG_MS;

/** Les renforts fictifs d'une colonne : par fonction, le plus grand manque d'une journée ; chacun valable sur tout le séjour. */
function verstaerker(vorlage, spalte, meine) {
  const proFunktion = new Map();
  for (const x of meine) {
    const n = new Map();
    for (const f of x.fehlend.filter((f) => f.domaene === "personal")) n.set(f.funktion, (n.get(f.funktion) || 0) + f.anzahl);
    for (const [f, a] of n) proFunktion.set(f, Math.max(proFunktion.get(f) || 0, a));
  }
  const segs = spalte.segmente.map((s) => ({ von: s.von, bis: s.bis }));
  const out = [];
  for (const [f, a] of [...proFunktion].sort((x, y) => (x[0] < y[0] ? -1 : 1))) {
    for (let i = 0; i < a; i++) {
      out.push({ typ: "person", id: `verstaerkung-${f}-${i + 1}@${spalte.tag}`, verfuegbar: segs,
        eigenschaften: { funktionen: { [f]: { gueltig: segs } }, sperren: [], nein: [], unsicher: [], fiktiv: true,
          baustellen: [vorlage.baustelle], anzeige: `Verstärkung ${f}` } });
    }
  }
  return { personen: out, proFunktion };
}

/**
 * @param {object} welt     le monde de `gesamtPruefen` (sans le nouveau chantier)
 * @param {object} vorlage  comme `neueBaustellePruefen` (+ `teilbar` : la règle du projet qui autorise la division)
 * @param {Array}  termine  Segment[] : un départ par colonne
 */
export function aenderungBeziffern(welt, vorlage, termine = []) {
  const r = neueBaustellePruefen(welt, vorlage, termine);
  const moeglich = r.spalten.filter((s) => s.zustand !== ZUSTAND.NICHT_MOEGLICH).map((s) => s.tag);
  const teilbar = vorlage && vorlage.teilbar === true;
  const spalten = r.spalten.map((s) => {
    const basis = { tag: s.tag, zustand: s.zustand, minuten: { ...s.minuten }, verletzt: s.verletzt };
    if (s.zustand !== ZUSTAND.NICHT_MOEGLICH) return { ...basis, vorschlag: null, text: s.text };
    const praefix = `${vorlage.engagementId}@${s.tag}`;
    const meine = s.ergebnis.jeEngagement.filter((x) => x.engagementId === praefix || x.engagementId.startsWith(`${praefix}#`));
    const sonst = [...new Set(meine.flatMap((x) => x.fehlend.filter((f) => f.domaene !== "personal").map((f) => f.typ || f.domaene)))].sort();
    const { personen, proFunktion } = verstaerker(vorlage, s, meine);
    let verstaerkung = null;
    if (personen.length) {
      const mit = neueBaustellePruefen(variante(welt, { plusRessourcen: personen }), vorlage, [s.start]).spalten[0];
      const was = [...proFunktion].map(([f, a]) => `${a} × ${f}`).join(", ");
      const reicht = mit.zustand !== ZUSTAND.NICHT_MOEGLICH;
      verstaerkung = {
        personen: personen.map((p) => p.id), funktionen: Object.fromEntries(proFunktion), reicht, zustand: mit.zustand,
        minutenVorher: { bereit: s.minuten.bereit, bedingt: s.minuten.bedingt }, minutenNachher: { bereit: mit.minuten.bereit, bedingt: mit.minuten.bedingt },
        verletzt: mit.verletzt,
        text: reicht
          ? `Mit Verstärkung ${was} am ${s.tag}: ${std(mit.minuten.bereit + mit.minuten.bedingt)} von ${std(mit.minuten.gefordert)} möglich (vorher ${std(s.minuten.bereit + s.minuten.bedingt)}), unter Bedingung: Zusage der Verstärkung fehlt.`
            + (mit.verletzt.length ? ` Schlechter würde: ${mit.verletzt.map((v) => `${v.engagementId}${v.geschuetzt ? " (geschützt)" : ""}`).join(", ")}.` : " Geschützte Einsätze bleiben unverändert.")
          : `Verstärkung ${was} am ${s.tag} reicht nicht${sonst.length ? `: es fehlt außerdem ${sonst.join(", ")}` : ""}.`,
      };
    }
    const naechster = moeglich.slice().sort((a, b) => tagAbstand(a, s.tag) - tagAbstand(b, s.tag) || (a < b ? -1 : 1))[0] || null;
    const andererTermin = naechster
      ? { tag: naechster, text: `Anderer Termin: ${naechster} ist möglich (${r.spalten.find((x) => x.tag === naechster).text.replace(/^\S+: /, "").replace(/\.$/, "")}).` }
      : { tag: null, text: "Kein anderer getesteter Termin ist möglich." };
    const teilung = teilbar
      ? "Das Projekt erlaubt eine Teilung des Teams; sie wird nur auf ausdrückliche Anfrage geprüft."
      : "Teilung des Teams nicht vorgeschlagen: keine Projektregel erlaubt sie.";
    return { ...basis, vorschlag: { verstaerkung, andererTermin, teilung }, text: [verstaerkung && verstaerkung.text, andererTermin.text, teilung].filter(Boolean).join(" ") };
  });
  return { kopie: true, schreibt: false, moeglicheTermine: moeglich, spalten };
}

/** Les hypothèses d'une variante, en allemand, lisibles. */
function annahmen(a = {}) {
  const out = [];
  for (const p of liste(a.plusRessourcen)) out.push(`+ Person ${(p.eigenschaften && p.eigenschaften.anzeige) || p.id}${p.eigenschaften && p.eigenschaften.fiktiv ? " (fiktiv, Zusage fehlt)" : ""}`);
  for (const id of liste(a.ohneRessourcen)) out.push(`− Person ${id} fällt weg`);
  for (const e of liste(a.plusEngagements)) out.push(`+ Einsatz ${e.engagementId}${e.segment ? ` am ${tagVon(e.segment.von)}` : ""}`);
  for (const id of liste(a.ohneEngagements)) out.push(`− Einsatz ${id} entfällt`);
  for (const f of liste(a.plusFahrzeuge)) out.push(`+ Fahrzeug ${f.id}`);
  for (const id of liste(a.ohneFahrzeuge)) out.push(`− Fahrzeug ${id} fällt weg`);
  if (typeof a.aendern === "function") out.push("weitere Änderung am Modell (nicht einzeln beschrieben)");
  return out;
}

/**
 * A/B avec les hypothèses modifiées et l'effet sur les engagements protégés (7.7, dernier point).
 * → { ...vergleichAB, annahmen: { a: [], b: [] }, geschuetzt: [{ engagementId, basis, a, b }], text }
 */
export function annahmenAB(welt, a = {}, b = {}) {
  const ab = vergleichAB(welt, a, b);
  const basis = gesamtPruefen(welt);
  const zA = new Map(ab.a.ergebnis.jeEngagement.map((x) => [x.engagementId, x.zustand]));
  const zB = new Map(ab.b.ergebnis.jeEngagement.map((x) => [x.engagementId, x.zustand]));
  const geschuetzt = basis.jeEngagement.filter((x) => x.geschuetzt)
    .map((x) => ({ engagementId: x.engagementId, basis: x.zustand, a: zA.get(x.engagementId) || "entfällt", b: zB.get(x.engagementId) || "entfällt" }));
  const an = { a: annahmen(a), b: annahmen(b) };
  const geaendert = geschuetzt.filter((g) => g.a !== g.basis || g.b !== g.basis);
  const text = `${ab.a.name}: ${an.a.length ? an.a.join("; ") : "keine Annahme geändert"}. ${ab.b.name}: ${an.b.length ? an.b.join("; ") : "keine Annahme geändert"}. `
    + (geschuetzt.length
      ? (geaendert.length ? `Geschützte Einsätze: ${geaendert.map((g) => `${g.engagementId} ${g.basis} → ${ab.a.name} ${g.a}, ${ab.b.name} ${g.b}`).join("; ")}.` : "Geschützte Einsätze bleiben in beiden Varianten unverändert.")
      : "Keine geschützten Einsätze.")
    + ` ${ab.text}`;
  return { ...ab, annahmen: an, geschuetzt, text };
}
