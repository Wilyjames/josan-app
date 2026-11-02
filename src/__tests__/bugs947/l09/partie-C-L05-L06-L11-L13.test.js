// ============================================================
//  BUGS-947 · LOT L09 — LES QUATRE DÉFAUTS DE LA PARTIE C ROUTÉS ICI.
//
//  JOSAN-V2-L05 (P1, `kanalRepository.js`) — `sGet` n'était pas attendu :
//  `store` était un objet Promise, la garde d'idempotence ne voyait jamais
//  le flag `demo`, et `(s && s.messages) || []` rendait la liste vide. Chaque
//  appel du seed de démonstration RÉÉCRIVAIT le magasin avec ses quatre
//  messages : tout le fil du canal Sakra était perdu.
//
//  JOSAN-V2-L06 (P1, `dossierRepository.js` L82) — la regex prenait le MOIS
//  du lundi et l'ANNÉE de la fin de semaine. Pour `29.12-04.01.27` elle
//  demandait « 2027-12 » : une phase se posait dans un décembre 2026 déjà
//  clôturé.
//
//  JOSAN-V2-L11 (P2, `hooks.js` L429) — la coche LN était posée dans le plan
//  AVANT l'écriture protégée, et sans `catch` : elle restait affichée après
//  un refus. Corrigé le 16.10 avec S159-1 / S158-4 ; ce banc le garde.
//
//  JOSAN-V2-L13 (P2, `dossier.js` L515) — `Number(null)` et `Number("")`
//  valent 0, et 0 est fini : une facture SANS montant passait pour une
//  facture à 0 €, le total s'affichait comme une mesure, et l'avertissement
//  « Betrag unbekannt » ne sortait jamais.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { abschlussRepository } from "../../../modules/abschluss/repository.js";
import { seedeDemoSakraKanal, kanalRepository, SAKRA_KANAL_KEY }
  from "../../../modules/ln/kanalRepository.js";
import { lnDossierRepository, LN_DOSSIER_KEY } from "../../../modules/ln/dossierRepository.js";
import { rechnungAbgleich } from "../../../modules/ln/dossier.js";

const HOOKS = readFileSync(new URL("../../../modules/ln/hooks.js", import.meta.url), "utf8");
function korpus(src, deklaration) {
  const i = src.indexOf(deklaration);
  if (i < 0) return "";
  const open = src.indexOf("{", i + deklaration.length - 1);
  let tiefe = 0;
  for (let j = open; j < src.length; j++) {
    if (src[j] === "{") tiefe++;
    else if (src[j] === "}") { tiefe--; if (!tiefe) return src.slice(i, j + 1); }
  }
  return "";
}

const DATA = { stammdaten: { mitarbeiter: [
  { id: "m1", name: "Dorian Hellmann", funktion: "150 SA" },
  { id: "m2", name: "Timon Neuber", funktion: "150 SA" },
] } };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

// ------------------------------------------------------------
describe("JOSAN-V2-L05 — le seed de démonstration n'efface plus le canal", () => {
  const fil = async () => (await sGet(SAKRA_KANAL_KEY, { messages: [] })).messages || [];

  it("LE CAS MESURÉ : une parole déjà postée SURVIT au seed", async () => {
    await kanalRepository.senden({ text: "LN von Wörth kommt heute Abend",
      vonName: "Dorian Hellmann", vonRolle: "sakra", vonId: "m1" });
    expect(await fil()).toHaveLength(1);

    await seedeDemoSakraKanal(DATA);
    const nach = await fil();
    expect(nach.some((m) => m.text === "LN von Wörth kommt heute Abend"),
      "le seed réécrivait le magasin avec ses seuls quatre messages").toBe(true);
    expect(nach.length).toBeGreaterThan(1);
  });

  it("et il reste IDEMPOTENT : deux appels ne sèment pas deux fois", async () => {
    await seedeDemoSakraKanal(DATA);
    const einmal = (await fil()).length;
    expect(einmal).toBeGreaterThan(0);
    await seedeDemoSakraKanal(DATA);
    expect((await fil()).length, "la garde du flag `demo` ne voyait rien").toBe(einmal);
  });

  it("la valeur rendue est le magasin, pas un objet Promise", async () => {
    const neu = await seedeDemoSakraKanal(DATA);
    expect(Array.isArray(neu.messages)).toBe(true);
    expect(neu.messages.every((m) => m.demo)).toBe(true);
  });
});

// ------------------------------------------------------------
describe("JOSAN-V2-L06 — la semaine à cheval sur deux années", () => {
  const AKTEUR = { akteur: "Probe Pruefer", rolle: "lnb" };
  // Lundi 29.12.2025, dimanche 04.01.2026 : son mois est 2025-12. La regex
  // d'avant prenait le mois du lundi (12) et l'annee de la fin (26) : 2026-12.
  const KEY_UEBER_JAHR = "29.12-04.01.26|0|0";
  const schliesse = (monat) => abschlussRepository.schliessen({
    monat, akteur: "P-DP-CH Chefin", rolle: "chefin", notiz: "BUGS-947 L09 · banc" });

  it("LE CAS MESURÉ : décembre 2025 clos ferme bien la semaine 29.12→04.01", async () => {
    await schliesse("2025-12");
    await expect(lnDossierRepository.phaseSetzen({
      key: KEY_UEBER_JAHR, phase: "entwurf", ...AKTEUR,
    }), "la porte demandait 2026-12 — un mois qui n'est pas clos")
      .rejects.toThrow(/2025-12/);
    expect((await sGet(LN_DOSSIER_KEY, {}))[KEY_UEBER_JAHR]).toBeUndefined();
  });

  it("et sans mois clos, la même semaine passe : rien n'est devenu plus strict", async () => {
    await lnDossierRepository.phaseSetzen({ key: KEY_UEBER_JAHR, phase: "entwurf", ...AKTEUR });
    expect((await sGet(LN_DOSSIER_KEY, {}))[KEY_UEBER_JAHR].phase).toBe("entwurf");
  });

  it("une semaine ordinaire est inchangée — lundi et jour tombent dans le même mois", async () => {
    await schliesse("2026-09");
    // Mardi 29.09.2026 : les deux lectures donnent 2026-09. Ce test ne prouve
    // donc PAS le mois du lundi — il prouve seulement que rien n'a bougé pour
    // les semaines qui ne chevauchent rien. Les quatre tests suivants, eux,
    // tranchent entre les deux regles.
    await expect(lnDossierRepository.phaseSetzen({
      key: "28.09-04.10.26|0|1", phase: "entwurf", ...AKTEUR })).rejects.toThrow(/2026-09/);
  });

  // ------------------------------------------------------------
  //  TRANCHE 2 — « LE MOIS DU JOUR PARTOUT », tranchée par la fenêtre de
  //  bureau le 16.10.2026, qui défait elle-même son instruction
  //  `JOSAN-V2-L06` : sa vraie cible était l'ANNÉE fausse, et le mois du jour
  //  la corrige aussi.
  //
  //  Ce que ces quatre tests mesurent : la première lecture de L06 réparait
  //  l'année et gardait le mois du LUNDI, tandis que `einreichen` (S161-4)
  //  jugeait déjà le mois du JOUR. Le même Nachweis appartenait donc à deux
  //  mois selon la porte qui le regardait. La clé est celle que la fenêtre a
  //  nommée.
  // ------------------------------------------------------------
  const KEY_DONNERSTAG = "28.09-04.10.26|0|3";   // jeudi 01.10.2026

  it("LE CAS DE LA TRANCHE 2 : octobre clos ferme le jeudi 01.10, dans une semaine de lundi SEPTEMBRE", async () => {
    await schliesse("2026-10");
    await expect(lnDossierRepository.phaseSetzen({
      key: KEY_DONNERSTAG, phase: "entwurf", ...AKTEUR,
    }), "la serrure jugeait 2026-09 — le mois du lundi — et laissait donc passer")
      .rejects.toThrow(/2026-10/);
    expect((await sGet(LN_DOSSIER_KEY, {}))[KEY_DONNERSTAG]).toBeUndefined();
  });

  it("et septembre clos NE ferme PAS ce jeudi d'octobre : le lundi ne décide plus", async () => {
    await schliesse("2026-09");
    await lnDossierRepository.phaseSetzen({ key: KEY_DONNERSTAG, phase: "entwurf", ...AKTEUR });
    expect((await sGet(LN_DOSSIER_KEY, {}))[KEY_DONNERSTAG].phase).toBe("entwurf");
  });

  // 28.10.2026 · R3.5.1 L-B1 — ZUSICHERUNG ANGEPASST, Inhaber-Entscheid
  // 28.10 11:40Z (« on doit toujours pouvoir envoyer les Leistungsnachweise à
  // tout moment … mais un Lohn fermé est fermé ») : `einreichen` NOTE le mois
  // clos au lieu de refuser ; la règle de calendrier commune se mesure donc
  // sur le mois noté. Avant : `.rejects.toThrow(/2026-10/)` pour `einreichen`.
  it("les deux portes jugent le MÊME mois pour la MÊME clé — une seule règle de calendrier", async () => {
    await schliesse("2026-10");
    const { lnRepository } = await import("../../../modules/ln/repository.js");
    const r = await lnRepository.einreichen({ key: KEY_DONNERSTAG, fileId: "f-9",
      fname: "ln.pdf", wer: "Ben", quelle: "sakra" });
    expect(r.lohnMonatZu).toBe("2026-10");
    await expect(lnDossierRepository.phaseSetzen({
      key: KEY_DONNERSTAG, phase: "entwurf", ...AKTEUR })).rejects.toThrow(/2026-10/);
  });

  it("l'année fausse reste réparée : le 01.01.2026 d'une semaine de lundi 2025 est en janvier 2026", async () => {
    await schliesse("2026-01");
    await expect(lnDossierRepository.phaseSetzen({
      key: "29.12-04.01.26|0|3", phase: "entwurf", ...AKTEUR,
    }), "la regex d'origine demandait 2026-12, un mois jamais clos")
      .rejects.toThrow(/2026-01/);
  });

  it("une clé illisible laisse passer, comme le contrat le dit", async () => {
    await schliesse("2025-12");
    await lnDossierRepository.phaseSetzen({ key: "irgendwas", phase: "entwurf", ...AKTEUR });
    expect((await sGet(LN_DOSSIER_KEY, {}))["irgendwas"].phase).toBe("entwurf");
  });
});

// ------------------------------------------------------------
describe("JOSAN-V2-L11 — la coche LN se pose APRÈS la porte, jamais avant", () => {
  const k = korpus(HOOKS, "const boxManuellZuordnen = async (box, vonD, bisD) => {");

  it("l'écriture protégée vient avant `setHakenTage`", () => {
    expect(k, "boxManuellZuordnen introuvable").not.toBe("");
    const iPorte = k.indexOf("lnManagementRepository.boxManuellZuordnen({");
    const iHaken = k.indexOf("setHakenTage(");
    expect(iPorte).toBeGreaterThan(-1);
    expect(iHaken, "c'était exactement le relevé L11").toBeGreaterThan(iPorte);
  });

  it("et un refus est DIT, puis le geste s'arrête : rien n'est coché", () => {
    const iCatch = k.indexOf("catch (err)");
    expect(iCatch).toBeGreaterThan(-1);
    expect(iCatch).toBeLessThan(k.indexOf("setHakenTage("));
    const bloc = k.slice(iCatch, k.indexOf("setHakenTage("));
    expect(bloc).toMatch(/toast\(String\(\(err && err\.message\) \|\| err\), "err"\)/);
    expect(bloc).toMatch(/return null;/);
  });
});

// ------------------------------------------------------------
describe("JOSAN-V2-L13 — une somme absente n'est pas zéro euro", () => {
  const zeitraum = { von: "2026-08-17", bis: "2026-08-23" };
  const rechnung = (betrag) => [{ nummer: "R-1", anr: "A-4711", betrag,
    von: "2026-08-17", bis: "2026-08-23" }];

  it("LE CAS MESURÉ : `null` et `\"\"` ne valent plus 0 €", () => {
    for (const leer of [null, "", "   ", undefined]) {
      const r = rechnungAbgleich({ anr: "A-4711", zeitraum }, rechnung(leer));
      expect(r.betrag, `betrag=${JSON.stringify(leer)} comptait pour 0 €`).toBe(null);
      expect(r.hinweis).toContain("Betrag unbekannt");
      expect(r.nummern, "la facture reste rapprochée, elle").toEqual(["R-1"]);
    }
  });

  it("un vrai zéro reste un vrai zéro — une mesure, pas une absence", () => {
    const r = rechnungAbgleich({ anr: "A-4711", zeitraum }, rechnung(0));
    expect(r.betrag).toBe(0);
    expect(r.hinweis).not.toContain("Betrag unbekannt");
  });

  it("un montant se somme comme avant, chiffre ou chaîne", () => {
    expect(rechnungAbgleich({ anr: "A-4711", zeitraum }, rechnung(9000)).betrag).toBe(9000);
    expect(rechnungAbgleich({ anr: "A-4711", zeitraum }, rechnung("9000")).betrag).toBe(9000);
  });

  it("une seule facture sans somme suffit à rendre le total non mesuré", () => {
    const r = rechnungAbgleich({ anr: "A-4711", zeitraum }, [
      { nummer: "R-1", anr: "A-4711", betrag: 9000, von: "2026-08-17", bis: "2026-08-23" },
      { nummer: "R-2", anr: "A-4711", betrag: null, von: "2026-08-17", bis: "2026-08-23" },
    ]);
    expect(r.betrag).toBe(null);
    expect(r.hinweis).toContain("Betrag unbekannt");
    expect(r.nummern.sort()).toEqual(["R-1", "R-2"]);
  });
});
