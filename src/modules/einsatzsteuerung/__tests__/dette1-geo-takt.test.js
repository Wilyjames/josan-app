// ============================================================
//  DETTE 1 — LE MOTEUR DE LA FILE DE REMPLISSAGE.
//
//  U4.1 avait posé la matrice, sa clé, son état de donnée et la liste des
//  trajets manquants. Ce qui restait, c'était le RUNNER : ce qui prend un
//  élément, respecte le rythme, encaisse un échec et s'arrête.
//
//  POURQUOI IL EST ÉCRIT SANS ÊTRE LANCÉ. Le lancer veut dire solliciter
//  Nominatim — un service public gratuit — en rafale sur des centaines de
//  trajets, et écrire dans le KV de production. **Ce sont deux actes qui se
//  décident, pas qui s'entreprennent en passant.** Le moteur, lui, se teste
//  entièrement à sec : c'est l'appelant qui parle au réseau.
//
//  QUATRE CHOSES QU'UN RUNNER NAÏF FAIT MAL :
//   ① il ne s'arrête pas — 400 trajets à 1,1 s font sept minutes, et si
//     l'écran se ferme il continue de cogner un service public pour personne ;
//   ② il réessaie éternellement — une adresse introuvable le restera ;
//   ③ il confond « pas trouvé » (définitif) et « pas pu demander »
//     (temporaire) ;
//   ④ il avance même quand il n'a rien appris.
//
//  Ce banc verrouille la FAMILLE :
//
//   F1  le rythme est respecté : trop tôt → on attend, et on dit combien.
//   F2  une réponse valable écrit la case, avec son état.
//   F3  « pas trouvé » est DÉFINITIF : inscrit tout de suite, sans user
//       trois essais sur une réponse claire.
//   F4  une coupure réseau est TEMPORAIRE : rien n'est écrit, l'essai est
//       compté, on retentera.
//   F5  au bout de N essais on RENONCE — et renoncer s'écrit `unbekannt`
//       avec son motif, ce qui est une réponse.
//   F6  `weiter()` faux arrête tout, immédiatement.
//   F7  le moteur ne parle JAMAIS au réseau lui-même.
//   F8  l'avancement dit combien, et combien de temps il reste.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  geoTakt, geoFortschritt, GEO_ERGEBNIS, GEO_MAX_VERSUCHE, GEO_PAUSE_MS,
  fehlendeStrecken, matrixLesen, MATRIX_ART, LAGE,
} from "../logic.js";

const DOM = "Beispielweg 7, 64546 Rodgau";
const BAU = "Hauptstr. 1, 64546 Rodgau";
const STRECKE = { schluessel: `dist:ma_bau:${DOM.toLowerCase()}:${BAU.toLowerCase()}`,
  art: MATRIX_ART.MA_BAU, von: DOM, nach: BAU };

describe("dette 1 — le moteur de la file, sans le lancer", () => {
  it("F1 · trop tôt → on attend, et on dit combien", () => {
    return geoTakt({ strecken: [STRECKE], holen: async () => ({ km: 3.1 }),
      letzterAufruf: 10_000, jetzt: 10_400 }).then((r) => {
      expect(r.ergebnis).toBe(GEO_ERGEBNIS.GEWARTET);
      expect(r.wartenMs).toBe(700);
      expect(Object.keys(r.matrix), "rien n'a ete ecrit").toHaveLength(0);
    });
  });

  it("F2 · une réponse valable écrit la case, avec son état", async () => {
    const r = await geoTakt({ strecken: [STRECKE],
      holen: async () => ({ km: 3.1, lage: LAGE.BERECHNET, quelle: "osrm" }),
      letzterAufruf: 0, jetzt: 5000 });
    expect(r.ergebnis).toBe(GEO_ERGEBNIS.GESCHRIEBEN);
    const c = matrixLesen(r.matrix, STRECKE);
    expect(c.km).toBe(3.1);
    expect(c.lage).toBe(LAGE.BERECHNET);
    expect(r.versuche[STRECKE.schluessel], "le compteur repart").toBe(0);
  });

  it("F3 · « pas trouvé » est DÉFINITIF", async () => {
    // Le service a REPONDU : il ne connait pas. User trois essais sur une
    // reponse claire serait cogner pour rien.
    const r = await geoTakt({ strecken: [STRECKE],
      holen: async () => ({ km: null, grund: "Adresse nicht gefunden" }),
      letzterAufruf: 0, jetzt: 5000 });
    expect(r.ergebnis).toBe(GEO_ERGEBNIS.NICHT_GEFUNDEN);
    const c = matrixLesen(r.matrix, STRECKE);
    expect(c.km, "surtout pas 0").toBe(null);
    expect(c.lage).toBe(LAGE.UNBEKANNT);
    expect(r.versuche[STRECKE.schluessel], "epuise d'un coup").toBe(GEO_MAX_VERSUCHE);
  });

  it("F4 · une coupure réseau est TEMPORAIRE", async () => {
    // Rien n'est ecrit : une coupure ne dit rien sur l'adresse.
    const r = await geoTakt({ strecken: [STRECKE],
      holen: async () => { throw new Error("offline"); },
      letzterAufruf: 0, jetzt: 5000 });
    expect(r.ergebnis).toBe(GEO_ERGEBNIS.NETZ);
    expect(Object.keys(r.matrix), "aucune case touchee").toHaveLength(0);
    expect(r.versuche[STRECKE.schluessel]).toBe(1);
  });

  it("F5 · au bout de N essais on RENONCE, et ça s'écrit", async () => {
    // Renoncer est une reponse. Reessayer indefiniment n'en est pas une.
    const r = await geoTakt({ strecken: [STRECKE],
      versuche: { [STRECKE.schluessel]: GEO_MAX_VERSUCHE },
      holen: async () => { throw new Error("jamais appele"); },
      letzterAufruf: 0, jetzt: 5000 });
    expect(r.ergebnis).toBe(GEO_ERGEBNIS.AUFGEGEBEN);
    const c = matrixLesen(r.matrix, STRECKE);
    expect(c.lage).toBe(LAGE.UNBEKANNT);
    expect(c.km).toBe(null);
    expect(c.quelle === "" || c.quelle == null).toBe(true);
  });

  it("F6 · `weiter()` faux arrête tout, immédiatement", async () => {
    // Si l'ecran se ferme, le travail cesse — sinon on continue de cogner un
    // service public pour un ecran que personne ne regarde.
    let appele = false;
    const r = await geoTakt({ strecken: [STRECKE],
      holen: async () => { appele = true; return { km: 3.1 }; },
      weiter: () => false, letzterAufruf: 0, jetzt: 5000 });
    expect(r.ergebnis).toBe(GEO_ERGEBNIS.GESTOPPT);
    expect(appele, "le reseau n'a pas ete sollicite").toBe(false);
  });

  it("F7 · le moteur ne parle JAMAIS au réseau lui-même", async () => {
    // C'est l'appelant qui parle au reseau — c'est ce qui rend ce moteur
    // testable a sec, et c'est pourquoi il peut exister sans etre lance.
    const src = geoTakt.toString();
    expect(src).not.toMatch(/\bfetch\s*\(/);
    expect(src).not.toMatch(/nominatim/i);
    // sans `holen`, il ne fait rien plutot que d'inventer
    const r = await geoTakt({ strecken: [STRECKE], letzterAufruf: 0, jetzt: 5000 });
    expect(r.ergebnis).toBe(GEO_ERGEBNIS.GESTOPPT);
  });

  it("F8 · l'avancement dit combien, et combien de temps il reste", async () => {
    // Un ecran qui annonce sept minutes est plus honnete qu'un ecran qui
    // tourne.
    const ma = [{ start: DOM }];
    const bau = [BAU, "Bahnhofstr. 9, 55116 Mainz"];
    const vide = geoFortschritt({}, { mitarbeiter: ma, baustellen: bau });
    expect(vide.gesamt).toBe(3);          // 2 domicile->chantier + 1 paire
    expect(vide.fertig).toBe(0);
    expect(vide.anteil).toBe(0);
    expect(vide.restSekunden).toBe(Math.round(3 * GEO_PAUSE_MS / 1000));

    const uneFaite = await geoTakt({ strecken: fehlendeStrecken({}, { mitarbeiter: ma, baustellen: bau }),
      holen: async () => ({ km: 3.1 }), letzterAufruf: 0, jetzt: 5000 });
    const apres = geoFortschritt(uneFaite.matrix, { mitarbeiter: ma, baustellen: bau });
    expect(apres.fertig).toBe(1);
    expect(apres.offen).toBe(2);
    expect(apres.anteil).toBeCloseTo(0.33, 2);
  });
});
