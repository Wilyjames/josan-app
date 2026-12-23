// ============================================================
//  16.11.2026 · PROJEKTIERUNG · LE LESEBERICHT (calcul pur)
//
//  Rendre la lecture ÉVIDENTE : pour chaque rubrique du Vordruck 132.0118V10
//  que le lecteur connaît, la valeur lue, la page, et l'état —
//    sicher gelesen · unsicher · nicht gefunden · von Hand korrigiert ·
//    von Hand erfasst — et, pour les plans lus avant ce jour, « gelesen (ohne
//  Fundstelle) » : on ne prétend pas « sicher » ce dont on n'a pas gardé la trace.
//  Les rubriques qui PILOTENT le calcul (mesure par voie, vitesses, km, sens
//  des circulations, Art der Einschaltung, Räumzeit, validité) viennent en
//  tête, marquées `steuert`.
//
//  Entrées : le modèle LU (dossier.modell — pas le modèle corrigé, pour
//  montrer ce que le PDF disait), le plan calculé (facultatif : il donne
//  l'Art der Einschaltung, qui se DÉDUIT de la mesure), le dossier (ses
//  `korrekturen` et sa `spur`, pour « von Hand korrigiert » et « Vorschlag
//  der KI übernommen »). Source des pages et certitudes : `modell.lesung`
//  (siplaModell.js, `mitLesung`). Banc : __tests__/lesebericht.test.js.
// ============================================================

export const ZUSTAND = Object.freeze({
  SICHER: "sicher", UNSICHER: "unsicher", FEHLT: "nicht_gefunden",
  KORRIGIERT: "korrigiert", ERFASST: "erfasst", OHNE_FUNDSTELLE: "ohne_fundstelle",
  // 16.11.2026 (essai plan par plan) : une rubrique sans objet pour CE plan, ou
  // laissée vide dans le formulaire, n'est pas une lecture manquée.
  ENTFAELLT: "entfaellt",
});
/** Pourquoi une rubrique est sans objet : la raison se lit à l'écran. */
export const ENTFAELLT_WORT = Object.freeze({
  keine_warnung: "entfällt: die Maßnahme dieses Gleises braucht keine Einschaltung",
  keine_fahrten: "entfällt: im Gleis finden keine Fahrten statt",
  bahnhof: "entfällt: Arbeitsstelle im Bahnhof",
  freie_strecke: "entfällt: Arbeitsstelle auf der freien Strecke",
  im_vordruck_leer: "im Vordruck nicht ausgefüllt",
  nur_arbeitsgleis: "entfällt: der Vordruck führt die Dauer nur beim Arbeitsgleis",
  // 16.11.2026 (suite) : ce que le Vordruck laisse libre, et ce que le plan décrit sans km.
  optional_leer: "im Vordruck freigestellt (optional) und nicht ausgefüllt",
  gesperrt_ohne_km: "im Plan ohne Kilometer: das Gleis ist gesperrt und durch Signale oder Weichen begrenzt",
  ohne_km_im_plan: "im Plan ohne Kilometer: die Lage ist durch Signale oder Weichen beschrieben, Kilometer von Hand eintragen",
});
export const ZUSTAND_WORT = Object.freeze({
  sicher: "sicher gelesen", unsicher: "unsicher", nicht_gefunden: "nicht gefunden",
  korrigiert: "von Hand korrigiert", erfasst: "von Hand erfasst", ohne_fundstelle: "gelesen (ohne Fundstelle)",
  entfaellt: "entfällt",
});

/**
 * Une rubrique vide est-elle sans objet pour ce plan ? Rend la raison
 * (clé de ENTFAELLT_WORT) ou null — alors elle reste « nicht gefunden ».
 */
function entfaelltGrund(modell, pfad, feld, felder, plan) {
  const [a, b] = pfad.split(".");
  if (a === "kopf") {
    // « zu Betra Nr. » est imprimé à chaque page et reste vide quand aucune Betra n'est citée.
    return feld === "betra" && felder[pfad] && felder[pfad].seite != null ? "im_vordruck_leer" : null;
  }
  if (a === "abschnitte1") {
    const ort = ((modell.abschnitte1 || [])[Number(b)] || {}).ort;
    if (feld === "strecke" && ort === "bahnhof") return "bahnhof";
    if (feld === "betriebsstelle" && ort === "freie_strecke") return "freie_strecke";
    if (feld === "laengeM") {
      const art = ((modell.abschnitte1 || [])[Number(b)] || {}).art;
      // « Länge der Arbeitsstelle (optional): … m » : le Vordruck laisse ce champ libre.
      if (((modell.abschnitte1 || [])[Number(b)] || {}).laengeText) return null;
      if (art === "fest") return "optional_leer";
      // « Länge des wandernden Arbeitsbereiches … m » : le libellé est là, sans nombre derrière.
      if (art === "wandernd" && felder[pfad] && felder[pfad].seite != null) return "im_vordruck_leer";
    }
    return null;
  }
  if (a === "gleise") {
    const g = (modell.gleise || []).find((x) => `${x.art}${x.nr}` === b);
    if (!g) return null;
    // Sans plan calculé, l'Einschaltung ne se déduit pas : elle reste « nicht gefunden ».
    if (feld === "einschaltung") return plan && g.massnahme != null ? "keine_warnung" : null;
    if (feld === "richtung") return g.fahrten === false ? "keine_fahrten" : null;
    // Le bloc de la voie décrit sa position (« Gleis 1 Weiche A », « zwischen Esig A und Esig H ») sans aucun km.
    if ((feld === "kmVon" || feld === "kmBis") && g.kmVon == null && g.kmBis == null && String(g.kmText || "").trim() && !/\bkm\b|\d+[.,]\d{3}\b/i.test(g.kmText)) {
      return g.fahrten === false ? "gesperrt_ohne_km" : "ohne_km_im_plan";
    }
    if (feld === "dauer") {
      // Le libellé « Dauer der Arbeiten » a été trouvé dans le bloc de la voie, sans date derrière.
      const tief = ((modell.lesung || {}).gleise || {})[b] || {};
      if (tief.dauer && !(tief.dauer.zeiten || []).length) return "im_vordruck_leer";
      // Le Vordruck ne porte ce champ que dans le bloc de l'Arbeitsgleis.
      return g.art === "ngl" && !felder[pfad] ? "nur_arbeitsgleis" : null;
    }
  }
  return null;
}

/** Les rangées du tableau 2.9 de la lecture élargie (17.11.2026) : une ligne du rapport seulement si la lecture en parle. */
const METER_FELDER = ["gleisabstandM", "seitlicherGleisbereichM", "arbeitsbreiteM", "sicherheitsraumAbstandM", "ablegenAbstandM", "abstandNebenGleisM"];
const ZEILEN_ERWEITERT = [
  ["gleisabstandM", "Minimaler Gleisabstand (2.9)", true],
  ["seitlicherGleisbereichM", "Seitlicher Gleisbereich (2.9)", false],
  ["arbeitsbreiteM", "Arbeitsbreite in Richtung dieses Gleises (2.9)", false],
  ["sicherheitsraumAbstandM", "Mindestabstand des Sicherheitsraumes zur Gleismitte (2.9)", false],
  ["ablegenAbstandM", "Mindestabstand für das Ablegen (2.9)", false],
  ["abstandNebenGleisM", "Arbeiten neben dem Gleis: geringster Abstand zur Gleismitte (2.9)", false],
  ["lueAusgeschlossen", "Ausschluss von Lü-Sendungen (2.9)", false],
  ["faMitReduzierung", "Feste Absperrung: Reduzierung des seitlichen Gleisbereichs", true],
];

const ART_WORT = { fest: "feste Arbeitsstelle", wandernd: "kontinuierlich wandernd", punktuell: "punktuell" };
const kmText = (x) => (typeof x === "number" ? x.toFixed(3).replace(".", ",") : null);
const zeitText = (z) => (z && z.datum ? `${z.datum}${z.uhrzeit ? ` ${z.uhrzeit} Uhr` : ""}` : null);

/** Abschnitt 1, lecture élargie : [champ, libellé]. */
const ZEILEN_A1_WEITERE = [
  ["unternehmen", "Ausführendes Unternehmen (1.1)"],
  ["arbeitsbreite151", "Größte Arbeitsbreite (1.5.1)"],
  ["arbeitImNachbargleis", "Arbeiten im Nachbargleis (1.5.1)"],
  ["weitereAngaben", "Weitere Angaben (1.7)"],
  ["beteiligteUnternehmen", "Weitere beteiligte Unternehmen (1.9)"],
];
/** Abschnitte 2, 3 et 5, lecture élargie : [chemin, libellé]. */
const ZEILEN_FORMULAR_WEITERE = [
  ["abschnitt2.sakraStaendig", "Ständige Anwesenheit der Sicherungsaufsicht (2.4)"],
  ["abschnitt2.ueberwachung", "Sicherungsüberwachung (2.5.2)"],
  ["abschnitt2.ueberwachungAuchBau", "Sicherungsüberwachung nimmt auch die Bauüberwachung wahr (2.5.2)"],
  ["abschnitt2.koordination", "Sicherungskoordination (2.6)"],
  ["abschnitt2.fahrdienstleiter", "Zuständiger Fahrdienstleiter (2.7)"],
  ["abschnitt2.fristunterschreitung", "Fristunterschreitung angekreuzt"],
  ["abschnitt3.warnbereichsumschaltung", "Warnbereichsumschaltung (3.3)"],
  ["abschnitt3.absperrposten", "Absperrposten: Anzahl und Standorte (3.7)"],
  ["abschnitt5.anlagen", "Angekreuzte Anlagen (5.3)"],
];
const JA_NEIN_FELDER = ["sakraStaendig", "ueberwachungAuchBau", "fristunterschreitung", "arbeitImNachbargleis"];
const UMSCHALTUNG_WORT = { automatisch: "automatisch", halbautomatisch: "halbautomatisch", haendisch: "händisch" };

/** Une valeur du modèle, en mots pour l'écran. */
export function wertText(feld, wert) {
  if (wert == null || wert === "") return null;
  if (feld === "kmVon" || feld === "kmBis") return kmText(wert) ?? String(wert);
  if (feld === "vZulKmh" || feld === "vArbeitKmh") return `${wert} km/h`;
  if (feld === "massnahme") return `Maßnahme ${wert}`;
  if (feld === "fahrten") return wert === true ? "Ja" : wert === false ? "Nein" : String(wert);
  if (feld === "richtung") return wert === "beide" ? "aus beiden Richtungen" : String(wert);
  if (feld === "raeumzeitS") return typeof wert === "number" ? `${wert} s` : String(wert);
  if (feld === "laengeM") return `${String(wert).replace(".", ",")} m`;
  if (METER_FELDER.includes(feld)) return typeof wert === "number" ? `${wert.toFixed(2).replace(".", ",")} m` : String(wert);
  if (feld === "lueAusgeschlossen") return wert === true ? "Ja" : wert === false ? "Nein" : String(wert);
  if (feld === "faMitReduzierung") return wert === true ? "mit Reduzierung" : wert === false ? "ohne Reduzierung" : String(wert);
  if (feld === "art") return ART_WORT[wert] || String(wert);
  if (feld === "inKraft" || feld === "ausserKraft") return zeitText(wert);
  if (feld === "bezugPlaene") return Array.isArray(wert) ? wert.join(", ") || null : String(wert);
  if (JA_NEIN_FELDER.includes(feld)) return wert === true ? "Ja" : wert === false ? "Nein" : String(wert);
  if (feld === "beteiligteUnternehmen") return wert === true ? "zutreffend" : wert === false ? "nicht zutreffend" : String(wert);
  if (feld === "warnbereichsumschaltung") return UMSCHALTUNG_WORT[wert] || String(wert);
  if (feld === "arbeitsbreite151") return Array.isArray(wert) ? wert.map((e) => (e.m != null ? `${e.bezeichnung} ${String(e.m.toFixed(2)).replace(".", ",")} m` : e.bezeichnung)).join(" · ") || null : String(wert);
  if (feld === "anlagen") return Array.isArray(wert) ? (wert.filter((a) => a.an === true).map((a) => `Anlage ${a.nr}`).join(", ") || "keine") : String(wert);
  return String(wert);
}

const gleisTitel = (g) => `${g.art === "agl" ? "Arbeitsgleis" : "Nachbargleis"} ${g.nr}`;

/** Les rubriques connues : [chemin, libellé, champ, pilote-t-elle le calcul ?]. */
function rubriken(modell) {
  const r = [];
  const gelesen = (modell.lesung && modell.lesung.felder) || {};
  const kopf = { id: "kopf", titel: "Kopf des Sicherungsplans", zeilen: [
    ["kopf.nummer", "Sicherungsplan Nr.", "nummer", false],
    ["kopf.inKraft", "In Kraft ab", "inKraft", true],
    ["kopf.ausserKraft", "Außer Kraft ab", "ausserKraft", true],
    ["kopf.betra", "Betra Nr.", "betra", false],
    ...(gelesen["kopf.betraAntrag"] ? [["kopf.betraAntrag", "Betra-Antrag (1.4)", "betraAntrag", false]] : []),
    ...(gelesen["kopf.bezugPlaene"] ? [["kopf.bezugPlaene", "Gehört zu Sicherungsplan (1.7)", "bezugPlaene", false]] : []),
    ["kopf.ausgabe", "Ausgabe des Vordrucks", "ausgabe", false],
  ] };
  r.push(kopf);
  (modell.abschnitte1 || []).forEach((a, i) => {
    const p = `abschnitte1.${i}`;
    r.push({ id: p, titel: (modell.abschnitte1 || []).length > 1 ? `Abschnitt 1 (${i + 1}.)` : "Abschnitt 1", zeilen: [
      [`${p}.kmVon`, "von km (1.3)", "kmVon", true],
      [`${p}.kmBis`, "bis km (1.3)", "kmBis", true],
      [`${p}.art`, "Art der Arbeitsstelle", "art", true],
      [`${p}.laengeM`, "Länge der Arbeitsstelle", "laengeM", false],
      [`${p}.raeumzeitS`, "Räumzeit (Arbeitsgleis)", "raeumzeitS", true],
      [`${p}.dauer`, "Dauer der Arbeiten (1.4)", "dauer", false],
      [`${p}.arbeiten`, "Art der Arbeiten (1.2)", "arbeiten", false],
      [`${p}.betriebsstelle`, "Betriebsstelle", "betriebsstelle", false],
      [`${p}.strecke`, "VzG-Strecke", "strecke", false],
      ...(gelesen[`${p}.nr`] ? [[`${p}.nr`, "Abschnitt 1 Nr.", "nr", false]] : []),
      ...ZEILEN_A1_WEITERE.filter(([feld]) => gelesen[`${p}.${feld}`]).map(([feld, titel]) => [`${p}.${feld}`, titel, feld, false]),
    ] });
  });
  // Le reste du formulaire (siplaWeitere.js) : une rubrique à part, seulement pour ce que la lecture élargie a relevé.
  const weitere = ZEILEN_FORMULAR_WEITERE.filter(([pfad]) => gelesen[pfad]).map(([pfad, titel]) => [pfad, titel, pfad.split(".")[1], false]);
  if (weitere.length) r.push({ id: "weitere", titel: "Abschnitte 2, 3 und 5: weitere Angaben", zeilen: weitere });
  for (const g of modell.gleise || []) {
    const p = `gleise.${g.art}${g.nr}`;
    r.push({ id: p, titel: gleisTitel(g), gleis: `${g.art}${g.nr}`, zeilen: [
      [`${p}.massnahme`, "Angekreuzte Sicherungsmaßnahme", "massnahme", true],
      [`${p}.einschaltung`, "Art der Einschaltung (aus der Maßnahme)", "einschaltung", true],
      [`${p}.vZulKmh`, "vzul (Tabelle 2.8)", "vZulKmh", true],
      [`${p}.vArbeitKmh`, "Geschwindigkeit während der Arbeiten (2.9)", "vArbeitKmh", true],
      [`${p}.fahrten`, "Fahrten (2.9)", "fahrten", true],
      [`${p}.richtung`, "Fahrtrichtung (2.9)", "richtung", true],
      [`${p}.kmVon`, "von km", "kmVon", true],
      [`${p}.kmBis`, "bis km", "kmBis", true],
      [`${p}.dauer`, "Dauer der Arbeiten", "dauer", false],
      [`${p}.name`, "Bezeichnung", "name", false],
      ...ZEILEN_ERWEITERT.filter(([feld]) => gelesen[`${p}.${feld}`]).map(([feld, titel, steuert]) => [`${p}.${feld}`, titel, feld, steuert]),
    ] });
  }
  return r;
}

function wertVon(modell, pfad, plan) {
  const [a, b, c] = pfad.split(".");
  if (a === "kopf") return (modell.kopf || {})[b] ?? null;
  if (a === "abschnitte1") return ((modell.abschnitte1 || [])[Number(b)] || {})[c] ?? null;
  if (a === "abschnitt2" || a === "abschnitt3" || a === "abschnitt5") return (modell[a] || {})[b] ?? null;
  if (a === "gleise") {
    const i = (modell.gleise || []).findIndex((g) => `${g.art}${g.nr}` === b);
    const g = (modell.gleise || [])[i];
    if (!g) return null;
    const tief = ((modell.lesung || {}).gleise || {})[b] || {};
    if (c === "richtung") return tief.richtung ?? null;
    if (c === "dauer") return tief.dauer && tief.dauer.zeiten && tief.dauer.zeiten.length ? tief.dauer.text : null;
    if (c === "einschaltung") return plan && Array.isArray(plan.rechnungen) && plan.rechnungen[i] ? plan.rechnungen[i].einschaltung || null : null;
    return g[c] ?? null;
  }
  return null;
}

/** La dernière trace du fil « korrigiert » pour ce champ : la KI l'a-t-elle proposée ? */
function kiSpur(spur, gleis, feld) {
  const t = [...(spur || [])].reverse().find((s) => s && s.aktion === "korrigiert" && s.gleis === gleis && s.feld === feld);
  return Boolean(t && t.quelle === "ki");
}

/**
 * Le Lesebericht.
 * @param {object} modell   le modèle LU (dossier.modell)
 * @param {object} [plan]   le plan calculé (donne l'Art der Einschaltung)
 * @param {object} [dossier] { korrekturen, spur }
 * @returns {{ ohneFundstellen:boolean, herkunft:string|null, steuernd:Array, abschnitte:Array, zaehler:object,
 *            unklar:Array, vertiefung:object, hinweise:Array }}
 */
export function lesebericht(modell, plan = null, dossier = {}) {
  const leer = { sicher: 0, unsicher: 0, nicht_gefunden: 0, korrigiert: 0, erfasst: 0, ohne_fundstelle: 0, entfaellt: 0 };
  if (!modell) return { ohneFundstellen: true, herkunft: null, steuernd: [], abschnitte: [], zaehler: { ...leer }, unklar: [], vertiefung: { gleise: {}, abschnitte1: [] }, hinweise: [] };
  const lesung = modell.lesung || null;
  const herkunft = modell.herkunft || null;
  const vonHand = herkunft === "manuell" || herkunft === "ergaenzt";
  const felder = (lesung && lesung.felder) || {};
  const korrekturen = (dossier && dossier.korrekturen) || {};
  const spur = (dossier && dossier.spur) || [];
  const zaehler = { ...leer };
  const steuernd = [];
  const abschnitte = rubriken(modell).map((ab) => {
    const az = { ...leer };
    const zeilen = ab.zeilen.map(([pfad, titel, feld, steuert]) => {
      const roh = wertVon(modell, pfad, plan);
      const f = felder[pfad] || null;
      let zustand;
      if (vonHand) zustand = roh == null ? ZUSTAND.FEHLT : ZUSTAND.ERFASST;
      else if (feld === "einschaltung") {
        // Déduite, jamais lue : elle suit l'état de la mesure.
        const m = felder[pfad.replace(/einschaltung$/, "massnahme")];
        zustand = roh == null ? ZUSTAND.FEHLT : !lesung ? ZUSTAND.OHNE_FUNDSTELLE : m && m.sicherheit === "sicher" ? ZUSTAND.SICHER : ZUSTAND.UNSICHER;
      } else if (!lesung) zustand = roh == null ? ZUSTAND.FEHLT : ZUSTAND.OHNE_FUNDSTELLE;
      else if (!f) zustand = roh == null ? ZUSTAND.FEHLT : ZUSTAND.OHNE_FUNDSTELLE;
      else zustand = f.sicherheit === "sicher" ? ZUSTAND.SICHER : f.sicherheit === "unsicher" ? ZUSTAND.UNSICHER : ZUSTAND.FEHLT;
      const grund = zustand === ZUSTAND.FEHLT && !vonHand ? entfaelltGrund(modell, pfad, feld, felder, plan) : null;
      if (grund) zustand = ZUSTAND.ENTFAELLT;
      const zeile = { pfad, titel, feld, steuert, gelesen: wertText(feld, roh), wert: wertText(feld, roh), seite: f ? f.seite : null, zustand, ...(grund ? { grund } : {}) };
      if (ab.gleis) {
        zeile.korrigierbar = ["vArbeitKmh", "vZulKmh", "kmVon", "kmBis", "massnahme"].includes(feld);
        const k = (korrekturen[ab.gleis] || {})[feld];
        if (k && k.wert != null) {
          zeile.wert = wertText(feld, k.wert);
          zeile.zustand = ZUSTAND.KORRIGIERT;
          zeile.vonKi = kiSpur(spur, ab.gleis, feld);
        }
        zeile.gleis = ab.gleis;
      }
      az[zeile.zustand] += 1;
      zaehler[zeile.zustand] += 1;
      if (steuert) steuernd.push({ ...zeile, abschnitt: ab.titel });
      return zeile;
    });
    return { id: ab.id, titel: ab.titel, zeilen, zaehler: az };
  });
  const hinweise = [...((lesung && lesung.hinweise) || [])];
  if (!lesung && !vonHand) hinweise.unshift({ code: "lesung_ohne_fundstellen" });
  const unklar = (lesung && lesung.unklar) || [];
  if (unklar.length) hinweise.push({ code: "lesung_kaestchen_unklar", anzahl: unklar.length });
  return {
    ohneFundstellen: !lesung, herkunft, steuernd, abschnitte, zaehler, unklar,
    vertiefung: { gleise: (lesung && lesung.gleise) || {}, abschnitte1: (lesung && lesung.abschnitte1) || [] },
    hinweise,
  };
}

/** Les rubriques que la KI peut proposer : douteuses ou manquantes, et
 *  corrigibles par `korrigieren` du dossier (KORREKTUR_FELDER). */
export function offeneRubriken(bericht) {
  return (bericht && bericht.abschnitte ? bericht.abschnitte : []).flatMap((a) => a.zeilen)
    .filter((z) => z.korrigierbar && (z.zustand === ZUSTAND.UNSICHER || z.zustand === ZUSTAND.FEHLT));
}
