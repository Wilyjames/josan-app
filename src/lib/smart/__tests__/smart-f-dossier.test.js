// ============================================================
//  SMART · LOT F — LE BANC DU DOSSIER DE DÉCISION.
//  (Concept version 2, §8 : « L'interconnexion : le dossier de décision
//  comme fil ».)
//
//  CE QU'IL DÉFEND, dans l'ordre.
//   ① LE DOSSIER NE CRÉE RIEN. Chaque morceau vient d'un producteur qui
//     existe : la file, son catalogue, le Kompass, les dimensions, la chaîne,
//     le Verlauf. Les cas appellent la source d'origine et comparent — si le
//     dossier se mettait à juger par lui-même, les deux divergeraient.
//   ② UN SEUL ÉVÉNEMENT, UN SEUL DOSSIER (§8.2 : « trois tâches différentes
//     ne naissent plus d'un même événement »). Les conséquences sont les
//     AUTRES tâches du même objet, jamais la tâche elle-même, jamais un
//     « nicht gemessen ».
//   ③ TROIS ÉTATS PARTOUT. Une source absente dit `quelle_fehlt`, et une
//     section muette porte toujours son motif. Un silence sans motif se lit
//     comme une absence de fait.
//   ④ LE DOSSIER SE FERME SUR UN FAIT (§8.3), jamais sur un clic : une tâche
//     qui a quitté la file EST un dossier clos, et ce n'est pas une erreur.
//
//  LE MONDE EST INVENTÉ, et il le dit : ni personne, ni chantier, ni client
//  réels. Il est bâti sur le même modèle que celui du banc D1 de la file.
// ============================================================
import { describe, it, expect } from "vitest";
import { dossierFuer, dossierStandLesen, DOSSIER_GRUND, abschlussLuecken } from "../dossier.js";
import { entscheidungenFuer, regelVon } from "../../entscheidungen.js";
import { ABSCHLUSS_BEDINGUNG, aufschubFuer } from "../../kompass.js";
import { dimensionVonRegel, DIMENSION_IDS } from "../dimensionen.js";
import { DROLE_LABEL } from "../../roles.js";

const JETZT = "2026-09-20T08:00:00.000Z";
const SID = "s1-dossier-erfunden";

/** La vacation de la recette. Rien de réel : le chantier, la personne et
 *  l'auteur sont inventés, et le nom le dit. */
const SCHICHT = {
  sid: SID, baustelle: "Flapo (erfunden)", titel: "AC23", tag: "2026-09-21",
  beginn: "2026-09-21T06:00:00.000Z",
  autor: "Dispo (erfunden)", zeit: "2026-09-19T17:30:00.000Z",
  person: "M. Ohlsen (erfunden)",
};

/** Un monde entièrement MESURÉ, où deux sources portent un fait SUR LA MÊME
 *  vacation : c'est exactement la situation du §8.2, un événement dont les
 *  conséquences se répandent dans d'autres modules. */
function welt(zusatz = {}) {
  return {
    jetzt: JETZT,
    problemSchichten: [], lnFehlt: [], lnAbgelehnt2x: [], schichtUnbestaetigt: [],
    kraftstoffOffen: 0, belegeFehlen: 0, maNichtPlanbar: 0, todosUeberfaellig: 0,
    einweisungFehlt: [SCHICHT],
    kontrolleOffen: [], abwesenheitOffen: [],
    materialNichtBereit: [SCHICHT],
    unterkunftFehlt: [], fahrtNachPlanaenderung: [], lohnIstAbweichung: [],
    fahrzeugTuevLaeuftAb: [], fuehrerscheinLaeuftAb: [],
    materialRueckgabeUeberfaellig: [], monatNichtAbschliessbar: [],
    berichtKritisch: [], todosBlockiert: [], lohnAbrechnungUngesehen: [],
    ...zusatz,
  };
}

const PROFIL = "master";
/** La première tâche MESURÉE du monde, comme l'écran la prendrait. */
const ersteAufgabe = (w = welt()) =>
  entscheidungenFuer(PROFIL, w).find((e) => !e.nichtGemessen) || null;

describe("SMART · F · les trois états de la porte", () => {
  it("①  sans monde, sans profil, sans tâche : trois refus nommés, jamais un vide", () => {
    expect(dossierFuer("x", {})).toMatchObject({ gelesen: false, grund: "quelle_fehlt" });
    expect(dossierFuer("x", { welt: {} })).toMatchObject({ gelesen: false, grund: "ohne_profil" });
    const d = dossierFuer("inconnue", { welt: welt(), profil: PROFIL });
    expect(d.gelesen).toBe(false);
    expect(d.grund).toBe("nicht_gefunden");
    // §8.3 : une tâche qui a quitté la file EST un dossier clos. Ce n'est pas
    // une erreur, et l'écran doit pouvoir le dire.
    expect(d.geschlossen).toBe(true);
    for (const g of ["quelle_fehlt", "ohne_profil", "nicht_gefunden"])
      expect(DOSSIER_GRUND[g], `le motif « ${g} » a sa phrase`).toBeTruthy();
  });

  it("②  le profil est EXIGÉ : la file porte des droits, rien ne la bornerait ici", () => {
    const e = ersteAufgabe();
    expect(e, "le monde inventé porte bien une tâche").toBeTruthy();
    expect(dossierFuer(e.id, { welt: welt() }).grund).toBe("ohne_profil");
    expect(dossierFuer(e.id, { welt: welt(), profil: PROFIL }).gelesen).toBe(true);
  });

  it("③  chaque section muette porte son motif, et aucune ne ment", () => {
    const e = ersteAufgabe();
    // Ni chaîne, ni Verlauf, ni reports : trois sections doivent se taire EN
    // LE DISANT.
    const d = dossierFuer(e.id, { welt: welt(), profil: PROFIL });
    for (const [nom, sec] of [["kette", d.kette], ["verlauf", d.verlauf], ["aufschub", d.aufschub]]) {
      expect(sec.gelesen, `« ${nom} » prétend avoir lu une source absente`).toBe(false);
      expect(sec.grund, `« ${nom} » est muette sans dire pourquoi`).toBe("quelle_fehlt");
    }
    const stand = dossierStandLesen(d);
    expect(stand.gesamt).toBe(7);
    expect(stand.ungelesen).toBe(3);
    expect(stand.gelesen).toBe(4);
  });
});

describe("SMART · F · le dossier n'établit aucun fait", () => {
  it("④  la tête est la tâche de la file, mot pour mot", () => {
    const e = ersteAufgabe();
    const d = dossierFuer(e.id, { welt: welt(), profil: PROFIL });
    expect(d.kopf.regel).toBe(e.regel);
    expect(d.kopf.text).toBe(e.text);
    expect(d.kopf.ursache).toBe(e.ursache);
    expect(d.kopf.schwere).toBe(e.schwere);
    // La phrase reste nue : le nombre et les noms voyagent à côté.
    expect(d.kopf.text).not.toMatch(/\d/);
    // La dimension vient du catalogue, pas d'un mot inventé ici.
    expect(d.kopf.dimension).toBe(dimensionVonRegel(e.regel).id);
    expect(DIMENSION_IDS).toContain(d.kopf.dimension);
  });

  it("⑤  l'origine recopie le catalogue et la preuve, sans inventer d'auteur", () => {
    const e = ersteAufgabe();
    const d = dossierFuer(e.id, { welt: welt(), profil: PROFIL });
    const r = regelVon(e.regel);
    expect(d.ursprung.quellen).toEqual([...r.quellen]);
    expect(d.ursprung.herkunft).toBe(r.herkunft);
    // L'auteur et l'heure ne sont là QUE parce que l'objet les portait.
    expect(d.ursprung.autor).toBe(SCHICHT.autor);
    expect(d.ursprung.zeit).toBe(SCHICHT.zeit);
    // Et sur un objet qui n'en porte pas, ils restent `null` — jamais une
    // date calculée à partir de rien.
    const sansAutor = { ...SCHICHT, autor: undefined, zeit: undefined };
    const w2 = welt({ einweisungFehlt: [sansAutor], materialNichtBereit: [] });
    const e2 = entscheidungenFuer(PROFIL, w2).find((x) => !x.nichtGemessen);
    const d2 = dossierFuer(e2.id, { welt: w2, profil: PROFIL });
    expect(d2.ursprung.autor).toBe(null);
    expect(d2.ursprung.zeit).toBe(null);
  });

  it("⑥  les participants sont nommés par la matrice, et un inconnu garde son code", () => {
    const e = ersteAufgabe();
    const d = dossierFuer(e.id, { welt: welt(), profil: PROFIL });
    const moi = d.beteiligte.profile.find((p) => p.code === e.besitzer);
    expect(moi, "le responsable de la règle est participant").toBeTruthy();
    expect(moi.label).toBe(DROLE_LABEL[e.besitzer]);
    expect(moi.bekannt).toBe(true);
  });

  it("⑦  la clôture est la condition du Kompass, et le manque se compterait", () => {
    const e = ersteAufgabe();
    const d = dossierFuer(e.id, { welt: welt(), profil: PROFIL });
    expect(d.abschluss.bedingung).toBe(ABSCHLUSS_BEDINGUNG[e.regel]);
    expect(d.abschluss.faktNochDa).toBe(true);
    expect(d.abschluss.geschlossen).toBe(false);
    // Aujourd'hui les vingt-neuf règles ont toutes leur condition. Si une
    // règle neuve arrivait sans la sienne, ce compte la nommerait au lieu de
    // la laisser passer en silence.
    expect(abschlussLuecken(), `règles sans condition : ${abschlussLuecken().join(", ")}`).toEqual([]);
  });
});

describe("SMART · F · un seul événement, un seul dossier", () => {
  it("⑧  les conséquences sont les AUTRES tâches du même objet", () => {
    const e = ersteAufgabe();
    const d = dossierFuer(e.id, { welt: welt(), profil: PROFIL });
    expect(d.folgen.gelesen).toBe(true);
    // Deux sources portent un fait sur la MÊME vacation : l'une est la tâche
    // ouverte, l'autre est sa conséquence.
    expect(d.folgen.anzahl, "le monde inventé porte bien une conséquence").toBeGreaterThan(0);
    const ids = d.folgen.gruppen.flatMap((g) => g.eintraege.map((x) => x.id));
    expect(ids, "on ne se compte pas comme sa propre suite").not.toContain(e.id);
    // Chaque conséquence porte de quoi y aller, et sa vue est celle que la
    // file a posée pour CE profil.
    const erreichbar = new Set(entscheidungenFuer(PROFIL, welt()).map((x) => x.ziel));
    for (const g of d.folgen.gruppen) {
      expect(DIMENSION_IDS, `groupe « ${g.dimension} »`).toContain(g.dimension);
      for (const x of g.eintraege) {
        expect(x.ziel.view, "une conséquence sans destination").toBeTruthy();
        expect(erreichbar.has(x.ziel.view), `vue hors matrice : ${x.ziel.view}`).toBe(true);
        expect(x.text, "la phrase reste nue").not.toMatch(/\d/);
      }
    }
  });

  it("⑨  un « nicht gemessen » n'est PAS une conséquence", () => {
    // Un inconnu n'est pas une suite : c'est une source qui n'a pas répondu,
    // et elle figure là où elle doit figurer, dans l'état de la lecture.
    const w = welt({ kontrolleOffen: undefined });   // une source qui se tait
    const e = entscheidungenFuer(PROFIL, w).find((x) => !x.nichtGemessen);
    const stumm = entscheidungenFuer(PROFIL, w).filter((x) => x.nichtGemessen);
    expect(stumm.length, "le monde porte bien un inconnu").toBeGreaterThan(0);
    const d = dossierFuer(e.id, { welt: w, profil: PROFIL });
    const ids = d.folgen.gruppen.flatMap((g) => g.eintraege.map((x) => x.id));
    for (const s of stumm)
      expect(ids, `« ${s.regel} » est un inconnu, pas une conséquence`).not.toContain(s.id);
  });
});

describe("SMART · F · la chaîne, le journal et les reports", () => {
  it("⑩  la chaîne est RECOPIÉE, et un refus de la porte se dit", () => {
    const e = ersteAufgabe();
    const ketten = {
      kette: { kette: "abwesenheit", stand: "laeuft", schritte: [
        { code: "plan_ersetzen", stand: "erledigt", bedingungCode: "ersatz_im_plan" },
        { code: "unterkunft_fahrt", stand: "offen", zugewiesen: "unterkunft", bedingungCode: "unterkunft_geprueft" },
      ] },
      beobachtet: { ersatz_im_plan: true, unterkunft_geprueft: false },
      abschluss: { offen: ["unterkunft_geprueft"] }, zaehler: { erledigt: 1, gesamt: 2 },
    };
    const d = dossierFuer(e.id, { welt: welt(), profil: PROFIL, ketten });
    expect(d.kette.gelesen).toBe(true);
    expect(d.kette.schritte).toHaveLength(2);
    // L'état de chaque condition vient de `beobachtet`, le verdict de la
    // chaîne sur elle-même. Le refaire ici donnerait deux états pour une étape.
    expect(d.kette.schritte[0].erfuellt).toBe(true);
    expect(d.kette.schritte[1].erfuellt).toBe(false);
    expect(d.kette.schritte[1].zugewiesen).toBe("unterkunft");
    // Le porteur de l'étape devient participant.
    expect(d.beteiligte.profile.some((p) => p.code === "unterkunft")).toBe(true);
    // Une porte qui REFUSE rend son refus, pas un dossier : on le DIT.
    const refus = dossierFuer(e.id, { welt: welt(), profil: PROFIL,
      ketten: { refus: { code: "kette_unbekannt" } } });
    expect(refus.kette.gelesen).toBe(false);
    expect(refus.kette.refus).toBeTruthy();
  });

  it("⑪  le journal ne garde que ce qui vise CE dossier, dans l'ordre", () => {
    const e = ersteAufgabe();
    const verlauf = [
      { id: "v3", ts: "2026-09-20T10:00:00.000Z", aktion: "aufgabe_uebernommen", ref: { entscheidung: e.id }, akteur: "A (erfunden)" },
      { id: "v1", ts: "2026-09-19T09:00:00.000Z", aktion: "dossier_geoeffnet", ref: e.id, akteur: "B (erfunden)" },
      { id: "vX", ts: "2026-09-19T12:00:00.000Z", aktion: "autre_chose", ref: "une-autre-id", akteur: "C (erfunden)" },
      { id: "vY", ts: "2026-09-19T13:00:00.000Z", aktion: "sans_ref", ref: null, akteur: "D (erfunden)" },
    ];
    const d = dossierFuer(e.id, { welt: welt(), profil: PROFIL, verlauf });
    expect(d.verlauf.gelesen).toBe(true);
    // Deux formes de `ref` reconnues (chaîne et objet), les autres écartées.
    expect(d.verlauf.eintraege.map((x) => x.id)).toEqual(["v1", "v3"]);
    // Le journal est rendu le plus récent d'abord ; le dossier se lit DANS
    // L'ORDRE, du premier geste au dernier.
    expect(d.verlauf.eintraege[0].aktion).toBe("dossier_geoeffnet");
  });

  it("⑫  les reports viennent d'`aufschubFuer`, pas d'une seconde lecture", () => {
    const e = ersteAufgabe();
    const aufschuebe = [];
    const d = dossierFuer(e.id, { welt: welt(), profil: PROFIL, aufschuebe, jetzt: JETZT });
    expect(d.aufschub.gelesen).toBe(true);
    const direkt = aufschubFuer(e, aufschuebe, JETZT);
    expect(d.aufschub.vertagt).toBe(direkt.vertagt);
    expect(d.aufschub.ablehnungen).toEqual(direkt.ablehnungen);
    // Sans la source, la section se tait au lieu de dire « aucun report ».
    expect(dossierFuer(e.id, { welt: welt(), profil: PROFIL }).aufschub.gelesen).toBe(false);
  });
});
