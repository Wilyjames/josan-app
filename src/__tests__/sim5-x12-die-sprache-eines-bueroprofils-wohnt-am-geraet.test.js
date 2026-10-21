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
//  CE QUE CE BANC DEVIENDRA le jour où Wilfrid tranchera l'inverse : rouge,
//  et il nommera la décision qu'il faut alors écrire. C'est ce qu'on lui
//  demande.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { ohneAnzeige, lokaleAnzeige, lokaleAnzeigeSchreiben, mitLokalerAnzeige,
  UI_LOKAL_KEY, UI_LOKALE_FELDER, UI_STANDARD_FELDER } from "../lib/ui-schrift.js";

function magasin(depart = {}) {
  const m = new Map(Object.entries(depart));
  return {
    get length() { return m.size; },
    key: (i) => [...m.keys()][i] ?? null,
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { m.set(k, String(v)); },
    removeItem: (k) => { m.delete(k); },
  };
}

let LOCAL = null;
beforeEach(() => { LOCAL = magasin(); vi.stubGlobal("localStorage", LOCAL); });
afterEach(() => { vi.unstubAllGlobals(); });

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
