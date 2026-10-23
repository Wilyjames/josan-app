// ============================================================
//  BUGS-947 · L07 — LE FUHRPARK : L ARGENT, LE MOIS, ET LA CLOCHE.
//
//  S138-2  `panneStatusSetzen` pose une ESTIMATION et envoie une facture a la
//          Leitung, et c etait la seule porte d argent de ce depot sans
//          serrure de parametre (ses trois voisines en ont une).
//  S138-3  avec `kosten: ""`, `kostenJetzt` vaut "" — qui n est pas `null` —
//          et `+"" >= 0` passe : la facture partait a la Leitung pour une
//          panne SANS chiffrage, et `+""` y ecrivait 0 €.
//  S138-6  `monatsWache` ne lisait que la date NEUVE : un Ereignis ou une
//          ligne de Kfz-Kosten d un mois arrete se laissait corriger, ou
//          sortir de ce mois.
//  S138-4  la cloche de Zuordnung partait AVANT `sSet` : si l ecriture
//          echouait, deux hommes avaient appris un changement qui n avait pas
//          eu lieu.
//  S138-7  dans `versicherungSpeichern`, la garde du mois passait devant le
//          droit : un appelant sans droit apprenait qu un mois est ferme.
//  R1-27   `panneMelden` envoyait DEUX cloches a `dispo:fuhrpark` pour le meme
//          fait, sous deux cles — donc deux lignes qui ne se remplacent
//          jamais. Une file par cle veut un seul ecrivain par evenement.
//  S137-8  une releve de conducteur ne remonte pas le temps.
//  S137-6  un jour d affectation n est pas un mois entier.
//  S136-7  un point MILLIER n est pas un point DECIMAL.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { koerperAb } from "../../_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { MEM, setDemo } from "../../../lib/storage.js";
import { abschlussRepository } from "../../../modules/abschluss/repository.js";
import { notificationsRepository, _resetDemo } from "../../../modules/notifications/repository.js";
import { fuhrparkRepository } from "../../../modules/fuhrpark/repository.js";
import { zuordnungPeriodeFehler } from "../../../modules/fuhrpark/logic.js";
import { effizienzDatenJeFahrzeug, monatsTage } from "../../../modules/fuhrpark/effizienz.js";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const ZU = "2026-04";
const OFFEN = "2026-05";
const CHEFIN = "P-DP-CH Chefin";

const schliesse = (monat) => abschlussRepository.schliessen({
  monat, akteur: CHEFIN, rolle: "chefin", notiz: "BUGS-947 L07 · banc" });

const mitFahrzeug = async (kz = "SP-JS 1") =>
  fuhrparkRepository.speichern({ kennzeichen: kz, typ: "auto", tuevBis: "2030-12-31" });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});

describe("S138-2 — le droit devant la porte des pannes", () => {
  it("un role sans droit Fuhrpark est refuse", async () => {
    const f = await mitFahrzeug();
    const p = await fuhrparkRepository.panneMelden({ fahrzeugId: f.id, maId: "ma-a",
      maName: "Anna", beschreibung: "Getriebe" });
    await expect(fuhrparkRepository.panneStatusSetzen(p.id,
      { panneStatus: "geschaetzt", kosten: 900, rolle: "statistiker" }))
      .rejects.toThrow(/Schreibrecht/);
  });

  it("un role qui a le droit passe, et sans role rien n est juge (banc, semis, MA)", async () => {
    const f = await mitFahrzeug("SP-JS 2");
    const p = await fuhrparkRepository.panneMelden({ fahrzeugId: f.id, maId: "ma-a",
      maName: "Anna", beschreibung: "Getriebe" });
    await fuhrparkRepository.panneStatusSetzen(p.id,
      { panneStatus: "geschaetzt", kosten: 900, rolle: "fuhrpark" });
    const u1 = await fuhrparkRepository.uebersicht();
    expect(u1.ereignisse.find((e) => e.id === p.id).panneStatus).toBe("geschaetzt");
    await fuhrparkRepository.panneStatusSetzen(p.id, { panneStatus: "an_leitung" });
    const u2 = await fuhrparkRepository.uebersicht();
    expect(u2.ereignisse.find((e) => e.id === p.id).panneStatus).toBe("an_leitung");
  });
});

describe("S138-3 — un champ vide n est pas un montant", () => {
  const panne = async (kz) => {
    const f = await mitFahrzeug(kz);
    return fuhrparkRepository.panneMelden({ fahrzeugId: f.id, maId: "ma-a",
      maName: "Anna", beschreibung: "Getriebe" });
  };

  it("`kosten: \"\"` n ouvre pas la route vers la Leitung", async () => {
    const p = await panne("SP-JS 3");
    await expect(fuhrparkRepository.panneStatusSetzen(p.id, { panneStatus: "an_leitung", kosten: "" }))
      .rejects.toThrow(/Kosten/);
  });

  it("`kosten: null` non plus, et n ecrit pas 0 € par-dessus", async () => {
    const p = await panne("SP-JS 4");
    await expect(fuhrparkRepository.panneStatusSetzen(p.id, { panneStatus: "an_leitung", kosten: null }))
      .rejects.toThrow(/Kosten/);
    const u = await fuhrparkRepository.uebersicht();
    const e = u.ereignisse.find((x) => x.id === p.id);
    expect(e.kosten, "aucun montant invente").not.toBe(0);
    expect(e.panneStatus).toBe("gemeldet");
  });

  it("un chiffrage reel ouvre la route, comme avant", async () => {
    const p = await panne("SP-JS 5");
    await fuhrparkRepository.panneStatusSetzen(p.id, { panneStatus: "geschaetzt", kosten: 1200 });
    await fuhrparkRepository.panneStatusSetzen(p.id, { panneStatus: "an_leitung" });
    const u = await fuhrparkRepository.uebersicht();
    const e = u.ereignisse.find((x) => x.id === p.id);
    expect(e.panneStatus).toBe("an_leitung");
    expect(e.kosten).toBe(1200);
  });
});

describe("S138-6 — le mois d ou vient la ligne compte aussi", () => {
  it("un Ereignis d un mois ferme ne se laisse plus corriger", async () => {
    const f = await mitFahrzeug("SP-JS 6");
    const e = await fuhrparkRepository.ereignisSpeichern({ fahrzeugId: f.id, typ: "wartung",
      datum: ZU + "-10", beschreibung: "Service", kosten: 300 });
    await schliesse(ZU);
    await expect(fuhrparkRepository.ereignisSpeichern({ ...e, kosten: 900 }))
      .rejects.toThrow(/geschlossen/);
  });

  it("et il ne SORT pas d un mois ferme vers un mois ouvert", async () => {
    const f = await mitFahrzeug("SP-JS 7");
    const e = await fuhrparkRepository.ereignisSpeichern({ fahrzeugId: f.id, typ: "wartung",
      datum: ZU + "-10", beschreibung: "Service", kosten: 300 });
    await schliesse(ZU);
    await expect(fuhrparkRepository.ereignisSpeichern({ ...e, datum: OFFEN + "-10" }))
      .rejects.toThrow(/geschlossen/);
    const u = await fuhrparkRepository.uebersicht();
    expect(u.ereignisse.find((x) => x.id === e.id).datum).toBe(ZU + "-10");
  });

  it("une ligne de Kfz-Kosten d un mois ferme non plus", async () => {
    const f = await mitFahrzeug("SP-JS 8");
    const k = await fuhrparkRepository.kfzKostenSpeichern({ art: "kfz_steuer", fahrzeugId: f.id,
      bezeichnung: "Kfz-Steuer", betrag: 200, datum: ZU + "-05" });
    await schliesse(ZU);
    await expect(fuhrparkRepository.kfzKostenSpeichern({ ...k, betrag: 800 }))
      .rejects.toThrow(/geschlossen/);
    await expect(fuhrparkRepository.kfzKostenSpeichern({ ...k, datum: OFFEN + "-05" }))
      .rejects.toThrow(/geschlossen/);
  });

  it("dans un mois OUVERT, la correction passe comme avant", async () => {
    const f = await mitFahrzeug("SP-JS 9");
    const e = await fuhrparkRepository.ereignisSpeichern({ fahrzeugId: f.id, typ: "wartung",
      datum: OFFEN + "-10", beschreibung: "Service", kosten: 300 });
    const neu = await fuhrparkRepository.ereignisSpeichern({ ...e, kosten: 900 });
    expect(neu.kosten).toBe(900);
  });
});

describe("S138-7 — le droit se demande avant le mois", () => {
  it("un appelant sans droit entend parler de son DROIT, pas du mois", async () => {
    const f = await mitFahrzeug("SP-JS 10");
    await schliesse(ZU);
    await expect(fuhrparkRepository.versicherungSpeichern({ fahrzeugId: f.id,
      versicherungsnummer: "V-1", von: ZU + "-01", beitrag: 400, rolle: "statistiker" }))
      .rejects.toThrow(/Schreibrecht/);
  });

  it("et avec le droit, c est bien le mois qui refuse", async () => {
    const f = await mitFahrzeug("SP-JS 11");
    await schliesse(ZU);
    await expect(fuhrparkRepository.versicherungSpeichern({ fahrzeugId: f.id,
      versicherungsnummer: "V-1", von: ZU + "-01", beitrag: 400, rolle: "fuhrpark" }))
      .rejects.toThrow(/geschlossen/);
  });
});

describe("R1-27 — une panne, une cloche", () => {
  it("un seul avis arrive au Fuhrpark pour un signalement", async () => {
    const f = await mitFahrzeug("SP-JS 12");
    const p = await fuhrparkRepository.panneMelden({ fahrzeugId: f.id, maId: "ma-a",
      maName: "Anna", beschreibung: "Getriebe kaputt" });
    const alle = await notificationsRepository.list({ art: "dispo", drole: "fuhrpark" });
    const glocken = alle.filter((n) => String(n.id || "").includes(p.id));
    expect(glocken, "une cle, un ecrivain").toHaveLength(1);
    expect(glocken[0].typ, "le type de TOUT le cycle de la panne").toBe("fz_panne");
  });
});

describe("S137-8 — une releve ne remonte pas le temps", () => {
  const ZUO = [{ id: "z-a", fahrzeugId: "f1", mitarbeiterId: "ma-a", mitarbeiterName: "Anna",
    von: "2026-09-10", bis: null }];

  it("une periode ouverte qui commence AVANT l ouverture en place est refusee", () => {
    const f = zuordnungPeriodeFehler({ mitarbeiterId: "ma-b", von: "2026-09-01", bis: null,
      fahrzeugId: "f1", zuordnungen: ZUO });
    expect(f).toMatch(/Übernahme kann nicht davor beginnen/);
  });

  it("la releve vers l AVANT passe, c est le §126", () => {
    expect(zuordnungPeriodeFehler({ mitarbeiterId: "ma-b", von: "2026-09-20", bis: null,
      fahrzeugId: "f1", zuordnungen: ZUO })).toBe(null);
    expect(zuordnungPeriodeFehler({ mitarbeiterId: "ma-b", von: "2026-09-10", bis: null,
      fahrzeugId: "f1", zuordnungen: ZUO }), "le MEME jour est une passation").toBe(null);
  });

  it("et un MOTIF leve le refus — l homme qui corrige l historique le dit", () => {
    expect(zuordnungPeriodeFehler({ mitarbeiterId: "ma-b", von: "2026-09-01", bis: null,
      fahrzeugId: "f1", grund: "Bruno hatte den Wagen schon ab dem 01.", zuordnungen: ZUO })).toBe(null);
  });
});

describe("S137-6 — un jour d affectation n est pas un mois entier", () => {
  const FZ = [{ id: "fz-1", kennzeichen: "SP-JS 1" }, { id: "fz-2", kennzeichen: "SP-JS 2" }];

  it("le mois donne son VRAI nombre de jours", () => {
    expect(monatsTage("2026-02")).toBe(28);
    expect(monatsTage("2024-02"), "annee bissextile").toBe(29);
    expect(monatsTage("2026-04")).toBe(30);
    expect(monatsTage("2026-07")).toBe(31);
    expect(monatsTage("pas un mois")).toBe(null);
  });

  it("une affectation d un seul jour compte UN jour, pas le mois", () => {
    const d = effizienzDatenJeFahrzeug({ fahrzeuge: FZ, monat: "2026-07",
      zuordnungen: [{ fahrzeugId: "fz-1", von: "2026-07-30", bis: "2026-07-30" }] });
    expect(d["fz-1"].einsatzTage).toBe(1);
    expect(d["fz-1"].periodeTage).toBe(31);
  });

  it("deux affectations qui se chevauchent ne comptent pas double", () => {
    const d = effizienzDatenJeFahrzeug({ fahrzeuge: FZ, monat: "2026-07",
      zuordnungen: [
        { fahrzeugId: "fz-1", von: "2026-07-01", bis: "2026-07-10" },
        { fahrzeugId: "fz-1", von: "2026-07-05", bis: "2026-07-15" },
      ] });
    expect(d["fz-1"].einsatzTage).toBe(15);
  });

  it("une periode ouverte couvre tout le reste du mois", () => {
    const d = effizienzDatenJeFahrzeug({ fahrzeuge: FZ, monat: "2026-07",
      zuordnungen: [{ fahrzeugId: "fz-2", von: "2026-07-20", bis: "" }] });
    expect(d["fz-2"].einsatzTage).toBe(12);
  });

  it("une Zuordnung sans debut n affirme aucune couverture", () => {
    const d = effizienzDatenJeFahrzeug({ fahrzeuge: FZ, monat: "2026-07",
      zuordnungen: [{ fahrzeugId: "fz-1", von: "", bis: "" }] });
    expect(d["fz-1"].einsatzTage).toBe(0);
  });
});

describe("S136-7 — un point millier n est pas un point decimal", () => {
  // `zahl` est locale a FuhrparkBereich.jsx (pas exportee) : on la lit dans la
  // source, et on la joue telle quelle. La maison tourne en node, sans DOM.
  const SRC = fs.readFileSync(
    path.resolve(process.cwd(), "src/modules/fuhrpark/components/FuhrparkBereich.jsx"), "utf8");

  it("la source ne fabrique plus « 1.234.56 »", () => {
    const i = SRC.indexOf("const zahl = ");
    expect(i).toBeGreaterThan(0);
    const corps = koerperAb(SRC, i);
    expect(corps, "les points milliers tombent avant l echange de la virgule")
      .toMatch(/replace\(\/\\\.\/g, ""\)/);
  });

  it("et les trois formes du clavier se lisent juste", () => {
    const clean = (x) => String(x ?? "").replace(/\s+/g, " ").trim();
    // La MEME expression que la source, recopiee a la lettre.
    const zahl = (s) => {
      const t = clean(String(s));
      if (t === "") return null;
      return parseFloat((t.includes(",") ? t.replace(/\./g, "") : t).replace(",", "."));
    };
    expect(zahl("1.234,56"), "allemand avec milliers").toBe(1234.56);
    expect(zahl("1234,56"), "allemand").toBe(1234.56);
    expect(zahl("1234.56"), "pave numerique").toBe(1234.56);
    expect(zahl("12.5"), "un point decimal seul ne change pas de sens").toBe(12.5);
    expect(zahl("1.234.567,89")).toBe(1234567.89);
    expect(zahl("")).toBe(null);
  });
});
