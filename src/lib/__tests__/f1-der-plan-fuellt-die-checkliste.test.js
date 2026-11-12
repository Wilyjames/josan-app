// ============================================================
//  F1 · 30.09.2026 — LA CHECKLISTE PREND TOUT DU PLAN (Wortlaut 254, 256).
//
//  LE FAIT, mesuré sur dabe9f58. A.4 imprimait cinq lignes d'avance (FA, LA,
//  PSA, deux « Weiteres Material »), B.4 huit (FA, LA, ATWS, TD, Sh 2, El 6,
//  Erdungsgarnitur, PSA) : des cases pour du matériel que le chantier n'avait
//  pas, et deux places seulement pour celui qu'il avait. Le propriétaire de
//  l'Auftrag ne se lisait qu'au Schicht-Detail, jour par jour ; un jour oublié
//  laissait la fiche sans section, donc SOLL et personnel en « zu ergänzen ».
//  L'annexe Personal se rangeait par nom.
//
//  CE QUE LE PROPRIÉTAIRE A DIT. Wortlaut 254 : « la liste du materiel varie..elle n
//  est pas fixe..il s agit du materiel qui a ete planifier pour le chantier »,
//  « les sollwert sont les numero (nombre de materiel plannifier) », « le
//  eigentum du maßnahme se lit egalement dans le panel du baustelle
//  (wochenplannung) ». Wortlaut 256 : « PERSONAL-ANLAGE doit prendre les
//  mitarbeiter qui ont travailler sur le schicht de facon chronologik ».
//
//  DEUX ÉTAGES.
//    UNITÉ  — une ligne par article planifié et son SOLL, le compte des cases,
//             la marque du Kasten (sa règle, et « le jour prime »), l'annexe
//             rangée par le temps.
//    CHAÎNE — la marque posée au Kasten traverse la vraie porte des documents
//             (le vrai storage.js contre un serveur versionné) jusqu'au vrai
//             moteur PDF, qui mesure la feuille ; puis les deux écrans rendus
//             (react-dom/server) : la Checkliste, et le panneau du Kasten.
//
//  DONNÉES INVENTÉES : « Musterstrecke West », « Muster Bahn AG »,
//  « Fremdbau Muster GmbH », « A-MUSTER-30 ». Rien de cela n'existe.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { emptyBlock } from "../woche.js";

vi.mock("../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test",
  sitzungOertlichSchliessen: () => {},
}));

// L'arbre des modules se paie AVANT la montre (jspdf, la porte, les écrans).
await import("../checkliste.js");
await import("../dokument/ablage.js");
await import("../dokument/pdf.js");
await import("../../modules/projekte/components/Checkliste.jsx");
await import("../../modules/einsatzsteuerung/components/BaustelleEigentum.jsx");
vi.resetModules();

const L = await import("../checkliste.js");
const Z = await import("../../modules/einsatzsteuerung/zusatz.js");

// ------------------------------------------------------------
//  LE MONDE : un Kasten, une A-Nummer, une semaine de trois jours.
//  Lundi et mardi : Zora Muster (SA) et Cem Muster (ARB), 07:00-15:00.
//  Mercredi : Anna Muster (ARB), 06:00-14:00, arrive en dernier.
//  Le matériel : du FA planifié deux jours (même article du catalogue), un
//  Sh2, un article hors catalogue sans quantité, et une PSA planifiée.
// ------------------------------------------------------------
const NAME = "Musterstrecke West";
const KUNDE = "Muster Bahn AG";
const ANR = "A-MUSTER-30";
const FREMDFIRMA = "Fremdbau Muster GmbH";

function woche({ kasten = null, tagZ = {}, mat = null } = {}) {
  const b = emptyBlock();
  b.addr = "Musterweg 3, 99999 Musterstadt";
  const p = () => ({ perDay: Array(7).fill(null).map(() => ({})) });
  b.pers = [p(), p(), p()];
  for (const d of [0, 1, 2]) {
    b.titles[d] = NAME;
    b.days[d] = { ...b.days[d], uhrzeit: d === 2 ? "06:00-14:00" : "07:00-15:00", kunde: KUNDE, anr: ANR };
    if (tagZ[d]) b.days[d].z = tagZ[d];
  }
  b.pers[0].perDay[0] = { gemeldet: "Zora Muster", funktion: "150 SA" };
  b.pers[0].perDay[1] = { gemeldet: "Zora Muster", funktion: "150 SA" };
  b.pers[1].perDay[0] = { gemeldet: "Cem Muster", funktion: "200 ARB" };
  b.pers[1].perDay[1] = { gemeldet: "Cem Muster", funktion: "200 ARB" };
  b.pers[2].perDay[2] = { gemeldet: "Anna Muster", funktion: "200 ARB" };
  b.mat = mat || [
    { tag: 0, name: "FA Normal", artikelId: "std-fa-normal", menge: "600", einheit: "m" },
    { tag: 1, name: "FA Normal", artikelId: "std-fa-normal", menge: "400", einheit: "m" },
    { tag: 1, name: "SH2 Scheibe", artikelId: "std-sh2-scheibe", menge: "6", einheit: "Stk" },
    { tag: 2, name: "Absperrgitter Muster" },
    { tag: 2, name: "Warnweste Kl. 3", menge: "3", einheit: "Stk" },
  ];
  if (kasten) b.eigentum = kasten;
  return { tag: "05.10-11.10.26", monday: new Date(2026, 9, 5).toISOString(), blocks: [b] };
}
const grappe = (weeks) => ({ ...L.checklisteGrappen({ weeks })[0], nurAnr: ANR });
const bund = (weeks) => L.postfachDerGruppe(weeks, grappe(weeks), null);
const entwurf = (weeks, akte = "AKTE-2026-0300") => L.checklisteEntwurf(bund(weeks), { akte });

afterEach(() => { vi.unstubAllGlobals(); });

// ============================================================
describe("UNITÉ · ① Wortlaut 254 — une ligne par article planifié, son SOLL est la quantité du plan", () => {
  const JOSAN = () => [woche({ kasten: { massnahme: "josan" } })];

  //  22.10.2026 · A14 — `schluessel` EST ENTRÉ DANS LA LIGNE, et cette clause
  //  le pince désormais aussi. Le `nr` ci-dessous est une POSITION : retirer
  //  le FA ferait du Sh2 « A.4.1 ». Depuis que la case OK se coche (note 29
  //  amendée), une coche rangée sur le numéro migrerait donc d'un article à
  //  l'autre ; elle se range sur cette clé, calculée une seule fois au
  //  regroupement (`lib/checkliste.js`). La clause ne perd rien : elle garde
  //  les quatre champs d'avant ET l'identité qui manquait.
  it("les lignes SONT le matériel planifié, rangées dans l'ordre des sortes, numérotées à la suite", () => {
    expect(entwurf(JOSAN()).tabellen.a4).toEqual([
      { nr: "A.4.1", schluessel: "a:std-fa-normal", material: "FA Normal", soll: "1000 m", ist: null },
      { nr: "A.4.2", schluessel: "a:std-sh2-scheibe", material: "SH2 Scheibe", soll: "6 Stk", ist: null },
      { nr: "A.4.3", schluessel: "n:warnweste kl. 3", material: "Warnweste Kl. 3", soll: "3 Stk", ist: null },
      { nr: "A.4.4", schluessel: "n:absperrgitter muster", material: "Absperrgitter Muster", soll: null, ist: null },
    ]);
  });

  it("la clé vient de l'ARTICLE quand il en a un, du NOM sinon — jamais du numéro", () => {
    // Les deux branches de la l.917, dites à l'endroit où elles comptent : un
    // article du catalogue garde sa coche même renommé ; un article hors
    // catalogue n'a que son nom, et c'est tout ce que la maison sait de lui.
    const cles = entwurf(JOSAN()).tabellen.a4.map((z) => z.schluessel);
    expect(cles.filter((c) => c.startsWith("a:")).length, "ceux du catalogue").toBe(2);
    expect(cles.filter((c) => c.startsWith("n:")).length, "ceux qui n'en ont pas").toBe(2);
    expect(new Set(cles).size, "et aucune clé ne se répète").toBe(4);
  });

  it("le même article sur deux jours fait UNE ligne, et son SOLL additionne le plan", () => {
    const fa = entwurf(JOSAN()).tabellen.a4.filter((z) => z.material === "FA Normal");
    expect(fa.length).toBe(1);
    expect(fa[0].soll, "600 m le lundi, 400 m le mardi").toBe("1000 m");
  });

  it("un article planifié sans quantité reste « zu ergänzen » — jamais un zéro", () => {
    const g = entwurf(JOSAN()).tabellen.a4.find((z) => z.material === "Absperrgitter Muster");
    expect(g.soll).toBeNull();
  });

  it("deux unités ne s'additionnent pas : elles se lisent côte à côte", () => {
    const w = woche({ kasten: { massnahme: "josan" }, mat: [
      { tag: 0, name: "Kabel Muster", menge: "50", einheit: "m" },
      { tag: 1, name: "Kabel Muster", menge: "2", einheit: "Rolle" },
    ] });
    expect(entwurf([w]).tabellen.a4).toEqual([{ nr: "A.4.1", schluessel: "n:kabel muster", material: "Kabel Muster", soll: "50 m · 2 Rolle", ist: null }]);
  });

  it("le matériel d'un jour annulé n'a pas de ligne : il n'était pas dû (n°116)", () => {
    const w = woche({ kasten: { massnahme: "josan" } });
    w.blocks[0].days[2].status = "Storniert";
    const namen = entwurf([w]).tabellen.a4.map((z) => z.material);
    expect(namen).not.toContain("Absperrgitter Muster");
    expect(namen).not.toContain("Warnweste Kl. 3");
  });

  it("aucune ligne imprimée d'avance ne reste : ni « LA », ni « Weiteres Material », ni le libellé PSA", () => {
    const e = entwurf(JOSAN());
    const labels = e.tabellen.a4.map((z) => z.material);
    expect(labels).not.toContain("LA");
    expect(labels).not.toContain("Weiteres Material");
    expect(labels.some((m) => m.includes("GSM-R"))).toBe(false);
    expect(e.zuErgaenzen.some((z) => /Weiteres Material|freie Materialzeile|GSM-R/.test(z.label + z.grund)),
      "les manques des lignes fixes sont partis avec elles").toBe(false);
  });

  it("une PSA planifiée a sa ligne, et la note « PSA · SOLL » ne se dit plus", () => {
    expect(entwurf(JOSAN()).zuErgaenzen.some((z) => z.label === "PSA · SOLL")).toBe(false);
    const ohnePsa = woche({ kasten: { massnahme: "josan" }, mat: [{ tag: 0, name: "FA Normal", menge: "600", einheit: "m" }] });
    const m = entwurf([ohnePsa]).zuErgaenzen.find((z) => z.label === "PSA · SOLL");
    expect(m && m.grund, "sans PSA au plan, la note renvoie à EINSATZDETAILS").toContain("EINSATZDETAILS");
  });

  it("un plan SANS matériel : table vide, et le manque le dit — non obligatoire", () => {
    const e = entwurf([woche({ kasten: { massnahme: "josan" }, mat: [] })]);
    expect(e.tabellen.a4).toEqual([]);
    const m = e.zuErgaenzen.find((z) => z.label === "A.4 Material");
    expect(m.feld).toBe("a4");
    expect(m.grund).toBe(L.KEIN_MATERIAL_GEPLANT);
    expect(m.pflicht).toBe(false);
  });

  it("la section qui tombe n'a qu'UNE ligne de matériel, qui dit « entfällt »", () => {
    const e = entwurf(JOSAN());
    expect(e.tabellen.b4).toEqual([{ nr: "B.4", material: "Material", soll: L.ENTFAELLT, ist: L.ENTFAELLT, entfaellt: true }]);
  });

  it("les cases OK sont celles de CETTE feuille : 16 + 4 en A + 1 en B", () => {
    const e = entwurf(JOSAN());
    expect(L.okKaestenAnzahl(e.tabellen)).toBe(21);
    expect(e.okKaesten).toBe(21);
    expect(e.zuErgaenzen.find((z) => z.feld === "ok").label).toBe("OK-Kästchen (21)");
  });
});

// ============================================================
describe("UNITÉ · ② Wortlaut 254 — la marque du Baustellenkasten, et « le jour prime »", () => {
  it("la règle du Kasten : inconnu ne s'écrit pas, la firme se nettoie, un champ inconnu refuse", () => {
    expect(Z.kastenEigentumNormalisieren(null)).toBeNull();
    expect(Z.kastenEigentumNormalisieren({ massnahme: "unbekannt" }), "un inconnu muet n'est pas une marque").toBeNull();
    expect(Z.kastenEigentumNormalisieren({ massnahme: "JOSAN" })).toEqual({ massnahme: "josan" });
    expect(Z.kastenEigentumNormalisieren({ massnahme: "irgendwas" }), "hors catalogue : inconnu, jamais Josan").toBeNull();
    expect(Z.kastenEigentumNormalisieren({ massnahme: "fremd", firma: "  " + FREMDFIRMA + " " }))
      .toEqual({ massnahme: "fremd", firma: FREMDFIRMA });
    expect(() => Z.kastenEigentumSetzen(null, "personal", "josan")).toThrow("Unbekanntes Eigentums-Feld");
  });

  it("le geste rend une marque NEUVE ; « unbekannt » et une firme vidée EFFACENT", () => {
    const a = Z.kastenEigentumSetzen(null, "massnahme", "fremd");
    const b = Z.kastenEigentumSetzen(a, "firma", FREMDFIRMA);
    expect(a).toEqual({ massnahme: "fremd" });
    expect(b).toEqual({ massnahme: "fremd", firma: FREMDFIRMA });
    expect(Z.kastenEigentumSetzen(b, "firma", "")).toEqual({ massnahme: "fremd" });
    expect(Z.kastenEigentumSetzen({ massnahme: "fremd" }, "massnahme", "unbekannt")).toBeNull();
  });

  // 01.10.2026 · le propriétaire : « si le eigentum der maßnahme est josan...tout doit
  // aller chez josan ( personal , material , leistung usw..) si c est une
  // fremdfirma tout es pour la fremdfirma ». Le Kasten décide dès qu'il
  // tranche, et la Maßnahme entraîne les trois autres.
  it("le Kasten qui tranche décide ; la Maßnahme entraîne Personal, Material et Leistung", () => {
    const J = (h) => ({ massnahme: "josan", personal: "josan", material: "josan", leistung: "josan", herkunft: h });
    const F = (h, firma) => ({ massnahme: "fremd", personal: "fremd", material: "fremd", leistung: "fremd", herkunft: h, ...(firma ? { firma } : {}) });
    expect(L.tagEigentum({ massnahme: "fremd", firma: "X" }, { massnahme: "josan" }),
      "un jour importé ne bat plus le Kasten").toEqual(J("kasten"));
    expect(L.tagEigentum(null, { massnahme: "josan" })).toEqual(J("kasten"));
    expect(L.tagEigentum({ massnahme: "unbekannt", personal: "josan" }, { massnahme: "fremd", firma: FREMDFIRMA }),
      "Fremdfirma : tout passe chez la Fremdfirma, sa firme avec").toEqual(F("kasten", FREMDFIRMA));
    expect(L.tagEigentum({ massnahme: "fremd", firma: "X" }, null),
      "le Kasten se tait : le jour importé parle, et entraîne le reste").toEqual(F("schicht", "X"));
    expect(L.tagEigentum({ massnahme: "josan", firma: "X" }, null).firma,
      "jamais une firme à côté de « Josan »").toBeUndefined();
    expect(L.tagEigentum(null, null), "rien ne dit rien : null, jamais un objet vide").toBeNull();
    expect(L.tagEigentum(null, { firma: FREMDFIRMA }), "une firme sans Maßnahme ne décide rien").toBeNull();
  });

  it("le Kasten seul suffit : Josan remplit A, Fremdfirma remplit B avec la firme", () => {
    const a = entwurf([woche({ kasten: { massnahme: "josan" } })]);
    expect([a.sektion, a.auftrag]).toEqual(["A", L.AUFTRAG.JOSAN]);
    expect(a.zuErgaenzen.some((z) => z.feld === "auftrag"), "plus rien à trancher").toBe(false);
    const b = entwurf([woche({ kasten: { massnahme: "fremd", firma: FREMDFIRMA } })]);
    expect([b.sektion, b.firma]).toEqual(["B", FREMDFIRMA]);
    expect(b.tabellen.b2.find((z) => z.nr === "B.2.1").angabe).toBe(FREMDFIRMA);
    expect(b.tabellen.b4.map((z) => z.nr)).toEqual(["B.4.1", "B.4.2", "B.4.3", "B.4.4"]);
  });

  // 01.10.2026 · le propriétaire : le menu Eigentum du Schicht-Detail « n a pas sa
  // place ». Le Kasten décide dès qu'il tranche ; un jour importé autrement ne
  // le contredit plus, et « gemischt » ne naît que des jours importés quand le
  // Kasten se tait.
  it("un jour importé autrement ne contredit plus le Kasten : le Kasten décide", () => {
    const w = woche({ kasten: { massnahme: "josan" }, tagZ: { 2: { eigentum: { massnahme: "fremd", firma: FREMDFIRMA } } } });
    const e = entwurf([w]);
    expect([e.auftrag, e.sektion]).toEqual([L.AUFTRAG.JOSAN, "A"]);
    expect(e.zuErgaenzen.some((z) => z.feld === "auftrag"), "plus rien à trancher").toBe(false);
  });

  it("le Kasten se tait et les jours importés se contredisent : « gemischt », et le motif renvoie au Kasten", () => {
    const w = woche({ tagZ: { 0: { eigentum: { massnahme: "josan" } }, 2: { eigentum: { massnahme: "fremd", firma: FREMDFIRMA } } } });
    const e = entwurf([w]);
    expect(e.auftrag).toBe(L.AUFTRAG.GEMISCHT);
    expect(e.sektion).toBeNull();
    const m = e.zuErgaenzen.find((z) => z.feld === "auftrag");
    expect(m.pflicht).toBe(true);
    expect(m.grund).toContain("Baustellenkasten des Wochenplans");
    expect(m.grund).not.toContain("Schicht-Detail");
  });

  it("le Kasten se tait : des jours importés unanimes parlent", () => {
    const fremd = { eigentum: { massnahme: "fremd", firma: FREMDFIRMA } };
    const e = entwurf([woche({ tagZ: { 0: fremd, 1: fremd, 2: fremd } })]);
    expect([e.auftrag, e.firma]).toEqual([L.AUFTRAG.FREMD, FREMDFIRMA]);
  });

  it("seuls les jours de Schicht héritent du Kasten, et chacun dit d'où vient sa marque", () => {
    // La grappe ENTIÈRE (sans A-Nummer choisie) lit les sept jours : les quatre
    // jours sans Schicht n'ont pas d'Auftrag, ils n'héritent de rien. Le Kasten
    // tranche, donc les trois jours de Schicht portent « kasten », même celui
    // qui avait sa propre marque.
    const weeks = [woche({ kasten: { massnahme: "josan" }, tagZ: { 0: { eigentum: { massnahme: "josan" } } } })];
    const b = L.postfachDerGruppe(weeks, L.checklisteGrappen({ weeks })[0], null);
    expect(b.eigentum.tage.map((t) => [t.tag, t.herkunft])).toEqual([[0, "kasten"], [1, "kasten"], [2, "kasten"]]);
    expect([b.eigentum.personal, b.eigentum.material, b.eigentum.leistung]).toEqual(["josan", "josan", "josan"]);
  });

  it("sans marque nulle part, le motif nomme le Baustellenkasten, seul endroit où trancher", () => {
    const e = entwurf([woche()]);
    const m = e.zuErgaenzen.find((z) => z.feld === "auftrag");
    expect(m.pflicht).toBe(true);
    expect(m.grund).toContain("Baustellenkasten des Wochenplans");
    expect(m.grund, "le Schicht-Detail n'a plus de menu Eigentum").not.toContain("Schicht-Detail");
  });

  it("Betra et SiPla absentes : le motif dit où et dans quel champ les saisir", () => {
    const e = entwurf([woche({ kasten: { massnahme: "josan" } })]);
    expect(e.zuErgaenzen.find((z) => z.feld === "betra").grund).toContain("Feld „Betra“");
    expect(e.zuErgaenzen.find((z) => z.feld === "sipla").grund).toContain("Feld „SiPla“");
  });
});

// ============================================================
describe("UNITÉ · ③ Wortlaut 256 — l'annexe Personal se lit dans l'ordre du temps", () => {
  it("la personne du premier jour vient d'abord, celle du dernier jour à la fin — plus l'alphabet", () => {
    const p = entwurf([woche({ kasten: { massnahme: "josan" } })]).tabellen.personal;
    expect(p.map((z) => [z.mitarbeiter, z.einsatzdatum])).toEqual([
      ["Zora Muster", "05.10. - 06.10."],
      ["Cem Muster", "05.10. - 06.10."],
      ["Anna Muster", "07.10."],
    ]);
  });

  it("le même premier jour : l'heure de début d'abord, puis la fonction, puis le nom", () => {
    const w = woche({ kasten: { massnahme: "josan" } });
    // Un second Kasten du MÊME chantier commence le lundi à 05:00 : Olga y
    // travaille, et passe devant l'équipe de 07:00. (L'horaire est celui du
    // JOUR d'un Kasten : deux horaires un même jour, ce sont deux Kästen.)
    const b2 = emptyBlock();
    b2.titles[0] = NAME;
    b2.days[0] = { ...b2.days[0], uhrzeit: "05:00-13:00", kunde: KUNDE, anr: ANR };
    b2.pers = [{ perDay: Array(7).fill(null).map(() => ({})) }];
    b2.pers[0].perDay[0] = { gemeldet: "Olga Muster", funktion: "200 ARB" };
    w.blocks.push(b2);
    // Anna vient aussi le lundi au premier Kasten : même jour, même heure que
    // Zora et Cem ; la fonction 150 SA passe d'abord, puis le nom.
    w.blocks[0].pers[2].perDay[0] = { gemeldet: "Anna Muster", funktion: "200 ARB" };
    const p = L.personalAnlage(bund([w]));
    expect(p.map((z) => [z.mitarbeiter, z.uhrzeit])).toEqual([
      ["Olga Muster", "05:00 - 13:00"],
      ["Zora Muster", "07:00 - 15:00"],
      ["Anna Muster", "07:00 - 15:00"],
      ["Cem Muster", "07:00 - 15:00"],
      ["Anna Muster", "06:00 - 14:00"],
    ]);
  });

  it("une ligne sans date ne se glisse pas en tête", () => {
    const b = bund([woche({ kasten: { massnahme: "josan" } })]);
    const sansDate = { ...b, einsaetze: [...b.einsaetze, { ...b.einsaetze[0], name: "Aaron Muster", datum: null, week: b.einsaetze[0].week }] };
    const p = L.personalAnlage(sansDate);
    expect(p[p.length - 1].mitarbeiter).toBe("Aaron Muster");
  });
});

// ============================================================
//  CHAÎNE — la marque du Kasten, jusqu'à la feuille mesurée.
// ============================================================
function welt() {
  const tisch = new Map();
  vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {}, removeItem: () => {} });
  vi.stubGlobal("window", {
    addEventListener: () => {},
    atob: (s) => globalThis.atob(s),
    btoa: (s) => globalThis.btoa(s),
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

describe("CHAÎNE · la marque du Kasten traverse la porte et la feuille", () => {
  it("Kasten « Fremdfirma » : la pièce déposée porte B rempli du plan, et le PDF dessine UNE case par ligne", async () => {
    const U = welt();
    vi.resetModules();
    const { dokumentAblage } = await import("../dokument/ablage.js");
    const C = await import("../checkliste.js");
    const ZZ = await import("../../modules/einsatzsteuerung/zusatz.js");
    const { messeDokumentPdf } = await import("../dokument/pdf.js");
    const { gabaritFuerDokument } = await import("../dokument/gabarite.js");

    // Le geste du panneau du Kasten, tel que le composant le rend à son hôte.
    const marke = ZZ.kastenEigentumSetzen(ZZ.kastenEigentumSetzen(null, "massnahme", "fremd"), "firma", FREMDFIRMA);
    const weeks = [woche({ kasten: marke })];
    const g = { ...C.checklisteGrappen({ weeks })[0], nurAnr: ANR };
    const e = C.checklisteEntwurf(C.postfachDerGruppe(weeks, g), { akte: "AKTE-2026-0300" });
    const r = await dokumentAblage.nachfuehren({ ...e, baustellen: ["05.10-11.10.26|0"], von: "Beispiel" });
    expect(r.art).toBe("angelegt");

    const dok = U.lies("state:dokumente").find((x) => x.id === r.dokument.id);
    expect(dok.tabellen.b2.find((z) => z.nr === "B.2.1").angabe, "la firme du Kasten, sur la pièce").toBe(FREMDFIRMA);
    expect(dok.tabellen.b4.map((z) => [z.material, z.soll])).toEqual([
      ["FA Normal", "1000 m"], ["SH2 Scheibe", "6 Stk"], ["Warnweste Kl. 3", "3 Stk"], ["Absperrgitter Muster", null],
    ]);
    expect(dok.tabellen.personal.map((z) => z.mitarbeiter), "l'annexe, dans l'ordre du temps")
      .toEqual(["Zora Muster", "Cem Muster", "Anna Muster"]);

    const plan = await messeDokumentPdf(gabaritFuerDokument(dok), dok);
    expect(plan.ueberlaeufe, "un débordement mesuré est un défaut").toEqual([]);
    const zellen = plan.bloecke.filter((x) => x.art === "tabelleZeile").flatMap((x) => x.zellen);
    expect(zellen.filter((z) => z.kasten).length, "une case muette par ligne de contrôle").toBe(C.okKaestenAnzahl(dok.tabellen));
    expect(zellen.find((z) => z.text === "1000 m").fett, "le SOLL du plan, mis en avant").toBe(true);
    expect(zellen.some((z) => z.text === "Sh 2"), "plus aucun intitulé imprimé d'avance").toBe(false);
  });

  it("le plan qui gagne un article relie une VERSION neuve, avec une ligne de plus", async () => {
    welt();
    vi.resetModules();
    const { dokumentAblage } = await import("../dokument/ablage.js");
    const C = await import("../checkliste.js");
    const w1 = [woche({ kasten: { massnahme: "josan" } })];
    const g = { ...C.checklisteGrappen({ weeks: w1 })[0], nurAnr: ANR };
    const a = await dokumentAblage.nachfuehren({ ...C.checklisteEntwurf(C.postfachDerGruppe(w1, g), { akte: "AKTE-2026-0300" }),
      baustellen: ["05.10-11.10.26|0"], von: "Beispiel" });
    const w2 = [woche({ kasten: { massnahme: "josan" } })];
    w2[0].blocks[0].mat.push({ tag: 0, name: "ATWS Zollner", artikelId: "std-atws-zollner", menge: "60", einheit: "m" });
    const b = await dokumentAblage.nachfuehren({ ...C.checklisteEntwurf(C.postfachDerGruppe(w2, g), { akte: "AKTE-2026-0300" }),
      baustellen: ["05.10-11.10.26|0"], von: "Beispiel" });
    expect(b.art).toBe("neue_version");
    expect(b.dokument.wurzel).toBe(a.dokument.id);
    expect(b.dokument.tabellen.a4.map((z) => z.material)).toEqual(
      ["FA Normal", "ATWS Zollner", "SH2 Scheibe", "Warnweste Kl. 3", "Absperrgitter Muster"]);
  });
});

describe("CHAÎNE · les écrans rendus : la Checkliste et le panneau du Kasten", () => {
  const rendre = (el) => renderToStaticMarkup(el).replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&amp;/g, "&");

  it("la Checkliste montre le matériel du plan, son SOLL, et le compte réel des cases", async () => {
    const { default: Checkliste } = await import("../../modules/projekte/components/Checkliste.jsx");
    const weeks = [woche({ kasten: { massnahme: "josan" } })];
    const html = rendre(createElement(Checkliste, { weeks, gruppe: grappe(weeks), aktenRegister: null, dokumente: [] }));
    for (const mot of ["FA Normal", "1000 m", "SH2 Scheibe", "Warnweste Kl. 3", "Absperrgitter Muster"]) expect(html, mot).toContain(mot);
    expect(html, "le compte de CETTE feuille").toContain("Kein OK-Kästchen wird von der App gesetzt. (21)");
    expect(html).toContain("Auftrag von JOSAN");
  });

  it("un plan sans matériel : la table dit pourquoi elle est vide", async () => {
    const { default: Checkliste } = await import("../../modules/projekte/components/Checkliste.jsx");
    const weeks = [woche({ kasten: { massnahme: "josan" }, mat: [] })];
    const html = rendre(createElement(Checkliste, { weeks, gruppe: grappe(weeks), aktenRegister: null, dokumente: [] }));
    expect(html).toContain(L.KEIN_MATERIAL_GEPLANT);
  });

  it("sans marque, le bandeau renvoie au Baustellenkasten ET au Schicht-Detail", async () => {
    const { default: Checkliste } = await import("../../modules/projekte/components/Checkliste.jsx");
    const weeks = [woche()];
    const html = rendre(createElement(Checkliste, { weeks, gruppe: grappe(weeks), aktenRegister: null, dokumente: [] }));
    expect(html).toContain("Im Baustellenkasten des Wochenplans festlegen, ob der Auftrag von JOSAN oder von einer Fremdfirma ist.");
    expect(html).toContain("Abschnitt A bleibt offen, bis das Eigentum der Maßnahme im Baustellenkasten festgelegt ist.");
  });

  it("le panneau du Kasten : l'état dans sa pastille, trois choix, jamais « Josan » par habitude", async () => {
    const { default: BaustelleEigentum } = await import("../../modules/einsatzsteuerung/components/BaustelleEigentum.jsx");
    const leer = rendre(createElement(BaustelleEigentum, { eigentum: null, onChange: () => {} }));
    expect(leer).toContain('data-anker="baustelle-eigentum"');
    expect(leer, "sans choix : unbekannt, en ambre").toMatch(/class="wchip amber" data-anker="baustelle-eigentum.stand">unbekannt</);
    for (const w of ["josan", "fremd", "unbekannt"]) expect(leer).toContain(`data-anker="baustelle-eigentum.wahl.${w}"`);
    expect(leer, "le choix courant est dit par aria-pressed").toMatch(/aria-pressed="true" data-anker="baustelle-eigentum.wahl.unbekannt"/);
    expect(leer, "pas de firme à saisir pour un Auftrag non tranché").not.toContain("baustelle-eigentum.firma");

    const fremd = rendre(createElement(BaustelleEigentum, { eigentum: { massnahme: "fremd", firma: FREMDFIRMA }, onChange: () => {} }));
    expect(fremd).toMatch(/class="wchip blue" data-anker="baustelle-eigentum.stand">Fremdfirma</);
    expect(fremd).toContain('data-anker="baustelle-eigentum.firma"');
    expect(fremd, "la firme attend la fin du mot (Wortlaut 249)").toContain("Wird geprüft, wenn das Feld verlassen wird");
    expect(fremd).toContain(`value="${FREMDFIRMA}"`);

    const lesen = rendre(createElement(BaustelleEigentum, { eigentum: { massnahme: "josan" }, nurLesen: true, onChange: () => {} }));
    expect(lesen).toMatch(/class="wchip green" data-anker="baustelle-eigentum.stand">Josan</);
    expect(lesen, "en lecture seule, aucun geste").not.toContain("baustelle-eigentum.wahl");
    const ohneHost = rendre(createElement(BaustelleEigentum, { eigentum: null }));
    expect(ohneHost, "sans hôte qui écrit, aucun bouton mort").not.toContain("<button");
  });
});
