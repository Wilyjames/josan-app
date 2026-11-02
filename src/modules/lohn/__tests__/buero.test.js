// ============================================================
//  BAUSTELLE ET BÜRO, SÉPARÉS — cahier §6 (Bloc 2.3)
//
//  « Deux calculs qui ne se mélangent jamais, même pour la même personne.
//    Le bureau suit ce que le Lohnmanager saisit et valide, pas
//    l'Einsatztabelle. »
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { normSd } from "../../../lib/lohn.js";
import { bueroRepository, bueroMonat, bueroLohnMonat, bueroSoll, ventilation, BUERO_KEY } from "../buero.js";
import { verlaufListe } from "../../../lib/verlauf.js";

const sd = normSd({ mitarbeiter: [{ id: "m1", name: "Lili Muster" }], loehne: { m1: { std: 15, "150 SA": 22 } } });

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

describe("la saisie du Lohn-Managers — jamais l'Einsatztabelle", () => {
  it("von/bis passe par la Pausenregel ; la trace universelle enregistre l'acte", async () => {
    const e = await bueroRepository.eintragen({ maId: "m1", datum: "2026-08-05", von: "08:00", bis: "16:30", akteur: "Lohnbüro" });
    expect(e.stunden, "8,5 h brutes − 30 min de pause").toBe(8);
    const v = await verlaufListe("lohn");
    expect(v[0].aktion, "chaque écriture est tracée (cahier §1)").toBe("buero_erfasst");
  });

  it("des heures directes sont acceptées ; zéro heure est refusé", async () => {
    const e = await bueroRepository.eintragen({ maId: "m1", datum: "2026-08-06", stunden: 4 });
    expect(e.stunden).toBe(4);
    await expect(bueroRepository.eintragen({ maId: "m1", datum: "2026-08-07" }))
      .rejects.toThrow(/Stunden/);
    await expect(bueroRepository.eintragen({ datum: "2026-08-07", stunden: 2 }))
      .rejects.toThrow(/Pflicht/);
  });

  // 04.09.2026 — CE BANC LISAIT LE MAGASIN BRUT ; IL LIT MAINTENANT L'AUTORITÉ.
  // Ce qu'il éprouve n'a pas bougé d'un pouce : après `loeschen`, l'écriture ne
  // compte plus, et la suppression est tracée. Mais elle ne DISPARAÎT plus du
  // magasin — une ligne d'heures payables va à la CORBEILLE (`geloescht:true` +
  // `papierkorb()` + `wiederherstellen`), doctrine de la maison sur toute pièce
  // qui porte de l'argent. `liste()` est l'autorité que la paie, la clôture et
  // l'écran lisent tous les trois ; c'est elle qu'on interroge ici.
  it("supprimer retire l'écriture ET trace la suppression", async () => {
    const e = await bueroRepository.eintragen({ maId: "m1", datum: "2026-08-05", stunden: 3 });
    expect(await bueroRepository.loeschen(e.id, "Lohnbüro", "Falscher Tag erfasst")).toBe(true);
    expect(await bueroRepository.liste()).toEqual([]);
    const v = await verlaufListe("lohn");
    expect(v[0].aktion).toBe("buero_geloescht");
    // …et rien n'est détruit : la pièce attend dans la corbeille.
    const roh = await sGet(BUERO_KEY, []);
    expect(roh.length).toBe(1);
    expect(roh[0].geloescht).toBe(true);
    expect((await bueroRepository.papierkorb()).map((x) => x.id)).toEqual([e.id]);
  });
});

describe("le calcul Büro — Grundlohn nu, mois par mois", () => {
  it("Büro paie le GRUNDLOHN individuel : ni Zusatz, ni taux de fonction", () => {
    // Lili a un taux « 150 SA » à 22 € — le Büro n'en veut rien savoir : 15 €.
    const je = bueroMonat([
      { maId: "m1", datum: "2026-08-05", stunden: 4 },
      { maId: "m1", datum: "2026-08-06", stunden: 3.5 },
      { maId: "m1", datum: "2026-09-01", stunden: 8 },   // autre mois : dehors
    ], sd, "2026-08");
    expect(je.m1.stunden).toBe(7.5);
    expect(je.m1.betrag, "7,5 × 15 €").toBe(112.5);
  });
});

describe("la ventilation — trois colonnes, jamais fusionnées en amont", () => {
  it("Baustelle | Büro | Gesamt : chacun garde ses chiffres", () => {
    const v = ventilation({ stunden: 120, betrag: 1980 }, { stunden: 7.5, betrag: 112.5 });
    expect(v.baustelle, "① la Baustelle ne bouge pas").toEqual({ stunden: 120, betrag: 1980 });
    expect(v.buero, "② le Büro non plus").toEqual({ stunden: 7.5, betrag: 112.5 });
    expect(v.gesamt, "③ seul le TOTAL les additionne").toEqual({ stunden: 127.5, betrag: 2092.5 });
  });

  it("sans Büro : le total EST la Baustelle — rien d'inventé", () => {
    const v = ventilation({ stunden: 40, betrag: 600 }, null);
    expect(v.gesamt).toEqual({ stunden: 40, betrag: 600 });
  });
});

// ============================================================
//  Bloc 15 — « Seules les informations saisies et validées par le
//  Lohnmanager font foi » · Fixgehalt · Soll Tag/Woche/Monat · clôture.
// ============================================================
describe("Bloc 15 — validation, Fixgehalt, Soll et clôture du mois", () => {
  it("seules les heures VALIDÉES font foi — l'erfasst reste visible à part", async () => {
    const a = await bueroRepository.eintragen({ maId: "m1", datum: "2026-08-05", stunden: 4 });
    await bueroRepository.eintragen({ maId: "m1", datum: "2026-08-06", stunden: 3 }); // jamais validée
    await bueroRepository.pruefen(a.id, "Lohnbüro");
    const foi = bueroLohnMonat(await bueroRepository.liste(), sd, "2026-08");
    expect(foi.m1.stunden, "① seules les 4 h validées comptent").toBe(4);
    expect(foi.m1.betrag, "② 4 × 15 €").toBe(60);
    expect(foi.m1.erfasst, "③ les 7 h saisies restent visibles").toBe(7);
    const v = await verlaufListe("lohn");
    expect(v[0].aktion, "la validation est tracée").toBe("buero_geprueft");
  });

  it("« Alle validieren » couvre le mois ; le salaire FIXE écrase le calcul horaire", async () => {
    await bueroRepository.eintragen({ maId: "m1", datum: "2026-08-05", stunden: 4 });
    await bueroRepository.eintragen({ maId: "m1", datum: "2026-08-12", stunden: 6 });
    expect(await bueroRepository.monatPruefen("2026-08", "Lohnbüro")).toBe(2);
    await bueroRepository.konditionSetzen("m1", { modus: "fix", fixgehalt: 2500,
      stundenTag: 8, stundenWoche: 40, stundenMonat: 160 }, "Lohnbüro");
    const konfig = await bueroRepository.konfigListe();
    const foi = bueroLohnMonat(await bueroRepository.liste(), sd, "2026-08", konfig);
    expect(foi.m1.stunden, "① les heures validées restent le suivi").toBe(10);
    expect(foi.m1.betrag, "② le FIXGEHALT fait foi — pas 10 × 15").toBe(2500);
    expect(foi.m1.fix).toBe(true);
    expect(bueroSoll(konfig.m1), "③ Soll Tag/Woche/Monat").toEqual({ tag: 8, woche: 40, monat: 160 });
    expect(bueroSoll(null), "sans réglage : pas de règle inventée").toEqual({ tag: null, woche: null, monat: null });
  });

  it("le mois CLÔTURÉ n'accepte plus rien — saisie, correction, validation, re-clôture", async () => {
    const e = await bueroRepository.eintragen({ maId: "m1", datum: "2026-08-05", stunden: 4 });
    await bueroRepository.monatSchliessen("2026-08", "Lohnbüro", "master");
    await expect(bueroRepository.eintragen({ maId: "m1", datum: "2026-08-20", stunden: 2 }))
      .rejects.toThrow(/geschlossen/);
    await expect(bueroRepository.loeschen(e.id, "Lohnbüro")).rejects.toThrow(/geschlossen/);
    await expect(bueroRepository.pruefen(e.id, "Lohnbüro")).rejects.toThrow(/geschlossen/);
    await expect(bueroRepository.monatSchliessen("2026-08", "L", "master")).rejects.toThrow(/bereits/);
    // Un AUTRE mois reste ouvert — la clôture ne déborde jamais.
    const s = await bueroRepository.eintragen({ maId: "m1", datum: "2026-09-01", stunden: 2 });
    expect(s.stunden).toBe(2);
    const v = await verlaufListe("lohn");
    expect(v.map((x) => x.aktion)).toContain("buero_monat_geschlossen");
  });
});
