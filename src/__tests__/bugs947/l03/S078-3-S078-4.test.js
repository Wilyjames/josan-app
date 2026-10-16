// BUGS-947 / L03 — S078-3 et S078-4 (planungsVorschlaege.js)
//
// S078-4 : LE SAKRA MANQUANT NE SE DISAIT PLUS DU TOUT.
//   Quand la Sakra habituelle est connue (`anteil >= seuil`) mais DEJA
//   OCCUPEE sur ce Kasten ce jour-la — posee sur une autre fonction —, la
//   garde interne refusait la carte, et la branche `else` qui porte l
//   avertissement ne s executait pas : l equipe partait sans Sakra et RIEN ne
//   le disait. C est la seule proposition qui touche a la securite, donc la
//   seule ou un silence coute une voie ferree.
//
// S078-3 : LA PORTE ETAIT INTERROGEE SANS LA FONCTION DE LA LIGNE.
//   Sans fonction demandee, `platzFuer` prend n importe quelle ligne ouverte
//   — y compris la ligne du Sakra. La porte etait alors interrogee SANS
//   fonction, donc elle laissait passer et la carte s affichait applicable ;
//   a l application, `setP` repose la question AVEC la fonction reelle de la
//   ligne et refuse. Personne n atterrissait dans la ligne du Sakra, et l
//   ecran avait promis le contraire.
import { describe, it, expect } from "vitest";
import { planungsstil } from "../../../lib/planungsstil.js";
import { vorschlaege, VORSCHLAG_ART } from "../../../lib/planungsVorschlaege.js";
import { planungsKontext, darfEingeplantWerden } from "../../../modules/einsatzsteuerung/logic.js";

const MA = [
  { id: "ma-anna", name: "P-Anna Weber" },
  { id: "ma-bernd", name: "P-Bernd Klein" },
  { id: "ma-dora", name: "P-Dora Lang" },
];
const SD = { mitarbeiter: MA };
const MONTAGE = ["2026-07-06", "2026-07-13", "2026-07-20", "2026-07-27",
  "2026-08-03", "2026-08-10", "2026-08-17", "2026-08-24", "2026-08-31"];
const BIS = "2026-09-07";

const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
const zelle = (funktion, gemeldet) => ({ funktion, gemeldet, abgerechnet: "", auto: "" });
function kasten(titel, tag, lignes) {
  const days = Array(7).fill(null).map(() => ({ uhrzeit: "", kunde: "", anr: "" }));
  days[tag] = { uhrzeit: "07:00-15:00", kunde: "InfraGO", anr: "" };
  const titles = Array(7).fill(""); titles[tag] = titel;
  const pers = lignes.map((l) => {
    const perDay = Array(7).fill(null).map(() => leer());
    perDay[tag] = l;
    return { perDay };
  });
  return { addr: "", rechnr: "", titles, days, pers, mat: [] };
}
const woche = (monday, bloecke) => ({ tag: `KW-${monday}`, monday, blocks: bloecke });

/** Neuf semaines : Anna en 150 SA, Bernd en 100 SI, Dora en 200 ARB. */
const geschichte = () => MONTAGE.map((m) => woche(m, [kasten("P-NORD", 1, [
  zelle("150 SA", "P-Anna Weber"), zelle("100 SI", "P-Bernd Klein"), zelle("200 ARB", "P-Dora Lang"),
])]));
const STIL = planungsstil(geschichte(), { bis: BIS });
const CTX = { sd: SD, stammdaten: SD, tuerKontext: planungsKontext({ stammdaten: SD }) };
const sakraWarnung = (v) => v.filter((x) => x.art === VORSCHLAG_ART.WARNUNG
  && x.titelSchluessel === "Kein Sakra im Team");

describe("S078-4 — une Sakra habituelle OCCUPEE ne fait plus taire l avertissement", () => {
  it("l equipe sans Sakra le dit, meme quand la Sakra habituelle est connue", () => {
    // Anna, la Sakra habituelle, est posee sur CE Kasten en 200 ARB : elle est
    // occupee, et aucune ligne ne porte de fonction Sakra.
    const w = woche("2026-09-07", [kasten("P-NORD", 1, [zelle("200 ARB", "P-Anna Weber"), leer()])]);
    const v = vorschlaege(w, 1, STIL, CTX);
    expect(sakraWarnung(v)).toHaveLength(1);
    // L avertissement n ecrit rien et ne propose personne.
    expect(sakraWarnung(v)[0].aenderungen).toEqual([]);
    expect(sakraWarnung(v)[0].daten.namen).toEqual([]);
  });

  it("quand la Sakra habituelle est LIBRE, c est la carte qui sort, pas l avertissement", () => {
    const w = woche("2026-09-07", [kasten("P-NORD", 1, [leer()])]);
    const v = vorschlaege(w, 1, STIL, CTX);
    expect(sakraWarnung(v)).toEqual([]);
    expect(v.some((x) => x.art === VORSCHLAG_ART.SAKRA
      && x.daten.namen.includes("P-Anna Weber"))).toBe(true);
  });

  it("quand l equipe A deja son Sakra, ni carte ni avertissement", () => {
    const w = woche("2026-09-07", [kasten("P-NORD", 1, [zelle("150 SA", "P-Anna Weber"), leer()])]);
    const v = vorschlaege(w, 1, STIL, CTX);
    expect(sakraWarnung(v)).toEqual([]);
    expect(v.some((x) => x.art === VORSCHLAG_ART.SAKRA)).toBe(false);
  });

  it("sans Sakra habituelle connue, l avertissement sortait deja et sort toujours", () => {
    // Une histoire SANS aucune fonction Sakra : rien n est connu.
    const ohneSakra = MONTAGE.map((m) => woche(m, [kasten("P-WEST", 1, [
      zelle("100 SI", "P-Bernd Klein"), zelle("200 ARB", "P-Dora Lang"),
    ])]));
    const stil = planungsstil(ohneSakra, { bis: BIS });
    const w = woche("2026-09-07", [kasten("P-WEST", 1, [leer()])]);
    expect(sakraWarnung(vorschlaege(w, 1, stil, CTX))).toHaveLength(1);
  });
});

// ------------------------------------------------------------
//  S078-3 — LA PORTE EST INTERROGEE AVEC LA FONCTION DE LA LIGNE VISEE.
//
//  La mesure demande une porte qui REFUSE pour une fonction et LAISSE PASSER
//  sans fonction : sans cet ecart, les deux codes rendent la meme carte et
//  rien ne se mesure. Le document Voraussetzung le donne exactement — un
//  P-Sakra-Schein perime, exige de la seule fonction « 150 SA » :
//    · interrogee SANS fonction, la porte juge les fonctions INSCRITES au
//      registre de la personne (`funktionenVon`) — Dora n'en a aucune, donc
//      le papier ne la concerne pas : elle passe ;
//    · interrogee AVEC « 150 SA », le papier est une Voraussetzung de cette
//      fonction, il est perime : elle est refusee, motif en main.
//
//  Dora est au Stammteam de P-NORD mais SANS fonction habituelle (ses
//  cellules n'en portent jamais) : `ueblicheFunktion` rend "" — c'est le seul
//  chemin ou la fonction demandee est vide et ou `platzFuer` choisit donc
//  n'importe quelle ligne ouverte, ici la ligne « 150 SA ».
//
//  Les motifs attendus ne sont pas RECOPIES : le test appelle la porte lui-
//  meme et exige que la carte porte SA reponse, celle de la fonction de la
//  ligne visee.
// ------------------------------------------------------------
const TYP_SA = { id: "T150", name: "P-Sakra-Schein", pflicht: false,
  voraussetzungFuerFunktionen: ["150 SA"] };
const DOK_PERIME = [{ id: "dok-1", mitarbeiterId: "ma-dora", typId: "T150",
  ablaufAm: "2026-01-31", pruefung: "geprueft", geprueftAm: "2025-12-01" }];
const TUER = planungsKontext({ stammdaten: SD, dokumentTypen: [TYP_SA], maDokumente: DOK_PERIME });
const CTX_DOK = { sd: SD, stammdaten: SD, tuerKontext: TUER };
const DORA = MA[2];
const TAG = "2026-09-08";          // le mardi de la semaine du 07.09.2026
/** Neuf semaines : Anna en 150 SA, Bernd en 100 SI, Dora SANS fonction. */
const STIL_OHNE_FN = planungsstil(MONTAGE.map((m) => woche(m, [kasten("P-NORD", 1, [
  zelle("150 SA", "P-Anna Weber"), zelle("100 SI", "P-Bernd Klein"), zelle("", "P-Dora Lang"),
])])), { bis: BIS });

describe("S078-3 — la porte est interrogee avec la fonction de la LIGNE visee", () => {
  it("l ecart est bien dans la porte : refus pour 150 SA, passage sans fonction", () => {
    // Le socle de la mesure, pris sur la porte elle-meme et non suppose.
    expect(darfEingeplantWerden(DORA, { datum: TAG, name: DORA.name }, TUER).erlaubt).toBe(true);
    const mitFn = darfEingeplantWerden(DORA, { datum: TAG, funktion: "150 SA", name: DORA.name }, TUER);
    expect(mitFn.erlaubt).toBe(false);
    expect(mitFn.gruende.length).toBeGreaterThan(0);
  });

  it("la carte individuelle qui vise la ligne 150 SA porte le refus de CETTE fonction", () => {
    // Anna, l habituelle 150 SA, est posee en 200 ARB : la ligne « 150 SA »
    // reste OUVERTE et aucune carte ne la reserve avant Dora.
    const w = woche("2026-09-07", [kasten("P-NORD", 1, [
      zelle("150 SA", ""), zelle("200 ARB", "P-Anna Weber"), zelle("100 SI", "P-Bernd Klein"),
    ])]);
    const carte = vorschlaege(w, 1, STIL_OHNE_FN, CTX_DOK)
      .find((x) => x.art === VORSCHLAG_ART.PERSON && x.daten.namen.includes(DORA.name));
    expect(carte).toBeTruthy();
    // Elle ecrit bien DANS la ligne ouverte, celle qui porte « 150 SA ».
    expect(carte.aenderungen.map((a) => a.zeileRef)).toEqual(["pi:0"]);
    // AVANT : la porte etait interrogee sans fonction, donc gruende === [] et
    // `anwendbar === true` — l ecran promettait une application que `setP`
    // aurait refusee. APRES : la carte porte la reponse de la porte POUR LA
    // FONCTION DE LA LIGNE, mot pour mot.
    const porte = darfEingeplantWerden(DORA, { datum: TAG, funktion: "150 SA", name: DORA.name }, TUER);
    expect(carte.gruende).toEqual(porte.gruende);
    expect(carte.anwendbar).toBe(false);
  });

  it("le geste groupe « Stammteam » porte le meme refus, nomme", () => {
    const w = woche("2026-09-07", [kasten("P-NORD", 1, [
      zelle("150 SA", ""), zelle("200 ARB", "P-Anna Weber"), leer(),
    ])]);
    const team = vorschlaege(w, 1, STIL_OHNE_FN, CTX_DOK)
      .find((x) => x.art === VORSCHLAG_ART.STAMMTEAM);
    expect(team).toBeTruthy();
    expect(team.daten.namen).toContain(DORA.name);
    const porte = darfEingeplantWerden(DORA, { datum: TAG, funktion: "150 SA", name: DORA.name }, TUER);
    // Le geste groupe nomme la personne a cote du motif : sans le nom, l
    // Einsatzleiter lit un refus et ne sait pas pour qui.
    expect(team.gruende).toEqual(porte.gruende.map((g) => ({ ...g, name: DORA.name })));
    expect(team.anwendbar).toBe(false);
  });

  it("une porte qui n exige rien laisse la carte applicable", () => {
    // Le controle negatif : sans le papier perime, le meme plan rend une
    // carte APPLICABLE. La correction n a donc pas ferme la porte pour tous.
    const w = woche("2026-09-07", [kasten("P-NORD", 1, [
      zelle("150 SA", ""), zelle("200 ARB", "P-Anna Weber"), zelle("100 SI", "P-Bernd Klein"),
    ])]);
    const carte = vorschlaege(w, 1, STIL_OHNE_FN, CTX)
      .find((x) => x.art === VORSCHLAG_ART.PERSON && x.daten.namen.includes(DORA.name));
    expect(carte).toBeTruthy();
    expect(carte.gruende).toEqual([]);
    expect(carte.anwendbar).toBe(true);
  });
});
