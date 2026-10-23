// ============================================================
//  n°439 — LA TAILLE ET LA POLICE OBÉISSENT À CELUI QUI LIT.
//
//  ORDRE DE WILFRID (12.09.2026) : « on doit pouvoir agrandir et baisser la
//  taille à volonté de la police, et changer également la police d'écriture,
//  à volonté. »
//
//  CE QUI EXISTAIT, ET POURQUOI CE N'ÉTAIT PAS CELA : un seul interrupteur
//  « normal / gross », rendu par `[data-fs=big] .content{zoom:1.15}`. Trois
//  défauts dans une seule règle :
//    ① DEUX conteneurs seulement. La barre latérale, l'en-tête, les fenêtres
//      modales, les toasts et les cloches gardaient leur taille : celui qui a
//      besoin de grandes lettres les obtenait au milieu de l'écran, et nulle
//      part où l'on décide (les menus, les boutons, les alertes) ;
//    ② un seul cran, ni plus petit, ni plus grand que 115 % ;
//    ③ `zoom` n'est pas une taille de police : il grossit les bordures, les
//      images et les espaces, et il décale ce que mesure une sonde d'écran.
//
//  CE QUE CE BANC GARDE : l'échelle `--fs-*` recalculée à la RACINE, donc
//  suivie par tout ce qui écrit `font-size:var(--fs-…)` ; la police par
//  `--jf` ; les deux persistés ; et l'ancien réglage « gross » repris sans
//  rien perdre. Il garde aussi ce qui ne doit PAS bouger : les documents
//  imprimés et les PDF, qui portent leurs tailles en dur.
// ============================================================
import { describe, it, expect } from "vitest";
import { koerperAb } from "../../__tests__/_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import {
  SCHRIFT_STUFEN, SCHRIFT_STANDARD, SCHRIFTEN, schriftVon,
  naechsteStufe, stufeVerschieben, fsVariablen, normUi, schriftAnwenden,
  UI_LOKALE_FELDER, lokaleAnzeige, lokaleAnzeigeSchreiben,
  lokaleAnzeigeLoeschen, ohneAnzeige, mitLokalerAnzeige, UI_STANDARD_FELDER,
} from "../ui-schrift.js";
import { FS_SKALA, css } from "../../styles.js";

const ICI = dirname(fileURLToPath(import.meta.url));
const APP = readFileSync(join(ICI, "..", "..", "legacy", "App.jsx"), "utf8");

/** Une fausse racine : la suite n'a pas de DOM, on rend ce que le vrai
 *  `documentElement.style` offre — `setProperty` et un `dataset`. */
function falscheWurzel() {
  const props = {};
  return { style: { setProperty: (n, v) => { props[n] = v; } }, dataset: {}, props };
}

describe("n°439 — la taille de la police", () => {
  it("① les crans vont du plus petit au très grand, et 100 % en fait partie", () => {
    expect(SCHRIFT_STUFEN[0], "on peut aussi RÉDUIRE").toBeLessThan(100);
    expect(SCHRIFT_STUFEN[SCHRIFT_STUFEN.length - 1], "et beaucoup agrandir").toBeGreaterThanOrEqual(180);
    expect(SCHRIFT_STUFEN).toContain(SCHRIFT_STANDARD);
    expect([...SCHRIFT_STUFEN].sort((a, b) => a - b), "les crans montent").toEqual(SCHRIFT_STUFEN);
    expect(new Set(SCHRIFT_STUFEN).size, "aucun cran en double").toBe(SCHRIFT_STUFEN.length);
  });

  it("② un cran plus haut, un cran plus bas, et rien au-delà des bornes", () => {
    expect(stufeVerschieben(100, 1)).toBeGreaterThan(100);
    expect(stufeVerschieben(100, -1)).toBeLessThan(100);
    const haut = SCHRIFT_STUFEN[SCHRIFT_STUFEN.length - 1];
    const bas = SCHRIFT_STUFEN[0];
    expect(stufeVerschieben(haut, 1), "au sommet, on reste au sommet").toBe(haut);
    expect(stufeVerschieben(bas, -1), "au plancher, on reste au plancher").toBe(bas);
    // Une valeur écrite à la main dans le magasin ne casse rien.
    expect(naechsteStufe(137)).toBe(140);
    expect(naechsteStufe("abc")).toBe(SCHRIFT_STANDARD);
    expect(naechsteStufe(null)).toBe(SCHRIFT_STANDARD);
    expect(naechsteStufe(10_000)).toBe(haut);
  });

  it("③ toute l'échelle suit, en pixels entiers, jamais en dessous du lisible", () => {
    const cent = fsVariablen(100);
    for (const [nom, px] of Object.entries(FS_SKALA)) expect(cent[nom], nom).toBe(`${px}px`);
    const grand = fsVariablen(200);
    for (const nom of Object.keys(FS_SKALA)) {
      expect(parseFloat(grand[nom]), `${nom} grandit`).toBeGreaterThan(parseFloat(cent[nom]));
      expect(grand[nom], "en pixels entiers").toMatch(/^\d+px$/);
    }
    const petit = fsVariablen(SCHRIFT_STUFEN[0]);
    for (const nom of Object.keys(FS_SKALA)) expect(parseFloat(petit[nom]), `${nom} reste lisible`).toBeGreaterThanOrEqual(7);
    // L'échelle garde son ORDRE : les titres restent plus grands que le corps.
    expect(parseFloat(grand["--fs-5xl"])).toBeGreaterThan(parseFloat(grand["--fs-md"]));
  });
});

describe("n°439 — la police d'écriture", () => {
  it("④ plusieurs polices, toutes prises sur la machine (l'app marche hors ligne)", () => {
    expect(SCHRIFTEN.length, "un vrai choix, pas un interrupteur").toBeGreaterThanOrEqual(4);
    for (const s of SCHRIFTEN) {
      expect(s.id && s.label && s.stack, s.id).toBeTruthy();
      expect(s.stack, `${s.id} ne va chercher aucune fonte au dehors`).not.toMatch(/url\(|https?:|@import/);
      // 12.09.2026 : « ajoute une multitude de polices, même 20 très stylées ».
      // Deux des vingt-quatre sont des écritures manuscrites, et la famille
      // générique qui les termine est `cursive` — la seule juste pour elles.
      // La garde vise ce qu'elle protège : qu'AUCUNE pile ne se termine sans
      // famille générique, donc sans repli lisible sur une machine nue.
      expect(s.stack, `${s.id} finit par une famille générique`)
        .toMatch(/(sans-serif|serif|monospace|cursive|fantasy|system-ui)\s*$/);
    }
    expect(new Set(SCHRIFTEN.map((s) => s.id)).size).toBe(SCHRIFTEN.length);
    expect(schriftVon("erfunden").id, "un id inconnu retombe sur la première").toBe(SCHRIFTEN[0].id);
  });
});

describe("n°439 — ce qui est posé sur le document, et ce qui est gardé", () => {
  it("⑤ la racine reçoit l'échelle ET la police", () => {
    const r = falscheWurzel();
    const rendu = schriftAnwenden(r, { fsProzent: 140, schrift: "serif" });
    expect(rendu.fsProzent).toBe(140);
    expect(r.props["--fs-md"]).toBe(fsVariablen(140)["--fs-md"]);
    expect(r.props["--jf"], "la police choisie").toBe(schriftVon("serif").stack);
    expect(r.dataset.fsProzent).toBe("140");
    expect(r.dataset.schrift).toBe("serif");
    expect(schriftAnwenden(null, {}), "sans racine, rien ne casse").toBeNull();
  });

  it("⑥ l'ancien réglage « gross » est repris, et les défauts tiennent", () => {
    expect(normUi({ fs: "gross" }).fsProzent, "un cran au-dessus, comme avant").toBeGreaterThan(100);
    expect(normUi({}).fsProzent).toBe(SCHRIFT_STANDARD);
    expect(normUi({}).schrift).toBe(SCHRIFTEN[0].id);
    expect(normUi(null).theme).toBe("hell");
    expect(normUi({ theme: "dunkel", lang: "fr" })).toMatchObject({ theme: "dunkel", lang: "fr" });
  });

  it("⑦ l'app pose bien le réglage, et l'écran l'offre dans les deux sens", () => {
    expect(APP, "la racine reçoit le réglage").toContain("schriftAnwenden(r,u)");
    // ============================================================
    //  13.09.2026 — CE CONTRÔLE EXIGEAIT `mitLokalerAnzeige(normUi(await sGet
    //  …))`, ET C'ÉTAIT PRÉCISÉMENT LE DÉFAUT.
    //
    //  `normUi` reconstruit un objet de CINQ champs (theme, lang, fs,
    //  fsProzent, schrift) et laisse tomber `standard`. Interposé AVANT
    //  `mitLokalerAnzeige`, il détruisait donc le standard de la maison avant
    //  que `hausStandard` ne le lise : le réglage du master n'atteignait
    //  personne, et disparaissait de son propre écran au rechargement suivant.
    //  Mesuré : un standard { elegant, 125 %, tr } ressortait { standard,
    //  100 %, de }.
    //
    //  `normUi` vit DÉJÀ à l'intérieur de `mitLokalerAnzeige` (ui-schrift.js) :
    //  la normalisation au chargement n'est pas perdue, elle se fait au bon
    //  moment. Le but de ce contrôle — « le magasin est normalisé, et
    //  l'appareil a le dernier mot » — est tenu plus complètement qu'avant.
    // ============================================================
    expect(APP, "le magasin passe brut : mitLokalerAnzeige normalise lui-même")
      .toContain('mitLokalerAnzeige(await sGet("app:ui",null))');
    expect(APP, "aucune lecture n'interpose normUi, qui détruirait le standard")
      .not.toMatch(/mitLokalerAnzeige\(\s*normUi\(/);
    expect(APP, "on peut réduire").toContain("stufeVerschieben(ui.fsProzent,-1)");
    expect(APP, "on peut agrandir").toContain("stufeVerschieben(ui.fsProzent,1)");
    // 12.09.2026 : le choix de la police passe désormais par un aiguillage —
    // la première ligne (« Wie im Haus ») EFFACE le choix personnel au lieu
    // d'en poser un, pour rendre la main au standard de l'administrateur.
    expect(APP, "et choisir la police").toContain("else setUi({...ui,schrift:v});");
    // 13.09.2026 : l'aiguillage inline est devenu un geste NOMMÉ, partagé par
    // les deux écrans qui l'offrent (voir ⑮). La première ligne efface toujours
    // le choix personnel au lieu d'en poser un.
    expect(APP, "et revenir au standard de la maison").toContain('setUiWieImHaus("schrift")');
    // Un bouton qui ne peut plus rien faire le DIT (n°… « un refus exige son motif »).
    expect(APP).toMatch(/disabled=\{\(ui\.fsProzent\|\|100\)<=SCHRIFT_STUFEN\[0\]\}/);
  });

  it("⑧ le vieux zoom est parti : il ne grossissait que le milieu de l'écran", () => {
    expect(css, "plus de zoom sur deux conteneurs").not.toMatch(/\[data-fs=big\][^{]*\{zoom/);
    // …et l'échelle vit toujours à la racine, c'est elle que l'on recalcule.
    expect(css).toMatch(/:root\{[^}]*--fs-md:\d+px/);
  });

  it("⑨ ce qui part chez un client ne bouge pas : les PDF gardent leurs tailles", () => {
    const pdf = readFileSync(join(ICI, "..", "export", "pdf.js"), "utf8");
    expect(pdf, "le moteur PDF n'écoute pas le réglage d'écran").not.toContain("ui-schrift");
    expect(pdf, "il écrit ses tailles lui-même").toMatch(/setFontSize\(\s*\d/);
  });

  it("⑩ le pied de la barre porte le choix de la police, sans déborder", () => {
    // ============================================================
    //  12.09.2026 — DEUX MESURES, DEUX ORDRES.
    //
    //  ① « c'est horrible » (Wilfrid, capture d'écran). Le pied est une grille
    //  à deux colonnes ; elle n'attendait qu'un seul sélecteur. En ajoutant
    //  celui de la police, la rangée des cinq pictogrammes se retrouvait
    //  écrasée sur une demi-largeur et les deux sélecteurs s'empilaient dans
    //  l'autre moitié, coupés au milieu d'un mot.
    //
    //  ② « la langue dans la nav n'est plus nécessaire parce que la langue se
    //  règle déjà en haut ». Le sélecteur de langue quitte donc le pied ; celui
    //  de la barre du haut cesse d'être un doublon (`m-dup`), sinon il
    //  disparaîtrait sur téléphone et la langue ne se réglerait plus nulle part.
    //
    //  Mesure hors ligne après correction, sur la VRAIE feuille : à 1440 px la
    //  rangée fait 204 px dans une barre de 236 ; à 375 px et à 320 px, aucun
    //  élément ne sort du cadre.
    // ============================================================
    const colonnes = (motif) => (css.match(motif) || []).filter((r) => /grid-column/.test(r));
    const grilles = colonnes(/\.side-foot \.ui-tgl\{[^}]*\}/g);
    expect(grilles.length, "la barre large et la barre du bas").toBeGreaterThanOrEqual(2);
    for (const r of grilles) expect(r, r).toMatch(/grid-column:1\/-1/);
    const sel = colonnes(/\.side-foot \.lang-sel\{[^}]*\}/g);
    expect(sel.length).toBeGreaterThanOrEqual(2);
    for (const r of sel) expect(r, r).toMatch(/grid-column:1\/-1/);
    expect(APP, "la langue a quitté la barre latérale").not.toMatch(/className="lang-sel no-print"/);
    expect(APP, "la langue reste atteignable sur téléphone").toContain('className="mbt-lang"');
    expect(APP).not.toContain('className="mbt-lang m-dup"');
    expect(APP).toContain('className="lang-sel schrift-sel no-print"');
  });

  it("⓪ le pied tient sur TROIS rangées, et le choix de la police se voit", () => {
    // ============================================================
    //  12.09.2026, fin de nuit — QUATRE ORDRES SUR LE MÊME PIED.
    //
    //  ① « où est la pastille qui permet la bascule vers un autre profil ? »
    //  Elle était là, à côté d'Abmelden. Je l'ai redessinée en carte dorée
    //  pleine largeur ; Wilfrid a tranché : « remets comme c'était, c'était
    //  beau ; ça doit être juste 3 lignes, pas 4 ». Ce qui la rendait
    //  introuvable n'était pas sa forme, c'était la QUATRIÈME rangée.
    //
    //  ② « non, enlève le Lokal » puis « ou Team-Modus » : la pastille de mode
    //  quitte le pied. Elle était déjà masquée sur téléphone depuis toujours
    //  sans que personne le remarque, la preuve qu'elle ne manquait à aucun
    //  geste. C'est elle, la quatrième rangée.
    //
    //  ③ « et le JOSAN à côté » : le mot-marque posé contre le logo s'en va ;
    //  l'image porte déjà le nom.
    //
    //  ④ « on ne peut plus choisir les fontes de police ? », puis « rends le
    //  choix des fontes plus visible ». Sans rangée de plus et sans le
    //  cartouche « Aa » qu'il a refusé : le sélecteur s'écrit DANS la police
    //  choisie, chaque option dans la sienne, et un liseré doré le distingue.
    //
    //  MESURE HORS LIGNE après correction, sur la VRAIE feuille : à 1440 px,
    //  trois rangées, pied haut de 145 px ; à 375 px et à 320 px, rien de
    //  coupé et aucun débordement de page.
    // ============================================================
    expect(APP, "la pastille de mode a quitté le pied").not.toMatch(/className=\{"mode-pill "\+modus\(\)\}/);
    expect(APP).toContain('className="side-out side-wechsel"');
    expect(css, "la bascule et Abmelden partagent une rangée")
      .toMatch(/\.side-foot:has\(\.side-wechsel\) \.side-out:not\(\.side-wechsel\)\{grid-column:2\/3/);
    expect(APP, "le mot-marque JOSAN a quitté la barre").not.toContain('className="side-wordmark"');
    expect(APP, "le sélecteur s'écrit dans la police choisie")
      .toMatch(/style=\{\{fontFamily:\(SCHRIFTEN\.find/);
    expect(APP, "chaque option porte sa propre fonte").toContain("style={{fontFamily:s2.stack}}");
    expect(css, "le sélecteur de police a son liseré").toMatch(/\.schrift-sel\{[^}]*border-color:rgba\(194,154,75/);
    expect(APP, "le cartouche Aa reste retiré").not.toContain("schrift-mark");
    expect(css).not.toContain("schrift-mark");
    // La liste déroulante est rendue par le système : sans règle explicite,
    // Windows la peint en blanc au milieu d'une barre bleu nuit.
    expect(css, "la liste porte le bleu nuit de la barre").toMatch(/\.schrift-sel option\{background:#152136/);
    expect(css, "la ligne choisie prend l'or").toMatch(/\.schrift-sel option:checked[^{]*\{[^}]*C29A4B/);
  });

  it("⑪ le réglage d'affichage reste sur l'appareil, il ne descend chez personne", () => {
    // ============================================================
    //  12.09.2026, ordre de Wilfrid : « la sélection de la taille ou de la
    //  fonte ne doit agir que sur la session locale et pas influencer tout le
    //  monde qui se connecte… chacun doit être libre de sélectionner la fonte
    //  ou la taille pour sa propre session ».
    //
    //  LE DÉFAUT MESURÉ : `app:ui` part par `sSet`, donc dans le magasin
    //  PARTAGÉ, au même titre que les semaines. Le thème, la taille et la
    //  police choisis par un profil descendaient chez TOUS les autres à leur
    //  prochaine lecture. La clef datait d'un temps où l'app n'avait qu'un
    //  utilisateur ; personne n'avait voulu ce partage.
    // ============================================================
    const boite = {};
    const avant = globalThis.localStorage;
    globalThis.localStorage = {
      getItem: (k) => (k in boite ? boite[k] : null),
      setItem: (k, v) => { boite[k] = String(v); },
    };
    try {
      // ① Rien de l'affichage ne part dans le partage. 12.09.2026, second
      //   ordre de Wilfrid : « la langue se change aussi localement » — elle a
      //   rejoint l'appareil, et le partage ne garde plus que le standard.
      const geteilt = ohneAnzeige({ lang: "fr", theme: "dunkel", fsProzent: 160, schrift: "elegant", fs: "gross",
        standard: { schrift: "zeitung" } });
      expect(geteilt, "seul le standard de la maison voyage").toEqual({ standard: { schrift: "zeitung" } });
      for (const k of UI_LOKALE_FELDER) expect(geteilt, k).not.toHaveProperty(k);

      // ② Ce que je choisis se range sur MON appareil, et se relit.
      expect(lokaleAnzeigeSchreiben({ lang: "fr", theme: "dunkel", fsProzent: 160, schrift: "elegant" })).toBe(true);
      expect(lokaleAnzeige()).toMatchObject({ lang: "fr", theme: "dunkel", fsProzent: 160, schrift: "elegant" });

      // ③ L'appareil L'EMPORTE sur le standard de la maison ET sur ce que le
      //    magasin partagé garderait d'un autre profil.
      const pose = mitLokalerAnzeige({ lang: "de", theme: "hell", fsProzent: 90, schrift: "plakat",
        standard: { fsProzent: 125, schrift: "zeitung" } });
      expect(pose.schrift, "ma police gagne").toBe("elegant");
      expect(pose.fsProzent, "ma taille gagne").toBe(160);
      expect(pose.theme, "mon thème gagne").toBe("dunkel");
      expect(pose.lang, "et ma langue aussi, depuis le 12.09").toBe("fr");
    } finally {
      if (avant === undefined) delete globalThis.localStorage; else globalThis.localStorage = avant;
    }
  });

  it("⑫ un navigateur qui refuse le stockage n'empêche pas l'app de s'afficher", () => {
    // Navigation privée, données de site bloquées, ou un banc sans
    // `localStorage` : la lecture rend {} et l'écriture ne jette pas. L'app
    // retombe alors sur les valeurs de la maison, elle ne casse pas.
    const avant = globalThis.localStorage;
    globalThis.localStorage = {
      getItem: () => { throw new Error("refuse"); },
      setItem: () => { throw new Error("refuse"); },
    };
    try {
      expect(lokaleAnzeige()).toEqual({});
      expect(lokaleAnzeigeSchreiben({ schrift: "elegant" })).toBe(false);
      expect(lokaleAnzeigeLoeschen("schrift")).toBe(false);
      // Sans stockage, plus rien ne dit la langue : le poste démarre dans
      // celle de la maison, l'allemand, au lieu de casser.
      expect(mitLokalerAnzeige({ lang: "pl" })).toMatchObject({ lang: "de", schrift: "standard" });
    } finally {
      if (avant === undefined) delete globalThis.localStorage; else globalThis.localStorage = avant;
    }
  });

  it("⑬ l'app est câblée sur l'appareil : elle n'écrit plus l'affichage dans le partage", () => {
    // ============================================================
    //  13.09.2026 — CE CONTRÔLE VISAIT JUSTE ET S'ARRÊTAIT À MI-CHEMIN.
    //
    //  Son titre dit « elle n'écrit plus l'affichage dans le partage », et il
    //  le prouvait par le FILTRE : `spiegelSchreiben("app:ui",ohneAnzeige(v))`.
    //  Le filtre faisait bien son travail — il retirait les cinq champs
    //  d'affichage — mais ce qui restait était `{ standard }`, et `standard`
    //  valait {} tant que la lecture le détruisait. Chaque bascule
    //  clair/sombre, de n'importe quel compte, réécrivait donc la clé partagée
    //  avec un standard VIDE : le réglage du master disparaissait pour toute
    //  la maison, du fait de quelqu'un qui n'avait rien demandé.
    //
    //  Un choix personnel n'a aucune raison de voyager. `setUi` n'écrit plus
    //  que l'appareil ; le magasin partagé n'est touché que par
    //  `setUiStandard`, réservé au master. Le but de ce contrôle est donc
    //  atteint pleinement, et non plus à moitié.
    // ============================================================
    const iSetUi = APP.indexOf("const setUi=(v)=>{");
    expect(iSetUi, "la fonction setUi doit exister").toBeGreaterThan(0);
    const corpsSetUi = koerperAb(APP, iSetUi);
    expect(corpsSetUi, "l'appareil garde le choix").toContain("lokaleAnzeigeSchreiben(v)");
    expect(corpsSetUi, "un geste d'affichage personnel ne touche plus le partage")
      .not.toContain('spiegelSchreiben("app:ui"');
    expect([...APP.matchAll(/spiegelSchreiben\("app:ui"/g)].length,
      "une seule écriture du partage dans tout le fichier : celle du master").toBe(1);
    expect(APP, "le magasin passe brut aux deux lectures")
      .toContain('mitLokalerAnzeige(await sGet("app:ui",null))');
    expect(APP, "la relecture par requête pose elle aussi le local")
      .toContain("mitLokalerAnzeige(x)");
    expect(APP, "plus d'écriture nue").not.toMatch(/spiegelSchreiben\("app:ui",v\)/);
  });

  it("⑭ le standard de l'administrateur s'impose à qui n'a rien choisi", () => {
    // ============================================================
    //  12.09.2026, ordre de Wilfrid : « mais l'admin, de son profil, peut
    //  setzen la fonte standard qui s'impose à tout le monde, ainsi que la
    //  taille standard qui s'impose à tout le monde, dans ses réglages. »
    //
    //  TROIS ÉTAGES, du plus faible au plus fort : les valeurs de la maison,
    //  puis le STANDARD posé par l'administrateur (le seul réglage d'affichage
    //  qui voyage, dans `app:ui.standard`), puis le choix PERSONNEL, qui reste
    //  sur l'appareil de celui qui l'a fait.
    // ============================================================
    const boite = {};
    const avant = globalThis.localStorage;
    globalThis.localStorage = {
      getItem: (k) => (k in boite ? boite[k] : null),
      setItem: (k, v) => { boite[k] = String(v); },
    };
    try {
      const geteilt = { standard: { fsProzent: 125, schrift: "zeitung" } };
      // ① Qui n'a rien choisi reçoit le standard de la maison.
      const sans = mitLokalerAnzeige(geteilt);
      expect(sans.schrift, "le standard s'impose").toBe("zeitung");
      expect(sans.fsProzent, "la taille du standard s'impose").toBe(125);
      // ② Le standard, LUI, voyage : il reste dans ce qui part en partagé.
      expect(ohneAnzeige(geteilt), "le standard est le seul affichage qui voyage")
        .toEqual({ standard: { fsProzent: 125, schrift: "zeitung" } });
      // ③ Et il revient lisible pour l'écran de l'administrateur.
      expect(sans.standard).toEqual({ fsProzent: 125, schrift: "zeitung" });
      // ④ Qui a choisi garde son choix, standard ou pas.
      lokaleAnzeigeSchreiben({ schrift: "handschrift" });
      expect(mitLokalerAnzeige(geteilt).schrift, "mon choix tient").toBe("handschrift");
      // ⑤ … et « Wie im Haus » le lui rend.
      lokaleAnzeigeLoeschen("schrift");
      expect(mitLokalerAnzeige(geteilt).schrift, "le retour au standard").toBe("zeitung");
    } finally {
      if (avant === undefined) delete globalThis.localStorage; else globalThis.localStorage = avant;
    }
  });

  it("⑮ l'écran de l'administrateur pose le standard sans rien écrire sur son appareil", () => {
    // `setUiStandard` ne doit PAS appeler `lokaleAnzeigeSchreiben` : sinon
    // poser le standard de la maison donnerait au passage une surcharge
    // personnelle à l'administrateur, qui cesserait de suivre ce qu'il vient
    // de poser. Le premier à ne plus voir le standard serait celui qui l'a
    // décidé.
    const i = APP.indexOf("const setUiStandard=");
    expect(i, "l'écrivain du standard existe").toBeGreaterThan(0);
    const corps = koerperAb(APP, i);
    expect(corps, "le standard part dans le partagé").toContain('spiegelSchreiben("app:ui",ohneAnzeige(v))');
    expect(corps, "il ne touche pas l'appareil").not.toContain("lokaleAnzeigeSchreiben");
    // 12.09.2026, ordre de Wilfrid : « seul à l'admin master ». Pas `isAdmin`,
    // qui vaut aussi pour la Geschäftsführerin et sert ailleurs aux rôles et
    // aux accès : il a nommé le profil, et lui seul pose ce que tout le monde
    // recevra.
    const j = APP.indexOf('t="ANZEIGE — STANDARD FÜR ALLE"');
    expect(j, "la section existe").toBeGreaterThan(0);
    expect(APP.slice(Math.max(0, j - 120), j), "elle est réservée au master")
      .toMatch(/drole==="master"&&<Sec /);
    expect(APP, "les deux réglages écrivent le standard")
      .toContain("setUiStandard({...((ui&&ui.standard)||{}),schrift:");
    expect(APP).toContain("setUiStandard({...((ui&&ui.standard)||{}),fsProzent:");
    // 12.09.2026, second ordre : « seul le master peut changer ces détails pour
    // toute l'app ». La LANGUE fait donc partie du standard, à côté de la
    // police et de la taille.
    expect(APP, "le master pose aussi la langue de la maison")
      .toContain("setUiStandard({...((ui&&ui.standard)||{}),lang:");
    expect(UI_STANDARD_FELDER, "la langue voyage avec le standard").toContain("lang");
    expect(UI_STANDARD_FELDER, "le thème ne se décide pas pour autrui").not.toContain("theme");
    // Et chacun peut revenir au standard depuis la barre.
    // 13.09.2026 : « Wie im Haus » est devenu UN geste nommé, `setUiWieImHaus`,
    // partagé par les deux écrans qui l'offrent — la barre de la Disposition et
    // l'en-tête du Mitarbeiter, qui vient de recevoir ces réglages. Les deux
    // copies inline divergeaient déjà, et l'une appelait `setUiS`, que le
    // composant du Mitarbeiter ne reçoit même pas.
    expect(APP, "le retour au standard est offert")
      .toContain("const setUiWieImHaus=(feld)=>{lokaleAnzeigeLoeschen(feld);");
    expect([...APP.matchAll(/setUiWieImHaus\("schrift"\)/g)].length,
      "les deux écrans appellent le même geste").toBe(2);
  });
});
