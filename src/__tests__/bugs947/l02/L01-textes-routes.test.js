// ============================================================
//  BUGS-947 · L02 · LES DOUZE TEXTES ALLEMANDS QUE LE LOT L01 M'A ROUTÉS.
//
//  Ils naissent dans `src/legacy/App.jsx` (lot L01). Ils sont traduits ici
//  parce que seul le lot L02 touche à `src/i18n.js` (consignes §5) et que
//  `src/i18n.auto.js` est hors de mon périmètre (§3).
//
//  CE QUE CE BANC MESURE, et ce qu'il NE PEUT PAS mesurer :
//  il mesure qu'une clef allemande donnée rend une phrase traduite dans les
//  cinq langues. Il ne peut PAS mesurer que ces douze clefs sont encore,
//  mot pour mot, celles du fichier de L01 : cette branche-là n'est pas
//  visible depuis un banc. Cette vérification-là a été faite UNE fois, à la
//  main, et voici comment la refaire — elle vaut aussi à la fusion :
//
//    git diff origin/bugs947/base..origin/bugs947/l01-legacy-appjsx \
//      -- src/legacy/App.jsx | grep '^+' | grep -o 'tt("[^"]*")'
//
//  puis, pour chaque littéral, `ttFor(langue, littéral)`. C'est ainsi que
//  les douze ont été trouvées — on m'en avait routé HUIT. Les quatre que
//  personne n'avait nommées sont marquées « (non routée) » ci-dessous.
//
//  POURQUOI CE BANC EXISTE MALGRÉ CETTE LIMITE : sans lui, une main qui
//  réécrit `nachtraege()` peut faire tomber les douze sans qu'une seule
//  mesure rougisse. Il tient ce qu'il peut tenir, et il dit ce qu'il ne
//  tient pas.
// ============================================================
import { describe, it, expect } from "vitest";
import { ttFor } from "../../../i18n.js";

const LANGUES = ["fr", "en", "tr", "pl", "ro"];

//  Les clefs routées par L01, dans l'ordre où son diff les donne
//  (douze mesurées le 16.10 au matin, une treizieme portée dans l'apres-midi).
const CLEFS = {
  DEMO_FELDER: "Anträge, Nachrichten, Ist-Zeiten, Lohn, Schwarzes Brett, Rechnungsregister und Finanzen werden mit Demo-Daten überschrieben.",
  BIS_VOR_VON: "Bis-Datum liegt vor Von-Datum.", //  (non routée)
  DEMO_FRAGE: "Demo laden — bestehende Planung ersetzen?",
  PLAN_GEAENDERT: "Der Plan hat sich geändert — bitte erneut versuchen.",
  DEMO_ALLES: "Die Demo ersetzt ALLE Wochen und Stammdaten dieses Mandanten.",
  KEIN_STAMM_LOHN: "Kein Stammdatensatz — Lohn nicht freigebbar", //  (non routée)
  KEIN_STAMM_URLAUB: "Mitarbeiter nicht in Stammdaten — Urlaub nicht verbucht", //  (non routée)
  NAME_MITGEFUEHRT: "Name geändert — Planung und Einträge wurden mitgeführt",
  NAME_GETEILT: "Name geändert. Bestätigungen und Zeitbefund folgen NICHT: der Name wird von mehreren Personen getragen — bitte die Koordination.",
  DEMO_OK: "OK, Demo laden",
  VERDIENST: "Verdienst = Netto-Stunden × Stundenlohn je Funktion (Stammdaten) + Zuschläge. Brutto-Schätzung ohne Abzüge.", //  (non routée)
  ZU_ALT: "Älter als 30 Minuten — diese Nachricht lässt sich nicht mehr ändern. Dein Text bleibt stehen.",
  //  Arrivee APRES les douze, par la meme route (son `audit-knopf-ohne-grund` :
  //  deux boutons qui refusaient sans dire pourquoi). La treizieme, donc — et
  //  le compte du titre de ce fichier reste « les textes routes par L01 », pas
  //  un nombre, precisement parce qu'il a bouge deux fois.
  KEINE_IST: "Keine Ist-Zeiten erfasst — es gibt nichts zu bestätigen.",
};

// ------------------------------------------------------------
//  ① LES DOUZE PARLENT LES CINQ LANGUES.
//  Rouge avant : aucune des douze n'était dans `I18N`, donc `ttFor` rendait
//  l'allemand — un avertissement allemand devant un Polonais n'avertit
//  personne.
// ------------------------------------------------------------
describe("① les textes routés par L01 parlent les cinq langues", () => {
  for (const [nom, de] of Object.entries(CLEFS)) {
    it(`⭐ ${nom} est traduit partout, jamais laissé en allemand`, () => {
      for (const l of LANGUES) {
        const trad = ttFor(l, de);
        expect(trad, `${l} : ${nom} est resté allemand`).not.toBe(de);
        expect(typeof trad, `${l} : ${nom} n'est pas une chaîne`).toBe("string");
        expect(trad.trim().length, `${l} : ${nom} est vide`).toBeGreaterThan(1);
      }
    });
  }

  it("l'allemand est la clef elle-même — la règle de la maison", () => {
    for (const de of Object.values(CLEFS)) expect(ttFor("de", de)).toBe(de);
  });

  it("elles sont toutes DISTINCTES dans chaque langue — deux messages qui se confondent n'en font qu'un", () => {
    for (const l of [...LANGUES, "de"]) {
      const vues = new Map();
      for (const [nom, de] of Object.entries(CLEFS)) {
        const trad = ttFor(l, de);
        expect(vues.has(trad), `${l} : ${nom} rend la même phrase que ${vues.get(trad)}`).toBe(false);
        vues.set(trad, nom);
      }
    }
  });
});

// ------------------------------------------------------------
//  ② LE PIÈGE DU COMPTE QUI SUIT LA PHRASE.
//  Chez L01, `Name geändert — Planung und Einträge wurden mitgeführt` est
//  suivi d'un ` (${nombre})` dans un gabarit. Une traduction qui finit par
//  un point donne « Nom modifié… reportées. (7) » — la ponctuation tombe
//  avant son complément. L'allemand, lui, n'en porte pas : c'est le signe
//  qu'il fallait lire.
// ------------------------------------------------------------
describe("② la phrase suivie d'un compte ne se termine pas par un point", () => {
  it("⭐ aucune des six langues ne ferme la phrase que L01 complète par un nombre", () => {
    for (const l of [...LANGUES, "de"]) {
      const trad = ttFor(l, CLEFS.NAME_MITGEFUEHRT);
      expect(/[.!?]$/.test(trad), `${l} : « ${trad} » ferme une phrase que L01 fait suivre de « (7) »`).toBe(false);
    }
  });

  it("sa voisine, elle, est une phrase entière et se termine bien", () => {
    //  `NAME_GETEILT` n'est suivie de rien : elle DOIT se terminer.
    for (const l of [...LANGUES, "de"]) {
      expect(/[.]$/.test(ttFor(l, CLEFS.NAME_GETEILT)), l).toBe(true);
    }
  });
});

// ------------------------------------------------------------
//  ③ LA JUMELLE ORPHELINE DE `VERDIENST`.
//  Le dictionnaire portait déjà « … (Stammdaten). Brutto-Schätzung ohne
//  Zuschläge/Abzüge. » L01 a changé l'allemand parce que le calcul AJOUTE
//  désormais les majorations ; l'ancienne clef devient orpheline et la
//  nouvelle doit dire le contraire d'elle sur ce point précis. Deux textes
//  presque identiques dont un seul est juste : c'est exactement là qu'une
//  traduction recopiée se trompe.
// ------------------------------------------------------------
describe("③ la nouvelle phrase de Verdienst dit bien le contraire de son ancienne jumelle", () => {
  const ANCIENNE = "Verdienst = Netto-Stunden × Stundenlohn je Funktion (Stammdaten). Brutto-Schätzung ohne Zuschläge/Abzüge.";

  it("⭐ les deux textes ne rendent jamais la même phrase", () => {
    for (const l of LANGUES) {
      expect(ttFor(l, CLEFS.VERDIENST), `${l} : la neuve et l'ancienne se confondent`)
        .not.toBe(ttFor(l, ANCIENNE));
    }
  });

  it("la neuve compte les majorations DEDANS, et ne retire plus qu'elles des déductions", () => {
    const DEDANS = { fr: "+ majorations", en: "+ surcharges", tr: "+ ek ücretler", pl: "+ dodatki", ro: "+ sporuri" };
    const SANS = { fr: "sans déductions", en: "without deductions", tr: "Kesintiler hariç", pl: "bez potrąceń", ro: "fără deduceri" };
    for (const l of LANGUES) {
      const trad = ttFor(l, CLEFS.VERDIENST);
      expect(trad, `${l} : les majorations ne sont pas comptées dedans`).toContain(DEDANS[l]);
      expect(trad, `${l} : les déductions ne sont pas nommées seules`).toContain(SANS[l]);
    }
  });
});

// ------------------------------------------------------------
//  ④ CE QUE CHAQUE MESSAGE DOIT DIRE.
//  Une traduction peut être « non allemande » et pourtant ne pas porter le
//  fait qui compte. Chaque ligne ci-dessous nomme CE QUE L'HOMME DOIT
//  APPRENDRE du message, dans sa langue.
// ------------------------------------------------------------
describe("④ chaque message porte le fait pour lequel il existe", () => {
  it("la démo annonce qu'elle écrase TOUT — en majuscules, comme l'allemand", () => {
    const TOUT = { fr: "TOUTES", en: "ALL", tr: "TÜM", pl: "WSZYSTKIE", ro: "TOATE" };
    for (const l of LANGUES) {
      expect(ttFor(l, CLEFS.DEMO_ALLES), `${l} : « toutes les semaines » n'est pas crié`).toContain(TOUT[l]);
    }
  });

  it("le nom partagé annonce que les confirmations ne suivent PAS — en majuscules", () => {
    const PAS = { fr: "PAS", en: "NOT", tr: "TAŞINMAZ", pl: "NIE", ro: "NU" };
    for (const l of LANGUES) {
      expect(ttFor(l, CLEFS.NAME_GETEILT), `${l} : la négation n'est pas appuyée`).toContain(PAS[l]);
    }
  });

  it("le message trop vieux promet que le texte tapé reste — sinon l'homme croit l'avoir perdu", () => {
    const RESTE = { fr: "reste en place", en: "text stays", tr: "gibi kalır", pl: "tekst pozostaje", ro: "rămâne" };
    for (const l of LANGUES) {
      expect(ttFor(l, CLEFS.ZU_ALT), `${l} : rien ne dit que le texte est conservé`).toContain(RESTE[l]);
    }
  });

  it("les deux refus de données de base nomment la conséquence, pas seulement la cause", () => {
    const LOHN = { fr: "salaire", en: "wages", tr: "ücret", pl: "płacy", ro: "salariul" };
    const URLAUB = { fr: "congé", en: "leave", tr: "izin", pl: "urlop", ro: "concediul" };
    for (const l of LANGUES) {
      expect(ttFor(l, CLEFS.KEIN_STAMM_LOHN), `${l} : le salaire n'est pas nommé`).toContain(LOHN[l]);
      expect(ttFor(l, CLEFS.KEIN_STAMM_URLAUB), `${l} : le congé n'est pas nommé`).toContain(URLAUB[l]);
    }
  });
});
