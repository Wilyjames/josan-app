// ============================================================
//  PROJEKTIERUNG · LE HANDSCHALTER (HFE) : DÉTECTION ET POINTS D'ENCLENCHEMENT
//  (calcul pur)
//
//  Ordre du propriétaire (16.11.2026) : « le système doit pouvoir déterminer
//  si c'est un Handschalter qui est coché, calculer l'Annäherungsstrecke […]
//  puis faire une Projektierung et placer les Handschalter sur le Lageplan. »
//
//  Ce fichier NE RECALCULE PAS l'Annäherungsstrecke : il prend celle du plan
//  calculé (logic.js → plan.blaetter[].links/rechts, plan.rechnungen[].as).
//  Il dit : (a) POURQUOI le module conclut « Handschalter » (quelle case du
//  Vordruck, quelle voie) ; (b) par feuille et par sens, où tombe le Beginn
//  der Annäherungsstrecke (limite du Warnbereich ∓ AS), quel poste actionne,
//  ce qu'il doit voir, combien de Handschalter, quelle liaison vers la
//  Zentrale ; (c) ce qui n'est pas décidable, en Hinweise.
//
//  Sens : « A » = trains qui roulent vers les km croissants (ils arrivent du
//  petit km : Beginn = petite limite − AS) ; « B » = vers les km décroissants
//  (Beginn = grande limite + AS). `planKmAbsteigend` est déjà dans la feuille
//  (links/rechts) : le côté du dessin se lit là, il n'est pas redeviné ici.
//
//  Aucune distance de vue chiffrée n'est posée ici : le module ne connaît pas
//  de règle chiffrée pour la vue du poste, il rend l'exigence en mots et la
//  renvoie au contrôle sur place.
// ============================================================

import { weichenPlan } from "./weichen.js";
import { A08_REGELN } from "./systeme.js";

const V10 = "Vordruck 132.0118V10";

/** Les cases du Vordruck qui disent « Handschalter », avec leur source. */
export const HS_FELD = Object.freeze({
  agl: Object.freeze({ nr: 4, abschnitt: "2.1", wortlaut: "Sicherungsposten mit Handschalter für Warnsystem und Überwachungsposten", quelle: `${V10}, Abschnitt 2.1 Nr. 4` }),
  ngl: Object.freeze({ nr: 5, abschnitt: "2.2", wortlaut: "Sicherungsposten mit Handschalter für Warnsystem", quelle: `${V10}, Abschnitt 2.2 Nr. 5` }),
});

/** Les règles que ce fichier applique, chacune avec sa source (comme regelwerk.js). */
export const HS_REGEL = Object.freeze({
  // Le poste à Handschalter se tient au Beginn der Annäherungsstrecke.
  postenAmBeginn: Object.freeze({ wert: true, quelle: "Projektierungsblatt der Firma, Legende: HFE = Sicherungsposten mit Handschalter am Beginn der Annäherungsstrecke " }),
  // Un Handschalter par point d'enclenchement.
  jeEinschaltstelle: Object.freeze({ wert: 1, quelle: `Stückliste des Projektierungsblattes: je Einschaltstelle ein Handschalter (${V10}, 2.2 Nr. 5)` }),
  // Sans vue sur le Beginn der Annäherungsstrecke, la mesure est exclue.
  sichtAufBeginn: Object.freeze({ wert: true, quelle: `${V10}, Abschnitt 2.1, Ausschlusskriterium „keine Sicht auf den Beginn der Annäherungsstrecke“` }),
  // Beginn der AS = limite du Baustellenbereich ∓ Annäherungsstrecke.
  beginnDerAs: Object.freeze({ wert: true, quelle: "Projektierungsblatt der Firma: Beginn der AS = Anfang des Baustellenbereichs − AS bzw. Ende + AS" }),
});

/** Les sigles de la maison sur la feuille. */
export const HS_KUERZEL = Object.freeze({ posten: "ZFS", zentrale: "ZP", handschalter: "HS", warngeber: "WG", detektion: "TD" });
export const RICHTUNG = Object.freeze({ A: "A", B: "B" });
export const VERBINDUNG = Object.freeze(["kabel", "funk"]);

const zahl = (x) => typeof x === "number" && Number.isFinite(x);
const rund3 = (x) => Math.round(x * 1000) / 1000;
const schluessel = (g) => `${g.art}${g.nr}`;
/** « ngl1 » → « Ngl. 1 » : le nom court d'une voie sur une étiquette. */
export const gleisKurz = (key) => { const m = String(key || "").match(/^(agl|ngl)(\d+)$/); return m ? `${m[1] === "agl" ? "Agl." : "Ngl."} ${m[2]}` : String(key || ""); };

/**
 * (a) Pourquoi « Handschalter » : voie par voie, la case lue et ce que le
 * plan calculé en a fait.
 *   stand : "angekreuzt"   la case du Vordruck est cochée, seule ;
 *           "gewaehlt"     aucune case Handschalter, le dossier a choisi (einschaltungWahl) ;
 *           "widerspruch"  la case est cochée AVEC une autre, ou le calcul dit autre chose ;
 *           "nein"         pas de Handschalter sur cette voie.
 */
export function handschalterErkennung(modell, plan) {
  const gleise = (modell && Array.isArray(modell.gleise) ? modell.gleise : []);
  const rechnungen = (plan && Array.isArray(plan.rechnungen) ? plan.rechnungen : []);
  const hinweise = [];
  const liste = gleise.map((g) => {
    const key = schluessel(g);
    const feld = HS_FELD[g.art] || null;
    const kreuze = Array.isArray(g.angekreuzt) ? g.angekreuzt : g.massnahme != null ? [g.massnahme] : [];
    const kreuz = Boolean(feld) && kreuze.includes(feld.nr);
    const r = rechnungen.find((x) => x.gleis === key) || null;
    const berechnet = Boolean(r) && r.einschaltung === "handschalter";
    let stand = "nein";
    if (kreuz && kreuze.length > 1) { stand = "widerspruch"; hinweise.push({ code: "hs_ankreuzung_widerspruechlich", gleis: key, angekreuzt: kreuze }); }
    else if (kreuz && r && !berechnet) { stand = "widerspruch"; hinweise.push({ code: "hs_plan_weicht_ab", gleis: key, einschaltung: r.einschaltung ?? null }); }
    else if (kreuz) stand = "angekreuzt";
    else if (berechnet) stand = "gewaehlt";
    if (kreuz && g.fahrten === false) hinweise.push({ code: "hs_angekreuzt_ohne_fahrten", gleis: key });
    return {
      gleis: key, kurz: gleisKurz(key), name: g.name || key, art: g.art, stand, angekreuzt: kreuze,
      feld: kreuz ? feld : null, quelle: kreuz ? feld.quelle : berechnet ? "Dossier: Wahl der Einschaltung (einschaltungWahl)" : null,
      verfahren: r ? r.verfahren ?? null : null, einschaltung: r ? r.einschaltung ?? null : null,
    };
  });
  return {
    erkannt: liste.some((x) => x.stand === "angekreuzt" || x.stand === "gewaehlt"),
    widerspruch: liste.some((x) => x.stand === "widerspruch"),
    gleise: liste, hinweise,
  };
}

/**
 * LA FONCTION PRINCIPALE (règle 16).
 *
 * @param {object} modell   plan lu corrigé (siplaModell) — peut manquer : la détection est alors vide
 * @param {object} plan     résultat de planen() : blaetter, rechnungen
 * @param {object} eingaben optionen.handschalter = {
 *     zentraleKm?: {[blatt]: number},          Aufbauort der Zentrale (saisi à la main)
 *     verbindung?: "kabel"|"funk",             liaison Handschalter → Zentrale
 *     richtungen?: {[blatt]: "beide"|"A"|"B"}, sens à avertir (le modèle ne garde pas « aus beiden / aus Richtung »)
 *     planKmVon?, planKmBis?: number,          les km que couvre le Lageplan
 *     betriebsstelleKmVon?, betriebsstelleKmBis?: number  les limites de la Betriebsstelle
 *   }
 * @returns {{ erkennung, zeilen: Array, anzahlHandschalter: number, blaetter: Array, hinweise: Array<{code:string}> }}
 */
export function handschalterPlan(modell, plan, eingaben, { haus, einschaltstellenMax = null, ausschaltstellen = null } = {}) {
  const e = eingaben && typeof eingaben === "object" ? eingaben : {};
  // Les itinéraires par aiguilles (weichen.js) : un point de plus par itinéraire et par côté.
  const weichen = weichenPlan(modell, plan, e, { haus, einschaltstellenMax });
  const erkennung = handschalterErkennung(modell, plan);
  const hinweise = [...erkennung.hinweise];
  const gleise = (modell && Array.isArray(modell.gleise) ? modell.gleise : []);
  const alle = (plan && Array.isArray(plan.blaetter) ? plan.blaetter : []);
  const ort = modell && Array.isArray(modell.abschnitte1) ? modell.abschnitte1[0] || null : null;
  const zeilen = [];
  const blaetter = [];

  alle.forEach((b, blatt) => {
    if (!b || !["handschalter", "technisch"].includes(b.einschaltArt) || !b.links || !b.rechts) return;
    const td = b.einschaltArt === "technisch";
    const wb = weichen.blaetter.find((x) => x.blatt === blatt) || null;
    const seiten = [["links", b.links], ["rechts", b.rechts]];
    if (!seiten.every(([, s]) => zahl(s.km) && zahl(s.annaeherungsstreckeM))) { hinweise.push({ code: "hs_blatt_km_fehlt", blatt }); return; }
    const kmKlein = Math.min(b.links.km, b.rechts.km);
    const kmGross = Math.max(b.links.km, b.rechts.km);
    const absteigend = b.links.km > b.rechts.km;
    const zWahl = e.zentraleKm && zahl(e.zentraleKm[blatt]) ? e.zentraleKm[blatt] : zahl(b.zentraleKm) ? b.zentraleKm : null;
    const zentraleKm = zWahl ?? rund3((kmKlein + kmGross) / 2);
    if (zWahl == null) hinweise.push({ code: "hs_zentrale_km_angenommen", blatt, km: zentraleKm });
    else if (zWahl < kmKlein || zWahl > kmGross) hinweise.push({ code: "hs_zentrale_ausserhalb_warnbereich", blatt, km: zWahl });
    const wahl = e.richtungen && ["A", "B", "beide"].includes(e.richtungen[blatt]) ? e.richtungen[blatt] : null;
    if (!wahl) hinweise.push({ code: "hs_fahrtrichtung_pruefen", blatt });
    // Un seul sens choisi : cette page compte un poste, la feuille et le personnel gardent les deux côtés. Dit, jamais tu.
    else if (wahl !== "beide" && !td) hinweise.push({ code: "hs_nur_eine_richtung", blatt, richtung: wahl });
    const verbindung = VERBINDUNG.includes(e.verbindung) ? e.verbindung : null;
    const eigene = [];

    for (const [seite, s] of seiten) {
      // Le petit km est le côté d'où viennent les trains du sens A.
      const klein = s.km === kmKlein && (s.km !== kmGross || seite === (absteigend ? "rechts" : "links"));
      const richtung = klein ? RICHTUNG.A : RICHTUNG.B;
      if (wahl && wahl !== "beide" && wahl !== richtung) continue;
      const einschaltKm = rund3(klein ? s.km - s.annaeherungsstreckeM / 1000 : s.km + s.annaeherungsstreckeM / 1000);
      // La feuille porte déjà son Beginn : s'il dit autre chose, la feuille se contredit.
      if (zahl(s.beginnKm) && Math.abs(s.beginnKm - einschaltKm) > 0.0015) hinweise.push({ code: "hs_beginn_weicht_ab", blatt, richtung, blattKm: s.beginnKm, km: einschaltKm });
      if (einschaltKm < 0) hinweise.push({ code: "hs_km_vor_null", blatt, richtung, km: einschaltKm });
      const g = gleise.find((x) => (x.name || schluessel(x)) === s.gleis) || null;
      const key = g ? schluessel(g) : null;
      const ausserhalbPlan = zahl(e.planKmVon) && zahl(e.planKmBis)
        ? einschaltKm < Math.min(e.planKmVon, e.planKmBis) || einschaltKm > Math.max(e.planKmVon, e.planKmBis) : null;
      if (ausserhalbPlan) hinweise.push({ code: "hs_einschaltpunkt_ausserhalb_plan", blatt, richtung, km: einschaltKm });
      // Autre Betriebsstelle : décidable seulement si ses limites sont saisies.
      const mitGrenzen = zahl(e.betriebsstelleKmVon) && zahl(e.betriebsstelleKmBis);
      const andereBetriebsstelle = mitGrenzen
        ? einschaltKm < Math.min(e.betriebsstelleKmVon, e.betriebsstelleKmBis) || einschaltKm > Math.max(e.betriebsstelleKmVon, e.betriebsstelleKmBis) : null;
      if (andereBetriebsstelle) hinweise.push({ code: "hs_einschaltpunkt_andere_betriebsstelle", blatt, richtung, km: einschaltKm });
      const vonNach = Array.isArray(b.vonNach) ? b.vonNach[seite === "links" ? 0 : 1] ?? null : null;
      const zeile = {
        id: `${blatt}_${richtung}`, einschaltung: b.einschaltArt, fahrweg: null, gemeinsam: false, lage: "arbeitsgleis", blatt, seite, richtung, gleis: key, kurz: key ? gleisKurz(key) : `Bl. ${blatt + 1}`, name: s.gleis || null,
        vKmh: g && zahl(g.vArbeitKmh) ? g.vArbeitKmh : null,
        annaeherungsstreckeM: s.annaeherungsstreckeM, grenzeKm: s.km, einschaltKm, vonNach,
        posten: td ? { art: "technische_detektion", kuerzel: HS_KUERZEL.detektion, km: einschaltKm, quelle: null }
          : { art: "sicherungsposten_mit_handschalter", kuerzel: HS_KUERZEL.posten, km: einschaltKm, quelle: HS_REGEL.postenAmBeginn.quelle },
        sicht: { gefordert: !td, aufKm: einschaltKm, geprueft: false, quelle: td ? null : HS_REGEL.sichtAufBeginn.quelle },
        handschalter: td ? 0 : HS_REGEL.jeEinschaltstelle.wert, detektion: td ? 1 : 0,
        verbindung: { art: verbindung, zentraleKm, laengeM: Math.round(Math.abs(einschaltKm - zentraleKm) * 1000), zentraleAngenommen: zWahl == null },
        ausserhalbPlan, andereBetriebsstelle,
        etikett: `${td ? HS_KUERZEL.detektion : HS_KUERZEL.handschalter} ${key ? gleisKurz(key) : `Bl. ${blatt + 1}`} Ri. ${richtung} km ${einschaltKm.toFixed(3).replace(".", ",")}`,
      };
      if (zeile.vKmh == null) hinweise.push({ code: "hs_geschwindigkeit_fehlt", blatt, richtung });
      eigene.push(zeile);
      zeilen.push(zeile);
      // Les itinéraires saisis de ce côté : chacun son point, sauf s'il est commun.
      for (const p of (wb ? wb.punkte : []).filter((x) => x.seite === seite)) {
        const km = p.beginnKm;
        const fz = {
          ...zeile, id: `${blatt}_${richtung}_${p.fahrweg}`, fahrweg: p.fahrweg, fahrwegName: p.name, gemeinsam: p.gemeinsam, lage: p.lage,
          vKmh: p.vKmh, annaeherungsstreckeM: p.annaeherungsstreckeM, einschaltKm: km, weicheKm: p.weicheKm, restM: p.restM ?? null,
          vonNach: p.vonNach || zeile.vonNach, kurz: p.name, name: p.name,
          posten: { ...zeile.posten, km }, sicht: { ...zeile.sicht, aufKm: km },
          handschalter: p.gemeinsam || td ? 0 : 1, detektion: p.gemeinsam || !td ? 0 : 1,
          verbindung: { ...zeile.verbindung, laengeM: zahl(km) ? Math.round(Math.abs(km - zentraleKm) * 1000) : null },
          ausserhalbPlan: zahl(km) && zahl(e.planKmVon) && zahl(e.planKmBis) ? km < Math.min(e.planKmVon, e.planKmBis) || km > Math.max(e.planKmVon, e.planKmBis) : null,
          andereBetriebsstelle: null,
          etikett: `${td ? HS_KUERZEL.detektion : HS_KUERZEL.handschalter} ${p.vonNach || p.name} km ${zahl(km) ? km.toFixed(3).replace(".", ",") : "?"}`,
        };
        eigene.push(fz);
        zeilen.push(fz);
      }
    }
    if (!mitGrenzenGesetzt(e) && ort && ort.ort && ort.ort !== "freie_strecke") hinweise.push({ code: "hs_betriebsstelle_pruefen", blatt });
    if (b.wanderndeBaustelle) hinweise.push({ code: "hs_wandernde_arbeitsstelle", blatt });
    blaetter.push({
      blatt, schutzgleise: b.schutzgleise || [], kmKlein, kmGross, absteigend, zentraleKm, zentraleAngenommen: zWahl == null,
      wandernd: Boolean(b.wanderndeBaustelle), einschaltArt: b.einschaltArt,
      anzahlHandschalter: eigene.reduce((n, z) => n + z.handschalter, 0), anzahlEinschaltstellen: eigene.filter((z) => !z.gemeinsam).length,
      warngeber: b.warngeber || null, warngeberKm: Array.isArray(b.warngeberKm) ? b.warngeberKm.filter(zahl) : null,
    });
    hinweise.push(...ketteA08(b, blatt, { ausschaltstellen }));
  });

  hinweise.push(...weichen.hinweise);
  const hfe = zeilen.filter((z) => z.einschaltung === "handschalter");
  if (hfe.length) {
    hinweise.push({ code: "hs_sicht_vor_ort_pruefen" });
    if (!VERBINDUNG.includes(e.verbindung)) hinweise.push({ code: "hs_verbindung_waehlen" });
    if (!(zahl(e.planKmVon) && zahl(e.planKmBis))) hinweise.push({ code: "hs_plan_km_unbekannt" });
  } else if (erkennung.erkannt) hinweise.push({ code: "hs_erkannt_ohne_blatt" });
  else if (!erkennung.widerspruch) hinweise.push({ code: "hs_nicht_angekreuzt" });

  const stellen = zeilen.filter((z) => !z.gemeinsam);
  return {
    erkennung, zeilen, blaetter, weichen, hinweise,
    anzahlHandschalter: zeilen.reduce((n, z) => n + z.handschalter, 0),
    anzahlDetektion: zeilen.reduce((n, z) => n + z.detektion, 0),
    anzahlPosten: stellen.filter((z) => z.einschaltung === "handschalter").length,
    anzahlEinschaltstellen: stellen.length,
  };
}

/**
 * Longueur de chaîne contre la RRil 132.0118 A08 Abschnitt 1 (8) : 800 m,
 * 830 m pour la première/dernière chaîne, 400 m quand la Warnung se reprend
 * à la main (aucune Ausschaltstelle saisie). Des Hinweise, rien n'est coupé.
 */
export function ketteA08(b, blatt, e = {}) {
  const laenge = b && zahl(b.ausdehnungM) ? b.ausdehnungM : null;
  if (laenge == null) return [];
  const aus = [];
  const R = A08_REGELN;
  if (laenge > R.ketteLaengeErsteLetzteMaxM.wert) aus.push({ code: "hs_kette_ueber_830", blatt, laengeM: laenge, maxM: R.ketteLaengeErsteLetzteMaxM.wert, quelle: R.ketteLaengeMaxM.stelle || null });
  else if (laenge > R.ketteLaengeMaxM.wert) aus.push({ code: "hs_kette_800_830", blatt, laengeM: laenge });
  const ausschalt = zahl(e.ausschaltstellen) ? e.ausschaltstellen : 0;
  if (!ausschalt && laenge > R.ketteLaengeManuelleRuecknahmeMaxM.wert && laenge <= R.ketteLaengeErsteLetzteMaxM.wert) aus.push({ code: "hs_kette_ueber_400_manuell", blatt, laengeM: laenge });
  return aus;
}

function mitGrenzenGesetzt(e) { return zahl(e.betriebsstelleKmVon) && zahl(e.betriebsstelleKmBis); }
