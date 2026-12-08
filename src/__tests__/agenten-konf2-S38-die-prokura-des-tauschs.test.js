// ============================================================
//  S38 · CONFIRMATION KONF2 — « Die Matrix wird geregelt : wer bestätigt
//  STELLVERTRETEND » (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md l.1478)
//
//  D'OÙ VIENT CE BANC. La confirmation à l'écran du 05.09 (voie3,
//  docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05-KONF2/S38.confirm.json) rend
//  ROUGE. Deux des cinq lignes de 38.fix.json — les trois portes réseau et la
//  quatrième copie recopiée en dur — n'ont PAS pu être jouées faute d'une
//  ligne « non confirmée » à l'écran ; la cinquième — `tauschAntwortFehler`
//  lit la surcharge du domaine — exige un Antrag Schichttausch approuvé sur
//  une Schicht déjà passée, situation absente de la narration S38 et jamais
//  fabriquée. Le mesureur l'a écrit sans détour : « vérifiée au code et au
//  banc, PAS à l'écran ce passage ».
//
//  ET EN ALLANT LA CHERCHER, ON TROUVE AUTRE CHOSE — un défaut que ni la
//  vague de correction ni la confirmation n'avaient vu, parce qu'il ne vit ni
//  dans la porte ni dans l'écran, mais dans les six lignes ENTRE LES DEUX.
//
//  LA PROCURATION DU SCHICHTTAUSCH S'ÉCRIVAIT SANS SA SIGNATURE.
//  `tauschAnwenden` (App.jsx) franchit `tauschAntwortFehler` en déclarant le
//  geste `stellvertretend:true` — c'est l'Einsatzleitung qui inscrit, le
//  commentaire du n°70 le dit mot pour mot : « c'est elle qui vient de
//  cliquer ». Puis il appelait `bestaetigungRepository.antwort(…)` NU :
//  sans `stellvertretend`, sans `erfasstVon`. Or le magasin ne pose
//  `eintrag.stellvertretend` / `eintrag.erfasst_von` que si on les lui passe
//  (repository.js l.135-139), et sans le drapeau il écrit au Verlauf
//  `akteur: name` — LE NOM DU SALARIÉ (l.156-157).
//
//  CE QUE ÇA VALAIT EN VRAI, sur trois surfaces d'écran :
//    · Personalakte / Verwaltung « Bestätigungen » — `bestaetigungenVon` lit
//      `e.stellvertretend` et `e.erfasst_von` ; `BestaetigungenTab` l.71
//      compte les lignes vertretenes et l.129 remplit la colonne « wer hat
//      bestätigt ». L'échange y passait pour une confirmation donnée EN
//      PERSONNE par un homme qui n'avait rien signé.
//    · `SchichtBestaetigung.jsx` l.102 — aucun badge de procuration chez le
//      repreneur.
//    · le Verlauf — la ligne portait le nom de l'homme, pas celui du profil
//      qui avait cliqué.
//  C'est EXACTEMENT le défaut que R09/A13 a fermé de l'autre côté
//  (befehle.js l.164-169, banc `agenten-axe-r09-a1-a13-a15-prokura-und-spur`
//  it « la procuration signe du nom de l'EINSATZPLANNER ») ; il vivait encore
//  ici, chez le SEUL appelant direct du magasin.
//
//  CE BANC NE TOUCHE AUCUNE BASE : magasin mémoire (`MEM` + `setDemo`), les
//  mêmes fonctions que l'écran, aucun DOM.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sGet } from "../lib/storage.js";
import { verlaufListe, setVerlaufAkteur, akteurPerson } from "../lib/verlauf.js";
import { bestaetigungRepository, CONF2_KEY } from "../modules/bestaetigung/repository.js";
import { wKey } from "../modules/bestaetigung/logic.js";
import { bestaetigungenVon } from "../modules/verwaltung/bestaetigungenAkte.js";
import { darfSchreiben } from "../lib/roles.js";
// ④ (06.09) — les deux fonctions que l'écran appelle vraiment autour de la
// porte : celle qui ÉCRIT le plan, et celle que la paie lit ensuite.
import { tauschImPlan } from "../modules/antraege/index.js";
import { weekEinsaetze } from "../lib/woche.js";

// App.jsx est un module d'ÉCRAN : il monte `window.storage` au chargement. La
// maison n'a pas de jsdom — on pose le strict minimum avant l'import, comme
// dans `agenten-finition-tausch-tor-34`. `tauschAntwortFehler` est PURE.
globalThis.window = globalThis.window || globalThis;
globalThis.localStorage = globalThis.localStorage
  || { getItem: () => null, setItem() {}, removeItem() {}, clear() {} };
globalThis.addEventListener = globalThis.addEventListener || (() => {});
globalThis.removeEventListener = globalThis.removeEventListener || (() => {});
const { tauschAntwortFehler } = await import("../legacy/App.jsx");

const APP = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");

// ------------------------------------------------------------
//  Le sol du scénario. Préfixe P-KETTE partout : aucun des 66 réels.
// ------------------------------------------------------------
const MA = "P-KETTE-MA2-V0 Öztürk";          // le REPRENEUR (celui pour qui on signe)
const EL = "Sandra Keller";                   // l'Einsatzleitung qui clique
const TAG = "21.09-27.09.26";
const SKEY = "b0_p0_d3";                      // jeudi, première position du Kasten
const SNAP = { b: "P-KETTE-B-A2-04", v: "07:00-16:05" };
const TAUSCH_GRUND = `Schichttausch: übernommen von P-KETTE-MA1 (Zusage ${"05.09.2026"})`;

// Le magasin d'overrides du domaine `bestaetigung` — celui que la
// Geschäftsführung règle dans Stammdaten → Schreibrechte.
const OHNE = null;                                                            // 07 h 50
const NACH_OKTROI = { bestaetigung: ["master", "chefin", "einsatzleiter", "teamleiter"] }; // 07 h 55

// La phrase EXACTE que le mesureur a lue à l'écran le 05.09 à 21 h 26
// (S38.confirm.json, acte ③) — un seul texte pour la porte et pour l'écran.
const REFUS = "Nachträglich bestätigt nur die Einsatzleitung — diesem Profil fehlt das Schreibrecht für Bestätigungen.";

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur(null);
});

const schreibeTausch = (extra) => bestaetigungRepository.antwort({
  tag: TAG, name: MA, schichtKey: SKEY, status: "bestaetigt",
  snap: SNAP, quelle: "tausch", grund: TAUSCH_GRUND, ...extra });

const conf2Zeile = async () => {
  const conf2 = await sGet(CONF2_KEY, {});
  return (conf2[wKey(TAG, MA)] || { schichten: {} }).schichten[SKEY] || null;
};
const spuren = async () => (await verlaufListe("bestaetigung"))
  .filter((l) => l.aktion === "schicht_bestaetigt");

// ------------------------------------------------------------
//  ① LA LIGNE (5) DE 38.fix.json, JOUÉE — celle que l'écran n'a pas atteinte.
//  `tauschAntwortFehler` lit la surcharge du domaine `bestaetigung`.
// ------------------------------------------------------------
describe("S38-KONF2 ① la porte du Schichttausch lit la surcharge de Stammdaten", () => {
  const OK = { grund: TAUSCH_GRUND, quelle: "tausch", stellvertretend: true };

  it("prémisse : le Teamleiter n'est PAS au standard du domaine, l'Einsatzleitung si", () => {
    expect(darfSchreiben("bestaetigung", "teamleiter", OHNE)).toBe(false);
    expect(darfSchreiben("bestaetigung", "einsatzleiter", OHNE)).toBe(true);
  });

  it("AVANT l'octroi : le Teamleiter est refusé, et le refus dit le domaine en clair", () => {
    const f = tauschAntwortFehler({ ...OK, drole: "teamleiter", schreibRechte: OHNE });
    expect(f).toBe(REFUS);
    // c'est le mot que l'écran a montré : un seul texte, pas une paraphrase
    expect(f).toContain("Schreibrecht für Bestätigungen");
  });

  it("APRÈS l'octroi : la porte s'ouvre — la promesse de 07 h 57 est tenue", () => {
    expect(tauschAntwortFehler({ ...OK, drole: "teamleiter", schreibRechte: NACH_OKTROI }))
      .toBeNull();
  });

  it("après le retrait (« Standard »), elle se referme", () => {
    expect(tauschAntwortFehler({ ...OK, drole: "teamleiter", schreibRechte: OHNE })).toBe(REFUS);
  });

  it("sans surcharge fournie, le comportement d'avant mot pour mot", () => {
    expect(tauschAntwortFehler({ ...OK, drole: "einsatzleiter" })).toBeNull();
    expect(tauschAntwortFehler({ ...OK, drole: "teamleiter" })).toBe(REFUS);
  });

  it("l'Einsatzleitung garde son droit quelle que soit la surcharge (elle est au standard)", () => {
    for (const ov of [OHNE, NACH_OKTROI])
      expect(tauschAntwortFehler({ ...OK, drole: "einsatzleiter", schreibRechte: ov })).toBeNull();
  });
});

// ------------------------------------------------------------
//  ② LE DÉFAUT TROUVÉ EN CONFIRMANT — ce que valait l'écriture NUE.
//  On joue les deux écritures, l'ancienne et la neuve, sur le même magasin.
// ------------------------------------------------------------
describe("S38-KONF2 ② la procuration du Schichttausch porte enfin sa signature", () => {
  it("LE DÉFAUT : sans les deux champs, l'échange se relit comme une signature de l'homme", async () => {
    await schreibeTausch({});                       // exactement l'appel d'avant
    const e = await conf2Zeile();
    expect(e.st).toBe("bestaetigt");
    expect(e.quelle).toBe("tausch");
    // le magasin n'a RIEN à écrire : l'entrée est muette sur qui a signé
    expect(e.stellvertretend).toBeUndefined();
    expect(e.erfasst_von).toBeUndefined();
    // et le Verlauf nomme le SALARIÉ comme auteur de sa propre confirmation
    const log = await spuren();
    expect(log).toHaveLength(1);
    expect(log[0].akteur).toBe(MA);
    expect(log[0].details.stellvertretend).toBeUndefined();
  });

  it("RÉPARÉ : l'entrée porte le drapeau ET le nom de qui a inscrit", async () => {
    await schreibeTausch({ stellvertretend: true, erfasstVon: EL });
    const e = await conf2Zeile();
    expect(e.stellvertretend).toBe(true);
    expect(e.erfasst_von).toBe(EL);
    // le motif du n°70 (la Zusage citée) reste attaché à l'entrée elle-même
    expect(e.grund).toBe(TAUSCH_GRUND);
    expect(e.quelle).toBe("tausch");
  });

  it("RÉPARÉ · le Verlauf : l'auteur est l'Einsatzleitung, le salarié reste NOMMÉ", async () => {
    await schreibeTausch({ stellvertretend: true, erfasstVon: EL });
    const log = await spuren();
    expect(log).toHaveLength(1);
    expect(log[0].akteur).toBe(EL);              // avant : MA
    expect(log[0].ref.name).toBe(MA);            // l'autre moitié ne se perd pas
    expect(log[0].details.stellvertretend).toBe(true);
    expect(log[0].details.fuer).toBe(MA);
    expect(log[0].details.quelle).toBe("tausch");
    expect(log[0].grund).toBe(TAUSCH_GRUND);
  });

  it("RÉPARÉ · L'ÉCRAN : la Personalakte lit la procuration au lieu de compter une signature", async () => {
    await schreibeTausch({ stellvertretend: true, erfasstVon: EL });
    const conf2 = await sGet(CONF2_KEY, {});
    const zeilen = bestaetigungenVon(conf2, MA);
    expect(zeilen).toHaveLength(1);
    // les trois valeurs que `BestaetigungenTab` l.71 et l.129 mettent à l'écran
    expect(zeilen[0].stellvertretend).toBe(true);
    expect(zeilen[0].erfasstVon).toBe(EL);
    expect(zeilen[0].quelle).toBe("tausch");
    expect(zeilen[0].baustelle).toBe(SNAP.b);
    // le compte de la colonne « vertreten » : 1, là où il rendait 0
    expect(zeilen.filter((z) => z.stellvertretend)).toHaveLength(1);
  });

  it("le nom inscrit est une PERSONNE — un rôle ne devient jamais un auteur (n°159)", async () => {
    // la formule du call-site : akteurPerson(verlaufAkteur()) || DROLE_LABEL[drole]
    expect(akteurPerson({ name: EL })).toBe(EL);
    expect(akteurPerson("Einsatzleitung")).toBeNull();   // un rôle n'est pas quelqu'un
    expect(akteurPerson("[object Object]")).toBeNull();
    expect(akteurPerson("p99mdwp")).toBeNull();          // un identifiant brut non plus
    // …et même si l'appelant retombait sur un mot de rôle, le Verlauf le refuse
    await schreibeTausch({ stellvertretend: true, erfasstVon: "Einsatzleitung" });
    const log = await spuren();
    expect(log[0].akteur).not.toBe("Einsatzleitung");
    expect(log[0].akteur).toBe("System");
    // l'entrée, elle, garde le mot lisible pour la colonne de l'écran
    expect((await conf2Zeile()).erfasst_von).toBe("Einsatzleitung");
  });
});

// ------------------------------------------------------------
//  ③ LE CALL-SITE — la seule chose qui ne se joue pas sans DOM.
//  Même idiome que le banc voisin `agenten-finition-tausch-tor-34` ⑤ :
//  on lit la source d'App.jsx, mais on ne lit QUE l'ordre et la présence.
// ------------------------------------------------------------
describe("S38-KONF2 ③ `tauschAnwenden` passe bien les deux champs au magasin", () => {
  const iTor = () => APP.indexOf("const torFehler=tauschAntwortFehler(");
  const iMagasin = () => APP.indexOf("status:\"bestaetigt\", snap:verdikt.snap, quelle:\"tausch\"");

  it("la porte reste AVANT le magasin (la garde du 03.09 ne bouge pas)", () => {
    expect(iTor(), "la garde n'est plus appelée").toBeGreaterThan(0);
    expect(iMagasin(), "l'appel du magasin est introuvable").toBeGreaterThan(0);
    expect(iTor()).toBeLessThan(iMagasin());
  });

  it("l'appel du magasin porte `stellvertretend` et `erfasstVon`", () => {
    // la fenêtre = de l'appel du magasin à la fin de son objet littéral
    const bloc = APP.slice(iMagasin(), APP.indexOf("});", iMagasin()));
    expect(bloc, "le drapeau de procuration manque").toContain("stellvertretend:true");
    expect(bloc, "le nom de qui inscrit manque").toContain("erfasstVon:");
  });

  it("le nom vient de la source de la maison, pas d'une invention locale", () => {
    expect(APP).toContain("akteurPerson(verlaufAkteur())||DROLE_LABEL[drole]");
    // et `akteurPerson` est bien importé (la garde vit dans lib/verlauf.js)
    expect(APP).toMatch(/import \{[^}]*akteurPerson[^}]*\} from "\.\.\/lib\/verlauf\.js"/);
  });

  it("la porte déclare toujours ce geste `stellvertretend` — les deux moitiés s'accordent", () => {
    const bloc = APP.slice(iTor(), iMagasin());
    expect(bloc).toContain("stellvertretend:true");
    expect(bloc).toContain("schreibRechte:");   // la surcharge de la ligne (5)
  });
});

// ------------------------------------------------------------
//  ④ 06.09.2026 — LA PORTE JUGEAIT APRÈS QUE LE PLAN AVAIT CHANGÉ DE MAIN.
//
//  D'OÙ ÇA VIENT. La confirmation du 2e tour (S38.confirm.json, 06.09) rend
//  ROUGE de COUVERTURE NULLE : le geste « Tausch jetzt im Plan eintragen »
//  n'a pas pu être joué (aucun mot de passe pour les deux témoins). Rien
//  n'est donc démenti — mais en préparant CE geste ligne à ligne, le défaut
//  apparaît sans écran : dans `tauschAnwenden`, `props.updateWeek(i, …)`
//  vivait AU-DESSUS de `tauschAntwortFehler`.
//
//  Or `updateWeek` (App.jsx l.1300-1302) mute la semaine ET appelle
//  `saveWeekDebounced(w)` : ce n'est pas un brouillon, c'est l'écriture.
//  Le Teamleiter SANS le domaine `bestaetigung` lisait donc le refus exact
//  de la ligne (3) — pendant que la case du Wochenplan portait DÉJÀ le
//  repreneur. Refus lu, échange fait.
//
//  ET C'EST LE n°70 RETOURNÉ. `weekEinsaetze` compte la Schicht au repreneur
//  (`name = abgerechnet || gemeldet`) et `conf2` reste vide : la Schicht
//  sort de la paie de l'ancien sans entrer dans celle du nouveau — « l'heure
//  qui n'est plus à personne », cette fois par la faute d'un REFUS.
//
//  CE BANC joue les DEUX ordres avec les VRAIES fonctions (`tauschImPlan`
//  du module, `tauschAntwortFehler` d'App.jsx) sur la même semaine. Les
//  douze lignes d'`alterLauf`/`neuerLauf` sont une RÉPLIQUE déclarée du
//  call-site, pas le call-site : c'est le ⑤ ci-dessous, sur la source, qui
//  attache la réplique au vrai code (porte < plan < magasin).
// ------------------------------------------------------------
describe("S38-KONF2 ④ le plan ne change de main qu'APRÈS la porte", () => {
  const VORHER = "P-KETTE-MA1 Yilmaz";        // celui qui donne sa Schicht
  const REF = { block: 0, pi: 0, tag: 3 };    // jeudi, 1re position du Kasten
  const woche = () => ({ tag: TAG, blocks: [{
    titles: ["", "", "", "P-KETTE-B-A2-04"],
    days: [{}, {}, {}, { uhrzeit: "07:00-16:05", tp: "TP1" }],
    pers: [{ perDay: { 3: { funktion: "Helfer", gemeldet: VORHER } } }] }] });
  const zelle = (w) => w.blocks[0].pers[0].perDay[3];
  const tor = (drole, rechte, snap) => tauschAntwortFehler({
    drole, grund: TAUSCH_GRUND, quelle: "tausch", snap, stellvertretend: true,
    schreibRechte: rechte });

  // RÉPLIQUE de l'ancien ordre : le plan d'abord, la porte ensuite.
  const alterLauf = (w, drole, rechte) => {
    const v = tauschImPlan(JSON.parse(JSON.stringify(w)), REF, MA);
    if (!v.ok) return { fehler: "verdikt" };
    tauschImPlan(w, REF, MA);                       // ← updateWeek : ÉCRIT
    const f = tor(drole, rechte, v.snap);
    return f ? { fehler: f } : { ok: true };
  };
  // RÉPLIQUE de l'ordre réparé : la porte d'abord, le plan ensuite.
  const neuerLauf = (w, drole, rechte) => {
    const v = tauschImPlan(JSON.parse(JSON.stringify(w)), REF, MA);
    if (!v.ok) return { fehler: "verdikt" };
    const f = tor(drole, rechte, v.snap);
    if (f) return { fehler: f };
    tauschImPlan(w, REF, MA);                       // ← updateWeek : ÉCRIT
    return { ok: true };
  };

  it("prémisse : le verdict se prend sur un DOUBLE — juger ne touche rien (n°71)", () => {
    const w = woche();
    const v = tauschImPlan(JSON.parse(JSON.stringify(w)), REF, MA);
    expect(v.ok).toBe(true);
    expect(v.snap.b).toBe("P-KETTE-B-A2-04");       // la porte a bien son snap
    expect(zelle(w).gemeldet).toBe(VORHER);          // et le vrai plan n'a pas bougé
  });

  it("LE DÉFAUT rejoué : refus lu, et la case porte DÉJÀ le repreneur", () => {
    const w = woche();
    const r = alterLauf(w, "teamleiter", OHNE);
    expect(r.fehler).toBe(REFUS);                    // l'écran dit « non »
    expect(zelle(w).gemeldet).toBe(MA);              // le plan a dit « oui »
  });

  it("RÉPARÉ : le même refus, et la case n'a pas bougé d'un caractère", () => {
    const w = woche();
    const r = neuerLauf(w, "teamleiter", OHNE);
    expect(r.fehler).toBe(REFUS);
    expect(zelle(w).gemeldet).toBe(VORHER);
  });

  it("RÉPARÉ : après l'octroi du domaine, l'échange s'écrit vraiment", () => {
    const w = woche();
    expect(neuerLauf(w, "teamleiter", NACH_OKTROI).ok).toBe(true);
    expect(zelle(w).gemeldet).toBe(MA);
  });

  it("l'Einsatzleitung, elle, écrit dans les deux ordres — la réparation ne ferme rien", () => {
    const wa = woche(), wn = woche();
    expect(alterLauf(wa, "einsatzleiter", OHNE).ok).toBe(true);
    expect(neuerLauf(wn, "einsatzleiter", OHNE).ok).toBe(true);
    expect(zelle(wa).gemeldet).toBe(MA);
    expect(zelle(wn).gemeldet).toBe(MA);
  });

  it("L'ARGENT — sous l'ancien ordre, l'heure n'était plus à personne (n°70)", async () => {
    const w = woche();
    alterLauf(w, "teamleiter", OHNE);                 // refusé
    const e = weekEinsaetze(w).find((x) => x.tag === 3);
    expect(e.name).toBe(MA);                          // la paie compte le REPRENEUR
    expect(await conf2Zeile()).toBeNull();            // et personne n'a confirmé
    // → la Schicht sort de la paie de l'ancien sans entrer dans celle du neuf.
  });

  it("L'ARGENT — sous l'ordre réparé, la Schicht reste entière chez l'ancien", async () => {
    const w = woche();
    neuerLauf(w, "teamleiter", OHNE);                 // refusé
    const e = weekEinsaetze(w).find((x) => x.tag === 3);
    expect(e.name).toBe(VORHER);
    expect(await conf2Zeile()).toBeNull();
  });
});

// ------------------------------------------------------------
//  ⑤ LE CALL-SITE, RELU DANS LE BON ORDRE — porte < plan < magasin.
//  Le ③ ci-dessus ne prouvait que « porte < magasin » : c'est vrai, et
//  c'est trop court. Le plan est une écriture lui aussi, et il vivait entre
//  les deux. Un banc qui mesure la moitié d'un ordre laisse passer l'autre.
// ------------------------------------------------------------
describe("S38-KONF2 ⑤ `tauschAnwenden` juge avant d'écrire le plan", () => {
  const iVerdikt = APP.indexOf("verdikt=tauschImPlan(JSON.parse(JSON.stringify(data.weeks[i]))");
  const iTor = APP.indexOf("const torFehler=tauschAntwortFehler(");
  // SIM5 T4 : depuis O1 0c3febb74 le plan s'ecrit par le TAG de la semaine (`updateWeek(r.weekTag,…)`) et non plus par sa place `i` ; meme ecriture, meme ordre. Les reperes suivent la source, sans s'elargir.
  // M3 dispo-verw-fix-1208 (08.12, constat 5 tranché par M3) : le plan s'écrit AVEC le 4e argument, d'abord ; le repère suit la source.
  const iPlan = APP.indexOf("planEcht=tauschImPlan(w,r,ma.name,{maId:ma.id,vonName:a.name,vonMaId:a.mitarbeiterId});");
  const iMagasin = APP.indexOf("status:\"bestaetigt\", snap:verdikt.snap, quelle:\"tausch\"");

  it("les quatre repères existent, une seule fois chacun", () => {
    for (const [nom, ix] of [["verdikt", iVerdikt], ["porte", iTor], ["plan", iPlan], ["magasin", iMagasin]])
      expect(ix, `repère « ${nom} » introuvable`).toBeGreaterThan(0);
    expect(APP.indexOf("planEcht=tauschImPlan(w,r,ma.name,{maId:ma.id,vonName:a.name,vonMaId:a.mitarbeiterId});", iPlan + 1),
      "le plan s'écrit à DEUX endroits — l'ordre ne veut plus rien dire").toBe(-1);
  });

  // ============================================================
  //  16.10.2026 · BUGS-947 · L01 — ICI, CE N'EST PAS UNE DERIVE D'ANCRAGE.
  //
  //  Trois des quatre exigences de ce cas tiennent mot pour mot. LA
  //  QUATRIEME, « plan < magasin », A ETE INVERSEE EXPRES, par le defaut
  //  S028-5 de mon lot : « le plan changeait de main AVANT que la
  //  confirmation soit ecrite ; si `antwort` jetait (reseau, conflit), le
  //  plan montrait la personne echangee alors que le magasin ne portait
  //  rien ». L'ecriture du plan est donc desormais ATTACHEE a la fin du
  //  `await` du magasin : un jet l'empeche.
  //
  //  LES DEUX INTENTIONS SONT LEGITIMES ET S'EXCLUENT. Il y a deux
  //  ecritures et aucune transaction : un sens laisse une fenetre, l'autre
  //  aussi. J'ai garde S028-5 parce que la fenetre qu'il ferme MENT A
  //  L'ECRAN (on voit un echange qui n'a pas eu lieu) tandis que celle
  //  qu'il ouvre (magasin ecrit, plan pas encore rafraichi) se corrige a la
  //  lecture suivante.
  //
  //  CE CAS NE DEVIENT DONC PAS PLUS PERMISSIF : il garde entier ce que son
  //  titre protege — la porte juge AVANT que le plan change de main — et il
  //  MESURE le nouvel ordre au lieu de l'ancien, pour que l'inversion soit
  //  visible et qu'un retour en arriere involontaire rougisse. Si la
  //  coordination tranche l'inverse, le geste est d'une ligne dans App.jsx
  //  et d'une ligne ici. C'est ecrit dans docs/AUTOPILOT/BUGS-947/RAPPORT-L01.md.
  // ============================================================
  // M3 dispo-verw-fix-1208 (08.12) : LA COORDINATION A TRANCHÉ L'INVERSE de S028-5 (constat 5 de l'audit) — le plan s'écrit
  // d'abord, la file est ATTENDUE (planBestaetigungTuer.warten), un échec lève ; la confirmation ne s'écrit qu'ensuite, et si
  // elle est refusée la case du plan reprend son état d'avant (planZurueck) : la fenêtre que S028-5 fermait reste fermée.
  it("l'ordre est : verdict (pur) → porte → plan → plan confirmé → magasin (et un refus du magasin remet le plan)", () => {
    expect(iVerdikt).toBeLessThan(iTor);
    expect(iTor, "la porte juge encore APRÈS l'écriture du plan").toBeLessThan(iPlan);
    const iWarten = APP.indexOf("await planTuer.warten(r.weekTag,planSeit)");
    expect(iWarten).toBeGreaterThan(iPlan);
    expect(iMagasin, "la confirmation s'écrit AVANT que le plan soit confirmé").toBeGreaterThan(iWarten);
    expect(APP).toMatch(/\}\)\.catch\(e=>\{planZurueck\(\);throw e;\}\);\};/);
  });

  it("le `throw` du refus est bien AVANT le plan (juger ne suffit pas, il faut sortir)", () => {
    const iThrow = APP.indexOf("if(torFehler)throw new Error(torFehler);");
    expect(iThrow).toBeGreaterThan(iTor);
    expect(iThrow).toBeLessThan(iPlan);
  });
});
