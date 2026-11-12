// ============================================================
//  SIM5 · ABW-X14-ACCOUNT-02 — LA COQUE, ELLE AUSSI, EST À UN COMPTE.
//
//  DÉCISION DE LE PROPRIÉTAIRE, 21.10.2026 au soir, lecture (c) : « `josan:anzeige`
//  se cloisonne PAR COMPTE, SUR L'APPAREIL. Chacun retrouve SON choix sur CE
//  poste ; le compte suivant n'hérite plus de rien. » `josan:navigation`
//  (récents et favoris) suit la même règle.
//
//  CE QUE CE BANC AJOUTE À CEUX D'O2. `src/lib/geraete-konto.js` POSE le
//  cloisonnement, et le banc X12 le prouve SUR LUI-MÊME : il appelle
//  `merkSpeicher(...)` à la main, puis vérifie que deux comptes ne se lisent
//  pas. C'est la preuve de l'autorité, pas celle du BRANCHEMENT. Une autorité
//  juste que personne n'appelle ne cloisonne rien — « une garde qui se compare
//  à elle-même reste verte ».
//
//  Ce banc mesure donc les DEUX LIEUX QUI APPELLENT, et eux seuls :
//
//    ① `src/modules/schale/gruppen.js` — le repli des groupes du menu. Il
//       lisait et écrivait `josan:anzeige` EN DIRECT, sans passer par
//       l'autorité : deux comptes successifs partageaient leur repli, et une
//       écriture du second pouvait atterrir dans la case du premier.
//
//    ② `src/legacy/App.jsx` — les récents et les favoris. `merkliste.js`
//       n'importe RIEN et un banc le garde ainsi
//       (`n4-merkliste.test.js` : `expect(MERK).not.toMatch(/logEreignis\(|import /)`),
//       car un module sans import ne peut pas écrire au Verlauf et « un
//       passage sur un écran n'est pas un acte ». On ne touche donc pas à sa
//       pureté : il reçoit déjà son magasin EN PARAMÈTRE, et c'est App.jsx qui
//       doit lui donner le bon. Tant qu'App.jsx appelle `merkLesen()` sans
//       argument, le magasin est le poste entier et les récents traversent les
//       personnes — quelle que soit la justesse de `geraete-konto.js`.
//
//  CE QUI EST EN JEU, ET CE QUI NE L'EST PAS. Ni droit ni argent : le repli
//  d'un menu et une liste d'écrans visités. Mais le titre d'un écran dit ce
//  que quelqu'un a regardé, et le poste d'un bureau passe de main en main.
//  C'est la même doctrine que `ausstand:fremd` : « un changement de compte ne
//  perd rien et ne mélange rien ».
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

import { gruppenLesen, gruppenSchreiben, GRUPPEN_FELD } from "../modules/schale/gruppen.js";
import { UI_LOKAL_KEY } from "../lib/geraete-schluessel.js";
import { merkLesen, merkSchreiben, zuletztMerken, favoritUmschalten } from "../lib/navigation/merkliste.js";
import { merkSpeicher, INHABER_FELD, KONTEN_FELD } from "../lib/geraete-konto.js";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..");
const APP = readFileSync(join(RACINE, "legacy/App.jsx"), "utf8");

// ------------------------------------------------------------
//  LE POSTE DU JEU : un appareil, et QUI y est connecté à cet instant.
//  L'identité se lit par la SEULE source de la maison,
//  `window.storage.kontoId()` (lib/storage.js, `kontoAktuell`). Le jeton
//  `sb-<ref>-auth-token` tient la place de la session vivante : sans lui,
//  `geraete-konto.js` considère qu'il n'y a personne à la porte.
// ------------------------------------------------------------
function magasin(depart = {}) {
  const m = new Map(Object.entries(depart));
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { m.set(k, String(v)); },
    removeItem: (k) => { m.delete(k); },
    key: (i) => [...m.keys()][i] ?? null,
    get length() { return m.size; },
    brut: (k) => (m.has(k) ? JSON.parse(m.get(k)) : null),
  };
}

function poste(depart = { "sb-test-auth-token": "{}" }) {
  const LOCAL = magasin(depart);
  let konto = null;
  vi.stubGlobal("localStorage", LOCAL);
  vi.stubGlobal("window", { localStorage: LOCAL, storage: { kontoId: () => konto } });
  return {
    speicher: LOCAL,
    anmelden: (id) => { konto = id; },
    abmelden: () => { konto = null; },
  };
}

beforeEach(() => { vi.unstubAllGlobals(); });
afterEach(() => { vi.unstubAllGlobals(); });

// ============================================================
//  ① LE REPLI DU MENU — `src/modules/schale/gruppen.js`
// ============================================================
describe("X14 · le repli des groupes du menu reste au compte qui l'a choisi", () => {
  it("① deux comptes successifs sur CE poste ne partagent pas leur repli", () => {
    const p = poste();

    p.anmelden("konto-A");
    gruppenSchreiben({ VERWALTUNG: false, PLANUNG: true });
    expect(gruppenLesen(), "A a replié VERWALTUNG, et ce choix est le sien")
      .toEqual({ VERWALTUNG: false, PLANUNG: true });

    p.anmelden("konto-B");
    expect(gruppenLesen(), "B arrive sur le même poste : il n'a replié aucun groupe, "
      + "et n'hérite donc de rien — pas même du repli de A").toEqual({});
  });

  it("② et le repli de A ne lui est pas repris : il le retrouve en revenant", () => {
    const p = poste();

    p.anmelden("konto-A");
    gruppenSchreiben({ VERWALTUNG: false });

    p.anmelden("konto-B");
    gruppenSchreiben({ PLANUNG: false });
    expect(gruppenLesen(), "B range le sien").toEqual({ PLANUNG: false });

    p.anmelden("konto-A");
    expect(gruppenLesen(), "et A retrouve le sien, intact : l'écriture de B n'a pas "
      + "atterri dans sa case").toEqual({ VERWALTUNG: false });
  });

  it("③ les deux champs réservés du cloisonnement ne sont jamais un groupe", () => {
    const p = poste();
    p.anmelden("konto-A");
    gruppenSchreiben({ VERWALTUNG: false });

    const roh = p.speicher.brut(UI_LOKAL_KEY);
    expect(Object.keys(roh), "la clef porte le nom de son propriétaire").toContain(INHABER_FELD);
    expect(Object.keys(roh[GRUPPEN_FELD] || {}),
      "mais le repli lui-même ne porte aucun champ réservé").not.toContain(INHABER_FELD);
    expect(Object.keys(gruppenLesen())).not.toContain(KONTEN_FELD);
  });

  it("④ hors navigateur, il n'y a pas d'appareil : rien ne casse, rien ne fuit", () => {
    vi.unstubAllGlobals();
    vi.stubGlobal("localStorage", undefined);
    expect(() => gruppenLesen()).not.toThrow();
    expect(gruppenLesen()).toEqual({});
    expect(gruppenSchreiben({ A: true }), "une écriture sans poste rend false, pas une exception")
      .toBe(false);
  });
});

// ============================================================
//  ② LES RÉCENTS ET LES FAVORIS — LE BRANCHEMENT DANS `src/legacy/App.jsx`
// ============================================================
describe("X14 · les récents et les favoris restent au compte qui les a faits", () => {
  it("⑤ LA CAUSE : le magasin du POSTE laisse passer, celui du COMPTE non", () => {
    // Les deux lectures côte à côte, sur le même appareil et les mêmes deux
    // comptes. C'est ce qui rend l'argument de `merkLesen`/`merkSchreiben`
    // porteur : sans lui, `merkliste.js` écrit au poste entier.
    const p = poste();

    p.anmelden("konto-A");
    merkSchreiben(zuletztMerken(merkLesen(), "/lohn", "Lohnabrechnung"));
    p.anmelden("konto-B");
    expect(merkLesen().zuletzt.map((x) => x.pfad),
      "le magasin du POSTE (`merkLesen()` sans argument) : B lit où A est passé")
      .toEqual(["/lohn"]);

    const q = poste();
    const sp = merkSpeicher(q.speicher);
    q.anmelden("konto-A");
    merkSchreiben(zuletztMerken(merkLesen(sp), "/lohn", "Lohnabrechnung"), sp);
    q.anmelden("konto-B");
    expect(merkLesen(sp).zuletzt,
      "le magasin du COMPTE (`merkSpeicher()`) : B ne lit rien de A").toEqual([]);
  });

  it("⑥ App.jsx donne à `merkliste.js` le magasin DE CE COMPTE, aux trois sites", () => {
    // `merkliste.js` reçoit son magasin en paramètre et n'importe rien — le
    // banc `n4-merkliste.test.js:88` le garde ainsi, et on n'y touche pas.
    // Le branchement est donc une affaire d'APPELANT, et l'appelant est ici.
    expect(APP, "l'autorité est importée dans la coque")
      .toMatch(/import\s*\{[^}]*\bmerkSpeicher\b[^}]*\}\s*from\s*"\.\.\/lib\/geraete-konto\.js"/);
    expect(APP, "① l'état de départ se lit dans la case du compte connecté")
      .toMatch(/useState\(\(\)=>merkLesen\(merkSpeicher\(\)\)\)/);
    expect(APP, "② le geste explicite (l'étoile, le menu) range dans la même case")
      .toMatch(/const merkSetzen=\(n\)=>\{setMerk\(n\);merkSchreiben\(n,merkSpeicher\(\)\);\};/);
    expect(APP, "③ et le récent noté à l'arrivée d'une adresse, aussi")
      .toMatch(/const n=zuletztMerken\(m,pfad,titel\);merkSchreiben\(n,merkSpeicher\(\)\);/);

    // Aucun appel resté au magasin du poste dans le bloc du lot N4.
    const bloc = APP.slice(APP.indexOf("CLAUSE 407, LOT N4"), APP.indexOf("const favoritGeste="));
    expect(bloc, "plus aucune écriture des récents au poste entier")
      .not.toMatch(/merkSchreiben\(n\)/);
    expect(bloc, "ni aucune lecture")
      .not.toMatch(/merkLesen\(\)/);
  });

  it("⑦ et le geste complet, joué comme la coque le joue, ne mélange pas deux comptes", () => {
    const p = poste();
    const sp = () => merkSpeicher();

    p.anmelden("konto-A");
    let merk = merkLesen(sp());
    merk = zuletztMerken(merk, "/lohn", "Lohnabrechnung");
    merkSchreiben(merk, sp());
    merk = favoritUmschalten(merk, "/plan", "Wochenplan").stand;
    merkSchreiben(merk, sp());

    p.anmelden("konto-B");
    expect(merkLesen(sp()), "B ouvre son menu : ni récents ni favoris de A")
      .toEqual({ zuletzt: [], favoriten: [] });
    merkSchreiben(zuletztMerken(merkLesen(sp()), "/material", "Material"), sp());

    p.anmelden("konto-A");
    expect(merkLesen(sp()).zuletzt.map((x) => x.pfad), "et A retrouve les siens, seuls")
      .toEqual(["/lohn"]);
    expect(merkLesen(sp()).favoriten.map((x) => x.pfad)).toEqual(["/plan"]);
  });
});
