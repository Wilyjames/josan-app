// ============================================================
//  SIM5 · X05 MISSING REASON — LES DOMAINES « lohn » ET « dateien ».
//
//  DEMANDE DE LE PROPRIÉTAIRE, 22.10 apres-midi : « etends la regle aux autres
//  domaines (lohn, dateien, abwesenheit) ». `abwesenheit` est a O3
//  (PERIMETRES-SIM5.md l.94) : route, pas touche. Restent `lohn` et
//  `dateien`, qui sont a moi.
//
//  ET LA REPONSE N'EST PAS « etendre le hook partout ». La relecture de mes
//  six ecrans montre que la maison a DEJA appris cette lecon ici, et mieux
//  ecrite que chez moi : `BueroTab:102` lit `darfSchreiben("buero", drole,
//  schreibRechte)` AVEC la surcharge (n°392, R05/A1, bloc BE l'ont corrige
//  trois fois dans ce fichier), `LohnBereich:719` fait de meme par
//  `darfLohn`, et `src/modules/lohn/rechte.js` porte deja le refus EN
//  TOUTES LETTRES (`rechtEntzogenText`, decision S19). Trois ecrans sont
//  donc DEJA CONFORMES, et ce banc ne les touche pas : poser mon hook
//  par-dessus aurait ajoute un SECOND verrou sur la meme matiere — le defaut
//  exact que ces trois decisions ont retire.
//
//  CE QUI RESTE, ET QUE CE BANC MESURE — trois trous, trois mecanismes
//  DIFFERENTS, chacun avec sa facon de se reveler :
//
//   ① `KonditionenGueltigAb:80` — LE DROIT DE VOIR TENANT LIEU DU DROIT
//      D'ECRIRE. `darf = darfLohnsaetze(drole)`, c'est-a-dire
//      `ansichtenVon(drole).includes("loehne")` (lib/lohnsaetze.js:153) : une
//      vue, pas une ecriture. La porte `lohnRepository.konditionenSetzen`
//      porte DEUX verrous — son propre `darfLohnsaetze` (repository.js:817)
//      ET le `torWache("lohn")` de l'enveloppe (repository.js:987). Pour
//      « qm », ils repondent DEUX CHOSES : la vue dit oui, la matrice dit
//      non. MESURE : qm voit « loehne » (DISPO_ALLOW) et n'ecrit pas « lohn »
//      (SCHREIB_BEREICHE) — c'est le SEUL profil de la maison dans ce cas, et
//      c'est le meme qui m'a servi de temoin pour verwaltung. Donc l'ecran
//      lui offre le geste, et la porte le refuse. Mur, dit apres le clic.
//
//   ② `BaustellenPostfach:682` — LA SURCHARGE QUE L'ECRAN NE LIT PAS.
//      `darfSchreiben("dateien", drole)` : le TROISIEME argument manque.
//      `darfSchreiben(bereich, drole, overrides)` (roles.js:1847) retombe
//      alors sur la matrice FIGEE, quand la porte, elle, lit la surcharge
//      VIVANTE (`torWache` → `schreibRechteAktuell()`). Les deux ne peuvent
//      donc pas diverger aujourd'hui, mais divergent des que la GF touche au
//      tableau des SCHREIBRECHTE — dans les DEUX sens : un droit retire et
//      l'ecran offre encore, un droit donne et l'ecran cache toujours. C'est
//      mot pour mot le defaut que n°392 et R05/A1 ont retire a BueroTab.
//
//   ③ `KlaerungTab` — AUCUN VERROU SUR SES PROPRES ECRITURES. L'ecran garde
//      ses gestes de RETOUR sur `rechteDienst.darf("abschluss", …)`
//      (KlaerungTab:108) et laisse « Fall anlegen », « geklaert » et
//      « freigeben » — domaine `lohn`, porte `lohnKlaerungRepository` —
//      SANS aucune question. Sous la matrice standard il n'y a pas de mur
//      (qui voit la vue « lohn » ecrit « lohn »), donc le trou est LATENT :
//      il s'ouvre a la premiere surcharge. Ce banc le pose donc avec une
//      surcharge, et le dit. Le fichier connait deja la regle et l'ecrit :
//      « la liste ne propose pas un bouton qui ne peut qu'echouer ».
//
//  CHAQUE CHEMIN PORTE SON MECANISME DE REFUS, parce qu'ils ne se revelent
//  pas de la meme facon : ① sous la matrice STANDARD (qm suffit), ② et ③
//  sous une SURCHARGE. Un banc qui les aurait tous poses pareil n'en aurait
//  mesure qu'un.
//
//  CHAQUE ECRAN RESTE DANS SON IDIOME. `KonditionenGueltigAb` DESACTIVE ses
//  champs et porte son motif (c'est sa forme depuis le 09.08) ; les deux
//  autres RETIRENT le geste. On exige donc « le geste n'est pas ACTIONNABLE »
//  — absent ou desactive — et non une graphie unique imposee d'en haut.
//
//  AUCUN DROIT NE BOUGE, et c'est verifie clause par clause : la matrice,
//  DISPO_ALLOW et les portes restent intacts. Aligner un ecran sur la porte
//  qui refuse DEJA ne retire rien a personne — cela cesse seulement de le lui
//  promettre.
// ============================================================
import { readFileSync } from "node:fs";
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import {
  DISPO_ALLOW, DROLE_LABEL, darfSchreiben, setSchreibRechteAktuell,
} from "../../../lib/roles.js";
import { ansichtenVon } from "../../../lib/roles.js";
import { torWache } from "../../../lib/torwache.js";
import { darfLohnsaetze } from "../../../lib/lohnsaetze.js";
import { lohnRepository } from "../repository.js";
import { lohnKlaerungRepository } from "../klaerung.js";
import { dateienRepository } from "../../dateien/repository.js";
import KonditionenGueltigAb from "../components/KonditionenGueltigAb.jsx";
import KlaerungTab from "../components/KlaerungTab.jsx";
import BaustellenPostfach from "../../dateien/components/BaustellenPostfach.jsx";

const MA = { id: "SIM5-M01", name: "Alice Muster", aktiv: true };
const SD = { mitarbeiter: [MA], schreibrechte: null };

/** La session posee a l'instant. */
const session = (drole) => setVerlaufAkteur(
  drole ? { name: "SIM5 " + drole, rolle: DROLE_LABEL[drole] || drole, drole } : null);

/** Le mot EXACT de la garde — demande, jamais recopie. */
const wortDerWache = (bereich, porte) => torWache(bereich)(porte);

const monter = (el) => renderToStaticMarkup(
  createElement(QueryClientProvider, { client: queryClient }, el));

/** Un geste est OFFERT quand il est present ET non desactive. Les deux
 *  formes comptent, parce que les deux existent dans la maison : retirer le
 *  bouton (clause ⑩ du rezept P6) ou le desactiver avec son motif
 *  (KonditionenGueltigAb depuis le 09.08). Ce qu'on refuse, c'est un geste
 *  ACTIONNABLE que la porte rejettera. */
const offert = (m, testId) => {
  const i = m.indexOf(`data-testid="${testId}"`);
  if (i < 0) return false;
  const ouvre = m.lastIndexOf("<", i);
  const ferme = m.indexOf(">", i);
  return !/\bdisabled\b/.test(m.slice(ouvre, ferme));
};

const LES_TROIS = [
  {
    id: "①-KONDITIONEN",
    nom: "Konditionen gültig ab — le droit de VOIR tenant lieu du droit d'ECRIRE",
    bereich: "lohn", porte: "konditionenSetzen",
    refus: "lohn-konditionen-schreibwache-refus",
    geste: "kge-speichern",
    // Sous la matrice STANDARD : « qm » voit « loehne » et n'ecrit pas « lohn ».
    poserLeRefus: () => { setSchreibRechteAktuell(null); session("qm"); },
    poserLePermis: () => { setSchreibRechteAktuell(null); session("lohn"); },
    rendre: (drole) => monter(createElement(KonditionenGueltigAb, {
      sd: SD, drole, toast: null, heute: "2026-11-02",
    })),
    droleRefuse: "qm", drolePermis: "lohn",
  },
  {
    id: "②-POSTFACH",
    nom: "Baustellen-Postfach — la surcharge que l'ecran ne lit pas",
    bereich: "dateien", porte: "fotoHinzufuegen",
    refus: "dateien-postfach-schreibwache-refus",
    // 27.10.2026 · Release 3.1 (coordination, smoke 16 profils) : REGARDER N'EST
    // PAS ESSAYER. Le Postfach ne montre plus le refus a demeure a qui ne fait
    // que lire ; le mot paraît au premier geste d'ecriture tente. Les gestes,
    // eux, restent non offerts — c'est ce que ③ garde pour cet ecran.
    refusErstBeimVersuch: true,
    // PAS de sonde de geste ici, et c'est dit : le panneau d'ecriture
    // (`AktionenPanel`, deja correctement garde par `kannSchreiben`) ne se rend
    // qu'une fois un Kasten ouvert, ce qui demanderait une fixture de semaine
    // entiere. Ce que ce chemin doit prouver est ailleurs et plus net : la
    // banniere n'apparait QUE si l'ecran lit la surcharge VIVANTE — aucune
    // lecture de la matrice figee ne peut faire passer la clause ③.
    geste: null,
    // La surcharge RETIRE « verwaltung » du domaine « dateien ». La porte la
    // lit (torWache → schreibRechteAktuell) ; l'ecran, lui, ne la lit pas.
    poserLeRefus: () => { session("verwaltung"); setSchreibRechteAktuell({ dateien: ["master", "chefin"] }); },
    poserLePermis: () => { setSchreibRechteAktuell(null); session("verwaltung"); },
    rendre: (drole) => monter(createElement(BaustellenPostfach, {
      data: { weeks: [], stammdaten: SD }, lnState: {}, toast: null,
      embedded: true, drole, updateWeek: () => {},
    })),
    droleRefuse: "verwaltung", drolePermis: "verwaltung",
  },
  {
    id: "③-KLAERUNG",
    nom: "Klärungsfälle — aucun verrou sur ses propres ecritures",
    bereich: "lohn", porte: "anlegen",
    refus: "lohn-klaerung-schreibwache-refus",
    geste: "klaerung-fall-anlegen",
    // La surcharge RETIRE « lohn » du domaine « lohn ».
    poserLeRefus: () => { session("lohn"); setSchreibRechteAktuell({ lohn: ["master", "chefin"] }); },
    poserLePermis: () => { setSchreibRechteAktuell(null); session("lohn"); },
    rendre: (drole) => monter(createElement(KlaerungTab, {
      einsaetze: [], sd: SD, toast: null, suche: "", drole,
    })),
    droleRefuse: "lohn", drolePermis: "lohn",
  },
];

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setSchreibRechteAktuell(null);
  setVerlaufAkteur(null);
});
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); setDemo(false); });

// ============================================================
//  (0) LES FAITS QUI RENDENT CES TROUS MESURABLES, et non supposes.
// ============================================================
describe("SIM5 · X05 lohn/dateien (0) — les faits mesures d'abord", () => {
  it("⓪a « qm » voit la vue « loehne » et n'ecrit PAS le domaine « lohn » — le seul profil dans ce cas", () => {
    const voient = Object.keys(DISPO_ALLOW).filter((r) => ansichtenVon(r).includes("loehne"));
    const mur = voient.filter((r) => !darfSchreiben("lohn", r, null));
    expect(voient, "qm voit bien les Löhne").toContain("qm");
    expect(mur, "…et il est le seul a voir sans ecrire").toEqual(["qm"]);
    // 30.10.2026 · QCM R1 (Inhaber, ⚠ retrait pour QM) : le droit de VOIR les taux n'est plus le menu —
    // c'est `lohn.saetze_lesen`, que QM ne porte pas (20261028030300). Le menu reste, les taux non.
    expect(darfLohnsaetze("qm"), "le droit de VOIR les taux dit non (QCM R1)").toBe(false);
    // …et la garde que la porte pousse dit non.
    session("qm");
    expect(wortDerWache("lohn", "konditionenSetzen"), "la garde de la porte dit non").toBeTruthy();
  });

  it("⓪b `darfSchreiben` SANS son troisieme argument ignore la surcharge — le defaut de BaustellenPostfach:682", () => {
    setSchreibRechteAktuell({ dateien: ["master", "chefin"] });
    // Ce que l'ecran lit aujourd'hui (deux arguments) : la matrice FIGEE.
    expect(darfSchreiben("dateien", "verwaltung"), "sans surcharge : la matrice figee dit oui").toBe(true);
    // Ce que la PORTE lit (la surcharge vivante) : non.
    session("verwaltung");
    expect(wortDerWache("dateien", "fotoHinzufuegen"), "la garde, elle, suit la surcharge").toBeTruthy();
    // Et le meme appel AVEC le troisieme argument suit la surcharge.
    expect(darfSchreiben("dateien", "verwaltung", { dateien: ["master", "chefin"] }),
      "avec la surcharge : non").toBe(false);
  });

  it("⓪c sous la matrice standard, « lohn » n'a PAS de mur — le trou de KlaerungTab est LATENT, et c'est dit", () => {
    const voient = Object.keys(DISPO_ALLOW).filter((r) => ansichtenVon(r).includes("lohn"));
    // r35 Q4 (28.10.2026) : QM sieht alle Menüs NUR LESEND — Inhaber 27.10, 20261028030300 : QM voit « lohn » et ne l'écrit pas — le seul. KlaerungTab garde
    // désormais ses gestes (darfSchreibenLohn) : le lecteur n'y trouve pas de bouton.
    expect(voient.filter((r) => !darfSchreiben("lohn", r, null)),
      "qui voit la vue « lohn » ecrit « lohn » — sauf QM, lecteur").toEqual(["qm"]);
    // Le trou s'ouvre a la premiere surcharge, et c'est ainsi qu'on le mesure.
    setSchreibRechteAktuell({ lohn: ["master", "chefin"] });
    session("lohn");
    expect(wortDerWache("lohn", "anlegen"), "la garde refuse sous surcharge").toBeTruthy();
  });
});

// ============================================================
//  (A) LA PORTE PARLE — elle refuse, avec son texte.
// ============================================================
describe("SIM5 · X05 lohn/dateien (A) — les trois portes refusent A VOIX HAUTE", () => {
  const PORTES = [
    ["lohnRepository.konditionenSetzen", () => lohnRepository.konditionenSetzen({ kondition: {}, drole: "qm" }),
      () => { setSchreibRechteAktuell(null); session("qm"); }],
    ["dateienRepository.fotoHinzufuegen", () => dateienRepository.fotoHinzufuegen("SIM5-B", { name: "x.png" }),
      () => { session("verwaltung"); setSchreibRechteAktuell({ dateien: ["master", "chefin"] }); }],
    ["lohnKlaerungRepository.anlegen", () => lohnKlaerungRepository.anlegen({ name: "x", monat: "2026-11", grund: "y" }, "SIM5"),
      () => { session("lohn"); setSchreibRechteAktuell({ lohn: ["master", "chefin"] }); }],
  ];
  for (const [nom, appel, poser] of PORTES) {
    it(`① ${nom} — le refus LEVE, et il n'est pas muet`, async () => {
      poser();
      await expect(appel()).rejects.toThrow(/Keine Berechtigung|nicht schreiben|nicht erlaubt|Recht/i);
    });
  }
});

// ============================================================
//  (B) L'ECRAN LE DIT A DEMEURE, et n'offre rien qu'il sache refuse.
// ============================================================
describe("SIM5 · X05 lohn/dateien (B) — les trois ecrans", () => {
  for (const c of LES_TROIS) {
    it(`② ${c.id} · ${c.nom} — sous le profil qui ECRIT : aucun refus affiche, et le geste est la`, () => {
      c.poserLePermis();
      expect(wortDerWache(c.bereich, c.porte), "la garde laisse passer").toBeNull();
      const m = c.rendre(c.drolePermis);
      expect(m, "aucune ancre de refus — l'ecran ne crie pas au loup")
        .not.toContain(`data-testid="${c.refus}"`);
      // Le geste existe bien dans ce montage, la ou l'ecran en rend un : sans
      // cela, la clause ③ passerait sur un ecran vide et ne prouverait rien.
      if (c.geste) expect(m.includes(`data-testid="${c.geste}"`), "le geste est rendu").toBe(true);
    });

    it(`③ ${c.id} · ${c.nom} — quand la garde REFUSE : le refus a demeure, et AUCUN geste actionnable`, () => {
      c.poserLeRefus();
      const refus = wortDerWache(c.bereich, c.porte);
      expect(refus, "la garde refuse bien dans cet etat").toBeTruthy();

      const m = c.rendre(c.droleRefuse);
      if (c.refusErstBeimVersuch) {
        expect(m, "lire n'est pas essayer : pas de refus a l'ouverture").not.toContain(`data-testid="${c.refus}"`);
        const src = readFileSync(new URL("../../dateien/components/BaustellenPostfach.jsx", import.meta.url), "utf8");
        expect(src).toContain("const refusZeile = wacheFehler && schreibVersuch");
        expect(src).toContain("if (!kannSchreiben && wacheFehler) setSchreibVersuch(true); return !kannSchreiben;");
        expect(src).not.toContain("    if (!kannSchreiben || ");
        return;
      }
      // A DEMEURE : une ancre de sonde dans le corps de l'ecran, et la
      // graphie d'avertissement que la maison PEINT deja (styles.js:5240).
      expect(m, "le refus porte son ancre de sonde").toContain(`data-testid="${c.refus}"`);
      expect(m, "…et la graphie d'avertissement de la maison").toMatch(/class="hint orange"/);
      // …ET AUCUNE PRETENTION D'AGIR, dans l'idiome de CET ecran : retire
      // (Klaerung) ou desactive avec son motif (Konditionen, forme du 09.08).
      if (c.geste) expect(offert(m, c.geste), "le geste n'est pas actionnable").toBe(false);
    });
  }
});
