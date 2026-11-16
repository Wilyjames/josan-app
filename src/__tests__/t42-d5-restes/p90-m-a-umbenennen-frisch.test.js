// ============================================================
//  LAUF 4 · P3 P90 (train 42) · m-a — AU RENOMMAGE, L'HEURE D'ENVOI EST
//  RÉÉCRITE DEPUIS UNE CARTE CALCULÉE AVANT L'ATTENTE.
//
//  ÉTAT AU 14.11 : DÉFAUT CONSTATÉ, CORRECTIF EN ATTENTE D'ARBITRAGE.
//  Lire le bloc « LE BLOCAGE » plus bas avant de toucher à ce fichier.
//
//  LA PREUVE (audit mae tour 4, PREUVE-T10.md:30, ORDRES-LOT-18) :
//    « m-a : au renommage hors ligne, setWaState part sur une valeur calculée
//      avant l'attente. »
//
//  LE CHEMIN. `mitarbeiterUmbenennen` appelle d'abord `umbenennenPlan({… wa:
//  waState …})`, qui rend `p.wa` : la carte des heures d'envoi, renommée, telle
//  qu'elle était À CET INSTANT. Puis, sous mae:client, il ATTEND
//  `waOhneUmhaengen(alt,neu,mid)` — une lecture-écriture serveur — et c'est
//  seulement dans le `.then` qu'il écrit `setWaState(p.wa)`.
//
//  CE QUE ÇA COÛTE. Entre les deux, il y a un aller-retour réseau. Le temps
//  réel ou un second onglet a pu poser l'heure d'envoi d'une AUTRE cellule :
//  `p.wa` ne la contient pas, et l'écrire efface cette heure-là. La cellule
//  repasse alors pour « jamais envoyée » — donc un plan renvoyé à quelqu'un qui
//  l'a déjà reçu.
//
//  LA RÈGLE DE LA MAISON (BUGS-947 L01) : on écrit sur la valeur FRAÎCHE. Ici,
//  cela veut dire rejouer le renommage sur la carte du moment — `karteUmhaengen`
//  est justement la fonction pure que `umbenennenPlan` emploie pour `wa`
//  (umbenennen.js:136), donc la règle resterait UNE, au même endroit.
//
//  ── LE BLOCAGE ────────────────────────────────────────────────────────────
//  Le correctif a été écrit, posé et MESURÉ. Il casse un témoin d'un autre lot :
//    src/__tests__/ma-erreichbarkeit/tour10-t9-majeurs.test.js:110-119
//    « épingle : la liste part AVANT la clé neuve de state:wa, et la clé ne
//      bouge pas si la liste est refusée »
//  Ce témoin n'épingle pas un COMPORTEMENT mais un TEXTE : il exige, mot pour
//  mot, `…if(n===null){…return;}if(p.zahlen.wa)setWaState(p.wa);});`, et compte
//  les occurrences de `setWaState(p.wa)`. Le correctif garde l'ordre (liste
//  d'abord), garde le retour sur refus, et ne touche pas la voie AUS — mais il
//  change ce texte-là. AUCUNE forme du correctif ne passe ce témoin, pas même
//  derrière un interrupteur neuf : la chaîne exigée ne laisse pas de place.
//  On ne retire pas l'assertion d'un autre lot sans arbitrage, et le témoin
//  n'est pas dans mon couloir (C-PLAN-b = einsatzsteuerung + bestaetigung).
//  → DEMANDE envoyée à M4, copie M3. La ligne App.jsx 3050 a été RETIRÉE du
//    dépôt travail/M4/lignes/T42/P3-P90.txt en attendant la réponse.
//  Les trois essais du correctif sont gardés ci-dessous en `it.skip` : rien
//  n'est effacé, ils se rallument d'un mot le jour de l'arbitrage.
// ============================================================
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { karteUmhaengen } from "../../lib/bugs947/umbenennen.js";

const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
const GESTE = () => {
  const i = APP.indexOf("const mitarbeiterUmbenennen=(mid,alt,neu)=>{");
  expect(i, "le geste existe").toBeGreaterThan(-1);
  return APP.slice(i, APP.indexOf("\n", i));
};

describe("P90 · m-a — le défaut est constaté, le correctif attend un arbitrage", () => {
  it("⓪ LE DÉFAUT EST BIEN LÀ : p.wa est calculé AVANT l'attente, et écrit APRÈS", () => {
    const l = GESTE();
    const calcul = l.indexOf("umbenennenPlan({");
    const attente = l.indexOf("waOhneUmhaengen(alt,neu,mid)");
    expect(calcul, "p.wa est calculé en tête du geste").toBeGreaterThan(-1);
    expect(attente, "l'attente serveur vient après").toBeGreaterThan(calcul);
    const dansLeThen = l.slice(attente, l.indexOf("}else", attente));
    expect(dansLeThen, "et c'est bien la carte d'AVANT qui est écrite APRÈS l'attente")
      .toMatch(/setWaState\(p\.wa\)/);
  });

  it("④ la fonction pure du correctif fait bien le travail attendu (hors écran)", () => {
    const karte = { "2026-W47_marek wolf": "2026-11-10T08:00:00.000Z" };
    const r = karteUmhaengen(karte, "Marek Wolf", "Marek Wolff");
    expect(r.zahl, "une clef déplacée").toBe(1);
    expect(r.karte["2026-W47_marek wolff"], "l'heure suit le nom neuf").toBe("2026-11-10T08:00:00.000Z");
  });

  it("⑤ la voie SYNCHRONE garde p.wa — rien ne s'écrit entre le calcul et l'écriture", () => {
    const l = GESTE();
    const sansMae = l.slice(l.indexOf("}else", l.indexOf("waOhneUmhaengen(alt,neu,mid)")));
    expect(sansMae, "hors mae:client, la carte déjà calculée reste la bonne")
      .toMatch(/else if\(p\.zahlen\.wa\)setWaState\(p\.wa\)/);
  });

  //  ── Les essais du correctif. Rien n'est effacé : ils attendent l'arbitrage
  //     sur le témoin tour10-t9-majeurs.test.js:110-119 (voir LE BLOCAGE).
  it.skip("① dans le `.then` de waOhneUmhaengen, plus de `setWaState(p.wa)`", () => {
    const l = GESTE();   //  la voie synchrone (sans mae:client) n'est pas visée : voir ⑤
    const ap = l.indexOf("waOhneUmhaengen(alt,neu,mid)");
    expect(ap, "l'attente existe").toBeGreaterThan(-1);
    const dansLeThen = l.slice(ap, l.indexOf("}else", ap));
    expect(dansLeThen, "la carte calculée avant l'attente n'est plus écrite telle quelle")
      .not.toMatch(/setWaState\(p\.wa\)/);
  });

  it.skip("② il rejoue le renommage sur la valeur du moment", () => {
    const l = GESTE();
    const ap = l.indexOf("waOhneUmhaengen(alt,neu,mid)");
    const apres = l.slice(ap, l.indexOf("}else", ap));
    expect(apres, "forme fonctionnelle + karteUmhaengen (la fonction d'umbenennenPlan)")
      .toMatch(/setWaState\(\s*\(\s*\w+\s*\)\s*=>\s*karteUmhaengen\(/);
  });

  it.skip("③ karteUmhaengen est importée dans App.jsx", () => {
    expect(APP, "l'import existe, posé sur la ligne qui porte déjà umbenennenPlan")
      .toMatch(/import \{[^}]*karteUmhaengen[^}]*\} from "\.\.\/lib\/bugs947\/umbenennen\.js"/);
  });
});
