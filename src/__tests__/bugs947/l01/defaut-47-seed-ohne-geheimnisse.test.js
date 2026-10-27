// ============================================================
//  BUGS-947 · L01 · defaut 47 (route par L16) — LE FICHIER REMIS AUX
//  EMPLOYES NE PORTE PLUS NI PIN NI TAUX HORAIRE.
//
//  `exportSeedApp` fabrique un HTML autonome, et son toast dit a quoi il
//  sert : « an die Mitarbeiter weitergeben ». Il embarquait
//
//      stammdaten:{...data.stammdaten, dispoPin:"x…", rollen:{...ROLLEN_DEF}}
//
//  c'est-a-dire une LISTE NOIRE de deux champs, et tout le reste. Dans un
//  fichier remis a chaque salarie partaient donc les `loehne` de toute la
//  maison, et par fiche le `pin` du collegue, son `tel`, son domicile
//  (`start`), son `geburtstag` et son contact d'urgence. Un salarie
//  ouvrait le fichier, lisait le PIN d'un collegue, se connectait a sa
//  place.
//
//  L16 signalait qu'`exportSeedApp` n'avait AUCUN banc. Celui-ci est
//  ecrit pour qu'un champ sensible ne puisse pas revenir sans faire
//  rougir une mesure : il part de donnees vraies et verifie la SORTIE,
//  pas la forme du code — une liste blanche qu'on elargirait par
//  inadvertance serait prise sur le fait.
// ============================================================
import { describe, expect, it } from "vitest";
import { koerperAb } from "../../_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive (_fenster.js porte la loi)
import { readFileSync } from "node:fs";
import { seedStammdaten, SEED_VERBOTEN, SEED_VERBOTEN_MA, SEED_MITARBEITER_FELDER } from "../../../lib/bugs947/seedAusgabe.js";
import { ROLLEN_DEF } from "../../../lib/roles.js";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

// Des stammdaten comme la maison en porte, avec tout ce qui est sensible.
const sd = () => ({
  mitarbeiter: [
    { id: "m1", name: "Ali Yilmaz", pin: "4711", tel: "+49170123", start: "Musterweg 3, 44139 Dortmund",
      geburtstag: "1988-02-29", notfallName: "Ayse", notfallTel: "+49170999", sprache: "tr", setupOk: true },
    { id: "m2", name: "Bernd Meier", pin: "1234", tel: "+49171555", sprache: "de" },
  ],
  loehne: { m1: { std: 17.5 }, m2: { std: 21 } },
  noten: { m1: "unzuverlässig" },
  kunden: [{ name: "Kunde A", tel: "+4930111" }],
  kundenStammdaten: [{ name: "Kunde B" }],
  chefTel: "+49172000",
  schreibrechte: { lohn: ["chefin"] },
  verbunden: { m1: ["x"] },
  austritte: { m2: "2026-01-31" },
  funktionsZusaetze: { m1: 2 },
  fuelBudget: 900,
  dispoPin: "2026",
  rollen: { chefin: "9999", lohn: "8888" },
  zuschlaege: { feiertage: ["2026-01-01"], sa: 1.25, so: 1.5 },
  baustellenAdr: { "T12-C": "Bahnhofstr. 1" },
  funktionen: ["SIPO", "SAKRA"],
  preis: 2, verbrauch: 8, psa: { SIPO: ["Warnweste"] }, istToleranz: 15,
});

const seed = () => seedStammdaten(sd(), { dispoPin: "xabc123", rollen: ROLLEN_DEF });

describe("defaut 47 · ce qui NE PART PLUS", () => {
  it("AUCUN PIN de salarie ne quitte la maison", () => {
    for (const m of seed().mitarbeiter) {
      expect(m.pin, `la fiche ${m.name} porte encore un pin`).toBe(undefined);
    }
    // Et le mot "4711" n'apparait nulle part dans le seed serialise.
    expect(JSON.stringify(seed())).not.toContain("4711");
    expect(JSON.stringify(seed())).not.toContain("1234");
  });

  it("les taux horaires ne quittent pas la maison", () => {
    expect(seed().loehne).toBe(undefined);
    expect(JSON.stringify(seed())).not.toContain("17.5");
  });

  it("aucun des champs de haut niveau interdits ne part", () => {
    const s = seed();
    for (const k of SEED_VERBOTEN) {
      expect(s[k], `le seed porte encore ${k}`).toBe(undefined);
    }
  });

  it("aucun champ personnel de fiche ne part", () => {
    for (const m of seed().mitarbeiter) {
      for (const k of SEED_VERBOTEN_MA) {
        expect(m[k], `la fiche porte encore ${k}`).toBe(undefined);
      }
    }
  });

  it("les notes portees sur les gens ne partent pas", () => {
    expect(JSON.stringify(seed())).not.toContain("unzuverlässig");
  });

  it("les REGLES de majoration restent a la maison, les jours feries partent", () => {
    expect(seed().zuschlaege).toEqual({ feiertage: ["2026-01-01"] });
    expect(seed().zuschlaege.sa).toBe(undefined);
    expect(seed().zuschlaege.so).toBe(undefined);
  });

  it("les deux portes de la Disposition restent fermees", () => {
    const s = seed();
    // 27.10.2026 (R3.2) : le seed ne porte plus AUCUN dispoPin (connexion PIN éteinte).
    expect(s.dispoPin).toBeUndefined();
    // ROLLEN_DEF ne porte que des PIN VIDES : aucune role ne s'ouvre.
    expect(Object.values(s.rollen).every((v) => v === "")).toBe(true);
    expect(JSON.stringify(s.rollen)).not.toContain("9999");
  });
});

describe("defaut 47 · ce qui part encore, pour que le plan se lise", () => {
  it("l'identite minimale de chaque personne", () => {
    expect(seed().mitarbeiter[0]).toEqual({ id: "m1", name: "Ali Yilmaz", sprache: "tr", setupOk: true });
    expect(seed().mitarbeiter[1]).toEqual({ id: "m2", name: "Bernd Meier", sprache: "de" });
  });

  it("la liste des champs de fiche est COURTE et nommee", () => {
    expect(SEED_MITARBEITER_FELDER).toEqual(["id", "name", "sprache", "setupOk"]);
  });

  it("ce dont la lecture du plan a besoin est bien la", () => {
    const s = seed();
    expect(s.baustellenAdr).toEqual({ "T12-C": "Bahnhofstr. 1" });
    expect(s.funktionen).toEqual(["SIPO", "SAKRA"]);
    expect(s.psa).toEqual({ SIPO: ["Warnweste"] });
    expect(s.preis).toBe(2);
    expect(s.verbrauch).toBe(8);
    expect(s.istToleranz).toBe(15);
  });

  it("une entree absente ne fabrique pas une cle vide", () => {
    const s = seedStammdaten({ mitarbeiter: [] }, { dispoPin: "x", rollen: ROLLEN_DEF });
    expect("preis" in s).toBe(false);
    expect(s.mitarbeiter).toEqual([]);
    expect(s.zuschlaege).toBe(undefined);
  });

  it("des stammdaten absentes ne jettent pas", () => {
    expect(seedStammdaten(null, { dispoPin: "x", rollen: ROLLEN_DEF }).mitarbeiter).toEqual([]);
    expect(seedStammdaten(undefined).mitarbeiter).toEqual([]);
  });

  it("LA LISTE EST BLANCHE, PAS NOIRE : un champ inconnu ne passe pas", () => {
    // Le champ que quelqu'un ajoutera demain aux stammdaten.
    const s = seedStammdaten({ ...sd(), neuesGeheimnis: "bankverbindung" }, { dispoPin: "x", rollen: ROLLEN_DEF });
    expect(s.neuesGeheimnis).toBe(undefined);
    expect(JSON.stringify(s)).not.toContain("bankverbindung");
    // Idem sur une fiche.
    const f = seedStammdaten({ mitarbeiter: [{ id: "m1", name: "A", iban: "DE00" }] }, { dispoPin: "x", rollen: ROLLEN_DEF });
    expect(f.mitarbeiter[0].iban).toBe(undefined);
  });
});

describe("defaut 47 · l'ecran passe bien par la liste blanche", () => {
  it("l'ancien etalement de stammdaten a disparu d'exportSeedApp", () => {
    expect(APP).not.toContain('stammdaten:{...data.stammdaten,dispoPin:"x"+Math.random().toString(36).slice(2,10),rollen:{...ROLLEN_DEF}},');
    expect(APP).toContain('stammdaten:seedStammdaten(data.stammdaten,{rollen:ROLLEN_DEF}),');
    expect(APP).not.toContain('dispoPin:"x"+Math.random()');
  });

  it("le fichier reste bien celui qu'on remet aux employes", () => {
    const i = APP.indexOf("function exportSeedApp(data,hinweise,toast){");
    expect(i).toBeGreaterThan(-1);
    expect(koerperAb(APP, i)).toContain("App-Datei mit eingebetteten Daten erzeugt — an die Mitarbeiter weitergeben");
  });
});

describe("defaut 47 · un code absent n'est jamais un code universel", () => {
  // 27.10.2026 (R3.2) : la porte PIN est éteinte — plus strict que « refuser une fiche sans PIN ».
  it("la connexion d'un salarie par PIN est eteinte", () => {
    expect(APP).not.toContain('if(!m||pin!==(m.pin||"0000"))return false;');
    expect(APP).not.toContain('setSession({role:"ma",name})');
    expect(APP).toContain("      onMA={()=>{");
  });

  it("la porte master par PIN est eteinte", () => {
    expect(APP).not.toContain('if(p===String(sd?.dispoPin||"2026")){');
    expect(APP).not.toContain("sd.dispoPin");
    expect(APP).toContain('return "PIN-Anmeldung ist abgeschaltet');
  });

  it("CONSEQUENCE ASSUMEE : le fichier remis n'a plus de connexion", () => {
    // Le seed ne porte aucun pin, et la porte refuse une fiche sans pin :
    // les deux faits ensemble ferment l'acces au fichier distribue. C'est
    // une DECISION, ecrite dans RAPPORT-L01.md, pas un oubli.
    for (const m of seed().mitarbeiter) expect(m.pin).toBe(undefined);
    expect(APP).toContain("        return false;\n      }}\n      />}");
  });
});

describe("ET LES CHAMPS QUE L16 NOMME, UN PAR UN", () => {
  it("`email` ne sort pas — nomme par L16, et la liste blanche le prouve", () => {
    // L16 nomme cinq champs : pin, tel, notfallName, notfallTel, email.
    // Les quatre premiers sont aussi dans SEED_VERBOTEN_MA ; `email` ne l'est
    // pas, et il n'a pas a l'etre : la sortie est une liste BLANCHE, pas une
    // liste noire. Un champ absent de SEED_MITARBEITER_FELDER ne sort pas,
    // qu'on ait pense a l'interdire ou non. C'est la difference qui compte,
    // et c'est pour cela que la forme du correctif a ete choisie ainsi.
    expect(SEED_MITARBEITER_FELDER).not.toContain("email");
    const sd = { mitarbeiter: [{ id: "m1", name: "Kowalski", email: "k@josan.de",
      pin: "4711", tel: "+4915112345", notfallName: "Eva", notfallTel: "+49151999",
      sprache: "de", setupOk: true, geheimNeu: "un champ que personne n'a prevu" }] };
    const out = seedStammdaten(sd, {});
    const ma = out.mitarbeiter[0];
    expect(Object.keys(ma).sort()).toEqual(["id", "name", "setupOk", "sprache"]);
    for (const f of ["email", "pin", "tel", "notfallName", "notfallTel", "geheimNeu"])
      expect(ma[f], `${f} est sorti`).toBeUndefined();
    // et la preuve par le TEXTE rendu : l'adresse n'y est nulle part.
    expect(JSON.stringify(out)).not.toContain("k@josan.de");
    expect(JSON.stringify(out)).not.toContain("4711");
  });
});
