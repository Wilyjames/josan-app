// ============================================================
//  03.09.2026 · NACHSPIEL — LES DEUX « SAINS » DU BANC
//  lohnkern-name-der-abzuege, REJOUÉS PAR LES PORTES RÉELLES.
//
//  POURQUOI CE FICHIER EXISTE. Les deux entrées « sains » de ce banc
//  reposaient sur des objets écrits À LA MAIN dans le test :
//    · le « double-clic » appelait `mitAbzuegen(mitAbzuegen(res, jeMa), jeMa)`
//      sur un `res` littéral et une `Map` littérale — c'est-à-dire qu'il
//      mesurait l'idempotence d'une fonction pure, jamais celle d'un GESTE.
//      Le double-clic de l'app, lui, ne rappelle pas `mitAbzuegen` : il
//      rappelle `vorschussAbziehen`, la porte qui ÉCRIT la coupe au magasin.
//    · le « mois d'à côté » fabriquait un Antrag littéral avec
//      `status: "abgezogen"` et `abzugMonat` — un état que seule la porte
//      sait produire, et qu'aucun test ne lui avait demandé de produire.
//
//  le propriétaire : « tout ce qui a été mis en faux positif doit être REJOUÉ et
//  RE-ÉVALUÉ ». On rejoue donc le circuit entier de l'argent, sur le magasin
//  en mémoire (`setDemo(true)`, MEM), par les portes que l'app emprunte :
//
//    ① `stammdatenSchreiben` / `stammdatenLesen` (lib/lohnsaetze.js, n°370)
//    ② `planungRepository.writeWeek` / `readWeek` → `allEinsaetze`
//       (la Schicht qui PRODUIT le Brutto sur lequel on coupe)
//    ③ `sonstigeAntraegeRepository.antragStellen` (le dépôt du Mitarbeiter,
//       MaSonstigeAntraege.jsx) → `.antragBearbeiten({status:"genehmigt"})`
//       (la décision) → `.vorschussAbziehen(...)` (le bouton « am 15.
//       abgezogen » du Lohn — la seule porte qui écrit `abzuege[]`)
//    ④ `.uebersicht()` — la lecture que LohnBereich.jsx:227 fait pour
//       alimenter `abzuegeJeMitarbeiter`, puis `mitAbzuegen` (l. 242).
//
//  L'échéance n'est pas choisie par le test : elle est demandée à la règle
//  de la maison (`abzugFaelligkeit`, n°115), pour que ce banc dise la même
//  chose le 3 du mois et le 27.
// ============================================================
import "../../../__tests__/_ln-konformitaet-aus.js";   // LN-KONFORMITÄT 05.11.2026 : geeicht vor dem Rejeu der Nachweise (die sechs neuen Regeln aus)
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { stammdatenSchreiben, stammdatenLesen, lohnsaetzeVergessen } from "../../../lib/lohnsaetze.js";
import { normSd } from "../../../lib/lohn.js";
import { allEinsaetze, emptyBlock } from "../../../lib/woche.js";
import { dayDate } from "../../../lib/dates.js";
import { abzugFaelligkeit } from "../../antraege/logic.js";
import { berechneLohnMonat, abzuegeJeMitarbeiter, mitAbzuegen, csvMonat } from "../logic.js";

vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => n, zurueckziehen: async () => {} } };
});
const { sonstigeAntraegeRepository: repo } = await import("../../antraege/repository.js");
const { planungRepository } = await import("../../../data/repositories/planung.js");
const { lohnRepository } = await import("../repository.js");

const NAME = "Max Mustermann";
const MA = { id: "ma-1", name: NAME, personalnr: "P-4711", steuerklasse: 1, vertrag: "vollzeit_168" };

/** Le mois de paie que la règle du n°115 vise pour une décision prise
 *  AUJOURD'HUI — jamais une constante, sinon le banc ment après le 15. */
const LOHNMONAT = String(abzugFaelligkeit(new Date().toISOString())).slice(0, 7);
const NAECHSTER = (() => {
  const [j, m] = LOHNMONAT.split("-").map(Number);
  return m === 12 ? `${j + 1}-01` : `${j}-${String(m + 1).padStart(2, "0")}`;
})();

/** Un lundi qui tombe DANS le mois visé (on part du 10 et on remonte). */
function montagIm(monat) {
  const [j, m] = monat.split("-").map(Number);
  const d = new Date(j, m - 1, 10);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d;
}

function planWoche({ tag, monday, name }) {
  const b = emptyBlock();
  b.titles[0] = "Speyer Bf";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "DB Netz", anr: "A-1" };
  b.pers = [{ perDay: Array.from({ length: 7 },
    () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  b.pers[0].perDay[0] = { funktion: "100 SI", gemeldet: name, abgerechnet: "", auto: "" };
  return { tag, monday: monday.toISOString(), blocks: [b] };
}

let SD, KONFIG, EINS;

/** Le stand de départ : un magasin vide, un homme, un taux, une journée
 *  planifiée dans le mois de la coupe. 7,5 h × 40,00 €/h = 300,00 € de Grundlohn,
 *  plus 20,00 € d'Aufstockung : depuis l'ordre de le propriétaire du 22.10 (15 h 05),
 *  une journée de 8 h ou moins se paie 8 h (MINDEST_PFLICHT_AB) — le mois de la
 *  coupe est toujours DEVANT nous, donc après le Stichtag. Brutto : 320,00 €. */
beforeEach(async () => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  lohnsaetzeVergessen();
  await stammdatenSchreiben(
    { mitarbeiter: [MA], loehne: { [MA.id]: { std: 40 } } },
    { schreiben: sSet, drole: "lohn" }
  );
  SD = normSd(await stammdatenLesen());
  KONFIG = await lohnRepository.konfig();
  const woche = planWoche({ tag: `KW-${LOHNMONAT}`, monday: montagIm(LOHNMONAT), name: NAME });
  await planungRepository.writeWeek(woche.tag, woche);
  const gelesen = await planungRepository.readWeek(woche.tag);
  EINS = allEinsaetze({ weeks: [gelesen] })
    .map((e) => ({ ...e, date: dayDate(e.monday, e.tag) })).filter((e) => e.date);
});

/** Le trajet du Mitarbeiter : il demande, on accorde. Rend l'id. */
async function vorschussGenehmigt(betrag, id) {
  await repo.antragStellen({ id, mitarbeiterId: MA.id, name: NAME, typ: "vorschuss",
    betrag, grund: "Vorschuss auf den nächsten Lohn" });
  await repo.antragBearbeiten({ id, status: "genehmigt", notiz: "ok",
    bearbeitetVon: "Verwaltung" });
  return id;
}

/** La paie du mois, exactement comme LohnBereich la compose (l. 242). */
async function paieDesMonats(monat = LOHNMONAT) {
  const res = berechneLohnMonat({ einsaetze: EINS, sd: SD, konfig: KONFIG, monat });
  const ueber = await repo.uebersicht();
  const jeMa = abzuegeJeMitarbeiter({ antraege: ueber.antraege || [], kraftstoff: [], monat });
  return { res, jeMa, mit: mitAbzuegen(res, jeMa) };
}

describe("NACHSPIEL ABZÜGE · le socle sort du magasin", () => {
  it("la journée planifiée produit 320,00 € de Brutto sur le mois de la coupe (300 + plancher 8 h)", async () => {
    const { res } = await paieDesMonats();
    expect(EINS).toHaveLength(1);
    expect(res.rows).toHaveLength(1);
    expect(res.rows[0].name).toBe(NAME);
    expect(res.rows[0].brutto).toBe(320); // 300,00 € + 20,00 € d'Aufstockung (ordre du 22.10)
  });
});

// ------------------------------------------------------------
//  ① REJEU — « appliquer les retenues deux fois donne le même euro
//     (rejeu, double-clic) ».
//
//  Le geste réel n'est pas un second appel de `mitAbzuegen` : c'est un second
//  clic sur « vom Lohn abziehen ». On le joue deux fois — à la suite, puis
//  SIMULTANÉMENT (la file de `seriellesRepository`, que la preuve d'origine
//  ne touchait pas du tout).
//
//  VERDICT : SAIN, PROUVÉ PAR LA PORTE. Le second clic est refusé par la
//  règle ② de `vorschussAbzugFehler` (« jamais deux fois le même mois »), le
//  magasin ne porte qu'une seule coupe, et la fiche de paie ne retire les
//  150,00 € qu'une fois — au premier passage comme au second.
// ------------------------------------------------------------
describe("NACHSPIEL ABZÜGE ① · le double-clic sur « abziehen »", () => {
  it("SAIN — deux clics à la suite : le second est refusé, une seule coupe au magasin", async () => {
    await vorschussGenehmigt(150, "v-doppel");
    const erster = await repo.vorschussAbziehen({ id: "v-doppel",
      abgezogenVon: "Lohnbuchhaltung", monat: LOHNMONAT });
    expect(erster.abzuege).toHaveLength(1);
    expect(erster.abzuege[0].betrag).toBe(150);
    expect(erster.status).toBe("abgezogen");

    await expect(repo.vorschussAbziehen({ id: "v-doppel",
      abgezogenVon: "Lohnbuchhaltung", monat: LOHNMONAT })).rejects.toThrow();

    const ueber = await repo.uebersicht();
    const a = ueber.antraege.find((x) => x.id === "v-doppel");
    expect(a.abzuege, "le magasin ne porte qu'UNE coupe").toHaveLength(1);
    expect(a.abzuege[0].betrag).toBe(150);
  });

  it("SAIN — deux clics SIMULTANÉS : la file sérialise, un seul passe", async () => {
    await vorschussGenehmigt(200, "v-parallel");
    const [a, b] = await Promise.allSettled([
      repo.vorschussAbziehen({ id: "v-parallel", abgezogenVon: "Lohnbuchhaltung", monat: LOHNMONAT }),
      repo.vorschussAbziehen({ id: "v-parallel", abgezogenVon: "Lohnbuchhaltung", monat: LOHNMONAT }),
    ]);
    const ok = [a, b].filter((x) => x.status === "fulfilled");
    expect(ok, "exactement un des deux clics écrit").toHaveLength(1);
    const ueber = await repo.uebersicht();
    const antrag = ueber.antraege.find((x) => x.id === "v-parallel");
    expect(antrag.abzuege).toHaveLength(1);
    expect(antrag.abzuege[0].betrag).toBe(200);
  });

  it("SAIN — la fiche de paie retire 150,00 € une fois, et le rejeu du calcul ne change rien", async () => {
    await vorschussGenehmigt(150, "v-lohn");
    await repo.vorschussAbziehen({ id: "v-lohn", abgezogenVon: "Lohnbuchhaltung", monat: LOHNMONAT });
    const { jeMa, mit } = await paieDesMonats();
    expect(jeMa.get(NAME)).toBe(150);
    expect(mit.rows[0].abzuege).toBe(150);
    expect(mit.rows[0].auszahlung).toBe(170);   // 320,00 € (plancher 8 h compris) − 150,00 €
    expect(mit.summe.auszahlung).toBe(170);
    // Le mémo de l'écran se recalcule (re-render, refetch) : même euro.
    const nochmal = mitAbzuegen(mit, jeMa);
    expect(nochmal.rows[0].abzuege).toBe(150);
    expect(nochmal.rows[0].auszahlung).toBe(170);
    expect(nochmal.summe.auszahlung).toBe(170);
    expect(nochmal.summe.mitarbeiter).toBe(mit.summe.mitarbeiter);
    // …et le fichier remis au Steuerberater porte le même euro une seule fois.
    const csv = csvMonat(nochmal, SD, null);
    expect(csv.split("\n").filter((l) => l.includes(NAME))).toHaveLength(1);
  });
});

// ------------------------------------------------------------
//  ② REJEU — « une coupe d'un AUTRE mois n'entre pas dans le mois demandé ».
//
//  La coupe du mois suivant est désormais ÉCRITE par la porte, pas fabriquée
//  par le test : `vorschussAbziehen({ monat: <mois+1> })`.
//
//  VERDICT : SAIN, PROUVÉ. `abzuegeJeMitarbeiter` ne voit rien sur le mois
//  courant, la fiche de paie du mois courant reste à 300,00 € versés, et le
//  mois suivant, lui, porte bien les 250,00 €. Le filtre
//  `String(z.monat).slice(0,7) !== m` reste la seule porte du mois.
// ------------------------------------------------------------
describe("NACHSPIEL ABZÜGE ② · la coupe d'un autre mois", () => {
  it("SAIN — coupée au mois suivant, elle ne touche pas la paie du mois courant", async () => {
    await vorschussGenehmigt(250, "v-spaeter");
    const abz = await repo.vorschussAbziehen({ id: "v-spaeter",
      abgezogenVon: "Lohnbuchhaltung", monat: NAECHSTER });
    expect(abz.abzugMonat).toBe(NAECHSTER);

    const jetzt = await paieDesMonats(LOHNMONAT);
    expect(jetzt.jeMa.size, "rien à couper ce mois-ci").toBe(0);
    expect(jetzt.mit.rows[0].abzuege).toBe(0);
    expect(jetzt.mit.rows[0].auszahlung).toBe(320); // plancher 8 h compris (ordre du 22.10)

    // …et elle n'est pas perdue : le mois suivant la porte, sur une ligne
    // ouverte pour elle seule (Q11 — pas d'Einsatz ce mois-là, Brutto 0,00 €).
    const spaeter = await paieDesMonats(NAECHSTER);
    expect(spaeter.jeMa.get(NAME)).toBe(250);
    const zeile = spaeter.mit.rows.find((r) => r.name === NAME);
    expect(zeile.abzuege).toBe(250);
    expect(zeile.brutto).toBe(0);
    expect(zeile.auszahlung).toBe(-250);
  });

  it("SAIN — deux coupes, deux mois : chacune reste dans le sien", async () => {
    await vorschussGenehmigt(150, "v-mois-a");
    await vorschussGenehmigt(90, "v-mois-b");
    await repo.vorschussAbziehen({ id: "v-mois-a", abgezogenVon: "Lohnbuchhaltung", monat: LOHNMONAT });
    await repo.vorschussAbziehen({ id: "v-mois-b", abgezogenVon: "Lohnbuchhaltung", monat: NAECHSTER });
    expect((await paieDesMonats(LOHNMONAT)).jeMa.get(NAME)).toBe(150);
    expect((await paieDesMonats(NAECHSTER)).jeMa.get(NAME)).toBe(90);
  });
});
