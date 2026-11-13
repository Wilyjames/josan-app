// ============================================================
//  BUGS-947 · L01 · X11 / T11 — renommer un Mitarbeiter ne le detache
//  plus de son plan, de ses confirmations, de son Zeitbefund ni de ses
//  demandes.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { umbenennenPlan, karteUmhaengen, antraegeUmbenennen, wocheUmbenennen,
  nameGeteilt, personenSchluessel } from "../../../lib/bugs947/umbenennen.js";
import { wKey } from "../../../modules/bestaetigung/logic.js";
import { dwKey } from "../../../modules/durchfuehrung/logic.js";
import { buildAbsences, isAbsent } from "../../../lib/woche.js";
import { quelle } from "../../_quelle.js";   // T36 : App.jsx + écrans sortis (Stammdaten…)

const APP = quelle();

const zelle = (gemeldet, maId) => ({ funktion: "SIPO", gemeldet, maId, abgerechnet: "", abMaId: "" });
const woche = (tag, noms) => ({ tag, monday: "2026-10-05T00:00:00.000Z",
  blocks: [{ pers: noms.map(([n, id]) => ({ perDay: [zelle(n, id), null, null, null, null, null, null] })) }] });

describe("X11 — une seule autorite pour la clef, pas une troisieme fabrique", () => {
  it("`personenSchluessel` rend EXACTEMENT ce que la maison ecrit des deux cotes", () => {
    for (const [tag, nom] of [["kw35", "Kowalski"], ["kw40", "  Anna   Klein "], ["kw01", "ÄÖÜ"]]) {
      expect(personenSchluessel(tag, nom)).toBe(wKey(tag, nom));
      expect(personenSchluessel(tag, nom)).toBe(dwKey(tag, nom));
    }
  });

  it("et comme elle, elle ne separe pas la casse (n°345)", () => {
    expect(personenSchluessel("kw35", "KOWALSKI")).toBe(personenSchluessel("kw35", "kowalski"));
  });
});

describe("X11 — aucune etape ne peut perdre une decision", () => {
  it("les cartes a clefs sont RECOPIEES : l'ancienne clef reste en place", () => {
    const conf = { "kw40_kowalski": { schichten: { "b0:t0:p0": { st: "ok" } } },
      "kw41_kowalski": { schichten: {} }, "kw40_klein": { schichten: {} } };
    const { karte, zahl } = karteUmhaengen(conf, "Kowalski", "Kowalska");
    expect(zahl).toBe(2);
    // la clef neuve porte la MEME valeur…
    expect(karte["kw40_kowalska"]).toBe(conf["kw40_kowalski"]);
    expect(karte["kw41_kowalska"]).toBeTruthy();
    // …et l'ancienne n'a pas bouge : si tout tombe ici, les deux noms repondent.
    expect(karte["kw40_kowalski"]).toBe(conf["kw40_kowalski"]);
    // les autres personnes ne sont pas touchees :
    expect(karte["kw40_klein"]).toBe(conf["kw40_klein"]);
  });

  it("une clef deja occupee n'est JAMAIS ecrasee", () => {
    const conf = { "kw40_alt": { st: "ancien" }, "kw40_neu": { st: "deja la" } };
    const { karte, zahl } = karteUmhaengen(conf, "alt", "neu");
    expect(zahl).toBe(0);
    expect(karte).toBe(conf);                       // meme objet : rien a ecrire
    expect(karte["kw40_neu"]).toEqual({ st: "deja la" });
  });

  it("un tag qui contient lui-meme un souligne ne trompe pas la clef", () => {
    // La clef se coupe au DERNIER souligne, parce que le nom est a droite.
    const conf = { "kw_40_kowalski": { st: "ok" } };
    const { karte, zahl } = karteUmhaengen(conf, "Kowalski", "Neu");
    expect(zahl).toBe(1);
    expect(karte["kw_40_neu"]).toEqual({ st: "ok" });
  });

  it("un changement de CASSE SEULE, ou d'espaces, ne touche a rien", () => {
    // `wKey` passe par `namensSchluessel` : la clef ne separe ni la casse ni
    // les espaces, donc elle n'a rien a migrer dans ce cas.
    const conf = { "kw40_kowalski": { st: "ok" } };
    const r = karteUmhaengen(conf, "kowalski", "Kowalski");
    expect(r.zahl).toBe(0);
    expect(r.karte, "une carte a ete recopiee pour rien").toBe(conf);
    expect(umbenennenPlan({ mitarbeiter: [], weeks: [], conf, id: "m1",
      alt: "kowalski", neu: "  Kowalski  " }).nichts).toBe(true);
  });
});

describe("X11 — le plan se migre ligne par ligne, et `maId` tranche l'homonymie", () => {
  it("la ligne de CETTE personne suit le nom neuf", () => {
    const w = woche("kw40", [["Kowalski", "m1"]]);
    expect(wocheUmbenennen(w, "Kowalski", "Kowalska", "m1")).toBe(1);
    expect(w.blocks[0].pers[0].perDay[0].gemeldet).toBe("Kowalska");
  });

  it("LA LIGNE D'UN HOMONYME N'EST PAS TOUCHEE", () => {
    const w = woche("kw40", [["Kowalski", "m1"], ["Kowalski", "m2"]]);
    expect(wocheUmbenennen(w, "Kowalski", "Kowalska", "m1")).toBe(1);
    expect(w.blocks[0].pers[0].perDay[0].gemeldet).toBe("Kowalska");
    expect(w.blocks[0].pers[1].perDay[0].gemeldet, "l'homonyme a ete renomme aussi").toBe("Kowalski");
  });

  it("une ligne SANS identifiant suit le nom — c'est tout ce qu'on sait d'elle", () => {
    const w = woche("kw40", [["Kowalski", ""]]);
    expect(wocheUmbenennen(w, "Kowalski", "Kowalska", "m1")).toBe(1);
    expect(w.blocks[0].pers[0].perDay[0].gemeldet).toBe("Kowalska");
  });

  it("la colonne `abgerechnet` suit elle aussi, avec SON identifiant", () => {
    const w = woche("kw40", [["Andere", "m9"]]);
    w.blocks[0].pers[0].perDay[0].abgerechnet = "Kowalski";
    w.blocks[0].pers[0].perDay[0].abMaId = "m1";
    expect(wocheUmbenennen(w, "Kowalski", "Kowalska", "m1")).toBe(1);
    expect(w.blocks[0].pers[0].perDay[0].abgerechnet).toBe("Kowalska");
    expect(w.blocks[0].pers[0].perDay[0].gemeldet).toBe("Andere");
  });

  it("une semaine vide, sans blocs, ne fait pas tomber le geste", () => {
    expect(wocheUmbenennen({ tag: "kw40" }, "a", "b", "m1")).toBe(0);
    expect(wocheUmbenennen(null, "a", "b", "m1")).toBe(0);
  });
});

describe("X11 — les demandes, et les absences qui en DERIVENT", () => {
  it("l'Antrag porte le nom neuf", () => {
    const a = [{ id: "a1", name: "Kowalski", typ: "urlaub", status: "genehmigt", von: "2026-10-06", bis: "2026-10-07" },
      { id: "a2", name: "Klein", typ: "krank", status: "genehmigt", von: "2026-10-06" }];
    const { antraege, zahl } = antraegeUmbenennen(a, "Kowalski", "Kowalska");
    expect(zahl).toBe(1);
    expect(antraege[0].name).toBe("Kowalska");
    expect(antraege[1]).toBe(a[1]);
  });

  it("ET L'ABSENCE SUIT TOUTE SEULE — c'est pourquoi `abs` n'est pas un magasin", () => {
    const a = [{ name: "Kowalski", typ: "urlaub", status: "genehmigt", von: "2026-10-06", bis: "2026-10-06" }];
    const jour = new Date(2026, 9, 6);
    expect(isAbsent(buildAbsences(a), "Kowalski", jour)).toBeTruthy();
    const { antraege } = antraegeUmbenennen(a, "Kowalski", "Kowalska");
    const neu = buildAbsences(antraege);
    expect(isAbsent(neu, "Kowalska", jour), "l'absence n'a pas suivi le nom").toBeTruthy();
    expect(isAbsent(neu, "Kowalski", jour)).toBeFalsy();
  });
});

describe("X11 — les homonymes sont la limite, et elle est DITE", () => {
  it("`nameGeteilt` voit un autre porteur, et ne se compte pas soi-meme", () => {
    const ma = [{ id: "m1", name: "Kowalski" }, { id: "m2", name: "Kowalski" }, { id: "m3", name: "Klein" }];
    expect(nameGeteilt(ma, "Kowalski", "m1")).toBe(true);
    expect(nameGeteilt(ma, "Klein", "m3")).toBe(false);
    expect(nameGeteilt(ma, "Niemand", "m1")).toBe(false);
  });

  it("quand le nom est partage, les TROIS cartes sont laissees intactes — et le plan migre quand meme", () => {
    const ma = [{ id: "m1", name: "Kowalski" }, { id: "m2", name: "Kowalski" }];
    const conf = { "kw40_kowalski": { st: "ok" } };
    const p = umbenennenPlan({ mitarbeiter: ma, weeks: [woche("kw40", [["Kowalski", "m1"], ["Kowalski", "m2"]])],
      conf, wa: conf, durchfuehrung: conf, antraege: [{ name: "Kowalski" }], id: "m1",
      alt: "Kowalski", neu: "Kowalska" });
    expect(p.geteilt).toBe(true);
    expect(p.zahlen.conf).toBe(0);
    expect(p.zahlen.wa).toBe(0);
    expect(p.zahlen.durchfuehrung).toBe(0);
    expect(p.conf).toBe(conf);                      // pas touchee du tout
    // le plan, lui, est sans ambiguite : une seule des deux lignes bouge.
    expect(p.zahlen.plan).toBe(1);
    expect(p.wochen).toHaveLength(1);
  });

  it("le nom de DESTINATION deja porte compte aussi", () => {
    const ma = [{ id: "m1", name: "Kowalski" }, { id: "m2", name: "Kowalska" }];
    const p = umbenennenPlan({ mitarbeiter: ma, weeks: [], conf: { "kw40_kowalski": 1 },
      id: "m1", alt: "Kowalski", neu: "Kowalska" });
    expect(p.geteilt).toBe(true);
    expect(p.zahlen.conf).toBe(0);
  });
});

describe("X11 — le plan complet, et le site qui l'appelle", () => {
  it("les cinq magasins bougent ensemble dans le cas ordinaire", () => {
    const ma = [{ id: "m1", name: "Kowalski" }];
    const cle = personenSchluessel("kw40", "Kowalski");
    const p = umbenennenPlan({
      mitarbeiter: ma,
      weeks: [woche("kw40", [["Kowalski", "m1"]]), woche("kw41", [["Klein", "m2"]])],
      conf: { [cle]: { st: "conf" } },
      wa: { [cle]: { st: "wa" } },
      durchfuehrung: { [cle]: { schichten: { "b0:t0:p0": { st: "ok" } } } },
      antraege: [{ name: "Kowalski", typ: "urlaub" }],
      id: "m1", alt: "Kowalski", neu: "Kowalska" });
    expect(p.geteilt).toBe(false);
    expect(p.zahlen).toEqual({ plan: 1, wochen: 1, conf: 1, wa: 1, durchfuehrung: 1, antraege: 1 });
    const neu = personenSchluessel("kw40", "Kowalska");
    expect(p.conf[neu]).toEqual({ st: "conf" });
    expect(p.durchfuehrung[neu].schichten["b0:t0:p0"]).toEqual({ st: "ok" });
    // seule la semaine qui porte la personne est a reecrire :
    expect(p.wochen.map((x) => x.tag)).toEqual(["kw40"]);
  });

  it("un magasin absent (null) ne fait pas tomber le geste", () => {
    const p = umbenennenPlan({ mitarbeiter: [{ id: "m1", name: "A" }], weeks: null,
      conf: null, wa: undefined, durchfuehrung: null, antraege: null,
      id: "m1", alt: "A", neu: "B" });
    expect(p.nichts).toBe(true);
  });

  it("`upd` appelle la migration sur le NOM, et seulement sur le nom", () => {
    const l = (APP.match(/^.*if\(f==="name"&&mitarbeiterUmbenennen\).*$/m) || [""])[0];
    expect(l).not.toBe("");
    expect(l).toContain("const um=mitarbeiterUmbenennen(id,alt,wert);");
    // la migration part APRES l'ecriture du nom, et l'ancien nom est encore
    // connu (`alt`) : c'est la seule place ou les deux existent.
    const i = APP.indexOf("const upd=async(id,f,v)=>{");
    const corps = APP.slice(i, APP.indexOf("if(f===\"start\"){", i));
    expect(corps).toContain("await mitarbeiterSchreiben(");
    expect(corps.indexOf("await mitarbeiterSchreiben("))
      .toBeLessThan(corps.indexOf("mitarbeiterUmbenennen(id,alt,wert)"));
  });

  it("et il DIT ce qui a suivi, ou ce qui n'a pas pu suivre", () => {
    const l = (APP.match(/^.*if\(f==="name"&&mitarbeiterUmbenennen\).*$/m) || [""])[0];
    expect(l).toContain("um.geteilt");
    expect(l).toContain("folgen NICHT");
    expect(l).toContain("wurden mitgeführt");
  });

  it("le geste est cable de bout en bout : App → Dispo → Stammdaten", () => {
    expect(APP).toContain("const shared={mitarbeiterUmbenennen,");
    expect(APP).toContain("setDemoMode,updateWeek,mitarbeiterUmbenennen}){");
    // le Zeitbefund s'ecrit dans SES trois endroits : le cache du module, l'etat
    // React et le magasin.
    const l = (APP.match(/^.*const mitarbeiterUmbenennen=.*$/m) || [""])[0];
    expect(l).toContain("setDurchfuehrung(p.durchfuehrung);setDurchfuehrungState(p.durchfuehrung);");
    expect(l).toContain("sSet(\"state:durchfuehrung\",p.durchfuehrung)");
    expect(l).toContain(".catch(");
    // le plan passe par `updateWeek`, qui persiste la semaine :
    expect(l).toContain("p.wochen.forEach(x=>updateWeek(x.tag,w=>{wocheUmbenennen(w,alt,neu,mid);}));");
  });

  it("AVANT, rien de tout cela n'existait", () => {
    // La preuve par l'ancien code : `upd` ne connaissait que deux suites au
    // changement d'un champ — l'adresse et le journal.
    expect(APP).not.toMatch(/const upd=async\(id,f,v\)=>\{[^]{0,400}?if\(f==="start"\)/);
    expect(APP).toContain("if(f===\"name\"&&mitarbeiterUmbenennen)");
  });
});
