// ============================================================
//  BUGS-947 · L01 · DEFAUT n°17 DU RAPPORT L16
//  « Heure Ist saisie remplacee par une valeur perimee ».
//
//  CE QUI ETAIT FAUX. Le petit formulaire « Zeiten erfassen » de l'ecran
//  Mitarbeiter tenait ce que l'homme tapait dans DEUX VARIABLES LOCALES
//  AU RENDU :
//
//      {istOpen[e.id]&&(()=>{let v=(rec&&rec.von)||e.von||"";
//                            let b2=(rec&&rec.bis)||e.bis||"";
//        <input defaultValue={v} onChange={ev=>{v=ev.target.value;}}/>
//        <input defaultValue={b2} onChange={ev=>{b2=ev.target.value;}}/>
//        <button onClick={()=>saveIst(e,dd,v,b2)}>
//
//  Les deux `<input>` ne sont pas controles : le DOM garde ce qui est
//  tape. Mais `v` et `b2`, eux, SONT RECREES A CHAQUE RENDU, et remis aux
//  heures du PLAN. Or MaPlan se rend a nouveau pour des dizaines de
//  raisons etrangeres a cette saisie : un message qui arrive, le miroir
//  temps reel qui relit une clef, une presence qui change, un toast.
//
//  Resultat : l'homme tape 06:45–15:30, l'ecran continue d'afficher
//  06:45–15:30 — et « speichern » envoie 08:00–16:00, les heures du plan.
//  Une saisie perdue SANS UN MOT, et une Ist fausse enregistree a sa
//  place. C'est la pire forme du defaut : l'ecran dit le contraire de ce
//  qui part.
//
//  LA REPARATION, ET POURQUOI ELLE NE CONTROLE PAS LES CHAMPS. Un champ
//  controle qui juge a la frappe tombe sous la clause 249 (« une entree
//  ne refuse jamais lettre par lettre ») : « 0 », « 06 », « 06: » sont
//  tous des etats legitimes d'une heure en cours de frappe. Les champs
//  restent donc NON CONTROLES — le DOM garde la frappe, comme avant — et
//  ce qui est tape est pose dans un `useRef` par identifiant d'Einsatz.
//  Un rendu ne le remet plus a zero, et c'est bien ce qui est a l'ecran
//  qui part. L'entree de ce ref meurt a l'enregistrement.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { quelle } from "../../_quelle.js";   // T36 MaPlan (train 36) : App.jsx + écrans sortis (src/__tests__/_quelle.js)

const APP = quelle();

describe("n°17 — ce qui est tape est ce qui part", () => {
  // M13, 04.12 : depuis 1925774811 (M3, 30.11, Istzeit Lohn → MA), le formulaire ne s'ouvre plus sur une Ist
  // déjà « geprüft » : l'ancre admet EXACTEMENT cette garde (`!(lage&&lage.geprueft)&&`), rien d'autre ; le corps
  // épinglé ci-dessous est inchangé, mot pour mot.
  const i = APP.search(/\{istOpen\[e\.id\]&&(?:!\(lage&&lage\.geprueft\)&&)?\(\(\)=>\{/);
  const corps = APP.slice(i, APP.indexOf("{geplanteSchicht(e)&&<button className=\"btn-problem\"", i));

  it("MaPlan garde la frappe hors du rendu", () => {
    expect(i).toBeGreaterThan(0);
    expect(APP).toContain("const[istOpen,setIstOpen]=useState({});const istTipp=useRef({});");
  });

  it("les deux valeurs de depart lisent la frappe AVANT le plan", () => {
    expect(corps).toContain("const tipp=istTipp.current[e.id]||(istTipp.current[e.id]={});");
    expect(corps).toContain("let v=tipp.von!=null?tipp.von:((rec&&rec.von)||e.von||\"\");");
    expect(corps).toContain("let b2=tipp.bis!=null?tipp.bis:((rec&&rec.bis)||e.bis||\"\");");
    // et elles ne repartent plus du plan sans regarder la frappe :
    expect(APP).not.toContain("let v=(rec&&rec.von)||e.von||\"\";let b2=(rec&&rec.bis)||e.bis||\"\";");
  });

  it("chaque frappe est posee dans le ref, pas seulement dans la variable", () => {
    expect(corps).toContain("onChange={ev=>{v=ev.target.value;tipp.von=v;}}");
    expect(corps).toContain("onChange={ev=>{b2=ev.target.value;tipp.bis=b2;}}");
  });

  it("LES CHAMPS RESTENT NON CONTROLES — clause 249", () => {
    // Aucun jugement a la frappe : « 0 », « 06 », « 06: » passent tous.
    expect(corps).toContain("defaultValue={v}");
    expect(corps).toContain("defaultValue={b2}");
    expect(corps).not.toContain("value={v}");
    expect(corps).not.toContain("value={b2}");
    // le jugement de forme reste la ou il juge une valeur COMPLETE :
    expect(APP).toContain("if(!istHM(von)||!istHM(bis))return toast(tt(\"Zeiten im Format HH:MM\"),\"warn\");");
  });

  it("et l'entree du ref meurt a l'enregistrement", () => {
    expect(corps).toContain("delete istTipp.current[e.id];setIstOpen({...istOpen,[e.id]:false});");
    const iSave = corps.indexOf("saveIst(e,dd,v,b2)");
    const iDel = corps.indexOf("delete istTipp.current[e.id];");
    expect(iSave).toBeGreaterThan(-1);
    expect(iDel, "le ref est vide avant que la saisie soit lue").toBeGreaterThan(iSave);
  });

  it("LA REGLE, JOUEE : un rendu etranger ne mange plus la frappe", () => {
    // Le plan dit 08:00–16:00, l'homme tape 06:45–15:30, un message
    // arrive et MaPlan se rend a nouveau. Ce qui part doit etre 06:45.
    const plan = { von: "08:00", bis: "16:00" };
    const rendre = (tipp) => {
      let v = tipp.von != null ? tipp.von : plan.von;
      let b2 = tipp.bis != null ? tipp.bis : plan.bis;
      return {
        tippe: (a, b) => { v = a; tipp.von = a; b2 = b; tipp.bis = b; },
        speichern: () => [v, b2],
      };
    };
    const tipp = {};
    const premier = rendre(tipp);
    premier.tippe("06:45", "15:30");
    const apresMessage = rendre(tipp);              // un rendu etranger
    expect(apresMessage.speichern()).toEqual(["06:45", "15:30"]);

    // L'ANCIENNE REGLE, jouee sur le meme scenario :
    const ancien = () => {
      let v = plan.von, b2 = plan.bis;
      return { tippe: (a, b) => { v = a; b2 = b; }, speichern: () => [v, b2] };
    };
    const vieux = ancien();
    vieux.tippe("06:45", "15:30");
    const vieuxApres = ancien();                    // le meme rendu etranger
    expect(vieuxApres.speichern()).toEqual(["08:00", "16:00"]);
    expect(vieuxApres.speichern()).not.toEqual(["06:45", "15:30"]);
  });

  it("une frappe vide reste une frappe, elle ne retombe pas sur le plan", () => {
    // `!=null` et non `||` : vider le champ pour corriger ne doit pas
    // ressusciter l'heure du plan derriere le dos de celui qui efface.
    const plan = "08:00";
    const avecNull = (tipp) => (tipp.von != null ? tipp.von : plan);
    const avecOu = (tipp) => (tipp.von || plan);
    expect(avecNull({ von: "" })).toBe("");
    expect(avecOu({ von: "" })).toBe("08:00");
    expect(avecNull({})).toBe("08:00");
  });
});
