// ============================================================
//  LAUF 4 · D1 · LA PORTE AVANT LE GESTE — LE BANC ROUGE DE LA FORME ①.
//
//  15.10.2026 · Ce banc est le ROUGE qui précède la correction. Il n'énonce
//  pas le défaut (c'est `d1-30` qui l'a mesuré, douze clauses) : il énonce
//  **ce que la forme ① doit rendre vrai**, et il doit donc être rouge
//  jusqu'à ce qu'elle soit posée. L'ordre est celui que Wilfrid a fixé :
//  d'abord le banc rouge qui le prouve, puis la correction, puis le vert.
//
//  LA FORME ① (approuvée par la coordination) : **appeler la porte AVANT le
//  `splice`, et l'écran l'attend.** Parce que les Bestätigungen sont clées
//  par POSITION (`b:t:p`), un refus qui arrive après le `splice` laisse la
//  réponse d'un homme désigner la MAUVAISE rangée — et c'est un décalage
//  MUET, que personne ne voit passer.
//
//  CE BANC MESURE DEUX CHOSES DE DEUX NATURES, ET IL LE DIT :
//    · la FORME du corps de `delPersonenZeile`, lue dans la source. Ce
//      n'est pas un pis-aller : le défaut EST un ordre d'instructions, et
//      un ordre se lit là où il est écrit. `d1-30 ④` mesure déjà l'ordre
//      fautif de la même façon.
//    · le COMPORTEMENT de la porte, rejoué pour de vrai — dont le fait qui
//      rend la clause ③ nécessaire : **la porte n'est pas idempotente.**
//      Deux appels décalent DEUX FOIS. Si le bloc détaché gardait son
//      appel après la pose, l'homme perdrait sa rangée deux fois au lieu
//      de zéro : la correction aurait fabriqué un défaut pire.
//
//  > **UNE PORTE QUI DÉCALE N'EST PAS IDEMPOTENTE : LA DÉPLACER DANS LE
//  > GESTE NE SUFFIT PAS, IL FAUT AUSSI RETIRER CELLE QU'ON Y LAISSE.**
//
//  ET CE QUE CE BANC NE TRANCHE PAS : **le Teamleiter DOIT-IL pouvoir ?**
//  La forme ① rend le refus honnête — elle ne décide pas du droit. Cette
//  question est chez Wilfrid, et elle reste ouverte après le vert.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sGet, sSet } from "../../lib/storage.js";
import { bestaetigungRepository } from "../../modules/bestaetigung/repository.js";
import { wKey } from "../../modules/bestaetigung/logic.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";

const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
const CONF2_KEY = "state:conf2";
const TAG = "07.12-13.12.26";
const BI = 3;

/** Le corps de `delPersonenZeile`, lu et non cité de mémoire. */
const CORPS = (() => {
  const d = APP.indexOf("const delPersonenZeile=async(bi,pi)=>{");
  return APP.slice(d, APP.indexOf("\n  const ", d + 10));
})();

const iPorte = () => CORPS.indexOf("bestaetigungRepository.zeileEntfernt(");
const iSplice = () => CORPS.indexOf("w.blocks[bi].pers.splice(pi,1)");
const iDetache = () => CORPS.indexOf("(async()=>{try{");
const iNotif = () => CORPS.indexOf("meldeAenderung(bi,d)");
const iJournal = () => CORPS.indexOf("logEreignis({domaene:\"plan\"");

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  await sSet(CONF2_KEY, {
    [wKey(TAG, "Anna")]: { schichten: { [`b${BI}:t0:p1`]: { st: "bestaetigt" } } },
    [wKey(TAG, "Bert")]: { schichten: { [`b${BI}:t0:p3`]: { st: "bestaetigt" } } },
  });
});
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

const positionsDeBert = async () =>
  Object.keys(((await sGet(CONF2_KEY, {}))[wKey(TAG, "Bert")] || {}).schichten || {});

describe("① LA PORTE EST INTERROGÉE AVANT QUE L'ÉCRAN ÉCRIVE", () => {
  it("la porte est citée dans ce corps, et le `splice` aussi", () => {
    expect(iPorte(), "la porte").toBeGreaterThan(-1);
    expect(iSplice(), "le `splice`").toBeGreaterThan(-1);
  });

  it("et l'appel de la porte PRÉCÈDE le `splice`", () => {
    expect(iPorte()).toBeLessThan(iSplice());
  });

  it("l'écran l'ATTEND : `await` porté sur l'appel lui-même", () => {
    expect(CORPS).toContain("await bestaetigungRepository.zeileEntfernt(");
  });

  it("et cet appel n'est PLUS dans le bloc détaché", () => {
    const d = iDetache();
    expect(d, "le bloc détaché existe toujours (la Durchführung en a besoin)")
      .toBeGreaterThan(-1);
    expect(iPorte(), "mais la porte est appelée avant lui").toBeLessThan(d);
  });
});

describe("② LE REFUS EMPORTE LE GESTE ENTIER", () => {
  it("entre la porte et le `splice`, il y a un retour anticipé", () => {
    const entre = CORPS.slice(iPorte(), iSplice());
    expect(entre, "un `return` barre la route au `splice`").toContain("return");
  });

  it("le refus RENDU (`rb.refus`) arrête aussi — il n'est pas seulement journalisé", () => {
    const entre = CORPS.slice(iPorte(), iSplice());
    expect(entre, "le refus rendu est lu").toContain("refus");
  });

  it("ni notification : la porte précède `meldeAenderung`", () => {
    expect(iNotif(), "la notification est bien dans ce corps").toBeGreaterThan(-1);
    expect(iPorte()).toBeLessThan(iNotif());
  });

  it("ni journal : rien ne s'écrit au journal d'un geste refusé", () => {
    expect(iJournal(), "le journal est bien dans ce corps").toBeGreaterThan(-1);
    expect(iPorte()).toBeLessThan(iJournal());
  });
});

describe("③ ELLE N'EST APPELÉE QU'UNE FOIS — ET VOICI POURQUOI ÇA COMPTE", () => {
  it("POURQUOI : la porte N'EST PAS IDEMPOTENTE — deux appels décalent deux fois", async () => {
    expect(await positionsDeBert()).toEqual([`b${BI}:t0:p3`]);
    await bestaetigungRepository.zeileEntfernt(TAG, BI, 1, "Störung: doppelt erfasst");
    expect(await positionsDeBert(), "un appel : p3 → p2").toEqual([`b${BI}:t0:p2`]);
    await bestaetigungRepository.zeileEntfernt(TAG, BI, 1, "Störung: doppelt erfasst");
    expect(await positionsDeBert(), "DEUX appels : p2 → p1, la mauvaise rangée")
      .toEqual([`b${BI}:t0:p1`]);
  });

  it("DONC : une seule citation de la porte dans tout le corps", () => {
    const n = CORPS.split("bestaetigungRepository.zeileEntfernt(").length - 1;
    expect(n).toBe(1);
  });

  it("et le bloc détaché ne garde QUE la Durchführung", () => {
    const apres = CORPS.slice(iDetache());
    expect(apres, "plus de porte des Bestätigungen dedans")
      .not.toContain("bestaetigungRepository");
    expect(apres, "mais la réindexation des constats y reste")
      .toContain("state:durchfuehrung");
  });
});

describe("④ CE QUE L'HOMME LIT QUAND LE REFUS ARRIVE", () => {
  it("le message de la porte VOYAGE jusqu'à l'écran", () => {
    const entre = CORPS.slice(iPorte(), iSplice());
    expect(entre, "un toast part").toContain("toast(");
    expect(entre, "en erreur").toContain('"err"');
    expect(entre, "et il porte le mot de la porte, pas une histoire inventée")
      .toContain("e.message");
  });

  it("et ce mot-là NOMME le droit — mesuré sur la porte, pas supposé", async () => {
    setVerlaufAkteur({ name: "Tom Teamleiter", drole: "teamleiter" });
    let msg = "";
    try { await bestaetigungRepository.zeileEntfernt(TAG, BI, 1, "Störung: doppelt erfasst"); }
    catch (e) { msg = String((e && e.message) || ""); }
    expect(msg, "le refus lève bien").not.toBe("");
    expect(msg, "et sa phrase nomme la permission").toMatch(/Berechtigung/);
    expect(msg, "et le domaine gardé").toMatch(/Bereich/);
  });

  it("le chemin du refus ne parle plus de numérotation ni de rechargement", () => {
    const entre = CORPS.slice(iPorte(), iSplice());
    expect(entre, "pas de « Nummerierung » sur ce chemin").not.toContain("Nummerierung");
    expect(entre, "et pas de geste sans effet prescrit").not.toContain("neu laden");
  });
});
