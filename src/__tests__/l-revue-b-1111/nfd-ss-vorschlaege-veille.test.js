// ============================================================
//  l-revue-b (11.11.2026) — LE PLIAGE DU TEXTE MANQUAIT ENCORE À DEUX
//  ENDROITS QUI COMPARENT DES NOMS DE PERSONNES, DE FOURNISSEURS ET DE
//  FICHIERS : `dokument/vorschlaege.js` et `dokument/veille.js`.
//
//  C'est le même défaut que la recherche de documents (correction n°18 du lot
//  2, `dokument/suche.js`) : un nom de fichier venu de macOS ou d'iOS est
//  écrit en Unicode DÉCOMPOSÉ (« u » + tréma combinant) — il ne s'écrit pas
//  comme le même nom venu de Windows ou tapé au bureau — et « Straße » ne
//  s'écrit pas comme « Strasse ».
//
//  CE QUE LA PERSONNE VOYAIT :
//   · vorschlaege ② — la proposition « la personne qui a déposé était ce
//     jour-là sur exactement un Kasten » ne venait pas : le nom du plan et
//     celui du dépôt ne se reconnaissaient pas. Il faut rattacher à la main.
//   · vorschlaege ④ — « un document déjà rattaché, de même nom de fichier »
//     ne prêtait pas son rattachement, pour deux fois le MÊME nom.
//   · veille ② — DEUX FOIS LE MÊME BELEG (même fournisseur, même montant,
//     même jour) n'était PAS signalé comme doublon : la veille ne le voyait
//     pas, donc personne ne le voyait. C'est le plus grave des trois : un
//     doublon non vu peut être payé deux fois.
//
//  POURQUOI LE PLIAGE RESTE LOCAL À CHAQUE FICHIER, et n'est pas importé de
//  `suche.js` (décision tranchée, PROTOCOLE §5) : `vorschlaege.js` et
//  `veille.js` n'importent RIEN aujourd'hui — ce sont deux modules de logique
//  pure, et leur isolement est ce qui les rend mesurables (la mesure de
//  lenteur n°21 compare des appels, pas un graphe). La maison plie déjà ce
//  texte en une dizaine d'endroits locaux (`befaehigungen.js`, `maSuche.js`,
//  `dispoImport.js`, `smart/woerterbuch.js`, `assistent/worte.js`…). Ce banc
//  est la garde : il compare les TROIS expressions caractère par caractère et
//  rougit dès que l'une s'écarte.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { vorschlaegeFuer, INDIZ } from "../../lib/dokument/vorschlaege.js";
import { veille, AUFFAELLIGKEIT } from "../../lib/dokument/veille.js";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const lis = (p) => readFileSync(join(RACINE, p), "utf8");

// « Jürgen Straßer » : au bureau (composé) et depuis un iPhone (décomposé).
const NFC = "Jürgen Straßer".normalize("NFC");
const NFD = "Jürgen Straßer".normalize("NFD");
const SS = "Jürgen Strasser".normalize("NFC");
const TAG = "2026-10-05";

// `tageDerPiece` lit la prestation, sinon le jour de réception : jamais un
// champ `tage` posé par un banc.
const stueck = (o) => ({ wurzel: o.wurzel, name: o.name || "", geloescht: false,
  leistung: { tage: [TAG] }, anzeige: o.anzeige || {}, zeiger: o.zeiger || [], dateien: o.dateien || [] });

describe("vorschlaege + veille plient le texte comme la recherche", () => {
  it("vorschlaege ② — le nom du plan est composé, celui du dépôt décomposé : la proposition vient quand même", () => {
    const r = vorschlaegeFuer([stueck({ wurzel: "w1", name: "Beleg.pdf", anzeige: { wer: NFD } })], {
      einsaetze: [{ tag: TAG, name: NFC, baustelleKey: "kasten-1" }],
    });
    expect(JSON.stringify(r), "la proposition « Schicht des Tages » doit être là").toContain(INDIZ.SCHICHT_DES_TAGES);
  });

  it("vorschlaege ② — « Straßer » au plan, « Strasser » au dépôt : même personne", () => {
    const r = vorschlaegeFuer([stueck({ wurzel: "w1", name: "Beleg.pdf", anzeige: { wer: SS } })], {
      einsaetze: [{ tag: TAG, name: NFC, baustelleKey: "kasten-1" }],
    });
    expect(JSON.stringify(r)).toContain(INDIZ.SCHICHT_DES_TAGES);
  });

  it("vorschlaege ④ — deux fois le MÊME nom de fichier, l'un décomposé : le rattachement est prêté", () => {
    const geber = stueck({ wurzel: "w-alt", name: ("Prüfung Oktober.pdf").normalize("NFD"),
      zeiger: [{ ziel: { art: "kasten", id: "kasten-9" }, rolle: "decktSchichten", bestaetigt: true }] });
    const neu = stueck({ wurzel: "w-neu", name: ("Prüfung Oktober.pdf").normalize("NFC") });
    const r = vorschlaegeFuer([geber, neu], {});
    expect(JSON.stringify(r)).toContain(INDIZ.AEHNLICHES_STUECK);
  });

  it("veille ② — deux fois le même Beleg, le fournisseur écrit décomposé : le doublon est signalé", () => {
    const a = stueck({ wurzel: "w1", name: "Tank 1.pdf",
      anzeige: { lieferant: ("Müller Straße GmbH").normalize("NFC"), betragCt: 6240, datum: TAG } });
    const b = stueck({ wurzel: "w2", name: "Tank 2.pdf",
      anzeige: { lieferant: ("Müller Straße GmbH").normalize("NFD"), betragCt: 6240, datum: TAG } });
    const r = veille([a, b]);
    const arts = (r.anomalien || []).map((x) => x.art);
    expect(arts, "un doublon non vu peut être payé deux fois").toContain(AUFFAELLIGKEIT.DUBLETTE_WAHRSCHEINLICH);
  });

  it("veille ② — même nom de fichier le même jour, l'un décomposé : doublon signalé", () => {
    const a = stueck({ wurzel: "w1", name: ("Rechnung Prüfung.pdf").normalize("NFC"), anzeige: { datum: TAG } });
    const b = stueck({ wurzel: "w2", name: ("Rechnung Prüfung.pdf").normalize("NFD"), anzeige: { datum: TAG } });
    const arts = (veille([a, b]).anomalien || []).map((x) => x.art);
    expect(arts).toContain(AUFFAELLIGKEIT.DUBLETTE_WAHRSCHEINLICH);
  });

  it("témoin — deux fournisseurs VRAIMENT différents ne deviennent pas un doublon", () => {
    const a = stueck({ wurzel: "w1", name: "Tank 1.pdf", anzeige: { lieferant: "Müller GmbH", betragCt: 6240, datum: TAG } });
    const b = stueck({ wurzel: "w2", name: "Tank 2.pdf", anzeige: { lieferant: "Meier GmbH", betragCt: 6240, datum: TAG } });
    expect((veille([a, b]).anomalien || []).map((x) => x.art)).not.toContain(AUFFAELLIGKEIT.DUBLETTE_WAHRSCHEINLICH);
  });

  it("LA GARDE — les trois pliages sont écrits à l'identique, caractère par caractère", () => {
    const re = /const klein = \(v\) => (.+);/;
    const un = (p) => { const m = lis(p).match(re); expect(m, p + " : pas de `klein`").toBeTruthy(); return m[1]; };
    const s = un("src/lib/dokument/suche.js");
    expect(s, "la forme composée, les minuscules et ß = ss").toBe('txt(v).normalize("NFC").toLowerCase().replace(/ß/g, "ss")');
    expect(un("src/lib/dokument/vorschlaege.js"), "vorschlaege.js doit plier comme suche.js").toBe(s);
    expect(un("src/lib/dokument/veille.js"), "veille.js doit plier comme suche.js").toBe(s);
  });
});
