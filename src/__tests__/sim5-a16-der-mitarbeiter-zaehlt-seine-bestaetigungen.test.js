// ============================================================
//  A16 · LE MITARBEITER COMPTE SES CONFIRMATIONS — CE QUE L'ÉCRAN DOIT
//
//  Le panneau MA (`MaPlan`, src/legacy/App.jsx) montrait l'état de CHAQUE
//  Schicht depuis le n°303 et, en bas, le nombre de réponses encore dues
//  (« Wochenplan bestätigen (3) ») — jamais SUR COMBIEN. L'homme à sept
//  Schichten dont trois attendaient lisait « (3) » sans savoir s'il en avait
//  confirmé quatre ou zéro ; et pour retrouver ces trois cartes il faisait
//  défiler la semaine entière.
//
//  ── CE BANC A CHANGÉ DE MESURE LE 22.10, ET C'EST LE BON SENS ──
//  Il tenait d'abord l'ARITHMÉTIQUE, parce que le compte se faisait dans
//  `App.jsx` (`maBestZaehlung`). La coordination a tranché : une fonction
//  locale à `App.jsx` n'est importable par personne, et le même nombre était
//  demandé par TROIS écrans. Le compte vit maintenant dans
//  `bestaetigung/logic.js` (`zaehlungVon`, `unbestaetigteVon`), et son banc
//  est `sim5-a16-bureau-ein-wort-ein-richter-fuenf-zustaende.test.js` : c'est
//  là que l'arithmétique se joue, sur la vraie `weekEinsaetze`.
//
//  Ce banc-ci garde ce qui est à L'ÉCRAN, et que l'autre ne peut pas voir :
//  que le compteur est monté au bon endroit, que le filtre est la SEULE
//  passoire des cartes du jour, qu'il ne referme jamais la semaine sur
//  elle-même, et que plus rien ici ne recalcule ce que le module juge.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { quelle } from "./_quelle.js";   // T36 MaPlan (train 36) : App.jsx + écrans sortis (src/__tests__/_quelle.js)

const SRC = quelle();
const PLAN = readFileSync("src/modules/maDesign2/plan/Plan.jsx", "utf8");
/** ⑦ — UNE passoire (n°636) : une seule définition ; chaque appel avec les MÊMES arguments ; exactement deux
 *  consommateurs, l'ancien panneau (cartes du jour) et le Plan MQ2 (21b5e44373 : `karten` calculées ici, une fois) ;
 *  le Plan n'y ajoute aucun tri que le jour. Rend la liste des écarts. */
const passoire = (src, plan) => {
  const R = [];
  if ((src.match(/function maSichtbareKarten\(/g) || []).length !== 1) R.push("définition");
  const appels = [...src.matchAll(/(?<!function )maSichtbareKarten\(([^)]*)\)/g)].map((m) => m[1]);
  if (appels.length !== 2) R.push(`appels : ${appels.length}`);
  if (appels.some((a) => a !== "eins,best,nurUnbest,week,name")) R.push("arguments");
  if (!src.includes("karten:week?maSichtbareKarten(eins,best,nurUnbest,week,name):[]")) R.push("Plan MQ2 sans le filtre");
  if (!plan.includes("const liste = karten.filter((e) => e.tag === d);")) R.push("Plan : cartes du jour re-triées");
  if (/maUnbestaetigteKarten|unbestaetigteVon/.test(plan)) R.push("Plan : 2e passoire");
  return R;
};

/** Le corps d'une fonction nommée, de sa signature à l'accolade qui la ferme.
 *  LA SEPTIEME FORME DE LA FAUTE DES FENETRES (22.10) : partir du premier `{`
 *  après la signature, c'est entrer dans le DESTRUCTURING des paramètres —
 *  `function MaBestZaehler({week,name,best})` se refermait aussitôt, et le
 *  banc concluait que le corps ne contenait ni son `tt()` ni son garde-fou.
 *  On franchit donc d'abord la parenthèse de la signature. Et pas de
 *  `slice(i, i+900)` : aucune longueur n'est écrite ici. */
function korps(nom) {
  const sig = SRC.indexOf(`function ${nom}(`);
  if (sig < 0) return null;
  let par = 0, debut = -1;
  for (let i = SRC.indexOf("(", sig); i < SRC.length; i++) {
    if (SRC[i] === "(") par++;
    else if (SRC[i] === ")") { par--; if (!par) { debut = SRC.indexOf("{", i); break; } }
  }
  if (debut < 0) return null;
  let p = 0;
  for (let i = debut; i < SRC.length; i++) {
    if (SRC[i] === "{") p++;
    else if (SRC[i] === "}") { p--; if (!p) return SRC.slice(sig, i + 1); }
  }
  return null;
}

describe("A16 · l'écran LIT le juge, il ne le refait pas", () => {
  it("① le compte ne se fait plus dans App.jsx", () => {
    expect(SRC, "maBestZaehlung a été remplacée par zaehlungVon")
      .not.toMatch(/function maBestZaehlung\(/);
    expect(SRC).toMatch(/zaehlungVon\(week,name,best\.statusMap\)/);
  });

  it("② le juge arrive par la porte du module, pas par un chemin de fichier", () => {
    const imp = SRC.slice(0, SRC.indexOf("\n", SRC.indexOf("from \"../modules/bestaetigung/logic.js\"")));   // K3-MA-SCHRITT : die Datei des Moduls, kein Barrel
    expect(imp).toMatch(/zaehlungVon/);
    expect(imp).toMatch(/unbestaetigteVon/);
    // Et PAS de clause « la coque n'importe jamais logic.js » : elle serait
    // fausse sur cette maison. `App.jsx:413` importe déjà
    // `selbstAntwortErlaubtAusSnap` du logic.js — un fait antérieur à ce lot.
    // Ce qui est tenu ici, c'est que MES deux noms passent par la porte.
  });

  it("③ les deux fonctions qui restent ne font que PASSER à la liste de l'écran", () => {
    for (const nom of ["maUnbestaetigteKarten", "maSichtbareKarten"]) {
      const k = korps(nom);
      expect(k, `${nom} absente`).toBeTruthy();
      expect(k, `${nom} recopie la règle de zaehlende`).not.toMatch(/wirk\s*\.\s*zaehlt/);
      expect(k, `${nom} recopie la règle de zaehlende`).not.toMatch(/\.unbestaetigt\b/);
      expect(k, `${nom} rebâtit une liste au lieu de lire celle du module`)
        .not.toMatch(/weekEinsaetze|wochenStatus|statusFuer/);
    }
    // le passage se fait par IDENTIFIANT : `eins` est `weekEinsaetze(week)`
    // filtré sur le nom (l. 20689/20697), donc les mêmes `id`.
    expect(korps("maUnbestaetigteKarten")).toMatch(/unbestaetigteVon\(week,name,best\.statusMap\)/);
    expect(korps("maUnbestaetigteKarten")).toMatch(/dus\.has\(e\.id\)/);
  });

  it("④ aucun état n'est jugé une seconde fois à l'écran", () => {
    for (const nom of ["maUnbestaetigteKarten", "maSichtbareKarten", "MaBestZaehler"])
      expect(korps(nom), `${nom} compare un état à la main`)
        .not.toMatch(/==="bestaetigt"|=== "bestaetigt"/);
  });
});

describe("A16 · ce que l'écran montre", () => {
  it("⑤ le compteur est monté dans MaPlan, au-dessus des jours", () => {
    expect(SRC).toMatch(/<MaBestZaehler week=\{week\} name=\{name\} best=\{best\}/);
    expect(SRC.indexOf("<MaBestZaehler ")).toBeLessThan(SRC.indexOf('<div className="mdays">'));
  });

  it("⑥ semaine sans aucune Schicht due : le compteur se retire", () => {
    // pas de « 0/0 bestätigt » à l'écran — et pas de compte sur une carte
    // absente : sans `statusMap`, on ne prétend rien.
    expect(korps("MaBestZaehler")).toMatch(/if\(!m\)return null/);
    expect(korps("MaBestZaehler")).toMatch(/\{n:0,m:0\}/);
  });

  it("⑦ les cartes du jour passent par le filtre, et lui seul", () => {
    expect(SRC).toMatch(/const list=maSichtbareKarten\(eins,best,nurUnbest,week,name\)\.filter\(e=>e\.tag===d\)/);
    // une seule écriture du filtre : deux passoires divergeraient (n°636).
    expect(passoire(SRC, PLAN)).toEqual([]);
  });
  it("⑦ mutants : un 2e filtre, un consommateur qui contourne, Plan qui re-trie → rouge", () => {
    // un appel aux arguments différents (une autre passoire)
    expect(passoire(SRC.replace("karten:week?maSichtbareKarten(eins,best,nurUnbest,week,name):[]", "karten:week?maSichtbareKarten(eins,best,false,week,name):[]"), PLAN).length).toBeGreaterThan(0);
    // Plan (MQ2) reçoit les cartes sans le filtre
    expect(passoire(SRC.replace("karten:week?maSichtbareKarten(eins,best,nurUnbest,week,name):[]", "karten:week?eins:[]"), PLAN).length).toBeGreaterThan(0);
    // un 3e consommateur
    expect(passoire(SRC + "\nconst x=maSichtbareKarten(eins,best,nurUnbest,week,name);", PLAN).length).toBeGreaterThan(0);
    // Plan refait sa propre passoire sur les cartes du jour
    expect(passoire(SRC, PLAN.replace("const liste = karten.filter((e) => e.tag === d);", "const liste = karten.filter((e) => e.tag === d && bstVon(e).st === \"offen\");")).length).toBeGreaterThan(0);
  });

  it("⑧ le filtre ne referme jamais la semaine sur elle-même", () => {
    // la dernière confirmation vide la liste filtrée, et le bouton qui
    // rouvrirait tout disparaît avec elle (il ne s'affiche qu'à n<m).
    const k = korps("maSichtbareKarten");
    expect(k).toMatch(/return offen\.length\?offen:eins/);
    expect(korps("MaBestZaehler")).toMatch(/\{n<m&&/);
  });

  it("⑨ « unbestätigt » et non « offen » — un refus motivé est une réponse", () => {
    const k = korps("MaBestZaehler");
    expect(k).toContain('tt("Nur unbestätigte zeigen")');
    expect(k).toContain('tt("Alle zeigen")');
    expect(k).toContain('tt("Schichten bestätigt")');
    expect(k, "le filtre ne doit pas s'appeler « offen »").not.toContain('tt("Nur offene zeigen")');
  });
});


