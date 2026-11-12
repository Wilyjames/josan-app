// ============================================================
//  SIM5 · X05 MISSING REASON — UN REFUS NE SE TAIT JAMAIS, SUR LES CINQ
//  GESTES D'ECRITURE DE LA VERWALTUNG.
//
//  LES CINQ GESTES que le contrat envoie a la Verwaltung, et que la mesure
//  d'ecran a vus muets (SIM5, chapitre 3, BLANC-S1-chap3-005) :
//
//    S010  « ＋ Typ » au registre des Dokumenttypen   → dokumentTypSpeichern
//    S013  « ＋ Dokument hinzufügen » au dossier      → dokumentSpeichern
//    S017  « ＋ Schulung »                            → schulungSpeichern
//    S019  « ＋ Hochladen » (medizinisch, Art. 9)     → dokumentSpeichern
//    S020  « ＋ PSA-Artikel »                         → psaArtikelSpeichern
//
//  CE QUE CE BANC MESURE, en deux familles, parce que « un refus ne se tait
//  jamais » a DEUX bouts et qu'ils ne se prouvent pas de la meme facon :
//
//   (A) LA PORTE PARLE. Sous un profil que la garde refuse, chacune des cinq
//       portes REJETTE avec le mot EXACT de `torWache` — elle ne rend pas un
//       objet muet, elle ne rend pas `undefined`, et elle n'ecrit rien. C'est
//       la moitie du chemin que la CORRECTION du 22.10 a 12 h 10 (CONSIGNES
//       §0 bis) a retiree a O4 pour `dokumentTypSpeichern` : le refus LEVE a
//       cet endroit (doctrine de `storage.js` l.1578-1583, appliquee l.1591 :
//       sans l'option `verweigert`, un refus leve), l'ecran le capture et le
//       toaste en rouge. Cette
//       famille l'ETEND aux quatre autres portes et le PROUVE au lieu de le
//       supposer — aucune des cinq ne porte l'option `verweigert`
//       (verwaltung/repository.js:3561).
//
//   (B) L'ECRAN LE DIT A DEMEURE. Un toast de trois secondes apres le clic
//       n'est pas un refus dit : il est dit APRES coup, a quelqu'un qui a
//       deja cru pouvoir agir. La regle d'ecran tranchee par la coordination
//       le 22.10 a 07 h (SOLL-TO-DECIDE-S010-DROIT-01) et construite pour
//       S010 (`schreibWache.js`, d25887cbe) vaut pour les CINQ sections : la
//       section interroge la garde qu'elle pousse AVANT le clic, affiche son
//       mot A DEMEURE, et n'offre aucun geste d'ecriture qu'elle sait refuse.
//       Une porte insatisfaisable est un mur : l'ecran doit le dire.
//
//  AUCUN DROIT NE BOUGE, ET C'EST LA CONDITION DU LOT. Les cinq gestes
//  restent a master, chefin et verwaltung, exactement comme aujourd'hui. Le
//  profil que ce banc monte pour voir un refus est `qm` — le seul de la
//  maison qui VOIT ces ecrans (`DISPO_ALLOW`) sans ECRIRE le domaine
//  `verwaltung` (`SCHREIB_BEREICHE.verwaltung.standard`). La surcharge des
//  Stammdaten du staging n'est pas en jeu ici : ce banc ne lit aucune donnee
//  du staging.
//
//  UNE SEULE SOURCE DE VERITE : le mot attendu n'est pas recopie dans le
//  banc, il est DEMANDE a `torWache` a l'instant de l'assertion. Une liste de
//  roles recopiee a l'ecran passerait les clauses ci-dessous et se trahirait
//  a la premiere surcharge — c'est pourquoi on ne l'ecrit pas.
//
//  LE BANC MONTE L'ECRAN (renderToStaticMarkup) et APPELLE LA PORTE : il ne
//  lit pas une intention dans la source.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import {
  DISPO_ALLOW, SCHREIB_BEREICHE, DROLE_LABEL, darfSchreiben, setSchreibRechteAktuell,
} from "../../../lib/roles.js";
import { torWache } from "../../../lib/torwache.js";
import { verwaltungRepository, VERWALTUNG_KEY } from "../repository.js";
import {
  DokumentTypen, MaDokumente, SchulungenTab, MedizinischTab, PsaKleidungTab,
  UrlaubTab, KostenTab,
} from "../components/VerwaltungBereich.jsx";

/** Le profil qui VOIT sans ECRIRE — le cas reel de la maison. */
const REFUSE = "qm";

/** Le salarie du jeu dont le dossier s'ouvre (S013). Un seul suffit. */
const MA = { id: "SIM5-M01", name: "Alice Muster", aktiv: true };

/** Deux types au catalogue : un Schein ordinaire et un MEDICAL — sans ce
 *  dernier, `MedizinischTab` n'offre pas son « ＋ Hochladen » du tout
 *  (`medTypen.length > 0`, VerwaltungBereich.jsx:2567) et la clause ne
 *  mesurerait rien. */
const TYP_SCHEIN = {
  id: "SIM5-TYP-SCHEIN", name: "SIM5 Übungsschein", kategorie: "schein",
  pflicht: false, voraussetzungFuerFunktionen: [], warnungTage: "",
};
const TYP_MED = {
  id: "SIM5-TYP-MED", name: "SIM5 Bahnarzt-Untersuchung", kategorie: "medizinisch",
  pflicht: false, voraussetzungFuerFunktionen: [], warnungTage: "",
};

/** Le magasin vu par l'ecran. Les portes sont des no-op : ce banc mesure ce
 *  que l'ecran OFFRE et ce que la porte REFUSE, jamais ce que le hook fait
 *  d'un succes. */
const vwAttrappe = () => ({
  laedt: false,
  dokumentTypen: [TYP_SCHEIN, TYP_MED],
  maDokumente: [],
  schulungen: [],
  kostenPositionen: [],
  urlaubKonto: {},
  maFunktionen: {},
  medizinischZugriffe: [],
  psaArtikel: [],
  psaBestellungen: [],
  schulungenPapierkorb: [],
  kostenPapierkorb: [],
  dokumentTypenPapierkorb: [],
  psaArtikelPapierkorb: [],
  psaBestellungenPapierkorb: [],
  uebertragVerfallGebucht: {},
  urlaubVorlage: null,
  refresh: () => {},
  standardTypenSicherstellen: async () => {},
  personalakteTrennen: async () => {},
  dokumentAblaufMelden: async () => {},
  dokumentAnfordern: async () => ({}),
  dokumentTypSpeichern: async () => {},
  dokumentTypLoeschen: async () => {},
  dokumentTypPflichtUmschalten: async () => {},
  dokumentTypWiederherstellen: async () => {},
  dokumentTypEndgueltigLoeschen: async () => {},
  dokumentSpeichern: async () => {},
  dokumentLoeschen: async () => {},
  dokumentPruefen: async () => {},
  dokumentWiederherstellen: async () => {},
  dokumentEndgueltigLoeschen: async () => {},
  funktionenSetzen: async () => {},
  schulungSpeichern: async () => {},
  schulungLoeschen: async () => {},
  schulungWiederherstellen: async () => {},
  medizinischOeffnen: async () => ({}),
  psaArtikelSpeichern: async () => {},
  psaArtikelLoeschen: async () => {},
  psaArtikelWiederherstellen: async () => {},
  psaBestellungSpeichern: async () => {},
  psaBestellungLiefern: async () => {},
  psaBestellungLoeschen: async () => {},
  psaBestellungWiederherstellen: async () => {},
  psaLieferungStornieren: async () => {},
  urlaubSpeichern: async () => {},
  urlaubJahrUebernehmen: async () => {},
  urlaubVorlageSetzen: async () => {},
  urlaubVorlageEntfernen: async () => {},
  urlaubAntraege: async () => [],
  // 23.10 (O4) — ICI VIVAIT UN SECOND `psaBestellungSpeichern`, DE MOI (b02cb62da) : la clef est déjà à la l.134 et le doublon l'écrasait en silence (`no-dupe-keys`, la seule erreur eslint que MON lot ait posée au dépôt) ; les deux corps étaient identiques, donc la doublure n'a jamais menti. REMPLACÉE, PAS RETIRÉE : sept lignes de ce banc sont citées par numéro (265, 301, 306, 311, 317, 342, 358) et un retrait les décalerait toutes.
  kostenSpeichern: async () => {},
  kostenLoeschen: async () => {},
  kostenWiederherstellen: async () => {},
});

/** LES CINQ CHEMINS, chacun avec SA porte, SA section et SON geste d'entree.
 *
 *  `ouvreur` : la marque du bouton qui OUVRE le formulaire d'ecriture, lue
 *  par son ancre quand elle existe et par son signe « ＋ » sinon — jamais par
 *  un mot de phrase seul, qui se traduit. `refus` : l'ancre de sonde du
 *  message a demeure, une par section (une seule ancre pour cinq sections
 *  rendrait illisible un ecran qui en montre deux). */
const CHEMINS = [
  {
    id: "S010", nom: "Dokumenttypen — Register", porte: "dokumentTypSpeichern",
    Composant: DokumentTypen, refus: "verwaltung-schreibwache-refus",
    ouvreur: (m) => m.includes("＋ Typ"),
    props: () => ({ vw: vwAttrappe(), toast: null, einstellungen: null, akteur: "Verwaltung", rolle: REFUSE, darfRueckweg: false }),
  },
  {
    id: "S013", nom: "Unterlagen eines Mitarbeiters", porte: "dokumentSpeichern",
    Composant: MaDokumente, refus: "verwaltung-ma-dokumente-schreibwache-refus",
    ouvreur: (m) => m.includes('data-anker="verwaltung.dokument-neu"'),
    props: () => ({ vw: vwAttrappe(), maId: MA.id, mitarbeiter: [MA], toast: null, akteur: "Verwaltung", unterzeichner: "", rolle: REFUSE, darfRueckweg: false, einstellungen: null }),
  },
  {
    id: "S017", nom: "Ausbildung & Schulungen", porte: "schulungSpeichern",
    Composant: SchulungenTab, refus: "verwaltung-schulungen-schreibwache-refus",
    ouvreur: (m) => m.includes("＋ Schulung"),
    props: () => ({ vw: vwAttrappe(), mitarbeiter: [MA], toast: null, akteur: "Verwaltung", baustellen: [], rolle: REFUSE, darfRueckweg: false }),
  },
  {
    id: "S019", nom: "Medizinische Unterlagen (Art. 9)", porte: "dokumentSpeichern",
    Composant: MedizinischTab, refus: "verwaltung-medizinisch-schreibwache-refus",
    ouvreur: (m) => m.includes('data-anker="verwaltung-medizinisch-hochladen"'),
    props: () => ({ vw: vwAttrappe(), mitarbeiter: [MA], toast: null, akteur: "Verwaltung" }),
  },
  {
    id: "S020", nom: "PSA-Bestand", porte: "psaArtikelSpeichern",
    Composant: PsaKleidungTab, refus: "verwaltung-psa-artikel-schreibwache-refus",
    ouvreur: (m) => m.includes("＋ PSA-Artikel"),
    props: () => ({ vw: vwAttrappe(), toast: null, akteur: "Verwaltung", rolle: REFUSE, darfRueckweg: false }),
  },

  // LES TROIS SECTIONS SŒURS, ajoutees le 22.10 apres-midi sur decision de
  // le propriétaire (« etends la regle aux trois sections sœurs »), qui tranche
  // BLANC-O4-X05-01 : la regle vaut pour TOUT le domaine « verwaltung », pas
  // seulement pour les cinq gestes que le contrat mesure. Elles ne portent
  // aucune instance SIM5 — elles portent le MEME domaine, donc le MEME mur.
  {
    id: "SŒUR-URLAUB", nom: "Urlaub-Verwaltung", porte: "urlaubSpeichern", bereich: "urlaubkonto",   // QCM B7 b (Inhaber 30.10.2026) : le compte de congés a son domaine (verwaltung + lohn) — même mur, autre domaine
    Composant: UrlaubTab, refus: "verwaltung-urlaub-schreibwache-refus",
    ouvreur: (m) => m.includes('data-anker="verwaltung-urlaubskonto-bearbeiten"'),
    props: () => ({ vw: vwAttrappe(), mitarbeiter: [MA], toast: null, akteur: "Verwaltung", rolle: REFUSE, darfRueckweg: false }),
  },
  {
    id: "SŒUR-KOSTEN", nom: "Kostenpositionen", porte: "kostenSpeichern",
    Composant: KostenTab, refus: "verwaltung-kosten-schreibwache-refus",
    ouvreur: (m) => m.includes("＋ Kostenposition"),
    props: () => ({ vw: vwAttrappe(), mitarbeiter: [MA], toast: null, baustellen: [], akteur: "Verwaltung", rolle: REFUSE, darfRueckweg: false }),
  },
  {
    // MEME composant que S020, AUTRE section et AUTRE porte : `PsaKleidungTab`
    // rend le stock ET les commandes. Deux gardes distinctes, deux refus
    // distincts — une seule aurait menti sur l'une des deux portes.
    id: "SŒUR-BESTELLUNG", nom: "PSA-Bestellungen", porte: "psaBestellungSpeichern",
    Composant: PsaKleidungTab, refus: "verwaltung-psa-bestellung-schreibwache-refus",
    ouvreur: (m) => m.includes('data-anker="verwaltung-psa-bestellung-anlegen"'),
    props: () => ({ vw: vwAttrappe(), toast: null, akteur: "Verwaltung", rolle: REFUSE, darfRueckweg: false }),
  },
];

/** LES MOTS DE L'ECRAN, pas sa graphie de balises : le libelle du domaine
 *  s'ecrit « Personalakte & Verwaltung », que HTML rend « &amp; ». On relit
 *  donc le markup comme un navigateur le rend. Aucune assertion n'est
 *  affaiblie : c'est la MEME phrase, cherchee la ou elle se lit. */
const worte = (m) => String(m)
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">")
  .replace(/&quot;/g, '"').replace(/&#x27;/g, "'")
  .replace(/&amp;/g, "&");

/** Le mot EXACT de la garde pour cette porte, pour la session posee a
 *  l'instant. On ne le recopie pas : on le DEMANDE. */
const bereichVon = (c) => c.bereich || "verwaltung";   // QCM B7 b : SŒUR-URLAUB → urlaubkonto
const wortDerWache = (c) => torWache(bereichVon(c))(c.porte);

/** L'ecran monte dans SON contexte, pas dans un contexte de banc : `KostenTab`
 *  appelle `useFuhrpark()` (modules/fuhrpark/hooks.js:16), qui exige le
 *  QueryClient de la maison. Sans lui, le montage leverait « No QueryClient
 *  set » et le rouge parlerait de l'atelier au lieu de parler de l'ecran. */
const monter = (c, rolle) => renderToStaticMarkup(
  createElement(QueryClientProvider, { client: queryClient },
    createElement(c.Composant, {
      ...c.props(), ...(Object.prototype.hasOwnProperty.call(c.props(), "rolle") ? { rolle } : {}),
    })));

const session = (drole) => setVerlaufAkteur(
  drole ? { name: "SIM5 " + drole, rolle: DROLE_LABEL[drole] || drole, drole } : null);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setSchreibRechteAktuell(null);
  setVerlaufAkteur(null);
});
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); setDemo(false); });

// ============================================================
//  (A) LA PORTE PARLE — le refus LEVE, avec son texte, et rien n'est ecrit.
// ============================================================
describe("SIM5 · X05 (A) — les cinq portes refusent A VOIX HAUTE", () => {
  it("⓪ le cas de refus existe vraiment : « qm » voit ces ecrans et n'ecrit pas ce domaine", () => {
    expect(DISPO_ALLOW[REFUSE], "qm voit « dokumente »").toContain("dokumente");
    expect(SCHREIB_BEREICHE.verwaltung.standard, "…et n'ecrit pas « verwaltung »").not.toContain(REFUSE);
    expect(darfSchreiben("verwaltung", REFUSE, null)).toBe(false);
  });

  for (const c of CHEMINS) {
    it(`① ${c.id} · ${c.porte} — le refus LEVE avec le mot exact de la garde, et rien n'est ecrit`, async () => {
      session(REFUSE);
      const attendu = wortDerWache(c);
      expect(attendu, "la garde refuse bien ce profil a cette porte").toBe(
        `Keine Berechtigung: Rolle „${DROLE_LABEL[REFUSE]}“`
        + ` darf im Bereich „${SCHREIB_BEREICHE[bereichVon(c)].label}“ nicht schreiben`);

      const avant = JSON.stringify(MEM[VERWALTUNG_KEY] === undefined ? null : MEM[VERWALTUNG_KEY]);
      // Le geste part avec un objet quelconque : la garde est posee DEVANT le
      // magasin (storage.js:1591), donc elle juge avant toute validation. Si
      // un jour elle passait derriere, cette clause le dirait en rendant un
      // autre message que celui de la garde.
      await expect(verwaltungRepository[c.porte]({ name: "SIM5 X05", mitarbeiterId: MA.id, typId: TYP_SCHEIN.id, thema: "SIM5 X05" }))
        .rejects.toThrow(attendu);
      const apres = JSON.stringify(MEM[VERWALTUNG_KEY] === undefined ? null : MEM[VERWALTUNG_KEY]);
      expect(apres, "un refus n'ecrit rien").toBe(avant);
    });
  }

  it("② et sous le profil qui a le droit, aucune de ces portes ne refuse", () => {
    session("verwaltung");
    for (const c of CHEMINS) expect(wortDerWache(c), `${c.id} · ${c.porte}`).toBeNull();
  });
});

// ============================================================
//  (B) L'ECRAN LE DIT A DEMEURE — avant le clic, en toutes lettres.
// ============================================================
describe("SIM5 · X05 (B) — les cinq sections disent le refus A DEMEURE", () => {
  for (const c of CHEMINS) {
    it(`③ ${c.id} · ${c.nom} — sous le profil qui ECRIT : le geste est offert, aucun refus affiche`, () => {
      session("verwaltung");
      const m = monter(c, "verwaltung");
      expect(c.ouvreur(m), "le geste d'entree est offert").toBe(true);
      expect(m, "aucun refus affiche").not.toContain("Keine Berechtigung");
    });

    it(`④ ${c.id} · ${c.nom} — sous « qm » : le mot EXACT de la garde a demeure, et AUCUN geste d'ecriture`, () => {
      session(REFUSE);
      const refus = wortDerWache(c);
      expect(refus, "la garde refuse bien").toBeTruthy();

      const m = monter(c, REFUSE);
      // LE MOT DE LA GARDE, dans l'ecran, AVANT le clic.
      expect(worte(m), "le refus s'affiche en toutes lettres").toContain(refus);
      // A DEMEURE veut dire deux choses, et les deux se mesurent : la phrase
      // porte son ancre de sonde dans le corps de la section (pas un toast
      // qui passe) et la graphie d'avertissement que la maison PEINT deja
      // (`.hint.orange`, styles.js:5240, les deux themes).
      expect(m, "le refus porte son ancre de sonde").toContain(`data-testid="${c.refus}"`);
      expect(m, "…et la graphie d'avertissement de la maison").toContain('class="hint orange"');
      // …ET AUCUNE PRETENTION D'AGIR : ni le geste d'entree, ni un
      // « Speichern » quelque part dans la section.
      expect(c.ouvreur(m), "le geste d'entree n'est pas offert").toBe(false);
      expect(m, "et aucun bouton « Speichern » non plus").not.toContain("btn-prim fp-einst-btn");
    });

    it(`⑤ ${c.id} · ${c.nom} — HORS SESSION et devant un NON-PROFIL, l'ecran se tait comme la garde`, () => {
      // torwache.js:70-78 : hors session et devant « mitarbeiter », la garde
      // rend `null`. L'ecran doit rendre exactement ce qu'il rendait hier —
      // sinon les bancs, les semis et l'ecran du Mitarbeiter perdent un ecran.
      for (const drole of [null, "mitarbeiter"]) {
        session(drole);
        expect(wortDerWache(c), `la garde se tait (${drole || "hors session"})`).toBeNull();
        const m = monter(c, drole || "");
        expect(m, `aucun refus affiche (${drole || "hors session"})`).not.toContain("Keine Berechtigung");
        expect(c.ouvreur(m), `le geste reste offert (${drole || "hors session"})`).toBe(true);
      }
    });
  }

  it("⑥ le refus n'est pas une phrase recopiee : pour CHAQUE profil refuse, l'ecran dit le mot de la garde", () => {
    const refuses = Object.keys(DISPO_ALLOW).filter((r) => !darfSchreiben("verwaltung", r, null));
    expect(refuses.length, "la maison a bien des profils refuses").toBeGreaterThan(0);
    for (const r of refuses) {
      session(r);
      for (const c of CHEMINS.filter((x) => !darfSchreiben(bereichVon(x), r, null))) {   // QCM B7 b : le Lohn écrit le compte de congés
        const refus = wortDerWache(c);
        expect(refus, `la garde refuse ${r} a ${c.porte}`).toBeTruthy();
        const m = monter(c, r);
        expect(worte(m), `${c.id} dit le mot de la garde pour ${r}`).toContain(refus);
        expect(c.ouvreur(m), `${c.id} n'offre rien a ${r}`).toBe(false);
      }
    }
  });

  it("⑦ la SURCHARGE des Stammdaten decide aussi de l'ecran : une liste figee se trahirait ici", () => {
    // Ce que seule la garde sait : `stammdaten.schreibrechte` peut retirer
    // « verwaltung » du domaine « verwaltung » (master et chefin, eux, sont
    // indecochables). Un ecran qui lirait la matrice FIGEE resterait vert ici.
    session("verwaltung");
    setSchreibRechteAktuell({ verwaltung: ["master", "chefin"], urlaubkonto: ["master", "chefin"] });   // QCM B7 b : la surcharge de chaque domaine
    for (const c of CHEMINS) {
      const refus = wortDerWache(c);
      expect(refus, `la garde suit la surcharge (${c.id})`).toBeTruthy();
      const m = monter(c, "verwaltung");
      expect(worte(m), `${c.id} suit la garde, pas la matrice figee`).toContain(refus);
      expect(c.ouvreur(m), `${c.id} n'offre plus son geste`).toBe(false);
    }
    // …et la surcharge levee, les cinq ecrans reviennent tels quels.
    setSchreibRechteAktuell(null);
    for (const c of CHEMINS) expect(c.ouvreur(monter(c, "verwaltung")), `${c.id} revient`).toBe(true);
  });
});
