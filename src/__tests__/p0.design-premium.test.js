// ============================================================
//  P0 · LE LANGAGE DE DESIGN DE LA MAISON — clause 228, section 4C.
//
//  D OU VIENT CE BANC. Proprietaire, 29.09.2026 : il n est pas satisfait du
//  design ni du rendu ; tout ce qui a ete livre en phases A, B et C et
//  tout ce qui viendra doit etre mobile responsive, raffine, beau,
//  premium, au telephone comme sur ordinateur. La charte 4B corrigeait
//  des ecarts mesures ; elle ne fait pas un rendu. P0 pose le LANGAGE :
//  docs/DESIGN-PREMIUM.md, les jetons de role dans les deux themes, et
//  les composants de base refaits dessus.
//
//  CE QUE CE BANC PROUVE, ET CE QU IL NE PROUVE PAS. Un banc n est pas un
//  navigateur (regle de la maison). Il ne rend pas un pixel, il ne sait
//  pas la largeur d un glyphe, il ne dit pas si un ecran est beau. Il
//  fait trois choses qu un navigateur ne fait pas mieux :
//    · il RESOUT LA CASCADE de la feuille construite (src/__tests__/_kaskade.js),
//      pour un element decrit par ses ancetres, a une largeur, dans un
//      theme, avec ou sans preference de mouvement ;
//    · il CALCULE LA LUMINANCE (WCAG 2.1) sur les valeurs LUES dans
//      src/styles.js, jamais sur des valeurs recopiees ici ;
//    · il compte les gardes (!important, couleur en dur, cible au pouce)
//      et chaque garde porte son TEMOIN POSITIF, c est a dire une preuve
//      qu elle sait encore dire non.
//  Ce qu il ne peut pas voir, la preuve d ecran le doit : c est le sweep
//  premium de P4, a 375, 768 et 1280 px, clair et sombre.
//
//  DEUX ETAGES. UNIT : la feuille seule. KETTE : les ecrans qui la
//  portent vraiment, lus dans leur JSX — une regle juste sur un selecteur
//  que personne ne porte ne dessine rien.
//
//  FIXTURES. Les feuilles d essai de la section « temoins » sont
//  INVENTEES pour ce banc et ne decrivent aucun ecran de la maison.
// ============================================================
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { css, C, FS_SKALA } from "../styles.js";
import { resolveur, kontrast, ohneKommentare, spezifitaet } from "./_kaskade.js";

const SRC = path.resolve(process.cwd(), "src");
const lire = (rel) => fs.readFileSync(path.join(SRC, rel), "utf8");
const R = resolveur(css);

/** Le bloc que P0 a ecrit, isole par ses deux ancres. Tout ce que ce banc
 *  reproche a « mon bloc » se lit ici, jamais dans la feuille entiere :
 *  les 463 couleurs en dur d avant P0 ne sont pas de ce lot. */
const BLOC = (() => {
  const a = css.indexOf("== ANKER-P0-SPRACHE ==");
  const b = css.indexOf("---- fin ANKER-P0-SPRACHE ----");
  if (!(a > -1 && b > a)) return "";
  // L ancre vit DANS le commentaire d en-tete. Couper dessus laisserait un
  // commentaire sans son ouverture, et ohneKommentare() ne pourrait plus le
  // retirer : le banc lirait alors les mots du commentaire comme des regles
  // — il a d abord compte un !important qui n existe que dans une phrase
  // disant qu il n y en a aucun. On recule donc jusqu au /* qui l ouvre.
  const debut = css.lastIndexOf("/*", a);
  return css.slice(debut > -1 ? debut : a, b);
})();

const HTML = { tag: "html", classes: [], attrs: {} };
const HTML_D = { tag: "html", classes: [], attrs: { "data-theme": "dark" } };
const wurzel = (thema) => (thema === "dunkel" ? HTML_D : HTML);
const INHALT = { tag: "main", classes: ["content"], attrs: {} };
/** Une pile prete a mesurer : racine du bon theme, corps de page, puis
 *  les elements donnes. */
const pile = (thema, ...els) => [wurzel(thema), INHALT, ...els];
const messen = (thema, breite, ...els) => R.rechnen(pile(thema, ...els), { thema, breite });

const THEMEN = ["hell", "dunkel"];
const BREITEN = [375, 1280];

/** Les jetons de role que P0 introduit. Chacun DOIT exister dans les deux
 *  themes : un jeton qui manque en sombre est une regle jetee en silence. */
const ROLLEN = [
  "--grund", "--flaeche", "--flaeche-hoch", "--flaeche-tief", "--tinte",
  "--linie", "--linie-weich", "--linie-stark",
  "--akzent", "--akzent-weich", "--akzent-tinte", "--akzent-tx", "--fokus",
  "--st-ok", "--st-ok-fl", "--st-warn", "--st-warn-fl",
  "--st-gefahr", "--st-gefahr-fl", "--st-info", "--st-info-fl",
  "--st-neutral", "--st-neutral-fl", "--st-voll-tx",
];
/** Les jetons que la maison avait DEJA. Aucun n a le droit de disparaitre
 *  ni de changer de nom : des centaines de regles les citent. */
const ALTBESTAND = [
  "--tx-body", "--tx-muted", "--tx-gold", "--card", "--green",
  "--bd", "--bd-soft", "--bd-strong", "--ring", "--tap",
  "--sp-1", "--sp-2", "--sp-3", "--sp-4", "--sp-5", "--sp-6", "--sp-7",
  "--r-s", "--r-m", "--r-l", "--sh-1", "--sh-2", "--sh-3",
  "--tr", "--tr-slow", "--jf", "--jf-mono",
];
/** Les quatre surfaces opaques d un theme : tout texte se mesure contre
 *  l une d elles. */
const FLAECHEN = ["--grund", "--flaeche", "--flaeche-hoch", "--flaeche-tief"];
/** Les cinq statuts, chacun avec SA surface. */
const STATUS = [
  ["--st-ok", "--st-ok-fl"], ["--st-warn", "--st-warn-fl"],
  ["--st-gefahr", "--st-gefahr-fl"], ["--st-info", "--st-info-fl"],
  ["--st-neutral", "--st-neutral-fl"],
];
const HEX = /^#[0-9a-fA-F]{3,8}$/;
/** La valeur FIXE d un jeton : un jeton a le droit d en citer un autre
 *  (--st-voll-tx vaut var(--grund) en sombre). On deroule, au plus trois
 *  fois, pour qu une boucle d ecriture ne fasse pas tourner le banc. */
const deroulen = (v, thema) => {
  for (let i = 0; i < 3 && v && /^var\(--[\w-]+\)$/.test(String(v).trim()); i++) {
    v = R.jeton(String(v).trim().slice(4, -1), thema);
  }
  return v;
};
const farbe = (nom, thema) => deroulen(R.jeton(nom, thema), thema);
/** La valeur RENDUE, deroulee jusqu a une couleur fixe. R.wert ne resout
 *  qu un seul niveau : --st-voll-tx vaut var(--grund) en sombre, donc une
 *  mesure qui s arrete au premier renvoi compare deux ecritures et non
 *  deux couleurs. */
const gerendert = (m, prop, thema) => deroulen(R.wert(m, prop, thema), thema);

// ============================================================
//  ETAGE 1 — UNIT : la feuille seule.
// ============================================================
describe("UNIT · l instrument est calibre, et il sait dire non", () => {
  it("la feuille se construit, se parse, et porte le bloc P0", () => {
    expect(typeof css).toBe("string");
    expect(css.length).toBeGreaterThan(400_000);
    let n = 0;
    R.wurzel.walkRules(() => n++);
    expect(n).toBeGreaterThan(2000);
    expect(BLOC.length, "le bloc P0 n est pas delimite par ses deux ancres").toBeGreaterThan(3000);
  });

  it("l instrument retrouve les trois chiffres publies par le sweep du 29.09", () => {
    // Ce sont les ANCIENNES valeurs, mesurees a l ecran par le sweep
    // (docs/UPDATES-13/BILD-SWEEP-releve.md, ecart 2). Si ce calcul ne les
    // retrouve pas, rien de ce qui suit ne vaut.
    expect(kontrast("#45505F", "#151B24").toFixed(2)).toBe("2.11");
    expect(kontrast("#5F656F", "#1B222D").toFixed(2)).toBe("2.72");
    expect(kontrast("#B0893C", "#F4EBD6").toFixed(2)).toBe("2.73");
  });

  it("TEMOIN POSITIF · a specificite egale, la derniere declaration gagne", () => {
    // Fixture INVENTEE : aucun de ces noms n existe dans la maison.
    const essai = resolveur(".zz-probe{color:#111111}\n.zz-probe{color:#222222}");
    const m = essai.rechnen([{ tag: "div", classes: ["zz-probe"], attrs: {} }]);
    expect(m.get("color").wert).toBe("#222222");
  });

  it("TEMOIN POSITIF · la specificite l emporte sur l ordre, et !important sur tout", () => {
    const essai = resolveur([
      "#zz-id .zz-probe{color:#111111}",
      ".zz-probe{color:#222222}",
    ].join("\n"));
    const m = essai.rechnen([
      { tag: "div", classes: [], attrs: { id: "zz-id" } },
      { tag: "div", classes: ["zz-probe"], attrs: {} },
    ]);
    expect(m.get("color").wert).toBe("#111111");
    const essai2 = resolveur([
      "#zz-id .zz-probe{color:#111111}",
      ".zz-probe{color:#222222!important}",
    ].join("\n"));
    const m2 = essai2.rechnen([
      { tag: "div", classes: [], attrs: { id: "zz-id" } },
      { tag: "div", classes: ["zz-probe"], attrs: {} },
    ]);
    expect(m2.get("color").wert).toBe("#222222");
    expect(spezifitaet("#zz-id .zz-probe")).toEqual([1, 1, 0]);
  });

  it("TEMOIN POSITIF · une media query hors contexte est ignoree, celle du contexte est lue", () => {
    const essai = resolveur([
      ".zz-probe{padding:20px}",
      "@media(max-width:430px){.zz-probe{padding:8px}}",
    ].join("\n"));
    const el = [{ tag: "div", classes: ["zz-probe"], attrs: {} }];
    expect(essai.px(essai.rechnen(el, { breite: 1280 }), "padding-top")).toBe(20);
    expect(essai.px(essai.rechnen(el, { breite: 375 }), "padding-top")).toBe(8);
  });
});

describe("UNIT · les jetons : ils existent, ils ne renomment rien, et la palette claire n a pas bouge", () => {
  it("chaque jeton de role est declare dans les DEUX themes", () => {
    const fehlend = [];
    for (const nom of ROLLEN) {
      for (const thema of THEMEN) {
        const v = R.jeton(nom, thema);
        if (!v) fehlend.push(nom + " / " + thema);
      }
    }
    expect(fehlend, "jetons absents : une regle qui cite une variable inexistante est jetee sans erreur et sans trace").toEqual([]);
  });

  it("aucun jeton ancien n a disparu ni change de nom", () => {
    const fehlend = ALTBESTAND.filter((n) => !R.jeton(n, "hell"));
    expect(fehlend, "jetons anciens perdus : des centaines de regles les citent").toEqual([]);
  });

  it("les alias portent EXACTEMENT la meme valeur que le role, dans les deux themes", () => {
    // --card et --green sont les noms historiques ; --flaeche et --st-ok
    // sont les noms de role. Deux noms pour une valeur, c est acceptable ;
    // deux valeurs sous deux noms, c est une derive qui finit a l ecran.
    for (const thema of THEMEN) {
      expect(R.jeton("--card", thema), "--card / --flaeche, " + thema).toBe(R.jeton("--flaeche", thema));
      expect(R.jeton("--green", thema), "--green / --st-ok, " + thema).toBe(R.jeton("--st-ok", thema));
    }
    // --akzent-tx VAUT --tx-gold en clair : l or qui porte du TEXTE est
    // celui que la feuille employait deja. Il l ECRIT au lieu de le citer,
    // parce que la garde de la charte 4B veut qu aucune declaration autre
    // qu un color: ne cite un jeton de texte. L egalite se prouve donc
    // ici, et cette ligne EST la raison pour laquelle le renvoi manque.
    expect(R.jeton("--akzent-tx", "hell")).toBe(R.jeton("--tx-gold", "hell"));
    expect(R.jeton("--tx-gold", "hell")).toBe("#6F5926");
    // Et aucune declaration du bloc ne cite un jeton de texte ailleurs que
    // dans un color: — le temoin de la garde de la maison, chez nous.
    for (const m of ohneKommentare(BLOC).matchAll(/([\w-]+)\s*:\s*[^;}]*var\(--tx-(?:body|muted|gold)\)/g)) {
      expect(m[1].toLowerCase(), "un jeton de texte peint autre chose que du texte : " + m[0]).toBe("color");
    }
  });

  it("la palette CLAIRE ne bouge pas : chaque jeton de role clair est une couleur de C", () => {
    // Deux exceptions, nommees : l encre qui se pose sur l or (#221A08,
    // deja employee par .btn-prim et par la pastille du jour courant) et
    // le lisere fort (#E2D9C8, deja employe par .btn-ghost). Le bleu pale
    // de la pastille d information (#E7EEF6) vient lui aussi de la feuille.
    // #6F5926 est la quatrieme : c est --tx-gold, l or qui porte du texte,
    // deja employe par la feuille ; --akzent-tx l ecrit au lieu de le citer
    // pour ne pas faire peindre un jeton de texte par autre chose qu un
    // color: (garde de la charte 4B).
    const AUS_DER_FEDER = new Set(["#221A08", "#E2D9C8", "#E7EEF6", "#6F5926"]);
    const palette = new Set(Object.values(C).map((v) => String(v).toUpperCase()));
    const fremd = [];
    for (const nom of ROLLEN) {
      const v = R.jeton(nom, "hell");
      if (!HEX.test(v)) continue;
      const u = v.toUpperCase();
      if (!palette.has(u) && !AUS_DER_FEDER.has(u)) fremd.push(nom + " = " + v);
    }
    expect(fremd, "couleur claire etrangere a la palette C : la palette ne bouge pas").toEqual([]);
    for (const x of AUS_DER_FEDER) {
      expect(css.toUpperCase().split(x).length - 1, x + " n est pas une couleur de la feuille").toBeGreaterThan(1);
    }
  });

  it("le theme sombre n ajoute que DEUX valeurs neuves, et elles sont nommees", () => {
    // Toutes les autres surfaces et encres sombres sont deja employees par
    // la feuille. Les deux neuves sont le bleu d information : la maison
    // n en avait aucun qui tienne sur du charbon.
    const NEU = new Set(["#9CC0EA", "#16212E"]);
    const inconnues = [];
    for (const nom of ROLLEN) {
      const v = R.jeton(nom, "dunkel");
      if (!HEX.test(v)) continue;
      const u = v.toUpperCase();
      if (NEU.has(u)) continue;
      // « deja employee » se mesure hors du bloc P0 lui-meme.
      const ailleurs = css.slice(0, css.indexOf("== ANKER-P0-SPRACHE =="));
      if (!ailleurs.toUpperCase().includes(u)) inconnues.push(nom + " = " + v);
    }
    expect(inconnues, "valeur sombre neuve non declaree comme telle").toEqual([]);
    expect(R.jeton("--st-info", "dunkel").toUpperCase()).toBe("#9CC0EA");
    expect(R.jeton("--st-info-fl", "dunkel").toUpperCase()).toBe("#16212E");
  });

  it("les six tailles citent l echelle existante et sont six, pas cinq", () => {
    const SECHS = ["--t-display", "--t-titel", "--t-kopf", "--t-text", "--t-klein", "--t-mikro"];
    const vus = new Set();
    for (const nom of SECHS) {
      const v = R.jeton(nom, "hell");
      expect(v, nom + " absent").toBeTruthy();
      const m = /^var\((--fs-[\w-]+)\)$/.exec(v);
      expect(m, nom + " ne cite pas l echelle --fs-* : celui qui agrandit la police ne le verrait pas grandir").toBeTruthy();
      expect(Object.keys(FS_SKALA), m[1] + " hors de l echelle").toContain(m[1]);
      vus.add(m[1]);
    }
    expect(vus.size, "deux roles typographiques tombent sur la meme taille").toBe(6);
    // La hierarchie decroit : display > titre > tete > texte > petit > micro.
    const px = SECHS.map((n) => FS_SKALA[/^var\((--fs-[\w-]+)\)$/.exec(R.jeton(n, "hell"))[1]]);
    for (let i = 1; i < px.length; i++) expect(px[i], SECHS[i] + " n est pas plus petit que " + SECHS[i - 1]).toBeLessThan(px[i - 1]);
  });

  it("deux graisses de texte, la troisieme nommee comme exception du chiffre", () => {
    expect(R.jeton("--fw-text", "hell")).toBe("600");
    expect(R.jeton("--fw-stark", "hell")).toBe("800");
    expect(R.jeton("--fw-zahl", "hell")).toBe("900");
  });

  it("trois interlignes, la largeur de lecture, la grille de douze et les quatre zones sures", () => {
    for (const n of ["--lh-eng", "--lh-text", "--lh-lesen"]) expect(Number(R.jeton(n, "hell"))).toBeGreaterThan(1);
    expect(R.jeton("--lese", "hell")).toMatch(/^\d+ch$/);
    expect(R.jeton("--gitter-spalten", "hell")).toBe("12");
    for (const n of ["--sicher-oben", "--sicher-unten", "--sicher-links", "--sicher-rechts"]) {
      expect(R.jeton(n, "hell"), n + " ne cite pas env(safe-area-inset-*)").toMatch(/^env\(safe-area-inset-\w+,0px\)$/);
    }
  });
});

describe("UNIT · les contrastes, calcules sur les valeurs LUES dans la feuille", () => {
  it("l encre principale tient 4,5:1 sur les quatre surfaces, dans les deux themes", () => {
    const fehler = [];
    for (const thema of THEMEN) {
      const tinte = R.jeton("--tinte", thema);
      for (const f of FLAECHEN) {
        const k = kontrast(tinte, R.jeton(f, thema));
        if (k < 4.5) fehler.push(`${thema} --tinte sur ${f} = ${k.toFixed(2)}`);
      }
    }
    expect(fehler).toEqual([]);
  });

  it("les deux encres secondaires tiennent 4,5:1 sur les quatre surfaces, dans les deux themes", () => {
    const fehler = [];
    for (const thema of THEMEN) {
      for (const t of ["--tx-body", "--tx-muted"]) {
        for (const f of FLAECHEN) {
          const k = kontrast(R.jeton(t, thema), R.jeton(f, thema));
          if (k < 4.5) fehler.push(`${thema} ${t} sur ${f} = ${k.toFixed(2)}`);
        }
      }
    }
    expect(fehler, "c est exactement l ecart 2 du sweep du 29.09 : deux jetons qui traversent toute l application").toEqual([]);
  });

  it("chaque statut tient 4,5:1 sur SA surface ET sur la carte, dans les deux themes", () => {
    const fehler = [];
    for (const thema of THEMEN) {
      for (const [tinte, fl] of STATUS) {
        const k1 = kontrast(R.jeton(tinte, thema), R.jeton(fl, thema));
        if (k1 < 4.5) fehler.push(`${thema} ${tinte} sur ${fl} = ${k1.toFixed(2)}`);
        const k2 = kontrast(R.jeton(tinte, thema), R.jeton("--flaeche", thema));
        if (k2 < 4.5) fehler.push(`${thema} ${tinte} sur --flaeche = ${k2.toFixed(2)}`);
      }
    }
    expect(fehler).toEqual([]);
  });

  it("l or de la MARQUE ne porte pas de texte, et l or du TEXTE le prouve", () => {
    // Le fait qui a rendu --akzent-tx necessaire : l or de la maison sur le
    // creme de la maison rend 2,73:1 — le chiffre meme que le sweep a
    // releve a l ecran. --akzent peint donc des liseres et des fonds ;
    // --akzent-tx porte du texte, et lui tient le seuil.
    // palette canvas v32 validée par Proprietaire le 05.11.2026 (« uniquement ce que j'ai validé ») : or #C9A44C sur #F8EFD8 = 2,06:1, la doctrine tient (l or de marque ne porte pas de texte).
    expect(kontrast(R.jeton("--akzent", "hell"), R.jeton("--akzent-weich", "hell")).toFixed(2)).toBe("2.06");
    expect(kontrast("#6F5926", R.jeton("--akzent-weich", "hell"))).toBeGreaterThanOrEqual(4.5);
    expect(kontrast(R.jeton("--akzent-tx", "dunkel"), R.jeton("--akzent-weich", "dunkel"))).toBeGreaterThanOrEqual(4.5);
    // Et l encre qui se pose SUR l accent plein tient dans les deux themes.
    for (const thema of THEMEN) {
      expect(kontrast(R.jeton("--akzent-tinte", thema), R.jeton("--akzent", thema)), "encre sur accent, " + thema)
        .toBeGreaterThanOrEqual(4.5);
    }
  });

  it("TEMOIN POSITIF · la mesure de contraste sait echouer", () => {
    expect(kontrast("#B0893C", "#F4EBD6")).toBeLessThan(4.5);
    expect(kontrast("#999999", "#AAAAAA")).toBeLessThan(3);
  });
});

describe("UNIT · les composants de base, resolus dans la cascade", () => {
  const knopf = (cl, etat = []) => ({ tag: "button", classes: cl, attrs: {}, etat });

  it(".btn-danger existe, lit les jetons du statut, et n est pas un aplat qui crie", () => {
    for (const thema of THEMEN) {
      const m = messen(thema, 1280, knopf(["btn-danger"]));
      expect(R.wert(m, "background", thema), "fond de .btn-danger, " + thema).toBe(R.jeton("--st-gefahr-fl", thema));
      expect(R.wert(m, "color", thema), "encre de .btn-danger, " + thema).toBe(R.jeton("--st-gefahr", thema));
      expect(kontrast(R.jeton("--st-gefahr", thema), R.jeton("--st-gefahr-fl", thema))).toBeGreaterThanOrEqual(4.5);
      expect(R.durch(m, "background")).toBe(".btn-danger");
    }
  });

  it(".btn-danger a ses quatre etats, et le desactive ne coupe pas la lecture", () => {
    for (const sel of [".btn-danger:hover:not(:disabled)", ".btn-danger:active:not(:disabled)",
      ".btn-danger:disabled", ".btn-danger:focus-visible"]) {
      expect(BLOC, "etat manquant : " + sel).toContain(sel);
    }
    const m = messen("hell", 1280, knopf(["btn-danger"], ["disabled"]));
    // On baisse l opacite, on ne retire jamais le texte ni le curseur qui
    // dit que c est refuse. Le MOTIF du refus vit dans le title de l ecran
    // (audit-knopf-ohne-grund) : le CSS ne peut pas le poser.
    expect(m.get("opacity").wert).toBe(".45");
    expect(m.get("cursor").wert).toBe("not-allowed");
  });

  it(".card lit la surface, le lisere et l encre, dans les deux themes", () => {
    for (const thema of THEMEN) {
      const m = messen(thema, 1280, { tag: "div", classes: ["card"], attrs: {} });
      expect(R.wert(m, "background", thema)).toBe(R.jeton("--flaeche", thema));
      expect(R.wert(m, "color", thema)).toBe(R.jeton("--tinte", thema));
      expect(kontrast(R.jeton("--tinte", thema), R.jeton("--flaeche", thema))).toBeGreaterThanOrEqual(4.5);
    }
    // La surface haute se separe de la carte : par la couleur en sombre,
    // par l ombre en clair. Les deux mecaniques sont dans le bloc.
    expect(BLOC).toContain(".card.hoch{background:var(--flaeche-hoch);box-shadow:var(--sh-3)}");
    expect(R.jeton("--flaeche-hoch", "dunkel")).not.toBe(R.jeton("--flaeche", "dunkel"));
    expect(R.jeton("--sh-3", "hell")).not.toBe(R.jeton("--sh-2", "hell"));
  });

  it("les cinq pastilles de statut lisent leurs deux jetons en theme clair", () => {
    const PAARE = [["green", "--st-ok"], ["amber", "--st-warn"], ["red", "--st-gefahr"],
      ["blue", "--st-info"], ["slate", "--st-neutral"]];
    for (const [ton, jeton] of PAARE) {
      const m = messen("hell", 1280, { tag: "span", classes: ["wchip", ton], attrs: {} });
      expect(R.wert(m, "color", "hell"), ".wchip." + ton + " encre").toBe(R.jeton(jeton, "hell"));
      expect(R.wert(m, "background", "hell"), ".wchip." + ton + " fond").toBe(R.jeton(jeton + "-fl", "hell"));
    }
  });

  it("le filtre du theme sombre ne dime plus les cinq pastilles de statut", () => {
    // Ce qui etait mesure : [data-theme=dark] .wchip portait
    // filter:brightness(.92) saturate(.9). Cinq pastilles ont pourtant des
    // regles sombres qui declarent des valeurs CHOISIES et mesurees ; le
    // filtre les rendait autres que declarees. Un banc ne peut pas dire ce
    // que le navigateur peint exactement (l espace de couleur du filtre ne
    // se recalcule pas ici) ; il peut dire que la transformation n est pas
    // l identite, et que le rendu suit maintenant la declaration.
    expect(css).toContain("[data-theme=dark] .wchip{filter:brightness(.92) saturate(.9)}");
    for (const ton of ["green", "amber", "red", "blue", "slate"]) {
      const m = messen("dunkel", 1280, { tag: "span", classes: ["wchip", ton], attrs: {} });
      expect(m.get("filter").wert, ".wchip." + ton + " est encore filtree en sombre").toBe("none");
      const fond = R.wert(m, "background", "dunkel");
      const tinte = R.wert(m, "color", "dunkel");
      expect(HEX.test(fond), ".wchip." + ton + " sombre : fond " + fond).toBe(true);
      expect(kontrast(tinte, fond), ".wchip." + ton + " en sombre").toBeGreaterThanOrEqual(4.5);
    }
  });

  it(".field : le controle fait 44 px aux DEUX largeurs, et l erreur se lit en ligne", () => {
    for (const breite of BREITEN) {
      for (const balise of ["input", "select", "textarea"]) {
        const m = messen("hell", breite,
          { tag: "div", classes: ["field"], attrs: {} },
          { tag: balise, classes: ["inp"], attrs: {}, etat: [] });
        const h = R.px(m, "min-height", "hell");
        expect(h, `.field ${balise}.inp a ${breite}px`).toBeGreaterThanOrEqual(44);
      }
    }
    for (const thema of THEMEN) {
      const m = messen(thema, 1280, { tag: "div", classes: ["field-fehler"], attrs: {} });
      expect(R.wert(m, "color", thema)).toBe(R.jeton("--st-gefahr", thema));
      expect(kontrast(R.jeton("--st-gefahr", thema), R.jeton("--grund", thema))).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("un chiffre de tableau s aligne a droite en chiffres tabulaires", () => {
    for (const cl of ["num", "zahl"]) {
      const m = messen("hell", 1280,
        { tag: "table", classes: ["tbl"], attrs: {} },
        { tag: "tbody", classes: [], attrs: {} },
        { tag: "tr", classes: [], attrs: {} },
        { tag: "td", classes: [cl], attrs: {} });
      expect(m.get("text-align").wert, "td." + cl).toBe("right");
      expect(m.get("font-variant-numeric").wert, "td." + cl).toBe("tabular-nums");
    }
  });

  it("l en-tete d un tableau colle, et il n est JAMAIS blanc en theme sombre", () => {
    for (const thema of THEMEN) {
      const m = messen(thema, 1280,
        { tag: "div", classes: ["tbl-wrap"], attrs: {} },
        { tag: "table", classes: ["tbl"], attrs: {} },
        { tag: "thead", classes: [], attrs: {} },
        { tag: "tr", classes: [], attrs: {} },
        { tag: "th", classes: [], attrs: {} });
      expect(m.get("position").wert, "en-tete collant, " + thema).toBe("sticky");
      const fond = R.wert(m, "background", thema);
      expect(fond, "fond d en-tete, " + thema).toBeTruthy();
      expect(kontrast(R.wert(m, "color", thema), fond), "en-tete de tableau, " + thema).toBeGreaterThanOrEqual(4.5);
    }
    // En sombre, c est une regle a !important POSEE AVANT P0 qui gagne
    // ([data-theme=dark] th). Sa valeur est celle de --flaeche-tief : le
    // bloc P0 ne la contredit donc pas, et la regle qu il pose reste en
    // reserve si l ancien !important tombait un jour. On le DIT plutot que
    // de laisser croire que c est le jeton qui peint.
    const m = messen("dunkel", 1280,
      { tag: "div", classes: ["tbl-wrap"], attrs: {} },
      { tag: "table", classes: ["tbl"], attrs: {} },
      { tag: "thead", classes: [], attrs: {} },
      { tag: "tr", classes: [], attrs: {} },
      { tag: "th", classes: [], attrs: {} });
    expect(R.wert(m, "background", "dunkel").toUpperCase()).toBe(R.jeton("--flaeche-tief", "dunkel").toUpperCase());
  });

  it("le zebrage et la ligne survolee existent dans les deux themes, et le survol gagne", () => {
    for (const thema of THEMEN) {
      const geradeaus = messen(thema, 1280,
        { tag: "table", classes: ["tbl"], attrs: {} },
        { tag: "tbody", classes: [], attrs: {} },
        { tag: "tr", classes: [], attrs: {}, etat: ["nth-child"] },
        { tag: "td", classes: [], attrs: {} });
      const ueber = messen(thema, 1280,
        { tag: "table", classes: ["tbl"], attrs: {} },
        { tag: "tbody", classes: [], attrs: {} },
        { tag: "tr", classes: [], attrs: {}, etat: ["nth-child", "hover"] },
        { tag: "td", classes: [], attrs: {} });
      expect(geradeaus.get("background"), "zebrage, " + thema).toBeTruthy();
      expect(ueber.get("background").wert, "la ligne survolee doit gagner sur le zebrage, " + thema)
        .not.toBe(geradeaus.get("background").wert);
    }
  });

  it("le pied d actions d une modale colle en bas, et la modale large garde sa largeur", () => {
    for (const breite of BREITEN) {
      const m = R.rechnen([HTML,
        { tag: "div", classes: ["modal-bg"], attrs: {} },
        { tag: "div", classes: ["modal"], attrs: {} },
        { tag: "div", classes: ["m-actions"], attrs: {} }], { breite });
      expect(m.get("position").wert, "pied d actions a " + breite + "px").toBe("sticky");
      expect(m.get("bottom").wert).toBe("0");
    }
    const mw = R.rechnen([HTML,
      { tag: "div", classes: ["modal-bg"], attrs: {} },
      { tag: "div", classes: ["modal", "modal-weit"], attrs: {} }], { breite: 1280 });
    expect(R.px(mw, "max-width", "hell"), ".modal-weit").toBe(880);
  });

  it("l etat vide porte un geste au pouce et dit pourquoi il est vide", () => {
    const m = messen("hell", 375, { tag: "button", classes: ["empty-tat"], attrs: {}, etat: [] });
    expect(R.px(m, "min-height", "hell")).toBeGreaterThanOrEqual(44);
    const g = messen("hell", 1280, { tag: "span", classes: ["empty-grund"], attrs: {} });
    expect(R.wert(g, "color", "hell")).toBe(R.jeton("--tx-muted", "hell"));
    // Le liseret pointille de .empty ne disparait pas.
    const e = messen("hell", 1280, { tag: "div", classes: ["empty"], attrs: {} });
    expect(e.get("border").wert).toContain("dashed");
  });

  it("la barre mobile : absente au bureau, au pouce et sur la zone sure au telephone", () => {
    const bureau = R.rechnen([HTML, { tag: "nav", classes: ["mobbar"], attrs: {} }], { breite: 1280 });
    expect(bureau.get("display").wert, ".mobbar au bureau").toBe("none");
    for (const thema of THEMEN) {
      const tel = R.rechnen([wurzel(thema), { tag: "nav", classes: ["mobbar"], attrs: {} }], { breite: 375, thema });
      expect(tel.get("display").wert, ".mobbar au telephone").toBe("flex");
      expect(tel.get("position").wert).toBe("fixed");
      expect(tel.get("padding-bottom").wert, "zone sure du bas").toBe("var(--sicher-unten)");
      expect(R.wert(tel, "background", thema)).toBe(R.jeton("--flaeche", thema));
      const b = R.rechnen([wurzel(thema), { tag: "nav", classes: ["mobbar"], attrs: {} },
        { tag: "button", classes: [], attrs: {}, etat: [] }], { breite: 375, thema });
      expect(R.px(b, "min-height", thema), "cible de la barre mobile").toBeGreaterThanOrEqual(44);
      expect(kontrast(R.wert(b, "color", thema), R.jeton("--flaeche", thema)), "encre de la barre mobile, " + thema)
        .toBeGreaterThanOrEqual(4.5);
    }
  });

  it("l en-tete d ecran colle, passe en une colonne au telephone, et borne sa lecture", () => {
    for (const thema of THEMEN) {
      const bureau = messen(thema, 1280, { tag: "header", classes: ["schirm-kopf"], attrs: {} });
      expect(bureau.get("position").wert).toBe("sticky");
      expect(R.wert(bureau, "background", thema)).toBe(R.jeton("--grund", thema));
      const tel = messen(thema, 375, { tag: "header", classes: ["schirm-kopf"], attrs: {} });
      expect(tel.get("flex-direction").wert, "en-tete d ecran au telephone").toBe("column");
    }
    const sub = messen("hell", 1280, { tag: "p", classes: ["schirm-sub"], attrs: {} });
    expect(sub.get("max-width").wert).toBe("var(--lese)");
  });

  it("la grille de douze retombe sur une colonne sous 430 px, et sur six sous 1020", () => {
    const g = (breite) => R.rechnen([HTML, INHALT, { tag: "div", classes: ["raster"], attrs: {} }], { breite });
    expect(g(1280).get("grid-template-columns").wert).toContain("var(--gitter-spalten)");
    expect(g(375).get("grid-template-columns").wert).toBe("minmax(0,1fr)");
    const sp = (breite) => R.rechnen([HTML, INHALT,
      { tag: "div", classes: ["raster"], attrs: {} },
      { tag: "div", classes: ["sp-4"], attrs: {} }], { breite });
    expect(sp(1280).get("grid-column").wert).toBe("span 4");
    expect(sp(900).get("grid-column").wert).toBe("span 6");
    expect(sp(375).get("grid-column").wert).toBe("span 1");
    // La grille de cartes suit la meme loi.
    const k = (breite) => R.rechnen([HTML, INHALT, { tag: "div", classes: ["karten"], attrs: {} }], { breite });
    expect(k(1280).get("grid-template-columns").wert).toContain("var(--spalte-min)");
    expect(k(375).get("grid-template-columns").wert).toBe("minmax(0,1fr)");
  });

  it("les trois classes que la phase C citait sans qu elles existent sont declarees", () => {
    // C etait le ROUGE de la tete de branche : design.klassen-existieren
    // comptait .ln-warn, .lnw-tab et .lnw-wahl comme inconnues. Une classe
    // inventee ne casse rien, elle ne FAIT rien.
    //
    // CE QUE CE BANC MESURE MAINTENANT, ET POURQUOI IL A CHANGE. La tete de
    // branche (4e311b13) a pose les trois classes de son cote, au meme
    // moment. Les siennes sont GARDEES ; P0 ne mesure donc pas ses propres
    // valeurs mais ce que la cascade REND une fois les deux blocs en place.
    const l = messen("hell", 1280, { tag: "section", classes: ["lnw-tab"], attrs: {} });
    expect(l.get("display").wert).toBe("flex");
    expect(l.get("flex-direction").wert).toBe("column");
    // La selection passe en colonne au telephone, et ne deborde jamais.
    const w = messen("hell", 375, { tag: "div", classes: ["lnw-wahl"], attrs: {} });
    expect(w.get("flex-direction").wert, "la selection reste en ligne au telephone").toBe("column");
    expect(w.get("min-width").wert, "la selection peut deborder de sa colonne").toBe("0");
    for (const thema of THEMEN) {
      const a = messen(thema, 1280, { tag: "div", classes: ["ln-warn"], attrs: {} });
      expect(R.wert(a, "background", thema)).toBe(R.jeton("--st-gefahr-fl", thema));
      expect(kontrast(R.wert(a, "color", thema), R.wert(a, "background", thema)), "alerte du Postfach, " + thema)
        .toBeGreaterThanOrEqual(4.5);
    }
  });

  it("TEMOIN POSITIF · l alerte du Postfach etait vraiment illisible avant d etre relevee", () => {
    // La regle d origine peint un rouge sombre sur un bleu de coque. On ne
    // la croit pas sur parole : on remesure ses deux valeurs telles qu elle
    // les ecrit. Si un jour quelqu un les corrigeait a la source, ce temoin
    // rougirait — et ce serait la bonne nouvelle, pas un defaut.
    expect(kontrast(C.red, C.shell2), "le clair d origine").toBeLessThan(4.5);
    expect(kontrast(C.red, C.shell3), "le sombre d origine").toBeLessThan(4.5);
    // Et la cascade ne rend PLUS ces valeurs-la.
    const rendu = messen("hell", 1280, { tag: "div", classes: ["ln-warn"], attrs: {} });
    expect(R.wert(rendu, "background", "hell")).not.toBe(C.shell2);
  });

  it("les trois classes que l Import-Vorschau ecrivait sans qu elles existent sont declarees", () => {
    // Meme defaut, un ecran plus loin, trouve par l etage KETTE de ce banc.
    for (const thema of THEMEN) {
      const d = messen(thema, 1280, { tag: "div", classes: ["iv-zeile", "iv-dup"], attrs: {} });
      expect(R.wert(d, "background", thema), "le doublon n a pas de fond").toBe(R.jeton("--st-neutral-fl", thema));
      expect(kontrast(R.wert(d, "color", thema), R.wert(d, "background", thema)), "doublon, " + thema)
        .toBeGreaterThanOrEqual(4.5);
      // Decidee ou non, une ligne garde la MEME geometrie : sinon la liste
      // saute sous le doigt au moment ou on la decide.
      const offen = messen(thema, 1280, { tag: "div", classes: ["iv-zeile", "offen"], attrs: {} });
      const ent = messen(thema, 1280, { tag: "div", classes: ["iv-zeile", "entschieden"], attrs: {} });
      expect(R.px(ent, "padding-left", thema), "la ligne decidee se decale, " + thema)
        .toBe(R.px(offen, "padding-left", thema));
      expect(R.px(ent, "padding-top", thema)).toBe(R.px(offen, "padding-top", thema));
    }
    const c = messen("hell", 1280, { tag: "span", classes: ["iv-offen"], attrs: {} });
    expect(c.get("font-variant-numeric").wert, "le compte danse d un rendu a l autre").toBe("tabular-nums");
    // La porte de l ecran : au pouce au telephone, pleine largeur.
    const p = messen("hell", 375, { tag: "button", classes: ["btn-prim", "iv-ok"], attrs: {} });
    expect(R.wert(p, "min-height", "hell")).toBe(R.jeton("--tap", "hell"));
    expect(p.get("width").wert).toBe("100%");
  });

  it("l encre d un statut PLEIN s inverse avec le theme, et elle est prouvee", () => {
    // Une pastille peint son encre sur sa surface ; un COMPTEUR peint le
    // statut en aplat et pose son texte dessus. Le blanc litteral que la
    // premiere ecriture posait la devenait illisible des que le rouge
    // sombre — qui est CLAIR — passait dessous.
    for (const thema of THEMEN) {
      const tx = farbe("--st-voll-tx", thema);
      expect(HEX.test(tx), "--st-voll-tx manque ou ne resout pas en " + thema).toBe(true);
      expect(kontrast(tx, farbe("--st-gefahr", thema)), "compteur, " + thema).toBeGreaterThanOrEqual(4.5);
    }
    // Et c est bien ce jeton que le compteur de la barre mobile ecrit : le
    // selecteur est .mobbar button .mobbar-n, donc la pile porte ses trois
    // etages. Mesure l EFFET, jamais la ligne de code.
    for (const thema of THEMEN) {
      const n = messen(thema, 375,
        { tag: "nav", classes: ["mobbar"], attrs: {} },
        { tag: "button", classes: [], attrs: {} },
        { tag: "span", classes: ["mobbar-n"], attrs: {} });
      expect(gerendert(n, "color", thema), "le compteur de la barre mobile, " + thema)
        .toBe(farbe("--st-voll-tx", thema));
      expect(kontrast(gerendert(n, "color", thema), gerendert(n, "background", thema)), "compteur rendu, " + thema)
        .toBeGreaterThanOrEqual(4.5);
    }
  });

  it("le pied d actions d un ecran : une rangee a droite au bureau, une colonne collee en bas au telephone", () => {
    const bureau = messen("hell", 1280, { tag: "div", classes: ["aktionen-unten"], attrs: {} });
    expect(bureau.get("justify-content").wert).toBe("flex-end");
    expect(bureau.get("position")).toBeUndefined();
    for (const thema of THEMEN) {
      const tel = messen(thema, 375, { tag: "div", classes: ["aktionen-unten"], attrs: {} });
      expect(tel.get("flex-direction").wert).toBe("column");
      expect(tel.get("position").wert).toBe("sticky");
      expect(tel.get("padding-bottom").wert, "zone sure du bas").toContain("var(--sicher-unten)");
      expect(R.wert(tel, "background", thema)).toBe(R.jeton("--grund", thema));
    }
  });
});

describe("UNIT · les gardes, et le temoin positif de chacune", () => {
  it("aucun !important neuf : le compte hors commentaires ne depasse pas 105", () => {
    // Le plafond vient de la charte 4B (105 declarations reelles au socle,
    // 105 apres la charte, 105 apres l update 3). P0 n en ajoute aucun.
    expect((ohneKommentare(css).match(/!important/g) || []).length).toBeLessThanOrEqual(105);
    // Et zero dans le bloc P0 lui-meme, commentaires compris ou non.
    expect((ohneKommentare(BLOC).match(/!important/g) || []).length).toBe(0);
  });

  it("TEMOIN POSITIF · le compteur de !important sait encore compter", () => {
    const essai = "/* aucun !important ici */\n.zz{color:red !important}";
    expect((essai.match(/!important/g) || []).length).toBe(2);
    expect((ohneKommentare(essai).match(/!important/g) || []).length).toBe(1);
  });

  it("aucune couleur en dur dans le bloc P0 hors des declarations de jetons", () => {
    // Les 463 couleurs en dur d avant P0 ne sont pas de ce lot : on ne juge
    // que le bloc. Une couleur n a le droit d apparaitre que dans une ligne
    // qui DECLARE un jeton (--x:…) ou dans un commentaire qui la cite.
    const fautes = [];
    for (const zeile of ohneKommentare(BLOC).split(/\r?\n/)) {
      if (/^\s*--[\w-]+\s*:/.test(zeile)) continue;        // declaration de jeton
      if (/^\s*--[\w-]+:.*;--/.test(zeile)) continue;      // plusieurs jetons sur la ligne
      if (/#[0-9a-fA-F]{3,8}\b/.test(zeile) || /\brgba?\(/.test(zeile)) fautes.push(zeile.trim().slice(0, 90));
    }
    expect(fautes, "couleur en dur dans une regle du bloc P0 : elle doit venir d un jeton").toEqual([]);
  });

  it("TEMOIN POSITIF · le detecteur de couleur en dur sait dire non", () => {
    const essai = ".zz-probe{color:#123456}";
    const fautes = essai.split(/\r?\n/).filter((z) => !/^\s*--[\w-]+\s*:/.test(z) && /#[0-9a-fA-F]{3,8}\b/.test(z));
    expect(fautes.length).toBe(1);
  });

  it("toute cible normee atteint 44 px au telephone", () => {
    const ZIELE = [
      ["button", ["btn-prim"]], ["button", ["btn-ghost"]], ["button", ["btn-dark"]],
      ["button", ["btn-danger"]], ["button", ["empty-tat"]],
    ];
    const zu_klein = [];
    for (const [tag, classes] of ZIELE) {
      const m = messen("hell", 375, { tag, classes, attrs: {}, etat: [] });
      const h = R.px(m, "min-height", "hell");
      if (!(h >= 44)) zu_klein.push(classes.join(".") + " = " + h);
    }
    expect(zu_klein, "loi du pouce, 4B.3").toEqual([]);
    expect(R.jeton("--tap", "hell")).toBe("44px");
  });

  it("TEMOIN POSITIF · la loi du pouce sait echouer sur une cible trop petite", () => {
    const essai = resolveur("@media(max-width:430px){.zz-klein{min-height:30px}}");
    const m = essai.rechnen([{ tag: "button", classes: ["zz-klein"], attrs: {} }], { breite: 375 });
    expect(essai.px(m, "min-height")).toBeLessThan(44);
  });

  it("les composants de base que P0 n a PAS reecrits tiennent quand meme le langage", () => {
    // P0 ne reecrit pas ce qui marche : .btn-prim porte la marque, .btn-ghost
    // et .hint sont en place depuis longtemps. Ne pas les reecrire n est pas
    // la meme chose que ne pas les MESURER : ce qu on ne mesure pas derive.
    const faibles = [];
    const CAS = [
      ["button", ["btn-prim"]], ["button", ["btn-ghost"]],
      ["div", ["hint"]], ["div", ["empty"]],
    ];
    for (const [tag, classes] of CAS) {
      for (const thema of THEMEN) {
        const m = messen(thema, 1280, { tag, classes, attrs: {} });
        const fond = gerendert(m, "background", thema);
        const encre = gerendert(m, "color", thema);
        // Un fond peint (degrade) ne se mesure pas : on l avoue, on ne le
        // compte pas pour vert. Meme regle que le second passage du sweep.
        if (!HEX.test(String(fond)) || !HEX.test(String(encre))) continue;
        const r = kontrast(encre, fond);
        if (r < 4.5) faibles.push(classes.join(".") + " [" + thema + "] = " + r.toFixed(2));
      }
    }
    expect(faibles, "un composant de base sous 4,5:1").toEqual([]);
    // .btn-prim peint un degrade : son encre se mesure contre la teinte
    // MEDIANE de ce degrade, celle que --akzent porte.
    expect(kontrast(farbe("--akzent-tinte", "hell"), farbe("--akzent", "hell")),
      "l encre du bouton principal sur l or de la marque").toBeGreaterThanOrEqual(4.5);
    // Les quatre etats sont declares pour les trois boutons.
    for (const b of [".btn-prim", ".btn-ghost", ".btn-danger"]) {
      expect(css, b + " n a pas d anneau de focus").toContain(b + ":focus-visible");
    }
  });

  it("la modale defile d elle-meme et son pied d actions colle dans SON defilement", () => {
    // Le pied colle « en bas » de son conteneur de DEFILEMENT. Si ce
    // conteneur n existait pas, position:sticky ne collerait a rien et le
    // banc serait vert pour une modale dont le bouton reste a 900 px du
    // regard. C est donc la paire qu on mesure, jamais le sticky seul.
    for (const breite of BREITEN) {
      const m = messen("hell", breite, { tag: "div", classes: ["modal"], attrs: {} });
      expect(String(R.wert(m, "overflow-y", "hell")), "la modale ne defile pas a " + breite).toMatch(/auto|scroll/);
      expect(R.wert(m, "max-height", "hell"), "la modale n a pas de hauteur bornee a " + breite).toBeTruthy();
      const a = messen("hell", breite, { tag: "div", classes: ["modal"], attrs: {} },
        { tag: "div", classes: ["m-actions"], attrs: {} });
      expect(R.wert(a, "position", "hell"), "le pied d actions ne colle pas a " + breite).toBe("sticky");
      expect(R.px(a, "bottom", "hell")).toBe(0);
    }
    // La modale large garde sa largeur de lecture sur ordinateur.
    const w = messen("hell", 1280, { tag: "div", classes: ["modal", "modal-weit"], attrs: {} });
    expect(R.px(w, "max-width", "hell"), "modal-weit a perdu sa largeur").toBeGreaterThan(700);
  });

  it("aucune regle ne retire le focus sans remettre un anneau", () => {
    // Releve sur la feuille ENTIERE, pas seulement sur le bloc P0 : treize
    // regles posent outline:none. On ne les compte pas, on mesure ce que la
    // cascade rend a chacun des sept controles concernes quand il a le
    // focus clavier. Un anneau, c est un outline, ou un box-shadow, ou un
    // liseret qui change : on accepte les trois, on n accepte pas le vide.
    const CLAVIER = [
      ["input", ["bname-in"]], ["textarea", ["hinweis-in"]], ["input", ["k2-name"]],
      ["tr", ["x"]], ["button", ["chip-pick"]], ["button", ["x"]], ["input", ["inp"]],
    ];
    const PILES = [
      [{ tag: "input", classes: ["bname-in"], attrs: {}, etat: ["focus", "focus-visible"] }],
      [{ tag: "textarea", classes: ["hinweis-in"], attrs: {}, etat: ["focus", "focus-visible"] }],
      [{ tag: "input", classes: ["k2-name"], attrs: {}, etat: ["focus", "focus-visible"] }],
      [{ tag: "div", classes: ["fsearch-bar"], attrs: {}, etat: ["focus-within"] }], // 09.11.2026 SUCHE-MODULE (A) :
      // l anneau passe du champ a la barre (un seul anneau, celui de --fokus) ; c est la barre qu on mesure.
      [{ tag: "table", classes: ["tbl"], attrs: {} },
        { tag: "tr", classes: [], attrs: { tabindex: "0" }, etat: ["focus", "focus-visible"] }],
      [{ tag: "button", classes: ["chip-pick"], attrs: {}, etat: ["focus", "focus-visible"] }],
      [{ tag: "div", classes: ["seg"], attrs: {} },
        { tag: "button", classes: [], attrs: {}, etat: ["focus", "focus-visible"] }],
    ];
    expect(CLAVIER.length).toBe(PILES.length);
    const aveugles = [];
    for (const els of PILES) {
      const nom = els.map((e) => e.tag + (e.classes.length ? "." + e.classes.join(".") : "")).join(" ");
      for (const thema of THEMEN) {
        const m = messen(thema, 1280, ...els);
        const o = m.get("outline");
        const anneau = (o && !/^none$/i.test(String(o.wert).trim()))
          || (m.get("box-shadow") && !/^none$/i.test(String(m.get("box-shadow").wert).trim()));
        if (!anneau) aveugles.push(nom + " [" + thema + "]");
      }
    }
    expect(aveugles, "focus retire sans anneau : au clavier, on ne sait plus ou on est").toEqual([]);
  });

  it("TEMOIN POSITIF · la mesure de l anneau sait voir un focus aveugle", () => {
    // Fixture INVENTEE pour ce banc : elle ne decrit aucun ecran de la maison.
    const faux = resolveur(".aveugle:focus-visible{outline:none}\n.voyant:focus-visible{outline:2px solid #000}");
    const nu = (cl) => faux.rechnen([{ tag: "input", classes: [cl], attrs: {}, etat: ["focus-visible"] }]);
    expect(String(nu("aveugle").get("outline").wert).trim()).toBe("none");
    expect(String(nu("voyant").get("outline").wert).trim()).not.toBe("none");
  });

  it("le plafond des degrades ne monte pas : aucun degrade decoratif NEUF", () => {
    // La maison en avait deja beaucoup quand P0 est arrive : on ne les
    // retire pas d un geste, on interdit le suivant. Meme doctrine que le
    // plafond de !important. Le bloc P0 n en pose aucun.
    const total = (ohneKommentare(css).match(/(linear|radial|conic)-gradient/g) || []).length;
    expect(total, "un degrade de plus : la regle est qu il n en entre plus").toBeLessThanOrEqual(183); // 183e : --voile-fin, Wortlaut 443
    expect((ohneKommentare(BLOC).match(/(linear|radial|conic)-gradient/g) || []).length,
      "le bloc P0 pose un degrade").toBe(0);
  });

  it("le mouvement s arrete sous prefers-reduced-motion, jetons compris", () => {
    // La garde globale de la feuille coupe toute transition avec
    // !important ; les jetons de cadence de P0 tombent AUSSI a zero, pour
    // qu une regle qui les cite ne bouge pas si cette garde etait un jour
    // restreinte. On mesure l EFFET, pas la presence de la regle.
    const m = R.rechnen([HTML, INHALT, { tag: "div", classes: ["card"], attrs: {} }],
      { breite: 1280, bewegung: "reduziert" });
    expect(Number(String(m.get("transition-duration").wert).replace("ms", ""))).toBeLessThanOrEqual(1);
    const jetons = resolveur(css).wurzel;
    let fix = null, ein = null;
    jetons.walkAtRules("media", (at) => {
      if (!/prefers-reduced-motion:\s*reduce/.test(at.params)) return;
      at.walkDecls((d) => { if (d.prop === "--tr-fix") fix = d.value; if (d.prop === "--tr-ein") ein = d.value; });
    });
    expect(fix, "--tr-fix n est pas coupe sous prefers-reduced-motion").toBe("0ms");
    expect(ein, "--tr-ein n est pas coupe sous prefers-reduced-motion").toBe("0ms");
    // Et la cadence normale tient la bande de 120 a 200 ms.
    for (const [n, ms] of [["--tr-fix", 120], ["--tr-ein", 200]]) {
      expect(R.jeton(n, "hell").startsWith(String(ms) + "ms"), n + " hors de la bande 120 a 200 ms").toBe(true);
    }
  });

  it("le papier reste blanc a l impression, dans les deux themes", () => {
    for (const thema of THEMEN) {
      const m = R.rechnen([wurzel(thema), INHALT, { tag: "div", classes: ["card"], attrs: {} }],
        { breite: 1280, thema, media: "print" });
      // On lit la valeur du jeton dans le bloc d impression, pas dans :root.
      let grund = null;
      R.wurzel.walkAtRules("media", (at) => {
        if (!/\bprint\b/.test(at.params)) return;
        at.walkRules((r) => {
          if (!/:root|\[data-theme=dark\]/.test(r.selector)) return;
          r.walkDecls((d) => { if (d.prop === "--flaeche") grund = d.value; });
        });
      });
      expect(grund, "le jeton de surface n est pas repris a l impression").toBe(C.card);
      expect(m.get("background").wert).toBe("var(--flaeche)");
    }
  });
});

// ============================================================
//  ETAGE 2 — KETTE : les ecrans qui portent vraiment ces classes.
//  Une regle juste sur un selecteur que personne n ecrit ne dessine rien.
// ============================================================
describe("KETTE · l ecran Import-Vorschau garde toutes ses classes declarees", () => {
  const JSX = lire("modules/einsatzsteuerung/components/ImportVorschau.jsx");
  /** Les classes ecrites EN CLAIR par cet ecran. Les classes construites
   *  (« iv- » + etat) ne sont pas jugees : leur prefixe seul ne dit rien. */
  const klassen = [...new Set(
    [...JSX.matchAll(/className="([^"{}]*)"/g)]
      .flatMap((m) => m[1].split(/\s+/))
      .filter(Boolean),
  )];

  it("l ecran existe encore et ecrit bien une vingtaine de classes", () => {
    expect(klassen.length).toBeGreaterThan(15);
    for (const attendu of ["iv-kopf", "iv-tbl", "tbl", "tbl-wrap", "wchip", "btn-prim", "empty", "hint"]) {
      expect(klassen, attendu + " a disparu de l ecran").toContain(attendu);
    }
  });

  it("chacune de ses classes est declaree dans la feuille", () => {
    const fehlend = klassen.filter((k) => !new RegExp("\\." + k.replace(/[-]/g, "\\-") + "(?![\\w-])").test(css));
    expect(fehlend, "classe ecrite par l ecran et jamais declaree : le texte s affiche sans mise en forme").toEqual([]);
  });

  it("ses pastilles de statut tombent bien sur les tons que P0 a repris", () => {
    // L ecran ecrit .wchip.amber et .wchip.slate : ce sont deux des cinq
    // tons dont P0 a repris la source. Si l ecran en changeait, la preuve
    // ci-dessus porterait sur autre chose que ce qui est rendu.
    expect(JSX).toMatch(/className="wchip (amber|slate)"/);
    for (const ton of ["amber", "slate"]) {
      const m = messen("hell", 1280, { tag: "span", classes: ["wchip", ton], attrs: {} });
      expect(String(R.durch(m, "background")), ".wchip." + ton).toContain(".wchip." + ton);
    }
  });

  it("son tableau vit bien dans une enveloppe qui defile, donc l en-tete colle", () => {
    const i = JSX.indexOf('className="tbl-wrap');
    expect(i, "l enveloppe .tbl-wrap a disparu de l ecran").toBeGreaterThan(-1);
    expect(JSX.slice(i, JSX.indexOf("</table>", i))).toMatch(/<table className="tbl/);
  });
});

describe("KETTE · l onglet LNW porte bien la chaine que P0 vient de declarer", () => {
  const JSX = lire("modules/ln/components/LnwTab.jsx");

  it(".lnw-wahl vit bien SOUS .lnw-tab, et porte le libelle puis la selection", () => {
    const i = JSX.indexOf('className="lnw-tab"');
    expect(i, "la section .lnw-tab a disparu").toBeGreaterThan(-1);
    const bloc = JSX.slice(i, JSX.indexOf('className="inp"', i) + 16);
    expect(bloc).toMatch(/className="lnw-wahl"/);
    expect(bloc).toMatch(/className="lbl"/);
    expect(bloc).toMatch(/className="inp"/);
  });

  it("l etat vide de cet onglet DIT pourquoi il est vide", () => {
    // Charte 4B, point 4 : un etat vide qui ne dit rien laisse le lecteur
    // devant un mur. L ecran le fait deja ; P0 lui donne la forme.
    const vides = [...JSX.matchAll(/className="empty"/g)];
    expect(vides.length, "l onglet a perdu ses etats vides").toBeGreaterThanOrEqual(2);
    expect(JSX).toMatch(/keine Baustelle|keine Akte/);
  });

  it(".ln-warn est bien rendu par le Baustellen-Postfach, et comme une alerte", () => {
    const pf = lire("modules/dateien/components/BaustellenPostfach.jsx");
    expect(pf).toMatch(/className="ln-warn" role="alert"/);
  });
});

// ============================================================
//  KETTE · LE DOCUMENT EST TENU PAR LA FEUILLE, PAS PAR LA MEMOIRE.
//
//  POURQUOI CE DERNIER ETAGE. docs/DESIGN-PREMIUM.md ENONCE des valeurs :
//  vingt-quatre jetons dans deux themes, six tailles, sept espacements,
//  un plafond de !important. Un document qui enonce un chiffre que
//  personne ne remesure devient faux en silence le jour ou la feuille
//  bouge, et il est alors PIRE que pas de document : on le croit.
//  Ce bloc relit donc le document lui-meme et compare chaque valeur
//  qu il annonce a celle que la feuille rend vraiment.
// ============================================================
describe("KETTE · docs/DESIGN-PREMIUM.md dit la feuille, et rien d autre", () => {
  const DOC = fs.readFileSync(path.resolve(process.cwd(), "docs", "DESIGN-PREMIUM.md"), "utf8");

  it("le document existe et porte ses onze sections", () => {
    expect(DOC.length, "document trop court pour etre le langage de la maison").toBeGreaterThan(9000);
    for (let n = 0; n <= 11; n++) {
      expect(DOC, "section " + n + " absente").toMatch(new RegExp("^## " + n + "\\.", "m"));
    }
  });

  it("chaque jeton de role annonce par le tableau du document vaut bien cela dans la feuille", () => {
    // Les lignes de la forme : | `--x` | `#AAA` | `#BBB` | texte |
    const lignes = [...DOC.matchAll(/^\|\s*`(--[\w-]+)`\s*\|\s*`(#[0-9A-Fa-f]{6})`\s*\|\s*`(#[0-9A-Fa-f]{6})`\s*\|/gm)];
    expect(lignes.length, "le tableau des roles a disparu du document").toBeGreaterThanOrEqual(14);
    const faux = [];
    for (const [, nom, hell, dunkel] of lignes) {
      const h = farbe(nom, "hell");
      const d = farbe(nom, "dunkel");
      if (String(h).toUpperCase() !== hell.toUpperCase()) faux.push(nom + " clair : dit " + hell + ", rend " + h);
      if (String(d).toUpperCase() !== dunkel.toUpperCase()) faux.push(nom + " sombre : dit " + dunkel + ", rend " + d);
    }
    expect(faux, "le document annonce une couleur que la feuille ne rend pas").toEqual([]);
  });

  it("les six tailles et les sept espacements annonces sont ceux de la feuille", () => {
    for (const [jeton, px] of [["--t-display", 22], ["--t-titel", 19], ["--t-kopf", 15],
      ["--t-text", 13], ["--t-klein", 12], ["--t-mikro", 10]]) {
      expect(DOC, jeton + " absent du tableau des tailles").toContain("`" + jeton + "`");
      expect(DOC, jeton + " : le document annonce une autre taille").toMatch(
        new RegExp("`" + jeton + "`[^\\n]*\\|\\s*" + px + " px\\s*\\|"));
      const v = FS_SKALA[/^var\((--fs-[\w-]+)\)$/.exec(R.jeton(jeton, "hell"))[1]];
      expect(parseInt(String(v), 10), jeton + " : la feuille rend " + v).toBe(px);
    }
    for (const [jeton, px] of [["--sp-1", 4], ["--sp-2", 8], ["--sp-3", 12], ["--sp-4", 16],
      ["--sp-5", 24], ["--sp-6", 32], ["--sp-7", 48]]) {
      expect(R.jeton(jeton, "hell"), jeton).toBe(px + "px");
      expect(DOC, jeton + " absent du tableau des espacements").toContain("`" + jeton + "`");
    }
  });

  it("les TROIS plafonds annonces par le document sont ceux que la feuille tient", () => {
    // Le document dit trois nombres, et ce sont trois promesses. Chacun est
    // remesure ici sur la feuille. Un plafond enonce que personne ne
    // remesure monte tout seul, et personne ne le voit monter.
    const nu = ohneKommentare(css);
    const compte = {
      "couleurs en dur": (() => {
        const g = fs.readFileSync(path.join(SRC, "styles.js"), "utf8");
        const corps = g.slice(g.indexOf("export const css=")).replace(/\/\*[\s\S]*?\*\//g, "");
        return (corps.match(/#[0-9a-fA-F]{3,8}\b/g) || []).length;
      })(),
      "!important": (nu.match(/!important/g) || []).length,
      "degrades": (nu.match(/(linear|radial|conic)-gradient/g) || []).length,
    };
    // Les trois nombres tels que le document les ecrit.
    const dits = {
      "couleurs en dur": /\*\*Plafond\*\*, à reprendre : ([\d\s\u00a0]+) aujourd'hui/.exec(DOC),
      "!important": /\*\*Plafond de (\d+)\*\* déclarations hors commentaires/.exec(DOC),
      "degrades": /\*\*Plafond de (\d+)\*\*, et le bloc P0 n'en pose aucun/.exec(DOC),
    };
    const faux = [];
    for (const nom of Object.keys(compte)) {
      const m = dits[nom];
      if (!m) { faux.push(nom + " : le document ne dit plus son plafond"); continue; }
      const dit = Number(String(m[1]).replace(/[\s\u00a0]/g, ""));
      if (compte[nom] > dit) faux.push(nom + " : plafond " + dit + " DEPASSE, la feuille en porte " + compte[nom]);
      if (compte[nom] !== dit) faux.push(nom + " : le document annonce " + dit + ", la feuille en porte " + compte[nom]);
    }
    expect(faux, "un plafond du document n est pas celui de la feuille").toEqual([]);
    // Et le nombre repete en toutes lettres pour !important est le meme.
    expect(DOC, "le document annonce un compte qui n est plus le compte")
      .toContain("tenu exactement à " + compte["!important"]);
  });

  it("le document ne promet rien qu un banc ne mesure pas : il dit ce qu il ne peut pas prouver", () => {
    // Regle de la maison : un banc n est pas un navigateur. Le document doit
    // le DIRE, sinon il se lira comme une preuve d ecran.
    expect(DOC).toMatch(/un banc n'est pas un navigateur/i);
    expect(DOC).toMatch(/ne se mesure pas sans navigateur/i);
    expect(DOC).toMatch(/P4/);
  });

  it("le document est ecrit sans tirets longs ni listes a tirets", () => {
    // Regle de redaction de la maison.
    expect(DOC.split("—").length - 1, "tiret long dans un document redige").toBe(0);
    const puces = DOC.split(/\r?\n/).filter((l) => /^\s*-\s/.test(l));
    expect(puces, "liste a tirets dans un document redige").toEqual([]);
  });
});
