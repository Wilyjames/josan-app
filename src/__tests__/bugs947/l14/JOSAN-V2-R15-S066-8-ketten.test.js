// ============================================================
//  BUGS-947 · LOT L14 — JOSAN-V2-R15 (C-SUR) et S066-8 (MEDIUM).
//  `src/lib/ketten/repository.js` et `src/lib/ketten/kette.js`.
//
//  Le monde est celui des bancs S3 de la maison (`s3-kette-ersatz-vorbereiten`)
//  et il est INVENTE : « Karim Muster » absent le 02.10 a « Musterstadt »,
//  remplace par « Adel Muster ». Aucun vrai nom, aucun motif d'absence (le
//  sujet touche des donnees possiblement medicales). Tout passe par le vrai
//  magasin en mode demo, en memoire : aucune ecriture ne sort du banc.
//
//  R15 — deux refus ne disent pas « blockiert », et l'etape perdait son etat
//        en les recevant : `schon_erledigt` effacait un etat TERMINE, et
//        `kette_abgebrochen` ecrivait dans une chaine interrompue.
//  S066-8 — une etape defaite repartait a « zu_genehmigen » en GARDANT son
//        ancien oui, et la chaine interrompue manquait a `schrittUmkehrbar`.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { _resetDemo } from "../../../modules/notifications/repository.js";
import { planungRepository } from "../../../data/repositories/planung.js";
import { setSchreibRechteAktuell } from "../../../lib/roles.js";
import { kettenRepository as K, ketteId, definitionVon } from "../../../lib/ketten/repository.js";
import { KETTE_ABWESENHEIT } from "../../../lib/ketten/abwesenheit.js";
import { schrittUmkehrbar, schrittStand } from "../../../lib/ketten/kette.js";

const ABWESEND = "Karim Muster";
const ERSATZ = "Adel Muster";
const TAG = "KW40-26";
const DATUM = "2026-10-02";
const POS = { block: 0, tag: 4, pi: 0 };

const KONTEXT = {
  ...POS, weekTag: TAG, sid: "sid-musterstadt-1", baustelle: "Musterstadt",
  abwesender: ABWESEND, ersatz: ERSATZ, ersatzMaId: "ma-adel",
  funktion: "150 SA", datum: DATUM,
};

const welt = () => ({
  tag: TAG, monday: "2026-09-28",
  blocks: [{
    titles: ["", "", "", "", "Musterstadt", "", ""],
    days: [{}, {}, {}, {},
      { uhrzeit: "22:00-06:00", kunde: "Musterbahn Beispiel", anr: "A-9001", sid: "sid-musterstadt-1" },
      {}, {}],
    pers: [
      { perDay: [{}, {}, {}, {}, { gemeldet: ABWESEND, maId: "ma-karim", funktion: "150 SA" }, {}, {}] },
      { perDay: [{}, {}, {}, {}, { gemeldet: "Nora Beispiel", maId: "ma-nora", funktion: "100 SiPO" }, {}, {}] },
    ],
  }],
});

/** La lage que l'appelant est seul a pouvoir lire (voir le banc S3). */
const LAGE = { darfEingeplant: () => true, kundenregelGeprueft: true };
const ID = ketteId(KETTE_ABWESENHEIT, KONTEXT);
const DEF = () => definitionVon(KETTE_ABWESENHEIT);
const log = async (aktion) => (await sGet("state:eventlog", [])).filter((e) => e.aktion === aktion);
const wocheLesen = () => planungRepository.readWeek(TAG);

/** Le dossier ouvert, l'etape 1 approuvee et EXECUTEE : « plan_ersetzen » est
 *  la seule etape reversible dont la porte de retour existe. */
async function etappeEinsErledigt() {
  await K.vorbereiten({ kette: KETTE_ABWESENHEIT, kontext: KONTEXT });
  await K.freigeben({ ketteId: ID, schritte: ["plan_ersetzen"] });
  const w = await wocheLesen();
  const r = await K.schrittAusfuehren({ ketteId: ID, schritt: "plan_ersetzen", woche: w, ...LAGE });
  expect(r.art, "l'etape 1 n'a pas abouti : le banc ne prouverait rien").toBe("erledigt");
  return r;
}

beforeEach(async () => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  _resetDemo();
  // La semaine passe par SA PORTE : `readWeek` deplie ce que `writeWeek` plie,
  // et une semaine posee a la main par `sSet` se relit entierement vide.
  await planungRepository.writeWeek(TAG, welt());
  await sSet("state:antraege", [
    { id: "antrag-muster-1", typ: "Urlaub", name: ABWESEND, von: DATUM, bis: DATUM, status: "genehmigt" },
  ]);
  setVerlaufAkteur({ name: "Gerda Muster", drole: "einsatzleiter" });
});
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); setDemo(false); });

// ------------------------------------------------------------
//  R15 ① UN SECOND CLIC SUR UNE ETAPE FAITE NE LA FAIT PLUS RECULER.
// ------------------------------------------------------------
describe("R15 · une etape TERMINEE ne retombe pas a « blockiert »", () => {
  it("le second passage rend son refus, et l'etape reste erledigt avec son resultat", async () => {
    // LE DEFAUT. `schon_erledigt` tombait dans la branche generique qui ecrit
    // « blockiert » : un second clic, ou le rejeu d'une file hors-ligne,
    // faisait RECULER une etape reussie, et son `ergebnis` n'avait plus
    // d'etape pour le porter.
    const premier = await etappeEinsErledigt();
    const erg = schrittStand(premier.kette, "plan_ersetzen").ergebnis;
    expect(erg, "l'etape 1 n'a pas pose de resultat").toBeTruthy();

    const w = await wocheLesen();
    const zweit = await K.schrittAusfuehren({ ketteId: ID, schritt: "plan_ersetzen", woche: w, ...LAGE });
    expect(zweit.refus.code).toBe("schon_erledigt");

    // Le dossier rendu avec le refus porte l'etat REEL, pas un etat efface.
    const st = schrittStand(zweit.kette, "plan_ersetzen");
    expect(st.stand).toBe("erledigt");
    expect(st.ergebnis).toEqual(erg);
    expect(st.refus).toBeFalsy();

    // Et le magasin dit la meme chose que ce qui a ete rendu.
    const frisch = schrittStand((await K.holen(ID)), "plan_ersetzen");
    expect(frisch.stand).toBe("erledigt");
    expect(frisch.ergebnis).toEqual(erg);
  });

  it("rien n'est TRACE : il n'y a pas de fait neuf a tracer", async () => {
    await etappeEinsErledigt();
    const avant = (await log("kette_schritt_blockiert")).length;
    const w = await wocheLesen();
    await K.schrittAusfuehren({ ketteId: ID, schritt: "plan_ersetzen", woche: w, ...LAGE });
    expect((await log("kette_schritt_blockiert")).length).toBe(avant);
    expect(avant).toBe(0);
  });
});

// ------------------------------------------------------------
//  R15 ② UNE CHAINE INTERROMPUE NE SE LAISSE PLUS ECRIRE.
// ------------------------------------------------------------
describe("R15 · interrompre « n'efface rien », donc n'ecrit plus rien non plus", () => {
  it("une etape d'une chaine interrompue rend son refus sans etre reecrite", async () => {
    await K.vorbereiten({ kette: KETTE_ABWESENHEIT, kontext: KONTEXT });
    await K.freigeben({ ketteId: ID, schritte: ["plan_ersetzen"] });
    const ab = await K.abbrechen({ ketteId: ID, grund: "Kunde hat die Schicht abgesagt.", drole: "master" });
    expect(ab.art).toBe("abgebrochen");
    const vorher = schrittStand(ab.kette, "plan_ersetzen");

    const w = await wocheLesen();
    const r = await K.schrittAusfuehren({ ketteId: ID, schritt: "plan_ersetzen", woche: w, ...LAGE });
    expect(r.refus.code).toBe("kette_abgebrochen");

    // L'etape garde son etat et son oui : rien n'a ete ecrit dans le dossier.
    const st = schrittStand((await K.holen(ID)), "plan_ersetzen");
    expect(st.stand).toBe(vorher.stand);
    expect(st.freigabe).toEqual(vorher.freigabe);
    expect(st.refus).toBeFalsy();
    expect((await log("kette_schritt_blockiert")).length).toBe(0);
  });

  it("l'autre refus, lui, DIT toujours « blockiert » — la correction n'a pas tout mis au silence", async () => {
    // LA GARDE. « blockiert » veut dire : l'etape ATTEND que la lage le
    // permette, et elle se reprend telle quelle. Sans oui, c'est bien ce
    // refus-la qui doit s'ecrire, avec sa trace.
    await K.vorbereiten({ kette: KETTE_ABWESENHEIT, kontext: KONTEXT });
    const w = await wocheLesen();
    const r = await K.schrittAusfuehren({ ketteId: ID, schritt: "plan_ersetzen", woche: w, ...LAGE });
    expect(r.refus.code).toBe("ohne_freigabe");
    const st = schrittStand((await K.holen(ID)), "plan_ersetzen");
    expect(st.stand).toBe("blockiert");
    expect(st.refus.code).toBe("ohne_freigabe");
    expect((await log("kette_schritt_blockiert")).length).toBe(1);
  });
});

// ------------------------------------------------------------
//  S066-8 ① CE QUI EST DEFAIT REDEMANDE UN OUI.
// ------------------------------------------------------------
describe("S066-8 · une etape defaite ne garde pas son ancien oui", () => {
  it("apres le retour, « zu_genehmigen » n'est plus un mot sans garde derriere", async () => {
    // LE DEFAUT. L'etape repartait a « zu_genehmigen » en gardant `freigabe`.
    // Or `schrittAusfuehrbar` ne demande qu'un `freigabe` POSE : une etape
    // defaite se rejouait donc sans qu'on la reapprouve.
    const premier = await etappeEinsErledigt();
    expect(schrittStand(premier.kette, "plan_ersetzen").freigabe).toBeTruthy();

    const w = await wocheLesen();
    const zu = await K.schrittZurueckziehen({ ketteId: ID, schritt: "plan_ersetzen",
      grund: "Falsche Zelle erwischt.", woche: w });
    expect(zu.art).toBe("zurueckgezogen");

    const st = schrittStand((await K.holen(ID)), "plan_ersetzen");
    expect(st.stand).toBe("zu_genehmigen");
    expect(st.freigabe, "l'ancien oui a survecu au retour").toBeNull();

    // LA CONSEQUENCE, mesuree : le rejeu est refuse faute de oui.
    const w2 = await wocheLesen();
    const rejeu = await K.schrittAusfuehren({ ketteId: ID, schritt: "plan_ersetzen", woche: w2, ...LAGE });
    expect(rejeu.refus.code).toBe("ohne_freigabe");
  });

  it("et l'ancien oui reste dans la TRACE : il n'est pas nie, il est perime", async () => {
    await etappeEinsErledigt();
    const w = await wocheLesen();
    await K.schrittZurueckziehen({ ketteId: ID, schritt: "plan_ersetzen",
      grund: "Falsche Zelle erwischt.", woche: w });
    const frei = await log("kette_schritt_freigegeben");
    expect(frei.length, "le oui d'origine a disparu du Verlauf").toBe(1);
    expect((await log("kette_schritt_zurueckgezogen")).length).toBe(1);
  });

  it("ORDRE 2 · un NOUVEAU oui, et l'etape SE REJOUE — l'ecran redemande l'accord", async () => {
    // ------------------------------------------------------------
    //  CES DEUX CAS MESURAIENT L INVERSE, ET C ETAIT VOULU. Ils epinglaient un
    //  cul-de-sac que j avais trouve en ecrivant le banc de S066-8 et que je
    //  n avais PAS corrige : hors de mon fichier de lot, et la correction
    //  evidente aurait re-valide la lage en silence. Je l avais donc mesure TEL
    //  QU IL ETAIT, en ecrivant : « le jour ou la maison change ce
    //  comportement, ce cas rougit et on vient le lire — c est voulu. »
    //  **le propriétaire a tranche le 16.10.2026 : c est ce jour-la.** Les deux cas
    //  portent maintenant la regle.
    //
    //  LE CUL-DE-SAC : l aller reposait `kette.basis` sur la lage d APRES le
    //  geste ; le retour remettait la cellule comme avant mais pas `basis`. La
    //  signature decrivait un plan qui n existait plus, `schrittAusfuehrbar`
    //  refusait `basis_veraendert` a chaque essai, et `vorbereiten` ne reposait
    //  pas la base une fois la chaine commencee. Defaire puis refaire etait
    //  impossible, et le motif affiche parlait d un changement de lage alors
    //  que la lage etait revenue a son point de depart.
    //
    //  POURQUOI CELA NE DESSERRE RIEN : la base est reposee, MAIS l etape
    //  repart avec `freigabe: null` (S066-8). Il faut donc un oui NEUF, donne
    //  sur la lage telle qu elle est maintenant. C est la voie que j avais
    //  recommandee contre celle qui aurait affaibli la garde — et le cas
    //  suivant mesure que la garde mord toujours sans ce oui.
    // ------------------------------------------------------------
    await etappeEinsErledigt();
    const w = await wocheLesen();
    const zu = await K.schrittZurueckziehen({ ketteId: ID, schritt: "plan_ersetzen",
      grund: "Falsche Zelle erwischt.", woche: w });
    expect(zu.art).toBe("zurueckgezogen");

    // LA BASE EST REPOSEE sur la lage d apres le retour, et elle est TRACEE :
    // sans cette trace, un accord couvrirait une lage introuvable.
    const trace = (await log("kette_schritt_zurueckgezogen"))[0];
    expect(trace.details.basis_neu, "la base reposee ne se lit pas au journal").toBeTruthy();

    // Et le oui a bien saute : c est ce qui empeche la re-validation silencieuse.
    expect(schrittStand((await K.holen(ID)), "plan_ersetzen").freigabe).toBeNull();

    // LE REJEU ABOUTIT, avec un oui neuf.
    await K.freigeben({ ketteId: ID, schritte: ["plan_ersetzen"] });
    const r = await K.schrittAusfuehren({ ketteId: ID, schritt: "plan_ersetzen",
      woche: await wocheLesen(), ...LAGE });
    expect(r.art, "l'etape defaite ne se rejoue toujours pas").toBe("erledigt");
  });

  it("ORDRE 2 · et SANS oui neuf, la garde mord toujours : aucune re-validation muette", async () => {
    // LE POINT QUI FAIT QUE LA CORRECTION N EST PAS UN ASSOUPLISSEMENT.
    // Reposer la base SEULE aurait laisse passer l ancien accord. Ici on
    // repose la base et on retire le oui : le rejeu immediat est donc refuse,
    // et il est refuse POUR LA BONNE RAISON — le oui manque, pas la lage.
    await etappeEinsErledigt();
    const w = await wocheLesen();
    await K.schrittZurueckziehen({ ketteId: ID, schritt: "plan_ersetzen",
      grund: "Falsche Zelle erwischt.", woche: w });
    const r = await K.schrittAusfuehren({ ketteId: ID, schritt: "plan_ersetzen",
      woche: await wocheLesen(), ...LAGE });
    expect(r.refus.code).toBe("ohne_freigabe");
    expect(r.refus.code, "le motif parle encore d'une lage qui n'a pas bouge")
      .not.toBe("basis_veraendert");
    // Et la garde de base n'a pas ete desarmee pour autant : une lage qui
    // bouge VRAIMENT (un collegue qui ecrit ailleurs) la reveille. Mesure a
    // part dans les bancs S3 de la maison, qui restent verts.
  });
});

// ------------------------------------------------------------
//  S066-8 ② LA CHAINE INTERROMPUE MANQUAIT A `schrittUmkehrbar`.
// ------------------------------------------------------------
describe("S066-8 · schrittUmkehrbar refuse la chaine interrompue", () => {
  it("le plan d'une chaine abandonnee ne se laisse plus reecrire par un retour", async () => {
    // LE DEFAUT, a sa source. `schrittAusfuehrbar` et `schrittWiederholbar`
    // refusaient deja `kette_abgebrochen` ; `schrittUmkehrbar` l'oubliait. Le
    // retour de l'etape 1 reecrivait donc la cellule d'une chaine interrompue.
    const premier = await etappeEinsErledigt();
    const ab = await K.abbrechen({ ketteId: ID, grund: "Kunde hat die Schicht abgesagt.", drole: "master" });
    expect(ab.art).toBe("abgebrochen");

    // La fonction PURE, d'abord : c'est la que la regle vit.
    const u = schrittUmkehrbar(DEF(), ab.kette, "plan_ersetzen");
    expect(u.refus.code).toBe("kette_abgebrochen");

    // Puis la porte, qui la lit : le plan ne bouge pas.
    const avant = (await wocheLesen());
    const r = await K.schrittZurueckziehen({ ketteId: ID, schritt: "plan_ersetzen",
      grund: "Doch nicht.", woche: avant });
    expect(r.refus.code).toBe("kette_abgebrochen");
    const nach = await wocheLesen();
    expect(nach.blocks[0].pers[0].perDay[4].gemeldet)
      .toBe(avant.blocks[0].pers[0].perDay[4].gemeldet);
    // Et ce qui etait fait reste fait : interrompre n'efface rien (§6).
    expect(schrittStand((await K.holen(ID)), "plan_ersetzen").stand).toBe("erledigt");
    expect(premier.art).toBe("erledigt");
  });

  it("sans interruption, le retour reste possible : les trois autres refus n'ont pas bouge", async () => {
    await K.vorbereiten({ kette: KETTE_ABWESENHEIT, kontext: KONTEXT });
    const k = await K.holen(ID);
    // Une etape jamais faite ne se defait pas.
    expect(schrittUmkehrbar(DEF(), k, "plan_ersetzen").refus.code).toBe("nichts_zu_wiederholen");
    // Une etape inconnue se nomme comme telle.
    expect(schrittUmkehrbar(DEF(), k, "nichts").refus.code).toBe("unbekannt");
    // Et une etape faite mais declaree NON reversible garde son motif ecrit.
    const fertig = { ...k, schritte: k.schritte.map((s) => (s.code === "informationen"
      ? { ...s, stand: "erledigt" } : s)) };
    const u = schrittUmkehrbar(DEF(), fertig, "informationen");
    expect(u.refus.code).toBe("nicht_umkehrbar");
    expect(u.refus.grund).toBe("kette.unumkehrbar.nachricht");
  });
});
