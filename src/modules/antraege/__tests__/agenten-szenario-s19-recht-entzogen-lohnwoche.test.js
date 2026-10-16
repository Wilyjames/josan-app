// ============================================================
//  SCÉNARIO TERRAIN S19 — « Das entzogene Recht mitten in der Lohnwoche ».
//  Réparation du 05.09.2026.
//
//  CE QUE LE MESUREUR A RENDU (verdict ROUGE, deux rouges) :
//
//   ① « Effet <5 s sur la session vivante d'Irina/Lohnbuchhaltung (bouton
//      grisé, message nommant le droit) » — lu à l'écran : « aucun bouton
//      d'écriture visible ni avant ni après le retrait ; l'écran affiche
//      VORSCHÜSSE (0), rien à couper ». Le mesureur a rendu ce rouge NON
//      CONCLUANT faute de sol, et il a eu raison de ne pas le peindre en vert.
//
//   ② « Ligne de Verlauf nommant le domaine Lohnabzuege » — 0 ligne trouvée.
//
//  CE QUE LA RELECTURE A TROUVÉ. Le sol manquait au mesureur, mais les deux
//  rouges recouvraient TROIS défauts réels, mesurés à la source ce jour :
//
//   ⑦ LA PORTE JUGEAIT UN AUTRE DROIT. `vorschussAbziehen` — la porte par
//     laquelle l'argent quitte réellement le salaire du 15 — gardait
//     `darfSchreiben("abschluss", rolle)`. S19 retire `lohn.abzuege`
//     (`SCHREIB_BEREICHE.lohn_abzuege`) : retirer ce droit ne fermait donc
//     RIEN à la porte. Bord (2) du scénario — « le refus doit exister AUSSI
//     côté porte, pas seulement en cachant le bouton » — était tenu contre le
//     mauvais interrupteur. Les deux listes standard étant identiques
//     ([master, chefin, lohn]), le changement de domaine ne donne ni ne retire
//     un droit à personne : il branche la porte sur la case qu'on décoche.
//
//   ⑧ LA SURCHARGE N'ARRIVAIT PAS À LA PORTE. `darfSchreiben(bereich, rolle)`
//     sans troisième argument juge contre la liste GRAVÉE. La matrice réglée
//     dans Stammdaten — tout l'objet de S19 — n'atteignait pas le dépôt :
//     décoché à l'écran, le droit restait entier au réseau.
//
//   ⑨ LES TROIS BOUTONS DE VORSCHUSS N'AVAIENT AUCUN DROIT DEVANT EUX.
//     `darfAbzug` (`lohn_abzuege`) ne gardait que les lignes de
//     KRAFTSTOFF-ABZÜGE ; la section VORSCHÜSSE — « am 15. abgezogen »,
//     « Teilbetrag », « abziehen » — était armée pour quiconque atteignait
//     l'onglet. Signature d'échec de S19, mot pour mot : « le bouton encore
//     actif après 08:00:20 ». C'est précisément ce que le mesureur n'a pas pu
//     voir : avec 0 Vorschuss à l'écran, il n'y avait aucun bouton à observer.
//
//  Et la ligne de Verlauf (rouge ②) ne portait que la CLÉ TECHNIQUE :
//  `ref:"lohn_abzuege"`. `bezugText` ne déplie `details` que lorsque `ref` est
//  un identifiant nu (n°136), donc le libellé « Lohnabzüge » rangé juste à
//  côté n'atteignait jamais l'écran — celui qui relit le journal cherchait
//  « Lohnabzüge » et ne trouvait rien. Le domaine reste `stammdaten` et le
//  code reste `schreibrechte_geaendert` : le journal est append-only.
//
//  CE QUI EST MESURÉ ICI : les portes réelles du dépôt, avec le SOL que le
//  mesureur n'avait pas — un Vorschuss P-KETTE accordé, donc quelque chose à
//  couper — et la matrice de S19 (le droit retiré puis rendu).
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import fs from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { SCHREIB_BEREICHE, darfSchreiben } from "../../../lib/roles.js";
import { darfLohn, rechtEntzogenText } from "../../lohn/rechte.js";

vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => n, zurueckziehen: async () => {} } };
});
const { sonstigeAntraegeRepository: repo } = await import("../repository.js");

// Le chemin se lit depuis CE fichier (idiome de la maison, cf. le banc S31) :
// `__dirname` n'existe pas dans un module ES.
const lies = (p) => fs.readFileSync(new URL(p, import.meta.url), "utf8");
const TAB = lies("../../lohn/components/LohnabzuegeTab.jsx");
const APP = lies("../../../legacy/App.jsx");

// Le semis porte le préfixe de la maison : jamais un des 66 noms réels.
const MA = { id: "p-kette-s19-ma", name: "P-KETTE-S19 Irena" };
/** La matrice du vendredi 09.10, 08:00 — Irina n'écrit plus dans les Abzüge.
 *  master reste (garde-fou `schreibRollen`), chefin reste (Q9). */
const OHNE_LOHN = { lohn_abzuege: ["master", "chefin"] };

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
});

/** LE SOL QUE LE MESUREUR N'AVAIT PAS : un Vorschuss accordé, donc une ligne
 *  et des boutons à observer disparaître. 300,00 €, accordés par la chefin. */
async function vorschussGenehmigt(betrag = 300) {
  const a = await repo.antragStellen({ typ: "vorschuss", name: MA.name,
    mitarbeiterId: MA.id, betrag, grund: "P-KETTE S19 Sol", datum: "2026-10-05" });
  return repo.antragBearbeiten({ id: a.id, status: "genehmigt",
    bearbeitetVon: "Frau Josan", akteur: "Frau Josan", rolle: "chefin",
    darfEntscheiden: true, notiz: "S19" });
}

// ------------------------------------------------------------
//  ⑦ LE DOMAINE — la porte se branche sur la case qu'on décoche
// ------------------------------------------------------------
describe("S19 ⑦ · la porte du Vorschuss-Abzug juge le domaine `lohn_abzuege`", () => {
  it("le domaine existe, et sa liste standard est celle d'`abschluss` — personne ne gagne ni ne perd un droit", () => {
    expect(SCHREIB_BEREICHE.lohn_abzuege).toBeTruthy();
    expect([...SCHREIB_BEREICHE.lohn_abzuege.standard].sort())
      .toEqual([...SCHREIB_BEREICHE.abschluss.standard].sort());
  });

  it("la porte NOMME `lohn_abzuege`, plus `abschluss`", () => {
    const src = lies("../repository.js");
    const i = src.indexOf("async vorschussAbziehen(");
    expect(i).toBeGreaterThan(-1);
    const bloc = src.slice(i, i + 900);
    expect(bloc).toMatch(/darfLohn\("lohn_abzuege", rolle, schreibRechte\)/);
    expect(bloc).not.toMatch(/darfSchreiben\("abschluss", rolle\)/);
  });
});

// ------------------------------------------------------------
//  ⑧ LA SURCHARGE ATTEINT LA PORTE — « refus AUSSI côté porte »
//
//  16.10.2026 · BUGS-947 · L01 — LE MOIS DE PAIE ETAIT ECRIT EN DUR,
//  « 2026-10 », ET IL A VIEILLI. La porte refuse desormais un prelevement
//  ANTERIEUR a l'echeance (`vorschussAbzugFehler` : « fällig erst im Lohn
//  … — ein früherer Abzug nimmt Geld, das noch nicht fällig ist »), et un
//  Vorschuss accorde le 05.10 est du au Lohn de NOVEMBRE. Les deux cas qui
//  coupent vraiment echouaient donc sur l'echeance, jamais sur le droit —
//  c'est-a-dire qu'ils ne mesuraient plus ce que leur titre annonce.
//  Mesure : ces deux cas sont ROUGES SUR origin/bugs947/base, avant toute
//  modification de ma part ; ce n'est pas une derive de mon lot.
//  On DERIVE donc le mois de paie de l'Antrag lui-meme, par son echeance :
//  le scenario garde son sens quelle que soit la date du jour.
// ------------------------------------------------------------

/** Le mois de paie ou ce Vorschuss est effectivement du. Jamais une date
 *  en dur : c'est l'Antrag qui la porte (`abzugFaellig`). */
const lohnMonatVon = (g) => String(g.abzugFaellig || "").slice(0, 7)
  || String(g.datum || "").slice(0, 7);
describe("S19 ⑧ · le droit retiré à l'écran ferme la porte du dépôt", () => {
  it("AVANT le retrait (08:00) : la Lohnbuchhaltung coupe — le sol existe, l'argent part", async () => {
    const g = await vorschussGenehmigt();
    const apres = await repo.vorschussAbziehen({ id: g.id, abgezogenVon: "P-KETTE Irena",
      rolle: "lohn", monat: lohnMonatVon(g), betrag: 150, aenderungsGrund: "erste Rate" });
    expect((apres.abzuege || []).length).toBe(1);
    expect(apres.abzuege[0].betrag).toBe(150);
  });

  it("APRÈS le retrait (08:01) : la MÊME tentative est refusée PAR LE DÉPÔT", async () => {
    const g = await vorschussGenehmigt();
    await expect(repo.vorschussAbziehen({ id: g.id, abgezogenVon: "P-KETTE Irena",
      rolle: "lohn", monat: lohnMonatVon(g), betrag: 150, aenderungsGrund: "erste Rate",
      schreibRechte: OHNE_LOHN })).rejects.toThrow(/lohn_abzuege/);
  });

  it("et rien n'a été écrit : l'argent est toujours entier", async () => {
    const g = await vorschussGenehmigt();
    await repo.vorschussAbziehen({ id: g.id, abgezogenVon: "P-KETTE Irena",
      rolle: "lohn", monat: lohnMonatVon(g), betrag: 150, schreibRechte: OHNE_LOHN })
      .catch(() => {});
    const u = await repo.uebersicht();
    const a = (u.antraege || []).find((x) => x.id === g.id);
    expect((a.abzuege || []).length, "aucune coupe n'est entrée par la porte fermée").toBe(0);
    expect(a.status).toBe("genehmigt");
  });

  it("09:30, le droit rendu : la MÊME session coupe de nouveau, sans reconnexion", async () => {
    const g = await vorschussGenehmigt();
    await repo.vorschussAbziehen({ id: g.id, abgezogenVon: "P-KETTE Irena",
      rolle: "lohn", monat: lohnMonatVon(g), betrag: 150, schreibRechte: OHNE_LOHN })
      .catch(() => {});
    // la matrice revient au standard (« Standard » efface la surcharge)
    const apres = await repo.vorschussAbziehen({ id: g.id, abgezogenVon: "P-KETTE Irena",
      rolle: "lohn", monat: lohnMonatVon(g), betrag: 150, aenderungsGrund: "erste Rate",
      schreibRechte: null });
    expect((apres.abzuege || []).length).toBe(1);
  });

  it("Anja/verwaltung n'a jamais eu ce droit — son refus est le même, avant comme après", () => {
    expect(darfLohn("lohn_abzuege", "verwaltung", null)).toBe(false);
    expect(darfLohn("lohn_abzuege", "verwaltung", OHNE_LOHN)).toBe(false);
    // et c'est la preuve du niveau où le retrait a posé Irina (08:30)
    expect(darfLohn("lohn_abzuege", "lohn", OHNE_LOHN)).toBe(false);
  });

  it("le retrait de `lohn_abzuege` ne touche PAS la serrure du mois (`abschluss`)", () => {
    expect(darfSchreiben("abschluss", "lohn", OHNE_LOHN)).toBe(true);
  });
});

// ------------------------------------------------------------
//  ⑨ LE REFUS SE LIT, ET IL NOMME LE DROIT
// ------------------------------------------------------------
describe("S19 ⑨ · un message générique ne dit rien à celui qui EST la Lohnbuchhaltung", () => {
  it("le texte nomme le libellé traduit ET la clé du domaine", () => {
    const t = rechtEntzogenText("lohn_abzuege", OHNE_LOHN);
    expect(t).toContain("lohn_abzuege");
    expect(t).toContain("Lohnabzüge");
    // et il dit qui le porte encore, au lieu d'obliger à deviner
    expect(t).toMatch(/Geschäftsführung/);
  });

  it("la porte du dépôt et l'écran disent LA MÊME phrase", async () => {
    const g = await vorschussGenehmigt();
    const err = await repo.vorschussAbziehen({ id: g.id, abgezogenVon: "x",
      rolle: "lohn", monat: "2026-10", betrag: 150, schreibRechte: OHNE_LOHN })
      .then(() => null, (e) => e.message);
    expect(err).toBe(rechtEntzogenText("lohn_abzuege", OHNE_LOHN));
    expect(TAB).toMatch(/rechtEntzogenText\("lohn_abzuege", schreibRechte\)/);
  });

  it("les trois boutons de VORSCHUSS sont gardés par `darfAbzug`, comme les Kraftstoff-Abzüge", () => {
    expect(TAB).toMatch(/a\.status === "genehmigt" && darfAbzug && teilFuer !== a\.id/);
    expect(TAB).toMatch(/a\.status === "genehmigt" && darfAbzug && teilFuer === a\.id/);
    // et le refus se LIT à la place, avec le domaine à portée de sonde
    expect(TAB).toMatch(/a\.status === "genehmigt" && !darfAbzug/);
    expect(TAB).toMatch(/data-recht="lohn_abzuege"/);
  });

  it("l'écran nomme sa matrice à la porte, pas seulement son rôle", () => {
    expect(TAB).toMatch(/rolle: drole \|\| null, schreibRechte,/);
  });
});

// ------------------------------------------------------------
//  ② LA LIGNE DE VERLAUF NOMME LE DOMAINE
// ------------------------------------------------------------
describe("S19 ② · le journal des droits se lit sans dictionnaire", () => {
  it("`ref` porte la clé ET le libellé — c'est ce que `refText` sait écrire", () => {
    const i = APP.indexOf('aktion:"schreibrechte_geaendert"');
    expect(i).toBeGreaterThan(-1);
    const bloc = APP.slice(i, i + 400);
    expect(bloc).toMatch(/ref:\{bereich,feld:tt\(\(SCHREIB_BEREICHE\[bereich\]\|\|\{\}\)\.label\|\|bereich\)\}/);
  });

  it("le domaine et le code d'action ne bougent pas — le journal est append-only", () => {
    const i = APP.indexOf('aktion:"schreibrechte_geaendert"');
    expect(APP.slice(i - 40, i)).toContain('domaene:"stammdaten"');
  });

  it("le libellé du domaine est bien celui que le scénario cherche", () => {
    expect(SCHREIB_BEREICHE.lohn_abzuege.label).toBe("Lohnabzüge");
  });
});
