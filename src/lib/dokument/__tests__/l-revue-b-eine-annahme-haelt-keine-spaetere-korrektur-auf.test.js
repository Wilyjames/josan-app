// ============================================================
//  l-revue-b (11.11.2026) · n°59 — UNE CORRECTION DEMANDÉE APRÈS L'ACCEPTATION
//  DISPARAISSAIT DU DOSSIER, ET UNE CORRECTION ANTÉRIEURE LE ROUVRAIT.
//
//  CE QUE LE §3.6 EXIGE, et que le commentaire de `dokumentDimensionen` écrit
//  déjà : « LA DERNIÈRE DES DEUX DÉCISIONS DÉCIDE — une acceptation affectée
//  est à réexaminer ». Wortlaut 266 : « Contrôle manager : à contrôler,
//  correction demandée, accepté — DÉCISION EXPLICITE AVEC AUTEUR ET DATE ».
//
//  LE DÉFAUT. Le filtre des demandes encore ouvertes comparait deux
//  horodatages ISO comme deux CHAÎNES (`txt(a.am) > angenommenAm`). Or le même
//  instant s'écrit de deux façons — en `Z` ou avec un décalage `+01:00` — et le
//  classement texte se trompe alors dans les DEUX sens :
//    · une acceptation notée `18:00:00+01:00` (= 17:00 Z) passait pour
//      POSTÉRIEURE à une demande de 17:30 Z : la demande était jetée, et le
//      dossier n'en portait plus trace ;
//    · une demande notée `17:30:00+01:00` (= 16:30 Z), donc ANTÉRIEURE à une
//      acceptation de 17:00 Z, restait « ouverte » : le contrôle se rouvrait
//      sans que personne ne l'ait rouvert.
//
//  LA BONNE MANIÈRE ÉTAIT DÉJÀ DANS LE FICHIER : `umlaufHinzufuegen` compare
//  ses instants par `Date.parse` avec `Number.isFinite` des deux côtés.
//
//  Toutes les portes de la maison timbrent `new Date().toISOString()`, donc ces
//  deux cas ne sont pas ce qu'une personne a vu : c'est une CLASSE retirée sur
//  le chemin qui décide qu'un Leistungsnachweis est accepté — et de là part la
//  suite du traitement.
// ============================================================
import { describe, it, expect } from "vitest";
import { dokumentDimensionen, KORREKTUR_ANFRAGE_ART } from "../vertrauen.js";
import { D_ANGENOMMEN, D_KORREKTUR, Z_UNTERSCHRIEBEN } from "../objekt.js";

/** Une version signée, avec son registre de décisions dans l'ordre où elles
 *  ont été inscrites (le registre est append-only). */
const dok = (entscheidungen) => ({
  id: "dok-n59", wurzel: "dok-n59", version: 1, zustand: Z_UNTERSCHRIEBEN,
  entscheidungen,
});
const annahme = (am) => ({ art: D_ANGENOMMEN, am, von: "Clara Muster", version: 1, beweise: ["pflichtangaben_und_funktionen"] });
const anfrage = (am) => ({
  art: D_KORREKTUR, am, von: "Anna Beispiel", version: 1,
  anfrageArt: KORREKTUR_ANFRAGE_ART.FELD, grund: "Angaben stimmen nicht",
});
const lage = (eintraege) => dokumentDimensionen(dok(eintraege), null, []).kontrolle;

describe("n°59 · le contrôle du manager se juge sur des INSTANTS, pas sur du texte", () => {
  it("① LE DÉFAUT — une correction demandée après une acceptation écrite avec un décalage horaire reste ouverte", () => {
    //  18:00+01:00 = 17:00 Z, donc la demande de 17:30 Z est POSTÉRIEURE.
    const k = lage([annahme("2026-11-11T18:00:00+01:00"), anfrage("2026-11-11T17:30:00.000Z")]);
    expect(k.lage).toBe("korrektur_angefordert");          // ← rouge avant : "zu_pruefen", la demande avait disparu
    expect(k.nachweis.anfragen).toHaveLength(1);
    expect(k.nachweis.anfragen[0].grund).toBe("Angaben stimmen nicht");
  });

  it("② LE DÉFAUT EN MIROIR — une correction ANTÉRIEURE écrite avec un décalage ne rouvre pas le contrôle", () => {
    //  17:30+01:00 = 16:30 Z, donc la demande est ANTÉRIEURE à l'acceptation.
    const k = lage([anfrage("2026-11-11T17:30:00+01:00"), annahme("2026-11-11T17:00:00.000Z")]);
    expect(k.lage).toBe("angenommen");                     // ← rouge avant : "korrektur_angefordert"
    expect(k.nachweis.von).toBe("Clara Muster");
    expect(k.nachweis.am).toBe("2026-11-11T17:00:00.000Z");
  });

  it("③ témoin — tout en Z : la demande postérieure rouvre, l'antérieure non", () => {
    expect(lage([annahme("2026-11-11T17:00:00.000Z"), anfrage("2026-11-11T17:30:00.000Z")]).lage)
      .toBe("korrektur_angefordert");
    expect(lage([anfrage("2026-11-11T16:00:00.000Z"), annahme("2026-11-11T17:00:00.000Z")]).lage)
      .toBe("angenommen");
  });

  it("④ une heure ILLISIBLE laisse la demande ouverte — un inconnu ne devient pas « accepté »", () => {
    const k = lage([annahme("2026-11-11T17:00:00.000Z"), anfrage("irgendwann heute")]);
    expect(k.lage).toBe("korrektur_angefordert");
    expect(k.nachweis.anfragen).toHaveLength(1);
  });

  it("⑤ une ACCEPTATION dont l'heure ne se lit pas ne ferme rien", () => {
    const k = lage([anfrage("2026-11-11T16:00:00.000Z"), annahme("gestern")]);
    expect(k.lage).toBe("korrektur_angefordert");
  });

  it("⑥ témoin — sans acceptation la demande est ouverte, et sans décision rien n'est prétendu", () => {
    expect(lage([anfrage("2026-11-11T16:00:00.000Z")]).lage).toBe("korrektur_angefordert");
    const vide = lage([]);
    expect(vide.lage).toBe("zu_pruefen");   // la version est signée : le manager doit regarder (§3.6)
    expect(vide.nachweis.seit).toBe(null);
  });
});
