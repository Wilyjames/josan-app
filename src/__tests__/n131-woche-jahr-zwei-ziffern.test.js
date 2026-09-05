// ============================================================
//  13.08 · DÉFAUT n°131 — « ELLE EXISTE DÉJÀ », ET C'ÉTAIT FAUX.
//
//  TEST 9 (planification longue durée) demande d'aller jusqu'à cent ans.
//  Mesuré en production : +6 mois, +2 ans, +10 ans et +50 ans s'ajoutent
//  proprement — `10.08-16.08.76` existe. À +100 ans, rien ne se crée et
//  l'écran répond « Woche existiert schon ».
//
//  C'est faux, et c'est ce qui compte. Le tag d'une semaine porte l'année sur
//  DEUX chiffres (`dateTagLabel` → `String(getFullYear()).slice(2)`), et ce
//  tag est la CLÉ du magasin : `plan:week:10.08-16.08.26`. Une semaine de 2126
//  produit exactement le tag d'une semaine de 2026. L'app ne voyait pas une
//  année lointaine — elle voyait la semaine de 2026, déjà là.
//
//  LE VRAI RISQUE n'est pas de planifier en 2126, personne ne le fera. C'est
//  qu'une faute de frappe sur l'année mène silencieusement sur une AUTRE
//  semaine, celle-là bien réelle et pleine de monde.
//
//  On ne change pas le format : ce tag est l'identité de toutes les semaines
//  déjà stockées, et migrer pour un cas centenaire coûterait plus que ça ne
//  protège. On refuse ce qu'on ne sait pas représenter, et on dit pourquoi.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { weekTagFor } from "../lib/dates.js";

const APP = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");

describe("n°131 · la collision de tag, prouvée", () => {
  it("① 2026 et 2126 produisent LE MÊME tag — la cause, mesurée", () => {
    const a = weekTagFor(new Date(2026, 7, 10));
    const b = weekTagFor(new Date(2126, 7, 10));
    expect(a).toBe("10.08-16.08.26");
    expect(b, "deux chiffres ne distinguent pas deux siècles").toBe(a);
  });

  it("② …alors que 2076 reste distinct — le défaut n'apparaît qu'à 100 ans", () => {
    expect(weekTagFor(new Date(2076, 7, 10))).toBe("10.08-16.08.76");
    expect(weekTagFor(new Date(2076, 7, 10))).not.toBe(weekTagFor(new Date(2026, 7, 10)));
  });
});

describe("n°131 · l'app refuse ce qu'elle ne sait pas représenter", () => {
  it("③ la borne est posée, et nommée", () => {
    expect(APP).toMatch(/const JAHR_MIN=2000,JAHR_MAX=2099/);
  });

  it("④ `addWeek` rend un CODE, pas un booléen", () => {
    // 05.09.2026 (verificateur de la vague « front-end premium ») — LA FENETRE
    // DEVIENT LA FONCTION. Le motif lisait 900 caracteres apres « const
    // addWeek= » ; le scenario S97 a commente, DANS le corps, pourquoi une
    // ecriture qui echoue doit le dire. Les trois codes de retour n'ont pas
    // bouge d'un caractere, mais le troisieme etait passe au-dela du 900e. On
    // lit desormais la fonction ENTIERE, jusqu'a la declaration suivante : la
    // mesure porte plus loin qu'avant, pas moins.
    const i0 = APP.indexOf("const addWeek=");
    const reste = APP.slice(i0 + 14);
    const fin = reste.search(/\n {2}(?:const |function |\/\/ )/);
    const b = APP.slice(i0, i0 + 14 + (fin > 0 ? fin : 900));
    expect(b).toMatch(/if\(j<JAHR_MIN\|\|j>JAHR_MAX\)return "jahr"/);
    expect(b).toMatch(/return created\?"ok":"existiert"/);
    expect(b, "une date illisible n'est pas une semaine existante").toMatch(/return "ungueltig"/);
  });

  it("⑤ les DEUX écrans distinguent les trois refus", () => {
    // Le second appelant faisait `addWeek(...) && toast("angelegt")`. Toute
    // chaîne étant truthy, il aurait annoncé « angelegt » sur un refus — le
    // premier écran de l'app aurait dit le contraire de ce qui s'est passé.
    const n = (APP.match(/if\(r==="jahr"\)toast/g) || []).length;
    expect(n, "les deux boutons « Woche anlegen »").toBe(2);
    expect(APP, "plus aucun && sur le retour d'addWeek")
      .not.toMatch(/addWeek\(newMon\)&&toast/);
  });

  it("⑥ le motif du refus dit la VRAIE raison", () => {
    expect(APP).toMatch(/Nur Jahre von 2000 bis 2099 — die Wochen-Nummer trägt zwei Ziffern\./);
  });

  it("⑦ « existiert schon » reste — pour le cas où c'est vrai", () => {
    expect(APP).toMatch(/else toast\(tt\("Woche existiert schon"\),"warn"\)/);
  });
});
