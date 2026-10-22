// ============================================================
//  SIM5 · BLANC-S1-chap3-001 — `navigieren` REND UN FAUX SUCCÈS DANS LA COQUE
//  DU SALARIÉ, ET C'EST UN DÉFAUT DE L'ATELIER, PAS DE JOSAN.
//
//  CE QUI A ÉTÉ MESURÉ. S1 a relevé que `navigieren(page, "/profil")` rend
//  `{ ok: true }` pour un compte `p-sim5-m0X` alors que l'écran ne bouge pas :
//  la page reste sur l'onglet d'accueil, la section « Meine Nachweise » ne se
//  pose jamais, et les quinze lectures qui suivent échouent (15/15). Trois
//  étapes sont arrêtées derrière ce faux vert — S012, S018, S021
//  (BLANC-S1-chap3-002) — et elles le sont pour une raison qui n'est pas dans
//  l'application.
//
//  LA CAUSE, LUE DANS LA COQUE. La coque du Mitarbeiter (App.jsx:19837,
//  `<div className="maapp">`) ne navigue PAS par l'adresse : ses sept onglets
//  — heute, plan, stunden, chat, material, antr, profil — sont commutés par
//  l'état de React (`onClick={()=>setTab(id)}`, App.jsx:19978) et portent
//  chacun l'ancre `ma-tab-<id>`. Aucune route n'y participe.
//
//  Or `navigieren` (seite.mjs) ne juge QUE l'adresse : il pousse `/profil`
//  dans l'historique, attend deux secondes, relit `location.pathname` — qui
//  vaut bien `/profil`, puisque le `pushState` a réussi — et conclut au
//  succès. L'ADRESSE A BOUGÉ, L'ÉCRAN NON. Et comme rien dans la coque ne
//  réécrit l'adresse, il n'y a même pas de refus à lire : le faux succès est
//  silencieux, ce qui est le pire des deux.
//
//  CE QUE CE BANC TIENT, et il tient les deux moitiés de la règle :
//    ① la coque du salarié se navigue par SON ONGLET, et l'écran change
//       vraiment — c'est le (a) de la consigne ;
//    ② aucun succès n'est rendu sans que l'ancre attendue ait été LUE : un
//       onglet absent, ou qui ne devient pas actif, rend un refus motivé —
//       c'est le (b), et c'est la moitié qui empêche le prochain faux vert ;
//    ③ et ④ TÉMOINS : hors de la coque du salarié, rien ne change. Une route
//       ordinaire tient comme avant, un refus de route reste un refus avec
//       son mot. `navigieren` est partagé par toute la campagne : un lot qui
//       le durcirait pour tout le monde ferait rougir les scripts des autres
//       lignes, et ce n'est pas ce qui est demandé ici.
//
//  AUCUN NAVIGATEUR, AUCUN COMPTE : la doublure de la maison
//  (`ecran/doublure.mjs`) porte `location`, `history` et un document, et la
//  scène du salarié se monte avec `maApp` et ses ancres d'onglet. Le temps
//  d'attente est injecté : ce banc ne dort pas.
// ============================================================
import { describe, it, expect } from "vitest";
import { navigieren } from "../../../scripts/v10/lauf4/ecran/seite.mjs";
import { FakeBrowser, neueSzene, fakeState } from "../../../scripts/v10/lauf4/ecran/doublure.mjs";

/** Le banc ne dort pas : les deux secondes d'attente de `navigieren` sont injectées. */
const SANS_DORMIR = { warten: async () => {} };

const ONGLETS = ["heute", "plan", "stunden", "chat", "material", "antr", "profil"];

/**
 * La coque du Mitarbeiter, telle que App.jsx:19978 la rend : des boutons
 * `ma-tab-<id>`, dont l'actif porte la classe `on`, et un clic qui commute
 * l'état — jamais l'adresse. `etat.aktiv` est l'écran RÉELLEMENT affiché :
 * c'est lui que les clauses interrogent, pas ce que la fonction raconte.
 */
function coqueSalarie({ aktiv = "heute", onglets = ONGLETS } = {}) {
  const etat = { aktiv };
  const anker = {};
  for (const id of onglets) {
    anker[`ma-tab-${id}`] = [{
      tag: "button",
      get klassen() { return etat.aktiv === id ? ["on"] : []; },
      onClick: () => { etat.aktiv = id; },
    }];
  }
  // `navigation: () => true` n'est PAS une complaisance : la coque du salarié
  // ne refuse pas l'adresse, elle l'IGNORE. Le `pushState` tient donc, et
  // c'est exactement ce qui fabrique le faux succès.
  return { szene: neueSzene({ haus: true, maApp: true, anker, navigation: () => true }), etat };
}

async function seiteVon(szene, konto = "p-sim5-m01") {
  const browser = new FakeBrowser({ szenen: { [konto]: szene } });
  const ctx = await browser.newContext({ storageState: fakeState(konto) });
  return await ctx.newPage();
}

describe("SIM5 · BLANC-S1-chap3-001 — la coque du salarié ne se navigue pas par l'adresse", () => {
  it("① « /profil » POSE VRAIMENT l'écran du profil : l'onglet devient actif", async () => {
    const { szene, etat } = coqueSalarie();
    const page = await seiteVon(szene);

    const r = await navigieren(page, "/profil", SANS_DORMIR);

    // LE FAIT QUI COMPTE, ET IL EST DANS LA PAGE, PAS DANS LE VERDICT :
    // l'écran affiché a changé. C'est ce que les quinze lectures de S012
    // attendaient et n'ont jamais eu.
    expect(etat.aktiv, "l'onglet du profil doit être celui qui est affiché").toBe("profil");
    expect(r.ok, "et la fonction doit le dire").toBe(true);
    // Le motif NOMME l'ancre lue : une preuve se relit, un « ok » nu ne se
    // relit pas.
    expect(String(r.grund), "le motif nomme l'ancre de l'onglet").toContain("ma-tab-profil");
  });

  it("② AUCUN SUCCÈS SANS L'ANCRE LUE : un onglet que la coque n'offre pas est un refus, jamais un vert", async () => {
    // Le même salarié, mais sa coque ne porte PAS l'onglet visé. C'est le cas
    // qui doit rougir le plus fort : avant ce lot, la fonction rendait `ok`
    // parce que l'ADRESSE avait tenu, sans avoir rien lu du tout.
    const { szene, etat } = coqueSalarie({ onglets: ONGLETS.filter((x) => x !== "profil") });
    const page = await seiteVon(szene);

    const r = await navigieren(page, "/profil", SANS_DORMIR);

    expect(r.ok, "une ancre jamais lue ne peut pas valoir un succès").toBe(false);
    expect(etat.aktiv, "et rien n'a bougé à l'écran").toBe("heute");
    expect(String(r.grund), "le refus dit ce qu'il a cherché").toContain("ma-tab-profil");
  });

  it("③ TÉMOIN — hors de la coque du salarié, une route ordinaire tient exactement comme avant", async () => {
    // `navigieren` est partagé par toute la campagne. Ce témoin est la garde
    // qui empêche ce lot de faire rougir les scripts des autres lignes.
    const szene = neueSzene({ haus: true, maApp: false, menue: ["plan"], navigation: () => true });
    const page = await seiteVon(szene, "p-rolle-teamleiter");

    const r = await navigieren(page, "/plan", SANS_DORMIR);

    expect(r.ok, "une route ordinaire s'ouvre comme avant").toBe(true);
    expect(await page.evaluate(() => location.pathname)).toBe("/plan");
  });

  it("⑤ TÉMOIN — une coque qui ne MARQUE aucun onglet actif n'est pas refusée pour autant", async () => {
    // CE TÉMOIN EST NÉ D'UN VERT QUE J'AI CASSÉ, et il est ici pour que
    // personne ne le casse deux fois. La première version de ce lot exigeait
    // que l'onglet visé porte la classe `on` APRÈS le clic. L'app la pose
    // (App.jsx:19978), mais les scènes du joueur (`ecran-spieler`) montent une
    // coque dont aucun onglet n'est marqué : sept bancs verts sont devenus
    // rouges d'un coup, pour une marque que la page n'écrit nulle part.
    //
    // La règle corrigée se mesure au lieu de se supposer : quand la barre dit
    // quel onglet est ouvert, l'actif EST la preuve ; quand elle ne le dit
    // d'AUCUN onglet, la preuve est l'ancre cliquée — et le motif le dit, pour
    // qu'une lecture ne prenne jamais l'une pour l'autre.
    const etat = { clics: [] };
    const szene = neueSzene({
      haus: false, maApp: true, navigation: () => true,
      anker: { "ma-tab-plan": [{ tag: "button", text: "Plan", onClick: () => etat.clics.push("plan") }] },
    });
    const page = await seiteVon(szene, "p-sim5-m03");

    const r = await navigieren(page, "ma/plan", SANS_DORMIR);

    expect(r.ok, "un écran ouvert ne se refuse pas pour une marque absente").toBe(true);
    expect(etat.clics, "et il a bien été pris par son onglet").toEqual(["plan"]);
    expect(String(r.grund), "le motif NOMME la preuve qu'il a vraiment eue").toContain("ne marque aucun onglet actif");
  });

  it("⑥ À BLANC, L'ONGLET SE LIT ET NE SE PRESSE PAS — la loi du joueur tient", async () => {
    // SECOND VERT CASSÉ PUIS RENDU, et la leçon est la même que ⑤ : le
    // passage à blanc du joueur (`spielen.mjs --trocken`) interdit TOUT clic,
    // et son banc le vérifie au journal (`expect(taten).not.toContain("click")`).
    // Ma première version cliquait l'onglet même à blanc. Or à blanc, lire
    // l'ancre EST la réponse à la seule question posée — cet écran est-il
    // atteignable pour ce profil ? — et c'est déjà ce que fait le joueur un
    // cran plus haut (`menueHatInDerSeite`, qui connaît `ma/<x>`).
    const etat = { clics: [] };
    const szene = neueSzene({
      haus: false, maApp: true, navigation: () => true,
      anker: { "ma-tab-profil": [{ tag: "button", text: "Profil", onClick: () => etat.clics.push("profil") }] },
    });
    const page = await seiteVon(szene);

    const r = await navigieren(page, "/profil", { ...SANS_DORMIR, trocken: true });

    expect(r.ok, "à blanc, un écran atteignable est atteignable").toBe(true);
    expect(etat.clics, "et RIEN n'a été pressé").toEqual([]);
    expect(String(r.grund), "le motif dit qu'on a lu, pas agi").toContain("il n'est pas pressé");
  });

  it("④ TÉMOIN — un refus de route reste un refus, avec son mot", async () => {
    // L'app rabat l'écran et toaste (App.jsx `go`) ; la doublure fait de même.
    // Ce chemin-là ne doit rien perdre : ni son `ok: false`, ni sa cause.
    const szene = neueSzene({ haus: true, maApp: false, menue: ["plan"], navigation: (p) => p !== "/lohn" });
    const page = await seiteVon(szene, "p-rolle-teamleiter");

    const r = await navigieren(page, "/lohn", SANS_DORMIR);

    expect(r.ok, "une adresse refusée reste refusée").toBe(false);
    expect(r.ursache).toBe("schirm");
    expect(String(r.grund), "et le refus lu à l'écran est rendu").toContain("Nicht freigegeben");
  });
});
