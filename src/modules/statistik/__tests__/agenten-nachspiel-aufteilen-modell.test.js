// ============================================================
//  03.09.2026 — NACHSPIEL (rejeu) · « Le panneau règle "aufteilen", le moteur
//  répartit "pro_kopf_tag" ».
//
//  POURQUOI CE BANC EXISTE. Le 02-03.09 le cas a été écarté à la LECTURE :
//  « la forme exigée (une position portant `aufteilung` SANS
//  `verteilungsregel: "aufteilen"`) n'est produite par AUCUN écrivain ».
//  le propriétaire n'accepte plus un verdict rendu sans banc. On ne relit donc pas les
//  écrivains : on les FAIT ÉCRIRE, sur un magasin en mémoire, puis on relit le
//  magasin et on passe le résultat au moteur de rentabilité.
//
//  LES DEUX LECTURES QUI SE PARLENT MAL, ET QU'ON MESURE ICI :
//   · la RÈGLE EFFECTIVE (`wirkungFuer` : position > modèle de la catégorie >
//     standard) — c'est elle que lit la PORTE DE SAISIE (`aufteilungFehler`,
//     généralisée le 02.09) ;
//   · le CHAMP BRUT `kp.verteilungsregel` — c'est lui que lisent le moteur
//     (`rentabilitaet`, logic.js l.537) ET l'écriture du repository
//     (`eigeneKostenSpeichern`, l.167). Le champ brut est une DÉCISION de
//     le propriétaire du 02.09 pour le moteur : ce banc ne la renverse pas.
//
//  L'ÉTAT DÉNONCÉ est donc tenté par sa seule porte plausible : régler la
//  CATÉGORIE sur « aufteilen » dans le Kosten-Inventar, puis saisir une
//  position de cette catégorie.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { statistikRepository, STATISTIK_KEY } from "../repository.js";
import { kostenmodell, wirkungFuer, aufteilungFehler, verteileKostenPositionen } from "../logic.js";

const stand = () => MEM[STATISTIK_KEY] || {};
const positionen = () => (stand().eigeneKosten || []);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

/** Le Kosten-Inventar règle une catégorie — la porte réelle des Einstellungen. */
async function modellSetzen(kategorie, wirkung) {
  await statistikRepository.kostenmodellSetzen({ kategorie, wirkung, akteur: "Statistiker" });
}

describe("NACHSPIEL statistik — « aufteilen » réglé au niveau de la CATÉGORIE", () => {
  it("la porte de saisie lit la règle EFFECTIVE : sans pourcentages, elle refuse", async () => {
    await modellSetzen("material", "aufteilen");
    const modell = kostenmodell(stand().einstellungen);
    expect(modell.material, "le réglage est bien arrivé dans le magasin").toBe("aufteilen");

    const kp = { kategorie: "material", bezeichnung: "Reparatur", betrag: 1000,
      datum: "2026-06-01", verteilungsregel: "direkt", baustelle: "" };
    expect(wirkungFuer(kp, modell),
      "sans Baustelle nommée, le modèle de la catégorie tranche").toBe("aufteilen");
    expect(aufteilungFehler(kp, modell)).toBe("Aufteilung: mindestens eine Baustelle wählen");

    await expect(statistikRepository.eigeneKostenSpeichern(kp)).rejects.toThrow(/Aufteilung/);
    expect(positionen().length, "rien n'est entré dans le magasin").toBe(0);
  });

  it("DÉFAUT RÉPARÉ — la porte EXIGE les pourcentages, l'écriture ne les jette plus", async () => {
    await modellSetzen("material", "aufteilen");
    // Ce que la porte de saisie a réclamé, et qu'on lui donne : 70/30.
    await statistikRepository.eigeneKostenSpeichern({
      kategorie: "material", bezeichnung: "Reparatur", betrag: 1000,
      datum: "2026-06-01", verteilungsregel: "direkt", baustelle: "",
      aufteilung: [{ baustelle: "Bf Bruchsal", prozent: 70 },
        { baustelle: "Gbf Karlsruhe", prozent: 30 }],
    });
    const kp = positionen()[0];
    expect(kp, "la position est écrite").toBeTruthy();
    expect(Array.isArray(kp.aufteilung),
      "les pourcentages que la porte a EXIGÉS survivent à l'écriture").toBe(true);
    expect(kp.aufteilung.map((a) => a.prozent)).toEqual([70, 30]);
  });

  it("la règle EFFECTIVE reste lisible sur la position relue — rien n'est perdu en route", async () => {
    await modellSetzen("material", "aufteilen");
    await statistikRepository.eigeneKostenSpeichern({
      kategorie: "material", bezeichnung: "Reparatur", betrag: 1000,
      datum: "2026-06-01", verteilungsregel: "direkt", baustelle: "",
      aufteilung: [{ baustelle: "Bf Bruchsal", prozent: 70 },
        { baustelle: "Gbf Karlsruhe", prozent: 30 }],
    });
    const modell = kostenmodell(stand().einstellungen);
    const kp = positionen()[0];
    expect(wirkungFuer(kp, modell), "le moteur et la porte lisent la MÊME règle")
      .toBe("aufteilen");
    expect(aufteilungFehler(kp, modell),
      "relue, la position passe encore sa propre porte").toBe(null);
    expect(kp.verteilungsregel,
      "la position NOMME la règle que l'humain a réglée — l'invariant « les deux "
      + "champs ensemble » sur lequel repose la porte BRUTE du moteur").toBe("aufteilen");

    // Et l'argent suit le panneau : 70/30, pas le pool des Einsatztage.
    const bs = new Map();
    const r = verteileKostenPositionen({
      bs, kostenPositionen: positionen(), periode: "jahr",
      ankerIso: new Date("2026-06-15T09:00:00"), einstellungen: stand().einstellungen,
    });
    expect(bs.get("Bf Bruchsal").materialCt).toBe(70000);
    expect(bs.get("Gbf Karlsruhe").materialCt).toBe(30000);
    expect(r.pauschalTageCt, "rien ne tombe dans « pro_kopf_tag »").toBe(0);
  });

  it("le chemin ORDINAIRE (position réglée « aufteilen ») répartit 70/30 — inchangé", async () => {
    await statistikRepository.eigeneKostenSpeichern({
      kategorie: "material", bezeichnung: "Reparatur", betrag: 1000,
      datum: "2026-06-01", verteilungsregel: "aufteilen", baustelle: "",
      aufteilung: [{ baustelle: "Bf Bruchsal", prozent: 70 },
        { baustelle: "Gbf Karlsruhe", prozent: 30 }],
    });
    const bs = new Map();
    const r = verteileKostenPositionen({
      bs, kostenPositionen: positionen(), periode: "jahr",
      ankerIso: new Date("2026-06-15T09:00:00"),
      einstellungen: stand().einstellungen,
    });
    expect(bs.get("Bf Bruchsal").materialCt).toBe(70000);
    expect(bs.get("Gbf Karlsruhe").materialCt).toBe(30000);
    expect(r.pauschalTageCt, "rien ne tombe dans le pool des Einsatztage").toBe(0);
    expect(r.offenCt).toBe(0);
  });
});
