// ============================================================
//  16.08 · TEST 15 · DÉFAUT n°174 — « JE NE SAIS PAS » N'ÉTAIT PAS COMPTÉ
//  COMME UNE RÉPONSE, ET LA MATRICE TOURNAIT SANS FIN.
//
//  Joué en production, avec une adresse volontairement fausse posée sur un
//  chantier de test (« Zzzqqq-Strasse 999, 00000 Nirgendwo ») :
//
//      Entfernungs-Matrix · 1 / 47 · ≈ 0:51 · 44× OHNE STARTADRESSE
//                                            · 31× UNBEKANNT
//      … puis 67× … puis 87× … puis 95× … arrêté à la main à 110×
//
//  L'avancement RESTE à 1/47 et l'estimation ne bouge pas, pendant que le
//  compteur « unbekannt » dépasse le nombre TOTAL de trajets — il compte des
//  tentatives, pas des trajets. Sans le bouton « Stopp », l'application
//  interrogeait le service public de géocodage indéfiniment.
//
//  CAUSE, famille (ii) — une valeur que personne ne lit. `geoTakt` écrit,
//  pour une adresse introuvable :
//      { km: null, lage: UNBEKANNT, grund: "Adresse nicht gefunden" }
//  et son commentaire dit exactement pourquoi : « On RENONCE, et on l'écrit :
//  unbekannt avec son motif est une réponse. » Mais `fehlendeStrecken` ne
//  retenait une case que sur `km != null` : la réponse écrite était relue
//  comme une question ouverte, et la paire revenait à chaque tour.
//
//  CE QUE ÇA COÛTAIT : une seule adresse mal saisie suffit à faire tourner
//  la matrice sans fin, à marteler un service public, et à afficher un
//  avancement figé que l'utilisateur prend pour du travail en cours. C'est
//  peut-être aussi pourquoi la production n'a AUCUNE adresse de chantier :
//  qui a essayé a vu la matrice tourner sans jamais finir.
// ============================================================
import { describe, it, expect } from "vitest";
import { fehlendeStrecken, geoTakt, distanzSchluessel, distanzEintrag, MATRIX_ART, LAGE, GEO_ERGEBNIS, GEO_MAX_VERSUCHE }
  from "../modules/einsatzsteuerung/logic.js";

const MA = [{ name: "A", start: "Startweg 1, 11111 Ort" }];
const BAU = ["Zielstr. 2, 22222 Stadt"];
const KEY = distanzSchluessel({ art: MATRIX_ART.MA_BAU, von: MA[0].start, nach: BAU[0] });

describe("n°174 · UNIT — une case répondue quitte la file", () => {
  it("① le défaut d'origine, REJOUÉ : la règle « km seul » garde la case ouverte", () => {
    const matrix = { [KEY]: { km: null, lage: LAGE.UNBEKANNT, endgueltig: true } };
    // l'ancienne condition, telle qu'elle était écrite
    const alteRegel = (e) => !!(e && e.km != null);
    expect(alteRegel(matrix[KEY]),
      "sans cette reproduction, le banc ne mesurerait rien").toBe(false);
    // la règle d'aujourd'hui : le renoncement est écrit, la case sort de la file
    expect(fehlendeStrecken(matrix, { mitarbeiter: MA, baustellen: BAU })).toEqual([]);
  });

  it("①bis un « unbekannt » SANS renoncement écrit revient — F7 de U4.1 tient", () => {
    // « on a essayé et on n'a pas su » n'est toujours pas « on sait » : une
    // panne réseau ponctuelle ne doit pas geler la case pour toujours.
    const matrix = { [KEY]: { km: null, lage: LAGE.UNBEKANNT } };
    expect(fehlendeStrecken(matrix, { mitarbeiter: MA, baustellen: BAU })).toHaveLength(1);
  });

  it("①ter le motif et le renoncement SURVIVENT à l'écriture", () => {
    // Ils étaient composés puis jetés par `distanzEintrag` : un motif qui
    // n'atteint pas le magasin n'a jamais existé.
    const e = distanzEintrag({ km: null, lage: LAGE.UNBEKANNT, endgueltig: true, grund: "kein Treffer" });
    expect(e.endgueltig).toBe(true);
    expect(e.grund).toBe("kein Treffer");
    // et une case ordinaire ne gagne AUCUN champ nouveau
    expect(Object.keys(distanzEintrag({ km: 10, lage: LAGE.GEMESSEN })).sort())
      .toEqual(["am", "km", "lage", "quelle"]);
  });

  it("② une case avec des km reste connue, comme avant", () => {
    const matrix = { [KEY]: { km: 42 } };
    expect(fehlendeStrecken(matrix, { mitarbeiter: MA, baustellen: BAU })).toEqual([]);
  });

  it("③ une case ABSENTE, elle, reste à faire — on n'a rien fermé de trop", () => {
    const offen = fehlendeStrecken({}, { mitarbeiter: MA, baustellen: BAU });
    expect(offen).toHaveLength(1);
    expect(offen[0].schluessel).toBe(KEY);
  });

  it("④ une case sans km et sans renoncement reste à faire", () => {
    const matrix = { [KEY]: { km: null } };
    expect(fehlendeStrecken(matrix, { mitarbeiter: MA, baustellen: BAU })).toHaveLength(1);
  });
});

// ------------------------------------------------------------
//  ÉTAGE 2 — KETTE : le tour de calcul écrit la réponse, la file la lit.
//  Sens 1 (calcul -> file) : ce que `geoTakt` écrit doit VIDER la file.
//  Sens 2 (file -> calcul) : tant que la file rend la même case, la boucle
//    de l'écran la retente — c'est ce qui produisait l'emballement.
// ------------------------------------------------------------
describe("n°174 · KETTE — le tour de calcul et la file se comprennent", () => {
  const strecke = { schluessel: KEY, art: MATRIX_ART.MA_BAU, von: MA[0].start, nach: BAU[0] };

  it("⑤ service qui répond « inconnu » → la case sort de la file DU PREMIER COUP", async () => {
    const t = await geoTakt({
      matrix: {}, strecken: [strecke], versuche: {},
      holen: async () => ({ km: null, grund: "Adresse nicht gefunden" }),
      jetzt: 1, letzterAufruf: 0, pauseMs: 0,
    });
    expect(t.ergebnis).toBe(GEO_ERGEBNIS.NICHT_GEFUNDEN);
    expect(fehlendeStrecken(t.matrix, { mitarbeiter: MA, baustellen: BAU }),
      "la réponse écrite doit clore la question").toEqual([]);
  });

  it("⑥ trois échecs réseau puis renoncement → la case sort AUSSI", async () => {
    let matrix = {}, versuche = {};
    for (let i = 0; i < GEO_MAX_VERSUCHE; i++) {
      const t = await geoTakt({ matrix, strecken: [strecke], versuche,
        holen: async () => ({ fehler: "netz" }), jetzt: 1, letzterAufruf: 0, pauseMs: 0 });
      matrix = t.matrix; versuche = t.versuche;
      expect(t.ergebnis).toBe(GEO_ERGEBNIS.NETZ);
      // tant qu'on retente, la case DOIT rester dans la file
      expect(fehlendeStrecken(matrix, { mitarbeiter: MA, baustellen: BAU })).toHaveLength(1);
    }
    const fin = await geoTakt({ matrix, strecken: [strecke], versuche,
      holen: async () => ({ fehler: "netz" }), jetzt: 1, letzterAufruf: 0, pauseMs: 0 });
    expect(fin.ergebnis).toBe(GEO_ERGEBNIS.AUFGEGEBEN);
    expect(fehlendeStrecken(fin.matrix, { mitarbeiter: MA, baustellen: BAU }),
      "après le renoncement, on ne redemande plus").toEqual([]);
  });

  it("⑦ ⭐ la boucle de l'écran TERMINE, au lieu de tourner sans fin", async () => {
    // La vraie boucle de GeoLauf : recalculer la file, traiter la première,
    // recommencer. Avec l'ancienne règle elle ne s'arrêtait jamais.
    let matrix = {}, versuche = {}, tours = 0;
    for (;;) {
      const offen = fehlendeStrecken(matrix, { mitarbeiter: MA, baustellen: BAU });
      if (!offen.length) break;
      if (++tours > 20) break;                       // garde-fou du banc
      const t = await geoTakt({ matrix, strecken: offen, versuche,
        holen: async () => ({ km: null, grund: "Adresse nicht gefunden" }),
        jetzt: 1, letzterAufruf: 0, pauseMs: 0 });
      matrix = t.matrix; versuche = t.versuche;
    }
    expect(tours, "un seul tour doit suffire pour une réponse claire").toBe(1);
    expect(fehlendeStrecken(matrix, { mitarbeiter: MA, baustellen: BAU })).toEqual([]);
  });

  it("⑧ et un trajet qui aboutit sort évidemment de la file lui aussi", async () => {
    const t = await geoTakt({ matrix: {}, strecken: [strecke], versuche: {},
      holen: async () => ({ km: 12.5 }), jetzt: 1, letzterAufruf: 0, pauseMs: 0 });
    expect(t.ergebnis).toBe(GEO_ERGEBNIS.GESCHRIEBEN);
    expect(fehlendeStrecken(t.matrix, { mitarbeiter: MA, baustellen: BAU })).toEqual([]);
  });
});
