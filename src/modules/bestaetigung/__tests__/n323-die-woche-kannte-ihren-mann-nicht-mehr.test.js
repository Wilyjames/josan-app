// ============================================================
//  21.08.2026 · DÉFAUT n°323 — LA SEMAINE NE RECONNAISSAIT PLUS SON HOMME,
//                               ET LE PRÉVENAIT EN SE TAISANT.
//
//  ORIGINE : RETEST-QUEUE l.195 (`P1`) — « les surfaces des balayages n°321
//  et n°322 sont corrigées mais N'ONT PAS ÉTÉ REJOUÉES À L'ÉCRAN ». Le défaut
//  n'a pas été cherché : il est tombé PENDANT la re-mesure des deux droits du
//  Sakra, sur la même carte, à trois lignes des surfaces qui, elles, ont tenu.
//
//  ────────────────────────────────────────────────────────────
//  LE FAIT, MESURÉ EN PRODUCTION (build `index-Lp_bWvLv.js`)
//  ────────────────────────────────────────────────────────────
//  Sujet `T14-MA-B` (id `3r9br6e`), vue MITARBEITER-ANSICHT, vendredi 21.08
//  (« HEUTE »), Baustelle `P-RETEST192-SAKRA` 07:00-15:00, `150 SA`.
//  Une seule chose changée par l'écran Stammdaten : UNE ESPACE FINALE au nom
//  canonique (`input.value` relu à 9 caractères, puis relu à 9 caractères
//  APRÈS un rechargement complet — l'écriture avait bien atteint le serveur).
//  Le plan n'a pas bougé d'un caractère. Différentiel A → B → A, restauré
//  dans le même tick (`app:stammdaten` version 283, nom à 8 caractères).
//
//                                              ÉTAT A        ÉTAT B (l'espace)
//    ⭐ Du bist Sakra dieser Schicht (150 SA)   présent       présent
//    👥 Mit: Danel .........................   présent       présent
//    ⭐ Team melden (Sakra) + Danel 200 ARB .   présent       présent
//    📄 LN: fehlt · hochladen (`darfLn`) ...    présent       présent
//    en-tête du dossier `T14-MA-B` .........    présent       présent
//    🌿 Freie Tage (Mo 17 · Di 18 · Sa 22) .    présent       présent
//    Lohn-Monat · Summe ....................    3 · 19:00 · 88,00 €  IDEM
//    Monat & Statistik · AKTIVE MITARBEITER     2             2
//    ────────────────────────────────────────────────────────────
//    ⚠ Diese Schicht kam NACH deiner
//      Bestätigung dazu : Fr 07:00-15:00 ·
//      P-RETEST192-SAKRA (bestätigt am 16.08.)  PRÉSENT       DISPARU
//
//  ET LA COUVERTURE EXISTAIT. `state:conf2` (version 43) porte cinq clés ;
//  l'une d'elles est `"17.08-23.08.26_T14-MA-B"`, avec
//  `gedeckt.am = "2026-08-16T12:40:21.874Z"` — le « bestätigt am 16.08. » lu
//  à l'écran en état A. Elle était là, écrite juste, et la clé demandée ne
//  l'atteignait plus.
//
//  ────────────────────────────────────────────────────────────
//  FAMILLE (ii) — UNE VALEUR QUE PERSONNE NE RELIT
//  ────────────────────────────────────────────────────────────
//  `bestaetigung/logic.js` l. 30 : `wKey = (tag,name) => `${tag}_${name}``.
//  Le nom sert de CLÉ, à l'octet. Dans `neueSeitBestaetigung` (l. 251) la
//  ligne du dessus — `zaehlende(week,name)` — pose pourtant DÉJÀ la question
//  par `gleicherName` : le n°320 l'avait élargie. Cinq lignes plus bas, la
//  clé la reprenait brute et rendait `{am:null, neue:[]}`.
//
//  C'est exactement ce que le n°321 avait nommé : « une moitié de
//  l'application ne COMPARE pas les noms, elle s'en sert comme CLÉ ; là, rien
//  n'est comparé, donc rien ne peut être élargi ». `wKey` était de cette
//  moitié-là, et le balayage du n°321 ne l'a pas vue parce qu'il cherchait
//  des `map[name]` et des `x.name===`, pas un gabarit de chaîne.
//
//  CE QUE LE SILENCE COÛTE, ET POURQUOI CE N'EST PAS COSMÉTIQUE : le §3.4 dit
//  que la confirmation groupée ne couvre que les Schichten présentes au moment
//  du clic, et que ce qui vient après doit SE VOIR DES DEUX CÔTÉS — « sans ça,
//  le Mitarbeiter ne comprend pas pourquoi sa semaine redevient rouge après
//  qu'il a tout confirmé ». Sous un nom divergent l'homme voyait donc
//  exactement cela : une Schicht « NICHT BESTÄTIGT », en rouge, sans un mot.
//
//  ────────────────────────────────────────────────────────────
//  BALAYAGE DE FAMILLE — LE GABARIT, PAS LE FICHIER
//  ────────────────────────────────────────────────────────────
//  Le motif cherché n'est pas « wKey » mais « une clé `<semaine>_<personne>`
//  fabriquée à deux endroits ». Cinq sites, tous corrigés dans le même
//  commit, tous par la MÊME autorité (`namensSchluessel`) :
//
//    1. `bestaetigung/logic.js` l. 30 — `wKey`      ← le défaut mesuré
//    2. `durchfuehrung/logic.js` l. 29 — `dwKey`    ← même forme, portée plus
//         lourde : `durchfuehrungStatus` est lue à la SOURCE de toutes les
//         listes d'Einsätze et rend `{zaehlt:false, lohn:false}`
//    3. `lib/woche.js` l. 17 — la DEMANDE de la clé n° 2
//    4. `lib/woche.js` l. 91 et 94 — la porte de la paie (`torBestaetigt`),
//         qui demande la clé n° 1
//    5. `legacy/App.jsx` l. 9016 et 4897 — la MÊME entrée `state:conf`,
//         écrite d'un côté avec le nom des STAMMDATEN (session du salarié) et
//         de l'autre avec le nom de la CELLULE (écran WhatsApp de la Dispo)
//
//  SÉMANTIQUE INCHANGÉE : `namensSchluessel` est `clean` — espaces normalisés,
//  ni casse, ni accents, ni surnom. Pour tout nom sans espace surnuméraire —
//  c'est-à-dire les CINQ clés de `state:conf2` en production — la clé produite
//  est OCTET POUR OCTET la même. Rien à migrer ; seul s'élargit ce que la clé
//  sait retrouver. Aucune règle métier n'est inventée.
//
//  ÉCARTÉS, AVEC LEUR MOTIF — parce qu'un balayage qui ne dit pas ce qu'il
//  laisse debout ne prouve rien :
//    · `App.jsx` l. 1889/1973/4923/4935/4941/4942/4955 (écran WhatsApp) :
//      la liste `names` est bâtie sur `weekEinsaetze`, donc les deux bouts de
//      la clé viennent de la MÊME source déjà `clean`. Élargir n'y change
//      rien et brouillerait la lecture du correctif.
//    · `bestaetigung/repository.js` l. 417/423 (`${tag}|${name}|${schichtKey}`)
//      est une clé de DÉDUPLICATION dont les deux côtés sortent de
//      `abwesenheitsKonflikte` — un seul fabricant, aucune divergence possible.
//
//  ────────────────────────────────────────────────────────────
//  CE QUE CE BANC PROUVE, ET COMMENT
//  ────────────────────────────────────────────────────────────
//  UNIT  : la règle du module par sa surface exportée — `wKey`, `dwKey`,
//          `neueSeitBestaetigung`.
//  KETTE : les VRAIS modules voisins, aucun simulé —
//          `lib/woche.js` (`weekEinsaetze`, `setDurchfuehrung`,
//          `setBestaetigungsTor`) et `modules/durchfuehrung/logic.js`.
//          Une assertion traverse la frontière DANS CHAQUE SENS :
//            appelant → module : le plan réel (`weekEinsaetze`) alimente
//              `wochenStatus` puis `neueSeitBestaetigung` sous un nom divergent
//            module → consommateur : un constat écrit par la clé du module
//              `durchfuehrung` éteint `wirk.zaehlt` dans `weekEinsaetze`
//  SONDE : le gabarit `<semaine>_<personne>` est gelé dans les sources — une
//          sixième occurrence brute fait échouer le banc.
//
//  VALEURS ATTENDUES : elles ne sortent PAS de l'implémentation. Elles sortent
//  de l'écran de production cité plus haut (le bandeau, son `bestätigt am`,
//  les cinq clés de `state:conf2`) et du §3.4 du Wortlaut.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import {
  emptyBlock, weekEinsaetze, setDurchfuehrung, setBestaetigungsTor,
} from "../../../lib/woche.js";
import { namensSchluessel } from "../../../lib/format.js";
import { wKey, sKey, wochenStatus, neueSeitBestaetigung } from "../logic.js";
import { schluesselKarteNormalisieren } from "../../../lib/format.js"; // n°345
// Le VRAI module voisin — étage KETTE. Aucun n'est simulé.
import { dwKey, dsKey, statusVon as durchStatusVon } from "../../durchfuehrung/logic.js";

// ------------------------------------------------------------
//  LE SUJET, TEL QU'IL EST EN PRODUCTION
// ------------------------------------------------------------
const ZELLE = "T14-MA-B";        // ce qui est écrit dans la cellule du plan
const KANON = "T14-MA-B ";       // ce que portent les Stammdaten — UNE espace
const TAG = "17.08-23.08.26";    // KW 34, relevé à l'écran
const MONTAG = new Date(2026, 7, 17);
const FR = 4;                    // vendredi 21.08.2026 — « HEUTE » à la mesure
const DO = 3;                    // jeudi 20.08.2026 — la Schicht déjà couverte
// L'horodatage lu à l'écran en état A : « (bestätigt am 16.08.) ».
const GEDECKT_AM = "2026-08-16T12:40:21.874Z";
const NACH_DER_DECKUNG = "2026-08-18T09:00:00.000Z";

const mkPers = (name, tage, funktion = "100 SI") => {
  const perDay = Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));
  tage.forEach((d) => { perDay[d] = { funktion, gemeldet: name, abgerechnet: "", auto: "" }; });
  return { perDay };
};

/** KW 34 telle qu'elle est au plan : jeudi `P-TEST17-STORNO` (déjà couvert par
 *  la confirmation groupée du 16.08) et vendredi `P-RETEST192-SAKRA`, ajouté
 *  APRÈS — c'est celui-là que le bandeau doit nommer. */
function mkWoche(zellName = ZELLE) {
  const b = emptyBlock();
  b.titles[DO] = "P-TEST17-STORNO";
  b.days[DO] = { ...b.days[DO], uhrzeit: "07:00-15:00", kunde: "DB Netz", status: "Erfolgreich" };
  const b2 = emptyBlock();
  b2.titles[FR] = "P-RETEST192-SAKRA";
  b2.days[FR] = { ...b2.days[FR], uhrzeit: "07:00-15:00", kunde: "DB Netz", status: "Erfolgreich" };
  b.pers = [mkPers(zellName, [DO])];
  b2.pers = [mkPers(zellName, [FR], "150 SA")];
  return { tag: TAG, monday: MONTAG.toISOString(), blocks: [b, b2] };
}

const eVon = (week, tag) => weekEinsaetze(week).find((e) => e.tag === tag);

/** `state:conf2` tel qu'il est en production : la clé est posée PROPRE, avec le
 *  nom de la CELLULE, et ne couvre QUE la Schicht du jeudi. */
function mkConf2(week) {
  const jeudi = eVon(week, DO);
  return {
    [wKey(TAG, ZELLE)]: { // n°345 : le fabricant, pas un littéral
      ts: GEDECKT_AM,
      gedeckt: { am: GEDECKT_AM, schluessel: [sKey(jeudi)] },
      schichten: { [sKey(jeudi)]: { st: "bestaetigt", ts: GEDECKT_AM, quelle: "app" } },
    },
  };
}

// L'ANCIENNE fabrique de clé, reproduite ICI et NULLE PART AILLEURS : c'est le
// rouge-avant. Le banc exige qu'elle ÉCHOUE là où la neuve réussit — sans cela
// il ne prouverait rien du correctif.
const altKey = (tag, name) => `${tag}_${name}`;

const LOGIC = readFileSync(new URL("../logic.js", import.meta.url), "utf8");
const DURCH = readFileSync(new URL("../../durchfuehrung/logic.js", import.meta.url), "utf8");
const WOCHE = readFileSync(new URL("../../../lib/woche.js", import.meta.url), "utf8");
const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

beforeEach(() => { setDurchfuehrung({}); setBestaetigungsTor(null); });

// ============================================================
//  ÉTAGE UNIT
// ============================================================
describe("n°323 · UNIT ① — le défaut, reproduit puis éteint", () => {
  it("LE ROUGE-AVANT : à l'octet, la clé de la semaine rate la couverture", () => {
    const w = mkWoche();
    const conf2 = mkConf2(w);
    expect(Object.keys(conf2), "la clé est POSÉE avec le nom de la cellule")
      .toEqual([wKey(TAG, ZELLE)]); // n°345 (Wortlaut 169) : la clé est abaissée
    expect(conf2[altKey(TAG, KANON)],
      "…et DEMANDÉE avec celui des Stammdaten : introuvable").toBeUndefined();
  });

  it("LE CORRECTIF : `wKey` pose et demande sous une seule autorité", () => {
    expect(wKey(TAG, KANON), "l'espace finale ne fabrique plus une seconde clé")
      .toBe(wKey(TAG, ZELLE));
    expect(wKey(TAG, ZELLE)).toBe(wKey(TAG, KANON));
  });

  it("les clés DÉJÀ en production sont RATTRAPÉES au chargement — n°345, plus « octet pour octet »", () => {
    // Ce cas gardait « rien à migrer ». Le Wortlaut 169 a changé la loi :
    // la part nom des clés est abaissée, et les clés écrites AVANT sont
    // rattrapées par `schluesselKarteNormalisieren` au chargement des
    // cartes (state:conf, state:conf2, state:wa, state:durchfuehrung).
    const enProd = [
      "10.08-16.08.26_T4-MA-STORNO", "15.02-21.02.27_T4-MA-STORNO",
      "17.08-23.08.26_T4-MA-STORNO", "17.08-23.08.26_T14-MA-B",
      "28.12-03.01.27_T4-MA-STORNO",
    ];
    const carte = Object.fromEntries(enProd.map((k, i2) => [k, `v${i2}`]));
    const neu = schluesselKarteNormalisieren(carte);
    for (const k of enProd) {
      const i = k.indexOf("_");
      const nk = wKey(k.slice(0, i), k.slice(i + 1));
      expect(nk, `la clé rattrapée est celle du fabricant : ${k}`).toBe(k.slice(0, i) + "_" + k.slice(i + 1).toLowerCase());
      expect(neu[nk], `la valeur suit la clé : ${k}`).toBe(carte[k]);
    }
  });

  it("la sémantique reste `clean` — ni casse, ni accents, ni surnom", () => {
    expect(wKey(TAG, " T14-MA-B"), "espace de tête").toBe(wKey(TAG, ZELLE));
    expect(wKey(TAG, "T14  MA-B"), "espaces doublés à l'intérieur").toBe(`${TAG}_t14 ma-b`); // n°345
    expect(wKey(TAG, "t14-ma-b"), "n°345 : la casse ne sépare PLUS — même homme, même clé").toBe(wKey(TAG, ZELLE));
    expect(wKey(TAG, "T14"), "un préfixe n'est pas un surnom").not.toBe(wKey(TAG, ZELLE));
  });
});

describe("n°323 · UNIT ② — le bandeau du §3.4, sous nom divergent", () => {
  it("le bandeau NOMME la Schicht ajoutée après la confirmation groupée", () => {
    const w = mkWoche();
    const conf2 = mkConf2(w);
    const map = wochenStatus(w, {}, conf2);
    const ns = neueSeitBestaetigung(w, KANON, conf2, map);
    expect(ns.am, "« bestätigt am 16.08. », relevé à l'écran en état A").toBe(GEDECKT_AM);
    expect(ns.neue.map((e) => e.baustelle),
      "et une seule Schicht à nommer : celle du vendredi")
      .toEqual(["P-RETEST192-SAKRA"]);
  });

  it("le nom CANONIQUE donne exactement le même bandeau — élargissement pur", () => {
    const w = mkWoche();
    const conf2 = mkConf2(w);
    const map = wochenStatus(w, {}, conf2);
    const avec = neueSeitBestaetigung(w, KANON, conf2, map);
    const sans = neueSeitBestaetigung(w, ZELLE, conf2, map);
    expect(avec.am).toBe(sans.am);
    expect(avec.neue.map(sKey)).toEqual(sans.neue.map(sKey));
  });

  it("SANS couverture, aucun bandeau — la règle n'invente pas d'avertissement", () => {
    const w = mkWoche();
    const map = wochenStatus(w, {}, {});
    expect(neueSeitBestaetigung(w, KANON, {}, map)).toEqual({ am: null, neue: [] });
  });

  it("une Schicht DÉJÀ répondue ne reparaît pas au bandeau", () => {
    const w = mkWoche();
    const conf2 = mkConf2(w);
    const vendredi = eVon(w, FR);
    conf2[wKey(TAG, ZELLE)].schichten[sKey(vendredi)] =
      { st: "bestaetigt", ts: NACH_DER_DECKUNG, quelle: "app" };
    const map = wochenStatus(w, {}, conf2);
    expect(neueSeitBestaetigung(w, KANON, conf2, map).neue,
      "il a répondu : il n'y a plus rien à lui signaler").toHaveLength(0);
  });
});

describe("n°323 · UNIT ③ — le jumeau `dwKey` de la Durchführung", () => {
  it("LE ROUGE-AVANT puis le correctif, sur la même paire de noms", () => {
    expect(altKey(TAG, KANON)).not.toBe(altKey(TAG, ZELLE));
    expect(dwKey(TAG, KANON)).toBe(dwKey(TAG, ZELLE));
  });

  it("les deux clés de semaine restent la MÊME convention", () => {
    expect(dwKey(TAG, KANON), "Bestätigung et Durchführung partagent la clé")
      .toBe(wKey(TAG, KANON));
  });

  it("un constat écrit sous un nom se relit sous l'autre", () => {
    const w = mkWoche();
    const vendredi = eVon(w, FR);
    setDurchfuehrung({
      [dwKey(TAG, ZELLE)]: { schichten: { [dsKey(vendredi)]: { st: "nicht_durchgefuehrt" } } },
    });
    // le module `durchfuehrung` lui-même, interrogé par le nom des Stammdaten
    const S = { [dwKey(TAG, ZELLE)]: { schichten: { [dsKey(vendredi)]: { st: "nicht_durchgefuehrt" } } } };
    expect(durchStatusVon(S, TAG, KANON, dsKey(vendredi))).toBe("nicht_durchgefuehrt");
  });
});

// ============================================================
//  ÉTAGE KETTE — les VRAIS modules voisins, dans LES DEUX SENS
// ============================================================
describe("n°323 · KETTE ① — appelant → module : le plan réel nourrit le bandeau", () => {
  it("`weekEinsaetze` → `wochenStatus` → `neueSeitBestaetigung`, nom divergent", () => {
    const w = mkWoche();
    const E = weekEinsaetze(w);
    expect(E.map((e) => e.name), "le plan porte le nom de la CELLULE, déjà `clean`")
      .toEqual([ZELLE, ZELLE]);

    const conf2 = mkConf2(w);
    // `wochenStatus` est le VRAI producteur de statuts du module — pas un double.
    const map = wochenStatus(w, {}, conf2);
    const jeudi = eVon(w, DO), vendredi = eVon(w, FR);
    expect(map.get(jeudi.id).st, "le jeudi est couvert").toBe("bestaetigt");
    expect(map.get(vendredi.id).st, "le vendredi attend encore").toBe("offen");

    const ns = neueSeitBestaetigung(w, KANON, conf2, map);
    expect(ns.neue.map((e) => e.id), "la frontière est franchie avec le bon objet")
      .toEqual([vendredi.id]);
  });
});

describe("n°323 · KETTE ② — module → consommateur : la clé éteint des heures", () => {
  it("un constat `nicht_durchgefuehrt` traverse `dwKey` et annule `wirk.zaehlt`", () => {
    const w = mkWoche();
    const vendredi = eVon(w, FR);
    expect(vendredi.wirk.zaehlt, "avant tout constat, la journée compte").toBe(true);
    expect(vendredi.net, "07:00-15:00 moins la pause légale = 7:30").toBe(450);

    // Le constat est écrit par la clé DU MODULE `durchfuehrung`, avec le nom
    // des Stammdaten — et relu par `lib/woche.js`, à la source de TOUTES les
    // listes d'Einsätze.
    setDurchfuehrung({
      [dwKey(TAG, KANON)]: { schichten: { [dsKey(vendredi)]: { st: "nicht_durchgefuehrt" } } },
    });
    const apres = eVon(mkWoche(), FR);
    expect(apres.wirk.zaehlt, "le constat atteint le consommateur").toBe(false);
    expect(apres.wirk.lohn, "…et il coupe la paie de la journée").toBe(false);
    expect(apres.wirk.label).toBe("Nicht durchgeführt");
  });

  it("LE ROUGE-AVANT du même chemin : la clé brute laissait le constat sans effet", () => {
    const w = mkWoche();
    const vendredi = eVon(w, FR);
    setDurchfuehrung({
      [altKey(TAG, KANON)]: { schichten: { [dsKey(vendredi)]: { st: "nicht_durchgefuehrt" } } },
    });
    expect(eVon(mkWoche(), FR).wirk.zaehlt,
      "posée à l'octet, la clé ne rencontre jamais celle du lecteur").toBe(true);
  });
});

describe("n°323 · KETTE ③ — la porte de la paie lit la même clé", () => {
  it("une Schicht confirmée passe le Bestätigungs-Tor sous nom divergent", () => {
    const w = mkWoche();
    const jeudi = eVon(w, DO), vendredi = eVon(w, FR);
    setBestaetigungsTor({
      ab: "2026-08-04",
      conf: {},
      conf2: {
        [wKey(TAG, KANON)]: {
          ts: GEDECKT_AM,
          schichten: { [sKey(jeudi)]: { st: "bestaetigt", ts: GEDECKT_AM,
            snap: { d: "2026-08-20", u: "07:00-15:00", b: "P-TEST17-STORNO", t: "", f: "100 SI" } } },
        },
      },
    });
    const E = weekEinsaetze(mkWoche());
    const j2 = E.find((e) => e.tag === DO), f2 = E.find((e) => e.tag === FR);
    expect(j2.unbestaetigt, "confirmé : la porte s'ouvre").toBeFalsy();
    expect(j2.wirk.zaehlt, "…et la journée produit").toBe(true);
    expect(f2.unbestaetigt, "non confirmé : la porte reste fermée").toBe(true);
    expect(f2.wirk.zaehlt).toBe(false);
    expect(vendredi.id).toBe(f2.id);
  });
});

// ============================================================
//  SONDE PERMANENTE — le gabarit est gelé dans les sources
// ============================================================
describe("n°323 · SONDE — plus une seule clé `<semaine>_<personne>` brute", () => {
  // Le gabarit, pas le fichier : une chaîne gabarit dont le SECOND segment est
  // un nom de personne. Chaque occurrence doit passer par `namensSchluessel`.
  const GABARIT = /`\$\{[A-Za-z0-9_.]*(?:tag|Tag)\}_\$\{([^}]+)\}`/g;
  const PERSONNE = /(^|\.)(name|maName|wer)$/;

  const brutesDe = (src) => {
    const out = [];
    for (const m of src.matchAll(GABARIT)) {
      const arg = m[1].trim();
      if (!PERSONNE.test(arg)) continue;              // ce n'est pas une personne
      if (arg.includes("namensSchluessel(")) continue; // déjà sous l'autorité
      out.push(m[0]);
    }
    return out;
  };

  it("`bestaetigung/logic.js` — la clé du défaut mesuré", () => {
    expect(LOGIC).toContain("`${tag}_${namensSchluessel(name)}`");
    expect(brutesDe(LOGIC), "aucune clé brute").toEqual([]);
  });

  it("`durchfuehrung/logic.js` — son jumeau", () => {
    expect(DURCH).toContain("`${tag}_${namensSchluessel(name)}`");
    expect(brutesDe(DURCH)).toEqual([]);
  });

  it("`lib/woche.js` — la DEMANDE des deux clés, à la source des Einsätze", () => {
    expect(WOCHE).toContain("`${weekTag}_${namensSchluessel(name)}`");
    expect(WOCHE.match(/`\$\{weekTag\}_\$\{namensSchluessel\(e\.name\)\}`/g),
      "les deux lectures de la porte de la paie").toHaveLength(2);
    expect(brutesDe(WOCHE)).toEqual([]);
  });

  it("`legacy/App.jsx` — plus AUCUN gabarit inline : `wKey` est l'unique fabricant", () => {
    // n°345 (Wortlaut 169) : les trois gabarits inline de ce cas sont devenus
    // des appels a `wKey` — et TOUS les autres sites de conf/wa avec eux.
    expect(App_conf(), "plus aucun gabarit inline de clé de semaine").toHaveLength(0);
    expect(APP.match(/wKey\(week\.tag,\s*(?:name|n|cur)\)/g) || [],
      "le fabricant unique est appelé partout").not.toHaveLength(0);
    expect(brutesDe(APP), "aucune clé de personne brute ne subsiste").toEqual([]);
  });

  // Les sites LAISSÉS DEBOUT, gelés par une assertion POSITIVE : si l'un d'eux
  // change de forme, ce banc le dit, et le motif de l'écart se relit ici.
  it("les sites écartés le restent, et pour le motif écrit", () => {
    // ------------------------------------------------------------
    //  07.10.2026 — CE SITE N'EST PLUS ÉCARTÉ, IL EST RENTRÉ.
    //
    //  L'écart tenait à un raisonnement juste et à une prémisse devenue
    //  fausse : « les deux bouts de la clé viennent de `weekEinsaetze` », donc
    //  les deux sont `clean`és pareil. Vrai pour la CLÉ. Mais ce `Set`-là ne
    //  fabriquait pas une clé : il fabriquait la LISTE DES DESTINATAIRES, et
    //  le corps du message, lui, rapproche les noms (`gleicherName`). Deux
    //  graphies d'un même homme dans deux cellules faisaient donc deux
    //  destinataires portant chacun le MÊME texte — deux messages au même
    //  téléphone, deux lignes dans le TXT, deux lignes à l'écran d'envoi.
    //
    //  Le site lit désormais `planEmpfaenger` (lib/planNachricht.js), qui
    //  indexe par `namensSchluessel` et rend le nom de la première cellule
    //  vue : on normalise ce qui sert à retrouver, jamais ce qui se montre.
    // ------------------------------------------------------------
    expect(APP, "l'écran d'envoi lit le fabricant unique des destinataires")
      .toContain("const names=useMemo(()=>planEmpfaenger(eins),[eins]);");
    expect(APP, "…et plus le Set de noms bruts")
      .not.toContain("const names=[...new Set(eins.map(e=>e.name))].sort();");
    const PLAN = readFileSync(new URL("../../../lib/planNachricht.js", import.meta.url), "utf8");
    expect(PLAN, "`planEmpfaenger` indexe sous l'autorité").toMatch(/namensSchluessel\(e\.name\)/);
    // Clé de déduplication des Fälle : un seul fabricant.
    const REPO = readFileSync(new URL("../repository.js", import.meta.url), "utf8");
    expect(REPO.match(/`\$\{[a-z]\.tag\}\|\$\{[a-z]\.name\}\|\$\{[a-z]\.schichtKey\}`/g))
      .toHaveLength(2);
  });

  function App_conf() {
    return APP.match(/`\$\{week\.tag\}_\$\{namensSchluessel\(name\)\}`/g) || [];
  }
});

// ============================================================
//  L'AUTORITÉ ELLE-MÊME — une seule, et elle ne bouge pas
// ============================================================
describe("n°323 · l'autorité", () => {
  it("`namensSchluessel` : `clean` PLUS l'abaissement de casse — n°345, Wortlaut 169", () => {
    // Ce cas gardait « clean, et rien d'autre ». Le 26.08, le propriétaire a tranché
    // Q15 (« q15)a ») : la casse ne distingue jamais deux hommes. L'autorité
    // abaisse désormais, et ce cas garde la NOUVELLE loi.
    expect(namensSchluessel(KANON)).toBe(ZELLE.toLowerCase());
    expect(namensSchluessel("  T14   MA-B  ")).toBe("t14 ma-b");
    expect(namensSchluessel("t14-ma-b")).toBe("t14-ma-b");
    expect(namensSchluessel(null)).toBe("");
  });
});
