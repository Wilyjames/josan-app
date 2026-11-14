// ============================================================
//  LAUF 4 · P3 P98 (train 42) — A12 m1/m2 : LA PART DE L'HÔTE (App.jsx).
//
//  LES DEUX RÉSERVES, MOT POUR MOT
//  (preuves-dispoteam-modern-a:PREUVE-A12-GESTE-A.md:6, 07.11.2026) :
//    m1 — « en "ablehnen", un refus de l'hôte ne doit pas arrêter les
//          Schichten suivantes »
//    m2 — « un seul motif pour tout l'avis, pas une boîte par Schicht »
//  Relevées « PAS EN PROD » (ORDRES-LOT-15:72-73), la part App.jsx « bloquée
//  sans jeton ».
//
//  CE QUE LA MESURE A MONTRÉ. La part App.jsx EST POSÉE dans le candidat 42 :
//  les trois remplacements décrits par
//  docs/AUTOPILOT/VT2609/LAUF-4/NOTIF-BOUT-EN-BOUT/A12-HOTE-PROTOKOLL2.md
//  (lignes 19838, 19874, 19879 de App.jsx) y sont, mot pour mot.
//
//  ALORS POURQUOI CE BANC. Parce que RIEN ne le tenait. Le banc du lot
//  (notif-bout-en-bout/a12-mineurs-protokoll.test.js) juge la CLOCHE contre un
//  hôte SIMULÉ — « Hôte simulé = la forme du correctif App.jsx proposé », dit
//  son en-tête. Il reste vert même si le vrai hôte d'App.jsx n'a jamais été
//  posé, ou s'il repart. C'est exactement la situation que l'audit a relevée :
//  une moitié du contrat tenue par un banc, l'autre par personne.
//  Ce banc-ci tient l'autre moitié : il lit le VRAI hôte, et il épingle le
//  contrat qui relie les deux fichiers.
//
//  CE QUE COÛTAIT LE DÉFAUT. Une cloche groupée porte N Schichten. En
//  « Ablehnen » :
//    · sans m1, le premier refus de l'hôte (une Schicht déjà passée, une
//      Schicht sortie du plan) arrêtait la boucle : les Schichten SUIVANTES
//      restaient sans réponse, sans que personne le dise. L'Einsatzleitung
//      croyait l'homme muet sur des jours auxquels il n'a jamais pu répondre.
//    · sans m2, chaque Schicht rouvrait la boîte du motif. Sur un téléphone
//      de chantier, cinq boîtes à remplir pour un seul refus, c'est un refus
//      abandonné en route.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { ABGEBROCHEN, gruppeEntscheiden } from "../../modules/notifications/schichtGruppe.js";

const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");

/** Le geste de l'hôte dans App.jsx : de `onEntscheidung={async(n,kind` jusqu'à
 *  la fin de sa ligne (App.jsx est écrit en lignes longues). */
const HOTE = (() => {
  const i = APP.indexOf("onEntscheidung={async(n,kind");
  expect(i, "le geste de l'hôte existe").toBeGreaterThan(-1);
  return APP.slice(i, APP.indexOf("\n", APP.indexOf("grund=a.text.trim();", i)));
})();

describe("P98 · le VRAI hôte d'App.jsx parle le protocole 2", () => {
  it("① il annonce le protocole 2 — sans quoi la cloche garde la règle d'avant", () => {
    expect(HOTE, "opt est reçu et le protocole posé dès l'entrée")
      .toMatch(/onEntscheidung=\{async\(n,kind,opt=\{\}\)=>\{opt\.protokoll=2;/);
  });

  it("② m2 — UN SEUL motif pour tout l'avis : la boîte ne rouvre pas", () => {
    expect(HOTE, "le motif déjà saisi sert aux Schichten suivantes")
      .toMatch(/const a=opt\.grund\?\{ok:true,text:opt\.grund\}:await frage\(\{titel:tt\("Schicht ablehnen\?"\)/);
    expect(HOTE, "et il est gardé pour elles").toContain("opt.grund=a.text.trim();");
  });

  it("③ m1 — l'ABANDON se dit, et il ne se confond pas avec un refus", () => {
    expect(HOTE, "boîte fermée → abgebrochen, pas false")
      .toContain('if(!a.ok)return "abgebrochen";');
  });

  it("④ les refus de l'HÔTE restent `false` — ce sont eux qui ne doivent plus tout arrêter", () => {
    //  nurLesen, Schicht sortie du plan, Schicht passée : trois refus de
    //  l'hôte. Ils gardent `false` ; c'est la cloche qui, sous le protocole 2,
    //  ne s'arrête plus sur eux.
    expect((HOTE.match(/return false;/g) || []).length, "les refus de l'hôte sont toujours là")
      .toBeGreaterThanOrEqual(3);
  });

  it("⑤ LE CONTRAT ENTRE LES DEUX FICHIERS : le mot est le même des deux côtés", () => {
    //  Un contrat qui passe par une chaîne de caractères se casse en silence.
    //  Ici il est épinglé : la cloche attend EXACTEMENT ce que l'hôte renvoie.
    expect(ABGEBROCHEN, "la cloche attend « abgebrochen »").toBe("abgebrochen");
    expect(HOTE, "et l'hôte renvoie ce mot-là").toContain(`return "${ABGEBROCHEN}";`);
  });

  it("⑥ BOUT EN BOUT : un hôte de la forme EXACTE d'App.jsx tient m1 et m2", async () => {
    //  On rejoue le contrat avec la forme lue ci-dessus : opt.protokoll=2,
    //  motif réutilisé, abandon distinct, refus de l'hôte en `false`.
    const n = { ziel: { schichten: [0, 1, 2].map((tag) => ({ block: 0, tag, pi: 0 })) } };
    let boites = 0; const vues = []; const repondues = [];
    const hote = (vorbei) => async (avis, kind, opt) => {
      opt.protokoll = 2;
      const t = avis.ziel && avis.ziel.tag;
      vues.push(t);
      if (vorbei.includes(t)) return false;                                 // refus de l'hôte
      if (!opt.grund) { boites++; opt.grund = "krank"; }                    // la boîte, une seule fois
      repondues.push(t);
      return true;
    };
    //  m1 : la Schicht 0 est refusée par l'hôte ; 1 et 2 doivent être vues
    //  QUAND MÊME, et recevoir leur réponse.
    const r = await gruppeEntscheiden(n, "ablehnen", hote([0]));
    expect(vues, "m1 : la boucle ne s'arrête pas au refus de l'hôte").toEqual([0, 1, 2]);
    expect(repondues, "et les suivantes reçoivent bien leur réponse").toEqual([1, 2]);
    expect(boites, "m2 : la boîte du motif ne s'est ouverte qu'UNE fois").toBe(1);
    expect(r, "mais toutes n'ont pas abouti, et c'est dit").toBe(false);
  });

  it("⑦ et l'abandon, lui, arrête TOUT — l'homme a fermé la boîte", async () => {
    const n = { ziel: { schichten: [0, 1].map((tag) => ({ block: 0, tag, pi: 0 })) } };
    const vus = [];
    const hote = async (avis, kind, opt) => {
      opt.protokoll = 2;
      vus.push(avis.ziel.tag);
      return ABGEBROCHEN;
    };
    expect(await gruppeEntscheiden(n, "ablehnen", hote)).toBe(false);
    expect(vus, "on s'arrête à la première").toEqual([0]);
  });
});
