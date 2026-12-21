// ============================================================
//  BANC — LES RÈGLES DE PROPRIETAIRE DU 04.09.2026 DANS LE FUHRPARK
//
//  Trois ordres, un seul écran de parc :
//    (1) 13 h 30 — « avant d'effacer quelque chose, on doit pouvoir demander
//        à la personne si elle est sûre ; avant un acte très important, on
//        doit demander ET dire que c'est irréversible. »
//    (2) 13 h 30 — « vérifier toutes les tuiles : si c'est cliquable,
//        ouvrable, etc. »
//    (3) 14 h 10 — « tous les champs de texte disproportionnés doivent être
//        corrigés. »
//
//  CE QUE CE BANC GARDE (relevés de l'audit du 04.09) :
//    A1-35  `periodeEntfernen` effaçait SANS RIEN DEMANDER qui conduisait
//           quel véhicule et quand — dans le fichier même où supprimer un
//           véhicule exige de taper « LÖSCHEN ».
//    A2-17  la suppression d'un Fahrzeug disait la cascade, jamais qu'aucune
//           corbeille ne la rattrape (§0.3 de l'audit).
//    A2-14/15/16/30 quatre suppressions à `titel` seul : Ereignis (qui porte
//           un coût), contrat d'assurance, position de Kfz-Kosten, document
//           du Fahrzeugpostfach.
//    C-8/C-9 les tuiles « TÜV FÄLLIG » et « WARTUNGEN & TÜV-EREIGNISSE »
//           nommaient un problème et ne s'ouvraient sur rien.
//    Champs  FahrzeugProtokollSheet (constat signé sur une ligne d'input) et
//           l'estimation de coût d'une panne (110 px réinventés, sans label).
//
//  POURQUOI PAR LECTURE DU CODE. `FuhrparkBereich` monte `useFuhrpark()` et
//  une douzaine de hooks : un rendu react-dom/server exigerait tout le dépôt.
//  Ce que ce banc doit prouver est textuel — la question est-elle posée AVANT
//  l'acte, la tuile porte-t-elle son `onClick`, le champ sa classe — et se lit
//  donc dans la source, comme le font déjà n°145, n°261 et n°317.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const RACINE = path.resolve(process.cwd(), "src/modules/fuhrpark/components");
const BEREICH = fs.readFileSync(path.join(RACINE, "FuhrparkBereich.jsx"), "utf8");
const PROTOKOLL = fs.readFileSync(path.join(RACINE, "FahrzeugProtokollSheet.jsx"), "utf8");

/** Le corps d'une fonction, de sa signature à la porte qu'elle appelle. */
function entre(src, debut, fin) {
  const i = src.indexOf(debut);
  const j = src.indexOf(fin, i);
  expect(i, `introuvable : ${debut}`).toBeGreaterThan(-1);
  expect(j, `introuvable après : ${fin}`).toBeGreaterThan(i);
  return src.slice(i, j);
}

const IRREVERSIBLE = /unwiderruflich|kann nicht rückgängig gemacht werden|endgültig/i;

describe("règle 1 · le Fuhrpark demande avant d'effacer, et dit ce qui ne revient pas", () => {
  it("① A1-35 — supprimer une période de conduite passe par la question", () => {
    const bloc = entre(BEREICH, "const periodeEntfernen = async (z) => {", "await periodeLoeschen(");
    expect(bloc, "la boîte est demandée AVANT la porte").toContain("await frage({");
    expect(bloc).toContain('titel: tt("Zuordnung endgültig löschen?")');
    // Elle NOMME l'objet : la plaque, le conducteur, la période.
    expect(bloc).toContain("f.kennzeichen");
    expect(bloc).toContain("werFuhr");
    expect(bloc).toContain("wann");
    expect(bloc, "l'irréversible est dit").toMatch(IRREVERSIBLE);
    expect(bloc, "gefahr explicite").toContain("gefahr: true");
    expect(bloc, "n°145 : le bouton nomme sa tâche").toContain('okLabel: tt("Ja, Zuordnung löschen")');
    // Et rien ne part si la réponse est non. 24.09.2026 (3425afa1) : la boîte
    // demande AUSSI le motif que la porte exige depuis le 17.09 — frage rend
    // alors `{ ok, text }`, plus un booléen. La garde se durcit, elle ne tombe
    // pas : motif obligatoire ET retour sur un non.
    expect(bloc, "le motif est demandé et obligatoire").toContain('eingabe: { label: tt("Grund (Pflicht)"), pflicht: true }');
    expect(bloc, "rien ne part si la réponse est non").toContain("if (!a || !a.ok) return;");
  });

  it("② A2-17 — le véhicule dit enfin qu'aucune corbeille ne le rattrape", () => {
    const bloc = entre(BEREICH, "const loeschen=async(f)=>{", "await fp.loeschen(");
    // 05.09.2026, S46 (mesuré à l'écran) — cette clause EXIGEAIT la phrase
    // générique « Zuordnungen, Ereignisse, Kosten und Versicherungen … », qui
    // ne porte aucun chiffre : celui qui décide ne savait pas s'il perdait un
    // papier ou quarante. L'exigence n'est pas retirée, elle est RESSERRÉE :
    // la cascade reste nommée, et désormais elle est CHIFFRÉE, lue de la même
    // source que la cascade réelle. Le décompte lui-même est mesuré par
    // agenten-szenario-s46-das-auto-geht-die-leiter-bleibt.test.js.
    expect(bloc, "la cascade reste nommée, et chiffrée")
      .toContain("fahrzeugKaskadeText(umfang, tt)");
    expect(bloc, "le décompte est LU de l'état, pas récité de mémoire")
      .toContain("fahrzeugKaskadeUmfang(fp, f.id)");
    expect(bloc, "audit §0.3 : `fp.loeschen` n'a AUCUNE corbeille").toMatch(IRREVERSIBLE);
    expect(bloc, "le mot à taper reste").toContain('wort:tt("LÖSCHEN")');
    expect(bloc).toContain('okLabel:tt("Ja, Fahrzeug löschen")');
  });

  it("③ A2-14 — l'Ereignis nomme son coût avant de disparaître", () => {
    const bloc = entre(BEREICH, "const loeschen = async (e) => {", "await fp.ereignisLoeschen(");
    expect(bloc).toContain("await frage({");
    expect(bloc, "le montant est écrit dans la boîte").toContain("euro(kosten)");
    expect(bloc).toMatch(IRREVERSIBLE);
    expect(bloc).toContain('okLabel: tt("Ja, Ereignis entfernen")');
    // Le bouton passe l'ÉVÉNEMENT, pas son seul id : sans lui, rien à nommer.
    expect(BEREICH).toContain("onClick={() => loeschen(e)}>{fz4I(\"🗑\", { allein: true })}</button>");   // M12 lot 4 (05.12, GO M3) : le texte vit sous fuhrpark:emoji_lot4_1205 (AUS = hier au caractère près)
  });

  it("④ A2-15 / A2-16 — l'assurance et la position de coût nomment leur argent", () => {
    const vers = entre(BEREICH, "const loeschen=async(v)=>{", "await fp.versicherungLoeschen(");
    expect(vers).toContain("await frage({");
    expect(vers).toContain("euro(summeV)");
    expect(vers).toMatch(IRREVERSIBLE);
    expect(vers).toContain('okLabel:tt("Ja, Vertrag löschen")');
    expect(BEREICH, "le bouton passe le contrat entier").toContain("onClick={()=>loeschen(v)}>{fz4I(\"🗑\", { allein: true })}</button>");   // M12 lot 4 (05.12, GO M3) : le texte vit sous fuhrpark:emoji_lot4_1205 (AUS = hier au caractère près)

    const kfz = entre(BEREICH, "const loeschen = async (p) => {", "await fp.kfzKostenLoeschen(");
    expect(kfz).toContain("await frage({");
    expect(kfz).toContain("euro(Number(p.betrag) || 0)");
    expect(kfz).toMatch(IRREVERSIBLE);
    expect(kfz).toContain('okLabel: tt("Ja, Kostenposition entfernen")');
    expect(BEREICH).toContain("onClick={() => loeschen(p)}>{fz4I(\"🗑\", { allein: true })}</button>");   // M12 lot 4 (05.12, GO M3) : le texte vit sous fuhrpark:emoji_lot4_1205 (AUS = hier au caractère près)
  });

  it("⑤ A2-30 — le document du Fahrzeugpostfach dit ce qu'on perd", () => {
    const bloc = entre(BEREICH, "const loeschen = async (d) => {", "await fp.fahrzeugDokumentLoeschen(");
    expect(bloc).toContain("await frage({");
    expect(bloc, "le document est nommé").toContain("d.titel || d.dateiName");
    expect(bloc).toMatch(IRREVERSIBLE);
    expect(bloc).toContain('okLabel: tt("Ja, Dokument entfernen")');
  });
});

describe("règle 2 · les tuiles du TÜV et des entretiens s'ouvrent", () => {
  it("⑥ C-8 — la tuile « TÜV FÄLLIG » est cliquable, au clavier aussi", () => {
    const bloc = entre(BEREICH, "{faellig.map(({ fahrzeug: f, tuev }) => (", "</section>");
    expect(bloc).toContain('className={"kf-item klickbar " + tuev.farbe}');
    expect(bloc).toContain('role="button"');
    expect(bloc).toContain("tabIndex={0}");
    expect(bloc).toContain("onClick={() => fahrzeugLesen(f, tuev)}");
    expect(bloc, "Enter/Espace ouvrent aussi").toContain("onKeyDown={tasteOeffnen(");
  });

  it("⑦ C-9 — la tuile d'un Ereignis Wartung/TÜV s'ouvre de la même main", () => {
    const bloc = entre(BEREICH, "{wartungen.map((e) => {", "</section>");
    expect(bloc).toContain('className={"kf-item klickbar"');
    expect(bloc).toContain('role="button"');
    expect(bloc).toContain("onClick={() => ereignisLesen(e)}");
    expect(bloc).toContain("onKeyDown={tasteOeffnen(");
  });

  it("⑧ les deux boîtes de LECTURE ne se peignent pas en rouge et se referment", () => {
    for (const nom of ["const fahrzeugLesen = (f, tuev) => frage({", "const ereignisLesen = (e) => frage({"]) {
      const bloc = entre(BEREICH, nom, "});");
      // §0.1 de l'audit : `gefahr` absent vaut TRUE — une lecture doit le dire.
      expect(bloc, `${nom} — lecture, pas suppression`).toContain("gefahr: false");
      expect(bloc).toContain('okLabel: tt("Schließen")');
      expect(bloc, "elle nomme l'écran où l'objet se corrige").toMatch(/Menü/);
    }
  });

  it("⑨ Enter et Espace, et rien d'autre, ouvrent la tuile", () => {
    const bloc = entre(BEREICH, "const tasteOeffnen = (fn) => (ev) => {", "};");
    expect(bloc).toContain('if (ev.key !== "Enter" && ev.key !== " ") return;');
    expect(bloc, "sans quoi la page saute d'un cran à l'espace").toContain("ev.preventDefault()");
  });
});

describe("règle 3 · les champs du parc sont à la mesure de ce qu'on y écrit", () => {
  it("⑩ le constat signé du protocole tient sur trois lignes, pas sur une", () => {
    expect(PROTOKOLL, "Zustand des Fahrzeugs")
      .toMatch(/Zustand des Fahrzeugs \(wird zugestimmt\)[\s\S]{0,120}<textarea className="inp ta" rows=\{3\}/);
    expect(PROTOKOLL, "Mängel / vorhandene Schäden")
      .toMatch(/Mängel \/ vorhandene Schäden[\s\S]{0,120}<textarea className="inp ta" rows=\{3\}/);
    expect(PROTOKOLL, "les conditions se LISENT avant d'être cochées")
      .toMatch(/Schriftliche Bedingungen[\s\S]{0,120}<textarea className="inp ta" rows=\{4\}/);
    expect(PROTOKOLL, "plus une seule textarea nue dans ce sheet")
      .not.toMatch(/<textarea className="inp" /);
  });

  it("⑪ l'estimation de coût d'une panne porte son nom et une largeur de la maison", () => {
    const bloc = entre(BEREICH, 'placeholder={tt("Kosten €")}', "Kosten schätzen");
    // AUD-D10-301 (04.11.2026) : le champ est un ZahlFeld (la virgule ne tombe plus) — même étiquette, même largeur.
    expect(BEREICH).toMatch(/<label className="lbl">\{tt\("Kosten €"\)\}\s*\n\s*<ZahlFeld className="inp w-betrag"/);
    expect(bloc, "plus de largeur en px réinventée").not.toMatch(/width: 110/);
  });
});
