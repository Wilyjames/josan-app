// ============================================================
//  BUGS-947 · L07 — LES VERROUS, SECOND TOUR.
//
//  Le lot L02 a trouve chez lui un oubli d etat pose « par symetrie » qui
//  detruisait ce que la porte venait d ecrire : un compte sans droit de
//  Disposition est passe de REFUSE a SILENCIEUSEMENT ADMIS. La lecon —
//  « la symetrie apparente est un mauvais guide » — vaut aussi pour MES
//  propres lignes. En me relisant avec sa regle (« verifie que rien n a
//  ECRIT cet etat juste avant ton oubli »), j ai trouve deux vrais defauts
//  dans les deux verrous que je venais de poser :
//
//  S147-8  (LeitstandRueckzahlungen) — `alsFehlend` n avait AUCUNE garde d
//          entree, et prenait le verrou APRES une boite de dialogue a motif
//          obligatoire multiligne. Deux consequences :
//           · pendant toute la saisie du motif le verrou valait `null`, donc
//             les deux autres boutons restaient armes sur la MEME
//             Rueckzahlung ;
//           · et sans garde d entree elle pouvait partir pendant qu une autre
//             porte courait, puis son `finally { setBusy(null) }` liberait le
//             verrou de L AUTRE — les trois boutons se rearmaient en pleine
//             volee.
//
//  S147-3  (LeitstandBelege) — `lohnBusy` etait UN etat compare par `maId`.
//          Toucher une seconde ligne de solde ecrasait le `maId` de la
//          premiere : le controle de la premiere se REARMAIT alors que sa
//          demande courait encore, et la premiere qui finissait posait `null`
//          et liberait les deux. De plus la liberation n etait pas dans un
//          `finally` : un `toast` qui jette laissait le controle grise pour
//          toujours.
//
//  Ces deux defauts vivent dans des composants React ; la maison tourne ses
//  bancs en node, sans DOM. On lit donc la SOURCE pour la forme du verrou, et
//  on REJOUE a la lettre les reducteurs pour la semantique — « chaque main ne
//  rend que ce qu elle a pris ».
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const lies = (rel) => fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
const RUECK = lies("src/modules/kraftstoff/components/LeitstandRueckzahlungen.jsx");
const BELEGE = lies("src/modules/kraftstoff/components/LeitstandBelege.jsx");

// Les motifs ecrits dans la source CITENT le code d avant (« lohnBusy ===
// s.maId », « setBusy(null) ») : une clause qui cherche l absence de l ancien
// code tomberait sur ma propre explication. On lit donc le CODE seul. Les deux
// commentaires de motif tiennent chacun des lignes entieres — c est verifie
// par la derniere clause de ce fichier.
const codeSeul = (src) => src
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
const RUECK_CODE = codeSeul(RUECK);
const BELEGE_CODE = codeSeul(BELEGE);

/** Le corps d une porte `const <nom> = async (...) => { ... };` du composant. */
function porte(src, nom) {
  const i = src.indexOf(`const ${nom} = async (`);
  expect(i, `la porte ${nom} existe`).toBeGreaterThan(0);
  const j = src.indexOf("\n  };", i);
  expect(j, `la porte ${nom} se ferme`).toBeGreaterThan(i);
  return src.slice(i, j);
}

describe("S147-8 — le verrou des Rueckzahlungen ne rend que ce qu il a pris", () => {
  const PORTES = ["alsFehlend", "anfordern", "erledigen"];

  it("les trois portes ont la MEME garde d entree", () => {
    for (const nom of PORTES) {
      const k = porte(RUECK, nom);
      expect(k, `${nom} refuse d entrer si le verrou est pris`).toMatch(/\n\s*if \(busy\) return;/);
    }
  });

  it("chacune prend le verrou par `nimm` et le rend par `gib` dans un `finally`", () => {
    for (const nom of PORTES) {
      const k = porte(RUECK, nom);
      expect(k, `${nom} prend le verrou`).toMatch(/\n\s*nimm\(/);
      expect(k, `${nom} rend le verrou dans un finally`).toMatch(/finally \{ gib\(/);
    }
    // Plus aucune remise a zero nue : c est elle qui liberait le verrou d autrui.
    expect(RUECK_CODE, "aucun `setBusy(null)` nu ne subsiste").not.toMatch(/setBusy\(null\)/);
  });

  it("`alsFehlend` prend le verrou AVANT la boite de dialogue", () => {
    const k = porte(RUECK, "alsFehlend");
    const iNimm = k.indexOf("nimm(r.id)");
    const iFrage = k.indexOf("await frage({");
    expect(iNimm, "la prise existe").toBeGreaterThan(0);
    expect(iFrage, "la boite existe").toBeGreaterThan(0);
    expect(iNimm, "la prise precede la saisie du motif obligatoire").toBeLessThan(iFrage);
    // L annulation de la boite sort par le `finally`, elle ne rend pas a la main.
    expect(k).toMatch(/if \(!q \|\| !q\.ok\) return;/);
  });

  it("`gib` ne rend QUE la serrure qu il a prise (le reducteur, rejoue)", () => {
    // Recopies a la lettre de la source — et la source est tenue de les
    // porter telles quelles, sinon ce rejeu mesurerait autre chose que l ecran.
    expect(RUECK_CODE).toMatch(/const nimm = \(id\) => setBusy\(id\);/);
    expect(RUECK_CODE).toMatch(/const gib = \(id\) => setBusy\(\(b\) => \(b === id \? null : b\)\);/);
    const nimm = (id) => () => id;
    const gib = (id) => (b) => (b === id ? null : b);

    // Un rendu qui n est pas le sien ne touche a rien : c est tout le defaut.
    expect(gib("r1")("r2")).toBe("r2");
    expect(gib("r1")(null)).toBe(null);
    // Le sien, lui, libere.
    expect(gib("r1")("r1")).toBe(null);
    // La sequence du defaut, jouee : `anfordern` court sur r2, `alsFehlend`
    // finit sur r1 — avant, le verrou de r2 tombait.
    let verrou = null;
    verrou = nimm("r2")(verrou);
    expect(verrou).toBe("r2");
    verrou = gib("r1")(verrou);
    expect(verrou, "la fin d une autre porte ne libere pas r2").toBe("r2");
    verrou = gib("r2")(verrou);
    expect(verrou).toBe(null);
  });
});

describe("S147-3 — deux lignes de solde sont deux serrures", () => {
  it("`lohnBusy` est un ENSEMBLE, plus un seul `maId`", () => {
    expect(BELEGE, "l etat est un Set").toMatch(/const \[lohnBusy, setLohnBusy\] = useState\(\(\) => new Set\(\)\)/);
    expect(BELEGE, "on demande `has`, plus une egalite").toMatch(/const lohnLaeuft = \(maId\) => lohnBusy\.has\(maId\)/);
    expect(BELEGE_CODE, "aucune comparaison par egalite ne subsiste").not.toMatch(/lohnBusy === /);
    expect(BELEGE_CODE, "aucune remise a zero nue ne subsiste").not.toMatch(/setLohnBusy\(null\)/);
  });

  it("les deux commandes d argent gardent, prennent et rendent dans un `finally`", () => {
    // La case « Aufrechnung » et le bouton « Vom Lohn abziehen ».
    const bouts = [
      BELEGE.indexOf("await lt.aufrechnungFreischalten({"),
      BELEGE.indexOf("await lt.lohnabzugVorschlagen({"),
    ];
    for (const i of bouts) {
      expect(i, "la commande existe").toBeGreaterThan(0);
      const avant = BELEGE.slice(Math.max(0, i - 400), i);
      const apres = BELEGE.slice(i, BELEGE.indexOf("}", BELEGE.indexOf("finally", i)) + 1);
      expect(avant, "la garde d entree precede l appel").toMatch(/if \(lohnLaeuft\(s\.maId\)\) return;/);
      expect(avant, "la prise de serrure precede l appel").toMatch(/lohnNimm\(s\.maId\);/);
      expect(apres, "la serrure se rend dans un finally").toMatch(/finally \{ lohnGib\(s\.maId\); \}/);
    }
  });

  it("les deux controles se grisent sur LEUR ligne", () => {
    const traits = BELEGE.match(/disabled=\{!darfRevidieren \|\| lohnLaeuft\(s\.maId\)\}/g) || [];
    expect(traits.length, "la case ET le bouton").toBe(2);
  });

  it("une serrure rendue n emporte pas celle de la voisine (les reducteurs, rejoues)", () => {
    // Recopies a la lettre de la source — meme exigence que ci-dessus.
    expect(BELEGE_CODE).toMatch(/const lohnNimm = \(maId\) => setLohnBusy\(\(b\) => new Set\(b\)\.add\(maId\)\);/);
    expect(BELEGE_CODE).toMatch(/if \(!b\.has\(maId\)\) return b;/);
    expect(BELEGE_CODE).toMatch(/const n = new Set\(b\); n\.delete\(maId\); return n;/);
    const lohnNimm = (maId) => (b) => new Set(b).add(maId);
    const lohnGib = (maId) => (b) => {
      if (!b.has(maId)) return b;
      const n = new Set(b); n.delete(maId); return n;
    };
    const laeuft = (b, maId) => b.has(maId);

    let b = new Set();
    b = lohnNimm("ma-1")(b);
    expect(laeuft(b, "ma-1")).toBe(true);
    // La sequence du defaut : on touche la seconde ligne pendant que la
    // premiere court. Avant, le `maId` de la premiere etait ecrase.
    b = lohnNimm("ma-2")(b);
    expect(laeuft(b, "ma-1"), "la premiere reste verrouillee").toBe(true);
    expect(laeuft(b, "ma-2"), "la seconde l est aussi").toBe(true);
    // La seconde finit : la premiere garde sa serrure.
    b = lohnGib("ma-2")(b);
    expect(laeuft(b, "ma-1"), "la premiere n est pas liberee par la seconde").toBe(true);
    expect(laeuft(b, "ma-2")).toBe(false);
    // Rendre une serrure qu on ne tient pas ne change RIEN — meme objet.
    const avant = b;
    expect(lohnGib("ma-9")(avant), "aucun rendu a vide").toBe(avant);
    // Et une ligne jamais touchee n est jamais grisee.
    expect(laeuft(b, "ma-3")).toBe(false);
  });
});

describe("la lecture elle-meme", () => {
  it("aucun motif de fin de ligne ne peut rendre les clauses d absence aveugles", () => {
    // `codeSeul` n enleve que les blocs et les commentaires de ligne entiere :
    // un motif ecrit EN FIN de ligne de code y survit. Ce fichier en contient
    // un (« // le `finally` rend le verrou »), c est legitime. Ce qui ne le
    // serait pas, c est qu un tel motif CITE le code d avant : les deux
    // clauses d absence ci-dessus deviendraient aveugles sans qu on le voie.
    const ANCIEN = /setBusy\(null\)|lohnBusy === |setLohnBusy\(null\)/;
    for (const [nom, src] of [["LeitstandRueckzahlungen", RUECK], ["LeitstandBelege", BELEGE]]) {
      const hors = src.replace(/\/\*[\s\S]*?\*\//g, (b) => b.replace(/[^\n]/g, " "));
      const fautifs = hors.split("\n").filter((l) => {
        const i2 = l.indexOf("//");
        if (i2 <= 0 || !l.slice(0, i2).trim()) return false;   // pas un motif de fin de ligne
        return ANCIEN.test(l.slice(i2));
      });
      expect(fautifs, `${nom} : aucun motif de fin de ligne ne cite le code d avant`).toEqual([]);
    }
    // Et le depouillement garde bien le code : les prises y sont encore.
    expect(RUECK_CODE).toMatch(/nimm\(r\.id\);/);
    expect(BELEGE_CODE).toMatch(/lohnNimm\(s\.maId\);/);
  });
});
