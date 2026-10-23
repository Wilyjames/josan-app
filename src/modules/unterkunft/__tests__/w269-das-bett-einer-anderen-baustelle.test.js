// ============================================================
//  01.10.2026 — LE LIT D'UNE AUTRE BAUSTELLE. Le défaut trouvé en lisant le
//  module pour le dernier palier du concept Unterkunft et Tankgeld, et sa
//  correction.
//
//  CE QUE LE DÉFAUT FAISAIT, MESURÉ DANS LE CODE AVANT D'ÊTRE CORRIGÉ.
//  `maHausStatus` sépare depuis le n°149 « il a un lit » de « il a un lit,
//  mais pour un AUTRE chantier », et la colonne 🏠 du Wochenplan le montre
//  en ambre. Trois écrans de la clause 269 ne le séparaient pas — ils
//  prenaient `maUnterkunftAm` nu :
//    · l'onglet Entscheidung rendait `stand: "vorhanden"` pour un lit
//      rattaché ailleurs, et le dossier sortait de la liste SANS qu'aucune
//      comparaison Tankgeld contre Unterkunft ait lieu. C'est précisément le
//      cas que la clause 269 existe pour attraper ;
//    · la Freigabe Kraftstoff tenait le nom de la Baustelle dans la main et
//      ne le passait pas : elle écrivait « Unterkunft vorhanden (X),
//      trotzdem Tank für n Tage: nur Hin und Zurück wären nötig » à un homme
//      qui n'a pas de lit pour ce chantier-là. Un reproche FAUX, sur une
//      décision d'argent, devant celui qui libère. Et elle éteignait son
//      signal de repos alors qu'il roule bien chaque jour ;
//    · le repère ⛽ du Wochenplan se taisait pour le même homme.
//
//  CE QUI NE CHANGE PAS, ET C'EST LA MOITIÉ DE LA RÈGLE (n°145) : un lit
//  ailleurs n'est pas une faute. Un logement qui sert deux chantiers voisins
//  est légitime. Il change deux choses et seulement deux : il n'éteint pas la
//  question, et il déplace le POINT DE DÉPART de la route.
//
//  Aucune donnée personnelle : les noms sont inventés (« … Muster ») et le
//  chantier est « Musterstadt ».
// ============================================================
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, it, expect } from "vitest";
import { bettFuerBaustelle, maHausStatus } from "../logic.js";
import { planSignal, tankUnterkunftPruefung } from "../tankgeld.js";
import { entscheidungFuerMitarbeiter } from "../entscheidung.js";

const MA = "Jonas Muster";
const BS_HIER = "Musterstadt Nord";
const BS_DORT = "Musterstadt Süd";

/** Une Unterkunft rattachée à `baustelle`, avec son occupant sur la période. */
const haus = (baustelle, von, bis) => ({
  id: "u-muster-1", name: "Haus Muster", baustelle, adresse: "Musterweg 1, 55232 Musterstadt",
  status: "Aktiv", plaetze: 4,
  belegungen: [{ maId: "ma-1", name: MA, von, bis }],
});

/** Les règles de trajet, posées : sans elles rien ne se chiffre, et le
 *  dossier tombe en « Regel fehlt » (fahrtRegelStand). Le champ s'appelle
 *  `fahrtRegel`, pas `fahrtkostenRegel` : un fixture qui se trompe de nom
 *  mesure l'absence de règle au lieu de ce qu'il croit mesurer. */
const REGELN = { fahrtRegel: "tankgeld", verbrauchL100: 8, preisEurL: 2 };

describe("Le lit d'une autre Baustelle — la séparation des deux faits", () => {
  it("bettFuerBaustelle : un lit POUR CE chantier rend `hier`, et rien d'autre", () => {
    const b = bettFuerBaustelle([haus(BS_HIER, "2099-10-01", "2099-10-07")], MA, "2099-10-02", BS_HIER);
    expect(b.hier).not.toBe(null);
    expect(b.hier.name).toBe("Haus Muster");
    expect(b.andere).toBe(null);
    expect(b.eigeneBaustelle).toBe("");
  });

  it("bettFuerBaustelle : un lit pour un AUTRE chantier rend `andere`, et nomme ce chantier", () => {
    const b = bettFuerBaustelle([haus(BS_DORT, "2099-10-01", "2099-10-07")], MA, "2099-10-02", BS_HIER);
    expect(b.hier).toBe(null);
    expect(b.andere).not.toBe(null);
    expect(b.andere.name).toBe("Haus Muster");
    expect(b.eigeneBaustelle).toBe(BS_DORT);
  });

  it("aucun lit du tout : les deux sont `null`, et `null` n'est pas « pas besoin »", () => {
    const b = bettFuerBaustelle([], MA, "2099-10-02", BS_HIER);
    expect(b.hier).toBe(null);
    expect(b.andere).toBe(null);
    // Le contraste qui donne son sens à la mesure : sans aucune Unterkunft,
    // `maHausStatus` ne dit pas « vorhanden » non plus.
    const s = maHausStatus({ maStart: "", baustellenAdr: {}, unterkuenfte: [],
      maIdOderName: MA, datum: "2099-10-02", baustelle: BS_HIER });
    expect(s.stufe).not.toBe("vorhanden");
  });

  it("la séparation dit la MÊME chose que la colonne 🏠 du Wochenplan (n°149)", () => {
    const uk = [haus(BS_DORT, "2099-10-01", "2099-10-07")];
    const s = maHausStatus({ maStart: "Musterstraße 9, 10115 Musterstadt", baustellenAdr: {},
      unterkuenfte: uk, maIdOderName: MA, datum: "2099-10-02", baustelle: BS_HIER });
    const b = bettFuerBaustelle(uk, MA, "2099-10-02", BS_HIER);
    expect(s.stufe).toBe("andere_baustelle");
    expect(b.andere).not.toBe(null);
    expect(b.eigeneBaustelle).toBe(s.eigeneBaustelle);
  });
});

describe("Le signal ne se tait plus pour un lit qui n'est pas ici", () => {
  // Cinq jours d'affilée, 90 € de route par jour : les deux familles de la
  // clause 273 sont atteintes (150 € sur 2 jours, repos dès 5 jours).
  const BASE = { proTag: 90, planTage: 5, regeln: REGELN };

  it("un lit ICI éteint le signal : il n'a rien à comparer", () => {
    const s = planSignal({ ...BASE, unterkunftVorhanden: haus(BS_HIER, "2099-10-01", "2099-10-07") });
    expect(s.aktiv).toBe(false);
  });

  it("un lit AILLEURS ne l'éteint pas : il fait la route tous les jours", () => {
    const s = planSignal({ ...BASE, unterkunftVorhanden: null,
      unterkunftAndereBaustelle: haus(BS_DORT, "2099-10-01", "2099-10-07") });
    expect(s.aktiv).toBe(true);
    expect(s.familien).toContain("ruhe");
  });

  it("et il DIT d'où part la route, sans accuser personne", () => {
    const s = planSignal({ ...BASE, unterkunftVorhanden: null,
      unterkunftAndereBaustelle: haus(BS_DORT, "2099-10-01", "2099-10-07") });
    const ligne = s.gruende.find((g) => /andere Baustelle/.test(g));
    expect(ligne).toBeTruthy();
    expect(ligne).toContain(BS_DORT);
    expect(ligne).toMatch(/beginnt dort/);
    // Ce que la ligne ne doit PAS dire : le reproche du « trotzdem ».
    expect(s.gruende.join(" ")).not.toMatch(/trotzdem/);
  });

  it("sous les seuils, le lit d'ailleurs ne fabrique pas un signal à lui seul", () => {
    const s = planSignal({ proTag: 10, planTage: 1, regeln: REGELN,
      unterkunftAndereBaustelle: haus(BS_DORT, "2099-10-01", "2099-10-07") });
    expect(s.aktiv).toBe(false);
    expect(s.gruende).toEqual([]);
  });
});

describe("Le dossier s'examine, au lieu de sortir en « Unterkunft vorhanden »", () => {
  const dossierMit = (bett) => entscheidungFuerMitarbeiter({
    mitarbeiterId: "ma-1", mitarbeiterName: MA, baustelle: BS_HIER,
    tage: ["2099-10-01", "2099-10-02", "2099-10-03", "2099-10-04", "2099-10-05"],
    routeKm: 250, regeln: REGELN,
    signal: planSignal({ proTag: 90, planTage: 5, regeln: REGELN,
      unterkunftVorhanden: bett.hier, unterkunftAndereBaustelle: bett.andere }),
    vorhandeneUnterkunft: bett.hier, andereUnterkunft: bett.andere,
  });

  it("un lit ICI : le dossier reste « vorhanden » — rien ne double", () => {
    const uk = [haus(BS_HIER, "2099-10-01", "2099-10-07")];
    const d = dossierMit(bettFuerBaustelle(uk, MA, "2099-10-01", BS_HIER));
    expect(d.stand).toBe("vorhanden");
    expect(d.orientierung).toBe("unterkunft_vorhanden");
  });

  it("un lit AILLEURS : le dossier est à EXAMINER, et il chiffre la comparaison", () => {
    const uk = [haus(BS_DORT, "2099-10-01", "2099-10-07")];
    const d = dossierMit(bettFuerBaustelle(uk, MA, "2099-10-01", BS_HIER));
    expect(d.stand).not.toBe("vorhanden");
    expect(d.orientierung).toBe("unterkunft_pruefen");
    // La comparaison a bien lieu : c'est tout l'objet de la clause 269.
    expect(d.fahrt).not.toBe(null);
    expect(d.fahrt.betrag).toBeGreaterThan(0);
  });

  it("et le dossier PORTE le lit d'ailleurs, pour qu'on n'en cherche pas un second", () => {
    const uk = [haus(BS_DORT, "2099-10-01", "2099-10-07")];
    const d = dossierMit(bettFuerBaustelle(uk, MA, "2099-10-01", BS_HIER));
    expect(d.andereUnterkunft).not.toBe(null);
    expect(d.andereUnterkunft.name).toBe("Haus Muster");
    expect(d.andereUnterkunft.baustelle).toBe(BS_DORT);
    expect(d.motiv.join(" · ")).toMatch(/andere Baustelle/);
  });

  it("sans aucun lit, le dossier ne porte pas de lit d'ailleurs inventé", () => {
    const d = dossierMit(bettFuerBaustelle([], MA, "2099-10-01", BS_HIER));
    expect(d.andereUnterkunft).toBe(null);
    expect(d.motiv.join(" · ")).not.toMatch(/andere Baustelle/);
  });
});

describe("La Freigabe n'accuse plus un homme qui n'a pas de lit ici", () => {
  // La Baustelle d'une demande se lit dans `schichtInfo`, jamais dans un
  // champ `baustelle` à plat (tankgeld.js, `tankBaustelle`) : un fixture qui
  // se trompe de forme rend un dossier vide et ne mesure plus rien.
  const anfrage = (id, tag, betrag) => ({ id, maId: "ma-1", name: MA,
    schichtInfo: { baustelle: BS_HIER },
    status: "eingereicht", createdAt: `${tag}T08:00:00.000Z`, betragVorschlag: betrag,
    betragFreigegeben: betrag, hinRueck: true, kmEinfach: 250 });
  // Trois demandes sur trois jours, 900 € : au-delà des deux seuils.
  const ANFRAGEN = [
    { ...anfrage("a1", "2099-10-01", 300), status: "ausgezahlt" },
    { ...anfrage("a2", "2099-10-02", 300), status: "ausgezahlt" },
    anfrage("a3", "2099-10-03", 300),
  ];

  it("un lit ICI : la contradiction se dit, parce qu'elle est vraie", () => {
    const p = tankUnterkunftPruefung({ anfrage: ANFRAGEN[2], anfragen: ANFRAGEN, weeks: [],
      unterkunftVorhanden: haus(BS_HIER, "2099-10-01", "2099-10-07"), regeln: REGELN });
    expect(p.aktiv).toBe(true);
    expect(p.gruende.join(" · ")).toMatch(/trotzdem Tank/);
    expect(p.andereBaustelle).toBe(null);
  });

  it("un lit AILLEURS : AUCUN « trotzdem Tank » — le reproche était faux", () => {
    const p = tankUnterkunftPruefung({ anfrage: ANFRAGEN[2], anfragen: ANFRAGEN, weeks: [],
      unterkunftVorhanden: null,
      unterkunftAndereBaustelle: haus(BS_DORT, "2099-10-01", "2099-10-07"), regeln: REGELN });
    expect(p.gruende.join(" · ")).not.toMatch(/trotzdem Tank/);
    expect(p.widerspruch).toBe(false);
  });

  it("mais le fait se dit, nommé, et il porte sa propre phrase de prudence", () => {
    const p = tankUnterkunftPruefung({ anfrage: ANFRAGEN[2], anfragen: ANFRAGEN, weeks: [],
      unterkunftAndereBaustelle: haus(BS_DORT, "2099-10-01", "2099-10-07"), regeln: REGELN });
    expect(p.andereBaustelle).not.toBe(null);
    expect(p.andereBaustelle.baustelle).toBe(BS_DORT);
    expect(p.gruende.join(" · ")).toMatch(/andere Baustelle/);
    expect(p.gruende.join(" · ")).toMatch(/kein Vorwurf/);
  });

  it("l'alerte reste ALLUMÉE : 900 € sur trois jours se regardent quand même", () => {
    const p = tankUnterkunftPruefung({ anfrage: ANFRAGEN[2], anfragen: ANFRAGEN, weeks: [],
      unterkunftAndereBaustelle: haus(BS_DORT, "2099-10-01", "2099-10-07"), regeln: REGELN });
    expect(p.aktiv).toBe(true);
    expect(p.tank.summe).toBe(900);
  });

  it("aucun lit du tout : ni contradiction, ni lit d'ailleurs inventé", () => {
    const p = tankUnterkunftPruefung({ anfrage: ANFRAGEN[2], anfragen: ANFRAGEN, weeks: [], regeln: REGELN });
    expect(p.andereBaustelle).toBe(null);
    expect(p.gruende.join(" · ")).not.toMatch(/trotzdem Tank/);
    expect(p.aktiv).toBe(true);
  });
});

// ============================================================
//  LA GARDE QUI COMPTE VRAIMENT : LES TROIS APPELANTS.
//
//  Les mesures ci-dessus prouvent que la couche pure sépare bien les deux
//  faits. Mais le défaut n'était PAS dans la couche pure : il était dans les
//  trois écrans qui lui passaient `maUnterkunftAm` nu. Une correction qui ne
//  garde que la couche pure se défait au premier écran qui revient à
//  l'ancien appel, sans qu'un seul cas ne rougisse.
//
//  Ces trois mesures lisent donc le SOURCE des appelants. C'est la même
//  méthode que le banc des exigences de la revue 269 emploie pour le repère
//  du Wochenplan — on épingle le chemin, pas seulement le calcul.
// ============================================================
const lis = (rel) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), "utf8");

describe("Les trois écrans lisent le lit AVEC sa Baustelle", () => {
  it("l'onglet Entscheidung (UnterkunftBereich) passe par bettFuerBaustelle", () => {
    // WORTLAUT 322 — la Prüfung a quitté le rendu pour `pruefung.js` (elle
    // doit tourner SANS que personne ouvre l'écran). Le fait vérifié ici n'a
    // pas changé ; seul le fichier qui le porte a changé.
    const src = lis("../pruefung.js");
    // Le motif pinçait le NOM d'une variable locale (`unterkuenfte`), que
    // l'extraction a renommée. Il pince maintenant ce qui compte : l'appel
    // reçoit l'homme, le jour et SA Baustelle — c'est ce dernier argument qui
    // fait toute la différence entre « il a un lit » et « il a un lit ICI ».
    // ============================================================
    //  BUGS-947 · S199-1, 16.10.2026 — LE MOTIF PINÇAIT ENCORE UN DÉTAIL.
    //
    //  Le fait gardé par cette mesure est le QUATRIÈME ARGUMENT : le lit se
    //  demande AVEC la Baustelle, jamais nu. Il n'a pas changé et ne change
    //  pas. Ce qui a changé, c'est le JOUR passé en troisième : S199-1
    //  sondait le seul `tage[0]`, donc un homme logé le lundi passait pour
    //  logé toute la semaine ; la Prüfung sonde maintenant CHAQUE jour du
    //  cas (`.map((t) => ...)`). Le motif pinçait « tage[0] || tag » — une
    //  forme qui n'existe plus, et qui était précisément le défaut.
    //
    //  Le motif pince donc le premier, le deuxième et le QUATRIÈME argument,
    //  et laisse libre le jour. La garde reste entière : l'appel nu est
    //  toujours refusé trois lignes plus bas (`not.toMatch(maUnterkunftAm)`),
    //  et le fait que chaque jour soit sondé est mesuré — sur le
    //  COMPORTEMENT, pas sur le texte — par
    //  `src/__tests__/bugs947/l13/S199-1.test.js`.
    // ============================================================
    expect(src).toMatch(/bettFuerBaustelle\([a-zA-Z]+, \(ma && ma\.id\) \|\| e\.name, [^)]+, e\.baustelle\)/);
    expect(src).toMatch(/andereUnterkunft: bett\.andere/);
    expect(src).toMatch(/vorhandeneUnterkunft: bett\.hier/);
    // L'ancien appel nu ne revient pas par la porte de derrière, sous aucun
    // nom de variable.
    expect(src).not.toMatch(/maUnterkunftAm\(/);
  });

  it("et son point de départ suit le lit, pas la fiche du salarié", () => {
    // WORTLAUT 322 — la Prüfung a quitté le rendu pour `pruefung.js` (elle
    // doit tourner SANS que personne ouvre l'écran). Le fait vérifié ici n'a
    // pas changé ; seul le fichier qui le porte a changé.
    const src = lis("../pruefung.js");
    // La route part du logement quand il y en a un ; sinon du domicile.
    expect(src).toMatch(/startQuelle === "unterkunft"/);
    expect(src).toMatch(/bett\.andere && clean\(bett\.andere\.adresse\)/);
  });

  it("la Freigabe Kraftstoff passe la Baustelle qu'elle tenait déjà", () => {
    const src = lis("../../kraftstoff/components/LeitstandAnfragen.jsx");
    expect(src).toMatch(/bettFuerBaustelle\(uk\.unterkuenfte, a\.maId \|\| a\.name, tag, bsRoh\)/);
    expect(src).toMatch(/unterkunftVorhanden: bett\.hier/);
    expect(src).toMatch(/unterkunftAndereBaustelle: bett\.andere/);
    expect(src).not.toMatch(/maUnterkunftAm\(uk\.unterkuenfte/);
  });

  it("le repère ⛽ du Wochenplan (App.jsx) le lit aussi, et déplace son départ", () => {
    const src = lis("../../../legacy/App.jsx");
    expect(src).toMatch(/const bett=bettFuerBaustelle\(unterkuenfte,nmw,tagIso,bName\)/);
    expect(src).toMatch(/unterkunftVorhanden:bett\.hier,unterkunftAndereBaustelle:bett\.andere/);
    // La distance se mesure depuis le logement quand il y en a un.
    expect(src).toMatch(/const vonAdr=bett\.andere&&clean\(bett\.andere\.adresse\)/);
  });
});
