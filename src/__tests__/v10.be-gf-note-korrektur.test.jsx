// ============================================================
//  V10 · BE · chefin-note-korrektur — « ✎ BEARBEITEN » ETAIT SUR LA CARTE,
//  ET LE CLIC TOMBAIT SUR UNE AUTRE.
//
//  CE QUE LE TOUR 5 A MESURE (24.09.2026 02:30 UTC, BEWEIS-BE-gf.jsonl,
//  derniere ligne de l ancre) : la porte etait ouverte (« BE-GF2 ·
//  Schuldfrage » rouge, -5, M01 Jonas Weber), `postenLesen` lisait sur la
//  carte de M01 « ✎ Bearbeiten (1) » — et le clic rendait « bouton absent ou
//  desactive » avec `boutons: []`. UN SEUL clic : la boucle de dix essais de
//  97952b08 (04:08 UTC) a ete ecrite APRES ce tour, en croyant a une course
//  de rendu, et n a jamais tourne. BLOCKED, et le motif accusait un droit :
//  « darfNoteKorrigieren refuse ce profil ».
//
//  LE DROIT N Y ETAIT POUR RIEN. `NOTATION_KORREKTUR_ROLLEN` (notation/
//  logic.js:544) nomme la chefin, et la fiche de l ancre dit la meme liste :
//  le bloc ETAIT rendu — c est bien lui que `postenLesen` lisait. Le defaut
//  etait la DESIGNATION du clic : `knopfInKarte` (gf-2.mjs:667) prend la
//  premiere `.st-liste .kf-item` DU DOCUMENT dont le texte CONTIENT le nom.
//  StellungnahmeBereich.jsx rend STELLUNGNAHMEN (l.747) AVANT NOTEN-ÜBERSICHT
//  (l.822), les deux avec la classe `.st-liste`, et la SchuldZeile de
//  l affaire NOMME l homme (l.323). Le clic tombait donc, a chaque essai, sur
//  l affaire que la porte venait de poser — une carte sans aucun
//  `.noten-posten`, d ou `boutons: []`.
//
//  CE BANC NE LIT PAS LE CODE : IL REJOUE L ECRAN. Les deux lectures de
//  `_noten-karte.mjs` s executent POUR DE VRAI contre le DOM du tour 5, et un
//  TEMOIN y rejoue l ancienne designation, mot pour mot, pour montrer qu elle
//  y tombe bien sur l affaire. Rendre a `_noten-karte.mjs` une recherche a
//  l echelle du document, ou lui laisser prendre un `.linkbtn` qui n est pas
//  « ✎ », rougit ce banc.
//
//  ET LE CABLAGE, parce qu une bonne designation qui n est appelee par
//  personne ne prouve rien (memoire « le declencheur manquant ») : le lot
//  gf-2 DOIT passer son clic par elle, et l enveloppe DOIT nommer l homme que
//  la porte a note.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import {
  notenUebersichtLesen, notenBearbeitenKlicken,
} from "../../scripts/v10/schirm/proben/be/_noten-karte.mjs";
import { NotenPosten } from "../modules/notation/components/StellungnahmeBereich.jsx";
import { darfNoteKorrigieren, NOTATION_KORREKTUR_ROLLEN } from "../modules/notation/logic.js";

// ------------------------------------------------------------
//  UN ECRAN, PAS UNE LECTURE SIMULEE. Les noeuds portent ce que les deux
//  fonctions interrogent vraiment : `className`, `innerText`, la largeur, le
//  `disabled`, les `options` d un `select` — et ils retiennent les clics.
// ------------------------------------------------------------
let geklickt = [];

const trifft = (k, teil) => {
  // 11.10.2026 (LAUF 4, K0) : l audit du 08.10 (lot 1) ecarte le bouton de la
  // JosanWahl par `button:not(.jw-knopf)`. Sans `:not(...)`, ce selecteur ne
  // trouvait AUCUN bouton ici, alors que le navigateur les trouve tous.
  const nicht = [];
  const rest = teil.replace(/:not\(([^)]*)\)/g, (_, innen) => { nicht.push(innen); return ""; });
  const [tag, ...klassen] = rest.split(".");
  if (tag && k.tag !== tag.toLowerCase()) return false;
  const meine = String(k.className || "").split(/\s+/);
  return klassen.every((c) => meine.includes(c)) && !nicht.some((x) => trifft(k, x));
};
/** Un selecteur CSS reduit a ce que l ecran emploie : listes separees par des
 *  virgules, descendants separes par des espaces, tag, classes et `:not(...)`. */
const passt = (k, sel) => String(sel).split(",").map((s) => s.trim()).filter(Boolean).some((einzel) => {
  const teile = einzel.split(/\s+/);
  if (!trifft(k, teile.pop())) return false;
  let p = k.eltern;
  for (const teil of teile.reverse()) {
    while (p && !trifft(p, teil)) p = p.eltern;
    if (!p) return false;
    p = p.eltern;
  }
  return true;
});
const nachkommen = (k) => k.kinder.flatMap((x) => [x, ...nachkommen(x)]);

const el = (spec, text = "", kinder = [], extra = {}) => {
  const [tag, ...klassen] = String(spec).split(".");
  const k = {
    tag: (tag || "div").toLowerCase(), className: klassen.join(" "),
    kinder, eigen: text, disabled: false, breite: 120, attribute: {}, eltern: null, ...extra,
  };
  for (const kind of k.kinder) kind.eltern = k;
  Object.defineProperty(k, "innerText", {
    get: () => [k.eigen, ...k.kinder.map((x) => x.innerText)].filter(Boolean).join(" "),
  });
  k.getBoundingClientRect = () => ({ width: k.breite });
  k.getAttribute = (a) => (a in k.attribute ? k.attribute[a] : null);
  k.scrollIntoView = () => {};
  k.click = () => geklickt.push(k);
  k.querySelectorAll = (s) => nachkommen(k).filter((x) => passt(x, s));
  k.querySelector = (s) => k.querySelectorAll(s)[0] || null;
  return k;
};

/** La carte d un homme dans NOTEN-ÜBERSICHT (StellungnahmeBereich.jsx
 *  l.830-858) : titre = son nom SEUL, le bloc `NotenPosten` (l.440-443), et
 *  les boutons de notation. `posten` : "zu" (« ✎ Bearbeiten »), "offen"
 *  (« Abbrechen » + les lignes) ou "ohne" (le profil n a pas le droit). */
const notenKarte = (name, posten = "zu", { breite = 120 } = {}) => {
  const bloc = posten === "zu"
    ? [el("div.noten-posten.no-print", "", [el("button.linkbtn", "✎ Bearbeiten (1)", [], { breite })])]
    : posten === "offen"
      ? [el("div.noten-posten.no-print", "", [
        el("div.kf-item-z.st-akt", "", [el("button.linkbtn", "Abbrechen")]),
        el("div.noten-posten-z", "-3 LN verspätet — BE-Lauf 07.10 07.10.2026"),
      ])]
      : [];
  return el("div.kf-item.gruen", "", [
    el("div.kf-item-h", "", [el("b.kf-item-t", name), el("span.kf-chip.grau", "OBJEKTIV: 50")]),
    ...bloc,
    el("div.kf-lt-akt.no-print.st-akt", "", [el("button.btn-ghost.sm", "📄 LN verspätet -3")]),
  ]);
};

/** L affaire du lot dans STELLUNGNAHMEN (l.749-772) : son titre est le
 *  betreff, et sa SchuldZeile (l.322-323) NOMME l homme. Elle porte un
 *  `.linkbtn` (🗑) — mais aucun `.noten-posten`. */
const affaireKarte = (name) => el("div.kf-item.rot", "", [
  el("div.kf-item-h", "", [el("b.kf-item-t", "📝 BE-GF2 · Schuldfrage"), el("span.kf-chip.orange", "offen")]),
  el("div.kf-item-z.st-schuld", `👤 ${name}`, [
    el("span.kf-chip.rot", "Verschulden festgestellt"), el("span.kf-chip.rot", "-5"),
  ]),
  el("div.kf-lt-akt.no-print", "", [
    el("button.btn-ghost.sm", "✓ Erledigt"), el("button.linkbtn", "🗑"),
  ]),
]);

/** L ecran complet, dans l ORDRE de StellungnahmeBereich : STELLUNGNAHMEN,
 *  puis NOTEN-ÜBERSICHT. */
const schirm = ({ affaire = null, karten = [], ohneNote = [], hauswahl = false } = {}) => {
  // `hauswahl` : le choix du premier Mitarbeiter est une JosanWahl
  // (StellungnahmeBereich.jsx l.879, JosanWahl.jsx l.232) ; feuille fermee,
  // il n y a pas de `select`, seulement son bouton `.jw-knopf`.
  const wahl = hauswahl
    ? el("button.jw-knopf", "Mitarbeiter auswählen …")
    : el("select.inp.no-print.w-text", "", [], { options: [{ value: "", text: "Mitarbeiter auswählen …" },
      ...ohneNote.map((nm, i) => ({ value: "m" + (i + 1), text: nm }))] });
  const wurzel = el("div.kf-lt", "", [
    el("section.sec", "", [
      el("div.sec-h", "", [el("span.sec-t", "STELLUNGNAHMEN (1 offen)")]),
      el("div.sec-b", "", [el("div.kf-liste.ganz.st-liste", "", affaire ? [affaireKarte(affaire)] : [])]),
    ]),
    el("section.sec", "", [
      el("div.sec-h", "", [el("span.sec-t", `NOTEN-ÜBERSICHT (${karten.length})`)]),
      el("div.sec-b", "", [
        el("div.kf-liste.ganz.st-liste", "", karten),
        ...(ohneNote.length ? [el("div.kf-item.grau.ma-ohne-note", "", [
          el("div.kf-item-h", "", [el("b.kf-item-t", "☆ Noch keine Bewertungen. (2)")]),
          el("div.kf-lt-akt.no-print.st-akt", "", [
            wahl,
            el("button.btn-ghost.sm", "📄 LN verspätet -3"),
          ]),
        ])] : []),
      ]),
    ]),
  ]);
  return { querySelector: (s) => wurzel.querySelector(s), querySelectorAll: (s) => wurzel.querySelectorAll(s) };
};

/** La fonction s execute DANS la page : on lui donne le document, comme
 *  `page.evaluate` le fait. */
const imSchirm = (doc, fn, ...args) => {
  const alt = globalThis.document;
  globalThis.document = doc;
  try { return fn(...args); } finally { globalThis.document = alt; }
};

/** L ANCIENNE DESIGNATION, mot pour mot (gf-2.mjs:662-676, `knopfInKarte`) :
 *  le temoin du defaut. Elle n est PAS importee — le lot ne doit plus
 *  l employer pour ce clic ; elle est ici pour montrer ce qu elle fait de cet
 *  ecran-la. */
const altesKnopfInKarte = ({ karteSel, marke, wort, btnSel }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const nb = (s) => n(s).toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, "").trim();
  const teile = [].concat(marke).filter(Boolean).map(String);
  const karte = [...document.querySelectorAll(karteSel)].find((c) => teile.every((t) => n(c.innerText).includes(t)));
  if (!karte) return { ok: false, grund: "carte absente" };
  const btns = [...karte.querySelectorAll(btnSel)]
    .filter((b) => b.getBoundingClientRect().width > 0 && !b.disabled && b.getAttribute("aria-disabled") !== "true");
  const el2 = btns.find((b) => nb(b.innerText).includes(nb(wort)));
  if (!el2) return { ok: false, grund: "bouton absent ou desactive", boutons: btns.map((b) => n(b.innerText)).slice(0, 14) };
  el2.click();
  return { ok: true };
};

const M01 = "M01 Jonas Weber";
const M02 = "M02 Emre Kaya";
beforeEach(() => { geklickt = []; });

describe("BE · chefin-note-korrektur — le clic de « ✎ Bearbeiten » vise la carte de NOTEN-ÜBERSICHT", () => {
  it("① LE TEMOIN DU DEFAUT : l ancienne designation tombe sur l affaire et rend « boutons: [] » — l ecran exact du tour 5", () => {
    const doc = schirm({ affaire: M01, karten: [notenKarte(M01)] });
    const r = imSchirm(doc, () => altesKnopfInKarte({
      karteSel: ".st-liste .kf-item", marke: M01, wort: "Bearbeiten", btnSel: ".noten-posten .linkbtn" }));
    expect(r.ok, "l ancienne regle trouverait le bouton : l ecran du banc ne reproduit pas le piege").toBe(false);
    expect(r.grund).toBe("bouton absent ou desactive");
    expect(r.boutons, "la carte trouvee n est pas celle de l affaire").toEqual([]);
    expect(geklickt, "le temoin a clique quelque chose").toHaveLength(0);
  });

  it("①bis LA DESIGNATION FAUTIVE EST DETERMINISTE : dix essais donnent dix fois le meme refus — retenter n aurait rien change", () => {
    // Les dix essais de 97952b08 n ont jamais tourne (ils ont ete ecrits a
    // 04:08 UTC, APRES le tour 5 de 02:30). Ce cas remplace la mesure qui
    // manque : sur un ecran STABLE, la regle d avant refuse dix fois sur dix.
    const doc = schirm({ affaire: M01, karten: [notenKarte(M01)] });
    for (let essai = 0; essai < 10; essai++) {
      const r = imSchirm(doc, () => altesKnopfInKarte({
        karteSel: ".st-liste .kf-item", marke: M01, wort: "Bearbeiten", btnSel: ".noten-posten .linkbtn" }));
      expect(r.boutons, `essai ${essai}`).toEqual([]);
    }
    expect(geklickt).toHaveLength(0);
  });

  it("② LE DEFAUT REPARE : sur le MEME ecran, « ✎ Bearbeiten » est clique — et c est bien celui de NOTEN-ÜBERSICHT", () => {
    const doc = schirm({ affaire: M01, karten: [notenKarte(M01)] });
    const r = imSchirm(doc, notenBearbeitenKlicken, M01);
    expect(r.ok, r.grund).toBe(true);
    expect(geklickt).toHaveLength(1);
    expect(geklickt[0].innerText).toBe("✎ Bearbeiten (1)");
    // La feuille cliquee vit bien SOUS la section NOTEN-ÜBERSICHT.
    let p = geklickt[0].eltern, sektion = null;
    while (p) { if (p.tag === "section") sektion = p; p = p.eltern; }
    expect(sektion.querySelector(".sec-t").innerText).toContain("NOTEN-ÜBERSICHT");
  });

  it("③ DEUX CARTES : le clic va sur la carte NOMMEE, jamais sur la premiere venue", () => {
    const doc = schirm({ affaire: M01, karten: [notenKarte(M01), notenKarte(M02)] });
    const r = imSchirm(doc, notenBearbeitenKlicken, M02);
    expect(r.ok, r.grund).toBe(true);
    expect(geklickt[0].eltern.eltern.querySelector(".kf-item-t").innerText).toBe(M02);
  });

  it("④ AUCUN BLOC NotenPosten (le profil n a pas le droit) : refus qui NOMME la cause, et rien n est clique", () => {
    const doc = schirm({ affaire: M01, karten: [notenKarte(M01, "ohne")] });
    const r = imSchirm(doc, notenBearbeitenKlicken, M01);
    expect(r.ok).toBe(false);
    expect(r.grund).toContain("darfNoteKorrigieren");
    expect(geklickt).toHaveLength(0);
  });

  it("⑤ LE BLOC EST DEJA OUVERT : « Abbrechen » porte la meme classe et n est PAS clique", () => {
    const doc = schirm({ affaire: M01, karten: [notenKarte(M01, "offen")] });
    const r = imSchirm(doc, notenBearbeitenKlicken, M01);
    expect(r.ok).toBe(false);
    expect(geklickt, "le banc a clique « Abbrechen »").toHaveLength(0);
  });

  it("⑥ UN BOUTON DE LARGEUR NULLE N EST PAS CLIQUABLE : le refus le dit, et le rapport porte les boutons lus", () => {
    const doc = schirm({ affaire: M01, karten: [notenKarte(M01, "zu", { breite: 0 })] });
    const r = imSchirm(doc, notenBearbeitenKlicken, M01);
    expect(r.ok).toBe(false);
    expect(r.knoepfe[0]).toMatchObject({ text: "✎ Bearbeiten (1)", breite: 0 });
    expect(geklickt).toHaveLength(0);
  });

  it("⑦ AUCUNE CARTE DE CE NOM : le verdict NOMME les cartes presentes", () => {
    const doc = schirm({ affaire: M01, karten: [notenKarte(M02)] });
    const r = imSchirm(doc, notenBearbeitenKlicken, M01);
    expect(r.ok).toBe(false);
    expect(r.karten).toEqual([M02]);
    expect(geklickt).toHaveLength(0);
  });
});

describe("BE · chefin-note-korrektur — derriere la porte, la lecture vise l homme que la porte a note", () => {
  it("⑧ SANS `ziel` : la regle d avant — la premiere carte qui porte les boutons de notation", () => {
    const doc = schirm({ karten: [notenKarte(M01), notenKarte(M02)] });
    const lu = imSchirm(doc, notenUebersichtLesen, null);
    expect(lu).toMatchObject({ bereit: true, da: true, name: M01, ziel: null, korrekturTor: true });
  });

  it("⑨ AVEC `ziel` : c est SA carte, meme quand une autre vient avant", () => {
    const doc = schirm({ karten: [notenKarte(M01), notenKarte(M02)] });
    const lu = imSchirm(doc, notenUebersichtLesen, M02);
    expect(lu).toMatchObject({ bereit: true, da: true, name: M02, ziel: M02 });
  });

  it("⑩ `ziel` ABSENT DE LA LISTE : `da` est faux — et la porte du premier point ne le remplace pas", () => {
    const doc = schirm({ karten: [notenKarte(M01)], ohneNote: [M02, "M03 Camille Perrin"] });
    const lu = imSchirm(doc, notenUebersichtLesen, M02);
    expect(lu.da, "la lecture a pris la carte d un autre homme").toBe(false);
    expect(lu.grund).toContain(M02);
    expect(lu.karten).toEqual([M01]);
    // La porte S75 est lue, elle : c est le chemin SANS `ziel` qui s en sert.
    expect(lu.saat).toMatchObject({ da: true, anzahl: 2 });
  });

  it("⑩bis LA PORTE EN JosanWahl : le compte est INCONNU (null, pas zero), et le bouton de la liste n est pas un bouton de notation", () => {
    const doc = schirm({ karten: [notenKarte(M01)], ohneNote: [M02], hauswahl: true });
    const lu = imSchirm(doc, notenUebersichtLesen, null);
    expect(lu).toMatchObject({ bereit: true, da: true, name: M01 });
    expect(lu.saat).toMatchObject({ da: true, anzahl: null, wahlArt: "hauswahl" });
    expect(lu.saat.knoepfe).toEqual(["📄 LN verspätet -3"]);
  });

  it("⑪ L ECRAN PAS ENCORE RENDU NE VAUT PAS UN « aucune carte »", () => {
    const vide = { querySelector: () => null, querySelectorAll: () => [] };
    const lu = imSchirm(vide, notenUebersichtLesen, M01);
    expect(lu).toMatchObject({ bereit: false, da: false });
  });
});

describe("BE · chefin-note-korrektur — le cablage : le lot passe VRAIMENT par cette designation", () => {
  const LOT = readFileSync(new URL("../../scripts/v10/schirm/proben/be/gf-2.mjs", import.meta.url), "utf8");
  // Les gardes lisent le CODE, jamais les commentaires — qui parlent eux
  // aussi de `knopfInKarte` et de `.noten-posten` (la lecon du n°1713).
  const code = LOT.replace(/^[ \t]*[/][/].*$/gm, "");

  it("⑫ le lot importe les deux lectures et clique « ✎ » par `notenBearbeitenKlicken`", () => {
    expect(code).toMatch(/import \{[^}]*notenBearbeitenKlicken[^}]*\} from "\.\/_noten-karte\.mjs"/);
    expect(code).toMatch(/import \{[^}]*notenUebersichtLesen[^}]*\} from "\.\/_noten-karte\.mjs"/);
    expect(code).toContain("page.evaluate(notenBearbeitenKlicken, marke)");
    expect(code).toContain("page.evaluate(notenUebersichtLesen, ziel)");
  });

  it("⑬ plus aucun clic de NotenPosten par la designation a l echelle du document", () => {
    expect(code, "`knopfInKarte` vise a nouveau un bouton de NotenPosten").not.toMatch(/knopfInKarte\([^;]*noten-posten/);
  });

  it("⑭ l enveloppe NOMME a la fiche l homme que la porte vient de noter", () => {
    expect(code).toContain("noteKorrekturKern(page, o, g, { ziel: tuer.name })");
  });
});

describe("BE · chefin-note-korrektur — l ecran REEL porte bien ce que la designation cherche", () => {
  const ereignisse = [{ id: "b1", quelle: "ln_verspaetet", delta: -5,
    notiz: "LN verspätet", createdAt: "2026-10-07T08:00:00.000Z" }];

  it("⑮ la fiche accorde la correction a la chefin, et le code la lui donne", () => {
    // Fiche (ABBILDUNG…html, article id=chefin-note-korrektur, « Avant ») :
    // NOTATION_KORREKTUR_ROLLEN=["master","chefin","teamleiter","einsatzleiter"].
    expect(NOTATION_KORREKTUR_ROLLEN).toEqual(["master", "chefin", "teamleiter", "einsatzleiter"]);
    expect(darfNoteKorrigieren("chefin")).toBe(true);
  });

  it("⑯ `NotenPosten` rend bien `.noten-posten` › `.linkbtn` commencant par « ✎ » — les selecteurs de la designation", () => {
    const html = renderToStaticMarkup(
      <NotenPosten ereignisse={ereignisse} drole="chefin" onLoeschen={() => {}} />);
    expect(html).toContain("noten-posten");
    expect(html).toContain("linkbtn");
    expect(html).toContain("✎");
  });

  it("⑰ et rien du tout pour un profil sans le droit : le refus ④ dit vrai", () => {
    const html = renderToStaticMarkup(
      <NotenPosten ereignisse={ereignisse} drole="lohn" onLoeschen={() => {}} />);
    expect(html).toBe("");
  });
});
