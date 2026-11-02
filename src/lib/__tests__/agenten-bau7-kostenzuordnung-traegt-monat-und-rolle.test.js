// ============================================================
//  04.09.2026, ronde 7 — BANC DE CONSTRUCTION · « LA COMMANDE §14.1
//  `kostenZuordnen` JETAIT LE MOIS ET LE RÔLE À LA PORTE »
//  (ronde-6-offen, [statistik+rechnungen+demo+diagnose] ligne 55).
//
//  CE QUI ÉTAIT MESURÉ. `statistikRepository.zuordnungSetzen` porte SES DEUX
//  gardes — `rollenWache(drole)` et `await monatsWache(datum)` — avec le motif
//  écrit à côté : « re-zuordnen, c'est retirer l'argent d'un chantier pour le
//  donner à un autre : sur un mois payé, la rentabilité du bulletin ne bouge
//  plus ». L'étape ③ de la commande ne recopiait que QUATRE champs
//  (`kostenId, status, baustelle, akteur`) : `datum` n'existait pour personne,
//  et `drole` — que l'écran envoie bel et bien (StatistikBereich.jsx:271) —
//  était jeté ici. Les deux gardes s'exécutaient donc sur `undefined`,
//  c'est-à-dire pas du tout : elles « return » l'une comme l'autre sur une
//  valeur absente. La seule barrière du mois clos était le `monatsWache(kp.datum)`
//  que l'écran pose juste avant l'appel — même fonction, même autorité, mais
//  un appelant qui court-circuite l'écran passait sans rien rencontrer.
//
//  CE BANC PROUVE, sur le magasin en mémoire :
//   ① le mois clos REFUSE désormais À LA COMMANDE, et le magasin ne bouge pas ;
//   ② `datum` et `drole` arrivent BIEN à la porte (on regarde l'appel, pas le
//     texte de la source) ;
//   ③ rien d'autre n'a changé : sans `datum`, la commande se comporte
//     EXACTEMENT comme hier (la reprise en masse de l'écran, qui filtre déjà
//     mois par mois, ne change pas de comportement) ;
//   ④ le refus de rôle, la ligne de Verlauf et les impacts §14.1 tiennent.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo } from "../storage.js";
import { kostenZuordnen } from "../befehle.metier.js";
import { statistikRepository, STATISTIK_KEY } from "../../modules/statistik/repository.js";
import { ABSCHLUSS_KEY } from "../../modules/abschluss/repository.js";
import { verlaufListe } from "../verlauf.js";

const POS = "kp-bau7-1";
const IM_JUNI = "2026-06-14";

const monatSchliessen = (monat) => {
  MEM[ABSCHLUSS_KEY] = { [monat]: { monat, status: "geschlossen",
    geschlossenVon: "Lohn", geschlossenAm: new Date().toISOString() } };
};

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);            // tout reste en mémoire — le banc de la maison
});
afterEach(() => { vi.restoreAllMocks(); });

describe("① le verrou du mois clos atteint enfin la commande", () => {
  it("mois du COÛT clos : la commande REFUSE, et le magasin ne bouge pas d'un octet", async () => {
    monatSchliessen("2026-06");
    const avant = JSON.stringify(MEM[STATISTIK_KEY] || null);
    await expect(kostenZuordnen({
      kostenId: POS, status: "bestaetigt", akteur: "Anna", drole: "statistiker", datum: IM_JUNI,
    }), "un mois payé ne se re-zuordne pas").rejects.toThrow(/abgeschlossen/);
    expect(JSON.stringify(MEM[STATISTIK_KEY] || null),
      "un refus n'écrit rien — pas même une tentative").toBe(avant);
  });

  it("le refus NOMME le mois et la sortie (c'est la phrase de la porte, pas une copie)", async () => {
    monatSchliessen("2026-06");
    await expect(kostenZuordnen({
      kostenId: POS, status: "bestaetigt", akteur: "Anna", drole: "statistiker", datum: IM_JUNI,
    })).rejects.toThrow(/2026-06/);
  });

  it("c'est le mois DU COÛT qui compte, pas un autre mois fermé", async () => {
    monatSchliessen("2026-05");
    const r = await kostenZuordnen({
      kostenId: POS, status: "bestaetigt", akteur: "Anna", drole: "statistiker", datum: IM_JUNI });
    expect(r.ergebnis.status).toBe("bestaetigt");
  });

  it("un magasin d'Abschluss illisible ne se transforme pas en refus (on ne bloque pas l'argent sur une panne)", async () => {
    MEM[ABSCHLUSS_KEY] = "kaputt";
    const r = await kostenZuordnen({
      kostenId: POS, status: "bestaetigt", akteur: "Anna", drole: "statistiker", datum: IM_JUNI });
    expect(r.ergebnis.status).toBe("bestaetigt");
  });
});

describe("② les deux champs arrivent à la porte — on regarde l'appel, pas la source", () => {
  it("`datum` et `drole` sont passés à `zuordnungSetzen`", async () => {
    const spion = vi.spyOn(statistikRepository, "zuordnungSetzen");
    await kostenZuordnen({ kostenId: POS, status: "manuell", baustelle: "BS-Nord",
      akteur: "Anna", drole: "statistiker", datum: IM_JUNI });
    expect(spion).toHaveBeenCalledTimes(1);
    const arg = spion.mock.calls[0][0];
    expect(arg.datum, "la porte ne recevait AUCUNE date").toBe(IM_JUNI);
    expect(arg.drole, "l'écran l'envoie, la commande le jetait").toBe("statistiker");
    // et ce qui voyageait déjà voyage toujours
    expect(arg.kostenId).toBe(POS);
    expect(arg.status).toBe("manuell");
    expect(arg.baustelle).toBe("BS-Nord");
    expect(arg.akteur).toBe("Anna");
  });
});

describe("③ ce qui ne change PAS — le comportement d'hier, à la lettre", () => {
  it("sans `datum`, la commande passe comme avant (l'écran garde sa propre garde)", async () => {
    monatSchliessen("2026-06");
    const r = await kostenZuordnen({
      kostenId: POS, status: "bestaetigt", akteur: "Anna", drole: "statistiker" });
    expect(r.ergebnis.status,
      "« une date absente n'est pas une preuve de faute » — la porte le dit depuis toujours")
      .toBe("bestaetigt");
  });

  it("l'affectation aboutit et se relit dans le magasin", async () => {
    await kostenZuordnen({ kostenId: POS, status: "manuell", baustelle: "BS-Süd",
      akteur: "Anna", drole: "statistiker", datum: IM_JUNI });
    const z = (MEM[STATISTIK_KEY] || {}).zuordnungen || {};
    expect(z[POS].status).toBe("manuell");
    expect(z[POS].baustelle).toBe("BS-Süd");
  });

  it("les impacts §14.1 sont toujours rendus à l'appelant", async () => {
    const r = await kostenZuordnen({ kostenId: POS, status: "manuell", baustelle: "BS-Süd",
      akteur: "Anna", drole: "statistiker", datum: IM_JUNI });
    const w = r.auswirkungen.find((a) => a.was === "rentabilitaet");
    expect(w, "l'écran lit cet impact pour son toast").toBeTruthy();
    expect(w.baustelle).toBe("BS-Süd");
  });

  it("les validations métier passent toujours AVANT l'écriture", async () => {
    await expect(kostenZuordnen({ kostenId: "", status: "bestaetigt",
      akteur: "Anna", drole: "statistiker", datum: IM_JUNI })).rejects.toThrow(/Kostenposition fehlt/);
    await expect(kostenZuordnen({ kostenId: POS, status: "",
      akteur: "Anna", drole: "statistiker", datum: IM_JUNI })).rejects.toThrow(/Status fehlt/);
    expect(MEM[STATISTIK_KEY], "aucune écriture après un refus de validation").toBeFalsy();
  });
});

describe("④ le rôle et la trace — les deux autres règles de la maison", () => {
  it("un profil sans le domaine « kosten » est REFUSÉ, et rien n'est écrit", async () => {
    for (const drole of ["material", "lohn", "verwaltung", "teamleiter", ""]) {
      await expect(kostenZuordnen({ kostenId: POS, status: "bestaetigt",
        akteur: "X", drole, datum: IM_JUNI }),
      `« ${drole || "(muet)"} » n'affecte pas un coût`).rejects.toThrow(/nicht schreiben/);
    }
    expect(MEM[STATISTIK_KEY], "un refus de droit n'écrit rien").toBeFalsy();
  });

  it("les trois profils du domaine passent", async () => {
    for (const drole of ["master", "chefin", "statistiker"]) {
      for (const k of Object.keys(MEM)) delete MEM[k];
      const r = await kostenZuordnen({ kostenId: POS, status: "bestaetigt",
        akteur: "X", drole, datum: IM_JUNI });
      expect(r.ergebnis.status, `« ${drole} » doit pouvoir affecter`).toBe("bestaetigt");
    }
  });

  it("la ligne de Verlauf porte l'avant et l'après (n°158), relue par le lecteur de l'écran", async () => {
    await kostenZuordnen({ kostenId: POS, status: "manuell", baustelle: "BS-Nord",
      akteur: "Anna", drole: "statistiker", datum: IM_JUNI });
    const spur = (await verlaufListe("statistik")).find((e) => e.ref === POS);
    expect(spur, "aucune ligne au Verlauf pour un mouvement d'argent").toBeTruthy();
    expect(spur.aktion).toBe("kosten_zuordnung");
    expect(spur.vorher).toBe("vorschlag");
    expect(spur.nachher).toContain("BS-Nord");
    expect(spur.akteur).toBe("Anna");
  });
});
