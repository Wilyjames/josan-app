// ============================================================
//  18.08 · DÉFAUT n°256 — LE KPI « FRIST IM BLICK » NE COMPTAIT QU'UNE
//  MOITIÉ DU FAIT, ET LA MOITIÉ MANQUANTE ÉTAIT DÉJÀ CALCULÉE.
//
//  MESURÉ À L'ÉCRAN (production, chunk index-DXCfsFb7.js) AVANT d'écrire une
//  ligne de code, en ouvrant les trois onglets du module :
//
//    · 📊 Übersicht — KPI « VERTRÄGE: FRIST IM BLICK » : **0**.
//      Quinze centimètres plus bas, le panneau « KOSTET FÜR NICHTS · OFFENE
//      MIETEN · FRISTEN (8) » écrit noir sur blanc :
//        « VERTRAG ENDET · P-TEST51-FRIST-NAH: Vertrag endet in 28 Tagen
//          (2026-09-15) ».
//    · 📄 Verträge & Zahlungen — les TROIS contrats de la collection sont
//      `BEENDET` (P-TEST49, P-TEST51-FRIST-NAH, P-TEST51-TEILBELEGT ;
//      2026-06-01 → 2026-08-18 pour celui qui nous occupe).
//    · 🏠 Unterkünfte — la fiche de la MÊME maison, `AKTIV`, porte
//      « 📄 Vertrag 2026-06-01 → 2026-09-15 ».
//
//  Un chiffre qui dit « rien à surveiller » au-dessus d'une échéance que
//  l'écran lui-même nomme : c'est le zéro du n°103, une porte plus loin.
//
//  POURQUOI. Depuis le n°253 le terme a DEUX sources — le Vertrag quand la
//  collection répond, la fiche sinon — et une seule autorité pour choisir
//  (`vertragsEndeAm`/`vertragsHinweis`, n°254). Les DEUX consommateurs du
//  panneau se partagent le travail exprès : `verschwendung` n'écrit sa ligne
//  « Vertrag endet » QUE pour la fiche (logic.js l. 302), justement pour ne
//  pas doubler `vertragsAlarm`, qui parcourt la collection et saute les
//  `Beendet`. Dans le panneau les deux moitiés se complètent. Le KPI, lui,
//  ne comptait que `vertragsAlarm` : la moitié « fiche » lui était invisible.
//
//  FAMILLE (ii) — une valeur que personne ne lit. `unterkunftImpakt` calcule
//  DÉJÀ `auslaufend`, la liste complète (les deux sources, par l'autorité),
//  la trie par jours restants... et aucun écran ne l'ouvrait. Le balayage du
//  n°255 l'avait nommée sans la traiter et l'avait mise au registre ; c'est
//  cette ligne-là qui se ferme ici, par un LECTEUR, pas par une suppression :
//  la mesure ci-dessus montre que le produit avait besoin du chiffre, pas
//  qu'il fallait s'en débarrasser.
//
//  BALAYAGE DE LA FAMILLE, même commit : `unterkunftImpakt` tenait une COPIE
//  de l'arithmétique du terme (fenêtre, comparaison, signe) au lieu d'appeler
//  `vertragsHinweis`. Deux écritures de la même règle dont une seule était
//  lue — exactement la façon dont ce KPI et ce panneau ont fini par ne pas
//  dire le même nombre. L'autorité est désormais appelée, pas recopiée.
//
//  ATTENDUS : dérivés du titre que le produit se donne lui-même (« Verträge:
//  Frist im Blick »), de la règle d'autorité du n°253/254, et des valeurs
//  relevées à l'écran (28 jours, 2026-09-15, 3 contrats BEENDET) — jamais
//  recopiés de l'implémentation mesurée.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { vertragsHinweis, verschwendung, unterkunftImpakt, fristenImBlick,
  VERTRAG_WARNUNG_TAGE } from "../logic.js";
// KETTE amont — le VRAI dépôt des Regeln (seul le stockage est en mémoire).
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { unterkunftRegelnRepository } from "../repository.js";
// KETTE aval — le VRAI module voisin qui compte l'argent.
import { kostenAusUnterkunft } from "../../statistik/sammler.js";

const HEUTE = "2026-08-18";

// La maison telle que l'écran l'a montrée : fiche 2026-06-01 → 2026-09-15,
// AKTIV, 0/2 belegt, 500,00 €/Monat.
const FRIST_NAH = { id: "u52", name: "P-TEST51-FRIST-NAH", plaetze: 2,
  kostenMonat: 500, status: "Aktiv",
  vertragsBeginn: "2026-06-01", vertragsEnde: "2026-09-15", belegungen: [] };

// Sa voisine, dont le terme est loin (135 jours) : le témoin qui doit rester muet.
const TEILBELEGT = { id: "u51", name: "P-TEST51-TEILBELEGT", plaetze: 4,
  kostenMonat: 1000, status: "Aktiv", vertragsEnde: "2026-12-31",
  belegungen: [{ maId: "t14b", name: "T14-MA-B", von: "2026-08-01", bis: "2026-12-31" }] };

// Les trois contrats de la collection, tels que l'onglet 📄 les affiche :
// tous BEENDET. C'est ce qui rendait `vertragsAlarm` vide.
const VERTRAEGE_BEENDET = [
  { id: "v1", unterkunftId: "u49", partner: "P-N253-VERMIETER",
    status: "Beendet", von: "2026-08-18", bis: "2026-08-18", mieteMonat: 1 },
  { id: "v2", unterkunftId: "u52", partner: "P-N254-RETEST-VERMIETER",
    status: "Beendet", von: "2026-06-01", bis: "2026-08-18", mieteMonat: 1 },
  { id: "v3", unterkunftId: "u51", partner: "P-N254-VERMIETER",
    status: "Beendet", von: "2026-08-18", bis: "2026-08-18", mieteMonat: 1 },
];

/** LE SOLL DU KPI, écrit d'après son propre titre : « Verträge: Frist im
 *  Blick » = tout engagement dont le TERME tombe dans la fenêtre réglée,
 *  quelle que soit la source qui le porte. Dérivé de l'autorité (n°253/254),
 *  jamais de l'implémentation du KPI. */
const sollFristen = (haeuser, vertraege, warnTage) => haeuser
  .filter((u) => vertragsHinweis(u, vertraege, HEUTE, warnTage).art === "endet_bald")
  .map((u) => u.name).sort();

/** L'ANCIENNE RÈGLE du KPI, écrite d'après la spec de `vertragsAlarm` : on
 *  parcourt la COLLECTION et on saute les `Beendet`. Sert de rouge-avant. */
const alarmeAusDerSammlung = (vertraege, warnTage) => (vertraege || [])
  .filter((v) => (v.status || "Aktiv") !== "Beendet")
  .filter((v) => {
    if (!v.bis) return false;
    const rest = Math.round((new Date(v.bis + "T00:00:00")
      - new Date(HEUTE + "T00:00:00")) / 86400000);
    return rest >= 0 && rest <= warnTage;
  }).length;

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
});

// ════════════════════════════════════════════════════════════
//  ÉTAGE 1 — UNIT : la règle par la surface exportée du module.
// ════════════════════════════════════════════════════════════
describe("n°256 · UNIT — la liste complète des échéances existait déjà", () => {
  it("① LE DÉFAUT, au banc : la collection dit 0 là où l'écran nomme une échéance", () => {
    // ce que comptait le KPI : la collection, tous contrats BEENDET ⇒ zéro
    expect(alarmeAusDerSammlung(VERTRAEGE_BEENDET, 60),
      "les trois contrats sont BEENDET — l'ancienne règle ne voit rien").toBe(0);
    // ce que l'écran écrivait au même instant, douze centimètres plus bas
    const ligne = verschwendung([FRIST_NAH], { datum: HEUTE, vertraege: VERTRAEGE_BEENDET })
      .find((f) => f.typ === "vertrag_endet");
    expect(ligne, "le panneau nommait bien l'échéance").toBeTruthy();
    expect(ligne.tage, "« Vertrag endet in 28 Tagen »").toBe(28);
    expect(ligne.vertragsEnde, "« (2026-09-15) »").toBe("2026-09-15");
    // et la liste que personne ne lisait la portait, elle
    const imp = unterkunftImpakt([FRIST_NAH], HEUTE, null, VERTRAEGE_BEENDET);
    expect(imp.auslaufend, "`auslaufend` : la moitié manquante du KPI").toHaveLength(1);
    expect(imp.auslaufend[0].tage).toBe(28);
    expect(imp.auslaufend[0].ende).toBe("2026-09-15");
  });

  it("② la ligne dit AUSSI d'où vient le terme — le lecteur ne rechoisit pas", () => {
    const fiche = unterkunftImpakt([FRIST_NAH], HEUTE, null, VERTRAEGE_BEENDET).auslaufend[0];
    expect(fiche.quelle, "aucun contrat actif : la fiche répond").toBe("fiche");
    // le même terme, porté cette fois par un contrat ACTIF de la collection
    const actif = [{ id: "v9", unterkunftId: "u52", partner: "P-N256",
      status: "Aktiv", von: "2026-06-01", bis: "2026-09-15", mieteMonat: 500 }];
    const parVertrag = unterkunftImpakt([FRIST_NAH], HEUTE, null, actif).auslaufend[0];
    expect(parVertrag.quelle, "le Vertrag fait foi quand il répond").toBe("vertrag");
    expect(parVertrag.tage, "et le nombre de jours ne change pas de source à source").toBe(28);
  });

  it("③ LES DEUX MOITIÉS sont dans la liste — c'est ce qui en fait un total", () => {
    // une maison par source : l'une tient son terme du contrat, l'autre de sa fiche
    const parFiche = FRIST_NAH;
    const parVertrag = { id: "u60", name: "P-N256-MIT-VERTRAG", plaetze: 2,
      kostenMonat: 700, status: "Aktiv", belegungen: [] };
    const vertraege = [...VERTRAEGE_BEENDET,
      { id: "v10", unterkunftId: "u60", partner: "P-N256-V",
        status: "Aktiv", von: "2026-07-01", bis: "2026-09-01", mieteMonat: 700 }];
    const noms = unterkunftImpakt([parFiche, parVertrag], HEUTE, null, vertraege)
      .auslaufend.map((x) => x.name).sort();
    expect(noms, "le KPI doit compter les deux sources, pas une")
      .toEqual(["P-N256-MIT-VERTRAG", "P-TEST51-FRIST-NAH"]);
    // et l'ancienne règle n'en voyait qu'une : le rouge-avant du correctif
    expect(alarmeAusDerSammlung(vertraege, 60), "la collection ne connaît pas la fiche").toBe(1);
  });

  it("④ le témoin lointain reste dehors : compter n'est pas tout signaler", () => {
    const imp = unterkunftImpakt([FRIST_NAH, TEILBELEGT], HEUTE, null, VERTRAEGE_BEENDET);
    expect(imp.auslaufend.map((x) => x.name),
      "2026-12-31 est à 135 jours, hors des 60 réglés").toEqual(["P-TEST51-FRIST-NAH"]);
  });

  it("⑤ la fenêtre réglée commande le total, dans les deux sens", () => {
    const total = (w) => unterkunftImpakt([FRIST_NAH, TEILBELEGT], HEUTE, null,
      VERTRAEGE_BEENDET, w).auslaufend.length;
    expect(total(20), "28 > 20 : plus rien dans la fenêtre").toBe(0);
    expect(total(28), "la borne exacte est DEDANS").toBe(1);
    expect(total(27), "un jour de moins et elle sort").toBe(0);
    expect(total(140), "élargie, la voisine à 135 jours entre").toBe(2);
    // règle absente ou absurde ⇒ le repli du module, jamais une fenêtre folle
    for (const w of [undefined, 0, -5, null, NaN])
      expect(total(w), `« ${String(w)} » retombe sur ${VERTRAG_WARNUNG_TAGE}`).toBe(1);
  });

  it("⑥ un terme DÉJÀ PASSÉ ne gonfle pas le total — il a sa propre case", () => {
    const fini = { ...FRIST_NAH, vertragsEnde: "2026-07-31" };
    const imp = unterkunftImpakt([fini], HEUTE, null, VERTRAEGE_BEENDET);
    expect(imp.auslaufend, "fini n'est pas « bientôt fini »").toHaveLength(0);
    expect(imp.abgelaufen.map((x) => x.id), "le KPI l'affiche à part, en rouge").toEqual(["u52"]);
  });
});

// ════════════════════════════════════════════════════════════
//  ÉTAGE 2 — KETTE : les modules VOISINS RÉELS, dans les deux sens.
//  amont : le dépôt des Regeln écrit la fenêtre, et c'est CETTE fenêtre
//          relue qui décide du total affiché ;
//  aval  : le panneau (`verschwendung`), la colonne 🏠 (`vertragsHinweis`)
//          et le grand livre (`statistik/sammler`) — le KPI ne doit jamais
//          taire ce qu'un voisin nomme, ni déplacer un euro.
//  Seul le stockage est en mémoire — aucune logique métier n'est simulée.
// ════════════════════════════════════════════════════════════
describe("n°256 · KETTE — du réglage saisi jusqu'aux écrans qui comptent", () => {
  it("AMONT — la fenêtre écrite par le dépôt est celle qui fixe le total", async () => {
    await unterkunftRegelnRepository.setzen({ vertragWarnTage: 140 }, "Verwaltung");
    const R = await unterkunftRegelnRepository.lesen();
    expect(R.vertragWarnTage, "le geste de l'écran ✏ Regeln ändern").toBe(140);
    const imp = unterkunftImpakt([FRIST_NAH, TEILBELEGT], HEUTE, null,
      VERTRAEGE_BEENDET, R.vertragWarnTage);
    expect(imp.auslaufend.map((x) => x.name).sort(),
      "le MÊME objet règle pilote le KPI comme les panneaux")
      .toEqual(["P-TEST51-FRIST-NAH", "P-TEST51-TEILBELEGT"]);
  });

  it("AVAL ① — LE DÉFAUT : le KPI ne peut plus taire ce que le panneau nomme", () => {
    // pour chaque fenêtre et chaque source, tout ce que le panneau écrit
    // (moitié fiche) doit se retrouver dans le total du KPI.
    const parVertrag = { id: "u60", name: "P-N256-MIT-VERTRAG", plaetze: 2,
      kostenMonat: 700, status: "Aktiv", belegungen: [] };
    const vertraege = [...VERTRAEGE_BEENDET,
      { id: "v10", unterkunftId: "u60", partner: "P-N256-V",
        status: "Aktiv", von: "2026-07-01", bis: "2026-09-01", mieteMonat: 700 }];
    const haeuser = [FRIST_NAH, TEILBELEGT, parVertrag];
    for (const w of [1, 14, 28, 60, 135, 140, 400]) {
      const compte = unterkunftImpakt(haeuser, HEUTE, null, vertraege, w)
        .auslaufend.map((x) => x.name).sort();
      // ce que le panneau écrit de son côté (il ne parle que de la fiche)
      const nommeesParLePanneau = verschwendung(haeuser,
        { datum: HEUTE, vertraege, warnTage: w })
        .filter((f) => f.typ === "vertrag_endet").map((f) => f.name);
      for (const nom of nommeesParLePanneau)
        expect(compte, `fenêtre ${w} : « ${nom} » est écrit à l'écran, il doit être compté`)
          .toContain(nom);
      // et le total est exactement le SOLL tiré du titre du KPI
      expect(compte, `fenêtre ${w} : « Frist im Blick » = toutes les échéances`)
        .toEqual(sollFristen(haeuser, vertraege, w));
    }
  });

  it("AVAL ② — colonne 🏠 et KPI tranchent ensemble, maison par maison", () => {
    for (const w of [20, 27, 28, 29, 60, 135, 140]) {
      for (const u of [FRIST_NAH, TEILBELEGT]) {
        const parle = vertragsHinweis(u, VERTRAEGE_BEENDET, HEUTE, w).art === "endet_bald";
        const comptee = unterkunftImpakt([u], HEUTE, null, VERTRAEGE_BEENDET, w)
          .auslaufend.length > 0;
        expect(comptee, `${u.name} · fenêtre ${w} : un seul verdict pour un seul fait`)
          .toBe(parle);
      }
    }
  });

  it("AVAL ③ — INVARIANT STATUS : jamais comptée « bientôt » et « déjà finie »", () => {
    for (const bis of ["2026-06-30", "2026-08-17", "2026-08-18", "2026-09-15", "2026-12-31"]) {
      const u = { ...FRIST_NAH, vertragsEnde: bis };
      for (const w of [20, 60, 140]) {
        const imp = unterkunftImpakt([u], HEUTE, null, VERTRAEGE_BEENDET, w);
        const dansLesDeux = imp.auslaufend.some((x) => x.id === u.id)
          && imp.abgelaufen.some((x) => x.id === u.id);
        expect(dansLesDeux, `terme ${bis} · fenêtre ${w}`).toBe(false);
        expect(imp.abgelaufen.some((x) => x.id === u.id), `terme ${bis}`)
          .toBe(vertragsHinweis(u, VERTRAEGE_BEENDET, HEUTE, w).art === "abgelaufen");
      }
    }
  });

  it("AVAL ④ — MONEY : compter une échéance ne déplace pas un centime", () => {
    const euros = () => kostenAusUnterkunft({ unterkuenfte: [FRIST_NAH, TEILBELEGT] },
      { bisMonat: "2026-09", unterkunftVertraege: VERTRAEGE_BEENDET })
      .reduce((s, k) => s + (+k.betrag || 0), 0);
    const avant = euros();
    // le KPI passe de 0 à 1 entre ces deux fenêtres — le grand livre, lui, ne bouge pas
    expect(unterkunftImpakt([FRIST_NAH], HEUTE, null, VERTRAEGE_BEENDET, 20)
      .auslaufend).toHaveLength(0);
    expect(unterkunftImpakt([FRIST_NAH], HEUTE, null, VERTRAEGE_BEENDET, 60)
      .auslaufend).toHaveLength(1);
    expect(euros(), "MIETE GESAMT ne dépend pas d'une fenêtre d'alerte").toBe(avant);
    expect(avant, "et ce total n'est pas zéro — la mesure porte sur quelque chose")
      .toBeGreaterThan(0);
  });

  it("AVAL ⑤ — LE CHIFFRE DU KPI LUI-MÊME : la règle que l'écran applique", () => {
    // le terme (par maison, autorité) et la Kündigungsfrist (par contrat) ne
    // sont pas le même fait : une maison peut être dans l'un sans l'autre.
    // Ici : terme dans la fenêtre, aucun contrat actif ⇒ aucune Kündigungsfrist.
    const imp = unterkunftImpakt([FRIST_NAH, TEILBELEGT], HEUTE, null, VERTRAEGE_BEENDET);
    expect(fristenImBlick(imp, []),
      "mesuré à l'écran : le KPI disait 0, il doit dire 1").toBe(1);

    // la moitié « Kündigungsfrist » s'ajoute, elle ne remplace pas
    const alarm = [{ art: "kuendigung", tage: 12, deadline: "2026-08-30" }];
    expect(fristenImBlick(imp, alarm), "1 terme + 1 délai de résiliation").toBe(2);

    // et un `ablauf` de la collection ne se compte plus une SECONDE fois :
    // la maison est déjà dans `auslaufend`, par l'autorité.
    const doublon = [{ art: "ablauf", tage: 28 }, { art: "kuendigung", tage: 12 }];
    expect(fristenImBlick(imp, doublon),
      "une maison, une échéance — jamais comptée deux fois").toBe(2);

    // robustesse : un KPI ne tombe pas parce qu'une source est vide
    expect(fristenImBlick(null, null), "rien à surveiller se dit « 0 »").toBe(0);
    expect(fristenImBlick({}, [])).toBe(0);
  });
});
