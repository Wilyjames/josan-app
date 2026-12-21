// ============================================================
//  LOT K · LE BANC DE « COMPARER ».
//
//  CE QU'IL GARDE, et c'est une seule chose répétée sous tous les angles :
//  UNE COMPARAISON DONT UNE MOITIÉ N'EST PAS LUE NE REND PAS DE DIFFÉRENCE.
//  Pas zéro, pas « gleich », pas la valeur de l'autre côté. Elle dit laquelle
//  manque et pourquoi.
//
//  POURQUOI CE BANC EST ÉCRIT AVANT TOUT AUTRE : « Hanau contre Francfort :
//  aucun écart » se lit comme un fait. Si le plan de Francfort n'a pas été
//  lu, ce n'est pas un fait, c'est une absence déguisée en égalité, et la
//  personne tranche sur du vent. C'est la faute que la maison appelle « un
//  inconnu montré comme un fait », et elle a déjà coûté assez cher.
//
//  DEUX ÉTAGES, comme la maison l'exige. En bas, chaque fonction sur des
//  entrées fabriquées. En haut, la chaîne entière : une question, un monde,
//  une réponse, et ce que la couche de langue devra en dire.
// ============================================================
import { describe, it, expect, vi } from "vitest";
// K-ROUGES-77 (21.12) : lib/woche.js est de la PAIE ; sous vitest le code non-paie que ce banc vise en reçoit un bouchon neutre
// depuis be5b6b196f1 / 9683a976dbf (garde de paie, scripts/paie-garde.vite.mjs) : le banc mesurait le bouchon. Il est nourri de la
// semaine modèle INVENTÉE (src/__tests__/_erfunden/wocheModellErfunden.js, même modèle que cbea83d3eb). Aucun fichier de paie lu ;
// seuils et assertions inchangés.
vi.mock("../../woche.js", async (orig) => ({ ...(await orig()), ...(await import("../../../__tests__/_erfunden/wocheModellErfunden.js")).WOCHE_ERFUNDEN }));
vi.mock("../../lohn.js", async (orig) => ({ ...(await orig()), ...(await import("../../../__tests__/_erfunden/wocheModellErfunden.js")).LOHN_ERFUNDEN }));   // wochenLots lit netMinutes (lib/lohn.js, PAIE)
import { vergleichen, seiteLesen, satzSchluessel, MASS, GRUND, SEITE_ART }
  from "../vergleichen.js";
// LE VRAI MODULE, et pas seulement sa doublure : c'est le seul moyen de voir
// l'adaptateur dériver de la fonction qu'il adapte. Ma première version
// attendait un tableau là où la maison rend une Map, et quatorze contrôles
// verts ne l'ont pas vu.
import * as lotsEcht from "../../planung/wochenLots.js";

/** Une semaine minimale, telle que `stundenJePerson` l'attend. */
const woche = (blocks = []) => ({ blocks });
/** La doublure du module de planification : le banc lui donne ce qu'il veut
 *  lui faire dire, et le module vrai reste hors du banc d'en bas. */
/** LA FORME EXACTE DE LA MAISON, et c'est tout l'intérêt : `stundenJePerson`
 *  rend `{ minuten: Map, ungemessen: number }`. Ma première doublure rendait
 *  un TABLEAU, parce que c'est ce que j'avais imaginé ; le banc était vert et
 *  l'adaptateur aurait lu zéro minute sur la vraie fonction. Une doublure qui
 *  invente la forme de ce qu'elle double ne prouve rien. */
const lotsMit = (paires, ungemessen = 0) =>
  ({ stundenJePerson: () => ({ minuten: new Map(paires), ungemessen }) });
const lotsDie = (grund) => ({ stundenJePerson: () => ({ gemessen: false, grund }) });

describe("K · une moitié non lue ne devient jamais un zéro", () => {
  it("le plan du second côté n'est pas lu : pas de différence, et on dit lequel", () => {
    const r = vergleichen({
      mass: MASS.STUNDEN, art: SEITE_ART.ORT,
      a: { titel: "Hanau", week: woche([{}]) },
      b: { titel: "Frankfurt" }, // pas de semaine : non lue
    }, {}, lotsMit([["Alpha", 600]]));

    expect(r.a.gemessen).toBe(true);
    expect(r.b.gemessen).toBe(false);
    expect(r.vergleichbar, "une moitié absente ne rend pas la comparaison possible").toBe(false);
    expect(r.differenz, "une différence a été calculée sur une moitié absente").toBeNull();
    expect(r.richtung).toBeNull();
    expect(r.fehlendeSeiten).toHaveLength(1);
    expect(r.fehlendeSeiten[0].titel).toBe("Frankfurt");
    expect(r.fehlendeSeiten[0].grund).toBe(GRUND.PLAN_UNGELESEN);
    expect(r.fehlendeSeiten[0].quelle, "la moitié manquante ne nomme pas la source à ouvrir").toBeTruthy();
  });

  it("les DEUX côtés non lus : la phrase le dit, et ce n'est pas la même phrase", () => {
    const r = vergleichen({ mass: MASS.STUNDEN, a: { titel: "Mai" }, b: { titel: "Juni" } }, {}, null);
    expect(r.vergleichbar).toBe(false);
    expect(r.differenz).toBeNull();
    expect(r.fehlendeSeiten).toHaveLength(2);
    expect(satzSchluessel(r)).toBe("vergleich.beide_ungelesen");
  });

  it("le module de planification dit lui-même qu'il n'a pas lu : on relaie SON motif", () => {
    // Un instrument qui remplace le motif d'un autre par le sien fait perdre
    // la trace de ce qu'il faut rouvrir.
    const r = vergleichen({ mass: MASS.STUNDEN, a: { titel: "A", week: woche([{}]) }, b: { titel: "B", week: woche([{}]) } },
      {}, lotsDie("kontext_ungelesen"));
    expect(r.a.grund).toBe("kontext_ungelesen");
    expect(r.b.grund).toBe("kontext_ungelesen");
    expect(r.vergleichbar).toBe(false);
  });
});

describe("K · lu et vide n'est pas non lu : le troisième état", () => {
  it("un côté lu sans personne vaut zéro ET le dit comme un fait", () => {
    const r = vergleichen({
      mass: MASS.STUNDEN,
      a: { titel: "Hanau", week: woche([{}]) },
      b: { titel: "Frankfurt", week: woche([{}]) },
    }, {}, { stundenJePerson: () => ({ minuten: new Map(), ungemessen: 0 }) });

    expect(r.a.gemessen, "lu et vide doit rester LU").toBe(true);
    expect(r.a.leer).toBe(true);
    expect(r.a.wert).toBe(0);
    expect(r.vergleichbar, "deux côtés lus se comparent, même vides").toBe(true);
    expect(r.differenz).toBe(0);
    expect(satzSchluessel(r)).toBe("vergleich.beide_leer");
  });

  it("et un zéro LU ne se confond pas avec un zéro SUPPOSÉ", () => {
    const lu = seiteLesen({ titel: "x", week: woche([{}]) }, MASS.STUNDEN, {}, lotsMit([]));
    const pasLu = seiteLesen({ titel: "x" }, MASS.STUNDEN, {}, lotsMit([]));
    expect(lu.wert).toBe(0);
    expect(pasLu.wert).toBeNull();
    expect(lu.gemessen).toBe(true);
    expect(pasLu.gemessen).toBe(false);
  });
});

describe("K · une somme PARTIELLE se compare, mais sous réserve", () => {
  it("des services dont la durée n'a pas pu être lue : la somme est vraie et incomplète", () => {
    // `stundenJePerson` compte à part les services dont la durée n'a pas pu
    // être lue. La somme est alors VRAIE mais PARTIELLE : la comparer sans le
    // dire serait rendre un inconnu pour un fait, au centime près.
    const r = vergleichen({ mass: MASS.STUNDEN,
      a: { titel: "KW 40", week: woche([{}]) }, b: { titel: "KW 41", week: woche([{}]) } },
    {}, lotsMit([["Alpha", 600]], 3));
    expect(r.vergleichbar, "une somme partielle reste comparable").toBe(true);
    expect(r.a.vollstaendig).toBe(false);
    expect(r.a.ungemessen).toBe(3);
    expect(r.mitVorbehalt).toBe(true);
    expect(r.vorbehalt[0]).toEqual({ titel: "KW 40", ungemessen: 3 });
    expect(satzSchluessel(r)).toMatch(/mit_vorbehalt$/);
  });

  it("et sans service non mesuré, aucune réserve n'est annoncée", () => {
    const r = vergleichen({ mass: MASS.STUNDEN,
      a: { titel: "A", week: woche([{}]) }, b: { titel: "B", week: woche([{}]) } },
    {}, lotsMit([["Alpha", 600]], 0));
    expect(r.mitVorbehalt).toBe(false);
    expect(r.vorbehalt).toHaveLength(0);
    expect(satzSchluessel(r)).not.toMatch(/mit_vorbehalt/);
  });
});

describe("K · chaque nombre porte sa source", () => {
  it("les trois faits nomment la fonction qui les sert déjà", () => {
    const h = seiteLesen({ titel: "a", week: woche([{}]) }, MASS.STUNDEN, {}, lotsMit([["Alpha", 60]]));
    const w = seiteLesen({ titel: "a" }, MASS.ABWEICHUNGEN, { abweichungen: [{ id: 1 }] });
    const l = seiteLesen({ titel: "a", ln: [{ id: 1 }] }, MASS.LN, { lnState: {} });
    expect(h.quelle).toMatch(/wochenLots/);
    expect(w.quelle).toMatch(/faktenraum/);
    expect(l.quelle).toMatch(/ln/);
    for (const s of [h, w, l]) expect(s.gemessen).toBe(true);
  });

  it("une moitié NON lue nomme quand même la source qu'il faudrait ouvrir", () => {
    const w = seiteLesen({ titel: "a" }, MASS.ABWEICHUNGEN, {});
    expect(w.gemessen).toBe(false);
    expect(w.grund).toBe(GRUND.ABWEICHUNGEN_UNGELESEN);
    expect(w.quelle).toMatch(/faktenraum/);
  });
});

describe("K · le droit se juge AVANT la lecture", () => {
  it("un profil sans droit ne fait lire aucune des deux moitiés", () => {
    let lu = 0;
    const lots = { stundenJePerson: () => { lu++; return { minuten: new Map(), ungemessen: 0 }; } };
    const r = vergleichen({ mass: MASS.STUNDEN, darf: false,
      a: { titel: "A", week: woche([{}]) }, b: { titel: "B", week: woche([{}]) } }, {}, lots);
    expect(lu, "une moitié a été lue malgré le refus").toBe(0);
    expect(r.grund).toBe(GRUND.KEIN_RECHT);
    expect(r.a).toBeNull();
    expect(r.b).toBeNull();
    expect(satzSchluessel(r)).toBe("vergleich.kein_recht");
  });
});

describe("K · ce que le module NE fait pas, et qu'il dit ne pas faire", () => {
  it("il ne rend aucun geste qui écrit", () => {
    const r = vergleichen({ mass: MASS.STUNDEN,
      a: { titel: "A", week: woche([{}]) }, b: { titel: "B", week: woche([{}]) } },
    {}, lotsMit([["Alpha", 10]]));
    for (const g of r.gesten) expect(g.art, "un geste d'écriture est sorti du module").toBe("navigation");
  });

  it("il ne rend aucune phrase : la langue vit ailleurs", () => {
    const r = vergleichen({ mass: MASS.STUNDEN,
      a: { titel: "A", week: woche([{}]) }, b: { titel: "B", week: woche([{}]) } },
    {}, lotsMit([["Alpha", 10]]));
    const texte = JSON.stringify(r);
    // Les seuls mots du résultat sont des clés et des titres donnés par
    // l'appelant. Aucune phrase composée, dans aucune langue.
    expect(texte).not.toMatch(/Stunden mehr|heures de plus|hours more/i);
    expect(satzSchluessel(r)).toMatch(/^vergleich\./);
  });

  it("un fait inconnu se refuse au lieu de se deviner", () => {
    const s = seiteLesen({ titel: "a" }, "kosten", {});
    expect(s.gemessen).toBe(false);
    expect(s.grund).toBe(GRUND.MASS_UNBEKANNT);
  });
});

// ============================================================
//  L'ÉTAGE DU HAUT : la chaîne, d'une question à ce que la langue en dira.
// ============================================================
describe("K · la chaîne entière, d'un bout à l'autre", () => {
  const mondeComplet = {
    abweichungen: [
      { id: 1, ziel: { bezeichnung: "Hanau" } },
      { id: 2, ziel: { bezeichnung: "Hanau" } },
      { id: 3, ziel: { bezeichnung: "Frankfurt" } },
    ],
  };
  const cote = (nom) => ({ titel: nom, passt: (n) => n.ziel && n.ziel.bezeichnung === nom });

  it("deux chantiers, un fait lu des deux côtés : la différence et son sens", () => {
    const r = vergleichen({ mass: MASS.ABWEICHUNGEN, art: SEITE_ART.ORT,
      a: cote("Hanau"), b: cote("Frankfurt") }, mondeComplet);
    expect(r.vergleichbar).toBe(true);
    expect(r.a.wert).toBe(2);
    expect(r.b.wert).toBe(1);
    expect(r.differenz).toBe(1);
    expect(r.richtung).toBe("mehr");
    expect(satzSchluessel(r)).toBe("vergleich.mehr");
    expect(r.gesten).toHaveLength(1);
  });

  it("le MÊME monde sans la source lue : rien ne se compare, et le geste disparaît", () => {
    const r = vergleichen({ mass: MASS.ABWEICHUNGEN, art: SEITE_ART.ORT,
      a: cote("Hanau"), b: cote("Frankfurt") }, {});
    expect(r.vergleichbar).toBe(false);
    expect(r.differenz).toBeNull();
    expect(r.gesten, "un geste a été proposé sur une comparaison impossible").toHaveLength(0);
    expect(satzSchluessel(r)).toBe("vergleich.beide_ungelesen");
  });

  it("un chantier sans écart RESTE comparable : zéro lu est un fait", () => {
    const r = vergleichen({ mass: MASS.ABWEICHUNGEN, art: SEITE_ART.ORT,
      a: cote("Hanau"), b: cote("Kassel") }, mondeComplet);
    expect(r.vergleichbar).toBe(true);
    expect(r.b.wert).toBe(0);
    expect(r.b.leer).toBe(true);
    expect(r.differenz).toBe(2);
  });
});

// ============================================================
//  L'ÉTAGE DU VRAI MODULE. Le banc d'en bas donne une doublure ; celui-ci
//  branche la fonction de la maison, telle qu'elle est, sur une semaine
//  fabriquée. Si sa forme change, c'est ici que ça se voit, et pas sur
//  l'écran de Proprietaire.
// ============================================================
describe("K · branché sur le VRAI stundenJePerson de la maison", () => {
  /** Une semaine où une personne travaille deux jours de huit heures. */
  const semaine = () => ({
    blocks: [{
      days: [{ uhrzeit: "08:00-16:00" }, { uhrzeit: "08:00-16:00" }, {}, {}, {}, {}, {}],
      pers: [{ perDay: [{ gemeldet: "Alpha Muster" }, { gemeldet: "Alpha Muster" }, {}, {}, {}, {}, {}] }],
    }],
  });

  it("la vraie fonction rend une Map, et l'adaptateur en tire des minutes", () => {
    const s = seiteLesen({ titel: "KW 40", week: semaine() }, MASS.STUNDEN, {}, lotsEcht);
    expect(s.gemessen, "l'adaptateur ne lit plus la forme de la maison").toBe(true);
    // 900 ET NON 960 : la maison compte des minutes NETTES, la pause déduite
    // (`netMinutes`). J'avais écrit 960 en multipliant deux fois huit heures,
    // c'est-à-dire en recalculant au lieu de lire. C'est exactement ce que ce
    // module s'interdit de faire, et le vrai module me l'a rappelé.
    expect(s.wert, "deux journées de huit heures font 900 minutes nettes").toBe(900);
    expect(s.stuecke).toBe(1);
    expect(s.leer).toBe(false);
    expect(s.vollstaendig).toBe(true);
    expect(s.quelle).toBe("planung/wochenLots.stundenJePerson");
  });

  it("une semaine vide se lit, et son zéro est un FAIT", () => {
    const s = seiteLesen({ titel: "KW 41", week: { blocks: [] } }, MASS.STUNDEN, {}, lotsEcht);
    expect(s.gemessen).toBe(true);
    expect(s.wert).toBe(0);
    expect(s.leer).toBe(true);
  });

  it("une semaine ABSENTE ne se lit pas, et ne vaut pas zéro", () => {
    const s = seiteLesen({ titel: "KW 42" }, MASS.STUNDEN, {}, lotsEcht);
    expect(s.gemessen).toBe(false);
    expect(s.wert).toBeNull();
    expect(s.grund).toBe(GRUND.PLAN_UNGELESEN);
  });

  it("un service sans horaire lisible rend la somme PARTIELLE, et le dit", () => {
    const w = semaine();
    w.blocks[0].days[1] = {}; // la deuxième journée perd son horaire
    const r = vergleichen({ mass: MASS.STUNDEN,
      a: { titel: "KW 40", week: w }, b: { titel: "KW 41", week: semaine() } }, {}, lotsEcht);
    expect(r.vergleichbar).toBe(true);
    expect(r.a.ungemessen, "le service non mesuré n'est pas compté à part").toBeGreaterThan(0);
    expect(r.a.vollstaendig).toBe(false);
    expect(r.mitVorbehalt).toBe(true);
  });
});

// ============================================================
//  LE GARDE QUI AURAIT PRIS LES DEUX. Un geste de navigation vise une VUE.
//  J'avais ecrit `view: "statistik"`, qui ne designe aucun ecran : c'est un
//  nom de GROUPE dans la navigation, pas une vue. Aucun banc de logique ne
//  pouvait le voir, parce qu'une chaine vaut une chaine ; c'est la chaine
//  entiere de la fenetre 1 qui a rougi. On lit donc la liste CHEZ SON
//  PRODUCTEUR, et un geste qui vise une vue inexistante rougit ici.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

/** Les identifiants de vue declares par la navigation de la coque. */
function vuesDeLaMaison() {
  const src = fs.readFileSync(path.resolve(process.cwd(), "src/legacy/App.jsx"), "utf8");
  const d = src.indexOf("const NAVG=[");
  const f = src.indexOf(String.fromCharCode(10) + "];", d);
  if (d < 0 || f < 0) return null;
  return new Set([...src.slice(d, f).matchAll(/\[\s*"([\w-]+)"\s*,/g)].map((m) => m[1]));
}

describe("K · un geste vise une vue QUI EXISTE", () => {
  const vues = vuesDeLaMaison();

  it("la liste des vues se lit chez son producteur", () => {
    expect(vues, "la navigation ne se lit plus : ce garde ne prouverait rien").toBeTruthy();
    expect(vues.size).toBeGreaterThan(20);
  });

  it("chaque geste rendu designe une vue declaree", () => {
    for (const r of [vergleichen({ mass: MASS.ABWEICHUNGEN, a: { titel: 'A', passt: () => true }, b: { titel: 'B', passt: () => false } }, { abweichungen: [{ id: 1 }] })]) {
      for (const g of r.gesten) {
        expect(g.ziel && g.ziel.view, "un geste sans cible").toBeTruthy();
        expect(vues.has(g.ziel.view), `vue inconnue : ${g.ziel.view}`).toBe(true);
      }
    }
  });
});
