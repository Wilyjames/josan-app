// ============================================================
//  BUGS-947 · L01 · LES CINQ DERNIERS DEFAUTS NOMMES DU LOT
//  S027-2, S027-8, S030-1, S030-5, S030-8.
// ============================================================
import { describe, it, expect } from "vitest";
import { koerperAb } from "../../_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive (_fenster.js porte la loi)
import fs from "node:fs";
import { vorMonatSchluessel } from "../../../lib/bugs947/periode.js";
import { wochenEinnahmen } from "../../../lib/bugs947/wochenGeld.js";
import { quelle } from "../../_quelle.js";

// T36 W2 (train 37) : MonatView est sorti d'App.jsx vers modules/statistik/MonatView.jsx (octet pour octet, E1) : APP = quelle().
const APP = quelle();
const ligneAvec = (motif) => (APP.match(motif) || [""])[0];

describe("S027-2 — copier une semaine ne peut plus la copier deux fois", () => {
  const i = APP.indexOf("const copyWeek=(srcI,tuerFuerNamen)=>{");
  // Borne par le NOM du geste suivant, pas par une longueur : un
  // commentaire de plus dans ce corps ne doit pas faire mentir ce banc.
  const corps = APP.slice(i, APP.indexOf("const loadFile=(f)=>{", i));

  it("les effets de bord de l'updateur ne partent qu'une fois par semaine copiee", () => {
    expect(i).toBeGreaterThan(0);
    expect(corps).toContain("if(kopierRef.current===tag)return nd;kopierRef.current=tag;");
  });

  it("et la garde precede TOUS les effets, pas seulement le premier", () => {
    const iGarde = corps.indexOf("if(kopierRef.current===tag)return nd;");
    for (const effet of ["persistAll(nd,", "logEreignis({domaene:\"plan\",aktion:\"woche_kopiert\"",
      "setWi(weeks.findIndex", "toast(\"Woche kopiert → \""]) {
      expect(corps.indexOf(effet), effet).toBeGreaterThan(iGarde);
    }
  });

  it("le calcul, lui, reste DANS l'updateur — il lit le plan du moment", () => {
    // Le rapport proposait de calculer `nd` hors de `setData`. Ce serait
    // rouvrir le defaut que tout ce lot ferme : la valeur du rendu a
    // vieilli. La garde se contente de rendre le MEME `nd` sur un rejeu,
    // sans refaire partir les effets.
    expect(corps).toContain("const copyWeek=(srcI,tuerFuerNamen)=>{setData(d=>{const src0=d.weeks[srcI];");
    expect(corps).toContain("return nd;});};");
  });

  it("le ref existe, et il est bien un ref", () => {
    expect(ligneAvec(/^.*const kopierRef=useRef\(null\);.*$/m)).not.toBe("");
  });

  it("la garde, jouee : deux invocations du meme updateur, un seul effet", () => {
    const ref = { current: null };
    let effets = 0;
    const updateur = (tag) => {
      const nd = { weeks: [tag] };
      if (ref.current === tag) return nd;
      ref.current = tag;
      effets += 1;
      return nd;
    };
    const a = updateur("W41"), b = updateur("W41");
    expect(effets, "un rejeu de l'updateur a refait partir les effets").toBe(1);
    expect(b).toEqual(a);
    updateur("W42");
    expect(effets).toBe(2);
  });
});

describe("S027-8 — les regles d'heure du menu ne restent plus figees", () => {
  it("le memo qui lit l'instant a une dependance qui avance toute seule", () => {
    // PERF 03.11 : le memo appelle le bâtisseur `menueWeltBau`, que le tic
    // rejoue avec l'heure neuve ; sans heure donnée, il lit l'instant.
    const i = APP.indexOf("const menueWeltBau=(jetztIso)=>weltFuerKoordination({");
    expect(i).toBeGreaterThan(0);
    expect(koerperAb(APP, i)).toContain("jetzt:jetztIso||new Date().toISOString(),");
    expect(APP).toContain("const menueWelt=useMemo(()=>menueWeltBau(),[week,");
    const deps = APP.slice(APP.indexOf("koSchale.gelesen,koSchale.entscheidungen", i));
    expect(deps.slice(0, 80)).toContain("minuteTick");
  });

  it("et le battement est bien une minute, nettoye au demontage", async () => {
    // PERF 03.11 : l'horloge vit dans `useMinutenTakt` ; elle n'avance que si
    // l'heure neuve change la file du menu (une question qui tombe vaut oui).
    const l = ligneAvec(/^.*const minuteTick=useMinutenTakt\(.*$/m);
    expect(l).toContain("menueTaktFrage.current?menueTaktFrage.current():true");
    const HOOK = fs.readFileSync(new URL("../../../hooks/useMinutenTakt.js", import.meta.url), "utf8");
    expect(HOOK).toContain("intervall = 60000");
    expect(HOOK).toContain("return () => clearInterval(t);");
    const { minutenTaktPruefen } = await import("../../../hooks/useMinutenTakt.js");
    expect(minutenTaktPruefen(() => true)).toBe(true);
    expect(minutenTaktPruefen(() => false)).toBe(false);
    expect(minutenTaktPruefen(() => { throw new Error("x"); })).toBe(true);
    expect(minutenTaktPruefen(null)).toBe(true);
  });
});

describe("S030-1 — le Saldo ne compte plus des factures hors de la semaine", () => {
  // 16.10.2026 — CES DEUX CAS EPINGLAIENT LA LIGNE 11108 MOT POUR MOT. Le
  // defaut « LL1811 » de l'annexe A.2 (le meme total ignorait le registre
  // importe) a sorti la regle du rendu : elle vit dans
  // `lib/bugs947/wochenGeld.js`. Le FAIT garde n'a pas change — une facture
  // hors de la semaine ne compte pas, et c'est la date de PRESTATION qui
  // decide, la date de facture a defaut. Je ne restaure donc pas le
  // litteral : je joue la vraie regle sur les deux cas, et je verifie que le
  // bandeau l'appelle au lieu de refaire la somme.
  const MO = "2026-10-05";

  it("le bandeau de la semaine appelle la regle du dehors", () => {
    const l = ligneAvec(/^.*const rech=.*$/m);
    expect(l).toContain("wochenEinnahmen({fin:normFin(fin),rechnreg,anrs,montag:revDate(week.monday)})");
  });

  it("la somme des factures est filtree par la date, dans la semaine lue", () => {
    const dedans = { rechnungen: [{ nr: "m1", anr: "A-1", betrag: 100, datum: "2026-10-07" }] };
    const dehors = { rechnungen: [{ nr: "m1", anr: "A-1", betrag: 100, datum: "2026-11-07" }] };
    expect(wochenEinnahmen({ fin: dedans, rechnreg: null, anrs: ["A-1"], montag: MO })).toBe(100);
    expect(wochenEinnahmen({ fin: dehors, rechnreg: null, anrs: ["A-1"], montag: MO })).toBe(0);
  });

  it("c'est la date de prestation qui compte, et la date de facture a defaut", () => {
    // la prestation est dans la semaine, la facture est datee d'un autre mois :
    const fin = { rechnungen: [{ nr: "m1", anr: "A-1", betrag: 100,
      leistungsdatum: "2026-10-07", datum: "2026-11-30" }] };
    expect(wochenEinnahmen({ fin, rechnreg: null, anrs: ["A-1"], montag: MO })).toBe(100);
    // et l'inverse : la facture est dans la semaine, la prestation est ailleurs.
    const fin2 = { rechnungen: [{ nr: "m2", anr: "A-1", betrag: 100,
      leistungsdatum: "2026-11-30", datum: "2026-10-07" }] };
    expect(wochenEinnahmen({ fin: fin2, rechnreg: null, anrs: ["A-1"], montag: MO })).toBe(0);
    // sans prestation, la date de facture decide :
    const fin3 = { rechnungen: [{ nr: "m3", anr: "A-1", betrag: 100, datum: "2026-10-07" }] };
    expect(wochenEinnahmen({ fin: fin3, rechnreg: null, anrs: ["A-1"], montag: MO })).toBe(100);
  });
});

describe("S030-5 — le tableau par Mitarbeiter montre le NOM, pas la clef", () => {
  it("l'agregat retient un nom d'affichage", () => {
    const l = ligneAvec(/^.*const A=perMA\[nK\]=perMA\[nK\].*$/m);
    expect(l).toContain("{count:0,net:0,name:\"\"}");   // 27.10.2026 (liste des modules n°5, Proprietaire : « pk devrais il recalculer la paie alors que le lohn le fait deja? ») : Monat & Statistik ne porte plus aucun montant
    expect(l).toContain("if(!A.name&&clean(e.name))A.name=e.name;");
  });

  it("et la ligne affiche ce nom", () => {
    expect(APP).toContain("<tr key={n}><td className=\"b\">{v.name||n}</td>");
    expect(APP).not.toContain("<tr key={n}><td className=\"b\">{n}</td>");
  });

  it("la clef reste la clef — deux ecritures d'un nom font toujours UNE ligne", () => {
    // Ce qui est repare est l'AFFICHAGE, pas le regroupement : la clef
    // normalisee reste ce qui reunit « Kowalski » et « kowalski ».
    expect(APP).toContain("const nK=namensSchluessel(e.name);");
    expect(APP).toContain("<tr key={n}>");
  });

  it("l'avertissement ne ment plus sur ce que le chiffre contient", () => {
    const l = ligneAvec(/^.*Verdienst und Lohnsumme berechnet nur der Lohn.*$/m);   // 27.10.2026 (liste des modules n°5, Proprietaire : « pk devrais il recalculer la paie alors que le lohn le fait deja? ») : Monat & Statistik ne porte plus aucun montant — la note dit où est l'argent
    // La valeur vient de `lohnVoll(...).total`, qui INCLUT les Zuschlaege.
    expect(APP).not.toContain("const v=lohnVoll(sd,e,e.date,befundKarteHier.istFuer(e)).total;");
    expect(l).toContain("Stunden aus dem Plan");
    expect(l).toContain("Lohn (automatisch)");
    expect(l).not.toContain("ohne Zuschläge/Abzüge");
  });
});

describe("S030-8 — « Vormonat » designe enfin le mois precedent", () => {
  it("les deux lectures passent par la clef du mois civil precedent", () => {
    expect(APP.split("proMonat[vorMonatSchluessel(selM)]").length - 1).toBe(1); expect(APP).toContain("anker:vorMonatSchluessel(selM)+\"-15\"");   // n°6 (27.10.2026) : la marge du radar lit le mois civil précédent dans la Statistik
    expect(APP).not.toContain("proMonat[mks[i-1]]");
  });

  it("un mois sans donnees n'est pas un mois a zero : on ne compare pas", () => {
    expect(APP).toContain("prev=proMonat[vorMonatSchluessel(selM)]||null;");
    expect(APP).toContain("const m0=SV&&SV.marge!=null?");   // n°6 : sans Erlös, la Statistik rend marge null — pas de comparaison
    expect(APP).toContain("if(prev&&mode!==\"woche\")");
  });

  it("la regle, et le trou dans la serie qui faisait le defaut", () => {
    expect(vorMonatSchluessel("2026-03")).toBe("2026-02");
    expect(vorMonatSchluessel("2026-01")).toBe("2025-12");
    expect(vorMonatSchluessel("2026-1")).toBe("");
    expect(vorMonatSchluessel("")).toBe("");
    expect(vorMonatSchluessel(null)).toBe("");
    expect(vorMonatSchluessel("2026-13")).toBe("");
    // Mars compare a JANVIER, et nomme ca « Vormonat » : l'ancienne regle,
    // sur une serie trouee (pas d'activite en fevrier).
    const proMonat = { "2026-01": { ein: 100 }, "2026-03": { ein: 50 } };
    const mks = Object.keys(proMonat).sort();
    const i = mks.indexOf("2026-03");
    expect(proMonat[mks[i - 1]]).toBe(proMonat["2026-01"]);   // deux mois d'ecart
    expect(proMonat[vorMonatSchluessel("2026-03")]).toBe(undefined);
  });
});
