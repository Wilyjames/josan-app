// ============================================================
//  SZENARIO S79 · 05.09.2026 — « DER VERLAUF, DER NICHTS VERGISST »
//  LA PORTE DE RÉOUVERTURE DU MOIS, ET LE PROFIL QUI NE POUVAIT PAS L'ATTEINDRE.
//
//  CE QUI A ÉTÉ MESURÉ À L'ÉCRAN (S79, 04.09.2026, sonde
//  `_s76-80-pilotage-gemeinsam.mjs#s79`) :
//    « le rôle Teamleiter (Jörg dans le récit, censé rouvrir le mois par le
//      droit `abschluss`) n'a AUCUNE entrée de menu portant Lohn-Monat /
//      Monatsabschluss, confirmé par comparaison directe avec le rôle Lohn qui
//      atteint le même écran sans problème dans la même sonde. »
//
//  LE DÉFAUT, NOMMÉ. `abschluss` est un domaine RÉGLABLE (roles.js,
//  `SCHREIB_BEREICHE`, §14.2) : la Geschäftsführung peut le donner au
//  Teamleiter, et le dépôt (`repository.js#oeffnen` → `rolleFehler`) juge bien
//  la surcharge. Mais le panneau `MonatsAbschluss` ne vivait QUE dans
//  `LohnBereich` (vue `lohnauto` / `lohnmonat`), et ces vues sont posées EN DUR
//  dans `DISPO_ALLOW`. Droit d'écrire dynamique, visibilité de l'écran
//  statique : les deux ne se rencontraient jamais. Le banc de la matrice
//  (`lib/__tests__/agenten-axe-r06-a1-…`, table `TUER`) déclarait pourtant
//  depuis toujours `abschluss: ["monat"]` — une déclaration que rien ne
//  vérifiait, et qui était fausse : `MonatView` n'a jamais porté ce panneau.
//
//  CE QUI EST CONSTRUIT. Le panneau entre dans « Monat & Statistik » (vue
//  `monat`, dans `STATS_BASE`, donc chez les quatorze profils) en mode
//  `nurZustand` : état du mois, photo déjà prise, et LA PORTE DE RÉOUVERTURE
//  avec son motif obligatoire. La CLÔTURE, elle, ne bouge pas d'un octet : elle
//  photographie le salaire, et le salaire se calcule au Lohn-Monat.
//
//  TROIS ÉTAGES DE PREUVE :
//    ① LA MATRICE  — la déclaration `abschluss → monat` est enfin tenable ;
//    ② L'ÉCRAN     — ce que le Teamleiter VOIT, avec et sans le droit ;
//    ③ LA CHAÎNE   — le dépôt rouvre pour lui, motif exigé, trace n°158.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setActiveLang } from "../../../i18n.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { ansichtenVon, darfSchreiben, SCHREIB_BEREICHE } from "../../../lib/roles.js";
import { abschlussRepository } from "../repository.js";
import MonatsAbschluss from "../components/MonatsAbschluss.jsx";

const ICI = dirname(fileURLToPath(import.meta.url));
const PANEL = readFileSync(join(ICI, "..", "components", "MonatsAbschluss.jsx"), "utf8");
const APP = readFileSync(join(ICI, "..", "..", "..", "legacy", "App.jsx"), "utf8");

const MONAT = "2026-09";
// La matrice telle que la GF la règle dans le scénario : Jörg reçoit `abschluss`.
const JOERG_DARF = { abschluss: ["master", "chefin", "lohn", "teamleiter"] };

const ZU = {
  monat: MONAT, status: "geschlossen", erzwungen: false, notiz: null,
  geschlossenVon: "Lohnbuchhaltung", geschlossenAm: "2026-10-01T06:00:00.000Z",
  schnappschuss: { lohn: { mitarbeiter: 6, netMin: 6520, brutto: 12480.5, auszahlung: 11840.2 },
    offenBeimSchliessen: 0 },
  verlauf: [{ id: "v1", aktion: "geschlossen", akteur: "Lohnbuchhaltung",
    ts: "2026-10-01T06:00:00.000Z" }],
};
const OFFEN = { monat: MONAT, status: "offen", verlauf: [] };

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  setActiveLang("de");
  queryClient.clear();
});

const rendre = ({ drole, ab, schreibRechte = null, nurZustand = true, lohnRes = null,
  pruefung = null }) => {
  queryClient.setQueryData(["abschluss", MONAT], ab);
  return renderToStaticMarkup(
    <QueryClientProvider client={queryClient}>
      <MonatsAbschluss monat={MONAT} monatLabel="September 2026" pruefung={pruefung}
        lohnRes={lohnRes} drole={drole} toast={null} goto={null}
        schreibRechte={schreibRechte} nurZustand={nurZustand} />
    </QueryClientProvider>,
  );
};

// ------------------------------------------------------------
//  ① LA MATRICE — ce que le domaine PROMET, et où l'écran le tient
// ------------------------------------------------------------
describe("S79 · ① la matrice — `abschluss` promet un écran, et cet écran est `monat`", () => {
  it("le domaine existe, il est réglable, et son standard n'est PAS le Teamleiter", () => {
    expect(SCHREIB_BEREICHE.abschluss, "le domaine de la clôture").toBeTruthy();
    expect(SCHREIB_BEREICHE.abschluss.standard).toEqual(["master", "chefin", "lohn"]);
    expect(darfSchreiben("abschluss", "teamleiter"), "sans surcharge, non").toBe(false);
    // …mais la GF PEUT le lui donner : c'est tout le sujet du scénario.
    expect(darfSchreiben("abschluss", "teamleiter", JOERG_DARF)).toBe(true);
  });

  it("la vue `monat` est chez TOUS les profils — la porte n'est donc réservée à personne", () => {
    for (const p of Object.keys({ master: 1, chefin: 1, teamleiter: 1, einsatzleiter: 1, lohn: 1 })) {
      expect(ansichtenVon(p), `${p} doit voir « Monat & Statistik »`).toContain("monat");
    }
    // Le rouge S79 en une ligne : Jörg n'avait AUCUNE des deux vues du Lohn —
    // et la porte de `abschluss` ne devait donc PAS s'y appuyer.
    // CLAUSE RE-VISEE 1:1 (24.10, T11, ordre de Wilfrid « inclut le Lohn ») :
    // les deux vues lui sont ouvertes, en LECTURE. Le rouge S79 n'en revient
    // pas pour autant, et c'est ce que la clause mesure maintenant : la porte
    // de `abschluss` reste adossee a `monat`, PAS a une vue du Lohn, et le
    // Teamleiter n'ecrit toujours pas `abschluss`.
    expect(ansichtenVon("teamleiter")).toContain("lohnmonat");
    expect(ansichtenVon("teamleiter")).toContain("lohnauto");
    expect(ansichtenVon("teamleiter"), "les taux horaires restent fermes").not.toContain("loehne");
    expect(darfSchreiben("abschluss", "teamleiter"), "il lit, il ne cloture pas").toBe(false);
  });

  it("`MonatView` porte enfin le panneau, en mode état — la déclaration `TUER.abschluss` devient vraie", () => {
    expect(APP, "le panneau doit être importé par l'écran du mois")
      .toContain('import MonatsAbschluss from "../modules/abschluss/components/MonatsAbschluss.jsx";');
    const i = APP.indexOf("function MonatView({");
    expect(i, "MonatView existe").toBeGreaterThan(0);
    const fin = APP.indexOf("function QuartalView(", i);
    const corps = APP.slice(i, fin);
    expect(corps, "le panneau se monte dans MonatView").toContain("<MonatsAbschluss monat={mk}");
    expect(corps, "en mode état : la clôture reste au Lohn-Monat").toContain("nurZustand");
    expect(corps, "la surcharge de la matrice entre par la porte").toContain("sd.schreibrechte");
  });
});

// ------------------------------------------------------------
//  ② L'ÉCRAN — ce que Jörg voit, avec et sans le droit
// ------------------------------------------------------------
describe("S79 · ② l'écran — la porte s'ouvre au droit, pas au profil", () => {
  it("Teamleiter SANS le droit : il lit l'état du mois clos, et aucune porte", () => {
    const html = rendre({ drole: "teamleiter", ab: ZU });
    expect(html, "l'état du mois est un fait de bureau").toContain("MONATSABSCHLUSS");
    expect(html).toContain("Lohnbuchhaltung");
    expect(html, "rouvrir n'est pas encore son droit").not.toContain("wieder öffnen");
  });

  it("Teamleiter AVEC le droit donné par la matrice : « Monat wieder öffnen » est là", () => {
    const html = rendre({ drole: "teamleiter", ab: ZU, schreibRechte: JOERG_DARF });
    expect(html, "AVANT le 05.09 : aucune entrée de menu ne menait ici")
      .toContain("Monat wieder öffnen");
  });

  it("le mode état ne ferme JAMAIS un mois — ni « schließen », ni « Trotzdem schließen »", () => {
    const html = rendre({ drole: "master", ab: OFFEN });
    expect(html, "sans photo du salaire, on ne fige rien").not.toContain("<button");
    expect(html).not.toContain("Trotzdem schließen");
    expect(html, "et l'écran dit où la clôture se prend").toContain("Lohn-Monat");
  });

  it("le mois ouvert se dit « offen », jamais « — offen » (un tiret n'est pas un compte)", () => {
    const html = rendre({ drole: "teamleiter", ab: OFFEN });
    expect(html).toContain("offen");
    expect(html, "le tiret se lisait comme un chiffre perdu").not.toContain("— offen");
  });

  it("le Lohn-Monat, lui, ne perd rien : hors mode état la clôture revient", () => {
    const html = rendre({ drole: "master", ab: OFFEN, nurZustand: false,
      pruefung: { bereit: true, offenGesamt: 0, punkte: [] },
      lohnRes: { summe: { brutto: 12000, auszahlung: 9400, mitarbeiter: 4, netMin: 9600 } } });
    expect(html).toContain("Monat schließen");
    expect(html, "le renvoi n'a rien à faire là où la clôture se prend")
      .not.toContain("Lohn-Monat");
  });
});

// ------------------------------------------------------------
//  ③ LA CHAÎNE — la porte tient parole au bout du chemin
// ------------------------------------------------------------
describe("S79 · ③ la chaîne — Jörg rouvre 09/2026, et le Verlauf le nomme", () => {
  it("le dépôt refuse le Teamleiter nu, l'accepte nommé, exige le motif et trace n°158", async () => {
    await abschlussRepository.schliessen({ monat: MONAT, akteur: "Lohnbuchhaltung",
      rolle: "lohn", schnappschuss: ZU.schnappschuss, erzwungen: false });
    expect((await abschlussRepository.fuerMonat(MONAT)).status).toBe("geschlossen");

    await expect(abschlussRepository.oeffnen({ monat: MONAT, grund: "Irrtum vom 15.09",
      akteur: "Jörg Petrak", rolle: "teamleiter" }),
    "sans la surcharge, le Teamleiter n'est pas juge de la paie").rejects.toThrow();

    await expect(abschlussRepository.oeffnen({ monat: MONAT, grund: "   ",
      akteur: "Jörg Petrak", rolle: "teamleiter", schreibRechte: JOERG_DARF }),
    "jamais en silence").rejects.toThrow(/Grund/);

    const auf = await abschlussRepository.oeffnen({ monat: MONAT,
      grund: "Irrtum vom 15.09 — Ionuț/Marek vertauscht",
      akteur: "Jörg Petrak", rolle: "teamleiter", schreibRechte: JOERG_DARF });
    expect(auf.status).toBe("offen");
    // La photo RESTE — c'est elle qui montrera l'écart après les corrections.
    expect(auf.schnappschuss).toBeTruthy();
    expect(auf.wiedergeoeffnetVon).toBe("Jörg Petrak");

    const zeile = (await verlaufListe()).find((e) => e.aktion === "lohn_monat_wieder_geoeffnet");
    expect(zeile, "n°158 : aucun acte sans trace").toBeTruthy();
    expect(zeile.akteur).toBe("Jörg Petrak");
    expect(zeile.vorher).toBe("geschlossen");
    expect(zeile.nachher).toBe("offen");
    expect(zeile.grund).toContain("Irrtum vom 15.09");
  });
});

// ------------------------------------------------------------
//  ④ LA SOURCE — rouvrir un mois de paie se DEMANDE aussi
// ------------------------------------------------------------
describe("S79 · ④ la source — la question précède la réouverture", () => {
  it("`frage()` est appelée AVANT `abschlussRepository.oeffnen`", () => {
    const i = PANEL.indexOf("const oeffnen = async () => {");
    expect(i, "la fonction de réouverture existe").toBeGreaterThan(0);
    const boite = PANEL.indexOf("await frage({", i);
    const porte = PANEL.indexOf("abschlussRepository.oeffnen({", i);
    expect(boite, "déverrouiller un mois de paie partait au premier clic").toBeGreaterThan(0);
    expect(boite, "la question doit précéder l'écriture, jamais la suivre").toBeLessThan(porte);
    expect(PANEL.slice(i, porte), "elle dit ce qui redevient modifiable")
      .toContain("werden wieder änderbar");
    expect(PANEL.slice(i, porte), "et elle redit le motif tapé").toContain("${grund.trim()}");
    // n°232 : la question n'introduit AUCUNE clef neuve — elle reprend celle
    // que `LohnBereich#freigabeZurueck` fait déjà traduire dans les cinq langues.
    expect(readFileSync(join(ICI, "..", "..", "lohn", "components", "LohnBereich.jsx"), "utf8"),
      "la phrase doit rester celle du voisin")
      .toContain("Die Stunden und Sätze dieses Monats werden wieder änderbar.");
  });
});
