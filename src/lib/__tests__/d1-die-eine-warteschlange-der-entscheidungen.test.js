// ============================================================
//  D1 · PREMIER ÉTAGE (UNITÉ) — LA FILE UNIQUE DE DÉCISIONS (F5).
//
//  CE QUE CE BANC MESURE, ET POURQUOI CHAQUE POINT.
//
//   ① LE COMPTE DES RÈGLES. Huit sortes reprises d'`eskalationen`, huit
//      manques du §7.3 fermés, quinze règles au total. Un banc qui ne compte
//      pas laisserait une règle disparaître au premier refactor, et personne
//      ne le verrait avant qu'une alarme cesse de sortir.
//
//   ② LE ZÉRO QUI MENTAIT. `eskalationen({ bestaetigungOffen = 0 })` rendait
//      « aucune Schicht n'attend » à un appelant qui ne comptait pas. Ici une
//      source absente vaut « nicht gemessen », et aucune valeur par défaut
//      n'existe. C'est le point le plus important du lot : le n°450.
//
//   ③ L'IDENTITÉ D'UN FAIT. Le même fait porte le même id partout, et il ne
//      bouge pas quand le module qui l'affiche change.
//
//   ④ LA PRIORITÉ. Départ proche, puis impact, puis retard — dans cet ordre.
//
//   ⑤ LA FERMETURE. Par le fait mesuré ou par une décision nommée, jamais
//      parce qu'un compteur a disparu.
//
//   ⑥ LES ANCRES. Chaque ancre nommée par la table EXISTE au registre de
//      campagne. Une ancre écrite de mémoire enverrait le clic nulle part.
//
//  LE MONDE EST INVENTÉ, ET IL EST DIT TEL. La Schicht « 21.09!AC23 », le
//  chantier « Flapo », les personnes « M. Ohlsen » et « K. Reuter » : aucune
//  donnée réelle n'entre dans le dépôt. Les valeurs sont choisies pour que
//  chaque assertion ait une raison lisible.
//
//  L'ARBRE DES MODULES SE PAIE AVANT LA MONTRE (24.09) : tout est importé au
//  niveau du fichier, jamais dans un `it`.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it, expect } from "vitest";
import {
  ENTSCHEIDUNG_REGELN, ENTSCHEIDUNG_ANKER, ENTSCHEIDUNG_AKTIONEN,
  ENTSCHEIDUNG_REF_TABELLE, ABSCHLUSS, NICHT_GEMESSEN, SCHLUESSEL_GESAMT, IMPAKT,
  entscheidungen, entscheidungenFuer, zaehlerFuerMenue, zaehlerUnvollstaendig,
  entscheidungAbgleich, entscheidungId, entscheidungRang, quelleLesen,
  uebernahmeAufgabe, aufgabeZurEntscheidung, regelVon, zielFuer,
  BERICHT_ZIEL_JE_PROFIL,
} from "../entscheidungen.js";
import { eskalationen, BERICHT_ZIEL } from "../../modules/koordination/logic.js";
import { ansichtenVon } from "../roles.js";
import { HERKUNFT_SCHICHTEN } from "../herkunft.js";
import { AKTION_LABEL } from "../../modules/verlauf/aktionen.js";
import auto from "../../i18n.auto.js";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const WURZEL = path.resolve(HIER, "../../..");
const REGISTER = JSON.parse(
  fs.readFileSync(path.join(WURZEL, "docs/AUTOPILOT/VT2609/BE-PLAN.json"), "utf8"));
const ANKER_IM_REGISTER = new Set(REGISTER.zeilen.map((z) => z.anker));

// ------------------------------------------------------------
//  LE MONDE INVENTÉ. Rien de réel : ni personne, ni chantier, ni client.
// ------------------------------------------------------------
const JETZT = "2026-09-20T08:00:00.000Z";
const SID_AC23 = "s1-ac23-erfunden";

/** La Schicht de la recette : « 21.09!AC23 », Einweisung absente, départ le
 *  21.09 à 06 h. Les deux champs de F1 (`sid`) et de F2 (autor, zeit) y sont. */
const SCHICHT_AC23 = {
  sid: SID_AC23,
  baustelle: "Flapo",
  titel: "AC23",
  tag: "2026-09-21",
  beginn: "2026-09-21T06:00:00.000Z",
  autor: "Dispo (erfunden)",
  zeit: "2026-09-19T17:30:00.000Z",
  person: "M. Ohlsen (erfunden)",
};

/** Le monde MESURÉ de la recette : toutes les sources ont répondu, et une
 *  seule d'entre elles porte un fait. Un monde où tout est mesuré est le seul
 *  où « rien n'attend » a le droit de s'écrire. */
function weltAC23(zusatz = {}) {
  return {
    jetzt: JETZT,
    problemSchichten: [],
    lnFehlt: [],
    lnAbgelehnt2x: [],
    schichtUnbestaetigt: [],
    kraftstoffOffen: 0,
    belegeFehlen: 0,
    maNichtPlanbar: 0,
    todosUeberfaellig: 0,
    einweisungFehlt: [SCHICHT_AC23],
    kontrolleOffen: [],
    abwesenheitOffen: [],
    materialNichtBereit: [],
    unterkunftFehlt: [],
    fahrtNachPlanaenderung: [],
    lohnIstAbweichung: [],
    // 07.10.2026 · clause 385 : les quatre sources de la Vorschau étendue.
    fahrzeugTuevLaeuftAb: [],
    fuehrerscheinLaeuftAb: [],
    materialRueckgabeUeberfaellig: [],
    monatNichtAbschliessbar: [],
    berichtKritisch: [],
    todosBlockiert: [],
    // 30.09.2026 · E4 — LA SEIZIÈME SOURCE. « Un monde entièrement mesuré »
    // veut dire que TOUTES les sources ont répondu ; une source oubliée ici
    // rendrait « nicht gemessen » et le banc du tri le dirait aussitôt. Une
    // liste vide EST une réponse : personne n'a décompté d'heures.
    lohnAbrechnungUngesehen: [],
    // 30.09.2026 · Wortlaut 266 (L3) — LES SIX SOURCES DU
    // LEISTUNGSNACHWEIS-POSTFACH. Même raison que la seizième ci-dessus : un
    // monde entièrement mesuré doit répondre à TOUTES les sources, et une
    // liste vide est une réponse. `lnLeistungOhneNachweis` est la source
    // PRÉCISE de `ln_fehlt` (par `sid`, depuis le radar de couverture) ; elle
    // passe devant `lnFehlt`, qui reste le repli quand le radar n'est pas lu.
    lnLeistungOhneNachweis: [],
    lnScanOhneZuordnung: [],
    lnFreigabeOhneEmpfaenger: [],
    lnUnterschriftFehlt: [],
    lnRuecklaufZuPruefen: [],
    lnZuordnungAbweichung: [],
    // 01.10.2026 — LES VINGT-DEUXIÈME ET VINGT-TROISIÈME SOURCES, arrivées le
    // même matin par deux agents qui ne se voyaient pas (S1 et S2) et qui ont
    // tous deux écrit « la vingt-deuxième ». La fusion les garde toutes les
    // deux : ce sont deux questions distinctes, et c'est précisément pour cela
    // qu'elles ne se doublent pas. S1 demande « cette obligation couvre-t-elle
    // la période du besoin, à SA date ? » ; S2 demande « une pièce déjà au plan
    // expire-t-elle avant une vacation prévue ? » La première ouvre un fait
    // rouge, la seconde un fait orange qui prévient sans bloquer.
    //
    // Même raison que les six du Postfach pour les deux : un monde entièrement
    // mesuré répond à TOUTES les sources, et une liste vide EST une réponse.
    // L'oublier ici rendrait « nicht gemessen » et le banc du tri le dirait.
    pflichtVorEinsatz: [],
    nachweisLaeuftAb: [],
    lnKorrekturAngefordert: [],
    // 01.10.2026 · S5 (concept DB, R13) — LES VINGT-QUATRIÈME ET
    // VINGT-SIXUIÈME SOURCES. Le registre des Nichtkonformitäten ouvre DEUX
    // règles, et c'est la règle de ce fichier qui l'exige : deux questions
    // différentes font deux règles. « Un écart constaté attend sa vérification
    // d'efficacité » attend un VÉRIFICATEUR ; « une mesure corrective a dépassé
    // son échéance » attend CELUI QUI DEVAIT AGIR. Les fondre aurait mis deux
    // actions sous une phrase, et la file aurait demandé à quelqu'un de faire
    // ce qui ne le regarde pas.
    nkWirksamkeitOffen: [],
    nkFristUeberschritten: [],
    // 01.10.2026 · K3 du Datencenter : LA VINGT-SEPTIÈME SOURCE, la veille des
    // documents. Une liste vide est une réponse : la veille a regardé.
    dokumentAuffaelligkeiten: [],
    akten: [],
    ...zusatz,
  };
}

const ID_AC23 = entscheidungId("einweisung_fehlt", SID_AC23);

// ============================================================
//  ① LES QUINZE RÈGLES, ET LE COMPTE EXACT DES DEUX LISTES
// ============================================================
describe("① la file reprend les huit sortes d'eskalationen et ferme les huit manques", () => {
  // 30.09.2026 · E4 — SEIZE. La quinzième liste était CLOSE par ce banc, et
  // c'est pour cela qu'il fallait venir l'ouvrir à la main : l'update 16
  // (clauses 222 et 223) ajoute UNE règle, l'écart du décompte que les trois
  // regards n'ont pas encore vu. Le compte reste exact, il a simplement
  // changé de valeur — et le code nouveau est nommé ici pour qu'une seizième
  // règle arrivée par accident rougisse toujours.
  // 30.09.2026 · L3 (Wortlaut 266) — VINGT ET UNE. Le
  // Leistungsnachweis-Postfach ajoute CINQ règles, et pas une de plus : la
  // sixième situation de son §8 (« prestation confirmée sans LN ») n'ouvre
  // aucune règle, elle entre comme SOURCE de `ln_fehlt`. Le compte reste
  // exact et fermé ; ce qui change, c'est sa valeur, et chaque règle neuve
  // doit DIRE d'où elle vient, sinon ce banc rougit.
  // 01.10.2026 · S1 (Wortlaut 274) — VINGT-DEUX. Le registre des obligations
  // ajoute UNE règle, `pflicht_vor_einsatz`, et pas six : ses six familles
  // d'obligations produisent UN seul fait (« une obligation applicable n'est
  // pas couverte avant une affectation »), et la famille voyage dans la ligne.
  // La garde ne faiblit pas, elle se précise : le code neuf est nommé ici, sa
  // provenance est exigée, et une seconde règle du registre arrivée par
  // accident rougirait toujours.
  // 01.10.2026 · S2 (Wortlaut 274) — VINGT-DEUX. La Vorschau d'une échéance
  // ajoute UNE règle, et pas deux : l'état « validité inconnue » ne fonde pas
  // une seconde règle, il change la PHRASE du même fait (`textJeStand`). Et
  // elle ne double pas `ma_nicht_planbar` : celle-là ne juge que le jour même
  // et ne rend qu'un compte, celle-ci nomme des vacations FUTURES.
  // 01.10.2026 · S5 (concept DB, R13) — VINGT-SIX. Le registre des
  // Nichtkonformitäten ajoute DEUX règles, et la garde ne faiblit pas : elle
  // exige que chacune nomme SA question, comme S1 et S2 ont dû le faire. « Un
  // écart constaté attend sa vérification d'efficacité » n'est ni « une
  // obligation n'est pas couverte » ni « une pièce expire avant une vacation » ;
  // « une mesure corrective a dépassé son échéance » n'est aucune des trois. Une
  // troisième règle du registre arrivée par accident rougirait toujours.
  // 01.10.2026 · K3 du Datencenter : VINGT-SEPT. La veille des documents
  // ouvre UNE règle (`dokument_auffaelligkeit`), et elle nomme SA question :
  // « les documents sont-ils COHÉRENTS ? », que ni la couverture d'une
  // obligation ni la complétude d'un Rücklauf ne posent. Un doublon couvre très
  // bien une obligation, et c'est justement ce qui le rend invisible ailleurs.
  // 02.10.2026 · CONCEPT SMART v1, §5 : VINGT-HUIT. La ligne du compas de la
  // Fahrgemeinschaft ouvre UNE règle (`fahrt_nach_planaenderung`), et elle
  // nomme SA question : « le covoiturage colle-t-il encore au plan ? », que
  // `unterkunft_fehlt` ne pose pas : un lit n est pas une place en voiture.
  // Puis VINGT-NEUF : la ligne du compas du Lohn (`lohn_ist_abweichung`) pose
  // « l heure réelle confirmée est-elle décomptée ? », avant que la règle du
  // décompte non vu ne prenne le relais.
  // 07.10.2026 · clause 385 (SMART v2, lot J partie 1) : TRENTE-TROIS. La
  // Vorschau regarde aussi le Fuhrpark (TÜV, permis d'un conducteur planifié),
  // le Material (retour dû et dépassé) et le Lohn (mois qui ne pourra pas être
  // clos, à partir du 25). Quatre questions que les vingt-neuf ne posaient pas.
  it("trente-trois règles, pas une de plus, pas une de moins", () => {
    expect(ENTSCHEIDUNG_REGELN.length).toBe(33);
    const codes = ENTSCHEIDUNG_REGELN.map((r) => r.regel);
    expect(new Set(codes).size, "deux règles portent le même code").toBe(33);
    expect(ENTSCHEIDUNG_REGELN.filter((r) => r.herkunft === "konzept-smart-v2-j").map((r) => r.regel))
      .toEqual(["fahrzeug_tuev_laeuft_ab", "fuehrerschein_laeuft_ab",
        "material_rueckgabe_ueberfaellig", "monat_nicht_abschliessbar"]);
    expect(codes, "la règle du Lohn manque").toContain("lohn_ist_abweichung");
    expect(codes, "la règle de la Fahrgemeinschaft manque").toContain("fahrt_nach_planaenderung");
    expect(codes, "la règle de la veille du Datencenter manque").toContain("dokument_auffaelligkeit");
    expect(ENTSCHEIDUNG_REGELN.filter((r) => r.herkunft === "datencenter-k3").map((r) => r.regel))
      .toEqual(["dokument_auffaelligkeit"]);
    expect(codes, "la règle de la Vorschau manque").toContain("nachweis_laeuft_ab");
    expect(codes, "la règle de l'update 16 manque")
      .toContain("lohn_abrechnung_ungesehen");
    // ------------------------------------------------------------
    //  01.10.2026 · DEUX RÈGLES PORTENT « wortlaut-274 », ET C'EST JUSTE.
    //
    //  Les deux agents qui exécutaient les concepts version 1 le même matin ont
    //  tous deux écrit, chacun de son côté, « une seule règle vient de là ».
    //  À la fusion, l'assertion de l'un contredisait celle de l'autre. La
    //  provenance `wortlaut-274` n'est pas le nom d'une règle : c'est la clause
    //  qui dit que les versions 1 font foi, et tout ce qui les exécute la porte.
    //
    //  CE QUI NE DOIT PAS ARRIVER, et que ce cas garde vraiment : deux règles
    //  pour UNE question. Ces deux-là en posent deux différentes, et leurs
    //  sources le prouvent — l'une demande si une obligation couvre la période
    //  du besoin à SA date, l'autre si une pièce déjà au plan expire avant une
    //  vacation prévue. Une troisième `wortlaut-274` devra donc nommer SA
    //  question ici, et dire pourquoi elle n'est ni l'une ni l'autre.
    // ------------------------------------------------------------
    const v274 = ENTSCHEIDUNG_REGELN.filter((r) => r.herkunft === "wortlaut-274");
    expect(v274.map((r) => r.regel).sort())
      .toEqual(["nachweis_laeuft_ab", "pflicht_vor_einsatz"]);
    expect(regelVon("pflicht_vor_einsatz").quellen).toEqual(["pflichtVorEinsatz"]);
    expect(regelVon("nachweis_laeuft_ab").quellen).toEqual(["nachweisLaeuftAb"]);
    expect(regelVon("pflicht_vor_einsatz").schwere,
      "l'obligation non couverte interdit, elle ne prévient pas").toBe("rot");
    expect(regelVon("nachweis_laeuft_ab").schwere,
      "la Vorschau prévient, elle ne bloque pas").toBe("orange");
    // Les cinq du Postfach, nommées une par une : une sixième arrivée par
    // accident ne passerait pas.
    const postfach = ENTSCHEIDUNG_REGELN.filter((r) => r.herkunft === "wortlaut-266");
    expect(postfach.map((r) => r.regel).sort()).toEqual([
      "ln_freigabe_ohne_empfaenger", "ln_ruecklauf_zu_pruefen",
      "ln_scan_ohne_zuordnung", "ln_unterschrift_fehlt", "ln_zuordnung_abweichung",
    ]);
    // Et la sixième situation du §8 n'a PAS ouvert de règle : elle est une
    // source de `ln_fehlt`, la plus précise, en tête.
    expect(regelVon("ln_fehlt").quellen)
      .toEqual(["lnLeistungOhneNachweis", "lnFehlt"]);
  });

  it("les huit sortes d'`eskalationen` sont toutes reprises, avec leur écran cible", () => {
    // La source de vérité n'est pas une liste recopiée : on FAIT PARLER
    // `eskalationen` avec une donnée dans chacune de ses huit entrées, et on
    // relit les cibles qu'elle nomme.
    const esk = eskalationen({
      problemSchichten: [{ title: "A" }],
      lnFehlt: ["B"],
      lnAbgelehnt2x: [{ title: "C" }],
      bestaetigungOffen: 1,
      kraftstoffOffen: 1,
      belegeFehlen: 1,
      maNichtPlanbar: 1,
      todosUeberfaellig: 1,
    });
    expect(esk.length, "eskalationen ne produit plus huit lignes").toBe(8);
    const zieleAlt = [...new Set(esk.map((e) => e.ziel))].sort();
    const REPRISEN = ["schicht_problem", "ln_fehlt", "ln_abgelehnt", "schicht_unbestaetigt",
      "kraftstoff_offen", "beleg_fehlt", "ma_nicht_planbar", "aufgabe_ueberfaellig"];
    const zieleNeu = [...new Set(REPRISEN.map((c) => regelVon(c).ziel))].sort();
    expect(zieleNeu, "la file n'envoie plus sur les mêmes écrans qu'eskalationen")
      .toEqual(zieleAlt);
    // Et la sévérité de chaque reprise est celle d'avant.
    const schwereAlt = new Map();
    for (const e of esk) schwereAlt.set(e.ziel + "|" + e.ic, e.schwere);
    for (const c of REPRISEN) {
      const r = regelVon(c);
      const alt = schwereAlt.get(r.ziel + "|" + r.ic);
      expect(alt, `l'alarme ${c} (${r.ic}) a disparu d'eskalationen`).toBeTruthy();
      expect(r.schwere, `${c} a changé de gravité`).toBe(alt);
    }
  });

  it("les huit manques du §7.3 sont fermés, et le LN n'ouvre PAS une neuvième règle", () => {
    const LUECKEN = ["einweisung_fehlt", "kontrolle_offen", "abwesenheit_offen",
      "material_nicht_bereit", "unterkunft_fehlt", "bericht_kritisch",
      "aufgabe_blockiert", "schicht_unbestaetigt"];
    expect(LUECKEN.length).toBe(8);
    for (const c of LUECKEN) expect(regelVon(c), `la règle ${c} manque`).toBeTruthy();
    // « LN à signer ou en retard (existe déjà : une seule règle, pas deux) » :
    // les deux entrées du §7.3 sont celles d'`eskalationen`, et il n'en naît
    // pas une troisième DE CE CÔTÉ-LÀ.
    //
    // 30.09.2026 · L3 (Wortlaut 266) — LA GARDE NE FAIBLIT PAS, ELLE SE
    // DÉCOUPE. Les règles qui visent l'écran « ln » viennent désormais de
    // DEUX concepts : les deux du §7.3, et les cinq du
    // Leistungsnachweis-Postfach. Ce banc les sépare par leur PROVENANCE
    // déclarée au lieu de les compter en bloc : une règle du §7.3 ajoutée en
    // douce rougit toujours ici, et une règle du Postfach qui oublierait de
    // dire d'où elle vient rougit aussi.
    const lnRegeln = ENTSCHEIDUNG_REGELN.filter((r) => r.ziel === "ln");
    // 01.10.2026 · LA TROISIÈME PROVENANCE DES RÈGLES DU LN (agent L4, concept
    // LN digital §3.2, §3.5 et §5). « Il manque un Nachweis », « il a été refusé
    // deux fois » et « une personne nommée demande la correction d'une cellule
    // nommée » sont trois faits différents, et le §5 sépare explicitement les
    // trois motifs. La rabattre sur le refus aurait appelé « refus » ce que
    // personne n'a refusé. Les deux du §7.3 se reconnaissent donc à ce que leur
    // provenance NOMME les eskalationen, et non par exclusion du Postfach : par
    // exclusion, toute règle neuve du LN serait tombée dans ce panier.
    expect(lnRegeln.filter((r) => String(r.herkunft).includes("eskalationen")).map((r) => r.regel).sort())
      .toEqual(["ln_abgelehnt", "ln_fehlt"]);
    expect(lnRegeln.filter((r) => r.herkunft === "wortlaut-266")).toHaveLength(5);
  });

  it("aucune phrase ne porte un nombre ni un nom — sinon elle n'est plus une clé", () => {
    for (const r of ENTSCHEIDUNG_REGELN) {
      // 01.10.2026 · S2 — les variantes d'état passent la MÊME épreuve : une
      // phrase qui porterait « fünf Schichten » ne serait plus une clé.
      for (const s of [r.text, ...Object.values(r.textJeStand || {}).map((v) => v.text)]) {
        expect(typeof s, `${r.regel}.text n'est pas une chaîne`).toBe("string");
        expect(s, `${r.regel} porte un gabarit`).not.toMatch(/\$\{/);
        expect(s, `${r.regel} porte un chiffre`).not.toMatch(/\d/);
      }
    }
  });

  it("la table des écrans de rapport ne DIVERGE pas de l'originale", () => {
    // `lib/` est la racine de presque tout : il n'importe pas un module métier
    // (ce serait une boucle). `BERICHT_ZIEL_JE_PROFIL` est donc une COPIE de
    // `koordination/logic.js#BERICHT_ZIEL` — et une copie diverge au premier
    // correctif si personne ne la tient. C'est ce banc qui la tient ; le jour
    // où l'une des deux bouge, il rougit et nomme l'écart. Même leçon que
    // `KOORD_ROLLEN`, qui avait divergé de la matrice.
    expect(BERICHT_ZIEL_JE_PROFIL).toEqual(BERICHT_ZIEL);
  });

  it("chaque règle déclare un impact du vocabulaire fermé, et une couche F2", () => {
    // Un impact inventé serait un jugement que personne n'a posé — et un
    // repli silencieux vers « termin » le cacherait. Il rougit ICI.
    for (const r of ENTSCHEIDUNG_REGELN) {
      expect(IMPAKT, `${r.regel} : impact « ${r.impakt} » hors vocabulaire`)
        .toContain(r.impakt);
      expect(HERKUNFT_SCHICHTEN, `${r.regel} : couche « ${r.schicht} » inconnue`)
        .toContain(r.schicht);
    }
  });
});

// ============================================================
//  ② LE ZÉRO QUI MENTAIT
// ============================================================
describe("② une source muette dit « nicht gemessen », jamais zéro", () => {
  it("la porte de lecture a trois états, et rien ne vaut zéro par défaut", () => {
    expect(quelleLesen(undefined)).toEqual({ art: "stumm" });
    expect(quelleLesen(null)).toEqual({ art: "stumm" });
    expect(quelleLesen("3")).toEqual({ art: "stumm" });      // une chaîne ne compte rien
    expect(quelleLesen(NaN)).toEqual({ art: "stumm" });
    expect(quelleLesen(0)).toEqual({ art: "zahl", zahl: 0 });
    expect(quelleLesen(3)).toEqual({ art: "zahl", zahl: 3 });
    expect(quelleLesen([]).art).toBe("liste");
  });

  it("un monde vide rend TRENTE-TROIS « nicht gemessen » (clause 385), et aucun fait", () => {
    const f = entscheidungen({ jetzt: JETZT });
    expect(f.length).toBe(33);
    expect(f.every((e) => e.nichtGemessen)).toBe(true);
    expect(f.every((e) => e.anzahl === null)).toBe(true);
    for (const e of f) expect(e.text).toContain(NICHT_GEMESSEN);
  });

  it("LE DÉFAUT MESURÉ : bestaetigungOffen non compté ne dit plus « aucune »", () => {
    // Ce que faisait le cockpit du Teamleiter (TeamleiterBereich.jsx:297) :
    // un zéro écrit en dur. `eskalationen` le croit et se tait.
    const alt = eskalationen({ bestaetigungOffen: 0 });
    expect(alt.some((e) => e.ziel === "unbest"),
      "eskalationen sortait déjà l'alarme sur un zéro").toBe(false);
    // La file, elle, distingue « compté à zéro » de « pas compté ».
    const nichtGezaehlt = entscheidungen({ jetzt: JETZT })
      .find((e) => e.regel === "schicht_unbestaetigt");
    expect(nichtGezaehlt.nichtGemessen).toBe(true);
    expect(nichtGezaehlt.text).toBe(`Schicht nicht bestätigt — ${NICHT_GEMESSEN}`);
    // Un zéro VRAIMENT compté ne produit AUCUNE entrée : il n'y a rien à
    // décider, et la file ne le dit pas non plus « non mesuré ». Les trois
    // états sont donc bien distincts — fait, zéro mesuré, inconnu — là où
    // `eskalationen` n'en avait que deux.
    const echtNull = entscheidungen({ jetzt: JETZT, bestaetigungOffen: 0 })
      .filter((e) => e.regel === "schicht_unbestaetigt");
    expect(echtNull, "un zéro compté ne doit rien mettre dans la file").toEqual([]);
    const echtDrei = entscheidungen({ jetzt: JETZT, bestaetigungOffen: 3 })
      .find((e) => e.regel === "schicht_unbestaetigt");
    expect(echtDrei.nichtGemessen).toBe(false);
    expect(echtDrei.anzahl).toBe(3);
    expect(echtDrei.text, "le compte ne rentre pas dans la phrase")
      .toBe("Schicht nicht bestätigt");
  });

  it("le compteur de menu vaut `null` quand rien n'a été mesuré, jamais 0", () => {
    const z = zaehlerFuerMenue("teamleiter", { jetzt: JETZT });
    expect(Object.values(z).every((v) => v === null),
      "un compteur montre un chiffre sur un monde muet").toBe(true);
    // Et il nomme les modules dont le chiffre est vrai mais incomplet.
    const halb = zaehlerUnvollstaendig("teamleiter", {
      jetzt: JETZT, todosUeberfaellig: 2,   // `todosBlockiert` reste muet
    });
    expect(halb).toContain("todosall");
  });
});

// ============================================================
//  ③ L'IDENTITÉ D'UN FAIT
// ============================================================
describe("③ une même anomalie reste un même fait, partout", () => {
  const welt = weltAC23();

  it("l'identifiant est déterministe et se fonde sur la `sid`, pas sur la position", () => {
    const a = entscheidungen(welt).find((e) => !e.nichtGemessen);
    const b = entscheidungen(weltAC23()).find((e) => !e.nichtGemessen);
    expect(a.id).toBe(ID_AC23);
    expect(b.id).toBe(a.id);
    expect(a.sid).toBe(SID_AC23);
  });

  it("deux profils voient le même id, même quand l'écran cible diffère", () => {
    const w = weltAC23({ berichtKritisch: [{ id: "b-erfunden-1", titel: "Böschung" }] });
    const gf = entscheidungenFuer("chefin", w).find((e) => e.regel === "bericht_kritisch");
    const tl = entscheidungenFuer("teamleiter", w).find((e) => e.regel === "bericht_kritisch");
    expect(gf.id).toBe(tl.id);
    expect(gf.ziel).toBe("berichte");
    expect(tl.ziel, "le Teamleiter lit les rapports dans son cockpit").toBe("koord");
    expect(zielFuer("bericht_kritisch", "teamleiter")).toBe("koord");
  });

  it("cinq jours sans LN sur le même chantier font UN fait, pas cinq", () => {
    const f = entscheidungen({ jetzt: JETZT, lnFehlt: ["Flapo", "Flapo", "Flapo"] })
      .filter((e) => e.regel === "ln_fehlt" && !e.nichtGemessen);
    expect(f.length).toBe(1);
    expect(f[0].objekte).toEqual(["Flapo"]);
  });

  it("un objet sans aucune identité rejoint un fait d'ensemble — il ne disparaît pas", () => {
    const f = entscheidungen({ jetzt: JETZT, materialNichtBereit: [{}, {}] })
      .filter((e) => e.regel === "material_nicht_bereit" && !e.nichtGemessen);
    expect(f.length).toBe(1);
    expect(f[0].id).toBe(entscheidungId("material_nicht_bereit", SCHLUESSEL_GESAMT));
    expect(f[0].anzahl).toBe(2);
  });

  it("chaque entrée porte les sept choses que le concept exige", () => {
    const e = entscheidungen(welt).find((x) => !x.nichtGemessen);
    expect(e.ursache, "la cause").toBeTruthy();
    expect(e.baustelle, "le chantier").toBe("Flapo");
    expect(e.sid, "la Schicht").toBe(SID_AC23);
    expect(e.frist, "la date limite").toBe(SCHICHT_AC23.beginn);
    expect(e.besitzer, "le responsable").toBe("einsatzleiter");
    expect(e.beleg, "la preuve source").toEqual({
      schicht: "plan", quelle: "einweisungFehlt",
      autor: "Dispo (erfunden)", zeit: "2026-09-19T17:30:00.000Z",
    });
    expect(e.impakt, "l'impact").toBe("sicherheit");
    expect(e.ziel, "l'action directe").toBe("plan");
  });

  it("une preuve que la source ne porte PAS reste nulle — jamais inventée", () => {
    const e = entscheidungen({ jetzt: JETZT, unterkunftFehlt: [{ id: "u1", name: "Hotel X" }] })
      .find((x) => x.regel === "unterkunft_fehlt" && !x.nichtGemessen);
    expect(e.beleg.autor).toBe(null);
    expect(e.beleg.zeit).toBe(null);
    expect(e.frist, "aucune date n'est déduite de rien").toBe(null);
  });
});

// ============================================================
//  ④ LA PRIORITÉ PAR URGENCE RÉELLE
// ============================================================
describe("④ la priorité suit le départ, puis l'impact, puis le retard", () => {
  it("un départ dans deux heures passe devant un départ dans trois jours", () => {
    const nah = { impakt: "termin", schwere: "orange", beginn: "2026-09-20T10:00:00.000Z" };
    const fern = { impakt: "termin", schwere: "orange", beginn: "2026-09-23T10:00:00.000Z" };
    expect(entscheidungRang(nah, JETZT)).toBeGreaterThan(entscheidungRang(fern, JETZT));
  });

  it("à départ égal, la sécurité passe devant l'argent, et l'argent devant le terme", () => {
    const b = { schwere: "orange", beginn: "2026-09-21T06:00:00.000Z" };
    const s = entscheidungRang({ ...b, impakt: "sicherheit" }, JETZT);
    const g = entscheidungRang({ ...b, impakt: "geld" }, JETZT);
    const t = entscheidungRang({ ...b, impakt: "termin" }, JETZT);
    expect(s).toBeGreaterThan(g);
    expect(g).toBeGreaterThan(t);
  });

  it("le retard pèse, et il plafonne — un fait d'il y a un an ne noie pas la file", () => {
    const base = { impakt: "termin", schwere: "orange" };
    const eineWoche = entscheidungRang({ ...base, frist: "2026-09-13T08:00:00.000Z" }, JETZT);
    const einJahr = entscheidungRang({ ...base, frist: "2025-09-20T08:00:00.000Z" }, JETZT);
    expect(eineWoche).toBeGreaterThan(entscheidungRang(base, JETZT));
    expect(einJahr).toBeGreaterThan(eineWoche);
    expect(einJahr - entscheidungRang(base, JETZT), "le retard n'a pas de plafond")
      .toBeLessThanOrEqual(30 * 8);
  });

  it("une entrée sans départ ni frist n'invente aucune urgence", () => {
    expect(entscheidungRang({ impakt: "termin", schwere: "orange" }, JETZT))
      .toBe(100 + 20);
  });

  it("« nicht gemessen » trie en dernier — un inconnu n'est pas une alarme", () => {
    const f = entscheidungen(weltAC23());
    const echt = f.filter((e) => !e.nichtGemessen);
    const stumm = f.filter((e) => e.nichtGemessen);
    expect(echt.length).toBe(1);
    expect(f.indexOf(echt[0]), "le fait n'est pas en tête").toBe(0);
    expect(stumm.length, "un monde entièrement mesuré ne doit rien taire").toBe(0);
  });
});

// ============================================================
//  ⑤ LA FERMETURE — LE CŒUR DE LA DOCTRINE
// ============================================================
describe("⑤ rien ne s'auto-clôt parce qu'un badge a disparu", () => {
  it("le fait résolu, la source ayant répondu : `erledigt`", () => {
    const geloest = weltAC23({ einweisungFehlt: [] });
    expect(entscheidungAbgleich([ID_AC23], geloest)[ID_AC23]).toBe(ABSCHLUSS.ERLEDIGT);
  });

  it("LA SOURCE MUETTE NE FERME RIEN : `unklar`, et l'entrée reste ouverte", () => {
    const stumm = weltAC23({ einweisungFehlt: null });
    expect(entscheidungAbgleich([ID_AC23], stumm)[ID_AC23]).toBe(ABSCHLUSS.UNKLAR);
    // et la file continue de DIRE qu'elle ne sait pas.
    const e = entscheidungen(stumm).find((x) => x.regel === "einweisung_fehlt");
    expect(e.nichtGemessen).toBe(true);
  });

  it("la Schicht annulée : la file reflète l'état exact SANS écraser la cause", () => {
    // Une Schicht annulée sort de la source ; le fait n'est donc plus produit.
    // Mais la CAUSE qu'on a écrite reste lisible dans la décision nommée —
    // c'est la différence entre « c'est réglé » et « on a décidé autrement ».
    const annulliert = weltAC23({
      einweisungFehlt: [],
      akten: [{ id: ID_AC23, grund: "Schicht storniert (Kunde erfunden)", wer: "teamleiter",
        zeit: "2026-09-20T09:00:00.000Z" }],
    });
    expect(entscheidungAbgleich([ID_AC23], annulliert)[ID_AC23]).toBe(ABSCHLUSS.ENTSCHIEDEN);
    expect(entscheidungen(annulliert).some((e) => e.id === ID_AC23)).toBe(false);
  });

  it("une décision nommée ferme même un fait TOUJOURS produit — et elle seule", () => {
    const mitAkte = weltAC23({
      akten: [{ id: ID_AC23, grund: "Einweisung vor Ort erteilt (erfunden)", wer: "chefin" }],
    });
    expect(entscheidungen(mitAkte).some((e) => e.id === ID_AC23)).toBe(false);
    expect(entscheidungAbgleich([ID_AC23], mitAkte)[ID_AC23]).toBe(ABSCHLUSS.ENTSCHIEDEN);
  });

  it("une fermeture SANS MOTIF n'est pas une décision — elle ne ferme rien", () => {
    const ohneGrund = weltAC23({ akten: [{ id: ID_AC23, grund: "  ", wer: "chefin" }] });
    expect(entscheidungen(ohneGrund).some((e) => e.id === ID_AC23)).toBe(true);
    expect(entscheidungAbgleich([ID_AC23], ohneGrund)[ID_AC23]).toBe(ABSCHLUSS.OFFEN);
  });

  it("une décision posée sur un « nicht gemessen » ne rend pas la source bavarde", () => {
    // Le piège : fermer l'entrée d'inconnu et croire ensuite que la règle a
    // répondu — alors tous ses anciens faits se clôtureraient tout seuls.
    const id = entscheidungId("einweisung_fehlt", SCHLUESSEL_GESAMT);
    const welt = {
      jetzt: JETZT,
      akten: [{ id, grund: "Quelle noch nicht angeschlossen (erfunden)", wer: "master" }],
    };
    expect(entscheidungAbgleich([ID_AC23], welt)[ID_AC23]).toBe(ABSCHLUSS.UNKLAR);
  });
});

// ============================================================
//  ⑥ LES DROITS, LA TÂCHE, LES ANCRES, LES LANGUES
// ============================================================
describe("⑥ la file s'appuie sur ce qui existe, et n'écrit pas une seconde vérité", () => {
  it("un profil ne voit que les écrans que la MATRICE lui donne", () => {
    const welt = weltAC23({ maNichtPlanbar: 2, kraftstoffOffen: 1 });
    const tl = entscheidungenFuer("teamleiter", welt);
    const erreichbar = new Set(ansichtenVon("teamleiter"));
    expect(tl.every((e) => erreichbar.has(e.ziel))).toBe(true);
    expect(tl.some((e) => e.regel === "ma_nicht_planbar"),
      "le Teamleiter n'a pas `dokumente` dans la matrice").toBe(false);
    expect(entscheidungenFuer("master", welt).some((e) => e.regel === "ma_nicht_planbar")).toBe(true);
    expect(entscheidungenFuer("kein_profil", welt)).toEqual([]);
  });

  it("le brouillon de tâche porte la même Frist que le fait, et la clef d'appel", () => {
    const e = entscheidungen(weltAC23()).find((x) => !x.nichtGemessen);
    const t = uebernahmeAufgabe(e, "teamleiter");
    expect(t.refTabelle).toBe(ENTSCHEIDUNG_REF_TABELLE);
    expect(t.refId).toBe(ID_AC23);
    expect(t.clientRequestId, "deux clics feraient deux tâches").toBe(ID_AC23);
    expect(t.deadline, "la file et le calendrier porteraient deux dates").toBe(e.frist);
    expect(t.besitzerRolle).toBe("einsatzleiter");
    expect(t.prioritaet).toBe("kritisch");
    expect(uebernahmeAufgabe(null, "x")).toBe(null);
  });

  it("la tâche liée se retrouve par l'identifiant du fait, et par lui seul", () => {
    const todos = [
      { id: "t1", refTabelle: "berichte", refId: ID_AC23 },
      { id: "t2", refTabelle: ENTSCHEIDUNG_REF_TABELLE, refId: ID_AC23 },
    ];
    expect(aufgabeZurEntscheidung(todos, ID_AC23).id).toBe("t2");
    expect(aufgabeZurEntscheidung(null, ID_AC23), "null n'est pas une liste vide").toBe(null);
    expect(aufgabeZurEntscheidung([], ID_AC23)).toBe(null);
  });

  it("CHAQUE ancre nommée existe au registre — aucune n'est écrite de mémoire", () => {
    const erfunden = Object.entries(ENTSCHEIDUNG_ANKER)
      .filter(([, a]) => !ANKER_IM_REGISTER.has(a))
      .map(([r, a]) => `${r} → ${a}`);
    expect(erfunden, `ancres absentes du registre : ${erfunden.join(", ")}`).toEqual([]);
    // Une règle sans ancre au registre vaut `null`, jamais une ancre fabriquée.
    const e = entscheidungen(weltAC23()).find((x) => !x.nichtGemessen);
    expect(e.anker, "einweisung_fehlt n'a pas encore d'ancre au registre").toBe(null);
  });

  it("les trois codes d'action ont leur libellé allemand et leurs cinq langues", () => {
    for (const code of Object.values(ENTSCHEIDUNG_AKTIONEN)) {
      const label = AKTION_LABEL[code];
      expect(label, `le code ${code} n'a pas de libellé`).toBeTruthy();
      expect(label, `le libellé de ${code} est le code déguisé`).not.toContain("_");
      for (const l of ["fr", "en", "tr", "pl", "ro"]) {
        expect(auto[l][label], `${code} n'a pas de ${l}`).toBeTruthy();
      }
    }
  });

  it("toutes les phrases et leurs causes parlent les cinq langues", () => {
    const zuPruefen = [NICHT_GEMESSEN,
      "Die Quelle dieser Regel hat in diesem Durchlauf nicht geantwortet."];
    for (const r of ENTSCHEIDUNG_REGELN) {
      zuPruefen.push(r.text, r.ursache);
      // 01.10.2026 · S2 — LES PHRASES D'UN AUTRE ÉTAT COMPTENT AUSSI. Une
      // variante déclarée et non traduite sortirait en allemand dans les cinq
      // langues, et personne ne le verrait : la garde les prend toutes.
      for (const v of Object.values(r.textJeStand || {})) zuPruefen.push(v.text, v.ursache);
    }
    for (const l of ["fr", "en", "tr", "pl", "ro"]) {
      const ohne = zuPruefen.filter((s) => !auto[l][s]);
      expect(ohne, `sans ${l} : ${ohne.join(" | ")}`).toEqual([]);
    }
  });
});
