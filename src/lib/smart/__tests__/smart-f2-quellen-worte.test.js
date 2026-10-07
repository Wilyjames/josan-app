// ============================================================
//  SMART v2 · LOT F, SUITE — LES MOTS DE LA MAISON POUR LES CLÉS DE LA FILE.
//  (Vu au navigateur le 07.10.2026 : « Ursprung » du dossier en clés de
//   machine. Règle : un nom de document n'est pas un texte d'écran.)
//
//  Ce que ce banc défend :
//   ① chaque source déclarée par une règle de la file a son mot, et chaque
//      couche de lib/herkunft.js aussi : une clé neuve sans mot rougit ici,
//      pas à l'écran ;
//   ② aucun mot ne porte de chiffre (une phrase avec un nombre n'est pas une
//      clé) : « Wortlaut 268 » est le mot « Wortlaut » et le nombre à côté ;
//   ③ chaque provenance écrite dans les règles se décompose en morceaux
//      connus, sans rendre la clé brute ;
//   ④ chaque mot est traduit dans les cinq langues.
// ============================================================
import { describe, it, expect } from "vitest";
import { QUELLE_WORT, SCHICHT_WORT, HERKUNFT_WORT, quelleWort, schichtWort, herkunftTeile } from "../quellenWorte.js";
import { ENTSCHEIDUNG_REGELN } from "../../entscheidungen.js";
import { BEKANNTE_QUELLEN } from "../../../modules/koordination/sichten.js";
import { HERKUNFT_SCHICHTEN } from "../../herkunft.js";
import auto from "../../../i18n.auto.js";

const SPRACHEN = ["fr", "en", "tr", "pl", "ro"];

describe("① chaque clé de la file a son mot", () => {
  it("toutes les sources connues des règles", () => {
    const ohne = BEKANNTE_QUELLEN.filter((k) => !Object.prototype.hasOwnProperty.call(QUELLE_WORT, k));
    expect(ohne, "sources sans mot").toEqual([]);
  });
  it("toutes les couches", () => {
    for (const s of HERKUNFT_SCHICHTEN) expect(SCHICHT_WORT[s], s).toBeTruthy();
  });
  it("une clé inconnue est rendue telle quelle, jamais inventée", () => {
    expect(quelleWort("etwasNeues")).toBe("etwasNeues");
    expect(schichtWort("")).toBe("");
  });
});

describe("② aucun chiffre dans un mot", () => {
  it("sources, couches, provenances", () => {
    for (const w of [...Object.values(QUELLE_WORT), ...Object.values(SCHICHT_WORT), ...Object.values(HERKUNFT_WORT)]) {
      expect(w, w).not.toMatch(/\d/);
    }
  });
});

describe("③ la provenance se décompose en morceaux connus", () => {
  it("« lücke+wortlaut-268 » : la lacune, puis Wortlaut avec son nombre à côté", () => {
    expect(herkunftTeile("lücke+wortlaut-268")).toEqual([
      { wort: "Lücke der Abbildung" }, { wort: "Wortlaut", zahl: "268" },
    ]);
  });
  it("un renvoi de paragraphe reste à côté du mot", () => {
    const [t] = herkunftTeile("ln-digital-v1 §3.2 und §3.5");
    expect(t.wort).toBe("Konzept Leistungsnachweis digital");
    expect(t.zusatz).toBe("v1 §3.2 und §3.5");
    expect(herkunftTeile("datencenter-k3")).toEqual([{ wort: "Datencenter", zusatz: "K3" }]);
  });
  it("chaque provenance écrite dans les règles est connue : aucune clé brute ne reste", () => {
    const tags = [...new Set(ENTSCHEIDUNG_REGELN.map((r) => r.herkunft).filter(Boolean))];
    expect(tags.length).toBeGreaterThan(5);
    const bekannt = new Set(Object.values(HERKUNFT_WORT));
    for (const tag of tags) {
      for (const teil of herkunftTeile(tag)) {
        expect(bekannt.has(teil.wort), `${tag} → « ${teil.wort} » n'est pas un mot de la maison`).toBe(true);
      }
    }
  });
  it("vide : rien", () => {
    expect(herkunftTeile("")).toEqual([]);
    expect(herkunftTeile(null)).toEqual([]);
  });
});

describe("④ chaque mot existe dans les cinq langues", () => {
  it("sources, couches, provenances et le titre « Ebene »", () => {
    const worte = [...Object.values(QUELLE_WORT), ...Object.values(SCHICHT_WORT), ...Object.values(HERKUNFT_WORT), "Ebene"];
    for (const l of SPRACHEN) {
      const fehlt = worte.filter((w) => !auto[l][w]);
      expect(fehlt, `${l} : mots sans traduction`).toEqual([]);
    }
  });
});
