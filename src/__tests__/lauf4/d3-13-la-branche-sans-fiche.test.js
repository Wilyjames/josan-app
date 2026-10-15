// ============================================================
//  LAUF 4 · LOT D3 · `sonstigeAntraegeRepository.mitarbeiterEntfernt` — LA
//  BRANCHE DE LA CASCADE QUI N'AVAIT PAS DE FICHE.
//
//  D'OÙ IL VIENT. K12 mesure `fehlendeFakten: 9` sur sa tête : neuf portes
//  écrivantes de son registre n'ont AUCUNE fiche, ni au socle ni chez K4, et
//  sa branche reste hors du train jusqu'à ce qu'elles existent — « une porte
//  ouverte avant sa fiche est une porte sans son droit ». Deux des neuf sont
//  routées chez moi ; celle-ci est **une branche de plus de la cascade de
//  l'Austritt** que je viens d'instruire (`d3-12`).
//
//  POURQUOI PERSONNE NE LA PRENAIT, et c'est mesurable : elle n'a ni
//  `domaene`, ni `wache`, et elle n'est pas en `nurLesen`. Elle vit dans
//  `antraege/repository.js` mais elle est nommément SORTIE de la Wache du
//  module (`ohneWache: ["mitarbeiterEntfernt", …]`) parce qu'elle n'est
//  appelée par AUCUN écran : c'est la cascade de `verwaltung` qui l'appelle.
//  Une porte sans domaine et sans garde ne s'attribue pas automatiquement —
//  trois lots se la renvoyaient de bonne foi.
//
//  CE BANC N'INVENTE RIEN. Chaque champ de la fiche que je livre
//  (`docs/AUTOPILOT/VT2609/LAUF-4/FAKTEN-K4/antraege.sonstigeAntraegeMitarbeiterEntfernt.json`)
//  est vérifié ici, à la source ou en jouant la porte. Ce qui ne se mesure
//  pas n'est pas écrit dans la fiche.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const NOTIF = await import("../../modules/notifications/repository.js");
const { verlaufListe, setVerlaufAkteur } = await import("../../lib/verlauf.js");
const A = await import("../../modules/antraege/repository.js");
const { RACINE } = await import("../../../scripts/v10/lauf4/geste-schema.mjs");
const lies = (p) => readFileSync(join(RACINE, p), "utf8");

const SRC = lies("src/modules/antraege/repository.js");
const DREHBUCH = lies("docs/AUTOPILOT/VT2609/DREHBUCH-14-TAGE.md").split("\n");
const FRAGMENT = JSON.parse(lies("docs/AUTOPILOT/VT2609/LAUF-4/FAKTEN-K4/antraege.sonstigeAntraegeMitarbeiterEntfernt.json"));
const F = FRAGMENT["sonstigeAntraegeRepository.mitarbeiterEntfernt"];

const PARTANT = "m15";
const RESTE = "m03";
const glocken = async () => NOTIF.notificationsRepository.meldungenVomTyp([]);
const lignes = async () => ((await verlaufListe("antraege")) || [])
  .filter((l) => l && l.aktion === "antrag_entfallen");

/** Deux demandes OUVERTES : la sienne (Vorschuss), et un Tausch qu'un homme
 *  encore présent lui avait adressé À LUI comme collègue. */
const semer = async () => {
  await S.sSet(A.SONSTIGE_KEY, {
    antraege: [
      { id: "sa-vorschuss-m15", mitarbeiterId: PARTANT, name: "Mario Köhler",
        typ: "vorschuss", betrag: 300, schichtRef: null, zielMitarbeiterId: null,
        grund: "Vorschuss auf den nächsten Lohn", status: "beantragt",
        bearbeitetVon: null, bearbeitungNotiz: null,
        createdAt: "2026-12-01T08:00:00.000Z", updatedAt: "2026-12-01T08:00:00.000Z" },
      { id: "sa-tausch-vers-m15", mitarbeiterId: RESTE, name: "Fabian Nack",
        typ: "tausch", betrag: null, schichtRef: null, zielMitarbeiterId: PARTANT,
        grund: "Familientermin — Tausch mit Mario gewünscht", status: "beantragt",
        bearbeitetVon: null, bearbeitungNotiz: null,
        createdAt: "2026-12-02T08:00:00.000Z", updatedAt: "2026-12-02T08:00:00.000Z" },
    ], checkins: [], notizen: {},
  });
};
const lire = async () => (await S.sGet(A.SONSTIGE_KEY, null)).antraege;

beforeEach(async () => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  // La liste des avis de la DÉMO vit dans une variable de module, pas dans
  // `S.MEM` : sans ce retrait, les cloches d'une clause fuient dans la suivante.
  const alle = await glocken();
  await NOTIF.notificationsRepository.zurueckziehenAlle(alle.map((n) => n.id));
  expect(await glocken()).toHaveLength(0);
  setVerlaufAkteur({ name: "Petra Sommer", rolle: "verwaltung" });
});

describe("① ce que la fiche affirme du code se lit à la source", () => {
  it("une seule entrée, nommée par la porte", () => {
    expect(Object.keys(FRAGMENT)).toEqual(["sonstigeAntraegeRepository.mitarbeiterEntfernt"]);
  });

  it("la porte est SORTIE de la Wache du module, nommément — et ce n'est pas un oubli", () => {
    const i = SRC.indexOf("wache: torWache(\"antraege\"");
    expect(i, "le module a bien une Wache").toBeGreaterThan(0);
    const bloc = SRC.slice(i, i + 220);
    expect(bloc).toContain('ohneWache: ["mitarbeiterEntfernt"');
    // Et la raison est écrite juste au-dessus, dans le même fichier.
    const motif = SRC.slice(i - 400, i).replace(/\n\s*\/\/\s*/g, " ");
    expect(motif).toContain("cascade de l'Austritt");
    expect(F.recht.art, "donc aucun droit n'est demandé à cette porte").toBe("aucun");
  });

  it("elle n'est PAS en `nurLesen` : elle écrit, et elle est dans la file", () => {
    const i = SRC.indexOf("export const sonstigeAntraegeRepository");
    const bloc = SRC.slice(i, i + 200);
    expect(bloc).toContain('nurLesen: ["uebersicht", "papierkorb"]');
    expect(bloc, "la porte n'y figure pas").not.toContain('"mitarbeiterEntfernt"');
  });

  it("le jour et l'acteur se lisent dans le Drehbuch", () => {
    expect(DREHBUCH[1451], "le titre du jour").toContain("07.12.");
    expect(DREHBUCH[1484], "et le geste qui déclenche la cascade").toContain("Austritt M15");
    expect(DREHBUCH[1482]).toContain("Verwaltung · Petra Sommer");
    expect(F.tag).toBe("2026-12-07");
    expect(F.akteur).toBe("verwaltung");
  });

  it("elle n'est PAS encore dans le registre — c'est bien ce qui manque", async () => {
    const { FAKTEN } = await import("../../../scripts/v10/lauf4/kontrollen.mjs");
    // Quand K4 ou le train l'aura transcrite, cette clause tombera : c'est le
    // signal que la fiche a été reprise, et que K12 peut entrer dans le train.
    expect(FAKTEN["sonstigeAntraegeRepository.mitarbeiterEntfernt"]).toBeUndefined();
  });
});

describe("② JOUÉ : les deux rôles tombent, et PAS avec le même mot", () => {
  it("la sienne et celle qui l'attendait, chacune avec son motif", async () => {
    await semer();
    const r = await A.sonstigeAntraegeRepository.mitarbeiterEntfernt(PARTANT, "Petra Sommer");
    expect(r, "les deux demandes tombent").toHaveLength(2);
    const apres = await lire();
    const sienne = apres.find((a) => a.id === "sa-vorschuss-m15");
    const collegue = apres.find((a) => a.id === "sa-tausch-vers-m15");
    expect(sienne.status).toBe("entfallen");
    expect(collegue.status).toBe("entfallen");
    expect(sienne.entfallenGrund).toBe(A.ENTFALLEN_MITARBEITER_WEG);
    expect(collegue.entfallenGrund).toBe(A.ENTFALLEN_KOLLEGE_WEG);
    expect(sienne.entfallenVon).toBe("Petra Sommer");
    // ON FERME, ON NE SUPPRIME PAS : la pièce reste lisible dans son état final.
    expect(apres).toHaveLength(2);
    expect(sienne.geloescht, "rien n'est détruit").toBeFalsy();
  });

  it("et le partant ne reçoit AUCUNE cloche — l'app vient de le retirer", async () => {
    await semer();
    await A.sonstigeAntraegeRepository.mitarbeiterEntfernt(PARTANT, "Petra Sommer");
    const avis = await glocken();
    expect(avis.filter((n) => n.an === `ma:${PARTANT}`), "rien chez le partant").toHaveLength(0);
    // Le demandeur du Tausch, lui, est encore là et DOIT l'apprendre.
    expect(avis.filter((n) => n.an === `ma:${RESTE}`)).toHaveLength(1);
    // Et chaque décideur a la sienne, à une adresse qui dépend du type.
    expect(avis.map((n) => n.an).sort()).toEqual(
      ["dispo:einsatzleiter", "dispo:verwaltung", `ma:${RESTE}`]);
  });

  it("les identifiants portent le destinataire : la règle 19 n'en écrase aucune", async () => {
    await semer();
    await A.sonstigeAntraegeRepository.mitarbeiterEntfernt(PARTANT, "Petra Sommer");
    const ids = (await glocken()).map((n) => n.id).sort();
    expect(ids).toEqual(["antrag-entfallen:sa-tausch-vers-m15",
      "antrag-entfallen:sa-tausch-vers-m15:dispo",
      "antrag-entfallen:sa-vorschuss-m15:dispo"]);
    expect(new Set(ids).size, "trois identifiants distincts").toBe(3);
  });

  it("une ligne de Verlauf par pièce, avec son avant → après et son motif", async () => {
    await semer();
    await A.sonstigeAntraegeRepository.mitarbeiterEntfernt(PARTANT, "Petra Sommer");
    const l = await lignes();
    expect(l).toHaveLength(2);
    for (const x of l) {
      expect(x.vorher).toBe("beantragt");
      expect(x.nachher).toBe("entfallen");
      expect(x.grund).toBeTruthy();
    }
    expect(F.audit.aktion).toBe("antrag_entfallen");
  });
});

describe("③ JOUÉ : rejouée, elle ne refait rien — et le vide ne fait rien", () => {
  it("le second appel rend `[]`, sans seconde cloche ni seconde ligne", async () => {
    await semer();
    await A.sonstigeAntraegeRepository.mitarbeiterEntfernt(PARTANT, "Petra Sommer");
    const avant = (await glocken()).length;
    const deux = await A.sonstigeAntraegeRepository.mitarbeiterEntfernt(PARTANT, "Petra Sommer");
    expect(deux, "plus aucune demande OUVERTE à faire tomber").toEqual([]);
    expect((await glocken()).length, "aucune cloche de plus").toBe(avant);
    expect(await lignes(), "aucune ligne de plus").toHaveLength(2);
  });

  it("sans identifiant, elle rend `[]` et n'écrit rien", async () => {
    await semer();
    const avant = JSON.stringify(await lire());
    expect(await A.sonstigeAntraegeRepository.mitarbeiterEntfernt(null, "Petra Sommer")).toEqual([]);
    expect(await A.sonstigeAntraegeRepository.mitarbeiterEntfernt("", "Petra Sommer")).toEqual([]);
    expect(JSON.stringify(await lire()), "le magasin n'a pas bougé").toBe(avant);
    expect(await glocken(), "et personne n'a sonné").toHaveLength(0);
  });

  it("elle accepte AUSSI la forme objet — mesuré, pas supposé", async () => {
    await semer();
    const r = await A.sonstigeAntraegeRepository.mitarbeiterEntfernt(
      { mitarbeiterId: PARTANT, akteur: "Petra Sommer" });
    expect(r).toHaveLength(2);
    expect((await lire()).every((a) => a.status === "entfallen")).toBe(true);
  });
});

describe("④ la fiche dit ce que la mesure dit, et rien de plus", () => {
  it("les champs mesurables portent ce qui a été mesuré", () => {
    expect(F.anker, "la porte n'a aucun écran : son ancre est nulle").toBe(null);
    expect(F.funktion).toEqual([]);
    expect(F.wache, "elle est hors Wache, et la fiche le dit").toBe(null);
    expect(F.idempotenz.verhalten).toContain("rend `[]`");
    expect(F.doppel.ergebnis).toBe("ok");
    expect(F.glocke).toHaveLength(3);
    expect(F.glocke.map((g) => g.an).sort()).toEqual(
      ["dispo:einsatzleiter", "dispo:verwaltung", "ma:m03"]);
  });

  it("et ce qui n'a pas pu être mesuré est nommé comme tel, pas inventé", () => {
    expect(F.zweifel).toContain("SANS DOMAINE ET SANS GARDE");
    expect(F.zweifel).toContain("d3-12");
  });
});
