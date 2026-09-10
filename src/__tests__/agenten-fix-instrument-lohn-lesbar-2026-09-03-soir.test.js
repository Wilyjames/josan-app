// ============================================================
//  BANC · CE QUE LA SONDE LIT A L'ECRAN — 03.09.2026 (soir)
//
//  K-1397 et K-1569 accusaient l'application. Les deux accusations
//  viennent d'un MOTIF IMPOSSIBLE dans la sonde :
//
//   ① lohn-verlauf-temoin cherchait /grundlohn geaendert/ contre un
//      libelle qui vaut « Grundlohn geändert ». Casse ET umlaut : le
//      motif ne pouvait matcher aucune entree, jamais. La sonde a rendu
//      « aucune entree n'existe pour P-R01-TZ80-OHNE-Z » EN IMPRIMANT
//      les entrees qui existaient, puis « 0 entree » la ou il y en avait
//      deux — l'accusation touchait la garde n158 (une ecriture de
//      decision non tracee) sur une trace parfaitement ecrite.
//
//   ② cinq sondes cherchaient la table des taux par
//      /STUNDENLÖHNE.*JE MITARBEITER/. Le module d'aujourd'hui rend
//      « STUNDENSÄTZE (BRUTTO €/H) — JE MITARBEITER & FUNKTION »
//      (LohnBereich.jsx), l'ecran legacy « STUNDENLÖHNE (BRUTTO €/H) —
//      … » (App.jsx). La sonde ne connaissait qu'un des deux noms et
//      rendait « la section n'est pas rendue ».
//
//  LES CHAINES REJOUEES ICI SONT CELLES QUI ONT ETE LUES A L'ECRAN,
//  a l'octet, dans docs/AUTOPILOT/V10/SCHIRM-COULOIR-A-RONDE2.json.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import {
  faltet, portenHandlung, VERLAUF_GRUNDLOHN,
  SEC_STUNDEN_TITEL, SEC_STUNDEN_MUSTER, istStundenSektion,
} from "../../scripts/v10/schirm/proben/_lesbar.mjs";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const PROBEN = join(RACINE, "scripts/v10/schirm/proben");

// Les entrees du Verlauf, telles que la sonde les a LUES a l'ecran le
// 03.09 a 20:25 (assertion « une entrée grundlohn geaendert existe »).
const ENTREES_LUES = [
  { aktion: "Grundlohn geändert", meta: "👤 wilfried_r@yahoo.fr · Administrator\n17 → 18", zeit: "03.09.2026, 20:25", bezug: "mitarbeiter: P-R01-TZ80-OHNE-Z · einheit: EUR/h" },
  { aktion: "Grundlohn geändert", meta: "👤 wilfried_r@yahoo.fr · Lohnbuchhaltung\n18 → 17", zeit: "03.09.2026, 18:17", bezug: "mitarbeiter: P-R01-TZ80-OHNE-Z · einheit: EUR/h" },
  { aktion: "Grundlohn geändert", meta: "👤 wilfried_r@yahoo.fr · Lohnbuchhaltung\n17 → 18", zeit: "03.09.2026, 18:17", bezug: "mitarbeiter: P-R01-TZ80-OHNE-Z · einheit: EUR/h" },
];

describe("K-1397 · le motif du Verlauf ne peut plus rater l'umlaut", () => {
  it("LE FAIT REJOUE : l'ancien motif ne matche AUCUNE des entrees lues a l'ecran", () => {
    const ancien = ENTREES_LUES.filter((e) => /grundlohn geaendert/.test(e.aktion));
    expect(ancien).toHaveLength(0); // voila d'ou venait « lu: 0 entrée(s) »
  });

  it("le motif replie retrouve les TROIS entrees, umlaut et casse mis de cote", () => {
    const trouve = ENTREES_LUES.filter((e) => portenHandlung(e.aktion, VERLAUF_GRUNDLOHN));
    expect(trouve).toHaveLength(3);
  });

  it("le TEMOIN de A13 existe et porte l'ancien, le nouveau et un acteur reel", () => {
    const temoin = ENTREES_LUES.find((e) => portenHandlung(e.aktion, VERLAUF_GRUNDLOHN));
    expect(temoin).toBeTruthy();
    expect(temoin.meta).toContain("17");
    expect(temoin.meta).toContain("18");
    expect(temoin.meta).toMatch(/👤/);
    expect(temoin.meta).not.toMatch(/👤\s*System/i);
    expect(temoin.bezug).toContain("P-R01-TZ80-OHNE-Z");
  });

  it("LE SOL RENDU LAISSE BIEN SA TRACE : au moins deux entrees, garde n158 tenue", () => {
    const nb = ENTREES_LUES.filter((e) => portenHandlung(e.aktion, VERLAUF_GRUNDLOHN)).length;
    expect(nb).toBeGreaterThanOrEqual(2);
    // Deux ecritures de sens inverse, comme une ecriture et son rendu.
    const sens = ENTREES_LUES.map((e) => (e.meta.match(/(\d+)\s*→\s*(\d+)/) || []).slice(1).join(">"));
    expect(sens).toContain("17>18");
    expect(sens).toContain("18>17");
  });

  it("le repli sert a COMPARER, jamais a re-afficher : la casse d'origine survit", () => {
    expect(faltet("Grundlohn geändert")).toBe("grundlohn geaendert");
    expect(faltet("STUNDENSÄTZE")).toBe("stundensaetze");
    expect(faltet("Straße")).toBe("strasse");
    expect(ENTREES_LUES[0].aktion).toBe("Grundlohn geändert");
  });

  it("la sonde du Verlauf n'a plus AUCUNE copie du motif aveugle", () => {
    const s = readFileSync(join(PROBEN, "lohn-verlauf-temoin.schirm.mjs"), "utf8");
    expect(s).not.toMatch(/\/grundlohn geaendert\/\.test/);
    expect(s).toMatch(/portenHandlung\(e\.aktion, VERLAUF_GRUNDLOHN\)/);
    expect(s).toMatch(/from "\.\/_lesbar\.mjs"/);
  });
});

describe("K-1569 · la table des taux se rend sous DEUX noms, la sonde les connait", () => {
  it("LE FAIT REJOUE : l'ancien motif est aveugle au titre du module d'aujourd'hui", () => {
    const titreModule = "STUNDENSÄTZE (BRUTTO €/H) — JE MITARBEITER & FUNKTION";
    expect(/STUNDENLÖHNE.*JE MITARBEITER/.test(titreModule)).toBe(false);
  });

  it("le titre rejoue vient du code rendu, a l'octet (module et legacy)", () => {
    const modul = readFileSync(join(RACINE, "src/modules/lohn/components/LohnBereich.jsx"), "utf8");
    expect(modul).toContain(`tt("${SEC_STUNDEN_TITEL[0]}")`);
    const legacy = readFileSync(join(RACINE, "src/legacy/App.jsx"), "utf8");
    expect(legacy).toContain(SEC_STUNDEN_TITEL[1]);
  });

  it("le motif repare reconnait les DEUX titres, et rien d'autre", () => {
    for (const t of SEC_STUNDEN_TITEL) expect(istStundenSektion(t)).toBe(true);
    expect(istStundenSektion("FUNKTIONSZUSATZ JE MITARBEITER")).toBe(false);
    expect(istStundenSektion("STUNDENZETTEL")).toBe(false);
    expect(istStundenSektion("")).toBe(false);
  });

  it("le titre du module est traduit dans les cinq langues (chaine visible, tt)", () => {
    const i18n = readFileSync(join(RACINE, "src/i18n.auto.js"), "utf8");
    const n = i18n.split(`"${SEC_STUNDEN_TITEL[0]}":`).length - 1;
    expect(n).toBe(5); // fr, en, tr, pl, ro
  });

  it("AUCUNE sonde ne garde le motif aveugle (lecon de K-1778)", () => {
    const aveugles = [];
    for (const f of readdirSync(PROBEN).filter((x) => x.endsWith(".mjs"))) {
      const s = readFileSync(join(PROBEN, f), "utf8");
      // Le motif executable, a l'octet : « STUNDENLOEHNE point-etoile JE
      // MITARBEITER » sans l'autre nom a cote. Les phrases rendues au
      // lecteur, elles, gardent le mot que l'ecran a dit.
      s.split(String.fromCharCode(10)).forEach((l, i) => {
        if (l.includes("STUNDEN" + "LÖHNE.*JE MITARBEITER")) aveugles.push(`${f}:${i + 1}`);
      });
    }
    expect(aveugles).toEqual([]);
  });

  it("le motif repare est bien present dans les sondes qui cherchent la section", () => {
    // 10.09.2026 : les sondes Lohn de la campagne v6 vivent dans l'archive
    // (proben/_archiv-v6-lohn-august) — elles restent des porteurs lisibles.
    const liesProbe = (f) => { try { return readFileSync(join(PROBEN, f), "utf8"); } catch { return readFileSync(join(PROBEN, "_archiv-v6-lohn-august", f), "utf8"); } };
    const porteurs = [...readdirSync(PROBEN), ...readdirSync(join(PROBEN, "_archiv-v6-lohn-august"))].filter((f) => f.endsWith(".mjs"))
      .filter((f) => liesProbe(f).includes("STUNDENSÄTZE"));
    // Sept sondes du couloir A cherchent cette table : toutes la voient.
    expect(porteurs.length).toBeGreaterThanOrEqual(7);
    expect(porteurs).toContain("lohn-funktionen-katalog.schirm.mjs");
    expect(porteurs).toContain("lohn-verlauf-temoin.schirm.mjs");
  });

  it("le motif partage est bien une CHAINE : il traverse le pont page.evaluate", () => {
    expect(typeof SEC_STUNDEN_MUSTER).toBe("string");
    expect(() => new RegExp(SEC_STUNDEN_MUSTER)).not.toThrow();
  });
});
