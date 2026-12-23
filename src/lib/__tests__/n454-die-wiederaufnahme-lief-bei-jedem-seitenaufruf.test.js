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
//
//  HOTFIX 06.11.2026 (incident staging, nuit du 05 au 06.11) — CE BANC EST
//  RÉÉCRIT, PAS AFFAIBLI. La porte qu'il mesurait (`baustelleKaskadenWieder-
//  aufnehmen`, appelée au montage, au réseau, à l'acteur puis au premier
//  geste) n'existe plus : sur une semaine qui portait encore les Kästen, ce
//  rejeu renumérotait ist/anwesen et vidait conf du Kasten suivant
//  (lib/baustelleCascade.js, « LA REPRISE NE PART PLUS JAMAIS D'ELLE-MÊME » ;
//  banc hotfix-kaskade-la-cascade-ouverte-ne-repart-jamais-seule). Le
//  chargement ne fait plus que LIRE (`offeneKaskadenHinweise`, l'avis
//  « Löschung unterbrochen – prüfen ») ; la reprise est un geste explicite,
//  APRÈS son aperçu (`kaskadeWiederaufnahmeVorschau` puis
//  `baustelleKaskadeWiederaufnehmen`). Ce qui change ici, test par test :
//   · ③ la session porte un rôle (H1.1 : un rôle inconnu est un refus) et le
//     faux serveur répond au verrou des mois clos et à la sonde comme le
//     vrai (une liste, un texte) — un `null` y est désormais une lecture
//     TOMBÉE, qui arrête la cascade (point 1, H1.2) ; le refus de `tabellen`
//     arrête la cascade AVANT le lot (1 bis) : il manque donc `speicher`,
//     `glocke` et `tabellen`, plus seulement `tabellen` ;
//   · ④ à ⑩ ne mesurent plus « une reprise par fenêtre » mais « AUCUNE
//     écriture au chargement », et la reprise explicite là où elle a lieu ;
//   · ⑪ épingle le nouveau câblage (lecture au montage, aucun rejeu) ;
//   · tour 3 : Kasten encore planifié, la reprise ne rejoue RIEN (⑤) ; ⑥ et
//     ⑦ jouent la reprise dans le seul monde où elle court (suppression par
//     nom, plus aucun Kasten planifié).
//  ① et ② (l'Abklingzeit du journal) ne changent pas : la porte du journal
//  existe toujours, seul son appelant automatique est parti.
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
    rpc: (nom, args) => {
      // HOTFIX 06.11.2026, tour 5 : la passe à blanc (`p_trocken:true`) ne supprime rien ;
      //  elle est notée à part, pour que « rien supprimé au second étage » reste vrai à la lettre.
      RPC_RUFE.push(nom === "baustelle_tabellen_loeschen" && args && args.p_trocken === true ? "baustelle_tabellen_loeschen(trocken)" : nom);
      if (nom === "baustellen_loeschlauf_oeffnen")
        return konstrukteur({ data: null,
          error: { code: "42501", message: "Diese Rolle darf keinen Loeschlauf oeffnen" } });
      // HOTFIX 06.11.2026 : le verrou et la sonde répondent comme le vrai serveur — un
      // `null` serait une lecture TOMBÉE, qui arrête désormais la cascade (point 1, H1.2).
      if (nom === "baustelle_lohnmonate_gesperrt") return konstrukteur({ data: [], error: null });
      if (nom === "app_state_probe") return konstrukteur({ data: "ok", error: null });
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
const { baustellenLoeschplan, baustelleSidecarsLoeschen, offeneKaskadenHinweise, kaskadeWiederaufnahmeVorschau,
  baustelleKaskadeWiederaufnehmen, kaskadePlanAbdruck, KASKADE_UNTERBROCHEN, KASKADE_SPERRWORT,
  KASKADE_WIEDERAUFNAHME_OHNE_ZIEL, KASKADE_WIEDERAUFNAHME_POSITIONEN, KASKADE_TABELLEN_ABGEBROCHEN,
  KASKADE_ART_BAUSTELLE, KASKADE_ZWEIGE, BAUSTELLE_DELETE_AUDIT_KEY } = await import("../baustelleCascade.js");
const { KASKADE_JOURNAL_KEY, KASKADE_ABKLINGZEIT_MS, absichtSchreiben, kaskadeId, kaskadeLesen,
  offeneKaskaden, offeneZweige, wiederaufnahmeFaellig, wiederaufnahmeVermerken,
  zweigErledigt, zweigGescheitert } = await import("../kaskade-journal.js");
const { EVENTLOG_KEY, setVerlaufAkteur } = await import("../verlauf.js");

const ZIEL = "P-4102";
const KID = kaskadeId(KASKADE_ART_BAUSTELLE, [ZIEL]);
const block = (t) => ({ titles: [t, "", "", "", "", "", ""], days: [{ anr: "A-1" }], pers: [], mat: [] });
const vorWochen = () => [{ tag: "KW38", blocks: [block(ZIEL)] }];
const plan = () => baustellenLoeschplan(vorWochen(), { weekTag: "KW38", bi: 0, baustelle: ZIEL });
const audit = async () => (await sGet(BAUSTELLE_DELETE_AUDIT_KEY, []));
const journal = async () => (await sGet(KASKADE_JOURNAL_KEY, []));
const verlaufCodes = async (code) =>
  (await sGet(EVENTLOG_KEY, [])).filter((e) => e && e.aktion === code);
/** HOTFIX 06.11.2026 (H1.1) : la session porte son rôle — un rôle inconnu est un refus. */
const MASTER = { name: "Nina Brandt", rolle: "master", drole: "master" };
const EINSATZ = { name: "Osman Yilmaz", rolle: "einsatzleiter", drole: "einsatzleiter" };

async function sol() {
  await sSet("state:material", { inventar: [], rueckgaben: [], vorschlagEntscheidungen: {}, audit: [],
    bewegungen: [{ id: "m1", artikelId: "a1", typ: "ausgabe", menge: 3, baustelle: ZIEL }] });
}

/** LE GESTE HUMAIN : la Disposition supprime son chantier depuis
 *  l'Einsatzplanung. Comme les trois appelants réels, l'écran ne déclare
 *  AUCUN `drole` : depuis le hotfix du 06.11, c'est le rôle de la SESSION qui
 *  est jugé (H1.1). Le serveur, lui, refuse la branche `tabellen`. */
const geste = () => baustelleSidecarsLoeschen(plan(), { wer: "Nina Brandt", grund: "storniert" })
  .then(() => null, (e) => e);
/** HOTFIX 06.11.2026, tour 3 — une reprise ne court que si la Baustelle n'a
 *  plus AUCUN Kasten planifié (sinon `tabellen` retirerait la ligne
 *  plan_bloecke et la semaine relue des tables se compacterait). Le même
 *  geste, par NOM, sur une semaine qui ne porte plus le Kasten : c'est le
 *  monde où la reprise demandée a encore un sens (⑤ à ⑦). */
const ohneKasten = () => [{ tag: "KW38", blocks: [block("P-4101")] }];
const namensGeste = () => baustelleSidecarsLoeschen(baustellenLoeschplan(ohneKasten(), { baustellen: [ZIEL] }),
  { wer: "Nina Brandt", grund: "storniert" }).then(() => null, (e) => e);

/** UN CHARGEMENT DE PAGE, dans l'ordre de `main.jsx` : la fenêtre de
 *  chargement s'ouvre, le crochet d'écriture du storage s'inscrit, PUIS ce
 *  que le bandeau fait au montage — depuis le 06.11, une LECTURE
 *  (`offeneKaskadenHinweise`), plus aucun rejeu. Le témoin applique la
 *  décision EXACTE de S1 (`istLadeSchreiben`) ; la vraie garde est en ⑩. */
async function seitenaufruf(akteur = MASTER) {
  const gesehen = [];
  const w = bewaffneLadewache(null);        // sans DOM : aucun geste humain
  setzeSchreibBeobachter((key) => {
    const k = String(key);
    if (istLadeSchreiben({ key: k, gestartetUm: w.gestartetUm, jetzt: Date.now(), ersteGeste: w.ersteGeste }))
      gesehen.push(k);
  });
  try {
    const hinweise = await offeneKaskadenHinweise(akteur);
    return { gesehen, hinweise };
  } finally { setzeSchreibBeobachter(null); }
}
/** LE GESTE EXPLICITE (le bouton de l'avis) : l'aperçu, puis la reprise avec CET aperçu. */
async function reprise(akteur = MASTER, weeks = vorWochen()) {
  const vorschau = await kaskadeWiederaufnahmeVorschau(KID, { weeks, akteur });
  if (!vorschau.erlaubt) return { vorschau, fehler: null, ergebnis: null };
  const ergebnis = await baustelleKaskadeWiederaufnehmen(KID, { vorschau, weeks, akteur })
    .then((r) => ({ r, e: null }), (e) => ({ r: null, e }));
  return { vorschau, fehler: ergebnis.e, ergebnis: ergebnis.r };
}

describe("n°454 · la reprise d'une cascade infermable repartait à chaque ouverture de page", () => {
  beforeEach(() => {
    setDemo(false); setGlobalDemo(false);
    Object.keys(MEM).forEach((k) => delete MEM[k]);
    RPC_RUFE = []; PANNE_SUR_CLEF = null; setzeSchreibBeobachter(null);
    setVerlaufAkteur(MASTER);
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
    const e = await geste();
    expect(RPC_RUFE, "la branche `tabellen` a bien appelé le serveur").toContain("baustellen_loeschlauf_oeffnen");
    expect(RPC_RUFE, "et elle n'a RIEN supprimé au second étage").not.toContain("baustelle_tabellen_loeschen");
    expect(e && e.message, "HOTFIX 06.11 (1 bis) : le refus des tables ARRÊTE la cascade, nommé").toContain(KASKADE_TABELLEN_ABGEBROCHEN);
    const offen = await offeneKaskaden(KASKADE_ART_BAUSTELLE);
    expect(offen, "une intention, et elle est OUVERTE").toHaveLength(1);
    expect(offeneZweige(offen[0]), "1 bis : le lot ne part pas après le refus — speicher et glocke attendent avec tabellen")
      .toEqual(["speicher", "glocke", "tabellen"]);
    expect(offen[0].fehler.tabellen.grund, "et le refus est NOMMÉ, pas avalé").toMatch(/Loeschlauf|42501/);
    expect(offen[0].wiederaufnahmen, "aucun rejeu automatique").toBe(0);
    expect(offen[0].planAbdruck, "l'intention porte l'empreinte de son plan").toBe(kaskadePlanAbdruck(plan()));
    expect((await audit()).filter((a) => !a.wiederaufnahme), "le geste humain a sa ligne d'audit").toHaveLength(1);
  });

  // ------ ④ LE CHARGEMENT N'ÉCRIT PLUS RIEN, ni à la première ouverture ni aux suivantes ------
  it("④ KETTE — trois ouvertures = ZÉRO rejeu, ZÉRO écriture ; l'avis est LU à chacune", async () => {
    await sol();
    await geste();
    const journalVorher = JSON.stringify(await journal());
    const auditVorher = JSON.stringify(await audit());
    for (const nr of [1, 2, 3]) {
      const lauf = await seitenaufruf();
      expect(lauf.gesehen, `ouverture ${nr} : AUCUNE écriture née du chargement`).toEqual([]);
      expect(lauf.hinweise.map((h) => h.id), `ouverture ${nr} : l'avis nomme la cascade ouverte`).toEqual([KID]);
      expect(lauf.hinweise[0].text, "avec le mot de l'avis").toBe(KASKADE_UNTERBROCHEN);
    }
    expect(JSON.stringify(await journal()), "le journal n'a pas bougé d'un octet").toBe(journalVorher);
    expect(JSON.stringify(await audit()), "l'audit non plus").toBe(auditVorher);
    expect(await verlaufCodes("kaskade_wiederaufgenommen"), "et le Verlauf ne porte aucun rejeu").toHaveLength(0);
    expect(RPC_RUFE.filter((n) => n === "baustellen_loeschlauf_oeffnen"),
      "le serveur n'a vu que le geste humain").toHaveLength(1);
  });

  // ------ ⑤ LA REPRISE EXPLICITE : l'aperçu n'écrit rien, la reprise écrit une fois ------
  it("⑤ KETTE — l'aperçu n'écrit rien ; Kasten encore planifié : AUCUNE reprise, pas même `tabellen` ; sans Kasten, la reprise demandée rejoue tout ce qui manque", async () => {
    await sol();
    await geste();
    const gesehen = [];
    setzeSchreibBeobachter((k) => gesehen.push(String(k)));
    let vorschau;
    try { vorschau = await kaskadeWiederaufnahmeVorschau(KID, { weeks: vorWochen(), akteur: MASTER }); }
    finally { setzeSchreibBeobachter(null); }
    expect(gesehen, "l'aperçu est une LECTURE").toEqual([]);
    // HOTFIX 06.11.2026, tour 3 (2 bis) : le Kasten est encore planifié — rien ne se rejoue.
    expect(vorschau.erlaubt, "Kasten encore planifié : refus").toBe(false);
    expect(String(vorschau.grund), "nommé").toContain(KASKADE_WIEDERAUFNAHME_POSITIONEN);
    RPC_RUFE = [];
    const nein = await baustelleKaskadeWiederaufnehmen(KID, { vorschau: { ...vorschau, erlaubt: true, marke: "m1:0" }, weeks: vorWochen(), akteur: MASTER })
      .then(() => null, (e) => e);
    expect(nein && nein.message, "la reprise refuse aussi").toContain(KASKADE_WIEDERAUFNAHME_POSITIONEN);
    expect(RPC_RUFE.filter((n) => n !== "baustelle_lohnmonate_gesperrt" && n !== "baustelle_loeschen_vorschau"),
      "aucune RPC d'écriture, ni ouverture de passage ni suppression de tables").toEqual([]);

    // Sans Kasten (suppression par nom) : la reprise demandée rejoue ce qui manque — et le serveur refuse encore.
    Object.keys(MEM).forEach((k) => delete MEM[k]);
    await sol();
    await namensGeste();
    const v2 = await kaskadeWiederaufnahmeVorschau(KID, { weeks: ohneKasten(), akteur: MASTER });
    expect(v2.erlaubt, String(v2.grund)).toBe(true);
    expect(v2.nurZweige, "tout ce qui manque").toEqual(["speicher", "glocke", "tabellen"]);
    RPC_RUFE = [];
    const r = await baustelleKaskadeWiederaufnehmen(KID, { vorschau: v2, weeks: ohneKasten(), akteur: MASTER })
      .then(() => null, (e) => e);
    expect(RPC_RUFE, "la reprise demandée rejoue la branche serveur").toContain("baustellen_loeschlauf_oeffnen");
    expect(r && r.message, "le serveur refuse encore : la reprise le DIT").toContain(KASKADE_TABELLEN_ABGEBROCHEN);
    expect((await sGet("state:material", {})).bewegungen[0].baustelleEntfallen,
      "et le lot n'est pas parti après le refus (1 bis) : la sortie n'est pas marquée").toBeFalsy();
    expect(await offeneKaskaden(KASKADE_ART_BAUSTELLE), "rien n'est fermé de force").toHaveLength(1);
  });

  // ------ ⑥ L'audit d'une reprise se COMPTE au lieu de s'empiler ------
  it("⑥ KETTE — trois reprises demandées tiennent dans UNE ligne d'audit ; celle du GESTE HUMAIN est intacte", async () => {
    await sol();
    await namensGeste();   // tour 3 : sans Kasten planifié, seule forme où une reprise court
    const menschlich = (await audit()).find((a) => !a.wiederaufnahme);
    expect(menschlich, "le geste humain a écrit sa ligne").toBeTruthy();
    const abdruck = JSON.stringify(menschlich);

    for (let i = 0; i < 3; i += 1) {
      const lauf = await reprise(MASTER, ohneKasten());
      expect(lauf.vorschau.erlaubt, `reprise ${i + 1} : l'aperçu la permet`).toBe(true);
    }

    const reprisen = (await audit()).filter((a) => a.wiederaufnahme);
    expect(reprisen, "trois reprises, UNE ligne").toHaveLength(1);
    expect(reprisen[0].wiederaufnahmeVersuche, "et elle compte ses essais au lieu de les empiler").toBe(3);
    expect(reprisen[0].ersterVersuchAm, "elle garde la date du premier").toBeTruthy();
    expect(reprisen[0].kaskade, "elle dit de quelle cascade elle parle").toBe(KID);
    expect(JSON.stringify((await audit()).find((a) => !a.wiederaufnahme)),
      "et la ligne du geste humain — celle qui fait foi — n'a pas bougé").toBe(abdruck);
    expect(menschlich.wiederaufnahmeVersuche, "un geste humain n'a rien rejoué : zéro").toBe(0);
  });

  // ------ ⑦ UN SECOND CLIC HUMAIN : une seule intention, et la reprise reste demandable ------
  it("⑦ KETTE — un DEUXIÈME CLIC de la personne : une seule intention, aucun rejeu, l'aperçu tout de suite", async () => {
    await sol();
    await namensGeste();
    await namensGeste();              // la personne réessaie, tout de suite
    const eintrag = await kaskadeLesen(KID);
    expect(eintrag.versuche, "deux essais humains, une seule intention").toBe(2);
    expect(eintrag.wiederaufnahmen, "et AUCUN rejeu automatique").toBe(0);
    // tour 3 : sans Kasten planifié (sinon la reprise refuse, ⑤)
    const v = await kaskadeWiederaufnahmeVorschau(KID, { weeks: ohneKasten(), akteur: MASTER });
    expect(v.erlaubt, "la reprise demandée n'attend aucune Abklingzeit").toBe(true);
  });

  // ---- ⑧ LES DEUX SORTIES MUETTES : au chargement, elles ne coûtent plus rien ----
  it("⑧ KETTE — refus de droit et intention sans cible : rien au chargement, un refus NOMMÉ au geste", async () => {
    // ⓐ LE REFUS DE DROIT. L'intention a été ouverte par l'Einsatzleitung ; le
    // droit se juge sur l'acteur COURANT (H1.1), jamais sur `eintrag.drole`.
    await absichtSchreiben({ id: KID, art: KASKADE_ART_BAUSTELLE, ziele: [ZIEL],
      zweige: KASKADE_ZWEIGE, wer: "Osman Yilmaz", drole: "einsatzleiter", grund: "storniert",
      planAbdruck: kaskadePlanAbdruck(plan()) });
    setVerlaufAkteur(EINSATZ);
    const a1 = await seitenaufruf(EINSATZ);
    expect(a1.hinweise, "sans « Baustelle überall löschen », aucun avis").toEqual([]);
    expect(a1.gesehen, "et rien n'est écrit").toEqual([]);
    const v1 = await kaskadeWiederaufnahmeVorschau(KID, { weeks: vorWochen(), akteur: EINSATZ });
    expect(v1.erlaubt, "l'aperçu refuse").toBe(false);
    expect(v1.grund, "avec le mot du droit").toBe(KASKADE_SPERRWORT);
    expect(await verlaufCodes("kaskade_wiederaufnahme_verweigert"), "l'aperçu est une lecture : pas de ligne").toHaveLength(0);
    const e1 = await baustelleKaskadeWiederaufnehmen(KID, { vorschau: { marke: "x" }, weeks: vorWochen(), akteur: EINSATZ })
      .then(() => null, (e) => e);
    expect(e1 && e1.verweigert, "le geste explicite est refusé").toBe(true);
    expect(await verlaufCodes("kaskade_wiederaufnahme_verweigert"), "et ce refus-là laisse UNE ligne").toHaveLength(1);
    setVerlaufAkteur(MASTER);
    const a2 = await seitenaufruf(MASTER);
    expect(a2.hinweise.map((h) => h.id), "la session qui PEUT reprendre voit l'avis").toEqual([KID]);
    expect(a2.gesehen, "et le chargement n'écrit toujours rien").toEqual([]);

    // ⓑ L'INTENTION SANS CIBLE : l'aperçu la refuse, nommée, sans rien écrire.
    Object.keys(MEM).forEach((k) => delete MEM[k]);
    await absichtSchreiben({ art: KASKADE_ART_BAUSTELLE, ziele: [], zweige: KASKADE_ZWEIGE, wer: "Banc" });
    const leerId = kaskadeId(KASKADE_ART_BAUSTELLE, []);
    const gesehen = [];
    setzeSchreibBeobachter((k) => gesehen.push(String(k)));
    let v2;
    try { v2 = await kaskadeWiederaufnahmeVorschau(leerId, { weeks: vorWochen(), akteur: MASTER }); }
    finally { setzeSchreibBeobachter(null); }
    expect(v2.grund, "« ohne Ziel » se dit").toBe(KASKADE_WIEDERAUFNAHME_OHNE_ZIEL);
    expect(gesehen, "sans rien écrire du tout").toEqual([]);
    expect((await kaskadeLesen(leerId)).wiederaufnahmen, "et aucun tour n'est compté").toBe(0);
  });

  // ------ ⑨ 2 bis : le lot tombé sous un Kasten encore planifié ne se rejoue pas ------
  it("⑨ KETTE — `speicher` tombé alors que le Kasten est encore planifié : la reprise refuse, nommée, sans rien écrire", async () => {
    await sol();
    // L'état qu'un lot tombé laisse (R08, K-1690) : `tabellen` faite, `speicher`
    // TOMBÉE — une partie des magasins est déjà renumérotée — et l'écran, qui a
    // reçu une erreur, n'a pas réécrit la semaine : le Kasten y est encore.
    await absichtSchreiben({ id: KID, art: KASKADE_ART_BAUSTELLE, ziele: [ZIEL], zweige: KASKADE_ZWEIGE,
      wer: "Nina Brandt", drole: "master", grund: "storniert", planAbdruck: kaskadePlanAbdruck(plan()) });
    for (const z of ["chat", "dateien", "dateiindex", "tabellen"]) await zweigErledigt(KID, z);
    await zweigGescheitert(KID, "speicher", new Error("state:material"));
    const gesehen = [];
    setzeSchreibBeobachter((k) => gesehen.push(String(k)));
    let v;
    try { v = await kaskadeWiederaufnahmeVorschau(KID, { weeks: vorWochen(), akteur: MASTER }); }
    finally { setzeSchreibBeobachter(null); }
    expect(v.erlaubt, "la reprise renumérotait une SECONDE fois : refusée").toBe(false);
    expect(v.grund, "nommée").toContain(KASKADE_WIEDERAUFNAHME_POSITIONEN);
    expect(gesehen, "et l'aperçu n'a rien écrit").toEqual([]);
    expect(await offeneKaskaden(KASKADE_ART_BAUSTELLE), "l'intention reste ouverte, rien n'est abandonné").toHaveLength(1);
  });

  // ------ ⑩ La VRAIE garde de chargement, sur la vraie chaîne ------
  it("⑩ KETTE · S1 — la garde de chargement ne constate plus AUCUNE écriture de cette chaîne", async () => {
    await sol();
    await geste();
    bewaffneLadewache(null);
    setzeSchreibBeobachter(beobachteSchreiben);
    try {
      await offeneKaskadenHinweise(MASTER);
      // La file de constats est SÉQUENTIELLE : attendre un constat postérieur
      // garantit que les précédents sont écrits.
      await konstatiere("banc_spuelung", "n454");
      const geschrieben = (await liesKonstate())
        .filter((x) => x && x.art === "schreiben_beim_laden").map((x) => x.schluessel);
      expect(geschrieben, "le journal ne s'écrit plus au chargement").not.toContain(KASKADE_JOURNAL_KEY);
      expect(geschrieben, "l'audit non plus").not.toContain(BAUSTELLE_DELETE_AUDIT_KEY);
    } finally { setzeSchreibBeobachter(null); }
  });

  // ------ ⑪ SOURCE : le montage LIT, la reprise est un clic, la garde n'a pas été touchée ------
  it("⑪ SOURCE — l'effet de montage lit l'avis et ne rejoue rien ; la garde est armée, personne ne s'exempte d'elle", () => {
    const nu = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
    const LEISTE = nu(readFileSync(new URL("../../components/OfflineLeiste.jsx", import.meta.url), "utf8"));
    const effekt = (LEISTE.match(/useEffect\(\(\) => \{\s*if \(modus\(\) !== "team"\) return undefined;[\s\S]*?\}, \[\]\);/) || [""])[0];
    expect(effekt, "l'effet de montage existe").not.toBe("");
    expect(effekt, "il fait relire les faits, après la fenêtre de chargement (23.12.2026)").toMatch(/loeschResteKlaeren\(\)[\s\S]*?\}, 12000\)/);
    expect(effekt, "il ne rejoue plus rien").not.toMatch(/Wiederaufnehm|Wiederaufnahme|kaskadenGeste|kaskadenVormerken/);
    expect(effekt, "le retour du réseau relit l'avis").toMatch(/addEventListener\("online"/);
    expect(LEISTE, "aucune reprise dans la barre").not.toMatch(/Wiederaufnehm/);
    expect(nu(readFileSync(new URL("../../components/LoeschResteKarte.jsx", import.meta.url), "utf8")), "la reprise ne part que du bouton de la ligne").toMatch(/onClick=\{\(\) => fertigLoeschen\(/);

    const MAIN = nu(readFileSync(new URL("../../main.jsx", import.meta.url), "utf8"));
    expect(MAIN, "la fenêtre de chargement s'ouvre au démarrage").toMatch(/bewaffneLadewache\(\)/);
    expect(MAIN, "et le crochet d'écriture du storage porte la garde")
      .toMatch(/setzeSchreibBeobachter\(beobachteSchreiben\)/);
    expect(LADEFENSTER_MS, "la fenêtre de la garde est celle de la maison").toBe(8000);

    // AUCUNE EXEMPTION N'EST APPARUE.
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
