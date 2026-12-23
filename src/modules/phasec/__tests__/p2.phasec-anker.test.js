// ============================================================
//  BANC P2 · LES ANCRES DES SEPT ÉCRANS DE LA PHASE C — clause 232.
//
//  CE QUE PROPRIETAIRE ORDONNE (29.09.2026) : « tout doit etre programmer de
//  telle en sorte qu on est le gate sweep et le seitenabdeckung a 100% ».
//  Le registre des 191 pages (F7) ne prend un écran que s'il porte des
//  ANCRES STABLES et une RECETTE.
//
//  POURQUOI CE BANC, ET PAS SEULEMENT LE FICHIER `anker.js`. C'est la leçon
//  du « déclencheur manquant » : une règle juste que rien n'appelle ne vaut
//  rien. Une liste d'ancres qu'aucun banc ne confronte à l'écran est un
//  catalogue de promesses. Ce banc REND les sept écrans et croise les DEUX
//  sens, parce qu'aucune des deux moitiés ne suffit seule :
//
//    ① toute ancre DÉCLARÉE est vraiment peinte. Sans ce sens, une entrée
//       morte resterait au registre, et la recette viserait une prise qui
//       n'existe pas — un FAIL que personne ne saurait expliquer.
//    ② toute ancre PEINTE est déclarée. Sans ce sens, une ancre neuve
//       entrerait dans le code sans jamais entrer au registre : la
//       couverture monterait pendant que la matière échappe. C'est
//       exactement la flatterie que le registre des pages refuse déjà pour
//       ses mots-clefs.
//
//  ET LA FORME COMPTE. Une ancre unique qui se peint deux fois n'est plus
//  une prise : `querySelector` en prendrait une au hasard, et la recette
//  serait vraie un jour sur deux. Le banc le mesure aussi.
//
//  CE QU'IL NE PROUVE PAS. `renderToStaticMarkup` ne joue aucun `useEffect`,
//  ne pose aucun pixel et ne clique sur rien. Une ancre est une PRISE, pas
//  une preuve : que le geste marche se joue à l'écran, et la preuve d'écran
//  reste due — c'est P4.
//
//  AUCUNE ÉCRITURE, AUCUN RÉSEAU, AUCUN NAVIGATEUR.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PHASEC_SCHIRME_ANKER, PHASEC_ANKER, schirmVonAnker } from "../anker.js";
import { SMART_ANKER_LISTE } from "../../smart/anker.js";
import { KETTEN_ANKER, KETTEN_SCHRITT_ANKER, KETTEN_KANDIDAT_ANKER, istKettenBlockAnker } from "../../ketten/anker.js";

// ============================================================
//  LES ANCRES QUI NE SONT PAS À CES ÉCRANS, ET QUI SONT QUAND MÊME PEINTES.
//
//  07.10.2026. L AKTE monte désormais trois composants qui vivent ailleurs :
//  deux blocs de chaîne (modules/ketten) et le volet « Verbunden »
//  (modules/smart). Leurs ancres apparaissent donc au rendu de l AKTE, et le
//  sens ② les a vues : peintes, déclarées nulle part.
//
//  CE QU IL NE FALLAIT PAS FAIRE : les inscrire ici. La forme de ce registre
//  exige un préfixe d ÉCRAN, et ces composants se montent dans PLUSIEURS
//  écrans : le jour où le Kasten montre le même volet, les mêmes noms seraient
//  déclarés une seconde fois, et deux registres diraient la même prise.
//
//  CE QUE CE BLOC FAIT À LA PLACE, et il RESSERRE la garde au lieu de la
//  relâcher : une ancre étrangère est acceptée SEULEMENT si elle est déclarée
//  au registre de son propre composant. Peinte et déclarée dans AUCUN des
//  trois, elle reste rouge. Avant, on aurait pu la faire taire en l écrivant
//  ici, où elle n a rien à faire.
// ============================================================
const FREMDE_REGISTER = new Set([...SMART_ANKER_LISTE, ...KETTEN_ANKER]);

/** Vrai quand l ancre est déclarée au registre d un AUTRE module. */
function istFremdErklaert(nom) {
  if (FREMDE_REGISTER.has(nom)) return true;
  if (istKettenBlockAnker(nom)) return true;
  // Les ancres indexées des chaînes : un code d étape, un rang de candidat.
  return nom.startsWith(KETTEN_SCHRITT_ANKER) || nom.startsWith(KETTEN_KANDIDAT_ANKER);
}

// Les écrans lisent : on leur rend du vide LU (`[]`) plutôt que du non-lu
// (`undefined`), pour que leurs listes se peignent au lieu de rester sur
// « wird geladen » — sinon la moitié des ancres ne serait jamais atteinte.
//
// ET LA DOUBLURE CONNAÎT LA CLÉ. Le banc de rendu rend `[]` à TOUTE requête :
// l'Akte n'y montre alors jamais un document, donc jamais le geste qui
// l'ouvre. Ici, la clé `["dokumente"]` rend les deux documents inventés — un
// ordinaire et un Kontrollbogen —, ce qui fait paraître la liste des
// documents, celle des contrôles, et les gestes qui en sortent. Toute autre
// clé garde son `[]` : on ne nourrit que ce qu'on veut mesurer.
vi.mock("@tanstack/react-query", () => {
  const useQuery = (opts) => {
    const o = opts || {};
    const cle = Array.isArray(o.queryKey) ? o.queryKey[0] : o.queryKey;
    const data = o.initialData !== undefined ? o.initialData
      : cle === "dokumente" ? globalThis.__P2_DOKUMENTE__ || []
        : [];
    return { data, isLoading: false, isPending: false, isFetching: false, isError: false,
      error: null, status: "success", isSuccess: true, refetch: async () => ({ data }) };
  };
  const useQueryClient = () => ({
    invalidateQueries: () => {}, setQueryData: () => {}, getQueryData: () => undefined,
    refetchQueries: async () => {}, removeQueries: () => {}, cancelQueries: async () => {},
  });
  class QueryClient { getQueryCache() { return { subscribe: () => () => {} }; } }
  const QueryClientProvider = ({ children }) => children;
  const onlineManager = { isOnline: () => true, subscribe: () => () => {} };   // 23.12 : data/queryClient.js les lit au chargement (reprise après une coupure)
  return { onlineManager, useQuery, useQueryClient, QueryClient, QueryClientProvider };
});

const { default: AkteAnsicht } = await import("../../projekte/components/AkteAnsicht.jsx");
const { default: DokumentAnsicht } = await import("../../dateien/components/DokumentAnsicht.jsx");
const { default: Checkliste } = await import("../../projekte/components/Checkliste.jsx");
const { default: KontrolleVorbereiten } = await import("../../projekte/components/KontrolleVorbereiten.jsx");
const { default: LnwTab } = await import("../../ln/components/LnwTab.jsx");
const { default: KundenStammdaten } = await import("../../verwaltung/components/KundenStammdaten.jsx");
const { default: PhaseCSchirme } = await import("../PhaseCSchirme.jsx");
const { PHASEC_SCHIRME } = await import("../../../lib/phasec.js");
const { normDokument, neuesDokument, entscheidungEintrag, D_KORREKTUR } =
  await import("../../../lib/dokument/objekt.js");
const { lnwEntwurf, lnwPerioden } = await import("../../../lib/lnw.js");
const { normKunde, LNW_INFRAGO } = await import("../../../lib/kunden.js");
const { ecransBauen, DATA, WEEKS, SEMAINE, DOKUMENT, GABARIT, BAUSTELLE_KEY, RIEN } =
  await import("./_phasec-fixtures.js");

// ------------------------------------------------------------
//  CE QUI EST PEINT. Les six écrans de leur fixture ordinaire, plus les
//  états et les droits qu'il faut traverser pour ATTEINDRE certaines
//  ancres : un document figé (la version neuve), un document envoyé (le
//  refus), un document avec retour signé (la reconnaissance), et l'hôte
//  sur son état vide.
// ------------------------------------------------------------
const K = { AkteAnsicht, DokumentAnsicht, Checkliste, KontrolleVorbereiten, LnwTab, KundenStammdaten };

/** Le Kontrollbogen inventé : même gabarit que celui de la Baustellen-
 *  kontrolle (`KONTROLLE_VORLAGE_ID`), sans quoi ni la section « Kontrollen »
 *  de l'Akte ni le « schon vorbereitet » de la Kontrolle ne le verraient. */
const KONTROLLBOGEN = {
  ...DOKUMENT, id: "muster-kontrolle-1", wurzel: "muster-kontrolle-1",
  vorlage: "JOS-QM-FB-IBK-001", zustand: "Entwurf",
  zeitraum: { tage: [0] },
};
globalThis.__P2_DOKUMENTE__ = [DOKUMENT, KONTROLLBOGEN];

const DOK_GESENDET = { ...DOKUMENT, zustand: "gesendet" };
const DOK_EINGEFROREN = { ...DOKUMENT, zustand: "unterschrieben" };
/** Un retour signé n'est « hinterlegt » que s'il porte un `dateiId` :
 *  `hatRueckgabe` le lit ainsi (DokumentAnsicht l.79). Un objet sans cet
 *  identifiant aurait rendu l'écran comme s'il n'y avait AUCUN retour, et le
 *  banc aurait cru mesurer un état qu'il n'avait jamais atteint. */
const DOK_MIT_RUECKGABE = {
  ...DOKUMENT, zustand: "zurück erhalten",
  rueckgabe: { name: "muster-rueckgabe.pdf", dateiId: "muster-datei-1", version: 1,
    woche: "2099-KW01", am: "2099-01-07T09:00:00.000Z" },
};
/** La trace des états : sans elle, la section « Verlauf » n'existe pas. */
const DOK_MIT_VERLAUF = {
  ...DOKUMENT,
  verlauf: [{ von: "Entwurf", nach: "gesendet", am: "2099-01-07T10:00:00.000Z",
    wer: "Beispiel Prüfer", grund: "" }],
};
const DOK_PROPS = (dokument) => ({
  dokument, kette: [DOKUMENT, dokument], gabarit: GABARIT, darfSchreiben: true,
  akteur: "Beispiel Prüfer", toast: RIEN,
  onVersion: async () => ({ ok: true }), onExport: async () => ({ ok: true }),
  onZustand: async () => ({ ok: true }), onRueckgabe: async () => ({ ok: true }),
  onNeueVersion: async () => ({ ok: true }), onSchliessen: RIEN,
  // Wortlaut 248 — la sortie : chaque geste n'existe que câblé, et la liste
  // des personnes vient du plan (une avec accès à l'app, une sans).
  onHerunterladen: async () => ({ ok: true }), onDrucken: async () => ({ ok: true }),
  onTeilen: async () => ({ art: "geteilt" }), onAppSenden: async () => ({ gesendet: 1 }),
  darfSenden: true,
  empfaenger: [
    { name: "Muster Person A", funktionen: ["SAS"], maId: "ma-1", tel: "0900 000001", an: "ma:ma-1" },
    { name: "Beispiel Person B", funktionen: ["SIPO"], maId: null, tel: "", an: null },
  ],
});

// ------------------------------------------------------------
//  UN VRAI LEISTUNGSNACHWEIS, pour la passe du dossier de confiance. Les noms
//  sont inventés (« … Muster »), le chantier est « Musterstadt », l'A-Nummer
//  « A-MUSTER-P2 » : aucune donnée personnelle n'entre dans un banc.
// ------------------------------------------------------------
const LNW_EINSAETZE = [{
  id: "2026-10-05-Berta Muster", datum: "2026-10-05", name: "Berta Muster",
  funktion: "150 SA", zweitfunktion: "", von: "07:00", bis: "15:30", status: "", sid: null,
}];
const LNW_PROFILE = [{ name: "Frida Muster", maId: "ma-frida", drole: "einsatzleiter", an: "ma:ma-frida" }];
const LNW_VORBEREITET = lnwEntwurf({
  kunde: normKunde({ name: "Beispiel Bahn GmbH", lnwTyp: LNW_INFRAGO }),
  periode: lnwPerioden({ von: "2026-10-05", bis: "2026-10-05" })[0],
  einsaetze: LNW_EINSAETZE, kopf: { baustelle: "Musterstadt", anr: "A-MUSTER-P2" },
});
const LNW_GABARIT = LNW_VORBEREITET.gabarit;
const LNW_DOK = normDokument({
  ...neuesDokument({ id: "dok-p2-lnw", ...LNW_VORBEREITET.entwurf, jetzt: "2026-10-07T08:00:00.000Z" }),
  // Une demande de correction DÉJÀ reçue : sans elle, le bloc des demandes
  // n'existe pas (un bloc vide serait du bruit, pas une information).
  entscheidungen: [entscheidungEintrag({
    art: D_KORREKTUR, am: "2026-10-07T09:00:00.000Z", von: "Berta Muster", version: 1,
    grund: "Die Pause am Montag stimmt nicht", anfrageArt: "feld",
    zellen: [{ tabelle: "blatt1", zeile: 0, feld: "pause" }],
  })],
});

const PASSES = [
  ...ecransBauen(createElement, K).map(([nom, fabrique]) => [nom, fabrique]),
  ["Dokument-Ansicht · envoyé", () => createElement(DokumentAnsicht, DOK_PROPS(DOK_GESENDET))],
  ["Dokument-Ansicht · figé", () => createElement(DokumentAnsicht, DOK_PROPS(DOK_EINGEFROREN))],
  ["Dokument-Ansicht · retour signé", () => createElement(DokumentAnsicht, DOK_PROPS(DOK_MIT_RUECKGABE))],
  ["Dokument-Ansicht · avec trace", () => createElement(DokumentAnsicht, DOK_PROPS(DOK_MIT_VERLAUF))],
  // ============================================================
  //  01.10.2026 · concept LN digital, palier 2 — UNE PASSE DE PLUS, PARCE QUE
  //  QUATRE ANCRES NE PARAISSENT QUE SUR UN LEISTUNGSNACHWEIS.
  //
  //  Les quatre gestes et zones du dossier de confiance — libérer, signaler un
  //  écart, la synthèse à l'ouverture, les demandes reçues — n'existent QUE
  //  pour un Leistungsnachweis dont l'hôte câble leurs portes. Le gabarit des
  //  autres passes est un « Musterbogen » : elles ne pouvaient donc pas les
  //  peindre, et ce banc le disait justement. Une passe de plus, avec un vrai
  //  LNW et une demande de correction déjà reçue, les atteint toutes.
  // ============================================================
  ["Dokument-Ansicht · Leistungsnachweis du dossier de confiance",
    () => createElement(DokumentAnsicht, {
      ...DOK_PROPS(LNW_DOK), gabarit: LNW_GABARIT,
      onFreigeben: async () => ({ ok: true }),
      onKorrekturAnfordern: async () => ({ ok: true }),
      einsaetze: LNW_EINSAETZE, profile: LNW_PROFILE,
      sammelKandidaten: [{ name: "Berta Muster", maId: "ma-berta", an: "ma:ma-berta", drole: null, grund: "schicht" }],
    })],
  ["Akte · sans Baustelle", () => createElement(AkteAnsicht, {
    data: DATA, baustelleKey: "", onSchliessen: RIEN,
  })],
  ["Checkliste · sans Baustelle", () => createElement(Checkliste, {
    weeks: [], gruppe: null, aktenRegister: null, projekte: [], dokumente: [],
    darfSchreiben: true, onAkteAnlegen: RIEN, onEntwurfSpeichern: RIEN,
    onDokumentOeffnen: RIEN, onSchliessen: RIEN,
  })],
  ["Checkliste · avec chaîne de versions", () => createElement(Checkliste, {
    weeks: WEEKS, gruppe: { baustelle: "Baustelle Musterstrecke Nord", namen: [], anrs: ["A-2091"], pnrs: ["P-2091"] },
    aktenRegister: null, projekte: [], dokumente: [DOKUMENT], darfSchreiben: true,
    onAkteAnlegen: RIEN, onEntwurfSpeichern: RIEN, onDokumentOeffnen: RIEN, onSchliessen: RIEN,
  })],
  // R35 · 27.10.2026 (Inhaber) : un Zeitraum choisi, qui recouvre la chaîne standard.
  ["Checkliste · Zeitraum gewählt, überlappend", () => createElement(Checkliste, {
    weeks: WEEKS, gruppe: { baustelle: "Baustelle Musterstrecke Nord", namen: [], anrs: ["A-2091"], pnrs: ["P-2091"],
      zeitraum: { von: "2026-10-01", bis: "2026-10-31", art: "gewaehlt" } },
    aktenRegister: null, projekte: [], dokumente: [], darfSchreiben: true, darfZeitraum: true, onZeitraum: RIEN,
    ketten: [{ kennung: "", gewaehlt: false, tage: { von: "2026-09-01", bis: "2026-12-31" }, dokumente: [DOKUMENT] },
      { kennung: "2026-10-01|2026-10-31", gewaehlt: true, tage: { von: "2026-10-01", bis: "2026-10-31" }, dokumente: [] }],
    onAkteAnlegen: RIEN, onEntwurfSpeichern: RIEN, onDokumentOeffnen: RIEN, onSchliessen: RIEN,
    onPunktGeprueft: RIEN,   // R35 C2 : sans Akte, les cases OK disent « Erst Akte anlegen » (checkliste.ok-ohne-akte)
  })],
  ["Kontrolle · déjà préparée", () => createElement(KontrolleVorbereiten, {
    week: SEMAINE, bi: 0, startTag: 0, sd: { kunden: [] }, akte: "2099/0001",
    dokumente: [KONTROLLBOGEN], aktuellesDokument: KONTROLLBOGEN, kette: [KONTROLLBOGEN],
    gabarit: GABARIT, akteur: "Beispiel Prüfer", darfSchreiben: true,
    onVorbereiten: async () => ({ ok: true }), onHerunterladen: async () => ({ ok: true }),
    onExport: async () => ({ ok: true }), onDrucken: async () => ({ ok: true }),
    onRueckgabe: async () => ({ ok: true }), onZustand: async () => ({ ok: true }),
    onVersion: async () => ({ ok: true }), onSchliessen: RIEN, toast: RIEN,
  })],
  // Wortlaut 270 ④ — la QM-Freigabe, à donner puis donnée, par un profil du
  // domaine « qm_freigabe » : chacun de ses deux gestes n'existe que dans un
  // des deux états, d'où deux passes.
  ["Kontrolle · QM-Freigabe à donner", () => createElement(KontrolleVorbereiten, {
    week: SEMAINE, bi: 0, startTag: 0, sd: { kunden: [] }, akte: "2099/0001",
    dokumente: [], akteur: "Beispiel Prüfer", darfSchreiben: true,
    darfFreigeben: true, onFreigeben: async () => ({ art: "erteilt" }),
    onFreigabeZurueckziehen: async () => ({ art: "zurueckgezogen" }),
    onVorbereiten: async () => ({ ok: true }), onSchliessen: RIEN, toast: RIEN,
  })],
  ["Kontrolle · QM-Freigabe donnée", () => createElement(KontrolleVorbereiten, {
    week: SEMAINE, bi: 0, startTag: 0, sd: { kunden: [] }, akte: "2099/0001",
    dokumente: [], akteur: "Beispiel Prüfer", darfSchreiben: true,
    freigabe: { version: "2.0", am: "2099-01-04T09:00:00.000Z", von: "Beispiel Prüfer", rolle: "chefin" },
    darfFreigeben: true, onFreigeben: async () => ({ art: "erteilt" }),
    onFreigabeZurueckziehen: async () => ({ art: "zurueckgezogen" }),
    onVorbereiten: async () => ({ ok: true }), onSchliessen: RIEN, toast: RIEN,
  })],
  ["Hôte · état vide", () => createElement(PhaseCSchirme, {
    ziel: { schirm: PHASEC_SCHIRME.DOKUMENT, dokumentId: "gibt-es-nicht" },
    data: DATA, drole: "verwaltung", akteur: "Beispiel Prüfer", schreibRechte: null, toast: RIEN,
  })],
  ["Hôte · panneau plein", () => createElement(PhaseCSchirme, {
    ziel: { schirm: PHASEC_SCHIRME.AKTE, baustelleKey: BAUSTELLE_KEY },
    data: DATA, drole: "verwaltung", akteur: "Beispiel Prüfer", schreibRechte: null, toast: RIEN,
  })],
  // Wortlaut 246 — le Kasten de la fixture porte TROIS A-Nummern (A-2091 à
  // A-2093, une par jour) : ouvert depuis le Postfach, sans jour, l'hôte fait
  // choisir et ne montre aucune Checkliste ; ouvert depuis une Schicht, le
  // jour désigne son A-Nummer et la Checkliste paraît sous le choix.
  ["Hôte · Checkliste, plusieurs A-Nummern à choisir", () => createElement(PhaseCSchirme, {
    ziel: { schirm: PHASEC_SCHIRME.CHECKLISTE, baustelleKey: BAUSTELLE_KEY },
    data: DATA, drole: "verwaltung", akteur: "Beispiel Prüfer", schreibRechte: null, toast: RIEN,
  })],
  ["Hôte · Checkliste ouverte depuis une Schicht", () => createElement(PhaseCSchirme, {
    ziel: { schirm: PHASEC_SCHIRME.CHECKLISTE, baustelleKey: BAUSTELLE_KEY, tag: 0 },
    data: DATA, drole: "verwaltung", akteur: "Beispiel Prüfer", schreibRechte: null, toast: RIEN,
  })],
];

/** Rend une passe et rend son HTML — ou l'exception, dite et non tue. */
function peindre(fabrique) {
  try {
    return { html: renderToStaticMarkup(fabrique()), tombe: null };
  } catch (e) {
    return { html: "", tombe: (e && e.message) || String(e) };
  }
}

const PEINTS = PASSES.map(([nom, fabrique]) => ({ nom, ...peindre(fabrique) }));

/** Les ancres écrites par un HTML, avec leur nombre d'occurrences. */
function ankerVon(html) {
  const out = new Map();
  for (const [, nom] of String(html).matchAll(/data-anker="([^"]*)"/g)) {
    out.set(nom, (out.get(nom) || 0) + 1);
  }
  return out;
}

/** Toutes les ancres peintes par l'ensemble des passes, et le plus grand
 *  nombre d'occurrences vu dans UNE passe : deux passes sont deux écrans
 *  différents, et compter à travers elles dirait « deux fois » d'une ancre
 *  parfaitement unique à chaque écran. */
const PEINTES = new Map();
for (const p of PEINTS) {
  for (const [nom, n] of ankerVon(p.html)) {
    const alt = PEINTES.get(nom);
    if (!alt || n > alt.n) PEINTES.set(nom, { n, passe: p.nom });
  }
}

// ============================================================
describe("CHAÎNE · les passes se peignent vraiment", () => {
  it("aucune passe ne tombe au rendu", () => {
    const tombes = PEINTS.filter((p) => p.tombe).map((p) => p.nom + " — " + p.tombe);
    expect(tombes, "une passe des ancres ne se peint pas").toEqual([]);
  });

  it("la toile n est pas blanche : les passes écrivent ensemble des dizaines d ancres", () => {
    expect(PEINTES.size, "trop peu d ancres peintes : le banc mesurerait du vide")
      .toBeGreaterThan(50);
  });
});

describe("REGISTRE · ① toute ancre DÉCLARÉE est vraiment peinte", () => {
  // Une entrée morte au registre est pire qu'une entrée absente : elle
  // promet une prise, et la recette échoue sur un écran qui va bien.
  for (const schirm of PHASEC_SCHIRME_ANKER) {
    it(schirm.schirm + " : chacune de ses ancres est peinte au moins une fois", () => {
      const absentes = schirm.eintraege
        .filter((e) => !e.durch && !PEINTES.has(e.anker))
        .map((e) => e.anker + " (" + e.art + " : " + e.was + ")");
      expect(absentes, "ancre déclarée au registre et peinte nulle part").toEqual([]);
    });
  }

  it("le rendu statique atteint la GRANDE majorité des ancres, pas une poignée", () => {
    // TÉMOIN DE L'INSTRUMENT. Si les fixtures cessaient de nourrir les
    // écrans, presque tout basculerait derrière un `durch` et le banc
    // resterait vert en ne mesurant plus rien. Le rapport des deux est donc
    // lui-même sous garde.
    const total = PHASEC_ANKER.size;
    const directes = [...PHASEC_ANKER.values()].filter((e) => !e.durch).length;
    expect(directes / total, directes + " ancres sur " + total + " atteintes par le rendu")
      .toBeGreaterThan(0.8);
  });
});

describe("REGISTRE · ① bis les ancres qu un rendu statique n atteint pas", () => {
  // CE QUE CE BLOC MESURE, ET CE QU'IL NE MESURE PAS. Un refus s'écrit après
  // qu'une porte a refusé ; la fiche d'un Kunde s'ouvre après un clic.
  // `renderToStaticMarkup` ne clique sur rien. Ces ancres sont donc prouvées
  // d'une force MOINDRE — elles existent en clair dans le fichier de leur
  // écran — et la moindre force est dite, pas cachée. Ce qui n'est PAS
  // moindre : le geste qui les dévoile, lui, doit être vraiment peint.
  const PAR_GESTE = [...PHASEC_ANKER.values()].filter((e) => e.durch);

  it("il y en a, et elles sont nommées une par une", () => {
    expect(PAR_GESTE.length, "aucune ancre derrière un geste : le bloc mesurerait du vide")
      .toBeGreaterThan(0);
  });

  for (const schirm of PHASEC_SCHIRME_ANKER) {
    const derriere = schirm.eintraege.filter((e) => e.durch);
    if (!derriere.length) continue;
    it(schirm.schirm + " : chacune existe en clair dans " + schirm.datei, async () => {
      const { readFileSync } = await import("node:fs");
      const { join, dirname } = await import("node:path");
      const { fileURLToPath } = await import("node:url");
      const racine = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..");
      const src = readFileSync(join(racine, schirm.datei), "utf8");
      const absentes = derriere
        .filter((e) => !src.includes('data-anker="' + e.anker + '"'))
        .map((e) => e.anker);
      expect(absentes, "ancre déclarée et écrite nulle part dans son écran").toEqual([]);
    });
  }

  it("le geste qui dévoile une ancre est lui-même peint, et c est une ancre connue", () => {
    const orphelines = [];
    for (const e of PAR_GESTE) {
      if (!PHASEC_ANKER.has(e.durch)) { orphelines.push(e.anker + " ← " + e.durch + " (inconnu)"); continue; }
      if (!PEINTES.has(e.durch)) orphelines.push(e.anker + " ← " + e.durch + " (jamais peint)");
    }
    expect(orphelines, "une ancre dépend d un geste qu on n atteint pas").toEqual([]);
  });

  it("un geste qui dévoile est un GESTE, jamais une zone", () => {
    const faux = PAR_GESTE
      .filter((e) => PHASEC_ANKER.has(e.durch) && PHASEC_ANKER.get(e.durch).art !== "geste")
      .map((e) => e.anker + " ← " + e.durch);
    expect(faux, "une zone ne dévoile rien : seul un geste dévoile").toEqual([]);
  });
});

describe("REGISTRE · ② toute ancre PEINTE est déclarée", () => {
  it("aucune ancre n entre dans le code sans entrer au registre", () => {
    const inconnues = [...PEINTES.entries()]
      .filter(([nom]) => !PHASEC_ANKER.has(nom) && !istFremdErklaert(nom))
      .map(([nom, v]) => nom + " (peinte par : " + v.passe + ")");
    expect(inconnues, "ancre peinte à l écran et déclarée nulle part").toEqual([]);
  });

  it("TÉMOIN — l échappatoire ne couvre que ce qui est VRAIMENT déclaré ailleurs", () => {
    // Sans ce cas, `istFremdErklaert` pourrait s élargir jusqu à tout laisser
    // passer, et le sens ② serait vert en ne mesurant plus rien.
    expect(istFremdErklaert("verbunden-schirm"), "déclarée chez smart").toBe(true);
    expect(istFremdErklaert("kette.audit_probe.block"), "déclarée chez ketten").toBe(true);
    for (const faux of ["verbunden-erfunden", "kette.audit_probe.erfunden",
      "kette.erfunden", "dossier.erfunden", "akte.erfunden"]) {
      expect(istFremdErklaert(faux), faux + " ne devrait être déclarée nulle part").toBe(false);
    }
  });

  it("les ancres étrangères peintes ici le sont par un composant monté, et elles existent", () => {
    const fremde = [...PEINTES.keys()].filter((n) => !PHASEC_ANKER.has(n));
    expect(fremde.length, "aucune ancre étrangère : le bloc mesurerait du vide")
      .toBeGreaterThan(0);
    expect(fremde.filter((n) => !istFremdErklaert(n)), "étrangère et déclarée nulle part")
      .toEqual([]);
  });
});

describe("REGISTRE · ② bis tout geste PEINT porte une ancre", () => {
  // LE SENS QUI MANQUAIT ENCORE. Les deux premiers croisent la liste et le
  // rendu ; ni l'un ni l'autre ne dit qu'un bouton NEUF, posé demain sans
  // ancre, serait vu. Il ne le serait pas : il n'est dans aucune des deux
  // listes. Ce contrôle-ci part donc des GESTES peints — tout ce sur quoi un
  // doigt se pose — et exige que chacun porte sa prise.
  const TASTBAR = new Set(["button", "select", "textarea"]);

  /** Chaque élément tactile d'un HTML, avec ses attributs utiles. */
  function gestenVon(html) {
    const out = [];
    const re = /<([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^>"'])*?)\/?>/g;
    let m;
    while ((m = re.exec(String(html)))) {
      const [, tag, attrs] = m;
      if (!TASTBAR.has(tag) && tag !== "input") continue;
      const mc = /class="([^"]*)"/.exec(attrs);
      const ma = /data-anker="([^"]*)"/.exec(attrs);
      const cl = mc ? mc[1] : "";
      const anker = ma ? ma[1] : "";
      const versteckt = /class="[^"]*\bdka-datei\b[^"]*"/.test(m[0]);
      out.push({ tag, cl, anker, versteckt });
    }
    return out;
  }

  it("aucun bouton, champ ou liste peint ne reste sans ancre", () => {
    const nus = [];
    for (const p of PEINTS) {
      for (const g of gestenVon(p.html)) {
        // Le champ de fichier de la Dokument-Ansicht est `display:none` et
        // c'est le bouton voisin, lui ancré, qui l'ouvre. Il est NOMMÉ ici,
        // et il est le seul.
        if (g.versteckt) continue;
        if (!g.anker) {
          const ligne = p.nom + " · <" + g.tag + (g.cl ? ' class="' + g.cl + '"' : "") + ">";
          if (!nus.includes(ligne)) nus.push(ligne);
        }
      }
    }
    expect(nus, "un geste peint n a aucune prise pour une recette").toEqual([]);
  });

  it("TÉMOIN POSITIF — le récolteur de gestes voit un bouton sans ancre", () => {
    const t = gestenVon('<button class="x">a</button><button data-anker="y.z">b</button><div>c</div>');
    expect(t.length).toBe(2);
    expect(t[0].anker).toBe("");
    expect(t[1].anker).toBe("y.z");
  });
});

describe("REGISTRE · ③ la forme d une ancre, et ce qu elle promet", () => {
  it("une ancre UNIQUE ne se peint jamais deux fois dans le même écran", () => {
    // `querySelector` en prendrait une au hasard : la recette serait vraie
    // un jour sur deux, et le FAIL ne se reproduirait pas à la demande.
    const doubles = [];
    for (const [nom, v] of PEINTES) {
      const e = PHASEC_ANKER.get(nom);
      if (e && e.einmalig && v.n > 1) doubles.push(nom + " × " + v.n + " (" + v.passe + ")");
    }
    expect(doubles, "une ancre unique se peint plusieurs fois").toEqual([]);
  });

  it("TÉMOIN POSITIF — le compteur d occurrences sait dire deux", () => {
    // Sans ce témoin, un compteur cassé rendrait toujours 1 et le contrôle
    // ci-dessus serait vert pour n'importe quoi.
    const m = ankerVon('<a data-anker="x.y"></a><b data-anker="x.y"></b><i data-anker="z.w"></i>');
    expect(m.get("x.y")).toBe(2);
    expect(m.get("z.w")).toBe(1);
  });

  it("chaque nom suit la forme de la maison : <ecran>.<zone ou geste>", () => {
    const mauvais = [...PHASEC_ANKER.keys()].filter((n) => !/^[a-z]+\.[a-z0-9-]+$/.test(n));
    expect(mauvais, "un nom d ancre hors de la forme convenue").toEqual([]);
  });

  it("le préfixe d une ancre EST son écran, et un préfixe ne sert qu un écran", () => {
    const parPrefix = new Map();
    for (const s of PHASEC_SCHIRME_ANKER) {
      for (const e of s.eintraege) {
        const pre = e.anker.split(".")[0];
        const alt = parPrefix.get(pre);
        if (alt && alt !== s.schirm) {
          throw new Error("le préfixe « " + pre + " » sert deux écrans : " + alt + " et " + s.schirm);
        }
        parPrefix.set(pre, s.schirm);
      }
    }
    expect(parPrefix.size, "un préfixe par écran, sept écrans").toBe(PHASEC_SCHIRME_ANKER.length);
  });

  it("chaque écran déclare la racine qu il peint, et cette racine est une ancre", () => {
    for (const s of PHASEC_SCHIRME_ANKER) {
      expect(PHASEC_ANKER.has(s.anker), s.schirm + " : sa racine n est pas déclarée").toBe(true);
      expect(PHASEC_ANKER.get(s.anker).art, s.schirm + " : sa racine n est pas une zone").toBe("zone");
    }
  });

  it("`schirmVonAnker` nomme l écran, et rend null pour une ancre inconnue", () => {
    expect(schirmVonAnker("akte.kopf")).toBe("Akte");
    expect(schirmVonAnker("gibt.es-nicht")).toBeNull();
  });
});

describe("REGISTRE · ④ la recette de chaque écran est utilisable", () => {
  for (const s of PHASEC_SCHIRME_ANKER) {
    it(s.schirm + " : sa recette a des étapes, et elles nomment ses ancres", () => {
      expect(Array.isArray(s.rezept) && s.rezept.length >= 4,
        s.schirm + " : une recette de moins de quatre étapes ne fait pas le tour d un écran").toBe(true);
      // Une recette qui ne cite AUCUNE ancre de son écran viserait autre
      // chose : du texte, une classe, une position. Elle se casserait au
      // premier lot de rendu — c'est précisément ce qu'on évite.
      const texte = s.rezept.join(" · ");
      const citees = s.eintraege.filter((e) => texte.includes(e.anker));
      expect(citees.length, s.schirm + " : sa recette ne cite aucune de ses ancres")
        .toBeGreaterThanOrEqual(3);
    });
  }

  it("le téléphone est joué, écran par écran : 375 px est une étape, pas une intention", () => {
    const sans = PHASEC_SCHIRME_ANKER
      .filter((s) => !s.rezept.some((z) => z.includes("375")))
      .map((s) => s.schirm);
    expect(sans, "une recette ne dit rien du téléphone").toEqual([]);
  });

  it("chaque écran nomme son fichier, et le fichier existe vraiment", async () => {
    const { readFileSync } = await import("node:fs");
    const { join, dirname } = await import("node:path");
    const { fileURLToPath } = await import("node:url");
    const racine = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..");
    for (const s of PHASEC_SCHIRME_ANKER) {
      const src = readFileSync(join(racine, s.datei), "utf8");
      // Le fichier nommé est bien CELUI qui porte les ancres de cet écran :
      // un chemin périmé se lirait comme un chemin juste.
      const sienne = s.eintraege.find((e) => src.includes('data-anker="' + e.anker + '"'));
      expect(sienne, s.schirm + " : " + s.datei + " ne porte aucune de ses ancres en clair")
        .toBeTruthy();
    }
  });
});
