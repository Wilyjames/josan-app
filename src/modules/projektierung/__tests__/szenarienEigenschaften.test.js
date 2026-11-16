// ============================================================
//  PROJEKTIERUNG · PROPRIÉTÉS GÉNÉRALES (boucles sur la matrice)
//
//  Ce banc ne vérifie pas une valeur : il vérifie ce qui doit être vrai pour
//  TOUT plan — pas d'exception, pas de distance négative, monotonie,
//  symétrie, Warngeber, textes allemands, déterminisme, aller-retour JSON.
//  Tout passe par dossierAnlegen → optionSetzen → planVon (rechnen).
//
//  Un banc en `it.fails` porte « DÉFAUT n » (voir szenarien.test.js).
// ============================================================
import { describe, it, expect } from "vitest";
import { HINWEIS_ART, hinweisArt, hinweisSchluessel, planVon } from "../dossier.js";
import { HINWEIS_TEXT, hinweisText } from "../hinweisText.js";
import { PROFILE } from "../systeme.js";
import { MATRIX_V, agl, dossierMit, ngl, rechnen } from "./szenarienFixture.js";

const UNBEKANNT = hinweisText("__gibt_es_nicht__");

/** La matrice : chaque entrée est une spécification de rechnen(). */
function matrix() {
  const m = [];
  const V = [null, 0, ...MATRIX_V, 110, 250, 281, 400];
  // Voie voisine : chaque mesure × chaque vitesse.
  for (const massnahme of [null, 1, 2, 3, 4, 5, 6, 7, 8, 9]) for (const v of V) m.push({ massnahme, v });
  for (const v of V) {
    m.push({ massnahme: 8, unter: { sicherungspostenOhneWarnsystem: true }, v });
    m.push({ massnahme: 5, unter: { ueberwachungsposten: true }, v });
    m.push({ massnahme: 4, unter: { asa: true }, v });
    m.push({ v: v == null ? null : Math.min(v, 60), vZul: v || 160, optionen: { laVerfahren: "arbeitsstelle" } });
    m.push({ v, absteigend: true });
    m.push({ v, bahnhof: true });
    for (const asVerfahren of ["stufe", "formel"]) m.push({ v, optionen: { asVerfahren } });
    // Voie de travail seule : chaque mesure, chaque déclenchement.
    for (const massnahme of [1, 3, 4, 5, 6, 7, 8]) m.push({ gleise: [agl({ massnahme, v, vZul: 200 })], raeumzeitS: 15 });
    for (const einschaltung of [undefined, "handschalter", "technisch", "posten"]) m.push({ gleise: [agl({ massnahme: 2, unter: { warnungAtwsSipo: true }, v, vZul: 200 })], raeumzeitS: 10, einschaltung });
  }
  // Longueurs, formes d'Arbeitsstelle, km.
  for (const laengeM of [null, 0, 10, 29, 30, 60, 90, 400, 5000]) for (const art of ["wandernd", "fest", "punktuell"]) m.push({ laengeM, art, optionen: laengeM === 400 ? { abstandWarngeberM: 27 } : {} });
  for (const km of [[12.4, 12.4], [12.4, 12.41], [10, 15], [0, 0.6], [-0.3, 0.2], null]) m.push({ gleise: [agl({ km }), ngl({ km }), ngl({ nr: 2, km, v: 160, massnahme: 4 }), ngl({ nr: 3, km, massnahme: 2 })], km: km || [12.4, 13] });
  // 3 et 4 voies, voies bout à bout, deux voies de travail.
  m.push({ gleise: [agl(), ngl({ nr: 1, km: [12.4, 12.7], v: 80 }), ngl({ nr: 2, km: [12.7, 13], v: 140 })] });
  m.push({ gleise: [agl({ nr: 1, km: [12.4, 12.7] }), agl({ nr: 2, km: [12.7, 13], massnahme: 7, v: 60 }), ngl({ v: 100 }), ngl({ nr: 2, massnahme: 1, v: 0 })], raeumzeitS: 20 });
  m.push({ gleise: [] });
  // Chaque profil, chaque Feste Absperrung, Räumzeit.
  for (const system of [...Object.keys(PROFILE), "gibt_es_nicht"]) for (const massnahme of [4, 5]) m.push({ system, massnahme, laengeM: 400 });
  for (const fa of [{}, { elementM: 2 }, { elementM: 2.5, pfostenM: 5, ueberstandM: 15 }]) for (const massnahme of [2, 3]) m.push({ massnahme, fa, v: 140 });
  for (const raeumzeitNglS of [0, 10, 20, 30, 60]) m.push({ v: 160, optionen: { raeumzeitNglS } });
  m.push({ maschinen: [{ anzahl: 1, maschine: "Stopfmaschine", dbA: 119 }], texte: { "2.12": "gemäß Bauablaufplan", "2.16": "- Betra beachten." } });
  return m;
}

const MATRIX = matrix();
const zahl = (x) => typeof x === "number";

describe("propriétés · sur toute la matrice", () => {
  it(`la matrice est large (${MATRIX.length} plans)`, () => {
    expect(MATRIX.length).toBeGreaterThan(300);
  });

  it("jamais d'exception ; tout plan rend tabelle31, blaetter et hinweise", () => {
    const pannen = [];
    for (const spec of MATRIX) {
      try {
        const { plan } = rechnen(spec);
        if (!Array.isArray(plan.tabelle31) || !Array.isArray(plan.blaetter) || !Array.isArray(plan.hinweise)) pannen.push({ spec, grund: "forme" });
      } catch (e) { pannen.push({ spec, grund: String(e && e.message) }); }
    }
    expect(pannen).toEqual([]);
  });

  it("aucune Annäherungsstrecke négative, nulle ou NaN ; aucun km de Beginn NaN", () => {
    const falsch = [];
    for (const spec of MATRIX) {
      const { plan } = rechnen(spec);
      for (const s of plan.tabelle31) {
        if (s.fehler || s.annaeherungsstrecke === "entfällt") continue;
        if (!Number.isFinite(s.annaeherungsstrecke) || s.annaeherungsstrecke <= 0 || s.annaeherungsstrecke % 10 !== 0) falsch.push({ spec, gleis: s.gleis, as: s.annaeherungsstrecke });
        if (!Number.isFinite(s.frist) || s.frist <= 0) falsch.push({ spec, gleis: s.gleis, frist: s.frist });
      }
      for (const b of plan.blaetter) {
        for (const seite of [b.links, b.rechts]) {
          if (!Number.isFinite(seite.beginnKm) || !Number.isFinite(seite.annaeherungsstreckeM) || seite.annaeherungsstreckeM <= 0) falsch.push({ spec, seite });
        }
        // Le Beginn s'éloigne toujours de la zone, à chaque bout.
        const [klein, gross] = b.links.km <= b.rechts.km ? [b.links, b.rechts] : [b.rechts, b.links];
        if (!(klein.beginnKm < klein.km) || !(gross.beginnKm > gross.km)) falsch.push({ spec, grund: "beginn_dans_la_zone" });
        if (!(b.ausdehnungM >= 0)) falsch.push({ spec, ausdehnungM: b.ausdehnungM });
      }
    }
    expect(falsch).toEqual([]);
  });

  it("une voie sans valeur calculable porte un Hinweis BLOQUANT, jamais une case vide muette", () => {
    const stumm = [];
    for (const spec of MATRIX) {
      const { plan } = rechnen(spec);
      for (const s of plan.tabelle31) {
        if (!s.fehler) continue;
        if (!plan.hinweise.some((h) => hinweisArt(h.code) === HINWEIS_ART.SPERREND)) stumm.push({ spec, gleis: s.gleis, fehler: s.fehler });
      }
    }
    expect(stumm).toEqual([]);
  });

  it("chaque Hinweis émis a un texte allemand et une classe", () => {
    const ohne = new Set();
    const arten = new Set(Object.values(HINWEIS_ART));
    for (const spec of MATRIX) {
      for (const h of rechnen(spec).plan.hinweise) {
        const t = HINWEIS_TEXT[h.code];
        const text = typeof t === "function" ? t(h) : t;
        if (typeof h.code !== "string" || typeof text !== "string" || text.trim().length < 10 || text === UNBEKANNT) ohne.add(String(h.code));
        if (!arten.has(hinweisArt(h.code))) ohne.add(`classe:${h.code}`);
      }
    }
    expect([...ohne]).toEqual([]);
  });

  it("déterministe : deux calculs du même dossier rendent le même plan", () => {
    for (const spec of MATRIX) {
      const { dossier } = dossierMit(spec);
      expect(JSON.stringify(planVon(dossier, { haus: {} }))).toBe(JSON.stringify(planVon(dossier, { haus: {} })));
    }
  });

  it("le calcul ne modifie pas le dossier", () => {
    for (const spec of MATRIX) {
      const { dossier } = dossierMit(spec);
      const avant = JSON.stringify(dossier);
      planVon(dossier, { haus: {} });
      expect(JSON.stringify(dossier)).toBe(avant);
    }
  });

  it("sérialisation JSON du dossier puis recalcul : le même plan", () => {
    for (const spec of MATRIX) {
      const { dossier } = dossierMit(spec);
      const zurueck = JSON.parse(JSON.stringify(dossier));
      expect(JSON.stringify(planVon(zurueck, { haus: {} }))).toBe(JSON.stringify(planVon(dossier, { haus: {} })));
    }
  });

  // DÉFAUT 5 — logic.js planen() et weitereProjektierungen.js weitereVon() émettent chacun le même
  // Hinweis pour la même voie (p. ex. km_fehlt d'une Feste Absperrung sans km : deux fois « km_fehlt|ngl1 »).
  // La clé d'un Hinweis (hinweisSchluessel) sert à l'acquitter et à l'afficher : elle doit être unique.
  it("DÉFAUT 5 · aucun Hinweis en double (même clé) dans un plan", () => {
    const doppelt = [];
    for (const spec of MATRIX) {
      const schluessel = rechnen(spec).plan.hinweise.map(hinweisSchluessel);
      const zweimal = schluessel.filter((s, i) => schluessel.indexOf(s) !== i);
      if (zweimal.length) doppelt.push({ spec, zweimal });
    }
    expect(doppelt).toEqual([]);
  });
});

describe("propriétés · monotonie de l'Annäherungsstrecke", () => {
  const as = (spec) => {
    const s = rechnen(spec).plan.tabelle31.find((x) => x.gleis === "ngl1");
    return s.fehler ? null : s.annaeherungsstrecke;
  };
  const V = [];
  for (let v = 5; v <= 280; v += 5) V.push(v);

  for (const asVerfahren of ["tabelle", "stufe", "formel"]) {
    it(`${asVerfahren} : v plus grande ⇒ distance au moins égale (5 à 280 km/h, toute Frist)`, () => {
      const bruch = [];
      for (const raeumzeitNglS of [0, 5, 10, 15, 20, 30]) {
        for (const sicherheitszuschlagS of [10, 15, 25]) {
          let vor = 0;
          for (const v of V) {
            const m = as({ v, optionen: { asVerfahren, raeumzeitNglS, sicherheitszuschlagS } });
            if (!zahl(m) || m < vor) bruch.push({ v, raeumzeitNglS, sicherheitszuschlagS, m, vor });
            if (zahl(m)) vor = m;
          }
        }
      }
      expect(bruch).toEqual([]);
    });
  }

  it("Frist plus longue ⇒ distance au moins égale", () => {
    const bruch = [];
    for (const v of MATRIX_V) {
      let vor = 0;
      for (const raeumzeitNglS of [0, 5, 10, 15, 20, 25, 30, 45, 60]) {
        const m = as({ v, optionen: { raeumzeitNglS } });
        if (!zahl(m) || m < vor) bruch.push({ v, raeumzeitNglS, m, vor });
        if (zahl(m)) vor = m;
      }
    }
    expect(bruch).toEqual([]);
  });

  it("La « arbeitsstelle » : à vitesse locale fixe, v de chantier plus grande ⇒ distance au moins égale ; jamais plus que sans réduction", () => {
    const bruch = [];
    for (const vZul of [100, 160, 200, 280]) {
      for (const raeumzeitNglS of [0, 10, 20]) {
        const ohne = as({ v: vZul, vZul, optionen: { raeumzeitNglS } });
        let vor = 0;
        for (let v = 10; v <= vZul && v <= 200; v += 10) {
          const m = as({ v, vZul, optionen: { laVerfahren: "arbeitsstelle", raeumzeitNglS } });
          if (!zahl(m) || m < vor || m > ohne) bruch.push({ v, vZul, raeumzeitNglS, m, vor, ohne });
          if (zahl(m)) vor = m;
        }
      }
    }
    expect(bruch).toEqual([]);
  });

  it("La « arbeitsstelle » : la distance n'est jamais plus courte qu'avec la vitesse réduite sur toute l'approche", () => {
    const bruch = [];
    for (const vZul of [100, 160, 200, 280]) {
      for (let v = 10; v < vZul && v <= 200; v += 10) {
        const la = as({ v, vZul, optionen: { laVerfahren: "arbeitsstelle" } });
        const durchgehend = as({ v, vZul });
        // 10 m de marge : les deux tableaux officiels n'arrondissent pas pareil (150 km/h sur une ligne
        // à 160 : Anhang 4.2 donne 1110 m, Anhang 4.1 à 160 km/h donne 1120 m). Recopie, pas calcul.
        if (!zahl(la) || la < durchgehend - 10) bruch.push({ v, vZul, la, durchgehend });
      }
    }
    expect(bruch).toEqual([]);
  });
});

describe("propriétés · symétrie gauche / droite", () => {
  it("une voie, données symétriques : même distance des deux côtés, à égale distance de la zone", () => {
    for (const v of MATRIX_V) {
      for (const massnahme of [3, 4, 5]) {
        const b = rechnen({ v, massnahme }).plan.blaetter[0];
        expect(b.links.annaeherungsstreckeM).toBe(b.rechts.annaeherungsstreckeM);
        expect(b.links.km - b.links.beginnKm).toBeCloseTo(b.rechts.beginnKm - b.rechts.km, 9);
        expect((b.links.km - b.links.beginnKm) * 1000).toBeCloseTo(b.links.annaeherungsstreckeM, 6);
      }
    }
  });

  it("retourner le sens du plan échange gauche et droite, rien d'autre", () => {
    for (const v of MATRIX_V) {
      const a = rechnen({ v }).plan.blaetter[0];
      const b = rechnen({ v, absteigend: true }).plan.blaetter[0];
      expect(b.links).toEqual(a.rechts);
      expect(b.rechts).toEqual(a.links);
      expect([b.kmKlein, b.kmGross, b.ausdehnungM]).toEqual([a.kmKlein, a.kmGross, a.ausdehnungM]);
    }
  });

  it("von/bis écrits dans l'autre sens dans le SiPla : le même plan", () => {
    const a = rechnen({ gleise: [agl(), ngl({ km: [12.4, 13] })] }).plan;
    const b = rechnen({ gleise: [agl(), ngl({ km: [13, 12.4] })] }).plan;
    expect(b.blaetter[0].links).toEqual(a.blaetter[0].links);
    expect(b.blaetter[0].rechts).toEqual(a.blaetter[0].rechts);
  });

  // Voir DÉFAUT 1 (szenarien.test.js) : la même faute, vue comme une rupture de symétrie.
  it("DÉFAUT 1 (bis) · voies parallèles : l'ordre des voies dans le SiPla ne change pas la protection de chaque côté", () => {
    const km = [12.4, 12.4];
    const a = rechnen({ km, laengeM: 10, gleise: [agl({ km }), ngl({ nr: 1, km, v: 60 }), ngl({ nr: 2, km, v: 160 })] }).plan.blaetter;
    const b = rechnen({ km, laengeM: 10, gleise: [agl({ km }), ngl({ nr: 1, km, v: 160 }), ngl({ nr: 2, km, v: 60 })] }).plan.blaetter;
    const seiten = (liste) => [Math.max(...liste.map((x) => x.links.annaeherungsstreckeM)), Math.max(...liste.map((x) => x.rechts.annaeherungsstreckeM))];
    expect(seiten(a)).toEqual(seiten(b));
  });
});

describe("propriétés · Warngeber", () => {
  it("un Warnsystem a au moins un Warngeber par direction ; un plan de postes n'en a pas", () => {
    for (const spec of MATRIX) {
      for (const b of rechnen(spec).plan.blaetter) {
        if (b.blattArt === "warnsystem") {
          expect(b.warngeber.jeRichtung).toBeGreaterThanOrEqual(1);
          // Règle du propriétaire : total = ⌈AS ÷ Abstand⌉, réparti par sens ; la somme des deux sens est le total.
          expect(b.warngeber.richtung.links + b.warngeber.richtung.rechts).toBe(b.warngeber.gesamt);
          expect(b.zentrale).toBeTruthy();
        } else {
          expect(b.warngeber).toBeNull();
          expect(b.zentrale).toBeNull();
        }
      }
    }
  });

  it("le nombre croît avec la longueur (0 m à 5 km, pas de 10 m ; 30 m et 27 m)", () => {
    for (const abstandWarngeberM of [30, 27]) {
      let vor = 0;
      for (let laengeM = 0; laengeM <= 5000; laengeM += 10) {
        const wg = rechnen({ laengeM, art: "fest", optionen: { abstandWarngeberM } }).plan.blaetter[0].warngeber;
        // Défaut « punktuell », chantier fest : max(2, ⌊L ÷ Abstand⌋), arrondi à la paire (attente refaite à la main).
        const haus = Math.max(2, Math.floor(laengeM / abstandWarngeberM + 1e-9));
        expect(wg.gesamt).toBe(Math.ceil(haus / 2) * 2);
        expect(wg.gesamt).toBeGreaterThanOrEqual(vor);
        vor = wg.gesamt;
      }
    }
  });

  it("règle « Annäherungsstrecke ÷ Abstand » réglée au dossier : le nombre ne bouge pas de 0 m à 5 km (30 m et 27 m)", () => {
    for (const abstandWarngeberM of [30, 27]) {
      let vor = 0;
      for (let laengeM = 0; laengeM <= 5000; laengeM += 10) {
        const b = rechnen({ laengeM, art: "fest", optionen: { abstandWarngeberM, warngeberZaehlung: "annaeherung" } }).plan.blaetter[0];
        const wg = b.warngeber;
        // Règle du propriétaire (16.11.2026) : ⌈plus longue AS ÷ Abstand⌉, la longueur n'y entre pas :
        // le nombre est le même de 0 m à 5 km (attente refaite à la main, pas lue dans le code).
        expect(wg.gesamt).toBe(Math.ceil(Math.max(b.links.annaeherungsstreckeM, b.rechts.annaeherungsstreckeM) / abstandWarngeberM - 1e-9));
        if (vor) expect(wg.gesamt).toBe(vor);
        vor = wg.gesamt;
      }
    }
  });

  // DÉFAUT 6 — logic.js planen(), appel de systemPlanung : `warnlaengeM` n'est retenu que pour les comptages
  // autres que "annaeherung"/"eingegeben" ; sous le défaut "punktuell" avec grund "punktuelle_warnung" (1 + 1),
  // la liste de matériel recompte d'après la longueur (wandernd 400 m → ⌊400 ÷ 30⌋ = 13 → 14 ; 5000 m → 166)
  // alors que la feuille porte 2. Le banc dit ce qui devrait être vrai.
  it("corrigé (DÉFAUT 6) · la liste de matériel suit la feuille : même nombre de Warngeber, une Zentrale", () => {
    for (const laengeM of [10, 60, 400, 5000]) {
      for (const system of Object.keys(PROFILE)) {
        const b = rechnen({ laengeM, system }).plan.blaetter[0];
        expect(b.stueckliste.warngeber.gesamt).toBe(b.warngeber.gesamt);
        expect(b.stueckliste.zentralen).toBeGreaterThanOrEqual(1);
      }
    }
  });

  it("la liste de matériel suit la feuille sous la règle « Annäherungsstrecke ÷ Abstand » et sur chantier fest", () => {
    for (const laengeM of [10, 60, 400, 5000]) {
      for (const system of Object.keys(PROFILE)) {
        for (const spec of [{ optionen: { warngeberZaehlung: "annaeherung" } }, { art: "fest" }]) {
          const b = rechnen({ laengeM, system, ...spec }).plan.blaetter[0];
          expect(b.stueckliste.warngeber.gesamt).toBe(b.warngeber.gesamt);
          expect(b.stueckliste.zentralen).toBeGreaterThanOrEqual(1);
        }
      }
    }
  });
});
