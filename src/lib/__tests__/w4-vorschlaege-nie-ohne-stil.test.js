// ============================================================
//  W4 · 29.09.2026 (clause 241 ④) — ETAGE UNITE : LES PROPOSITIONS.
//
//  Ce que ce banc epingle :
//   ① SANS STYLE, AUCUNE PROPOSITION — seulement l'avertissement qui le
//      dit, avec son compte. Une « habitude » fabriquee sur deux semaines
//      est une valeur inventee, et personne a l'ecran ne pourrait le voir.
//   ② LA PORTE EST INTERROGEE AVANT DE PROPOSER, ET SON REFUS EST RENDU.
//      Une proposition bloquee reste VISIBLE, `anwendbar` faux, motif en
//      main — cacher serait le filtre silencieux chasse deux fois (n°325,
//      n°409).
//   ③ LE MOIS CLOS ET LA LECTURE SEULE SONT DES OBSTACLES NOMMES, pas des
//      disparitions.
//   ④ UN REFUS SE SOUVIENT : la cle est stable et `abgelehnt` la retire.
//   ⑤ LES ECRITURES VISENT LA BONNE LIGNE : la ligne OUVERTE de la bonne
//      fonction d'abord, une ligne vide ensuite, une ligne NEUVE en
//      dernier — exactement ce que fait « 1-Klick einplanen ».
//   ⑥ ON NE PROPOSE PAS QUELQU'UN QUI EST DEJA LA, ni deux fois la meme
//      personne, ni une fonction qu'on ne connait pas (elle reste VIDE).
//
//  Fixtures INVENTEES, aucune donnee personnelle.
// ============================================================
import { describe, it, expect } from "vitest";
import { planungsstil } from "../planungsstil.js";
import {
  vorschlaege, vorschlagSchluessel, VORSCHLAG_ART, HINDERNIS,
  ablehnungMerken, abgelehnteFuer, ablehnungZuruecknehmen,
} from "../planungsVorschlaege.js";
import { planungsKontext, SPERRE } from "../../modules/einsatzsteuerung/logic.js";

const MA = [
  { id: "ma-anna", name: "Anna Weber", start: "Beispielweg 7, 64546 Rodgau" },
  { id: "ma-bernd", name: "Bernd Klein", start: "Musterweg 5, 55116 Mainz" },
  { id: "ma-dora", name: "Dora Lang", start: "Feldstr. 2, 63067 Offenbach" },
  { id: "ma-elias", name: "Elias Roth", start: "" },
];
const SD = { mitarbeiter: MA };

const MONTAGE = ["2026-07-06", "2026-07-13", "2026-07-20", "2026-07-27",
  "2026-08-03", "2026-08-10", "2026-08-17", "2026-08-24", "2026-08-31"];
const BIS = "2026-09-07";

const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
const zelle = (funktion, gemeldet, abgerechnet = "") =>
  ({ funktion, gemeldet, abgerechnet, auto: "" });

function kasten(titel, tag, uhrzeit, kunde, lignes) {
  const days = Array(7).fill(null).map(() => ({ uhrzeit: "", kunde: "", anr: "" }));
  days[tag] = { uhrzeit, kunde, anr: "" };
  const titles = Array(7).fill("");
  titles[tag] = titel;
  const pers = lignes.map((l) => {
    const perDay = Array(7).fill(null).map(() => leer());
    perDay[tag] = l;
    return { perDay };
  });
  return { addr: "Bahnhofstr. 1, 63067 Offenbach", rechnr: "", titles, days, pers, mat: [] };
}
const woche = (monday, bloecke) => ({ tag: `KW-${monday}`, monday, blocks: bloecke });

/** Neuf semaines : Anna (150 SA), Bernd (100 SI), Dora (200 ARB) presque
 *  toujours ; Elias trois fois. */
function geschichte() {
  return MONTAGE.map((m, i) => {
    const l = [zelle("150 SA", "Anna Weber"), zelle("100 SI", "Bernd Klein"),
      zelle("200 ARB", "Dora Lang")];
    if (i % 3 === 0) l.push(zelle("200 ARB", "Elias Roth"));
    return woche(m, [kasten("P-NORD", 1, "07:00-15:00", "InfraGO", l)]);
  });
}

const STIL = planungsstil(geschichte(), { bis: BIS });
const TUER = planungsKontext({ stammdaten: SD });
const CTX = { sd: SD, stammdaten: SD, tuerKontext: TUER };

/** La semaine A PLANIFIER : le lundi, un Kasten « P-NORD », rien de pose. */
const neueWoche = (lignes = []) => woche("2026-09-07", [
  kasten("P-NORD", 1, "07:00-15:00", "InfraGO", lignes.length ? lignes : [leer()]),
]);

describe("W4 ① — sans style, aucune proposition, et on le dit", () => {
  it("deux semaines d'histoire : un seul avertissement, aucune ecriture", () => {
    const maigre = planungsstil(geschichte().slice(0, 2), { bis: BIS });
    const v = vorschlaege(neueWoche(), 1, maigre, CTX);
    expect(v).toHaveLength(1);
    expect(v[0].art).toBe(VORSCHLAG_ART.WARNUNG);
    expect(v[0].titelSchluessel).toBe("Kein Stil erkennbar");
    expect(v[0].daten.wochen).toBe(2);
    expect(v[0].daten.schwelle).toBe(3);
    expect(v[0].aenderungen).toEqual([]);
    expect(v[0].anwendbar).toBe(false);
    expect(v[0].vertrauen).toBeNull();
  });

  it("un chantier sans passe : l'avertissement le NOMME, il ne se tait pas", () => {
    const w = woche("2026-09-07", [kasten("P-NEU", 1, "07:00-15:00", "Andere", [leer()])]);
    const v = vorschlaege(w, 1, STIL, CTX);
    expect(v).toHaveLength(1);
    expect(v[0].art).toBe(VORSCHLAG_ART.WARNUNG);
    expect(v[0].daten.baustelle).toBe("P-NEU");
  });

  it("un jour SANS Schicht ne rend rien — et c'est un fait, pas un refus", () => {
    expect(vorschlaege(neueWoche(), 4, STIL, CTX)).toEqual([]);
    expect(vorschlaege(null, 1, STIL, CTX)).toEqual([]);
    expect(vorschlaege(neueWoche(), 9, STIL, CTX)).toEqual([]);
    expect(() => vorschlaege(neueWoche(), 1, null, CTX)).not.toThrow();
  });
});

describe("W4 ② — ce que le style propose pour le jour", () => {
  const V = vorschlaege(neueWoche(), 1, STIL, CTX);
  const parArt = (a) => V.filter((x) => x.art === a);

  it("l'equipe habituelle est proposee d'un seul geste, avec sa base", () => {
    const t = parArt(VORSCHLAG_ART.STAMMTEAM);
    expect(t).toHaveLength(1);
    expect(t[0].daten.namen.sort()).toEqual(["Anna Weber", "Bernd Klein", "Dora Lang"]);
    expect(t[0].basis.vonWochen).toBe(9);
    expect(t[0].basis.wochen).toBe(9);
    expect(t[0].vertrauen).toBeCloseTo(1, 10);
    expect(t[0].anwendbar).toBe(true);
    expect(t[0].aenderungen.length).toBeGreaterThanOrEqual(3);
  });

  it("chaque personne habituelle est AUSSI proposee seule — on peut en prendre une", () => {
    const p = parArt(VORSCHLAG_ART.PERSON).map((x) => x.daten.namen[0]).sort();
    // Anna porte DEJA sa carte « Sakra wie sonst » : une personne n'a qu'une
    // carte, sinon le meme geste s'affiche deux fois.
    expect(p).toEqual(["Bernd Klein", "Dora Lang"]);
    expect(parArt(VORSCHLAG_ART.SAKRA)[0].daten.namen).toEqual(["Anna Weber"]);
    // Elias, trois semaines sur neuf, n'est PAS une habitude.
    expect(p).not.toContain("Elias Roth");
    // …mais le geste GROUPE, lui, couvre bien tout ce qui manque au plan.
    expect(parArt(VORSCHLAG_ART.STAMMTEAM)[0].daten.namen).toContain("Anna Weber");
  });

  it("le Sakra manquant est propose, parce que c'est lui qui le tient ici", () => {
    const s = parArt(VORSCHLAG_ART.SAKRA);
    expect(s).toHaveLength(1);
    expect(s[0].daten.namen).toEqual(["Anna Weber"]);
    expect(s[0].daten.funktion).toBe("150 SA");
  });

  it("une fonction OUVERTE se remplit par celui qui la tenait, et la ligne visee est la SIENNE", () => {
    const w = neueWoche([zelle("100 SI", ""), leer()]);
    const v = vorschlaege(w, 1, STIL, CTX);
    const l = v.find((x) => x.art === VORSCHLAG_ART.LUECKE);
    expect(l).toBeTruthy();
    expect(l.daten.namen).toEqual(["Bernd Klein"]);
    const pose = l.aenderungen.find((a) => a.feld === "gemeldet");
    expect(pose.pi).toBe(0);
    expect(pose.neueZeile).toBe(false);
    expect(pose.maId).toBe("ma-bernd");
    // La fonction est DEJA sur la ligne : on ne la repose pas.
    expect(l.aenderungen.some((a) => a.feld === "funktion")).toBe(false);
  });

  it("une fonction ouverte SANS habitude devient un avertissement nomme, jamais un nom au hasard", () => {
    const w = neueWoche([zelle("325 BÜP", "")]);
    const v = vorschlaege(w, 1, STIL, CTX);
    const a = v.find((x) => x.titelSchluessel === "Funktion ohne Namen");
    expect(a).toBeTruthy();
    expect(a.daten.funktionKurz).toBe("BÜP");
    expect(a.aenderungen).toEqual([]);
  });

  it("l'ordre des familles est celui de l'urgence : le trou, puis le Sakra, puis le reste", () => {
    const w = neueWoche([zelle("100 SI", ""), leer()]);
    const arten = vorschlaege(w, 1, STIL, CTX).map((x) => x.art);
    expect(arten.indexOf(VORSCHLAG_ART.LUECKE)).toBe(0);
    expect(arten.indexOf(VORSCHLAG_ART.SAKRA))
      .toBeLessThan(arten.lastIndexOf(VORSCHLAG_ART.PERSON));
  });
});

describe("W4 ③ — la porte, le mois clos et la lecture seule : nommes, jamais muets", () => {
  it("un conge approuve bloque la proposition — elle reste VISIBLE avec son motif", () => {
    const tuer = planungsKontext({
      stammdaten: SD,
      antraege: [{ typ: "urlaub", status: "genehmigt", mitarbeiterId: "ma-anna",
        von: "2026-09-07", bis: "2026-09-11" }],
    });
    const v = vorschlaege(neueWoche(), 1, STIL, { ...CTX, tuerKontext: tuer });
    // Anna porte sa carte « Sakra wie sonst » — elle reste VISIBLE, refusee,
    // avec le motif que la porte a donne.
    const anna = v.find((x) => (x.daten.namen || []).includes("Anna Weber")
      && x.art !== VORSCHLAG_ART.STAMMTEAM);
    expect(anna).toBeTruthy();
    expect(anna.anwendbar).toBe(false);
    expect(anna.gruende.map((g) => g.code)).toContain(SPERRE.ABWESEND);
    // Les autres ne sont PAS punis pour elle.
    const bernd = v.find((x) => x.art === VORSCHLAG_ART.PERSON && x.daten.namen[0] === "Bernd Klein");
    expect(bernd.anwendbar).toBe(true);
    // Le geste groupe porte le motif ET LE NOM de celui qu'il concerne.
    const team = v.find((x) => x.art === VORSCHLAG_ART.STAMMTEAM);
    expect(team.anwendbar).toBe(false);
    expect(team.gruende.find((g) => g.code === SPERRE.ABWESEND).name).toBe("Anna Weber");
  });

  it("le mois clos est un OBSTACLE nomme — la proposition ne disparait pas", () => {
    const v = vorschlaege(neueWoche(), 1, STIL, { ...CTX, monatGesperrt: () => true });
    const p = v.find((x) => x.art === VORSCHLAG_ART.PERSON);
    expect(p.hindernis).toBe(HINDERNIS.MONAT);
    expect(p.anwendbar).toBe(false);
    expect(p.aenderungen.length).toBeGreaterThan(0);   // le geste est PRET, il est refuse
  });

  it("en lecture seule, tout est visible et rien n'est applicable", () => {
    const v = vorschlaege(neueWoche(), 1, STIL, { ...CTX, nurLesen: true });
    expect(v.filter((x) => x.art !== VORSCHLAG_ART.WARNUNG).every((x) => !x.anwendbar)).toBe(true);
    expect(v.filter((x) => x.hindernis === HINDERNIS.NUR_LESEN).length).toBeGreaterThan(0);
  });

  it("sans contexte de porte, on ne FABRIQUE aucun refus", () => {
    const v = vorschlaege(neueWoche(), 1, STIL, { sd: SD });
    expect(v.find((x) => x.art === VORSCHLAG_ART.PERSON).gruende).toEqual([]);
  });
});

describe("W4 ④ — un refus se souvient, et sa cle est stable", () => {
  it("la cle ne depend ni de l'horloge ni de l'ordre des noms", () => {
    const a = vorschlaege(neueWoche(), 1, STIL, CTX);
    const b = vorschlaege(neueWoche(), 1, STIL, CTX);
    expect(a.map((x) => x.schluessel)).toEqual(b.map((x) => x.schluessel));
    expect(vorschlagSchluessel({ art: "x", weekTag: "K", bi: 0, d: 1, daten: { namen: ["B", "A"] } }))
      .toBe(vorschlagSchluessel({ art: "x", weekTag: "K", bi: 0, d: 1, daten: { namen: ["A", "B"] } }));
  });

  it("`abgelehnt` retire EXACTEMENT la proposition refusee, et aucune autre", () => {
    const tous = vorschlaege(neueWoche(), 1, STIL, CTX);
    const cible = tous.find((x) => x.art === VORSCHLAG_ART.STAMMTEAM);
    const reste = vorschlaege(neueWoche(), 1, STIL, { ...CTX, abgelehnt: [cible.schluessel] });
    expect(reste.map((x) => x.schluessel)).not.toContain(cible.schluessel);
    expect(reste.length).toBe(tous.length - 1);
  });

  it("la memoire est PAR SEMAINE, et elle se reprend", () => {
    const tous = vorschlaege(neueWoche(), 1, STIL, CTX);
    const cible = tous.find((x) => x.art === VORSCHLAG_ART.STAMMTEAM);
    let z = {};
    z = ablehnungMerken(z, cible);
    expect(abgelehnteFuer(z, cible.weekTag)).toEqual([cible.schluessel]);
    // Deux fois le meme refus n'entre qu'une fois.
    z = ablehnungMerken(z, cible);
    expect(abgelehnteFuer(z, cible.weekTag)).toHaveLength(1);
    // Une AUTRE semaine n'herite de rien : une habitude refusee lundi peut
    // etre la bonne la semaine suivante.
    expect(abgelehnteFuer(z, "KW-2026-09-14")).toEqual([]);
    // Et le refus se reprend — sinon ce serait la seule decision du panneau
    // qu'on ne peut pas annuler.
    z = ablehnungZuruecknehmen(z, cible);
    expect(abgelehnteFuer(z, cible.weekTag)).toEqual([]);
    // Rien ne tombe sur des entrees vides.
    expect(ablehnungMerken(null, null)).toEqual({});
    expect(abgelehnteFuer(null, "")).toEqual([]);
    expect(ablehnungZuruecknehmen(null, cible)).toEqual({});
  });
});

describe("W4 ⑤⑥ — la bonne ligne, et jamais deux fois la meme personne", () => {
  it("sans ligne libre, l'ecriture demande une ligne NEUVE et le dit", () => {
    const w = neueWoche([zelle("150 SA", "Anna Weber")]);
    const v = vorschlaege(w, 1, STIL, CTX);
    const p = v.find((x) => x.art === VORSCHLAG_ART.PERSON);
    const pose = p.aenderungen.find((a) => a.feld === "funktion") || p.aenderungen[0];
    expect(pose.neueZeile).toBe(true);
    expect(pose.pi).toBeNull();
  });

  it("une personne DEJA posee n'est jamais reproposee", () => {
    const w = neueWoche([zelle("150 SA", "Anna Weber"), leer()]);
    const v = vorschlaege(w, 1, STIL, CTX);
    expect(v.flatMap((x) => x.daten.namen || [])).not.toContain("Anna Weber");
    // …et le Sakra n'est plus reclame, parce qu'il est la.
    expect(v.some((x) => x.art === VORSCHLAG_ART.SAKRA)).toBe(false);
    expect(v.some((x) => x.titelSchluessel === "Kein Sakra im Team")).toBe(false);
  });

  it("un « abgerechnet als » compte comme presence — c'est lui qui sera la", () => {
    const w = neueWoche([zelle("150 SA", "Zoe Brandt", "Anna Weber"), leer()]);
    const v = vorschlaege(w, 1, STIL, CTX);
    expect(v.flatMap((x) => x.daten.namen || [])).not.toContain("Anna Weber");
  });

  it("deux propositions individuelles ne visent jamais la MEME ligne libre", () => {
    const w = neueWoche([leer(), leer()]);
    const v = vorschlaege(w, 1, STIL, CTX).filter((x) => x.art === VORSCHLAG_ART.PERSON);
    const cibles = v.map((x) => x.aenderungen.find((a) => a.feld === "gemeldet").pi)
      .filter((x) => x != null);
    expect(new Set(cibles).size).toBe(cibles.length);
  });

  it("une fonction habituelle inconnue reste VIDE — on n'invente pas une qualification", () => {
    // Un site ou personne n'a jamais porte de code de fonction.
    const w2 = MONTAGE.slice(0, 5).map((m) => woche(m, [
      kasten("P-OHNE", 2, "08:00-16:00", "X", [zelle("", "Dora Lang")]),
    ]));
    const s2 = planungsstil(w2, { bis: BIS });
    const neu = woche("2026-09-07", [kasten("P-OHNE", 2, "08:00-16:00", "X", [leer()])]);
    const v = vorschlaege(neu, 2, s2, CTX).find((x) => x.art === VORSCHLAG_ART.PERSON);
    expect(v).toBeTruthy();
    expect(v.daten.funktion).toBe("");
    expect(v.aenderungen.every((a) => a.feld !== "funktion")).toBe(true);
  });
});
