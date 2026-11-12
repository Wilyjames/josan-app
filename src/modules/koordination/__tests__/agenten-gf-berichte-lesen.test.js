// ============================================================
//  04.09.2026 (13 h 25), session — CONSTAT DE LE PROPRIÉTAIRE A L ECRAN :
//  « les Berichte des Abteilungen ne sont pas lisibles, il n y a pas de
//  bouton pour les lire ». GfCockpit > Berichte : la tuile « dernier rapport
//  par Abteilung » ne montrait que le titre, et aucune ligne de la liste ne
//  portait un bouton d ouverture — le texte d un rapport n avait pas de
//  porte de lecture. Desormais : « 📖 Lesen » sur la tuile ET sur la ligne.
//
//  04.09.2026 (13 h 30) — REGLE DE LE PROPRIÉTAIRE : « avant d effacer quelque chose
//  on doit pouvoir lui demander s il est sur, et dire que c est irreversible ».
//  Le 🗑 de cette liste effacait au PREMIER clic. Quatrieme it() ci-dessous :
//  la question de la maison, en danger, passe avant `berichtLoeschen`.
//
//  29.09.2026 · MISSION D3 (update 6) — CE BANC EST REECRIT AVEC L ECRAN,
//  ET IL NE S AFFAIBLIT PAS.
//
//  CE QU IL EXIGEAIT, ET QUI N A PLUS DE SENS : la forme LITTERALE de
//  `frage({ titel, text: kopf(b), details: lesenText(b), okLabel })`. Cette
//  boite est une QUESTION de la maison — celle qui demande « voulez-vous
//  vraiment effacer » — et elle servait de lecteur permanent. Elle n a ni
//  piece jointe, ni historique, ni largeur de lecture, ni chemin de retour,
//  et elle etait ecrite deux fois, une par ecran. Exiger sa forme, c etait
//  graver le defaut dans la garde.
//
//  CE QU IL EXIGE DESORMAIS, ET QUI EST PLUS STRICT :
//   · la boite de lecture a DISPARU des deux moities (le corps `lesenText`
//     ET l appel) — la garde nomme les deux, pour qu on ne puisse pas la
//     ramener a moitie ;
//   · `lesen(b)` OUVRE le panneau (`setOffenId`) et marque la lecture par la
//     porte dediee, en best-effort : une porte muette n empeche pas de lire ;
//   · le composant `BerichtLeser` est IMPORTE et MONTE, avec ses gestes ;
//   · le retour n a qu un chemin, et il ne touche pas aux filtres.
//  Ce que le banc ne mesure pas ici, un autre le mesure : le texte entier en
//  paragraphes, les pieces, les deux histoires et le rendu sont joues dans
//  `d3-bericht-leser-kette.test.jsx`, qui REND le composant.
//
//  ET `frage` RESTE, A SA PLACE : les deux questions de cet onglet — effacer
//  et restaurer — SONT des questions, et leurs quatre it() ci-dessous n ont
//  pas bouge d une lettre.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const SRC = fs.readFileSync(path.resolve(process.cwd(), "src/modules/koordination/components/GfCockpit.jsx"), "utf8");
const berichteTab = () => {
  const i = SRC.indexOf("function BerichteTab(");
  const j = SRC.indexOf("\nfunction ", i + 10);
  return SRC.slice(i, j > 0 ? j : undefined);
};

describe("GfCockpit · Berichte — un rapport d Abteilung se LIT", () => {
  it("le rapport s ouvre dans SON lecteur : lesen(b) monte le panneau et marque la lecture", () => {
    const tab = berichteTab();
    // 29.09.2026 (D3) — LA BOITE DE CONFIRMATION N EST PLUS UN LECTEUR.
    // Les DEUX moities sont nommees : le corps qui la fabriquait, et l appel
    // qui la posait. Une seule des deux suffirait a la ramener a moitie.
    expect(tab, "le corps de l ancienne boite de lecture est encore la")
      .not.toMatch(/const lesenText = /);
    expect(tab, "un rapport passe encore par frage\\(\\) pour se lire")
      .not.toMatch(/details: lesenText\(b\)/);
    expect(tab, "le bouton « Schliessen » d une boite de lecture est encore la")
      .not.toMatch(/okLabel: tt\("Schließen"\)/);
    // LE LECTEUR UNIQUE, importe et MONTE — avec ses gestes. Un panneau sans
    // porte serait une page morte.
    expect(SRC).toMatch(/import BerichtLeser from "\.\/BerichtLeser\.jsx";/);
    expect(tab).toMatch(/<BerichtLeser\b/);
    expect(tab).toMatch(/bericht=\{offen\}/);
    expect(tab).toMatch(/onStatus=\{setzeStatus\}/);
    expect(tab).toMatch(/onAnlageNachreichen=\{ko\.berichtAnlageNachreichen/);
    expect(tab).toMatch(/onAufgabeNeu=\{ko\.todoSpeichern/);
    // 05.09.2026 (09 h 05) · ORDRE DE LE PROPRIÉTAIRE — « “gelesen von <nom> le
    // <date>” trace, accuse visible chez l auteur ». OUVRIR, C EST LIRE : la
    // marque se pose a l ouverture, donc `lesen` reste `async` — et elle est
    // BEST-EFFORT, parce que c est l ecriture qui est gardee, pas le regard.
    expect(tab).toMatch(/const lesen = async \(b\) => \{/);
    expect(tab, "ouvrir un rapport ne l ouvre pas").toMatch(/setOffenId\(b\.id\);/);
    // 30.09.2026 · D5 — LE BANC SE RESSERRE ENCORE : « gelesen von … » DOIT
    // NOMMER UN HOMME. `akteur` porte le PROFIL depuis toujours (App.jsx passe
    // `akteur={drole}`), et la phrase disait donc « Geschäftsführung » là où le
    // Wortlaut n°159 veut un nom. La personne descend désormais sous `person`,
    // et `wer = person || akteur` est ce que la porte reçoit — le repli reste
    // le profil, parce que taire le lecteur serait pire que le nommer par son
    // rôle. Le banc exige les DEUX : la personne d'abord, le profil ensuite.
    expect(tab, "le lecteur n est plus nomme par son nom")
      .toMatch(/const wer = person \|\| akteur;/);
    expect(tab, "ouvrir un rapport ne le marque pas lu")
      .toMatch(/await tor\(\{ id: b\.id, akteur: wer, rolle: drole \}\)/);
    expect(tab, "la marque de lecture n est plus posee par sa porte dediee")
      .toMatch(/ko\.berichtAlsGelesen \|\| ko\.berichtGelesen/);
    expect(tab, "une porte muette empeche desormais de lire").toMatch(/catch \{/);
    // LE RETOUR N A QU UN CHEMIN, et il ne touche pas aux filtres : `f` et
    // `offenId` vivent dans le meme composant, et `setF` n est appele nulle
    // part dans ce morceau.
    expect(tab).toMatch(/const \[offenId, setOffenId\] = useState\(null\);/);
    expect((tab.match(/setOffenId\(null\)/g) || []).length).toBe(1);
    expect((tab.match(/setF\(/g) || []), "fermer le panneau touche aux filtres").toEqual([]);
    expect(tab).toMatch(/<BerichtFilterLeiste f=\{f\} setF=\{setF\}/);
    // Le texte ENTIER, jamais tronque — la garde d hier, gardee telle quelle.
    expect(tab).not.toMatch(/\.slice\(0, ?\d+\)/);
    // `frage` RESTE importee : les deux questions de cet onglet SONT des
    // questions, et les quatre it() suivants les mesurent.
    expect(SRC).toMatch(/import \{ frage \} from "\.\.\/\.\.\/\.\.\/lib\/frage\.js";/);
  });
  it("la TUILE « dernier rapport par Abteilung » porte le bouton « 📖 Lesen »", () => {
    const tab = berichteTab();
    const tuile = tab.slice(tab.indexOf("letzte.entries()"), tab.indexOf("ALLE BERICHTE"));
    expect(tuile).toMatch(/<button className="linkbtn" onClick=\{\(e\) => \{ e\.stopPropagation\(\); lesen\(b\); \}\}>📖 \{tt\("Lesen"\)\}<\/button>/);
  });
  it("chaque LIGNE de la liste porte « 📖 Lesen » AVANT le 🗑 — lire d abord, effacer ensuite", () => {
    const tab = berichteTab();
    const liste = tab.slice(tab.indexOf("ALLE BERICHTE"));
    const iLesen = liste.indexOf("lesen(b); }}>📖");
    const iLoeschen = liste.indexOf("loeschenFragen(b)");
    expect(iLesen).toBeGreaterThan(-1);
    expect(iLoeschen).toBeGreaterThan(iLesen);
  });
  it("le 🗑 DEMANDE d abord — question en danger, mot « unwiderruflich », et berichtLoeschen seulement apres un oui", () => {
    const tab = berichteTab();
    // Plus AUCUN chemin direct : le 🗑 n appelle plus berichtLoeschen dans son onClick.
    expect(tab).not.toMatch(/onClick=\{async \(\) => \{ await ko\.berichtLoeschen/);
    const i = tab.indexOf("const loeschenFragen");
    expect(i).toBeGreaterThan(-1);
    const porte = tab.slice(i);
    const iFrage = porte.indexOf("await frage({");
    // 23.09.2026 (Gate Sweep ⑤) — la boîte demande désormais le MOTIF
    // (`eingabe`) : elle répond `{ ok, text }`, la garde lit donc `a.ok`, et
    // l'acte emporte le mot. Le même ordre, un élément de plus.
    const iGarde = porte.indexOf("if (!a || !a.ok) return;");
    const iTat = porte.indexOf("ko.berichtLoeschen(b.id, a.text)");
    expect(iFrage).toBeGreaterThan(-1);
    expect(iGarde).toBeGreaterThan(iFrage);   // on demande, PUIS on garde,
    expect(iTat).toBeGreaterThan(iGarde);     // et l acte vient en dernier.
    expect(porte).toMatch(/titel: tt\("Bericht wirklich löschen\?"\)/);
    expect(porte).toMatch(/details: tt\("Dieser Schritt ist unwiderruflich\."\)/);
    expect(porte).toMatch(/gefahr: true/);
    expect(porte).toMatch(/okLabel: tt\("Ja, löschen"\)/);
    expect(porte, "le motif est exigé dans la boîte").toMatch(/eingabe: \{[^}]*pflicht: true/);
    // `berichtLoeschen` n existe qu a UN seul endroit de l onglet : derriere la question.
    expect(tab.split("ko.berichtLoeschen(").length - 1).toBe(1);
  });

  // ============================================================
  //  04.09.2026 (14 h 30) · LE PROPRIÉTAIRE — « le Bericht doit etre ouvrable et
  //  CLIQUABLE ». Le bouton existait ; la carte, elle, restait inerte. On
  //  cliquait le rapport, rien ne s ouvrait, et l oeil devait trouver le seul
  //  pixel qui repondait. Ici : la TUILE et la LIGNE sont la porte, au clic
  //  ET au clavier, et le 🗑 ne l ouvre pas en effacant.
  // ============================================================
  it("la TUILE et la LIGNE s ouvrent au CLIC — le conteneur porte klickbar(), pas seulement le bouton", () => {
    const tab = berichteTab();
    const tuile = tab.slice(tab.indexOf("letzte.entries()"), tab.indexOf("ALLE BERICHTE"));
    const liste = tab.slice(tab.indexOf("ALLE BERICHTE"), tab.indexOf('{tt("ARCHIV")}'));
    for (const [wo, txt] of [["tuile", tuile], ["ligne", liste]]) {
      expect(txt, `le conteneur ${wo} n est pas cliquable`)
        .toMatch(/className="kf-item klickbar" \{\.\.\.klickbar\(\(\) => lesen\(b\)\)\}/);
    }
    // 05.09.2026 (09 h 05) : la liste courante ET l archive passent desormais
    // par `berichteEingang` (elle porte le drapeau `archiv`), seule autorite
    // de tri et de filtre des deux ecrans — `berichteVon` / `archivierteBerichte`
    // ne sont plus appelees ici. `klickbar` reste la porte au clic et au clavier.
    expect(SRC).toMatch(/klickbar,/);
    expect(SRC).toMatch(/berichteEingang, berichteZaehler, berichtStatus,/);
  });
  it("la porte est aussi une porte au CLAVIER — role, tabIndex, Enter et Espace (logic.klickbar)", async () => {
    const { klickbar } = await import("../logic.js");
    let n = 0;
    const p = klickbar(() => { n++; });
    expect(p.role).toBe("button");
    expect(p.tabIndex).toBe(0);
    p.onClick();
    expect(n, "le clic n ouvre pas").toBe(1);
    let verhindert = 0;
    p.onKeyDown({ key: "Enter", preventDefault: () => { verhindert++; } });
    p.onKeyDown({ key: " ", preventDefault: () => { verhindert++; } });
    expect(n, "Enter / Espace n ouvrent pas").toBe(3);
    // Espace sans preventDefault ferait DEFILER la page sous les doigts.
    expect(verhindert).toBe(2);
    p.onKeyDown({ key: "a", preventDefault: () => { verhindert++; } });
    expect(n, "une touche quelconque ouvre").toBe(3);
  });
  it("chaque bouton d une carte cliquable STOPPE la propagation — le 🗑 n ouvre pas en effacant", () => {
    const tab = berichteTab();
    const liste = tab.slice(tab.indexOf("ALLE BERICHTE"));
    // Le 🗑 : sans stopPropagation, le clic remonterait a la carte et ouvrirait
    // la boite de lecture PAR-DESSUS la question de suppression.
    expect(liste).toMatch(/onClick=\{\(e\) => \{ e\.stopPropagation\(\); loeschenFragen\(b\); \}\}>🗑<\/button>/);
    // Et les autres : sinon la boite de lecture s ouvrirait DEUX fois — une
    // par le bouton, une par la carte qui recoit le clic remonte.
    expect(liste).toMatch(/onClick=\{\(e\) => \{ e\.stopPropagation\(\); lesen\(b\); \}\}/);
    expect(liste).toMatch(/onClick=\{\(e\) => \{ e\.stopPropagation\(\); archivieren\(b\); \}\}/);
    // AUCUN bouton de l onglet n a garde la forme nue `onClick={() => …}` DANS
    // une carte cliquable (la garde qui empeche la prochaine derive).
    const kartenBereich = tab.slice(tab.indexOf("letzte.entries()"));
    expect(kartenBereich).not.toMatch(/<button className="linkbtn" onClick=\{\(\) =>/);
  });

  // ============================================================
  //  04.09.2026 (14 h 32) · LE PROPRIÉTAIRE — « le Bericht doit aussi etre
  //  ARCHIVABLE ». Ranger n est pas effacer : pas de question de danger, et
  //  un retour possible. Le 🗂 vient AVANT le 🗑, qui reste le seul sans retour.
  // ============================================================
  it("« 🗂 Archivieren » est sur chaque ligne, entre « 📖 Lesen » et le 🗑 — et SANS question de danger", () => {
    const tab = berichteTab();
    const liste = tab.slice(tab.indexOf("ALLE BERICHTE"), tab.indexOf('{tt("ARCHIV")}'));
    const iLesen = liste.indexOf("lesen(b); }}>📖");
    const iArchiv = liste.indexOf("archivieren(b); }}>🗂");
    const iLoeschen = liste.indexOf("loeschenFragen(b)");
    expect(iArchiv).toBeGreaterThan(iLesen);
    expect(iLoeschen).toBeGreaterThan(iArchiv);
    // La porte d archivage n emprunte AUCUNE question : c est reversible.
    const i = tab.indexOf("const archivieren =");
    const porte = tab.slice(i, tab.indexOf("const wiederherstellen ="));
    expect(porte).not.toMatch(/frage\(/);
    expect(porte).toMatch(/ko\.berichtArchivieren\(\{ id: b\.id, akteur: wer, rolle: akteur \}\)/);   // 27.10.2026 : la personne signe aussi chez la GF (S141-6)
    expect(porte).toMatch(/tt\("Bericht archiviert"\)/);
  });
  it("le bloc « Archiv » se replie, compte, et rend chaque archive LISIBLE et RESTAURABLE avec un motif", () => {
    const tab = berichteTab();
    // 05.09.2026 (09 h 05), ordre de le propriétaire : l archive se lit par la MEME
    // fonction que la boite (`berichteEingang`, drapeau `archiv`) — un rapport
    // range garde son Abteilung, sa recherche et son tri, et il perd son
    // filtre d ETAT (un archive n a plus d etat courant : `berichtStatus` rend
    // « archiviert »). Le banc se RESSERRE sur la nouvelle autorite.
    expect(tab).toMatch(/berichteEingang\(ko\.berichte, \{ \.\.\.f, status: "", archiv: true \}\)/);
    expect(tab).toMatch(/const \[archivOffen, setArchivOffen\] = useState\(false\);/);
    const bloc = tab.slice(tab.indexOf('{tt("ARCHIV")}'));
    expect(bloc).toMatch(/\{tt\("ARCHIV"\)\} \(\{archiv\.length\}\)/);
    expect(bloc).toMatch(/archivOffen && <div className="sec-b">/);
    expect(bloc).toMatch(/lesen\(b\); \}\}>📖/);
    expect(bloc).toMatch(/wiederherstellen\(b\); \}\}>↩ \{tt\("Wiederherstellen"\)\}/);
    // Le motif est OBLIGATOIRE, et la reponse de `frage` avec `eingabe` est
    // `{ ok, text }` — jamais la chaine nue (sinon un motif vide passerait).
    const porte = tab.slice(tab.indexOf("const wiederherstellen ="));
    expect(porte).toMatch(/eingabe: \{ label: tt\("Grund"\), pflicht: true/);
    expect(porte).toMatch(/if \(!a \|\| !a\.ok \|\| !String\(a\.text \|\| ""\)\.trim\(\)\) return;/);
    expect(porte).toMatch(/ko\.berichtWiederherstellen\(\{ id: b\.id, grund: a\.text, akteur: wer, rolle: akteur \}\)/);   // 27.10.2026 : idem
  });
});
