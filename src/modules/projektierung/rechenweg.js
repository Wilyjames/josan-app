// ============================================================
//  PROJEKTIERUNG · LE RECHENWEG (calcul pur, ni réseau ni écran)
//
//  Le module montre des chiffres ; le Prüfer doit pouvoir les refaire à la
//  main. Ce fichier déroule, pour chaque chiffre du plan calculé, la
//  dérivation ligne à ligne : entrées (et d'où elles viennent), formule,
//  valeurs posées, arrondi et son sens, majorations et leur condition,
//  source de la règle.
//
//  Forme voulue par le propriétaire (16.11.2026) : la formule en titre,
//  « Gegeben », « Berechnung » en étapes numérotées calculées sur la valeur
//  exacte, « Ergebnis », puis l'arrondi et les majorations (étapes marquées
//  `block: "rundung"`). Ce qui s'affiche est ce que regeln.js fait vraiment :
//  en mode « tabelle » la valeur est LUE dans le tableau officiel ; la formule
//  est sa loi de construction, posée à côté pour le calcul à la main.
//
//  Il ne recalcule rien de son propre chef : chaque résultat vient d'une
//  fonction exportée de regeln.js, annaeherungTabellen.js ou
//  festeAbsperrung.js. Les seules opérations écrites ici sont celles que ces
//  fichiers n'exposent pas (la valeur brute avant l'arrondi, montrée pour
//  que la ligne se relise) ; le banc prouve que le dernier résultat de chaque
//  Rechenweg est la valeur du plan, et une différence sort en Hinweis.
// ============================================================
import { annaeherungsstrecke, kmZahl, sicherheitsfrist, warngeberAnzahl, warngeberNachAnnaeherung, STANDARD } from "./regeln.js";
import { PARAMETER } from "./regelwerk.js";
import { ausLaTabelle, ausTabelle, fristZeile } from "./annaeherungTabellen.js";
import { festeAbsperrung } from "./festeAbsperrung.js";

const Q_FRIST = "DGUV Regel 101-024, 4.5.7";
const Q_LESEREGEL = "DGUV Regel 101-024, 4.5.9";
const Q_GEGENPROBE = "Bildungsgesetz der Anhänge 4.1 und 4.3 (v × t / 3,6, auf volle 10 m aufgerundet); maßgebend bleibt die Tabelle";
const Q_BEGINN = "Rechenregel des Moduls (regeln.js, blaetter): der Beginn liegt je Seite um die Annäherungsstrecke vor dem Ende des Schutzbereichs";
const Q_WARNGEBER = "Rechenregel des Hauses (16.11.2026), regeln.js, warngeberAnzahl";
const Q_PLAN_29 = "Sicherungsplan, Tabelle 2.9 (Geschwindigkeit während der Arbeiten)";
const Q_PLAN_28 = "Sicherungsplan, Tabelle 2.8 (örtlich zulässige Geschwindigkeit)";
const Q_PLAN_1 = "Sicherungsplan, Abschnitt 1";
const Q_PLAN_2 = "Sicherungsplan, Abschnitt 2.1 / 2.2 (Kilometerangabe des Gleises)";

/** L'étage d'où vient un réglage (logic.js : maison, plan, dossier). */
export const HERKUNFT = Object.freeze(["Standard", "Einstellung des Hauses", "im Sicherungsplan erkannt", "im Dossier eingestellt"]);

const NAME = Object.freeze({
  sicherheitszuschlagS: "Sicherheitszuschlag", raeumzeitNglS: "Räumzeit im Nachbargleis", raeumzeitAglS: "Räumzeit im Arbeitsgleis",
  asVerfahren: "Verfahren der Annäherungsstrecke", stufeKmh: "Geschwindigkeitsstufe", laVerfahren: "Langsamfahrstelle",
  maschinenWarnanlageM: "Zuschlag maschineneigene Warnanlage", maschineneigeneWarnanlage: "Maschineneigene Warnanlage",
  handschalterVerlaengerung: "Verlängerung bei Handschalter", abstandWarngeberM: "Abstand der Warngeber",
  faUeberstandM: "Überstand der Festen Absperrung", faElementLaengeM: "Länge eines Elements", faPfostenAbstandM: "Abstand der Pfosten",
  faHoeheMinM: "Mindesthöhe der Festen Absperrung",
});

/** Les textes des Hinweise (clé = code), comme hinweisTextWeitere.js. */
export const RECHENWEG_TEXT = Object.freeze({
  rechenweg_ohne_plan: "Ohne berechneten Plan gibt es keinen Rechenweg.",
  rechenweg_weicht_ab: (h) => `Der Rechenweg „${h.titel}“ ergibt ${h.rechenweg}, im Plan steht ${h.plan}: bitte nicht freigeben und melden.`,
  rechenweg_gleis_fehler: (h) => `Für ${h.gleis} lässt sich kein Rechenweg zeigen (${h.grund}).`,
  rechenweg_warngeber_vorgabe: "Die Länge der Arbeitsstelle fehlt: die Zahl der Warngeber ist die Vorgabe des Hauses und nicht gerechnet.",
});

const istZahl = (x) => typeof x === "number" && Number.isFinite(x);
const schluessel = (g) => `${g.art}${g.nr}`;

/** 833.3333 → « 833,33 » ; un entier reste entier. */
export function zahlText(x, stellen = 2) {
  if (!istZahl(x)) return x == null ? "—" : String(x);
  const t = Number.isInteger(x) ? String(x) : x.toFixed(stellen);
  return t.replace(".", ",");
}
const km = (x) => (istZahl(x) ? x.toFixed(3).replace(".", ",") : "—");
const jaNein = (x) => (x === true ? "ja" : x === false ? "nein" : x);

const schritt = (titel, formel, eingesetzt, ergebnis, einheit, quelle, mehr = {}) => ({ titel, formel, eingesetzt, ergebnis, einheit, quelle, ...mehr });

/** Un réglage tel qu'il vaut pour ce plan, avec son étage et sa source. */
function einstellung(plan, k) {
  const rw = plan.regelwerk || {};
  const p = PARAMETER[k];
  return {
    name: NAME[k] || k, parameter: k, wert: jaNein((rw.werte || {})[k]), einheit: p.einheit || "",
    herkunft: HERKUNFT[(rw.herkunft || {})[k] ?? 0] || HERKUNFT[0], eigen: ((rw.herkunft || {})[k] ?? 0) > 0, quelle: p.quelle,
  };
}

/**
 * La dérivation de l'Annäherungsstrecke d'UNE voie, à partir de ce que
 * gleisRechnung a rendu (`r`) et des réglages effectifs (`w`).
 * @returns {{eingaben:Array, schritte:Array, ergebnis:number} | {fehler:string}}
 */
export function annaeherungWeg(gleis, r, plan) {
  const w = (plan.regelwerk || {}).werte || {};
  if (!r || r.fehler || !r.as) return { fehler: (r && r.fehler) || "keine_annaeherungsstrecke" };
  const v = gleis.vArbeitKmh;
  const vOrt = istZahl(gleis.vZulKmh) ? gleis.vZulKmh : null;
  const amGleis = istZahl(gleis.raeumzeitS);
  const rzParameter = gleis.art === "agl" ? "raeumzeitAglS" : "raeumzeitNglS";
  const eingaben = [
    { name: "Geschwindigkeit während der Arbeiten", wert: v, einheit: "km/h", herkunft: "aus dem Sicherungsplan gelesen", eigen: false, quelle: Q_PLAN_29 },
    { name: "Örtlich zulässige Geschwindigkeit", wert: vOrt, einheit: "km/h", herkunft: "aus dem Sicherungsplan gelesen", eigen: false, quelle: Q_PLAN_28 },
    amGleis
      ? { name: "Räumzeit", wert: gleis.raeumzeitS, einheit: "s", herkunft: "am Gleis eingetragen", eigen: true, quelle: PARAMETER[rzParameter].quelle }
      : { ...einstellung(plan, rzParameter), name: "Räumzeit" },
    einstellung(plan, "sicherheitszuschlagS"), einstellung(plan, "asVerfahren"), einstellung(plan, "laVerfahren"),
    einstellung(plan, "maschineneigeneWarnanlage"), einstellung(plan, "handschalterVerlaengerung"), einstellung(plan, "maschinenWarnanlageM"),
  ];
  if (r.as.verfahren === "stufe") eingaben.push(einstellung(plan, "stufeKmh"));

  const frist = sicherheitsfrist(r.raeumzeitS, r.zuschlagS);
  const schritte = [schritt("Sicherheitsfrist berechnen", "Sicherheitsfrist = Räumzeit + Sicherheitszuschlag", `${zahlText(r.raeumzeitS)} + ${zahlText(r.zuschlagS)}`, frist, "s", Q_FRIST)];

  // La valeur de base : la même fonction que le plan, sans la majoration.
  const basis = annaeherungsstrecke(v, frist, { asVerfahren: w.asVerfahren, stufeKmh: w.stufeKmh, laVerfahren: w.laVerfahren, vOrtKmh: vOrt });
  if (basis.fehler) return { fehler: basis.fehler };
  const laHinweis = vOrt != null && vOrt > v && w.laVerfahren !== "arbeitsstelle"
    ? "Örtlich sind mehr km/h zugelassen; Einstellung „durchgehend“: gerechnet wird mit der Geschwindigkeit während der Arbeiten. Gilt nur, wenn die Langsamfahrstelle die ganze Annäherung deckt." : undefined;
  let roh = null;
  let anmerkung = null;
  let formelTitel = "Annäherungsstrecke = Geschwindigkeit ÷ 3,6 × Sicherheitsfrist";
  // Les deux lignes de la formule, calculées sur la valeur exacte (jamais sur un intermédiaire arrondi).
  const formelZeilen = (vKmh, t, quelle, bedingung) => {
    roh = (vKmh / 3.6) * t;
    schritte.push(schritt("Geschwindigkeit umrechnen", "Geschwindigkeit ÷ 3,6", `${zahlText(vKmh)} ÷ 3,6`, vKmh / 3.6, "m/s", quelle));
    schritte.push(schritt("Annäherungsstrecke berechnen", "Geschwindigkeit in m/s × Sicherheitsfrist", `${zahlText(vKmh / 3.6)} × ${zahlText(t)}`, roh, "m", quelle, bedingung ? { bedingung } : {}));
  };
  const mitLa = basis.verfahren === "tabelle" && w.laVerfahren === "arbeitsstelle" && vOrt != null && vOrt > v;

  if (mitLa) {
    const fz = fristZeile(frist);
    const la = ausLaTabelle(vOrt, v, frist);
    const ohne = ausTabelle(vOrt, frist);
    formelTitel = "Annäherungsstrecke = Wert der Tabelle der Langsamfahrstellen (der Zug bremst von der örtlichen auf die ermäßigte Geschwindigkeit)";
    anmerkung = "Dieser Wert wird aus der Tabelle gelesen, nicht mit v ÷ 3,6 × t gerechnet: die Tabelle berücksichtigt das Bremsen des Zuges.";
    schritte.push(schritt("Sicherheitsfrist auf die Tabellenzeile anheben", "nächsthöheres Vielfaches von 5 s", `${zahlText(frist)} s`, fz, "s", Q_LESEREGEL, { rundung: "auf", zeichen: "→" }));
    schritte.push(schritt("Tabelle der Langsamfahrstellen lesen", "Tabelle für v an der Arbeitsstelle; Spalte = örtlich zulässige v (nächsthöhere), Zeile = Sicherheitsfrist",
      `Arbeitsstelle ${zahlText(v)} → ${zahlText(la.vLaTabelleKmh)} km/h; örtlich ${zahlText(vOrt)} → Spalte ${zahlText(la.vTabelleKmh)} km/h; Zeile ${zahlText(fz)} s`, la.meter, "m", la.quelle,
      { rundung: "auf", zeichen: "→", bedingung: "Einstellung „Langsamfahrstelle nur an der Arbeitsstelle“ und örtlich zulässige v größer als v während der Arbeiten" }));
    if (!ohne.fehler) schritte.push(schritt("Vergleich ohne Geschwindigkeitsermäßigung", "Tabelle: Spalte = örtlich zulässige v (nächsthöhere), Zeile = Sicherheitsfrist",
      `Spalte ${zahlText(ohne.vTabelleKmh)} km/h, Zeile ${zahlText(ohne.fristTabelleS)} s`, ohne.meter, "m", ohne.quelle, { rundung: "auf", zeichen: "→" }));
    schritte.push(schritt("Grundwert der Annäherungsstrecke", "der kleinere der beiden Werte (beide liegen über dem wahren Weg)",
      ohne.fehler ? zahlText(la.meter) : `min(${zahlText(la.meter)}; ${zahlText(ohne.meter)})`, basis.meter, "m", basis.quelle || la.quelle, { block: "rundung" }));
  } else if (basis.verfahren === "tabelle" && !basis.ausserhalbTabelle) {
    anmerkung = "Das Modul liest den Wert aus der amtlichen Tabelle. Die Formel ist das Bildungsgesetz der Tabelle und dient dem Nachrechnen von Hand; maßgebend ist der Tabellenwert.";
    schritte.push(schritt("Geschwindigkeit auf den Tabellenwert anheben", "nächsthöhere Geschwindigkeit der Tabelle", `${zahlText(v)} km/h`, basis.vStufeKmh, "km/h", Q_LESEREGEL, { rundung: "auf", zeichen: "→", bedingung: laHinweis }));
    schritte.push(schritt("Sicherheitsfrist auf die Tabellenzeile anheben", "nächsthöheres Vielfaches von 5 s", `${zahlText(frist)} s`, basis.fristTabelleS, "s", Q_LESEREGEL, { rundung: "auf", zeichen: "→" }));
    formelZeilen(basis.vStufeKmh, basis.fristTabelleS, Q_GEGENPROBE);
    const probe = annaeherungsstrecke(basis.vStufeKmh, basis.fristTabelleS, { asVerfahren: "formel" });
    schritte.push(schritt("Rundung auf volle 10 m", "auf den nächsthöheren Zehner", zahlText(roh), probe.meter, "m", Q_GEGENPROBE, { rundung: "auf", zeichen: "→", block: "rundung" }));
    schritte.push(schritt("Tabellenwert (maßgebend)", "Tabelle: Spalte = Geschwindigkeit, Zeile = Sicherheitsfrist", `Spalte ${zahlText(basis.vStufeKmh)} km/h, Zeile ${zahlText(basis.fristTabelleS)} s`, basis.meter, "m", basis.quelle, { zeichen: "→", block: "rundung" }));
  } else {
    if (basis.ausserhalbTabelle) {
      anmerkung = "Die Sicherheitsfrist liegt über 45 s und damit außerhalb der Tabelle: das Modul setzt ihr Bildungsgesetz fort.";
      schritte.push(schritt("Geschwindigkeit auf den Tabellenwert anheben", "nächsthöhere Geschwindigkeit der Tabelle", `${zahlText(v)} km/h`, basis.vStufeKmh, "km/h", Q_LESEREGEL, { rundung: "auf", zeichen: "→", bedingung: laHinweis }));
    } else if (basis.verfahren === "stufe") {
      schritte.push(schritt("Geschwindigkeit auf die Stufe anheben", `nächsthöheres Vielfaches von ${zahlText(w.stufeKmh)} km/h`, `${zahlText(v)} km/h`, basis.vStufeKmh, "km/h", PARAMETER.stufeKmh.quelle, { rundung: "auf", zeichen: "→", bedingung: laHinweis }));
    }
    const q = basis.ausserhalbTabelle ? Q_GEGENPROBE : PARAMETER.asVerfahren.quelle;
    formelZeilen(basis.vStufeKmh, frist, q, basis.verfahren === "formel" ? laHinweis || "Einstellung „Formel“: mit der genauen Geschwindigkeit, ohne Tabelle" : undefined);
    schritte.push(schritt("Rundung auf volle 10 m", "auf den nächsthöheren Zehner", zahlText(roh), basis.meter, "m", q, { rundung: "auf", zeichen: "→", block: "rundung" }));
  }

  // La majoration : son montant vient du plan (regeln.js l'expose), sa condition des réglages.
  const mehr = r.as.zuschlagM ?? 0;
  const grund = w.maschineneigeneWarnanlage ? "maschineneigene Warnanlage: eingeschaltet"
    : w.handschalterVerlaengerung && r.einschaltung === "handschalter" ? "Verlängerung bei Handschalter: eingeschaltet, und das Signal wird von Hand eingeschaltet"
      : `kein Zuschlag: maschineneigene Warnanlage ${w.maschineneigeneWarnanlage ? "ein" : "aus"}, Verlängerung bei Handschalter ${w.handschalterVerlaengerung ? "ein, aber keine Einschaltung von Hand" : "aus"}`;
  schritte.push(schritt("Zuschlag nach Fußnote 2", "Annäherungsstrecke = Grundwert + Zuschlag", `${zahlText(basis.meter)} + ${zahlText(mehr)}`, basis.meter + mehr, "m", PARAMETER.maschinenWarnanlageM.quelle, { bedingung: grund, block: "rundung" }));
  return { formelTitel, anmerkung, roh: roh == null ? null : { wert: roh, einheit: "m" }, eingaben, schritte, ergebnis: basis.meter + mehr, einheit: "m" };
}

/** Le Beginn der Annäherungsstrecke d'un côté d'une feuille. */
function beginnSchritt(seite, minus) {
  const wert = Math.round((seite.km + (minus ? -1 : 1) * seite.annaeherungsstreckeM / 1000) * 1000) / 1000;
  return schritt("Beginn der Annäherungsstrecke", minus ? "km des Bereichsendes − Annäherungsstrecke ÷ 1000" : "km des Bereichsendes + Annäherungsstrecke ÷ 1000",
    `${km(seite.km)} ${minus ? "−" : "+"} ${zahlText(seite.annaeherungsstreckeM)} ÷ 1000`, wert, "km", Q_BEGINN,
    { block: "rundung", rundung: "kaufmännisch auf 1 m", bedingung: minus ? "Seite des kleineren Kilometers: der Beginn liegt davor" : "Seite des größeren Kilometers: der Beginn liegt dahinter" });
}

/** Le nombre de Warngeber d'une feuille. */
export function warngeberWeg(plan, blatt = null) {
  const laenge = plan.arbeitsstelle ? plan.arbeitsstelle.laengeM : null;
  const abstand = ((plan.regelwerk || {}).werte || {}).abstandWarngeberM;
  // Comptage du propriétaire (16.11.2026) : Annäherungsstrecke ÷ Abstand, arrondi supérieur — 420 ÷ 30 = 14 ; 420 ÷ 27 = 15,56 → 16.
  if (blatt && blatt.warngeber && blatt.warngeber.zaehlung === "annaeherung") {
    const strecken = [blatt.links, blatt.rechts].map((s) => (s ? s.annaeherungsstreckeM : null)).filter(istZahl);
    const as = strecken.length ? Math.max(...strecken) : null;
    const wa = warngeberNachAnnaeherung(as, abstand);
    if (!wa.fehler) {
      const q = `${PARAMETER.warngeberZaehlung.quelle}; regeln.js, warngeberNachAnnaeherung`;
      return { formelTitel: "Warngeber = Annäherungsstrecke ÷ Abstand der Warngeber", roh: { wert: as / abstand, einheit: "Stück" }, ergebnis: wa.gesamt, einheit: "Stück",
        eingaben: [{ name: "Annäherungsstrecke (die längere des Blatts)", wert: as, einheit: "m", herkunft: "berechnet", eigen: false, quelle: q }, einstellung(plan, "abstandWarngeberM")],
        schritte: [
          schritt("Annäherungsstrecke durch Abstand teilen", "Annäherungsstrecke ÷ Abstand", `${zahlText(as)} ÷ ${zahlText(abstand)}`, as / abstand, "Stück", q),
          schritt("Warngeber insgesamt", "aufgerundet auf ganze Warngeber, mindestens 1", zahlText(as / abstand), wa.gesamt, "Stück", q, { rundung: "auf", zeichen: "→", block: "rundung" }),
        ] };
    }
  }
  const eingaben = [
    { name: "Länge der zu warnenden Arbeitsstelle", wert: laenge, einheit: "m", herkunft: "aus dem Sicherungsplan gelesen", eigen: false, quelle: Q_PLAN_1 },
    einstellung(plan, "abstandWarngeberM"),
  ];
  const wg = laenge != null ? warngeberAnzahl(laenge, abstand) : { fehler: "laenge_fehlt" };
  if (wg.fehler) {
    const je = STANDARD.warngeberJeRichtung;
    return { formelTitel: "Warngeber = Vorgabe des Hauses je Richtung × 2", roh: null, eingaben, vorgabe: true, ergebnis: 2 * je, einheit: "Stück", schritte: [
      schritt("Warngeber insgesamt", "ohne Länge: Vorgabe des Hauses, je Richtung × 2", `${je} × 2`, 2 * je, "Stück", PARAMETER.warngeberJeRichtungMin.quelle, { bedingung: "Länge der Arbeitsstelle fehlt: nicht gerechnet" })] };
  }
  const voll = Math.max(2, Math.floor(laenge / abstand + 1e-9)); // seule valeur que warngeberAnzahl n'expose pas
  return { formelTitel: "Warngeber = Länge der Arbeitsstelle ÷ Abstand der Warngeber", roh: { wert: laenge / abstand, einheit: "Stück" },
    eingaben, ergebnis: wg.gesamt, einheit: "Stück", schritte: [
      schritt("Länge durch Abstand teilen", "Länge ÷ Abstand", `${zahlText(laenge)} ÷ ${zahlText(abstand)}`, laenge / abstand, "Stück", Q_WARNGEBER),
      schritt("Rundung auf ganze Warngeber", "abgerundet, mindestens 2", zahlText(laenge / abstand), voll, "Stück", Q_WARNGEBER, { rundung: "ab", zeichen: "→", block: "rundung", bedingung: "nie über die Länge hinaus, nie weniger als einer je Richtung" }),
      schritt("Warngeber je Richtung", "Anzahl ÷ 2, aufgerundet", `${zahlText(voll)} ÷ 2`, wg.jeRichtung, "Stück", Q_WARNGEBER, { rundung: "auf", zeichen: "→", block: "rundung" }),
      schritt("Abdeckung", "je Richtung × 2 × Abstand", `${zahlText(wg.jeRichtung)} × 2 × ${zahlText(abstand)}`, wg.abdeckungM, "m", Q_WARNGEBER, { gegenprobe: true, block: "rundung" }),
      schritt("Warngeber insgesamt", "je Richtung × 2", `${zahlText(wg.jeRichtung)} × 2`, wg.gesamt, "Stück", Q_WARNGEBER, { block: "rundung" }),
    ] };
}

/** La longueur et les quantités d'une Feste Absperrung. */
export function festeAbsperrungWeg(gleis, plan) {
  const w = (plan.regelwerk || {}).werte || {};
  const f = festeAbsperrung(gleis, { werte: w });
  if (f.fehler) return { fehler: f.fehler };
  const a = kmZahl(gleis.kmVon);
  const b = kmZahl(gleis.kmBis);
  const klein = Math.min(a, b);
  const gross = Math.max(a, b);
  const pfostenAbstand = w.faPfostenAbstandM ?? w.faElementLaengeM;
  const eingaben = [
    { name: "Bereich des Gleises", wert: `km ${km(klein)} bis km ${km(gross)}`, einheit: "", herkunft: "aus dem Sicherungsplan gelesen", eigen: false, quelle: Q_PLAN_2 },
    einstellung(plan, "faUeberstandM"), einstellung(plan, "faElementLaengeM"), einstellung(plan, "faPfostenAbstandM"), einstellung(plan, "faHoeheMinM"),
  ];
  const schritte = [
    schritt("Länge des Bereichs berechnen", "(km bis − km von) × 1000", `(${km(gross)} − ${km(klein)}) × 1000`, f.laengeM, "m", Q_PLAN_2, { rundung: "kaufmännisch auf 1 m" }),
    schritt("Überstand an beiden Enden zuschlagen", "Länge + 2 × Überstand", `${zahlText(f.laengeM)} + 2 × ${zahlText(f.ueberstandM)}`, f.gesamtM, "m", PARAMETER.faUeberstandM.quelle),
  ];
  if (f.elemente != null) schritte.push(schritt("Elemente", "Gesamtlänge ÷ Länge eines Elements, aufgerundet", `${zahlText(f.gesamtM)} ÷ ${zahlText(w.faElementLaengeM)} = ${zahlText(f.gesamtM / w.faElementLaengeM)}`, f.elemente, "Stück", PARAMETER.faElementLaengeM.quelle, { rundung: "auf", zeichen: "→", gegenprobe: true, block: "rundung" }));
  else schritte.push(schritt("Elemente", "Gesamtlänge ÷ Länge eines Elements, aufgerundet", "Länge eines Elements fehlt", null, "Stück", PARAMETER.faElementLaengeM.quelle, { zeichen: "→", block: "rundung", bedingung: "nicht gerechnet: der Wert hängt vom gestellten System ab und wird eingetragen", gegenprobe: true }));
  if (f.pfosten != null) schritte.push(schritt("Pfosten", "Gesamtlänge ÷ Abstand der Pfosten, aufgerundet, + 1", `${zahlText(f.gesamtM)} ÷ ${zahlText(pfostenAbstand)} = ${zahlText(f.gesamtM / pfostenAbstand)}; + 1`, f.pfosten, "Stück", PARAMETER.faPfostenAbstandM.quelle,
    { rundung: "auf", zeichen: "→", gegenprobe: true, block: "rundung", bedingung: w.faPfostenAbstandM == null ? "ohne eigenen Abstand: ein Pfosten je Elementlänge" : undefined }));
  return { formelTitel: "Länge der Festen Absperrung = (km bis − km von) × 1000 + 2 × Überstand", roh: { wert: f.gesamtM, einheit: "m" },
    eingaben, schritte, ergebnis: f.gesamtM, einheit: "m", elemente: f.elemente, pfosten: f.pfosten };
}

/**
 * Tous les Rechenwege d'un plan calculé.
 * @param {object} modell  le plan lu (siplaModell), corrigé
 * @param {object} plan    le résultat de planen() (logic.js)
 * @param {object} [eigene]  optionen.rechenweg — rien n'y est gardé aujourd'hui
 * @param {{haus?:object, planKmAbsteigend?:boolean}} [mehr]
 * Une étape : `{ titel, formel, eingesetzt, ergebnis, einheit, quelle, zeichen? ("=" ou "→"), rundung?, bedingung?, gegenprobe?, block? }`.
 * @returns {{wege: Array<{id:string, formelTitel:string, anmerkung:string|null, roh:{wert:number,einheit:string}|null, art:"annaeherung"|"seite"|"warngeber"|"feste_absperrung", titel:string, blatt:number|null,
 *   seite:"links"|"rechts"|null, gleis:string|null, eingaben:Array, schritte:Array, ergebnis:number, einheit:string, planWert:any, stimmt:boolean}>,
 *   hinweise: Array<{code:string}>}}
 */
export function rechenweg(modell, plan, eigene, mehr = {}) {
  const wege = [];
  const hinweise = [];
  if (!modell || !plan || !plan.regelwerk || !Array.isArray(modell.gleise)) return { wege, hinweise: [{ code: "rechenweg_ohne_plan" }] };
  const fertig = (weg, planWert) => {
    const stimmt = weg.ergebnis === planWert;
    if (!stimmt) hinweise.push({ code: "rechenweg_weicht_ab", titel: weg.titel, rechenweg: zahlText(weg.ergebnis, 3), plan: zahlText(planWert, 3) });
    wege.push({ blatt: null, seite: null, gleis: null, anmerkung: null, ...weg, planWert, stimmt });
  };
  const rechnungen = plan.rechnungen || [];
  const nameVon = (g) => g.name || schluessel(g);

  // 1. Une Annäherungsstrecke par voie avertie (la case du tableau 3.1).
  const jeGleis = new Map();
  modell.gleise.forEach((g, i) => {
    const r = rechnungen[i];
    if (!r || r.fehler || !r.as) return;
    const weg = annaeherungWeg(g, r, plan);
    if (weg.fehler) { hinweise.push({ code: "rechenweg_gleis_fehler", gleis: nameVon(g), grund: weg.fehler }); return; }
    jeGleis.set(nameVon(g), weg);
    fertig({ id: `as:${schluessel(g)}`, art: "annaeherung", titel: `Annäherungsstrecke · ${nameVon(g)}`, gleis: nameVon(g), ...weg }, r.as.meter);
  });

  // 2. Chaque feuille, chaque côté : la même dérivation, puis le Beginn.
  (plan.blaetter || []).forEach((b, i) => {
    for (const seite of ["links", "rechts"]) {
      const s = b[seite];
      const weg = s && jeGleis.get(s.gleis);
      if (!weg) continue;
      const kleineSeite = b.kmKlein === b.kmGross ? (seite === "links") !== Boolean(mehr.planKmAbsteigend) : s.km === b.kmKlein;
      const letzter = beginnSchritt(s, kleineSeite);
      fertig({
        id: `blatt:${i}:${seite}`, art: "seite", blatt: i, seite, gleis: s.gleis,
        titel: `Blatt ${i + 1} · ${seite === "links" ? "linke" : "rechte"} Seite · ${s.gleis}`,
        eingaben: [...weg.eingaben, { name: "Ende des Schutzbereichs auf dieser Seite", wert: `km ${km(s.km)}`, einheit: "", herkunft: "aus dem Sicherungsplan gelesen", eigen: false, quelle: Q_PLAN_2 }],
        formelTitel: `Beginn der Annäherungsstrecke = km des Bereichsendes ${kleineSeite ? "−" : "+"} Annäherungsstrecke ÷ 1000`, anmerkung: weg.anmerkung, roh: weg.roh, vorFormel: weg.formelTitel,
        schritte: [...weg.schritte, letzter], annaeherungsstreckeM: weg.ergebnis, annaeherungStimmt: weg.ergebnis === s.annaeherungsstreckeM,
        ergebnis: letzter.ergebnis, einheit: "km",
      }, s.beginnKm);
      if (weg.ergebnis !== s.annaeherungsstreckeM) hinweise.push({ code: "rechenweg_weicht_ab", titel: `Blatt ${i + 1} · ${s.gleis}`, rechenweg: zahlText(weg.ergebnis), plan: zahlText(s.annaeherungsstreckeM) });
    }
    if (b.warngeber) {
      const weg = warngeberWeg(plan, b);
      if (weg.vorgabe && !hinweise.some((h) => h.code === "rechenweg_warngeber_vorgabe")) hinweise.push({ code: "rechenweg_warngeber_vorgabe" });
      fertig({ id: `blatt:${i}:warngeber`, art: "warngeber", blatt: i, titel: `Blatt ${i + 1} · Warngeber`, ...weg }, b.warngeber.gesamt);
    }
  });

  // 3. Les Feste Absperrungen.
  for (const f of plan.festeAbsperrungen || []) {
    const g = modell.gleise.find((x) => schluessel(x) === f.gleis);
    if (!g || f.fehler) { hinweise.push({ code: "rechenweg_gleis_fehler", gleis: f.name || f.gleis, grund: f.fehler || "gleis_fehlt" }); continue; }
    const weg = festeAbsperrungWeg(g, plan);
    if (weg.fehler) { hinweise.push({ code: "rechenweg_gleis_fehler", gleis: f.name || f.gleis, grund: weg.fehler }); continue; }
    fertig({ id: `fa:${f.gleis}`, art: "feste_absperrung", titel: `Feste Absperrung · ${f.name || f.gleis}`, gleis: f.name || f.gleis, ...weg }, f.gesamtM);
  }
  return { wege, hinweise };
}
