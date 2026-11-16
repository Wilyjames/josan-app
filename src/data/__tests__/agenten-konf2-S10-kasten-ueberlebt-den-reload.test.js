// ============================================================
//  S10 · CONFIRMATION KONF2 DU 05.09.2026 (soir), `rot[1]` — LA CELLULE DU
//  KASTEN APRÈS UN RECHARGEMENT IMMÉDIAT, MESURÉE JUSQU'AU BOUT DE LA CHAÎNE.
//
//  CE QUE LA SONDE A LU (S10.confirm.json, akte[1], trois lauf) :
//    « P-R01-VOLLZEIT » tapé sur une cellule Name vide du Kasten
//    « BS-KETTE-NORD », Tab, rechargement IMMÉDIAT →
//    `{ present:false, valeurs:[] }`.
//
//  Un premier correcteur a trouvé la cause de NATURE — `spuelen()` passait par
//  le RÉSEAU, et une requête lancée pendant `pagehide` meurt avec le document
//  — et l'a réparée (notaire de la file, dépôt synchrone P8, `sGet` qui sert
//  ce qui attend). Son banc épingle chaque PIÈCE : la file, le dépôt, la
//  lecture, et le CÂBLAGE lu dans le texte des sources.
//
//  CE BANC-CI NE REFAIT PAS CE TRAVAIL : il mesure la seule chose qu'aucune
//  pièce prise à part ne prouve — LA CHAÎNE ENTIÈRE, DE BOUT EN BOUT, PAR LE
//  VRAI `planungRepository`, ET À TRAVERS UN VRAI RECHARGEMENT.
//
//  « Vrai rechargement » a un sens précis ici, et c'est tout l'intérêt :
//  `vi.resetModules()` jette la mémoire des modules — `MEM`, `versionen`, le
//  cache de la file, la file d'écriture elle-même — exactement comme le fait
//  un F5, pendant que le `localStorage` feint, lui, SURVIT. C'est la seule
//  forme sous laquelle le défaut mesuré peut se reproduire : tant qu'on reste
//  dans le même module, la valeur est encore en mémoire et tout paraît vert.
//
//  TROIS MESURES :
//   ① LE DÉFAUT D'ORIGINE, DEVENU IMPOSSIBLE — la file d'AVANT (sans notaire),
//      la vraie porte (réseau qui ne revient jamais), un vrai rechargement.
//      Ce cas a longtemps REPRODUIT le rouge de la sonde : `readWeek` rendait
//      la cellule VIDE, `present=false`. IL NE LE PEUT PLUS, et c'est un
//      correctif qui l'en empêche — depuis `d643574d4`, `sSet` DÉPOSE la
//      saisie dans `ausstand:*` AVANT de lancer la requête, et `localStorage`
//      est synchrone : la frappe est déjà sur le disque quand la page meurt,
//      sans notaire, sans file du matin. Le titre garde le défaut comme
//      HISTOIRE ; les assertions, elles, sont devenues la GARDE de la ligne
//      qui l'a tué (`storage.js` l.711). Voir
//      `docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/fix/S10-TEMOIN-PERIME.md`
//      — tranché en CONSIGNES §0 bis : INVERSÉ, pas effacé, pour que plus
//      personne ne puisse retirer ce dépôt sans qu'un banc le dise.
//   ② LE REMÈDE — la MÊME chaîne avec le notaire câblé comme dans App.jsx :
//      `readWeek` rend « P-R01-VOLLZEIT » dans la cellule, tout de suite après
//      le rechargement, puis le rejeu du démarrage le porte au serveur et la
//      cellule le tient encore une fois la file vide.
//   ③ LES BORNES DE LA MAISON — la clé et la forme pliée sont celles de
//      `kv.writeWeek` (sinon le rejeu écrirait un objet que `readWeek` ne
//      saurait pas déplier), le backend par défaut du mode équipe est bien
//      `kv` (et non `dual` : `dualSchreiben()` demande `v2:write_to=tables`),
//      et le geste tient aussi sous le flag `dual`.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { emptyBlock, packWeek } from "../../lib/woche.js";
import { schreibFile } from "../../lib/schreibfile.js";

const TAG = "07.09-13.09.26";                 // la KW37 du terrain
const ZEUGE = "P-R01-VOLLZEIT";               // le témoin de mesure, jamais un des 66 réels
const KASTEN = "BS-KETTE-NORD";

/** Un `localStorage` qui SURVIT au rechargement — c'est tout le sujet. */
function stubLocalStorage() {
  const m = new Map();
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: (k) => m.delete(k),
    _m: m,
  };
}

/** L'hôte. `tot:true` = la porte du réseau NE REVIENT JAMAIS — la forme exacte
 *  d'une requête lancée pendant que le navigateur détruit la page. */
function stubHost(lager, { tot = false } = {}) {
  const schreibungen = [];
  return {
    lager, schreibungen,
    speicher: {
      kontoId() { return "u-p-rolle-administrator"; },
      async get(k) { return lager.has(k) ? { value: lager.get(k), version: 1, da: true } : null; },
      set(k, v, erw) {
        if (tot) return new Promise(() => {});   // la page meurt là
        schreibungen.push({ k, v, erw }); lager.set(k, v);
        return Promise.resolve({ version: 2 });
      },
      subscribe() { return () => {}; },
    },
  };
}

/** OUVRIR UNE PAGE. Les modules naissent neufs (comme après un F5) ; le disque
 *  et le serveur, eux, sont ceux qu'on lui passe. */
async function seiteOeffnen(ls, host) {
  // ----------------------------------------------------------
  //  28.09.2026 (n°460) — UNE PAGE QUI S'EN VA EST PARTIE.
  //
  //  `vi.resetModules()` refait les modules, mais le contexte JavaScript, lui,
  //  continue : une micro-tâche encore en vol dans la page MORTE s'exécutait
  //  dans le monde de la page SUIVANTE. Elle y lisait `window.storage` à
  //  l'instant où ce monde n'en avait pas encore, échouait, et son échec
  //  déposait dans la file une entrée que la page 1 n'avait jamais produite —
  //  la cellule « se revoyait » sans notaire, et ce banc mesurait un artefact
  //  de banc, pas l'application. (Dans un vrai navigateur, `pagehide` emporte
  //  la file de micro-tâches : rien ne reprend de l'autre côté.)
  //
  //  LE SAS. Avant de refaire les modules, l'ancien monde reçoit un magasin
  //  qui NE RÉPOND JAMAIS, et on laisse passer un tour de boucle : ce qui
  //  restait en vol rencontre le vide, comme dans la vie. Ce qui est mesuré
  //  ensuite n'appartient qu'à la page qui vient de naître.
  //
  //  06.11.2026 (h2-mineurs-reprise) — LE SAS GARDE LE COMPTE. Seules les
  //  ENTRÉES-SORTIES meurent avec la page ; son identité, non : un navigateur
  //  qui détruit une page ne déconnecte personne. Depuis H2-ter (§13.8 · 2),
  //  `kontoId() → null` n'est plus neutre : il veut dire « session morte,
  //  personne de connu », et la saisie est garée `konto_unbekannt` (cas
  //  couvert par h2ter-file-comptes ②). Un sas qui répondait null mesurait
  //  donc une déconnexion que le rechargement ne contient pas.
  // ----------------------------------------------------------
  if (typeof globalThis.window !== "undefined" && globalThis.window && globalThis.window.storage) {
    let kontoDerToten = null;
    try { const f = globalThis.window.storage.kontoId; kontoDerToten = typeof f === "function" ? f.call(globalThis.window.storage) : null; } catch { kontoDerToten = null; }
    globalThis.window.storage = {
      kontoId() { return kontoDerToten; },
      get() { return new Promise(() => {}); },
      set() { return new Promise(() => {}); },
      subscribe() { return () => {}; },
    };
    await new Promise((r) => setTimeout(r, 0));
  }
  vi.resetModules();
  vi.stubGlobal("window", {});
  vi.stubGlobal("localStorage", ls);
  const S = await import("../../lib/storage.js");
  S.setDemo(false);
  window.storage = host.speicher;
  const P = await import("../repositories/planung.js");
  return { S, P };
}

/** Le Kasten du terrain : deux lignes de personnel, la cellule du lundi de la
 *  seconde ligne LIBRE — c'est celle que la sonde va remplir. */
function kastenWoche() {
  const b = emptyBlock();
  b.titles[0] = KASTEN;
  b.days[0] = { ...b.days[0], uhrzeit: "07:00 - 15:00", kunde: "DB Netz" };
  const zeile = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });
  b.pers = [zeile(), zeile()];
  b.pers[0].perDay[0] = { funktion: "100 SI", gemeldet: "T4-MA-STORNO", abgerechnet: "", auto: "" };
  b.pers[1].perDay[0] = { funktion: "100 SI", gemeldet: "", abgerechnet: "", auto: "" };   // LA CELLULE VIDE
  return { tag: TAG, monday: new Date(2026, 8, 7).toISOString(), blocks: [b] };
}

const zelleGelesen = (w) => w && w.blocks && w.blocks[0] && w.blocks[0].pers[1].perDay[0].gemeldet;

/** LE GESTE DE LA SONDE, à la lettre : le nom entre dans la semaine, la file
 *  le prend (`plane`), et la page S'EN VA avant les 400 ms.
 *  `mitNotar:false` = la file du matin, celle qui vidait dans le vide. */
async function derLetzteAtem(P, { mitNotar }) {
  const woche = kastenWoche();
  woche.blocks[0].pers[1].perDay[0].gemeldet = ZEUGE;     // la frappe, puis le Tab
  const file = schreibFile({
    // Câblé comme App.jsx l.1243-1250 — mêmes deux lignes, mot pour mot.
    schreiben: (tag, w) => P.planungRepository.writeWeek(tag, w),
    ...(mitNotar ? { vormerken: (tag, w) => P.planungRepository.vormerkenWeek(tag, w) } : {}),
    verzoegerung: 400,
    aufFehler: () => {},
  });
  file.plane(woche.tag, woche);
  // `pagehide` : VOLONTAIREMENT PAS ATTENDU. Une page qui meurt n'attend rien
  // — ce qui est vrai à cet instant précis est tout ce qui sera vrai.
  file.spuelen(null, { letzterAtem: true });
  return woche;
}

describe("S10-KONF2 · la cellule du Kasten après un rechargement immédiat (chaîne complète)", () => {
  let ls, lager;
  beforeEach(() => {
    ls = stubLocalStorage();
    // SIM5 · 23.10.2026 · ABW-PLAN-MAGAZIN-STANDARD-01 : sans drapeau, le mode
    // équipe lit et écrit désormais les TABLES (le fait des deux mondes). Ce banc
    // mesure la chaîne du KV avec son notaire : il la choisit donc EXPLICITEMENT,
    // par le drapeau local de recette, comme un poste de recette le ferait.
    ls.setItem("v2:read_from", "kv");
    lager = new Map();
    lager.set("plan:week:" + TAG, JSON.stringify(packWeek(kastenWoche())));  // l'état d'AVANT, côté serveur
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(console, "info").mockImplementation(() => {});
  });
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

  // ----------------------------------------------------------
  //  ① LE DÉFAUT D'ORIGINE, DEVENU IMPOSSIBLE — ET SA SENTINELLE.
  //
  //  22.10.2026 · SIM5 — CE CAS A CHANGÉ DE MÉTIER, et il faut le dire
  //  franchement : il a été écrit pour REPRODUIRE le rouge de la sonde, et il
  //  ne le reproduit plus. Ce n'est pas une régression du banc, c'est un
  //  correctif de la maison — `d643574d4` fait déposer `sSet` dans `ausstand:*`
  //  AVANT la requête (`storage.js` l.711, doctrine B). `localStorage` étant
  //  synchrone, la frappe est sur le disque avant que la page ne meure : sans
  //  notaire, sans file du matin, sans rien.
  //
  //  PROUVÉ, et pas supposé : au commit coupable, en ne défaisant QUE la ligne
  //  du dépôt — `verlauf.js` (+202 l., `ohneWarten`) et les dix-neuf fichiers
  //  `spure` du MÊME commit laissés intacts — ce cas redevient le rouge de la
  //  sonde. La cause est le dépôt, pas le découplage du Verlauf qui voyage
  //  avec lui. (`evidence/S10-TEMOIN-PERIME/`, et le verdict en entier dans
  //  `fix/S10-TEMOIN-PERIME.md`.)
  //
  //  CE QU'IL MESURE MAINTENANT, et pourquoi il n'a pas été effacé : il est le
  //  SEUL endroit de la maison qui dise que la frappe survit à un rechargement
  //  IMMÉDIAT **sans notaire**. Effacé, plus rien ne verrait quelqu'un retirer
  //  le dépôt de la l.711. Les deux assertions sont donc RETOURNÉES : elles ne
  //  constatent plus la perte, elles montent la garde devant la ligne qui
  //  l'empêche. Le titre, lui, garde le défaut d'origine comme histoire.
  //  Tranché en CONSIGNES §0 bis (22.10, 20 h 30) : INVERSÉ, pas effacé.
  //
  //  ET LE NOTAIRE N'EST PAS MORT POUR AUTANT : ② le mesure toujours, et c'est
  //  lui — pas ce dépôt — qui garantit la clé et la forme pliées par
  //  `kv.writeWeek` (ce que ③ épingle). Il y a deux filets, pas un de moins.
  // ----------------------------------------------------------
  it("LE DÉFAUT D'ORIGINE, DEVENU IMPOSSIBLE — file d'avant (sans notaire) : après le rechargement la cellule porte QUAND MÊME le nom, parce que `sSet` dépose avant d'attendre", async () => {
    const mort = stubHost(lager, { tot: true });
    const p1 = await seiteOeffnen(ls, mort);
    expect(zelleGelesen(await p1.P.planungRepository.readWeek(TAG)), "au départ la cellule est libre").toBe("");
    await derLetzteAtem(p1.P, { mitNotar: false });

    // ——— F5 : les modules meurent, le disque reste, le serveur n'a rien reçu.
    const lebt = stubHost(lager);
    const p2 = await seiteOeffnen(ls, lebt);
    expect(zelleGelesen(await p2.P.planungRepository.readWeek(TAG)),
      "LA GARDE : sans notaire, le dépôt de `sSet` suffit — le nom est là dès le rechargement").toBe(ZEUGE);
    // Et il y est parce qu'il attend SUR LE DISQUE, pas parce qu'un reste de
    // mémoire aurait survécu : `nurImSpeicher:false` est le mot décisif.
    expect(p2.S.ausstehendeSchreibungen().map((e) => ({ key: e.key, grund: e.grund, nurImSpeicher: e.nurImSpeicher })),
      "la frappe est RETARDÉE, pas perdue — et elle est sur le disque").toEqual(
      [{ key: "plan:week:" + TAG, grund: "netz", nurImSpeicher: false }]);
  });

  // ----------------------------------------------------------
  //  ② LE REMÈDE, SUR LA MÊME CHAÎNE.
  // ----------------------------------------------------------
  it("LE REMÈDE — avec le notaire : la cellule porte « P-R01-VOLLZEIT » dès le rechargement", async () => {
    const mort = stubHost(lager, { tot: true });
    const p1 = await seiteOeffnen(ls, mort);
    await p1.P.planungRepository.readWeek(TAG);          // l'écran a lu la semaine (la version est connue)
    await derLetzteAtem(p1.P, { mitNotar: true });
    expect(JSON.parse(ls.getItem("ausstand:schreiben"))["plan:week:" + TAG],
      "le dépôt est sur le disque AVANT que la page ne meure").toBeTruthy();
    expect(mort.schreibungen, "…et le serveur, lui, n'a rien reçu : la page est partie avant").toEqual([]);

    // ——— F5.
    const lebt = stubHost(lager);
    const p2 = await seiteOeffnen(ls, lebt);
    const w = await p2.P.planungRepository.readWeek(TAG);
    expect(zelleGelesen(w), "LA CELLULE SE REVOIT — c'est ce que la sonde doit lire").toBe(ZEUGE);
    // …et la ligne d'à côté n'a pas bougé : on n'a pas remplacé la semaine.
    expect(w.blocks[0].pers[0].perDay[0].gemeldet).toBe("T4-MA-STORNO");
    expect(w.blocks[0].titles[0]).toBe(KASTEN);
  });

  it("…puis le démarrage suivant la porte au serveur, et la cellule la tient encore", async () => {
    const p1 = await seiteOeffnen(ls, stubHost(lager, { tot: true }));
    await p1.P.planungRepository.readWeek(TAG);
    await derLetzteAtem(p1.P, { mitNotar: true });

    const lebt = stubHost(lager);
    const p2 = await seiteOeffnen(ls, lebt);
    const r = await p2.S.ausstandBeimStart();
    expect(r.gesendet, "une écriture repart toute seule").toBe(1);
    expect(lebt.schreibungen.length, "UNE seule — jamais deux").toBe(1);
    expect(lebt.schreibungen[0].k).toBe("plan:week:" + TAG);
    expect(p2.S.ausstehendeSchreibungen(), "la file se vide d'elle-même").toEqual([]);
    // La file ne parle plus : c'est le SERVEUR qui porte le nom maintenant.
    expect(zelleGelesen(await p2.P.planungRepository.readWeek(TAG))).toBe(ZEUGE);
  });

  it("le rejeu écrit une semaine que `readWeek` sait déplier — la forme pliée est celle de `writeWeek`", async () => {
    const p1 = await seiteOeffnen(ls, stubHost(lager, { tot: true }));
    await derLetzteAtem(p1.P, { mitNotar: true });
    const depot = JSON.parse(JSON.parse(ls.getItem("ausstand:schreiben"))["plan:week:" + TAG].json);
    const attendu = packWeek({ ...kastenWoche() });
    attendu.blocks[0].p[1][0][1] = ZEUGE;                 // index 1 = `gemeldet`
    // 28.09.2026 · F1 — POURQUOI CETTE ASSERTION A ÉTÉ RÉÉCRITE.
    //  `kastenWoche()` est construit DEUX fois : une fois par le geste, une
    //  fois ici pour l'attendu. Depuis F1, `emptyBlock` pose à chaque cellule
    //  de jour un identifiant de Schicht NEUF (`sid`, index 13). Deux
    //  constructions ne peuvent donc plus être égales sur ce champ, et le
    //  comparer mesurerait deux tirages au sort, jamais la règle.
    //  LA RÈGLE NE BOUGE PAS, et elle est mesurée en entier : la forme déposée
    //  est celle de `kv.writeWeek`, champ pour champ — et elle PORTE bien
    //  l'identifiant, ce qui est affirmé juste après au lieu d'être comparé à
    //  un autre tirage. Sans cette seconde mesure, un `sid` perdu par le
    //  dernier souffle passerait inaperçu.
    const ohneSid = (p) => ({ ...p,
      blocks: p.blocks.map((b) => ({ ...b, d: b.d.map((a) => a.slice(0, 13)) })) });
    expect(ohneSid(depot), "octet pour octet la forme de `kv.writeWeek`").toEqual(ohneSid(attendu));
    expect(depot.blocks[0].d.map((a) => a.length),
      "chaque jour déposé porte son identifiant de Schicht").toEqual(Array(7).fill(14));
    expect(depot.blocks[0].d.every((a) => typeof a[13] === "string" && a[13].length > 0)).toBe(true);
  });

  // ----------------------------------------------------------
  //  ③ LES BORNES.
  // ----------------------------------------------------------
  // SIM5 · 23.10.2026 · ABW-PLAN-MAGAZIN-STANDARD-01 : la borne a changé de
  // sens. SANS drapeau, le mode équipe est `tables` (le fait des deux mondes
  // depuis le 10.10) ; `dual` ne se demande plus par `v2:write_to`, mais par
  // le drapeau de lecture lui-même, `v2:read_from=dual`.
  it("le backend du mode équipe SANS drapeau est `tables` — `dual` demande `v2:read_from=dual`", async () => {
    ls.removeItem("v2:read_from");
    const p = await seiteOeffnen(ls, stubHost(lager));
    expect(p.P.planungBackend(), "c'est le chemin que le dépôt emprunte vraiment").toBe("tables");
    ls.setItem("v2:read_from", "dual");
    expect(p.P.planungBackend()).toBe("dual");
  });

  it("sous le drapeau `dual` aussi, la cellule survit au rechargement", async () => {
    ls.setItem(/* FLAG_KEY */ "v2:read_from", "dual");
    const p1 = await seiteOeffnen(ls, stubHost(lager, { tot: true }));
    expect(p1.P.planungBackend()).toBe("dual");
    await p1.P.planungRepository.readWeek(TAG);
    await derLetzteAtem(p1.P, { mitNotar: true });
    const p2 = await seiteOeffnen(ls, stubHost(lager));
    expect(zelleGelesen(await p2.P.planungRepository.readWeek(TAG))).toBe(ZEUGE);
  });

  it("`vormerkenWeek` ne jette jamais et ne dépose rien hors du mode équipe", async () => {
    const p = await seiteOeffnen(ls, stubHost(lager));
    delete window.storage;                                 // mode local : `sSet` est déjà synchrone
    expect(p.P.planungRepository.vormerkenWeek(TAG, kastenWoche())).toBe(false);
    expect(ls.getItem("ausstand:schreiben"), "aucune file ouverte pour rien").toBeNull();
    expect(() => p.P.planungRepository.vormerkenWeek(TAG, null)).not.toThrow();
  });
});
