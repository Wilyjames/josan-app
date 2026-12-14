// ============================================================
//  BANC · FORMATAGE — « LOHNABRECHNUNG HOCHLADEN » (04.09.2026, 17 h 20)
//
//  Proprietaire, en regardant l'ecran : « LOHNABRECHNUNG HOCHLADEN : la date
//  n'entre pas dans le cadre. »
//
//  Ce qui etait pose : `.lohn-form` etait une grille FIGEE a quatre
//  colonnes — `1fr 150px 1fr auto`. Le champ du mois (`<input type=month>`)
//  tombait dans la colonne de 150 px, sans etiquette. Un champ mois natif
//  rend « MM.JJJJ » PLUS l'indicateur de calendrier du navigateur ; avec
//  les 24 px de padding de `.inp`, la date sortait du cadre.
//  Pire : la rangee compte CINQ enfants des qu'un fichier est choisi (le ✕
//  qui l'enleve) — un cinquieme enfant dans une grille a quatre colonnes
//  repart a la ligne, seul, sous le selecteur.
//
//  Ce qui est pose maintenant : une rangee flex qui REPLIE, un `.lbl` par
//  champ, des largeurs NOMMEES (`.w-kurz` pour le Mitarbeiter, `.w-monat`
//  pour le mois — 12ch plus la place de l'icone), les deux actions
//  ensemble dans `.kf-lt-akt`. Rien en px, rien en couleur dure dans le JSX.
//
//  Le banc lit la SOURCE : `LohnView` n'est pas exporte et vit dans un
//  module legacy de 13 000 lignes qui reclame tout le contexte de l'app.
//  Il decoupe la section a la marque de titre, sans compter les lignes.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");

/** Le bloc `<Sec … t="LOHNABRECHNUNG HOCHLADEN" …>` jusqu'a son `</Sec>`.
 *  Decoupe par marques, jamais par numero de ligne : le fichier bouge. */
function sektion() {
  const i = APP.indexOf('t="LOHNABRECHNUNG HOCHLADEN"');
  expect(i, "la section LOHNABRECHNUNG HOCHLADEN est introuvable").toBeGreaterThan(-1);
  const debut = APP.lastIndexOf("<Sec", i);
  const fin = APP.indexOf("</Sec>", i);
  expect(fin).toBeGreaterThan(debut);
  return APP.slice(debut, fin + 6);
}

const BLOC = sektion();

describe("Formatage · la rangee d'envoi de la Lohnabrechnung", () => {
  it("la grille figee a 150 px a disparu : la rangee replie", () => {
    // La classe reste `.lohn-form` (une seule utilisation dans le depot),
    // mais elle ne porte plus quatre colonnes fixes cote CSS.
    expect(BLOC).toContain('className="lohn-form"');
    // Aucun enfant orphelin : le ✕ et « Hochladen » vivent ensemble.
    expect(BLOC).toContain('className="kf-lt-akt lohn-akt"');
  });

  it("chaque champ porte son etiquette .lbl, dans un element distinct du champ", () => {
    for (const cle of ["Mitarbeiter", "Monat", "Datei"]) {
      expect(BLOC, `l'etiquette ${cle} manque`)
        .toContain(`<span className="lbl">{tt("${cle}")}</span>`);
    }
    // Trois champs = trois etiquettes = trois enveloppes .lohn-feld.
    expect(BLOC.match(/className="lbl"/g)).toHaveLength(3);
    expect(BLOC.match(/className="lohn-feld/g)).toHaveLength(3);
    // L'etiquette n'est JAMAIS collee dans le meme element que le champ :
    // aucun `<input`/`<select` ne porte la classe `lbl`.
    expect(/<(input|select)[^>]*\blbl\b/.test(BLOC)).toBe(false);
  });

  it("le champ du mois a sa largeur propre — icone comprise", () => {
    // N2 13.12 (couche N2ECRANS) : le mois est MonatFeld — la largeur nommée reste sur l'enveloppe `.inp.w-monat`, le natif nu disparaît.
    expect(BLOC).toContain('<MonatFeld className="inp w-monat" value={monat}');
    expect(BLOC).not.toContain('type="month"');
    // Il ne reste plus un seul `.inp` nu (largeur 100 % heritee) dans la rangee.
    expect(BLOC).not.toContain('<input className="inp" type="month"');
    expect(BLOC).not.toContain('<select className="inp" value={sel}');
  });

  it("le selecteur Mitarbeiter est en .inp.w-kurz et le bouton en .btn-prim", () => {
    expect(BLOC).toContain('className="inp w-kurz"');
    expect(BLOC).toContain('className="btn-prim lohn-up"');
    expect(BLOC).toContain('className="btn-ghost filebtn"');
  });

  it("aucune taille en px ni couleur en dur dans le JSX de la section", () => {
    // Les px de l'ancien bouton (`padding:"11px 18px"`) et la couleur
    // `style={{color:C.red}}` du ✕ sont partis dans styles.js.
    const jsx = BLOC.replace(/\{\/\*[\s\S]*?\*\/\}/g, ""); // hors commentaires
    expect(/\d+px/.test(jsx), "un px subsiste dans le JSX").toBe(false);
    expect(/style=\{\{[^}]*color\s*:/.test(jsx), "une couleur en dur subsiste").toBe(false);
    expect(/fontSize\s*:/.test(jsx)).toBe(false);
    expect(/#[0-9A-Fa-f]{3,8}\b/.test(jsx)).toBe(false);
  });

  it("le ✕ passe par la classe de la maison .linkbtn.del", () => {
    expect(BLOC).toContain('className="linkbtn del"');
    expect(BLOC).not.toContain("style={{color:C.red}}");
  });

  it("tout texte visible passe par tt() — aucune cle nouvelle", () => {
    for (const cle of ["Mitarbeiter", "Monat", "Datei", "Datei wählen", "Hochladen", "Entfernen"]) {
      expect(BLOC, `tt("${cle}") manque`).toContain(`tt("${cle}")`);
    }
  });

  it("les nombres du sous-titre restent a l'allemande (virgule)", () => {
    const sub = BLOC.match(/sub="([^"]*)"/);
    expect(sub).not.toBeNull();
    expect(sub[1]).toContain("2,5 MB");
    // Aucun « 2.5 » a l'anglaise nulle part dans la section.
    expect(/\d\.\d/.test(BLOC.replace(/\{\/\*[\s\S]*?\*\/\}/g, ""))).toBe(false);
  });

  it("AUCUNE logique n'a bouge : les memes mains sur les memes fils", () => {
    expect(BLOC).toContain("value={sel} onChange={e=>setSel(e.target.value)}");
    expect(BLOC).toContain("value={monat} onChange={e=>setMonat(e.target.value)}");
    expect(BLOC).toContain('accept="application/pdf,image/*"');
    expect(BLOC).toContain("onChange={e=>setFname(e.target.files?.[0]?.name||\"\")}");
    expect(BLOC).toContain("onClick={up}");
    // Le televersement lui-meme (prepFile / saveFile / notification) est intact.
    expect(APP).toContain('notificationsRepository.sende({an:"ma:"+sel,typ:"lohn_abrechnung"');
  });
});
