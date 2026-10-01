// ============================================================
//  G3 · LA MATRICE DES RESPONSABILITÉS — LES DEUX ÉTAGES.
//
//  CE QUE CE BANC MESURE, ET POURQUOI CHAQUE POINT.
//
//   ① LES NEUF PROCESSUS ET LEURS QUATRE RÔLES. Décider, exécuter, contrôler
//      et être informé ne sont pas le même engagement ; une matrice à un seul
//      « responsable » ne répondrait pas à la lettre.
//
//   ② LES DOMAINES CITÉS EXISTENT VRAIMENT. Chaque clé de `PROZESS_BEREICHE`
//      doit être un domaine de `SCHREIB_BEREICHE`. Sans ce point, un domaine
//      renommé ailleurs laisserait un processus sans porte, en silence, et la
//      matrice affirmerait un droit que personne ne détient.
//
//   ③ LA MATRICE DES DROITS N'EST PAS RECOPIÉE. Le droit réel vient de
//      `schreibRollen`, donc la surcharge des Stammdaten est honorée et
//      l'Administrator reste présent. C'est ce qui empêche la seconde table de
//      divergeer de la première, le prix que `KOORD_ROLLEN` a coûté.
//
//   ④ UN TROU EST UN TROU, PAS UNE DIVERGENCE. Une case non remplie se lit
//      comme un manque nommé, et elle ne compte pas comme un défaut de droit.
//
//   ⑤ LA DIVERGENCE EST LE LIVRABLE. Un responsable dont le profil n'a pas le
//      droit d'écriture du processus est nommé, avec les domaines qui lui
//      manquent.
//
//   ⑥ UN PROFIL NON LU NE PROUVE PAS L'ABSENCE DE DIVERGENCE. Sans résolveur,
//      ou quand il ne sait pas répondre, la ligne sort en « nicht bewertet ».
//
//   ⑦ CONTRÔLER N'EST PAS ÉCRIRE. Seuls « entscheidet » et « fuehrtAus » sont
//      jugés : exiger un droit d'écriture d'un contrôleur refuserait un
//      contrôleur indépendant, ce qu'un système qualité veut justement.
//
//   ⑧ LA SURVEILLANCE COMPTE CE QU'ELLE A LU. Zéro refus sur un journal non
//      lu serait le plus rassurant et le plus faux des chiffres.
//
//   ⑨ LES TÉMOINS POSITIFS pour chaque garde.
//
//  CONTRE-ESSAI : ② tombe dès qu'un domaine cité disparaît ; ④ tombe si un
//  trou se met à compter comme divergence ; ⑥ tombe si l'absence de résolveur
//  se lit comme « tout va bien » ; ⑧ tombe si un journal non lu rend zéro.
// ============================================================
import { describe, it, expect } from "vitest";
import { SCHREIB_BEREICHE, schreibRollen } from "../roles.js";
import { ZUGRIFF_VERWEIGERT } from "../verlauf.js";
import {
  PROZESSE, PROZESS_TEXT, PROZESS_BEREICHE, ROLLEN, ROLLEN_TEXT,
  ZUST_NICHT_BEWERTET, ZUST_AUSSAGE, istProzess, istRolle,
  zustaendigkeitLesen, zustaendigkeitLuecken, prozessRechte,
  zustaendigkeitDivergenzen, verweigerungenZaehlen,
} from "../zustaendigkeit.js";

/** Une matrice de travail, avec des personnes inventées. */
const MATRIX = zustaendigkeitLesen({
  abrechnung: {
    entscheidet: { personId: "p-g3-1", name: "A Muster" },
    fuehrtAus: { personId: "p-g3-2", name: "B Muster" },
    kontrolliert: { personId: "p-g3-3", name: "C Muster" },
  },
  kontrolle: { entscheidet: { personId: "p-g3-4", name: "D Muster" } },
});

/** Le résolveur de profils, inventé lui aussi. */
const PROFILE = { "p-g3-1": "lohn", "p-g3-2": "material", "p-g3-3": "statistiker", "p-g3-4": "teamleiter" };
const droleVon = (id) => PROFILE[id] || "";

describe("G3 ① les neuf processus et leurs quatre rôles", () => {
  it("la liste est celle de la réforme, fermée, et chaque processus a son nom d'écran", () => {
    expect(PROZESSE).toHaveLength(9);
    expect(PROZESSE).toContain("managementbewertung");
    for (const p of PROZESSE) expect(PROZESS_TEXT[p], p).toBeTruthy();
    expect(istProzess("planung")).toBe(true);
    expect(istProzess("toString"), "jamais un héritage d'Object").toBe(false);
    expect(istProzess("")).toBe(false);
  });

  it("quatre rôles, et décider n'est pas exécuter", () => {
    expect(ROLLEN).toEqual(["entscheidet", "fuehrtAus", "kontrolliert", "informiert"]);
    for (const r of ROLLEN) expect(ROLLEN_TEXT[r], r).toBeTruthy();
    expect(istRolle("entscheidet")).toBe(true);
    expect(istRolle("constructor")).toBe(false);
  });

  it("la lecture rend les neuf processus même si la source n'en porte aucun", () => {
    for (const roh of [null, undefined, {}, "pas un objet", []]) {
      const m = zustaendigkeitLesen(roh);
      expect(Object.keys(m)).toHaveLength(9);
      expect(m.planung.rollen.entscheidet, "une case vide est vide").toBe(null);
    }
  });
});

describe("G3 ② les domaines cités existent vraiment", () => {
  it("chaque clé de PROZESS_BEREICHE est un domaine de la matrice des droits", () => {
    for (const p of PROZESSE) {
      for (const b of PROZESS_BEREICHE[p]) {
        expect(SCHREIB_BEREICHE[b], `${p} cite le domaine ${b}`).toBeTruthy();
      }
    }
  });

  it("chaque processus a son entrée, même vide, et une liste vide est un fait", () => {
    for (const p of PROZESSE) expect(Array.isArray(PROZESS_BEREICHE[p]), p).toBe(true);
    expect(PROZESS_BEREICHE.audit, "l'audit n'a aucune porte dans l'app aujourd'hui").toEqual([]);
    expect(PROZESS_BEREICHE.managementbewertung).toEqual([]);
    expect(PROZESS_BEREICHE.abrechnung.length, "l'abrechnung en a plusieurs").toBeGreaterThan(1);
  });
});

describe("G3 ③ le droit réel vient de la matrice, jamais d'une copie", () => {
  it("prozessRechte rend pour chaque domaine son libellé et ses profils", () => {
    const r = prozessRechte("freigabe");
    expect(r.map((x) => x.bereich)).toEqual(["qm_freigabe", "einsatz_freigabe"]);
    const qm = r.find((x) => x.bereich === "qm_freigabe");
    expect(qm.label).toBe(SCHREIB_BEREICHE.qm_freigabe.label);
    expect(qm.profile).toEqual(schreibRollen("qm_freigabe"));
  });

  it("la surcharge des Stammdaten est honorée, et l'Administrator y reste", () => {
    const r = prozessRechte("freigabe", { qm_freigabe: ["lohn"] });
    const qm = r.find((x) => x.bereich === "qm_freigabe");
    expect(qm.profile).toContain("lohn");
    expect(qm.profile, "jamais retirable").toContain("master");
  });

  it("un processus inconnu rend null, et non le premier de la liste", () => {
    expect(prozessRechte("pas_un_prozess")).toBe(null);
    expect(prozessRechte(null)).toBe(null);
    expect(prozessRechte("hasOwnProperty")).toBe(null);
  });
});

describe("G3 ④ un trou est un trou", () => {
  it("les cases non remplies sont nommées, processus par processus et rôle par rôle", () => {
    const l = zustaendigkeitLuecken(MATRIX);
    expect(l.some((x) => x.prozess === "abrechnung" && x.rolle === "informiert")).toBe(true);
    expect(l.some((x) => x.prozess === "abrechnung" && x.rolle === "entscheidet"),
      "celle-là est remplie").toBe(false);
    expect(l.filter((x) => x.prozess === "planung"), "aucun nom du tout").toHaveLength(4);
  });

  it("un trou ne compte PAS comme une divergence", () => {
    const d = zustaendigkeitDivergenzen(MATRIX, { droleVon });
    expect(d.some((x) => x.prozess === "planung"),
      "personne n'est nommé, donc rien à reprocher").toBe(false);
  });

  it("témoin positif : une matrice entièrement remplie n'a aucun trou", () => {
    const voll = {};
    for (const p of PROZESSE) {
      voll[p] = {};
      for (const r of ROLLEN) voll[p][r] = { personId: "p-g3-1", name: "A Muster" };
    }
    expect(zustaendigkeitLuecken(zustaendigkeitLesen(voll))).toEqual([]);
  });
});

describe("G3 ⑤ la divergence est le livrable", () => {
  it("un responsable sans le droit d'écriture du processus est nommé, avec ce qui lui manque", () => {
    const d = zustaendigkeitDivergenzen(MATRIX, { droleVon });
    const b = d.find((x) => x.prozess === "abrechnung" && x.rolle === "fuehrtAus");
    expect(b, "B Muster est Materialwirtschaft et exécute l'abrechnung").toBeTruthy();
    expect(b.stand).toBe("divergenz");
    expect(b.drole).toBe("material");
    expect(b.bereiche.length, "les domaines qui lui manquent sont nommés").toBeGreaterThan(0);
  });

  it("témoin positif : la Lohnbuchhaltung qui décide de l'abrechnung ne diverge pas sur sa paie", () => {
    const d = zustaendigkeitDivergenzen(
      zustaendigkeitLesen({ abrechnung: { entscheidet: { personId: "p-g3-1", name: "A Muster" } } }),
      { droleVon: () => "chefin" });
    expect(d, "la Geschäftsführung écrit partout dans ce processus").toEqual([]);
  });

  it("un processus sans porte dans l'app ne produit aucune divergence", () => {
    const d = zustaendigkeitDivergenzen(
      zustaendigkeitLesen({ audit: { entscheidet: { personId: "p-g3-2", name: "B Muster" } } }),
      { droleVon });
    expect(d, "pas de droit à comparer, donc rien à conclure").toEqual([]);
  });
});

describe("G3 ⑥ un profil non lu ne prouve rien", () => {
  it("sans résolveur, la ligne sort en « nicht bewertet » et non en silence", () => {
    const d = zustaendigkeitDivergenzen(MATRIX, {});
    expect(d.length, "les responsables nommés sortent tous").toBeGreaterThan(0);
    for (const x of d) {
      expect(x.stand).toBe("nicht_bewertet");
      expect(x.grund).toBe(ZUST_NICHT_BEWERTET.ohne_profil);
    }
  });

  it("un résolveur qui ne sait pas répondre donne le même état", () => {
    const d = zustaendigkeitDivergenzen(MATRIX, { droleVon: () => "" });
    expect(d.every((x) => x.stand === "nicht_bewertet")).toBe(true);
    // Un nom qui n'est pas un profil de la matrice ne vaut pas mieux.
    const faux = zustaendigkeitDivergenzen(MATRIX, { droleVon: () => "controlling" });
    expect(faux.every((x) => x.stand === "nicht_bewertet")).toBe(true);
  });

  it("la matrice dit ce qu'elle ne prouve pas", () => {
    expect(ZUST_AUSSAGE.nichtBelegt.join(" ")).toMatch(/ohne gelesenes Profil keine Divergenz/);
    expect(ZUST_AUSSAGE.nichtBelegt.join(" "), "un trou n'est pas une absence de titulaire")
      .toMatch(/nur nicht eingetragen/);
  });
});

describe("G3 ⑦ contrôler n'est pas écrire", () => {
  it("le contrôleur et l'informé ne sont pas jugés sur un droit d'écriture", () => {
    const d = zustaendigkeitDivergenzen(MATRIX, { droleVon });
    expect(d.some((x) => x.rolle === "kontrolliert"),
      "C Muster est Statistiker et contrôle l'abrechnung : ce n'est pas un défaut").toBe(false);
    expect(d.some((x) => x.rolle === "informiert")).toBe(false);
  });
});

describe("G3 ⑧ la surveillance compte ce qu'elle a lu", () => {
  const verlauf = [
    { aktion: ZUGRIFF_VERWEIGERT, ts: "2026-09-10T08:00:00Z", rolle: "material",
      details: { porte: "lohn", rolle: "material" } },
    { aktion: ZUGRIFF_VERWEIGERT, ts: "2026-09-11T08:00:00Z", rolle: "material",
      details: { porte: "lohn", rolle: "material" } },
    { aktion: ZUGRIFF_VERWEIGERT, ts: "2026-09-12T08:00:00Z", rolle: "lnb",
      details: { porte: "plan", rolle: "lnb" } },
    { aktion: "projekt_angelegt", ts: "2026-09-12T09:00:00Z" },
  ];

  it("elle compte par porte et par profil, et ignore ce qui n'est pas un refus", () => {
    const z = verweigerungenZaehlen(verlauf);
    expect(z.gemessen).toBe(true);
    expect(z.gesamt).toBe(3);
    expect(z.jeBereich[0]).toEqual({ schluessel: "lohn", anzahl: 2 });
    expect(z.jeProfil.map((x) => x.schluessel)).toEqual(["material", "lnb"]);
  });

  it("la période borne le compte", () => {
    const z = verweigerungenZaehlen(verlauf, { von: "2026-09-11", bis: "2026-09-11" });
    expect(z.gesamt).toBe(1);
  });

  it("un journal non lu rend « nicht bewertet », JAMAIS zéro", () => {
    for (const v of [null, undefined, "pas une liste"]) {
      const z = verweigerungenZaehlen(v);
      expect(z.gemessen).toBe(false);
      expect(z.gesamt, "surtout pas 0").toBe(null);
      expect(z.grund).toBe(ZUST_NICHT_BEWERTET.ohne_verlauf);
    }
  });

  it("témoin positif : un journal lu sans aucun refus rend bien zéro, et le dit", () => {
    const z = verweigerungenZaehlen([{ aktion: "projekt_angelegt", ts: "2026-09-12T09:00:00Z" }]);
    expect(z.gemessen).toBe(true);
    expect(z.gesamt, "ici zéro est un fait").toBe(0);
    expect(z.jeBereich).toEqual([]);
  });
});
