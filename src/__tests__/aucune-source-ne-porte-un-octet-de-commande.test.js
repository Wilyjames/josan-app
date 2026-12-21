// ============================================================
//  AUCUNE SOURCE NE PORTE UN OCTET DE COMMANDE, ET CHACUNE FINIT SES LIGNES
//  COMME PROPRIETAIRE L'A DÉCIDÉ — deux dettes payées le 07.10.2026, six fois
//  entre elles dans la même nuit.
//
//  ① L'OCTET QU'ON NE VOIT PAS.
//  Un fichier écrit depuis un script shell ou python, avec une chaîne qui
//  n'est pas brute, perd ses antislashs : `\\b` devient `\b`, c'est-à-dire
//  l'octet 0x08, le RECUL. À l'écran il n'occupe aucune place. Dans un
//  éditeur, dans un `grep`, dans une relecture, la ligne a l'air juste.
//
//  Ce que ça coûte, mesuré deux fois le même soir :
//   · `/<div\b[^>]*?>/` est devenu `/<div␈[^>]*?>/` : la balise ne se
//     retrouvait plus, le bloc ne se refermait jamais, et un banc rougissait
//     sur une règle qui n'avait pas bougé ;
//   · pire, dans `agenten-szenario-s32`, un motif a perdu ses antislashs et
//     s'est réduit à une ALTERNATIVE VIDE — qui filtre n'importe quoi. Le
//     banc est passé au vert en ne mesurant plus rien. Un faux vert coûte
//     plus cher qu'un rouge : le rouge se corrige, le vert se croit.
//
//  ② LA FIN DE LIGNE QUI EMPORTE UN FICHIER ENTIER.
//  `.gitattributes` dit : « LF partout, décidé par Proprietaire. Un worktree
//  fraîchement créé sortait en CRLF (core.autocrlf) et six bancs cassaient
//  ("Invalid or unexpected token") alors que l'index est LF à 100 %. »
//  Un script qui réécrit un fichier sans dire sa fin de ligne le convertit
//  ENTIER en CRLF sous Windows. Git n'en montre rien, il normalise des deux
//  côtés : la relecture du diff ne le voit pas. Mais un banc qui LIT le
//  fichier sur le disque et le découpe sur une fin de ligne, lui, meurt
//  aussitôt — et il meurt LOIN de la cause, dans un autre module, sur un
//  `undefined` qui n'explique rien.
//
//  CE BANC NE JUGE PAS LE STYLE. Il regarde des octets, et il lit l'arbre UNE
//  SEULE FOIS pour les deux questions : deux balayages de quinze cents
//  fichiers coûtaient une minute, et un garde qu'on n'ose plus lancer ne
//  garde rien.
//
//  AUCUNE ÉCRITURE, AUCUN RÉSEAU.
// ============================================================
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { readFileSync, readdirSync, statSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const SRC = join(dirname(fileURLToPath(import.meta.url)), "..");

/** Le retour chariot par son code, jamais en clair : un `\r` posé tel quel
 *  dans un littéral est exactement ce qui se perd, et un banc qui se mesure
 *  lui-même ne doit pas dépendre de ce qu'un script lui a laissé. */
const CR = String.fromCharCode(13);
const LF = String.fromCharCode(10);

/** Les octets interdits, chacun avec son nom — un refus muet fait abandonner,
 *  un refus nommé fait corriger. La tabulation, le retour chariot et le saut
 *  de ligne sont du texte ordinaire et ne sont pas regardés ici. */
const VERBOTEN = Object.freeze([
  ["\u0008", "recul (0x08) — un `\\b` qui a perdu son antislash"],
  ["\u0007", "cloche (0x07) — un `\\a` qui a perdu son antislash"],
  ["\u000c", "saut de page (0x0C) — un `\\f` qui a perdu son antislash"],
  ["\u001b", "échappement (0x1B) — un `\\e` ou une couleur de terminal"],
]);

/**
 *  LA SEULE TOLÉRANCE, NOMMÉE ET DATÉE.
 *
 *  `modules/notifications/repository.js` est stocké en CRLF DANS L'INDEX,
 *  contrairement à `.gitattributes`. Le convertir est juste, mais c'est un
 *  diff de mille quatre cent quatre-vingt-un lignes sur un fichier qu'une
 *  autre fenêtre travaille cette nuit : il écraserait son travail en cours
 *  pour une question d'octets. Le geste appartient à qui tient ce fichier.
 *
 *  ELLE N'EST PAS UN OUBLI ORGANISÉ : le cas ⑤ ci-dessous exige qu'elle serve
 *  encore. Le jour où ce fichier passera en LF, ce banc demandera qu'on
 *  retire la ligne — une tolérance qui n'excuse plus rien n'est pas
 *  inoffensive, elle attend.
 *
 *  09.10.2026 : le lot 526 (81780682b) a passé le fichier en LF. Le cas ⑤ a
 *  demandé qu'on retire la ligne ; elle est retirée.
 */
const CRLF_TOLERE = new Set([]);

function sources(d, aus = []) {
  for (const e of readdirSync(d)) {
    if (e === "node_modules" || e.startsWith(".")) continue;
    const p = join(d, e);
    if (statSync(p).isDirectory()) sources(p, aus);
    else if (/\.(js|jsx|txt|json|css)$/.test(e)) aus.push(p);
  }
  return aus;
}

const rel = (p) => p.slice(SRC.length + 1).split("\\").join("/");

// UNE SEULE LECTURE DE L'ARBRE, pour les deux questions.
const RAPPORT = sources(SRC).map((p) => {
  const s = readFileSync(p, "utf8");
  const octets = VERBOTEN.filter(([o]) => s.includes(o))
    .map(([o, nom]) => `${rel(p)}:${s.slice(0, s.indexOf(o)).split(LF).length} — ${nom}`);
  return { nom: rel(p), octets, crlf: s.split(CR + LF).length - 1 };
});

describe("SOURCES · aucun octet de commande, écrit par accident", () => {
  it("① le balayage voit bien l'arbre — sinon il rendrait vert sur rien", () => {
    expect(RAPPORT.length, "trop peu de fichiers : le banc mesurerait du vide")
      .toBeGreaterThan(400);
  });

  it("② TÉMOIN POSITIF — le détecteur reconnaît un octet de recul", () => {
    // Sans ce cas, un détecteur cassé serait vert sur tout l'arbre.
    const faux = `const r = /<div${"\u0008"}[^>]*>/;`;
    const trouves = VERBOTEN.filter(([octet]) => faux.includes(octet));
    expect(trouves.length, "le détecteur ne voit pas l'octet qu'il cherche").toBe(1);
    expect(trouves[0][1]).toContain("recul");
  });

  it("③ aucun fichier de `src/` ne porte un de ces quatre octets", () => {
    const sales = RAPPORT.flatMap((r) => r.octets);
    expect(sales, "octet(s) de commande dans une source : " + sales.join(" | ")).toEqual([]);
  });
});

describe("SOURCES · les fins de ligne, comme Proprietaire les a décidées", () => {
  it("④ chaque source de `src/` finit ses lignes en LF, jamais en CRLF", () => {
    const sales = RAPPORT.filter((r) => r.crlf > 0 && !CRLF_TOLERE.has(r.nom))
      .map((r) => `${r.nom} — ${r.crlf} fin(s) de ligne en CRLF`);
    expect(sales, "fin(s) de ligne CRLF : " + sales.join(" | ")).toEqual([]);
  });

  it("⑤ aucune tolérance n'est périmée — un fichier excusé doit VRAIMENT être en CRLF", () => {
    const perimees = [...CRLF_TOLERE]
      .filter((n) => !RAPPORT.some((r) => r.nom === n && r.crlf > 0));
    expect(perimees, "tolérance(s) à retirer de CRLF_TOLERE : " + perimees.join(" | "))
      .toEqual([]);
  });

  it("⑥ TÉMOIN POSITIF — le détecteur distingue un CRLF d'un LF", () => {
    const compte = (s) => s.split(CR + LF).length - 1;
    expect(compte("a" + CR + LF + "b")).toBe(1);
    expect(compte("a" + LF + "b")).toBe(0);
    expect(compte("a" + CR + LF + "b" + CR + LF)).toBe(2);
  });
});
