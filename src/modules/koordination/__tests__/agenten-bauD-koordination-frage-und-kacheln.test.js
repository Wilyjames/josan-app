// ============================================================
//  RONDE DES AUDITS · 04.09.2026 — KOORDINATION : QUATRE GESTES QUI NE
//  DEMANDAIENT RIEN, ET DEUX TUILES MUETTES.
//
//  LES RÈGLES DE LE PROPRIÉTAIRE (04.09.2026, 13 h 30) :
//    (1) avant un acte irréversible ou très important, la boîte de la maison
//        demande « Bist du sicher ? » ET DIT que c'est irréversible ;
//    (2) toute tuile qui résume un objet s'OUVRE — au clic ET au clavier.
//
//  CE QUI L'A FAIT NAÎTRE — audit-bestaetigung-kacheln-2026-09-04.md :
//    A1-21 `TeamleiterBereich.jsx:296` ✕ Stornieren — « Rien du tout, et aucun
//          bouton de cet écran ne ramène depuis `storniert` : statut sans
//          issue ».
//    A1-22 `:509` 🗑 d'un Ziel — « Rien du tout ».
//    A1-23 `:304` ↺ Prüfung — « Motif en ligne seulement. La décision
//          `geprueft` est DÉJÀ TRANCHÉE ».
//    A1-24 `:611` ↺ Zurücknehmen (Organisation) — « Idem A1-23 : acceptation
//          déjà tranchée, défaite sans boîte ».
//    C-14  `GfCockpit.jsx:357-378` — « `style={{cursor:"default"}}` est écrit
//          à la main » sur les cartes d'Abteilung.
//    C-17  `GfCockpit.jsx:381-404` — « ligne par Mitarbeiter … Aucun clic ».
//  et audit-felder-2026-09-04.md, `:449` et `:756` : « `maxWidth:180` /
//  `maxWidth:200` plafonnent un motif à ~15-18 caractères visibles ».
//
//  POURQUOI CE BANC LIT LA SOURCE. Les quatre gestes vivent dans des
//  composants à `useState` par ligne, montés au milieu d'un écran qui tire
//  react-query et six hooks de modules voisins : `react-dom/server` ne les
//  clique pas. Ce que le banc vérifie est donc l'ORDRE ÉCRIT — la question
//  avant l'acte — exactement comme les bancs n°145 et n°158 de la maison.
//  La partie PURE (`abteilungsKacheln`, `klickbar`) est jouée pour de vrai.
// ============================================================
import { stammZielFuer } from "../stammZiel.js";
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { abteilungsKacheln, klickbar, ABTEILUNG_VIEW } from "../logic.js";

const lis = (rel) => readFileSync(
  new URL(rel, import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"), "utf8");
const TL = lis("../components/TeamleiterBereich.jsx");
const GF = lis("../components/GfCockpit.jsx");

/** Le geste entier autour d'un titre de boîte : de `frage({` jusqu'à l'acte. */
function bloc(src, titre, longueur = 800) {
  const i = src.indexOf(titre);
  expect(i, `repère introuvable : ${titre}`).toBeGreaterThan(0);
  const debut = src.lastIndexOf("frage({", i);
  expect(debut, `aucun frage({ ne porte ${titre}`).toBeGreaterThan(0);
  return src.slice(debut, i + longueur);
}

// ------------------------------------------------------------
//  RÈGLE (1) — LA QUESTION AVANT L'ACTE
// ------------------------------------------------------------
describe("KOORDINATION · quatre gestes reçoivent enfin leur question", () => {
  it("A1-21 · stornieren : la question, puis le statut", () => {
    const b = bloc(TL, 'titel: tt("Aufgabe stornieren?")');
    expect(b).toMatch(/\}\)\) return;\s*\n\s*setStatus\("storniert"\)/);
    expect(b, "la tâche est nommée").toContain("text: t.titel");
    // L'audit le dit : aucun bouton ne ramène depuis `storniert`. La boîte
    // dit cette vérité D'ÉCRAN — sans promettre un irréversible de base.
    expect(b, "le cul-de-sac doit être annoncé")
      .toMatch(/nicht wieder geöffnet werden/);
    expect(b).toMatch(/gefahr: true/);
    expect(b, "n°145 : le bouton nomme son acte").toMatch(/okLabel: tt\(/);
  });

  it("A1-22 · le 🗑 d'un Ziel : la question, puis la suppression", () => {
    const b = bloc(TL, 'titel: tt("Ziel löschen?")');
    // 23.09.2026 (Gate Sweep ⑤) — la boîte demande le MOTIF (`eingabe`) : la
    // garde lit `a.ok`, et la suppression emporte le mot. Même ordre.
    expect(b).toMatch(/if \(!a \|\| !a\.ok\) return;\s*\n\s*loeschen\(z\.id, a\.text\)/);
    expect(b, "le motif est exigé").toMatch(/eingabe: \{[^}]*pflicht: true/);
    expect(b, "le Ziel est nommé").toContain("text: z.titel");
    expect(b, "audit §0.2 : une des trois phrases").toMatch(/endgültig/);
    expect(b).toMatch(/gefahr: true/);
  });

  it("A1-23 · lever une Endabnahme : la question, puis la porte", () => {
    const b = bloc(TL, 'titel: tt("Endabnahme dieser Aufgabe aufheben?")');
    expect(b).toMatch(/\}\)\) return;[\s\S]*?todoPruefungAufheben/);
    expect(b).toMatch(/gefahr: true/);
    // Décision RÉVISABLE : elle se repose. Ne pas mentir dans l'autre sens.
    expect(b, "une décision qui se repose n'est pas irréversible")
      .not.toMatch(/unwiderruflich/);
  });

  it("A1-24 · rendre une Organisation acceptée : la question, puis le retour", () => {
    const b = bloc(TL, 'titel: tt("Übernahme der Organisation zurücknehmen?")');
    // BUGS-947 S141-4 — LA QUESTION GARDE TOUJOURS LE RETOUR, et ce banc ne
    // fige plus la ligne qui vient juste apres elle. Sans OUI, rien n'est
    // appele : c'est ce que `})) return;` mesure, et il est intact. Ce qui
    // s'ajoute entre les deux, c'est la lecture du VERDICT : `zurueckziehen`
    // attrapait son erreur et rendait `undefined`, donc la boite se fermait
    // en effacant le motif saisi meme quand la porte avait refuse.
    expect(b, "sans OUI, aucune porte n'est appelee").toMatch(/\}\)\) return;/);
    expect(b, "et le retour est bien le geste qui suit la question")
      .toMatch(/\}\)\) return;[\s\S]{0,400}?onZurueck\(todo\.id, grund\)/);
    expect(b, "le motif ne se vide que sur un succes")
      .toMatch(/onZurueck\(todo\.id, grund\) === false\) return;/);
    expect(b, "le porteur est prévenu — il faut le dire avant")
      .toMatch(/benachrichtigt/);
    expect(b).toMatch(/gefahr: true/);
  });

  it("les quatre boîtes nomment leur acte (n°145) et gardent leur rouge (§0.1)", () => {
    for (const t of ['titel: tt("Aufgabe stornieren?")', 'titel: tt("Ziel löschen?")',
      'titel: tt("Endabnahme dieser Aufgabe aufheben?")',
      'titel: tt("Übernahme der Organisation zurücknehmen?")']) {
      const b = bloc(TL, t, 700);
      expect(b, t).toMatch(/okLabel: tt\(/);
      expect(b, t).not.toMatch(/gefahr:\s*false/);
    }
  });
});

// ------------------------------------------------------------
//  RÈGLE (2) — LES TUILES QUI S'OUVRENT
// ------------------------------------------------------------
describe("KOORDINATION · C-14 — chaque Kachel d'Abteilung mène à son écran", () => {
  it("la porte est calculée AVEC la Kachel, pas dans la vue", () => {
    const k = abteilungsKacheln({});
    expect(k.length, "huit Abteilungen").toBeGreaterThan(5);
    for (const c of k) {
      expect(c.view, `la Kachel « ${c.titel} » ne mène nulle part`).toBeTruthy();
      expect(ABTEILUNG_VIEW[c.rolle], c.rolle).toBe(c.view);
    }
  });

  it("chaque destination est une vue du menu — pas un nom inventé", () => {
    // Les clés lues dans NAVG (legacy/App.jsx l.1519 sq.) le jour du chantier.
    const VUES = ["unbest", "fuel", "fzliste", "dokumente", "lohnauto", "ln",
      "material", "rentab",
      // lv-lose L3 (09.11.2026, le propriétaire) : la tuile « LV & Nachträge » ouvre
      // « Projekte & Nachträge » — une vue du menu, vérifiée ci-dessous dans NAVG.
      "projekte"];
    for (const v of Object.values(ABTEILUNG_VIEW)) expect(VUES, v).toContain(v);
    const app = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
    expect(app, "« projekte » est une vue de NAVG").toMatch(/\["projekte","Projekte & Nachträge"/);
  });

  it("le `cursor:\"default\"` écrit à la main ne s'applique plus qu'aux cartes sans porte", () => {
    expect(GF, "audit C-14 : la souris disait qu'il n'y avait rien à ouvrir")
      .toMatch(/c\.view \? klickbar\(\(\) => oeffne\(c\.view\)\) : \{ style: \{ cursor: "default" \} \}/);
  });

  it("C-17 · la ligne d'un Mitarbeiter s'ouvre elle aussi", () => {
    // VT2609 #26 (M1.ba-02, 11.11.2026) : la ligne ouvre toujours « stamm », et
    // désormais SUR LA PERSONNE (`stammZielFuer(m)` rend ["stamm", { maId, name }]).
    expect(GF).toMatch(/<tr key=\{m\.id\} className="klickbar"[\s\S]{0,120}klickbar\(\(\) => oeffne\(\.\.\.stammZielFuer\(m\)\)\)/);
    expect(stammZielFuer({ id: "x", name: "Y" })[0]).toBe("stamm");
  });

  it("une porte au clic est une porte au CLAVIER", () => {
    let ouvert = 0;
    const p = klickbar(() => { ouvert += 1; });
    expect(p.role).toBe("button");
    expect(p.tabIndex).toBe(0);
    let empeche = 0;
    p.onKeyDown({ key: "Enter", preventDefault: () => { empeche += 1; } });
    p.onKeyDown({ key: " ", preventDefault: () => { empeche += 1; } });
    p.onKeyDown({ key: "a", preventDefault: () => { empeche += 1; } });
    expect(ouvert, "Enter et Espace ouvrent, « a » non").toBe(2);
    expect(empeche, "Espace sans preventDefault ferait défiler la page").toBe(2);
  });
});

// ------------------------------------------------------------
//  AUDIT DES CHAMPS — les deux motifs qui tenaient en 15 caractères
// ------------------------------------------------------------
describe("KOORDINATION · les deux champs « Begründung » respirent", () => {
  it("plus aucun motif plafonné à 180 / 200 px", () => {
    expect(TL, "audit des champs, lignes 449 et 756")
      .not.toMatch(/style=\{\{ maxWidth: 180 \}\} placeholder=\{tt\("Begründung"\)\}/);
    expect(TL).not.toMatch(/style=\{\{ maxWidth: 200 \}\} placeholder=\{tt\("Begründung"\)\}/);
  });

  it("les deux portent la largeur nommée w-text ET une étiquette (faute e)", () => {
    const n = (TL.match(/className="inp sm w-text" aria-label=\{tt\("Begründung"\)\}/g) || []).length;
    expect(n, "le modèle est notation/StellungnahmeBereich:258").toBe(2);
  });
});
