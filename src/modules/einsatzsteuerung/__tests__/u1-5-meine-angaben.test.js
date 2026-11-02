// ============================================================
//  E1 · U1.5 — « MEINE ANGABEN » : SES FAITS, JAMAIS SON RANG.
//
//  Source : KONZEPT-EINSATZSTEUERUNG-360 §7 D3, verbatim —
//
//      « Ce qu'il voit (nouveau, et c'est un gain net) — SES FAITS : ses
//        Scheine et leurs dates d'expiration · son adresse de départ
//        enregistrée · ses déclarations de disponibilité · ses heures du
//        mois et de la semaine · ses absences validées. Rien de comparatif.
//        Un seul écran : "Meine Angaben — 2 unvollständig".
//
//        Ce qu'il ne voit pas : le score agrégé, son rang parmi les
//        candidats, la note 0-100, et tout ce qui le situe par rapport à un
//        collègue. Le verrou serveur existant (noteSichtbar) N'EST PAS
//        TOUCHÉ — donc aucune voie de fuite nouvelle n'est ouverte. »
//
//  POURQUOI CET ÉCRAN EXISTE. Le blocage n°1 de tout le concept 360°, c'est
//  la donnée manquante. Les seules personnes capables de la réparer à grande
//  échelle sont les Mitarbeiter eux-mêmes. Leur montrer LEURS trous est le
//  programme de qualité le moins cher qui existe — et il n'a aucun effet de
//  bord social, parce qu'« un homme qui apprend que son ATWS expire le 24.08
//  n'apprend rien sur son voisin ».
//
//  Leur montrer leur RANG, en revanche, transformerait la planification en
//  classement d'atelier. C'est la ligne que ce banc défend.
//
//  Ce banc verrouille la FAMILLE :
//
//   F1  la sortie ne contient NI score, NI rang, NI note — à aucune
//       profondeur, sous aucun nom.
//   F2  elle ne contient RIEN sur un collègue : rien de comparatif.
//   F3  chaque trou est nommé ET porte sa réparation.
//   F4  le compte « N unvollständig » égale le nombre de trous.
//   F5  un Schein qui expire montre SA DATE — c'est l'information qui fait
//       agir, pas l'alerte seule.
//   F6  un dossier complet ne produit aucun trou et compte zéro.
// ============================================================
import { describe, it, expect } from "vitest";
import { meineAngaben, planungsKontext, HINWEIS, LAGE } from "../logic.js";

const ANNA = { id: "ma-anna", name: "Anna Weber", start: "Beispielweg 7, Rodgau" };
const BERND = { id: "ma-bernd", name: "Bernd Klein", start: "" };      // sans adresse
const SD = { mitarbeiter: [ANNA, BERND] };
const HEUTE = new Date(2026, 7, 14);

const kontext = planungsKontext({
  stammdaten: SD,
  qualis: [
    { maId: "anna-weber", name: "ATWS-Schein", ablauf: "2026-08-24" },
    { maId: "bernd-klein", name: "Sakra-Schein", ablauf: "2020-01-01" },   // périmé
  ],
  antraege: [{ typ: "urlaub", status: "genehmigt", mitarbeiterId: ANNA.id,
    name: ANNA.name, von: "2026-09-01", bis: "2026-09-05", art: "Urlaub" }],
  verfuegbarkeit: { [ANNA.id]: { "2026-08-20": "plus" } },
});

describe("U1.5 — Meine Angaben : ses faits, jamais son rang", () => {
  const anna = meineAngaben(kontext, ANNA, { heute: HEUTE });
  const bernd = meineAngaben(kontext, BERND, { heute: HEUTE });

  it("F1 · ni score, ni rang, ni note — à aucune profondeur", () => {
    for (const r of [anna, bernd]) {
      const dump = JSON.stringify(r).toLowerCase();
      for (const interdit of ["score", "rang", "rank", "note", "punkte", "bewertung",
        "zuverlaessig", "platz", "vergleich"]) {
        expect(dump, `« ${interdit} » n'a rien a faire dans Meine Angaben`)
          .not.toContain(interdit);
      }
    }
  });

  it("F2 · rien sur un collègue — rien de comparatif", () => {
    const dump = JSON.stringify(anna);
    expect(dump, "le voisin n'apparait pas").not.toContain(BERND.name);
    expect(dump).toContain(ANNA.name);
    // et l'inverse
    expect(JSON.stringify(bernd)).not.toContain(ANNA.name);
  });

  it("F3 · chaque trou est nommé ET porte sa réparation", () => {
    expect(bernd.luecken.length).toBeGreaterThan(0);
    for (const l of bernd.luecken) {
      expect(l.code, "un trou sans code").toBeTruthy();
      expect(l.text, "un trou sans motif").toBeTruthy();
      expect(l.fix, "un constat sans reparation est une plainte").toBeTruthy();
    }
    // Bernd n'a pas d'adresse : c'est le trou qu'on attend, nommé
    expect(bernd.luecken.map((l) => l.code)).toContain(HINWEIS.KEINE_ADRESSE);
  });

  it("F4 · le compte égale le nombre de trous", () => {
    expect(bernd.unvollstaendig).toBe(bernd.luecken.length);
    expect(Number.isInteger(bernd.unvollstaendig)).toBe(true);
  });

  it("F5 · un Schein montre SA DATE — c'est elle qui fait agir", () => {
    const scheine = anna.scheine;
    expect(scheine.length).toBe(1);
    expect(scheine[0].name).toBe("ATWS-Schein");
    expect(scheine[0].ablauf, "sans la date, l'alerte ne dit pas quand").toBe("2026-08-24");
    // il expire bientot, mais il n'est PAS encore perime : on le dit sans
    // le condamner.
    expect(scheine[0].abgelaufen).toBe(false);

    const alt = bernd.scheine.find((s) => s.name === "Sakra-Schein");
    expect(alt.abgelaufen, "celui de 2020 est bien perime").toBe(true);
    expect(bernd.luecken.map((l) => l.code)).toContain(HINWEIS.ZERTIFIKAT);
  });

  // ---- revue d'etape E1 ----
  it("F7 · un homonyme ne voit AUCUN Schein — on n'attribue pas ce qu'on ignore", () => {
    // `qualis` est clee par slug(nom) : deux homonymes ont le MEME slug.
    // Chacun recevait donc l'union des deux dossiers — l'un se voyait
    // reprocher un titre perime qu'il n'a jamais eu. C'est la famille du
    // n152, et cela casse « rien de comparatif » : un homme voyait les
    // donnees d'un autre.
    const A = { id: "t1", name: "Tom Fischer", start: "Weg 1, Kassel" };
    const B = { id: "t2", name: "Tom Fischer", start: "Weg 2, Hamburg" };
    const k = planungsKontext({
      stammdaten: { mitarbeiter: [A, B] },
      qualis: [{ maId: "tom-fischer", name: "ATWS-Schein", ablauf: "2020-01-01" }],
    });
    for (const ma of [A, B]) {
      const r = meineAngaben(k, ma, { heute: HEUTE });
      expect(r.scheine, "rien ne s'attribue quand le nom est partage").toEqual([]);
      // et il SAIT pourquoi : un silence sans motif serait pire
      expect(r.luecken.map((l) => l.code)).toContain(HINWEIS.PERSON_UNKLAR);
      expect(r.luecken.find((l) => l.code === HINWEIS.PERSON_UNKLAR).fix).toBeTruthy();
    }
  });

  // ---- complement 14.08 : les trois faits que le contrat demande et que
  //      j'avais laisses non cables, puis non benches. La PRODUCTION ne peut
  //      pas les prouver (0 quali, 0 disponibilite declaree au 14.08.2026) —
  //      donc le banc est la SEULE preuve, et il doit etre explicite.
  it("F8 · ses absences validées s'affichent — les SIENNES, avec leurs dates", () => {
    expect(anna.abwesenheiten).toHaveLength(1);
    expect(anna.abwesenheiten[0]).toMatchObject({ von: "2026-09-01", bis: "2026-09-05" });
    expect(anna.abwesenheiten[0].art).toMatch(/Urlaub/);
    // Bernd n'a rien : on ne lui montre pas celle d'Anna.
    expect(bernd.abwesenheiten, "rien de comparatif, rien d'autrui").toHaveLength(0);
  });

  it("F9 · ses jours déclarés : à venir seulement, et triés", () => {
    // C'est le seul fait de cette liste qu'il pilote lui-meme. Les jours
    // PASSES ne servent a rien : il ne peut plus rien y changer.
    const avecPasse = planungsKontext({
      stammdaten: SD,
      verfuegbarkeit: { [ANNA.id]: {
        "2026-08-02": "plus",     // passe -> ecarte
        "2026-08-25": "nein",
        "2026-08-20": "plus",
        "2026-08-22": "frei",     // ni souhait ni refus -> pas une declaration
      } },
    });
    const r = meineAngaben(avecPasse, ANNA, { heute: HEUTE });
    expect(r.verfuegbarTage.map((v) => v.tag)).toEqual(["2026-08-20", "2026-08-25"]);
    expect(r.verfuegbarTage[0].wunsch, "« plus » = il veut travailler").toBe(true);
    expect(r.verfuegbarTage[1].wunsch, "« nein » = indisponible").toBe(false);
  });

  it("F10 · ses heures : LUES, et `unbekannt` plutôt que 0 quand on ne sait pas", () => {
    // Un 0 dirait « il n'a pas travaille ». Un `unbekannt` dit « on ne sait
    // pas » — et c'est G2 applique aux heures de quelqu'un, ce qui n'est pas
    // un detail : ce chiffre finit sur une fiche de paie.
    expect(anna.stunden.wert, "non cablees").toBe(null);
    expect(anna.stunden.lage).toBe(LAGE.UNBEKANNT);

    const cable = planungsKontext({ stammdaten: SD, stunden: 15 });
    const r = meineAngaben(cable, ANNA, { heute: HEUTE });
    expect(r.stunden.wert).toBe(15);
    expect(r.stunden.lage).not.toBe(LAGE.UNBEKANNT);

    // …et un vrai zero reste un zero : quelqu'un en arret maladie toute la
    // semaine a bien 0 heure comptee. C'est l'ABSENCE de donnee qui devient
    // `unbekannt`, pas la valeur nulle.
    const zero = meineAngaben(planungsKontext({ stammdaten: SD, stunden: 0 }),
      ANNA, { heute: HEUTE });
    expect(zero.stunden.wert).toBe(0);
    expect(zero.stunden.lage).not.toBe(LAGE.UNBEKANNT);
  });

  it("F11 · n°155 : un Schein écrit avec l'IDENTIFIANT est vu, pas seulement le slug", () => {
    // Mesure du 14.08 : les deux formulaires ecrivent `maId = ma.id`, les
    // lecteurs cherchent `slug(nom)`. Sur 69 Mitarbeiter de production, 64
    // ont `id === slug(nom)` — ca tombe juste PAR ACCIDENT. Les 5 autres ont
    // un identifiant aleatoire, dont deux vraies personnes ; et toute fiche
    // creee desormais tombera du mauvais cote.
    const CARLA = { id: "7xk29ab", name: "Carla Meier" };   // id != slug(nom)
    const ctx = planungsKontext({
      stammdaten: { mitarbeiter: [CARLA] },
      qualis: [{ maId: "7xk29ab", name: "BÜP-Schein", ablauf: "2020-01-01" }],
    });
    const r = meineAngaben(ctx, CARLA, { heute: HEUTE });
    expect(r.scheine, "ecrit avec l'identifiant, donc il doit se voir").toHaveLength(1);
    expect(r.scheine[0].abgelaufen).toBe(true);
    expect(r.luecken.some((l) => l.text === "BÜP-Schein"),
      "…et son expiration remonte comme un trou").toBe(true);

    // …et l'ancienne cle (slug) continue de fonctionner : les 64 fiches
    // historiques ne doivent pas casser.
    const ctxSlug = planungsKontext({
      stammdaten: { mitarbeiter: [CARLA] },
      qualis: [{ maId: "carla-meier", name: "ATWS-Schein", ablauf: "2026-12-01" }],
    });
    expect(meineAngaben(ctxSlug, CARLA, { heute: HEUTE }).scheine).toHaveLength(1);
  });

  it("F6 · un dossier complet ne produit aucun trou", () => {
    const propre = meineAngaben(planungsKontext({ stammdaten: SD, qualis: [] }), ANNA, { heute: HEUTE });
    expect(propre.luecken).toEqual([]);
    expect(propre.unvollstaendig).toBe(0);
    // et il rend quand même ses faits : l'écran n'est pas vide quand tout va bien
    expect(propre.adresse).toBe(ANNA.start);
  });
});
