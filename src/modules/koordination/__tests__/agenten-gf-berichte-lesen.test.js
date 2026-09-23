// ============================================================
//  04.09.2026 (13 h 25), session — CONSTAT DE WILFRID A L ECRAN :
//  « les Berichte des Abteilungen ne sont pas lisibles, il n y a pas de
//  bouton pour les lire ». GfCockpit > Berichte : la tuile « dernier rapport
//  par Abteilung » ne montrait que le titre, et aucune ligne de la liste ne
//  portait un bouton d ouverture — le texte d un rapport n avait pas de
//  porte de lecture. Desormais : « 📖 Lesen » sur la tuile ET sur la ligne,
//  qui ouvre le rapport entier dans la boite de la maison (frage), en lecture
//  seule, avec un okLabel qui nomme l acte (n145).
//
//  04.09.2026 (13 h 30) — REGLE DE WILFRID : « avant d effacer quelque chose
//  on doit pouvoir lui demander s il est sur, et dire que c est irreversible ».
//  Le 🗑 de cette liste effacait au PREMIER clic. Quatrieme it() ci-dessous :
//  la question de la maison, en danger, passe avant `berichtLoeschen`.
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
  it("la boite de lecture existe : lesen(b) ouvre frage() avec le titre, l Abteilung, la date, le texte entier et un okLabel", () => {
    const tab = berichteTab();
    expect(SRC).toMatch(/import \{ frage \} from "\.\.\/\.\.\/\.\.\/lib\/frage\.js";/);
    // 05.09.2026 (09 h 05) · ORDRE DE WILFRID — « “gelesen von <nom> le
    // <date>” trace, accuse visible chez l auteur ». OUVRIR, C EST LIRE : la
    // marque se pose AVANT la boite, donc `lesen` est passee `async`. Le banc
    // se RESSERRE : la MEME boite (titre, en-tete, texte entier, okLabel) et
    // EN PLUS la marque de lecture, posee une seule fois.
    expect(tab).toMatch(/const lesen = async \(b\) => \{/);
    expect(tab, "ouvrir un rapport ne le marque pas lu")
      .toMatch(/ko\.berichtGelesen\(\{ id: b\.id, akteur, rolle: drole \}\)/);
    expect(tab, "la marque de lecture se repose a chaque ouverture").toMatch(/!b\.gelesenAm/);
    expect(tab).toMatch(/titel: b\.titel \|\| tt\("Bericht"\)/);
    // 04.09.2026 (17 h 45) · DECISION DE WILFRID — « ca doit etre un rapport
    // soit journalier soit de la semaine ». Cette ligne disait « Abteilung ·
    // date » : sur un Wochenbericht elle n affichait que son LUNDI, sans un
    // mot pour dire que c etait une semaine. Elle passe donc par `kopf`, qui
    // nomme la PERIODE et le temps couvert (`berichtPeriode`, logic.js).
    expect(tab).toMatch(/text: kopf\(b\)/);
    expect(tab).toMatch(/const kopf = \(b\) => \{ const p = berichtPeriode\(b\); return `\$\{rolleLabel\(b\.abteilung\)\} · \$\{tt\(p\.label\)\} · \$\{p\.zeitraum\}`; \};/);
    expect(tab).toMatch(/details: lesenText\(b\)/);
    expect(tab).toMatch(/okLabel: tt\("Schließen"\)/);
    // Le texte ENTIER, jamais tronque — et les Kennzahlen, une ligne par cle,
    // parce qu un rapport peut n avoir QUE des chiffres.
    expect(tab).toMatch(/const lesenText = \(b\) => \{/);
    expect(tab).toMatch(/tt\("Dieser Bericht hat keinen Text — nur Kennzahlen\."\)/);
    expect(tab).toMatch(/Object\.entries\(b\.kennzahlen\)\.map/);
    expect(tab).not.toMatch(/\.slice\(0, ?\d+\)/);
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
  //  04.09.2026 (14 h 30) · WILFRID — « le Bericht doit etre ouvrable et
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
  //  04.09.2026 (14 h 32) · WILFRID — « le Bericht doit aussi etre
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
    expect(porte).toMatch(/ko\.berichtArchivieren\(\{ id: b\.id, rolle: akteur \}\)/);
    expect(porte).toMatch(/tt\("Bericht archiviert"\)/);
  });
  it("le bloc « Archiv » se replie, compte, et rend chaque archive LISIBLE et RESTAURABLE avec un motif", () => {
    const tab = berichteTab();
    // 05.09.2026 (09 h 05), ordre de Wilfrid : l archive se lit par la MEME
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
    expect(porte).toMatch(/ko\.berichtWiederherstellen\(\{ id: b\.id, grund: a\.text, rolle: akteur \}\)/);
  });
});
