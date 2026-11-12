// ============================================================
//  05.09.2026 · DÉCISION 25 DE LE PROPRIÉTAIRE — « Semaine courante absente du plan
//  (S99/S100) : CRÉER LA SEMAINE COURANTE ET Y SAUTER. » (reco suivie)
//  docs/AUTOPILOT/V10/ENTSCHEIDUNGEN-26-2026-09-05.md, ligne 25.
//
//  D'OÙ VIENT LA QUESTION. Deux mesureurs, deux nuits de suite, ont rendu
//  le même constat sans savoir le nommer (S99 puis S100,
//  docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05/100.fix.json) : un Kasten
//  semé avec « ＋ Baustelle » — P-BST-HANAU-NORD, puis P-BST-KASSEL-OST —
//  était confirmé présent juste après le geste, et INTROUVABLE à la
//  relecture sur la semaine par défaut du Wochenplan. Le correcteur de S100
//  a lu la cause dans le code et l'a rendue à le propriétaire, chiffres compris :
//
//    « App.jsx:509 (wi = 0) · App.jsx:782 (if (t >= 0) setWi(t) — sinon
//      reste 0) · woche.js:538 (−1 quand aujourd'hui n'est dans aucune
//      semaine chargée) · ladeplan.js:29 (fenêtre −240/+420 jours).
//      Folge im Betrieb: wer « Baustelle » drueckt, legt sie in eine u.U.
//      Monate alte Woche. »
//
//  C'est aussi la lecture rendue en S53 : « bouton ＋ Baustelle cliqué,
//  aucune Baustelle apparue ensuite ». Rien n'était perdu — tout tombait
//  dans la semaine la plus ANCIENNE de la fenêtre de chargement.
//
//  CE QUE LA DÉCISION 25 TRANCHE, et ce qu'elle ne dit pas. Elle dit de
//  créer la semaine courante et d'y sauter. Elle ne dit pas de remplir une
//  base vierge au premier démarrage venu : la doctrine n°105 (« la
//  Disposition commence DANS l'app ») donne cet écran-là à un geste humain
//  (`leerStarten`, avec sa phrase). Les deux bords sont donc mesurés ici.
//
//  Ce banc mesure la RÈGLE (`lib/ladeplan.js`), pas l'écran : la fonction
//  ne fabrique que la décision et l'objet, l'écriture reste à l'appelant.
// ============================================================
import { describe, it, expect } from "vitest";
import { laufendeWocheFehlt, indexMitWoche, montagVon, ordneNachIndex, tagEnde } from "../ladeplan.js";
import { weekIndexForDate } from "../woche.js";
import { weekTagFor } from "../dates.js";

/** Mercredi 09.09.2026, midi — le jour du terrain de S99/S100. */
const HEUTE = new Date(2026, 8, 9, 12, 0, 0);
const woche = (jahr, monat, tag) => {
  const m = new Date(jahr, monat - 1, tag); m.setHours(0, 0, 0, 0);
  return { tag: weekTagFor(m), monday: m.toISOString(), blocks: [] };
};
// La fenêtre telle que le mesureur l'a trouvée : des semaines anciennes,
// aucune qui contienne aujourd'hui.
const NUR_ALTE = [woche(2026, 3, 2), woche(2026, 3, 9), woche(2026, 4, 6)];

describe("Décision 25 · la semaine courante manquante est créée", () => {
  it("① LE DÉFAUT MESURÉ : sans elle, le plan ouvre la semaine la PLUS ANCIENNE", () => {
    // C'est l'état d'avant, reconstruit avec l'autorité réelle : −1, donc
    // `wi` reste 0, donc la première de la liste — le 02.03.2026.
    expect(weekIndexForDate({ weeks: NUR_ALTE }, HEUTE)).toBe(-1);
    expect(NUR_ALTE[0].tag, "six mois en arrière, sans un mot").toBe("02.03-08.03.26");
  });

  it("② la règle rend la semaine du jour, vide, à la forme d'`addWeek`", () => {
    const neu = laufendeWocheFehlt(NUR_ALTE, HEUTE, NUR_ALTE.map((w) => w.tag));
    expect(neu, "elle manque : on la crée").toBeTruthy();
    expect(neu.tag, "07.09 → 13.09.2026, la semaine ISO du mercredi").toBe("07.09-13.09.26");
    expect(neu.blocks, "vide : le Kasten viendra du geste humain").toEqual([]);
    expect(new Date(neu.monday).getDay(), "lundi").toBe(1);
  });

  it("③ …et l'écran s'ouvre DESSUS : après insertion, l'index du jour la désigne", () => {
    const neu = laufendeWocheFehlt(NUR_ALTE, HEUTE, []);
    const alle = [...NUR_ALTE, neu].sort((a, b) => String(a.monday).localeCompare(String(b.monday)));
    const i = weekIndexForDate({ weeks: alle }, HEUTE);
    expect(i, "plus jamais −1").toBeGreaterThanOrEqual(0);
    expect(alle[i].tag).toBe(neu.tag);
  });

  it("④ BORD — la semaine courante EXISTE : on ne fabrique rien", () => {
    const avec = [...NUR_ALTE, woche(2026, 9, 7)];
    expect(laufendeWocheFehlt(avec, HEUTE, avec.map((w) => w.tag))).toBeNull();
    // Le dimanche de cette semaine compte encore pour elle (bornes de
    // `weekIndexForDate` : lundi 00:00 inclus → +7 jours exclus).
    expect(laufendeWocheFehlt(avec, new Date(2026, 8, 13, 23, 0, 0))).toBeNull();
  });

  it("⑤ BORD — monde ENTIÈREMENT vide : `leerStarten` garde la main (n°105)", () => {
    expect(laufendeWocheFehlt([], HEUTE, [])).toBeNull();
    expect(laufendeWocheFehlt(null, HEUTE, [])).toBeNull();
  });

  it("⑥ BORD — elle existe HORS de la fenêtre de chargement : on ne l'écrase pas", () => {
    // Le cas est réel : `wochenFenster` ne charge que −240/+420 jours ; une
    // semaine courante rangée ailleurs (index complet) ne doit pas recevoir
    // une jumelle VIDE qui écraserait son Kasten.
    const idx = [...NUR_ALTE.map((w) => w.tag), "07.09-13.09.26"];
    expect(laufendeWocheFehlt(NUR_ALTE, HEUTE, idx)).toBeNull();
  });

  it("⑦ le tag entre à SA PLACE dans l'index — pas à la fin", () => {
    const idx = NUR_ALTE.map((w) => w.tag);
    const neu = laufendeWocheFehlt(NUR_ALTE, HEUTE, idx);
    const nachher = indexMitWoche(idx, neu.tag);
    expect(nachher, "chronologique : la vague d'hydratation range PAR l'index")
      .toEqual(["02.03-08.03.26", "09.03-15.03.26", "06.04-12.04.26", "07.09-13.09.26"]);
    // Et si elle tombait AVANT une archive, elle s'y glisserait aussi.
    expect(indexMitWoche(["06.04-12.04.26"], "02.03-08.03.26"))
      .toEqual(["02.03-08.03.26", "06.04-12.04.26"]);
    // Idempotent : un second démarrage ne double pas la ligne.
    expect(indexMitWoche(nachher, neu.tag)).toEqual(nachher);
  });

  it("⑧ signature d'échec : la semaine neuve SURVIT à la vague d'hydratation", () => {
    // `ordneNachIndex` MAPPE depuis l'index : une semaine absente de
    // `plan:index` disparaîtrait à la première vague — le Kasten posé
    // dessus avec elle. C'est exactement le défaut que S99/S100 décrivent,
    // déplacé d'un cran.
    const idx = NUR_ALTE.map((w) => w.tag);
    const neu = laufendeWocheFehlt(NUR_ALTE, HEUTE, idx);
    const alle = [...NUR_ALTE, neu];
    expect(ordneNachIndex(idx, alle).some((w) => w.tag === neu.tag),
      "sans l'index, elle s'évapore").toBe(false);
    expect(ordneNachIndex(indexMitWoche(idx, neu.tag), alle).some((w) => w.tag === neu.tag),
      "avec l'index, elle tient").toBe(true);
  });

  it("⑨ `montagVon` : le lundi ISO, y compris le dimanche (le piège de getDay)", () => {
    expect(montagVon(new Date(2026, 8, 13, 22, 0, 0)).getDay(), "dimanche 13.09 → lundi").toBe(1);
    expect(weekTagFor(montagVon(new Date(2026, 8, 13, 22, 0, 0)))).toBe("07.09-13.09.26");
    expect(weekTagFor(montagVon(new Date(2026, 8, 7, 0, 0, 0)))).toBe("07.09-13.09.26");
    expect(montagVon("pas une date")).toBeNull();
    // Et le tag rendu se relit par l'autorité de l'index.
    expect(tagEnde("07.09-13.09.26").getDate()).toBe(13);
  });
});
