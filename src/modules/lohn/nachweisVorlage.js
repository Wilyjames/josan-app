// ============================================================
//  LA VORLAGE, CELLULE PAR CELLULE — Bloc 15b (Wortlaut 65/66).
//
//  « comprend cela en profondeur prceque tu dois le remplir de cette
//    facon » — l'exemple rempli d'Abdullahi (docs/vorlagen/
//    2026-Nachweis-Beispiel-Abdullahi.xls) et le template vide
//    (Vorlage_Nachweis_leer.pdf, décodé dans docs/VORLAGE-NACHWEIS.md)
//    dictent CHAQUE section. Ce module est PUR : il transforme la sortie
//    de nachweisMonat en cellules du template — le rendu (PDF, écran)
//    consomme ces cellules, jamais un deuxième calcul.
//
//  Sections, dans l'ordre du gabarit :
//   1. En-tête : Josan GmbH · Stundenzettel – Zusammenstellung ;
//      Mitarbeiter, Monat, Jahr, Stand-Arbeitsvertrag ; à droite les
//      compteurs Grundlohn / Zus. Lohnk. / Ges. Lohn (Stunden).
//   2. Le damier : 100…425, puis Krank/Urlaub/Feiertag/UP (couleurs du
//      template), puis AZK Aufbau (−) / Abbau (+) / Vormonat / NEU.
//      03.09.2026 (Q10) : entre les codes et Krank, la case « (offen) »
//      apparaît le jour où des heures n'ont pas de code — et ce jour-là
//      seulement, pour que le damier reste la somme des lignes.
//   3. Le tableau journalier : Tag Datum als von bis Pause Std. ÜZ NZ SZ
//      FZ Baustelle VMA — dernière ligne Gesamt.
//   4. Le panneau Lohnkosten : Funktion | Total | Menge | Summe —
//      Grundlohn, une ligne PAR code (Zusatz seul), les catégories au
//      Grundlohn nu, AZK Auf/Ab (compteurs, pas de paie), ÜZ/NZ/SZ/FZ
//      en %, puis Std.+Zulagen / VMA / Gesamt.
//      06.09.2026 (décision 39) : quand un mois est à cheval sur DEUX
//      versions d'une même règle de Zuschlag, la place de cette majoration
//      porte une ligne PAR version (taux · heures · €). Le damier, lui,
//      ne gagne aucune case.
// ============================================================
import { FUNKTIONS_KATALOG, ZEIT_KATEGORIEN, AUSFALL_MOTIVE } from "../../lib/funktionen.js"; import { schalterAn as nvSchalterAn } from "../../data/backendFlag.js"; export const NACHWEIS_PDF_AZK_FOLGEMONAT_SCHALTER = "lohn:nachweis_pdf_azk_folgemonat";   /* L16 (M1.ba-03) : interrupteur AUS — le PDF porte les lignes AZK « Folgemonat » de l écran (NachweisTab.jsx:448) : ses lignes refont le Gesamt */
import { festsatzImplizit } from "./nachweisFestsatz.js"; import { tt } from "../../i18n.js"; import { tageOhneIstzeit } from "./components/IstzeitFehltHinweis.jsx"; import { zuschlagSatzLabel } from "./nachweis.js"; // T5 #13 : la MEME question que l'ecran (456df84a0), posee une fois — pose EN FIN DE LIGNE, ce fichier est cite par numero de ligne

/** 05.09.2026 · BEFUND LNS-005 — L'ÉTIQUETTE DE LA LIGNE VMA DU PANNEAU.
 *  « Lohnkosten-VMA » quand elle est VERSÉE — le nom du gabarit, inchangé ;
 *  sinon elle dit qu'elle n'est qu'une information, et « Lohnkosten-Gesamt »
 *  ne la compte pas. UNE fonction pour le PDF et pour l'écran : deux
 *  formulations divergeraient au premier correctif. */
export const vmaLabel = (lk) => (lk && lk.vmaHinweis
  ? tt("VMA (Hinweis — nicht ausgezahlt)") : tt("Lohnkosten-VMA")); export const mindestLabel = (lk) => tt("Mindestvergütung 8 h (Aufstockung)") + (lk && lk.mindestTage ? ` · ${lk.mindestTage} ${lk.mindestTage === 1 ? tt("Tag") : tt("Tage")}` : "");   // R3.3 : la ligne du plancher, même mot à l écran et au PDF

const R2 = (x) => Math.round((+x || 0) * 100) / 100;

// Les couleurs des catégories, telles qu'imprimées sur le template.
export const VORLAGE_FARBEN = {
  krank: "#F2D24B", urlaub: "#7EA6E0", feiertag: "#E06666", up: "#F0A45C",
  azk: "#93C47D", grundlohn: "#D9D9D9",
};

/** LE GABARIT VIERGE — Wortlaut 229 (29.09.2026) : « il faut créer un
 *  nouveau template de nachweis qui est exactement dans le fond et la forme
 *  la même chose mais juste avec les nouvelles fonctions ajoutées ». Mêmes
 *  sections, mêmes cases, mêmes libellés que `nachweisVorlageDaten` ; les
 *  valeurs sont VIDES (jamais un zéro : un gabarit ne compte rien) ; et le
 *  damier comme le panneau Lohnkosten portent une case ou une ligne PAR
 *  FONCTION DU CATALOGUE ACTIF — les treize du gabarit officiel plus celles
 *  que la maison a ajoutées (`setEigeneFunktionen`, appelée par `normSd`).
 *  Les pourcentages des majorations sont ceux que le gabarit officiel
 *  imprime (docs/VORLAGE-NACHWEIS.md §4.5), sauf si la maison en donne
 *  d'autres (`zuschlaege`). Pur : l'appelant a déjà lu les Stammdaten. */
export function leereVorlageDaten({ zuschlaege = null } = {}) {
  const zk = (id) => ZEIT_KATEGORIEN.find((z) => z.id === id);
  const kopf = {
    firma: "Josan GmbH", titel: "Stundenzettel – Zusammenstellung",
    mitarbeiter: "", monat: "", jahr: "", standArbeitsvertrag: "",
    zaehlerRechts: [
      { label: "Grundlohn", wert: "", einheit: "Stunden" },
      { label: "Zus. Lohnk.", wert: "", einheit: "Stunden" },
      { label: "Ges. Lohn", wert: "", einheit: "Stunden" },
    ],
  };
  const damier = [
    ...FUNKTIONS_KATALOG.map((f) => ({ label: f.code, wert: "" })),
    { label: "Krank", wert: "", farbe: VORLAGE_FARBEN.krank },
    { label: "Urlaub", wert: "", farbe: VORLAGE_FARBEN.urlaub },
    { label: "Feiertag", wert: "", farbe: VORLAGE_FARBEN.feiertag },
    { label: "UP", wert: "", farbe: VORLAGE_FARBEN.up },
    { label: "Büro", wert: "" },
    { label: "AZK Aufbau (-)", wert: "", farbe: VORLAGE_FARBEN.azk },
    { label: "AZK Abbau (+)", wert: "", farbe: VORLAGE_FARBEN.azk },
    { label: "AZK Vormonat", wert: "", farbe: VORLAGE_FARBEN.azk },
    { label: "AZK NEU", wert: "", farbe: VORLAGE_FARBEN.azk },
  ];
  const spalten = ["Tag", "Datum", "als", "von", "bis", "Pause", "Std.", "ÜZ", "NZ", "SZ", "FZ", "Baustelle", "VMA"];
  const gesamt = ["", "", "Gesamt", "", "", "", "", "", "", "", "", "", ""];
  const lz = [];
  lz.push({ label: "Grundlohn", total: "", menge: null, summe: null, farbe: VORLAGE_FARBEN.grundlohn });
  for (const f of FUNKTIONS_KATALOG) lz.push({ label: `${f.code} - ${f.kuerzel}`, total: "", menge: null, summe: null });
  for (const id of ["up", "krank", "urlaub", "feiertag", "buero"]) {
    const z = zk(id);
    lz.push({ label: z && z.name === "Unproduktiv (Schulung)" ? "Unproduktiv" : (z ? z.name : id),
      total: "", menge: null, summe: null, farbe: VORLAGE_FARBEN[id] });
  }
  lz.push({ label: "AZK Auf", total: "", menge: null, summe: null, farbe: VORLAGE_FARBEN.azk });
  lz.push({ label: "AZK Ab", total: "", menge: null, summe: null, farbe: VORLAGE_FARBEN.azk });
  const prozent = { uez: 25, nz: 25, sz: 50, fz: 100, ...(zuschlaege || {}) };
  for (const k of ["uez", "nz", "sz", "fz"]) {
    const kurz = k === "uez" ? "ÜZ" : k.toUpperCase();
    lz.push({ label: `${kurz} - ${prozent[k]}%`, total: "", menge: null, summe: null });
  }
  const lohnkosten = { spalten: ["Funktion", "Total", "Menge", "Summe"], zeilen: lz,
    stdUndZulagen: null, vma: null, vmaHinweis: false, vmaTage: 0, vmaSatz: 0, vmaAusgezahlt: 0, vmaLohnart: null, gesamt: null };
  const azk = { soll: "", ist: "", ueberschreitung: "", vormonat: "", aufbau: "", abbau: "", neu: "", unterdeckung: false };
  return { kopf, damier, tabelle: { spalten, zeilen: [], gesamt }, lohnkosten, azk, leer: true };
}

/** LA transformation : sortie de nachweisMonat → cellules du template. */
export function nachweisVorlageDaten(n) {
  if (!n || !n.kopf) return null;
  const zk = (id) => ZEIT_KATEGORIEN.find((z) => z.id === id);

  // ---------- 1. En-tête ----------
  const kopf = {
    firma: n.kopf.firma, titel: n.kopf.titel,
    mitarbeiter: n.kopf.mitarbeiter, monat: n.kopf.monat, jahr: n.kopf.jahr,
    standArbeitsvertrag: n.kopf.standArbeitsvertrag,
    zaehlerRechts: [
      { label: "Grundlohn", wert: n.kopf.grundlohnStunden, einheit: "Stunden" },
      { label: "Zus. Lohnk.", wert: n.kopf.zusLohnkStunden, einheit: "Stunden" },
      { label: "Ges. Lohn", wert: n.kopf.gesLohnStunden, einheit: "Stunden" },
    ],
  };

  // ---------- 2. Le damier ----------
  const damier = [
    ...FUNKTIONS_KATALOG.map((f) => ({ label: f.code, wert: R2(n.zaehler.funktionen[f.code]) })),
    // 03.09.2026 — PROPRIETAIRE TRANCHE (Q10) : LE GABARIT IMPRIMÉ PORTE AUSSI
    // LA CASE « (offen) ».
    //  Mesure du 02.09, une Schicht 06:45–15:20, 485 min nettes, SANS code de
    //  fonction : le tableau journalier imprimait « Gesamt 8,08 » et le damier,
    //  dix lignes plus haut sur LE MÊME feuillet, affichait 0,00 h partout.
    //  Deux chiffres qui se contredisent sur un document remis à un salarié.
    //  `nachweis.js` compte déjà ces heures dans `zaehler.ohneFunktion` (R02,
    //  ce matin) et l'écran leur donne une colonne — seul le PAPIER les perdait.
    //  Après : case « (offen) » = 8,08 h, damier = Gesamt, le contrôle n° 1 de
    //  docs/VORLAGE-NACHWEIS.md §2 (« le damier est la somme des lignes »)
    //  redevient LISIBLE sur le document lui-même, pas seulement dans le code.
    //  Elle ne s'ouvre QUE si elle porte des heures : aucune fonction inventée,
    //  aucun UP inventé, et le gabarit de Proprietaire reste intact dans le cas
    //  normal (13 codes · Krank/Urlaub/Feiertag/UP · Büro · bloc AZK).
    //  Ni couleur ni Zusatz : le template officiel n'en donne aucune à cette
    //  case, et lui en peindre une serait décider à la place de Proprietaire.
    ...(R2(n.zaehler.ohneFunktion) > 0
      ? [{ label: "(offen)", wert: R2(n.zaehler.ohneFunktion) }] : []),
    { label: "Krank", wert: R2(n.zaehler.kategorien.krank), farbe: VORLAGE_FARBEN.krank },
    { label: "Urlaub", wert: R2(n.zaehler.kategorien.urlaub), farbe: VORLAGE_FARBEN.urlaub },
    { label: "Feiertag", wert: R2(n.zaehler.kategorien.feiertag), farbe: VORLAGE_FARBEN.feiertag },
    { label: "UP", wert: R2(n.zaehler.kategorien.up), farbe: VORLAGE_FARBEN.up },
    // n°71 : les heures Büro validées ont leur compteur au damier.
    { label: "Büro", wert: R2(n.zaehler.kategorien.buero) }, ...AUSFALL_MOTIVE.filter((m) => n.zaehler.kategorien[m.id] > 0).map((m) => ({ label: m.name, wert: R2(n.zaehler.kategorien[m.id]) })),
    { label: "AZK Aufbau (-)", wert: R2(n.azk.aufbau), farbe: VORLAGE_FARBEN.azk },
    { label: "AZK Abbau (+)", wert: R2(n.azk.abbau), farbe: VORLAGE_FARBEN.azk },
    { label: "AZK Vormonat", wert: R2(n.azk.vormonat), farbe: VORLAGE_FARBEN.azk },
    { label: "AZK NEU", wert: R2(n.azk.neu), farbe: VORLAGE_FARBEN.azk },
  ];

  // ---------- 3. Le tableau journalier ----------
  const spalten = ["Tag", "Datum", "als", "von", "bis", "Pause", "Std.", "ÜZ", "NZ", "SZ", "FZ", "Baustelle", "VMA"];
  const zeilen = n.zeilen.map((z) => ([
    z.tagKurz, `${z.datum.slice(8)}.${z.datum.slice(5, 7)}.`, z.als,
    z.von || "", z.bis || "", z.pause || 0, z.std,
    // n°65 : les heures Zuschlag sont EXACTES dans la donnée (5,625 h) pour
    // que l'argent se calcule dessus — le gabarit, lui, peint deux décimales.
    R2(z.uez || 0), R2(z.nz || 0), R2(z.sz || 0), R2(z.fz || 0),
    z.baustelle || "", z.vma || 0,
  ]));
  const sum = (k) => R2(n.zeilen.reduce((s, z) => s + (+z[k] || 0), 0));
  const gesamt = ["", "", "Gesamt", "", "", sum("pause"), sum("std"),
    sum("uez"), sum("nz"), sum("sz"), sum("fz"), "", sum("vma")];

  // ---------- 4. Le panneau Lohnkosten ----------
  const lz = [];
  const gv = n.lohnkosten.grundlohn.versionen || []; if (gv.length > 1) for (const v of gv) lz.push({ label: "Grundlohn", total: v.stunden, menge: v.satz, summe: v.summe, farbe: VORLAGE_FARBEN.grundlohn }); else   // m11 (07.11) : deux taux → deux lignes (esprit décision 39)
  lz.push({ label: "Grundlohn", total: n.lohnkosten.grundlohn.stunden,
    menge: n.lohnkosten.grundlohn.satz, summe: n.lohnkosten.grundlohn.summe, farbe: VORLAGE_FARBEN.grundlohn }); if (n.lohnkosten.bueroFix) lz[lz.length - 1].label = "Fixgehalt";   // lohn:nachweis_buero_euro_1223 (AUS : jamais)
  for (const f of FUNKTIONS_KATALOG) {
    const x = n.lohnkosten.funktionen[f.code] || { stunden: 0, zusatz: 0, summe: 0 };
    lz.push({ label: `${f.code} - ${f.kuerzel}`, total: x.stunden, menge: x.fest ? x.fest.satz : x.zusatz, summe: x.summe }); const xi = festsatzImplizit(n.lohnkosten.funktionen, f.code); if (xi) lz.push({ label: `${f.code} - ${f.kuerzel} (implizit)`, total: xi.stunden, menge: xi.zusatz, summe: xi.summe });   // P052-4 : une fonction au taux explicite imprime SON taux (interrupteur AUS : `fest` absent) · T44 (clé lohn_nachweis_festsatz_zeile, EIN seulement) : la part au taux implicite de la même fonction, et SON Zusatz
  }
  for (const id of ["up", "krank", "urlaub", "feiertag", "buero"]) {
    const z = zk(id);
    const x = n.lohnkosten.kategorien[id] || { stunden: 0, satz: 0, summe: 0, bezahlt: false };
    lz.push({ label: z.name === "Unproduktiv (Schulung)" ? "Unproduktiv" : z.name, imGrundlohn: !!(x.bezahlt && x.summe) && !n.lohnkosten.eigeneZeilen,   // 28.10.2026 · ÉCRAN G1 : l'euro d'une catégorie PAYÉE est déjà dans Grundlohn (nachweis.js : grundStunden = Einsatz + kategorieBezahlt) — l'imprimer deux fois faisait 1740,36 € de lignes contre 1385,16 € de Gesamt
      total: x.stunden, menge: x.bezahlt ? x.satz : 0, summe: x.bezahlt && x.summe && !n.lohnkosten.eigeneZeilen ? null : x.summe, farbe: VORLAGE_FARBEN[id] });   // P1 P22 (AN) : la ligne imprime SON euro
  }
  const azkSatz = n.azk.grundlohn > 0 ? n.azk.grundlohn : null;   // 30.10.2026 · K1-LOHN-AZK-CSS (Inhaber) : la ligne porte le Grundlohn (Menge) et l'ÉVALUATION en euro (`bewertung`, imprimée entre parenthèses) — la Summe reste vide : ce n'est toujours pas une ligne de paie · AZK Auf/Ab : des compteurs — jamais des lignes de paie (Summe vide).
  const azkAus = n.azk.auszahlung || null; lz.push({ label: "AZK Auf", total: R2(n.azk.aufbau), menge: azkSatz, summe: null, bewertung: azkSatz != null ? n.azk.aufbauEuro : null, farbe: VORLAGE_FARBEN.azk });   // 31.10.2026 · B-13 (K1E-17) : ab dem Stichtag und nur wenn der Lohn-Manager den Abbau bezahlen lässt, trägt „AZK Ab“ die BEZAHLTEN Stunden × Grundlohn als Summe (in Gesamt), sonst bleibt es Bewertung ; „AZK Auf“ bleibt immer Bewertung (die Stunden sind im Einsatzlohn)
  lz.push({ label: "AZK Ab", total: R2(n.azk.abbau), menge: azkSatz, summe: azkAus && azkAus.abbauStunden ? azkAus.abbauEuro : null, bewertung: azkSatz != null && !(azkAus && azkAus.abbauStunden && !azkAus.abbauUnbezahlt) ? n.azk.abbauEuro : null, farbe: VORLAGE_FARBEN.azk });{ const fa = n.lohnkosten && n.lohnkosten.azkAuszahlung; if (fa && fa.art === "folgemonat" && (() => { try { return nvSchalterAn(NACHWEIS_PDF_AZK_FOLGEMONAT_SCHALTER) === true; } catch { return false; } })()) {   /* L16 (AN) : les deux lignes d'argent de l'écran */ if (+fa.aufbauStunden > 0) lz.push({ label: "AZK Aufbau (einbehalten, AZK-Konto)", total: R2(fa.aufbauStunden), menge: fa.grundlohn > 0 ? fa.grundlohn : null, summe: -(+fa.aufbauEuro || 0), farbe: VORLAGE_FARBEN.azk }); if (+fa.vormonatStunden > 0) lz.push({ label: "AZK Aufbau Vormonat (ausgezahlt)", total: R2(fa.vormonatStunden), menge: fa.grundlohn > 0 ? fa.grundlohn : null, summe: +fa.vormonatEuro || 0, farbe: VORLAGE_FARBEN.azk }); } }
  // ============================================================
  //  06.09.2026 — DÉCISION 39 DE PROPRIETAIRE : UN MOIS À CHEVAL SUR DEUX VERSIONS
  //  D'UNE RÈGLE DE ZUSCHLAG IMPRIME LES DEUX.
  //  « Les deux lignes s'impriment (125 % · heures · € et 200 % · heures · €),
  //    une ligne de Lohnart par majoration au DATEV. Le papier dit ce que la
  //    paie a fait. » (docs/AUTOPILOT/V10/ENTSCHEIDUNGEN-26-2026-09-05.md)
  //
  //  CE QUI SE PASSAIT. Depuis le BEFUND LNS-N02, `nachweis.js` sait qu'un mois
  //  peut porter deux versions du même Zuschlag (décision 3 : « gültig ab » par
  //  règle, la plus récente en vigueur gagne) et rend `versionen` — heures et
  //  euro de chacune. Le gabarit, lui, n'imprimait qu'UNE ligne, sous le seul
  //  taux de la version la plus récente. Mesuré sur le monde VT-LNS (NW03
  //  Cezary Nowak, octobre 2026, seconde version du Feiertagszuschlag au
  //  12.10) : le panneau imprimait « FZ - 200% · 15 h · 388,50 € », alors que
  //  ces 15 h sont 7,5 h payées 125 % (142,50 €) et 7,5 h payées 200 %
  //  (246,00 €). Le lecteur ne pouvait ni retrouver la coupure ni refaire
  //  l'euro : aucun des deux taux, seul, ne rend 388,50 €. Le document
  //  affirmait un taux qui n'avait pas payé la moitié du mois.
  //
  //  CE QUI A ÉTÉ CHOISI, ET POURQUOI. La place que le gabarit réserve à la
  //  majoration porte UNE LIGNE PAR VERSION — pas la forme de repli (un seul
  //  libellé « 125 % / 200 % » et le détail renvoyé ailleurs). Deux raisons :
  //   · le panneau Lohnkosten est le seul bloc du gabarit dont le nombre de
  //     lignes VARIE déjà (la ligne vide avant le bloc AZK, la ligne Büro du
  //     09.08) — il coule, il ne se dessine pas case par case. La GRILLE
  //     dessinée à la main, elle, est le DAMIER (4 × 6, `nachweisPdf.js#GRID`)
  //     et elle ne bouge pas d'une case : aucune version n'y entre ;
  //   · une ligne « 125 % / 200 % · 15 h · 388,50 € » resterait invérifiable —
  //     aucun des deux taux ne rend l'euro, et les deux journées ne portent
  //     même pas le même taux horaire (fonctions différentes). Une ligne par
  //     version se refait à la calculette, ce qui est la seule promesse de ce
  //     document.
  //  Les lignes s'additionnent EXACTEMENT à l'euro versé : `nachweis.js` leur
  //  fait décomposer la ligne de Lohnart du mois (un seul arrondi, n°230), et
  //  « Lohnkosten-Std. + Zulagen » ne compte, lui, que cette ligne unique.
  //
  //  UN MOIS SANS RELAIS NE BOUGE PAS D'UN POUCE : une seule version (ou
  //  aucune heure majorée) rend exactement la ligne d'hier, au même rang.
  // ============================================================
  for (const k of ["uez", "nz", "sz", "fz", ...(n.lohnkosten.zuschlaege.sonst ? ["sonst"] : [])]) {   // L-M3 : « SONST » = les règles sans colonne, comptées au total
    const x = n.lohnkosten.zuschlaege[k];
    const kurz = k === "uez" ? "ÜZ" : k.toUpperCase();
    const versionen = x.versionen || [];
    if (versionen.length > 1) {
      for (const v of versionen)
        lz.push({ label: `${kurz} - ${zuschlagSatzLabel(v)}`, total: v.stunden, menge: null, summe: v.summe });
      continue;
    }
    lz.push({ label: `${kurz} - ${zuschlagSatzLabel(x)}`, total: x.stunden, menge: null, summe: x.summe });
  }
  const lohnkosten = {
    spalten: ["Funktion", "Total", "Menge", "Summe"],
    zeilen: lz,
    stdUndZulagen: n.lohnkosten.stdUndZulagen,
    vma: n.lohnkosten.vma,
    // 05.09.2026 · BEFUND LNS-005 — CE QUE LA LIGNE VMA EST, DIT PAR ELLE.
    // La GRILLE ne bouge pas (mêmes lignes, mêmes colonnes, même ordre) :
    // c'est son ÉTIQUETTE qui dit la vérité du régime, et le total qui cesse
    // de compter ce que la fiche de paie ne verse pas. `vmaTage`/`vmaSatz`
    // permettent au lecteur de refaire « 13 × 14,00 € » de tête.
    vmaHinweis: !!n.lohnkosten.vmaHinweis,
    vmaTage: n.lohnkosten.vmaTage || 0,
    vmaSatz: n.lohnkosten.vmaSatz || 0,
    vmaAusgezahlt: n.lohnkosten.vmaAusgezahlt || 0,
    vmaLohnart: n.lohnkosten.vmaLohnart || null,
    gesamt: n.lohnkosten.gesamt, ...(n.lohnkosten.mindest ? { mindest: n.lohnkosten.mindest, mindestTage: n.lohnkosten.mindestTage || 0, mindestMin: n.lohnkosten.mindestMin || 0 } : {}),   // R3.3 : le plancher de 8 h, compté dans gesamt, a sa ligne (nachweisPdf.js)
  };

  // ---------- L'AZK complet (Bloc 12 : Soll/Ist/Überschreitung inclus) ----------
  const azk = { soll: n.azk.soll, ist: n.azk.ist,
    ueberschreitung: R2(Math.max(0, n.azk.ist - n.azk.soll)),
    vormonat: n.azk.vormonat, aufbau: n.azk.aufbau, abbau: n.azk.abbau,
    neu: n.azk.neu, unterdeckung: !!n.azk.unterdeckung };

  return { kopf, damier, tabelle: { spalten, zeilen, gesamt }, lohnkosten, azk,
    kontrollen: n.kontrollen, istzeitFehlt: tageOhneIstzeit(n) }; // T5 #13 : les journees payees sur le PLAN faute d'Istzeit — le feuillet remis le dit, comme l'ecran (doctrine Proprietaire 23.10 : « avec l'avertissement "Istzeit manquante" sur le Stundenzettel »)
}
