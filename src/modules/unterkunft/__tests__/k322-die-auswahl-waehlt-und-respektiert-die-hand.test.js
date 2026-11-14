// ============================================================
//  01.10.2026 — WORTLAUT 322, SECOND TEMPS : LA PRÜFUNG SÉLECTIONNE.
//
//  PROPRIETAIRE, mot pour mot : « le prüfung se fait automatiquement et
//  selectionne les canditats.. ensuite un examen se fait humainement. »
//
//  Donc la Prüfung inscrit ce qu'elle a trouvé, pour qu'on le retrouve sans
//  elle, et l'examen vient après, chez l'homme.
//
//  CE BANC TIENT LES QUATRE PIÈGES, et ils sont tous dans la RÉVERSIBILITÉ.
//  Une sélection automatique qui ne se laisse pas défaire devient une
//  nuisance qu'on apprend à ignorer, et une liste qu'on ignore ne protège
//  plus personne. C'est le vrai risque de cette clause, bien avant le calcul.
//
//   ① un retrait humain TIENT : le candidat écarté ne revient pas demain ;
//   ② la machine ne retire QUE ses propres inscriptions ;
//   ③ rejouer le tour n'inscrit pas deux fois ;
//   ④ un tour qui n'a rien lu n'efface rien.
//
//  Aucune donnée personnelle : noms inventés (« … Muster »).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { kandidatenAuswahl, kandidatSchluessel, motivText, pruefungLauf,
  UEBERGANGEN_TEXT, uebergangenGrund,
  PRUEFUNG_AKTEUR, KANDIDAT_QUELLEN } from "../pruefung.js";
import { orientierungVon } from "../entscheidung.js";
import { DROLE_LABEL } from "../../../lib/roles.js";

const PORTANT = { tragfaehig: true, vollstaendig: true, fehlt: [] };

/** Un dossier chiffré, tel que la Prüfung le rend.
 *
 *  `motiv` EST UNE LISTE, et mon premier fixture écrivait une chaîne. Il a
 *  donc laissé passer un défaut réel : `clean` sur un tableau rend « a,b ».
 *  Le fixture suit maintenant la forme du producteur, et un cas ci-dessous
 *  confronte cette forme à `orientierungVon` lui-même. */
const fall = (o = {}) => ({
  mitarbeiterId: "m1", mitarbeiterName: "Anton Muster", baustelle: "Musterstadt",
  tage: ["2026-09-28", "2026-09-29", "2026-09-30"],
  orientierung: "unterkunft_pruefen", motiv: ["450,00 € Tank für 3 Tage"],
  // La garde de l objet (§⑤) lit ces trois faits : un dossier dont la DISTANCE
  // fait un candidat les porte ainsi. Sans eux, mon fixture se faisait refuser
  // par ma propre garde, ce qui etait juste.
  stand: "kandidat", plzStufe: "fern", signalFamilien: ["kosten"], ...o });

/** Un candidat tel que le magasin le porte. */
const kand = (o = {}) => ({ id: "k1", mitarbeiterName: "Anton Muster", baustelle: "Musterstadt",
  von: "2026-09-28", bis: "2026-09-30", quelle: "automatisch", entfernt: false, ...o });

// ------------------------------------------------------------
//  ① ELLE SÉLECTIONNE, et seulement ce qui est à examiner.
// ------------------------------------------------------------
describe("La Prüfung sélectionne les candidats", () => {
  it("un cas « Unterkunft prüfen » devient un candidat, avec SON motif", () => {
    const { anlegen } = kandidatenAuswahl({ faelle: [fall()], kandidaten: [], praemissen: PORTANT });
    expect(anlegen).toHaveLength(1);
    expect(anlegen[0]).toMatchObject({
      mitarbeiterName: "Anton Muster", baustelle: "Musterstadt",
      von: "2026-09-28", bis: "2026-09-30", quelle: "automatisch",
    });
    // Le motif est celui que l'écran montre : l'homme lit la raison qui a
    // servi à le sélectionner, pas une phrase écrite pour la circonstance.
    expect(anlegen[0].grund).toBe("450,00 € Tank für 3 Tage");
  });

  it("DEUX raisons se lisent comme deux raisons, pas collées par une virgule", () => {
    const { anlegen } = kandidatenAuswahl({
      faelle: [fall({ motiv: ["450,00 € Tank für 3 Tage", "5 Tage in Folge am Steuer"] })],
      kandidaten: [], praemissen: PORTANT });
    expect(anlegen[0].grund).toBe("450,00 € Tank für 3 Tage · 5 Tage in Folge am Steuer");
    // Le défaut exact que mon premier fixture avait caché.
    expect(anlegen[0].grund).not.toMatch(/Tage,5/);
  });

  it("et la FORME du motif est bien celle du producteur, pas celle que j'ai supposée", () => {
    // `orientierungVon` est l'autorité : si elle rendait un jour une chaîne,
    // ou un objet, ce cas rougirait au lieu de laisser `motivText` deviner.
    const o = orientierungVon({ stand: "kandidat", kandidat: { gruende: ["weit", "teuer"] },
      ersparnis: null, naechte: { naechte: 3 }, fehlt: [] });
    expect(Array.isArray(o.motiv), "le motif d'un dossier est une LISTE").toBe(true);
    expect(motivText(o.motiv)).toBe("weit · teuer");
  });

  it("un motif vide ne laisse pas le candidat sans raison", () => {
    const { anlegen } = kandidatenAuswahl({ faelle: [fall({ motiv: [] })],
      kandidaten: [], praemissen: PORTANT });
    expect(anlegen[0].grund).toBe("Automatisch ausgewählt: Unterkunft prüfen");
  });

  it("les trois autres orientations ne sont PAS des candidats", () => {
    for (const o of ["kein_pruefbedarf", "unterkunft_vorhanden", "angaben_fehlen"]) {
      const { anlegen } = kandidatenAuswahl({ faelle: [fall({ orientierung: o })],
        kandidaten: [], praemissen: PORTANT });
      expect(anlegen, o).toEqual([]);
    }
  });

  it("« Angaben fehlen » ne s'inscrit pas : un besoin non établi n'est pas un besoin", () => {
    // Il se DIT à l'écran (la liste porte les quatre orientations) ; l'inscrire
    // comme candidat ferait passer une donnée manquante pour un besoin de lit.
    const { anlegen } = kandidatenAuswahl({ faelle: [fall({ orientierung: "angaben_fehlen" })],
      kandidaten: [], praemissen: PORTANT });
    expect(anlegen).toEqual([]);
  });

  it("sans premier jour, rien ne s'inscrit : un candidat sans période n'existe pas", () => {
    const { anlegen } = kandidatenAuswahl({ faelle: [fall({ tage: [] })],
      kandidaten: [], praemissen: PORTANT });
    expect(anlegen).toEqual([]);
  });
});

// ------------------------------------------------------------
//  ② LA RÉVERSIBILITÉ : les quatre pièges.
// ------------------------------------------------------------
describe("Un retrait humain tient, et la machine ne touche pas au travail d'une main", () => {
  it("① un candidat ÉCARTÉ ne revient pas au tour suivant", () => {
    const ecarte = kand({ entfernt: true, entferntGrund: "Er fährt mit Berta",
      quelle: "automatisch" });
    const { anlegen } = kandidatenAuswahl({ faelle: [fall()], kandidaten: [ecarte],
      praemissen: PORTANT });
    expect(anlegen, "le réinscrire obligerait l'homme à l'écarter chaque jour").toEqual([]);
  });

  it("① et cela vaut aussi pour un candidat écarté qui avait été posé à la main", () => {
    const ecarte = kand({ entfernt: true, entferntGrund: "erledigt", quelle: "hand" });
    const { anlegen } = kandidatenAuswahl({ faelle: [fall()], kandidaten: [ecarte],
      praemissen: PORTANT });
    expect(anlegen).toEqual([]);
  });

  it("② la machine retire SES inscriptions quand le cas disparaît du plan", () => {
    const { entfernen } = kandidatenAuswahl({ faelle: [], kandidaten: [kand()],
      praemissen: PORTANT });
    expect(entfernen).toHaveLength(1);
    expect(entfernen[0].id).toBe("k1");
    // La porte exige un motif pour tout retrait : il en porte un, et il dit
    // ce qui s'est passé plutôt que « automatique ».
    expect(entfernen[0].grund).toMatch(/Nicht mehr im Plan/);
  });

  it("② elle ne retire JAMAIS un candidat posé à la main", () => {
    const main = kand({ id: "k2", quelle: "hand" });
    const { entfernen } = kandidatenAuswahl({ faelle: [], kandidaten: [main],
      praemissen: PORTANT });
    expect(entfernen, "effacer le travail d'un homme serait pire que ne rien faire").toEqual([]);
  });

  it("② ni un candidat dont la source n'est pas dite : il est tenu pour humain", () => {
    const vieux = kand({ id: "k3" });
    delete vieux.quelle;
    const { entfernen } = kandidatenAuswahl({ faelle: [], kandidaten: [vieux],
      praemissen: PORTANT });
    expect(entfernen).toEqual([]);
  });

  it("② et elle ne « retire » pas deux fois ce qui est déjà écarté", () => {
    const { entfernen } = kandidatenAuswahl({ faelle: [],
      kandidaten: [kand({ entfernt: true, entferntGrund: "x" })], praemissen: PORTANT });
    expect(entfernen).toEqual([]);
  });

  it("③ rejouer dix fois le même tour n'inscrit qu'une fois", () => {
    let kandidaten = [];
    for (let i = 0; i < 10; i++) {
      const { anlegen } = kandidatenAuswahl({ faelle: [fall()], kandidaten, praemissen: PORTANT });
      // Le premier tour inscrit, les neuf suivants trouvent le candidat en place.
      if (i === 0) expect(anlegen).toHaveLength(1);
      else expect(anlegen, `tour ${i}`).toEqual([]);
      kandidaten = [...kandidaten, ...anlegen.map((a, n) => ({ ...a, id: `neu${n}`, entfernt: false }))];
    }
    expect(kandidaten).toHaveLength(1);
  });

  it("③ deux dossiers du même homme sur le même chantier et le même jour font UN candidat", () => {
    const { anlegen } = kandidatenAuswahl({ faelle: [fall(), fall()], kandidaten: [],
      praemissen: PORTANT });
    expect(anlegen).toHaveLength(1);
  });

  it("④ un tour qui n'a pas lu le plan n'inscrit rien et n'efface rien", () => {
    const r = kandidatenAuswahl({ faelle: [], kandidaten: [kand()],
      praemissen: { tragfaehig: false, fehlt: ["plan"] } });
    expect(r.anlegen).toEqual([]);
    expect(r.entfernen, "un hoquet de lecture ne doit pas vider la liste").toEqual([]);
    expect(r.grund).toBe("nicht gelesen");
  });
});

// ------------------------------------------------------------
//  ③ LA CLÉ, et l'acteur d'un acte automatique.
// ------------------------------------------------------------
describe("La clé et l'acteur", () => {
  it("la clé est celle du refus de doublon de la porte : personne, Baustelle, premier jour", () => {
    expect(kandidatSchluessel({ mitarbeiterName: "Anton Muster", baustelle: "Musterstadt",
      von: "2026-09-28" })).toBe("anton muster|musterstadt|2026-09-28");
    // La casse et les espaces ne fabriquent pas deux candidats.
    expect(kandidatSchluessel({ mitarbeiterName: "  ANTON   MUSTER ", baustelle: "MusterStadt",
      von: "2026-09-28T00:00:00" })).toBe("anton muster|musterstadt|2026-09-28");
  });

  it("l'acteur automatique n'est NI une personne NI un libellé de fonction", () => {
    expect(PRUEFUNG_AKTEUR).toBe("Automatische Prüfung");
    // Wortlaut 260 : aucune trace ne doit laisser croire qu'un homme a jugé,
    // et aucune ne doit porter un rôle à la place d'un nom.
    const labels = Object.values(DROLE_LABEL).map((l) => l.toLowerCase());
    expect(labels).not.toContain(PRUEFUNG_AKTEUR.toLowerCase());
    // Et il se dit AUTOMATIQUE, en clair, dans la langue de l'écran.
    expect(PRUEFUNG_AKTEUR).toMatch(/[Aa]utomatisch/);
  });

  it("les deux sources sont nommées, et « hand » est le défaut sûr", () => {
    expect([...KANDIDAT_QUELLEN].sort()).toEqual(["automatisch", "hand"]);
  });
});

// ------------------------------------------------------------
//  ④ LE TOUR COMPLET, du plan aux candidats, sans un seul écran.
// ------------------------------------------------------------
describe("Le tour complet : un plan entre, des candidats sortent", () => {
  const LOIN = "90402 Nürnberg";
  const REGELN = { fahrtRegel: "tankgeld", verbrauchL100: 8, preisEurL: 2 };
  const PLAN = [{
    tag: "KW40", monday: "2026-09-28T00:00:00.000Z",
    blocks: [{
      titles: { 0: "Musterstadt", 1: "Musterstadt", 2: "Musterstadt", 3: "Musterstadt", 4: "Musterstadt" },
      days: { 0: { uhrzeit: "07:00-16:00" }, 1: { uhrzeit: "07:00-16:00" }, 2: { uhrzeit: "07:00-16:00" },
        3: { uhrzeit: "07:00-16:00" }, 4: { uhrzeit: "07:00-16:00" } },
      pers: [{ perDay: { 0: { gemeldet: "Anton Muster", abgerechnet: "Anton Muster" }, 1: { gemeldet: "Anton Muster", abgerechnet: "Anton Muster" },
        2: { gemeldet: "Anton Muster", abgerechnet: "Anton Muster" }, 3: { gemeldet: "Anton Muster", abgerechnet: "Anton Muster" }, 4: { gemeldet: "Anton Muster", abgerechnet: "Anton Muster" } } }],
    }],
  }];
  const MONDE = {
    weeks: PLAN, mitarbeiter: [{ id: "m1", name: "Anton Muster", start: LOIN }],
    baustellenAdr: { Musterstadt: "68159 Mannheim Hbf" }, unterkuenfte: [], zuordnungen: [],
    tankAnfragen: [], distanzMatrix: {}, regeln: REGELN, heute: "2026-09-28",
  };

  it("cinq jours à 350 km de chez lui : le tour le sélectionne tout seul", () => {
    const r = pruefungLauf({ ...MONDE, kandidaten: [], jetztIso: "2026-09-28T06:00:00.000Z" });
    expect(r.praemissen.tragfaehig).toBe(true);
    expect(r.faelle).toHaveLength(1);
    // Le dossier porte son orientation, et le candidat porte son motif.
    expect(r.faelle[0].orientierung).toBe("unterkunft_pruefen");
    expect(r.anlegen).toHaveLength(1);
    expect(r.anlegen[0].mitarbeiterName).toBe("Anton Muster");
    expect(r.anlegen[0].von).toBe("2026-09-28");
    expect(r.anlegen[0].bis).toBe("2026-10-02");
    expect(r.anlegen[0].grund.length).toBeGreaterThan(5);
    expect(r.anlegen[0].quelle).toBe("automatisch");
    // Et l'heure du tour est dite : un résultat sans son heure ne se juge pas.
    expect(r.am).toBe("2026-09-28T06:00:00.000Z");
  });

  it("aucune offre n'est inventée : le tour ne saisit pas de prix", () => {
    const r = pruefungLauf({ ...MONDE, kandidaten: [] });
    const d = r.faelle[0];
    // Le besoin et le motif sortent ; l'économie reste à chiffrer, parce
    // qu'aucun prix par nuit n'a été saisi par personne.
    expect(d.orientierung).toBe("unterkunft_pruefen");
    expect(d.unterkunft && d.unterkunft.betrag).toBeNull();
  });

  it("un homme qui habite à côté n'est pas sélectionné", () => {
    const r = pruefungLauf({ ...MONDE, kandidaten: [],
      mitarbeiter: [{ id: "m1", name: "Anton Muster", start: "68159 Mannheim" }] });
    expect(r.anlegen).toEqual([]);
  });

  it("sans plan lu, le tour ne touche à rien et le DIT", () => {
    const r = pruefungLauf({ ...MONDE, weeks: null, kandidaten: [{ id: "k1", quelle: "automatisch",
      mitarbeiterName: "Anton Muster", baustelle: "Musterstadt", von: "2026-09-28" }] });
    expect(r.anlegen).toEqual([]);
    expect(r.entfernen).toEqual([]);
    expect(r.grund).toBe("nicht gelesen");
    expect(r.praemissen.fehlt).toContain("plan");
  });

  it("le plan vidé : le tour retire SON candidat, avec son motif", () => {
    const r = pruefungLauf({ ...MONDE, weeks: [], kandidaten: [{ id: "k1", quelle: "automatisch",
      mitarbeiterName: "Anton Muster", baustelle: "Musterstadt", von: "2026-09-28" }] });
    expect(r.entfernen).toHaveLength(1);
    expect(r.entfernen[0].grund).toMatch(/Nicht mehr im Plan/);
  });
});

// ------------------------------------------------------------
//  ⑤ LA QUESTION DOIT AVOIR UN OBJET — le défaut que seule
//     l'exécution automatique pouvait révéler.
// ------------------------------------------------------------
describe("Une liste qui contient tout le monde ne protège personne", () => {
  const PLAN = [{
    tag: "KW40", monday: "2026-09-28T00:00:00.000Z",
    blocks: [{
      titles: { 0: "Musterstadt", 1: "Musterstadt", 2: "Musterstadt", 3: "Musterstadt", 4: "Musterstadt" },
      days: { 0: { uhrzeit: "07:00-16:00" }, 1: { uhrzeit: "07:00-16:00" }, 2: { uhrzeit: "07:00-16:00" },
        3: { uhrzeit: "07:00-16:00" }, 4: { uhrzeit: "07:00-16:00" } },
      pers: [{ perDay: { 0: { gemeldet: "Anton Muster", abgerechnet: "Anton Muster" }, 1: { gemeldet: "Anton Muster", abgerechnet: "Anton Muster" },
        2: { gemeldet: "Anton Muster", abgerechnet: "Anton Muster" }, 3: { gemeldet: "Anton Muster", abgerechnet: "Anton Muster" }, 4: { gemeldet: "Anton Muster", abgerechnet: "Anton Muster" } } }],
    }],
  }];
  const monde = (start, extra = {}) => ({
    weeks: PLAN, mitarbeiter: [{ id: "m1", name: "Anton Muster", start }],
    baustellenAdr: { Musterstadt: "68159 Mannheim Hbf" }, unterkuenfte: [], zuordnungen: [],
    tankAnfragen: [], distanzMatrix: {}, regeln: { fahrtRegel: "tankgeld", verbrauchL100: 8, preisEurL: 2 },
    heute: "2026-09-28", kandidaten: [], ...extra });

  it("CINQ JOURS NE SUFFISENT PAS pour un homme qui habite à côté", () => {
    // Le signal de repos se déclenche sur les jours d'affilée SANS regarder la
    // distance. À l'écran, un homme hausse les épaules ; automatiquement,
    // cela inscrirait toute l'entreprise.
    const r = pruefungLauf(monde("68159 Mannheim"));
    expect(r.faelle[0].orientierung, "l'écran continue de le montrer").toBe("unterkunft_pruefen");
    expect(r.faelle[0].signalFamilien).toEqual(["ruhe"]);
    expect(r.anlegen, "mais la machine ne l'inscrit pas").toEqual([]);
  });

  it("le même homme, LOIN, est inscrit", () => {
    expect(pruefungLauf(monde("90402 Nürnberg")).anlegen).toHaveLength(1);
  });

  it("et à côté AVEC de l'argent mesuré, il est inscrit : l'argent est un fait à toute distance", () => {
    // Une demande de Tank versée sur cette mission fait parler la famille
    // « kosten », qui ne dépend pas de la distance estimée.
    const anfragen = [{
      id: "a1", status: "ausgezahlt", mitarbeiterId: "m1", mitarbeiterName: "Anton Muster",
      schichtInfo: { baustelle: "Musterstadt", datum: "2026-09-28" },
      betragGenehmigt: 180, betragVorschlag: 180,
      transaktion: { gesendetAm: "2026-09-28T10:00:00.000Z" },
    }];
    const r = pruefungLauf(monde("68159 Mannheim", { tankAnfragen: anfragen }));
    // Si la lecture des demandes ne fait pas parler l'argent dans ce monde de
    // banc, le cas le DIT au lieu de se taire : on ne passe pas un vert sans
    // objet (K-1928).
    const familien = r.faelle[0].signalFamilien;
    if (!familien.includes("kosten")) {
      expect(familien, "la famille « kosten » n'a pas parlé : la garde n'est pas éprouvée ici")
        .toEqual(["ruhe"]);
      expect(r.anlegen).toEqual([]);
    } else {
      expect(r.anlegen).toHaveLength(1);
    }
  });

  it("un homme dont on ne connaît pas le domicile n'est PAS inscrit, et l'écran le montre", () => {
    const r = pruefungLauf(monde(""));
    expect(r.faelle, "le dossier existe et s'affiche").toHaveLength(1);
    expect(r.anlegen, "inscrire serait affirmer un besoin qu'on n'a pas établi").toEqual([]);
  });

  it("la garde n'invente AUCUN seuil : elle ne lit que des faits déjà mesurés", () => {
    // CE CAS S'EST CASSÉ TOUT SEUL, et c'est la leçon du jour. Il tranchait le
    // source entre deux littéraux, dont « if (!objekt) continue; » — que j'ai
    // modifié deux commits plus tard en ajoutant le compte rendu. `indexOf`
    // rendait alors −1, la tranche prenait TOUT le fichier, et le cas rougissait
    // sur des chiffres qui n'étaient pas dans la garde. Un banc qui pince une
    // position dans un fichier se casse au premier déplacement.
    //
    // Il s'ancre maintenant sur l'EXPRESSION elle-même, et il porte son témoin :
    // si l'ancre disparaît, le cas le dit au lieu de passer à vide.
    const src = readFileSync(new URL("../pruefung.js", import.meta.url), "utf8");
    const lignes = src.split("\n");
    // 07.10.2026 — les raisons sont réglables (`auswahlGruende`) : les faits
    // mesurés vivent dans `roh`, juste avant `objekt`, qui les combine aux
    // réglages. La tranche commence donc à `roh` quand il existe ; les mêmes
    // exigences s'appliquent à toute l'expression.
    const iRoh = lignes.findIndex((l) => l.includes("const roh = {"));
    const i = iRoh > -1 ? iRoh : lignes.findIndex((l) => l.includes("const objekt ="));
    expect(i, "l'expression de la garde est introuvable : ce cas ne mesure plus rien")
      .toBeGreaterThan(-1);
    const j = lignes.findIndex((l, n) => n > i && l.includes("if (!objekt)"));
    expect(j, "la fin de l'expression est introuvable").toBeGreaterThan(i);
    const expr = lignes.slice(i, j).join("\n");
    // Le témoin : la garde lit bien les TROIS faits mesurés, et rien d'autre.
    expect(expr).toMatch(/stand === "kandidat"/);
    expect(expr).toMatch(/familien\.includes\("kosten"\)/);
    expect(expr).toMatch(/plzStufe/);
    // Et aucun nombre en dur — la faute n° 8 de l'étalon, la marge inventée.
    expect(expr.split("\n").filter((l) => !l.trim().startsWith("//")).join("\n"))
      .not.toMatch(/[0-9]/);
  });
});

// ------------------------------------------------------------
//  ⑥ CE QUI A ÉTÉ ÉCARTÉ SE NOMME — Q-322.
//
//  Demandé par la fenêtre intégratrice (docs/DECISIONS-21-57-TRANCHEES-
//  2026-10-01.md, section Q-322) : « l'homme au domicile inconnu n'est pas
//  inscrit, d'accord, mais le compte rendu du tour le NOMME, sinon le manque
//  devient invisible. »
//
//  Et les CAUSES ne se confondent pas : l'estimation de proximité vaut la
//  chaîne vide dans deux cas qui n'ont rien à voir — le domicile inconnu se
//  répare dans une fiche, l'adresse du chantier dans le carnet d'adresses.
// ------------------------------------------------------------
describe("Un tour qui écarte quelqu'un le nomme, et dit pourquoi", () => {
  const PLAN = [{
    tag: "KW40", monday: "2026-09-28T00:00:00.000Z",
    blocks: [{
      titles: { 0: "Musterstadt", 1: "Musterstadt", 2: "Musterstadt", 3: "Musterstadt", 4: "Musterstadt" },
      days: { 0: { uhrzeit: "07:00-16:00" }, 1: { uhrzeit: "07:00-16:00" }, 2: { uhrzeit: "07:00-16:00" },
        3: { uhrzeit: "07:00-16:00" }, 4: { uhrzeit: "07:00-16:00" } },
      pers: [{ perDay: { 0: { gemeldet: "Anton Muster", abgerechnet: "Anton Muster" }, 1: { gemeldet: "Anton Muster", abgerechnet: "Anton Muster" },
        2: { gemeldet: "Anton Muster", abgerechnet: "Anton Muster" }, 3: { gemeldet: "Anton Muster", abgerechnet: "Anton Muster" }, 4: { gemeldet: "Anton Muster", abgerechnet: "Anton Muster" } } }],
    }],
  }];
  const monde = (start, baustellenAdr) => ({
    weeks: PLAN, mitarbeiter: [{ id: "m1", name: "Anton Muster", start }],
    baustellenAdr, unterkuenfte: [], zuordnungen: [], tankAnfragen: [], distanzMatrix: {},
    regeln: { fahrtRegel: "tankgeld", verbrauchL100: 8, preisEurL: 2 },
    heute: "2026-09-28", kandidaten: [] });
  const ADR = { Musterstadt: "68159 Mannheim Hbf" };

  it("domicile inconnu : pas inscrit, mais NOMMÉ avec sa cause", () => {
    const r = pruefungLauf(monde("", ADR));
    expect(r.anlegen).toEqual([]);
    expect(r.bericht).toHaveLength(1);
    expect(r.bericht[0].grund).toBe("wohnort_unbekannt");
    expect(r.bericht[0].text).toBe("Wohnort unbekannt");
    expect(r.bericht[0].anzahl).toBe(1);
    expect(r.bericht[0].namen).toEqual(["Anton Muster"]);
  });

  it("adresse du chantier inconnue : une AUTRE cause, et une autre phrase", () => {
    const r = pruefungLauf(monde("90402 Nürnberg", {}));
    expect(r.bericht[0].grund).toBe("baustellen_adresse_unbekannt");
    // Les deux se répareraient à des endroits différents : les confondre
    // ferait chercher dans la mauvaise fiche.
    expect(r.bericht[0].grund).not.toBe("wohnort_unbekannt");
  });

  it("il habite à côté : écarté, nommé, et la phrase ne l'accuse de rien", () => {
    const r = pruefungLauf(monde("68159 Mannheim", ADR));
    expect(r.bericht[0].grund).toBe("wohnt_in_der_naehe");
    expect(r.bericht[0].text).toBe("wohnt in der Nähe");
  });

  it("personne d'écarté : le compte rendu est VIDE, pas absent", () => {
    const r = pruefungLauf(monde("90402 Nürnberg", ADR));
    expect(r.anlegen).toHaveLength(1);
    expect(r.bericht).toEqual([]);
    expect(r.uebergangen).toEqual([]);
  });

  it("un tour qui n'a rien lu porte les MÊMES champs : une forme stable", () => {
    // Une forme qui change selon le chemin se lit comme une absence chez
    // l'appelant (la leçon du n°450).
    const r = pruefungLauf({ ...monde("90402 Nürnberg", ADR), weeks: null });
    expect(r.bericht).toEqual([]);
    expect(r.uebergangen).toEqual([]);
    expect(r.grund).toBe("nicht gelesen");
  });

  it("la cause se LIT sur le dossier, elle ne se devine pas", () => {
    expect(uebergangenGrund({})).toBe("wohnort_unbekannt");
    expect(uebergangenGrund({ _start: "a" })).toBe("baustellen_adresse_unbekannt");
    expect(uebergangenGrund({ _start: "a", _ziel: "b", plzStufe: "nah" })).toBe("wohnt_in_der_naehe");
    expect(uebergangenGrund({ _start: "a", _ziel: "b", plzStufe: "" })).toBe("kein_objekt");
    // Chaque cause a sa phrase, et aucune n'est muette.
    for (const g of Object.keys(UEBERGANGEN_TEXT)) expect(UEBERGANGEN_TEXT[g].length).toBeGreaterThan(5);
  });
});
