// ============================================================
//  BUGS-947 · L07 — LES FICHES `monat` DU DREHBUCH, EXERCEES.
//
//  La fenetre de bureau demande, pour chaque garde de mois cloture devenue
//  verte, un bloc `monat` dans `scripts/v10/lauf4/kontrollen.mjs` : quel mois
//  clos essayer, avec quelle `eingabe`, et quel motif EXACT la porte rend.
//  Ce fichier est hors de tout perimetre : les lots FOURNISSENT, la fenetre
//  POSE.
//
//  Le lot L09 a mis la barre, et elle est juste : « UNE FICHE QUE PERSONNE
//  N A EXERCEE NE VAUT RIEN. » Ce banc exerce donc les miennes — il appelle
//  chaque porte avec l entree exacte de la fiche, dans un monde ou novembre
//  2026 est clos, et compare le message CARACTERE POUR CARACTERE (`toBe`, et
//  non `toThrow(chaine)` qui ne teste qu une sous-chaine et laisserait passer
//  un motif tronque — la remarque est de L09).
//
//  TROIS PIEGES RELEVES PAR D AUTRES LOTS, ET MESURES ICI.
//
//  ① L HORLOGE (L13, L10, L09). `abschlussRepository.schliessen` refuse avec
//     « Ein Monat in der Zukunft wird nicht geschlossen » — et au 16.10.2026
//     novembre EST futur. Un essai qui clot novembre par la porte se heurte
//     donc a CE refus avant d atteindre la mienne. On SEME donc l etat :
//     `istGeschlossen` ne fait que LIRE (`fuerMonat`, `status`), et
//     `zukunftFehler` n est alors jamais atteint. C est le chemin (b) que L10
//     et L09 ont recommande separement.
//
//  ② LES MARQUES (L06). Le gabarit qu on m avait transmis portait `{monat}`,
//     mais la marque est LE NOM DE LA VARIABLE interpolee par la fonction qui
//     leve. Pour `monatSperrePruefen` ce sont donc `{m}` ET `{was}` ; pour
//     `monatsTor`, `{monat}` (sa variable s appelle vraiment `monat`). Ce banc
//     rejoue la regle du controle ⑦ telle que L06 l a mesuree —
//     `motif.split(/\{[^}]*\}/)`, chaque fragment de 3 caracteres ou plus doit
//     se lire dans la fenetre `n-3..n+3` de la `quelle`.
//
//  ③ UNE AUTRE GARDE QUI LEVE D ABORD (L09, L06, L10). Un essai qui atteint
//     une precondition avant le verrou du mois rend le MAUVAIS refus, et le
//     registre serait vert sur un motif qu il n a pas mesure. Mes deux portes
//     en ont : `durchgefuehrtSetzen` veut une FG qui existe et un
//     `schichtStatus` absent (sinon §15 leve) ; `tankbelegDirektLoeschen` veut
//     un `grund` NON VIDE et un Beleg direct non supprime — les deux controles
//     passent AVANT le verrou. Ce banc le prouve dans les deux sens : avec
//     l entree de la fiche on obtient le motif du MOIS, et sans le `grund` on
//     obtient l autre — donc l entree de la fiche est bien celle qui mesure la
//     garde demandee.
//
//  ④ ET UN QUATRIEME, QUE CE BANC M A APPRIS EN LE JOUANT — c est exactement
//     ce que L09 voulait dire. Mes deux fiches decrivent une piece DU 27.11 :
//     une Fahrgemeinschaft de ce jour, un Tankbeleg de ce jour. Or les portes
//     qui les CREENT portent la meme garde de mois. Un harnais qui sème la
//     cloture d abord ne peut donc plus rien creer : `bestaetigen` rend
//     « Monat 2026-11 ist geschlossen — Fahrgemeinschaft bestätigen nicht mehr
//     möglich… » et `tankbelegDirektAnlegen` le sien. **LE MONDE DOIT NAITRE
//     AVANT LA CLOTURE** — ce qui est l ordre naturel du Drehbuch (les pieces
//     de novembre existent, puis le 03.12 on arrete novembre), mais qu une
//     fiche qui ne dit pas « piece preexistante » laisserait deviner. Les
//     chevrons de mes deux `eingabe` le disent maintenant en clair.
//
//  Je n avais pas vu ④ en ecrivant les fiches. Je l ai vu en les jouant.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { ABSCHLUSS_KEY, abschlussRepository } from "../../../modules/abschluss/repository.js";
import {
  fahrgemeinschaftenRepository,
} from "../../../modules/fahrgemeinschaft/repository.js";
import { kraftstoffRepository } from "../../../modules/kraftstoff/repository.js";

// La fenetre du monde du Drehbuch, relevee dans le code par L09 :
// 2026-11-26 → 2026-12-16, novembre clos le 03.12. L essai se date donc du
// vendredi 27.11.2026, comme le gabarit.
const MONAT = "2026-11";
const TAG = "2026-11-27";
const AKTEUR = "Sabine Krug";

/** On SEME le mois clos — la porte le refuserait, il est dans le futur. */
const semeDenAbschluss = () => sSet(ABSCHLUSS_KEY, {
  [MONAT]: { monat: MONAT, status: "geschlossen", geschlossenVon: AKTEUR,
    geschlossenAm: "2026-12-03T09:00:00.000Z", verlauf: [] },
});

// Piege ④ : le monde NAIT d abord, la cloture vient apres. On ne seme donc
// rien ici — chaque clause cree sa piece, puis ferme novembre.
beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

// ============================================================
//  LES FICHES, ECRITES ICI UNE SEULE FOIS — c est ce bloc que je rends a la
//  fenetre, et c est lui que les clauses exercent. Si les deux divergent, le
//  banc rougit : la fiche ne peut pas mentir sans qu on le voie.
// ============================================================
const FICHES = {
  "fahrgemeinschaftenRepository.durchgefuehrtSetzen": {
    monat: {
      eingabe: { id: "<id d'une Fahrgemeinschaft du 27.11 CREEE AVANT la cloture, statut Bestaetigt>",
        ja: true, akteur: AKTEUR },
      motif: "Monat {m} ist geschlossen — {was} nicht mehr möglich. Erst den Monatsabschluss öffnen.",
      quelle: "src/modules/fahrgemeinschaft/repository.js:65",
    },
  },
  "kraftstoffRepository.tankbelegDirektLoeschen": {
    monat: {
      eingabe: { belegId: "<id d'un Tankbeleg DIRECT du 27.11 CREE AVANT la cloture, non supprime>",
        grund: "LAUF 4, essai : retrait tente apres la cloture de novembre",
        akteur: AKTEUR },
      motif: "Monat {monat} ist abgeschlossen — zuerst den Monat wieder öffnen",
      quelle: "src/modules/kraftstoff/repository.js:351",
    },
  },
};

const fgDaten = (datum) => ({
  id: null, datum, baustelle: "Speyer Bf", treffpunkt: "Netto Speyer",
  abfahrtZeit: "05:30",
  fahrer: { maId: "ma-a", name: "Anna Muster" },
  mitfahrer: [{ maId: "ma-b", name: "Bernd Klein" }],
  fahrzeugId: null, privatAuto: true, kmGesamt: 80, ersparnis: 24,
});

/** Le message d un refus, ou `null` si la porte a laisse passer. */
async function refusVon(fn) {
  try { await fn(); return null; } catch (e) { return e && e.message; }
}

describe("le monde du banc est bien celui de la fiche", () => {
  it("novembre 2026 est clos, et il l est par SEMIS et non par la porte", async () => {
    await semeDenAbschluss();
    expect(await abschlussRepository.istGeschlossen(MONAT)).toBe(true);
    // La preuve que le semis etait necessaire : la porte, elle, refuse.
    // Piege ① : l horloge est GELEE au 16.10.2026 (date de la fiche) — sinon,
    // des novembre 2026 venu, novembre n est plus futur et ce constat devient
    // faux par le seul passage du temps. On ne fige que `Date`.
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-10-16T10:00:00"));
    let refus;
    try {
      refus = await refusVon(() => abschlussRepository.schliessen({
        monat: MONAT, akteur: AKTEUR, rolle: "chefin", notiz: "essai" }));
    } finally { vi.useRealTimers(); }
    expect(refus, "un mois futur ne se clot pas par la porte").toMatch(/Zukunft/);
  });
});

describe("fiche ① durchgefuehrtSetzen", () => {
  const F = FICHES["fahrgemeinschaftenRepository.durchgefuehrtSetzen"].monat;
  // 04.11.2026 · AUD-D13-001 — « durchgeführt » ne se pose plus sur une Fahrt
  // FUTURE (garde de date, avant §15 et avant le mois). La Fahrt de la fiche
  // est du 27.11 : sans horloge, le banc mesurait la garde de date dès que
  // « aujourd hui » précède le 27.11. L horloge est donc posée au 04.12.2026,
  // dans la fenêtre du Drehbuch (novembre clos le 03.12) — le jour où le geste
  // de la fiche se joue vraiment. On ne fige que `Date` (piège ①).
  beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-04T10:00:00")); });
  afterEach(() => { vi.useRealTimers(); });

  it("rend le motif de la fiche, caractere pour caractere", async () => {
    const fg = await fahrgemeinschaftenRepository.bestaetigen(fgDaten(TAG), AKTEUR);
    await semeDenAbschluss();                    // piege ④ : la cloture APRES
    const refus = await refusVon(() => fahrgemeinschaftenRepository
      .durchgefuehrtSetzen(fg.id, F.eingabe.ja, F.eingabe.akteur));
    // Les marques de la fiche, remplies par ce que la porte interpole : `{m}`
    // est le mois, `{was}` le geste — « Als durchgeführt markieren » quand on
    // marque, « Durchführung zurücknehmen » quand on reprend.
    const attendu = F.motif
      .replace("{m}", MONAT)
      .replace("{was}", "Als durchgeführt markieren");
    expect(refus).toBe(attendu);
  });

  it("et la REPRISE rend l autre `{was}` — la marque n est pas decorative", async () => {
    const fg = await fahrgemeinschaftenRepository.bestaetigen(fgDaten(TAG), AKTEUR);
    await semeDenAbschluss();
    const refus = await refusVon(() => fahrgemeinschaftenRepository
      .durchgefuehrtSetzen(fg.id, false, AKTEUR));
    expect(refus).toBe(F.motif
      .replace("{m}", MONAT)
      .replace("{was}", "Durchführung zurücknehmen"));
  });

  it("piege ③ : une FG inconnue rend l AUTRE refus, pas celui du mois", async () => {
    await semeDenAbschluss();
    const refus = await refusVon(() => fahrgemeinschaftenRepository
      .durchgefuehrtSetzen("fg-inexistante", true, AKTEUR));
    expect(refus).toBe("Fahrgemeinschaft nicht gefunden.");
  });

  it("piege ③ : un `schichtStatus` non roulant leve §15 AVANT le mois", async () => {
    const fg = await fahrgemeinschaftenRepository.bestaetigen(fgDaten(TAG), AKTEUR);
    await semeDenAbschluss();
    const refus = await refusVon(() => fahrgemeinschaftenRepository
      .durchgefuehrtSetzen(fg.id, true, AKTEUR, { schichtStatus: "Storniert" }));
    expect(refus, "donc la fiche ne passe PAS de schichtStatus").toMatch(/§15/);
  });

  it("et un mois OUVERT laisse passer — le refus vient du mois, pas de la porte", async () => {
    const fg = await fahrgemeinschaftenRepository.bestaetigen(fgDaten("2026-10-27"), AKTEUR);
    const refus = await refusVon(() => fahrgemeinschaftenRepository
      .durchgefuehrtSetzen(fg.id, true, AKTEUR));
    expect(refus).toBe(null);
  });
});

describe("fiche ② tankbelegDirektLoeschen", () => {
  const F = FICHES["kraftstoffRepository.tankbelegDirektLoeschen"].monat;

  const belegVom = async (von) => {
    const r = await kraftstoffRepository.tankbelegDirektAnlegen({
      dateiId: "datei-" + von, belegBetrag: 82.5, note: "Demo", akteur: AKTEUR,
      von, bis: von, tankstelle: "Shell Speyer" });
    return (r && r.beleg) || r;
  };

  it("rend le motif de la fiche, caractere pour caractere", async () => {
    const b = await belegVom(TAG);
    await semeDenAbschluss();                    // piege ④ : la cloture APRES
    const refus = await refusVon(() => kraftstoffRepository.tankbelegDirektLoeschen({
      belegId: b.id, grund: F.eingabe.grund, akteur: F.eingabe.akteur }));
    expect(refus).toBe(F.motif.replace("{monat}", MONAT));
  });

  it("piege ③ : sans `grund`, c est l AUTRE refus qui sort", async () => {
    const b = await belegVom(TAG);
    await semeDenAbschluss();
    const refus = await refusVon(() => kraftstoffRepository.tankbelegDirektLoeschen({
      belegId: b.id, grund: "", akteur: AKTEUR }));
    expect(refus, "le motif est exige AVANT le verrou du mois").toBe("Grund ist Pflicht");
  });

  it("piege ③ : un `belegId` inconnu rend encore un autre refus", async () => {
    await semeDenAbschluss();
    const refus = await refusVon(() => kraftstoffRepository.tankbelegDirektLoeschen({
      belegId: "nicht-da", grund: "mit Grund", akteur: AKTEUR }));
    expect(refus).toBe("Tankbeleg nicht gefunden");
  });

  it("et un Beleg d un mois OUVERT part sans un mot", async () => {
    const b = await belegVom("2026-10-27");
    const refus = await refusVon(() => kraftstoffRepository.tankbelegDirektLoeschen({
      belegId: b.id, grund: "mit Grund", akteur: AKTEUR }));
    expect(refus).toBe(null);
  });
});

// ============================================================
//  LA TROISIEME PORTE N A PAS DE MOTIF — ET C EST VOULU.
// ============================================================
describe("stornoKaskade — le FAIT, puisqu il n y a pas de phrase", () => {
  it("elle ECARTE le mois clos et continue : aucun refus, aucun statut touche", async () => {
    const zu = await fahrgemeinschaftenRepository.bestaetigen(fgDaten(TAG), AKTEUR);
    await semeDenAbschluss();                    // piege ④ : la cloture APRES
    const refus = await refusVon(() => fahrgemeinschaftenRepository.stornoKaskade(
      { datum: TAG, baustelle: "Speyer Bf", eintraege: [] }, AKTEUR));
    expect(refus, "une cascade ne LEVE pas : elle ecarte").toBe(null);
    const nach = (await fahrgemeinschaftenRepository.liste())
      .find((x) => x.id === zu.id);
    expect(nach.status, "le mois clos garde ce qu il contient").toBe(zu.status);
  });
});

// ============================================================
//  LA REGLE DU CONTROLE ⑦, REJOUEE — telle que L06 l a mesuree.
// ============================================================
describe("la regle du controle ⑦, rejouee sur mes deux fiches", () => {
  const lignesDe = (rel) =>
    fs.readFileSync(path.resolve(process.cwd(), rel), "utf8").split("\n");

  for (const [porte, fiche] of Object.entries(FICHES)) {
    it(`${porte} : chaque fragment du motif se lit dans la fenetre n-3..n+3 de sa quelle`, () => {
      const [rel, nRoh] = fiche.monat.quelle.split(":");
      const n = Number(nRoh);
      const lignes = lignesDe(rel);
      // `n` est 1-indexe ; la fenetre est n-3..n+3.
      const fenetre = lignes.slice(Math.max(0, n - 4), n + 3).join("\n");
      const fragments = fiche.monat.motif.split(/\{[^}]*\}/).filter((f) => f.length >= 3);
      expect(fragments.length, "le motif porte au moins un fragment lisible").toBeGreaterThan(0);
      for (const f of fragments)
        expect(fenetre, `« ${f} » doit se lire a ${fiche.monat.quelle}`).toContain(f);
    });
  }

  it("et les marques sont les NOMS DES VARIABLES de la fonction qui leve", () => {
    const fg = lignesDe("src/modules/fahrgemeinschaft/repository.js").join("\n");
    // `${m}` et `${was}` — donc {m} et {was}, pas {monat}/{geste}.
    expect(fg).toContain("`Monat ${m} ist geschlossen — ${was} nicht mehr möglich.");
    const kf = lignesDe("src/modules/kraftstoff/repository.js").join("\n");
    expect(kf).toContain("`Monat ${monat} ist abgeschlossen — zuerst den Monat wieder öffnen`");
  });
});
