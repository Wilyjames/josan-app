// ============================================================
//  07.10.2026 · Q7 — CE QUE LA GLEISSICHERUNG EXIGE.
//
//  ORDRE DE LE PROPRIÉTAIRE : « fait les recherche sur internet pour un
//  Qualitätsmanager dans le gleichsicherung dans notre contexte et oriente
//  son profil vers ce sens egalement ».
//
//  CE QUE CE BANC GARDE, et c'est la même chose pour les trois mesures :
//  qu'un INCONNU ne soit jamais rendu comme un verdict. Une Fortbildung dont
//  personne n'a saisi la date ne rend pas un homme non planifiable ; une
//  pièce dont on ignore la forme n'est ni ElBa ni papier ; un Sicherungsplan
//  dont personne n'a dit la forme requise ne manque pas, il n'est pas mesuré.
//  C'est la faute que cette maison traque depuis le n°450, et elle se joue
//  ici sur trois mesures neuves d'un coup.
//
//  ET IL GARDE LE DÉFAUT QUE J'AI FAIT AVANT D'ÉCRIRE UNE LIGNE DE BANC :
//  `isoDay` n'accepte que des objets Date et rend une chaîne VIDE pour tout
//  le reste. Lui passer la date du Schein telle qu'elle est stockée — une
//  chaîne — comparait du vide à une date, et rendait « abgelaufen » pour une
//  Fortbildung d'il y a quatre mois. Les deux premiers cas ci-dessous ne
//  passeraient pas si la forme était relue de travers.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  FORTBILDUNG_MONATE, SICHERUNGS_FUNKTIONEN, SICHERUNGSPLAN_FORMEN,
  fortbildungStand, nachweisForm, sicherungsplanStand, gleissicherungStand,
} from "../gleissicherung.js";
import { FUNKTION_SCHEIN } from "../planungsAssistent.js";

const JOUR = "2026-10-07";

describe("Q7 · la qualification meurt de son silence, pas de la date du papier", () => {
  it("dix-huit mois, et le nombre vit à UN seul endroit", () => {
    expect(FORTBILDUNG_MONATE).toBe(18);
  });

  it("une Fortbildung récente tient, une de dix-neuf mois est tombée", () => {
    expect(fortbildungStand({ fortbildung: "2026-06-01" }, "100", JOUR)).toBe("ja");
    expect(fortbildungStand({ fortbildung: "2025-03-01" }, "100", JOUR)).toBe("abgelaufen");
  });

  it("la borne est au jour près, et le jour de la borne compte encore", () => {
    expect(fortbildungStand({ fortbildung: "2025-04-07" }, "100", JOUR)).toBe("ja");
    expect(fortbildungStand({ fortbildung: "2025-04-06" }, "100", JOUR)).toBe("abgelaufen");
  });

  it("SANS DATE, ce n'est pas « tombée » : c'est NON MESURÉ", () => {
    // Un homme ne devient pas non planifiable parce que personne n'a saisi
    // sa date. Les deux mots sont distincts, et l'écran dira lequel.
    expect(fortbildungStand({}, "100", JOUR)).toBe("nicht_gemessen");
    expect(fortbildungStand({ fortbildung: "" }, "100", JOUR)).toBe("nicht_gemessen");
    expect(fortbildungStand({ fortbildung: "pas une date" }, "100", JOUR)).toBe("nicht_gemessen");
    expect(fortbildungStand({ fortbildung: "2026-06-01" }, "100", "")).toBe("nicht_gemessen");
  });

  it("la règle ne vise QUE les fonctions de sécurité, et elles sont nommées", () => {
    expect(fortbildungStand({ fortbildung: "2020-01-01" }, "200", JOUR)).toBe("ohne_pflicht");
    for (const code of SICHERUNGS_FUNKTIONEN) {
      expect(Object.keys(FUNKTION_SCHEIN), `« ${code} » doit être une fonction connue`).toContain(code);
    }
    // La liste reste courte et explicite : l'élargir est une décision
    // d'entreprise, et elle appartient à le propriétaire.
    expect(SICHERUNGS_FUNKTIONEN.length).toBeLessThan(6);
  });

  it("un mois court ne fait pas déraper la borne", () => {
    // 31 août moins dix-huit mois : février, qui n'a pas de 31.
    expect(fortbildungStand({ fortbildung: "2025-02-28" }, "100", "2026-08-31")).toBe("ja");
    expect(fortbildungStand({ fortbildung: "2025-02-27" }, "100", "2026-08-31")).toBe("abgelaufen");
  });
});

describe("Q7 · ElBa remplace le carnet papier, et le registre doit le dire", () => {
  it("les trois états sont distincts, et aucun n'est deviné", () => {
    expect(nachweisForm({ elba: true })).toBe("elba");
    expect(nachweisForm({ nachweisArt: "ElBa" })).toBe("elba");
    expect(nachweisForm({ elba: false })).toBe("papier");
    expect(nachweisForm({ dokumentId: "dok-12" })).toBe("papier");
    expect(nachweisForm({})).toBe("nicht_gemessen");
    expect(nachweisForm(null)).toBe("nicht_gemessen");
  });

  it("une pièce au dossier ne se lit PAS comme un ElBa", () => {
    // C'est tout l'objet de la mesure : depuis le 01.01.2025, la pièce
    // scannée existe toujours et ne prouve plus la capacité sur la voie.
    expect(nachweisForm({ dokumentId: "dok-12" })).not.toBe("elba");
  });
});

describe("Q7 · le Sicherungsplan a une forme, et dire laquelle est le seul propos utile", () => {
  it("les quatre formes de la Ril 132.0118 sont nommées", () => {
    expect([...SICHERUNGSPLAN_FORMEN]).toEqual(["V10", "V11", "V12", "V13"]);
  });

  it("une forme au dossier qui n'est pas celle attendue se dit AVEC les deux", () => {
    expect(sicherungsplanStand({ erwartet: "V10", vorhanden: "V11" }))
      .toEqual({ stand: "falsche_form", erwartet: "V10", vorhanden: "V11" });
    expect(sicherungsplanStand({ erwartet: "V10", vorhanden: "v10" }))
      .toEqual({ stand: "ja", erwartet: "V10", vorhanden: "V10" });
  });

  it("rien au dossier et une forme attendue : il MANQUE", () => {
    expect(sicherungsplanStand({ erwartet: "V11", vorhanden: "" }))
      .toEqual({ stand: "fehlt", erwartet: "V11", vorhanden: null });
  });

  it("personne n'a dit la forme requise : NON MESURÉ, et surtout pas « manquant »", () => {
    expect(sicherungsplanStand({}).stand).toBe("nicht_gemessen");
    expect(sicherungsplanStand({ vorhanden: "V10" }).stand).toBe("nicht_gemessen");
    // Une forme inconnue au dossier ne se lit pas non plus comme une forme.
    expect(sicherungsplanStand({ erwartet: "V10", vorhanden: "V99" }).stand).toBe("nicht_gemessen");
  });
});

describe("Q7 · un seul verdict, pour que l'écran n'en invente pas trois", () => {
  it("les deux mesures d'un homme viennent ensemble", () => {
    expect(gleissicherungStand({ fortbildung: "2026-06-01", elba: true }, "100", JOUR))
      .toEqual({ fortbildung: "ja", nachweis: "elba" });
    expect(gleissicherungStand({}, "100", JOUR))
      .toEqual({ fortbildung: "nicht_gemessen", nachweis: "nicht_gemessen" });
  });
});
