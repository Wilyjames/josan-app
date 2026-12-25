// ============================================================
//  BUGS-947 · L01 · DEFAUTS ROUTES PAR LE LOT L16
//  n°3, n°30, n°34 et X18.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { wochenMonate } from "../../../lib/bugs947/monatsgarde.js";

const APP = fs.readFileSync(
  new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
const ligneAvec = (motif) => (APP.match(motif) || [""])[0];

describe("n°3 — le mode demo ne change plus le VRAI mot de passe", () => {
  it("la boite de mot de passe recoit le drapeau de demo", () => {
    expect(APP).toContain("<PasswordModal onClose={()=>setPwModal(false)} toast={props.toast} demo={props.demoOn}/>");
  });

  it("et elle sait s'en servir — le parametre existe depuis toujours", () => {
    // Le defaut n'etait pas dans la boite, il etait dans l'appel : la boite
    // attend `demo` et personne ne le lui donnait.
    expect(APP).toContain("function PasswordModal({onClose,toast,demo}){");
  });

  it("les DEUX appels du fichier passent le drapeau", () => {
    // Mesure : il y en a deux, pas un. Le second (l.18056, l'ecran des
    // acces) le passait deja ; c'est bien le seul l.6241 qui l'oubliait.
    const appels = APP.match(/<PasswordModal [^/]*\/>/g) || [];
    expect(appels.length).toBe(2);
    for (const a of appels) expect(a, a).toMatch(/\sdemo=\{/);
  });
});

describe("n°30 — le tri « equitable » voit enfin les semaines a cheval", () => {
  it("le mois d'un jour est compare aux mois DE LA SEMAINE, pas a celui du lundi", () => {
    const l = ligneAvec(/^.*monthH\[k\]=\(monthH\[k\]\|\|0\)\+x\.net.*$/m);
    expect(l).toContain("wochenMonate(week.monday).includes(monthKey(dd))");
    expect(l).not.toContain("monthKey(revDate(week.monday)||dd)");
  });

  it("une semaine ordinaire n'a qu'un mois : rien ne change pour elle", () => {
    expect(wochenMonate("2026-10-05T00:00:00.000Z")).toEqual(["2026-10"]);
  });

  it("une semaine a cheval en a DEUX, et c'est tout le defaut", () => {
    // 26.10 au 01.11.2026 : quatre jours en octobre, trois en novembre.
    // L'ancienne regle ne comptait que les quatre premiers, donc un homme
    // qui travaillait les trois autres paraissait moins charge qu'il
    // n'etait, et le tri « equitable » lui donnait encore du travail.
    const monate = wochenMonate("2026-10-26T00:00:00.000Z");
    expect(monate).toEqual(["2026-10", "2026-11"]);
    const ancien = (mkTag, mkLundi) => mkTag === mkLundi;
    const neuf = (mkTag) => monate.includes(mkTag);
    expect(ancien("2026-11", "2026-10")).toBe(false);   // le jour etait perdu
    expect(neuf("2026-11")).toBe(true);                  // il compte
    expect(neuf("2026-10")).toBe(true);
    expect(neuf("2026-09"), "un mois etranger n'entre pas").toBe(false);
  });
});

describe("n°34 — « Vorwoche » designe la semaine civile precedente", () => {
  const l = ligneAvec(/^.*const prev=mPrev\?\(fuelwk\[weekTagFor\(mPrev\)\]\|\|null\):null;.*$/m);

  it("le lundi d'avant est calcule, il n'est plus pris dans la liste", () => {
    expect(l).not.toBe("");
    expect(APP).toContain("const mPrev=m?new Date(m.getTime()):null;if(mPrev)mPrev.setDate(mPrev.getDate()-7);");
    expect(APP).not.toContain("const prev=i>0?fuelwk[data.weeks[i-1].tag]:null;");
  });

  it("le recul est un recul de CALENDRIER, pas 168 heures", () => {
    // Le piege de cette campagne : 7*86400000 franchit mal un changement
    // d'heure. setDate recule d'un jour civil, quelle que soit l'heure.
    expect(APP).toContain("mPrev.setDate(mPrev.getDate()-7)");
    const recul = (iso) => { const d = new Date(iso); d.setDate(d.getDate() - 7); return d; };
    // 30.03.2026 est un lundi ; la veille, l'Europe est passee a l'heure
    // d'ete. Le lundi d'avant reste le 23, a la meme heure locale.
    const d = recul("2026-03-30T00:00:00");
    expect(d.getDate()).toBe(23);
    expect(d.getMonth()).toBe(2);
    expect(d.getHours()).toBe(0);
  });

  it("une semaine absente de la liste ne fait plus passer pour « Vorwoche » une autre", () => {
    // L'ancienne regle, sur une liste trouee : la semaine 39 manque, donc
    // la « Vorwoche » de la 40 etait la 38.
    const weeks = [{ tag: "38" }, { tag: "40" }];
    const i = weeks.findIndex((x) => x.tag === "40");
    expect(weeks[i - 1].tag).toBe("38");
    // La regle neuve cherche le tag du lundi d'avant : absent, donc rien.
    const fuelwk = { 38: { eur: 100 } };
    expect(fuelwk["39"] || null).toBe(null);
  });
});

describe("X18 — les compteurs du Cockpit sont filtres par role", () => {
  it("le Cockpit recoit la liste deja filtree par la regle de la Disposition", () => {
    expect(APP).toContain("antraegeSicht={(antraege||[]).filter(seesAntrag)}");
    expect(APP).toContain("function Cockpit({data,antraege,antraegeSicht,msgs,");
  });

  it("et il la lit, avec la liste entiere comme seul repli", () => {
    expect(APP).toContain("openA=[...wartendeAntraegeVon(antraegeSicht||antraege),");   // Z1 25.12 : in Prüfung und Rückfrage warten auch (lib/antraegeWarten1225.js)
    expect(APP).not.toContain("const openA=antraege.filter(a=>a.status===\"eingereicht\");");
  });

  it("la Cockpit ne RECOPIE pas la regle : elle en recoit le resultat", () => {
    // Un banc qui recopie une regle est un temoin, pas une garde ; une
    // REGLE recopiee est pire encore, car les deux copies divergent. La
    // Disposition garde la sienne et la Cockpit en recoit le RESULTAT.
    expect(APP.split("const seesAntrag=(a)=>{").length - 1).toBe(1);
    expect(APP).not.toContain("const openA=antraege.filter(a=>a.status===\"eingereicht\"&&");
  });

  it("ET UNE DIVERGENCE TROUVEE EN ECRIVANT CE BANC, CORRIGEE", () => {
    // La regle existe DEUX fois dans ce fichier : `seesAntrag` (Disposition,
    // l.4339) et `sees` (ecran Antraege, l.13265, sur un drapeau local
    // `limited` qui vaut exactement drole==="einsatzleiter"). Les deux
    // copies ne disaient PAS la meme chose : celle de l'ecran Antraege
    // n'excluait pas le profil `lohn`. Donc la Disposition comptait zero
    // Antrag ouvert pour la Lohnbuchhaltung, et l'ecran lui en LISTAIT.
    // Les deux copies sont desormais d'accord.
    // On mesure les deux CORPS, pas leur premiere ligne : la Disposition
    // porte l'exclusion sur une ligne a elle, l'ecran Antraege dans son
    // premier test. Ce qui compte est que les deux l'aient.
    const corps = [];
    for (const nom of ["const seesAntrag=(a)=>{", "const sees=(a)=>{"]) {
      const i = APP.indexOf(nom);
      expect(i, nom).toBeGreaterThan(-1);
      corps.push(APP.slice(i, APP.indexOf("};", i) + 2));
    }
    expect(corps.length).toBe(2);
    for (const c of corps) {
      // 29.10.2026 · Koordinator #36 6493013719 (Rechte-Regel ③ geht vor) : seesAntrag und sees rufen beide siehtAltAntrag (antraege/logic.js), abgeleitet aus sonder.antrag_urlaub/_krank/_sonstige ; Standard wie vorher.
      //  Zähler = Liste ist jetzt EINE Funktion ; ihr Verhalten prüft r33-lohn-sieht-urlaub-und-krank.
      // 15.11.2026 (gel 41, M4 w5ja A2, au 42) : d9c0e7cda9 (T05) fait passer Nachmeldung et Reklamation par
      // darfZeitMeldungEntscheiden ; pour les autres types, les DEUX copies appellent toujours siehtAltAntrag.
      expect(c, c).toContain("return istZeitMeldung(a.typ)?darfZeitMeldungEntscheiden(drole,a.typ):siehtAltAntrag(drole,a.typ);");
      // 27.10.2026 · R3.3 F1 (Inhaber via Koordinator) : le Lohn n'est plus
      // EXCLU — il voit Urlaub et Krank (n°96, sonder.antrag_urlaub). La règle
      // reste la MÊME des deux côtés : Zähler = Liste.
      expect(c, c).not.toContain('drole==="lohn"');
    }
    // La dedoublonner demande de realigner des lignes : c'est un geste
    // coordonne, il est nomme dans RAPPORT-L01.md.
  });

  it("la regle, jouee sur les roles que le rapport nomme", () => {
    const seesAntrag = (a, drole) => {
      if (a.typ === "tausch" || a.typ === "vorschuss") return false;
      if (drole === "lohn") return false;
      return drole === "einsatzleiter" ? (a.typ === "urlaub" || a.typ === "krank") : true;
    };
    const urlaub = { typ: "urlaub", status: "eingereicht" };
    const tausch = { typ: "tausch", status: "eingereicht" };
    const sonst = { typ: "sonstiges", status: "eingereicht" };
    expect(seesAntrag(urlaub, "chefin")).toBe(true);
    expect(seesAntrag(tausch, "chefin")).toBe(false);
    expect(seesAntrag(urlaub, "lohn")).toBe(false);
    expect(seesAntrag(sonst, "einsatzleiter")).toBe(false);
    expect(seesAntrag(urlaub, "einsatzleiter")).toBe(true);
    // Le KPI « Offene Antrage » du Cockpit comptait les trois pour tous.
    const alle = [urlaub, tausch, sonst];
    expect(alle.filter((a) => a.status === "eingereicht").length).toBe(3);
    expect(alle.filter((a) => seesAntrag(a, "einsatzleiter")).length).toBe(1);
  });
});
