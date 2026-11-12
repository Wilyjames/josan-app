// ============================================================
//  BANC — TERRITOIRE STATISTIK · LES DEUX RÈGLES DE LE PROPRIÉTAIRE DU 04.09.2026
//  (13 h 30) : « avant un acte important, on demande si la personne est
//  sûre — et on dit ce qu'elle perd » · « toute tuile qui résume un objet
//  s'ouvre sur lui ».
//
//  CE QU'IL MESURE, ligne d'audit par ligne d'audit
//  (docs/AUTOPILOT/V10/RUNDEN/audit-bestaetigung-kacheln-2026-09-04.md) :
//
//   A1-9  KostenInventar — le `<select>` « Wirkung einstellen » écrivait au
//         `onChange` SANS aucune question. Le fichier ne connaissait même pas
//         `frage`. Un doigt qui glisse rebasculait toute une catégorie de
//         coûts : toutes les Baustellen du mois changeaient de marge.
//   A1-10 KostenInventar — « ↺ Standard » : même argent, même silence.
//   A2-22 StatistikBereich — « Alle Zuordnungen zurücksetzen (N) » : le
//         compte était dans le BOUTON, pas dans la boîte, et la somme
//         nulle part.
//   A2-23 StatistikBereich — « zurücksetzen » (Leistungszeitraum) : la boîte
//         ne disait pas que la période saisie à la main quitte la Rechnung.
//   A2-20 WirtschaftCockpit — retour au standard des quatre seuils : le
//         Verlauf les garde, l'écran ne les remontre jamais.
//   A2-21 WirtschaftCockpit — refuser une Entscheidung ne nommait ni la
//         mesure refusée ni son potentiel (décision de session, §F).
//   C-19  WirtschaftCockpit — les lignes de WIRTSCHAFTS-ALARME nommaient une
//         Baustelle et ne s'ouvraient pas ; le geste existait deux blocs plus
//         bas, sur la ligne du Pilotage.
//   + audit des champs (R1/R8) : `inputMode="decimal"` → `.num`, et les
//     largeurs en pixels → largeurs nommées en `ch`.
//
//  POURQUOI LA CHAÎNE PLUTÔT QUE LE CLIC. `frage()` est asynchrone et son
//  hôte est un composant monté ; un `onChange` ne se joue pas dans un rendu
//  serveur. Le banc lit donc le TEXTE du geste — la question AVANT la porte,
//  dans la même fonction — et REND ce qui se rend (le sélecteur, la ligne
//  d'alarme et ses attributs de tuile ouvrable). Il vérifie en plus, à
//  l'exécution, le contrat de `frage()` sur lequel repose tout le reste :
//  sans `eingabe`, la réponse est un BOOLÉEN.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import KostenInventar from "../components/KostenInventar.jsx";
import { frage, frageHostSetzen, _frageZuruecksetzen } from "../../../lib/frage.js";

const lies = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");
const KI = lies("../components/KostenInventar.jsx");
const SB = lies("../components/StatistikBereich.jsx");
const WC = lies("../components/WirtschaftCockpit.jsx");

/** Le corps d'une fonction nommée, accolades équilibrées — pour lire l'ORDRE
 *  des appels sans se laisser tromper par un voisin qui, lui, demande. */
function korps(src, anker) {
  const i = src.indexOf(anker);
  if (i < 0) return "";
  const o = src.indexOf("{", i);
  let d = 0;
  for (let j = o; j < src.length; j++) {
    if (src[j] === "{") d++;
    else if (src[j] === "}") { d--; if (d === 0) return src.slice(i, j + 1); }
  }
  return src.slice(i);
}

/** La question tombe-t-elle AVANT la porte ? Les commentaires de la maison
 *  CITENT les portes qu'ils expliquent : on lit le code seul, sinon un ordre
 *  juste rougirait pour une phrase d'explication. */
const ohneKommentare = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
function frageVorTat(corps, tat) {
  const c = ohneKommentare(corps);
  const q = c.indexOf("frage({");
  const t = c.indexOf(tat);
  return q >= 0 && t >= 0 && q < t;
}

// ============================================================
//  ⓪ LE CONTRAT SUR LEQUEL TOUT REPOSE
// ============================================================
describe("⓪ frage() sans eingabe rend un booléen — `if (!ja) return;` est exact", () => {
  it("un oui vaut true, un non vaut false", async () => {
    _frageZuruecksetzen();
    frageHostSetzen((e) => e.aufloesen(true));
    await expect(frage({ titel: "x" })).resolves.toBe(true);
    frageHostSetzen((e) => e.aufloesen(false));
    await expect(frage({ titel: "x" })).resolves.toBe(false);
    _frageZuruecksetzen();
  });
});

// ============================================================
//  ① A1-9 / A1-10 — LE PANNEAU QUI DÉPLAÇAIT DES MILLIERS D'EUROS
// ============================================================
describe("① KostenInventar demande avant d'écrire (A1-9, A1-10)", () => {
  it("le fichier connaît enfin la boîte de la maison", () => {
    expect(KI, "frage n'était pas importé — c'est le constat de l'audit")
      .toMatch(/import \{ frage \} from "\.\.\/\.\.\/\.\.\/lib\/frage\.js"/);
  });

  it("A1-9 · le changement de Wirkung pose la question AVANT `setzen(`", () => {
    const c = korps(KI, "const aendern = async");
    expect(c, "la fonction existe").not.toBe("");
    expect(frageVorTat(c, "await setzen("), "la porte part sans question").toBe(true);
    expect(c, "le rouge est explicite").toMatch(/gefahr:\s*true/);
    // n°145 : la promesse nomme SON acte, elle n'hérite pas d'« OK, löschen ».
    expect(c).toMatch(/okLabel:\s*tt\("Kostenmodell ändern"\)/);
    // L'objet est nommé : la catégorie, l'ancienne et la nouvelle règle.
    expect(c).toMatch(/katLabel\(z\.kategorie\)/);
    expect(c).toMatch(/wirkungMeta\(wirkung\)\.label/);
    // Et le poids : combien de positions, combien d'euros.
    expect(c).toMatch(/z\.anzahl/);
    expect(c).toMatch(/euro\(z\.summe\)/);
  });

  it("A1-9 · un refus remet la liste sur son mot d'avant", () => {
    const c = korps(KI, "const aendern = async");
    // 05.09.2026 · BEFUND LNS-010 — LE BANC SE RESSERRE. Le sélecteur ne porte
    // plus « ce qui arrive » (`z.wirkung`, la règle EFFECTIVE) mais « ce qui
    // est réglé » (`gestellt`) : un refus doit reposer EXACTEMENT la valeur que
    // la liste affiche. Les deux expressions sont donc comparées entre elles —
    // c'est plus serré qu'un nom de champ écrit deux fois.
    expect(c).toMatch(/if \(!ja\) \{ if \(feld\) feld\.value = gestellt; return; \}/);
    expect(KI, "…et c'est bien la valeur du sélecteur")
      .toMatch(/<JosanWahl className="inp ki-wahl" value=\{gestellt\}/);
    expect(KI, "le champ voyage avec le geste")
      .toMatch(/onChange=\{\(e\) => aendern\(e\.target\.value, e\.target\)\}/);
  });

  it("A1-10 · « ↺ Standard » pose la même question, avec son propre okLabel", () => {
    const c = korps(KI, "const aufStandard = async");
    expect(c, "le geste vit hors du onClick, donc il se lit").not.toBe("");
    expect(frageVorTat(c, "await zuruecksetzen("), "la porte part sans question").toBe(true);
    expect(c).toMatch(/gefahr:\s*true/);
    expect(c).toMatch(/okLabel:\s*tt\("Auf Standard zurücksetzen"\)/);
    expect(c).toMatch(/euro\(z\.summe\)/);
    expect(KI).toMatch(/onClick=\{aufStandard\}/);
  });

  it("l'écran rendu porte toujours son sélecteur et son retour au standard", () => {
    const ST = {
      alleKosten: [
        { id: "a", kategorie: "material", betrag: 100, datum: "2026-09-02" },
        { id: "b", kategorie: "unterkunft", betrag: 200, datum: "2026-09-02", wirkung: "direkt" },
      ],
      einstellungen: { kostenmodell: { material: "pauschal_tage" } },
    };
    const h = renderToStaticMarkup(
      <KostenInventar st={ST} drole="statistiker" akteur="Statistiker" />);
    expect(h).toContain("inp ki-wahl");
    expect(h).toContain("ki-reset");
  });
});

// ============================================================
//  ② A2-22 / A2-23 — LES DEUX RETOURS EN ARRIÈRE DE STATISTIKBEREICH
// ============================================================
describe("② StatistikBereich dit ce que ses retours en arrière emportent", () => {
  it("A2-22 · le geste de masse chiffre les positions ET les euros", () => {
    const c = korps(SB, "const alleZuruecksetzen = async");
    expect(frageVorTat(c, "zuordnungenZuruecksetzen(")).toBe(true);
    expect(c).toMatch(/gefahr:\s*true/);
    expect(c, "le compte entre dans la boîte, pas seulement dans le bouton")
      .toMatch(/details:[\s\S]*erledigt\.length/);
    expect(c, "la somme d'argent défaite est nommée")
      .toMatch(/euro\(erledigt\.reduce/);
    expect(c).toMatch(/okLabel:\s*tt\("Alle Zuordnungen zurücksetzen"\)/);
    expect(c, "le motif reste obligatoire").toMatch(/pflicht:\s*true/);
  });

  it("A2-23 · le Leistungszeitraum nomme sa Rechnung et le mot qui compte", () => {
    const c = korps(SB, "const reset = async (nr)");
    expect(frageVorTat(c, "rechnungZeitraumZuruecksetzen(")).toBe(true);
    expect(c, "la Rechnung est nommée").toMatch(/tt\("Rechnung"\)\}? ?\$?\{?nr/);
    expect(c, "l'une des trois phrases de la maison — et elle est vraie ici")
      .toMatch(/endgültig/);
    expect(c).toMatch(/okLabel:\s*tt\("Leistungszeitraum zurücksetzen"\)/);
  });

  it("audit des champs · les deux `inputMode=\"decimal\"` d'argent portent .num", () => {
    // R1 aligne `.inp[type=number]` ; ces deux-là n'en sont pas, et acceptent
    // la virgule allemande : `.num` est le pendant posé à la main.
    expect(SB).toMatch(/className="inp num" inputMode="decimal" value=\{form\.satz\}/);
    expect(SB).toMatch(/className="inp num" inputMode="decimal" value=\{form\.betrag\}/);
  });

  it("audit des champs · le % de répartition prend une largeur nommée, pas 80 px", () => {
    expect(SB).toMatch(/className="inp w-menge" type="number" inputMode="numeric" value=\{a\.prozent\}/);
    expect(SB, "plus de largeur en pixels sur ce champ")
      .not.toMatch(/value=\{a\.prozent\}[^\n]*style=\{\{ width: 80 \}\}/);
  });
});

// ============================================================
//  ③ A2-20 / A2-21 / C-19 — LE COCKPIT
// ============================================================
describe("③ WirtschaftCockpit : ce qui s'écrase se dit, ce qui se résume s'ouvre", () => {
  it("A2-20 · le retour au standard montre les seuils d'AVANT et dit l'écrasement", () => {
    const c = korps(WC, "const regelnZuruecksetzen = async");
    expect(frageVorTat(c, "wirtschaftRegelnRepository.zuruecksetzen(")).toBe(true);
    expect(c, "les valeurs d'aujourd'hui sont lues avant de disparaître")
      .toMatch(/regeln\.margeGruen/);
    expect(c).toMatch(/endgültig/);
    expect(c).toMatch(/okLabel:\s*tt\("Auf Standard zurücksetzen"\)/);
    expect(c).toMatch(/pflicht:\s*true/);
  });

  it("A2-21 · refuser une Entscheidung nomme la mesure, la Baustelle et le potentiel", () => {
    const c = korps(WC, "const statusWechsel = async");
    expect(frageVorTat(c, "entscheidungUmsetzen(")).toBe(true);
    expect(c, "le titre est enfin une question de confirmation")
      .toMatch(/tt\("Entscheidung wirklich ablehnen\?"\)/);
    expect(c).toMatch(/tt\("Ablehnung wirklich aufheben\?"\)/);
    expect(c).toMatch(/gefahr:\s*true/);
    expect(c).toMatch(/e\.massnahme/);
    expect(c).toMatch(/euro\(potenzial\)/);
    expect(c).toMatch(/okLabel:/);
    expect(c, "le motif reste obligatoire des deux côtés").toMatch(/pflicht:\s*true/);
    // Pas de faux irréversible : « ↩ Ablehnung aufheben » existe.
    expect(c, "on ne surpromet pas la gravité")
      .not.toMatch(/unwiderruflich|kann nicht rückgängig gemacht werden/);
  });

  it("C-19 · la ligne d'alarme qui nomme une Baustelle s'ouvre sur elle", () => {
    expect(WC, "le pont alerte → ligne du Pilotage existe")
      .toMatch(/const alarmZiel = \(name\) =>/);
    expect(WC).toMatch(/const alarmOeffnen = \(name\) =>/);
    const bloc = WC.slice(WC.indexOf("{alarme.map("), WC.indexOf("{doppel.map("));
    expect(bloc).toContain('role: "button"');
    expect(bloc).toContain("tabIndex: 0");
    expect(bloc).toContain("klickbar");
    expect(bloc, "Entrée ET Espace, comme la tuile modèle de l'app")
      .toMatch(/ev\.key === "Enter" \|\| ev\.key === " "/);
    expect(bloc).toMatch(/onClick: \(\) => alarmOeffnen\(a\.baustelle\)/);
    expect(bloc, "une alerte globale ou orpheline ne devient pas un faux bouton")
      .toMatch(/const ziel = alarmZiel\(a\.baustelle\)/);
    // Le nom vient du tableau, jamais de l'alerte : les casses se réconcilient.
    const z = korps(WC, "const alarmZiel = (name)");
    expect(z).toMatch(/schluessel\(x\.baustelle\) === n/);
    expect(z).toMatch(/return r \? r\.baustelle : null/);
  });

  it("audit des champs · la simulation a deux étiquettes et deux largeurs en ch", () => {
    expect(WC).toMatch(/<label className="lbl">\{tt\("Maßnahme"\)\}/);
    expect(WC).toMatch(/className="inp w-kurz"/);
    expect(WC).toMatch(/className="inp w-betrag"/);
    expect(WC, "plus de largeur en pixels dans la barre de simulation")
      .not.toMatch(/style=\{\{ width: 220 \}\}/);
    expect(WC).not.toMatch(/style=\{\{ width: 110 \}\}/);
  });
});
