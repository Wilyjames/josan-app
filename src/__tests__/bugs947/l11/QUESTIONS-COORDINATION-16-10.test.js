// ============================================================
//  BUGS-947 / L11 · LES DEUX QUESTIONS DE LA COORDINATION DU 16.10.2026,
//  MESUREES CHEZ MOI.
//
//  QUESTION 1 (lecon de L02). L02, en se relisant, a trouve une regression
//  qu'il avait lui-meme introduite : deux lignes d'oubli d'etat ajoutees
//  « PAR SYMETRIE » avec trois endroits voisins du meme fichier. Mesure : sur
//  un appareil partage, un compte SANS droit Disposition passait de REFUSE a
//  ADMIS EN SILENCE, parce que la porte venait justement d'ecrire l'etat que
//  l'oubli detruisait. SA LECON : LA SYMETRIE APPARENTE EST UN MAUVAIS GUIDE.
//
//  La question posee a tous les lots : « as-tu ajoute un oubli d'etat parce
//  qu'un endroit VOISIN le faisait ? Verifie que rien n'a ECRIT cet etat juste
//  avant ton oubli, et mesure le comportement avec et sans tes lignes. Ne
//  reponds pas de memoire : rejoue. »
//
//  CE QUE LE LOT L11 A REELLEMENT AJOUTE — trois lignes, pas dix-sept (le
//  comptage brut de 17 melangeait les `afterEach` des bancs et les
//  commentaires qui CITENT la forme fautive pour l'expliquer) :
//    ① `zuletzt.current = null` dans le `.catch` de KoordinationWaechter
//       (S140-8). Elle n'oublie QUE dans le chemin d'echec, et l'etat qu'elle
//       oublie est celui que la ligne d'au-dessus venait d'ecrire — elle le
//       defait expres. Le risque reel n'est donc pas la perte : c'est la
//       SONNERIE EN DOUBLE au tour suivant. Mesure ci-dessous.
//    ② et ③ `feld.value = ""` dans le `finally` des deux champs de fichier
//       (S142-6 cote Teamleiter, S194-3 cote TodoEcke — et ③ a bel et bien ete
//       ecrite PAR SYMETRIE avec ②, c'est exactement le geste que L02
//       incrimine). Mesure ci-dessous : ce que l'homme perdrait si l'oubli
//       etait de trop vit dans `f.dateien`, ecrit par `setF` AVANT, et
//       `feld.value` n'est jamais relu.
//
//  QUESTION 2 (de L08). L08 a trouve chez lui le seul identifiant a umlaut du
//  depot (« prüfen ») : invisible aux linters, dangereux parce que beaucoup de
//  bancs d'ici lisent le TEXTE des sources. Mesure : zero dans tout L11, par
//  un parcours qui connait les chaines, les commentaires, les regex et les
//  gabarits imbriques — et qui prouve d'abord qu'il sait voir le cas de L08.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import process from "node:process";
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { notificationsRepository, _resetDemo } from "../../../modules/notifications/repository.js";
import {
  aufgabeEskalationNotifikationen, aufgabeEskalationId,
  AUFGABE_ESKALATION_PRAEFIX, AUFGABE_ESKALATION_TYP,
} from "../../../modules/notifications/ereignisse.js";
import { aufgabePoseur, eskalationsFaelligeAufgaben } from "../../../modules/koordination/logic.js";

const lies = (...teile) => readFileSync(path.join(process.cwd(), "src", ...teile), "utf8");

// Le retrait des commentaires NE MANGE PAS LE CODE : seulement les blocs en
// debut de ligne et la forme JSX. (La forme globale `/\/\*[\s\S]*?\*\//g`
// avale tout a partir du `/*` d'un `accept="image/*"` — mesure du 16.10,
// 10 915 caracteres de TodoEcke.jsx ; voir le garde-fou de JOSAN-V2-F19-F21.)
const ohneKommentar = (t) => t
  .replace(/\{\s*\/\*[\s\S]*?\*\/\s*\}/g, "")
  .replace(/^[ \t]*\/\*[\s\S]*?\*\//gm, "")
  .replace(/^[ \t]*\/\/.*$/gm, "");

// ============================================================
//  QUESTION 1 ① — LE `zuletzt.current = null` DU WAECHTER
// ============================================================
const WAECHTER = ohneKommentar(
  lies("modules", "koordination", "components", "KoordinationWaechter.jsx"));

describe("BUGS-947 L11 · Q1① — l'oubli du Waechter n'oublie que dans l'echec", () => {
  it("le texte retire a garde son code (sinon tout ce qui suit mesure le vide)", () => {
    expect(WAECHTER.length, "le retrait des commentaires a mange le code")
      .toBeGreaterThan(1000);
    expect(WAECHTER).toContain("zuletzt.current = signatur;");
  });

  it("l'ecriture est AVANT, l'oubli est dans le `.catch`, et nulle part ailleurs", () => {
    const ecrit = WAECHTER.indexOf("zuletzt.current = signatur;");
    const oubli = WAECHTER.indexOf("zuletzt.current = null;");
    expect(ecrit, "l'ecriture de la signature a disparu").toBeGreaterThan(-1);
    expect(oubli, "l'oubli de la signature a disparu").toBeGreaterThan(ecrit);
    // Entre les deux : le `.catch(` qui ouvre le chemin d'echec.
    const entre = WAECHTER.slice(ecrit, oubli);
    expect(entre, "l'oubli n'est plus dans le chemin d'echec").toMatch(/\.catch\(/);
    // Et il n'y a QUE ces deux ecritures de `zuletzt.current` dans le fichier.
    expect((WAECHTER.match(/zuletzt\.current\s*=/g) || []).length,
      "une troisieme ecriture de la signature est apparue").toBe(2);
  });
});

// ------------------------------------------------------------
//  LE REJEU, POUR DE VRAI. L'oubli ① rend possible un SECOND envoi du meme
//  fait au tour suivant. Ce qui le rend sans danger ne vit pas dans le
//  Waechter mais dans la cloche : une reemission A L'IDENTIQUE n'ecrit pas,
//  garde l'age de l'avis, et ne laisse pas de seconde ligne de Verlauf.
//  C'est cela qu'on mesure — pas la memoire que j'en ai.
// ------------------------------------------------------------
// `quelle: "zugewiesen"` et `createdAt` : c'est a cela que
// `eskalationsFaelligeAufgaben` reconnait une tache DONNEE et datee. Une
// tache qu'on s'est donnee a soi-meme n'a pas de poseur, donc pas d'escalade.
const TODO_MUET = {
  id: "t-eskal-1", titel: "Bohrpfahl-Protokoll nachreichen",
  quelle: "zugewiesen", besitzerRolle: "einsatzleiter", gesetztVon: "lnb",
  deadline: "2026-10-10", status: "offen",
  createdAt: "2026-10-08T06:00:00.000Z",
};

describe("BUGS-947 L11 · Q1① — rejouer le meme fait ne sonne pas deux fois", () => {
  beforeEach(() => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    // `setDemo(false)` : en demonstration la facade route vers le backend
    // `demo`, qui a son propre magasin. Le Waechter, lui, parle a la facade.
    setDemo(false);
    if (_resetDemo) _resetDemo();
    setVerlaufAkteur({ name: "Proprietaire", rolle: "Administrator" });
  });
  afterEach(() => { setVerlaufAkteur(null); });

  /** Exactement ce que le Waechter calcule : la regle vit en koordination. */
  const notifsDuWaechter = () => aufgabeEskalationNotifikationen(
    eskalationsFaelligeAufgaben([TODO_MUET], new Date("2026-10-12T06:00:00.000Z"), 24),
    { poseurVon: aufgabePoseur, stunden: 24 });

  it("le fait muet produit bien une escalade (sinon la suite ne mesure rien)", () => {
    const notifs = notifsDuWaechter();
    expect(notifs.length, "aucune escalade : le cas de mesure s'est evapore")
      .toBeGreaterThan(0);
    expect(notifs.map((n) => n.id)).toContain(aufgabeEskalationId("t-eskal-1", "lnb", "einsatzleiter"));   // F1 (30.11) : le porteur dans l'id
    for (const n of notifs) expect(n.id.startsWith(AUFGABE_ESKALATION_PRAEFIX)).toBe(true);
  });

  it("le second tour, apres l'oubli de la signature, ne pose aucune cloche de plus", async () => {
    const notifs = notifsDuWaechter();
    await notificationsRepository.sendeAlle(notifs);
    const apres1 = await notificationsRepository.meldungenVomTyp([AUFGABE_ESKALATION_TYP]);
    expect(apres1.length, "le premier envoi n'a rien pose").toBe(notifs.length);
    const daten1 = apres1.map((n) => n.created_at).sort();

    // Le tour suivant : la signature a ete oubliee (echec de `raeumeAuf`), le
    // Waechter renvoie donc le MEME lot.
    await notificationsRepository.sendeAlle(notifs);
    const apres2 = await notificationsRepository.meldungenVomTyp([AUFGABE_ESKALATION_TYP]);
    expect(apres2.length, "LE REJEU A SONNE DEUX FOIS").toBe(notifs.length);
    expect(apres2.map((n) => n.created_at).sort(),
      "le rejeu a rajeuni l'avis : l'homme le croira neuf").toEqual(daten1);
  });

  it("et il n'ecrit pas une seconde ligne de Verlauf pour le meme fait", async () => {
    const notifs = notifsDuWaechter();
    await notificationsRepository.sendeAlle(notifs);
    const lignes1 = (await verlaufListe()).filter(
      (l) => String(l.ref || "").length && String(l.aktion || "").startsWith("notification_"));
    await notificationsRepository.sendeAlle(notifs);
    const lignes2 = (await verlaufListe()).filter(
      (l) => String(l.ref || "").length && String(l.aktion || "").startsWith("notification_"));
    expect(lignes2.length, "le rejeu a trace une seconde fois le meme envoi")
      .toBe(lignes1.length);
  });

  it("mais une escalade dont le TEXTE a change passe, elle (l'oubli reste utile)", async () => {
    const notifs = notifsDuWaechter();
    await notificationsRepository.sendeAlle(notifs);
    const neuer = notifs.map((n) => ({ ...n, text: n.text + " Zweite Mahnung." }));
    await notificationsRepository.sendeAlle(neuer);
    const liste = await notificationsRepository.meldungenVomTyp([AUFGABE_ESKALATION_TYP]);
    expect(liste.length, "le remplacement a empile au lieu de remplacer").toBe(notifs.length);
    for (const n of liste) expect(n.text).toMatch(/Zweite Mahnung\./);
  });
});

// ============================================================
//  QUESTION 1 ② et ③ — LES DEUX `feld.value = ""` DES CHAMPS DE FICHIER
// ============================================================
describe("BUGS-947 L11 · Q1②③ — vider le champ de fichier n'oublie rien d'ecrit", () => {
  const CHAMPS = [
    ["koordination/TeamleiterBereich", ohneKommentar(
      lies("modules", "koordination", "components", "TeamleiterBereich.jsx"))],
    ["todo/TodoEcke", ohneKommentar(
      lies("modules", "todo", "components", "TodoEcke.jsx"))],
  ];

  for (const [nom, SRC] of CHAMPS) {
    it(`${nom} : le texte retire a garde son code`, () => {
      expect(SRC.length, "le retrait des commentaires a mange le code")
        .toBeGreaterThan(20000);
    });

    it(`${nom} : l'etat conserve est ecrit par setF AVANT, et le champ vide APRES`, () => {
      const setF = SRC.indexOf("setF((x) => ({ ...x, dateien:");
      const vide = SRC.indexOf('feld.value = ""');
      expect(setF, "l'ecriture de la piece jointe a disparu").toBeGreaterThan(-1);
      expect(vide, "le vidage du champ a disparu").toBeGreaterThan(setF);
      // Le vidage est dans le `finally` : il suit l'ecriture ET le `catch`.
      expect(SRC.slice(setF, vide), "le vidage n'est plus dans le `finally`")
        .toMatch(/finally/);
    });

    it(`${nom} : rien ne relit \`feld.value\` ni \`feld.files\` apres le vidage`, () => {
      const vide = SRC.indexOf('feld.value = ""');
      const apres = SRC.slice(vide + 1);
      // `feld` est une variable locale au gestionnaire : apres le `finally`,
      // plus personne ne la lit. Si une relecture apparaissait, le vidage
      // deviendrait l'oubli que L02 decrit.
      expect(apres.match(/feld\.(value|files)/g) || [],
        "une relecture du champ est apparue APRES son vidage").toEqual([]);
    });
  }

  it("et l'oubli ne touche jamais la liste des pieces, qui vit ailleurs", () => {
    for (const [nom, SRC] of CHAMPS) {
      // Ce que l'homme perdrait : `f.dateien`. Aucun `setF`/`patch` ne la
      // remet a zero dans ces deux gestionnaires.
      const bloc = SRC.slice(SRC.indexOf('feld.files && feld.files[0]'));
      const fin = bloc.indexOf("}} />");
      const geste = bloc.slice(0, fin > 0 ? fin : 2000);
      expect(geste, nom).not.toMatch(/dateien:\s*\[\]/);
      expect(geste, nom).toMatch(/dateien:\s*\[\.\.\./);
    }
  });
});

// ============================================================
//  QUESTION 2 — AUCUN IDENTIFIANT NON-ASCII DANS TOUT L11
// ============================================================

/** Blanchit commentaires, chaines, regex et gabarits — EN GARDANT les sauts
 *  de ligne, sinon les numeros de ligne mentent. Les `${…}` d'un gabarit
 *  retournent au code (c'est la ou un identifiant peut se cacher). */
function nurCode(src) {
  const n = src.length; let i = 0; const stuecke = [];
  const pile = [];
  // ------------------------------------------------------------
  //  16.10.2026 — CE BANC A ETE ROUGE PAR SON PROPRE POIDS, ET LA CAUSE
  //  TENAIT EN UN `replace` SUR TOUT LE DEJA-ECRIT.
  //
  //  `regexMoeglich` lisait `out.replace(/\s+$/, "")` : une COPIE de tout le
  //  code deja accumule, A CHAQUE « / » rencontre. Le cout est donc
  //  QUADRATIQUE en taille de fichier. Mesure de L09, en doublant l'entree :
  //  4 Kio -> 6 ms, 8 -> 12, 15 -> 42, 31 -> 161, 61 -> 646 — le temps
  //  QUADRUPLE quand la taille double ; et le temoin du MEME volume (51 Kio)
  //  sans aucun « / » coute 5 ms. Le fichier le plus lourd de la maison,
  //  `koordination/components/TeamleiterBereich.jsx` (106 Kio), coutait a lui
  //  seul 7,5 s (remesure ici).
  //
  //  Ce qui a fait sortir le rouge n'est pas un changement de MON code : c'est
  //  que le perimetre balaye a TRIPLE pendant la campagne (177 fichiers a la
  //  base, 571 sur la tete fondue, dont 394 bancs des seize lots). Le plafond
  //  de 20 s a ete franchi PAR ACCUMULATION COLLECTIVE. Et la reponse mesuree
  //  n'a pas bouge d'un cheveu : zero identifiant non-ASCII, balayage de L09
  //  sans limite de temps a l'appui.
  //
  //  LE REMEDE, nomme par L09 et pose ici : garder le dernier caractere
  //  non-blanc au lieu de rescanner. On tient une QUEUE BORNEE (24 caracteres
  //  suffisent : le plus long mot-clef en fait 6, et il faut au moins un
  //  caractere avant lui pour que `\b` juge juste). Le plafond n'a PAS ete
  //  monte — un plafond de banc ne monte pas, c'est ce que ce banc interdit
  //  ailleurs.
  //
  //  Et l'accumulation passe par un tableau joint une fois a la fin : un
  //  `out += …` dans une boucle n'est pas le coupable ici, mais le tableau
  //  rend le cout independant de ce que le moteur fait des chaines.
  // ------------------------------------------------------------
  //  `schwanz` tient les 24 derniers caracteres ecrits APRES retrait des
  //  blancs de fin — exactement ce que `out.replace(/\s+$/, "")` rendait, et
  //  pour la meme raison : un `/` precede de vingt espaces se juge sur ce qui
  //  precede ces espaces, pas sur les espaces. Un morceau tout blanc ne
  //  change donc rien a la queue (et `blanc()` n'ecrit QUE des blancs, donc
  //  la concatenation bornee ci-dessous ne voit jamais un gros morceau).
  let schwanz = "";
  const schiebe = (s) => {
    stuecke.push(s);
    if (/\S/.test(s)) schwanz = (schwanz + s).replace(/\s+$/, "").slice(-24);
  };
  const blanc = (a, b) => { schiebe(src.slice(a, b).replace(/[^\n]/g, " ")); };
  const regexMoeglich = () => {
    const t = schwanz.replace(/\s+$/, "");
    if (!t) return true;
    if ("(,=:[!&|?{};+-*%~^>".includes(t[t.length - 1])) return true;
    return /\b(return|typeof|case|in|of|new|delete|void|do|else|yield|await)$/.test(t);
  };
  const gabaritWeiter = () => {
    while (i < n) {
      if (src[i] === "\\") { i += 2; continue; }
      if (src[i] === "`") { i++; return; }
      if (src[i] === "$" && src[i + 1] === "{") { pile.push("gabarit"); i += 2; return; }
      i++;
    }
  };
  while (i < n) {
    const c = src[i]; const d = src[i + 1];
    if (c === "/" && d === "*") { const e = src.indexOf("*/", i + 2); const f = e < 0 ? n : e + 2; blanc(i, f); i = f; continue; }
    if (c === "/" && d === "/") { const e = src.indexOf("\n", i); const f = e < 0 ? n : e; blanc(i, f); i = f; continue; }
    if (c === "}" && pile.length && pile[pile.length - 1] === "gabarit") {
      pile.pop(); const a = i; i++; gabaritWeiter(); blanc(a, i); continue;
    }
    if (c === '"' || c === "'") {
      const a = i; i++;
      while (i < n) { if (src[i] === "\\") { i += 2; continue; } if (src[i] === c) { i++; break; } if (src[i] === "\n") break; i++; }
      blanc(a, i); continue;
    }
    if (c === "`") { const a = i; i++; gabaritWeiter(); blanc(a, i); continue; }
    // 25.12 : « /> » et « </x> » ferment une balise, jamais une regex ; « (/>…/) » en reste une (le caractère d'avant, lu dans la source, le dit).
    if (c === "/" && regexMoeglich() && !(d === ">" && !/[(,=:[!&|?;]\s*$/.test(src.slice(Math.max(0, i - 24), i)))) {
      const a = i; i++; let kl = false;
      while (i < n) {
        if (src[i] === "\\") { i += 2; continue; }
        if (src[i] === "[") kl = true; else if (src[i] === "]") kl = false;
        else if (src[i] === "/" && !kl) { i++; break; }
        else if (src[i] === "\n") break;
        i++;
      }
      while (i < n && /[a-z]/.test(src[i])) i++;
      blanc(a, i); continue;
    }
    schiebe(c); i++;
  }
  return stuecke.join("");
}

// Un jeton d'identifiant, au sens d'ECMAScript : lettres (de n'importe quelle
// langue), chiffres, `_` et `$`. On ne decrit PAS le non-ASCII par une plage
// `[^\u0000-\u007F]` : elle porte des caracteres de controle (no-control-regex,
// et la maison ne desactive pas une regle pour un banc). On lit le point de
// code, c'est plus juste et ca se lit.
const JETON = /[\p{L}\p{N}_$]+/gu;
const istNichtAscii = (wort) => [...wort].some((c) => c.codePointAt(0) > 127);
/** Le TEXTE d'un JSX (`>…<`) n'est pas du code : il parle allemand. */
const ohneJsxText = (code) => code.replace(/>[^<>{}]*</g, "><");
const umlautIds = (src) => {
  const out = [];
  ohneJsxText(nurCode(src)).split("\n").forEach((l, k) => {
    for (const m of l.matchAll(JETON))
      if (istNichtAscii(m[0])) out.push({ ligne: k + 1, wort: m[0] });
  });
  return out;
};

describe("BUGS-947 L11 · Q2 — le parcours sait d'abord voir le cas de L08", () => {
  it("il TROUVE un identifiant a umlaut (celui que L08 a trouve chez lui)", () => {
    expect(umlautIds("const prüfen = 1; prüfen();").map((x) => x.wort))
      .toEqual(["prüfen", "prüfen"]);
    expect(umlautIds("const o = { geprüft: true }; o.geprüft;").length).toBe(2);
  });

  it("et il ne crie PAS sur un umlaut qui dort dans un litteral", () => {
    expect(umlautIds('const a = "wurde geprüft";')).toEqual([]);
    expect(umlautIds("// wurde geprüft\nconst a = 1;")).toEqual([]);
    expect(umlautIds("/* wurde geprüft */\nconst a = 1;")).toEqual([]);
    expect(umlautIds("const r = /geprüft/i;")).toEqual([]);
    expect(umlautIds("m.match(/>([A-ZÄÖÜ]+)</g);")).toEqual([]);
    expect(umlautIds('<b><I e={x || ""} />{y}</b>{/* une tâche */}')).toEqual([]);
    expect(umlautIds('<b><I e={x || ""} />{prüfen}</b>').map((x) => x.wort)).toEqual(["prüfen"]);
    expect(umlautIds("const t = `wurde geprüft am ${tag}`;")).toEqual([]);
    // le gabarit IMBRIQUE : c'est le cas qui faisait crier mon premier outil
    expect(umlautIds("const t = `${a ? `läuft in ${n} Tagen` : \"\"} ab`;")).toEqual([]);
    expect(umlautIds("const x = <p>wurde geprüft</p>;")).toEqual([]);
  });

  it("mais il crie bien sur un umlaut DANS le `${…}` d'un gabarit", () => {
    expect(umlautIds("const t = `Stand: ${geprüft}`;").map((x) => x.wort))
      .toEqual(["geprüft"]);
  });
});

// ------------------------------------------------------------
//  LE GARDE-FOU DU COUT. Ce banc a ete rouge par son propre poids : un
//  `out.replace(/\s+$/, "")` a chaque « / » rendait `nurCode` quadratique, et
//  le perimetre balaye a triple pendant la campagne. Ces deux mesures
//  empechent la forme fautive de revenir — et elles mesurent LE COUT REEL,
//  pas une horloge arbitraire.
// ------------------------------------------------------------
describe("BUGS-947 L11 · Q2 — le parcours ne redevient pas quadratique", () => {
  const MOI = lies("__tests__", "bugs947", "l11", "QUESTIONS-COORDINATION-16-10.test.js");
  const CORPS = MOI.slice(MOI.indexOf("function nurCode("), MOI.indexOf("\nconst JETON"));

  it("`regexMoeglich` ne relit plus l'accumulateur", () => {
    expect(CORPS, "le corps de nurCode n'a pas ete trouve").toContain("regexMoeglich");
    const juge = CORPS.slice(CORPS.indexOf("const regexMoeglich"));
    const fin = juge.indexOf("};");
    const bloc = juge.slice(0, fin > 0 ? fin : 400);
    // La forme fautive, nommement : une copie de tout le deja-ecrit.
    expect(bloc, "le juge relit tout l'accumulateur : le cout redevient quadratique")
      .not.toMatch(/\bout\b|stuecke/);
    expect(bloc, "le juge ne lit plus la queue bornee").toContain("schwanz");
  });

  it("le fichier le plus lourd de la maison se lit en un clin d'oeil", () => {
    // 106 Kio, et c'est lui qui coutait 7,5 s a lui seul sous la forme
    // fautive. Mesure apres correction : 26 ms. Le plafond est pose tres
    // large (une machine lente reste tres loin dessous) et il attrape quand
    // meme le defaut par un facteur 3,7.
    const lourd = lies("modules", "koordination", "components", "TeamleiterBereich.jsx");
    expect(lourd.length, "ce n'est plus le fichier lourd attendu").toBeGreaterThan(80000);
    const t0 = Date.now();
    const code = nurCode(lourd);
    const ms = Date.now() - t0;
    expect(code.length, "le parcours n'a rien rendu").toBeGreaterThan(1000);
    expect(ms, `le parcours a coute ${ms} ms : la forme quadratique est revenue`)
      .toBeLessThan(2000);
  });
});

describe("BUGS-947 L11 · Q2 — zero identifiant non-ASCII dans tout le perimetre", () => {
  const RACINES = [
    ["modules", "koordination"], ["modules", "todo"], ["modules", "chat"],
    ["modules", "notifications"], ["modules", "anschlaege"],
    ["__tests__", "bugs947"],
  ];
  const fichiers = [];
  const laufe = (d) => {
    for (const e of readdirSync(d)) {
      const p = path.join(d, e);
      if (statSync(p).isDirectory()) laufe(p);
      else if (/\.jsx?$/.test(e)) fichiers.push(p);
    }
  };
  for (const r of RACINES) laufe(path.join(process.cwd(), "src", ...r));

  it("le balayage a bien trouve des fichiers a lire", () => {
    expect(fichiers.length, "aucun fichier lu : la mesure serait vide")
      .toBeGreaterThan(150);
  });

  it("aucun identifiant ne porte d'accent ni d'umlaut", () => {
    const fautes = [];
    for (const f of fichiers)
      for (const x of umlautIds(readFileSync(f, "utf8")))
        fautes.push(`${path.relative(process.cwd(), f)}:${x.ligne}  ${x.wort}`);
    expect(fautes, "un identifiant non-ASCII est entre dans L11").toEqual([]);
  });
});
