// ============================================================
//  05.09.2026 (22 h) · KONF2 · S08 — « DER MANN OHNE SATZ UND DER
//  FUNKTIONSZUSATZ ». Seconde reparation, apres le ROUGE de confirmation.
//
//  CE QUE LE MESUREUR A RENDU (S08.confirm.json, KONF2) — trois rot[], tous
//  bloques sur la MEME precondition de sol :
//    rot① « Piotr Kowal apparait comme ligne rouge nominative Null-Euro-
//          Schicht du Pruefassistent » — tuile a 0, 7 mois balayes, aucun
//          Einsatz de Piotr.
//    rot② « Marek Nowak porte Grundlohn 15,00 + Funktionszusatz eigen 1,50 »
//          — champ Std. lu VIDE, les 14 title sont les libelles bruts.
//    rot③ la ligne depliee de Lohn-Monat — aucune ligne lue.
//
//  LA PREMIERE REPARATION (S08.fix.json, 20 h) A FERME L'ECRAN : la
//  composition geerbt/eigen a ete portee dans la vue legacy comme dans le
//  module, et le title des Stundenlöhne dit desormais ses trois etats. Ce
//  banc-ci ferme LA PORTE, et deux divergences que la premiere passe n'a pas
//  vues sur la ligne meme que le tableau d'impact de S08 fait lire.
//
//  ① LA PORTE MENAIT A L'ECRAN, PAS A L'HOMME.
//     La ligne rouge « Null-Euro-Schicht · Piotr Kowal · Kein Stundensatz
//     hinterlegt » est cliquable depuis le 05.09, et son commentaire promet
//     qu'elle « mene la ou il se repare (les Stundenlöhne) ». Elle y menait —
//     et deposait le Lohnbuero devant SOIXANTE-SIX lignes sans dire laquelle.
//     `onZiel({view:"loehne"})` ne portait pas le nom alors qu'il l'avait
//     sous la main (`z.name`), et `oeffneZiel` (App.jsx) n'avait de deep-link
//     que pour `plan` (bi), `ln` (lnKey) et `msgs` (konvId). C'est le geste
//     09:10 du scenario : « ouvre la fiche de Piotr et saisit 15,00 €/h ».
//
//  ② LE JETON JUMEAU AVAIT GARDE L'ENCRE CLAIRE.
//     La sonde `a9-r01-lohn-monat-themen` (04.09) a nomme « 1× OHNE SATZ » a
//     3,74:1. La correction (AMBER_LESBAR) n'a ete portee que dans
//     LohnBereich.jsx l.887. Le jeton JUMEAU de la vue legacy — sur la ligne
//     Marek/Piotr que le tableau d'impact fait lire — etait reste dessous.
//
//  ③ DEUX LIGNES DE DICTIONNAIRE POUR UNE SEULE PHRASE.
//     Le jeton legacy lisait la cle COMPOSEE « × ohne Satz », le module les
//     deux cles « × » + « ohne Satz » : une traduction corrigee d'un cote ne
//     bougeait pas de l'autre. Aucune chaine neuve n'entre — les deux cles
//     sont deja dans les six langues.
//     (Le SENS y est faux dans les CINQ langues non allemandes : « Satz » y
//     est rendu « phrase / sentence / cümle / wyrok / sentinta » au lieu du
//     TAUX horaire. C'est une dette d'i18n.auto.js, fichier qui ne s'ecrit
//     pas depuis un correcteur : elle est nommee en i18n_manquant.)
//
//  Ce banc LIT LA SOURCE (comme les bancs KONF2 voisins) : le defaut vivait
//  dans le cablage entre quatre fichiers, pas dans une fonction pure.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { AMBER_LESBAR, FOND_JETON } from "../farben.js";

// Meme idiome que le banc konf2 voisin : chemin relatif a la racine du depot,
// sans `process` (que la regle `no-undef` du depot refuse dans un banc).
// 13.09.2026 — UN TEST QUI LIT DU CODE NE DOIT PAS DEPENDRE DU STYLE DE FIN
// DE LIGNE DU DISQUE. Ce fichier compare des extraits de source contenant un
// saut de ligne ecrit « \n » dans l'attente. Or src/legacy/App.jsx est sur ce
// poste en CRLF de bout en bout (15 258 CRLF, zero LF seul, mesure du 13.09) :
// la chaine attendue etait introuvable alors que le code recherche etait bien
// la, intact, a la ligne 13169. Le rouge accusait une porte d'avoir disparu
// quand seul l'octet \r s'etait invite. On normalise a la LECTURE — c'est le
// test qui doit s'adapter au disque, jamais 15 000 lignes de code qui doivent
// changer de forme pour qu'un test retombe vert.
const lies = (p) => readFileSync(p, "utf8").replace(/\r\n/g, "\n");
const APP = lies("src/legacy/App.jsx");
const PANEL = lies("src/modules/lohn/components/PruefassistentPanel.jsx");
const BEREICH = lies("src/modules/lohn/components/LohnBereich.jsx");

describe("S08 · KONF2 ① — la porte du Prüfassistent nomme l'homme", () => {
  it("la ligne Null-Euro-Schicht envoie le NOM avec la destination", () => {
    // Avant : `onZiel({ view: "loehne" })` — l'ecran, pas l'homme.
    expect(PANEL).toContain('onZiel({ view: "loehne", name: z.name })');
    expect(PANEL).not.toContain('onZiel({ view: "loehne" })');
  });

  it("le nom vient de la REGLE, jamais devine par l'ecran d'arrivee", () => {
    // `z` est l'entree de `nullEuro`, construite sur `res.rows[].ohneSatz` —
    // donc le nom AFFICHE de la ligne de paie (n°377), celui que la
    // recherche des Stundenlöhne compare.
    expect(PANEL).toMatch(/nullEuro\s*=\s*useMemo/);
    expect(PANEL).toContain("name: clean(r.name)");
  });

  it("les TROIS regles qui menent aux Stundenlöhne nomment leur homme", () => {
    const regles = lies("src/modules/lohn/pruefassistent.js");
    // ⑨ dépassement du contrat · ⑩ fonction sans sa Zulage — mêmes portes,
    // même tableau de 66 lignes à l'arrivée.
    expect(regles).not.toContain('{ view: "loehne" }');
    expect(regles.match(/\{ view: "loehne", name: clean\(z\.name\) \}/g)).toHaveLength(2);
  });

  it("oeffneZiel pose le deep-link `loehne` a cote de plan / ln / msgs", () => {
    expect(APP).toContain('if(z.view==="loehne"&&z.name)setSatzZiel({name:z.name,t:Date.now()});');
    // les trois deep-links deja poses restent : on ajoute, on ne remplace pas
    expect(APP).toContain('if(z.view==="plan"&&z.bi!=null)setPlanZiel(');
    expect(APP).toContain('if(z.view==="ln"&&z.lnKey)setLnZiel(');
    expect(APP).toContain('if(z.view==="msgs"&&z.konvId)setChatZiel(');
  });

  it("le refus de vue reste le SEUL juge : le deep-link vient apres `go`", () => {
    const i = APP.indexOf("const oeffneZiel=(z)=>{");
    const j = APP.indexOf('if(z.view==="loehne"&&z.name)setSatzZiel', i);
    const garde = APP.indexOf("if(z.view&&!go(z.view))return;", i);
    expect(i).toBeGreaterThan(-1);
    expect(garde).toBeGreaterThan(i);
    expect(j).toBeGreaterThan(garde); // la garde de droits passe AVANT
  });

  it("l'etat traverse la vue jusqu'a la table, et rejoue au second clic", () => {
    expect(APP).toContain("const[satzZiel,setSatzZiel]=useState(null);");
    expect(APP).toContain('{view==="loehne"&&<LohnSaetzeView {...props} satzZiel={satzZiel}/>}');
    expect(APP).toContain("<LohnSaetze data={props.data} setStammdaten={props.setStammdaten} satzZiel={props.satzZiel}/>");
    expect(APP).toContain("function LohnSaetze({data,setStammdaten,satzZiel}){");
    // consomme par un effet horodate — un second clic sur le MEME nom rejoue
    expect(APP).toMatch(/useEffect\(\(\)=>\{if\(satzZiel&&satzZiel\.name\)setQ\(satzZiel\.name\);\s*\},\[satzZiel&&satzZiel\.t\]\);/);
  });

  it("l'arrivee reutilise la recherche du Bloc 11 — pas un second filtre", () => {
    // `q` est la seule porte de filtrage de la table : la prefiltration est
    // donc VISIBLE dans le champ et l'operateur peut l'effacer.
    expect(APP).toContain('<input className="inp search" value={q}');
    expect(APP).toContain("sd.mitarbeiter.filter(m=>!q||m.name.toLowerCase().includes(q.toLowerCase()))");
  });
});

describe("S08 · KONF2 ② — une encre, deux ecrans", () => {
  const jetonLegacy = /<span className="wchip amber" style=\{\{marginLeft:8,color:AMBER_LESBAR\}\}>\{v\.noRate\}/;

  it("le jeton « ohne Satz » de la vue legacy porte l'ambre lisible", () => {
    expect(APP).toMatch(jetonLegacy);
    expect(APP).toContain('import { AMBER_LESBAR } from "../modules/lohn/farben.js";');
  });

  it("son jumeau du module la portait deja — meme constante, pas une copie", () => {
    expect(BEREICH).toContain('className="wchip amber" style={{ marginLeft: 8, color: AMBER_LESBAR }}');
    expect(BEREICH).toContain("{A.ohneSatz}");
  });

  it("l'ambre lisible franchit 4,5:1 sur les DEUX fonds ou la sonde a lu", () => {
    // Les couleurs viennent des constantes exportees, jamais recopiees ici.
    const kanal = (h) => {
      const v = parseInt(h, 16) / 255;
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    };
    const lum = (hex) => {
      const s = hex.replace("#", "");
      return 0.2126 * kanal(s.slice(0, 2)) + 0.7152 * kanal(s.slice(2, 4)) + 0.0722 * kanal(s.slice(4, 6));
    };
    const kontrast = (a, b) => {
      const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
      return (x + 0.05) / (y + 0.05);
    };
    expect(kontrast(AMBER_LESBAR, FOND_JETON.amberSoft)).toBeGreaterThanOrEqual(4.5);
    expect(kontrast(AMBER_LESBAR, FOND_JETON.lineSoft)).toBeGreaterThanOrEqual(4.5);
    // et l'ancienne encre du jeton, elle, ne les franchissait pas
    expect(kontrast("#B06A22", FOND_JETON.amberSoft)).toBeLessThan(4.5);
  });
});

describe("S08 · KONF2 ③ — une seule ligne de dictionnaire pour une phrase", () => {
  it("les deux ecrans composent le jeton avec les MEMES deux cles", () => {
    expect(APP).toContain('{v.noRate}{tt("×")} {tt("ohne Satz")}');
    expect(BEREICH).toContain('{A.ohneSatz}{tt("×")} {tt("ohne Satz")}');
    // la cle composee n'est plus lue par aucun ecran
    expect(APP).not.toContain('tt("× ohne Satz")');
    expect(BEREICH).not.toContain('tt("× ohne Satz")');
  });

  it("aucune chaine neuve n'entre : les deux cles sont deja aux six langues", () => {
    const dict = lies("src/i18n.auto.js");
    for (const langue of ['"fr"', '"en"', '"tr"', '"pl"', '"ro"']) {
      expect(dict).toContain(langue + ": {");
    }
    // cinq langues, une entree chacune (l'allemand est la source)
    expect(dict.match(/^ {4}"ohne Satz":/gm)).toHaveLength(5);
    expect(dict.match(/^ {4}"×":/gm)).toHaveLength(5);
  });

  it("la cellule « pas de taux » dit le MEME mot sur les deux ecrans", () => {
    // rot② et rot③ se lisent l'un a cote de l'autre : un seul vocabulaire.
    expect(APP).toContain('{r.L.rate?euro(r.L.grund):tt("kein Satz")}');
    expect(BEREICH).toContain('{r.L.rate ? eur(r.L.grund) : tt("kein Satz")}');
  });
});

describe("S08 · KONF2 ⑤ — un champ d'argent n'est plus offert a qui ne peut pas le sauver", () => {
  // Le geste 09:10 du scenario : « Anja Weber ouvre Datencenter > Stammdaten
  // et saisit 15,00 €/h ». Le tableau des Stundenlöhne vit AUSSI dans les
  // Stammdaten, et `verwaltung` a `stamm` sans avoir `loehne` : il pouvait y
  // taper un taux que `stammdatenSchreiben` jetait en silence.
  it("le tableau des Stundenlöhne des Stammdaten est garde par la vue `loehne`", () => {
    expect(APP).toContain('{ansichtenVon(drole).includes("loehne")\n      ? <LohnSaetze data={data} setStammdaten={setStammdaten}/>');
    // et il n'existe plus de montage NU dans les Stammdaten
    expect(APP.match(/<LohnSaetze data=\{data\} setStammdaten=\{setStammdaten\}\/>/g)).toHaveLength(1);
  });

  it("le refus est NOMME, avec le profil, et sans chaine neuve", () => {
    expect(APP).toContain('{tt("Diese Ansicht ist für dein Profil nicht freigegeben")} ({tt(DROLE_LABEL[drole]||drole)})');
    const dict = lies("src/i18n.auto.js");
    // la phrase est celle de `go()` — deja dans les cinq langues
    expect(dict.match(/"Diese Ansicht ist für dein Profil nicht freigegeben":/g)).toHaveLength(5);
  });

  it("le garde lit LA MEME regle que la serrure, sans imiter la porte du reseau", () => {
    const serrure = lies("src/lib/lohnsaetze.js");
    // `darfLohnsaetze` EST `ansichtenVon(drole).includes("loehne")`
    expect(serrure).toContain('return ansichtenVon(drole).includes("loehne");');
    expect(serrure).toContain("if (darfLohnsaetze(drole)) {");
    // etalon n°155 : le client n'imite pas la serrure sur le chemin de LECTURE
    expect(APP).toContain("await stammdatenLesen()");
    expect(APP).not.toMatch(/darfLohnsaetze[\s\S]{0,200}stammdatenLesen/);
  });

  it("seul `verwaltung` perd le tableau — les trois porteurs le gardent", () => {
    const roles = lies("src/lib/roles.js");
    const vues = (profil) => {
      const m = new RegExp("^\\s*" + profil + ":\\[([^\\]]*)\\]", "m").exec(roles);
      return m ? m[1] : "";
    };
    // les profils qui atteignent l'ecran Stammdaten : master, chefin, verwaltung
    for (const p of ["master", "chefin"]) {
      expect(vues(p), p).toContain('"stamm"');
      expect(vues(p), p).toContain('"loehne"');
    }
    expect(vues("verwaltung")).toContain('"stamm"');
    expect(vues("verwaltung")).not.toContain('"loehne"');
    // `lohn` regle les taux par son propre ecran et n'a pas les Stammdaten
    expect(vues("lohn")).toContain('"loehne"');
    expect(vues("lohn")).not.toContain('"stamm"');
  });
});

describe("S08 · KONF2 ④ — ce que la premiere passe a pose reste pose", () => {
  it("la composition geerbt/eigen tient dans les DEUX vues", () => {
    expect(APP).toContain("const h=satzHerkunft(sd,id,r.funktion,r.date);");
    expect(BEREICH).toContain("const h = satzHerkunft(sd || {}, A.maId, r.funktion);");
    for (const src of [APP, BEREICH]) {
      expect(src).toContain('tt("geerbt")');
      expect(src).toContain('tt("fest")');
      expect(src).toMatch(/h\.zusatzQuelle === "eigen" \? "eigen" : "Ausgangswert"|h\.zusatzQuelle==="eigen"\?"eigen":"Ausgangswert"/);
      expect(src).toMatch(/h\.art\s*===\s*"kein_satz"\)?\s*return null|h\.art === "kein_satz"\) return null/);
    }
  });

  it("le title des Stundenlöhne garde ses trois etats", () => {
    expect(APP).toContain('const h=satzHerkunft(sd,m.id,f);');
    expect(APP).toContain('const titel=h.art==="kein_satz"?f');
    expect(APP).toContain('`${eurKurz(h.satz)} €/h · ${tt("fest")}`');
  });

  it("le panneau n'a toujours AUCUNE sortie anticipee : la tuile reste a 0", () => {
    expect(PANEL).toContain("const bereit = blocker.gesamt === 0;");
    expect(PANEL).toContain("{blocker.ohneSatz}");
    expect(PANEL).toContain('{tt("Null-Euro-Schicht")}');
    const i = PANEL.indexOf("const bereit = blocker.gesamt === 0;");
    const j = PANEL.indexOf("return (", i);
    const garde = PANEL.indexOf("!anomalien.length && !nullEuro.length");
    expect(j).toBeGreaterThan(i);
    expect(garde).toBeGreaterThan(j); // la garde vit DANS le rendu, pas avant
  });
});
