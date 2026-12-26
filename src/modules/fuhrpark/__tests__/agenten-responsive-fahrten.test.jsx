// ============================================================
//  BANC RESPONSIVE — FUHRPARK · UNTERKUNFT · FAHRGEMEINSCHAFT
//  (04.09.2026, 20 h 25 — Proprietaire : « rends d'urgence toute l'application
//   mobile responsive, c'est très très moche »)
//
//  CE QUI A ÉTÉ MESURÉ AVANT LE GESTE, dans ces trois territoires :
//   · QUATRE TABLEAUX DE PURE LECTURE (TÜV-Termine 4 colonnes, Zahlungsstand
//     4, Bedarf je Baustelle 7, Fahrten je Fahrzeug 6) ne s'atteignaient sur
//     téléphone qu'en GLISSANT LE DOIGT DE CÔTÉ dans `.table-scroll` : la
//     dernière colonne — le « Stand », l'« Erinnerung », le « Betrag » —
//     était hors du regard, et c'est exactement celle qu'on vient lire.
//   · SEIZE LARGEURS ÉCRITES DANS LE JSX : onze `style={{width:"auto"}}` sur
//     des `.btn-prim`, un `maxWidth:260`, un `maxWidth:220`, deux
//     `maxHeight` de tableau (320 et 340 px — une fenêtre de lecture PLUS
//     COURTE sur un écran plus petit), un `width:"auto"` de `<select>`.
//     La maison nomme pourtant ses largeurs (`.inp.w-kurz`, `.btn-prim
//     .fp-einst-btn`) et borne déjà ses tableaux (62 vh / 70 vh).
//   · QUATRE CHAMPS SANS ÉTIQUETTE, dont un `<DatumFeld>` posé DANS la barre
//     d'onglets de la Fahrgemeinschaft : sous 1020 px `.seg2` replie, et le
//     champ tombait entre deux onglets, aussi large qu'eux, muet.
//   · `.uk-akt button` : 42 px de haut sous 640 px, dans une maison dont la
//     loi du pouce (L2) dit 44.
//
//  CE QUE CE BANC TIENT :
//   ① aucun `<table className="tbl">` des trois territoires ne vit hors d'un
//      `.table-scroll` ; les quatre tableaux de LECTURE portent en plus
//      `.tbl-karten` (cartes sous 620 px) et chacune de leurs cellules porte
//      son `data-label` — sans quoi la carte rendrait des valeurs anonymes ;
//   ② plus une seule largeur ni hauteur en px dans le JSX du territoire ;
//   ③ les gestes passent par les rangées nommées de la maison, et tout
//      `.btn-prim` à largeur automatique porte `.fp-einst-btn` (qui apporte
//      le plancher de 44 px sous 640 px) ;
//   ④ chaque champ de saisie a son étiquette au-dessus, et la barre
//      d'onglets ne porte QUE des onglets ;
//   ⑤ le CSS de la maison porte les règles que ces classes appellent.
//      ⑤ EST ROUGE TANT QUE LA SESSION N'A PAS POSÉ LES RÈGLES NEUVES : ce
//      fichier n'a pas le droit d'écrire dans src/styles.js — elles voyagent
//      mot pour mot dans le champ `css_manquant` du rapport. NE PAS
//      L'AFFAIBLIR : c'est la seule chose qui dise si le geste a abouti.
// ============================================================
import { describe, it, expect } from "vitest";
import { vorKarten } from "../../../__tests__/c4-gardes-1223/_kartenVorher1226.js";   // CSS-BUERO 26.12 : lange Listen gleiten am Telefon
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { FahrzeugVorschlagZeile } from "../components/FuhrparkBereich.jsx";
import FgProbleme from "../../fahrgemeinschaft/components/FgProbleme.jsx";

const RACINE = new URL("../../", import.meta.url);
const TERRITOIRE = [
  "unterkunft/components/UnterkunftBereich.jsx",
  "unterkunft/components/UnterkunftHaeuser.jsx",
  "unterkunft/components/UnterkunftUebersicht.jsx",
  "unterkunft/components/UnterkunftVertraege.jsx",
  "unterkunft/components/UnterkunftZuordnungen.jsx",
  "fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx",
  "fahrgemeinschaft/components/FgNichtOptimiert.jsx",
  "fahrgemeinschaft/components/FgProbleme.jsx",
  "fahrgemeinschaft/components/FgStatistik.jsx",
  "fahrgemeinschaft/components/FgVorschlaege.jsx",
  "fuhrpark/components/FuhrparkBereich.jsx",
  "fuhrpark/components/FahrzeugProtokollSheet.jsx",
];
const lies = (rel) => readFileSync(new URL(rel, RACINE), "utf8");
/** Un commentaire n'est pas un écran : on ne juge que le JSX rendu. Sans
 *  cela, la phrase « un 110 px réinventé » d'un commentaire ferait rougir
 *  le banc qui célèbre sa disparition. */
const ohneKommentar = (src) => src
  .replace(/\{\s*\/\*[\s\S]*?\*\/\s*\}/g, "")
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .replace(/^[ \t]*\/\/.*$/gm, "");
const QUELLEN = TERRITOIRE.map((rel) => [rel, vorKarten(ohneKommentar(lies(rel)))]);
const STYLES = readFileSync(new URL("../../../styles.js", import.meta.url), "utf8");

// ============================================================
//  ① AUCUN TABLEAU NE DÉBORDE, ET CEUX QU'ON LIT DEVIENNENT DES CARTES
// ============================================================
describe("① les tableaux du territoire tiennent dans le téléphone", () => {
  it("chaque <table className=\"tbl\"> vit dans un .table-scroll", () => {
    const nus = [];
    let gesehen = 0;
    for (const [rel, src] of QUELLEN)
      for (const m of src.matchAll(/<table className="([^"]*)"/g)) {
        gesehen += 1;
        const avant = src.slice(Math.max(0, m.index - 400), m.index);
        if (!/table-scroll/.test(avant)) nus.push(`${rel}: <table class="${m[1]}">`);
      }
    // Le compte protège la mesure : un tableau qui DISPARAÎT sort de ce
    // balayage exactement comme un tableau qu'on aurait rangé (leçon n°385).
    expect(gesehen, "les onze tableaux du territoire").toBe(11);
    expect(nus, "un tableau sans cadre de défilement pousse tout le corps de page")
      .toEqual([]);
  });

  it("les quatre tableaux de LECTURE portent .tbl-karten — jamais seuls", () => {
    const karten = [];
    for (const [rel, src] of QUELLEN)
      for (const m of src.matchAll(/<table className="([^"]*)"/g)) {
        const klassen = m[1].split(/\s+/).filter(Boolean);
        if (!klassen.includes("tbl-karten")) continue;
        // La classe neuve n'est JAMAIS seule : `design.klassen-existieren`
        // ne juge que les classes seules sur leur élément, et une carte sans
        // son `.tbl` perdrait toute sa graphie au bureau.
        expect(klassen, `${rel} : .tbl-karten sans .tbl`).toContain("tbl");
        karten.push(rel);
      }
    // 05.09.2026 (verificateur, vague « front-end premium ») — LE COMPTE MONTE
    // DE 4 A 8, ET IL RESTE UN COMPTE EXACT. Il n'est pas la pour plafonner les
    // cartes : il protege la mesure (lecon n°385 — un tableau qui DISPARAIT
    // sort du balayage comme un tableau qu'on aurait range). La vague premium a
    // replie quatre tableaux de plus du territoire Unterkunft (Betten,
    // Bewohner, Vertraege, Zuordnungen) ; le nouveau chiffre est la nouvelle
    // verite, et il attrapera toujours une disparition.
    expect(karten.length, "TÜV-Termine · Fahrten je Fahrzeug · Zahlungsstand · Bedarf je Baustelle · les quatre tableaux de l'Unterkunft")
      .toBe(8);
  });

  it("chaque cellule d'un tableau-carte porte son étiquette (data-label)", () => {
    // Sans `data-label`, la carte rend une colonne de valeurs anonymes :
    // « 2300,00 € / 2300,00 € / bezahlt » sans dire laquelle est le Soll.
    const bloecke = [];
    for (const [rel, src] of QUELLEN) {
      let i = src.indexOf('className="tbl tbl-karten"');
      while (i >= 0) {
        const fin = src.indexOf("</tbody>", i);
        bloecke.push([rel, src.slice(i, fin > 0 ? fin : i + 4000)]);
        i = src.indexOf('className="tbl tbl-karten"', i + 1);
      }
    }
    expect(bloecke.length).toBe(8); // 05.09.2026 : meme compte que ci-dessus.
    for (const [rel, bloc] of bloecke) {
      const corps = bloc.slice(bloc.indexOf("<tbody>"));
      const zellen = [...corps.matchAll(/<td\b[^>]*>/g)].map((m) => m[0]);
      expect(zellen.length, `${rel} : aucune cellule lue`).toBeGreaterThan(0);
      for (const z of zellen) {
        // 05.09.2026 (verificateur) — MEME DOCTRINE QUE LE BANC VOISIN
        // (`statistik/agenten-responsive-zahlen`, meme regle, meme mot) : une
        // cellule d'ACTIONS (✎ 🗑) n'a pas de VALEUR a nommer, et `.no-print`
        // la nomme deja pour ce qu'elle est. Etiqueter un couple de boutons
        // ajouterait du texte a l'ecran du telephone sans rien y apprendre.
        if (/\bno-print\b/.test(z)) continue;
        expect(z, `${rel} : une cellule de carte sans son étiquette`).toMatch(/data-label=/);
      }
    }
  });
});

// ============================================================
//  ② PLUS UNE LARGEUR EN PIXELS DANS LE JSX
// ============================================================
describe("② les largeurs sont nommées, jamais écrites dans le JSX", () => {
  it("aucun style de ligne ne pose width / maxWidth / minWidth / maxHeight", () => {
    const fautifs = [];
    for (const [rel, src] of QUELLEN)
      for (const m of src.matchAll(/style=\{\{([^}]*)\}\}/g)) {
        // `minWidth: 0` est le remède connu du flex/grid qui refuse de
        // rétrécir — il n'impose aucune taille, il en retire une.
        const bal = m[1].replace(/minWidth:\s*0\b/g, "");
        const t = bal.match(/\b(width|maxWidth|minWidth|maxHeight|height)\s*:\s*[^,}]+/);
        if (t) fautifs.push(`${rel}: ${t[0].trim()}`);
      }
    expect(fautifs, "une taille écrite à la main ne suit aucun écran").toEqual([]);
  });

  it("aucune taille de police ni couleur n'a été introduite avec ce geste", () => {
    const fautifs = [];
    for (const [rel, src] of QUELLEN) {
      if (/fontSize/.test(src)) fautifs.push(`${rel}: fontSize`);
      if (/#[0-9A-Fa-f]{6}\b/.test(src)) fautifs.push(`${rel}: couleur en dur`);
    }
    expect(fautifs).toEqual([]);
  });
});

// ============================================================
//  ③ LES GESTES PASSENT PAR LES RANGÉES DE LA MAISON
// ============================================================
describe("③ les boutons d'action ont leur rangée et leurs 44 px", () => {
  it("tout .btn-prim à largeur automatique porte .fp-einst-btn", () => {
    // `.btn-prim{width:100%}` : sans classe, un bouton de formulaire
    // occupait toute la carte. Onze écrans corrigeaient cela par un
    // `style={{width:"auto"}}` — qui n'apporte PAS le plancher de 44 px.
    const fautifs = [];
    for (const [rel, src] of QUELLEN)
      for (const m of src.matchAll(/className="btn-prim([^"]*)"/g)) {
        const suite = m[1];
        if (/fp-einst-btn|sendbtn|lohn-up/.test(suite)) continue;
        // Le « Speichern » du protocole de remise vit seul au bas d'un
        // bottom-sheet : pleine largeur y est la bonne réponse.
        if (rel.endsWith("FahrzeugProtokollSheet.jsx")) continue;
        fautifs.push(`${rel}: btn-prim${suite}`);
      }
    expect(fautifs).toEqual([]);
  });

  it("chaque écran du territoire range ses gestes dans .kf-lt-akt / .uk-akt / .fakt", () => {
    for (const [rel, src] of QUELLEN) {
      if (!/<button/.test(src)) continue;
      expect(/kf-lt-akt|uk-akt|\bfakt\b|sec-act|kf-item-h|drow|kf-lt-form|rowbtns|seg2/.test(src),
        `${rel} : des boutons hors de toute rangée nommée`).toBe(true);
    }
  });
});

// ============================================================
//  ④ CHAQUE CHAMP DIT CE QU'IL RÈGLE — ET LES ONGLETS NE SONT QUE DES ONGLETS
// ============================================================
describe("④ les champs portent leur étiquette au-dessus", () => {
  it("aucun input / select / DatumFeld visible n'est laissé sans <label>", () => {
    const nus = [];
    for (const [rel, src] of QUELLEN)
      for (const m of src.matchAll(/<(input|select|textarea|DatumFeld)\b[^>]*/g)) {
        const bal = m[0];
        if (/type="(checkbox|file|hidden)"/.test(bal)) continue;
        // Une cellule de tableau porte son en-tête de colonne ; la loupe
        // porte son `placeholder` et rien d'autre à dire.
        if (/\bcell\b|\bsearch\b/.test(bal)) continue;
        if (/<label/.test(src.slice(Math.max(0, m.index - 260), m.index))) continue;
        nus.push(`${rel}: ${bal.slice(0, 70)}`);
      }
    expect(nus, "un champ sans étiquette ne dit pas ce qu'il règle").toEqual([]);
  });

  it("la barre d'onglets de la Fahrgemeinschaft ne porte QUE des onglets", () => {
    const src = QUELLEN.find(([r]) => r.endsWith("FahrgemeinschaftBereich.jsx"))[1];
    const i = src.indexOf('className="seg2 wide no-print"');
    expect(i, "la barre d'onglets a disparu").toBeGreaterThan(0);
    const bloc = src.slice(i, src.indexOf("</div>", i));
    expect(bloc, "un champ de saisie dans la barre d'onglets")
      .not.toMatch(/<DatumFeld|<input|<select/);
    expect(bloc, "un ressort qui pousse un champ au bout de la barre")
      .not.toMatch(/className="grow"/);
    // Le jour a repris sa rangée d'actions, avec son étiquette.
    expect(src).toMatch(/className="kf-lt-akt no-print">\s*<label className="lbl">\{tt\("Tag"\)\}/);
  });

  it("les trois barres d'onglets du territoire sont des .seg2 de la maison", () => {
    // `.seg2` replie sous 1020 px (`flex-wrap:wrap`, `.seg2 button{flex:1 1
    // auto;white-space:nowrap}`) et tient 44 px sous 640 : les onglets de ces
    // trois écrans n'ont donc besoin d'aucune règle propre — à condition de
    // ne porter QUE des onglets (voir le test précédent).
    const seg = QUELLEN.filter(([, s]) => /className="seg2 wide no-print"/.test(s)).map(([r]) => r);
    expect(seg).toEqual([
      "unterkunft/components/UnterkunftBereich.jsx",
      "fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx",
      "fuhrpark/components/FuhrparkBereich.jsx",
    ]);
  });
});

// ============================================================
//  ④bis — CE QUE LE RENDU DIT VRAIMENT
// ============================================================
describe("④bis le rendu garde la forme de la maison", () => {
  it("une ligne de problème reste chip / texte qui replie / geste", () => {
    const h = renderToStaticMarkup(createElement(FgProbleme, {
      probleme: [{ id: "p1", status: "offen", typ: "sonstiges", fgId: "f1",
        text: "Der Treffpunkt Hauptstraße 14 in Gelsenkirchen war nicht erreichbar" }],
      fahrgemeinschaften: [{ id: "f1", baustelle: "A-1001 Nordhafen", datum: "2026-09-04" }],
      drole: "verwaltung",
    }));
    expect(h).toContain('class="drow"');
    expect(h).toContain('class="w150 dchip"');   // colonne d'état de largeur fixe
    expect(h).toContain('class="grow"');          // le texte replie (overflow-wrap:anywhere)
    expect(h).toContain('class="fns drow-sub"');  // la méta sur SA sous-ligne
  });

  it("une proposition de véhicule garde ses trois étages", () => {
    const h = renderToStaticMarkup(createElement(FahrzeugVorschlagZeile, {
      rang: 1, v: { fahrzeugId: "fz1", kennzeichen: "GG-JS 123", punkte: 37,
        sitze: 5, verbrauch: 7.5, gruende: ["Größe passt (4/5)"] },
    }));
    expect(h).toContain('class="kf-item-t"');
    expect(h).toContain('<div class="drow"><span class="w150 fns">Plätze</span>');
    expect(h).not.toMatch(/style="[^"]*width/);
  });
});

// ============================================================
//  ⑤ LE CSS DE LA MAISON PORTE CE QUE CES CLASSES APPELLENT
//     (rouge tant que la session n'a pas posé les règles neuves)
// ============================================================
describe("⑤ les règles existent dans src/styles.js", () => {
  it("la maison garantissait déjà : onglets qui replient, tableaux qui glissent, 44 px", () => {
    expect(STYLES, "les onglets ne replient pas").toContain(".seg2{flex-wrap:wrap");
    expect(STYLES, "un onglet sous la loi du pouce").toContain(".seg2 button{min-height:44px}");
    expect(STYLES, "le tableau large ne glisse pas dans son cadre")
      .toContain(".tbl-wrap,.table-scroll{-webkit-overflow-scrolling:touch;overflow-x:auto");
    expect(STYLES, "le Speichern du territoire sous 44 px")
      .toContain(".btn-prim.fp-einst-btn{min-height:44px}");
    expect(STYLES, "la colonne fixe d'une ligne ne passe pas pleine largeur")
      .toContain(".drow .w150{width:100%}");
    // 11.09.2026 (mesure d'écran, rz-el-css-pastille-und-side-nav) : un overflow-x hidden sur html ET body
    // faisait de body un conteneur de défilement et cassait le sticky de la barre latérale ; html garde
    // hidden (le viewport reste le seul à défiler), body coupe par clip. Le corps ne déborde toujours pas.
    // 29.10.2026, EXT-51 (APK = TWA, décision du propriétaire) : html et body portent aussi overscroll-behavior-y:none — le tirer-pour-recharger est coupé ; le reste de la règle ne change pas.
    expect(STYLES, "le corps de page peut déborder").toContain("html{max-width:100vw;overflow-x:hidden;overscroll-behavior-y:none}");
    expect(STYLES, "le corps de page peut déborder").toContain("body{max-width:100vw;overflow-x:clip;overscroll-behavior-y:none}");
  });

  it("les règles NEUVES de cette ronde sont posées", () => {
    // Elles voyagent dans `css_manquant` — mot pour mot.
    expect(STYLES, ".tbl-karten : le tableau de lecture devient des cartes")
      .toMatch(/\.tbl\.tbl-karten tbody tr\{display:block/);
    expect(STYLES, ".tbl-karten : l'étiquette de la cellule vient de data-label")
      // (session, 21 h 40 : la regle posee porte le selecteur d attribut — deux grammaires cohabitent, data-label et data-lbl)
      .toMatch(/\.tbl\.tbl-karten tbody td\[data-label\]:before\{content:attr\(data-label\)/);
    expect(STYLES, ".tbl-karten : l'en-tête se retire du regard, pas du lecteur d'écran")
      .toMatch(/\.tbl\.tbl-karten thead\{position:absolute/);
    expect(STYLES, "le formulaire ne tient pas sur une colonne sous 560 px")
      .toMatch(/@media\(max-width:560px\)\{\.fgrid\{grid-template-columns:1fr\}/);
    expect(STYLES, ".uk-akt : 42 px dans une maison qui dit 44")
      .toMatch(/\.uk-akt button,\.uk-akt \.inp\{min-height:44px\}/);
    expect(STYLES, "le select de statut n'a plus de largeur de ligne")
      .toMatch(/\.uk-akt select\.inp\{width:auto;max-width:100%\}/);
  });
});
