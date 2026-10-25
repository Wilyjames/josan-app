// ------------------------------------------------------------
//  S21 — « Der neue Mann : von der Stammdaten bis zur ersten Schicht »
//  (SZENARIEN-100-TERRAIN.md, l.898 · remesure a l'ecran du 05.09.2026)
//
//  CE QUE LA MESURE A MONTRE, ET CE QUI EST REPARE ICI.
//
//  ① L'INCIDENT. La sonde a cru ouvrir la Personalakte d'Elena Popa ; le
//     clic sur son nom a echoue (elle n'existait pas) et l'ecran
//     « Dokumente & Scheine » est reste sur le dossier qu'il avait ouvert
//     TOUT SEUL : `useState((mitarbeiter[0] && mitarbeiter[0].id) || "")`,
//     c'est-a-dire le premier nom par ordre alphabetique — un salarie REEL.
//     Deux documents y ont ete enregistres. Le meme defaut existait, plus
//     grave encore, sur les UNTERLAGEN MEDICALES (Art. 9 DSGVO) : le
//     formulaire s'ouvrait pre-adresse a `mitarbeiter[0]` avec `medTypen[0]`
//     — d'ou les deux « Bahnarzt-Untersuchung ». Un tiroir de Personalakte
//     n'a pas de valeur par defaut : il se choisit.
//
//  ② LA LANGUE. Le scenario cree Elena en `ro` et attend son ecran de
//     Bestaetigung en roumain. `m.sprache` n'avait qu'UNE porte dans toute
//     l'app : le selecteur en tete de l'app du Mitarbeiter lui-meme. Ni le
//     master ni la Verwaltung ne pouvaient la regler a l'embauche, et
//     l'« Ansicht als Mitarbeiter » de l'Administrator est LECTURE SEULE par
//     doctrine (n°303). L'homme recevait sa premiere cloche en allemand.
//     La colonne « Sprache » entre dans la table MITARBEITER des Stammdaten,
//     la ou l'homme est cree, et passe par `upd` — donc par le Verlauf.
//
//  ③ FAUX ROUGE. Le rendu de la sonde disait « aucun bouton de creation
//     d'un Mitarbeiter ». Le bouton `+ Mitarbeiter` existe et n'a aucune
//     garde de role ; la sonde ne lisait que les CENT premiers boutons de
//     l'ecran, et les 66 lignes de la table en portent deja plus de cent
//     avant lui. Rien a reparer dans l'app — le banc le fixe pour que
//     personne ne le « repare » a l'aveugle.
// ------------------------------------------------------------
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const VW = readFileSync(new URL("../components/VerwaltungBereich.jsx", import.meta.url), "utf8");
const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

// Le corps d'une fonction nommee, decoupe a l'accolade — les bancs de la
// maison lisent le JSX comme un texte ; on evite qu'une regex attrape la
// meme phrase dans un composant voisin.
const corpsDe = (src, nom) => {
  const i = src.indexOf(`function ${nom}(`);
  if (i < 0) return "";
  const j = src.indexOf("\nfunction ", i + 1);
  return src.slice(i, j < 0 ? src.length : j);
};

describe("S21 — le tiroir d'un homme reel ne s'ouvre plus tout seul", () => {
  it("① l'Unterlagenkasten demarre SANS personne choisie", () => {
    const corps = corpsDe(VW, "DokumenteTab");
    const source = corps || VW;
    expect(source, "la preselection `mitarbeiter[0]` du Kasten est le chemin de l'incident S21")
      .not.toMatch(/const \[maId, setMaId\] = useState\(\(mitarbeiter\[0\]/);
    expect(source).toMatch(/const \[maId, setMaId\] = useState\(""\)/);
  });

  it("② le selecteur du Kasten nomme l'etat vide, et l'ecran le dit", () => {
    expect(VW).toMatch(/<option value="">\{tt\("— Mitarbeiter wählen —"\)\}<\/option>/);
    expect(VW, "tant que personne n'est choisi, l'ecran explique au lieu d'ouvrir un dossier")
      .toMatch(/\{!maId && <div className="hint">\{tt\("Erst einen Mitarbeiter wählen\."\)\}<\/div>\}/);
    // La porte reste fermee : `MaDokumente` (et son formulaire de depot) ne
    // se monte que lorsqu'un homme a ete designe.
    expect(VW).toMatch(/\{maId && <MaDokumente/);
  });

  it("③ le TYPE d'un document ne vient plus de l'ordre du catalogue", () => {
    // Le chemin exact de l'incident : `＋ Dokument hinzufügen` ouvrait un
    // formulaire deja regle sur `dokumentTypen[0]` — « Bahnarzt-Untersuchung ».
    const kasten = corpsDe(VW, "MaDokumente");
    expect(kasten).not.toMatch(/typId: \(vw\.dokumentTypen\[0\] \|\| \{\}\)\.id/);
    // ============================================================
    //  16.10.2026 · BUGS-947 / L12 (S201-6) — LA MESURE PORTE SUR LE
    //  FORMULAIRE OUVERT, PAS SUR LE NOM DU POSEUR.
    //
    //  Cette clause citait `setForm({ typId: "",`. Ce qu'elle garde — « le
    //  TYPE d'un document ne vient plus de l'ordre du catalogue » — est dans
    //  le CONTENU du formulaire (`typId: ""` au lieu de
    //  `dokumentTypen[0].id`), pas dans l'identité de la fonction qui le pose.
    //
    //  S201-6 a mesuré que `dokRufRef` n'était remis à null qu'après un
    //  SUCCÈS : un « Abbrechen » puis un document NEUF repartaient avec la
    //  même clef d'idempotence, et la garde du magasin rendait l'ANCIENNE
    //  pièce — le document neuf était avalé sans erreur. Ouvrir ou abandonner
    //  un formulaire est un envoi qui n'a pas eu lieu : sa clef meurt avec
    //  lui. L'ouverture passe donc par `formSetzen`, qui fait exactement cela.
    //
    //  La clause mesure donc les DEUX, et c'est plus que ce qu'elle tenait :
    //  le formulaire s'ouvre sans type pré-choisi, ET il s'ouvre par le
    //  poseur qui tue la clef. Aucune des deux garanties ne peut plus se
    //  perdre en silence derrière l'autre.
    // ============================================================
    expect(kasten).toMatch(/formSetzen\(\{ typId: "",/);
    expect(kasten, "le poseur tue la clef d'envoi — S201-6")
      .toMatch(/const formSetzen = \(f\) => \{ dokRufRef\.current = null; setForm\(f\); \};/);
    expect(kasten, "la porte refuse avant d'ecrire").toMatch(/if \(!form \|\| !form\.typId\)/);
    // Le bouton, lui, garde son `disabled={dokBusy}` mot pour mot : c'est la
    // garde du double-clic (n°401/n°420), tenue par un banc voisin qu'on ne
    // desarme pas. Le refus du type manquant vit dans la fonction.
    expect(kasten).toMatch(/onClick=\{speichernDok\} disabled=\{dokBusy\}/);
    // Le refus precede l'ecriture au magasin.
    const iGarde = kasten.indexOf("!form.typId");
    const iEcrit = kasten.indexOf("vw.dokumentSpeichern({ ...form, mitarbeiterId: maId, clientRequestId: dokRuf() })");
    expect(iGarde).toBeGreaterThan(-1);
    expect(iEcrit).toBeGreaterThan(iGarde);
  });

  it("④ un document MEDICAL ne s'adresse plus tout seul au premier de la liste", () => {
    const med = corpsDe(VW, "MedizinischTab");
    expect(med, "le formulaire Art. 9 DSGVO ne se pre-remplit plus")
      .not.toMatch(/mitarbeiterId: \(mitarbeiter\[0\] \|\| \{\}\)\.id/);
    expect(med).not.toMatch(/typId: \(medTypen\[0\] \|\| \{\}\)\.id/);
    expect(med).toMatch(/setForm\(\{ mitarbeiterId: "", typId: "",/);
    // Deux options vides nommees, une par selecteur — et deux cles que les
    // six langues portent DEJA (aucune phrase neuve sur un ecran Art. 9).
    expect(med).toMatch(/\{tt\("— Mitarbeiter wählen —"\)\}/);
    expect(med).toMatch(/\{tt\("— wählen —"\)\}/);
  });

  it("⑤ « Speichern » (medical) refuse AVANT d'ecrire, et le dit", () => {
    const med = corpsDe(VW, "MedizinischTab");
    expect(med, "la garde est dans la fonction, pas seulement sur le bouton")
      .toMatch(/if \(!form \|\| !form\.mitarbeiterId \|\| !form\.typId\)/);
    expect(med, "le refus se dit avec des cles deja traduites dans les six langues")
      .toMatch(/tt\("Bitte das Pflichtfeld ausfüllen"\)/);
    // Le refus parle avant l'ecriture : le message precede l'appel au magasin.
    const iGarde = med.indexOf("!form.mitarbeiterId");
    const iEcrit = med.indexOf("vw.dokumentSpeichern({ ...form, clientRequestId: medRuf() })");
    expect(iGarde).toBeGreaterThan(-1);
    expect(iEcrit).toBeGreaterThan(iGarde);
    expect(med, "et le bouton lui-meme est ferme tant que les deux champs manquent")
      .toMatch(/disabled=\{busy \|\| !form\.mitarbeiterId \|\| !form\.typId\}/);
  });
});

describe("S21 — la langue de l'homme se regle la ou l'homme est cree", () => {
  it("⑥ la table MITARBEITER des Stammdaten porte une colonne Sprache", () => {
    // La cle est « Sprache / Language », deja portee par les six langues :
    // une colonne neuve n'a pas le droit d'arriver en allemand seul.
    expect(APP).toMatch(/<th>\{tt\("Sprache \/ Language"\)\}<\/th>/);
    // 08.10.2026 · Wortlaut 459 : la liste native est devenue <JosanWahl>, meme verrou.
    expect(APP).toMatch(/<td data-lbl=\{tt\("Sprache \/ Language"\)\}><(?:select|JosanWahl)/);
  });

  it("⑦ elle ecrit par `upd` — donc au Verlauf, comme le nom et le telephone", () => {
    expect(APP).toMatch(/onChange=\{e=>upd\(m\.id,"sprache",e\.target\.value\)\}/);
    // `upd` porte deja la trace `mitarbeiter_geaendert` (n°158) : aucune
    // seconde ecriture de journal n'est ajoutee pour ce champ.
    expect(APP).toMatch(/aktion:"mitarbeiter_geaendert"/);
  });

  it("⑧ les six langues de la maison, pas une liste ecrite a la main", () => {
    const i = APP.indexOf('<td data-lbl={tt("Sprache / Language")}>');
    expect(i).toBeGreaterThan(-1);
    const cellule = APP.slice(i, APP.indexOf("</td>", i) + 5);
    expect(cellule, "la liste vient de LANGS (i18n.js) — six langues, une seule source")
      .toMatch(/\{LANGS\.map\(\(\[k\]\)=><option key=\{k\} value=\{k\}>/);
    expect(APP, "LANGS est deja importee dans App.jsx").toMatch(/import \{[^}]*LANGS[^}]*\} from "\.\.\/i18n\.js"/);
  });
});

describe("S21 — faux rouge : le bouton de creation existe", () => {
  it("⑨ « + Mitarbeiter » est rendu, sans garde de role", () => {
    expect(APP).toMatch(/<button className="btn-addp" style=\{\{marginTop:10\}\} onClick=\{add\}>\{tt\("\+ Mitarbeiter"\)\}<\/button>/);
    // Il n'est enferme dans aucune condition `isAdmin&&` / `darf…&&` : la
    // ligne qui le porte commence par le bouton lui-meme.
    const i = APP.indexOf('onClick={add}>{tt("+ Mitarbeiter")}');
    const debutLigne = APP.lastIndexOf("\n", i) + 1;
    expect(APP.slice(debutLigne, i), "aucune garde ne precede le bouton sur sa ligne")
      .not.toMatch(/&&/);
  });

  it("⑩ `add` cree une fiche ET sa premiere borne au Verlauf", () => {
    // 25.10.2026 — borne DERIVEE (lecon L01/R22) : `add` appelle la fabrique
    // puis ECRIT par `mitarbeiterSchreiben`. La forme exacte de la mutation a
    // change (hotfix STAMM-NEUE-FICHE-ZWEIMAL : elle est idempotente, la file
    // rejoue le rappel dix fois) ; les deux faits mesures ici, non.
    expect(APP).toMatch(/const add=\(\)=>\{const m=neuerMitarbeiterMitSpur\(\);[^\n]*mitarbeiterSchreiben\(frisch=>\(\{\.\.\.frisch,/);
    expect(APP).toMatch(/aktion:"mitarbeiter_angelegt"/);
  });
});
