// ============================================================
//  S85 · « Fünf Uhr morgens, kein Netz im Tunnel » — LE BANDEAU QUI MANQUAIT.
//
//  CE QUI A FAIT NAÎTRE CE BANC. Le scénario S85 a été joué à l'écran le
//  04.09.2026 (SCHIRM, `page.setOfflineMode(true)` puis rechargement, session
//  Einsatzleitung déjà ouverte). Verdict : ROUGE. Ce qui tenait : aucun retour
//  au formulaire de connexion, aucun écran blanc, session vivante au retour du
//  réseau — la réparation du S57 fait son travail. Ce qui manquait, et que le
//  récit exige mot pour mot à 04:53 : « un bandeau dit clairement : hors ligne,
//  la lecture est du déjà-chargé ». La recherche faite sur le texte affiché
//  (offline / hors ligne / kein netz / keine verbindung, insensible à la casse)
//  n'a trouvé QUE « Profil wird geladen … » — un chargement générique, c'est-à-
//  dire le silence sous la forme d'une attente.
//
//  POURQUOI CE SILENCE COÛTE. Le récit enchaîne : à 04:58 Osman tape DEUX FOIS
//  sur Bestätigen. Ce double tap ne naît pas de la maladresse, il naît de
//  l'écran qui ne dit pas pourquoi rien ne bouge. `OfflineLeiste` disait bien
//  la coupure — mais elle vit DANS `App`, qui n'est pas encore monté pendant le
//  démarrage à froid : entre la page ouverte et le profil lu, la coquille était
//  seule, et muette.
//
//  CE QUI EST MESURÉ ICI. Le composant `NetzBand` est RENDU, avec un
//  `navigator` feint pour chacun des trois états possibles ; `OfflineLeiste`
//  est RENDUE elle aussi, en mode équipe, hors ligne puis en ligne. Le CÂBLAGE
//  de la coquille (`AuthGate.jsx` — 900 lignes qu'aucun test ne monte sans
//  Supabase) est lu à la source, et seulement lui.
//
//  CE QUI N'EST PAS REPRIS D'AILLEURS. La règle du démarrage hors ligne
//  (`profilWartefrist` / `profilNotausgang`) a son banc, S57
//  (src/lib/__tests__/agenten-szenario-s57-der-tunnel-ohne-ende.test.js) ; la
//  promesse de la file d'écriture a le sien (n°117). Ici, une seule chose : la
//  coquille dit-elle ce qui manque, et ce que vaut ce qu'on lit.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const AUTH = readFileSync(new URL("../../AuthGate.jsx", import.meta.url), "utf8");

const NetzBand = (await import("../NetzBand.jsx")).default;
const OfflineLeiste = (await import("../OfflineLeiste.jsx")).default;

/** Le seul fait que le navigateur donne — feint, état par état. */
function netz(onLine) {
  vi.stubGlobal("navigator", onLine === undefined ? {} : { onLine });
}
/** Le pont d'équipe : `OfflineLeiste` se tait hors de lui, et c'est voulu. */
function teamModus() {
  vi.stubGlobal("window", { storage: {}, addEventListener() {}, removeEventListener() {} });
}

afterEach(() => { vi.unstubAllGlobals(); });

// ------------------------------------------------------------
//  ① LE BANDEAU DE LA COQUILLE — CE QU'IL DIT, ET QUAND
// ------------------------------------------------------------
describe("① NetzBand — hors ligne, l'écran le dit, et dit ce que vaut la lecture", () => {
  it("hors ligne : les deux moitiés de la vérité sont à l'écran", () => {
    netz(false);
    const html = renderToStaticMarkup(createElement(NetzBand));
    expect(html, "ce qui manque : le réseau").toMatch(/Kein Netz/);
    expect(html, "ce que vaut ce qu'on lit : du déjà-chargé")
      .toMatch(/Du siehst zuletzt geladene Daten\./);
  });

  it("hors ligne : la recherche EXACTE de la sonde S85 trouve enfin quelque chose", () => {
    // Le mesureur cherchait /offline|hors ligne|kein netz|keine verbindung/i
    // dans le corps de la page, et ne trouvait rien. Même filtre, ici.
    netz(false);
    const html = renderToStaticMarkup(createElement(NetzBand));
    expect(/offline|hors ligne|kein netz|keine verbindung/i.test(html)).toBe(true);
  });

  it("en ligne : RIEN — un bandeau permanent finit par ne plus être lu", () => {
    netz(true);
    expect(renderToStaticMarkup(createElement(NetzBand))).toBe("");
  });

  it("un navigateur qui ne sait pas n'accuse jamais le câble (la règle du S57)", () => {
    // `navigator.onLine === false` est le SEUL fait : `undefined` se tait.
    netz(undefined);
    expect(renderToStaticMarkup(createElement(NetzBand))).toBe("");
  });

  it("pas de `navigator` du tout : il se tait au lieu de jeter", () => {
    vi.stubGlobal("navigator", undefined);
    expect(() => renderToStaticMarkup(createElement(NetzBand))).not.toThrow();
    expect(renderToStaticMarkup(createElement(NetzBand))).toBe("");
  });

  it("il s'annonce aux lecteurs d'écran, et ne s'imprime pas", () => {
    netz(false);
    const html = renderToStaticMarkup(createElement(NetzBand));
    expect(html).toMatch(/role="status"/);
    expect(html).toMatch(/aria-live="polite"/);
    expect(html).toMatch(/no-print/);
  });

  it("son style ne dépend d'aucune feuille : `styles.js` n'est injecté que par `App`", () => {
    netz(false);
    const html = renderToStaticMarkup(createElement(NetzBand));
    // Fond, couleur et position sont EN LIGNE — sinon, avant `App`, le
    // bandeau serait un texte gris sur fond gris, au milieu de nulle part.
    // 05.09.2026, coquille premium — LA REGLE QUE CE BANC PORTE EST « EN
    // LIGNE », PAS « CE GRIS-LA ». Le fond etait #334155 : un gris FROID
    // etranger a la maison (langue de design §4 — les gris etrangers sont
    // interdits, ils se voient comme une tache a cote de l'encre bleutee).
    // Il passe a l'encre de la maison, #1A2738 (= C.ink), ecrite ici EN
    // CLAIR et non importee : ce banc exige justement qu'aucune feuille ne
    // soit necessaire, et la valeur reste donc en ligne. Le blanc sur cette
    // encre lit 14,9:1. Ce qui est mesure ci-dessous n'a pas change : la
    // position et le fond sont dans l'attribut `style`, pas dans une classe.
    expect(html).toMatch(/style="[^"]*position:fixed/);
    expect(html).toMatch(/style="[^"]*background:#1A2738/);
    expect(html).toMatch(/style="[^"]*color:#fff/);
  });

  it("l'état de DÉPART vient d'une lecture directe, pas d'un événement (n°166)", () => {
    // C'est TOUT le cas du S85 : une page rouverte DÉJÀ hors ligne ne reçoit
    // aucune transition `offline`. Le premier rendu doit donc déjà parler —
    // c'est ce que les cas ci-dessus prouvent, ce banc n'exécutant aucun
    // effet. On garde ici la preuve que la lecture est bien à l'INITIALISATION
    // de l'état, et que les deux transitions sont écoutées et rendues.
    const SRC = readFileSync(new URL("../NetzBand.jsx", import.meta.url), "utf8");
    expect(SRC).toMatch(/useState\(netzWeg\)/);
    expect(SRC).toMatch(/addEventListener\("offline", ab\)/);
    expect(SRC).toMatch(/addEventListener\("online", auf\)/);
    expect(SRC, "et il rend ses écouteurs").toMatch(/removeEventListener\("offline", ab\)/);
  });
});

// ------------------------------------------------------------
//  ② LA COQUILLE LE MONTE — SUR LES DEUX ÉCRANS QU'ELLE REND ELLE-MÊME
// ------------------------------------------------------------
describe("② AuthGate — le bandeau est câblé là où `App` n'existe pas encore", () => {
  it("l'écran d'attente (« Profil wird geladen … ») le porte", () => {
    const i = AUTH.indexOf("const loadingScreen = (txt) => (");
    expect(i, "l'écran d'attente du S85").toBeGreaterThan(-1);
    const bloc = AUTH.slice(i, i + 700);
    expect(bloc).toMatch(/<NetzBand \/>/);
    expect(bloc, "et le texte d'attente reste").toMatch(/\{txt\}/);
  });

  it("l'écran de connexion aussi — sans réseau, aucun mot de passe ne passera", () => {
    // `jg-root` sert aussi à l'écran « nouveau mot de passe » (un retour de
    // lien, donc en ligne par construction) : c'est le DERNIER qui est
    // l'accueil de connexion.
    // 13.09.2026 — CE BANC S'ANCRAIT SUR L'APPARENCE, PAS SUR L'IDENTITE.
    //  Il cherchait la chaine exacte du style en ligne, `overflow: "hidden"`
    //  compris. Le jour ou l'ecran de connexion a du DEFILER au lieu de couper
    //  (la mention legale du paragraphe 5 DDG tombait sous le bord de la
    //  fenetre, hors d'atteinte), ce banc est devenu rouge en annoncant
    //  « expected -1 to be greater than -1 » : il ne disait plus que le
    //  bandeau reseau manquait, il disait qu'il n'avait pas trouve l'ECRAN.
    //  Un banc se tient a ce qui identifie la chose — sa classe — jamais a la
    //  facon dont elle est peinte ce mois-ci. Meme lecon que la barre laterale
    //  ancree sur sa couleur, payee le 12.09.
    const i = AUTH.lastIndexOf('<div className="jg-root"');
    expect(i, "l'ecran de connexion (le DERNIER jg-root)").toBeGreaterThan(-1);
    expect(AUTH.slice(i, i + 900)).toMatch(/<NetzBand \/>/);
  });

  it("il est importé du module qui porte la règle, jamais recopié dans la coquille", () => {
    expect(AUTH).toMatch(/import NetzBand from "\.\/components\/NetzBand\.jsx";/);
  });

  it("n°117 n'est pas entamé : la coquille ne monte PAS le bandeau de la file", () => {
    // Deux bandeaux à l'écran, c'était le défaut du n°117. Ils ne se croisent
    // jamais : dès que `App` est rendu, la coquille ne rend plus rien.
    expect(AUTH).not.toMatch(/<OfflineLeiste\s*\/?>/);
    expect(AUTH).not.toMatch(/import\s+OfflineLeiste/);
  });
});

// ------------------------------------------------------------
//  ③ ET DANS L'APP, LE MÊME AVEU — LA LECTURE EST DU DÉJÀ-CHARGÉ
// ------------------------------------------------------------
describe("③ OfflineLeiste — elle disait l'écriture, elle dit maintenant la lecture", () => {
  it("hors ligne : la promesse d'envoi ET l'aveu sur ce qu'on lit", () => {
    teamModus(); netz(false);
    const html = renderToStaticMarkup(createElement(OfflineLeiste));
    expect(html).toMatch(/Kein Netz/);
    expect(html, "la file : ce qui part plus tard")
      .toMatch(/gespeichert und später gesendet/);
    expect(html, "la lecture : ce qui date du dernier chargement")
      .toMatch(/Du siehst zuletzt geladene Daten\./);
  });

  it("en ligne, sans rien en file : le bandeau se tait entièrement", () => {
    teamModus(); netz(true);
    expect(renderToStaticMarkup(createElement(OfflineLeiste))).toBe("");
  });

  it("l'aveu ne paraît QU'hors ligne — en ligne il serait faux", () => {
    const SRC = readFileSync(new URL("../OfflineLeiste.jsx", import.meta.url), "utf8");
    expect(SRC).toMatch(/\{!online && <span className="off-alt">\{tt\("Du siehst zuletzt geladene Daten\."\)\}<\/span>\}/);
  });
});
