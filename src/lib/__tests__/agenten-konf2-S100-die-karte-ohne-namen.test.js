// ============================================================
//  06.09.2026 · KONF2 · S100 — « LA CARTE QUI N'AVAIT PAS DE NOM ».
//
//  POURQUOI CE BANC EXISTE. La confirmation KONF2 de S100 (voie4) est
//  revenue ROUGE sur une seule de ses six lignes, `repariert[2]`, et le
//  motif n'est pas une valeur fausse : c'est un CONTROLE QUI NE POUVAIT
//  PAS ROUGIR. La sonde promettait de verifier « aucune cle technique
//  DANS LA CARTE » Datensicherung et lisait pour cela
//  `document.querySelector(".kf-item-z.dg-teil")`.
//
//  Or `dg-teil` n'est pas une identite. C'est une MARGE :
//  `styles.js` ne lui donne qu'un `margin-top`, et DiagnoseView la porte
//  six fois. Deux elements exactement portent le couple complet
//  `kf-item-z dg-teil` — le resume du plan d'auto-reparation (section
//  AUTOMATISCHE PRUEFUNGEN, tout en HAUT de la page) et la carte
//  Datensicherung (tout en BAS). `querySelector` est un singulier : il
//  rend le premier du DOM, donc le resume. Mesure du 06.09, a l'ecran :
//  `carteTexte` valait « 2 technisch reparierbar, 2 brauchen eine
//  Entscheidung » — le gabarit exact de `reparaturPlan().text`, jamais
//  « Letztes Vollbackup heruntergeladen ». Un texte qui compte deux
//  listes ne peut STRUCTURELLEMENT jamais contenir de cle de stockage :
//  le booleen valait donc `false` a jamais, sans avoir rien regarde.
//
//  CE QUE CE BANC TIENT.
//   ① LA COLLISION EST REELLE, pas une hypothese : le couple existe bien
//      au moins deux fois dans le meme fichier, et `.dg-teil` n'est
//      qu'une regle de marge.
//   ② LA PORTE PORTE DESORMAIS UN NOM : `data-testid="dg-sicherung"` sur
//      la carte, une seule fois, sur l'element qui porte « Letztes
//      Vollbackup heruntergeladen » ; et l'homonyme du haut porte le
//      sien, `dg-plan-text`, pour que la collision ne se rejoue plus en
//      silence.
//   ③ LE REPERE EST TESTE POUR DE VRAI, pas relu : `LIRE_SICHERUNG` est
//      appele sur un faux document dans l'ORDRE DU DOM (resume d'abord,
//      carte ensuite). On y reproduit d'abord le faux vert — le
//      `querySelector` nu rend bien le resume — puis on montre que le
//      repere rend la carte, avec le nom ET sans le nom (le build servi
//      cette nuit, compile a 01:50, est anterieur au nom).
//   ④ LE CONTROLE PEUT ENFIN ROUGIR : une carte qui nomme
//      `backup:werksreset:latest` rend `cleTechnique:true`. C'est la
//      seule preuve qui compte — l'ancien controle ne le pouvait pas.
//   ⑤ AUCUN VERT MUET : carte introuvable rend `trouve:false` et
//      `cleTechnique:null`, jamais « aucune cle technique ».
//   ⑥ LES DEUX SONDES DE S100 ONT LACHE LE SELECTEUR NU et passent par
//      le repere partage — celle de confirmation (voie4) qui portait le
//      faux vert, et celle qui joue (voie5), dont le controle balayait la
//      page ENTIERE : System-Health porte SystemLupe, un inspecteur de
//      stockage dont le metier est de nommer des cles, donc ce regex-la
//      criait au loup a chaque lauf. Faux vert d'un cote, fausse alarme
//      de l'autre : la meme cause, une portee jamais fixee.
//
//  LECTURE DU SOURCE — on ne cherche que des formes SANS AMBIGUITE
//  (l'attribut lui-meme, le libelle ancre). Aucun balayage de
//  commentaires : `/* … */` nu se confond avec les `*/` qui vivent dans
//  les chaines de ce depot (avertissement du banc S37).
// ============================================================
import { describe, it, expect } from "vitest";
import { bisElementende } from "../../__tests__/_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { readFileSync } from "node:fs";
import { parse as parseJsx } from "@babel/parser";
import { LIRE_SICHERUNG, CLE_TECHNIQUE, SICHERUNG_ANKER } from "../../../scripts/v10/schirm/proben/_s100-datensicherung-repere.mjs";

const lire = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");
const VUE = lire("../../modules/diagnose/components/DiagnoseView.jsx");
const STYLES = lire("../../styles.js");
const SONDE_KONF = lire("../../../scripts/v10/schirm/proben/s100-konf2-voie4.schirm.mjs");
const SONDE_JEU = lire("../../../scripts/v10/schirm/proben/s100-voie5-jouer.schirm.mjs");

const compte = (texte, motif) => (texte.match(motif) || []).length;

// Les sondes CITENT le defaut dans leur en-tete — c'est leur memoire, et il
// faut qu'elles le fassent. On n'efface donc que la forme SANS AMBIGUITE :
// la ligne dont le premier caractere non blanc est `//`. Aucun balayage de
// `/* … */`, qui se confond avec les `*/` vivant dans les chaines de ce
// depot (avertissement du banc S37).
const sansCommentaires = (source) => source.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");

// Un faux document dans l'ORDRE DU DOM : le resume du plan d'abord (il est
// rendu tout en haut de System-Health), la carte Datensicherung ensuite.
const RESUME_TEXTE = "2 technisch reparierbar, 2 brauchen eine Entscheidung";
const CARTE_TEXTE = "💾 Letztes Vollbackup heruntergeladen: 03:00 · ma-4@example.invalid · 114 Einträge · 8 Wochen";

function faussePage({ nom = true, carte = CARTE_TEXTE, carteDa = true } = {}) {
  const resume = { innerText: RESUME_TEXTE, testid: "dg-plan-text", classe: "kf-item-z dg-teil" };
  const sicherung = { innerText: carte, testid: nom ? "dg-sicherung" : null, classe: "kf-item-z dg-teil" };
  const elements = carteDa ? [resume, sicherung] : [resume];
  const parClasse = () => elements.filter((e) => e.classe.includes("kf-item-z") && e.classe.includes("dg-teil"));
  return {
    querySelector: (sel) => (sel === '[data-testid="dg-sicherung"]'
      ? elements.find((e) => e.testid === "dg-sicherung") || null
      : parClasse()[0] || null),
    querySelectorAll: () => parClasse(),
  };
}

describe("KONF2 S100 — la carte Datensicherung avait une marge, pas un nom", () => {
  it("① la collision est reelle : le couple `kf-item-z dg-teil` sert plusieurs fois, et `dg-teil` n'est qu'une marge", () => {
    expect(compte(VUE, /kf-item-z dg-teil/g)).toBeGreaterThanOrEqual(2);
    const regle = (STYLES.match(/\.dg-teil\{[^}]*\}/) || [])[0];
    expect(regle, "la regle .dg-teil doit exister dans styles.js").toBeTruthy();
    expect(regle).toMatch(/margin/);
  });

  it("② la carte porte son nom, une seule fois, sur l'element qui porte la ligne durable", () => {
    expect(compte(VUE, /data-testid="dg-sicherung"/g)).toBe(1);
    const i = VUE.indexOf('data-testid="dg-sicherung"');
    expect(bisElementende(VUE, i)).toContain("Letztes Vollbackup heruntergeladen");
  });

  it("② bis l'homonyme du haut porte le sien : la collision ne peut plus se rejouer en silence", () => {
    expect(compte(VUE, /data-testid="dg-plan-text"/g)).toBe(1);
    const i = VUE.indexOf('data-testid="dg-plan-text"');
    expect(bisElementende(VUE, i)).toContain("plan.text");
  });

  it("③ LE FAUX VERT, reproduit : le selecteur nu rend le resume du plan, jamais la carte", () => {
    const faux = faussePage().querySelector(".kf-item-z.dg-teil");
    expect(faux.innerText).toBe(RESUME_TEXTE);
    expect(faux.innerText).not.toContain("Letztes Vollbackup");
    // Et c'est bien ce que le controle d'origine calculait : un texte qui
    // ne peut jamais porter de cle, donc un `false` eternel.
    expect(CLE_TECHNIQUE.test(faux.innerText)).toBe(false);
  });

  it("③ bis le repere rend la CARTE — par le nom quand il est la", () => {
    const vu = LIRE_SICHERUNG(faussePage({ nom: true }));
    expect(vu.trouve).toBe(true);
    expect(vu.via).toBe("data-testid");
    expect(vu.texte).toContain("Letztes Vollbackup heruntergeladen");
    expect(vu.ancre).toBe(true);
    expect(vu.kandidaten).toBe(2);
  });

  it("③ ter le repere rend la CARTE sur le build servi cette nuit, qui est anterieur au nom", () => {
    const vu = LIRE_SICHERUNG(faussePage({ nom: false }));
    expect(vu.trouve).toBe(true);
    expect(vu.via).toBe("anker");
    expect(vu.texte).toContain("Letztes Vollbackup heruntergeladen");
    expect(vu.texte).not.toBe(RESUME_TEXTE);
  });

  it("③ quater la carte vide (« Noch keines ») reste la carte : c'est un etat, pas une absence", () => {
    const vu = LIRE_SICHERUNG(faussePage({ nom: false, carte: "💾 Letztes Vollbackup: Noch keines — die Kopie verlässt die App nur, wenn jemand sie herunterlädt." }));
    expect(vu.trouve).toBe(true);
    expect(vu.via).toBe("anker");
    expect(vu.cleTechnique).toBe(false);
  });

  it("④ LE CONTROLE PEUT ENFIN ROUGIR : une carte qui nomme une cle technique est vue", () => {
    const vu = LIRE_SICHERUNG(faussePage({ carte: "💾 Letztes Vollbackup heruntergeladen: backup:werksreset:latest" }));
    expect(vu.trouve).toBe(true);
    expect(vu.cleTechnique).toBe(true);
    // La meme carte, lue par l'ancien selecteur nu, serait restee verte :
    // il rendait le resume, pas elle.
    expect(CLE_TECHNIQUE.test(faussePage().querySelector(".kf-item-z.dg-teil").innerText)).toBe(false);
  });

  it("⑤ aucun vert muet : carte introuvable se DIT, et ne rend surtout pas « aucune cle technique »", () => {
    const vu = LIRE_SICHERUNG(faussePage({ nom: false, carteDa: false }));
    expect(vu.trouve).toBe(false);
    expect(vu.cleTechnique).toBeNull();
    expect(vu.texte).toBeNull();
    expect(vu.kandidaten).toBe(1);
  });

  it("⑤ bis les regex recopiees dans le corps serialise n'ont pas derive des constantes du module", () => {
    // `page.evaluate` serialise la fonction : elle ne peut citer aucune
    // constante du module, les deux regex y sont donc reecrites. Si l'une
    // des deux bouge sans l'autre, le repere ment en silence.
    const corps = LIRE_SICHERUNG.toString();
    expect(corps).toContain(CLE_TECHNIQUE.source);
    expect(corps).toContain(SICHERUNG_ANKER.source);
  });

  it("⑥ les deux sondes de S100 ont lache le selecteur nu et passent par le repere partage", () => {
    for (const [nom, source] of [["s100-konf2-voie4", SONDE_KONF], ["s100-voie5-jouer", SONDE_JEU]]) {
      expect(sansCommentaires(source), `${nom} : le selecteur nu doit avoir disparu du CODE (les en-tetes, elles, doivent continuer a le citer)`)
        .not.toMatch(/querySelector\(\s*["'`]\.kf-item-z\.dg-teil["'`]\s*\)/);
      expect(source, `${nom} : le repere partage doit etre importe`)
        .toMatch(/import\s*\{[^}]*LIRE_SICHERUNG[^}]*\}\s*from\s*["'`]\.\/_s100-datensicherung-repere\.mjs["'`]/);
      expect(source, `${nom} : le repere doit etre pousse dans la page`).toContain("LIRE_SICHERUNG.toString()");
    }
  });

  it("⑥ bis la sonde qui joue ne crie plus au loup sur SystemLupe : le verdict porte sur la carte, la page reste une information", () => {
    // Le regex whole-body demeure — mais sous un autre nom, et il ne
    // decide plus de rien : System-Health porte un inspecteur de stockage
    // dont le METIER est de nommer des cles.
    expect(SONDE_JEU).toMatch(/const\s+cleAilleurs\s*=/);
    expect(SONDE_JEU).toMatch(/const\s+cleTechnique\s*=\s*carte\.trouve\s*\?\s*carte\.cleTechnique\s*:\s*null/);
  });

  it("⑦ l'ecran tient debout : les deux noms poses vivent dans du JSX valide, et sur un ELEMENT", () => {
    // Un attribut mal pose casse la page entiere. Aucun banc n'importe ce
    // composant (son graphe est trop lourd) : on le fait donc PARSER. Et on
    // ne se contente pas du parse — on descend dans l'arbre verifier que les
    // deux noms sont bien des attributs JSX, pas du texte tombe dans une
    // chaine ou un commentaire.
    const arbre = parseJsx(VUE, { sourceType: "module", plugins: ["jsx"], errorRecovery: false });
    const noms = [];
    const marche = (n) => {
      if (!n || typeof n !== "object") return;
      if (Array.isArray(n)) { n.forEach(marche); return; }
      if (n.type === "JSXAttribute" && n.name && n.name.name === "data-testid"
        && n.value && n.value.type === "StringLiteral") noms.push(n.value.value);
      for (const k of Object.keys(n)) { if (k !== "loc" && k !== "leadingComments" && k !== "trailingComments") marche(n[k]); }
    };
    marche(arbre.program.body);
    expect(noms).toContain("dg-sicherung");
    expect(noms).toContain("dg-plan-text");
    expect(noms.filter((x) => x === "dg-sicherung")).toHaveLength(1);
  });

  it("⑥ ter la sonde de confirmation ne rend plus vert une carte qu'elle n'a pas trouvee", () => {
    expect(SONDE_KONF).toMatch(/const\s+ok0\s*=\s*apres\.carteTrouvee\s*===\s*true/);
    expect(SONDE_KONF).toMatch(/apres\.carteCleTechnique\s*===\s*false/);
  });
});
