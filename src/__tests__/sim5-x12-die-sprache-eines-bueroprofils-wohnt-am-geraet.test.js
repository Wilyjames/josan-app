// ============================================================
//  SIM5 · X12-PERSIST et X14-ACCOUNT — OÙ VIT LA LANGUE D'UN PROFIL DE
//  BUREAU, ET POURQUOI ELLE NE LE SUIT PAS D'UN APPAREIL À L'AUTRE.
//
//  MESURÉ À L'ÉCRAN DU STAGING par la ligne S5 le 21.10.2026
//  (RUN/ist/formes-X12-X14.json, ABW-X12-PERSIST-01 et ABW-X14-ACCOUNT-02,
//  niveau BROWSER_STAGING) : `p-rolle-unterkunft` choisit « Română », la
//  langue tient au rechargement ; on retire `josan:anzeige`,
//  `spiegel:app:ui` et `spiegelstand:app:ui`, on recharge, et l'écran
//  repasse en `de-DE`. Et le compte SUIVANT, sur le même navigateur,
//  arrive en roumain.
//
//  CE BANC NE CORRIGE RIEN : il REPRODUIT le fait et il NOMME la règle qui
//  le produit, parce que les deux écarts sont rendus en SOLL_TO_DECIDE —
//  leur Soll contredit une décision de Wilfrid encore debout.
//
//  LES TROIS ÉTAGES, et ce qu'ils disent (`lib/ui-schrift.js`) :
//    ① les valeurs de la maison (allemand) ;
//    ② le STANDARD de l'administrateur, `app:ui.standard`, qui VOYAGE :
//       c'est le seul réglage d'affichage qui vive sur le serveur, et il
//       porte bien `lang` (`UI_STANDARD_FELDER`). C'est la langue de la
//       MAISON, pas celle d'une personne ;
//    ③ le choix de CET APPAREIL, `josan:anzeige`, qui gagne sur les deux
//       autres — et que `ohneAnzeige` retire de tout ce qui part au
//       magasin partagé, pour que le choix d'un poste ne descende pas chez
//       les autres (Wortlaut 207).
//
//  LA DÉCISION QUI TIENT CE FAIT. Wortlaut 208, Wilfrid, 12.09.2026 :
//  « la langue se change aussi localement. » Et dans le code, en toutes
//  lettres : « CE QUI NE CHANGE PAS : la langue d'un SALARIÉ reste celle de
//  son dossier (`stammdaten.sprache`), qui l'emporte sur ce réglage dans
//  son portail — un homme ne dépend pas du navigateur sur lequel il tombe »
//  (`lib/ui-schrift.js`). L'aiguillage est écrit à un seul endroit,
//  `src/legacy/App.jsx:3089` : l'écran du salarié lit le dossier, tous les
//  autres lisent l'appareil. Un profil de bureau n'a donc PAS de dossier où
//  ranger sa langue — ce n'est pas un oubli, c'est la règle.
//
//  CE QUE CE BANC EST DEVENU. Wilfrid a tranché le 21.10.2026 au soir,
//  lecture (c) : « `josan:anzeige` se cloisonne PAR COMPTE, SUR L'APPAREIL.
//  Chacun retrouve SON choix sur CE poste ; le compte suivant n'hérite plus
//  de rien. » `josan:navigation` (récents, favoris) suit la même règle.
//  WORTLAUT 208 TIENT ENTIER : la langue reste à l'appareil, elle ne monte
//  toujours pas au serveur — ce qui change, c'est qu'elle ne traverse plus
//  les personnes. Les clauses ① à ⑥ gardent la règle d'hier, qui n'est pas
//  abolie ; les clauses ⑦ à ⑭ portent la décision.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { ohneAnzeige, lokaleAnzeige, lokaleAnzeigeSchreiben, mitLokalerAnzeige,
  lokalesMenue, lokalesMenueSchreiben,
  UI_LOKAL_KEY, UI_LOKALE_FELDER, UI_STANDARD_FELDER } from "../lib/ui-schrift.js";
import { merkLesen, merkSchreiben, zuletztMerken, favoritUmschalten,
  MERK_KEY } from "../lib/navigation/merkliste.js";
import { INHABER_FELD, KONTEN_FELD, merkSpeicher } from "../lib/geraete-konto.js";

function magasin(depart = {}) {
  const m = new Map(Object.entries(depart));
  return {
    get length() { return m.size; },
    key: (i) => [...m.keys()][i] ?? null,
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { m.set(k, String(v)); },
    removeItem: (k) => { m.delete(k); },
    brut: (k) => (m.has(k) ? JSON.parse(m.get(k)) : null),
  };
}

let LOCAL = null;
beforeEach(() => { LOCAL = magasin(); vi.stubGlobal("localStorage", LOCAL); });
afterEach(() => { vi.unstubAllGlobals(); });

// ------------------------------------------------------------
//  LE POSTE DU JEU : un appareil, et QUI y est connecté à cet instant.
//  L'identité se lit par la SEULE source de la maison,
//  `window.storage.kontoId()` (lib/storage.js, `kontoAktuell`) : une seconde
//  lecture de l'identité finirait par dire un autre compte.
//  Hors navigateur — tout le reste de ce banc, et tous les bancs voisins —
//  il n'y a pas d'appareil, donc rien à cloisonner et rien n'est écrit.
// ------------------------------------------------------------
function poste(depart = {}) {
  LOCAL = magasin(depart);
  let konto = null;
  vi.stubGlobal("localStorage", LOCAL);
  vi.stubGlobal("window", { localStorage: LOCAL, storage: { kontoId: () => konto } });
  return {
    speicher: LOCAL,
    anmelden: (id) => { konto = id; },
    abmelden: () => { konto = null; },
  };
}

describe("X12 · la langue d'un profil de bureau vit sur l'appareil, et nulle part ailleurs", () => {
  it("① le choix se range dans `josan:anzeige`, sur CE poste", () => {
    lokaleAnzeigeSchreiben({ lang: "ro" });
    expect(JSON.parse(LOCAL.getItem(UI_LOKAL_KEY)).lang,
      "la clef de l'appareil porte le choix").toBe("ro");
    expect(lokaleAnzeige().lang).toBe("ro");
  });

  it("② et il NE PART PAS au magasin partagé : `ohneAnzeige` retire `lang` (Wortlaut 207)", () => {
    expect(UI_LOKALE_FELDER, "les cinq champs de l'appareil, `lang` compris")
      .toEqual(["theme", "fs", "fsProzent", "schrift", "lang"]);
    expect(ohneAnzeige({ lang: "ro", theme: "dark", standard: { lang: "de" }, autre: 1 }),
      "rien du choix de ce poste n'entre dans ce qui part au serveur")
      .toEqual({ standard: { lang: "de" }, autre: 1 });
  });

  it("③ LE FAIT MESURÉ PAR S5 : la clef retirée, l'écran repart à la langue de la maison", () => {
    lokaleAnzeigeSchreiben({ lang: "ro" });
    expect(mitLokalerAnzeige({}).lang, "avant : le roumain choisi ici").toBe("ro");

    LOCAL.removeItem(UI_LOKAL_KEY);                 // ce que S5 a fait dans la console
    expect(mitLokalerAnzeige({}).lang,
      "après : plus rien ne porte le choix — aucune relecture ne vient d'ailleurs").toBe("de");
  });

  it("④ la SEULE langue qui voyage est celle de la MAISON, posée par l'administrateur", () => {
    expect(UI_STANDARD_FELDER, "`lang` est bien dans le standard partagé")
      .toEqual(["fsProzent", "schrift", "lang"]);
    // Rien sur l'appareil : le standard du master s'applique…
    expect(mitLokalerAnzeige({ standard: { lang: "pl" } }).lang).toBe("pl");
    // …et le choix du poste l'emporte sur lui, pour celui qui l'a fait.
    lokaleAnzeigeSchreiben({ lang: "ro" });
    expect(mitLokalerAnzeige({ standard: { lang: "pl" } }).lang).toBe("ro");
  });
});

describe("X12 · l'aiguillage qui donne un dossier au salarié et pas au bureau", () => {
  // `src/legacy/App.jsx` ne monte pas au banc (22 000 lignes, toute l'app) :
  // la maison lit alors la source, comme le LAUF 4 le fait pour ses constats.
  const SOURCE = readFileSync(path.join(process.cwd(), "src/legacy/App.jsx"), "utf8");

  it("⑤ l'écran du salarié lit son dossier ; tout autre profil lit l'appareil", () => {
    const bloc = SOURCE.slice(SOURCE.indexOf("setActiveLang((screen===\"ma\"&&session?.name)"));
    expect(bloc.slice(0, 400),
      "le salarié : la langue de sa fiche d'abord").toContain("sprache)||ui.lang||\"de\"");
    expect(bloc.slice(0, 400),
      "le bureau : rien que `ui.lang`, c'est-à-dire l'appareil").toContain(":(ui.lang||\"de\")");
  });

  it("⑥ et `stammdaten.sprache` est le seul dossier de langue que la maison connaisse", () => {
    const schrift = readFileSync(path.join(process.cwd(), "src/lib/ui-schrift.js"), "utf8");
    expect(schrift, "la règle est écrite là où vit le réglage")
      .toContain("la langue d'un SALARIÉ reste celle de son dossier");
  });
});

// ============================================================
//  LA DÉCISION DE WILFRID DU 21.10.2026, LECTURE (c) — PAR COMPTE, SUR
//  L'APPAREIL. « Chacun retrouve SON choix sur CE poste ; le compte suivant
//  n'hérite plus de rien. »
//
//  CE QU'ELLE NE CHANGE PAS, et c'est la moitié qui compte : rien ne monte
//  au serveur. Wortlaut 207 et 208 tiennent mot pour mot — le thème, la
//  taille, la police et la langue restent des décisions de CE poste. On ne
//  les fait pas voyager d'un appareil à l'autre ; on arrête seulement
//  qu'elles traversent les PERSONNES.
//
//  ET ON NE REPREND SON CHOIX À PERSONNE (`lib/geraete-schluessel.js` : « les
//  effacer, c'est perdre le choix de quelqu'un »). Le réglage du compte qui
//  s'en va n'est pas effacé : il est GARÉ, et il lui revient dès qu'il
//  revient — exactement la doctrine de `ausstand:fremd` (lib/storage.js),
//  écrite le 03.09 pour un téléphone de chantier qui passe de main en main.
// ============================================================
describe("X14 · deux personnes, un poste : chacune son réglage", () => {
  it("⑦ LE FAIT MESURÉ PAR S5 : le compte SUIVANT n'hérite de rien", () => {
    const p = poste();
    p.anmelden("konto-A");
    lokaleAnzeigeSchreiben({ lang: "ro", theme: "dark" });
    expect(mitLokalerAnzeige({}).lang, "A lit son app en roumain").toBe("ro");

    p.abmelden();                       // A se déconnecte
    p.anmelden("konto-B");              // B arrive sur le MÊME navigateur
    expect(lokaleAnzeige(),
      "B n'a rien choisi ici : il ne récupère ni la langue ni le thème de A").toEqual({});
    expect(mitLokalerAnzeige({}).lang,
      "B part du défaut de la maison, pas du choix du précédent").toBe("de");
  });

  it("⑧ et le choix de A ne lui est pas repris : il le retrouve en revenant", () => {
    const p = poste();
    p.anmelden("konto-A");
    lokaleAnzeigeSchreiben({ lang: "ro", theme: "dark" });

    p.anmelden("konto-B");
    lokaleAnzeigeSchreiben({ lang: "pl" });
    expect(mitLokalerAnzeige({}).lang, "B a son propre choix").toBe("pl");

    p.anmelden("konto-A");
    expect(lokaleAnzeige(), "A retrouve SON choix sur CE poste")
      .toEqual({ lang: "ro", theme: "dark" });

    p.anmelden("konto-B");
    expect(lokaleAnzeige().lang, "et B le sien, inchangé par le passage de A").toBe("pl");
  });

  it("⑨ `josan:navigation` suit la même règle : les récents d'un autre ne sont pas dans mon menu", () => {
    // `merkliste.js` n'importe rien, et un banc le garde ainsi — un module
    // sans import ne peut pas écrire au Verlauf. Il reçoit donc le magasin
    // de CE compte, `merkSpeicher()`, là où il recevait le poste entier.
    const p = poste();
    const sp = merkSpeicher(p.speicher);
    p.anmelden("konto-A");
    merkSchreiben(zuletztMerken(merkLesen(sp), "/lohn", "Lohnabrechnung"), sp);
    merkSchreiben(favoritUmschalten(merkLesen(sp), "/plan", "Wochenplan").stand, sp);
    expect(merkLesen(sp).zuletzt[0].pfad).toBe("/lohn");

    p.anmelden("konto-B");
    expect(merkLesen(sp), "B ne lit pas où A est passé, ni ce que A a mis en favori")
      .toEqual({ zuletzt: [], favoriten: [] });
    merkSchreiben(zuletztMerken(merkLesen(sp), "/material", "Material"), sp);

    p.anmelden("konto-A");
    expect(merkLesen(sp).zuletzt[0].titel, "et A les retrouve, intacts").toBe("Lohnabrechnung");
    expect(merkLesen(sp).zuletzt.map((x) => x.pfad),
      "sans que celui de B s'y soit glissé").toEqual(["/lohn"]);
    expect(merkLesen(sp).favoriten[0].pfad).toBe("/plan");
  });

  it("⑩ le repli du menu voyage avec le compte, et rien de réservé n'entre dans `ui`", () => {
    const p = poste();
    p.anmelden("konto-A");
    lokalesMenueSchreiben({ zu: ["lohn"], reihung: "nutzung" });
    expect(lokalesMenue().zu).toEqual(["lohn"]);

    p.anmelden("konto-B");
    expect(lokalesMenue(), "B n'a replié aucun groupe : `null`, pas le repli de A").toBeNull();

    p.anmelden("konto-A");
    expect(lokalesMenue().zu, "A retrouve son menu").toEqual(["lohn"]);

    // Les deux champs réservés au cloisonnement ne sont PAS des réglages :
    // ils ne remontent jamais dans l'objet `ui`, donc jamais dans ce qui part
    // au magasin partagé par `ohneAnzeige`.
    lokaleAnzeigeSchreiben({ lang: "ro" });
    expect(Object.keys(lokaleAnzeige())).not.toContain(INHABER_FELD);
    expect(Object.keys(lokaleAnzeige())).not.toContain(KONTEN_FELD);
    expect(Object.keys(mitLokalerAnzeige({}))).not.toContain(KONTEN_FELD);
  });
});

// ------------------------------------------------------------
//  LA MIGRATION DE L'EXISTANT — décision de la coordination du 22.10 : « la
//  valeur non cloisonnée trouvée au premier chargement est ADOPTÉE par le
//  compte CONNECTÉ à ce moment (c'est lui qui l'a choisie, sa session survit
//  à la mise à jour), puis la clef ancienne disparaît ; SANS SESSION, elle
//  est ABANDONNÉE. »
// ------------------------------------------------------------
describe("X12 · ce que devient le réglage déjà posé le jour de la mise à jour", () => {
  it("⑪ avec une session vivante : la valeur en place est ADOPTÉE par celui qui l'a choisie", () => {
    const p = poste({ [UI_LOKAL_KEY]: JSON.stringify({ lang: "ro", theme: "dark" }) });
    p.anmelden("konto-A");                       // sa session a survécu à la mise à jour
    expect(lokaleAnzeige(), "rien ne lui est repris").toEqual({ lang: "ro", theme: "dark" });
    expect(p.speicher.brut(UI_LOKAL_KEY)[INHABER_FELD],
      "et la valeur porte désormais son nom").toBe("konto-A");

    p.anmelden("konto-B");
    expect(lokaleAnzeige(), "le suivant, lui, n'en hérite pas").toEqual({});
  });

  it("⑫ sans session : la valeur est ABANDONNÉE, le compte suivant part du défaut de la maison", () => {
    const p = poste({ [UI_LOKAL_KEY]: JSON.stringify({ lang: "ro", theme: "dark" }) });
    // Personne n'est connecté, et aucun jeton ne traîne : le poste est à la porte.
    expect(lokaleAnzeige().lang,
      "à la porte, l'écran garde ce qu'il montrait : on n'éteint pas la lumière").toBe("ro");

    p.anmelden("konto-B");
    expect(lokaleAnzeige(),
      "B n'a pas choisi cette langue, et personne ne la lui prête").toEqual({});
    expect(p.speicher.brut(UI_LOKAL_KEY)[KONTEN_FELD],
      "la valeur abandonnée n'est garée pour personne").toEqual({});
  });

  it("⑬ une session qui se rétablit n'est PAS une absence de session", () => {
    // Au démarrage, l'écran lit l'affichage AVANT que Supabase ait rendu son
    // compte : `kontoId()` répond encore `null`. Si on abandonnait là, on
    // reprendrait son choix au propriétaire légitime — sans le lui dire.
    const p = poste({
      [UI_LOKAL_KEY]: JSON.stringify({ lang: "ro" }),
      "sb-sbiwnyrmfroabvnbjslj-auth-token": "{}",
    });
    expect(lokaleAnzeige().lang, "l'écran démarre dans la langue en place").toBe("ro");
    expect(p.speicher.brut(UI_LOKAL_KEY)[INHABER_FELD],
      "et rien n'est tranché tant que le compte n'est pas connu").toBeUndefined();

    p.anmelden("konto-A");               // la session achève de se rétablir
    expect(lokaleAnzeige().lang, "A garde son roumain").toBe("ro");
  });

  it("⑭ hors navigateur, il n'y a pas d'appareil : rien n'est cloisonné, rien n'est écrit", () => {
    // La garde qui tient verts les bancs voisins (JOSAN-V2-R18, D5, S187-2,
    // N4) : ils stubent `localStorage` et jamais `window`.
    LOCAL = magasin({ [UI_LOKAL_KEY]: JSON.stringify({ lang: "ro", menue: { zu: ["lohn"] } }) });
    vi.stubGlobal("localStorage", LOCAL);
    expect(lokaleAnzeige()).toEqual({ lang: "ro" });
    lokaleAnzeigeSchreiben({ lang: "pl" });
    expect(LOCAL.brut(UI_LOKAL_KEY), "la clef garde sa forme d'avant, sans un champ de plus")
      .toEqual({ lang: "pl", menue: { zu: ["lohn"] } });
    const sp = merkSpeicher(LOCAL);
    expect(merkLesen(sp)).toEqual({ zuletzt: [], favoriten: [] });
    merkSchreiben(zuletztMerken(merkLesen(sp), "/plan", "Plan"), sp);
    expect(Object.keys(LOCAL.brut(MERK_KEY)),
      "sans compte, la clef garde sa forme d'avant : deux listes, rien de plus")
      .toEqual(["zuletzt", "favoriten"]);
  });
});
