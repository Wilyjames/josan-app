// Reprise 19.11.2026 (audit M6, oublis m4/a/u-app3-c-1111) — App.jsx : chaque changement visible derrière une clé AUS.
//  ui:material_woche_verbrauch_1119 : D7 (une ligne par Material et Baustelle), material-4 (bandeau ANNULLIERT = semaine
//  affichée), material-6 (verbrauch30 produit des mouvements). AUS = la prod du 19.11.
//  lohn:toggleab_garde_1119 : L26 (abgerechnet ne bouge plus dans un mois clos) + L28 (l'id de LA fiche). AUS = la prod.
//  E1 (rappels onPlanMengeAendern) N'EST PAS repris : MaterialAktionSheet envoie déjà le TOTAL (planMengeNachAusgabe).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync("src/legacy/App.jsx", "utf8");
const KM = '((kastenKarte()||{})["ui:material_woche_verbrauch_1119"]==="an")';
const KL = '((kastenKarte()||{})["lohn:toggleab_garde_1119"]==="an")';

describe("reprise 19.11 · App.jsx, clés AUS", () => {
  it("material-4 : sans la clé, le bandeau garde toutes les annulations (comme la prod)", () => {
    expect(APP).toContain(`const stornoMat=useMemo(()=>week&&${KM}?stornoMatAlle.filter(v=>v.tag===week.tag):stornoMatAlle,[stornoMatAlle,week]);`);
  });
  it("material-6 : sans la clé, verbrauch30 reste a.verbrauch30", () => {
    expect(APP).toContain(`verbrauch30:!${KM}?a.verbrauch30:Array.isArray(mat.bewegungen)?`);
  });
  it("D7 : sans la clé, le filtre laisse tout passer", () => {
    expect(APP).toContain(`.filter(((s)=>v=>{if(!${KM})return true;`);
  });
  it("L26 : le refus en mois clos et la case grisée seulement sous la clé", () => {
    expect(APP).toContain(`if(${KL}&&((lohnAb[mk]||{}).zu||lohnMonatZentralZu))return toast(`);
    expect(APP).toContain(`disabled={${KL}&&(!!(lohnAb[mk]||{}).zu||lohnMonatZentralZu)}`);
  });
  it("L28 : l'id de la fiche seulement sous la clé ET le serveur", () => {
    expect(APP).toContain(`const lohnUuid=${KL}&&(kastenKarte()||{})["lohn.ma_uuid_eindeutig"]==="ein";`);
  });
  it("E1 non repris : les deux porteurs posent la quantité reçue telle quelle (la feuille envoie le TOTAL)", () => {
    expect(APP).not.toContain("(Number(menge)||0)-(Number(v.menge)||0)");
  });
  it("T05 : la cloche en plus (Sakra / Einsatzleitung) seulement sous zeit:ist_bestreiten_1119", () => {
    expect(APP).toContain('...(((kastenKarte()||{})["zeit:ist_bestreiten_1119"]==="an")&&typ==="reklamation"&&Array.isArray(payload.glockeAuch)?');
  });
});
