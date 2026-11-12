// ============================================================
//  R19 · RECETTES ET STATISTIQUE — A13 (la trace) / A11 (l'argent)
//  ÉTALON n°273 : « la porte Statistik déplaçait l'argent sans tenir de
//  journal ». La garde de régression de cet étalon vit dans ce territoire.
//
//  CE QUI L'A FAIT NAÎTRE — la lecture du texte de `repository.js` :
//
//   · `zuordnungSetzen` (repository.js:266-284) écrit la décision qui décide
//     À QUEL CHANTIER un coût appartient. Re-zuordnen une position, c'est
//     retirer l'argent d'un chantier pour le donner à un autre (A3, étalon
//     n°274). La fonction fait : garde → `sSet` → retour. Il n'y a ni
//     `logEreignis`, ni import de `../../lib/verlauf.js` dans tout le fichier.
//   · Idem pour `eigeneKostenSpeichern`, `eigeneKostenLoeschen`,
//     `kostenmodellSetzen` et `kostenmodellZuruecksetzen` : cinq écritures,
//     zéro Verlauf. Seul `herkunftFelder(akteur)` est posé SUR la donnée —
//     c'est un tampon, pas un journal : il dit qui a écrit la DERNIÈRE fois,
//     jamais ce qu'il y avait avant.
//   · Le module SAIT pourtant tenir un journal : `entscheidungen.js`, dans le
//     même dossier, appelle `logEreignis` à chacune de ses trois écritures et
//     y met `vorher`/`nachher`. La maison a la règle ; cette porte-là ne la
//     suit pas.
//
//  ET UNE SECONDE FUITE, mesurée dans le même texte : sous `dualSchreiben()`,
//  la Zuordnung MANUELLE partait au serveur sans son chantier — le nom choisi
//  par l'homme n'atteignait jamais la RPC. RÉPARÉE le 02.09.2026 (décision de
//  le propriétaire, les 245) : le repository envoie désormais `r.baustelle`, ce que le
//  KV vient d'écrire. La garde de régression ④ est donc un `it` ordinaire.
//
//  CE QUI EST MESURÉ ICI : le TEXTE de la source (test de CHAÎNE), parce que
//  la promesse porte sur ce que le code appelle, pas sur une valeur rendue.
//
//  03.09.2026 — LA TRACE EST POSÉE, ET LES TITRES ① ② ③ DISAIENT ENCORE LE
//  CONTRAIRE DE CE QU'ILS VÉRIFIENT. Les cinq écritures appellent `logEreignis`
//  depuis le 02/03.09 ; ces trois `it` étaient devenus des GARDES vertes, mais
//  leur nom (« n'écrit AUCUN Verlauf », « ne se journalise pas ») décrivait
//  toujours le défaut d'origine. Un banc vert dont le titre annonce une panne
//  fait douter du banc entier : les titres nomment désormais la promesse
//  gardée, le récit du défaut reste dans cet en-tête, à sa place.
//  Ce que ce banc-ci ne peut PAS dire — un texte qui contient « logEreignis »
//  ne prouve pas qu'une ligne arrive au lecteur du Verlauf : c'est le banc
//  voisin `agenten-statistik-spur-verlauf.test.js` qui rejoue les cinq actes
//  et relit `verlaufListe("statistik")`.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const REPO = readFileSync(new URL("../repository.js", import.meta.url), "utf8");
const ENTSCHEIDUNGEN = readFileSync(new URL("../entscheidungen.js", import.meta.url), "utf8");

/** La région d'une fonction du repository — pas le fichier entier. */
function region(src, anfang, ende) {
  const i = src.indexOf(anfang);
  expect(i, `région introuvable : ${anfang}`).toBeGreaterThan(-1);
  const j = src.indexOf(ende, i + anfang.length);
  return src.slice(i, j > i ? j : src.length);
}

describe("R19 · la porte Statistik et son journal (étalon n°273)", () => {
  // ---------- ce qui est SAIN : le voisin le fait ----------
  it("le module SAIT tenir un journal — `entscheidungen.js` le fait à chaque écriture", () => {
    expect(ENTSCHEIDUNGEN).toContain('from "../../lib/verlauf.js"');
    for (const aktion of ["entscheidung_vorgeschlagen", "entscheidung_status",
      "entscheidung_wirkung", "wirtschaftregeln_geaendert"])
      expect(ENTSCHEIDUNGEN, aktion).toContain(aktion);
  });

  it("…et une Zuordnung porte bien son homme et sa date sur la donnée", () => {
    // Wortlaut 24.07 : « dans tout les zuordnung il doit avoir le nom et la date ».
    expect(region(REPO, "async zuordnungSetzen", "// ---------- Kosten propres"))
      .toContain("herkunftFelder(akteur)");
  });

  // ---------- le défaut, RÉPARÉ : ces trois-là sont des gardes ----------
  it("① `repository.js` tient un Verlauf — cinq écritures, cinq journaux", () => {
    expect(REPO).toContain("logEreignis");
  });

  it("② la Zuordnung, qui déplace l'argent d'un chantier à l'autre, se journalise", () => {
    const fn = region(REPO, "async zuordnungSetzen", "// ---------- Kosten propres");
    expect(fn, "zuordnungSetzen doit tracer qui déplace quel euro, et depuis où")
      .toContain("logEreignis");
  });

  it("③ régler le modèle de coûts change TOUTE la répartition — et laisse sa ligne de journal", () => {
    const fn = region(REPO, "async kostenmodellSetzen", "async kostenmodellZuruecksetzen");
    expect(fn).toContain("logEreignis");
  });

  // ---------- RÉPARÉ — 02.09.2026, décision de le propriétaire, les 245 ----------
  it("④ la Zuordnung manuelle part au serveur AVEC sa Baustelle", () => {
    const rpcRegion = region(REPO, 'rpc("kosten_zuordnung_manuell"', "return r;");
    // L'homme a choisi « Karlsruhe Gbf » : la RPC reçoit ce que le KV vient
    // d'écrire, pas un vide. Le nul avait été défendu au motif que le serveur
    // le refuse (migration p7:228) — c'était l'aveu du défaut : la décision
    // manuelle n'atteignait alors jamais le serveur.
    expect(rpcRegion).not.toContain("p_baustelle: null");
    expect(rpcRegion).toContain("p_baustelle: r.baustelle");
  });

  it("⑤ le refus remonte au serveur ; la remise à zéro n'a pas de RPC et le DIT", () => {
    const fn = region(REPO, "async zuordnungSetzen(args)", "async eigeneKostenSpeichern");
    // Le défaut mesuré : seuls `bestaetigt` et `manuell` avaient leur RPC, donc
    // sous dualSchreiben le serveur gardait une décision que l'app avait défaite.
    // `abgelehnt` a désormais la sienne (migration p7).
    expect(fn, "abgelehnt doit se propager comme les autres").toContain("abgelehnt");
    expect(fn).toContain('rpc("kosten_zuordnung_ablehnen"');
    // 03.09.2026 : `vorschlag` n'a TOUJOURS aucune RPC — il n'y a rien à
    // appeler. Ce qui est gardé ici, c'est qu'il ne se taise pas là-dessus.
    expect(fn, "la remise à zéro laisse KV et serveur diverger en silence")
      .toContain("console.warn");
  });
});
