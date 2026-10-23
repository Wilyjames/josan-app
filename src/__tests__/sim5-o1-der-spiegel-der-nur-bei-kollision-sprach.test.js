// ===========================================================================
//  SIM5 O1 · App.jsx:1928 — LE MIROIR QUI NE PARLAIT QU EN CAS DE COLLISION.
//  23.10.2026.
//
//  LA REGLE N EST PAS DE MOI, ELLE EST ECRITE DANS L AUTORITE.
//  `src/lib/projektionen.js:42-45`, mot pour mot : « Les deux clefs de
//  `spiegelSchreiben` qui ne portent aucune saisie. TOUTE AUTRE CLEF EST UNE
//  SOURCE DE VERITE : SON REFUS SE DIT (toast), et il se dit en nommant la
//  donnee (`kollisionsText.js#kollisionsMeldung`). »
//
//  CE QUE FAISAIT App.jsx:1928 : `if(!istKollision(e)){console.warn(...);
//  return false;}`. Un `console.warn` n est pas une parole. Donc le refus se
//  disait pour une COLLISION (deux lignes plus bas, par `kollisionsMeldung`)
//  et se TAISAIT pour tout le reste : reseau coupe, refus du serveur, droit
//  manquant. La regle ecrite n etait tenue qu a moitie.
//
//  ET LA MAISON SUPPOSE LE CONTRAIRE EN QUATRE ENDROITS :
//   modules/abwesenheit/repository.js:95  « `spiegelSchreiben` l a deja dit a
//                                          l utilisateur »
//   App.jsx:13355                         « spiegelSchreiben l a deja dit »
//   App.jsx:2118                          « `sSet` leve, `spiegelSchreiben`
//                                          pose un toast et rend false »
//   lib/lohnsaetze.js:591                 « `spiegelSchreiben` a deja montre
//                                          la vraie collision »
//
//  COMPTE DES DEUX BOUTS (mesure du 23.10, 21 points d appel apres la
//  definition) : 5 appelants LISENT le verdict (`state:antraege`, `state:ist`,
//  `state:anwesen`, `state:dispoprofiles`, `app:ui`) et 16 l IGNORENT
//  (hinweise, conf, wa, msgs, lohn, finanzen, fuelwk, lohnabschluss,
//  abschluss, qualis, rechnreg, ln, verf, psaq, dispomsgs, showroom). Pour
//  ces seize-la, un refus non-collision etait invisible AUX DEUX BOUTS :
//  personne n etait prevenu, et le verdict n etait pas lu.
//  LE CORRECTIF EST A LA SOURCE, donc ces seize points n ont pas a changer :
//  une fois que le miroir parle, ignorer le booleen ne cache plus rien.
//
//  ZERO MOT NEUF (clause ⑥). Le nom de la donnee vient de `schluesselText`,
//  la phrase du refus de `schreibFehlerText`/`schreibFehlerSatz`, et la mise
//  en forme de `kollisionsMeldung` — qui, malgre son nom, ne contient rien de
//  propre a la collision : c est LE composeur « „<donnee>“ : <phrase> » de
//  cette maison. En ecrire un second serait la faute n°97.
//
//  DEUX SILENCES RESTENT, ET ILS SONT VOULUS : les deux clefs sans saisie
//  (`state:conf`, `state:fuelwk`) — l autorite dit qu un refus n y perd rien
//  — et un refus que le chemin d ecriture a DEJA dit (`e.bereitsGemeldet`,
//  pose par lohnsaetze.js:594 et lu par App.jsx:2441).
// ===========================================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PROJEKTIONEN, istProjektion } from "../lib/projektionen.js";
import { schluesselText } from "../lib/kollisionsText.js";
import { istVerweigert } from "../lib/storage.js";

const APP = fs.readFileSync(path.resolve("src/legacy/App.jsx"), "utf8");
const PROJ = fs.readFileSync(path.resolve("src/lib/projektionen.js"), "utf8");
const ABW = fs.readFileSync(path.resolve("src/modules/abwesenheit/components/AbwesenheitenView.jsx"), "utf8");

/** La branche « pas une collision » DU MIROIR, bornee par son accolade
 *  fermante — jamais une fenetre de taille fixe.
 *
 *  ERREUR A MOI, CORRIGEE SUR PLACE : la premiere version s ancrait sur
 *  `if(!istKollision(e)){` tout court. Or ce motif apparait DEUX fois, et la
 *  PREMIERE (App.jsx:1918) est celle du chemin PROJECTION. Mon banc lisait
 *  donc la mauvaise branche, et sa clause ① le laissait passer parce qu elle
 *  ne verifiait que « non vide ». L ancre porte desormais le marqueur de
 *  journal, qui est unique — et la clause ⓿ prouve qu on lit la BONNE. */
const brancheNichtKollision = () => {
  const d = APP.indexOf('if(!istKollision(e)){console.warn("[storage]"');
  if (d < 0) return "";
  const fin = APP.indexOf("return false;}", d);
  return fin < 0 ? APP.slice(d) : APP.slice(d, fin + "return false;}".length);
};


/** LES GARDES QUI ENTOURENT VRAIMENT UNE POSITION.
 *
 *  POURQUOI CETTE AIDE EXISTE. S1-bureau a relu ce banc (af3b50d22) et a
 *  trouve juste : les clauses ⑨ et ⑩ ne cherchaient que des SOUS-CHAINES.
 *  Un geste rendu INCONDITIONNEL les laissait vertes — il suffisait de sortir
 *  `schreibMarkeVergessen(key)` de son `if` et de laisser le mot
 *  `istVerweigert(e)` quelque part sur la ligne. Or c est precisement ce que
 *  cette ligne ne doit jamais devenir : un TUNNEL n est pas un refus, et
 *  oublier la marque d un tunnel effacerait de l ecran une saisie qui n est
 *  PAS perdue (clause ⑩).
 *
 *  Elle ne cherche donc plus un mot : elle apparie les parentheses pour lire
 *  la CONDITION, puis les accolades pour lire le CORPS (ou s arrete au `;`
 *  quand le `if` n a pas d accolade), et rend les conditions de tous les `if`
 *  dont le corps contient la position visee. Un geste sorti de son `if` n a
 *  plus aucune garde autour de lui, et la clause rougit. */
function gardesAutour(src, cible) {
  const i = src.indexOf(cible);
  if (i < 0) return null;
  const out = [];
  for (let k = 0; k < src.length; k++) {
    if (!src.startsWith("if(", k)) continue;
    let p = k + 2, prof = 0, finCond = -1;
    for (; p < src.length; p++) {
      if (src[p] === "(") prof++;
      else if (src[p] === ")") { prof--; if (!prof) { finCond = p; break; } }
    }
    if (finCond < 0) continue;
    const cond = src.slice(k + 3, finCond);
    let a = finCond + 1, b;
    if (src[a] === "{") {
      let pr = 0; b = -1;
      for (let q = a; q < src.length; q++) {
        if (src[q] === "{") pr++;
        else if (src[q] === "}") { pr--; if (!pr) { b = q; break; } }
      }
      if (b < 0) continue;
      a += 1;
    } else {
      b = src.indexOf(";", a);
      if (b < 0) continue;
    }
    if (i >= a && i < b) out.push(cond);
  }
  return out;
}

/** Les cinq faits de STRUCTURE que cette branche doit porter. Rendue comme un
 *  objet pour qu une clause puisse la jouer sur la ligne REELLE *et* sur de
 *  faux gestes — un detecteur qui n a jamais rien refuse ne prouve rien. */
function structureDeLaBranche(src) {
  const iJournal = src.indexOf('console.warn("[storage]"');
  const iToast = src.indexOf("toast(");
  const iOubli = src.indexOf("schreibMarkeVergessen(");
  const iRetour = src.indexOf("return false;");
  const gToast = gardesAutour(src, "toast(") || [];
  const gOubli = gardesAutour(src, "schreibMarkeVergessen(") || [];
  const gRelecture = gardesAutour(src, "frischLesen.current({key})") || [];
  return {
    ordre: iJournal > -1 && iToast > iJournal && iOubli > iToast && iRetour > iOubli,
    toastGardeProjection: gToast.some((c) => c.includes("!istProjektion(key)")),
    toastGardeEcho: gToast.some((c) => c.includes("!e?.bereitsGemeldet")),
    oubliGardeRefus: gOubli.some((c) => c.includes("istVerweigert(e)")),
    oubliGardeProjection: gOubli.some((c) => c.includes("!istProjektion(key)")),
    relectureGardeRefus: gRelecture.some((c) => c.includes("istVerweigert(e)")),
    unSeulOubli: (src.match(/schreibMarkeVergessen\(/g) || []).length === 1,
  };
}

describe("le miroir dit AUSSI les refus qui ne sont pas des collisions", () => {
  it("⓿ LE BANC LIT LA BONNE BRANCHE — il y en a DEUX qui se ressemblent", () => {
    const b = brancheNichtKollision();
    expect(b, "la branche a bien ete trouvee").toBeTruthy();
    expect(b, "c est celle du MIROIR").toContain('console.warn("[storage]"');
    expect(b, "et pas celle du chemin PROJECTION (App.jsx:1918)")
      .not.toContain('console.warn("[projektion]"');
  });

  it("⓿bis LE CHEMIN PROJECTION RESTE MUET, ET C EST LA REGLE", () => {
    //  `projektionStillNeuLegen` (App.jsx:1906) ne tourne que sur une clef de
    //  projection, et l autorite dit qu un refus n y perd aucune saisie. Son
    //  silence n est donc pas un oubli : c est la regle, et je ne la change pas.
    expect(APP, "la branche projection existe, et elle se tait")
      .toContain('if(!istKollision(e)){console.warn("[projektion]",key,e);return false;}');
  });

  it("① PREUVE DE LECTURE — les deux chemins du miroir sont lisibles", () => {
    expect(APP, "le miroir existe").toContain("const spiegelSchreiben=useCallback((key,v,opt)=>");
    expect(APP, "le chemin COLLISION parle, et il nomme la donnee")
      .toContain("toast(kollisionsMeldung(key,tt(\"Ein anderes Gerät war schneller");
    expect(brancheNichtKollision(), "et la branche non-collision a bien ete lue").toBeTruthy();
  });

  it("② L AUTORITE ECRITE — toute clef sauf deux doit DIRE son refus", () => {
    expect(PROJ, "la regle est ecrite dans le module, pas dans ma tete")
      .toContain("son refus se DIT (toast)");
    expect(PROJEKTIONEN, "et elle ne dispense que ces deux clefs")
      .toEqual(["state:conf", "state:fuelwk"]);
    expect(istProjektion("state:hinweise"), "une vraie saisie n est pas dispensee").toBe(false);
    expect(istProjektion("state:conf"), "une projection l est").toBe(true);
  });

  it("③ LE MUET A PARLE — la branche non-collision pose un toast", () => {
    const b = brancheNichtKollision();
    expect(b, "le journal reste, il ne suffit pas").toContain('console.warn("[storage]"');
    expect(b, "et la personne est prevenue").toContain("toast(");
    expect(b, "en rouge").toContain('"err"');
    expect(b, "et le verdict reste rendu").toContain("return false;");
  });

  it("④ ET IL SE TAIT POUR LES DEUX CLEFS SANS SAISIE", () => {
    expect(brancheNichtKollision(), "la dispense vient de l autorite, pas d une liste recopiee")
      .toContain("istProjektion(key)");
  });

  it("⑤ ET IL NE PARLE PAS DEUX FOIS", () => {
    expect(brancheNichtKollision(), "un refus deja dit par le chemin d ecriture ne se redit pas")
      .toContain("bereitsGemeldet");
  });

  it("⑥ ZERO MOT NEUF — aucun libelle invente dans cette branche", () => {
    const b = brancheNichtKollision();
    expect(b, "le nom de la donnee vient de l autorite").toContain("kollisionsMeldung(key,");
    expect(b, "la phrase du refus aussi").toContain("schreibFehlerText(e)");
    //  `tt("…")` sur un LITTERAL, ce serait une phrase neuve posee ici.
    expect(/tt\("/.test(b), "aucune phrase litterale dans cette branche").toBe(false);
  });

  it("⑦ ET LES MOTS DE L AUTORITE NOMMENT VRAIMENT LA DONNEE", () => {
    const s = schluesselText("plan:week:2026-W45");
    expect(s.text, "une semaine se nomme").toContain("2026-W45");
    expect(s.roh, "et la clef brute n est jamais effacee").toBe("plan:week:2026-W45");
    const inconnue = schluesselText("state:zzz-unbekannt");
    expect(inconnue.text, "une clef inconnue se dit par elle-meme, jamais par un faux nom")
      .toBe("state:zzz-unbekannt");
  });
  it("⑧ LE CONTRAT DU VERDICT NE PEUT PAS PORTER LA RAISON — et je le prouve", () => {
    //  « La raison remonte a l appelant » (consigne §0 bis, 23.10 06h16) ne peut
    //  PAS vouloir dire « la valeur rendue porte la raison » : le verdict de
    //  n°119 est un `Promise<boolean>`, et un consommateur le teste par sa
    //  FAUSSETE. Un objet `{ok:false, grund}` serait VRAI, et l ecriture
    //  refusee passerait pour tenue — le contraire exact du but.
    expect(ABW, "le consommateur teste la faussete").toContain("const ok = await setAntraege(");
    expect(ABW, "et il s arrete sur un faux").toContain("if (!ok) { setBusy(\"\"); return; }");
    expect(brancheNichtKollision(), "donc la branche rend toujours un faux nu")
      .toContain("return false;");
  });

  it("⑨ LA RAISON REMONTE PAR LE SEUL CHEMIN QUE CETTE MAISON AUTORISE", () => {
    //  Doctrine ecrite deux fois dans le fichier : `zbFehlschlag` (App.jsx:2049
    //  a 2051) « l ecran reprend ce que le magasin porte VRAIMENT, et la phrase
    //  de la porte est celle qu on montre » ; et n°460 (App.jsx:1943 a 1948)
    //  « sans les deux lignes qui suivent, la cle refusee restait fermee
    //  jusqu au filet des deux minutes ». La branche non-collision doit donc
    //  faire LES MEMES DEUX ACTES que le chemin collision.
    //  ATTENTION : cette clause ne verifie que la PRESENCE des deux actes.
    //  C est la clause ⑪ qui verifie qu ils sont SOUS leur garde et dans
    //  l ordre — sans elle, un geste rendu inconditionnel passerait ici.
    const b = brancheNichtKollision();
    expect(b, "la garde anti-echo lache prise").toContain("schreibMarkeVergessen(key)");
    expect(b, "et la cle est relue, ciblee").toContain("frischLesen.current({key})");
  });

  it("⑩ MAIS JAMAIS SUR UN TUNNEL — une saisie en file ne s efface pas de l ecran", () => {
    //  Un refus DEFINITIF (le serveur a dit non) et un TUNNEL (rien n est
    //  revenu) ne se traitent pas pareil : la saisie du tunnel part toute
    //  seule plus tard, et reprendre la valeur du magasin l effacerait de
    //  l ecran alors qu elle n est PAS perdue. La distinction vient de
    //  l autorite (`istVerweigert`, storage.js:13), jamais d une liste de
    //  codes recopiee ici — faute n°97.
    //  Meme reserve que ⑨ : la PRESENCE du mot ne dit pas qu il GARDE quelque
    //  chose. La structure est verifiee par ⑪, et ⑫ prouve qu elle sait refuser.
    const b = brancheNichtKollision();
    expect(b, "la distinction est LUE, pas refaite").toContain("istVerweigert(e)");
    expect(/[^a-zA-Z]4\d\d[^a-zA-Z]/.test(b), "aucun code HTTP ecrit dans cette branche").toBe(false);
    //  Et l autorite dit bien ce qu on croit : 403 est definitif, 408/429 et
    //  500 sont des « reessaie ».
    expect(istVerweigert({ status: 403 }), "403 : le serveur a dit non").toBe(true);
    expect(istVerweigert({ status: 429 }), "429 : reessaie").toBe(false);
    expect(istVerweigert({ status: 408 }), "408 : reessaie").toBe(false);
    expect(istVerweigert({ status: 500 }), "500 : pas un refus de droit").toBe(false);
  });
  it("⑪ LA STRUCTURE, PAS LES MOTS — chaque geste est SOUS sa garde, et dans l ordre", () => {
    //  Trouvaille de S1-bureau (af3b50d22) sur ce banc, et elle etait juste :
    //  ⑨ et ⑩ ne verifiaient que des sous-chaines. Ici on lit la structure.
    const st = structureDeLaBranche(brancheNichtKollision());
    expect(st.ordre, "journal, puis la phrase, puis l oubli, puis la sortie").toBe(true);
    expect(st.toastGardeProjection, "la phrase est SOUS !istProjektion(key)").toBe(true);
    expect(st.toastGardeEcho, "et SOUS !e?.bereitsGemeldet").toBe(true);
    expect(st.oubliGardeRefus, "l oubli de la marque est SOUS istVerweigert(e)").toBe(true);
    expect(st.oubliGardeProjection, "et SOUS !istProjektion(key)").toBe(true);
    expect(st.relectureGardeRefus, "la relecture ciblee aussi").toBe(true);
    expect(st.unSeulOubli, "et il n y a qu UN oubli dans cette branche").toBe(true);
  });

  it("⑫ ET LE DETECTEUR SAIT REFUSER — trois faux gestes le font rougir", () => {
    const vraie = brancheNichtKollision();
    const BLOC = 'if(!istProjektion(key)&&istVerweigert(e)){schreibMarkeVergessen(key);'
      + 'try{if(frischLesen.current)frischLesen.current({key});}'
      + 'catch{/* le filet des deux minutes reste */}}';
    expect(vraie, "le bloc garde est bien celui du fichier").toContain(BLOC);

    //  ① L OUBLI RENDU INCONDITIONNEL, avec tous les mots encore presents :
    //     c est le cas exact que S1-bureau decrit. Un tunnel perdrait sa
    //     marque, et la saisie en file disparaitrait de l ecran.
    const sansGarde = vraie.replace(BLOC,
      'schreibMarkeVergessen(key);try{if(frischLesen.current)frischLesen.current({key});}'
      + 'catch{}if(!istProjektion(key)&&istVerweigert(e)){}');
    expect(sansGarde, "la mutation a bien ete appliquee").not.toBe(vraie);
    expect(sansGarde, "et tous les mots y sont encore").toContain("istVerweigert(e)");
    expect(sansGarde, "y compris celui de l oubli").toContain("schreibMarkeVergessen(key)");
    const a = structureDeLaBranche(sansGarde);
    expect(a.oubliGardeRefus, "ROUGE ATTENDU : l oubli n est plus sous le refus").toBe(false);
    expect(a.relectureGardeRefus, "ROUGE ATTENDU : la relecture non plus").toBe(false);

    //  ② LA PHRASE RENDUE BAVARDE : le silence des projections est une regle
    //     (clause ⓿bis), pas un hasard de redaction.
    const sansProjektion = vraie.replace(
      'if(!istProjektion(key)&&!e?.bereitsGemeldet)toast(',
      'if(!e?.bereitsGemeldet)toast(');
    expect(sansProjektion, "la mutation a bien ete appliquee").not.toBe(vraie);
    expect(structureDeLaBranche(sansProjektion).toastGardeProjection,
      "ROUGE ATTENDU : une projection parlerait").toBe(false);

    //  ③ LA PHRASE DITE DEUX FOIS : la garde anti-echo saute.
    const sansEcho = vraie.replace(
      'if(!istProjektion(key)&&!e?.bereitsGemeldet)toast(',
      'if(!istProjektion(key))toast(');
    expect(sansEcho, "la mutation a bien ete appliquee").not.toBe(vraie);
    expect(structureDeLaBranche(sansEcho).toastGardeEcho,
      "ROUGE ATTENDU : le refus serait dit deux fois").toBe(false);

    //  ET LE DETECTEUR DIT OUI A LA VRAIE : sinon il refuserait tout, ce qui
    //  ne prouverait rien non plus.
    const bonne = structureDeLaBranche(vraie);
    expect(Object.entries(bonne).filter(([, v]) => !v), "la vraie ligne passe").toEqual([]);
  });
});
