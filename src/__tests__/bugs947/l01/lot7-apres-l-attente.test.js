// ============================================================
//  BUGS-947 · L01 · LOT 7 — CE QUI S'ECRIT APRES UNE ATTENTE
//
//  S013-4, S024-6, S025-3, S025-4, S026-1, S026-2, S027-1.
//
//  Une meme racine pour cinq d'entre eux : entre le rendu et la fin d'un
//  `await` (une question a l'homme, un televersement, une ecriture), la
//  valeur capturee au rendu a vieilli. La reecrire telle quelle ECRASE ce
//  qui est arrive entre-temps.
//
//  LE PIEGE DE LA MAISON, qui invalide le remede naif : neuf setters de ce
//  fichier sont des ENVELOPPES A MIROIR — ils prennent une valeur et
//  ecrivent aussi `spiegelSchreiben("state:…", v)`. Un `setX(p=>…)` y
//  aurait ecrit LA FONCTION dans le miroir. Ils passent desormais tous par
//  `frischerWert` (src/lib/bugs947/frischerWert.js), qui resout la mise a
//  jour AVANT l'ecriture du miroir ; c'est ce qui rend ces corrections
//  possibles, et c'est mesure dans frischerWert.test.js.
// ============================================================
import { describe, it, expect } from "vitest";
import { koerperAb } from "../../_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive (_fenster.js porte la loi)
import fs from "node:fs";
import { frischerWert } from "../../../lib/bugs947/frischerWert.js";
import { quelle } from "../../_quelle.js";   // T36 MaPlan (train 36) : App.jsx + écrans sortis (src/__tests__/_quelle.js)

const APP = quelle();

describe("S013-4 — l'envoi a tous n'ecrase plus ce qui est arrive pendant la question", () => {
  //  24.10.2026 · ordre de Proprietaire (« le bouton doit etre a cote du
  //  einsatzplan ») : le corps de l'envoi a demenage A L'IDENTIQUE dans le
  //  fabricant unique modules/einsatzsteuerung/planSenden.js, que l'ecran
  //  WhatsApp ET le bouton neuf du Wochenplan appellent. La lecon S013-4 se
  //  mesure donc LA-BAS ; App.jsx ne garde que la delegation.
  const SENDEN = fs.readFileSync(
    new URL("../../../modules/einsatzsteuerung/planSenden.js", import.meta.url), "utf8");

  it("la boite et les horloges d'envoi se posent sur la valeur fraiche", () => {
    // AUD-D05-G2-008 (04.11.2026) : le même appel porte en plus les refus de la semaine (statusMap) ; la boîte et les horloges restent celles de planSenden.js.
    expect(APP).toContain("const sendAll=()=>planAnAlleSenden({week,wi,hinweise,stammdaten:data.stammdaten,wochen:data.weeks,eins,setMsgs,setWaState,toast,statusMap:best.statusMap});");
    expect(SENDEN).toContain("setMsgs((p) => msgsOhneGleicheWiederholung(p, add)), \"state:msgs\")");   // W1-f (30.10) : le verdict est attendu
    expect(SENDEN).toContain("setWaState((p) => { const ws = { ...(p || {}) };");
    expect(SENDEN).not.toContain("setMsgs([...(msgs");
    expect(SENDEN).not.toContain("const ws={...waState};");
  });

  it("et le composant ne lit plus la valeur perimee du tout", () => {
    // `msgs` n'etait la QUE pour la recopier : la prop est partie avec.
    expect(APP).toContain("function WhatsAppExport({data,week,wi,hinweise,conf,setConf,waState,setWaState,toast,setMsgs,drole,go}){");
  });

  it("la resolution rend bien ce qui est arrive entre-temps", () => {
    // Le rendu a vu [A]. Pendant la question, B arrive. L'envoi ajoute C.
    const boite = { current: {} };
    const auRendu = [{ id: "A" }];
    frischerWert(boite, "msgs", [...auRendu, { id: "B" }]);        // B arrive
    const n = frischerWert(boite, "msgs", (p) => [...(p || []), { id: "C" }]);
    expect(n.map((x) => x.id)).toEqual(["A", "B", "C"]);
    // L'ancienne forme, qui repartait de la valeur du rendu :
    expect([...auRendu, { id: "C" }].map((x) => x.id)).toEqual(["A", "C"]);
  });
});

describe("S024-6 — le televersement d'un LN n'ecrase plus les jours voisins", () => {
  it("l'ecriture part de la valeur fraiche, pas de celle du rendu", () => {
    const i = APP.indexOf("tage.forEach(dd2=>{nn[lnKey(week.tag,lnForm.block,dd2)]=meta;});");
    expect(i).toBeGreaterThan(0);
    const l = APP.slice(APP.lastIndexOf("\n", i) + 1, APP.indexOf("\n", i));
    expect(l).toContain("setLnState(p=>{const nn={...(p||{})};");
    expect(l).not.toContain("const nn={...lnState};");
  });
});

describe("S025-3 — un fichier orphelin ne passe plus pour un retrait reussi", () => {
  // 28.10.2026 · R3.5.1 L-B1 — ANCRE DÉPLACÉE, PAS DÉSARMÉE (Inhaber-Entscheid
  // 28.10 14:5xZ : Rücknahmen erlaubt, ohne Lohnwirkung). L'annonce dit
  // désormais « nach Abschluss » dans un mois clos :
  // `toast(zuE?…:tt("LN entfernt"))`. Avant : l'ancre `toast(tt("LN entfernt"))`.
  const ENDE = "tt(\"LN entfernt\"));}}>";
  const i = APP.indexOf("Leistungsnachweis entfernen?");
  const corps = APP.slice(i, APP.indexOf(ENDE, i) + ENDE.length);

  it("l'effacement du fichier est ATTENDU", () => {
    // 30.10.2026 · K1-FILEINDEX (Inhaber « nettoie l'index ») — ANCRE DÉPLACÉE,
    // PAS DÉSARMÉE : le binaire part par `dateiEntfernen` (lib/files.js), qui
    // emporte aussi sa ligne de `state:fileindex`. Avant : `sSet("file:"+rec.fileId,null)`.
    const appel = "dateiEntfernen(rec.fileId)";
    // Un seul appel, et il est attendu : on compte, plutot que de se fier
    // a une negation qui se laisse prendre par « await sSet(… ».
    expect(corps.split(appel).length - 1).toBe(1);
    expect(corps).toContain("await " + appel + ";");
  });

  it("s'il echoue, on le dit et on n'enleve rien", () => {
    expect(corps).toMatch(/catch\(err\)\{return toast\(tt\(schreibFehlerText\(err\)\),"err"\);\}/);
    // le `return` precede l'ecriture de l'etat :
    expect(corps.indexOf("catch(err){return toast"))
      .toBeLessThan(corps.indexOf("setLnState(p=>{const nn="));
  });

  it("et « LN entfernt » ne s'annonce qu'apres l'ecriture", () => {
    expect(corps.indexOf("setLnState(p=>{const nn="))
      .toBeLessThan(corps.indexOf("toast(zuE?"));
    expect(corps.indexOf("toast(zuE?")).toBeGreaterThan(-1);
  });
});

describe("S025-4 — le LN d'un mois clos ne change plus d'etat", () => {
  // 28.10.2026 · R3.5.1 L-B1 — ZUSICHERUNG ANGEPASST, Inhaber-Entscheid
  // 28.10 11:40Z (« on doit toujours pouvoir envoyer les Leistungsnachweise à
  // tout moment … mais un Lohn fermé est fermé ») : « digital erfasst » est un
  // ENVOI de LN, il passe toujours. Il consulte toujours la clôture (même
  // autorité), mais pour DIRE « Lohnmonat MM/JJJJ geschlossen — keine
  // Lohnwirkung », plus pour refuser. Seul « entfernen » refuse encore.
  // Avant : `expect(n).toBe(2)`.
  // 28.10.2026 · Inhaber-Entscheid 14:5xZ (Rücknahmen erlaubt, ohne
  // Lohnwirkung) : « entfernen » ne refuse plus non plus ; il consulte la
  // clôture pour noter « nach Abschluss » (Verlauf + toast). Avant : `toBe(1)`.
  it("les DEUX gestes consultent la cloture du mois, comme saveIst", () => {
    const n = APP.split("if(mkL&&await abschlussRepository.istGeschlossen(mkL))return toast(").length - 1;
    expect(n).toBe(0);
    expect(APP).toContain("const zuL=mkL&&await abschlussRepository.istGeschlossen(mkL).catch(()=>false);");
    expect(APP).toContain("const zuE=mkL&&await abschlussRepository.istGeschlossen(mkL).catch(()=>false);");
  });

  it("le geste « digital erfasst » est devenu asynchrone pour pouvoir demander", () => {
    const i = APP.indexOf("{tt(\"digital erfasst ✓\")}");
    const l = APP.slice(APP.lastIndexOf("\n", i) + 1, APP.indexOf("\n", i));
    expect(l).toContain("onClick={async()=>{if(nurLesen)return sperrHinweis();");
    expect(l).toContain("const mkL=dd?monthKey(dd):null;");
    // et son ecriture est fonctionnelle, puisqu'elle suit une attente :
    expect(l).toContain("setLnState(p=>({...(p||{}),[key]:{st:\"digital\"");
  });

  it("le refus est dit, il n'est pas muet", () => {
    expect(APP).toContain("Monat abgeschlossen: keine Änderung mehr möglich.");
  });
});

describe("S026-1 — la fenetre de 30 minutes est verifiee a l'enregistrement", () => {
  const i = APP.indexOf("const t=clean(edT);if(!t)return;");
  const l = APP.slice(APP.lastIndexOf("\n", i) + 1, APP.indexOf("\n", i));

  it("l'OK rejuge la fenetre, et la lecture seule", () => {
    // 16.10.2026 — CE CAS EPINGLAIT LE LITTERAL de la garde, et la garde a
    // grandi : ses deux refus DISENT maintenant leur motif et laissent
    // l'editeur ouvert, parce que la refermer jetait la frappe sans un mot
    // (voir relecture-oubli-d-etat-et-refus-muet.test.js). Le FAIT garde est
    // le meme : les deux conditions sont rejugees A L'ENREGISTREMENT, et
    // aucune des deux ne laisse passer une ecriture.
    expect(l).toContain("if(nurLesen)return sperrHinweis();");
    expect(l).toContain("new Date()-new Date(m.ts)>=30*60000");
    const iN = l.indexOf("nurLesen"), iW = l.indexOf("30*60000"), iS = l.indexOf("setMsgs(");
    expect(iN).toBeGreaterThan(-1);
    expect(iW, "la fenetre n'est plus jugee ici").toBeGreaterThan(iN);
    expect(iS, "un refus peut encore atteindre l'ecriture").toBeGreaterThan(iW);
  });

  it("et l'ecriture est fonctionnelle", () => {
    expect(l).toContain("setMsgs(p=>(p||[]).map(x=>x.id===m.id?");
    expect(l).not.toContain("setMsgs(msgs.map(");
  });

  it("la borne est bien 30 minutes, ni avant ni apres", () => {
    const fenetre = (ts, jetzt) => new Date(jetzt) - new Date(ts) < 30 * 60000;
    const t0 = "2026-10-16T08:00:00.000Z";
    expect(fenetre(t0, "2026-10-16T08:29:59.000Z")).toBe(true);
    expect(fenetre(t0, "2026-10-16T08:30:00.000Z")).toBe(false);
    expect(fenetre(t0, "2026-10-16T09:00:00.000Z")).toBe(false);
  });
});

describe("S026-2 — retirer sa photo peut echouer, et alors on le dit", () => {
  const i = APP.indexOf("await sSet(\"foto:\"+me.id,null);");
  const l = APP.slice(APP.lastIndexOf("\n", i) + 1, APP.indexOf("\n", i));

  it("l'ecriture est entouree, l'echec n'est plus un rejet sans voix", () => {
    expect(l).toContain("try{await sSet(\"foto:\"+me.id,null);");
    expect(l).toContain("catch(err){toast(tt(schreibFehlerText(err)),\"err\");}");
  });

  it("et le mot de succes passe enfin par la traduction", () => {
    expect(l).toContain("toast(tt(\"Profilfoto entfernt\"));");
    expect(l).not.toContain("toast(\"Profilfoto entfernt\")");
  });
});

describe("S027-1 — « Woche anlegen » ne peut plus echouer en silence", () => {
  const i = APP.indexOf("const leerStarten=async()=>{");
  const corps = koerperAb(APP, i);

  it("tout le corps est entoure, lecture et ecriture comprises", () => {
    expect(corps).toContain("try{const sdRoh=await stammdatenLesen();");
    expect(corps).toContain("catch(err){toast(tt(schreibFehlerText(err)),\"err\");}");
    // l'entouré couvre bien persistAll, pas seulement la lecture :
    expect(corps.indexOf("try{")).toBeLessThan(corps.indexOf("await persistAll(nd);"));
    expect(corps.indexOf("await persistAll(nd);")).toBeLessThan(corps.indexOf("catch(err){"));
  });
});
