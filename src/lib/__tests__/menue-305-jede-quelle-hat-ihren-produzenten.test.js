// ============================================================
//  01.10.2026 · CLAUSE 305 (mission MENU-305) : LE BANC DE GARDE.
//  CHAQUE SOURCE DE LA FILE A SON PRODUCTEUR, NOMMÉ PAR SA FONCTION.
//
//  Wilfrid : « les menus c est incomplet..les notifications st manquantes ».
//  Vingt-huit sources, et dix-huit n'avaient aucun producteur : une règle
//  juste que rien n'appelle ne donne jamais de pastille (doctrine « le
//  déclencheur manquant »).
//
//  CE QUE CE BANC TIENT, POUR CHAQUE `quelle` DE `ENTSCHEIDUNG_REGELN` :
//   · son PRODUCTEUR, par module et nom de fonction ; le banc importe le
//     module et vérifie que la fonction existe. Pas un mot cherché dans un
//     texte : une fonction qu'on peut appeler ;
//   · son état dans le MONDE DU MENU (`menueWelt`, App.jsx) : déjà posée,
//     livrée par MENU-305 (la ligne attend l'intégratrice), ou portée par
//     une autre source ;
//   · et quand l'un des deux manque, une DETTE DATÉE qui nomme la fenêtre
//     qui la porte. Ce n'est pas une exception : la liste des dettes est
//     écrite en entier plus bas, et elle doit être tenue à jour dans les
//     deux sens. Une dette réglée sans retirer sa ligne rougit, une source
//     neuve sans ligne rougit.
//
//  POUR LES SOURCES DE MENU-305, le banc APPELLE le producteur pur sur une
//  lecture minimale et vérifie que la file le lit comme une réponse (liste
//  ou compte), pas comme un silence ; et il vérifie que le crochet que la
//  coque appellera existe.
// ============================================================
import { describe, it, expect } from "vitest";
import { ENTSCHEIDUNG_REGELN, quelleLesen } from "../entscheidungen.js";

const SEIT = "2026-10-01";
const JETZT = "2026-10-01T12:00:00.000Z";

// Les quatre états du monde du menu.
const GESETZT = "gesetzt";          // la ligne est dans `menueWelt`
const MENU_305 = "menu-305";        // livrée ici, la ligne attend l'intégratrice
const GETRAGEN = "getragen";        // portée par une autre source de la même règle

const F1 = "fenêtre 1 (intégratrice)";
const F2 = "fenêtre 2";
const F6 = "fenêtre 6";

const dette = (fenster, was) => ({ fenster, seit: SEIT, was });

/** La table. Le chemin est relatif à ce fichier. */
const QUELLEN = {
  // · déjà dans `menueWelt` ·
  problemSchichten: { produzent: ["../woche.js", "problemSchichten"], menue: GESETZT },
  bestaetigungOffen: { produzent: ["../../modules/bestaetigung/hooks.js", "useUnbestaetigt"], menue: GESETZT },
  lnFehlt: { produzent: null, menue: GESETZT,
    dette: dette(F1, "producteur EN LIGNE dans App.jsx (Dispo, `lnOffen`) et dans GfCockpit (`lnFehltNamen`) : deux calculs, aucune fonction nommée, aucun banc") },
  abwesenheitOffen: { produzent: null, menue: GESETZT,
    dette: dette(F1, "producteur EN LIGNE dans App.jsx (Dispo, `menueWelt`), posé le 01.10 : aucune fonction nommée, aucun banc") },
  lohnAbrechnungUngesehen: { produzent: null, menue: GESETZT,
    dette: dette(F1, "producteur EN LIGNE dans App.jsx (App, useMemo sur `wochenMitAbrechnung`) : aucune fonction nommée qui rende la source") },
  // 02.10.2026 · Wortlaut 368 (SMART v1 §5) : les deux lignes du compas que la
  // Fahrgemeinschaft et le Lohn n avaient pas. Producteur nommé, ligne dans `menueWelt`.
  fahrtNachPlanaenderung: { produzent: ["../../modules/fahrgemeinschaft/menue.js", "fahrtNachPlanaenderungListe"], menue: GESETZT },
  lohnIstAbweichung: { produzent: ["../../modules/zeitbefund/abrechnung.js", "istAbweichungFuerLohn"], menue: GESETZT },

  // · MENU-305, famille ① : le Leistungsnachweis ·
  lnLeistungOhneNachweis: { produzent: ["../../modules/ln/postfach.js", "postfachQuellen"], menue: MENU_305,
    haken: ["../../modules/ln/postfachLage.js", "useLnMenueQuellen"],
    probe: (m) => m.postfachQuellen({ dossiers: [] }, { gemessen: true, erwartungen: [] }).lnLeistungOhneNachweis },
  lnScanOhneZuordnung: { produzent: ["../../modules/ln/postfach.js", "postfachQuellen"], menue: MENU_305,
    haken: ["../../modules/ln/postfachLage.js", "useLnMenueQuellen"],
    probe: (m) => m.postfachQuellen({ dossiers: [] }).lnScanOhneZuordnung },
  lnFreigabeOhneEmpfaenger: { produzent: ["../../modules/ln/postfach.js", "postfachQuellen"], menue: MENU_305,
    haken: ["../../modules/ln/postfachLage.js", "useLnMenueQuellen"],
    probe: (m) => m.postfachQuellen({ dossiers: [] }).lnFreigabeOhneEmpfaenger },
  lnUnterschriftFehlt: { produzent: ["../../modules/ln/postfach.js", "postfachQuellen"], menue: MENU_305,
    haken: ["../../modules/ln/postfachLage.js", "useLnMenueQuellen"],
    probe: (m) => m.postfachQuellen({ dossiers: [] }).lnUnterschriftFehlt },
  lnRuecklaufZuPruefen: { produzent: ["../../modules/ln/postfach.js", "postfachQuellen"], menue: MENU_305,
    haken: ["../../modules/ln/postfachLage.js", "useLnMenueQuellen"],
    probe: (m) => m.postfachQuellen({ dossiers: [] }).lnRuecklaufZuPruefen },
  lnZuordnungAbweichung: { produzent: ["../../modules/ln/postfach.js", "postfachQuellen"], menue: MENU_305,
    haken: ["../../modules/ln/postfachLage.js", "useLnMenueQuellen"],
    probe: (m) => m.postfachQuellen({ dossiers: [] }).lnZuordnungAbweichung },
  lnAbgelehnt2x: { produzent: ["../../modules/ln/menueQuellen.js", "lnAbgelehntQuelle"], menue: MENU_305,
    haken: ["../../modules/ln/postfachLage.js", "useLnMenueQuellen"],
    probe: (m) => m.lnAbgelehntQuelle({}, 2) },
  lnKorrekturAngefordert: { produzent: ["../../modules/ln/menueQuellen.js", "lnKorrekturAngefordertQuelle"], menue: MENU_305,
    haken: ["../../modules/ln/postfachLage.js", "useLnMenueQuellen"],
    probe: (m) => m.lnKorrekturAngefordertQuelle([]) },

  // · MENU-305, famille ② : les Nichtkonformitäten ·
  nkWirksamkeitOffen: { produzent: ["../audit/nichtkonformitaeten.js", "nkQuellen"], menue: MENU_305,
    haken: ["../audit/nkLage.js", "useNkQuellen"],
    probe: (m) => m.nkQuellen([], { jetzt: JETZT }).nkWirksamkeitOffen },
  nkFristUeberschritten: { produzent: ["../audit/nichtkonformitaeten.js", "nkQuellen"], menue: MENU_305,
    haken: ["../audit/nkLage.js", "useNkQuellen"],
    probe: (m) => m.nkQuellen([], { jetzt: JETZT }).nkFristUeberschritten },
  nkBewertungOffen: { produzent: ["../audit/nichtkonformitaeten.js", "nkQuellen"], menue: MENU_305,   // QCM E4 (30.10.2026) : la règle nk_bewertung_offen
    haken: ["../audit/nkLage.js", "useNkQuellen"],
    probe: (m) => m.nkQuellen([], { jetzt: JETZT }).nkBewertungOffen },

  // · MENU-305, famille ③ : le Material ·
  materialNichtBereit: { produzent: ["../../modules/material/nichterhalten.js", "materialNichtBereitQuelle"], menue: MENU_305,
    haken: ["../../modules/material/hooks.js", "useMaterialMenueQuellen"],
    probe: (m) => m.materialNichtBereitQuelle({ inventar: [], bewegungen: [], nichtErhalten: [], weeks: [], now: new Date(JETZT) }) },
  // Elle n'entre PAS dans le menu à côté de `materialNichtBereit` : la file
  // prend la première source qui répond, et une liste vide de signalements y
  // ferait taire la pénurie du plan. `materialNichtBereit` la porte.
  nichtErhaltenGemeldet: { produzent: ["../../modules/material/nichterhalten.js", "materialNichtErhaltenQuelle"], menue: GETRAGEN },

  // · les dettes des autres fenêtres ·
  kraftstoffOffen: { produzent: null, menue: null, dette: dette(F2, "source du menu à poser (le cockpit GF la calcule en ligne)") },
  belegeFehlen: { produzent: null, menue: null, dette: dette(F2, "source du menu à poser (le cockpit GF la calcule en ligne)") },
  unterkunftFehlt: { produzent: null, menue: null, dette: dette(F2, "aucun producteur nulle part") },
  einweisungFehlt: { produzent: null, menue: null, dette: dette(F6, "aucun producteur nulle part") },
  kontrolleOffen: { produzent: null, menue: null, dette: dette(F6, "aucun producteur nulle part") },
  schichtUnbestaetigt: { produzent: null, menue: null, dette: dette(F6, "forme nommée de `schicht_unbestaetigt` ; le menu ne porte que le compte `bestaetigungOffen`") },
  // 01.10.2026 · K2 du Datencenter : le producteur qui LIT le plan et la
  // couverture (`pflichtenQuellen` mettait seulement en forme une couverture
  // que personne ne calculait). La ligne du cockpit et du menu reste à poser.
  pflichtVorEinsatz: { produzent: ["../../modules/datencenter/deckungLage.js", "pflichtVorEinsatzAusLage"], menue: null,
    dette: dette(F1, "producteur K2 livré (personenDeckungsLage puis pflichtVorEinsatzAusLage) ; la ligne d'hôte du cockpit et du menu reste à poser") },
  // 01.10.2026 · K3 du Datencenter : la veille des documents.
  dokumentAuffaelligkeiten: { produzent: ["../dokument/veille.js", "auffaelligkeitenQuelle"], menue: null,
    dette: dette(F1, "producteur K3 livré (veille puis auffaelligkeitenQuelle) ; la ligne d'hôte du cockpit et du menu reste à poser") },

  // · sans fenêtre nommée par l'ordre MENU-305 : rendues à l'intégratrice ·
  maNichtPlanbar: { produzent: ["../../modules/verwaltung/logic.js", "nichtPlanbar"], menue: null,
    dette: dette(F1, "non assignée par l'ordre : producteur pur existant (la source est sa longueur), ligne du menu à poser") },
  todosUeberfaellig: { produzent: ["../../modules/koordination/logic.js", "istUeberfaellig"], menue: null,
    dette: dette(F1, "non assignée par l'ordre : prédicat existant, le compte se fait en ligne dans les cockpits ; ligne du menu à poser") },
  todosBlockiert: { produzent: null, menue: null,
    dette: dette(F1, "non assignée par l'ordre : calcul en ligne dans les cockpits, aucune fonction nommée") },
  berichtKritisch: { produzent: null, menue: null,
    dette: dette(F1, "non assignée par l'ordre : aucun producteur nulle part") },
  nachweisLaeuftAb: { produzent: ["../vorschauAblauf.js", "vorschauQuelle"], menue: null,
    dette: dette(F1, "non assignée par l'ordre : producteur pur existant (cockpit GF), ligne du menu à poser") },

  // · 07.10.2026 · clause 385, SMART v2 lot J partie 1 : la Vorschau du
  //   Fuhrpark, du Material et du Lohn. Producteurs purs livrés ; la fenêtre
  //   qui coordonne branche les sources dans `menueWelt`. ·
  fahrzeugTuevLaeuftAb: { produzent: ["../vorschau/fuhrpark.js", "fahrzeugTuevQuelle"], menue: null,
    dette: dette(F1, "producteur livré (clause 385) ; la source se branche dans menueWelt par la fenêtre qui coordonne") },
  fuehrerscheinLaeuftAb: { produzent: ["../vorschau/fuhrpark.js", "fuehrerscheinQuelle"], menue: null,
    dette: dette(F1, "producteur livré (clause 385) ; la source se branche dans menueWelt par la fenêtre qui coordonne") },
  materialRueckgabeUeberfaellig: { produzent: ["../vorschau/material.js", "materialRueckgabeQuelle"], menue: null,
    dette: dette(F1, "producteur livré (clause 385) ; la source se branche dans menueWelt par la fenêtre qui coordonne") },
  monatNichtAbschliessbar: { produzent: ["../vorschau/lohn.js", "monatAbschlussQuelle"], menue: null,
    dette: dette(F1, "producteur livré (clause 385) ; la source se branche dans menueWelt par la fenêtre qui coordonne") },
};

/** LA LISTE ENTIÈRE DES DETTES, écrite en clair. Elle se tient à jour dans
 *  les deux sens : une dette réglée retire sa ligne ici ET dans la table. */
const DETTEN = [
  "abwesenheitOffen", "belegeFehlen", "berichtKritisch", "dokumentAuffaelligkeiten", "einweisungFehlt",
  "fahrzeugTuevLaeuftAb", "fuehrerscheinLaeuftAb",
  "kontrolleOffen", "kraftstoffOffen", "lnFehlt", "lohnAbrechnungUngesehen",
  "maNichtPlanbar", "materialRueckgabeUeberfaellig", "monatNichtAbschliessbar",
  "nachweisLaeuftAb", "pflichtVorEinsatz", "schichtUnbestaetigt",
  "todosBlockiert", "todosUeberfaellig", "unterkunftFehlt",
];

const ALLE = [...new Set(ENTSCHEIDUNG_REGELN.flatMap((r) => r.quellen))].sort();

describe("MENU-305 · garde : chaque source de la file a son producteur", () => {
  it("la table nomme TOUTES les sources des règles, et aucune autre", () => {
    expect(Object.keys(QUELLEN).sort()).toEqual(ALLE);
  });

  it("chaque producteur nommé est une fonction que le module exporte vraiment", async () => {
    for (const [q, z] of Object.entries(QUELLEN)) {
      if (!z.produzent) continue;
      const [pfad, name] = z.produzent;
      const m = await import(/* @vite-ignore */ pfad);
      expect(typeof m[name], `${q} : ${pfad}#${name}`).toBe("function");
    }
  });

  it("ce qui manque (producteur ou ligne du menu) est une dette DATÉE qui nomme sa fenêtre", () => {
    for (const [q, z] of Object.entries(QUELLEN)) {
      const fehlt = !z.produzent || !z.menue;
      if (fehlt) expect(z.dette, `${q} : manque sans dette`).toBeTruthy();
      if (z.dette) {
        expect(z.dette.fenster, q).toMatch(/^fenêtre \d/);
        expect(z.dette.seit, q).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(String(z.dette.was).length, q).toBeGreaterThan(10);
      }
    }
    const offen = Object.entries(QUELLEN).filter(([, z]) => z.dette).map(([q]) => q).sort();
    expect(offen).toEqual(DETTEN);
  });

  it("les sources de MENU-305 : le producteur répond (liste ou compte), et le crochet de la coque existe", async () => {
    const meine = Object.entries(QUELLEN).filter(([, z]) => z.menue === MENU_305);
    expect(meine.map(([q]) => q).sort()).toEqual([
      "lnAbgelehnt2x", "lnFreigabeOhneEmpfaenger", "lnKorrekturAngefordert",
      "lnLeistungOhneNachweis", "lnRuecklaufZuPruefen", "lnScanOhneZuordnung",
      "lnUnterschriftFehlt", "lnZuordnungAbweichung",
      "materialNichtBereit", "nkBewertungOffen", "nkFristUeberschritten", "nkWirksamkeitOffen",
    ]);
    for (const [q, z] of meine) {
      expect(z.dette, `${q} : une source livrée ne porte pas de dette`).toBeUndefined();
      const m = await import(/* @vite-ignore */ z.produzent[0]);
      const v = z.probe(m);
      expect(quelleLesen(v).art, `${q} : la file lit un silence`).not.toBe("stumm");
      const h = await import(/* @vite-ignore */ z.haken[0]);
      expect(typeof h[z.haken[1]], `${q} : crochet ${z.haken.join("#")}`).toBe("function");
    }
  });

  it("chaque règle qui lit une source livrée ici a sa condition de clôture", async () => {
    const { ABSCHLUSS_BEDINGUNG } = await import("../kompass.js");
    const meine = new Set(Object.entries(QUELLEN).filter(([, z]) => z.menue === MENU_305).map(([q]) => q));
    for (const r of ENTSCHEIDUNG_REGELN) {
      if (!r.quellen.some((q) => meine.has(q))) continue;
      expect(String(ABSCHLUSS_BEDINGUNG[r.regel] || ""), r.regel).not.toBe("");
    }
  });
});
