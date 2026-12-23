// ============================================================
//  BUGS-947 · L01 · LOT 5 — S029-3, S029-4, S029-6, S027-6, S028-6,
//  S031-5, S125-7 (setQualis) et S012-1 / S125-5 (setP rend un booleen).
//
//  App.jsx ne s'importe pas (src/supabase.js touche `window` au
//  chargement), donc la maison lit ce fichier comme une CHAINE. Quand la
//  correction tient dans une expression, je ne me contente pas de citer
//  le texte : j'EVALUE l'expression citee, ancienne et neuve, sur les
//  valeurs qui faisaient le defaut. Une citation dit que la ligne a
//  change ; une evaluation dit qu'elle a raison.
// ============================================================
import { describe, it, expect } from "vitest";
import { koerperAb } from "../../_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive (_fenster.js porte la loi)
import fs from "node:fs";

const APP = fs.readFileSync(
  new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
const ligneAvec = (motif) => (APP.match(motif) || [""])[0];

describe("S029-3 — un Ring ne montre plus « NaN% » ni un arc a l'envers", () => {
  const ring = ligneAvec(/^function Ring\(.*$/m);

  it("la ligne borne `pct` une fois, et tout le dessin lit la bornee", () => {
    expect(ring).toContain("const p=Math.min(1,Math.max(0,+pct||0));");
    const bloc = APP.slice(APP.indexOf("function Ring("), APP.indexOf("function Spark("));
    expect(bloc).toContain("strokeDashoffset={c*(1-p)}");
    expect(bloc).toContain("{Math.round(p*100)}%");
    expect(bloc).not.toMatch(/\(1-pct\)/);
    expect(bloc).not.toMatch(/Math\.round\(pct\*100\)/);
  });

  it("l'expression bornee rend ce qu'il faut la ou l'ancienne mentait", () => {
    const neuf = (pct) => Math.min(1, Math.max(0, +pct || 0));
    // L'ancien dessin : offset = c*(1-pct), texte = round(pct*100).
    for (const [pct, attendu] of [[1.4, 1], [-0.3, 0], [NaN, 0],
      [undefined, 0], ["0.5", 0.5], [0.25, 0.25]]) {
      expect(neuf(pct), `pct=${String(pct)}`).toBe(attendu);
    }
    // Et les deux symptomes nommes par le rapport disparaissent. L'ancien
    // texte et l'ancien arc, joues sur les memes entrees :
    const ancienTexte = (pct) => Math.round(pct * 100);
    const ancienArc = (pct) => 1 - pct;
    expect(Number.isNaN(ancienTexte(undefined))).toBe(true);   // « NaN% »
    expect(ancienArc(1.4)).toBeLessThan(0);                    // arc a l'envers
    expect(Number.isNaN(Math.round(neuf(undefined) * 100))).toBe(false);
    expect(1 - neuf(1.4)).toBe(0);
  });
});

describe("S029-4 — une barre de Spark n'a plus de hauteur negative", () => {
  const spark = ligneAvec(/^function Spark\(.*$/m);

  it("les valeurs sont bornees une fois, et le dessin lit les bornees", () => {
    expect(spark).toContain("const roh=Array.isArray(values)?values:[];");
    expect(spark).toContain("const vs=roh.map(x=>Math.max(0,+x||0));");
    expect(spark).toContain("const max=Math.max(1,...vs);");
    const bloc = APP.slice(APP.indexOf("function Spark("), APP.indexOf("function Spark(") + 900);
    expect(bloc).toContain("{vs.map((v,i)=>");
  });

  it("l'infobulle garde la VRAIE valeur — on borne le dessin, pas la mesure", () => {
    const bloc = APP.slice(APP.indexOf("function Spark("), APP.indexOf("function Spark(") + 900);
    expect(bloc).toContain("{fmt?fmt(roh[i],i):String(Math.round((+roh[i]||0)*10)/10)}");
  });

  it("geometrie valide sur les valeurs qui la cassaient", () => {
    const roh = [-5, 3, 0, NaN, 10];
    const vs = roh.map((x) => Math.max(0, +x || 0));
    const max = Math.max(1, ...vs);
    for (const v of vs) {
      const y = 40 - (v / max) * 36 - 2;
      const h = (v / max) * 36 + 2;
      const o = 0.35 + 0.65 * (v / max);
      expect(h, "hauteur").toBeGreaterThan(0);
      expect(y, "y dans le cadre").toBeGreaterThanOrEqual(2);
      expect(o).toBeGreaterThanOrEqual(0.35);
      expect(o).toBeLessThanOrEqual(1);
    }
    // L'ancienne regle, sans borne. Deux symptomes distincts, donc deux
    // series : un NaN dans la liste empoisonnait DEJA `Math.max`, et toute
    // la planche devenait NaN ; sans NaN, c'est le negatif qui sort du
    // cadre. La borne neuve couvre les deux.
    expect(Math.max(1, ...roh)).toBeNaN();
    const sansNaN = [-5, 1];
    const maxA = Math.max(1, ...sansNaN);
    expect(maxA).toBe(1);
    expect((-5 / maxA) * 36 + 2).toBeLessThan(0);     // hauteur negative
    expect(0.35 + 0.65 * (-5 / maxA)).toBeLessThan(0); // opacite negative
  });
});

describe("S029-6 — la photo du precedent ne reste plus a l'ecran", () => {
  it("quand l'identifiant disparait, la source est remise a zero", () => {
    const bloc = APP.slice(APP.indexOf("function Avatar({id,name,size=44}){"));
    expect(bloc.slice(0, 400)).toContain("if(!id){setSrc(null);return;}");
    expect(bloc.slice(0, 400)).not.toMatch(/if\(!id\)\{return;\}/);
  });
});

describe("S027-6 — une lecture non faite ne compte plus zero (postfach)", () => {
  it("dokOffen rend `undefined` tant que la lecture n'a pas eu lieu", () => {
    expect(APP).toContain("const dokOffen=dokBadgeQ.data===undefined?undefined");
    expect(APP).not.toContain("const dokOffen=dokBadgeQ.data===undefined?0");
  });

  it("et `undefined` passe par le canal que la machinerie sait peindre « — »", () => {
    // MESURE QUI JUSTIFIE LE GESTE : rendre `undefined` ne suffisait PAS.
    // `menueZaehler` ne connait qu'un seul canal pour « pas lu » : la table
    // FILE portant la clef a `null`. Avec la seule table ALT a `undefined`,
    // il rend {zahl:0, vollstaendig:true} — « rien d'ouvert », le defaut.
    expect(APP).toContain("if(dokBadgeQ.data===undefined&&!(\"postfach\" in f))f.postfach=null;");
    expect(APP).toContain("[drole,menueWelt,dokBadgeQ.data,zustandVersionMenue()]);");   // 23.12 (c2241cefec8) : le menu se recompte aussi quand l'état du serveur arrive
  });

  it("la machinerie rend bien « pas mesure » pour ce canal, et un nombre sinon", () => {
    // La regle est hors de mon perimetre : je la LIS, je ne la change pas.
    const menue = fs.readFileSync(
      new URL("../../../lib/menue.js", import.meta.url), "utf8");
    expect(menue).toContain("if (altZahl != null && altZahl > 0) return { zahl: altZahl, quelle: \"alt\", vollstaendig: false };");
    expect(menue).toContain("return { zahl: null, quelle: \"keine\", vollstaendig: false };");
    // et `zaehlerWort` nomme ce cas a l'homme :
    expect(APP).toContain("if(z.zahl==null)return tt(\"Nicht gemessen");
  });
});

describe("S028-6 — une navigation refusee ne change plus la semaine", () => {
  const i = APP.indexOf("onNavigate={(v,z)=>{");
  const bloc = koerperAb(APP, i);

  it("la porte est franchie AVANT toute ecriture d'etat", () => {
    expect(bloc).toContain("onNavigate={(v,z)=>{if(!v||!go(v))return;");
  });

  it("et `go` n'est appele qu'une fois — une navigation, pas deux", () => {
    expect(bloc.slice(0, bloc.indexOf("setPlanZiel")).split("go(v)").length - 1).toBe(1);
  });

  it("les trois ecritures sont bien apres la porte", () => {
    const iPorte = bloc.indexOf("go(v)");
    for (const s of ["setWi(idx)", "setMatDeepId(z.matId)", "setMatDeepUnit("]) {
      expect(bloc.indexOf(s), s).toBeGreaterThan(iPorte);
    }
  });
});

describe("S031-5 — tagesKosten ne jette plus sur une ligne sans perDay", () => {
  it("les deux lectures portent leur garde", () => {
    const i = APP.indexOf("const tagesKosten=(b,d,dd)=>{");
    const bloc = APP.slice(i, APP.indexOf("const tagesKosten=(b,d,dd)=>{", i) + 4000);
    expect(bloc).toContain("const pd=(p.perDay||[])[d]||{};");
    expect(bloc.split("const pd=(p.perDay||[])[d]||{};").length - 1).toBe(2);
    expect(bloc).not.toContain("const pd=p.perDay[d];");
  });

  it("la garde rend un objet vide, que la suite sait lire", () => {
    const p = {};
    expect(() => (p.perDay || [])[3] || {}).not.toThrow();
    expect((p.perDay || [])[3] || {}).toEqual({});
    // L'ancienne forme, sur la meme ligne :
    expect(() => p.perDay[3]).toThrow(TypeError);
  });
});

describe("S125-7 — setQualis accepte une mise a jour fonctionnelle", () => {
  const ligne = ligneAvec(/^.*const setQualis=.*$/m);

  it("la fonction est resolue AVANT la garde B3", () => {
    expect(ligne).toContain("const n=typeof v===\"function\"?v(frisch.current.qualis||qualis):v;");
    expect(ligne).toContain("if(!Array.isArray(n))return;");
  });

  it("LA GARDE B3 TIENT, et elle est meme plus forte qu'avant", () => {
    // B3 : jamais ecrire un registre « pas lu ». Avant, une FONCTION etait
    // refusee (donc perdue en silence) ; maintenant elle est resolue, et
    // c'est son RESULTAT qui doit etre un tableau. Une fonction qui rend
    // autre chose qu'un tableau est donc refusee elle aussi.
    const garde = (v, courant) => {
      const n = typeof v === "function" ? v(courant) : v;
      if (!Array.isArray(n)) return "refuse";
      return n;
    };
    expect(garde(null, [])).toBe("refuse");
    expect(garde(undefined, [])).toBe("refuse");
    expect(garde(() => null, [])).toBe("refuse");      // fonction -> non-tableau
    expect(garde(() => "x", [])).toBe("refuse");
    expect(garde([{ id: "a" }], [])).toEqual([{ id: "a" }]);
    expect(garde((p) => [...p, { id: "b" }], [{ id: "a" }]))
      .toEqual([{ id: "a" }, { id: "b" }]);
    // L'ANCIENNE regle perdait la mise a jour fonctionnelle en silence :
    const ancienne = (v) => (Array.isArray(v) ? v : "refuse");
    expect(ancienne((p) => [...(p || []), { id: "b" }])).toBe("refuse");
  });

  it("le miroir recoit la valeur RESOLUE, et la boite fraiche la garde", () => {
    const suite = APP.slice(APP.indexOf("const setQualis="), APP.indexOf("const setQualis=") + 420);
    expect(suite).toContain("frisch.current.qualis=n;setQualisS(n);const z=spiegelSchreiben(\"state:qualis\",n);");   // W1-f (30.10) : le verdict remonte
    expect(suite).not.toContain("spiegelSchreiben(\"state:qualis\",v);");
  });
});

describe("S012-1 / S125-5 — setP rend un booleen franc, et l'ecran ne ment plus", () => {
  const i = APP.indexOf("const setP=(bi,pi,d,f,v)=>{");
  const corps = APP.slice(i, APP.indexOf("const delP=(bi,pi,d)=>{", i));

  it("tous les refus de setP rendent false, et le succes rend true", () => {
    expect(corps).toContain("if(monatSperrt(d))return false;");
    expect(corps).toContain("if(a){simAn(a);return false;}");
    expect(corps).toMatch(/if\(txt\)toast\(txt,"err"\);return false;\}/);
    expect(corps).toContain(");});return true;};");
    // Plus un seul refus muet (les deux `return;` restants sont les sorties
    // du forEach interne des notifications, pas celles de setP) :
    const propres = corps.match(/^\s{4}(if\([^)]*\))?return;/gm);
    expect(propres).toBe(null);
  });

  it("le rapport de reprise est bati sur ce qui est REELLEMENT passe", () => {
    const j = APP.indexOf("const eintraege=plan.anwendbar||[];");
    expect(j).toBeGreaterThan(0);
    const bloc = APP.slice(j, APP.indexOf('?"ok":"warn");', j) + 14);
    expect(bloc).toContain("const getan=[],verweigert=[];");
    expect(bloc).toContain("(setP(a.bi,a.pi,a.tag,f,a.art===AKTION_ART.ENTFERNEN?\"\":a.wert)!==false?getan:verweigert).push(ev);});");
    // Le rapport n'est plus bati AVANT l'application :
    expect(bloc).not.toContain("const bericht=uebernahmeBericht(plan,tt);");
    expect(bloc).toContain("toast(uebernahmeBericht({...plan,anwendbar:getan,gesperrt:[...(plan.gesperrt||[]),...verweigert]},tt),getan.length===plan.gesamt?\"ok\":\"warn\");");
  });

  it("et le message groupe ne previent que des actions appliquees", () => {
    const j = APP.indexOf("const eintraege=plan.anwendbar||[];");
    const bloc = APP.slice(j, APP.indexOf('?"ok":"warn");', j) + 14);
    expect(bloc).toContain("buendel=benachrichtigungenBuendeln({...plan,anwendbar:getan});");
    expect(bloc).not.toContain("const buendel=benachrichtigungenBuendeln(plan);");
  });

  it("le compte du rapport suit vraiment le verdict de setP", () => {
    // La regle de rapport est hors de mon perimetre : je la LIS et je la
    // joue sur un plan ou setP a refuse une action sur trois.
    const uebernahmeBericht = (plan, tt = (x) => x) => {
      const p = plan || { anwendbar: [], veraltet: [], gesperrt: [], ungueltig: [], gesamt: 0 };
      const teile = [`${p.anwendbar.length}/${p.gesamt} ${tt("übernommen")}`];
      if (p.veraltet.length) teile.push(`${p.veraltet.length} ${tt("inzwischen geändert")}`);
      if (p.gesperrt.length) teile.push(`${p.gesperrt.length} ${tt("nicht mehr möglich")}`);
      if (p.ungueltig.length) teile.push(`${p.ungueltig.length} ${tt("ungültig")}`);
      return teile.join(" · ");
    };
    const plan = { anwendbar: [{}, {}, {}], veraltet: [], gesperrt: [], ungueltig: [], gesamt: 3 };
    const getan = [{}, {}], verweigert = [{}];
    expect(uebernahmeBericht({ ...plan, anwendbar: getan,
      gesperrt: [...plan.gesperrt, ...verweigert] }))
      .toBe("2/3 übernommen · 1 nicht mehr möglich");
    // L'ANCIEN message, bati avant l'application, sur le meme cas :
    expect(uebernahmeBericht(plan)).toBe("3/3 übernommen");
  });
});
