// ============================================================
//  RONDE 7 · CONSTRUCTION — « L'AUSHANG SE CORRIGE, ET ON NOMME CEUX QUI
//  N'ONT PAS SIGNÉ ».
//
//  TROIS POINTS DES DEUX AUDITS :
//
//   ① ENTSCHEIDUNGEN-OHNE-RUECKWEG l.246 — `anschlaegeRepository` n'avait
//     AUCUNE porte de modification : « le champ saisi non corrigeable le plus
//     net du dépôt ». Le seul remède était ✕ puis republier — c'est-à-dire
//     abandonner les accusés de lecture déjà donnés (`loeschen` les laisse
//     debout, doctrine du 02.09) et les redemander à toute la maison pour une
//     faute de date.
//
//   ② l.249 — `alsGelesen` est idempotent et n'a AUCUN inverse : une
//     signature « gelesen und verstanden » posée par un doigt qui glisse
//     restait pour toujours. Une preuve fausse est pire qu'une preuve absente.
//
//   ③ SZENARIEN-100 S62 / l.113 — `lesungenBilanz` ne rend que des NOMBRES :
//     l'écran affiche « 2/6 » et personne ne peut agir sur un ratio.
//
//  Les portes sont jouées sur le magasin en mémoire (MEM/DEMO), le journal
//  est relu par `verlaufListe`, et l'écran est rendu par react-dom/server.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { anschlaegeRepository, LESUNGEN_KEY } from "../repository.js";
import { offeneLeser } from "../logic.js";
import SchwarzesBrett from "../components/SchwarzesBrett.jsx";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false);
  setVerlaufAkteur({ name: "Chefin", rolle: "chefin" });
});

const eintraege = async (aktion) =>
  (await verlaufListe("anschlaege")).filter((e) => e.aktion === aktion);

async function aushangMitUnterschriften() {
  const r = await anschlaegeRepository.erstellen({
    titel: "Betriebsversammlung am Freitag", text: "15:00 Uhr im Lager",
    zielgruppe: "alle", von: "Chefin", vonRolle: "chefin",
  });
  const id = r.anschlag.id;
  await anschlaegeRepository.alsGelesen({ id, leserId: "dorian-hellmann" });
  await anschlaegeRepository.alsGelesen({ id, leserId: "erika-b" });
  return id;
}

// ------------------------------------------------------------
//  ① LA CORRECTION QUI GARDE LES SIGNATURES
// ------------------------------------------------------------
describe("ANSCHLÄGE · R7 ① — aendern garde les signatures", () => {
  it("MESURE DU TORT : republier voulait dire un NOUVEL id, donc zéro signature", async () => {
    const id = await aushangMitUnterschriften();
    const les = await sGet(LESUNGEN_KEY, {});
    expect(Object.keys(les[id]).length).toBe(2);
    // Le seul chemin d'avant : supprimer puis recréer. Le nouvel Aushang
    // porte un AUTRE id — les deux signatures ne le désignent plus.
    await anschlaegeRepository.loeschen({ id, von: "Chefin", grund: "Aushang ist veraltet" });
    const neu = await anschlaegeRepository.erstellen({ titel: "Betriebsversammlung am Samstag", von: "Chefin" });
    const les2 = await sGet(LESUNGEN_KEY, {});
    expect(Object.keys(les2[neu.anschlag.id] || {}).length,
      "voilà ce que coûtait une faute de date : deux accusés à refaire").toBe(0);
  });

  it("LA PORTE corrige le titre et NE TOUCHE PAS aux accusés", async () => {
    const id = await aushangMitUnterschriften();
    const r = await anschlaegeRepository.aendern({
      id, titel: "Betriebsversammlung am Samstag", text: "15:00 Uhr im Lager",
      von: "Chefin", vonRolle: "chefin", grund: "Falscher Wochentag",
    });
    expect(r.anschlag.titel).toBe("Betriebsversammlung am Samstag");
    expect(r.anschlag.id, "l'id ne bouge pas — c'est lui qui porte les signatures").toBe(id);
    const les = await sGet(LESUNGEN_KEY, {});
    expect(Object.keys(les[id]).length).toBe(2);
    // …et l'annonce DIT qu'elle a changé : personne ne croira avoir signé
    // le texte d'après.
    expect(r.anschlag.geaendertAm).toBeTruthy();
    expect(r.anschlag.geaendertVon).toBe("Chefin");
    expect(r.anschlag.geaendertGrund).toBe("Falscher Wochentag");
  });

  it("LA TRACE porte l'avant → l'après, le motif, et le nombre de signatures gardées", async () => {
    const id = await aushangMitUnterschriften();
    await anschlaegeRepository.aendern({ id, titel: "Betriebsversammlung am Samstag",
      von: "Chefin", vonRolle: "chefin", grund: "Falscher Wochentag" });
    const [e] = await eintraege("anschlag_geaendert");
    expect(e.ref).toBe(id);
    expect(e.vorher).toBe("Betriebsversammlung am Freitag");
    expect(e.nachher).toBe("Betriebsversammlung am Samstag");
    expect(e.grund).toBe("Falscher Wochentag");
    expect(e.rolle).toBe("chefin");
    expect(e.details.unterschriften).toBe(2);
    expect(e.details.signaturenBehalten).toBe(true);
  });

  it("LE MOTIF EST PFLICHT — et un refus n'écrit rien", async () => {
    const id = await aushangMitUnterschriften();
    await expect(anschlaegeRepository.aendern({ id, titel: "X", grund: "  " }))
      .rejects.toThrow(/Begründung/);
    const store = await anschlaegeRepository.list();
    expect(store.items[0].titel, "un refus ne change rien").toBe("Betriebsversammlung am Freitag");
    expect((await eintraege("anschlag_geaendert")).length).toBe(0);
  });

  it("ON NE VIDE PAS UN AUSHANG PAR LA PORTE DE CORRECTION", async () => {
    const id = await aushangMitUnterschriften();
    await expect(anschlaegeRepository.aendern({ id, titel: "", text: "", grund: "leer" }))
      .rejects.toThrow(/Titel oder Text/);
  });

  it("UN AUSHANG QUI N'EXISTE PAS SE REFUSE, il ne se crée pas en douce", async () => {
    await expect(anschlaegeRepository.aendern({ id: "gibtsnicht", titel: "X", grund: "y" }))
      .rejects.toThrow(/nicht gefunden/);
  });
});

// ------------------------------------------------------------
//  ② LA SIGNATURE POSÉE PAR ERREUR SE RETIRE
// ------------------------------------------------------------
describe("ANSCHLÄGE · R7 ② — lesungZuruecknehmen", () => {
  it("MESURE DU TORT : `alsGelesen` est idempotent et n'avait pas d'inverse", async () => {
    const id = await aushangMitUnterschriften();
    // Rejouer ne défait rien : la signature reste, quelle que soit l'intention.
    await anschlaegeRepository.alsGelesen({ id, leserId: "dorian-hellmann" });
    const les = await sGet(LESUNGEN_KEY, {});
    expect(les[id]["dorian-hellmann"]).toBeTruthy();
  });

  it("LA PORTE retire LA signature nommée, et elle seule", async () => {
    const id = await aushangMitUnterschriften();
    await anschlaegeRepository.lesungZuruecknehmen({ id, leserId: "dorian-hellmann",
      grund: "Versehentlich getippt", von: "Dorian Hellmann", vonRolle: "mitarbeiter" });
    const les = await sGet(LESUNGEN_KEY, {});
    expect(les[id]["dorian-hellmann"]).toBeUndefined();
    expect(les[id]["erika-b"], "la signature du voisin ne bouge pas").toBeTruthy();
  });

  it("CE QUE LE SIDECAR PERD, LE JOURNAL LE TIENT (date effacée comprise)", async () => {
    const id = await aushangMitUnterschriften();
    const les0 = await sGet(LESUNGEN_KEY, {});
    const wann = les0[id]["dorian-hellmann"];
    await anschlaegeRepository.lesungZuruecknehmen({ id, leserId: "dorian-hellmann",
      grund: "Versehentlich getippt", von: "Dorian Hellmann", vonRolle: "mitarbeiter" });
    const [e] = await eintraege("lesung_zurueckgenommen");
    expect(e.ref).toBe(id);
    expect(e.vorher, "la date signée survit au retrait").toBe(wann);
    expect(e.nachher).toBe(null);
    expect(e.grund).toBe("Versehentlich getippt");
    expect(e.details.leserId).toBe("dorian-hellmann");
    expect(e.details.verbleibendeUnterschriften).toBe(1);
  });

  it("MOTIF PFLICHT, et on ne retire pas une signature qui n'existe pas", async () => {
    const id = await aushangMitUnterschriften();
    await expect(anschlaegeRepository.lesungZuruecknehmen({ id, leserId: "dorian-hellmann", grund: " " }))
      .rejects.toThrow(/Begründung/);
    await expect(anschlaegeRepository.lesungZuruecknehmen({ id, leserId: "niemand", grund: "x" }))
      .rejects.toThrow(/keine Lesebestätigung/);
    const les = await sGet(LESUNGEN_KEY, {});
    expect(Object.keys(les[id]).length, "deux refus, deux signatures intactes").toBe(2);
  });
});

// ------------------------------------------------------------
//  ③ ON NOMME CEUX QUI N'ONT PAS SIGNÉ
// ------------------------------------------------------------
describe("ANSCHLÄGE · R7 ③ — offeneLeser nomme, le ratio comptait", () => {
  const quellen = { mitarbeiter: [
    { id: "dorian-hellmann", name: "Dorian Hellmann" },
    { id: "erika-b", name: "Erika B" },
    { id: "ahmet-y", name: "Ahmet Y" },
  ], droles: ["master"] };

  // ============================================================
  //  05.09.2026, S62 — CES DEUX BANCS SE RESSERRENT (ils ne se désarment pas).
  //  ENTSCHEIDUNGEN-26-2026-09-05.md, dernière ligne : « S62 — “Erinnern” vers
  //  le bureau : une signature de bureau se range sous `d:<slug>`, pas
  //  `ma:<id>` ». Ils épinglaient « aucune Disposition dans cette liste » — et
  //  c'était précisément le tort : un avis `zielgruppe: alle` VISE le profil de
  //  bureau, il le compte au dénominateur, et il ne le relançait jamais.
  //  L'exigence du n°54 n'est pas retirée, elle est DITE EN ENTIER : les deux
  //  populations sont nommées, chacune avec son adresse et sa nature, et elles
  //  ne se confondent toujours pas (`lesungenBilanz` garde ses deux colonnes).
  // ============================================================
  it("LES NOMS, PAS LE NOMBRE — et dans le même ensemble que le dénominateur", async () => {
    const id = await aushangMitUnterschriften();
    const a = (await anschlaegeRepository.list()).items.find((x) => x.id === id);
    const les = await sGet(LESUNGEN_KEY, {});
    const offen = offeneLeser(a, les, quellen);
    expect(offen.map((p) => p.name), "l'ouvrier qui n'a pas signé, PUIS le bureau visé")
      .toEqual(["Ahmet Y", "Administrator"]);
    expect(offen.map((p) => p.an), "chacun à l'adresse où sa cloche peut arriver")
      .toEqual(["ma:ahmet-y", "dispo:master"]);
    expect(offen.map((p) => p.art), "les deux populations restent distinctes")
      .toEqual(["ma", "dispo"]);
  });

  it("PERSONNE NE MANQUE : la liste est vide, pas « inconnue »", async () => {
    const id = await aushangMitUnterschriften();
    await anschlaegeRepository.alsGelesen({ id, leserId: "ahmet-y" });
    const a = (await anschlaegeRepository.list()).items.find((x) => x.id === id);
    // Les trois ouvriers ont signé ; le profil de bureau visé, PAS ENCORE.
    expect(offeneLeser(a, await sGet(LESUNGEN_KEY, {}), quellen).map((p) => p.an))
      .toEqual(["dispo:master"]);
    // Sa signature se range sous `d:<prénom>` (App.jsx) : l'annuaire dit à quel
    // rôle cette clé appartient, et la liste se vide enfin — vraiment.
    await anschlaegeRepository.alsGelesen({ id, leserId: "d:proprietaire" });
    const mitAnnuaire = { ...quellen,
      dispoProfile: { "w@josan.de": { email: "w@josan.de", drole: "master", name: "le propriétaire" } } };
    expect(offeneLeser(a, await sGet(LESUNGEN_KEY, {}), mitAnnuaire)).toEqual([]);
  });

  it("UN AVIS CIBLÉ ne réclame qu'à ceux qu'il vise", async () => {
    const r = await anschlaegeRepository.erstellen({ titel: "Nur Sakras", zielgruppe: ["sakra"], von: "Chefin" });
    const offen = offeneLeser(r.anschlag, {}, { ...quellen,
      istSakra: (m) => m.id === "ahmet-y" });
    expect(offen.map((p) => p.id)).toEqual(["ahmet-y"]);
  });
});

// ------------------------------------------------------------
//  LE RENDU — les boutons existent POUR CELUI QUI GÈRE, et pour lui seul.
// ------------------------------------------------------------
vi.mock("../hooks.js", () => ({
  useAnschlaege: () => ({
    laedt: false,
    liste: [{ id: "a1", titel: "Betriebsversammlung", text: "15:00", von: "Chefin",
      zielgruppe: "alle", ts: "2026-09-04T06:00:00Z" }],
    lesungen: {}, ungelesen: 0, leserId: "dorian-hellmann",
    hatGelesen: () => false,
    bilanz: () => ({ gelesen: 2, gesamt: 6, dispo: 0, alle: 2 }),
    offeneLeser: () => [{ id: "ahmet-y", name: "Ahmet Y" }, { id: "erika-b", name: "Erika B" }],
    erstellen: async () => {}, loeschen: async () => {}, alsGelesen: async () => {},
    aendern: async () => {}, lesungZuruecknehmen: async () => {}, erinnern: async () => {},
  }),
}));

describe("ANSCHLÄGE · R7 — le rendu de SchwarzesBrett", () => {
  it("SANS LE DROIT DE GÉRER : ni ✎, ni 🔔, ni liste de noms", () => {
    const html = renderToStaticMarkup(<SchwarzesBrett leser={{ id: "x" }} darfVerwalten={false} />);
    expect(html).not.toContain("an-offene");
    expect(html).not.toContain("Erinnern");
    expect(html, "un lecteur ne corrige pas l'avis de la direction").not.toContain("✎");
  });

  it("AVEC LE DROIT : ✎ corriger, le compte NOMMÉ, et le rappel", () => {
    const html = renderToStaticMarkup(<SchwarzesBrett leser={{ id: "x" }} darfVerwalten />);
    expect(html).toContain("✎");
    expect(html).toContain("an-offene");
    expect(html, "S62 : deux personnes, pas « 2/6 »").toContain("2 ");
    expect(html).toContain("Erinnern");
  });
});
