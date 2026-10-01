// ============================================================
//  KastenAuftrag — Wortlaut 293 (01.10.2026) : « Nummer der auftragsgeber ,
//  materiel der baustelle , teamdes tages doivent etre prise dan le
//  baustellekaste ( la ou on einplannen...pas etre ecrit une deuxieme fois
//  dans schichtsdetail) ».
//
//  Les cas de la Vorlage (Wortlaut 257) et de l'explication des numéros
//  (Wortlaut 250) vivaient dans le banc du Schicht-Detail (s1) ; leurs gestes
//  ont déménagé au Kasten, et les cas avec eux, sans perdre une assertion.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import KastenAuftrag from "../components/KastenAuftrag.jsx";
import { vorlageDesKastens } from "../kastenAuftrag.js";

const rendre = (props = {}) => renderToStaticMarkup(createElement(KastenAuftrag, {
  nachweis: { kopf: { sapIh: "520126092267" } }, planKunden: [], planAnrs: ["A746331"],
  onNachweisAendern: () => {}, ...props,
}));
const chip = (h, v) => (new RegExp('data-anker="kasten-auftrag\\.vorlage\\.' + v + '"[^>]*>').exec(h) || [""])[0];

describe("le Kunde et l'A-Nummer se LISENT dans le plan", () => {
  it("le Kunde des jours du plan est montré, jamais ressaisi", () => {
    const h = rendre({ planKunden: ["DB InfraGO AG", "DB InfraGO AG"] });
    const k = /data-anker="kasten-auftrag\.kunde"[\s\S]*?<\/div>/.exec(h)[0];
    expect(k).toContain("DB InfraGO AG");
    expect(k).toContain("aus dem Plan");
    expect(k, "aucun champ de saisie pour le Kunde").not.toContain("<input");
  });
  it("l'A-Nummer vient du plan ; sans elle, l'écran le DIT", () => {
    expect(rendre()).toContain("A746331");
    expect(rendre({ planAnrs: [] })).toContain("Im Plan ist keine A-Nummer eingetragen.");
  });
  it("les autres numéros se saisissent ici, avec leur valeur", () => {
    const h = rendre();
    expect(h).toMatch(/data-anker="kasten-auftrag\.kopf\.sapIh"[\s\S]*?value="520126092267"/);
    for (const f of ["ort", "sapIh", "interneNr", "aar", "bahnstelle", "rahmenkostenstelle"]) {
      expect(h).toContain('data-anker="kasten-auftrag.kopf.' + f + '"');
    }
    expect(h, "l'A-Nummer ne se saisit pas").not.toContain('data-anker="kasten-auftrag.kopf.anr"');
  });
});

describe("⑧ l'explication de chaque champ : « Wozu » et « Landet auf »", () => {
  const h = rendre();
  it("chaque numéro porte son explication", () => {
    for (const f of ["anr", "ort", "sapIh", "interneNr", "aar", "bahnstelle", "rahmenkostenstelle", "vorlage"]) {
      expect(h).toContain('data-anker="kasten-auftrag.erkl.' + f + '"');
    }
  });
  it("Wortlaut 250 (3) — l'interne Nr. est un texte libre, saisi au Baustellenkasten", () => {
    expect(h).not.toContain("Wilfrid");
    const e = /data-anker="kasten-auftrag\.erkl\.interneNr"[\s\S]*?<\/span><\/span>/.exec(h);
    expect(e).not.toBeNull();
    expect(e[0]).toContain("freier Text");
    expect(e[0]).toContain("Baustellenkasten");
    expect(e[0], "plus de renvoi vers le Schicht-Detail").not.toContain("Schicht-Detail");
    expect(h).toMatch(/data-anker="kasten-auftrag\.kopf\.interneNr"[\s\S]*?value=""/);
  });
});

describe("⑨ Wortlaut 257 · le Kunde nomme son gabarit, et l'écran dit d'où il vient", () => {
  it("un nom qui porte InfraGO fixe le gabarit : les trois restent VISIBLES, toutes grisées AVEC leur motif", () => {
    const h = rendre({ planKunden: ["DB InfraGO AG"] });
    for (const v of ["InfraGO", "FWD", "FSG"]) {
      const c = chip(h, v);
      expect(c, v + " est là").toBeTruthy();
      expect(c, v + " est grisée").toContain("disabled");
      expect(c, v + " dit POURQUOI (S38)").toContain('title="Vorlage nach Kunde festgelegt"');
    }
    expect(chip(h, "InfraGO")).toContain('aria-pressed="true"');
    expect(chip(h, "FWD")).toContain('aria-pressed="false"');
  });

  it("FWD et FSG se déduisent aussi, et la source est NOMMÉE", () => {
    for (const [nom, typ] of [["FWD GmbH", "FWD"], ["FSG GmbH", "FSG"], ["DB InfraGO AG", "InfraGO"]]) {
      const h = rendre({ planKunden: [nom] });
      expect(chip(h, typ), nom).toContain('aria-pressed="true"');
      expect(h).toContain('data-anker="kasten-auftrag.vorlage-quelle" data-quelle="name"');
      expect(h).toContain("aus dem Kundennamen");
    }
  });

  it("un nom qui ne dit rien laisse le CHOIX, parmi les trois et eux seuls", () => {
    const h = rendre({ planKunden: ["Musterbau GmbH"] });
    for (const v of ["InfraGO", "FWD", "FSG"]) {
      const c = chip(h, v);
      expect(c).not.toContain("disabled");
      expect(c).toContain('title="Vorlage wählen"');
      expect(c).toContain('aria-pressed="false"');
    }
    expect(h).not.toContain('data-anker="kasten-auftrag.vorlage-quelle"');
  });

  it("la fiche du Kunde décide quand elle porte un des trois, et la pastille change de source", () => {
    const h = rendre({ planKunden: ["Musterbau GmbH"], kundeAkte: { name: "Musterbau GmbH", lnwTyp: "FWD" } });
    expect(chip(h, "FWD")).toContain('aria-pressed="true"');
    expect(h).toContain('data-quelle="stammdaten"');
    expect(h).toContain("aus den Kundenstammdaten");
    expect(h).not.toContain("aus dem Kundennamen");
  });

  it("la fiche d'un AUTRE client ne décide rien", () => {
    const h = rendre({ planKunden: ["Musterbau GmbH"], kundeAkte: { name: "Beispielbau GmbH", lnwTyp: "FWD" } });
    expect(h).not.toContain('data-anker="kasten-auftrag.vorlage-quelle"');
    expect(chip(h, "FWD")).not.toContain("disabled");
  });

  it("un gabarit choisi à la main CONTRE le nom ne disparaît pas en silence : le nom gagne, la main se lit", () => {
    const h = rendre({ planKunden: ["DB InfraGO AG"], nachweis: { vorlage: "FWD" } });
    expect(chip(h, "InfraGO")).toContain('aria-pressed="true"');
    expect(chip(h, "FWD")).toContain('aria-pressed="false"');
    expect(h).toContain('data-anker="kasten-auftrag.vorlage-vonhand"');
    expect(h).toContain("Von Hand gewählt, doch der Kundenname entscheidet");
    expect(rendre({ planKunden: ["DB InfraGO AG"], nachweis: { vorlage: "InfraGO" } }))
      .not.toContain('data-anker="kasten-auftrag.vorlage-vonhand"');
  });

  it("le mois clos garde son propre motif, et aucun champ ne s'offre", () => {
    const h = rendre({ planKunden: ["DB InfraGO AG"], nurLesen: true });
    expect(chip(h, "FWD")).toContain('title="Dieser Monat ist abgeschlossen"');
    expect(h).not.toContain("<input");
  });

  it("TÉMOIN NÉGATIF — sans Kunde, rien n'est déduit et rien n'est verrouillé", () => {
    const h = rendre({ planKunden: [], nachweis: null });
    expect(h).not.toContain('data-anker="kasten-auftrag.vorlage-quelle"');
    expect(chip(h, "InfraGO")).not.toContain("disabled");
    expect(h).toContain("Im Plan ist für diese Baustelle noch kein Kunde eingetragen.");
  });

  it("le Kasten et le Schicht-Detail lisent la MÊME règle", () => {
    expect(vorlageDesKastens({ kunde: "Musterbau", vorlage: "FSG" }, "DB InfraGO AG", null).vorlage).toBe("InfraGO");
    expect(vorlageDesKastens({ kunde: "Musterbau", vorlage: "FSG" }, "", null).vorlage).toBe("FSG");
  });
});
