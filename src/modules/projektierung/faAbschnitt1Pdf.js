// ============================================================
//  PROJEKTIERUNG · L'ABSCHNITT 1 « AUF- UND ABBAU FESTE ABSPERRUNG » EN PDF
//
//  Ordre du propriétaire, 17.11.2026 : « ça doit être en couleur ; le Vorlage
//  doit être exactement comme ce que je t'ai donné ». La feuille reprend donc
//  le formulaire du Sicherungsplan (132.0118V10, Abschnitt 1) tel que la maison
//  le reçoit : mêmes places, mêmes corps, mêmes cases, les valeurs en bleu
//  marine. Les cotes viennent des quatre plans d'exemple, mesurées au point.
//
//  Ce que la feuille NE porte PAS, parce que seul le SiPla-Workflow le donne :
//  le numéro du plan et de l'Abschnitt 1, la date d'entrée, le code QR, la
//  mention de signature électronique. À leur place : rien, ou la signature
//  tracée dans l'app. Aucun nom de personne n'est écrit ici : le pied de page
//  ne garde que la référence du formulaire.
//
//  pdf-lib est REÇU en paramètre, comme dans blatt.js. La feuille trace les
//  lignes de faAbschnitt1() sans rien décider.
// ============================================================
import { druckbar } from "./blatt.js";
import { umbrechen } from "./einweisungPdf.js";

export const FA1_SEITE = Object.freeze({ breite: 595, hoehe: 842, unten: 800, obenFolge: 50.7 });
/** Le bleu marine des valeurs saisies, comme sur le formulaire. */
export const FA1_BLAU = Object.freeze([0, 0, 128 / 255]);
const FUSSLINIE = [172 / 255, 168 / 255, 153 / 255];
const X = 54.8;            // le bord gauche du texte
const XR = 572;            // le bord droit du texte
const KASTEN = 6.5;        // le côté d'une case à cocher

const ABSATZ_AUSDEHNUNG = [
  "Es sind Arbeiten im Nachbargleis im Zusammenhang mit den Hauptarbeiten im gesperrten Arbeitsgleis (z.B.",
  "Seitenläufer bei Materialwagen, Fc Schotterentladung, Bediener Fas Fahrzeugen) erforderlich bzw. ist aufgrund",
  "der Arbeitsbreite davon auszugehen, dass sich die Arbeiten auf den Gleisbereich des Nachbargleises (2.",
  "Arbeitsgleis) ausdehnen:",
];
const ABSATZ_ABSPERRPOSTEN = [
  "Hinweis: Dieser Abschnitt findet nur Berücksichtigung, für den Fall, dass die BzS die Sicherungsmaßnahme",
  "Absperrposten festlegt. In diesem Fall gibt diese Festlegung einen Hinweis für das Sicherungsunternehmen, ob",
  "eine Absprache mit dem ausführenden Unternehmen erforderlich ist.",
  "Aufgrund der Art der Arbeiten, sowie der örtlichen und betrieblichen Verhältnisse stellt das ausführende",
  "Unternehmen jederzeit sicher, dass sich bei Auswahl des Sicherungsverfahrens „Absperrposten“ durch die BzS,",
  "Gruppen von zwei bzw. drei Beschäftigten im direkten Zugriffsbereich von einem Absperrposten aufhalten. Die",
  "Bestimmungen in der RRil 132.0118 sind zwingend zu beachten.",
];
const HINWEIS_BREITE = "* Hinweise: Die Angabe in m berücksichtigt den Abstand ab Achse Arbeitsgleis in Richtung Nachbargleis / bei Arbeiten neben dem Gleis wird der kleinste Abstand von Achse Betriebsgleis zur Arbeitsstelle angegeben.";
const ANLAGEN_FEST = "Skizze zu 1.3 und 1.6,";

/**
 * @param {object} pdfLib  le module pdf-lib déjà chargé
 * @param {object} a1      le résultat de faAbschnitt1()
 * @returns {Promise<{bytes: Uint8Array, seiten: number}>}
 */
export async function faAbschnitt1Pdf(pdfLib, a1) {
  const { PDFDocument, StandardFonts, rgb } = pdfLib;
  const doc = await PDFDocument.create();
  const normal = await doc.embedFont(StandardFonts.Helvetica);
  const fett = await doc.embedFont(StandardFonts.HelveticaBold);
  const S = FA1_SEITE;
  const schwarz = rgb(0, 0, 0);
  const blau = rgb(...FA1_BLAU);
  const w = Object.fromEntries((a1.felder || []).map((f) => [f.id, String(f.wert ?? "")]));
  doc.setTitle(druckbar(`Sicherungsplan Abschnitt 1 ${w.arbeiten || ""} ${a1.nummer || ""}`.trim()));

  const seiten = [];
  let page = null;
  let y = 0;                                           // le haut de la prochaine ligne, compté depuis le haut de la page
  const breiteVon = (t, size, f) => (f ? fett : normal).widthOfTextAtSize(druckbar(t), size);
  /** Un texte posé par le haut de sa ligne (comme le formulaire le mesure) ; rend sa largeur. */
  const text = (t, x, oben, { size = 10.3, f = false, farbe = schwarz } = {}) => {
    const s = druckbar(t);
    if (s) page.drawText(s, { x, y: S.hoehe - (oben + size * 0.995), size, font: f ? fett : normal, color: farbe });
    return breiteVon(s, size, f);
  };
  /** Des morceaux à la suite sur une ligne : [texte, style]. Rend l'abscisse de fin. */
  const folge = (x, oben, teile) => { let xx = x; for (const [t, stil] of teile) xx += text(t, xx, oben + ((stil && stil.dy) || 0), stil); return xx; };
  const mitte = (t, cx, oben, stil = {}) => text(t, cx - breiteVon(t, stil.size || 10.3, stil.f) / 2, oben, stil);
  const linie = (x0, o0, x1, o1, { breite = 0.9, farbe = schwarz, punkte = false } = {}) =>
    page.drawLine({ start: { x: x0, y: S.hoehe - o0 }, end: { x: x1, y: S.hoehe - o1 }, thickness: breite, color: farbe, ...(punkte ? { dashArray: [0.9, 1.3] } : {}) });
  const rahmen = (x0, o0, x1, o1) => page.drawRectangle({ x: x0, y: S.hoehe - o1, width: x1 - x0, height: o1 - o0, borderColor: schwarz, borderWidth: 0.9 });
  /** Une case, devant un texte qui commence à `xText` ; cochée : la croix bleue du formulaire. */
  const kasten = (xText, oben, an) => {
    const x0 = xText - 10.7; const o0 = oben + 3.4;
    page.drawRectangle({ x: x0, y: S.hoehe - (o0 + KASTEN), width: KASTEN, height: KASTEN, borderColor: schwarz, borderWidth: 0.7 });
    if (an) {
      // La croix épaisse du formulaire : elle déborde un peu de la case.
      linie(x0 - 0.8, o0 - 0.8, x0 + KASTEN + 0.8, o0 + KASTEN + 0.8, { breite: 1.5, farbe: blau });
      linie(x0 - 0.8, o0 + KASTEN + 0.8, x0 + KASTEN + 0.8, o0 - 0.8, { breite: 1.5, farbe: blau });
    }
  };
  /** Deux cases l'une après l'autre : « ☐ Ja ☒ Nein ». */
  const wahl = (oben, worte, wert, x2) => {
    kasten(66.9, oben, wert === worte[0]); text(worte[0], 66.9, oben);
    kasten(x2, oben, wert === worte[1]); text(worte[1], x2, oben);
  };

  const kopf = () => {
    text("Eingangsdatum:", 25, 17.5, { size: 7.6 });
    text("Abschnitt 1 Nr.:", 476.5, 17.5, { size: 7.6 });
    rahmen(25, 26, 579.5, 46);
    text("Sicherungsplan Nr.", 28.3, 28.3, { size: 12, f: true });
    folge(238.5, 28.3, [["zu Betra Nr. ", { size: 12, f: true }], [w.betra || "", { size: 12, farbe: blau }]]);
  };
  const neueSeite = () => {
    page = doc.addPage([S.breite, S.hoehe]);
    seiten.push(page);
    kopf();
    y = S.obenFolge;
  };
  /** Assez de place pour `hoch` points ? Sinon la suite passe à la page suivante. */
  const platz = (hoch) => { if (y + hoch > S.unten) neueSeite(); };
  /** Une valeur saisie, en bleu, sur autant de lignes qu'il lui faut. Rend le nombre de lignes. */
  const wert = (t, { x = X, size = 9.8, schritt = 12, breite = XR - x } = {}) => {
    const zeilen = t ? umbrechen(t, breite, (s) => normal.widthOfTextAtSize(s, size)) : [""];
    zeilen.forEach((z, i) => { if (i > 0) { y += schritt; platz(schritt); } text(z, x, y, { size, farbe: blau }); });
    return zeilen.length;
  };
  /** Un titre numéroté : « 1.2  Art der Arbeiten », avec sa suite en petit. */
  const titel = (nr, haupt, klein = "", ende = "") => {
    text(nr, 29.9, y, { f: true });
    const x1 = folge(X, y, [[haupt, { f: true }]]);
    const x2 = klein ? folge(x1, y + 2.5, [[klein, { size: 7.6 }]]) : x1;
    if (ende) text(ende, x2, y, { f: true });
  };

  /** Le tableau des points (Lf) : quatre colonnes, l'en-tête répété en haut d'une page nouvelle. Laisse `y` sous le tableau. */
  const SPALTEN = [79, 143.5, 285, 403, 551];
  const KOPF_TABELLE = [["Arbeitsort", "[km]"], ["Länge der punktuellen", "Arbeitsstelle [m]"], ["geplante Dauer der", "Arbeiten [min]"], ["Wie erfolgt der Weg zum", "nächsten Punkt"]];
  const punkteTabelle = (punkte) => {
    const kopfZeile = () => {
      rahmen(SPALTEN[0], y, SPALTEN[4], y + 26);
      SPALTEN.slice(1, 4).forEach((x) => linie(x, y, x, y + 26));
      KOPF_TABELLE.forEach(([a, b], i) => { const cx = (SPALTEN[i] + SPALTEN[i + 1]) / 2; mitte(a, cx, y + 0.8, { f: true }); mitte(b, cx, y + 13.2, { f: true }); });
      y += 26;
    };
    platz(26 + 28); kopfZeile();
    for (const p of punkte.length ? punkte : [{}]) {
      const zellen = [p.km, p.laengeM, p.dauerMin, p.weg].map((v, i) => umbrechen(druckbar(String(v ?? "")), SPALTEN[i + 1] - SPALTEN[i] - 5, (z) => breiteVon(z, 10.3, false)));
      const hoch = Math.max(1, ...zellen.map((z) => z.length)) * 12.4 + 2.5;
      if (y + hoch > S.unten) { neueSeite(); kopfZeile(); }
      rahmen(SPALTEN[0], y, SPALTEN[4], y + hoch);
      SPALTEN.slice(1, 4).forEach((x) => linie(x, y, x, y + hoch));
      zellen.forEach((z, i) => z.forEach((t, j) => text(t, SPALTEN[i] + 2.5, y + 1.2 + j * 12.4, { farbe: blau })));
      y += hoch;
    }
  };

  // ── Page 1 : l'en-tête du formulaire ─────────────────────────────────
  neueSeite();
  mitte("Sicherungsplan", 237.4, 45.6, { size: 13, f: true });
  mitte("(Notwendige Angaben eintragen, Zutreffendes ankreuzen, Nicht zutreffendes streichen)", 237.1, 61.9, { size: 6.5 });
  rahmen(25, 76, 449, 143.5);
  const zeit = (t) => { const m = String(t || "").match(/^(\S+)(?:\s+um\s+(\S+))?/); return m ? [m[1], m[2] || ""] : ["", ""]; };
  [["In Kraft ab", w.inKraft, 91.7, "Uhr,"], ["Außer Kraft ab", w.ausserKraft, 112.3, "Uhr"]].forEach(([label, val, oben, uhr]) => {
    const [datum, uhrzeit] = zeit(val);
    text(label, 117 - breiteVon(label, 12, true), oben, { size: 12, f: true });
    text(datum, 136.6, oben, { size: 12, farbe: blau });
    text("um", 227.7, oben, { size: 12, f: true });
    text(uhrzeit, 291.7, oben, { size: 12, farbe: blau });
    text(uhr, 356.2, oben, { size: 12, f: true });
  });
  text("1.", 29.9, 164.2, { size: 13, f: true });
  text("Angaben des ausführenden Unternehmens zur Arbeitsstelle", X, 164.2, { size: 13, f: true });

  // ── 1.1 ──────────────────────────────────────────────────────────────
  y = 185.9;
  titel("1.1", "Ausführendes Unternehmen ", "(Firma, Anschrift, E-Mail Adresse)", ":");
  y += 14.6; wert(w.unternehmen);
  if (w.email) { y += 14.1; wert(w.email); }
  // ── 1.2 ──────────────────────────────────────────────────────────────
  y += 17.4; platz(32); titel("1.2", "Art der Arbeiten");
  y += 14.6; wert(w.arbeiten);
  // ── 1.3 ──────────────────────────────────────────────────────────────
  y += 17.3; platz(150); titel("1.3", "Lage der Arbeitsstelle ", "siehe bemaßte Skizze einschließlich der Arbeitsbereiche für Maschinen/Geräte");
  y += 16.3; kasten(66.9, y, false); text("Bauablauf ist beigefügt (falls vorhanden)", 66.9, y);
  y += 16.3; kasten(66.9, y, Boolean(w.ort)); text(w.ort || "Bahnhof", 66.9, y);
  kasten(453.9, y, w.nebenDemGleis === "Ja"); text("Arbeiten neben dem Gleis", 453.9, y);
  y += 16.2; folge(66.2, y, [[w.ort === "Freie Strecke" ? "VzG-Strecken Nr.: " : "Betriebsstelle: ", {}], [w.betriebsstelle, { farbe: blau }]]);
  y += 16.3; text("Gleis(e)/Weiche(n)/Signal(e) Nr.", 66.2, y);
  wert(w.gleis, { x: 233.1, size: 10.3, schritt: 12.5 });
  y += 16.8; folge(66.2, y, [["von km: ", {}], [w.kmVon, { farbe: blau }]]); folge(233.1, y, [["bis km: ", {}], [w.kmBis, { farbe: blau }]]);
  y += 16.2; text("Art der Arbeitsstelle:", X, y);
  y += 17.9; kasten(66.9, y, Boolean(w.artArbeitsstelle));
  if (a1.art === "lf") {
    // Les signaux Lf : une « punktuelle Arbeitsstelle », un point par emplacement (lfAbschnitt1.js), dans le tableau du formulaire.
    text(`${w.artArbeitsstelle || "punktuelle Arbeitsstelle"}, (Angabe der einzelnen Punkte):`, 66.9, y);
    y += 16.3; punkteTabelle(Array.isArray(a1.punkte) ? a1.punkte : []);
  } else {
    folge(66.9, y, [[`${w.artArbeitsstelle} `, {}], ...(w.artArbeitsstelle === "feste Arbeitsstelle" ? [["(Arbeiten im gesamten oben angegebenen Arbeitsbereich, beinhaltet die Arbeitslänge)", { size: 7.6, dy: 2.5 }]] : [])]);
    y += 16.3; text("Länge der Arbeitsstelle (optional): m", X, y);
  }
  // ── 1.4 ──────────────────────────────────────────────────────────────
  y += 17.9; platz(46); titel("1.4", "Dauer der Arbeiten einschließlich Vor- und Nacharbeiten sowie Auf- und Abrüstzeiten von");
  y += 12.4; folge(X, y, [["Maschinen/Geräten innerhalb der Arbeitsstelle ", { f: true }], ["(am/von – bis, Datum, Uhrzeit)", {}]]);
  y += 15.2; wert(w.dauer, { x: 55.4 });
  // ── 1.5 / 1.5.1 ──────────────────────────────────────────────────────
  y += 16.8; platz(140); titel("1.5", "Beschreibung der Arbeitsstelle");
  y += 17.9; text("1.5.1 Allgemeine Angaben", 29.9, y, { f: true });
  y += 16.3; folge(X, y, [["Gleichzeitig an der Arbeitsstelle anwesende Beschäftigte: ", {}], [w.beschaeftigte, { farbe: blau }]]);
  y += 16.8; platz(92);
  const t = y;                                          // le haut du tableau des Arbeitsbreiten
  rahmen(55, t, 572.5, t + 66);
  linie(55, t + 25.5, 248.5, t + 25.5); linie(379, t + 25.5, 572.5, t + 25.5); linie(55, t + 51, 572.5, t + 51);
  linie(248.5, t, 248.5, t + 66); linie(379, t, 379, t + 66); linie(186, t + 25.5, 186, t + 66); linie(510, t + 25.5, 510, t + 66);
  for (const cx of [151.75, 475.75]) { mitte("Größte Arbeitsbreite in Richtung", cx, t, { f: true }); mitte("(Nachbargleis)", cx, t + 12.4, { f: true }); }
  for (const cx of [120.5, 444.5]) { mitte("Gleisbezeichnung /", cx, t + 25.4, { f: true }); mitte("Feldseite", cx, t + 37.9, { f: true }); }
  for (const cx of [217.25, 541.25]) { mitte("Angaben", cx, t + 25.4, { f: true }); mitte("[m]*", cx, t + 37.9, { f: true }); }
  ["Arbeitsgleis", "(Bezeichnung) /", "Angaben zur Feldseite", "(Lage)"].forEach((z, i) => mitte(z, 313.75, t + i * 12.45, { f: true }));
  // Chaque valeur reste dans sa case (bord droit) : le corps descend jusqu'à 7, puis le texte passe sur deux lignes.
  const zelle = (v, x, rechts) => {
    const breite = rechts - x - 2;
    for (let size = 10.3; size >= 7; size -= 0.5) if (breiteVon(v, size, false) <= breite) { text(v, x, t + 52 + (10.3 - size) / 2, { farbe: blau, size }); return; }
    const zeilen = umbrechen(druckbar(v), breite, (z) => breiteVon(z, 6, false));
    const zwei = zeilen.length > 2 ? [zeilen[0], zeilen.slice(1).join(" ")] : zeilen;
    zwei.forEach((z, i) => {
      let s = z;
      while (s.length > 1 && breiteVon(s, 6, false) > breite) s = s.slice(0, -2) + "…";
      text(s, x, t + 51.8 + i * 6.6, { farbe: blau, size: 6 });
    });
  };
  [[w.breiteLinksGleis, 58.1, 186], [w.breiteLinksM, 189.2, 248.5], [w.arbeitsgleis, 251.6, 379], [w.breiteRechtsGleis, 382.2, 510], [w.breiteRechtsM, 513.3, 572.5]].forEach(([v, x, rechts]) => zelle(v, x, rechts));
  umbrechen(HINWEIS_BREITE, XR - X, (s) => normal.widthOfTextAtSize(s, 7.6)).forEach((z, i) => text(z, X, t + 68.3 + i * 9.2, { size: 7.6 }));
  y = t + 90.5; folge(X, y, [["Räumzeit (Arbeitsgleis): ", {}], [w.raeumzeit, { farbe: blau }]]);
  y += 16.2; platz(72);
  ABSATZ_AUSDEHNUNG.forEach((z, i) => text(z, X, y + i * 12.5));
  y += 12.5 * (ABSATZ_AUSDEHNUNG.length - 1) + 16.3; wahl(y, ["Ja", "Nein"], w.ausdehnung, 100.5);
  // ── 1.5.2 ────────────────────────────────────────────────────────────
  y += 17.9; platz(60); text("1.5.2 Einsatz von Fahrzeugen, Maschinen und Geräte", 29.9, y, { f: true });
  /** Un mot souligné au milieu d'une ligne, comme « mit » et « ohne » sur le formulaire. */
  const unterstrichen = (vor, wort, nach) => {
    const x0 = X + breiteVon(vor, 10.3, false);
    folge(X, y, [[vor, {}], [wort, {}], [nach, {}]]);
    linie(x0, y + 11.7, x0 + breiteVon(wort, 10.3, false), y + 11.7, { breite: 0.5 });
  };
  y += 16.2; unterstrichen("Einsatz von Fahrzeugen/Maschinen ", "mit", " maschineneigener Warnanlage (Anzahl, Art, Länge):");
  y += 24.4; platz(14); wert(w.mitWarnanlage, { size: 10.3, schritt: 12.5 });
  y += 16.3; platz(42); unterstrichen("Einsatz von Fahrzeugen/Maschinen/Geräten ", "ohne", " maschineneigene Warnanlage (Anzahl, Art der Fahrzeuge,");
  y += 12.5; folge(X, y, [["maschineneigener Störschallpegel L", {}], ["N", { size: 7, dy: 4.6 }], [" in dB(A)):", {}]]);
  y += 14; platz(14); wert(w.ohneWarnanlage, { size: 10.3, schritt: 12.5 });
  y += 16.3; platz(12); text("Maximale Entfaltungslänge der Maschinen über den Arbeitsbereich hinaus:", X, y);
  y += 14; platz(14); wert(w.entfaltung, { size: 10.3, schritt: 12.5 });
  y += 16.3; platz(28); text("Anzahl der Seitenläufer (z.B. beim Einsatz von GBM im Fließbandverfahren inkl. Seitenläufer von MFS, Slps oder", X, y);
  y += 12.4; folge(X, y, [["bei DUA): ", {}], [w.seitenlaeufer, { farbe: blau }]]);
  // ── 1.6 ──────────────────────────────────────────────────────────────
  y += 17.9; platz(56); titel("1.6", "Wege zur und von der Arbeitsstelle bzw. für Baustellenlogistik");
  y += 16.3; text("Der Zutritt zur Arbeitsstelle ist wie folgt vorgesehen (zusätzliche Angaben zur Skizze):", X, y);
  y += 12.4; text("(Benennung der genauen Eintrittsstelle, Festlegung eines Sammelplatzes, Treffen Sammelplatz gemeinsamer Zugang, etc.)", X, y, { size: 7.6 });
  y += 11.4; wert(w.zugang);
  // ── 1.7 ──────────────────────────────────────────────────────────────
  y += 17.3; platz(40); titel("1.7", "Weitere Angaben ", "(z. B. bei Maschinen: Sicherung der Ausgänge zum Nachbargleis werden gemäß § 4 (8) Nr. 2 DGUV Vorschrift 78 verriegelt,");
  y += 12.5; text("Sicherheitsabstand von Maschinen und Geräten, Auf- und Abrüsten von Maschinen):", X, y, { size: 7.6 });
  y += 11.3; wert(w.weitere);
  // ── 1.8 ──────────────────────────────────────────────────────────────
  y += 17.4; platz(126); titel("1.8", "Einsatz von Absperrposten - Festlegung des ausführenden Unternehmens -");
  y += 16.2; ABSATZ_ABSPERRPOSTEN.forEach((z, i) => text(z, X, y + i * 12.5));
  y += 12.5 * (ABSATZ_ABSPERRPOSTEN.length - 1) + 16.3; wahl(y, ["Ja", "Nein"], w.absperrposten, 100.5);
  // ── 1.9 ──────────────────────────────────────────────────────────────
  y += 17.9; platz(46); titel("1.9", "Weitere an den Arbeiten beteiligte Unternehmen (Hinweis für die BzS)");
  y += 14.6; wahl(y, ["zutreffend", "nicht zutreffend"], w.weitereUnternehmen, 135.7);
  y += 14.7; wert(w.nachunternehmen);
  // ── 1.10 ─────────────────────────────────────────────────────────────
  y += 17.8; platz(32); text("1.10 Mindestdauer von Sperrpausen", 29.9, y, { f: true });
  y += 16.8; wahl(y, ["zutreffend", "nicht zutreffend"], w.sperrpausen, 135.7);
  // ── 1.11 ─────────────────────────────────────────────────────────────
  y += 17.9; platz(46); text("1.11 Vertragliche Regelungen zur Ausschaltung von ATWS-Ketten (Hinweis für die BzS)", 29.9, y, { f: true });
  y += 12.5;
  let xx = folge(X, y, [["Es gibt vertragliche Regelungen zum Ausschalten von ATWS-Ketten ", {}]]);
  for (const wort of ["Ja", "Nein"]) { kasten(xx + 12.7, y, w.atwsKetten === wort); xx = folge(xx + 12.7, y, [[`${wort} `, {}]]); }
  y += 16.3; text("Bei \"Ja\": folgende vertragliche Regelungen wurden getroffen:", X, y);
  // ── Anlagen, nom, date, signature ────────────────────────────────────
  y += 17.3; platz(100);
  const anlagen = w.anlagen || "";
  const fest = anlagen.startsWith(ANLAGEN_FEST);
  folge(29.9, y, [["Anlagen: ", { f: true }], [fest ? ANLAGEN_FEST : "", {}]]);
  y += 12.5; wert(fest ? anlagen.slice(ANLAGEN_FEST.length).trim() : anlagen, { x: 50.5 });
  y += 43.3;
  const u = a1.unterschrift || null;
  text([w.name, w.telefon].filter(Boolean).join(", "), 29.9, y, { size: 9.8, farbe: blau });
  // La date saisie dans l'app (ligne « Datum ») l'emporte ; sans elle, la date de la signature, comme avant.
  text(("datum" in w ? w.datum : "") || (u && u.datumText) || "", 338.3, y, { size: 9.8, farbe: blau });
  if (u && u.bild) {
    try {
      const bild = await doc.embedPng(u.bild);
      // La signature tracée dans l'app, à ses proportions, posée sur sa ligne.
      const k = Math.min(160 / bild.width, 36 / bild.height);
      page.drawImage(bild, { x: 412.5, y: S.hoehe - (y + 12), width: bild.width * k, height: bild.height * k });
    } catch { /* une image illisible ne casse pas la feuille : la ligne reste vide */ }
  }
  for (const [x0, x1] of [[29.9, 326], [338.3, 400], [412.5, 576]]) linie(x0, y + 12.9, x1, y + 12.9, { breite: 0.8, punkte: true });
  text("(Ausführendes Unternehmem: Name in Druckbuchstaben, Telefon-Nr.)", 29.9, y + 14.7, { size: 7.6 });
  text("(Datum)", 338.3, y + 14.7, { size: 7.6 });
  text("(Unterschrift)", 412.5, y + 14.7, { size: 7.6 });

  // ── Le pied de chaque page ───────────────────────────────────────────
  seiten.forEach((p, i) => {
    page = p;
    linie(25, 811.25, 580, 811.25, { breite: 0.5, farbe: rgb(...FUSSLINIE) });
    text(`Seite ${i + 1}`, 25, 815.7, { size: 7.6 });
    if (i === 0) mitte("132.0118V10 Sicherungsplan (Muster), Version 2.0", 270.5, 815.8, { size: 6 });
    const gueltig = "Gültig ab: 01.05.2026";
    text(gueltig, 580.1 - breiteVon(gueltig, 6, false), 815.8, { size: 6 });
  });
  return { bytes: await doc.save(), seiten: seiten.length };
}
