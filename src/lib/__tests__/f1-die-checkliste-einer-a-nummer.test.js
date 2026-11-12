// ============================================================
//  F1 · 29.09.2026 — UNE CHECKLISTE PAR A-NUMMER (Wortlaut 246, 247, 245).
//
//  LE FAIT, mesuré sur a54b211d. La Checkliste se bâtissait sur la GRAPPE du
//  registre, et la grappe se forme aussi par le NOM : deux Aufträge du même
//  chantier, deux A-Nummern, tombaient dans UNE fiche, jours et matériel
//  mêlés. Son SOLL se rangeait ligne par ligne (un article du catalogue en A,
//  un jour « fremd » en B), si bien qu'une même fiche remplissait A ET B. La
//  Betra n'avait aucune source (« Betra-Nummern führt die App nicht »), et la
//  SiPla ne rendait que la première des valeurs vues.
//
//  CE QUE LE PROPRIÉTAIRE A DIT (clause 246) : « le checkliste ne se fait que sur un
//  chantier qui a un A-nummer unique … un chekliste par baustelle dans son
//  einsatzzeitraum. si le auftrag est de josan tu remplis le A … si le auftrag
//  est d'une fremdfirma c'est le B … le soll doit tjrs etre übernommen du
//  wochenplan … le nom … c'est celui du spalte abgerechnet als ». Et (247) :
//  « le betra doit tjrs ce prendre dans schicht detail ».
//
//  DEUX ÉTAGES.
//    UNITÉ  — la grappe restreinte, le choix de l'A-Nummer, la section de
//             l'Auftrag, la Betra et la SiPla, le nom « abgerechnet als ».
//    CHAÎNE — le brouillon passe la VRAIE porte des documents contre un
//             serveur versionné (le vrai storage.js) : deux A-Nummern d'une
//             même AKTE font deux chaînes ; puis le vrai moteur PDF mesure la
//             feuille, et le SOLL y sort en gras.
//
//  DONNÉES INVENTÉES : « Musterstrecke Süd », « Muster Bahn AG »,
//  « Fremdbau Muster GmbH », « A-MUSTER-10 ». Rien de cela n'existe.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { emptyBlock } from "../woche.js";

vi.mock("../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test",
  sitzungOertlichSchliessen: () => {},
}));

// L'arbre des modules se paie AVANT la montre (le premier essai ne doit pas
// être facturé du chargement de jspdf) : on charge, puis on repart à neuf.
await import("../checkliste.js");
await import("../dokument/ablage.js");
await import("../dokument/pdf.js");
vi.resetModules();

const L = await import("../checkliste.js");

// ------------------------------------------------------------
//  LE MONDE : UN CHANTIER, DEUX AUFTRÄGE, DEUX SEMAINES.
//
//  Semaine 1, un seul Kasten « Musterstrecke Süd » :
//    lun.–mer. A-MUSTER-10 (Auftrag de JOSAN, Betra et SiPla au Schicht-Detail)
//    jeu.      A-MUSTER-20 (Auftrag d'une Fremdfirma, Sh2 prévu)
//    ven.      travaillé, SANS A-Nummer — il n'appartient à aucune Checkliste.
//  Semaine 2 : lun.–mar. A-MUSTER-10 encore, une seconde Betra.
//  Le mardi de la semaine 1, Anna Muster est « gemeldet » et Berta Muster
//  « abgerechnet » : c'est BERTA qui doit paraître (Wortlaut 245).
// ------------------------------------------------------------
const NAME = "Musterstrecke Süd";
const KUNDE = "Muster Bahn AG";
const A10 = "A-MUSTER-10", A20 = "A-MUSTER-20";
const FREMDFIRMA = "Fremdbau Muster GmbH";

function woche(tag, monday, tage) {
  const b = emptyBlock();
  b.addr = "Musterweg 2, 99999 Musterstadt";
  const pers = [{ perDay: Array(7).fill(null).map(() => ({})) }, { perDay: Array(7).fill(null).map(() => ({})) }];
  for (const [d, anr, z] of tage) {
    b.titles[d] = NAME;
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: KUNDE, anr: anr || "", ap: "Muster Ansprech · 0000 000000" };
    if (z) b.days[d].z = z;
    pers[0].perDay[d] = { gemeldet: "Anna Muster", funktion: "150 SA" };
    pers[1].perDay[d] = { gemeldet: "Cem Muster", funktion: "200 ARB" };
  }
  b.pers = pers;
  return { tag, monday, blocks: [b] };
}
const W1 = () => {
  const w = woche("03.08-09.08.26", new Date(2026, 7, 3).toISOString(), [
    [0, A10, { eigentum: { massnahme: "josan" }, betra: "BETRA-MUSTER-1", sipla: "SIPLA-MUSTER-1" }],
    [1, A10, null], [2, A10, null],
    [3, A20, { eigentum: { massnahme: "fremd", firma: FREMDFIRMA } }],
    [4, "", null],
  ]);
  // le mardi : gemeldet Anna, abgerechnet Berta
  w.blocks[0].pers[0].perDay[1] = { gemeldet: "Anna Muster", abgerechnet: "Berta Muster", funktion: "150 SA" };
  w.blocks[0].mat = [
    { tag: 0, name: "FA Muster 600", menge: "600", einheit: "m" },
    { tag: 3, name: "SH2 Scheibe", artikelId: "std-sh2-scheibe", menge: "6", einheit: "Stk" },
  ];
  return w;
};
const W2 = () => woche("10.08-16.08.26", new Date(2026, 7, 10).toISOString(), [
  [0, A10, { betra: "BETRA-MUSTER-2" }], [1, A10, null],
]);
const WEEKS = () => [W1(), W2()];
const grappe = (weeks = WEEKS()) => L.checklisteGrappen({ weeks })[0];
const bund = (anr, weeks = WEEKS()) => L.postfachDerGruppe(weeks, { ...grappe(weeks), nurAnr: anr }, null);
const entwurf = (anr, weeks = WEEKS(), akte = "AKTE-2026-0100") => L.checklisteEntwurf(bund(anr, weeks), { akte });

afterEach(() => { vi.unstubAllGlobals(); });

// ============================================================
describe("UNITÉ · ① la grappe restreinte ne garde que les jours de SON A-Nummer", () => {
  it("un seul registre, deux A-Nummern : la grappe les porte toutes les deux", () => {
    expect(grappe().anrs.slice().sort()).toEqual([A10, A20]);
  });

  it("A-MUSTER-10 : cinq jours sur deux semaines, sans le jeudi ni le vendredi", () => {
    const b = bund(A10);
    expect(b.anr).toBe(A10);
    expect(b.anrs).toEqual([A10]);
    expect(b.ln.tage.length, "3 + 2 jours").toBe(5);
    expect(b.wochen).toEqual(["03.08-09.08.26", "10.08-16.08.26"]);
    expect(b.einsaetze.every((e) => e.anr === A10), "aucun Einsatz d'un autre Auftrag").toBe(true);
    expect(L.gabaritDatum(b.zeitraum.von)).toBe("03.08.2026");
    expect(L.gabaritDatum(b.zeitraum.bis)).toBe("11.08.2026");
  });

  it("le matériel suit le jour : le FA reste à A-MUSTER-10, le Sh2 part à A-MUSTER-20", () => {
    expect(bund(A10).material.map((m) => m.name)).toEqual(["FA Muster 600"]);
    expect(bund(A20).material.map((m) => m.name)).toEqual(["SH2 Scheibe"]);
  });

  it("le jour sans A-Nummer est NOMMÉ, et l'autre A-Nummer est dite", () => {
    const b = bund(A10);
    expect(b.ohneAnr.map((t) => L.gabaritTag(t.dd))).toEqual(["07.08."]);
    expect(b.andereAnrs).toEqual([A20]);
  });

  it("sans restriction, rien ne change pour l'Akte et la LNW : toute la grappe", () => {
    const b = L.postfachDerGruppe(WEEKS(), grappe(), null);
    expect(b.anr, "aucune A-Nummer choisie").toBeNull();
    expect(b.anrs.slice().sort()).toEqual([A10, A20]);
    expect(b.ln.tage.length, "les sept jours de la grappe, 5 + 2").toBe(7);
    expect(b.ohneAnr, "le relevé n'a de sens que restreint").toEqual([]);
  });
});

// ============================================================
describe("UNITÉ · ② le choix de l'A-Nummer : ce que le geste désigne, et rien de plus", () => {
  it("depuis le Postfach, le Kasten porte deux A-Nummern : l'humain choisit", () => {
    const w = L.checklisteAnrWahl(WEEKS(), grappe(), { baustelleKey: "03.08-09.08.26|0" });
    expect(w.anrs.map((a) => [a.anr, a.tage])).toEqual([[A10, 5], [A20, 1]]);
    expect(w.anrs[0].text).toBe("03.08. - 05.08., 10.08. - 11.08.");
    expect(w.vorgabe, "on ne choisit pas à sa place").toBeNull();
    expect(w.ohneAnr).toBe(1);
  });

  it("depuis une Schicht, le JOUR désigne son A-Nummer", () => {
    expect(L.checklisteAnrWahl(WEEKS(), grappe(), { baustelleKey: "03.08-09.08.26|0", tag: 3 }).vorgabe).toBe(A20);
    expect(L.checklisteAnrWahl(WEEKS(), grappe(), { baustelleKey: "03.08-09.08.26|0", tag: 0 }).vorgabe).toBe(A10);
  });

  it("un Kasten qui n'en porte qu'une la désigne ; le lundi 0 est une valeur, pas une absence", () => {
    expect(L.checklisteAnrWahl(WEEKS(), grappe(), { baustelleKey: "10.08-16.08.26|0" }).vorgabe).toBe(A10);
  });
});

// ============================================================
describe("UNITÉ · ③ la section est celle de l'Auftrag, l'autre dit « entfällt »", () => {
  it("Auftrag de JOSAN : A se remplit du Wochenplan, B tombe cellule par cellule", () => {
    const e = entwurf(A10);
    expect(e.sektion).toBe("A");
    expect(e.auftrag).toBe(L.AUFTRAG.JOSAN);
    // Wortlaut 254 : la ligne EST l'article planifié, et son SOLL la quantité du plan.
    //  22.10.2026 · A14 — `schluessel` EST ENTRÉ DANS LA LIGNE, et ce banc le
    //  nomme plutôt que de l'ignorer. Le `nr` est une POSITION dans le plan ;
    //  depuis que la case OK se coche (note 29 amendée), une coche rangée sur
    //  le numéro migrerait d'un article à l'autre au premier changement de
    //  plan. Elle se range donc sur cette clé. Ici, « FA Muster 600 » n'a pas
    //  d'artikelId : sa clé est son NOM normalisé, et c'est tout ce que la
    //  maison sait de lui.
    expect(e.tabellen.a4, "une ligne par article planifié, rien de plus")
      .toEqual([{ nr: "A.4.1", schluessel: "n:fa muster 600", material: "FA Muster 600", soll: "600 m", ist: null }]);
    const b = [...e.tabellen.b1, ...e.tabellen.b2, ...e.tabellen.b3, ...e.tabellen.b4];
    expect(b.length, "les huit lignes de contrôle de B existent toujours, et UNE ligne de matériel").toBe(9);
    expect(b.every((z) => z.entfaellt === true)).toBe(true);
    expect(b.every((z) => ("soll" in z ? z.soll === L.ENTFAELLT && z.ist === L.ENTFAELLT : z.angabe === L.ENTFAELLT))).toBe(true);
  });

  it("Auftrag d'une Fremdfirma : B se remplit, la firme est nommée, A tombe", () => {
    const e = entwurf(A20);
    expect(e.sektion).toBe("B");
    expect(e.tabellen.b2.find((z) => z.nr === "B.2.1").angabe).toBe(FREMDFIRMA);
    //  Celui-ci, lui, EST au catalogue : sa clé vient de l'artikelId, donc un
    //  renommage ne lui ferait pas perdre sa coche (A14).
    expect(e.tabellen.b4, "le Sh2 de la maison suit l'Auftrag, sur SA ligne")
      .toEqual([{ nr: "B.4.1", schluessel: "a:std-sh2-scheibe", material: "SH2 Scheibe", soll: "6 Stk", ist: null }]);
    const a = [...e.tabellen.a1, ...e.tabellen.a2, ...e.tabellen.a3, ...e.tabellen.a4];
    expect(a.length, "les huit lignes de contrôle de A existent toujours, et UNE ligne de matériel").toBe(9);
    expect(a.every((z) => z.entfaellt === true)).toBe(true);
  });

  it("propriété inconnue : AUCUNE section ne se remplit, et la fiche ne sort pas", () => {
    const weeks = WEEKS();
    delete weeks[0].blocks[0].days[0].z.eigentum;
    const e = entwurf(A10, weeks);
    expect(e.sektion).toBeNull();
    expect(e.auftrag).toBe(L.AUFTRAG.UNBEKANNT);
    const alle = [...e.tabellen.a4, ...e.tabellen.b4];
    expect(alle.map((z) => z.nr), "une ligne par section, pas le matériel recopié deux fois").toEqual(["A.4", "B.4"]);
    expect(alle.every((z) => z.soll === null && z.entfaellt !== true), "ni rempli, ni « entfällt » : à compléter").toBe(true);
    const m = e.zuErgaenzen.find((z) => z.feld === "auftrag");
    expect(m.pflicht, "jamais JOSAN par habitude").toBe(true);
    // 01.10.2026 : le menu Eigentum a quitté le Schicht-Detail ; le motif ne
    // renvoie plus qu'au Baustellenkasten, seul endroit où l'on tranche.
    expect(m.grund, "le motif renvoie vers un menu qui n'existe plus").not.toContain("Schicht-Detail");
    expect(m.grund, "Wortlaut 254 : le motif nomme le Baustellenkasten").toContain("Baustellenkasten");
  });

  it("des jours qui se contredisent ne choisissent pas non plus", () => {
    const weeks = WEEKS();
    weeks[1].blocks[0].days[1].z = { eigentum: { massnahme: "fremd", firma: FREMDFIRMA } };
    const e = entwurf(A10, weeks);
    expect(e.auftrag).toBe(L.AUFTRAG.GEMISCHT);
    expect(e.sektion).toBeNull();
    expect(e.zuErgaenzen.find((z) => z.feld === "auftrag").pflicht).toBe(true);
  });

  it("sans A-Nummer unique, la fiche ne sort pas — et le motif est écrit", () => {
    const toute = L.checklisteEntwurf(L.postfachDerGruppe(WEEKS(), grappe(), null), { akte: null });
    const m = toute.zuErgaenzen.find((z) => z.feld === "anr" && z.pflicht);
    expect(m.label).toContain(A10);
    expect(m.label).toContain(A20);
    expect(toute.anr, "deux A-Nummern ne font pas une identité").toBeNull();
    const w = WEEKS().slice(1);
    for (const d of w[0].blocks[0].days) if (d) d.anr = "";
    const ohne = L.checklisteEntwurf(L.postfachDerGruppe(w, L.checklisteGrappen({ weeks: w })[0], null), { akte: null });
    expect(ohne.zuErgaenzen.find((z) => z.feld === "anr").pflicht).toBe(true);
  });

  it("le jour sans A-Nummer entre à la liste « à compléter », daté", () => {
    expect(entwurf(A10).zuErgaenzen.find((z) => z.feld === "anr").label).toBe("Tage ohne A-Nummer: 07.08.");
  });
});

// ============================================================
describe("UNITÉ · ④ Betra et SiPla viennent du Schicht-Detail, toutes, dans l'ordre des jours", () => {
  it("A.3.1 porte les deux Betra de l'A-Nummer, A.3.2 sa SiPla", () => {
    const e = entwurf(A10);
    expect(e.tabellen.a3.find((z) => z.nr === "A.3.1").angabe).toBe("BETRA-MUSTER-1, BETRA-MUSTER-2");
    expect(e.tabellen.a3.find((z) => z.nr === "A.3.2").angabe).toBe("SIPLA-MUSTER-1");
    expect(e.zuErgaenzen.some((z) => z.feld === "betra"), "rien ne manque").toBe(false);
  });

  it("la Betra d'un autre Auftrag n'entre pas ; absente, elle se dit, sous SON numéro", () => {
    const e = entwurf(A20);
    expect(e.tabellen.b3.find((z) => z.nr === "B.3.1").angabe).toBeNull();
    expect(e.zuErgaenzen.find((z) => z.feld === "betra").label).toBe("B.3.1 Betra");
  });
});

// ============================================================
describe("UNITÉ · ⑤ le nom est celui de la colonne « abgerechnet als » (Wortlaut 245)", () => {
  it("le mardi, Berta paraît, et Anna n'y paraît pas", () => {
    const p = entwurf(A10).tabellen.personal;
    const berta = p.filter((z) => z.mitarbeiter === "Berta Muster");
    expect(berta.map((z) => z.einsatzdatum)).toEqual(["04.08."]);
    const anna = p.filter((z) => z.mitarbeiter === "Anna Muster");
    expect(anna.some((z) => z.einsatzdatum.includes("04.08.")), "le gemeldet ne remplace pas l'abgerechnet").toBe(false);
  });

  it("le personnel planifié est MIS EN AVANT en A.2.1", () => {
    const z = entwurf(A10).tabellen.a2.find((r) => r.nr === "A.2.1");
    expect(z.angabe).toBe("150 SA (1), 200 HELFER (1) · Personal-Anlage");
    expect(z.hervorheben).toEqual(["angabe"]);
  });
});

// ============================================================
//  CHAÎNE — la vraie porte, contre un serveur versionné.
// ============================================================
function welt() {
  const tisch = new Map();
  vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {}, removeItem: () => {} });
  vi.stubGlobal("window", {
    addEventListener: () => {},
    storage: {
      async get(key) { const r = tisch.get(key); return r ? { value: r.value, version: r.version, da: true } : null; },
      async set(key, value, erwartung) {
        const r = tisch.get(key);
        if (erwartung && erwartung.v != null && erwartung.da) {
          if (!r || r.version !== erwartung.v) { const k = new Error("Kollision: " + key); k.kollision = true; throw k; }
          tisch.set(key, { value, version: r.version + 1 });
          return { version: r.version + 1 };
        }
        const v = (r ? r.version : 0) + 1;
        tisch.set(key, { value, version: v });
        return { version: v };
      },
      subscribe() { return () => {}; },
    },
  });
  return { lies: (key) => { const r = tisch.get(key); return r ? JSON.parse(r.value) : null; } };
}

describe("CHAÎNE · deux A-Nummern d'une même AKTE font deux chaînes", () => {
  it("chaque A-Nummer a SA pièce ; la reposer ne change rien ; le plan qui bouge relie une version", async () => {
    const U = welt();
    vi.resetModules();
    const { dokumentAblage } = await import("../dokument/ablage.js");
    const C = await import("../checkliste.js");
    const e10 = C.checklisteEntwurf(C.postfachDerGruppe(WEEKS(), { ...grappe(), nurAnr: A10 }), { akte: "AKTE-2026-0100" });
    const e20 = C.checklisteEntwurf(C.postfachDerGruppe(WEEKS(), { ...grappe(), nurAnr: A20 }), { akte: "AKTE-2026-0100" });
    const kaesten = ["03.08-09.08.26|0", "10.08-16.08.26|0"];

    const a = await dokumentAblage.nachfuehren({ ...e10, baustellen: kaesten, von: "Beispiel" });
    const b = await dokumentAblage.nachfuehren({ ...e20, baustellen: kaesten, von: "Beispiel" });
    expect([a.art, b.art], "la même AKTE, deux Aufträge : deux pièces neuves").toEqual(["angelegt", "angelegt"]);
    expect(a.dokument.id).not.toBe(b.dokument.id);
    expect([a.dokument.anr, b.dokument.anr]).toEqual([A10, A20]);

    const c = await dokumentAblage.nachfuehren({ ...e10, baustellen: kaesten, von: "Beispiel" });
    expect(c.art).toBe("unveraendert");

    const weeks = WEEKS();
    weeks[1].blocks[0].mat = [{ tag: 1, name: "LA Abbau", menge: "2", einheit: "Stk" }];
    const e10b = C.checklisteEntwurf(C.postfachDerGruppe(weeks, { ...grappe(weeks), nurAnr: A10 }), { akte: "AKTE-2026-0100" });
    const d = await dokumentAblage.nachfuehren({ ...e10b, baustellen: kaesten, von: "Beispiel" });
    expect(d.art).toBe("neue_version");
    expect([d.dokument.version, d.dokument.wurzel, d.dokument.anr]).toEqual([2, a.dokument.id, A10]);

    const liste = U.lies("state:dokumente");
    expect(liste.filter((x) => x.anr === A20).length, "la chaîne de A-MUSTER-20 n'a pas bougé").toBe(1);
  });

  it("la forme normale GARDE l'A-Nummer, et la version neuve en hérite", async () => {
    const O = await import("../dokument/objekt.js");
    const n = O.normDokument({ id: "x", vorlage: "baustellen-checkliste", anr: " A-MUSTER-10 " });
    expect(n.anr).toBe("A-MUSTER-10");
    const v = O.neueVersion(n, { id: "y", jetzt: "2026-09-29T20:00:00.000Z" });
    expect(v.dokument.anr).toBe("A-MUSTER-10");
    expect(O.normDokument({ id: "z", vorlage: "v" }).anr, "absente, elle reste absente").toBeNull();
  });
});

describe("CHAÎNE · le vrai moteur PDF mesure la feuille, et le plan y sort en gras", () => {
  it("SOLL en gras, section qui tombe atténuée, « zu ergänzen » jamais en gras, rien ne déborde", async () => {
    const { messeDokumentPdf } = await import("../dokument/pdf.js");
    const O = await import("../dokument/objekt.js");
    const e = entwurf(A10);
    const dok = O.neuesDokument({ id: "dok-f1", vorlage: e.vorlage, vorlageVersion: e.vorlageVersion, akte: e.akte,
      anr: e.anr, baustelle: e.baustelle, zeitraum: e.zeitraum, felder: e.felder, tabellen: e.tabellen,
      zuErgaenzen: e.zuErgaenzen, jetzt: "2026-09-29T20:00:00.000Z" });
    const plan = await messeDokumentPdf(L.checklisteGabarit(e.jahr), dok);
    expect(plan.ueberlaeufe, "un débordement mesuré est un défaut").toEqual([]);
    const zellen = plan.bloecke.filter((x) => x.art === "tabelleZeile").flatMap((x) => x.zellen);
    const soll = zellen.find((z) => z.text === "600 m");
    expect(soll && soll.fett, "le SOLL du plan est mis en avant").toBe(true);
    const a21 = zellen.find((z) => z.text.startsWith("150 SA (1)"));
    expect(a21 && a21.fett, "A.2.1, le personnel planifié").toBe(true);
    const entf = zellen.filter((z) => z.text === L.ENTFAELLT);
    expect(entf.length).toBeGreaterThan(0);
    expect(entf.every((z) => z.gedaempft && !z.fett), "la section qui tombe, atténuée").toBe(true);
    expect(zellen.filter((z) => z.unbekannt).every((z) => !z.fett), "un manque n'est jamais en gras").toBe(true);
  });
});
