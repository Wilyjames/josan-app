// ============================================================
//  AGENT LOHNKERN · 03.09.2026 — LA RÈGLE DE PAIE QUI CHANGEAIT SANS TÉMOIN.
//
//  DÉCISION DE LE PROPRIÉTAIRE (« toutes les corrections », 03.09.2026) : la trace
//  muette de `lohn.konfigSetzen` se pose — vorher / nachher.
//
//  ÉTAT MESURÉ CE MATIN : la trace EST posée, à la PORTE (repository.js,
//  `_lohnRepositoryRoh.konfigSetzen`), et non plus dans un seul écran — la
//  réparation du 02.09 (n°226, second bord). Ce qui manquait, c'était la
//  preuve : `agenten-lohnkern-regel-vor-der-tat` mesure l'ORDRE des lignes
//  dans le composant et la PRÉSENCE du mot « verlauf » dans le fichier du
//  repository — une expression régulière, pas un acte. Un témoin se prouve en
//  le faisant parler : on change la règle, on relit le Verlauf par le lecteur
//  RÉEL de l'écran (`verlaufListe`), et on lit ce qu'il dit.
//
//  CE QUE LA TRACE DOIT PORTER — la garde n°158 nomme `lohn.konfigSetzen`
//  (src/__tests__/n158-kein-akt-ohne-spur.test.js:194) : domaine, action,
//  acteur, référence, AVANT et APRÈS. La règle qui décide d'un euro ne change
//  pas sans que l'on sache qui l'a changée, ni depuis quoi vers quoi.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { lohnRepository, LOHN_KONFIG_KEY } from "../repository.js";
import { verlaufListe } from "../../../lib/verlauf.js";

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
});

const spuren = () => verlaufListe("lohn");

describe("LOHNKERN · le témoin de la configuration de paie", () => {
  it("le socle du scénario tient : la configuration part bien du défaut", async () => {
    const k = await lohnRepository.konfig();
    expect(k.rundung).toBe("none");
    expect(k.zielStundenWoche).toBe(40);
    expect(await spuren()).toHaveLength(0);
  });

  it("changer la règle laisse UNE trace, avec l'avant et l'après", async () => {
    const neu = await lohnRepository.konfigSetzen({ rundung: "euro" }, "Lohnbüro (Banc)");
    expect(neu.rundung).toBe("euro");

    const v = await spuren();
    expect(v, "aucune trace pour un changement de règle de paie").toHaveLength(1);
    expect(v[0].domaene).toBe("lohn");
    expect(v[0].aktion).toBe("lohn_konfig_geaendert");
    expect(v[0].akteur).toBe("Lohnbüro (Banc)");
    expect(v[0].ref).toBe(LOHN_KONFIG_KEY);
    // L'avant et l'après, réduits aux règles RÉELLEMENT changées : une trace
    // qui recopie toute la configuration ne dit plus ce qui a bougé.
    expect(JSON.parse(v[0].vorher)).toEqual({ rundung: "none" });
    expect(JSON.parse(v[0].nachher)).toEqual({ rundung: "euro" });
    expect(v[0].details.regeln).toEqual(["rundung"]);
  });

  it("sans acteur nommé, le témoin nomme quand même la porte", async () => {
    await lohnRepository.konfigSetzen({ zielStundenWoche: 38 });
    expect((await spuren())[0].akteur).toBe("Lohnbüro");
  });

  it("deux règles changées ensemble tiennent dans une seule trace, toutes deux nommées", async () => {
    await lohnRepository.konfigSetzen(
      { ausfallBezahltZuschlaege: true, nurBestaetigt: false }, "Master");
    const v = await spuren();
    expect(v).toHaveLength(1);
    expect(v[0].details.regeln.sort()).toEqual(["ausfallBezahltZuschlaege", "nurBestaetigt"]);
    expect(JSON.parse(v[0].vorher))
      .toEqual({ ausfallBezahltZuschlaege: false, nurBestaetigt: true });
    expect(JSON.parse(v[0].nachher))
      .toEqual({ ausfallBezahltZuschlaege: true, nurBestaetigt: false });
  });

  it("SAIN · un enregistrement qui ne change RIEN ne fabrique pas de témoin", async () => {
    await lohnRepository.konfigSetzen({ rundung: "euro" }, "Lohnbüro");
    await lohnRepository.konfigSetzen({ rundung: "euro" }, "Lohnbüro");
    expect(await spuren(), "un faux mouvement n'est pas un acte").toHaveLength(1);
  });

  it("SAIN · la trace suit le fait : l'écriture est vraie quand le témoin parle", async () => {
    await lohnRepository.konfigSetzen({ rundung: "cent" }, "Lohnbüro");
    // Ce que le magasin porte VRAIMENT, relu par la porte de lecture.
    expect((await lohnRepository.konfig()).rundung).toBe("cent");
    expect(JSON.parse((await spuren())[0].nachher)).toEqual({ rundung: "cent" });
  });

  it("SAIN · une valeur inventée est normalisée, et le témoin ne ment pas", async () => {
    await lohnRepository.konfigSetzen({ rundung: "hundert" }, "Lohnbüro");
    // `normLohnKonfig` retombe sur « none » : rien n'a changé, rien à tracer.
    expect((await lohnRepository.konfig()).rundung).toBe("none");
    expect(await spuren()).toHaveLength(0);
  });

  it("SAIN · trois changements successifs laissent trois traces, la plus récente en tête", async () => {
    await lohnRepository.konfigSetzen({ rundung: "cent" }, "A");
    await lohnRepository.konfigSetzen({ rundung: "euro" }, "B");
    await lohnRepository.konfigSetzen({ zielStundenWoche: 35 }, "C");
    const v = await spuren();
    expect(v).toHaveLength(3);
    expect(v.map((x) => x.akteur)).toEqual(["C", "B", "A"]);
    expect(JSON.parse(v[1].vorher)).toEqual({ rundung: "cent" });
  });
});
