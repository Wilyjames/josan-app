// ============================================================
//  R22 · BATTERIE V10 DU LIEU « DATENCENTER ET STAMMDATEN », JOUÉE EN MACHINE
//  LE 03.09.2026. Un bloc `describe` par rubrique, chacun par les PORTES
//  RÉELLES du module (logique pure + repository sur le magasin en mémoire),
//  jamais par une re-implémentation du banc.
//
//  A1 les droits du lieu · A3 le cycle de vie · A4 les déclencheurs
//  A5 les bords · A7 la panne · A10 orphelins et cascades · A12 le temps
//  A13 la trace · A14 le poids · A15 les clauses du Wortlaut
//  T-concurrence · T-intégrité · T-panne · T-répétition · T-frontières
//
//  (A2/A6/A11 sont joués à part : agenten-axe-r22-a11-identitaet-des-geldes.)
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { datencenterRepository } from "../repository.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import {
  sammleDokumente, filtereDokumente, sortiereDokumente, wendeOverlayAn,
  kategorienFuer, katMeta, bearbBilanz, datencenterBadge, zaehleNachKategorie,
  kategorieReihenfolge, KATEGORIEN, ALLES_ROLLEN,
} from "../logic.js";
import { mitarbeiterEntfernen, verwaisteLohnsaetze } from "../../../lib/stammdaten.js";

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
});

/** L'homme d'épreuve — un P-* comme le dossier l'exige, jamais un vrai. */
const HANS = { id: "p-hans", name: "Hans Müller" };

const personalakte = (extra = {}) => ({
  mitarbeiter: [HANS],
  verwaltung: { dokumentTypen: [{ id: "t1", name: "G25" }], maDokumente: [
    { id: "m1", mitarbeiterId: HANS.id, typId: "t1", dateiId: "f1",
      fname: "G25.pdf", ausgestelltAm: "2026-01-10", ablaufAm: "2027-01-10" },
  ] },
  qualis: [{ id: "q1", maId: HANS.id, fileId: "f2", name: "Sehtest G25",
    von: "Disposition", ablauf: "2027-03-01" }],
  ...extra,
});

// ------------------------------------------------------------
describe("R22 · A1 — LES DROITS DU LIEU", () => {
  it("un profil au droit de regard global voit les onze catégories", () => {
    // 27.10.2026 — Inhaber-QCM « € je Person nur master / chefin / lohn » :
    // le regard global du Teamleiter ne couvre plus les Lohnabrechnungen.
    for (const r of ALLES_ROLLEN) {
      expect(kategorienFuer(r)).toHaveLength(r === "teamleiter" ? KATEGORIEN.length - 1 : KATEGORIEN.length);
    }
    expect(kategorienFuer("teamleiter")).not.toContain("lohn");
  });

  it("la santé et la paie ne s'ouvrent JAMAIS à qui n'a pas de domaine — profil vide, absent, inventé", () => {
    // Q39 : la valeur par défaut du hook et de la vue est `drole = ""`. C'est
    // elle qui ouvrait tout avant la réparation du 02.09.
    for (const drole of ["", undefined, null, "material", "statistiker", "erfunden"]) {
      const k = kategorienFuer(drole);
      expect(k).not.toContain("au");
      expect(k).not.toContain("ma_dokument");
      expect(k).not.toContain("lohn");
      expect(k).toContain("ln"); // et l'écran n'est pas vide pour autant
    }
  });

  it("le routage nommé tient : la Verwaltung a les pièces du personnel, pas les Tankbelege", () => {
    expect(kategorienFuer("verwaltung")).toEqual(["ma_dokument", "au"]);
    expect(kategorienFuer("kraftstoff")).toEqual(["tankbeleg", "anfrage"]);
  });

  it("le filtre de domaine s'applique AUSSI au badge — un profil sans droit ne compte pas ce qu'il ne voit pas", () => {
    const dok = wendeOverlayAn(sammleDokumente(personalakte()), {});
    expect(dok.length).toBeGreaterThan(0);
    expect(datencenterBadge(dok, "verwaltung")).toBe(dok.length);
    expect(datencenterBadge(dok, "material")).toBe(0);
    expect(datencenterBadge(dok, "")).toBe(0);
  });
});

// ------------------------------------------------------------
describe("R22 · A3 — LE CYCLE DE VIE D'UNE PIÈCE DU CENTRE", () => {
  it("posée · renommée · re-classée · à la corbeille · restaurée · remise à zéro — et rien n'est détruit", async () => {
    const roh = sammleDokumente(personalakte());
    const id = roh[0].id;
    const nach = async () => (await datencenterRepository.einstellungen()).dokumente || {};

    await datencenterRepository.dokumentSetzen(id, { name: "G25 Hans" }, "Anna");
    expect((await nach())[id].name).toBe("G25 Hans");

    await datencenterRepository.dokumentSetzen(id, { kategorie: "sonstiges" }, "Anna");
    let sicht = wendeOverlayAn(roh, await nach());
    expect(sicht[0].kategorie).toBe("sonstiges");
    expect(sicht[0].bearbeitet).toBe(true);

    await datencenterRepository.dokumentSetzen(id, { geloescht: true }, "Anna");
    // La pièce retirée quitte la vue ; sa voisine (le Nachweis) reste.
    expect(wendeOverlayAn(roh, await nach()).map((d) => d.id)).toEqual(["quali:q1"]);
    // Rien n'est détruit : la corbeille rend exactement la pièce retirée.
    const korb = wendeOverlayAn(roh, await nach(), { papierkorb: true });
    expect(korb).toHaveLength(1);
    expect(korb[0].name).toBe("G25 Hans");

    await datencenterRepository.dokumentSetzen(id, { geloescht: false }, "Anna");
    sicht = wendeOverlayAn(roh, await nach());
    expect(sicht).toHaveLength(2);

    // Remise à zéro : l'entrée fantôme est nettoyée, la pièce d'origine revient.
    await datencenterRepository.dokumentSetzen(id, { name: "", kategorie: "", geloescht: false }, "Anna");
    expect((await nach())[id]).toBeUndefined();
    expect(wendeOverlayAn(roh, await nach())[0].name).toBe("G25.pdf");
  });
});

// ------------------------------------------------------------
describe("R22 · A4/A13 — LES DÉCLENCHEURS ET LA TRACE (l.12, n°158)", () => {
  it("chacun des cinq gestes de la couche document écrit SA ligne, et la ligne NOMME la pièce (n°129)", async () => {
    const roh = sammleDokumente(personalakte());
    const id = roh[0].id;
    await datencenterRepository.dokumentSetzen(id, { name: "G25 Hans" }, "Anna");
    await datencenterRepository.dokumentSetzen(id, { kategorie: "sonstiges" }, "Anna");
    await datencenterRepository.dokumentSetzen(id, { geloescht: true }, "Anna");
    await datencenterRepository.dokumentSetzen(id, { geloescht: false }, "Anna");
    await datencenterRepository.dokumentSetzen(id, { name: "", kategorie: "", geloescht: false }, "Anna");

    const log = await verlaufListe("datencenter");
    expect(log.map((e) => e.aktion).sort()).toEqual([
      "dokument_geaendert", "dokument_in_papierkorb", "dokument_wiederhergestellt",
      "dokument_zugeordnet", "dokument_zuruecksetzung",
    ]);
    // Cinq gestes → cinq lignes : le n°158 mot pour mot, sur cette porte.
    expect(log).toHaveLength(5);
    for (const e of log) {
      expect(e.akteur).toBe("Anna");          // n°159 : la colonne « qui »
      expect(e.ref).toBe(id);                 // n°129 : elle nomme SON objet
      expect(e.details && e.details.id).toBe(id);
    }
    // Et elle dit le AVANT et le APRÈS, pas seulement « ça a changé ».
    const um = log.find((e) => e.aktion === "dokument_geaendert");
    expect(um.vorher).toContain("G25 Hans");
    expect(um.nachher).toContain("sonstiges");
  });

  it("le TRI ne déclenche rien — une préférence d'affichage n'est pas une décision", async () => {
    await datencenterRepository.einstellungenSpeichern({ sortFeld: "name" });
    await datencenterRepository.einstellungenSpeichern({ kategorien: ["ln"] });
    expect(await verlaufListe("datencenter")).toHaveLength(0);
  });

  it("un geste qui ne change RIEN n'écrit rien (Q20) — le journal ne se noie pas", async () => {
    const id = sammleDokumente(personalakte())[0].id;
    await datencenterRepository.dokumentSetzen(id, { name: "A" }, "Anna");
    await datencenterRepository.dokumentSetzen(id, { name: "A" }, "Anna");
    await datencenterRepository.dokumentSetzen(id, { name: "A" }, "Bernd");
    expect(await verlaufListe("datencenter")).toHaveLength(1);
  });
});

// ------------------------------------------------------------
describe("R22 · A5 — LES BORDS ET L'IDENTITÉ (Wortlaut 169, étalons n°319/n°321)", () => {
  const suche = (dok, q) => filtereDokumente(dok, { suche: q });

  it("« HANS MÜLLER », « hans müller » et « Hans Müller » ramènent la même pièce", () => {
    const dok = sammleDokumente(personalakte());
    for (const q of ["Hans Müller", "hans müller", "HANS MÜLLER", "müller", "MÜLL"]) {
      expect(suche(dok, q).length).toBeGreaterThan(0);
    }
  });

  it("un espace en trop dans la recherche n'efface pas l'homme (n°319)", () => {
    const dok = sammleDokumente(personalakte());
    expect(suche(dok, "  Hans Müller  ").length).toBeGreaterThan(0);
  });

  it("deux hommes distincts le RESTENT — le nom voisin ne ramène pas l'autre", () => {
    const dok = sammleDokumente({
      mitarbeiter: [HANS, { id: "p-hansi", name: "Hansi Müller" }],
      verwaltung: { maDokumente: [
        { id: "m1", mitarbeiterId: "p-hans", dateiId: "f1", fname: "A.pdf" },
        { id: "m2", mitarbeiterId: "p-hansi", dateiId: "f2", fname: "B.pdf" },
      ] },
    });
    expect(suche(dok, "Hansi").map((d) => d.name)).toEqual(["B.pdf"]);
  });

  it("la fiche vide, le nom absent, le domaine absent : rien n'explose, rien n'est inventé", () => {
    expect(sammleDokumente({})).toEqual([]);
    expect(sammleDokumente()).toEqual([]);
    // Les Stammdaten illisibles : la clé nue reste le repli, jamais « — ».
    const [d] = sammleDokumente({ verwaltung: { maDokumente: [
      { id: "m1", mitarbeiterId: "p-hans", dateiId: "f1", fname: "A.pdf" }] } });
    expect(d.bezug).toBe("p-hans");
    expect(bearbBilanz(null)).toMatchObject({ gesamt: 0, offen: 0 });
    expect(zaehleNachKategorie(null)).toEqual({});
  });

  it("le nom le plus long ne tronque ni ne casse la recherche", () => {
    const lang = "Ü".repeat(400);
    const dok = sammleDokumente({ mitarbeiter: [{ id: "p-l", name: lang }],
      verwaltung: { maDokumente: [{ id: "m1", mitarbeiterId: "p-l", dateiId: "f", fname: "X.pdf" }] } });
    expect(dok[0].bezug).toBe(lang);
    expect(suche(dok, lang.slice(0, 300))).toHaveLength(1);
  });

  it("A15/entrée 131 — une classe inventée ne casse rien, elle ne fait rien", () => {
    expect(katMeta("erfunden").id).toBe("sonstiges");
    expect(kategorieReihenfolge(["erfunden", "ln"])[0]).toBe("ln");
    const [d] = sammleDokumente({ mitarbeiter: [HANS], verwaltung: { maDokumente: [
      { id: "m1", mitarbeiterId: HANS.id, dateiId: "f", fname: "X.pdf" }] } });
    expect(bearbBilanz([{ ...d, bearbStatus: "erfunden" }]).gesamt).toBe(1);
  });
});

// ------------------------------------------------------------
describe("R22 · A10/T-intégrité — LA CASCADE DU RETRAIT (étalon n°168)", () => {
  it("les DEUX tables des pièces du personnel quittent le centre quand l'homme part", () => {
    const avant = sammleDokumente(personalakte());
    expect(avant.map((d) => d.id).sort()).toEqual(["md:m1", "quali:q1"]);

    // Ce que la cascade écrit chez la Verwaltung : `deletedAt` des deux côtés.
    const apres = sammleDokumente({
      mitarbeiter: [],
      verwaltung: { maDokumente: [{ id: "m1", mitarbeiterId: HANS.id, dateiId: "f1",
        fname: "G25.pdf", deletedAt: "2026-09-03T10:00:00.000Z" }] },
      qualis: [{ id: "q1", maId: HANS.id, fileId: "f2", name: "Sehtest G25",
        deletedAt: "2026-09-03T10:00:00.000Z" }],
    });
    expect(apres).toEqual([]);
  });

  it("tant qu'une pièce d'un homme retiré reste là, elle NOMME son porteur — jamais une clé muette", () => {
    // L'annuaire ne le nomme plus (il est parti des Stammdaten) : la pièce
    // retombe sur la clé, mais `herkunft` porte toujours le maId — l'écran
    // d'origine sait donc de qui il parle. « Invisible là où on l'effacerait »
    // n'est plus vrai.
    const dok = sammleDokumente({ mitarbeiter: [], qualis: [
      { id: "q1", maId: HANS.id, fileId: "f2", name: "Sehtest G25", von: "Disposition" }] });
    expect(dok[0].bezug).toBe("Sehtest G25");
    expect(dok[0].herkunft.maId).toBe(HANS.id);
  });

  it("A11 · le retrait emporte le salaire, et l'orphelin d'AVANT reste nommable", () => {
    const sd = { mitarbeiter: [HANS, { id: "p-b", name: "B" }],
      loehne: { "p-hans": { std: 18.5 }, "p-b": { std: 20 }, "p-weg": { std: 18 } } };
    expect(verwaisteLohnsaetze(sd)).toEqual(["p-weg"]);
    const nach = mitarbeiterEntfernen(sd, 0);
    expect(nach.mitarbeiter.map((m) => m.id)).toEqual(["p-b"]);
    expect(nach.loehne["p-hans"]).toBeUndefined();   // n°168 : l'argent part avec
    expect(sd.loehne["p-hans"]).toBeDefined();       // l'entrée n'est jamais mutée
    // Et l'orphelin d'avant est toujours là — la fonction le DIT (D4).
    expect(verwaisteLohnsaetze(nach)).toEqual(["p-weg"]);
  });
});

// ------------------------------------------------------------
describe("R22 · A12 — LE TEMPS", () => {
  const q = (id, ablauf) => ({ id, maId: HANS.id, fileId: "f" + id, name: "Schein " + id, ablauf });

  it("un Nachweis a une date, et le tri par défaut ne le range plus derrière une pièce de 2024", () => {
    const dok = sammleDokumente({ mitarbeiter: [HANS], qualis: [q("q1", "2027-03-01")],
      lohn: [{ id: "l1", fileId: "fl", monat: "2024-01", ts: "2024-01-31T00:00:00.000Z" }] });
    const [erst] = sortiereDokumente(dok, { feld: "datum", richtung: "desc" });
    expect(erst.id).toBe("quali:q1");
    expect(erst.datum).not.toBeNull();
  });

  it("la date de validité est un JOUR, jamais un instant reparsé — pas de dérive de fuseau", () => {
    const [d] = sammleDokumente({ mitarbeiter: [HANS], qualis: [q("q1", "2027-03-01")] });
    expect(d.gueltigBis).toBe("2027-03-01");
    // Une saisie vide ne périme rien : on n'invente aucune échéance.
    const [v] = sammleDokumente({ mitarbeiter: [HANS], qualis: [q("q2", "")] });
    expect(v.gueltigBis).toBeNull();
  });

  it("le tri est STABLE : à champ égal, la date décroissante départage toujours pareil", () => {
    const dok = sammleDokumente({ mitarbeiter: [HANS], verwaltung: { maDokumente: [
      { id: "a", mitarbeiterId: HANS.id, dateiId: "1", fname: "Z.pdf", createdAt: "2026-01-01" },
      { id: "b", mitarbeiterId: HANS.id, dateiId: "2", fname: "Z.pdf", createdAt: "2026-05-01" },
    ] } });
    const einmal = sortiereDokumente(dok, { feld: "name" }).map((d) => d.id);
    const nochmal = sortiereDokumente([...dok].reverse(), { feld: "name" }).map((d) => d.id);
    expect(einmal).toEqual(nochmal);
  });
});

// ------------------------------------------------------------
describe("R22 · A14 — LE POIDS (soixante-neuf fiches, des années de pièces)", () => {
  const gross = () => {
    const mitarbeiter = Array.from({ length: 69 }, (_, i) => ({ id: "p" + i, name: "Mann " + i }));
    const maDokumente = [];
    for (let i = 0; i < 69; i++) {
      for (let j = 0; j < 30; j++) {
        maDokumente.push({ id: `d${i}-${j}`, mitarbeiterId: "p" + i, dateiId: `f${i}-${j}`,
          fname: `Schein ${j}.pdf`, createdAt: `2024-0${(j % 9) + 1}-01` });
      }
    }
    return { mitarbeiter, verwaltung: { maDokumente } };
  };

  it("2070 pièces : le centre agrège, cherche et trie — et la recherche répond juste", () => {
    const t0 = Date.now();
    const dok = sammleDokumente(gross());
    expect(dok).toHaveLength(2070);
    // Chercher UN homme parmi soixante-neuf : ni le voisin, ni le préfixe.
    expect(filtereDokumente(dok, { suche: "Mann 7" })).toHaveLength(30);
    expect(filtereDokumente(dok, { suche: "mann 68" })).toHaveLength(30);
    expect(sortiereDokumente(dok, { feld: "bezug" })).toHaveLength(2070);
    expect(datencenterBadge(wendeOverlayAn(dok, {}), "verwaltung")).toBe(2070);
    expect(Date.now() - t0).toBeLessThan(4000);
  });
});

// ------------------------------------------------------------
describe("R22 · T-concurrence, T-panne, T-répétition", () => {
  it("T-concurrence · cinq classements lancés ENSEMBLE se retrouvent tous les cinq", async () => {
    const roh = sammleDokumente(personalakte());
    const ids = ["a", "b", "c", "d", "e"];
    await Promise.all(ids.map((x) => datencenterRepository.dokumentSetzen("md:" + x, { name: "N" + x }, "Anna")));
    const e = await datencenterRepository.einstellungen();
    expect(Object.keys(e.dokumente).sort()).toEqual(ids.map((x) => "md:" + x));
    // Et cinq actes → cinq lignes, aucune perdue dans la course.
    expect(await verlaufListe("datencenter")).toHaveLength(5);
    expect(roh.length).toBeGreaterThan(0);
  });

  it("T-concurrence · deux retraits SIMULTANÉS de la même pièce ne laissent qu'un état, et il est cohérent", async () => {
    const id = sammleDokumente(personalakte())[0].id;
    await Promise.all([
      datencenterRepository.dokumentSetzen(id, { geloescht: true }, "Anna"),
      datencenterRepository.dokumentSetzen(id, { geloescht: true }, "Bernd"),
    ]);
    const e = await datencenterRepository.einstellungen();
    expect(e.dokumente[id].geloescht).toBe(true);
    // Q20 : le second n'a rien changé, il n'écrit donc pas une deuxième ligne.
    const log = await verlaufListe("datencenter");
    expect(log.filter((x) => x.aktion === "dokument_in_papierkorb")).toHaveLength(1);
  });

  it("T-panne · une source illisible ne vide pas le centre — les autres pièces restent", () => {
    // `quellen()` isole chaque lecture (`.catch`) : un domaine muet rend zéro
    // document, jamais une exception. On rejoue la forme qu'il produit alors.
    const dok = sammleDokumente({ ...personalakte(), fuhrpark: null, lohn: null,
      antraege: null, fotos: null, rechnungZuordnung: null });
    expect(dok.map((d) => d.id).sort()).toEqual(["md:m1", "quali:q1"]);
  });

  it("T-panne · une pièce à moitié écrite n'entre pas au centre (ni fichier ni nom)", () => {
    expect(sammleDokumente({ mitarbeiter: [HANS], verwaltung: { maDokumente: [
      { id: "halb", mitarbeiterId: HANS.id }] } })).toEqual([]);
    expect(sammleDokumente({ qualis: [{ id: "halb", maId: HANS.id }] })).toEqual([]);
  });

  it("T-répétition · le même classement répété n'écrit qu'une fois et ne double aucune pièce", async () => {
    const roh = sammleDokumente(personalakte());
    const id = roh[0].id;
    for (let i = 0; i < 5; i++) await datencenterRepository.dokumentSetzen(id, { kategorie: "sonstiges" }, "Anna");
    expect(await verlaufListe("datencenter")).toHaveLength(1);
    expect(wendeOverlayAn(roh, (await datencenterRepository.einstellungen()).dokumente)).toHaveLength(2);
  });
});

// ------------------------------------------------------------
describe("R22 · T-frontières — ce que le centre prend chez le voisin, il le prend EN LECTURE", () => {
  it("la couche document n'écrit QUE state:datencenter — aucune donnée métier ne bouge", async () => {
    MEM["state:verwaltung"] = { maDokumente: [{ id: "m1", mitarbeiterId: HANS.id, dateiId: "f1", fname: "G25.pdf" }] };
    MEM["state:qualis"] = [{ id: "q1", maId: HANS.id, fileId: "f2", name: "Sehtest G25" }];
    const vorher = JSON.stringify({ v: MEM["state:verwaltung"], q: MEM["state:qualis"] });
    await datencenterRepository.dokumentSetzen("md:m1", { name: "autre", geloescht: true }, "Anna");
    expect(JSON.stringify({ v: MEM["state:verwaltung"], q: MEM["state:qualis"] })).toBe(vorher);
    expect(MEM["state:datencenter"].dokumente["md:m1"].geloescht).toBe(true);
  });

  it("frontière R1 (la paie) : le centre porte la fiche de paie comme une PIÈCE, jamais un montant à lui", () => {
    const [d] = sammleDokumente({ lohn: [{ id: "l1", fileId: "f", monat: "2026-08",
      name: "Hans Müller", ts: "2026-09-01T00:00:00.000Z" }] });
    expect(d.kategorie).toBe("lohn");
    expect(d.betragCt).toBe(0);       // le centime de la fiche appartient à R1
    expect(d.bezug).toBe("2026-08");
    expect(d.wer).toBe("Hans Müller");
  });
});
