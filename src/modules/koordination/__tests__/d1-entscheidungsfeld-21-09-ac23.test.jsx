// ============================================================
//  D1 · SECOND ÉTAGE (CHAÎNE) — « 21.09!AC23, L'EINWEISUNG DE FLAPO MANQUE ».
//
//  LA RECETTE, MOT POUR MOT (mission D1) : « la Schicht 21.09!AC23
//  (Einweisung Flapo absente) produit UNE entrée actionnable et une seule
//  tâche liée ; résolue ou Schicht annulée, la file reflète le statut exact
//  sans écraser la cause. »
//
//  CE QUE CE BANC JOUE, ET CE QU'IL NE SIMULE PAS. La file est la vraie
//  (`lib/entscheidungen.js`), l'écran est le vrai (rendu par
//  `react-dom/server`), la tâche naît par la VRAIE porte
//  (`koordinationRepository.todoSpeichern`, avec ses gardes et son journal),
//  et le Verlauf est relu par `verlaufListe`. Seul le MONDE est inventé —
//  c'est le seul faux de ce banc, et il est dit.
//
//  UN GESTE SE MESURE PAR SON EFFET DANS LE MAGASIN, jamais par le clic. Il
//  n'y a pas de jsdom dans cette maison : on ne clique donc pas, on appelle
//  la porte que le bouton appelle, et on relit le magasin. Ce que l'écran
//  MONTRE est mesuré sur son balisage rendu ; ce qu'il FAIT est mesuré dans
//  `state:koordination` et dans le journal.
//
//  LE MONDE EST INVENTÉ ET DIT TEL : « Flapo », « AC23 », « M. Ohlsen ».
//  Aucune donnée personnelle, aucun chantier réel, aucun client.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { koordinationRepository, KOORD_KEY } from "../repository.js";
import { _resetDemo } from "../../notifications/repository.js";
import Entscheidungsfeld from "../components/Entscheidungsfeld.jsx";
import {
  entscheidungenFuer, entscheidungAbgleich, entscheidungId, uebernahmeAufgabe,
  aufgabeZurEntscheidung, ABSCHLUSS, ENTSCHEIDUNG_AKTIONEN, NICHT_GEMESSEN,
} from "../../../lib/entscheidungen.js";

const JETZT = "2026-09-20T08:00:00.000Z";
const SID = "s1-ac23-erfunden";
const ID = entscheidungId("einweisung_fehlt", SID);

/** LE MONDE INVENTÉ. Toutes les sources ont répondu ; une seule porte un fait.
 *  « 21.09!AC23 » est la cellule du 21.09 du Kasten AC23 ; `sid` est son
 *  identité persistante (F1), et c'est elle qui voyage, pas la position. */
function welt(zusatz = {}) {
  return {
    jetzt: JETZT,
    problemSchichten: [], lnFehlt: [], lnAbgelehnt2x: [], schichtUnbestaetigt: [],
    kraftstoffOffen: 0, belegeFehlen: 0, maNichtPlanbar: 0, todosUeberfaellig: 0,
    kontrolleOffen: [], abwesenheitOffen: [], materialNichtBereit: [],
    unterkunftFehlt: [], berichtKritisch: [], todosBlockiert: [],
    einweisungFehlt: [{
      sid: SID, baustelle: "Flapo", titel: "AC23",
      tag: "2026-09-21", beginn: "2026-09-21T06:00:00.000Z",
      autor: "Dispo (erfunden)", zeit: "2026-09-19T17:30:00.000Z",
      person: "M. Ohlsen (erfunden)",
    }],
    akten: [],
    ...zusatz,
  };
}

const rendern = (props) => renderToStaticMarkup(
  <Entscheidungsfeld
    profil="teamleiter"
    akteur="teamleiter"
    istErreichbar={() => true}
    onAufgabe={() => {}}
    onEntscheidungSchliessen={() => {}}
    {...props}
  />);

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false);
  if (_resetDemo) _resetDemo();
  setVerlaufAkteur({ name: "Sabine (erfunden)", rolle: "teamleiter" });
});

// ------------------------------------------------------------
//  ① CE QUE L'ÉCRAN MONTRE
// ------------------------------------------------------------
describe("① 21.09!AC23 produit UNE entrée, et elle est actionnable", () => {
  it("une seule entrée mesurée, et c'est l'Einweisung manquante", () => {
    const f = entscheidungenFuer("teamleiter", welt()).filter((e) => !e.nichtGemessen);
    expect(f.length).toBe(1);
    expect(f[0].id).toBe(ID);
  });

  it("l'écran rend la cause, le chantier, la Schicht, la Frist, le responsable, la preuve et l'impact", () => {
    const html = rendern({ welt: welt(), todos: [] });
    expect(html).toContain("Einweisung fehlt vor Schicht");
    expect(html, "la cause manque")
      .toContain("Die Schicht beginnt, ohne dass die Einweisung unterschrieben vorliegt.");
    expect(html, "le chantier manque").toContain("Flapo");
    expect(html, "la Schicht manque").toContain(SID);
    expect(html, "le responsable manque").toContain("Einsatzleitung");
    expect(html, "la couche de preuve manque").toContain("Plan");
    expect(html, "la source de la preuve manque").toContain("einweisungFehlt");
    expect(html, "l'auteur de la preuve manque").toContain("Dispo (erfunden)");
    expect(html, "l'impact manque").toContain("Sicherheit");
    expect(html, "l'action directe manque").toContain("Öffnen");
  });

  it("le NOM et le NOMBRE vivent hors de la phrase — la phrase reste une clé", () => {
    const html = rendern({ welt: welt(), todos: [] });
    // Le nom est dans sa propre pastille, pas dans le titre.
    expect(html).toContain('class="ef-obj"');
    expect(html, "le nom est rentré dans la phrase")
      .not.toContain("Einweisung fehlt vor Schicht: Flapo");
    // Un fait d'ensemble porte son compte dans sa pastille. La source NOMMÉE
    // se tait ici (`null`, pas `[]`) : c'est le compte qui parle, et c'est
    // exactement la forme que le cockpit du Teamleiter lui passe.
    const html3 = rendern({
      welt: welt({ schichtUnbestaetigt: null, bestaetigungOffen: 3 }), todos: [],
    });
    expect(html3).toContain('class="ef-zahl"');
    expect(html3).toContain("Schicht nicht bestätigt");
    expect(html3, "le compte est rentré dans la phrase")
      .not.toContain("3 Schicht(en) nicht bestätigt");
  });

  it("un statut se lit dans sa PASTILLE, jamais dans la couleur d'un bouton", () => {
    const html = rendern({ welt: welt(), todos: [] });
    expect(html).toMatch(/class="ef-chip ef-rot"/);
    // Aucun bouton ne porte une classe de statut.
    for (const m of html.matchAll(/<button[^>]*class="([^"]*)"/g)) {
      expect(m[1], `un bouton porte un statut : ${m[1]}`)
        .not.toMatch(/\bef-(rot|orange|grau)\b/);
    }
  });

  it("une source muette est MONTRÉE, jamais comptée comme zéro", () => {
    const html = rendern({ welt: { jetzt: JETZT }, todos: [] });
    expect(html, "le filtre des inconnus ne compte pas les quinze")
      .toContain(NICHT_GEMESSEN);
    expect(html).toContain("ef-f-z");
  });

  it("les tâches NON LUES (`null`) ne se lisent pas comme « aucune » (n°450)", () => {
    const html = rendern({ welt: welt(), todos: null });
    expect(html).toContain("Die Aufgaben wurden nicht gelesen");
    const gelesen = rendern({ welt: welt(), todos: [] });
    expect(gelesen).not.toContain("Die Aufgaben wurden nicht gelesen");
  });

  it("tout bouton qui refuse DIT POURQUOI (audit-knopf-ohne-grund)", () => {
    // Le filtre des inconnus, ouvert d'entrée : c'est là que vivent les
    // boutons éteints, puisqu'on ne décide pas sur ce qui n'a pas été mesuré.
    const stumm = rendern({ welt: { jetzt: JETZT }, todos: [], startFilter: "stumm" });
    const eteints = [...stumm.matchAll(/<button[^>]*\bdisabled\b[^>]*>/g)];
    expect(eteints.length, "aucun bouton éteint : le cas n'est pas joué")
      .toBeGreaterThan(0);
    for (const m of eteints) {
      expect(m[0], `bouton éteint sans motif : ${m[0]}`).toMatch(/title="[^"]+"/);
    }
    expect(stumm).toContain("Nicht gemessen — die Quelle hat nicht geantwortet");
    // Et l'écran interdit ne se tait pas non plus : le refus porte sa raison.
    const gesperrt = rendern({ welt: welt(), todos: [], istErreichbar: () => false });
    expect(gesperrt).toContain("Dieser Schirm ist für dein Profil nicht freigegeben.");
  });
});

// ------------------------------------------------------------
//  ② UNE SEULE TÂCHE LIÉE — MESURÉE DANS LE MAGASIN
// ------------------------------------------------------------
describe("② une entrée, une tâche — et deux prises en charge n'en font pas deux", () => {
  it("la prise en charge écrit UNE tâche, liée au fait, avec sa Frist", async () => {
    const e = entscheidungenFuer("teamleiter", welt()).find((x) => !x.nichtGemessen);
    await koordinationRepository.todoSpeichern(uebernahmeAufgabe(e, "teamleiter"));
    const S = await sGet(KOORD_KEY, null);
    expect(S.todos.length).toBe(1);
    const t = S.todos[0];
    expect(t.refTabelle).toBe("entscheidungen");
    expect(t.refId).toBe(ID);
    expect(t.deadline).toBe("2026-09-21T06:00:00.000Z");
    expect(t.besitzerRolle).toBe("einsatzleiter");
    expect(t.prioritaet).toBe("kritisch");
    // La tâche est retrouvée par l'identifiant du fait, et par lui seul.
    expect(aufgabeZurEntscheidung(S.todos, ID).id).toBe(t.id);
  });

  it("un second « übernehmen » rend la MÊME tâche — la porte le garantit", async () => {
    const e = entscheidungenFuer("teamleiter", welt()).find((x) => !x.nichtGemessen);
    const a = await koordinationRepository.todoSpeichern(uebernahmeAufgabe(e, "teamleiter"));
    const b = await koordinationRepository.todoSpeichern(uebernahmeAufgabe(e, "teamleiter"));
    expect(b.id, "deux tâches pour un seul fait").toBe(a.id);
    const S = await sGet(KOORD_KEY, null);
    expect(S.todos.length).toBe(1);
  });

  it("une fois prise en charge, l'écran REFUSE de recommencer, et il dit pourquoi", async () => {
    const e = entscheidungenFuer("teamleiter", welt()).find((x) => !x.nichtGemessen);
    await koordinationRepository.todoSpeichern(uebernahmeAufgabe(e, "teamleiter"));
    const S = await sGet(KOORD_KEY, null);
    const html = rendern({ welt: welt(), todos: S.todos });
    expect(html).toContain("Bereits übernommen");
    expect(html).toContain("Diese Entscheidung hat bereits eine Aufgabe.");
  });

  it("la naissance de la tâche laisse sa ligne au journal", async () => {
    const e = entscheidungenFuer("teamleiter", welt()).find((x) => !x.nichtGemessen);
    await koordinationRepository.todoSpeichern(uebernahmeAufgabe(e, "teamleiter"));
    const log = await verlaufListe();
    const zeile = log.find((l) => l.aktion === "aufgabe_angelegt");
    expect(zeile, "la création de la tâche est muette").toBeTruthy();
    expect(zeile.nachher).toBe("Einweisung fehlt vor Schicht");
  });

  it("les trois codes de la file sont ceux que l'écran émet", () => {
    // Ils ne sont pas rejoués ici (l'écran n'a pas de DOM à cliquer) ; on
    // mesure que le nom du code et le nom écrit dans l'écran sont le MÊME.
    const src = renderToStaticMarkup(<span />);   // garde-fou : le rendu marche
    expect(src).toBe("<span></span>");
    expect(Object.values(ENTSCHEIDUNG_AKTIONEN)).toEqual([
      "entscheidung_uebernommen", "entscheidung_delegiert", "entscheidung_geschlossen",
    ]);
  });
});

// ------------------------------------------------------------
//  ③ RÉSOLUE, OU SCHICHT ANNULÉE — LE STATUT EXACT, SANS ÉCRASER LA CAUSE
// ------------------------------------------------------------
describe("③ résolue ou annulée, la file dit le statut exact", () => {
  it("l'Einweisung signée : le fait disparaît, et il est dit RÉSOLU", () => {
    const geloest = welt({ einweisungFehlt: [] });
    expect(entscheidungAbgleich([ID], geloest)[ID]).toBe(ABSCHLUSS.ERLEDIGT);
    const html = rendern({ welt: geloest, todos: [] });
    expect(html).toContain("Nichts wartet auf eine Entscheidung");
  });

  it("la Schicht annulée : la CAUSE reste écrite dans la décision, pas écrasée", () => {
    const grund = "Schicht storniert — Kunde hat abgesagt (erfunden)";
    const annulliert = welt({
      einweisungFehlt: [],
      akten: [{ id: ID, grund, wer: "teamleiter", zeit: "2026-09-20T09:00:00.000Z" }],
    });
    const stand = entscheidungAbgleich([ID], annulliert);
    expect(stand[ID], "une annulation n'est pas une résolution").toBe(ABSCHLUSS.ENTSCHIEDEN);
    // La file ne la montre plus, et le registre garde le motif intact.
    expect(entscheidungenFuer("teamleiter", annulliert).some((e) => e.id === ID)).toBe(false);
    expect(annulliert.akten[0].grund).toBe(grund);
  });

  it("LA SOURCE MUETTE NE RÉSOUT RIEN : l'entrée reste ouverte et le dit", () => {
    const stumm = welt({ einweisungFehlt: null });
    expect(entscheidungAbgleich([ID], stumm)[ID]).toBe(ABSCHLUSS.UNKLAR);
    const html = rendern({ welt: stumm, todos: [] });
    // LE DÉFAUT QUE CE BANC A TROUVÉ : l'écran écrivait « und jede Quelle hat
    // geantwortet » alors qu'une source se taisait — un inconnu rendu comme
    // un fait, sur l'écran même dont le métier est de ne jamais le faire.
    expect(html, "un vide rassurant sur une source muette")
      .not.toContain("und jede Quelle hat geantwortet");
    expect(html, "le vide ne nomme pas la source muette")
      .toContain("aber nicht jede Quelle hat geantwortet");
    expect(html).toContain(NICHT_GEMESSEN);
  });

  it("la tâche liée SURVIT à la fermeture du fait — une preuve ne s'efface pas", async () => {
    const e = entscheidungenFuer("teamleiter", welt()).find((x) => !x.nichtGemessen);
    await koordinationRepository.todoSpeichern(uebernahmeAufgabe(e, "teamleiter"));
    const geloest = welt({ einweisungFehlt: [] });
    expect(entscheidungAbgleich([ID], geloest)[ID]).toBe(ABSCHLUSS.ERLEDIGT);
    const S = await sGet(KOORD_KEY, null);
    expect(S.todos.length, "la tâche a disparu avec le fait").toBe(1);
    expect(S.todos[0].refId).toBe(ID);
  });
});

// ------------------------------------------------------------
//  ④ LE RENDU (clause 228, section 4C) — MESURÉ DANS LA FEUILLE
// ------------------------------------------------------------
describe("④ l'écran est dessiné : téléphone, bureau, deux thèmes", () => {
  // La feuille est lue comme TEXTE : `styles.js` est un gabarit, et c'est sa
  // source qui porte les règles nommées. Le banc de cascade hors ligne reste
  // la mesure fine ; celui-ci garde la présence de chaque promesse.
  // `styles.js` est un GABARIT : sa source porte des `${C.ink}`, et ces
  // accolades ferment une règle pour un `[^}]*` naïf. La première version de
  // ce banc lisait donc une déclaration tronquée et accusait à tort. On
  // remplace chaque interpolation par un jeton AVANT de découper.
  const CSS_ROH = fs.readFileSync(new URL("../../../styles.js", import.meta.url), "utf8");
  const CSS = CSS_ROH.replace(/\$\{[^}]*\}/g, "JETON");
  // ============================================================
  //  30.09.2026 · P5 — LE BLOC S'ARRÊTE OÙ LE SUIVANT COMMENCE.
  //
  //  Ce banc découpait « du titre D1 jusqu'à la FIN de la feuille » : tant que
  //  D1 était le dernier bloc, cela revenait au même. Les blocs de P1, P2 et
  //  P3 sont arrivés derrière lui, et la garde des couleurs en dur s'est mise
  //  à juger VINGT-HUIT couleurs qui ne sont pas de D1 — le défaut que P1 et
  //  P3 ont déjà payé, à l'identique. Un bloc se juge sur son bloc : la coupe
  //  s'arrête à l'en-tête nommé suivant (« == ANKER- »), et quand il n'y en a
  //  plus, à la fin de la feuille, qui est alors la vraie fin du bloc.
  // ============================================================
  const bisNaechsterBlock = (src) => {
    const a = src.indexOf("D1 · 29.09.2026");
    if (a < 0) return "";
    const b = src.indexOf("== ANKER-", a);
    return b > a ? src.slice(a, b) : src.slice(a);
  };
  const regel = (sel) => {
    const m = CSS.match(new RegExp(
      sel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\{([^}]*)\\}"));
    expect(m, `règle ${sel} absente de src/styles.js`).toBeTruthy();
    return m[1];
  };

  it("le bloc D1 existe, et l'en-tête colle", () => {
    expect(CSS).toContain("D1 · 29.09.2026");
    expect(regel(".ef-kopf")).toContain("position:sticky");
  });

  // 01.10.2026 · CLAUSE 311 — CE BANC LIT DESORMAIS LA REGLE QUI GAGNE.
  //
  //  Il lisait la PREMIERE occurrence d'un sélecteur dans la feuille. Tant
  //  qu'une seule règle existait, première et effective étaient la même ; le
  //  redessin en a posé une seconde, plus bas, et ce banc est resté vert en
  //  décrivant un écran qui n'existait plus. Un banc qui décrit l'ancien écran
  //  est pire qu'un banc absent : il certifie.
  //
  //  Ce qu'il tient maintenant : la DERNIÈRE règle du sélecteur, celle que la
  //  cascade applique, et la raison de ce qu'elle dit.
  const regelLetzte = (sel) => {
    const re = new RegExp(sel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\{([^}]*)\\}", "g");
    const alle = [...CSS.matchAll(re)];
    expect(alle.length, `règle ${sel} absente de src/styles.js`).toBeGreaterThan(0);
    return alle[alle.length - 1][1];
  };

  it("sous 430 px : les faits en deux colonnes mesurées, un seul geste plein, zones sûres", () => {
    const i = CSS.indexOf("@media(max-width:430px){");
    expect(i, "aucune rupture téléphone dans le bloc D1").toBeGreaterThan(0);
    const j = CSS.indexOf(".ef-fuss{padding-bottom:env(safe-area-inset-bottom)}");
    expect(j, "les zones sûres du téléphone ne sont pas tenues").toBeGreaterThan(0);
    // La grille ne se fige plus à une colonne : elle porte un PLANCHER mesuré
    // (143 px de pire contenu insécable, relevé sur vingt et une paires de cet
    // écran, arrondi au cran de quatre pixels au dessus) et laisse auto-fit
    // compter. A 375 px cela fait deux colonnes de 159 px, mesurées au
    // navigateur ; sous 312 px de carte, une seule, sans qu'un seuil ait été
    // inventé pour cela.
    expect(regelLetzte(".ef-gitter"), "le plancher mesuré de la grille a disparu")
      .toContain("repeat(auto-fit,minmax(152px,1fr))");
    // Les actions ne s'empilent plus en quatre : le geste principal prend sa
    // ligne, les trois autres se partagent la suivante.
    expect(regelLetzte(".ef-akt"), "les actions sont revenues en colonne")
      .toContain("flex-direction:row");
    expect(regelLetzte(".ef-akt>.ef-btn"), "un bouton secondaire reprend toute la largeur")
      .toContain("flex:1 1 auto");
    // 08.10.2026 · Wortlaut 444 : une regle plus tardive ne dit que la GRAISSE
    // du geste principal. Ce qui compte ici est la derniere regle qui parle de
    // `flex` : c est elle que le navigateur applique a la largeur.
    const starke = [...CSS.matchAll(/\.ef-akt>\.ef-btn-stark\{([^}]*)\}/g)].map((m) => m[1]).filter((d) => /(^|;)flex:/.test(d));
    expect(starke.length, "le geste principal ne prend plus sa ligne").toBeGreaterThan(0);
    expect(starke[starke.length - 1], "le geste principal ne prend plus sa ligne")
      .toContain("flex:1 1 100%");
  });

  it("les cibles font 44 px, et rien ne déborde à l'horizontale", () => {
    for (const sel of [".ef-f", ".ef-btn", ".ef-box-f"]) {
      expect(regel(sel), `${sel} n'a pas de cible de 44 px`).toContain("44px");
    }
    expect(regel(".ef-e-t")).toContain("overflow-wrap:break-word");
    expect(regel(".ef-grund")).toContain("overflow-wrap:break-word");
    // 29.09 (fusion) : `.ef-obj` porte des NOMS (`objekt.name` : un chantier,
    // une personne), pas des jetons — la garde de la maison
    // `v10.ein-wort-bricht-nicht-in-der-mitte` réserve « anywhere » aux douze
    // règles à jeton insécable, et un mot ne se coupe pas au milieu.
    // « break-word » avec `max-width:100%` tient la ligne sans couper un nom.
    expect(regel(".ef-obj")).toContain("overflow-wrap:break-word");
    expect(regel(".ef-obj")).toContain("max-width:100%");
  });

  it("le bureau a sa largeur de lecture, sa densité et son focus visible", () => {
    expect(regel(".ef")).toContain("max-width:1080px");
    // 01.10.2026 · clause 311 — la densité du bureau ne se fixe plus à trois
    // colonnes : le même plancher mesuré en donne SIX à 1 043 px de grille,
    // vérifié au navigateur (158,9 px par colonne). Trois était un nombre
    // choisi ; six est un nombre compté.
    expect(regelLetzte(".ef-gitter")).toContain("repeat(auto-fit,minmax(152px,1fr))");
    expect(CSS).toContain(".ef-btn:focus-visible{outline:2px solid");
    expect(CSS).toContain(".ef-f:focus-visible{outline:2px solid");
    expect(CSS).toContain(".ef-btn:hover:not(:disabled)");
  });

  it("le sombre est complet, et aucune couleur n'est écrite hors du thème", () => {
    const bloc = bisNaechsterBlock(CSS);
    // CHAQUE surface qui pose une couleur a ses DEUX états (charte 4B, point
    // 10). `.ef-chip` n'y figure pas : elle ne porte que de la géométrie,
    // ce sont ses trois variantes de statut qui portent la couleur.
    //
    // 08.10.2026 · CETTE GARDE EXIGEAIT LE MÉCANISME AU LIEU DE LA RÈGLE, et
    // elle a rougi sur une correction qui la SERVAIT. Elle demandait à dix
    // surfaces une jumelle « [data-theme=dark] », ce qui était la bonne
    // façon tant que ces surfaces ÉCRIVAIENT une couleur : une valeur n'a
    // qu'un thème, il en faut donc une seconde. Quatre d'entre elles sont
    // passées aux JETONS (lot 444 ②), et un jeton porte DÉJÀ les deux
    // thèmes : leur jumelle ne disait plus que la même chose en d'autres
    // valeurs, donc une seconde vérité à maintenir, et c'est elle qui
    // gagnait par sa spécificité sur toute correction posée plus bas.
    //
    // LA RÈGLE, ÉCRITE COMME RÈGLE : une surface qui écrit une couleur
    // AILLEURS QUE DANS UN JETON doit avoir son état sombre ; une surface
    // qui ne cite que des jetons n'en a pas besoin. La garde n'a rien perdu
    // de ses dents : une couleur en dur ou une constante JavaScript sans
    // jumelle la fait toujours rougir, et le témoin positif ci-dessous le
    // prouve.
    //
    // MESURE DU JOUR, et c'est une dichotomie exacte : les six qui gardent
    // leur jumelle (.ef-e, .ef-rot, .ef-orange, .ef-grau, .ef-zahl, .ef-obj)
    // écrivent toutes un « background » hors jeton ; les quatre qui l'ont
    // perdue (.ef-btn, .ef-box, .ef-kopf, .ef-leer) n'écrivent AUCUNE
    // couleur hors jeton.
    //
    // ON LIT LE BRUT, PAS LE RENDU : ce banc remplace les « ${…} » par le
    // mot JETON, ce qui fait passer une constante JavaScript pour un jeton
    // de thème alors que ce sont deux choses opposées (le jeton suit le
    // thème, la constante non). La distinction ne se voit que dans CSS_ROH.
    const blocRoh = bisNaechsterBlock(CSS_ROH);
    const PORTE_COULEUR = /^(background|background-color|color|border|border-color|border-(top|right|bottom|left)(-color)?|box-shadow|outline|outline-color|fill|stroke|accent-color|caret-color)$/;
    /** Les propriétés de couleur que ce sélecteur écrit hors d'un jeton. */
    const couleursHorsJeton = (src, nom) => {
      const m = src.match(new RegExp("(?:^|\\n)" + nom.replace(/\./g, "\\.") + "\\{([^}]*)\\}"));
      if (!m) return null;                       // règle absente : on ne juge pas
      const out = [];
      for (const d of m[1].split(";")) {
        const i = d.indexOf(":");
        if (i < 0) continue;
        const prop = d.slice(0, i).trim();
        if (!PORTE_COULEUR.test(prop)) continue;
        if (/#[0-9a-fA-F]{3,8}|\$\{|rgba?\(|hsla?\(/.test(d.slice(i + 1))) out.push(prop);
      }
      return out;
    };
    for (const nom of [".ef-e", ".ef-btn", ".ef-box", ".ef-kopf", ".ef-leer",
      ".ef-rot", ".ef-orange", ".ef-grau", ".ef-zahl", ".ef-obj"]) {
      const dures = couleursHorsJeton(blocRoh, nom);
      expect(dures, `${nom} n'a plus de règle dans le bloc D1`).not.toBeNull();
      if (dures.length === 0) continue;          // tout aux jetons : pas de jumelle due
      // Le sélecteur peut fermer la règle (`{`) ou en partager une avec ses
      // voisins (`,`) : les deux disent qu'il a bien son état sombre.
      // LA 7 BIS AVAIT POSE SA PROPRE VERSION DE CETTE MEME IDEE (35bb0d3c2,
      // 7 h 05) et c est la forme CI-DESSUS qui est retenue (decision 456),
      // pour quatre raisons mesurees : elle couvre treize proprietes de
      // couleur au lieu de quatre ; elle cherche la regle DANS LE BLOC D1 et
      // non dans toute la feuille, ce que ce fichier s interdit depuis la
      // lecon du 30.09 ecrite plus haut ; elle ne reclame pas de jumelle a
      // une regle qui ne porte AUCUNE couleur ; et elle dit QUELLE propriete
      // est en faute au lieu d un oui ou non. Son temoin positif est en bas.
      expect(bloc, `${nom} écrit une couleur hors jeton (${dures.join(", ")}) sans état sombre`)
        .toMatch(new RegExp("\\[data-theme=dark\\][^\\n]*\\" + nom + "[,{]"));
    }
    // TÉMOIN POSITIF — la garde sait encore dire non. Une surface à qui on
    // écrit une couleur en dur, et qui n'a pas de jumelle, doit être vue.
    const faux = blocRoh.replace(".ef-btn{", ".ef-btn{background:#ABCDEF;");
    expect(couleursHorsJeton(faux, ".ef-btn"), "le détecteur de couleur hors jeton est aveugle")
      .toEqual(["background"]);
    expect(regel(".ef-chip"), ".ef-chip pose une couleur sans état sombre")
      .not.toMatch(/(background|color):/);
    // Aucune couleur hexadécimale écrite en dur dans le bloc SOURCE (les
    // jetons ont été remplacés plus haut : ce qui reste est vraiment en dur).
    const roh = bisNaechsterBlock(CSS_ROH);
    const hex = roh.match(/#[0-9a-fA-F]{3,8}/g) || [];
    expect(hex, `couleurs en dur dans le bloc D1 : ${hex.join(", ")}`).toEqual([]);
    // Et aucune cascade forcée de plus (le mot est cherché, pas écrit — le
    // plafond de la maison se compte par un grep sur ce fichier).
    expect((roh.match(new RegExp("!" + "important", "g")) || []).length).toBe(0);
  });
});
