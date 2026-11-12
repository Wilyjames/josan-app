// ============================================================
//  QM3 · 01.10.2026 — L'ÜBERSICHT DU QUALITÄTSMANAGER, À DEUX ÉTAGES.
//
//  CE QUE LE PROPRIÉTAIRE A DEMANDÉ, le 01.10 : « Il manque un module dans ce profil
//  qui guide le Qualitatsmanager a avoir un übersicht general de tt ce qu il a
//  a faire…il doit avoir en quelque sorte un Qm assistant ..qui le guide dans
//  son analyse ». L'écran ne calcule rien de neuf : il RANGE la file unique
//  dans les six espaces fonctionnels du §8 du concept.
//
//  UNIT — ce que le rangement tient tout seul :
//   ① un monde non lu rend `null`, et jamais une liste vide ;
//   ② chaque règle de la file est rangée, ou bien NOMMÉE comme non rangée —
//      aucune ne se perd entre les deux ;
//   ③ aucune règle n'habite deux espaces : un fait compterait double ;
//   ④ un inconnu n'entre pas dans le compte des faits ouverts, et il reste
//      attaché à l'espace dont la source s'est tue.
//
//  KETTE — ce que l'écran rend, et le défaut mesuré le jour même :
//   ⑤ une pièce dont la source n'a pas répondu ne dit PLUS « rien n'est
//      ouvert ». Mesuré au navigateur le 01.10 à 375 px :
//      « Baustellenkontrollen » affichait zéro et la phrase « Gelesen: in
//      diesem Raum steht nichts offen. » alors que sa seule règle,
//      `kontrolle_offen`, n'avait pas été mesurée ;
//   ⑥ le témoin positif : une pièce dont les sources ONT répondu et qui n'a
//      rien d'ouvert dit bien « Gelesen » — sans quoi ⑤ passerait aussi sur un
//      écran qui ne dirait plus jamais rien ;
//   ⑦ les nombres vivent dans leur pastille, jamais dans une phrase.
//
//  CE QU'IL NE PROUVE PAS, ET IL LE DIT : un banc n'est pas un navigateur. Les
//  rectangles de cet écran ont été mesurés à part, au navigateur, en 1440 et
//  en 375 (docs/AUTOPILOT/REDESIGN-311/qm-uebersicht/MESURES.md) ; ici, rien
//  n'est mesuré en pixels.
//
//  MONDE INVENTÉ : aucune source ne porte de fait, et aucun nom de personne
//  ni de chantier n'entre dans ce banc.
// ============================================================
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import QmUebersicht from "../components/QmUebersicht.jsx";
import { qmLage, QM_RAEUME, qmUngeordneteRegeln } from "../qmLage.js";
import { ENTSCHEIDUNG_REGELN, zielFuer } from "../../../lib/entscheidungen.js";
import { ansichtenVon } from "../../../lib/roles.js";

const JETZT = "2026-10-01T08:00:00.000Z";

/** Un monde où TOUTES les sources ont répondu, et où une seule porte un fait.
 *  `ohne` retire des clés : ce qui est retiré n'est pas vide, il est NON LU. */
function welt(ohne = []) {
  const w = {
    jetzt: JETZT,
    problemSchichten: [], lnFehlt: [], lnAbgelehnt2x: [], schichtUnbestaetigt: [],
    kraftstoffOffen: 0, belegeFehlen: 0, maNichtPlanbar: 0, todosUeberfaellig: 0,
    kontrolleOffen: [], abwesenheitOffen: [], materialNichtBereit: [],
    unterkunftFehlt: [], berichtKritisch: [], todosBlockiert: [],
    einweisungFehlt: [], akten: [],
  };
  for (const k of ohne) delete w[k];
  return w;
}

const rendern = (w) => renderToStaticMarkup(
  <QmUebersicht welt={w} profil="qm" onGehZu={() => {}} />);

// ------------------------------------------------------------
//  UNIT — LE RANGEMENT
// ------------------------------------------------------------
describe("① un monde non lu ne devient jamais un monde vide", () => {
  it("sans monde, la Lage est nulle — l'écran dira « nicht gemessen »", () => {
    expect(qmLage(null, { profil: "qm" })).toBeNull();
    expect(qmLage(undefined, { profil: "qm" })).toBeNull();
  });

  it("avec un monde, elle existe et porte les six espaces du concept", () => {
    const l = qmLage(welt(), { profil: "qm" });
    expect(l).toBeTruthy();
    expect(l.raeume.map((r) => r.code))
      .toEqual(QM_RAEUME.map((r) => r.code));
    expect(l.raeume).toHaveLength(6);
  });
});

describe("② et ③ chaque règle est rangée une fois, ou nommée comme non rangée", () => {
  it("aucune règle de la file ne se perd entre les deux listes", () => {
    const rangees = new Set(QM_RAEUME.flatMap((r) => r.regeln));
    const hors = new Set(qmUngeordneteRegeln());
    const perdues = ENTSCHEIDUNG_REGELN
      .map((r) => r.regel)
      .filter((regel) => !rangees.has(regel) && !hors.has(regel));
    expect(perdues, `règle(s) ni rangée(s) ni nommée(s) : ${perdues.join(", ")}`)
      .toEqual([]);
  });

  it("le témoin : les deux listes ne sont pas vides, sinon la première passerait seule", () => {
    expect(QM_RAEUME.flatMap((r) => r.regeln).length).toBeGreaterThan(10);
    expect(ENTSCHEIDUNG_REGELN.length).toBeGreaterThan(10);
  });

  it("aucune règle n'habite deux espaces — un fait compterait double", () => {
    const vu = new Map();
    const doubles = [];
    for (const r of QM_RAEUME)
      for (const regel of r.regeln) {
        if (vu.has(regel)) doubles.push(`${regel} (${vu.get(regel)} et ${r.code})`);
        else vu.set(regel, r.code);
      }
    expect(doubles, doubles.join(" | ")).toEqual([]);
  });
});

describe("④ un inconnu ne se déguise pas en zéro", () => {
  // `einweisungFehlt` nourrit « Einsatzbereitschaft » et arrive sur la vue
  // `plan`, que le Qualitätsmanager a : c'est donc une source qu'il VOIT, et
  // dont on peut mesurer le silence sans sortir de son profil.
  it("une source non lue ne monte pas dans le compte des faits ouverts", () => {
    const l = qmLage(welt(["einweisungFehlt"]), { profil: "qm" });
    const raum = l.raeume.find((r) => r.code === "einsatzbereitschaft");
    expect(raum.offen).toBe(0);
    expect(raum.eigeneStumme.length).toBeGreaterThan(0);
    expect(raum.eigeneStumme.every((e) => e.nichtGemessen)).toBe(true);
  });

  it("et quand la source répond, l'espace n'a plus de muette", () => {
    const raum = qmLage(welt(), { profil: "qm" })
      .raeume.find((r) => r.code === "einsatzbereitschaft");
    expect(raum.offen).toBe(0);
    expect(raum.eigeneStumme).toEqual([]);
  });
});

// ------------------------------------------------------------
//  ⑧ CE QUE LA MESURE A TROUVÉ EN CHEMIN, ET CE QUI L'A FERMÉ.
//
//  Le 01.10, pour le profil `qm`, la file retirait TOUTES les règles de deux
//  de ses six espaces : « Baustellenkontrollen » (`kontrolle_offen`) et
//  « Qualifikationen » (`ma_nicht_planbar`, `nachweis_laeuft_ab`,
//  `pflicht_vor_einsatz`) arrivaient sur la vue `dokumente`, qui n'est pas
//  dans sa liste. Deux autres faits lui manquaient pareillement, le rapport
//  critique (`berichte`) et la Schicht non confirmée (`unbest`). Ce sont
//  pourtant les Aufgaben 2, 3 et 6 du §8 du concept.
//
//  LA RÉPONSE N'A PAS ÉTÉ DE LUI OUVRIR TROIS ÉCRANS. La clause 287 dit où
//  elle est : « leur `ziel` est pris dans SA LISTE DE VUES ». Les six faits
//  changent donc d'ADRESSE pour lui seul, par `zielJeProfil`, et gardent leur
//  identifiant : les quatre qui tiennent à une vacation arrivent sur `plan`,
//  comme pour le Teamleiter, les deux autres sur la file unique.
//
//  CE POINT GARDE LES DEUX SENS. Aucun espace du concept n'est hors de
//  portée, et le mécanisme qui saurait le DIRE reste vérifié sur un profil
//  construit pour cela — sans quoi on ne saurait pas si l'écran se tait
//  parce que tout va bien ou parce qu'il ne sait plus parler.
// ------------------------------------------------------------
describe("⑧ aucun espace du concept ne reste hors de portée du Qualitätsmanager", () => {
  it("les six espaces reçoivent au moins une règle que sa file peut lui montrer", () => {
    const l = qmLage(welt(), { profil: "qm" });
    const hors = l.raeume.filter((r) => r.ohneQuelle).map((r) => r.code);
    expect(hors, `espace(s) sans aucune source visible : ${hors.join(", ")}`).toEqual([]);
  });

  // LE SEUL FAIT QUI RESTE HORS DE SA PORTÉE, NOMMÉ AVEC SON MOTIF. Le rapport
  //  critique arrive sur `berichte` pour la direction et sur `koord` pour le
  //  Teamleiter ; le Qualitätsmanager n a ni l une ni l autre, et le registre
  //  des écrans ne porte AUCUNE ancre de lecture d un rapport ailleurs. Lui
  //  poser une vue de repli fabriquerait une ancre, donc un geste qui ne mène
  //  nulle part. Ouvrir un écran de lecture pour lui est une décision de
  //  le propriétaire ; le jour où elle sera prise, cette liste se videra.
  //  07.10.2026 — LA LISTE S'EST VIDÉE, ET C'EST CE PARAGRAPHE QUI L'AVAIT
  //  ANNONCÉ : « Ouvrir un écran de lecture pour lui est une décision de
  //  le propriétaire ; le jour où elle sera prise, cette liste se videra. » Elle a été
  //  prise le 07.10 : le lot Q1 ouvre `berichte` au Qualitätsmanagement, avec
  //  le droit `berichte_lesen` qui va avec, parce que son Aufgabe 8 est le
  //  Qualitätsbericht à la Geschäftsführung. `bericht_kritisch` arrive donc
  //  sur une vue qu'il a, et plus un seul fait de ses six espaces ne tombe
  //  hors de sa portée.
  const HORS_DE_PORTEE = Object.freeze({});

  it("chaque règle de ses espaces arrive sur une vue que la matrice lui donne", () => {
    const vues = new Set(ansichtenVon("qm"));
    const perdues = [];
    for (const r of QM_RAEUME)
      for (const regel of r.regeln) {
        if (HORS_DE_PORTEE[regel]) continue;
        const z = zielFuer(regel, "qm");
        if (!vues.has(z)) perdues.push(`${regel} → ${z}`);
      }
    expect(perdues, `règle(s) hors de sa portée : ${perdues.join(", ")}`).toEqual([]);
  });

  it("et toute règle qui y serait encore nommée l est VRAIMENT — sinon la liste ment", () => {
    const vues = new Set(ansichtenVon("qm"));
    for (const [regel, motif] of Object.entries(HORS_DE_PORTEE))
      expect(vues.has(zielFuer(regel, "qm")),
        `« ${regel} » est désormais à sa portée : retirer la ligne (${motif})`).toBe(false);
    // 07.10.2026 : elle est vide, et il faut le DIRE plutôt que de laisser une
    // boucle sur rien passer pour une preuve. Une liste vide sans cette ligne
    // serait un vert qui ne mesure aucun monde.
    expect(Object.keys(HORS_DE_PORTEE),
      "plus aucun fait des six espaces ne tombe hors de la portée du Qualitätsmanagement").toEqual([]);
    // Et le fait qui en sort arrive bien quelque part qu'il voit.
    expect(vues.has(zielFuer("bericht_kritisch", "qm"))).toBe(true);
  });

  it("le fait garde son IDENTIFIANT : c'est une adresse qui change, pas un second fait", () => {
    // Le « ziel » d'une règle diffère entre deux profils ; l'identifiant du
    // fait, lui, est le même, sans quoi deux personnes travailleraient sur
    // deux dossiers pour un seul problème.
    expect(zielFuer("ma_nicht_planbar", "qm")).toBe("plan");
    expect(zielFuer("ma_nicht_planbar", "verwaltung")).toBe("dokumente");
    expect(zielFuer("kontrolle_offen", "qm")).toBe("entscheidungen");
    expect(zielFuer("kontrolle_offen", "verwaltung")).toBe("dokumente");
  });

  it("LE MÉCANISME SAIT ENCORE PARLER : un profil sans ces vues le fait dire à l'écran", () => {
    // Témoin construit : `lohn` n'a ni `plan`, ni `material`, ni `unterkunft`,
    // ni `ln`. Si l'écran ne nommait plus un espace hors de portée, ce point
    // le dirait, et le point d'au-dessus deviendrait un vert sans valeur.
    const l = qmLage(welt(), { profil: "lohn" });
    expect(l.raeume.some((r) => r.ohneQuelle),
      "aucun espace hors de portée même pour un profil qui n'a aucune de ces vues").toBe(true);
    const html = renderToStaticMarkup(
      <QmUebersicht welt={welt()} profil="lohn" onGehZu={() => {}} />);
    expect(html).toContain('data-anker="qm.raum.ohne-quelle"');
  });
});

// ------------------------------------------------------------
//  KETTE — L'ÉCRAN
// ------------------------------------------------------------
describe("⑤ et ⑥ un zéro et un inconnu ne se disent pas avec la même phrase", () => {
  it("source muette : l'écran dit qu'il n'a PAS lu, et nomme la source", () => {
    const html = rendern(welt(["einweisungFehlt"]));
    expect(html).toContain('data-anker="qm.raum.ungelesen"');
    expect(html).toContain('data-anker="qm.raum.stumm-liste"');
  });

  it("TÉMOIN POSITIF — sources lues et rien d'ouvert : l'écran dit « Gelesen »", () => {
    const html = rendern(welt());
    expect(html, "l'écran ne dit plus jamais qu'il a lu")
      .toContain('data-anker="qm.raum.leer"');
  });

  it("l'écran existe vraiment, avec ses six pièces et son en-tête", () => {
    const html = rendern(welt());
    expect(html).toContain('data-anker="qm.schirm"');
    expect(html).toContain('data-anker="qm.kopf"');
    expect([...html.matchAll(/data-anker="qm\.raum"/g)]).toHaveLength(6);
  });

  it("sans monde, l'écran écrit « nicht gemessen » et ne montre aucune pièce", () => {
    const html = renderToStaticMarkup(<QmUebersicht welt={null} profil="qm" />);
    expect(html).toContain("nicht gemessen");
    expect(html).not.toContain('data-anker="qm.raum"');
  });
});

describe("⑦ un nombre vit dans sa pastille, jamais dans une phrase", () => {
  it("aucune phrase d'espace ne porte de chiffre", () => {
    const html = rendern(welt(["einweisungFehlt"]));
    const phrases = [...html.matchAll(/class="qmu-raum-s"[^>]*>([^<]*)</g)].map((m) => m[1]);
    expect(phrases.length, "les phrases ont disparu de l'écran").toBe(6);
    for (const p of phrases)
      expect(/\d/.test(p), `« ${p} » porte un nombre dans une phrase`).toBe(false);
  });
});
