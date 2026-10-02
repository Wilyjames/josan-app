// ============================================================
//  LOT I · 02.10.2026 — LES VEILLES ET LES RELANCES, AUX DEUX ÉTAGES.
//
//  Concept v4 §5.4 : « Il veille. "Sag mir, wenn der LN von Hanau da ist." Il
//  surveille et vient chercher la personne par la cloche. » §5.5 : « Il
//  relance. Un travail préparé et pas confirmé depuis un jour revient dans le
//  briefing. »
//
//  UNIT (①) : chaque règle seule — la clé d'une veille, les trois états, les
//  refus et leurs motifs, le tour qui ne conclut rien de ce qu'il n'a pas lu,
//  la cloche déterministe, le délai de la relance.
//
//  KETTE (②) : le cycle entier sur un stockage d'appareil, du jour où la
//  personne pose la veille au jour où elle se réalise — y compris les trois
//  passages qui ne doivent RIEN faire. C'est la jointure, et c'est elle qui
//  manque d'habitude : deux morceaux verts et le milieu muet.
//
//  CE QU'IL NE PROUVE PAS : il n'y a ni écran, ni cloche réelle, ni magasin de
//  la maison. Cette couche est PURE, et la cloche part par la porte de l'hôte.
//  Un banc n'est pas un navigateur.
//
//  Aucune donnée personnelle : noms inventés (« … Muster »), chantier
//  « Musterstadt ».
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import {
  WACHEN_KEY, WACHE_STAND, WACHE_STAENDE, WACHE_REFUS, WACHE_SATZ,
  WACHE_GLOCKE_PRAEFIX, WACHE_ZIEL, RELANCE_FRIST_STUNDEN, RELANCE_STUFEN,
  wachenLesen, wacheNeu, wacheMerken, wacheSetzen, wacheSchluessel,
  wachenPruefen, glockenFuerWachen, wachenGemeldet, relancen, marken,
} from "../veille.js";

/** Le stockage de l'appareil, injecté. Il sait aussi REFUSER, parce qu'un
 *  navigateur en navigation privée refuse, et que « refusé » n'est pas
 *  « vide ». */
function speicherDoppel({ roh = "", kaputt = false, schreibtNicht = false } = {}) {
  let inhalt = roh;
  return {
    getItem(k) {
      if (kaputt) throw new Error("Zugriff verweigert");
      return k === WACHEN_KEY ? inhalt : null;
    },
    setItem(k, v) {
      if (schreibtNicht) throw new Error("Speicher voll");
      if (k === WACHEN_KEY) inhalt = v;
    },
    _inhalt: () => inhalt,
  };
}

const JETZT = "2026-10-02T08:00:00.000Z";
const wache = (o = {}) => wacheNeu({
  text: "Sag mir, wenn der LN von Musterstadt da ist",
  art: "ln_da", ziel: { baustelle: "Musterstadt", kw: "KW40" },
  sprache: "de", jetzt: JETZT, ...o });

let speicher;
beforeEach(() => { speicher = speicherDoppel(); });

// ------------------------------------------------------------
//  ① UNIT
// ------------------------------------------------------------
describe("① Une veille dit ce qu'elle surveille, depuis quand, et ce qu'elle a vu", () => {
  it("elle garde le texte de la personne MOT POUR MOT", () => {
    const w = wache();
    expect(w.text).toBe("Sag mir, wenn der LN von Musterstadt da ist");
    expect(w.art).toBe("ln_da");
    expect(w.seit).toBe(JETZT);
  });

  it("« pas encore regardée » n'est pas « rien vu »", () => {
    const w = wache();
    expect(w.geprueft, "null, pas une date d'aujourd'hui").toBe(null);
    expect(w.gesehen).toBe(null);
    expect(w.stand).toBe(WACHE_STAND.OFFEN);
    expect(w.gemeldet).toBe(false);
  });

  it("sans objet surveillé, il n'y a pas de veille", () => {
    expect(wacheNeu({ text: "irgendwas" })).toBe(null);
    expect(wacheNeu({})).toBe(null);
  });

  it("l'identité est CE QU'ELLE SURVEILLE, pas l'heure où on l'a posée", () => {
    const a = wache({ jetzt: "2026-10-01T06:00:00.000Z" });
    const b = wache({ jetzt: "2026-10-02T19:00:00.000Z" });
    expect(wacheSchluessel(a)).toBe(wacheSchluessel(b));
    // …et deux objets différents ne se confondent pas.
    const c = wache({ ziel: { baustelle: "Andere Musterstadt", kw: "KW40" } });
    expect(wacheSchluessel(c)).not.toBe(wacheSchluessel(a));
  });

  it("les trois états, et aucun autre", () => {
    expect(WACHE_STAENDE).toEqual(["offen", "eingetreten", "zurueckgezogen"]);
  });
});

describe("① Le stockage : trois états de lecture", () => {
  it("il ne répond pas : `null`, jamais une liste vide", () => {
    expect(wachenLesen(speicherDoppel({ kaputt: true }))).toBe(null);
    expect(wachenLesen(null)).toBe(null);
    expect(wachenLesen({})).toBe(null);
  });

  it("il répond du vide : `[]`", () => {
    expect(wachenLesen(speicherDoppel({ roh: "" }))).toEqual([]);
  });

  it("il répond autre chose qu'une liste : `null`, pas `[]`", () => {
    expect(wachenLesen(speicherDoppel({ roh: '{"nicht":"liste"}' }))).toBe(null);
    expect(wachenLesen(speicherDoppel({ roh: "pas du json" }))).toBe(null);
  });

  it("ON N'ÉCRASE PAS CE QU'ON N'A PAS LU", () => {
    const k = speicherDoppel({ kaputt: true });
    expect(wacheMerken(k, wache())).toBe(null);
  });
});

describe("① Le tour ne conclut rien de ce qu'il n'a pas lu", () => {
  it("source non lue : la veille reste ouverte ET le tour la NOMME", () => {
    const w = wache();
    const r = wachenPruefen({ wachen: [w], beobachtungen: { ln_da: { gelesen: false } },
      jetzt: JETZT });
    expect(r.eingetreten).toEqual([]);
    expect(r.nichtGelesen).toHaveLength(1);
    expect(r.offen).toEqual([]);
    expect(r.bericht).toEqual({ eingetreten: 0, offen: 0, nichtGelesen: 1 });
  });

  it("aucune observation du tout : pareil, et ce n'est pas « rien n'est arrivé »", () => {
    const r = wachenPruefen({ wachen: [wache()], beobachtungen: null, jetzt: JETZT });
    expect(r.nichtGelesen).toHaveLength(1);
    expect(r.eingetreten).toEqual([]);
  });

  it("lu et rien vu : la veille attend, et le tour le dit autrement", () => {
    const r = wachenPruefen({ wachen: [wache()],
      beobachtungen: { ln_da: { gelesen: true, getroffen: false } }, jetzt: JETZT });
    expect(r.offen).toHaveLength(1);
    expect(r.nichtGelesen).toEqual([]);
  });

  it("lu et vu : elle est entrée, AVEC ce qu'elle a vu", () => {
    const r = wachenPruefen({ wachen: [wache()],
      beobachtungen: { ln_da: { gelesen: true, getroffen: true,
        text: "LN KW40 Musterstadt eingegangen" } }, jetzt: JETZT });
    expect(r.eingetreten).toHaveLength(1);
    expect(r.eingetreten[0].gesehen).toBe("LN KW40 Musterstadt eingegangen");
    expect(r.eingetreten[0].am).toBe(JETZT);
  });

  it("LES VEILLES NON LUES NE SE DISENT PAS « AUCUNE VEILLE »", () => {
    const r = wachenPruefen({ wachen: null, jetzt: JETZT });
    expect(r.gelesen).toBe(false);
    expect(r.bericht).toEqual({ eingetreten: 0, offen: 0, nichtGelesen: 0 });
  });

  it("une veille déjà close ne repasse pas au tour", () => {
    const close = { ...wache(), stand: WACHE_STAND.EINGETRETEN };
    const r = wachenPruefen({ wachen: [close],
      beobachtungen: { ln_da: { gelesen: true, getroffen: true, text: "x" } }, jetzt: JETZT });
    expect(r.eingetreten).toEqual([]);
    expect(r.offen).toEqual([]);
  });
});

describe("① Les refus portent leur motif", () => {
  it("un état inconnu, et « offen » par cette porte, sont refusés", () => {
    wacheMerken(speicher, wache());
    const id = wachenLesen(speicher)[0].id;
    expect(wacheSetzen(speicher, id, "erledigt").refus).toBe(WACHE_REFUS.UNBEKANNTER_STAND);
    expect(wacheSetzen(speicher, id, WACHE_STAND.OFFEN).refus)
      .toBe(WACHE_REFUS.UNBEKANNTER_STAND);
  });

  it("un retrait SANS motif est refusé", () => {
    wacheMerken(speicher, wache());
    const id = wachenLesen(speicher)[0].id;
    const r = wacheSetzen(speicher, id, WACHE_STAND.ZURUECKGEZOGEN);
    expect(r.liste).toBe(null);
    expect(r.refus).toBe(WACHE_REFUS.GRUND_FEHLT);
  });

  it("une veille déjà close ne se re-range pas", () => {
    wacheMerken(speicher, wache());
    const id = wachenLesen(speicher)[0].id;
    wacheSetzen(speicher, id, WACHE_STAND.EINGETRETEN, { gesehen: "da", jetzt: JETZT });
    expect(wacheSetzen(speicher, id, WACHE_STAND.ZURUECKGEZOGEN, { grund: "egal" }).refus)
      .toBe(WACHE_REFUS.SCHON_ERLEDIGT);
  });

  it("une veille inconnue se dit inconnue", () => {
    wacheMerken(speicher, wache());
    expect(wacheSetzen(speicher, "gibt-es-nicht", WACHE_STAND.EINGETRETEN).refus)
      .toBe(WACHE_REFUS.UNBEKANNT);
  });
});

describe("① La cloche sonne UNE fois, et son identifiant ne bouge pas", () => {
  it("un identifiant déterministe : le même fait ne sonne pas deux fois", () => {
    const w = { ...wache(), gesehen: "LN da", am: JETZT };
    const a = glockenFuerWachen([w], { an: "dispo:ln" });
    const b = glockenFuerWachen([w], { an: "dispo:ln" });
    expect(a[0].id).toBe(b[0].id);
    expect(a[0].id.startsWith(WACHE_GLOCKE_PRAEFIX)).toBe(true);
  });

  it("une veille DÉJÀ annoncée n'en redemande pas", () => {
    const w = { ...wache(), gesehen: "LN da", am: JETZT, gemeldet: true };
    expect(glockenFuerWachen([w], { an: "dispo:ln" })).toEqual([]);
  });

  it("la cloche porte les mots de la personne et ce qui a été vu", () => {
    const w = { ...wache(), gesehen: "LN KW40 eingegangen", am: JETZT };
    const [g] = glockenFuerWachen([w], { an: "dispo:ln" });
    expect(g.text).toContain("Sag mir, wenn der LN von Musterstadt da ist");
    expect(g.text).toContain("LN KW40 eingegangen");
    expect(g.an).toBe("dispo:ln");
    expect(g.ziel).toEqual({ tab: "heute", bereich: "wachen", wache: w.id });
  });
});

describe("① La relance : un jour, un travail préparé, et rien d'autre", () => {
  const auftrag = (o = {}) => ({ id: "a1", titel: "LN der KW 40 vorbereiten",
    stufe: "vorbereiten", stand: "offen", person: "Anna Muster",
    zeit: "2026-10-01T06:00:00.000Z", geaendert: "2026-10-01T06:00:00.000Z", ...o });

  it("liste non lue : `null`, et surtout pas « rien à relancer »", () => {
    const r = relancen({ auftraege: null, jetzt: JETZT });
    expect(r.gelesen).toBe(false);
    expect(r.liste).toBe(null);
    expect(r.liste).not.toEqual([]);
  });

  it("lue et vide : `[]`, et c'est une réponse", () => {
    const r = relancen({ auftraege: [], jetzt: JETZT });
    expect(r.gelesen).toBe(true);
    expect(r.liste).toEqual([]);
  });

  it("préparé, ouvert, et plus vieux qu'un jour : il revient", () => {
    const r = relancen({ auftraege: [auftrag()], jetzt: JETZT });
    expect(r.liste).toHaveLength(1);
    expect(r.liste[0].titel).toBe("LN der KW 40 vorbereiten");
    expect(r.liste[0].stunden).toBe(26);
  });

  it("plus récent que le délai : il attend encore, il ne relance pas", () => {
    const r = relancen({ auftraege: [auftrag({ geaendert: "2026-10-02T06:00:00.000Z" })],
      jetzt: JETZT });
    expect(r.liste).toEqual([]);
  });

  it("déjà soldé, quel que soit son état, il ne relance pas", () => {
    for (const stand of ["erledigt", "verworfen", "gescheitert"]) {
      const r = relancen({ auftraege: [auftrag({ stand })], jetzt: JETZT });
      expect(r.liste, stand).toEqual([]);
    }
  });

  it("montré ou déjà exécuté : ce n'est pas une relance", () => {
    for (const stufe of ["zeigen", "ausfuehren"]) {
      const r = relancen({ auftraege: [auftrag({ stufe })], jetzt: JETZT });
      expect(r.liste, stufe).toEqual([]);
    }
    expect(RELANCE_STUFEN).toEqual(["vorbereiten"]);
  });

  it("UNE DATE ILLISIBLE NE DEVIENT PAS « IL Y A LONGTEMPS »", () => {
    const r = relancen({ auftraege: [auftrag({ geaendert: "n'importe quoi", zeit: "" })],
      jetzt: JETZT });
    expect(r.liste, "une attente non mesurée ne s'invente pas").toEqual([]);
  });

  it("`geaendert` l'emporte sur `zeit` : un travail qu'on vient de toucher attend moins", () => {
    const r = relancen({ auftraege: [auftrag({ zeit: "2026-09-20T06:00:00.000Z",
      geaendert: "2026-10-02T07:00:00.000Z" })], jetzt: JETZT });
    expect(r.liste).toEqual([]);
  });

  it("le plus vieux d'abord, et le délai est celui du concept", () => {
    const r = relancen({ auftraege: [
      auftrag({ id: "jeune", geaendert: "2026-10-01T07:00:00.000Z" }),
      auftrag({ id: "vieux", geaendert: "2026-09-28T07:00:00.000Z" }),
    ], jetzt: JETZT });
    expect(r.liste.map((x) => x.id)).toEqual(["vieux", "jeune"]);
    expect(RELANCE_FRIST_STUNDEN).toBe(24);
  });
});

describe("① Les phrases gardent leurs marques", () => {
  it("une phrase qui porte un nombre ou un nom n'est pas une clé", () => {
    expect(marken(WACHE_SATZ.relance_offen)).toEqual(["{stunden}", "{titel}"]);
    expect(marken(WACHE_SATZ.wache_eingetreten)).toEqual(["{gesehen}", "{was}"]);
  });

  it("chaque gabarit est une phrase allemande, pas un code", () => {
    for (const [k, s] of Object.entries(WACHE_SATZ)) {
      expect(s, k).toMatch(/[a-zäöüß]/i);
      expect(s.trim().endsWith("."), k).toBe(true);
    }
  });

  it("les deux silences ont chacun leur phrase", () => {
    // « aucune veille » et « je n'ai pas pu lire » ne se disent pas pareil.
    expect(WACHE_SATZ.wache_keine).not.toBe(WACHE_SATZ.wache_nicht_gelesen_alle);
    expect(WACHE_SATZ.relance_keine).not.toBe(WACHE_SATZ.relance_nicht_gelesen);
  });
});

// ------------------------------------------------------------
//  ② KETTE — le cycle entier, sur un stockage d'appareil.
// ------------------------------------------------------------
describe("② Le cycle d'une veille, du jour où on la pose au jour où elle entre", () => {
  it("elle se pose, elle tient, elle entre, elle sonne une fois, et elle reste", () => {
    // ① La personne la pose.
    expect(wacheMerken(speicher, wache())).toHaveLength(1);
    const id = wachenLesen(speicher)[0].id;

    // ② Un tour qui ne peut pas lire la source : rien ne bouge, et il le dit.
    const t1 = wachenPruefen({ wachen: wachenLesen(speicher),
      beobachtungen: { ln_da: { gelesen: false } }, jetzt: JETZT });
    expect(t1.eingetreten).toEqual([]);
    expect(t1.nichtGelesen).toHaveLength(1);
    expect(wachenLesen(speicher)[0].stand).toBe(WACHE_STAND.OFFEN);

    // ③ Un tour qui lit et ne voit rien : elle attend toujours.
    const t2 = wachenPruefen({ wachen: wachenLesen(speicher),
      beobachtungen: { ln_da: { gelesen: true, getroffen: false } }, jetzt: JETZT });
    expect(t2.offen).toHaveLength(1);
    expect(wachenLesen(speicher)[0].stand).toBe(WACHE_STAND.OFFEN);

    // ④ Le fait arrive.
    const t3 = wachenPruefen({ wachen: wachenLesen(speicher),
      beobachtungen: { ln_da: { gelesen: true, getroffen: true,
        text: "LN KW40 Musterstadt eingegangen" } }, jetzt: JETZT });
    expect(t3.eingetreten).toHaveLength(1);

    // ⑤ La cloche part — par l'hôte ; ici on la fabrique et on la marque.
    const glocken = glockenFuerWachen(t3.eingetreten, { an: "dispo:ln" });
    expect(glocken).toHaveLength(1);
    wacheSetzen(speicher, id, WACHE_STAND.EINGETRETEN,
      { gesehen: t3.eingetreten[0].gesehen, jetzt: JETZT });
    wachenGemeldet(speicher, [id]);

    // ⑥ Elle N'A PAS DISPARU : elle est rangée, avec ce qu'elle a vu.
    const apres = wachenLesen(speicher);
    expect(apres).toHaveLength(1);
    expect(apres[0].stand).toBe(WACHE_STAND.EINGETRETEN);
    expect(apres[0].gesehen).toBe("LN KW40 Musterstadt eingegangen");
    expect(apres[0].am).toBe(JETZT);
    expect(apres[0].gemeldet).toBe(true);

    // ⑦ ET ELLE NE SONNE PAS DEUX FOIS.
    const t4 = wachenPruefen({ wachen: wachenLesen(speicher),
      beobachtungen: { ln_da: { gelesen: true, getroffen: true, text: "nochmal" } },
      jetzt: JETZT });
    expect(t4.eingetreten, "une veille rangée ne repasse pas").toEqual([]);
    expect(glockenFuerWachen(apres, { an: "dispo:ln" })).toEqual([]);
  });

  it("DEUX FOIS LA MÊME DEMANDE ne fait pas deux veilles", () => {
    wacheMerken(speicher, wache());
    wacheMerken(speicher, wache({ jetzt: "2026-10-02T09:00:00.000Z" }));
    const l = wachenLesen(speicher);
    expect(l).toHaveLength(1);
    expect(l[0].seit, "la première tient, on ne réécrit pas son histoire").toBe(JETZT);
  });

  it("une veille CLOSE se repose, et la neuve est ouverte", () => {
    wacheMerken(speicher, wache());
    const id = wachenLesen(speicher)[0].id;
    wacheSetzen(speicher, id, WACHE_STAND.ZURUECKGEZOGEN,
      { grund: "Ich brauche es nicht mehr", jetzt: JETZT });
    expect(wachenLesen(speicher)[0].stand).toBe(WACHE_STAND.ZURUECKGEZOGEN);
    wacheMerken(speicher, wache({ jetzt: "2026-10-03T06:00:00.000Z" }));
    const l = wachenLesen(speicher);
    expect(l).toHaveLength(1);
    expect(l[0].stand).toBe(WACHE_STAND.OFFEN);
    expect(l[0].seit).toBe("2026-10-03T06:00:00.000Z");
  });

  it("le retrait garde son MOTIF, et la veille reste lisible", () => {
    wacheMerken(speicher, wache());
    const id = wachenLesen(speicher)[0].id;
    wacheSetzen(speicher, id, WACHE_STAND.ZURUECKGEZOGEN,
      { grund: "Der Kunde hat abgesagt", jetzt: JETZT });
    const w = wachenLesen(speicher)[0];
    expect(w.grund).toBe("Der Kunde hat abgesagt");
    expect(w.text, "ce qu'elle surveillait reste écrit").toBeTruthy();
  });

  it("UN STOCKAGE QUI N'ÉCRIT PAS ne fait pas croire que c'est écrit", () => {
    const muet = speicherDoppel({ schreibtNicht: true });
    expect(wacheMerken(muet, wache())).toBe(null);
  });

  it("deux veilles sur deux objets vivent côte à côte", () => {
    wacheMerken(speicher, wache());
    wacheMerken(speicher, wache({ art: "tankbeleg_da",
      text: "Sag mir, wenn der Tankbeleg da ist", ziel: { person: "Berta Muster" } }));
    const l = wachenLesen(speicher);
    expect(l).toHaveLength(2);
    const r = wachenPruefen({ wachen: l,
      beobachtungen: { ln_da: { gelesen: true, getroffen: true, text: "LN da" },
        tankbeleg_da: { gelesen: false } }, jetzt: JETZT });
    expect(r.eingetreten).toHaveLength(1);
    expect(r.nichtGelesen).toHaveLength(1);
    expect(r.eingetreten[0].art).toBe("ln_da");
  });
});

// ------------------------------------------------------------
//  ③ LES CINQ LANGUES, ET LES MARQUES QUI SURVIVENT À LA TRADUCTION.
//
//  Règle ③ de `formulierung.js` : la traduction se fait sur le GABARIT NU,
//  les valeurs se posent après. Si une langue perdait `{stunden}`, la phrase
//  retomberait en allemand dès qu'un nombre change — le défaut que la maison
//  connaît sous « une phrase qui porte un nombre n'est pas une clé ».
// ------------------------------------------------------------
describe("③ Chaque phrase vit dans les cinq langues, avec ses marques", () => {
  const LANGUES = ["fr", "en", "tr", "pl", "ro"];
  let auto;
  beforeEach(async () => { auto = auto || (await import("../../../i18n.auto.js")).default; });

  it("aucune phrase ne manque dans aucune langue", async () => {
    auto = (await import("../../../i18n.auto.js")).default;
    const manquants = [];
    for (const lg of LANGUES)
      for (const [k, s] of Object.entries(WACHE_SATZ))
        if (!auto[lg] || auto[lg][s] === undefined) manquants.push(`${lg}: ${k}`);
    expect(manquants).toEqual([]);
  });

  it("et chaque traduction garde EXACTEMENT les marques du gabarit", async () => {
    auto = (await import("../../../i18n.auto.js")).default;
    for (const lg of LANGUES)
      for (const s of Object.values(WACHE_SATZ)) {
        const trad = auto[lg][s];
        expect(marken(trad), `${lg}: ${s}`).toEqual(marken(s));
      }
  });

  it("le titre de la cloche aussi — c'est lui qu'on lit sur le téléphone", async () => {
    auto = (await import("../../../i18n.auto.js")).default;
    const w = { ...wache(), gesehen: "LN da", am: JETZT };
    const [g] = glockenFuerWachen([w], { an: "dispo:ln" });
    for (const lg of LANGUES) expect(auto[lg][g.titel], lg).toBeTruthy();
  });
});

// ------------------------------------------------------------
//  ④ OÙ LA CLOCHE MÈNE — et les deux mondes de la maison.
//
//  Né d'un rouge de la chaîne du 02.10 : j'avais écrit un onglet « assistent »
//  qui n'existe pas, et le bouton « Öffnen » aurait ouvert un écran blanc.
//  Les deux cibles existent, dans deux espaces de noms que le banc
//  `interaktion.notif-ziele-existent` distingue expressément ; cette couche
//  pure ne sait pas lequel vaut, l'hôte le sait.
// ------------------------------------------------------------
describe("④ La cloche mène où l'hôte dit, jamais où j'ai deviné", () => {
  const entre = () => ({ ...wache(), gesehen: "LN da", am: JETZT });

  it("sans cible donnée, elle mène à l'onglet du Mitarbeiter", () => {
    const [g] = glockenFuerWachen([entre()], { an: "dispo:ln" });
    expect(g.ziel.tab).toBe("heute");
    expect(g.ziel.bereich).toBe("wachen");
  });

  it("l'hôte peut l'envoyer dans le monde de la DISPOSITION", () => {
    const [g] = glockenFuerWachen([entre()],
      { an: "dispo:ln", ziel: WACHE_ZIEL.DISPOSITION });
    expect(g.ziel.view).toBe("assistent");
    expect(g.ziel.tab, "les deux mondes ne se mélangent pas").toBe(undefined);
  });

  it("et la veille reste nommée dans la cible, quel que soit le monde", () => {
    for (const z of [WACHE_ZIEL.MITARBEITER, WACHE_ZIEL.DISPOSITION]) {
      const [g] = glockenFuerWachen([entre()], { an: "x", ziel: z });
      expect(g.ziel.wache).toBeTruthy();
    }
  });

  it("LES DEUX CIBLES NE SONT PAS LE MÊME MOT, et aucune n'est inventée", () => {
    // Le banc de la maison juge leur existence sur App.jsx ; ici on tient
    // seulement qu'elles sont distinctes et qu'elles ne se mélangent pas.
    expect(WACHE_ZIEL.MITARBEITER.tab).toBeTruthy();
    expect(WACHE_ZIEL.DISPOSITION.view).toBeTruthy();
    expect(WACHE_ZIEL.MITARBEITER.view).toBe(undefined);
    expect(WACHE_ZIEL.DISPOSITION.tab).toBe(undefined);
  });
});
