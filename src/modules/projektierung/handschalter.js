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

const V10 = "Vordruck 132.0118V10";

/** Les cases du Vordruck qui disent « Handschalter », avec leur source. */
export const HS_FELD = Object.freeze({
  agl: Object.freeze({ nr: 4, abschnitt: "2.1", wortlaut: "Sicherungsposten mit Handschalter für Warnsystem und Überwachungsposten", quelle: `${V10}, Abschnitt 2.1 Nr. 4` }),
  ngl: Object.freeze({ nr: 5, abschnitt: "2.2", wortlaut: "Sicherungsposten mit Handschalter für Warnsystem", quelle: `${V10}, Abschnitt 2.2 Nr. 5` }),
});

/** Les règles que ce fichier applique, chacune avec sa source (comme regelwerk.js). */
export const HS_REGEL = Object.freeze({
  // Le poste à Handschalter se tient au Beginn der Annäherungsstrecke.
  postenAmBeginn: Object.freeze({ wert: true, quelle: "Projektierungsblatt der Firma, Legende: HFE = Sicherungsposten mit Handschalter am Beginn der Annäherungsstrecke (blattWortlaut.js)" }),
  // Un Handschalter par point d'enclenchement.
  jeEinschaltstelle: Object.freeze({ wert: 1, quelle: `Stückliste des Projektierungsblattes: je Einschaltstelle ein Handschalter (${V10}, 2.2 Nr. 5)` }),
  // Sans vue sur le Beginn der Annäherungsstrecke, la mesure est exclue.
  sichtAufBeginn: Object.freeze({ wert: true, quelle: `${V10}, Abschnitt 2.1, Ausschlusskriterium „keine Sicht auf den Beginn der Annäherungsstrecke“` }),
  // Beginn der AS = limite du Baustellenbereich ∓ Annäherungsstrecke.
  beginnDerAs: Object.freeze({ wert: true, quelle: "Projektierungsblatt der Firma: Beginn der AS = Anfang des Baustellenbereichs − AS bzw. Ende + AS" }),
});

/** Les sigles de la maison sur la feuille. */
export const HS_KUERZEL = Object.freeze({ posten: "ZFS", zentrale: "ZP", handschalter: "HS", warngeber: "WG" });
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
export function handschalterPlan(modell, plan, eingaben, { haus } = {}) {
  void haus; // aucun réglage de la maison n'entre ici pour l'instant
  const e = eingaben && typeof eingaben === "object" ? eingaben : {};
  const erkennung = handschalterErkennung(modell, plan);
  const hinweise = [...erkennung.hinweise];
  const gleise = (modell && Array.isArray(modell.gleise) ? modell.gleise : []);
  const alle = (plan && Array.isArray(plan.blaetter) ? plan.blaetter : []);
  const ort = modell && Array.isArray(modell.abschnitte1) ? modell.abschnitte1[0] || null : null;
  const zeilen = [];
  const blaetter = [];

  alle.forEach((b, blatt) => {
    if (!b || b.einschaltArt !== "handschalter" || !b.links || !b.rechts) return;
    const seiten = [["links", b.links], ["rechts", b.rechts]];
    if (!seiten.every(([, s]) => zahl(s.km) && zahl(s.annaeherungsstreckeM))) { hinweise.push({ code: "hs_blatt_km_fehlt", blatt }); return; }
    const kmKlein = Math.min(b.links.km, b.rechts.km);
    const kmGross = Math.max(b.links.km, b.rechts.km);
    const absteigend = b.links.km > b.rechts.km;
    const zWahl = e.zentraleKm && zahl(e.zentraleKm[blatt]) ? e.zentraleKm[blatt] : null;
    const zentraleKm = zWahl ?? rund3((kmKlein + kmGross) / 2);
    if (zWahl == null) hinweise.push({ code: "hs_zentrale_km_angenommen", blatt, km: zentraleKm });
    else if (zWahl < kmKlein || zWahl > kmGross) hinweise.push({ code: "hs_zentrale_ausserhalb_warnbereich", blatt, km: zWahl });
    const wahl = e.richtungen && ["A", "B", "beide"].includes(e.richtungen[blatt]) ? e.richtungen[blatt] : null;
    if (!wahl) hinweise.push({ code: "hs_fahrtrichtung_pruefen", blatt });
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
        id: `${blatt}_${richtung}`, blatt, seite, richtung, gleis: key, kurz: key ? gleisKurz(key) : `Bl. ${blatt + 1}`, name: s.gleis || null,
        vKmh: g && zahl(g.vArbeitKmh) ? g.vArbeitKmh : null,
        annaeherungsstreckeM: s.annaeherungsstreckeM, grenzeKm: s.km, einschaltKm, vonNach,
        posten: { art: "sicherungsposten_mit_handschalter", kuerzel: HS_KUERZEL.posten, km: einschaltKm, quelle: HS_REGEL.postenAmBeginn.quelle },
        sicht: { gefordert: true, aufKm: einschaltKm, geprueft: false, quelle: HS_REGEL.sichtAufBeginn.quelle },
        handschalter: HS_REGEL.jeEinschaltstelle.wert,
        verbindung: { art: verbindung, zentraleKm, laengeM: Math.round(Math.abs(einschaltKm - zentraleKm) * 1000), zentraleAngenommen: zWahl == null },
        ausserhalbPlan, andereBetriebsstelle,
        etikett: `${HS_KUERZEL.handschalter} ${key ? gleisKurz(key) : `Bl. ${blatt + 1}`} Ri. ${richtung} km ${einschaltKm.toFixed(3).replace(".", ",")}`,
      };
      if (zeile.vKmh == null) hinweise.push({ code: "hs_geschwindigkeit_fehlt", blatt, richtung });
      eigene.push(zeile);
      zeilen.push(zeile);
    }
    if (!mitGrenzenGesetzt(e) && ort && ort.ort && ort.ort !== "freie_strecke") hinweise.push({ code: "hs_betriebsstelle_pruefen", blatt });
    if (b.wanderndeBaustelle) hinweise.push({ code: "hs_wandernde_arbeitsstelle", blatt });
    blaetter.push({
      blatt, schutzgleise: b.schutzgleise || [], kmKlein, kmGross, absteigend, zentraleKm, zentraleAngenommen: zWahl == null,
      wandernd: Boolean(b.wanderndeBaustelle), anzahlHandschalter: eigene.length,
      warngeber: b.warngeber || null, warngeberKm: Array.isArray(b.warngeberKm) ? b.warngeberKm.filter(zahl) : null,
    });
  });

  if (zeilen.length) {
    hinweise.push({ code: "hs_sicht_vor_ort_pruefen" });
    if (!VERBINDUNG.includes(e.verbindung)) hinweise.push({ code: "hs_verbindung_waehlen" });
    if (!(zahl(e.planKmVon) && zahl(e.planKmBis))) hinweise.push({ code: "hs_plan_km_unbekannt" });
  } else if (erkennung.erkannt) hinweise.push({ code: "hs_erkannt_ohne_blatt" });
  else if (!erkennung.widerspruch) hinweise.push({ code: "hs_nicht_angekreuzt" });

  return { erkennung, zeilen, blaetter, anzahlHandschalter: zeilen.reduce((n, z) => n + z.handschalter, 0), hinweise };
}

function mitGrenzenGesetzt(e) { return zahl(e.betriebsstelleKmVon) && zahl(e.betriebsstelleKmBis); }
