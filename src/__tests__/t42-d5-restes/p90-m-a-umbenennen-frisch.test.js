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
//  ── L'ARBITRAGE, ET CE QU'IL A DONNÉ ──────────────────────────────────────
//  Le correctif a d'abord été retiré : il cassait un témoin d'un autre lot,
//    src/__tests__/ma-erreichbarkeit/tour10-t9-majeurs.test.js:110-119
//    « épingle : la liste part AVANT la clé neuve de state:wa, et la clé ne
//      bouge pas si la liste est refusée »
//  qui n'épinglait pas un COMPORTEMENT mais un TEXTE : il exigeait, mot pour
//  mot, `…if(n===null){…return;}if(p.zahlen.wa)setWaState(p.wa);});`, et
//  comptait les occurrences de `setWaState(p.wa)`. Le correctif garde l'ordre
//  (la liste d'abord), garde le retour sur refus, ne touche pas la voie AUS —
//  mais il change ce texte, et aucune forme ne passait, pas même derrière un
//  interrupteur neuf : la chaîne exigée ne laissait aucune place.
//  Le témoin n'étant pas dans mon couloir (C-PLAN-b = einsatzsteuerung +
//  bestaetigung), la question est partie en DEMANDE.
//
//  DÉCISION M4 (14.11, 16:54Z) : RÉ-ANCRAGE EXPLICITE du témoin tour10
//  DANS P90. Le texte épinglé change PAR DESSEIN, la raison est écrite dans
//  le banc, et AUCUNE assertion n'est retirée — deux chaînes sont ré-ancrées,
//  trois assertions NEUVES prennent la suite en tenant le COMPORTEMENT
//  (écriture fonctionnelle, karteUmhaengen, voie AUS intacte), pour que ce
//  témoin n'ait plus à être ré-ancré à la prochaine forme.
//  Le correctif est donc rendu au dépôt : travail/M4/lignes/T42/P3-P90.txt
//  reprend la ligne 3050 et son import (ligne 71). Les trois essais ci-dessous
//  sont rallumés.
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

describe("P90 · m-a — le renommage écrit l'heure d'envoi sur la carte fraîche", () => {
  it("⓪ LE DÉFAUT EST FERMÉ : p.wa est toujours calculé AVANT l'attente, mais il n'est plus écrit APRÈS", () => {
    //  Cet essai constatait le défaut tant que le correctif attendait
    //  l'arbitrage. Il est RETOURNÉ, pas effacé : il atteste désormais que la
    //  chose est close, au même endroit et par la même lecture.
    const l = GESTE();
    const calcul = l.indexOf("umbenennenPlan({");
    const attente = l.indexOf("waOhneUmhaengen(alt,neu,mid)");
    expect(calcul, "p.wa est toujours calculé en tête du geste").toBeGreaterThan(-1);
    expect(attente, "et l'attente serveur vient toujours après").toBeGreaterThan(calcul);
    const dansLeThen = l.slice(attente, l.indexOf("}else", attente));
    expect(dansLeThen, "mais ce n'est plus cette carte-là qui s'écrit après l'attente")
      .not.toMatch(/setWaState\(p\.wa\)/);
  });

  it("④ la fonction pure du correctif fait bien le travail attendu (hors écran)", () => {
    const karte = { "2026-W47_ma-a test": "2026-11-10T08:00:00.000Z" };
    const r = karteUmhaengen(karte, "MA-A Test", "MA-A2 Test");
    expect(r.zahl, "une clef déplacée").toBe(1);
    expect(r.karte["2026-W47_ma-a2 test"], "l'heure suit le nom neuf").toBe("2026-11-10T08:00:00.000Z");
  });

  it("⑤ la voie SYNCHRONE garde p.wa — rien ne s'écrit entre le calcul et l'écriture", () => {
    const l = GESTE();
    const sansMae = l.slice(l.indexOf("}else", l.indexOf("waOhneUmhaengen(alt,neu,mid)")));
    expect(sansMae, "hors mae:client, la carte déjà calculée reste la bonne")
      .toMatch(/else if\(p\.zahlen\.wa\)setWaState\(p\.wa\)/);
  });

  //  ── Les essais du correctif, rallumés après l'arbitrage du 14.11 16:54Z.
  it("① dans le `.then` de waOhneUmhaengen, plus de `setWaState(p.wa)`", () => {
    const l = GESTE();   //  la voie synchrone (sans mae:client) n'est pas visée : voir ⑤
    const ap = l.indexOf("waOhneUmhaengen(alt,neu,mid)");
    expect(ap, "l'attente existe").toBeGreaterThan(-1);
    const dansLeThen = l.slice(ap, l.indexOf("}else", ap));
    expect(dansLeThen, "la carte calculée avant l'attente n'est plus écrite telle quelle")
      .not.toMatch(/setWaState\(p\.wa\)/);
  });

  it("② il rejoue le renommage sur la valeur du moment", () => {
    const l = GESTE();
    const ap = l.indexOf("waOhneUmhaengen(alt,neu,mid)");
    const apres = l.slice(ap, l.indexOf("}else", ap));
    expect(apres, "forme fonctionnelle + karteUmhaengen (la fonction d'umbenennenPlan)")
      .toMatch(/setWaState\(\s*\(\s*\w+\s*\)\s*=>\s*karteUmhaengen\(/);
  });

  it("③ karteUmhaengen est importée dans App.jsx", () => {
    expect(APP, "l'import existe, posé sur la ligne qui porte déjà umbenennenPlan")
      .toMatch(/import \{[^}]*karteUmhaengen[^}]*\} from "\.\.\/lib\/bugs947\/umbenennen\.js"/);
  });
});
