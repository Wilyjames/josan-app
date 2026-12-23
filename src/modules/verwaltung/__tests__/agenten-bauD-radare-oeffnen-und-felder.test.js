// ============================================================
//  04.09.2026 — BANC DE CONSTRUCTION (ronde des audits, territoire D).
//
//  RÈGLE (2) DE PROPRIETAIRE, 04.09.2026 13 h 30 : « vérifier toutes les tuiles de
//  toute l'app : si c'est cliquable, ouvrable, etc. »
//
//  CE QUI ÉTAIT MESURÉ (audit-bestaetigung-kacheln, C-13) : les deux radars du
//  DokumenteTab — « WER IST NICHT PLANBAR » et « LÄUFT DEMNÄCHST AB » —
//  affichaient le Mitarbeiter bloqué et le document qui expire sans aucun
//  geste, alors que la table ÜBERSICHT du MÊME écran, cent lignes plus bas,
//  ouvre l'Unterlagenkasten d'un `onClick={() => setMaId(ma.id)}`. Chantier de
//  recopie, pas de conception.
//
//  ET (audit-felder, territoire 4) : quatre largeurs en px réinventées pour un
//  nombre de 1 à 3 chiffres, un montant € calé à gauche, et deux « Notiz »
//  écrites en `<input>` d'une ligne là où toute la maison met une textarea.
//  ET (audit-textrahmen) : un nom de Baustelle tronqué sans `title`.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";

const src = fs.readFileSync(new URL("../components/VerwaltungBereich.jsx", import.meta.url), "utf8");

describe("C-13 · les deux radars ouvrent l'Unterlagenkasten", () => {
  it("① le geste est celui de la maison, écrit une seule fois (`klickbar`)", () => {
    // role=button + tabIndex + Enter/Espace : la porte existe aussi au clavier.
    expect(src).toContain('import { klickbar } from "../../koordination/logic.js"');
  });

  it("② radar « WER IST NICHT PLANBAR » : la ligne mène au dossier de la personne", () => {
    expect(src).toMatch(/className="kf-item rot klickbar" title=\{tt\("Unterlagenkasten öffnen"\)\}/);
    expect(src).toMatch(/klickbar\(\(\) => kastenOeffnen\(m\.id\)\)/);   // C2 23.12 : wählt die Person UND holt den Kasten ins Bild
    expect(src).toContain('const kastenOeffnen = useKastenZeigen(setMaId, suchPerson);');
  });

  it("③ radar « LÄUFT DEMNÄCHST AB » : la ligne mène au dossier du porteur", () => {
    expect(src).toMatch(/klickbar\(\(\) => kastenOeffnen\(d\.mitarbeiterId\)\)/);
  });

  it("④ une porte qui ne mène nulle part n'est pas posée (`maFehlt`)", () => {
    // n°218 : le Mitarbeiter peut avoir disparu — la ligne reste alors une
    // alerte à lire, pas un bouton qui ouvre un dossier vide.
    const i = src.indexOf("{baldAb.map((d) => (");
    const bloc = src.slice(i, src.indexOf("))}", i) + 3);
    expect(bloc).toContain("d.mitarbeiterId && !d.maFehlt");
    expect(bloc, "sans cible, aucune classe klickbar").toMatch(/\? " klickbar" : ""/);
  });

  it("⑤ le geste copié est bien celui de la table ÜBERSICHT — même destination", () => {
    expect(src, "le modèle d'origine ne doit pas avoir bougé")
      .toContain("onClick={() => setMaId(ma.id)}");
  });
});

describe("audit des champs · les largeurs nommées remplacent les px", () => {
  it("⑥ Anspruch / Genommen / Übertrag / Jahr : `inp cell w-menge`, plus de px", () => {
    for (const feld of ["entwurf.anspruch", "entwurf.genommen", "entwurf.uebertrag", "entwurf.jahr"]) {
      const i = src.indexOf(`value={${feld}}`);
      expect(i, `le champ ${feld} existe toujours`).toBeGreaterThan(0);
      const ligne = src.slice(src.lastIndexOf("<input", i), i);
      expect(ligne, `${feld} doit porter la largeur nommée`).toContain('className="inp cell w-menge"');
      expect(ligne, `${feld} ne doit plus poser de largeur en px`).not.toContain("style={{ width:");
    }
  });

  it("⑦ la Verpflegung € porte `inp w-betrag` (droite + tabulaires par R1)", () => {
    const i = src.indexOf("vpfSpeichern(b)");
    const bloc = src.slice(i - 700, i);
    expect(bloc).toContain('className="inp w-betrag"');
    expect(bloc, "plus de 100 px en dur pour un montant").not.toContain("style={{ width: 100 }}");
  });

  it("⑧ les deux « Notiz » sont des textareas de trois lignes", () => {
    const notizen = [...src.matchAll(/\{tt\("Notiz"\)\}\s*\n\s*<(\w+)[^>]*?value=\{form\.notiz/g)];
    expect(notizen.length, "les deux Notiz — document et formation — sont là").toBe(2);
    for (const m of notizen) expect(m[1], "une Notiz est une textarea").toBe("textarea");
    expect(src.match(/<textarea className="inp ta" rows=\{3\} value=\{form\.notiz/g).length).toBe(2);
  });
});

describe("audit des cadres · on tronque, donc on donne le texte entier", () => {
  it("⑨ le nom de Baustelle de la Verpflegung porte son `title`", () => {
    // 04.09.2026, ronde du formatage — L'EXIGENCE N'A PAS BOUGÉ, SON ÉCRITURE
    // SI. La troncature (flex/min-width/ellipsis/nowrap) était recopiée en
    // `style={{…}}` inline avec quatre mesures en px ; elle vit maintenant
    // dans `.kos-vpf-n` (styles.js), comme les douze autres troncatures de la
    // maison. Ce que ce banc garde, c'est le `title` — le texte entier au
    // survol — et le fait que le nom SOIT tronqué proprement, pas la façon
    // dont la troncature est écrite.
    expect(src).toContain('<b title={b} className="kos-vpf-n">{b}</b>');
  });
});
