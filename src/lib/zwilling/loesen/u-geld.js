// ============================================================
//  DER ZWILLING LÖST · GELD (FONCTIONS-1, 24.12.2026 ; Chef 23:08) — `rechnung`, `zahlung`, `zuordnung`, `defizit`. PUR : die Knöpfe ; die Türen stehen in u-geld-tueren.js.
//  Eine Lösung : { id, ursache, knopf(n, dinge), wirkung(n, dinge), haupt, einzeln, porte, args(dinge, { eingabe }), recht, sonst, eingabe? }
//  `recht` : die Schreibrechte, von denen eines genügt ; `sonst` : das Profil, das die Aufgabe bekommt, wenn die eigene Rolle nicht schreiben darf.
//  `eingabe` : ein Wert, den die Person an Ort und Stelle gibt. Nichts geht von hier an Lexoffice oder an einen Kunden.
// ============================================================
export const GELD_TUER = Object.freeze({ PASSEND: "geldRechnungPassend", NUMMER: "geldRechnungNummer", BEZAHLT: "geldRechnungBezahlt", KOSTEN: "geldKostenEntscheiden", KOSTEN_ORT: "geldKostenBaustelle", AUFGABE: "geldAufgabe" });

const L = (l) => (Array.isArray(l) ? l.filter(Boolean) : []), txt = (v) => String(v == null ? "" : v).trim();
const n1 = (n, ein, viele) => (n === 1 ? ein : viele(n));
const ids = (dinge) => L(dinge).map((d) => txt(typeof d === "object" ? d.id : d)).filter(Boolean);
/** « k:x » (in einem Bündel) und « kosten:x » sind dieselbe Kostenposition. */
export const dingTeile = (id) => { const m = /^([a-z-]+):([\s\S]*)$/u.exec(txt(id)); return m ? { art: m[1] === "k" ? "kosten" : m[1], schluessel: m[2] } : { art: "", schluessel: txt(id) }; };
const kennung = (d) => txt(d && typeof d === "object" ? d.id : d);
const nurArt = (...arten) => (d) => arten.includes(dingTeile(typeof d === "object" ? d.id : d).art);

const RECHNUNG = { recht: ["ln"], sonst: "lnb", passt: (d) => nurArt("ergebnis", "bau", "baustelle", "rechnungfehlt", "projekt")(d) || /^kompass:rechnung_fehlt:/u.test(kennung(d)) }, ZAHLUNG = { recht: ["ln"], sonst: "lnb", passt: (d) => nurArt("rechnung")(d) || /^kompass:rechnung_ueberfaellig:/u.test(kennung(d)) }, KOSTEN = { recht: ["kosten"], sonst: "statistiker", passt: nurArt("kosten", "kosten-gruppe") }, DEFIZIT = { ursache: "defizit", recht: null, einzeln: true, porte: "geldAufgabe", passt: (d) => nurArt("ergebnis", "bau", "baustelle", "projekt")(d) || /^kompass:defizit/u.test(kennung(d)) };

export const GELD_LOESUNGEN = Object.freeze([
  // --- Rechnung fehlt
  { ...RECHNUNG, recht: null, id: "rechnung-aufgabe", ursache: "rechnung", haupt: true, einzeln: true, porte: GELD_TUER.AUFGABE,
    knopf: (n) => n1(n, "Rechnung schreiben lassen", (z) => `${z} Rechnungen schreiben lassen`), wirkung: (n) => n1(n, "Das LN-Management bekommt eine Aufgabe: diese Rechnung schreiben.", (z) => `Das LN-Management bekommt eine Aufgabe mit allen ${z} Baustellen.`),
    args: (dinge) => ({ dinge: ids(dinge), an: "lnb", art: "rechnung" }) },
  { ...RECHNUNG, id: "rechnung-passend", ursache: "rechnung", haupt: false, einzeln: true, porte: GELD_TUER.PASSEND,
    knopf: (n) => n1(n, "Passende Rechnung zuordnen", (z) => `Passende Rechnungen für ${z} Baustellen zuordnen`),
    wirkung: () => "Nimmt die Rechnung aus dem Rechnungsausgang, die eindeutig zu Baustelle und Woche passt, und trägt ihre Nummer im Plan ein. Ohne eindeutige Rechnung bleibt die Woche offen.",
    args: (dinge) => ({ dinge: ids(dinge) }) },
  { ...RECHNUNG, id: "rechnung-nummer", ursache: "rechnung", haupt: false, einzeln: true, nurEinzeln: true, porte: GELD_TUER.NUMMER, eingabe: { art: "text", wort: "Rechnungsnummer" },
    knopf: () => "Rechnungsnummer eintragen", wirkung: () => "Trägt die Nummer bei den offenen Wochen dieser Baustelle ein.",
    args: (dinge, { eingabe = "" } = {}) => ({ dinge: ids(dinge).slice(0, 1), nr: txt(eingabe) }) },
  // --- Zahlung überfällig
  { ...ZAHLUNG, recht: null, id: "zahlung-nachfassen", ursache: "zahlung", haupt: true, einzeln: true, porte: GELD_TUER.AUFGABE,
    knopf: (n) => n1(n, "Beim Kunden nachfassen lassen", (z) => `Bei ${z} Rechnungen nachfassen lassen`), wirkung: () => "Die Verwaltung bekommt eine Aufgabe bis morgen: beim Kunden nach der Zahlung fragen. An den Kunden geht von hier nichts.",
    args: (dinge) => ({ dinge: ids(dinge), an: "verwaltung", art: "zahlung" }) },
  { ...ZAHLUNG, id: "zahlung-bezahlt", ursache: "zahlung", haupt: false, einzeln: true, porte: GELD_TUER.BEZAHLT, eingabe: { art: "tag", wort: "Bezahlt am", vor: "heute" },
    knopf: (n) => n1(n, "Als bezahlt eintragen", (z) => `${z} Rechnungen als bezahlt eintragen`), wirkung: () => "Trägt den Zahlungseingang mit diesem Tag ein.",
    args: (dinge, { eingabe = "" } = {}) => ({ dinge: ids(dinge), datum: txt(eingabe) }) },
  // --- Kosten ohne Baustelle
  { ...KOSTEN, id: "zuordnung-annehmen", ursache: "zuordnung", haupt: true, einzeln: true, porte: GELD_TUER.KOSTEN,
    knopf: (n) => n1(n, "Vorschlag annehmen", (z) => `Alle ${z} Vorschläge annehmen`), wirkung: () => "Die Kosten gehen auf die Baustelle, die der Vorschlag nennt. Kosten ohne gefundene Baustelle bleiben offen.",
    args: (dinge) => ({ dinge: ids(dinge), status: "bestaetigt" }) },
  { ...KOSTEN, id: "zuordnung-ort", ursache: "zuordnung", haupt: false, einzeln: true, porte: GELD_TUER.KOSTEN_ORT, eingabe: { art: "wahl", wort: "Baustelle", quelle: "baustellen" },
    knopf: () => "Andere Baustelle", wirkung: () => "Die Kosten gehen auf die Baustelle, die du wählst.",
    args: (dinge, { eingabe = "" } = {}) => ({ dinge: ids(dinge), baustelle: txt(eingabe) }) },
  { ...KOSTEN, id: "zuordnung-alle", ursache: "zuordnung", haupt: false, einzeln: true, porte: GELD_TUER.KOSTEN,
    knopf: () => "Auf alle Baustellen verteilen", wirkung: () => "Die Kosten gehören zu keiner einzelnen Baustelle und werden auf alle verteilt.",
    args: (dinge) => ({ dinge: ids(dinge), status: "abgelehnt" }) },
  { ...KOSTEN, recht: null, id: "zuordnung-aufgabe", ursache: "zuordnung", haupt: false, einzeln: true, porte: GELD_TUER.AUFGABE,
    knopf: () => "Aufgabe an Statistik", wirkung: () => "Die Statistik bekommt eine Aufgabe: diese Kosten einer Baustelle zuordnen.", args: (dinge) => ({ dinge: ids(dinge), an: "statistiker", art: "zuordnung" }) },
  // --- Im Minus
  { ...DEFIZIT, id: "defizit-pruefen", haupt: true, knopf: (n) => n1(n, "Ursache prüfen lassen", (z) => `Ursache bei ${z} prüfen lassen`), wirkung: () => "Die Statistik bekommt eine Aufgabe bis morgen: Kosten, Rechnungen und Stunden prüfen.", args: (dinge) => ({ dinge: ids(dinge), an: "statistiker", art: "defizit" }) },
  { ...DEFIZIT, id: "defizit-nachtrag", haupt: false, knopf: () => "Nachtrag prüfen lassen", wirkung: () => "Die Projektleitung bekommt eine Aufgabe: Nachtrag prüfen und beim Kunden anmelden. An den Kunden geht von hier nichts.", args: (dinge) => ({ dinge: ids(dinge), an: "projektmanager", art: "nachtrag" }) },
  { ...DEFIZIT, id: "defizit-rechnung", haupt: false, knopf: () => "Rechnung schreiben lassen", wirkung: () => "Das LN-Management bekommt eine Aufgabe: fehlende Rechnung schreiben.", args: (dinge) => ({ dinge: ids(dinge), an: "lnb", art: "rechnung" }) },
].map(Object.freeze));

/** Die Knöpfe einer Ursache für ein Profil : wer nicht schreiben darf, bekommt nie einen toten Knopf, sondern die Aufgabe an den Dienst zuerst. `darf(bereich)` : darfSchreiben des Profils. */
export function geldKnoepfe(ursache, darf) {
  const l = GELD_LOESUNGEN.filter((x) => x.ursache === ursache && (!x.recht || x.recht.some((b) => darf(b))));
  return l.some((x) => x.haupt) || !l.length ? l : l.map((x, i) => (i ? x : { ...x, haupt: true }));
}
