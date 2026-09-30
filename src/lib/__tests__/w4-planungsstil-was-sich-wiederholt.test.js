// ============================================================
//  W4 · 29.09.2026 (clause 241 ④) — ETAGE UNITE : LE STYLE.
//
//  Ce que ce banc epingle :
//   ① SOUS LE SEUIL, IL N'Y A PAS DE STYLE, ET LA FONCTION LE DIT. Deux
//      semaines ne font pas une habitude ; les proposer comme telles
//      serait une valeur inventee.
//   ② LA PERSONNE D'UNE LIGNE EST L'EFFECTIVE (`abgerechnet || gemeldet`).
//      C'est CELUI QUI SERA LA qui fait l'habitude — lire le declare
//      compterait les semaines de quelqu'un qui n'y etait pas.
//   ③ CE QUI SE REPETE SE COMPTE : l'equipe habituelle, le Sakra du site,
//      la personne habituelle d'une fonction, les jours, les horaires, les
//      paires.
//   ④ CHAQUE CHIFFRE PORTE SA BASE. « 7 von 9 Wochen » est contestable ;
//      « 78 % » tout seul ne l'est pas.
//   ⑤ LA FENETRE EST UNE MESURE : la semaine EN COURS et les suivantes ne
//      sont pas de l'histoire, et une semaine sans lundi lisible est
//      ECARTEE et COMPTEE — pas devinee.
//   ⑥ LE RESULTAT EST SERIALISABLE (aucune Date, aucun Set, aucune
//      fonction) : un profil qu'on ne peut pas enregistrer ne se compare
//      pas d'une session a l'autre.
//   ⑦ `null` N'EST PAS `[]` : sans Verlauf lu, `autor` vaut `null`.
//
//  Fixtures INVENTEES, aucune donnee personnelle.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  planungsstil, stilFenster, stilFuer, stilText,
  SCHWELLE_WOCHEN, SCHWELLE_ANTEIL, FENSTER_WOCHEN,
} from "../planungsstil.js";

const MONTAGE = [
  "2026-07-06", "2026-07-13", "2026-07-20", "2026-07-27",
  "2026-08-03", "2026-08-10", "2026-08-17", "2026-08-24", "2026-08-31",
];

/** Une ligne de personne : `[funktion, gemeldet, abgerechnet]`. */
const zeile = (perDay) => ({ perDay });
const zelle = (funktion, gemeldet, abgerechnet = "") =>
  ({ funktion, gemeldet, abgerechnet, auto: "" });
const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });

/** Un Kasten d'une semaine : un titre, un jour occupe, des lignes. */
function kasten(titel, tag, uhrzeit, kunde, lignes) {
  const days = Array(7).fill(null).map(() => ({ uhrzeit: "", kunde: "", anr: "" }));
  days[tag] = { uhrzeit, kunde, anr: "" };
  const titles = Array(7).fill("");
  titles[tag] = titel;
  const pers = lignes.map((l) => {
    const perDay = Array(7).fill(null).map(() => leer());
    perDay[tag] = l;
    return zeile(perDay);
  });
  return { addr: "", rechnr: "", titles, days, pers, mat: [] };
}

function woche(monday, bloecke) {
  return { tag: `KW-${monday}`, monday, blocks: bloecke };
}

/** Neuf semaines inventees sur la Baustelle « P-NORD ».
 *  Anna, Bernd et Dora y sont presque toujours ; Elias trois fois seulement.
 *  Anna tient le Sakra (150 SA), Bernd le Sipo (100 SI). */
function neunWochen() {
  return MONTAGE.map((m, i) => {
    const lignes = [
      zelle("150 SA", "Anna Weber"),
      zelle("100 SI", "Bernd Klein"),
      zelle("200 ARB", "Dora Lang"),
    ];
    if (i % 3 === 0) lignes.push(zelle("200 ARB", "Elias Roth"));
    return woche(m, [kasten("P-NORD", 1, "07:00-15:00", "InfraGO", lignes)]);
  });
}

const BIS = "2026-09-07";     // le lundi de la semaine EN COURS

describe("W4 ① — sous le seuil, aucun style, et la fonction le dit", () => {
  it("deux semaines : `erkannt` est faux et la phrase porte le compte", () => {
    const s = planungsstil(neunWochen().slice(0, 2), { bis: BIS });
    expect(s.erkannt).toBe(false);
    expect(s.stichprobe.wochen).toBe(2);
    expect(s.schwelle).toBe(SCHWELLE_WOCHEN);
    expect(stilText(s)).toContain("2");
    expect(stilText(s)).toContain("Kein Stil erkennbar");
  });

  it("trois semaines : le seuil est ATTEINT — il n'est pas « plus de trois »", () => {
    expect(planungsstil(neunWochen().slice(0, 3), { bis: BIS }).erkannt).toBe(true);
  });

  it("aucune semaine : rien n'est invente, et rien ne tombe", () => {
    const s = planungsstil([], { bis: BIS });
    expect(s.erkannt).toBe(false);
    expect(s.baustellen).toEqual({});
    expect(s.stichprobe.wochen).toBe(0);
    expect(() => planungsstil(null, {})).not.toThrow();
    expect(() => planungsstil(undefined)).not.toThrow();
  });
});

describe("W4 ② — la personne d'une ligne est l'EFFECTIVE", () => {
  it("un « abgerechnet als » remplace le « gemeldet als » dans l'habitude", () => {
    const w = MONTAGE.slice(0, 5).map((m) => woche(m, [kasten("P-SUED", 2, "08:00-16:00", "LW", [
      zelle("100 SI", "Frank Ortmann", "Greta Sommer"),
    ])]));
    const o = stilFuer(planungsstil(w, { bis: BIS }), "P-SUED");
    const namen = o.personen.map((p) => p.name);
    expect(namen).toContain("Greta Sommer");
    expect(namen).not.toContain("Frank Ortmann");
  });

  it("un « abgerechnet als » VIDE signifie « wie gemeldet » — le declare compte", () => {
    const w = MONTAGE.slice(0, 5).map((m) => woche(m, [kasten("P-SUED", 2, "08:00-16:00", "LW", [
      zelle("100 SI", "Frank Ortmann", ""),
    ])]));
    expect(stilFuer(planungsstil(w, { bis: BIS }), "P-SUED").personen.map((p) => p.name))
      .toContain("Frank Ortmann");
  });
});

describe("W4 ③ — ce qui se repete se compte", () => {
  const S = planungsstil(neunWochen(), { bis: BIS });
  const O = stilFuer(S, "P-NORD");

  it("l'equipe habituelle est celle qui atteint le seuil de part, pas la plus frequente signature", () => {
    expect(O.stammteam.namen.sort()).toEqual(["Anna Weber", "Bernd Klein", "Dora Lang"]);
    // Elias n'y est pas : trois semaines sur neuf, soit sous le seuil.
    expect(O.stammteam.namen).not.toContain("Elias Roth");
    expect(SCHWELLE_ANTEIL).toBe(0.5);
  });

  it("le Sakra habituel du site est nomme, et c'est celui qui tient la fonction", () => {
    expect(O.sakra).toBeTruthy();
    expect(O.sakra.name).toBe("Anna Weber");
    expect(O.sakra.wochen).toBe(9);
  });

  it("la personne habituelle d'une FONCTION se lit par son code", () => {
    expect(O.jeFunktion["100"][0].name).toBe("Bernd Klein");
    expect(O.jeFunktion["150"][0].name).toBe("Anna Weber");
    // Deux personnes ont tenu « 200 ARB » : la plus reguliere en tete.
    expect(O.jeFunktion["200"][0].name).toBe("Dora Lang");
    expect(O.jeFunktion["200"].map((p) => p.name)).toContain("Elias Roth");
  });

  it("les jours, les horaires et les paires sont comptes", () => {
    expect(O.tage[1]).toBe(9);
    expect(O.tage[0]).toBe(0);
    expect(O.uhrzeiten[0].name).toBe("07:00-15:00");
    const paire = O.paare.find((p) => p.paar.length === 2);
    expect(paire.wochen).toBeGreaterThan(1);
  });

  it("le Kunde a son propre profil, a cote de celui de la Baustelle", () => {
    const k = stilFuer(S, "InfraGO", { kunde: true });
    expect(k).toBeTruthy();
    expect(k.personen.map((p) => p.name)).toContain("Anna Weber");
    // Un chantier inconnu rend `null`, jamais un objet vide.
    expect(stilFuer(S, "P-GIBT-ES-NICHT")).toBeNull();
    expect(stilFuer(S, "")).toBeNull();
  });
});

describe("W4 ④ — chaque chiffre porte sa base", () => {
  const O = stilFuer(planungsstil(neunWochen(), { bis: BIS }), "P-NORD");
  it("une part se lit avec le nombre de semaines qui l'ont dite", () => {
    for (const p of O.personen) {
      expect(p.wochen).toBeGreaterThan(0);
      expect(p.anteil).toBeCloseTo(p.wochen / O.wochen, 10);
    }
    expect(O.stammteam.vonWochen).toBe(9);
    expect(O.stammteam.wochen).toBe(9);
    expect(O.stammteam.vertrauen).toBeCloseTo(1, 10);
  });

  it("l'equipe ne vaut que par son membre le moins regulier", () => {
    // Elias trois fois sur neuf : s'il entrait dans le noyau, la confiance
    // du noyau tomberait a la SIENNE. Le seuil l'ecarte ; la regle reste
    // mesuree par un noyau ou la regularite differe.
    const w = neunWochen().map((x, i) => (i < 6 ? x : woche(x.monday, [
      kasten("P-WEST", 3, "06:00-14:00", "InfraGO", [zelle("150 SA", "Anna Weber")]),
    ])));
    const o = stilFuer(planungsstil(w, { bis: BIS }), "P-NORD");
    expect(o.stammteam.vonWochen).toBe(6);
    expect(o.stammteam.wochen).toBeLessThanOrEqual(6);
  });
});

describe("W4 ⑤ — la fenetre est une mesure, pas une supposition", () => {
  it("la semaine EN COURS et les suivantes ne sont pas de l'histoire", () => {
    const w = [...neunWochen(), woche("2026-09-07", [kasten("P-NEU", 1, "07:00-15:00", "X", [
      zelle("100 SI", "Zoe Brandt"),
    ])])];
    const s = planungsstil(w, { bis: BIS });
    expect(s.stichprobe.wochen).toBe(9);
    expect(stilFuer(s, "P-NEU")).toBeNull();
  });

  it("`fenster` garde les PLUS RECENTES, jamais les premieres venues", () => {
    const r = stilFenster(neunWochen(), { bis: BIS, fenster: 3 });
    expect(r.wochen.map((x) => x.monday)).toEqual(["2026-08-17", "2026-08-24", "2026-08-31"]);
    expect(FENSTER_WOCHEN).toBe(12);
  });

  it("une semaine sans lundi lisible est ECARTEE et COMPTEE — jamais devinee", () => {
    const w = [...neunWochen(), { tag: "KW-?", monday: "pas une date", blocks: [] }];
    const s = planungsstil(w, { bis: BIS });
    expect(s.stichprobe.wochen).toBe(9);
    expect(s.stichprobe.ohneDatum).toBe(1);
  });
});

describe("W4 ⑥⑦ — serialisable, et `null` n'est pas `[]`", () => {
  it("le profil traverse JSON sans rien perdre", () => {
    const s = planungsstil(neunWochen(), { bis: BIS });
    const rond = JSON.parse(JSON.stringify(s));
    expect(rond).toEqual(s);
    expect(JSON.stringify(s)).toContain("P-NORD");
  });

  it("sans Verlauf lu, `autor` vaut `null` — pas une liste vide", () => {
    expect(planungsstil(neunWochen(), { bis: BIS }).autor).toBeNull();
  });

  it("avec un Verlauf lu, l'auteur des ecritures du plan est compte", () => {
    const verlauf = [
      { akteur: "Dispo Nord", ref: "KW-2026-08-31:0:1" },
      { akteur: "Dispo Nord", ref: { weekTag: "KW-2026-08-24", block: 0, tag: 1 } },
      { akteur: "Dispo Süd", ref: "KW-2026-08-17:0:1" },
      { akteur: "Dispo Süd", ref: "KW-2099-01-01:0:0" },   // hors fenetre : ecarte
      { akteur: "", ref: "KW-2026-08-31:0:1" },            // sans acteur : ecarte
    ];
    const a = planungsstil(neunWochen(), { bis: BIS, verlauf }).autor;
    expect(a.eintraege).toBe(3);
    expect(a.akteure[0]).toEqual({ akteur: "Dispo Nord", anzahl: 2 });
    expect(a.akteure.map((x) => x.akteur)).not.toContain("");
  });

  // ============================================================
  //  W5 · 30.09.2026, clause 250 (6) — LA PHRASE DIT DE QUI LE STYLE EST
  //  FAIT, ET ELLE DISTINGUE LES TROIS ETATS.
  //
  //  « L'Assistent part des habitudes de toute la maison, puis s'affine par
  //  planificateur quand le plan porte son auteur. » La maison d'abord : le
  //  classement ne change pas. L'auteur ensuite : il se DIT. Et le silence
  //  du journal non lu ne se deguise pas en « personne ».
  // ============================================================
  it("sans Verlauf lu, la phrase ne dit RIEN de l'auteur", () => {
    const s = planungsstil(neunWochen(), { bis: BIS });
    const txt = stilText(s);
    expect(txt).toContain("Stil aus");
    expect(txt, "un auteur non mesure ne se montre pas comme un fait").not.toContain("geplant von");
    expect(txt).not.toContain("kein Planer im Verlauf");
  });

  it("journal LU et vide : cela se dit — `null` n'est pas `[]`", () => {
    const s = planungsstil(neunWochen(), { bis: BIS, verlauf: [] });
    expect(s.autor).not.toBeNull();
    expect(s.autor.akteure).toEqual([]);
    expect(stilText(s)).toContain("kein Planer im Verlauf");
  });

  it("un seul planificateur : il est nomme, sans part inutile", () => {
    const verlauf = [{ akteur: "Dispo Nord", ref: "KW-2026-08-31:0:1" }];
    const txt = stilText(planungsstil(neunWochen(), { bis: BIS, verlauf }));
    expect(txt).toContain("geplant von Dispo Nord");
    expect(txt).not.toContain("überwiegend");
  });

  it("plusieurs planificateurs : le premier est nomme AVEC sa part, chiffres hors de la cle", () => {
    // S74 : une cle de traduction qui porte un compte ne se retrouve jamais.
    const verlauf = [
      { akteur: "Dispo Nord", ref: "KW-2026-08-31:0:1" },
      { akteur: "Dispo Nord", ref: "KW-2026-08-24:0:1" },
      { akteur: "Dispo Süd", ref: "KW-2026-08-17:0:1" },
    ];
    const txt = stilText(planungsstil(neunWochen(), { bis: BIS, verlauf }));
    expect(txt).toContain("überwiegend geplant von Dispo Nord (2/3)");
  });

  it("la phrase EXPLIQUE, elle ne classe pas : les propositions restent celles de la maison", () => {
    // Le jour ou le poids s'affinera par planificateur, c'est `planungsstil`
    // qui changera de sortie — pas seulement sa phrase. Tant que la regle du
    // poids n'est pas ecrite, les deux profils sont IDENTIQUES hors `autor`.
    const verlauf = [{ akteur: "Dispo Nord", ref: "KW-2026-08-31:0:1" }];
    const ohne = planungsstil(neunWochen(), { bis: BIS });
    const mit = planungsstil(neunWochen(), { bis: BIS, verlauf });
    expect({ ...mit, autor: null }).toEqual({ ...ohne, autor: null });
  });
});
