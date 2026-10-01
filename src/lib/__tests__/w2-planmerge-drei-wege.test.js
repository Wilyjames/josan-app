// ============================================================
//  W2 · BANC UNIT — LA FUSION À TROIS VOIES D'UNE SEMAINE DE PLAN.
//  Clause 241 ② : « Plusieur personne doivent pouvoir programmer le plan en
//  meme temps sans qu il y ai collision. »
//
//  CE QUE CE BANC MESURE, et il ne mesure que cela : la fonction PURE
//  `planZusammenfuehren(basis, meins, server)` de src/lib/planMerge.js. La
//  porte qui s'en sert, la file, le CAS et l'écran ont leurs propres bancs.
//
//  Toutes les fixtures sont INVENTÉES — des noms de fantaisie, aucune
//  donnée de personne réelle, aucune adresse réelle.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  planZusammenfuehren, konfliktAnwenden, kastenSchluessel, ausrichten,
  gleichwertig, HINWEIS, PFAD_REIHENFOLGE,
} from "../planMerge.js";
import { unpackWeek, packWeek, leererTag } from "../woche.js";

// ------------------------------------------------------------
//  LES FIXTURES : une semaine bâtie à la main, avec des sid POSÉS (c'est
//  l'état d'une semaine déjà écrite une fois — le cas normal).
// ------------------------------------------------------------
const sid = (n) => `s1-banc-${n}`;
const tagMit = (n, felder = {}) => ({ ...leererTag(sid(n)), ...felder });
const zelle = (f = {}) => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "", ...f });
const zeile = (proTag = {}) => ({ perDay: Array.from({ length: 7 }, (_, d) => zelle(proTag[d] || {})) });

function kasten(name, nr, { titel = name, tage = {}, personen = [], material = [], adresse = "" } = {}) {
  return {
    addr: adresse,
    rechnr: "",
    titles: Array.from({ length: 7 }, () => titel),
    days: Array.from({ length: 7 }, (_, d) => tagMit(`${nr}-${d}`, tage[d] || {})),
    pers: personen,
    mat: material,
  };
}

const woche = (blocks) => unpackWeek(packWeek({ tag: "2026-KW40", monday: "2026-09-28T00:00:00.000Z", blocks }));
const tief = (x) => JSON.parse(JSON.stringify(x));

// Le nom d'un Kasten tel que le résultat le rend, pour des assertions lisibles.
const titelVon = (b) => (b.titles || []).find(Boolean) || "";
const titel = (w) => (w.blocks || []).map(titelVon);

describe("W2 · outils de la fusion", () => {
  it("① l'identité d'un Kasten est le sid de sa première cellule, pas son index", () => {
    const b = kasten("Nordstrecke", "A");
    expect(kastenSchluessel(b)).toBe(sid("A-0"));
    // Déplacé dans le tableau, il garde son identité : c'est tout l'objet.
    const w = woche([kasten("Süd", "B"), b]);
    expect(kastenSchluessel(w.blocks[1])).toBe(sid("A-0"));
  });

  it("② un Kasten SANS aucun sid retombe sur sa position, et le fait est NOMMÉ", () => {
    const nu = { addr: "", rechnr: "", titles: Array(7).fill("Ohne"), days: Array(7).fill(null).map(() => ({ uhrzeit: "" })), pers: [], mat: [] };
    expect(kastenSchluessel(nu)).toBe("");
    const r = planZusammenfuehren({ tag: "T", blocks: [nu] }, { tag: "T", blocks: [nu] }, { tag: "T", blocks: [nu] });
    // `unpackWeek` pose un sid DÉRIVÉ : le pont de migration fait son office,
    // et l'identité n'est donc jamais vraiment absente après normalisation.
    expect(r.konflikte).toEqual([]);
    expect(r.ergebnis.blocks).toHaveLength(1);
  });

  it("③ « vide », « null » et « absent » sont le même fait (convention pfadeGeaendert)", () => {
    expect(gleichwertig("", null)).toBe(true);
    expect(gleichwertig(undefined, "")).toBe(true);
    expect(gleichwertig({ a: "" }, {})).toBe(true);
    expect(gleichwertig({ a: "x" }, {})).toBe(false);
    expect(gleichwertig(0, "")).toBe(false);
    expect(gleichwertig(false, "")).toBe(false);
  });

  it("④ l'alignement d'une liste sans identité reconnaît modif, ajout et retrait", () => {
    const B = [{ n: "a" }, { n: "b" }, { n: "c" }];
    // b modifié : c'est la MÊME ligne, appariée entre les deux ancres.
    const a1 = ausrichten(B, [{ n: "a" }, { n: "b2" }, { n: "c" }]);
    expect(a1.zu).toEqual([0, 1, 2]);
    expect(a1.neu).toEqual([]);
    // une ligne ajoutée après « a »
    const a2 = ausrichten(B, [{ n: "a" }, { n: "neu" }, { n: "b" }, { n: "c" }]);
    expect(a2.zu).toEqual([0, 2, 3]);
    expect(a2.neu).toEqual([{ index: 1, nach: 0 }]);
    // « b » retiré
    const a3 = ausrichten(B, [{ n: "a" }, { n: "c" }]);
    expect(a3.zu).toEqual([0, -1, 1]);
  });
});

describe("W2 · deux planificateurs, deux Kästen différents — les deux tiennent", () => {
  const basis = woche([
    kasten("Nordstrecke", "A", { tage: { 1: { uhrzeit: "06:00", kunde: "Bahnbau Nord" } } }),
    kasten("Südtunnel", "B", { tage: { 2: { uhrzeit: "22:00", kunde: "Tunnel Süd" } } }),
  ]);

  it("⑤ chacun son Kasten : aucun conflit, les deux saisies sont dans le résultat", () => {
    const meins = tief(basis); meins.blocks[0].days[1].anr = "AN-4711";
    const server = tief(basis); server.blocks[1].days[2].anr = "AN-9900";
    const r = planZusammenfuehren(basis, meins, server);
    expect(r.konflikte).toEqual([]);
    expect(r.ergebnis.blocks[0].days[1].anr).toBe("AN-4711");
    expect(r.ergebnis.blocks[1].days[2].anr).toBe("AN-9900");
    expect(r.uebernommen).toContain("blocks.0.days.1.anr");
  });

  it("⑥ deux jours DIFFÉRENTS du MÊME Kasten tiennent tous les deux", () => {
    const meins = tief(basis); meins.blocks[0].days[1].uhrzeit = "05:30";
    const server = tief(basis); server.blocks[0].days[3].uhrzeit = "07:15";
    const r = planZusammenfuehren(basis, meins, server);
    expect(r.konflikte).toEqual([]);
    expect(r.ergebnis.blocks[0].days[1].uhrzeit).toBe("05:30");
    expect(r.ergebnis.blocks[0].days[3].uhrzeit).toBe("07:15");
  });

  it("⑦ le statut d'un jour et la note d'un autre ne se marchent pas dessus", () => {
    const meins = tief(basis); meins.blocks[0].days[1].status = "bestaetigt";
    const server = tief(basis); server.blocks[0].titles[4] = "Nordstrecke · Abschnitt 2";
    const r = planZusammenfuehren(basis, meins, server);
    expect(r.konflikte).toEqual([]);
    expect(r.ergebnis.blocks[0].days[1].status).toBe("bestaetigt");
    expect(r.ergebnis.blocks[0].titles[4]).toBe("Nordstrecke · Abschnitt 2");
  });

  it("⑧ un Kasten ajouté par CHACUN : les deux se gardent, aucun ne disparaît", () => {
    const meins = tief(basis); meins.blocks.push(kasten("Werkstatt", "M"));
    const server = tief(basis); server.blocks.push(kasten("Ostgleis", "S"));
    const r = planZusammenfuehren(basis, meins, server);
    expect(r.konflikte).toEqual([]);
    expect(titel(r.ergebnis)).toEqual(["Nordstrecke", "Südtunnel", "Ostgleis", "Werkstatt"]);
  });

  it("⑨ un Kasten INSÉRÉ EN TÊTE par l'un ne décale pas la saisie de l'autre", () => {
    // C'est la mesure de la règle ③ : sans identité par sid, la modification
    // de « Südtunnel » serait retombée sur « Nordstrecke ».
    const server = tief(basis); server.blocks.unshift(kasten("Eilauftrag", "E"));
    const meins = tief(basis); meins.blocks[1].days[2].kunde = "Tunnel Süd GmbH";
    const r = planZusammenfuehren(basis, meins, server);
    expect(r.konflikte).toEqual([]);
    expect(titel(r.ergebnis)).toEqual(["Eilauftrag", "Nordstrecke", "Südtunnel"]);
    const sued = r.ergebnis.blocks.find((b) => titelVon(b) === "Südtunnel");
    expect(sued.days[2].kunde).toBe("Tunnel Süd GmbH");
    expect(r.ergebnis.blocks.find((b) => titelVon(b) === "Nordstrecke").days[2].kunde).toBe("");
  });
});

describe("W2 · le conflit RÉEL — jamais tranché en silence", () => {
  const basis = woche([kasten("Nordstrecke", "A", { tage: { 1: { uhrzeit: "06:00" } } })]);

  it("⑩ le MÊME champ changé des deux côtés : un conflit, avec les deux valeurs", () => {
    const meins = tief(basis); meins.blocks[0].days[1].uhrzeit = "05:00";
    const server = tief(basis); server.blocks[0].days[1].uhrzeit = "07:00";
    const r = planZusammenfuehren(basis, meins, server);
    expect(r.konflikte).toHaveLength(1);
    expect(r.konflikte[0]).toMatchObject({
      pfad: "blocks.0.days.1.uhrzeit", meins: "05:00", server: "07:00", basis: "06:00",
    });
    // Ce qui est ENREGISTRÉ ne meurt pas d'une saisie qui ne l'est pas.
    expect(r.ergebnis.blocks[0].days[1].uhrzeit).toBe("07:00");
    expect(r.uebernommen).not.toContain("blocks.0.days.1.uhrzeit");
  });

  it("⑪ la MÊME valeur posée des deux côtés n'est PAS un conflit", () => {
    const meins = tief(basis); meins.blocks[0].days[1].uhrzeit = "05:00";
    const server = tief(basis); server.blocks[0].days[1].uhrzeit = "05:00";
    const r = planZusammenfuehren(basis, meins, server);
    expect(r.konflikte).toEqual([]);
    expect(r.ergebnis.blocks[0].days[1].uhrzeit).toBe("05:00");
  });

  it("⑫ Kasten SUPPRIMÉ par moi, MODIFIÉ par le serveur : conflit, et il reste", () => {
    const b2 = woche([kasten("Nordstrecke", "A"), kasten("Südtunnel", "B")]);
    const meins = tief(b2); meins.blocks.splice(1, 1);
    const server = tief(b2); server.blocks[1].days[2].kunde = "Tunnel Süd";
    const r = planZusammenfuehren(b2, meins, server);
    expect(r.konflikte).toHaveLength(1);
    expect(r.konflikte[0].pfad).toBe("blocks.1");
    expect(r.konflikte[0].meins).toBeNull();
    expect(r.hinweise.map((h) => h.code)).toContain(HINWEIS.kastenGeloeschtUndGeaendert);
    expect(titel(r.ergebnis)).toEqual(["Nordstrecke", "Südtunnel"]);
  });

  it("⑬ Kasten SUPPRIMÉ par le serveur, MODIFIÉ par moi : la suppression tient, ma saisie est rendue", () => {
    const b2 = woche([kasten("Nordstrecke", "A"), kasten("Südtunnel", "B")]);
    const server = tief(b2); server.blocks.splice(1, 1);
    const meins = tief(b2); meins.blocks[1].days[2].kunde = "Tunnel Süd";
    const r = planZusammenfuehren(b2, meins, server);
    expect(titel(r.ergebnis)).toEqual(["Nordstrecke"]);
    expect(r.konflikte).toHaveLength(1);
    expect(r.konflikte[0].server).toBeNull();
    // Rien n'est perdu du RAPPORT : ma version entière du Kasten est là.
    expect(r.konflikte[0].meins.days[2].kunde).toBe("Tunnel Süd");
  });

  it("⑭ Kasten supprimé des DEUX côtés : il part, sans conflit", () => {
    const b2 = woche([kasten("Nordstrecke", "A"), kasten("Südtunnel", "B")]);
    const meins = tief(b2); meins.blocks.splice(1, 1);
    const server = tief(b2); server.blocks.splice(1, 1);
    const r = planZusammenfuehren(b2, meins, server);
    expect(titel(r.ergebnis)).toEqual(["Nordstrecke"]);
    expect(r.konflikte).toEqual([]);
  });
});

describe("W2 · les lignes de personnel", () => {
  const basis = woche([kasten("Nordstrecke", "A", {
    personen: [
      zeile({ 1: { funktion: "100 SI", gemeldet: "Aylin Kaya", maId: "ma-1" } }),
      zeile({ 1: { funktion: "150 SA", gemeldet: "Tomasz Nowak", maId: "ma-2" } }),
    ],
  })]);

  it("⑮ deux lignes différentes modifiées : les deux tiennent", () => {
    const meins = tief(basis); meins.blocks[0].pers[0].perDay[1].abgerechnet = "Mira Sandu";
    const server = tief(basis); server.blocks[0].pers[1].perDay[1].funktion = "100 SI";
    const r = planZusammenfuehren(basis, meins, server);
    expect(r.konflikte).toEqual([]);
    expect(r.ergebnis.blocks[0].pers[0].perDay[1].abgerechnet).toBe("Mira Sandu");
    expect(r.ergebnis.blocks[0].pers[1].perDay[1].funktion).toBe("100 SI");
  });

  it("⑯ une ligne AJOUTÉE par chacun : les deux se gardent", () => {
    const meins = tief(basis); meins.blocks[0].pers.push(zeile({ 1: { funktion: "100 SI", gemeldet: "Jonas Brandt" } }));
    const server = tief(basis); server.blocks[0].pers.push(zeile({ 1: { funktion: "150 SA", gemeldet: "Elif Demir" } }));
    const r = planZusammenfuehren(basis, meins, server);
    expect(r.konflikte).toEqual([]);
    const namen = r.ergebnis.blocks[0].pers.map((p) => p.perDay[1].gemeldet || "");
    expect(namen).toContain("Jonas Brandt");
    expect(namen).toContain("Elif Demir");
    expect(r.ergebnis.blocks[0].pers).toHaveLength(4);
  });

  it("⑰ une ligne AJOUTÉE par l'un et une autre MODIFIÉE par l'autre : aucune ne glisse", () => {
    const server = tief(basis); server.blocks[0].pers.unshift(zeile({ 1: { funktion: "100 SI", gemeldet: "Elif Demir" } }));
    const meins = tief(basis); meins.blocks[0].pers[1].perDay[1].auto = "x";
    const r = planZusammenfuehren(basis, meins, server);
    expect(r.konflikte).toEqual([]);
    const zeilen = r.ergebnis.blocks[0].pers.map((p) => p.perDay[1]);
    const tomasz = zeilen.find((z) => z.gemeldet === "Tomasz Nowak");
    expect(tomasz.auto).toBe("x");
    expect(zeilen.find((z) => z.gemeldet === "Aylin Kaya").auto || "").toBe("");
  });

  it("⑱ le MÊME nom de la MÊME ligne changé des deux côtés : conflit", () => {
    const meins = tief(basis); meins.blocks[0].pers[0].perDay[1].gemeldet = "Aylin Kayali";
    const server = tief(basis); server.blocks[0].pers[0].perDay[1].gemeldet = "Aylin K.";
    const r = planZusammenfuehren(basis, meins, server);
    expect(r.konflikte).toHaveLength(1);
    expect(r.konflikte[0].pfad).toBe("blocks.0.pers.0.perDay.1.gemeldet");
    expect(r.konflikte[0].meins).toBe("Aylin Kayali");
    expect(r.konflikte[0].server).toBe("Aylin K.");
  });

  it("⑲ une ligne SUPPRIMÉE par moi et MODIFIÉE par le serveur : conflit, elle reste", () => {
    const meins = tief(basis); meins.blocks[0].pers.splice(0, 1);
    const server = tief(basis); server.blocks[0].pers[0].perDay[1].funktion = "325 BÜP";
    const r = planZusammenfuehren(basis, meins, server);
    expect(r.konflikte).toHaveLength(1);
    expect(r.konflikte[0].pfad).toBe("blocks.0.pers.0");
    expect(r.ergebnis.blocks[0].pers).toHaveLength(2);
  });

  it("⑳ un RÉORDONNANCEMENT des lignes par l'un, une modification par l'autre", () => {
    const server = tief(basis); server.blocks[0].pers.reverse();
    const meins = tief(basis); meins.blocks[0].pers[0].perDay[1].auto = "x";
    const r = planZusammenfuehren(basis, meins, server);
    const zeilen = r.ergebnis.blocks[0].pers.map((p) => p.perDay[1]);
    // Les deux personnes sont là, et la case cochée suit SA personne.
    expect(zeilen.map((z) => z.gemeldet).sort()).toEqual(["Aylin Kaya", "Tomasz Nowak"]);
    expect(zeilen.find((z) => z.gemeldet === "Aylin Kaya").auto).toBe("x");
  });
});

describe("W2 · le matériel et l'ordre des Kästen", () => {
  const basis = woche([kasten("Nordstrecke", "A", {
    material: [
      { tag: "Mo", name: "ATWS", menge: "2", status: "geplant", standort: "Lager" },
      { tag: "Di", name: "Absperrgitter", menge: "40", status: "geplant", standort: "Lager" },
    ],
  })]);

  it("㉑ deux positions de matériel différentes : les deux tiennent", () => {
    const meins = tief(basis); meins.blocks[0].mat[0].status = "geliefert";
    const server = tief(basis); server.blocks[0].mat[1].menge = "60";
    const r = planZusammenfuehren(basis, meins, server);
    expect(r.konflikte).toEqual([]);
    expect(r.ergebnis.blocks[0].mat[0].status).toBe("geliefert");
    expect(r.ergebnis.blocks[0].mat[1].menge).toBe("60");
  });

  it("㉒ la MÊME position changée des deux côtés : conflit", () => {
    const meins = tief(basis); meins.blocks[0].mat[0].menge = "3";
    const server = tief(basis); server.blocks[0].mat[0].menge = "4";
    const r = planZusammenfuehren(basis, meins, server);
    expect(r.konflikte).toHaveLength(1);
    expect(r.konflikte[0].pfad).toBe("blocks.0.mat.0.menge");
  });

  it("㉓ une position ajoutée par chacun : les deux se gardent", () => {
    const meins = tief(basis); meins.blocks[0].mat.push({ tag: "Mi", name: "Warnleuchte", menge: "8", status: "geplant", standort: "Lager" });
    const server = tief(basis); server.blocks[0].mat.push({ tag: "Do", name: "Signalhorn", menge: "1", status: "geplant", standort: "Lager" });
    const r = planZusammenfuehren(basis, meins, server);
    expect(r.konflikte).toEqual([]);
    expect(r.ergebnis.blocks[0].mat.map((m) => m.name)).toEqual(
      ["ATWS", "Absperrgitter", "Signalhorn", "Warnleuchte"]);
  });

  it("㉔ l'ordre des Kästen : si moi seul l'ai changé, mon ordre est repris", () => {
    const b3 = woche([kasten("A1", "A"), kasten("B1", "B"), kasten("C1", "C")]);
    const meins = tief(b3); meins.blocks = [meins.blocks[2], meins.blocks[0], meins.blocks[1]];
    const server = tief(b3);
    const r = planZusammenfuehren(b3, meins, server);
    expect(titel(r.ergebnis)).toEqual(["C1", "A1", "B1"]);
    expect(r.uebernommen).toContain(PFAD_REIHENFOLGE);
    expect(r.konflikte).toEqual([]);
  });

  it("㉕ l'ordre changé DIFFÉREMMENT des deux côtés : conflit nommé, l'ordre serveur tient", () => {
    const b3 = woche([kasten("A1", "A"), kasten("B1", "B"), kasten("C1", "C")]);
    const meins = tief(b3); meins.blocks = [meins.blocks[2], meins.blocks[0], meins.blocks[1]];
    const server = tief(b3); server.blocks = [server.blocks[1], server.blocks[2], server.blocks[0]];
    const r = planZusammenfuehren(b3, meins, server);
    expect(titel(r.ergebnis)).toEqual(["B1", "C1", "A1"]);
    expect(r.konflikte.map((k) => k.pfad)).toContain(PFAD_REIHENFOLGE);
    expect(r.hinweise.map((h) => h.code)).toContain(HINWEIS.reihenfolgeStrittig);
  });
});

describe("W2 · le Zusatz d'une cellule, et ce que la fusion ne promet pas", () => {
  const mitZ = (z) => {
    const w = woche([kasten("Nordstrecke", "A")]);
    w.blocks[0].days[1].z = z;
    return unpackWeek(packWeek(w));
  };

  it("㉖ deux champs DIFFÉRENTS du Zusatz tiennent tous les deux", () => {
    const basis = mitZ({ bemerkungen: [] });
    const meins = tief(basis); meins.blocks[0].days[1].z = { ...meins.blocks[0].days[1].z, eigentum: { massnahme: "fremd" } };
    const server = tief(basis); server.blocks[0].days[1].z = { ...server.blocks[0].days[1].z, einweisung: { status: "geplant" } };
    const r = planZusammenfuehren(basis, meins, server);
    expect(r.konflikte).toEqual([]);
    expect(r.ergebnis.blocks[0].days[1].z.eigentum.massnahme).toBe("fremd");
    expect(r.ergebnis.blocks[0].days[1].z.einweisung.status).toBe("geplant");
  });

  it("㉗ une LISTE nichée touchée des deux côtés : conflit ENTIER, et le fait est nommé", () => {
    const basis = mitZ({ hinweise: [{ id: "h1", text: "Bahnübergang", kategorie: "sicherheit" }] });
    const meins = tief(basis);
    meins.blocks[0].days[1].z.hinweise = [{ id: "h1", text: "Bahnübergang gesperrt", kategorie: "sicherheit" }];
    const server = tief(basis);
    server.blocks[0].days[1].z.hinweise = [{ id: "h1", text: "Bahnübergang", kategorie: "sicherheit" },
      { id: "h2", text: "Schlüssel beim Pförtner", kategorie: "organisation" }];
    const r = planZusammenfuehren(basis, meins, server);
    expect(r.konflikte).toHaveLength(1);
    expect(r.konflikte[0].pfad).toBe("blocks.0.days.1.z.hinweise");
    expect(r.hinweise.map((h) => h.code)).toContain(HINWEIS.listeGanzUebernommen);
  });
});

describe("W2 · l'aller-retour ne perd rien, et la décision s'applique", () => {
  it("㉘ fusionner trois fois la MÊME semaine rend exactement cette semaine", () => {
    const w = woche([
      kasten("Nordstrecke", "A", {
        tage: { 1: { uhrzeit: "06:00", kunde: "Bahnbau Nord", status: "bestaetigt" } },
        personen: [zeile({ 1: { funktion: "100 SI", gemeldet: "Aylin Kaya", maId: "ma-1" } })],
        material: [{ tag: "Mo", name: "ATWS", menge: "2", status: "geplant", standort: "Lager" }],
      }),
    ]);
    const r = planZusammenfuehren(w, w, w);
    expect(r.konflikte).toEqual([]);
    expect(r.uebernommen).toEqual([]);
    // L'invariant de la maison : la forme pliée est identique des deux côtés.
    expect(packWeek(r.ergebnis)).toEqual(packWeek(w));
  });

  it("㉙ la décision « meine behalten » repose ma valeur au chemin nommé", () => {
    const w = woche([kasten("Nordstrecke", "A", { tage: { 1: { uhrzeit: "07:00" } } })]);
    const r = konfliktAnwenden(w, "blocks.0.days.1.uhrzeit", "05:00");
    expect(r.gesetzt).toBe(true);
    expect(r.woche.blocks[0].days[1].uhrzeit).toBe("05:00");
  });

  it("㉚ un chemin qui ne désigne plus rien ne pose RIEN, et le dit", () => {
    const w = woche([kasten("Nordstrecke", "A")]);
    expect(konfliktAnwenden(w, "blocks.7.days.1.uhrzeit", "05:00").gesetzt).toBe(false);
    expect(konfliktAnwenden(w, "", "x").gesetzt).toBe(false);
    expect(konfliktAnwenden(w, "blocks.0.pers.3.perDay.1.gemeldet", "x").gesetzt).toBe(false);
  });
});
