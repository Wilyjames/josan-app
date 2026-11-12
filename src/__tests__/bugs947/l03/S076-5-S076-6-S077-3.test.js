// BUGS-947 / L03 — S076-5, S076-6 (planBild.js) et S077-3 (planNachricht.js)
//
// S076-5 : UNE SEMAINE SANS EINSATZ RENDAIT UNE HAUTEUR -INFINITY.
//   `tage` ne garde que les journees PORTANT une Schicht ; une semaine qui n
//   en a aucune laisse `spalten` vide, et `Math.max()` sans argument rend
//   -Infinity. La hauteur de la feuille devenait -Infinity, et `canvas.height
//   = -Infinity` ne peint rien.
//
// S076-6 : L IMAGE OUBLIAIT LA ROUTE QUE LE TEXTE DONNE.
//   Le message ecrit « ➡️ Route: … » ; la carte s arretait au Treffpunkt.
//   Deux documents pour la MEME Schicht, et l un prive l homme du lien qui le
//   mene au point de rendez-vous.
//
// S077-3 : LE MEME HOMME DEUX FOIS DANS L EQUIPE, ET LUI-MEME PARMI SES
//   PROPRES CHAUFFEURS. `teamFunktion` et `drivers` se tenaient sur le nom
//   BRUT de la cellule : deux graphies du meme nom etaient deux personnes, et
//   l exclusion du destinataire ne tombait que sur la graphie exacte.
import { describe, it, expect } from "vitest";
import { planModell, planNachricht } from "../../../lib/planNachricht.js";
import { planBildLayout, kartenRubriken } from "../../../lib/planBild.js";
import { emptyBlock, weekEinsaetze } from "../../../lib/woche.js";

const MO = 0;
const T = (s) => s;
const messe = (s) => String(s).length * 14;
const SD = { mitarbeiter: [
  { id: "m1", name: "P-Hans Mueller", tel: "49111" },
  { id: "m2", name: "P-Ida Jung", tel: "49222" },
] };
const LEER = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
/** Une ligne de Kasten : une cellule le lundi, le reste vide. */
function pers(funktion, name, auto = "") {
  const perDay = Array.from({ length: 7 }, LEER);
  perDay[MO] = { funktion, gemeldet: name, abgerechnet: "", auto };
  return { perDay };
}
function woche(lignes) {
  const b = emptyBlock();
  b.addr = "Bahnhofstr. 1, 50667 Köln";
  b.titles[MO] = "P-BAU-S076";
  b.days[MO] = { ...b.days[MO], uhrzeit: "07:00-15:00", kunde: "InfraGO", anr: "A-076",
    tp: "Parkplatz Nord", ap: "Herr Bauleiter" };
  b.pers = lignes;
  return { tag: "17.08-23.08.26", monday: new Date(2026, 7, 17).toISOString(), blocks: [b] };
}
const modell = (name, w) => planModell(name, w, weekEinsaetze(w), 0, {}, SD);

describe("S076-5 — une semaine sans aucun Einsatz garde une hauteur reelle", () => {
  // Le Kasten existe, il a une adresse et un titre, mais AUCUNE cellule n est
  // remplie : `weekEinsaetze` ne rend donc aucun Einsatz.
  const w = woche([pers("", ""), pers("", "")]);
  const P = modell("P-Hans Mueller", w);

  it("le modele est bien vide — le point de depart du defaut", () => {
    expect(P.tage).toEqual([]);
    expect(P.anzahl).toBe(0);
  });

  it("la feuille a une hauteur FINIE et positive", () => {
    const L = planBildLayout(P, T, messe);
    // AVANT : `Math.max()` sur une liste vide rendait -Infinity, la hauteur du
    // pied devenait -Infinity, `Math.ceil` la gardait telle quelle, et
    // `planBildLayout` trouvait son rapport satisfait du premier coup.
    expect(Number.isFinite(L.hoehe)).toBe(true);
    expect(L.hoehe).toBeGreaterThan(0);
    expect(L.breite).toBeGreaterThan(0);
    // Et toutes les ordonnees peintes restent finies : une seule -Infinity
    // dans `ops` suffirait a casser le trace.
    for (const o of L.ops) {
      if (o.y != null) expect(Number.isFinite(o.y), `y de ${o.art}`).toBe(true);
      if (o.h != null) expect(Number.isFinite(o.h), `h de ${o.art}`).toBe(true);
    }
    expect(L.karten).toEqual([]);
  });

  it("une semaine QUI a des Einsaetze garde exactement la hauteur d avant", () => {
    // Le controle : le plancher 0 ne doit rien changer des que la grille
    // existe, puisque toute hauteur de colonne y est positive.
    const w2 = woche([pers("100 SI", "P-Hans Mueller")]);
    const L = planBildLayout(modell("P-Hans Mueller", w2), T, messe);
    expect(L.karten).toHaveLength(1);
    expect(L.hoehe).toBeGreaterThan(L.karten[0].y + L.karten[0].hoehe);
  });
});

// S076-6 est REFUSE, et le motif est dans le code (planBild.js, rubrique du
// lieu) : l'omission de la route sur l'image est une decision de le propriétaire du
// 12.10.2026, tenue par le banc `plan-als-bild` (« ni l'image ni sa legende
// ne portent d'URL »). Le banc ci-dessous ne fait que CONSTATER la decision,
// pour qu'une relecture future ne la reprenne pas pour un oubli.
describe("S076-6 — l image sans route est une decision, pas un oubli", () => {
  const w = woche([pers("100 SI", "P-Hans Mueller")]);
  const P = modell("P-Hans Mueller", w);
  const e = P.tage[0].einsaetze[0];

  it("le TEXTE porte la route ; la CARTE ne la porte pas, et c est voulu", () => {
    expect(e.route).toBeTruthy();
    expect(planNachricht("P-Hans Mueller", w, weekEinsaetze(w), 0, {}, SD))
      .toContain(`Route: ${e.route}`);
    const ort = kartenRubriken(e, T).find((r) => r.titel === "Ort");
    expect(ort.zeilen.some((z) => z.label === "Route")).toBe(false);
    // Et aucune URL nulle part sur la carte : c'est la promesse du banc
    // `plan-als-bild`, reprise ici pour que les deux la tiennent.
    const tout = kartenRubriken(e, T).flatMap((r) => r.zeilen.map((z) => z.text)).join("\n");
    expect(tout).not.toContain("https://");
  });
});

describe("S077-3 — un nom est une clef, pas une chaine brute", () => {
  // Hans est le destinataire. Ida est ecrite DEUX fois sur le Kasten, avec
  // deux graphies ; Hans lui-meme y figure une seconde fois en minuscules et
  // avec une espace en trop — la saisie de deux ecrans differents.
  const w = woche([
    pers("100 SI", "P-Hans Mueller", "X"),
    pers("150 SA", "P-Ida Jung"),
    pers("200 ARB", " p-ida jung "),
    pers("200 ARB", " p-hans mueller "),
  ]);
  const P = modell("P-Hans Mueller", w);
  const e = P.tage[0].einsaetze[0];

  it("l equipe ne nomme chaque personne qu une fois, et jamais le destinataire", () => {
    // AVANT : team valait [« P-Ida Jung », « p-ida jung », « p-hans mueller »]
    // — Ida deux fois, et Hans dans sa propre equipe.
    expect(e.team.map((p) => p.name)).toEqual(["P-Ida Jung"]);
    // La premiere graphie vue garde la main, et sa fonction est celle de SA
    // cellule : le nom affiche reste celui du Kasten.
    expect(e.team[0].funktion).toBe("150 SA");
    // 21.10.2026, Wortlaut 552 : Hans tient le 100 SI, il lit des NOMS (« juste
    // les noms des collegues »). Le numéro trouvé par la clef reste celui que
    // lit un Sakra, un SAS ou un BÜP : le même Kasten vu par Ida (150 SA).
    expect(e.team[0].tel).toBe("");
    const vuDIda = modell("P-Ida Jung", w).tage[0].einsaetze[0];
    expect(vuDIda.team.map((p) => [p.name, p.tel])).toEqual([["P-Hans Mueller", "49111"]]);
  });

  it("le destinataire n est jamais son propre passager", () => {
    // Hans conduit : la branche `du` prend la main. (Wortlaut 552 : la ligne
    // du véhicule est toujours là, `keins` dit quand personne n'a de voiture.)
    expect(e.fahrzeug).toEqual({ du: true, mit: [], keins: false });
    // LE CAS QUI COMPTE : la cellule LUE d Ida ne porte PAS l auto, c est sa
    // SECONDE graphie qui le porte. La branche `du` ne prend donc pas la main
    // et `drivers` est consulte — avec Ida dedans, sous l autre graphie.
    const w2 = woche([
      pers("150 SA", "P-Ida Jung"),
      pers("200 ARB", " p-ida jung ", "X"),
    ]);
    const vuDIda = modell("P-Ida Jung", w2).tage[0].einsaetze[0];
    // 21.10.2026, Wortlaut 552 : deux lignes du même homme sur la même Schicht
    // sont UNE présence (clause 311) ; la voiture de la seconde est donc la
    // sienne, et elle le lit : « Du fährst ». Ce qui reste interdit est le
    // défaut S077-3 lui-même, ci-dessous : se lire comme son propre passager.
    expect(vuDIda.fahrzeug.du).toBe(true);
    // AVANT : drivers n etait JAMAIS filtre du destinataire, et sa seconde
    // graphie revenait dans « Fahrgemeinschaft: mit … ». Ida lisait son
    // propre nom dans la liste de ceux qui la transportent.
    const mit = ((vuDIda.fahrzeug || {}).mit || []).map((x) => x.name);
    expect(mit).toEqual([]);
    const texte = planNachricht("P-Ida Jung", w2, weekEinsaetze(w2), 0, {}, SD);
    expect(texte).not.toMatch(/Fahrgemeinschaft: mit .*[Ii]da/);
  });

  it("deux personnes DIFFERENTES restent deux chauffeurs", () => {
    // Le controle : la clef ote les doublons, elle ne fusionne pas deux hommes.
    const w2 = woche([
      pers("100 SI", "P-Hans Mueller"),
      pers("150 SA", "P-Ida Jung", "X"),
      pers("200 ARB", "P-Jens Kurz", "X"),
    ]);
    const vu = modell("P-Hans Mueller", w2).tage[0].einsaetze[0];
    expect(vu.fahrzeug.du).toBe(false);
    expect(vu.fahrzeug.mit.map((p) => p.name)).toEqual(["P-Ida Jung", "P-Jens Kurz"]);
    expect(vu.team.map((p) => p.name)).toEqual(["P-Ida Jung", "P-Jens Kurz"]);
  });
});
