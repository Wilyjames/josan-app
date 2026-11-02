// ============================================================
//  n°454 — « LA REPRISE DE CASCADE REPARTAIT À CHAQUE OUVERTURE DE PAGE ».
//
//  LE NUMÉRO, et pourquoi il a bougé deux fois. Le brouillon du vérificateur
//  disait n°451 : déjà pris (modules/verwaltung/__tests__/n451-eine-eigene-
//  funktion-kann-sperren). Il est passé à n°452 : pris AUSSI, au même moment,
//  par la famille des Wächter, puis par le banc de Dokumentation (en-tête du
//  Stundenzettel). Deux bancs sous un même numéro, dans une maison qui les cite
//  PAR leur numéro, c'est une confusion garantie. Celui-ci prend n°454, son
//  voisin Fuhrpark n°455, et les Wächter ont pris n°453 à l'intégration
//  (modules/notifications/__tests__/n453-die-mahnung-wurde-jeden-morgen-neu-
//  geboren).
//
//  CE QUI EST MESURÉ, et OÙ. En production, par lecture SQL du magasin
//  partagé le 24.09.2026 vers 10 h : `state:kaskade_journal` porte QUATRE
//  intentions OUVERTES (des Baustellen de test supprimées les 13 et 17.09,
//  cinq branches sur six faites, seule `tabellen` tombée), rejouées jusqu'à
//  46 FOIS ; `state:baustelle_delete_audit` porte 109 lignes dont 99 de
//  REJEU, soit 131 Ko. Sur le staging, où les cinq intentions sont pourtant
//  CLOSES, l'audit porte 308 lignes de rejeu (421 Ko). Le poste S1 de la
//  garde de chargement (src/lib/sentinelle.js l.78-110) constate les deux
//  clefs sous des profils qui n'ont RIEN supprimé — mitarbeiter, lohn,
//  teamleiter.
//
//  LA CHAÎNE, et pourquoi c'est bien une chaîne. `main.jsx` l.151-152 arme la
//  garde à l'évaluation du module ; le bandeau `OfflineLeiste` appelle
//  `baustelleKaskadenWiederaufnehmen()` DANS son effet de montage (l.126-141,
//  monté par `legacy/App.jsx`) et le rappelle à chaque retour du réseau ; la
//  reprise rejoue la cascade ; la branche `tabellen` tombe sur le refus du
//  serveur (42501 : `public.authorize('config.write')` lit le rôle de la
//  SESSION COURANTE via `jwt_rolle()`, pas le `p_drole` qu'on lui passe) ;
//  l'intention ne peut donc PAS se fermer (`absichtSchliessen` refuse tant
//  qu'une branche manque) — et la page suivante recommence. Ce banc joue
//  PLUSIEURS chargements de suite et mesure, à chacun, ce que le crochet
//  d'écriture du storage voit passer.
//
//  LE FAUX SERVEUR EST AUSSI AVARE QUE LE VRAI (leçon du n°447, banc
//  `n447-ein-supabase-konstrukteur-hat-kein-catch`) : `rpc` rend un THENABLE
//  NU — `then` et rien d'autre. Un faux plus généreux que le vrai a déjà coûté
//  une cascade entière.
//
//  CE QUE CE BANC NE FAIT PAS, et il faut le dire : il ne MONTE pas le
//  composant React (ni jsdom ni @testing-library dans ce dépôt, et la porte
//  entière est sous `if (modus() !== "team") return undefined;`). Le câblage
//  « la porte est appelée au chargement » est épinglé par lecture de source
//  (⑪), exactement comme le fait déjà le banc voisin S33 bord (2), ⑧ — un
//  banc n'est pas un navigateur.
// ============================================================
import { beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";

let RPC_RUFE = [];
/** Un thenable NU, comme `PostgrestFilterBuilder` : ni `catch`, ni `finally`. */
const konstrukteur = (wert) => ({
  then: (aufloesen) => { aufloesen(wert); return Promise.resolve(wert); },
});
vi.mock("../../supabase.js", () => ({
  supabase: {
    rpc: (nom) => {
      RPC_RUFE.push(nom);
      if (nom === "baustellen_loeschlauf_oeffnen")
        return konstrukteur({ data: null,
          error: { code: "42501", message: "Diese Rolle darf keinen Loeschlauf oeffnen" } });
      return konstrukteur({ data: null, error: null });
    },
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null }) }) }) }),
  },
}));

/** La coupure réseau du S33, simulée sur le NOM de la clef — même montage que
 *  le banc S33 bord (2) et que le banc R08 du 03.09. */
let PANNE_SUR_CLEF = null;
vi.mock("../storage.js", async (orig) => {
  const echt = await orig();
  return { ...echt, sSet: async (key, val) => {
    if (PANNE_SUR_CLEF && String(key) === PANNE_SUR_CLEF) throw new Error("Netzabbruch: " + key);
    return echt.sSet(key, val);
  } };
});

const { MEM, sGet, sSet, setDemo, setGlobalDemo, setzeSchreibBeobachter } = await import("../storage.js");
const { bewaffneLadewache, beobachteSchreiben, istLadeSchreiben, konstatiere, liesKonstate,
  LADEFENSTER_MS } = await import("../sentinelle.js");
const { baustellenLoeschplan, baustelleSidecarsLoeschen, baustelleKaskadenWiederaufnehmen,
  KASKADE_ART_BAUSTELLE, KASKADE_ZWEIGE, BAUSTELLE_DELETE_AUDIT_KEY } = await import("../baustelleCascade.js");
const { KASKADE_JOURNAL_KEY, KASKADE_ABKLINGZEIT_MS, absichtSchreiben, kaskadeId, kaskadeLesen,
  offeneKaskaden, offeneZweige, wiederaufnahmeFaellig, wiederaufnahmeVermerken,
  zweigErledigt } = await import("../kaskade-journal.js");
const { EVENTLOG_KEY } = await import("../verlauf.js");

const ZIEL = "P-4102";
const KID = kaskadeId(KASKADE_ART_BAUSTELLE, [ZIEL]);
const block = (t) => ({ titles: [t, "", "", "", "", "", ""], days: [{ anr: "A-1" }], pers: [], mat: [] });
const vorWochen = () => [{ tag: "KW38", blocks: [block(ZIEL)] }];
/** Le monde APRÈS que l'écran a écrit le plan : le Kasten n'est plus là, il ne
 *  reste que des purges à rejouer. C'est EXACTEMENT le cas de la production —
 *  « les Kästen ne sont plus dans aucune semaine ». */
const nachWochen = () => [{ tag: "KW38", blocks: [] }];
const plan = () => baustellenLoeschplan(vorWochen(), { weekTag: "KW38", bi: 0, baustelle: ZIEL });
const audit = async () => (await sGet(BAUSTELLE_DELETE_AUDIT_KEY, []));
const journal = async () => (await sGet(KASKADE_JOURNAL_KEY, []));
const verlaufCodes = async (code) =>
  (await sGet(EVENTLOG_KEY, [])).filter((e) => e && e.aktion === code);

async function sol() {
  await sSet("state:material", { inventar: [], rueckgaben: [], vorschlagEntscheidungen: {}, audit: [],
    bewegungen: [{ id: "m1", artikelId: "a1", typ: "ausgabe", menge: 3, baustelle: ZIEL }] });
}

/** LE GESTE HUMAIN : l'Einsatzleitung supprime son chantier depuis
 *  l'Einsatzplanung. Comme les trois appelants réels (legacy/App.jsx l.1755 et
 *  l.5076, einsatzsteuerung/SaatPanel.jsx l.223), l'écran ne déclare AUCUN
 *  `drole` — `darfKaskade(null)` rend `{ok:true, geprueft:false}` et la
 *  cascade part. C'est le serveur, et lui seul, qui dira non. */
const geste = () => baustelleSidecarsLoeschen(plan(), { wer: "Nina Brandt", grund: "storniert" })
  .then(() => null, (e) => e);

/** UN CHARGEMENT DE PAGE, dans l'ordre exact de `main.jsx` : la fenêtre de
 *  chargement s'ouvre, le crochet d'écriture du storage s'inscrit, PUIS la
 *  porte du bandeau est appelée.
 *  Le témoin de ce banc applique la décision EXACTE de S1
 *  (`istLadeSchreiben`) mais n'écrit pas le journal de la garde : sinon une
 *  écriture de constat d'un tour précédent, qui part en file, viendrait
 *  polluer le compte du tour suivant. Que la VRAIE garde constate bien cette
 *  chaîne-là est mesuré à part, en ⑩. */
async function seitenaufruf(optionen = {}) {
  const gesehen = [];
  const w = bewaffneLadewache(null);        // sans DOM : aucun geste humain
  setzeSchreibBeobachter((key) => {
    const k = String(key);
    if (istLadeSchreiben({ key: k, gestartetUm: w.gestartetUm, jetzt: Date.now(), ersteGeste: w.ersteGeste }))
      gesehen.push(k);
  });
  try {
    const raus = await baustelleKaskadenWiederaufnehmen(nachWochen(), optionen);
    return { gesehen, raus };
  } finally { setzeSchreibBeobachter(null); }
}

describe("n°454 · la reprise d'une cascade infermable repartait à chaque ouverture de page", () => {
  beforeEach(() => {
    setDemo(false); setGlobalDemo(false);
    Object.keys(MEM).forEach((k) => delete MEM[k]);
    RPC_RUFE = []; PANNE_SUR_CLEF = null; setzeSchreibBeobachter(null);
  });

  // ---------------- ① UNIT : la décision, sans monde ----------------
  it("① UNIT — la PREMIÈRE reprise part tout de suite ; la suivante attend", () => {
    const jetzt = Date.parse("2026-09-24T10:00:00.000Z");
    const offen = (n, am) => ({ offen: true, versuche: 9, wiederaufnahmen: n, letzteWiederaufnahmeAm: am });
    expect(wiederaufnahmeFaellig(offen(0, null), jetzt),
      "le cas fondateur du S33 — coupure réseau, F5 en pleine cascade — n'attend RIEN").toBe(true);
    expect(wiederaufnahmeFaellig(offen(1, "2026-09-24T09:59:59.000Z"), jetzt),
      "une reprise qui vient de ne rien faire avancer ne se rejoue pas à la page suivante").toBe(false);
    expect(wiederaufnahmeFaellig(offen(1, "2026-09-24T03:00:00.000Z"), jetzt),
      "passé l'Abklingzeit elle reprend : on ne renonce JAMAIS").toBe(true);
    expect(wiederaufnahmeFaellig({ offen: false, wiederaufnahmen: 9 }, jetzt),
      "une intention FERMÉE n'est jamais reprise").toBe(false);
    expect(wiederaufnahmeFaellig(offen(1, "pas une date"), jetzt),
      "sans date lisible on reprend — on ne perd pas une suppression par ignorance").toBe(true);
    expect(wiederaufnahmeFaellig(offen(1, "2026-10-08T00:00:00.000Z"), jetzt),
      "horloge reculée (uhrSetzen des recettes) : la reprise ne gèle pas pour des semaines").toBe(true);
    expect(KASKADE_ABKLINGZEIT_MS, "la fenêtre est NOMMÉE, pas semée dans le code").toBeGreaterThan(0);
  });

  // ------- ② UNIT : le progrès rend son budget, la redite ne le rend pas ----
  it("② UNIT — une branche NOUVELLEMENT faite remet le compteur à zéro ; la REMARQUER ne le fait pas", async () => {
    await absichtSchreiben({ art: "probe", ziele: ["X"], zweige: ["a", "b"], wer: "Banc" });
    const kid = kaskadeId("probe", ["X"]);
    expect((await kaskadeLesen(kid)).wiederaufnahmen,
      "le champ est DÉCLARÉ dès la naissance : `undefined` se lirait « on ne sait pas »").toBe(0);

    await wiederaufnahmeVermerken(kid);
    await wiederaufnahmeVermerken(kid);
    expect((await kaskadeLesen(kid)).wiederaufnahmen, "deux tours comptés").toBe(2);

    await zweigErledigt(kid, "a");
    expect((await kaskadeLesen(kid)).wiederaufnahmen,
      "la branche `a` arrive POUR LA PREMIÈRE FOIS : la reprise a travaillé, elle repart libre").toBe(0);

    await wiederaufnahmeVermerken(kid);
    await wiederaufnahmeVermerken(kid);
    await zweigErledigt(kid, "a");
    expect((await kaskadeLesen(kid)).wiederaufnahmen,
      "REMARQUER une branche déjà faite n'est PAS un progrès — sinon les cinq branches "
      + "que la cascade refait à chaque tour remettraient le compteur à zéro à chaque tour").toBe(2);
  });

  // ---------------- ③ KETTE : la cause, nommée ----------------
  it("③ KETTE — un rôle sans `config.write` laisse l'intention OUVERTE, et le serveur dit pourquoi", async () => {
    await sol();
    await geste();
    expect(RPC_RUFE, "la branche `tabellen` a bien appelé le serveur").toContain("baustellen_loeschlauf_oeffnen");
    expect(RPC_RUFE, "et elle n'a RIEN supprimé au second étage").not.toContain("baustelle_tabellen_loeschen");
    const offen = await offeneKaskaden(KASKADE_ART_BAUSTELLE);
    expect(offen, "une intention, et elle est OUVERTE").toHaveLength(1);
    expect(offeneZweige(offen[0]), "la seule branche qui manque est celle que le serveur refuse")
      .toEqual(["tabellen"]);
    expect(offen[0].fehler.tabellen.grund, "et le refus est NOMMÉ, pas avalé").toMatch(/Loeschlauf|42501/);
    expect(offen[0].wiederaufnahmen, "aucun rejeu automatique pour l'instant").toBe(0);
    expect((await audit()).filter((a) => !a.wiederaufnahme), "le geste humain a sa ligne d'audit").toHaveLength(1);
  });

  // ------ ④ LE ROUGE : le comportement d'AVANT, rendu par `abklingzeit:0` ------
  it("④ KETTE · CONTRE-ESSAI — sans Abklingzeit, trois ouvertures = TROIS rejeux", async () => {
    await sol();
    await geste();
    const a = await seitenaufruf({ abklingzeit: 0 });
    const b = await seitenaufruf({ abklingzeit: 0 });
    const c = await seitenaufruf({ abklingzeit: 0 });
    for (const [nr, lauf] of [[1, a], [2, b], [3, c]]) {
      expect(lauf.raus[0].wiederaufgenommen, `ouverture ${nr} : la cascade a rejoué`).toBe(true);
      expect(lauf.gesehen, `ouverture ${nr} : le journal est réécrit AU CHARGEMENT`)
        .toContain(KASKADE_JOURNAL_KEY);
      expect(lauf.gesehen, `ouverture ${nr} : et l'audit aussi`).toContain(BAUSTELLE_DELETE_AUDIT_KEY);
    }
    // Et le compteur tient bon malgré les CINQ branches remarquées à chaque
    // tour : c'est la nuance `warOffen` de `zweigErledigt`. Sans elle, ce
    // nombre serait 0 et toute l'Abklingzeit serait morte-née.
    expect((await kaskadeLesen(KID)).wiederaufnahmen, "le journal compte trois rejeux STÉRILES").toBe(3);
    expect(await verlaufCodes("kaskade_wiederaufgenommen"),
      "et le Verlauf porte une ligne par ouverture — la signature mesurée en production").toHaveLength(3);
    expect(await offeneKaskaden(KASKADE_ART_BAUSTELLE),
      "l'intention n'est toujours pas fermable : le rond est bouclé").toHaveLength(1);
  });

  // ------ ⑤ LE VERT : avec l'Abklingzeit, une seule reprise par fenêtre ------
  it("⑤ KETTE — la 1re ouverture reprend, les suivantes N'ÉCRIVENT RIEN, et rien n'est abandonné", async () => {
    await sol();
    await geste();

    const eins = await seitenaufruf();
    expect(eins.raus[0].wiederaufgenommen, "la première reprise a bien lieu").toBe(true);
    expect(eins.gesehen, "elle écrit, et c'est LÉGITIME : elle rejoue un geste humain")
      .toContain(KASKADE_JOURNAL_KEY);

    const journalNach1 = JSON.stringify(await journal());
    const auditNach1 = JSON.stringify(await audit());
    const verlaufNach1 = (await verlaufCodes("kaskade_wiederaufgenommen")).length;

    const zwei = await seitenaufruf();
    const drei = await seitenaufruf();
    for (const [nr, lauf] of [[2, zwei], [3, drei]]) {
      expect(lauf.gesehen, `ouverture ${nr} : PLUS AUCUNE écriture née du chargement`).toEqual([]);
      expect(lauf.raus[0].wiederaufgenommen, `ouverture ${nr} : rien n'a rejoué`).toBe(false);
      expect(lauf.raus[0].abklingend, `ouverture ${nr} : et le sommeil se DIT, il n'est pas muet`).toBe(true);
    }
    expect(JSON.stringify(await journal()), "le journal n'a pas bougé d'un octet").toBe(journalNach1);
    expect(JSON.stringify(await audit()), "l'audit non plus").toBe(auditNach1);
    expect((await verlaufCodes("kaskade_wiederaufgenommen")).length, "et le Verlauf non plus").toBe(verlaufNach1);

    // ET LA GARDE N'EST PAS AFFAIBLIE : l'intention reste OUVERTE, la
    // suppression n'est pas déclarée finie, et la reprise revient d'elle-même.
    expect(await offeneKaskaden(KASKADE_ART_BAUSTELLE), "rien n'est fermé de force").toHaveLength(1);
    const spaeter = await seitenaufruf({ jetzt: Date.now() + KASKADE_ABKLINGZEIT_MS + 1000 });
    expect(spaeter.raus[0].wiederaufgenommen, "passé l'Abklingzeit, elle reprend d'elle-même").toBe(true);
  });

  // ------ ⑥ L'audit d'une reprise se COMPTE au lieu de s'empiler ------
  it("⑥ KETTE — trois rejeux tiennent dans UNE ligne d'audit ; celle du GESTE HUMAIN est intacte", async () => {
    await sol();
    await geste();
    const menschlich = (await audit()).find((a) => !a.wiederaufnahme);
    expect(menschlich, "le geste humain a écrit sa ligne").toBeTruthy();
    const abdruck = JSON.stringify(menschlich);

    await seitenaufruf({ abklingzeit: 0 });
    await seitenaufruf({ abklingzeit: 0 });
    await seitenaufruf({ abklingzeit: 0 });

    const reprisen = (await audit()).filter((a) => a.wiederaufnahme);
    expect(reprisen, "trois rejeux, UNE ligne — SANS le correctif il y en aurait trois").toHaveLength(1);
    expect(reprisen[0].wiederaufnahmeVersuche, "et elle compte ses essais au lieu de les empiler").toBe(3);
    expect(reprisen[0].ersterVersuchAm, "elle garde la date du premier").toBeTruthy();
    expect(reprisen[0].kaskade, "elle dit de quelle cascade elle parle").toBe(KID);
    expect(JSON.stringify((await audit()).find((a) => !a.wiederaufnahme)),
      "et la ligne du geste humain — celle qui fait foi — n'a pas bougé").toBe(abdruck);
    expect(menschlich.wiederaufnahmeVersuche, "un geste humain n'a rien rejoué : zéro").toBe(0);
  });

  // ------ ⑦ LE PIÈGE : un second clic HUMAIN ne gèle pas le filet ------
  it("⑦ KETTE — un DEUXIÈME CLIC de la personne ne gèle pas sa propre reprise", async () => {
    // `versuche` monte sur les essais HUMAINS aussi. Si l'Abklingzeit le
    // regardait, quelqu'un qui reclique « Löschen » perdrait six heures de
    // filet — exactement le contraire du S33. Le compteur du rejeu est à part.
    await sol();
    await geste();
    await geste();                    // la personne réessaie, tout de suite
    const eintrag = await kaskadeLesen(KID);
    expect(eintrag.versuche, "deux essais humains, une seule intention").toBe(2);
    expect(eintrag.wiederaufnahmen, "et AUCUN rejeu automatique").toBe(0);

    const eins = await seitenaufruf();
    expect(eins.raus[0].wiederaufgenommen, "la reprise part quand même, tout de suite").toBe(true);
    expect(eins.raus[0].abklingend, "elle ne dort pas").toBeFalsy();
  });

  // ---- ⑧ LES DEUX SORTIES MUETTES : elles comptent quand même leur tour ----
  it("⑧ KETTE — une cascade qui sort AVANT d'écrire son intention est comptée, et donc espacée", async () => {
    // C'est l'objection qui a déplacé le compteur. `versuche` est tenu par
    // `absichtSchreiben` (baustelleCascade.js l.413) ; or les deux sorties les
    // plus muettes de la cascade rendent AVANT cette ligne — le refus de droit
    // (l.397, qui jette) et l'intention sans cible (le rejoueur rend
    // « ohne Ziel » sans rien toucher). Un compteur posé là ne bougerait
    // jamais et la reprise repartirait à CHAQUE chargement, pour toujours.
    // ⓐ LE REFUS DE DROIT. Il écrit une ligne de Verlauf à chaque passage :
    // c'est une vraie tempête, mesurable.
    await absichtSchreiben({ id: KID, art: KASKADE_ART_BAUSTELLE, ziele: [ZIEL],
      zweige: KASKADE_ZWEIGE, wer: "Nina Brandt", drole: "einsatzleiter", grund: "storniert" });
    const a1 = await seitenaufruf();
    expect(a1.raus[0].fehler, "le rejoueur a bien été refusé par la garde de rôle").toBeTruthy();
    expect(await verlaufCodes("baustelle_loeschen_verweigert"), "et le refus laisse sa ligne").toHaveLength(1);
    expect((await kaskadeLesen(KID)).versuche,
      "`versuche` n'a PAS bougé : la cascade est sortie avant d'écrire son intention").toBe(1);
    expect((await kaskadeLesen(KID)).wiederaufnahmen, "le compteur du rejeu, lui, a bougé").toBe(1);

    const a2 = await seitenaufruf();
    expect(a2.raus[0].abklingend, "la page suivante ne rejoue plus").toBe(true);
    expect(a2.gesehen, "et elle n'écrit RIEN — plus de ligne de refus par chargement").toEqual([]);
    expect(await verlaufCodes("baustelle_loeschen_verweigert"), "toujours une seule ligne").toHaveLength(1);

    // ⓑ L'INTENTION SANS CIBLE. Le rejoueur rend « ohne Ziel » sans toucher au
    // journal. Le tour se compte quand même — et ce tour COÛTE une écriture
    // qu'il ne coûtait pas avant : on l'assume, elle vaut une fois par six
    // heures contre une reprise par ouverture de page, et elle est dite ici
    // plutôt que tue.
    Object.keys(MEM).forEach((k) => delete MEM[k]);
    await absichtSchreiben({ art: KASKADE_ART_BAUSTELLE, ziele: [], zweige: KASKADE_ZWEIGE, wer: "Banc" });
    const leerId = kaskadeId(KASKADE_ART_BAUSTELLE, []);
    const b1 = await seitenaufruf();
    expect(b1.raus[0].ergebnis, "le rejoueur n'a rien à faire, et il le dit")
      .toEqual({ uebersprungen: "ohne Ziel" });
    expect((await kaskadeLesen(leerId)).wiederaufnahmen, "le tour est compté malgré tout").toBe(1);
    expect(b1.gesehen, "une seule clef écrite : la marque du tour").toEqual([KASKADE_JOURNAL_KEY]);

    const b2 = await seitenaufruf();
    expect(b2.raus[0].abklingend, "et la page suivante dort").toBe(true);
    expect(b2.gesehen, "sans rien écrire du tout").toEqual([]);
  });

  // ------ ⑨ UNE REPRISE QUI TRAVAILLE N'EST JAMAIS ESPACÉE ------
  it("⑨ KETTE — la reprise qui rattrape une branche repart AUSSITÔT ; celle qui ne fait rien attend", async () => {
    // Une cascade porte SIX branches. Une reprise qui en rattrape une par
    // passage TRAVAILLE : l'espacer l'abandonnerait à une branche de la fin.
    await sol();
    PANNE_SUR_CLEF = "state:material";        // le lot tombe : `speicher` reste ouverte
    await geste();
    const nachGeste = await kaskadeLesen(KID);
    expect(offeneZweige(nachGeste).sort(), "deux branches manquent").toEqual(["speicher", "tabellen"]);

    PANNE_SUR_CLEF = null;                    // le réseau revient
    const eins = await seitenaufruf();
    expect(eins.raus[0].wiederaufgenommen, "la reprise part").toBe(true);
    const nach1 = await kaskadeLesen(KID);
    expect(offeneZweige(nach1), "`speicher` est rattrapée ; `tabellen` reste refusée").toEqual(["tabellen"]);
    expect(nach1.wiederaufnahmen,
      "elle a TRAVAILLÉ : son budget lui est rendu, elle ne sera pas espacée").toBe(0);

    const zwei = await seitenaufruf();
    expect(zwei.raus[0].wiederaufgenommen, "la page suivante reprend TOUT DE SUITE").toBe(true);
    expect((await kaskadeLesen(KID)).wiederaufnahmen, "ce tour-là, lui, n'a rien fait avancer").toBe(1);

    const drei = await seitenaufruf();
    expect(drei.raus[0].abklingend, "alors seulement elle dort").toBe(true);
  });

  // ------ ⑩ La VRAIE garde de chargement, sur la vraie chaîne ------
  it("⑩ KETTE · S1 — la garde de chargement constate bien CES deux clés-là", async () => {
    await sol();
    await geste();
    bewaffneLadewache(null);
    setzeSchreibBeobachter(beobachteSchreiben);
    try {
      await baustelleKaskadenWiederaufnehmen(nachWochen());
      // La file de constats est SÉQUENTIELLE : attendre un constat postérieur
      // garantit que les précédents sont écrits.
      await konstatiere("banc_spuelung", "n454");
      const geschrieben = (await liesKonstate())
        .filter((x) => x && x.art === "schreiben_beim_laden").map((x) => x.schluessel);
      expect(geschrieben, "les deux clés mesurées en production sont bien celles de cette chaîne")
        .toEqual(expect.arrayContaining([KASKADE_JOURNAL_KEY, BAUSTELLE_DELETE_AUDIT_KEY]));
      // Le dédoublonnage de S1 est « une fois par clé et par onglet » : c'est
      // pourquoi le SILENCE des ouvertures suivantes se mesure au crochet
      // d'écriture (⑤) et non au journal de la garde.
    } finally { setzeSchreibBeobachter(null); }
  });

  // ------ ⑪ SOURCE : la porte est câblée, et la garde n'a pas été touchée ------
  it("⑪ SOURCE — l'appel est DANS l'effet de montage, la garde est armée, personne ne s'exempte d'elle", () => {
    const nu = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
    const LEISTE = nu(readFileSync(new URL("../../components/OfflineLeiste.jsx", import.meta.url), "utf8"));
    const effekt = (LEISTE.match(/useEffect\(\(\) => \{[\s\S]*?\}, \[\]\);/) || [""])[0];
    expect(effekt, "l'appel est DANS l'effet de montage — c'est le chargement")
      .toMatch(/baustelleKaskadenWiederaufnehmen\(\)/);
    expect(effekt, "et le retour du réseau la rappelle").toMatch(/addEventListener\("online"/);
    expect(effekt, "le compte du bandeau ne compte QUE ce qui a rejoué").toMatch(/wiederaufgenommen/);
    expect(effekt, "et le sommeil se dit avec son motif").toMatch(/abklingend/);

    const MAIN = nu(readFileSync(new URL("../../main.jsx", import.meta.url), "utf8"));
    expect(MAIN, "la fenêtre de chargement s'ouvre au démarrage").toMatch(/bewaffneLadewache\(\)/);
    expect(MAIN, "et le crochet d'écriture du storage porte la garde")
      .toMatch(/setzeSchreibBeobachter\(beobachteSchreiben\)/);
    expect(LADEFENSTER_MS, "la fenêtre de la garde est celle de la maison").toBe(8000);

    // AUCUNE EXEMPTION N'EST APPARUE. Se faire taire aurait été la solution
    // facile et la mauvaise : le constat qui reste est JUSTE.
    const WACHE = readFileSync(new URL("../sentinelle.js", import.meta.url), "utf8");
    expect(WACHE, "S1 ne connaît qu'une seule clé exemptée : la sienne")
      .toMatch(/if \(String\(key\) === SENTINELLE_KEY\) return false;/);
    expect(WACHE, "aucune liste d'exemption n'est apparue")
      .not.toMatch(/kaskade_journal|baustelle_delete_audit|AUSNAHME|ausgenommen/);
    const KASKADE = nu(readFileSync(new URL("../kaskade-journal.js", import.meta.url), "utf8"));
    expect(KASKADE, "et le journal ne s'accroche à aucun marqueur pour se faire taire")
      .not.toMatch(/sentinelle|schreibAbsichtMerken/i);
  });
});
