// ============================================================
//  BUGS-947 · L01 · S014-6 (HIGH) — LE BULLETIN DE PAIE PARTAIT CHEZ
//  QUELQU'UN QUE LA LISTE NE MONTRAIT MEME PLUS.
//
//  LohnView a un champ de recherche et une liste déroulante. La recherche
//  rétrécissait les OPTIONS (`mas.filter(m=>passt(m.name))`) sans toucher
//  à `sel` — et c'est `sel` que `up()` lit pour ranger le fichier
//  (`maId:sel`) et pour envoyer la cloche (`an:"ma:"+sel`).
//
//  Le geste est ordinaire : on tape « Ali », la liste ne montre plus que
//  lui, on choisit le fichier, on envoie. `sel` valait encore
//  `mas[0].id`, le premier salarié de la maison. Un document privé — une
//  fiche de paie — était rangé pour lui et annoncé à lui.
//
//  Deux verrous, parce qu'un seul se contourne :
//    1. la recherche REALIGNE `sel` sur ce qu'elle laisse voir ;
//    2. `up()` redemande, juste avant d'écrire, que sa cible soit encore
//       visible — et se taire n'est pas une réponse : il le DIT, avec un
//       libellé qui existe déjà (« Kein Mitarbeiter gefunden »).
// ============================================================
import { describe, expect, it } from "vitest";
import { koerperAb } from "../../_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive (_fenster.js porte la loi)
import { readFileSync } from "node:fs";
import { sichtbareWahl, wahlIstSichtbar, passtZurSuche } from "../../../lib/bugs947/sichtbareWahl.js";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

describe("S014-6 · la regle, rejouee sur de vraies donnees", () => {
  const mas = [{ id: "b", name: "Bernd Meier" }, { id: "a", name: "Ali Yilmaz" }];

  it("LE DEFAUT, mot pour mot : « Ali » cherche, Bernd encore selectionne", () => {
    // L'ancien code gardait sel tel quel : la cible restait "b".
    // La regle neuve la deplace sur le seul visible.
    expect(sichtbareWahl(mas, "Ali", "b")).toBe("a");
    // Et le geste refuse d'ecrire tant que la cible est invisible.
    expect(wahlIstSichtbar(mas, "Ali", "b")).toBe(false);
  });

  it("une selection ENCORE visible ne bouge pas", () => {
    expect(sichtbareWahl(mas, "Ali", "a")).toBe("a");
    expect(sichtbareWahl(mas, "", "b")).toBe("b");
    expect(wahlIstSichtbar(mas, "", "b")).toBe(true);
  });

  it("un filtre qui ne laisse PERSONNE ne laisse aucune cible", () => {
    expect(sichtbareWahl(mas, "zzz", "b")).toBe("");
    expect(wahlIstSichtbar(mas, "zzz", "b")).toBe(false);
  });

  it("un salarie retire de la liste ne reste pas une cible", () => {
    expect(sichtbareWahl([{ id: "a", name: "Ali Yilmaz" }], "", "b")).toBe("a");
    expect(sichtbareWahl([], "", "b")).toBe("");
  });

  it("le filtre est le MEME que celui de l'ecran : casse ignoree, sous-chaine", () => {
    expect(passtZurSuche("Ali Yilmaz", "aL")).toBe(true);
    expect(passtZurSuche("Ali Yilmaz", "yilm")).toBe(true);
    expect(passtZurSuche("Ali Yilmaz", "")).toBe(true);
    expect(passtZurSuche(null, "a")).toBe(false);
  });
});

describe("S014-6 · les deux verrous sont bien poses dans l'ecran", () => {
  it("la recherche de LohnView realigne la selection", () => {
    expect(APP).not.toContain('placeholder={tt("Mitarbeiter suchen …")} onChange={e=>setQ(e.target.value)}/></div>');
    expect(APP).toContain('onChange={e=>{setQ(e.target.value);setSel(s=>sichtbareWahl(mas,e.target.value,s));}}/></div>');
  });

  it("up() redemande que sa cible soit visible, et le DIT", () => {
    const i = APP.indexOf("const up=async()=>{const f=fRef.current?.files?.[0];");
    expect(i, "LohnView.up doit exister").toBeGreaterThan(-1);
    const corps = koerperAb(APP, i);
    expect(corps).toContain('if(!sel||!wahlIstSichtbar(mas,q,sel))return toast(tt("Kein Mitarbeiter gefunden"),"warn");');
    // La cible n'est lue qu'APRES la garde.
    expect(corps.indexOf("wahlIstSichtbar")).toBeLessThan(corps.indexOf("maId:sel"));
    expect(corps.indexOf("wahlIstSichtbar")).toBeLessThan(corps.indexOf('an:"ma:"+sel'));
  });

  it("le libelle du refus existe deja dans i18n — aucune cle neuve", () => {
    const I18N = readFileSync(new URL("../../../i18n.js", import.meta.url), "utf8");
    expect(I18N).toContain('"Kein Mitarbeiter gefunden"');
  });
});
