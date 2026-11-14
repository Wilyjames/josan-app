// ============================================================
//  01.10.2026 — WORTLAUT 322 : LA CHAÎNE ÉCRIT VRAIMENT.
//
//  POURQUOI CE BANC EXISTE, et c'est une question de Proprietaire : « tu as
//  testé ? »
//
//  Jusqu'ici, deux choses étaient mesurées et une troisième ne l'était pas.
//  La couche pure DIT ce qu'il faut inscrire et retirer (banc de la
//  sélection), et le veilleur APPELLE les bonnes portes (banc de son source).
//  Entre les deux, personne n'avait vérifié que les portes écrivent
//  réellement ce que la couche pure a décidé, ni qu'un second tour ne double
//  pas, ni qu'un retrait humain survit au tour suivant DANS LE MAGASIN.
//
//  C'est le trou classique de cette maison : deux morceaux verts et la
//  jointure muette. Ce banc joue la jointure, avec les VRAIES portes du dépôt
//  sur le magasin en mémoire.
//
//  CE QU'IL NE PROUVE PAS, et je ne le ferai pas passer pour prouvé : il n'y a
//  ici NI navigateur NI React. Le composant du veilleur n'est pas rendu, donc
//  ses lectures, son effet et sa cloche restent à voir à l'écran. Un banc
//  n'est pas un navigateur.
//
//  Aucune donnée personnelle : noms inventés (« … Muster »).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { unterkunftEntscheidungRepository } from "../repository.js";
import { pruefungLauf, PRUEFUNG_AKTEUR } from "../pruefung.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { DROLE_LABEL } from "../../../lib/roles.js";

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
});

const PLAN = [{
  tag: "KW40", monday: "2026-09-28T00:00:00.000Z",
  blocks: [{
    titles: { 0: "Musterstadt", 1: "Musterstadt", 2: "Musterstadt", 3: "Musterstadt", 4: "Musterstadt" },
    days: { 0: { uhrzeit: "07:00-16:00" }, 1: { uhrzeit: "07:00-16:00" }, 2: { uhrzeit: "07:00-16:00" },
      3: { uhrzeit: "07:00-16:00" }, 4: { uhrzeit: "07:00-16:00" } },
    pers: [{ perDay: { 0: { gemeldet: "Anton Muster", abgerechnet: "Anton Muster" }, 1: { gemeldet: "Anton Muster", abgerechnet: "Anton Muster" },
      2: { gemeldet: "Anton Muster", abgerechnet: "Anton Muster" }, 3: { gemeldet: "Anton Muster", abgerechnet: "Anton Muster" }, 4: { gemeldet: "Anton Muster", abgerechnet: "Anton Muster" } } }],
  }],
}];
const MONDE = (weeks = PLAN) => ({
  weeks, mitarbeiter: [{ id: "m1", name: "Anton Muster", start: "90402 Nürnberg" }],
  baustellenAdr: { Musterstadt: "68159 Mannheim Hbf" }, unterkuenfte: [], zuordnungen: [],
  tankAnfragen: [], distanzMatrix: {},
  regeln: { fahrtRegel: "tankgeld", verbrauchL100: 8, preisEurL: 2 }, heute: "2026-09-28",
});

/** UN TOUR COMPLET, exactement comme le veilleur le fait : il lit la liste
 *  ENTIÈRE des candidats (retirés compris), il juge, puis il franchit les
 *  portes. C'est la jointure que ce banc éprouve. */
async function einTour(weeks = PLAN) {
  const kandidaten = await unterkunftEntscheidungRepository.kandidatenListe();
  const lauf = pruefungLauf({ ...MONDE(weeks), kandidaten });
  for (const k of lauf.anlegen) {
    try { await unterkunftEntscheidungRepository.kandidatHinzufuegen(k, PRUEFUNG_AKTEUR); }
    catch { /* la porte refuse un doublon : c'est son droit */ }
  }
  for (const e of lauf.entfernen) {
    try {
      await unterkunftEntscheidungRepository.kandidatEntfernen({
        id: e.id, grund: e.grund, akteur: PRUEFUNG_AKTEUR });
    } catch { /* déjà retiré */ }
  }
  return lauf;
}

const offene = async () => (await unterkunftEntscheidungRepository.kandidatenListe())
  .filter((k) => k && !k.entfernt);

describe("Un tour écrit vraiment dans le magasin", () => {
  it("le candidat est INSCRIT, avec sa source et son acteur automatique", async () => {
    const lauf = await einTour();
    expect(lauf.anlegen).toHaveLength(1);
    const liste = await offene();
    expect(liste).toHaveLength(1);
    expect(liste[0].mitarbeiterName).toBe("Anton Muster");
    expect(liste[0].baustelle).toBe("Musterstadt");
    expect(liste[0].von).toBe("2026-09-28");
    expect(liste[0].bis).toBe("2026-10-02");
    expect(liste[0].quelle).toBe("automatisch");
    expect(liste[0].grund.length).toBeGreaterThan(5);
    // L'acteur tracé n'est NI une personne NI un libellé de fonction.
    expect(liste[0].angelegtVon).toBe(PRUEFUNG_AKTEUR);
    const labels = Object.values(DROLE_LABEL).map((l) => l.toLowerCase());
    expect(labels).not.toContain(String(liste[0].angelegtVon).toLowerCase());
  });

  it("le Verlauf porte l'acte, sous l'acteur automatique", async () => {
    await einTour();
    const v = (await verlaufListe()).filter((x) => x.aktion === "unterkunft_kandidat_angelegt");
    expect(v).toHaveLength(1);
    expect(v[0].akteur).toBe(PRUEFUNG_AKTEUR);
  });

  it("DIX tours n'inscrivent qu'une fois", async () => {
    for (let i = 0; i < 10; i++) await einTour();
    expect(await offene()).toHaveLength(1);
    // Et le Verlauf ne porte pas dix actes : la porte a refusé les neuf autres.
    const v = (await verlaufListe()).filter((x) => x.aktion === "unterkunft_kandidat_angelegt");
    expect(v).toHaveLength(1);
  });

  it("LE PLAN SE VIDE : le tour retire SON candidat, avec son motif", async () => {
    await einTour();
    expect(await offene()).toHaveLength(1);
    const lauf = await einTour([]);
    expect(lauf.entfernen).toHaveLength(1);
    expect(await offene()).toEqual([]);
    const v = (await verlaufListe()).filter((x) => x.aktion === "unterkunft_kandidat_entfernt");
    expect(v).toHaveLength(1);
  });

  it("UN RETRAIT HUMAIN SURVIT AUX TOURS SUIVANTS — le cas qui compte le plus", async () => {
    await einTour();
    const [k] = await offene();
    // Le responsable l'écarte, avec son motif (la porte l'exige).
    await unterkunftEntscheidungRepository.kandidatEntfernen({
      id: k.id, grund: "Er fährt mit Berta mit", akteur: "Anna Muster" });
    expect(await offene()).toEqual([]);
    // Et trois tours plus tard, il n'est pas revenu.
    for (let i = 0; i < 3; i++) await einTour();
    expect(await offene(), "le réinscrire obligerait l'homme à l'écarter chaque jour")
      .toEqual([]);
    // Le retrait humain garde SON nom, et le tour ne l'a pas réécrit.
    const tous = await unterkunftEntscheidungRepository.kandidatenListe();
    expect(tous).toHaveLength(1);
    expect(tous[0].entferntVon).toBe("Anna Muster");
    expect(tous[0].entferntGrund).toBe("Er fährt mit Berta mit");
  });

  it("UN CANDIDAT POSÉ À LA MAIN N'EST JAMAIS EFFACÉ par un tour", async () => {
    await unterkunftEntscheidungRepository.kandidatHinzufuegen({
      mitarbeiterName: "Berta Muster", baustelle: "Andere Musterstadt",
      von: "2026-10-05", bis: "2026-10-07", grund: "Chefin hat es gesagt",
    }, "Anna Muster");
    for (let i = 0; i < 3; i++) await einTour([]);
    const liste = await offene();
    expect(liste.map((x) => x.mitarbeiterName)).toContain("Berta Muster");
    const berta = liste.find((x) => x.mitarbeiterName === "Berta Muster");
    expect(berta.quelle, "la source par défaut protège le travail d'une main").toBe("hand");
    expect(berta.angelegtVon).toBe("Anna Muster");
  });

  it("UN TOUR QUI N'A RIEN LU N'EFFACE RIEN dans le magasin", async () => {
    await einTour();
    expect(await offene()).toHaveLength(1);
    // Plan non lu : la couche pure sort avant de rien décider, donc aucune
    // porte n'est franchie. Un hoquet de lecture ne vide pas la liste.
    const kandidaten = await unterkunftEntscheidungRepository.kandidatenListe();
    const lauf = pruefungLauf({ ...MONDE(), weeks: null, kandidaten });
    expect(lauf.grund).toBe("nicht gelesen");
    expect(lauf.entfernen).toEqual([]);
    expect(await offene()).toHaveLength(1);
  });
});
