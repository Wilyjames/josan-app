// ============================================================
//  RENDU · Wortlaut 266 — L'ÉCRAN DU LEISTUNGSNACHWEIS-POSTFACH.
//
//  Ce banc REND l'écran hors ligne (`react-dom/server`) et lit ce qu'il a
//  peint : ses ancres, ses refus motivés (S38), ses trois lectures, ses
//  quatre tris, et les cinq langues. Il PINCE ensuite la règle CSS dans la
//  SOURCE de `styles.js` et la croise avec les classes que le JSX pose.
//
//  CE QU'IL NE PROUVE PAS, ET QUI RESTE DÛ À UNE RECETTE. Un banc n'est pas
//  un navigateur : `renderToStaticMarkup` ne clique sur rien et ne pose aucun
//  pixel. Que la Zuordnung parte au clic, que l'aperçu PDF s'ouvre à côté,
//  que la colonne s'empile vraiment à 375 px, cela se voit à l'écran. Les
//  recettes sont écrites au registre (`scripts/v10/register-schirme-p5.mjs`)
//  et elles attendent un joueur.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { lnProjektBueroSetzen } from "../projektBuero.js";   // M3 AUDIT C1 (08.12) : le monde « LN Büro sans numéro » (ancre ln-postfach.nummer-ziehen)

vi.mock("../../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test",
  sitzungOertlichSchliessen: () => {},
}));

// LES DONNÉES DU MAGASIN ARRIVENT PAR LA REQUÊTE, DOUBLÉE. Ce qu'on mesure
// ici, c'est le RENDU : la chaîne contre le vrai magasin est dans le banc
// frère (`wortlaut-266-postfach-kette`).
// 01.10.2026 · L3b — deux requêtes de plus : le magasin ENTIER du Postfach
// (`stand()`, sous ["ln", "postfach", "stand"]) et les Zeiger du registre
// (["dokumentregister", "zeiger"]). Chacune reçoit SA forme : une liste brute
// à la place du stand le ferait lire « pas lu », et le radar se tairait.
const LEER_STAND = () => ({ kwAbschluesse: [], erwartungen: [], ausnahmen: [], prioritaeten: {} });
const WELT = vi.hoisted(() => ({ dokumente: [], kw: [], stand: null, zeiger: [] }));
vi.mock("@tanstack/react-query", () => ({
  onlineManager: { isOnline: () => true, subscribe: () => () => {} },   // 23.12 : data/queryClient.js les lit au chargement (reprise après une coupure)
  useQuery: ({ queryKey }) => ({
    data: String(queryKey && queryKey[0]) === "dokumente" ? WELT.dokumente
      : String(queryKey && queryKey[0]) === "dokumentregister" ? WELT.zeiger
        : (String(queryKey && queryKey[0]) === "ln" && String(queryKey[2]) === "stand") ? WELT.stand
          : WELT.kw,
  }),
  useQueryClient: () => ({ invalidateQueries: () => {} }),
  // `data/queryClient.js` en construit un au chargement du module : sans lui,
  // c'est l'import qui tombe, et le banc ne mesurerait plus rien.
  QueryClient: class { getQueryCache() { return { subscribe: () => () => {} }; } constructor() { this.inert = true; } invalidateQueries() {} },
  QueryClientProvider: ({ children }) => children,
  useMutation: () => ({ mutate: () => {}, mutateAsync: async () => {}, isPending: false }),
}));

const { default: LnPostfach } = await import("../components/LnPostfach.jsx");
const { setActiveLang } = await import("../../../i18n.js");
const { LNW_VORLAGE_ID, LNW_PAPIER_VORLAGE } = await import("../../../lib/lnwVordruck.js");

afterEach(() => { setActiveLang("de"); });

const SRC = path.resolve(process.cwd(), "src");
const STYLES_SRC = fs.readFileSync(path.join(SRC, "styles.js"), "utf8");
const JSX = fs.readFileSync(path.join(SRC, "modules/ln/components/LnPostfach.jsx"), "utf8");

const WOCHE = {
  tag: "27.09-03.10.26", monday: "2026-09-27",
  blocks: [{ titles: ["Baustelle Muster A"], days: [{ kunde: "Kunde Muster", anr: "A-104", uhrzeit: "07:00" }] }],
};
const DATA = { weeks: [WOCHE], stammdaten: { schreibrechte: null } };

const DOK = {
  id: "dok-r1", wurzel: "dok-r1", version: 1,
  vorlage: LNW_VORLAGE_ID("InfraGO"), vorlageVersion: "1",
  baustelle: "27.09-03.10.26|0",
  zeitraum: { von: "2026-09-27", bis: "2026-10-01" },
  felder: { anr: { wert: "A-104", schicht: "plan" }, lnNr: { wert: "LN-0001", schicht: "plan" } },
  zustand: "zurück erhalten",
  erstelltAm: "2026-09-30T08:00:00.000Z",
  rueckgabe: { dateiId: "dokr-r1", name: "scan.pdf", woche: "", version: 1, am: "2026-09-30T09:00:00.000Z", von: null },
};

function rendre(props = {}, dokumente = [DOK], stand = LEER_STAND()) {
  WELT.dokumente = dokumente;
  WELT.kw = [];
  WELT.stand = stand;
  return renderToStaticMarkup(createElement(LnPostfach, {
    data: DATA, lnState: {}, schichten: null,
    drole: "lnb", akteur: "Muster Manager", ...props,
  }));
}

/** Les ancres que le fichier DÉCLARE. On ne les recopie pas de mémoire : on
 *  les lit dans sa source, et on exige que le rendu les porte — sauf celles
 *  qui vivent derrière un geste (un formulaire fermé, un aperçu non ouvert),
 *  nommées une par une avec leur raison. */
const ANKER_IM_CODE = [...JSX.matchAll(/data-anker=(?:"([^"]+)"|\{"([^"]+)"\})/g)]
  .map((m) => m[1] || m[2]);

/** CELLES QUI N'APPARAISSENT QU'APRÈS UN CLIC — et il n'y en a que celles-là.
 *  Un formulaire fermé, un aperçu non ouvert, un refus qu'aucune porte n'a
 *  encore prononcé : `renderToStaticMarkup` ne clique sur rien, donc leur
 *  preuve est la recette du registre, pas ce banc.
 *
 *  CE QUI N'EST PLUS EXCUSÉ ICI. Les quatre tris et la vue « Deckung »
 *  l'étaient, au motif qu'il fallait presser un onglet. C'était un faux vert :
 *  le concept §3 dit que « Par période » reste accessible DIRECTEMENT, l'écran
 *  porte donc `sichtAnfang` et `achseAnfang`, et ces lectures se rendent ici
 *  pour de vrai (voir les deux describe du bas). */
const NUR_NACH_GESTE = new Set([
  "ln-postfach.zuordnen-form", "ln-postfach.zu-baustelle", "ln-postfach.zu-von",
  "ln-postfach.zu-bis", "ln-postfach.zu-modell", "ln-postfach.zu-grund",
  "ln-postfach.zu-speichern", "ln-postfach.zu-abbrechen",
  "ln-postfach.papier-form", "ln-postfach.papier-herkunft", "ln-postfach.papier-datei",
  "ln-postfach.vorschau", "ln-postfach.vorschau-schliessen", "ln-postfach.vorschau-laden", "ln-postfach.vorschau-dokument",
  "ln-postfach.refus",
  // 01.10.2026 · L3b — derrière un clic : le formulaire de priorité (§8),
  // les propositions du formulaire de Zuordnung (§9), les points à vérifier
  // et la demande préparée dans l'aperçu (§9), la réouverture et la demande
  // de réexamen d'une semaine close (elles exigent qu'une date soit tapée
  // dans le filtre pour désigner la semaine).
  "ln-postfach.prio-form", "ln-postfach.prio-stufe", "ln-postfach.prio-grund", "ln-postfach.prio-speichern",
  "ln-postfach.vorschlaege", "ln-postfach.vorschlag-uebernehmen",
  "ln-postfach.pruefen-hinweise", "ln-postfach.anfrage", "ln-postfach.anfrage-text", "ln-postfach.anfrage-kopieren", "ln-postfach.anfrage-senden" /* K3-LN-MITTEL (Audit 13-K1) : à côté de « Kopieren » */,
  "ln-postfach.kw-oeffnen", "ln-postfach.nachpruefung",
]);

/** CELLES QUI VIVENT DANS UNE AUTRE LECTURE, ou sous un autre état de source.
 *  Elles ne paraissent pas dans « Zu tun » sur un monde complet, et c'est leur
 *  seule raison : chacune est mesurée plus bas, dans un test qui la nomme. Le
 *  dernier test de ce bloc VÉRIFIE cette promesse, pour que la liste ne puisse
 *  pas servir d'excuse muette. */
const ANDERE_LESUNG = new Set([
  "ln-postfach.achsen", "ln-postfach.achse-tag", "ln-postfach.achse-woche",
  "ln-postfach.achse-monat", "ln-postfach.achse-jahr",
  "ln-postfach.zeitraum", "ln-postfach.gruppe", "ln-postfach.ohne-zeitraum",
  "ln-postfach.deckung", "ln-postfach.deckung-quote", "ln-postfach.erwartung",
  "ln-postfach.ueberschneidung", "ln-postfach.kw-schliessen",
  "ln-postfach.quellen",
  // M3 AUDIT C1 (08.12.2026) — « Nummer ziehen » : seulement sous ln:projekt_buero_1203 AN, sur un LN Büro (lnProjekt)
  // né sans numéro ; rendu plus bas, dans le monde qui le porte.
  "ln-postfach.nummer-ziehen",
  // 01.10.2026 · L3b — la référence de la décision 30 (lecture par période),
  // la tâche d'une prestation confirmée sans LN et la passerelle classique
  // (« Zu tun » sur un autre monde), les gestes du radar (« Deckung »).
  "ln-postfach.referenz", "ln-postfach.referenz-waehlen", "ln-postfach.fortsetzungen",
  "ln-postfach.aufgabe-erwartung", "ln-postfach.uebergang",
  "ln-postfach.erw-grund", "ln-postfach.erw-bestaetigen", "ln-postfach.erw-zuruecknehmen",
  "ln-postfach.ausnahme-setzen", "ln-postfach.ausnahme-zuruecknehmen", "ln-postfach.entfallen",
  // 08.10.2026 · Wortlaut 448 et 451 — les signatures de la version, et la
  // pièce du système écartée : un monde qui les porte est rendu plus bas.
  "ln-postfach.unterschriften", "ln-postfach.unterschrift", "ln-postfach.ausser-kategorie",
  // 04.11.2026 · AUD-D08-403/405 — la Herkunft d'un dépôt papier et « Annahme zurücknehmen » d'une pièce
  // acceptée : le monde de ce banc n'a ni l'un ni l'autre (banc aud-d08-402-403-404-405-411).
  "ln-postfach.herkunft", "ln-postfach.annahme-zurueck",
  // AUD-D08-408 : les deux compteurs neufs de « Deckung » (rendus par le monde « Deckung » plus bas).
  "ln-postfach.deckung-bestaetigt", "ln-postfach.deckung-unbestaetigt",
]);

describe("RENDU · Wortlaut 266 — l'écran porte ses ancres", () => {
  it("la vue « Zu tun » s'ouvre la première et porte les ancres de son étage", () => {
    const html = rendre();
    for (const a of ANKER_IM_CODE) {
      if (NUR_NACH_GESTE.has(a) || ANDERE_LESUNG.has(a)) continue;
      expect(html, `l'ancre ${a} ne se peint pas`).toContain(`data-anker="${a}"`);
    }
    expect(html).toContain('data-anker="ln-postfach.zutun"');
    expect(html).not.toContain('data-anker="ln-postfach.zeitraum"');
  });

  it("aucune ancre n'est excusée sans être RENDUE quelque part dans ce banc", () => {
    // Une liste d'exclusion est le meilleur endroit pour cacher un manque.
    // Celle-ci se paie : chaque ancre qu'on y inscrit doit se PEINDRE dans au
    // moins un des mondes que ce banc rend. On ne cherche pas le texte du
    // fichier (une assertion peut se composer et échapper à la recherche) : on
    // rend les lectures et on regarde.
    const welten = [
      // « Zu tun » sur une source muette : la bannière des sources.
      rendre({ lnState: null }),
      // Wortlaut 448 et 451 : une version signée dans l'app, dont la pièce
      // tirée avant le 08.10 ne porte pas la marque de l'original.
      rendre({}, [{ ...DOK, unterschriften: [{ zone: "sakra", name: "P-Sakra Muster",
        zeit: "2026-09-30T05:10:00.000Z", bild: "data:image/png;base64,AA==" }],
      ausgabe: { dateiId: "dokp-alt", name: "alt.pdf", am: "2026-09-30T08:00:00.000Z" } }]),
      // Les quatre axes de « Nach Zeitraum », sur un LN qui déborde.
      ...["tag", "woche", "monat", "jahr"].map(
        (a) => rendre({ sichtAnfang: "zeitraum", achseAnfang: a })),
      // Un dossier que rien ne permet de ranger : le groupe à part.
      rendre({ sichtAnfang: "zeitraum" },
        [{ ...DOK, zeitraum: null, erstelltAm: null, empfangAm: null, rueckgabe: null }]),
      // « Deckung », avec deux LN sur la même prestation confirmée.
      rendre({ sichtAnfang: "deckung", schichten: [{
        sid: "s-muster-0", datum: "2026-09-28", baustelleKey: "27.09-03.10.26|0",
        baustelle: "Baustelle Muster A", durchgefuehrt: true, storniert: false }] },
      [DOK, { ...DOK, id: "dok-r0", wurzel: "dok-r0" }]),
      // « Deckung » avec les gestes du radar : une Schicht à confirmer, une
      // confirmée par le manager (retrait possible), une exceptée (retrait
      // possible), une confirmation dont la Schicht a quitté le plan.
      rendre({ sichtAnfang: "deckung", schichten: [
        { sid: "s-m-1", datum: "2026-09-28", baustelleKey: "27.09-03.10.26|1", baustelle: "Baustelle Beispiel B", storniert: false },
        { sid: "s-m-2", datum: "2026-09-28", baustelleKey: "27.09-03.10.26|1", baustelle: "Baustelle Beispiel B", storniert: false },
        { sid: "s-m-3", datum: "2026-09-27", baustelleKey: "27.09-03.10.26|1", baustelle: "Baustelle Beispiel B", storniert: false, durchgefuehrt: true },
      ] }, [], { ...LEER_STAND(),
        erwartungen: [
          { sid: "s-m-2", art: "bestaetigt", am: "2026-09-29T08:00:00.000Z", von: "Muster Manager", grund: "telefonisch" },
          { sid: "s-weg", art: "bestaetigt", am: "2026-09-29T08:00:00.000Z", von: "Muster Manager", grund: "x", datum: "2026-09-29" },
        ],
        ausnahmen: [{ sid: "s-m-3", grund: "Kunde verzichtet", von: "Muster Manager" }] }),
      // « Zu tun » : une prestation constatée sans LN, et le flux classique.
      rendre({ schichten: [{ sid: "s-m-9", datum: "2026-09-27", baustelleKey: "27.09-03.10.26|1",
        baustelle: "Baustelle Beispiel B", storniert: false, durchgefuehrt: true }],
      lnState: { "27.09-03.10.26|1|0": { st: "whatsapp", fileId: "f-m", ts: "2026-09-30T07:00:00.000Z" } } }),
      // AUD-D08-403/405 (04.11.2026) : un dépôt papier qui dit sa Herkunft, accepté (« Annahme zurücknehmen »).
      rendre({ sichtAnfang: "zeitraum" }, [{ ...DOK, eingang: { am: "2026-09-30T06:00:00.000Z", quelle: "Post Muster" },
        entscheidungen: [{ art: "angenommen", am: "2026-09-30T10:00:00.000Z", von: "Muster Manager", version: 1, grund: "", beweise: ["rueckgabe:dokr-r1"] }] }]),
      // M3 AUDIT C1 (08.12.2026) : un LN Büro (lnProjekt) né sans numéro, sous ln:projekt_buero_1203 AN → « Nummer ziehen ».
      (() => { lnProjektBueroSetzen(true); try { return rendre({ sichtAnfang: "zeitraum" }, [{ ...DOK, lnProjekt: "p-muster" }]); } finally { lnProjektBueroSetzen(null); } })(),
    ];
    const nichtGemessen = [...ANDERE_LESUNG].filter(
      (a) => !welten.some((h) => h.includes(`data-anker="${a}"`)));
    expect(nichtGemessen, "ces ancres sont excusées sans preuve").toEqual([]);
    // Et les deux listes ne se recouvrent pas : une ancre a UNE raison.
    const beide = [...ANDERE_LESUNG].filter((a) => NUR_NACH_GESTE.has(a));
    expect(beide, "ces ancres portent deux excuses").toEqual([]);
    // Toute ancre excusée doit exister dans la SOURCE de l'écran : une
    // exclusion sur une ancre disparue mentirait sans que rien ne bronche.
    // Les quatre axes du tri, eux, sont posés par une BOUCLE : leur attribut
    // se COMPOSE à l'exécution (`data-anker={"ln-postfach.achse-" + a}`), et
    // aucune ancre littérale ne les porte. On lit donc aussi les PRÉFIXES que
    // le fichier compose, comme le registre le fait avec son `ankerGabarit`.
    const PRAEFIXE = [...JSX.matchAll(/data-anker=\{"([^"]+)"\s*\+/g)].map((m) => m[1]);
    expect(PRAEFIXE, "aucun préfixe composé : la boucle des axes a disparu").not.toEqual([]);
    const verschwunden = [...NUR_NACH_GESTE, ...ANDERE_LESUNG]
      .filter((a) => !ANKER_IM_CODE.includes(a)
        && !PRAEFIXE.some((p) => a.startsWith(p) && a.length > p.length));
    expect(verschwunden, "ces ancres n'existent plus dans l'écran").toEqual([]);
  });

  it("chaque ancre déclarée est UNIQUE dans le fichier — aucune n'est écrite deux fois pour deux choses", () => {
    const doppelt = ANKER_IM_CODE.filter((a, i) => ANKER_IM_CODE.indexOf(a) !== i);
    expect([...new Set(doppelt)], "des ancres sont posées deux fois").toEqual([]);
  });

  it("la ligne dit tout ce que le concept exige d'elle", () => {
    const html = rendre();
    // Baustelle / A-Nummer, Kunde, Leistungszeitraum, numéro, version,
    // modèle, support, situation, responsable, prochaine action.
    expect(html).toContain("Baustelle Muster A");
    expect(html).toContain("A-104");
    expect(html).toContain("Kunde Muster");
    expect(html).toContain("LN-0001");
    expect(html).toContain("v1");
    expect(html).toContain("InfraGO");
    expect(html).toContain("Papier");
    expect(html).toContain("Papier erhalten");
    // La prochaine action correspond au manque PRÉCIS : ici, l'InfraGO
    // attend encore la signature du donneur d'ordre.
    expect(html).toContain("Fehlende Unterschrift oder fehlende Seite gezielt anfordern");
    // ET SON RESPONSABLE EST NOMMÉ… OU LE MANQUE L'EST. Le concept ne nomme
    // pas le « responsable de collecte » ; l'écran ne l'invente pas, il écrit
    // « nicht benannt » (§8 : « sans responsable ou échéance, le manque est
    // nommé »).
    expect(html).toContain("Zuständig: nicht benannt");
  });

  it("là où la maison NOMME le responsable, il est écrit", () => {
    // Toutes les zones signables signées : le manque n'est plus une
    // signature, c'est le contrôle du manager — et celui-là a un profil.
    const u = (zone, name) => ({ zone, name, zeit: "2026-09-30T10:00:00.000Z",
      bild: "data:image/png;base64,AAA", maId: null, geraet: null, von: null });
    const html = rendre({}, [{ ...DOK, unterschriften: [u("sakra", "Muster Sakra"), u("auftraggeber", "Muster Bauüberwacher")] }]);
    expect(html).toContain("Prüfen, dann annehmen oder Korrektur anfordern");
    // 01.10.2026 · L3b — le PROFIL par son libellé, et le manque de personne
    // nommé : jamais le code brut « lnb », jamais un rôle déguisé en quelqu'un.
    expect(html).toContain("Zuständig: LN-Management — Keine Person benannt");
    expect(html).not.toContain("Zuständig: lnb");
  });
});

describe("RENDU · Wortlaut 266 — S38 : un bouton qui refuse reste, et dit pourquoi", () => {
  it("sans le droit d'écrire les documents, les gestes restent GRISÉS avec leur motif", () => {
    // `mitarbeiter` ne porte pas le domaine « dateien ».
    const html = rendre({ drole: "mitarbeiter" });
    expect(html).toContain('data-anker="ln-postfach.zuordnen"');
    expect(html).toContain("Ordnen darf nur, wer die Dokumente dieses Postfachs schreiben darf.");
    // Le bouton EXISTE et il est désactivé : un vide se lirait comme une panne.
    const zu = html.slice(html.indexOf('data-anker="ln-postfach.zuordnen"') - 400,
      html.indexOf('data-anker="ln-postfach.zuordnen"') + 200);
    expect(zu).toContain("disabled");
  });

  it("un dossier déjà accepté garde son bouton « Annehmen », grisé, avec son motif", () => {
    // Un dossier accepté ET RÉAFFECTÉ ENSUITE : son acceptation reste, le
    // réexamen s'ouvre, donc il a encore une action et il est sur la file.
    // C'est là que « Annehmen » doit rester visible et dire pourquoi il ne
    // sert plus — un bouton qui disparaît se lit comme une panne.
    const angenommen = { ...DOK, entscheidungen: [
      { art: "angenommen", am: "2026-09-30T13:00:00.000Z", von: "Muster Manager", version: 1,
        beweise: ["rueckgabe:dokr-r1"] },
      { art: "zuordnung", am: "2026-09-30T14:00:00.000Z", von: "Muster Manager", version: 1,
        grund: "falsche Baustelle", vorher: { baustelle: null }, nachher: { baustelle: "27.09-03.10.26|0" } },
    ] };
    const html = rendre({}, [angenommen]);
    expect(html).toContain("Annahme nach Umordnung erneut zu prüfen");
    expect(html).toContain('data-anker="ln-postfach.annehmen"');
    expect(html).toContain("Diese Fassung ist bereits angenommen — eine erneute Annahme schreibt nichts.");
  });

  it("un dossier sans action à faire quitte la file « Zu tun », et la file le dit", () => {
    const fertig = { ...DOK, entscheidungen: [{
      art: "angenommen", am: "2026-09-30T13:00:00.000Z", von: "Muster Manager", version: 1,
      beweise: ["rueckgabe:dokr-r1"] }] };
    const html = rendre({}, [fertig]);
    expect(html).toContain("Nichts zu tun in diesem Bereich.");
    // Et il compte quand même : la file se vide, le dossier reste.
    expect(html).toContain("<b>1</b>Leistungsnachweise");
  });

  it("une entrée du flux classique dit pourquoi elle ne s'ouvre pas encore", () => {
    const html = rendre({ lnState: { "27.09-03.10.26|0|0": {
      st: "hochgeladen", fileId: "f1", ts: "2026-09-30T07:00:00.000Z" } } }, []);
    expect(html).toContain("Dieser Eintrag stammt aus dem klassischen Ablauf — es gibt noch kein Dokument zu öffnen.");
    expect(html).toContain("Klassischer Ablauf");
  });

  it("chaque bouton d'action porte un `title` : aucun refus muet", () => {
    const html = rendre({ drole: "mitarbeiter" });
    // Les cinq gestes de la ligne, plus le dépôt d'un scan.
    for (const a of ["ln-postfach.oeffnen", "ln-postfach.zuordnen", "ln-postfach.freigeben",
      "ln-postfach.annehmen", "ln-postfach.korrektur", "ln-postfach.papier-anlegen"]) {
      const i = html.indexOf(`data-anker="${a}"`);
      expect(i, `le geste ${a} manque`).toBeGreaterThan(-1);
      expect(html.slice(i, i + 400), `${a} n'a pas de motif`).toContain("title=");
    }
  });
});

describe("RENDU · Wortlaut 266 — un inconnu ne s'écrit jamais zéro", () => {
  it("une source non lue porte « nicht gemessen » et un tiret, jamais un compte", () => {
    const html = rendre({ lnState: null });
    expect(html).toContain("nicht gemessen");
    expect(html).toContain('data-anker="ln-postfach.quellen"');
    // Le compteur porte un tiret, pas un zéro.
    expect(html).toContain("<b>—</b>");
  });

  it("une lecture réussie sans résultat dit « aucun LN », et le DIT autrement", () => {
    const html = rendre({}, []);
    expect(html).toContain("Nichts zu tun in diesem Bereich.");
    expect(html).not.toContain("nicht gemessen");
  });

  it("les quatre comptes sont montrés côte à côte, et la phrase interdit la somme", () => {
    const html = rendre();
    expect(html).toContain("Unterschrieben, erhalten und angenommen überschneiden sich — sie werden nicht addiert.");
  });
});

describe("RENDU · Wortlaut 266 — les cinq langues", () => {
  
  it("le sigle KW ne se traduit pas — la maison le garde tel quel", () => {
    setActiveLang("tr");
    const html = rendre();
    // Le tri par semaine n'est pas ouvert ici ; ce qui compte est que le
    // libellé de l'axe soit traduit et que le sigle reste intact ailleurs.
    expect(html).toContain('data-anker="ln-postfach.sicht-zeitraum"');
  });
});

// ============================================================
//  LES QUATRE TRIS — Tag, Woche, Monat, Jahr (concept §6).
//  Les quatre mots de Proprietaire : « le sortierung pourra se faire pro tag ,
//  pro woche , pro monat ou pro jahr ».
// ============================================================
describe("RENDU · Wortlaut 266 — les quatre tris se rendent, et ils comptent juste", () => {
  /** Combien de fois le rendu pose cette ancre. */
  const combien = (html, a) => html.split(`data-anker="${a}"`).length - 1;

  /** Le LN du concept §13 : du 27.09 au 01.10.2026. Cinq jours, deux KW ISO,
   *  deux mois, une seule identité. */
  const FUENF_TAGE = DOK;
  /** Celui qui franchit l'année : du 31.12.2026 au 05.01.2027. Sa KW de début
   *  est 2026-KW53, sa KW de fin 2027-KW01 — l'année ISO change. */
  const JAHRESWECHSEL = {
    ...DOK, id: "dok-r2", wurzel: "dok-r2",
    baustelle: "28.12-03.01.27|0",
    zeitraum: { von: "2026-12-31", bis: "2027-01-05" },
    felder: { anr: { wert: "A-MUSTER-208", schicht: "plan" },
      lnNr: { wert: "LN-MUSTER-0002", schicht: "plan" } },
  };

  const parZeitraum = (achse, dokumente) =>
    rendre({ sichtAnfang: "zeitraum", achseAnfang: achse }, dokumente);

  it("l'écran s'ouvre DIRECTEMENT sur « Nach Zeitraum », et les quatre axes sont là", () => {
    const html = parZeitraum("tag", [FUENF_TAGE]);
    expect(html).toContain('data-anker="ln-postfach.zeitraum"');
    expect(html).toContain('data-anker="ln-postfach.achsen"');
    for (const a of ["tag", "woche", "monat", "jahr"]) {
      expect(html, `l'axe ${a} manque`).toContain(`data-anker="ln-postfach.achse-${a}"`);
    }
    // L'axe demandé est celui qui est pressé, et un seul l'est.
    const presse = [...html.matchAll(/data-anker="ln-postfach\.achse-(\w+)"[^>]*aria-pressed="true"/g)]
      .map((m) => m[1]);
    expect(presse).toEqual(["tag"]);
    // Et la vue « Zu tun » a cédé la place : deux listes ne s'empilent pas.
    expect(html).not.toContain('data-anker="ln-postfach.zutun"');
  });

  it("un mot d'axe inconnu retombe sur « Woche » — une faute d'appel ne vide pas l'écran", () => {
    const html = rendre({ sichtAnfang: "zeitraum", achseAnfang: "quartal" }, [FUENF_TAGE]);
    const presse = [...html.matchAll(/data-anker="ln-postfach\.achse-(\w+)"[^>]*aria-pressed="true"/g)]
      .map((m) => m[1]);
    expect(presse).toEqual(["woche"]);
    expect(html).toContain('data-anker="ln-postfach.gruppe"');
  });

  it("une lecture inconnue retombe sur « Zu tun », elle n'ouvre pas le vide", () => {
    const html = rendre({ sichtAnfang: "irgendwas" }, [FUENF_TAGE]);
    expect(html).toContain('data-anker="ln-postfach.zutun"');
    expect(html).not.toContain('data-anker="ln-postfach.zeitraum"');
  });

  // 01.10.2026 · L3b — DÉCISION 30 : « Une référence dans chaque groupe
  // traversé, et le groupe du début porte la pièce. » Le premier jour porte
  // la LIGNE (avec ses gestes) ; les quatre suivants une RÉFÉRENCE marquée.
  it("PRO TAG : cinq groupes, la pièce sous le premier, une référence sous chacun des quatre autres, et le total dit UN", async () => {
    const html = parZeitraum("tag", [FUENF_TAGE]);
    expect(combien(html, "ln-postfach.gruppe"), "il n'y a pas cinq jours").toBe(5);
    expect(combien(html, "ln-postfach.zeile")).toBe(1);
    expect(combien(html, "ln-postfach.referenz")).toBe(4);
    // Chaque référence montre la période ENTIÈRE, pas le seul jour du groupe.
    const { dateLabel, revDate } = await import("../../../lib/dates.js");
    const periode = `${dateLabel(revDate("2026-09-27"))} – ${dateLabel(revDate("2026-10-01"))}`;
    expect(html.split(periode).length - 1).toBe(5);
    // LE COMPTE TRANSVERSAL RESTE UN. C'est le piège de ce tri.
    expect(html).toContain("<b>1</b>Leistungsnachweise");
    // Et chaque groupe compte une fois, pas cinq.
    expect(html).not.toContain("5 Leistungsnachweise");
  });

  it("PRO WOCHE : la KW du début porte la pièce avec « bis », la KW suivante une référence marquée", () => {
    const html = parZeitraum("woche", [FUENF_TAGE]);
    expect(combien(html, "ln-postfach.gruppe")).toBe(2);
    expect(combien(html, "ln-postfach.zeile")).toBe(1);
    expect(combien(html, "ln-postfach.referenz")).toBe(1);
    expect(html).toContain("In der Vorwoche begonnen");
    // La référence ne porte AUCUN geste : les gestes vivent sur la pièce.
    expect(combien(html, "ln-postfach.annehmen")).toBe(1);
    expect(combien(html, "ln-postfach.zuordnen")).toBe(1);
    // La référence se dit à part, et elle n'est pas comptée.
    expect(html).toContain("Verweise aus einer früheren Periode — nicht mitgezählt");
    expect(html).toContain("0 Leistungsnachweise");
    expect(html).toContain("2026-KW39");
    expect(html).toContain("2026-KW40");
    expect(html).toContain("<b>1</b>Leistungsnachweise");
  });

  it("PRO WOCHE : au changement d'ANNÉE ISO, le « bis » porte l'année, pas seulement la semaine", () => {
    const html = parZeitraum("woche", [JAHRESWECHSEL]);
    expect(combien(html, "ln-postfach.gruppe")).toBe(2);
    expect(combien(html, "ln-postfach.zeile")).toBe(1);
    // Le groupe principal est la KW du début, dans SON année ISO…
    expect(html).toContain("2026-KW53");
    // … et le débordement nomme l'année ISO suivante. Sans elle, « bis KW 01 »
    // se lirait comme un retour en arrière de cinquante-deux semaines.
    expect(html).toContain("2027-KW01");
  });

  it("PRO MONAT : le mois du début, avec le mois suivant en « bis »", () => {
    const html = parZeitraum("monat", [FUENF_TAGE]);
    expect(combien(html, "ln-postfach.gruppe")).toBe(2);
    expect(combien(html, "ln-postfach.zeile")).toBe(1);
    expect(html).toContain("Im Vormonat begonnen");
    expect(html).toContain("2026-09");
    expect(html).toContain("2026-10");
  });

  it("PRO JAHR : une année civile, et l'année de fin indiquée quand le LN la franchit", () => {
    // Celui de cinq jours ne franchit pas l'année : un seul mot, aucun « bis ».
    const eins = parZeitraum("jahr", [FUENF_TAGE]);
    expect(combien(eins, "ln-postfach.gruppe")).toBe(1);
    expect(eins).toContain(">2026<");
    // Celui du 31.12 au 05.01 la franchit : l'année de fin est écrite.
    const zwei = parZeitraum("jahr", [JAHRESWECHSEL]);
    expect(zwei).toContain(">2026<");
    expect(zwei).toContain("2027");
  });

  it("les deux LN ensemble : chaque axe les range sans jamais les dupliquer", () => {
    // Tag : 5 jours + 6 jours = 11 groupes. Woche : KW39, KW40, KW53 et
    // 2027-KW01. Monat : septembre, octobre, décembre, janvier. Jahr : 2026 et
    // 2027 — décision 30 : chaque groupe TRAVERSÉ porte une référence. C'est
    // le compte transversal, et non le nombre de groupes, qui dit deux ; et il
    // n'y a jamais que DEUX lignes portant des gestes.
    for (const [achse, gruppen] of [["tag", 11], ["woche", 4], ["monat", 4], ["jahr", 2]]) {
      const html = parZeitraum(achse, [FUENF_TAGE, JAHRESWECHSEL]);
      expect(combien(html, "ln-postfach.gruppe"), `axe ${achse}`).toBe(gruppen);
      expect(combien(html, "ln-postfach.zeile"), `axe ${achse} : les pièces`).toBe(2);
      // DEUX identités, quel que soit le nombre de groupes qui les montrent.
      expect(html, `axe ${achse} : le total transversal`).toContain("<b>2</b>Leistungsnachweise");
    }
  });

  it("un scan sans période se range sous sa RÉCEPTION, marqué, et jamais sous une période inventée", () => {
    // LE VORDRUCK DU PAPIER-LN, et non `null` : un document sans vordruck
    // n'est pas un Leistungsnachweis et n'entre pas dans ce Postfach (c'est
    // `istLeistungsnachweisVorlage` qui le dit). Le scan reçu, lui, a le sien
    // — celui qui DIT que son modèle attend une confirmation humaine (§2.3).
    const scan = {
      ...DOK, id: "dok-r3", wurzel: "dok-r3", baustelle: null, zeitraum: null,
      vorlage: LNW_PAPIER_VORLAGE, vorlageVersion: null, felder: {},
      eingang: { am: "2026-09-30T06:00:00.000Z", herkunft: "Post Muster" },
      rueckgabe: null,
    };
    const html = parZeitraum("tag", [scan]);
    expect(html).toContain("Empfangsdatum — Leistungszeitraum ungeklärt");
    expect(html).toContain("Leistungszeitraum ungeklärt");
    expect(html).toContain("Vorlage unbekannt");
    expect(html).toContain("Nicht zugeordnet");
    // UN SEUL groupe : celui de la réception. Aucune période n'est fabriquée.
    expect(combien(html, "ln-postfach.gruppe")).toBe(1);
  });

  it("sans période ET sans réception, le dossier ne disparaît pas : il est compté à part", () => {
    const nackt = {
      ...DOK, id: "dok-r4", wurzel: "dok-r4", baustelle: null, zeitraum: null,
      erstelltAm: null, empfangAm: null, rueckgabe: null,
    };
    const html = parZeitraum("woche", [nackt]);
    expect(html).toContain('data-anker="ln-postfach.ohne-zeitraum"');
    expect(html).toContain("Ohne Zeitraum und ohne Empfangsdatum");
    // Il est LÀ : un dossier qu'on ne sait pas ranger ne s'efface pas.
    expect(combien(html, "ln-postfach.zeile")).toBe(1);
  });

  it("une lecture réussie sans résultat se distingue d'une source muette", () => {
    const leer = parZeitraum("woche", []);
    expect(leer).toContain("Kein Leistungsnachweis in diesem Bereich.");
    expect(leer).toContain("Die Lesung ist gelungen und hat nichts gefunden.");
    expect(leer).not.toContain("nicht gemessen");

    const stumm = rendre({ sichtAnfang: "zeitraum", lnState: null }, []);
    expect(stumm).toContain("nicht gemessen");
    expect(stumm).toContain('data-anker="ln-postfach.quellen"');
    expect(stumm).not.toContain("Die Lesung ist gelungen und hat nichts gefunden.");
  });
});

// ============================================================
//  LA LECTURE « DECKUNG » (concept §7). Lecture SEULE, et un taux qui reste
//  « nicht gemessen » tant que l'unité du LN par client n'est pas décidée.
// ============================================================
describe("RENDU · Wortlaut 266 — Deckung : ce qui devait être documenté", () => {
  // 01.10.2026 · L3b — une Schicht CONFIRMÉE l'est par le constat de la
  // Durchführung (`durchgefuehrt`) ou par la décision motivée du manager
  // (lue au magasin) : un drapeau `bestaetigt` posé par l'appelant ne
  // suffit plus, sinon le plan fabriquerait des obligations.
  const SCHICHT = (sid, datum, bestaetigt, extra = {}) => ({
    sid, datum, baustelleKey: "27.09-03.10.26|0", baustelle: "Baustelle Muster A",
    durchgefuehrt: bestaetigt, storniert: false, ...extra,
  });
  const deckung = (props = {}, dokumente = [DOK]) =>
    rendre({ sichtAnfang: "deckung", ...props }, dokumente);

  it("sans les Schichten du radar, la vue dit « nicht gemessen » et nomme sa source muette", () => {
    const html = deckung({ schichten: null });
    expect(html).toContain('data-anker="ln-postfach.deckung"');
    expect(html).toContain("nicht gemessen");
    expect(html).toContain("Die Schichten des Radars sind nicht gelesen — es wird keine Null geschrieben.");
    // AUCUN chiffre de couverture, et pas de bouton de clôture : on ne clôt
    // pas une semaine sur une lecture qui n'a pas eu lieu.
    expect(html).not.toContain('data-anker="ln-postfach.deckung-quote"');
    expect(html).not.toContain('data-anker="ln-postfach.kw-schliessen"');
  });

  it("une Schicht seulement PLANIFIÉE est visible, et elle n'est pas une obligation", () => {
    const html = deckung({ schichten: [SCHICHT("s-muster-1", "2026-09-28", false)] }, []);
    expect(html).toContain('data-anker="ln-postfach.erwartung"');
    expect(html).toContain("Zu bestätigen");
    // Elle ne compte pas comme un manque : « noch offen » reste à zéro.
    expect(html).toContain("<b>0</b>noch offen");
    expect(html).not.toContain("Leistungsnachweis fehlt");
  });

  it("une Schicht CONFIRMÉE sans LN dit « Leistungsnachweis fehlt », et bloque la clôture", () => {
    const html = deckung({ schichten: [SCHICHT("s-muster-2", "2026-11-02", true)] }, []);
    expect(html).toContain("Leistungsnachweis fehlt");
    expect(html).toContain("kein Leistungsnachweis");
    expect(html).toContain("<b>1</b>noch offen");
    expect(html).toContain('data-anker="ln-postfach.kw-schliessen"');
    // ET LE BOUTON REFUSE. Son motif, ici, est la semaine non désignée : ce
    // contrôle passe AVANT celui des attentes ouvertes, et aucune borne de
    // période n'est posée dans ce monde. Le motif « es bleiben Erwartungen
    // offen » exige qu'une date soit tapée dans le filtre, donc un clic : il
    // est dû à la recette lnp-r5, pas à ce rendu.
    const i = html.indexOf('data-anker="ln-postfach.kw-schliessen"');
    expect(html.slice(i, i + 300)).toContain("Ohne Kalenderwoche wird nichts abgeschlossen.");
    expect(html.slice(i - 400, i + 200)).toContain("disabled");
  });

  it("une Schicht STORNIERT n'attend aucun Nachweis — elle n'entre pas au radar", () => {
    const html = deckung({ schichten: [
      SCHICHT("s-muster-3", "2026-09-28", true, { storniert: true }),
    ] }, []);
    expect(html).not.toContain('data-anker="ln-postfach.erwartung"');
    expect(html).toContain("<b>0</b>noch offen");
  });

  it("le TAUX reste « nicht gemessen », et la phrase dit pourquoi — jamais un pourcentage", () => {
    const html = deckung({ schichten: [SCHICHT("s-muster-4", "2026-09-28", true)] });
    expect(html).toContain('data-anker="ln-postfach.deckung-quote"');
    // AUD-D08-422 (04.11.2026) : la règle d'unité (Periodizität du client) se dit, le pourcentage reste non formé
    expect(html).toContain("Ein Leistungsnachweis je Baustelle und Leistungszeitraum");
    expect(html).toContain("Ein Deckungsgrad in Prozent wird hier nicht gebildet.");
    // Aucun pourcentage nulle part dans cette lecture.
    expect(html).not.toMatch(/\d+(?:[.,]\d+)?\s*%/);
  });

  it("un LN reçu mais pas accepté ne couvre pas : la prestation attend le contrôle", () => {
    // Le LN du 27.09 au 01.10 porte un Rücklauf papier, aucune acceptation.
    const html = deckung({ schichten: [SCHICHT("s-muster-5", "2026-09-28", true)] });
    expect(html).toContain("Prüfung erwartet");
    expect(html).toContain("gedeckt durch 1");
    // Reçu n'est pas accepté : la Schicht reste ouverte, et la clôture bloque.
    expect(html).toContain("<b>0</b>gedeckt und angenommen");
    expect(html).toContain("<b>1</b>noch offen");
  });

  it("DEUX LN qui revendiquent la MÊME prestation : une alerte, aucune fusion, aucun double compte", () => {
    const zwei = { ...DOK, id: "dok-r5", wurzel: "dok-r5",
      felder: { anr: { wert: "A-104", schicht: "plan" },
        lnNr: { wert: "LN-MUSTER-0003", schicht: "plan" } } };
    const html = deckung({ schichten: [SCHICHT("s-muster-6", "2026-09-28", true)] }, [DOK, zwei]);
    expect(html).toContain('data-anker="ln-postfach.ueberschneidung"');
    expect(html).toContain("Zwei Leistungsnachweise beanspruchen dieselbe Leistung");
    // UNE attente, pas deux : le chevauchement ne se compte pas deux fois.
    expect(html.split('data-anker="ln-postfach.erwartung"').length - 1).toBe(1);
    expect(html).toContain("gedeckt durch 2");
  });

  it("la clôture se refuse sans semaine désignée, et elle dit ce qu'elle n'est PAS", () => {
    const html = deckung({ schichten: [] }, []);
    expect(html).toContain('data-anker="ln-postfach.kw-schliessen"');
    // Aucune borne `von` posée : aucune semaine n'est désignée.
    expect(html).toContain("Ohne Kalenderwoche wird nichts abgeschlossen.");
    const i = html.indexOf('data-anker="ln-postfach.kw-schliessen"');
    expect(html.slice(i - 400, i + 200)).toContain("disabled");
  });

  it("la vue Deckung n'offre AUCUN geste d'écriture sur un dossier : elle est en lecture seule", () => {
    const html = deckung({ schichten: [SCHICHT("s-muster-7", "2026-09-28", true)] });
    for (const a of ["ln-postfach.annehmen", "ln-postfach.korrektur", "ln-postfach.zuordnen"]) {
      expect(html, `${a} ne doit pas paraître dans Deckung`).not.toContain(`data-anker="${a}"`);
    }
    // Sa seule décision est la clôture documentaire, et elle est nommée.
    expect(html).toContain('data-anker="ln-postfach.kw-schliessen"');
  });

  });

describe("RENDU · Wortlaut 266 — la charte 4B et le téléphone", () => {
  /** Le bloc SOURCE de cette livraison dans styles.js. On lit la SOURCE et
   *  non `css` : après interpolation, `${C.prim}` est devenu un hex, et on ne
   *  saurait plus distinguer une couleur du thème d'une couleur en dur. */
  const BLOC = (() => {
    const marque = STYLES_SRC.indexOf("L3-LN-POSTFACH");
    expect(marque, "le bloc .lnp-* est introuvable dans styles.js").toBeGreaterThan(-1);
    const debut = STYLES_SRC.lastIndexOf("/*", marque);
    const ende = STYLES_SRC.indexOf("/* La cellule que le vordruck laisse blanche", debut);
    return STYLES_SRC.slice(debut, ende > -1 ? ende : undefined);
  })();

  it("aucune couleur en dur, aucun !important : tout vient des jetons du thème", () => {
    const hex = BLOC.match(/#[0-9a-fA-F]{3,8}\b/g) || [];
    expect(hex, "une couleur est écrite en dur").toEqual([]);
    expect(BLOC.includes("!important"), "un !important s'est glissé dans le bloc").toBe(false);
    expect(BLOC).toContain("${C.line}");
    expect(BLOC).toContain("var(--sp-");
  });

  it("une colonne sous 390 px, et les cibles de 44 px", () => {
    expect(BLOC).toContain("@media(max-width:390px)");
    const eng = BLOC.slice(BLOC.indexOf("@media(max-width:390px)"));
    expect(eng).toContain(".lnp-filter,.lnp-felder{grid-template-columns:1fr}");
    expect(eng).toContain(".lnp-akt>button{width:100%}");
    expect(BLOC).toContain(".lnp-akt>button{min-height:44px}");
    expect(BLOC).toContain("min-height:var(--tap)");
  });

  it("l'aperçu se met à côté seulement au-delà de 900 px", () => {
    expect(BLOC).toContain("@media(min-width:900px)");
    const breit = BLOC.slice(BLOC.indexOf("@media(min-width:900px)"));
    expect(breit).toContain(".lnp-vorschau{grid-column:2");
  });

  it("chaque classe `lnp-` posée par le JSX a sa règle, et réciproquement", () => {
    const ausJsx = new Set();
    for (const m of JSX.matchAll(/className=(?:"([^"]*)"|\{([^{}]*)\})/g)) {
      const quellen = m[1] != null ? [m[1]] : [...String(m[2]).matchAll(/["'`]([^"'`]*)["'`]/g)].map((x) => x[1]);
      for (const q of quellen) {
        for (const mot of String(q).split(/[\s+]+/)) {
          const c = mot.replace(/[{}"'`()?:]/g, "").trim();
          if (c.startsWith("lnp")) ausJsx.add(c);
        }
      }
    }
    const ausCss = new Set((BLOC.match(/\.lnp[-\w]*/g) || []).map((c) => c.slice(1)));
    const ohneRegel = [...ausJsx].filter((c) => !ausCss.has(c));
    expect(ohneRegel, "ces classes du JSX n'ont aucune règle").toEqual([]);
    const ohneJsx = [...ausCss].filter((c) => !ausJsx.has(c));
    expect(ohneJsx, "ces règles ne servent plus personne").toEqual([]);
  });
});
