// ============================================================
//  BANC W7 · LA CLASSIFICATION, MESURÉE — UNIT (Wortlaut 259, Wortlaut 372)
//
//  LE WORTLAUT, mot pour mot. Clause 259 (le propriétaire, 30.09.2026), à la
//  question « la liste déroulante de la cellule doit-elle ne proposer que
//  les noms qualifiés pour la fonction de la ligne, les autres visibles mais
//  marqués ? » : « oui mais les noms ne sont pas encore classé..il va
//  falloir une liste de tout les mitarbeiter classée avec leur fonction..c
//  est pas encore le cas ». Clause 372 : « les nom des mitarbeiter qui sont
//  proposer doivent etre ceux qui match avec la fonction voulu..par exemple
//  dans la planification ».
//
//  CE QUE CE BANC MESURE, ET CE QU'IL NE PEUT PAS MESURER. `funktionsliste.js`
//  est PUR : il reçoit ce qu'on a lu et rend ce qu'on peut en dire. Ce banc
//  joue donc des mondes ENTIERS et lit la sortie — il ne touche ni magasin,
//  ni React, ni réseau. Ce qui s'ÉCRIT (la porte) est mesuré ailleurs
//  (w7-funktionen-tor), ce qui s'AFFICHE aussi (w7-funktionsliste-schirm).
//
//  LA LIGNE DE PARTAGE DE TOUT CE BANC : une PROPOSITION n'est jamais une
//  CONFIRMATION. Le noyau ne doit JAMAIS faire passer un indice pour un
//  fait — c'est le défaut n°449, « ein Unbekanntes als Tatsache zeigen ».
//  Et `null` n'est pas `[]` : un magasin qu'on n'a pas lu ne vaut pas
//  « rien dedans » (n°450).
//
//  Fixtures INVENTÉES de bout en bout : des noms de points cardinaux, des
//  Scheine inventés, aucune donnée personnelle, aucune fiche réelle.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  QUELLEN, QUELLE_RANG, QUELLE_LABEL, staerkeVon, normCodes, vergleicheCodes,
  schichtenZaehlen, scheinSatz, schichtSatz, dispoSatz, belegSatzMit,
  bestaetigteFunktionen, funktionslisteBauen, zeilenFiltern, planZeitraum,
} from "../funktionsliste.js";
import { FUNKTION_SCHEIN } from "../planungsAssistent.js";

const HEUTE = "2026-09-30";

// ------------------------------------------------------------
//  LE MONDE DE CE BANC. Cinq personnes en poste, une sortie, et chacune
//  répond à UNE question du cahier :
//    Nord Alma   — sa fiche la classe : rien à proposer par-dessus.
//    Ost Bruno   — un Schein valable, aucune Schicht : le papier parle.
//    Süd Carla   — des Schichten passées et des Schichten à venir.
//    West Dorin  — RIEN. Ni fiche, ni Schein, ni Schicht, ni Dispo.
//    Mitte Elias — la Verwaltung l'a classé ; sa fiche, elle, est muette.
//    Alt Ferdi   — sorti : sa fiche n'existe plus, le plan se souvient.
// ------------------------------------------------------------
const SD = () => ({
  mitarbeiter: [
    { id: "MA-1", name: "Nord Alma", funktionen: ["150 SA"] },
    { id: "MA-2", name: "Ost Bruno" },
    { id: "MA-3", name: "Süd Carla", funktionen: [] },
    { id: "MA-4", name: "West Dorin" },
    { id: "MA-5", name: "Mitte Elias" },
  ],
  austritte: {
    "MA-9": { name: "Alt Ferdi", datum: "2026-06-30", personalnr: "", vertrag: "" },
  },
});

// Les titres, inventés. `qualifikationFuer` compare des MOTS-CLÉS
// (FUNKTION_SCHEIN) — « SAKRA » couvre 150 ET 175, et le banc le vérifie
// plutôt que de le supposer.
const QUALIS = () => ([
  { maId: "MA-2", name: "SAKRA-Grundschein (Muster)", ablauf: "2027-03-31" },
  { maId: "MA-7", name: "SIPO-Schein (Muster)", ablauf: "2020-01-01" },
]);

/** Une semaine du plan, réduite à ce que `weekEinsaetze` lit vraiment. */
const woche = (tag, monday, eintraege) => ({
  tag, monday,
  blocks: [{
    titles: ["Baustelle Muster", "Baustelle Muster", "Baustelle Muster",
      "Baustelle Muster", "Baustelle Muster", "", ""],
    days: [0, 1, 2, 3, 4].map(() => ({ uhrzeit: "07:00-15:00", kunde: "Musterkunde", anr: "A-0001" })),
    pers: eintraege.map((e) => ({
      perDay: [0, 1, 2, 3, 4].map((d) => (e.tage.includes(d)
        ? { gemeldet: e.name, funktion: e.funktion, zweitfunktion: e.zweitfunktion || "" }
        : {})),
    })),
  }],
});

// KW 37 — PASSÉE (7–11 septembre). KW 41 — À VENIR (5–9 octobre).
const VERGANGEN = () => woche("KW37", "2026-09-07", [
  { name: "Süd Carla", funktion: "100 SI", tage: [0, 1, 2] },
  { name: "Alt Ferdi", funktion: "250 BAE", tage: [0] },
  // Une Zweitfunktion : un homme, deux fonctions dans la MÊME Schicht.
  { name: "Nord Alma", funktion: "150 SA", zweitfunktion: "250 BAE", tage: [3, 4] },
]);
const KUENFTIG = () => woche("KW41", "2026-10-05", [
  { name: "Süd Carla", funktion: "325 BÜP", tage: [0, 1] },
]);

const bauen = (o = {}) => funktionslisteBauen({
  sd: SD(), wochen: [VERGANGEN(), KUENFTIG()], qualis: QUALIS(),
  heute: HEUTE, maFunktionen: null, ...o,
});
const zeile = (liste, name) => liste.zeilen.find((z) => z.name === name);
const vorschlag = (z, code) => (z.vorgeschlagen || []).find((v) => v.code === code);

// ============================================================
describe("① les briques : codes, ordre, force", () => {
  it("un code se normalise, se dédoublonne et se trie par NUMÉRO", () => {
    expect(normCodes(["150 SA", "100 SI", "150 SA"])).toEqual(["100 SI", "150 SA"]);
    // Par texte, « 100 » viendrait après « 1000 » et avant « 90 » : c'est
    // exactement ce que le tri par numéro empêche.
    expect(vergleicheCodes("100 SI", "325 BÜP")).toBeLessThan(0);
    expect(vergleicheCodes("325 BÜP", "100 SI")).toBeGreaterThan(0);
    expect(vergleicheCodes("150 SA", "150 SA")).toBe(0);
  });

  it("« pas de fonction sans code » : une écriture sans code TOMBE", () => {
    expect(normCodes(["Kaffeekochen", "", null, undefined, 42])).toEqual([]);
    expect(normCodes(["Kaffeekochen", "100 SI"])).toEqual(["100 SI"]);
  });

  it("`null` n'est pas `[]` : ce qui n'est pas une liste rend une liste vide, sans lever", () => {
    for (const x of [null, undefined, "150 SA", 7, {}]) expect(normCodes(x)).toEqual([]);
  });

  it("le papier passe devant le fait accompli, qui passe devant l'intention", () => {
    expect(QUELLEN).toEqual(["schein", "schicht", "dispo"]);
    expect(QUELLE_RANG.schein).toBeGreaterThan(QUELLE_RANG.schicht);
    expect(QUELLE_RANG.schicht).toBeGreaterThan(QUELLE_RANG.dispo);
    // La source DOMINE, le nombre départage seulement à source égale :
    // quarante Schichten ne valent pas un Schein.
    expect(staerkeVon("schein", 1)).toBeGreaterThan(staerkeVon("schicht", 999));
    expect(staerkeVon("schicht", 14)).toBeGreaterThan(staerkeVon("schicht", 2));
    expect(staerkeVon("schicht", 5000)).toBe(staerkeVon("schicht", 999));
    expect(staerkeVon("unsinn", 3)).toBe(3);
    expect(staerkeVon("schicht", -7)).toBe(staerkeVon("schicht", 0));
  });
});

// ============================================================
describe("② les comptes du plan : le passé constate, l'avenir est un projet", () => {
  const z = schichtenZaehlen([VERGANGEN(), KUENFTIG()], HEUTE);

  it("une Schicht passée compte comme CONSTAT, une Schicht à venir comme DISPO", () => {
    const carla = z.get("süd carla");
    expect(carla.get("100 SI").vergangen).toBe(3);
    expect(carla.get("100 SI").geplant).toBe(0);
    expect(carla.get("325 BÜP").geplant).toBe(2);
    expect(carla.get("325 BÜP").vergangen).toBe(0);
  });

  it("la Zweitfunktion compte AUTANT que la première (un homme, deux fonctions)", () => {
    const alma = z.get("nord alma");
    expect(alma.get("150 SA").vergangen).toBe(2);
    expect(alma.get("250 BAE").vergangen).toBe(2);
  });

  it("la dernière date passée et la prochaine date à venir sont NOMMÉES", () => {
    const carla = z.get("süd carla");
    expect(["2026-09-07", "2026-09-08", "2026-09-09"]).toContain(carla.get("100 SI").letzter);
    expect(carla.get("100 SI").naechster).toBe(null);
    expect(["2026-10-05", "2026-10-06"]).toContain(carla.get("325 BÜP").naechster);
  });

  it("sans jour de référence, TOUT est du passé — jamais un projet inventé", () => {
    const ohne = schichtenZaehlen([KUENFTIG()], "");
    expect(ohne.get("süd carla").get("325 BÜP").vergangen).toBe(2);
    expect(ohne.get("süd carla").get("325 BÜP").geplant).toBe(0);
  });

  it("une semaine sans lundi lisible ne rend AUCUN compte (pas de date inventée)", () => {
    const boiteuse = woche("KW00", "", [{ name: "Süd Carla", funktion: "100 SI", tage: [0] }]);
    expect(schichtenZaehlen([boiteuse], HEUTE).size).toBe(0);
    expect(schichtenZaehlen(null, HEUTE).size).toBe(0);
    expect(schichtenZaehlen([null, undefined], HEUTE).size).toBe(0);
  });
});

// ============================================================
describe("③ les preuves : un nombre et une date, jamais « Schein gültig » tout court", () => {
  it("le Schein nomme son titre et sa date de fin", () => {
    expect(scheinSatz({ name: "SAKRA-Grundschein (Muster)", ablauf: "2027-03-31" }))
      .toBe("Schein „SAKRA-Grundschein (Muster)“ gültig bis 31.03.2027");
  });

  it("« sans date de fin » n'est pas « inconnu » — les deux se disent autrement", () => {
    expect(scheinSatz({ name: "Muster-Schein", ablauf: null }))
      .toBe("Schein „Muster-Schein“ ohne Ablaufdatum");
    expect(scheinSatz(null)).toBe("");
  });

  it("le compte de Schichten porte le nombre ET la date, au singulier comme au pluriel", () => {
    expect(schichtSatz(14, "2026-09-12")).toBe("14 Schichten in dieser Funktion, zuletzt am 12.09.2026");
    expect(schichtSatz(1, "2026-09-12")).toBe("1 Schicht in dieser Funktion, zuletzt am 12.09.2026");
    expect(schichtSatz(3, null)).toBe("3 Schichten in dieser Funktion");
    expect(dispoSatz(1, "2026-10-05")).toBe("1 geplante Schicht laut Dispo, nächste am 05.10.2026");
    expect(dispoSatz(3, null)).toBe("3 geplante Schichten laut Dispo");
  });
});

// ============================================================
describe("④ la fiche et la Zuordnung : QUI a parlé se dit", () => {
  it("la fiche seule parle quand la Verwaltung n'a rien dit", () => {
    const r = bestaetigteFunktionen({ id: "MA-1", name: "Nord Alma", funktionen: ["150 SA"] }, null);
    expect(r).toEqual({ codes: ["150 SA"], quelle: "fiche" });
  });

  it("la Zuordnung de la Verwaltung COUVRE la fiche, et l'écran l'apprend", () => {
    const ma = { id: "MA-1", name: "Nord Alma", funktionen: ["150 SA"] };
    const r = bestaetigteFunktionen(ma, { "MA-1": ["300 SAS"] });
    expect(r.codes).toEqual(["300 SAS"]);
    expect(r.quelle).toBe("verwaltung");
  });

  it("une Zuordnung VIDE est une décision, et elle tient ; une Zuordnung ABSENTE laisse parler la fiche", () => {
    const ma = { id: "MA-1", name: "Nord Alma", funktionen: ["150 SA"] };
    expect(bestaetigteFunktionen(ma, { "MA-1": [] })).toEqual({ codes: [], quelle: "verwaltung" });
    expect(bestaetigteFunktionen(ma, { "MA-7": ["100 SI"] }).codes).toEqual(["150 SA"]);
  });

  it("aucune des deux n'a parlé : la provenance est `null`, pas une source inventée", () => {
    expect(bestaetigteFunktionen({ id: "MA-2", name: "Ost Bruno" }, null))
      .toEqual({ codes: [], quelle: null });
  });
});

// ============================================================
describe("⑤ la liste entière — la réponse à la clause 259", () => {
  const liste = bauen();

  it("chaque homme en poste a sa ligne, et le total le dit", () => {
    expect(liste.zeilen.length).toBe(5);
    expect(liste.zahl.gesamt).toBe(5);
    expect(liste.zeilen.map((z) => z.name)).toEqual(
      ["Mitte Elias", "Nord Alma", "Ost Bruno", "Süd Carla", "West Dorin"]);
  });

  it("« nicht eingeordnet » se compte, et c'est le manque que le propriétaire décrit (Wortlaut 259)", () => {
    // Quatre sur cinq : seule Nord Alma porte une fonction sur sa fiche.
    expect(liste.zahl.nichtEingeordnet).toBe(4);
    expect(zeile(liste, "Nord Alma").nichtEingeordnet).toBe(false);
    expect(zeile(liste, "Ost Bruno").nichtEingeordnet).toBe(true);
  });

  it("UNE PROPOSITION N'EST JAMAIS UNE CONFIRMATION — `bestaetigt` ne bouge pas d'un pouce", () => {
    const bruno = zeile(liste, "Ost Bruno");
    expect(bruno.bestaetigt).toEqual([]);
    expect(bruno.vorgeschlagen.length).toBeGreaterThan(0);
    expect(bruno.nichtEingeordnet).toBe(true);
    // et rien n'a été écrit dans le monde d'entrée
    expect(SD().mitarbeiter.find((m) => m.id === "MA-2").funktionen).toBe(undefined);
  });

  it("le papier propose, et il DIT lequel et jusqu'à quand", () => {
    const bruno = zeile(liste, "Ost Bruno");
    const v = vorschlag(bruno, "150 SA");
    expect(v.quelle).toBe("schein");
    expect(v.beleg).toContain("SAKRA-Grundschein (Muster)");
    expect(v.beleg).toContain("31.03.2027");
    expect(v.belegDaten).toEqual({ scheinName: "SAKRA-Grundschein (Muster)", ablauf: "2027-03-31" });
  });

  it("un titre qui couvre DEUX fonctions en propose deux — la table des titres fait foi", () => {
    // `FUNKTION_SCHEIN` exige « SAKRA » pour 150 comme pour 175 : le banc
    // relit la table plutôt que d'en recopier le contenu.
    expect(FUNKTION_SCHEIN["150"]).toEqual(FUNKTION_SCHEIN["175"]);
    const codes = zeile(liste, "Ost Bruno").vorgeschlagen.map((v) => v.code);
    expect(codes).toContain("150 SA");
    expect(codes).toContain("175 SA W");
  });

  it("les Schichten passées CONSTATENT, les Schichten à venir sont le projet de la Dispo", () => {
    const carla = zeile(liste, "Süd Carla");
    const si = vorschlag(carla, "100 SI");
    expect(si.quelle).toBe("schicht");
    expect(si.beleg).toContain("3 Schichten in dieser Funktion");
    const buep = vorschlag(carla, "325 BÜP");
    expect(buep.quelle).toBe("dispo");
    expect(buep.beleg).toContain("2 geplante Schichten laut Dispo");
    // le constat passe devant le projet dans l'ordre affiché
    expect(carla.vorgeschlagen[0].code).toBe("100 SI");
  });

  it("ce qui est DÉJÀ confirmé ne se propose pas : un bouton qui ne change rien n'existe pas", () => {
    const alma = zeile(liste, "Nord Alma");
    expect(alma.bestaetigt).toEqual(["150 SA"]);
    expect(vorschlag(alma, "150 SA")).toBe(undefined);
    // mais sa Zweitfunction, elle, n'est PAS confirmée — donc elle se propose
    expect(vorschlag(alma, "250 BAE").quelle).toBe("schicht");
  });

  it("celui dont personne ne sait RIEN le dit tel quel — aucune fonction inventée pour remplir sa ligne", () => {
    const dorin = zeile(liste, "West Dorin");
    expect(dorin.bestaetigt).toEqual([]);
    expect(dorin.vorgeschlagen).toEqual([]);
    expect(dorin.ohneHinweis).toBe(true);
    // Deux, et c'est le monde qui le dit : West Dorin et Mitte Elias, dont
    // la Verwaltung n'a pas encore été lue ici (⑦ la lit et le compte tombe).
    expect(liste.zahl.ohneHinweis).toBe(2);
    expect(zeile(liste, "Mitte Elias").ohneHinweis).toBe(true);
    // et « rien à proposer » n'est pas « pas encore confirmé, mais on sait »
    expect(zeile(liste, "Ost Bruno").ohneHinweis).toBe(false);
    expect(liste.zahl.mitVorschlag).toBe(3);
  });

  it("un titre PÉRIMÉ ne propose rien — il prouve un passé, jamais un demain", () => {
    const abgelaufen = bauen({
      qualis: [{ maId: "MA-4", name: "SIPO-Schein (Muster)", ablauf: "2020-01-01" }],
      wochen: [],
    });
    const dorin = zeile(abgelaufen, "West Dorin");
    expect(dorin.vorgeschlagen).toEqual([]);
    expect(dorin.ohneHinweis).toBe(true);
    // le même titre, valable, propose — c'est bien la DATE qui décide
    const gueltig = bauen({
      qualis: [{ maId: "MA-4", name: "SIPO-Schein (Muster)", ablauf: "2030-01-01" }],
      wochen: [],
    });
    expect(vorschlag(zeile(gueltig, "West Dorin"), "100 SI").quelle).toBe("schein");
  });

  it("deux preuves pour un même code ne font PAS deux boutons, et la plus faible reste lisible", () => {
    const beides = bauen({
      qualis: [{ maId: "MA-3", name: "SIPO-Schein (Muster)", ablauf: "2030-01-01" }],
    });
    const si = vorschlag(zeile(beides, "Süd Carla"), "100 SI");
    expect(si.quelle).toBe("schein");            // le plus fort parle
    expect(si.weitereBelege.length).toBe(1);     // le plus faible reste visible
    expect(si.weitereBelege[0].quelle).toBe("schicht");
    expect(si.weitereBelege[0].beleg).toContain("3 Schichten");
    expect(zeile(beides, "Süd Carla").vorgeschlagen.filter((v) => v.code === "100 SI").length).toBe(1);
  });

  it("le titre SANS date de fin est celui qu'on nomme — pas le premier de la pile", () => {
    // Défaut trouvé le 30.09 en relisant `scheinBeleg` : `some()` décidait,
    // `passt[0]` était nommé. Deux titres valables dont seul le SECOND est
    // sans date faisaient dire « Schein „<le premier>“ ohne Ablaufdatum » —
    // la phrase niait la date que ce titre-là porte, et c'est cette pièce-là
    // qu'on serait allé vérifier au classeur.
    const r = bauen({
      qualis: [
        { maId: "MA-4", name: "SIPO-Schein befristet (Muster)", ablauf: "2030-01-01" },
        { maId: "MA-4", name: "SIPO-Schein unbefristet (Muster)", ablauf: "" },
      ],
      wochen: [],
    });
    const v = vorschlag(zeile(r, "West Dorin"), "100 SI");
    expect(v.belegDaten.ablauf).toBe(null);
    expect(v.belegDaten.scheinName).toBe("SIPO-Schein unbefristet (Muster)");
    expect(v.beleg).toBe("Schein „SIPO-Schein unbefristet (Muster)“ ohne Ablaufdatum");
  });

  it("entre deux titres datés, c'est le PLUS LOINTAIN qui parle", () => {
    const r = bauen({
      qualis: [
        { maId: "MA-4", name: "SIPO-Schein alt (Muster)", ablauf: "2028-01-01" },
        { maId: "MA-4", name: "SIPO-Schein neu (Muster)", ablauf: "2031-06-30" },
      ],
      wochen: [],
    });
    const v = vorschlag(zeile(r, "West Dorin"), "100 SI");
    expect(v.belegDaten).toEqual({ scheinName: "SIPO-Schein neu (Muster)", ablauf: "2031-06-30" });
  });

  it("le filtre de l'écran ne propose que les fonctions que CETTE maison emploie", () => {
    expect(liste.funktionen).toEqual(["100 SI", "150 SA", "175 SA W", "250 BAE", "325 BÜP"]);
    // l'ordre est celui des codes, pas celui de l'alphabet
    expect(liste.funktionen).toEqual([...liste.funktionen].sort(vergleicheCodes));
  });
});

// ============================================================
describe("⑥ `null` n'est pas `[]` — un magasin non lu se DIT (défaut n°450)", () => {
  it("les Scheine non lus : aucune proposition de cette source, et l'écran l'apprend", () => {
    const sans = bauen({ qualis: null });
    expect(sans.quellenGelesen.schein).toBe(false);
    expect(zeile(sans, "Ost Bruno").vorgeschlagen).toEqual([]);
    // mais le plan, lui, continue de parler
    expect(sans.quellenGelesen.plan).toBe(true);
    expect(vorschlag(zeile(sans, "Süd Carla"), "100 SI").quelle).toBe("schicht");
  });

  it("des Scheine LUS et vides ne valent pas « non lus »", () => {
    const leer = bauen({ qualis: [] });
    expect(leer.quellenGelesen.schein).toBe(true);
    expect(zeile(leer, "Ost Bruno").vorgeschlagen).toEqual([]);
  });

  it("la PÉRIODE comptée est rendue — un compte n'est pas un total de carrière", () => {
    // « 14 Schichten in dieser Funktion » se lit comme un total, et ce n'en
    // est pas un : l'app ne tient qu'une fenêtre de semaines en mémoire.
    // Sans cette borne, le nombre serait juste et lu plus largement qu'il ne
    // vaut — la forme la plus discrète du défaut n°449.
    expect(bauen().zeitraum).toEqual({ von: "2026-09-07", bis: "2026-10-11" });
    expect(planZeitraum([VERGANGEN()])).toEqual({ von: "2026-09-07", bis: "2026-09-13" });
  });

  it("aucune semaine lue, aucune période inventée : `null`, pas un intervalle vide", () => {
    expect(bauen({ wochen: [] }).zeitraum).toBe(null);
    expect(bauen({ wochen: null }).zeitraum).toBe(null);
    expect(planZeitraum([woche("KW00", "", [])])).toBe(null);
    expect(planZeitraum(null)).toBe(null);
  });

  it("le plan non lu se dit aussi, et la Zuordnung également", () => {
    const rien = funktionslisteBauen({ sd: SD(), heute: HEUTE });
    expect(rien.quellenGelesen).toEqual({ schein: false, plan: false, zuordnung: false });
    expect(rien.zahl.mitVorschlag).toBe(0);
    expect(rien.zahl.ohneHinweis).toBe(4);
    expect(bauen({ maFunktionen: { "MA-5": ["300 SAS"] } }).quellenGelesen.zuordnung).toBe(true);
  });

  it("appelée sans rien du tout, elle ne lève pas et ne remplit rien", () => {
    const vide = funktionslisteBauen();
    expect(vide.zeilen).toEqual([]);
    expect(vide.ausgetretene).toEqual([]);
    expect(vide.zahl.gesamt).toBe(0);
    expect(vide.heute).toBe(null);
    expect(vide.funktionen).toEqual([]);
  });
});

// ============================================================
describe("⑦ la Zuordnung de la Verwaltung, dans la liste entière", () => {
  const liste = bauen({ maFunktionen: { "MA-5": ["300 SAS"] } });

  it("un homme classé par la Verwaltung n'est PAS « nicht eingeordnet »", () => {
    const elias = zeile(liste, "Mitte Elias");
    expect(elias.bestaetigt).toEqual(["300 SAS"]);
    expect(elias.quelleBestaetigt).toBe("verwaltung");
    expect(elias.nichtEingeordnet).toBe(false);
    expect(liste.zahl.nichtEingeordnet).toBe(3);
  });

  it("sans elle, le même homme serait annoncé « pas classé » — c'est le faux vert à l'envers", () => {
    expect(zeile(bauen(), "Mitte Elias").nichtEingeordnet).toBe(true);
  });
});

// ============================================================
describe("⑧ les sortis — à part, marqués, et sans fiche inventée", () => {
  const liste = bauen();

  it("ils vivent à part et ne comptent pas dans le total du haut", () => {
    expect(liste.zeilen.some((z) => z.name === "Alt Ferdi")).toBe(false);
    expect(liste.ausgetretene.map((z) => z.name)).toEqual(["Alt Ferdi"]);
    expect(liste.zahl.gesamt).toBe(5);
    expect(liste.zahl.ausgetreten).toBe(1);
  });

  it("leur fiche n'existe plus : `bestaetigt` reste vide, le plan seul parle", () => {
    const ferdi = liste.ausgetretene[0];
    expect(ferdi.ausgetreten).toBe(true);
    expect(ferdi.bestaetigt).toEqual([]);
    expect(ferdi.quelleBestaetigt).toBe(null);
    expect(ferdi.austrittAm).toBe("2026-06-30");
    expect(vorschlag(ferdi, "250 BAE").quelle).toBe("schicht");
  });

  it("un sorti REVENU (sa fiche existe de nouveau) ne figure plus deux fois", () => {
    const sd = SD();
    sd.mitarbeiter.push({ id: "MA-9", name: "Alt Ferdi" });
    const r = funktionslisteBauen({ sd, wochen: [VERGANGEN()], qualis: [], heute: HEUTE });
    expect(r.ausgetretene).toEqual([]);
    expect(r.zeilen.filter((z) => z.name === "Alt Ferdi").length).toBe(1);
  });
});

// ============================================================
describe("⑨ la preuve recomposée dans la langue du lecteur (mesure de K-1676)", () => {
  // Une fausse traduction qui MARQUE chaque morceau : ce qui n'est pas passé
  // par `tt()` reste nu, et le banc le voit.
  const marque = (x) => `«${x}»`;

  it("chaque mot traduisible passe par `tt()` ; le nombre et la date n'en sont pas", () => {
    const v = { quelle: "schicht", beleg: "peu importe",
      belegDaten: { anzahl: 14, tag: "2026-09-12" } };
    const s = belegSatzMit(v, marque);
    expect(s).toBe("14 «Schichten in dieser Funktion» — «zuletzt am» 12.09.2026");
    expect(s.startsWith("14 ")).toBe(true);
  });

  it("le singulier et le pluriel sont DEUX clés, pas un « (n) » collé", () => {
    expect(belegSatzMit({ quelle: "schicht", belegDaten: { anzahl: 1, tag: null } }, marque))
      .toBe("1 «Schicht in dieser Funktion»");
    expect(belegSatzMit({ quelle: "dispo", belegDaten: { anzahl: 1, tag: null } }, marque))
      .toBe("1 «geplante Schicht laut Dispo»");
    expect(belegSatzMit({ quelle: "dispo", belegDaten: { anzahl: 4, tag: "2026-10-05" } }, marque))
      .toBe("4 «geplante Schichten laut Dispo» — «nächste am» 05.10.2026");
  });

  it("le Schein garde son intitulé tel quel — on ne traduit pas le nom d'un papier", () => {
    const s = belegSatzMit({ quelle: "schein",
      belegDaten: { scheinName: "SAKRA-Grundschein (Muster)", ablauf: "2027-03-31" } }, marque);
    expect(s).toBe("«Schein» „SAKRA-Grundschein (Muster)“ — «gültig bis» 31.03.2027");
    expect(belegSatzMit({ quelle: "schein", belegDaten: { scheinName: "", ablauf: null } }, marque))
      .toBe("«Schein» — «ohne Ablaufdatum»");
  });

  it("sans `belegDaten`, l'allemand passe tel quel — mieux que le vide", () => {
    expect(belegSatzMit({ quelle: "schicht", beleg: "3 Schichten in dieser Funktion" }, marque))
      .toBe("3 Schichten in dieser Funktion");
    expect(belegSatzMit(null, marque)).toBe("");
  });

  it("sans traducteur du tout, la fonction rend l'allemand et ne lève pas", () => {
    expect(belegSatzMit({ quelle: "schicht", belegDaten: { anzahl: 2, tag: null } }))
      .toBe("2 Schichten in dieser Funktion");
    expect(QUELLE_LABEL.schein).toBe("Schein");
    expect(Object.keys(QUELLE_LABEL).sort()).toEqual([...QUELLEN].sort());
  });
});

// ============================================================
//  LA LIMITE, MESURÉE PLUTÔT QUE TUE. Un Einsatz ne porte que le NOM tel
//  qu'il est écrit dans la cellule (`weekEinsaetze` : `name = abgerechnet ||
//  gemeldet`), et pour un HOMONYME la cellule porte la forme décorée que
//  `namensListe` pose (« Thomas Müller · Hamburg »). Le rapprochement par nom
//  plié ne la retrouve donc pas — et il ne doit SURTOUT pas la retrouver en
//  coupant le discriminant : les Schichten de l'un iraient à l'autre, ce qui
//  est le défaut n°152 remis en place. Le silence est ici la bonne réponse ;
//  ce banc l'inscrit pour que personne ne le « corrige » à l'envers.
// ============================================================
describe("⑨bis les homonymes : un silence assumé, jamais une attribution devinée", () => {
  const SD_H = {
    mitarbeiter: [
      { id: "MA-H1", name: "Gleich Namensgleich" },
      { id: "MA-H2", name: "Gleich Namensgleich" },
    ],
  };
  // La cellule du plan porte la forme DÉCORÉE pour un homonyme.
  const W = woche("KW37", "2026-09-07", [
    { name: "Gleich Namensgleich · Hansestadt", funktion: "100 SI", tage: [0, 1] },
  ]);

  it("la Schicht d'un homonyme décoré ne remonte à PERSONNE — et surtout pas aux deux", () => {
    const r = funktionslisteBauen({ sd: SD_H, wochen: [W], qualis: [], heute: HEUTE });
    expect(r.zeilen.length).toBe(2);
    for (const z of r.zeilen) {
      expect(z.vorgeschlagen, "une Schicht a été attribuée à un homonyme").toEqual([]);
      expect(z.ohneHinweis).toBe(true);
    }
    // Le compte du plan l'a bien vue — c'est le RAPPROCHEMENT qui se tait.
    expect(schichtenZaehlen([W], HEUTE).get("gleich namensgleich · hansestadt")
      .get("100 SI").vergangen).toBe(2);
  });

  it("un nom SANS homonyme, écrit nu dans la cellule, remonte normalement", () => {
    const nu = woche("KW37", "2026-09-07", [
      { name: "Gleich Namensgleich", funktion: "100 SI", tage: [0, 1] },
    ]);
    const r = funktionslisteBauen({ sd: SD_H, wochen: [nu], qualis: [], heute: HEUTE });
    // Les deux fiches portent le MÊME nom : la preuve va aux deux, et c'est
    // exact — le plan, lui, n'a pas dit laquelle. Rien n'est écrit sans le
    // bouton, et la ligne montre la preuve telle qu'elle est.
    expect(r.zeilen.every((z) => vorschlag(z, "100 SI").quelle === "schicht")).toBe(true);
  });
});

// ============================================================
describe("⑩ le filtre et le tri de l'écran — un seul classement dans la maison", () => {
  const zeilen = bauen().zeilen;

  it("« nicht eingeordnet » d'abord, puis l'alphabet", () => {
    const r = zeilenFiltern(zeilen, { nichtEingeordnetZuerst: true });
    expect(r[r.length - 1].name).toBe("Nord Alma");
    expect(r.slice(0, 4).every((z) => z.nichtEingeordnet)).toBe(true);
    expect(r.slice(0, 4).map((z) => z.name)).toEqual(
      ["Mitte Elias", "Ost Bruno", "Süd Carla", "West Dorin"]);
  });

  it("sans le tri, l'ordre d'origine est rendu INTACT (aucune copie réordonnée en douce)", () => {
    expect(zeilenFiltern(zeilen, { nichtEingeordnetZuerst: false }).map((z) => z.name))
      .toEqual(zeilen.map((z) => z.name));
  });

  it("la recherche par nom ignore la casse et ne coupe aucun accent", () => {
    expect(zeilenFiltern(zeilen, { suche: "süd" }).map((z) => z.name)).toEqual(["Süd Carla"]);
    expect(zeilenFiltern(zeilen, { suche: "  ALMA " }).map((z) => z.name)).toEqual(["Nord Alma"]);
    expect(zeilenFiltern(zeilen, { suche: "zzz" })).toEqual([]);
  });

  it("le filtre par fonction garde CELUI À QUI ON LA PROPOSE — sinon la liste ne servirait qu'aux classés", () => {
    const r = zeilenFiltern(zeilen, { funktion: "100 SI" });
    expect(r.map((z) => z.name)).toEqual(["Süd Carla"]);   // par proposition seule
    expect(zeilenFiltern(zeilen, { funktion: "150 SA" }).map((z) => z.name))
      .toEqual(["Ost Bruno", "Nord Alma"]);                 // proposé, puis confirmé
  });

  it("une fonction sans code ne filtre RIEN plutôt que de tout vider en silence", () => {
    expect(zeilenFiltern(zeilen, { funktion: "Kaffeekochen" }).length).toBe(zeilen.length);
    expect(zeilenFiltern(zeilen, {}).length).toBe(zeilen.length);
    expect(zeilenFiltern(null, {})).toEqual([]);
  });
});
