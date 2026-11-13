// ============================================================
//  S05 · KONF2 (05.09.2026, 21 h) — « Praesenz-Kontrolle : der Mann, der
//  nicht kam », deuxième passage de correction, APRÈS la confirmation
//  ROUGE de la voie 2.
//
//  CE QUE LA CONFIRMATION A RENDU (docs/AUTOPILOT/SZENARIEN-100-LAUF/
//  2026-09-05-KONF2/S05.confirm.json), trois lignes `repariert` :
//
//   · ligne 3 (cloche `au_eingegangen` → dispo:verwaltung) : VRAIE à
//     l'écran, lue au mot près, « AU eingegangen / P-KETTE-S89-ZEUGE ·
//     05.09.26 / Jetzt / Öffnen ». Rien à faire, rien touché ici.
//   · ligne 1 (motif obligatoire + trace praesenz_gesetzt/korrigiert) :
//     NON LUE — aucune ligne Praesenz-Kontrolle ne porte d'acteur P-KETTE,
//     la porte documentaire (`auch_fehlend`, décision 13) refuse tous les
//     témoins faute de documents Pflicht. Blocage d'INSTRUMENT, pas de
//     code : voir `offen` du fix, le sol se sème par l'écran Verwaltung.
//   · ligne 2 (`korrekturFreigabe` rend `grund || true`) : rendue
//     « kein Bildschirm » — « chemin exercé uniquement sur mois clos ».
//
//  EN ALLANT VÉRIFIER CE « KEIN BILDSCHIRM », UN DÉFAUT FRANC EST SORTI, et
//  il explique le verdict mieux que le manque de temps :
//
//      LA LIGNE 2 N'ÉTAIT PAS SEULEMENT INVISIBLE, ELLE ÉTAIT INATTEIGNABLE.
//
//  `anwesenSetzen` posait ses portes dans cet ordre :
//
//      let grund = vorherStatus === s ? vorherGrund : "";
//      if (s === "abwesend" && !zuMon) { …frage() pflicht… }   ← sauté si clos
//      const fehler = praesenzGrundFehler(s, grund);           ← refuse ici
//      …
//      const frei = await korrekturFreigabe(g, …);             ← jamais atteint
//      if (zuMon && typeof frei === "string") grund = frei;    ← code mort
//
//  Sur un mois EN ABSCHLUSS la question n'est volontairement pas posée ici
//  (c'est `korrekturFreigabe` qui l'exige, §5.2 / n°239) — donc `grund`
//  restait vide, donc la garde refusait, donc PERSONNE ne pouvait plus
//  écrire « abwesend » sur un mois clos. Or le n°239 et la décision 16 de
//  Proprietaire disent exactement l'inverse : un mois clos SE corrige, avec un
//  motif et un nom. Et le `return grund || true` de la ligne 2, posé le
//  matin même, n'était jamais atteint depuis cette porte : du code mort
//  derrière un refus. « kein Bildschirm » était la lecture juste d'un
//  chemin que le code ne pouvait pas parcourir.
//
//  Famille : l'ORDRE DES GARDES. Une porte ne refuse pas une réponse
//  qu'elle n'a pas encore demandée. La règle ne bouge pas d'un mot — elle
//  se relit APRÈS la porte qui interroge.
//
//  SECOND DÉFAUT, MÊME FAMILLE, TROISIÈME PORTE. Le fix du matin l'avait
//  nommé et laissé ouvert (« Elles restent SANS motif et SANS trace :
//  c'est la même famille, et c'est le prochain pas évident ») : la
//  Meldung du Sakra (App.jsx, « ⭐ Team melden (Sakra) ») écrit la MÊME
//  clé `anwesen[e.id]` que la Präsenz-Kontrolle (klaerung.js l.173) et
//  reconstruisait l'objet À NEUF — `{st, ts, name, von:"sakra"}`. Le motif
//  consigné par l'Einsatzleitung à 09:34 (« Krank (AU) ») disparaissait au
//  premier pointage du Sakra, sans un mot et sans une ligne de Verlauf :
//  l'homme qu'on plaint redevenait l'homme qu'on sanctionne.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { praesenzGrundFehler, praesenzAktion, praesenzWortlaut } from "../logic.js";
// Z3 (clause 226) : l'autorité unique de la clé des trois anciennes cases.
import { eKey } from "../../zeitbefund/adapter.js";
import { quelle } from "../../../__tests__/_quelle.js";   // T36 MaPlan (train 36) : App.jsx + écrans sortis (src/__tests__/_quelle.js)

const lies = (rel) =>
  readFileSync(new URL(rel, import.meta.url), "utf8").replace(/\r\n/g, "\n");

const PKX = lies("../components/PraesenzKontrolle.jsx");
const APP = quelle();

/** Le bloc `anwesenSetzen` seul — on ne juge pas le reste de l'écran. */
const BLOC = PKX.slice(PKX.indexOf("const anwesenSetzen"),
  PKX.indexOf("const abw = p.real"));

// ------------------------------------------------------------------
//  Le banc rejoue la CHAÎNE DE DÉCISION d'`anwesenSetzen`, avec les VRAIES
//  fonctions de logic.js, dans les deux ordres — l'ancien et le neuf. Ce
//  qu'on mesure n'est pas la règle (elle ne change pas) mais l'ORDRE.
// ------------------------------------------------------------------

/** L'ordre D'AVANT (celui qui a produit le « kein Bildschirm »). */
function porteAlt({ zuMon, vorherStatus = "", vorherGrund = "", s, phrase = "" }) {
  let grund = vorherStatus === s ? vorherGrund : "";
  if (s === "abwesend" && !zuMon) grund = phrase.trim();
  const fehler = praesenzGrundFehler(s, grund);
  if (fehler) return { ecrit: false, refus: fehler };
  const aktion = praesenzAktion({ vorherStatus, vorherGrund, status: s, grund });
  if (!aktion) return { ecrit: false, refus: "" };
  // `korrekturFreigabe` : sur un mois clos elle exige SA phrase et la rend.
  const frei = zuMon ? (phrase.trim() || true) : true;
  if (!frei) return { ecrit: false, refus: "abgebrochen" };
  if (zuMon && typeof frei === "string") grund = frei;
  return { ecrit: true, aktion, grund,
    wortlaut: praesenzWortlaut(s, grund) };
}

/** L'ordre NEUF : la garde encadre la porte au lieu de la précéder. */
function porteNeu({ zuMon, vorherStatus = "", vorherGrund = "", s, phrase = "" }) {
  let grund = vorherStatus === s ? vorherGrund : "";
  if (s === "abwesend" && !zuMon) grund = phrase.trim();
  if (!zuMon) {
    const fehler = praesenzGrundFehler(s, grund);
    if (fehler) return { ecrit: false, refus: fehler };
  }
  const aktion = praesenzAktion({ vorherStatus, vorherGrund, status: s, grund });
  if (!aktion) return { ecrit: false, refus: "" };
  const frei = zuMon ? (phrase.trim() || true) : true;
  if (!frei) return { ecrit: false, refus: "abgebrochen" };
  if (zuMon && typeof frei === "string") grund = frei;
  if (zuMon) {
    const fehler = praesenzGrundFehler(s, grund);
    if (fehler) return { ecrit: false, refus: fehler };
  }
  return { ecrit: true, aktion, grund,
    wortlaut: praesenzWortlaut(s, grund) };
}

describe("S05 KONF2 ① — le mois clos avait cessé d'accepter une absence", () => {
  it("ORDRE D'AVANT : « abwesend » sur un mois CLOS était refusé, toujours", () => {
    // Le geste du scénario, mais au mois d'Abschluss : Kevin constate
    // l'absence après la clôture. La phrase §5.2 est là, prête à être
    // donnée — la garde tombe AVANT qu'on la demande.
    const r = porteAlt({ zuMon: true, vorherStatus: "", s: "abwesend",
      phrase: "Nachtrag: unentschuldigt · nicht erschienen" });
    expect(r.ecrit).toBe(false);
    expect(r.refus).toMatch(/Pflicht/);
  });

  it("et le refus tombait AUSSI quand l'homme passait de présent à absent", () => {
    const r = porteAlt({ zuMon: true, vorherStatus: "anwesend", s: "abwesend",
      phrase: "Krank (AU) — nachgereicht" });
    expect(r.ecrit).toBe(false);
    expect(r.refus).toMatch(/Pflicht/);
  });

  it("ORDRE NEUF : le même geste passe, et la phrase §5.2 EST le motif", () => {
    const r = porteNeu({ zuMon: true, vorherStatus: "", s: "abwesend",
      phrase: "Nachtrag: unentschuldigt · nicht erschienen" });
    expect(r.ecrit).toBe(true);
    expect(r.aktion).toBe("praesenz_gesetzt");
    // C'est très exactement la promesse de la ligne 2 du fix : la même
    // phrase sert au Verlauf ET au dossier, on ne la demande pas deux fois.
    expect(r.grund).toBe("Nachtrag: unentschuldigt · nicht erschienen");
    expect(r.wortlaut).toBe("abwesend · Nachtrag: unentschuldigt · nicht erschienen");
  });

  it("de présent à absent sur un mois clos : correction, avec l'avant et l'après", () => {
    const r = porteNeu({ zuMon: true, vorherStatus: "anwesend", s: "abwesend",
      phrase: "Krank (AU) — nachgereicht" });
    expect(r.ecrit).toBe(true);
    expect(r.aktion).toBe("praesenz_korrigiert");
    expect(praesenzWortlaut("anwesend", "")).toBe("anwesend");
    expect(r.wortlaut).toBe("abwesend · Krank (AU) — nachgereicht");
  });

  it("la garde n'est pas DÉSARMÉE pour autant : une phrase blanche au §5.2 est refusée", () => {
    // `frage({pflicht:true})` rend en principe du texte ; s'il ne reste que
    // du blanc après trim, `korrekturFreigabe` rend `true` (booléen) et le
    // motif est vide. La maison ne demande pas deux poids selon la porte.
    for (const rien of ["", "   ", "\t", "\n  \n"]) {
      const r = porteNeu({ zuMon: true, vorherStatus: "", s: "abwesend", phrase: rien });
      expect(r.ecrit).toBe(false);
      expect(r.refus).toMatch(/Pflicht/);
    }
  });
});

describe("S05 KONF2 ② — le mois OUVERT n'a pas bougé d'un pouce", () => {
  it("« abwesend » sans motif reste refusé, mot pour mot comme ce matin", () => {
    const r = porteNeu({ zuMon: false, vorherStatus: "", s: "abwesend", phrase: "" });
    expect(r.ecrit).toBe(false);
    expect(r.refus).toMatch(/Pflicht/);
    expect(r.refus).toMatch(/Abwesenheit/);
    // et l'ancien ordre disait la même chose : ici rien ne change.
    expect(porteAlt({ zuMon: false, vorherStatus: "", s: "abwesend", phrase: "" }).ecrit)
      .toBe(false);
  });

  it("le geste de 06:02 puis celui de 09:34 : le cœur du scénario est intact", () => {
    const a = porteNeu({ zuMon: false, vorherStatus: "", s: "abwesend",
      phrase: "unentschuldigt · nicht erschienen" });
    expect(a.aktion).toBe("praesenz_gesetzt");
    // 09:34 — le STATUT ne bouge pas, la QUALIFICATION change.
    const b = porteNeu({ zuMon: false, vorherStatus: "abwesend",
      vorherGrund: "unentschuldigt · nicht erschienen",
      s: "abwesend", phrase: "Krank (AU)" });
    expect(b.aktion).toBe("praesenz_korrigiert");
    expect(b.grund).toBe("Krank (AU)");
  });

  it("🟢 anwesend n'accuse personne et ne réclame rien, mois ouvert ou clos", () => {
    expect(porteNeu({ zuMon: false, vorherStatus: "", s: "anwesend" }).ecrit).toBe(true);
    expect(porteNeu({ zuMon: true, vorherStatus: "", s: "anwesend" }).ecrit).toBe(true);
  });

  it("un clic sans effet n'écrit toujours RIEN", () => {
    const r = porteNeu({ zuMon: false, vorherStatus: "abwesend",
      vorherGrund: "Krank (AU)", s: "abwesend", phrase: "Krank (AU)" });
    expect(r.ecrit).toBe(false);
    expect(r.refus).toBe("");
  });
});

describe("S05 KONF2 ③ — l'écran porte bien le nouvel ordre", () => {
  it("la garde du mois OUVERT est encadrée par `if (!zuMon)`", () => {
    expect(BLOC).toMatch(/if \(!zuMon\) \{\n\s+const fehler = praesenzGrundFehler\(s, grund\);/);
  });

  it("la garde se relit APRÈS la porte, une fois le motif du §5.2 recueilli", () => {
    const iFrei = BLOC.indexOf('if (zuMon && typeof frei === "string") grund = frei;');
    const iZweite = BLOC.indexOf("praesenzGrundFehler(s, grund)", iFrei);
    expect(iFrei).toBeGreaterThan(0);
    expect(iZweite).toBeGreaterThan(iFrei);
  });

  it("la règle reste appelée AVANT l'écriture du magasin (garde du matin)", () => {
    // Le banc `agenten-szenario-s05-praesenz-grund-und-spur` tient déjà ce
    // mot : on ne l'a pas desserré en déplaçant la garde.
    const iRegel = PKX.indexOf("praesenzGrundFehler(s, grund)");
    // 24.09 : l'écriture passe par la file (`anwesenSchreiben` → `mutiereAnwesen`).
    // Ce que ce banc tient est l'ORDRE, pas le nom de la plume.
    const iSchreiben = PKX.indexOf("anwesenSchreiben(pk, {");
    expect(iRegel).toBeGreaterThan(0);
    expect(iRegel).toBeLessThan(iSchreiben);
  });

  it("les deux gardes encadrent la porte, jamais l'inverse", () => {
    const iUne = BLOC.indexOf("praesenzGrundFehler(s, grund)");
    const iPorte = BLOC.indexOf('korrekturFreigabe(g, { feld: "anwesenheit"');
    const iDeux = BLOC.indexOf("praesenzGrundFehler(s, grund)", iPorte);
    expect(iUne).toBeLessThan(iPorte);
    expect(iPorte).toBeLessThan(iDeux);
  });

  it("la ligne 2 du fix (`return grund || true`) est TOUJOURS là, et désormais atteignable", () => {
    expect(PKX).toMatch(/return grund \|\| true;/);
    // n°239 non désarmé : la porte du mois clos existe et interroge.
    expect(PKX).toMatch(/if \(!imAbschluss\(g\)\) return true;/);
    // son second appelant n'a pas bougé (contrat booléen intact)
    expect(PKX).toMatch(/&& !\(frei = await korrekturFreigabe\(g, \{ feld: "ist_" \+ feld/);   // 27.10.2026 : toujours lu en booléen — la phrase est gardée pour la porte (ist-eine-regel-drei-schirme)
  });

  it("sur un mois clos on n'écrit toujours qu'UNE ligne de Verlauf", () => {
    // `korrekturFreigabe` a déjà écrit la sienne (`korrektur_*`).
    expect(BLOC).toMatch(/if \(!zuMon\) \{\n\s+logEreignis\(\{/);
  });
});

describe("S05 KONF2 ④ — la troisième porte : la Meldung du Sakra", () => {
  // 29.09.2026 · Z4 — LA FENÊTRE SE FERME SUR UNE BORNE, PLUS SUR UN NOMBRE.
  // Elle comptait 2 400 caractères ; le bloc du Sakra en a gagné huit lignes
  // de commentaire (le troisième argument de `mutiereAnwesen`, qui donne enfin
  // son équipe et son jour à `sakraFehler`), et la ligne cherchée est tombée
  // hors du cadre. L'élargir à 4 200 aurait seulement repoussé le jour où le
  // même banc rougira sur un code juste : un nombre ne décrit pas un bloc, il
  // décrit sa taille le jour où on l'a mesuré. Les deux bornes sont donc des
  // ANCRES — le titre du bloc, et le premier élément qui le suit à l'écran —,
  // et toutes deux sont VÉRIFIÉES : `slice(a, -1)` rendrait tout le fichier,
  // donc un vert qui trouve forcément ce qu'il cherche. Les assertions qui
  // suivent sont INCHANGÉES. (Même correction dans `agenten-e38`, même bloc.)
  const TEAM_VON = APP.indexOf("Team melden (Sakra):");
  const TEAM_BIS = APP.indexOf('data-testid="mc-ln-nachweis"', TEAM_VON);
  if (TEAM_VON < 0 || TEAM_BIS <= TEAM_VON) {
    throw new Error("Bloc « Team melden (Sakra) » introuvable dans App.jsx : "
      + `début=${TEAM_VON}, fin=${TEAM_BIS}. Le banc refuse de mesurer une fenêtre fausse.`);
  }
  const TEAM = APP.slice(TEAM_VON, TEAM_BIS);

  // 29.09.2026 · Z3 (clause 226) — LE FAIT PROUVÉ NE CHANGE PAS, LA PREUVE
  // DEVIENT MEILLEURE. Cette assertion épinglait la clé de `klaerung.js` par
  // un motif sur son template literal. Depuis Z3, `praesenzVergleich` ne
  // fabrique plus sa clé : il la demande à `zeitbefund/adapter.js#eKey`, la
  // seule autorité de la maison sur cette forme (n°323). On n'assouplit rien —
  // on EXÉCUTE la formule au lieu de la relire, ce qu'un motif sur du texte ne
  // saurait faire, et on épingle en plus que la lecture à la main a disparu.
  it("elle écrit bien la MÊME clé que la Präsenz-Kontrolle — donc elle écrase", () => {
    // Le Sakra écrit `anwesen[k2.id]` ; `e.id` de `weekEinsaetze` vaut
    // `${week.tag}_${bi}_${d}_${pi}` (lib/woche.js). La Präsenz-Kontrolle lit
    // désormais par `eKey(...)` — et c'est EXACTEMENT la même chaîne.
    expect(eKey("KW37", 1, 2, 3)).toBe("KW37_1_2_3");
    const KL = lies("../../ln/klaerung.js");
    expect(KL, "la Klärung passe par la carte des Zeitbefunde")
      .toMatch(/karteOder\(befund, \{ ist, anwesen, durchfuehrung, antraege \}\)/);
    expect(KL, "et ne refabrique plus la clé à la main")
      .not.toMatch(/anwesen\[`\$\{week\.tag\}/);
    // 24.09 (n°449) : même case, autre plume — `mutiereAnwesen(k2.id, …)`.
    expect(TEAM).toMatch(/mutiereAnwesen\(k2\.id,\{/);
  });

  it("le motif de l'Einsatzleitung n'est plus effacé par le pointage du Sakra", () => {
    expect(TEAM).toMatch(/grund:\(s==="abwesend"&&vorher2&&vorher2\.grund\)\|\|null/);
    // et la Meldung reste reconnaissable comme telle (n°322, Bloc 7)
    expect(TEAM).toMatch(/von:"sakra"/);
  });

  it("la conservation ne vaut QUE pour une absence : présent efface le motif", () => {
    // même arithmétique que la ligne d'App.jsx, jouée ici en clair.
    const garder = (s, alt) => (s === "abwesend" && alt && alt.grund) || null;
    expect(garder("abwesend", { st: "abwesend", grund: "Krank (AU)" })).toBe("Krank (AU)");
    expect(garder("anwesend", { st: "abwesend", grund: "Krank (AU)" })).toBe(null);
    // une ancienne entrée en CHAÎNE nue n'a pas de champ : elle ne casse rien
    expect(garder("abwesend", null)).toBe(null);
  });

  it("le Sakra ne peut pas écrire non plus quand l'écran est en lecture seule", () => {
    expect(TEAM).toMatch(/if\(nurLesen\)return sperrHinweis\(\);/);
  });
});
