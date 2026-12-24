// ============================================================
//  B3 · 01.10.2026 — LE GARDE DE SOURCE DE `state:qualis`.
//
//  CE QU'IL REFUSE, sur la clé des qualifications et nulle autre :
//    ① le repli « liste vide » (`qualis` suivi de l'opérateur de repli et de
//      `[]`) : il transforme un « pas lu » en « lu et vide » ;
//    ② `useState([])` sur l'état racine : même faute, à la source ;
//    ③ un paramètre dont le défaut est `[]` (`qualis = []`) : un appelant qui
//      OUBLIE la clé reçoit « aucun titre » au lieu de « pas lu » ;
//    ④ le test « liste non vide » (`qualis && qualis.length`) qui fait passer
//      un registre LU ET VIDE pour un registre PAS LU — l'erreur inverse ;
//    ⑤ un écrivain qui AJOUTE à ce qu'il n'a pas lu (`[...qualis, …]`) : il
//      réécrirait `state:qualis` avec un seul élément.
//
//  CE QU'IL NE DIT PAS. C'est un banc de SOURCE : il ne dit rien de ce que
//  l'écran montre, et il ne remplace pas la preuve au navigateur.
//
//  L'HÔTE (`src/legacy/App.jsx`) N'EST PAS À MOI. Cette branche ne le touche
//  pas : ses lignes sont dans le rapport, ancre par son TEXTE. Le banc le sait
//  et se tient en CLIQUET, jamais en trou :
//    · le texte de l'hôte, tel qu'il est, ne peut contenir QUE les fautes dont
//      la ligne figure dans `HOTE_LIGNES` (`vorher`) — une faute nouvelle, ou
//      une ligne qui ne figure pas à la table, fait tomber le banc ;
//    · chaque ancre `vorher` est unique dans l'hôte, ou déjà remplacée ;
//    · l'hôte, une fois la table appliquée, ne porte plus AUCUNE faute — la
//      preuve que les lignes du rapport suffisent, avant que quiconque les pose.
//  Une fois les lignes posées, la table se vide d'elle-même (`vorher` absent) :
//  le cliquet ne bouge plus, le garde est entier.
//
//  LE MUTANT ROUGE. Les cinq fautes sont rejouées sur des copies cassées ; le
//  garde doit les voir, et ne rien voir sur la copie saine. Un garde qui ne
//  tombe pas quand on casse ce qu'il surveille ne prouve rien.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";   // 22.12 (C2-GARDES-RETRAIT-4) : garde de paie gardeFsStreng retirée
import path from "node:path";
import process from "node:process";
import { quelle, appAllein } from "../../__tests__/_quelle.js";   // T36 : App.jsx + écrans sortis (Stammdaten…)

const SRC = path.resolve(process.cwd(), "src");

/** Retire les commentaires (bloc et ligne) : un commentaire qui NOMME la faute
 *  pour l'interdire ne doit pas la déclencher. `://` (une URL) est épargné. */
const ohneKommentare = (t) => t
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .replace(/(^|[^:])\/\/.*$/gm, "$1");

const REGELN = [
  { id: "repli-liste-vide", re: /\bqualis\s*\|\|\s*\[\s*\]/ },
  { id: "useState-liste-vide", re: /\[\s*qualis\s*,\s*\w+\s*\]\s*=\s*useState\(\s*\[\s*\]\s*\)/ },
  { id: "defaut-liste-vide", re: /\bqualis\s*=\s*\[\s*\]/ },
  { id: "liste-non-vide-pour-pas-lu", re: /\bqualis\s*&&\s*(?:\w+\.)*qualis\.length/ },
  { id: "ecrivain-sans-lecture", re: /\[\s*\.\.\.\s*\(?\s*qualis\b/ },
  // ⑥ la LECTURE du magasin avec un repli `[]` : `sGet` rend son repli aussi bien
  // pour une clé absente que pour une lecture TOMBÉE ; un `[]` y transforme
  // « la lecture a échoué » en « lu et vide » (et, chez qui réécrit ce qu'il
  // vient de lire, vide le registre). Le repli est `null` ; c'est
  // `qualisAusLesung` + `frischGelesen` qui séparent « absent » de « tombé ».
  { id: "lecture-repli-liste-vide", re: /(?:["']state:qualis["']|\bQUALIS_KEY)\s*,\s*(?:\w+\s*,\s*)?\[\s*\]/ },
];

/** Les fautes d'un texte : `[{ regel, zeile, text }]`. */
export function qualisVerstoesse(roh) {
  const out = [];
  ohneKommentare(roh).split("\n").forEach((zeile, i) => {
    for (const r of REGELN) if (r.re.test(zeile)) out.push({ regel: r.id, zeile: i + 1, text: zeile.trim() });
  });
  return out;
}

// Les fichiers qui ont le droit d'une forme interdite, et POURQUOI. Chaque
// entrée est un fait écrit, pas une commodité.
const ERLAUBT = {
  // JOSAN HANDELN (24.12) : `lies` (projektHilfe.js) rend `null` quand la clé n'est pas lue ou que le serveur ne confirme pas le vide ; le `[]` n'est
  // que la valeur d'un magasin LU et vide. `null` reste `null`, et la probe / la Machbarkeit le nomment « nicht gelesen ».
  "modules/assistent/voll1224/projektQm.js": ["lecture-repli-liste-vide"],
  "modules/assistent/voll1224/projektVariante.js": ["lecture-repli-liste-vide"],
  // `[...qualis, neu]` APRÈS `Array.isArray(qualis)` : c'est la porte elle-même.
  "lib/qualisStand.js": ["ecrivain-sans-lecture"],
  "modules/einsatzsteuerung/saat.js": ["ecrivain-sans-lecture"],
  // M9 L5-v2 C40 (`nachreichenZiel`, 9a4bccc773) : `[...qualis, neu]` n'est atteint que si `q` a été trouvé DANS
  // `qualis`, et `q` n'est cherché que si `Array.isArray(qualis)` ; une liste non lue (null) prend le chemin d'hier
  // (`qualisDateiNachgereicht`, qui rend null) — « pas lu » ne devient jamais « lu ». (M13, 03.12)
  "modules/ma-profil/nachweisStand.js": ["ecrivain-sans-lecture"],
  // `sammleDokumente` est un AGRÉGAT : chaque source est optionnelle, et une
  // source illisible est NOMMÉE par `_stand.fehlendeQuellen` (K0). Un `[]` y
  // veut dire « rien à lister », pas « registre lu et vide » — c'est la
  // famille 3 (ceux qui listent).
  "modules/datencenter/logic.js": ["defaut-liste-vide"],
  // Le centre lit chaque source sous `isoliert(...)` : une lecture tombée est
  // NOMMÉE dans `_stand.fehlendeQuellen`, jamais confondue avec « vide ».
  "modules/datencenter/repository.js": ["lecture-repli-liste-vide"],
  // `nachweiseArchivieren` LIT pour réécrire en archivant : une liste vide n'a
  // rien à archiver (`betroffen.length === 0` → retour avant toute écriture),
  // et le repli ne peut donc rien effacer.
  "modules/verwaltung/repository.js": ["lecture-repli-liste-vide"],
  // Le livre « Verwaltung » déclare `qualis` dans sa forme mais ne le lit pas
  // (`buecher/verwaltung.js`) : famille 3, un `[]` n'y compte ni ne juge rien.
  "modules/dokumentation/repository.js": ["lecture-repli-liste-vide"],
  // K1, 22.12 (planspiel:ville_module_planung_1222) : `kv(clé, [])` lit par sGetStand et LÈVE NichtGelesen quand la lecture est tombée
  // (`r.gefallen`) ; `[]` n'est rendu que pour une clé LUE et vide. Vérifié plus bas dans son texte.
  // S1-FRAGEN, 23.12 : `kv(clé, [])` est `schluesselLesen`, qui rend `null` quand la lecture est tombée ou pas fraîche ; `[]` seulement pour une
  // clé LUE et vide. Vérifié plus bas dans son texte.
  "modules/assistent/wissen/fragen-quellen/mitarbeiter.js": ["lecture-repli-liste-vide"],
  "modules/assistent/wissen/fragen-quellen/projekte.js": ["lecture-repli-liste-vide"],
};

const quelltexte = () => {
  const out = [];
  const gehe = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) {
        if (e.name === "__tests__" || e.name === "node_modules" || e.name === "diagnose") continue;
        gehe(p);
      } else if (/\.(js|jsx|mjs)$/.test(e.name) && !/^i18n/.test(e.name)) out.push(p);
    }
  };
  gehe(SRC);
  return out;
};

const rel = (p) => path.relative(SRC, p).split(path.sep).join("/");
const HOTE = "legacy/App.jsx";

// ------------------------------------------------------------
//  LES LIGNES D'HÔTE (le rapport les porte, la table les vérifie).
//  `vorher` : la ligne ENTIÈRE, sans son indentation, unique dans le fichier.
//  `nachher` : la ligne qui la remplace (peut tenir sur plusieurs lignes).
//
//  13.10.2026 (relevé n°101, annexe paire 10) — DEUX ANCRES ONT CHANGÉ DE
//  TEXTE, ET RIEN D'AUTRE. Le compte des jours restants se fait désormais en
//  jours de Berlin (`berlinTageDiff`) : en millisecondes, il perdait un jour à
//  l'ouest de Greenwich. `zertpflege-anzeige` et `maprofil-anzeige` portent
//  donc la nouvelle écriture des deux côtés ; la migration B3 qu'elles gardent
//  — « pas lu » n'est pas « lu et vide » — n'a pas bougé d'un mot.
// ------------------------------------------------------------
/** ZertPflege ne porte plus de porte d'ajout : son seul écrivain est le retrait
 *  (`qualisOhne`). Dérivation des deux ancres « zertpflege-tor » et
 *  « zertpflege-schreiben » depuis le 27.10.2026. */
const zertpflegeSchreibtNicht = (hote) => {
  const i = hote.indexOf("function ZertPflege(");
  if (i < 0) return false;
  const corps = hote.slice(i, hote.indexOf("\nfunction ", i + 1));
  const schreiber = corps.match(/setQualis\(([^()]*\()?/g) || [];
  return !corps.includes("const add=") && schreiber.length > 0
    && schreiber.every((x) => x === "setQualis(qualisOhne(");
};
export const HOTE_LIGNES = [
  { id: "import",   // 27.10.2026 (Wochenplan) : `qualisMitDokumenten` rejoint l'import — l'ancre suit 1:1, la migration B3 ne bouge pas
    vorher: `import { expiredCerts, arbzgMap, kandidatenBefund, qualisMitDokumenten } from "../lib/planungsAssistent.js";`,
    nachher: `import { expiredCerts, arbzgMap, kandidatenBefund, qualisMitDokumenten } from "../lib/planungsAssistent.js";\nimport { qualisVon, qualisMit, qualisOhne, qualisMitDatei, qualisAusLesung, QUALIS_UNGELESEN_TEXT } from "../lib/qualisStand.js";\nimport { frischGelesen, kontoAktuell } from "../lib/storage.js";` },
  // La LECTURE : quatre lignes, trois chemins (le premier chargement, le
  // rechargement périodique, la relecture après le retrait d'un homme). Aucune
  // ne rend plus `[]` pour « la lecture est tombée ».
  { id: "lesen-boot-vague",
    vorher: `sGet("state:fuelwk",{}),sGet("state:lohnabschluss",{}),sGet("state:abschluss",{}),sGet("state:qualis",[]),`,
    nachher: `sGet("state:fuelwk",{}),sGet("state:lohnabschluss",{}),sGet("state:abschluss",{}),sGet("state:qualis",null),`,
    // 27.10.2026 · R3.3 perf P1 : la vague du démarrage est groupée — la liste
    // (clef, repli) vit dans lib/ladeplan.js#BOOT_ZUSTAND et l'hôte l'attend par
    // `vorab.zust()`. Le FAIT reste : qualis s'y lit avec le repli `null`.
    posee: (text) => text.includes("]=await vorab.zust();")
      && /\["state:qualis", null\]/.test(fs.readFileSync(path.join(SRC, "lib/ladeplan.js"), "utf8")) },
  { id: "lesen-boot-setzen",
    vorher: `setQualisS(vQualis);`,
    nachher: `setQualisS(qualisAusLesung(vQualis,frischGelesen("state:qualis")));   // B3 : absent = [] · tombé = null` },
  { id: "lesen-nachladen",
    vorher: `lade("state:qualis",setQualisS,[]),lade("state:rechnreg",setRechnregS,{stand:"",rows:[]}),`,
    nachher: `lade("state:qualis",v=>{const q=qualisAusLesung(v,frischGelesen("state:qualis"));if(q!==null)setQualisS(q);},null),lade("state:rechnreg",setRechnregS,{stand:"",rows:[]}),` },
  { id: "lesen-nach-austritt",
    vorher: `.then(()=>sGet("state:qualis",[]))`,
    nachher: `.then(()=>sGet("state:qualis",null))` },
  { id: "etat-racine",
    vorher: `const[qualis,setQualisS]=useState([]);`,
    nachher: `const[qualis,setQualisS]=useState(null);   // B3 : null = pas encore lu · [] = lu et vide · liste = lu` },
  { id: "demo-semis-1",
    vorher: `setQualisS(S.qualis||[]);setFuelwkS(S.fuelwk||{});setHinweiseS(S.hinweise||{});setConfS(S.conf||{});`,
    nachher: `setQualisS(Array.isArray(S.qualis)?S.qualis:[]);setFuelwkS(S.fuelwk||{});setHinweiseS(S.hinweise||{});setConfS(S.conf||{});` },
  { id: "demo-semis-2",
    vorher: `setQualis(S.qualis||[]);setFuelwk(S.fuelwk||{});setHinweise(S.hinweise||{});setConf(S.conf||{});`,
    nachher: `setQualis(Array.isArray(S.qualis)?S.qualis:[]);setFuelwk(S.fuelwk||{});setHinweise(S.hinweise||{});setConf(S.conf||{});` },
  { id: "ecrivain-racine",
    vorher: `const setQualis=(v)=>{setQualisS(v);spiegelSchreiben("state:qualis",v);`,
    nachher: `const setQualis=(v)=>{if(!Array.isArray(v))return;   // B3 : jamais écrire un registre « pas lu »\n    setQualisS(v);spiegelSchreiben("state:qualis",v);`,
    // 16.10.2026 (BUGS-947 L01) — `setQualis` accepte desormais une mise a jour
    // FONCTIONNELLE, comme les dix autres enveloppes a miroir de l'hote : la
    // valeur est resolue AVANT d'etre jugee, sinon c'est la FONCTION qui part
    // dans le magasin. Le prefixe litteral de `nachher` n'est donc plus dans
    // l'hote au caractere pres, et le test « deja posee » le croyait absente.
    //
    // CE QUE CETTE DERIVATION GARDE, et c'est le fait entier de B3 : l'ecrivain
    // racine REFUSE d'ecrire ce qui n'est pas un tableau, et il le refuse AVANT
    // la moindre ecriture (etat React, miroir, invalidation). La forme actuelle
    // le garde MIEUX que le littéral : une mise a jour fonctionnelle qui rendrait
    // autre chose qu'un tableau est refusee elle aussi, ce que la forme d'avant
    // ne savait pas faire.
    posee: (hote) => {
      const i = hote.indexOf("const setQualis=(v)=>{");
      if (i < 0) return false;
      const corps = hote.slice(i, hote.indexOf("};", i) + 2);
      const refus = corps.match(/if\(!Array\.isArray\((\w+)\)\)return;/);
      if (!refus) return false;                       // plus de refus du tout
      const juge = refus[1];
      // la valeur jugee est celle qui est ECRITE, pas une autre variable :
      if (!corps.includes(`setQualisS(${juge});`)) return false;
      if (!corps.includes(`spiegelSchreiben("state:qualis",${juge});`)) return false;
      // et le refus precede TOUTE ecriture :
      return corps.indexOf("return;") < corps.indexOf("setQualisS(");
    } },
  { id: "prop-verwaltung",
    vorher: `weeks={data.weeks} qualis={props.qualis&&props.qualis.length?props.qualis:null}`,
    nachher: `weeks={data.weeks} qualis={props.qualis}` },
  { id: "prop-gf",
    vorher: `qualis={props.qualis&&props.qualis.length?props.qualis:null}/>}`,
    nachher: `qualis={props.qualis}/>}` },
  { id: "vorschau",
    vorher: `qualis:qualis&&qualis.length?qualis:null,projekte:null,jetzt:new Date()}),`,
    nachher: `qualis,projekte:null,jetzt:new Date(),maFunktionen:vw.maFunktionen}),`,
    // C2-SPERRE lot 1 (23.12) a ajouté maFunktionen à la suite : la ligne posée est là, `qualis` tel quel (null = pas lu)
    posee: (text) => text.includes("    qualis,projekte:null,jetzt:new Date(),maFunktionen:vw.maFunktionen}),") },
  { id: "cockpit",
    vorher: `(qualis||[]).forEach(qq=>{if(!qq.ablauf)return;const dl=Math.floor((revDate(qq.ablauf)-today0())/86400000);`,
    nachher: `if(!Array.isArray(qualis))warns.push({t:tt("Nachweise noch nicht gelesen — Ablaufdaten nicht geprüft"),c:C.amber,ziel:{view:"stamm"}});\n  (Array.isArray(qualis)?qualis:[]).forEach(qq=>{if(!qq.ablauf)return;const dl=Math.floor((revDate(qq.ablauf)-today0())/86400000);` },
  { id: "assistent-satz",
    vorher: "{befund.keinScheinHinterlegt?` · ${tt(\"kein Schein hinterlegt — alle werden gezeigt\")}`:\"\"}",
    nachher: "{befund.keinScheinHinterlegt?` · ${tt(\"kein Schein hinterlegt — alle werden gezeigt\")}`:\"\"}\n                {befund.scheineUngelesen?` · ${tt(\"Nachweise noch nicht gelesen — Scheine nicht bewertet\")}`:\"\"}" },
  { id: "speicher-zaehlung",
    vorher: `const qualisD=(qualis||[]).filter(q=>q.fileId);`,
    nachher: `const qualisD=qualisMitDatei(qualis);   // B3 : null = pas lu (jamais « 0 Datei »)` },
  { id: "speicher-messen",
    vorher: `const messen=async()=>{setBusy(true);`,
    nachher: `const messen=async()=>{if(qualisD===null){toast(tt(QUALIS_UNGELESEN_TEXT),"warn");return;}setBusy(true);` },
  { id: "speicher-anzeige",
    vorher: `<span className="fns">{qualisD.length} {tt("Datei(en) — bleiben (laufende Gültigkeit)")}</span></div></>}`,
    nachher: `<span className="fns">{qualisD===null?tt(QUALIS_UNGELESEN_TEXT):<>{qualisD.length} {tt("Datei(en) — bleiben (laufende Gültigkeit)")}</>}</span></div></>}` },
  { id: "zertpflege-liste",
    vorher: `const list=(qualis||[]).filter(q=>q.maId===maId).sort((a,b)=>String(a.ablauf||"9999").localeCompare(String(b.ablauf||"9999")));`,
    nachher: `const list=qualisVon(qualis,maId);   // B3 : null = pas lu` },
  { id: "zertpflege-tor",
    vorher: `const add=async()=>{const nn=clean(n);if(!nn)return toast(tt("Bezeichnung angeben"),"warn");`,
    nachher: `const add=async()=>{const nn=clean(n);if(!nn)return toast(tt("Bezeichnung angeben"),"warn");\n    if(!Array.isArray(qualis))return toast(tt(QUALIS_UNGELESEN_TEXT),"warn");`,
    // 27.10.2026 (Dokumente & Befähigungen, décision du Inhaber) — la PORTE
    // D'AJOUT de ZertPflege n'existe plus : la saisie a déménagé sous Personal →
    // Dokumente & Befähigungen. Le fait gardé tient alors entier : ZertPflege
    // n'écrit plus RIEN dans `state:qualis` hormis le retrait par `qualisOhne`,
    // qui refuse un registre pas lu.
    posee: zertpflegeSchreibtNicht },
  { id: "zertpflege-schreiben",
    vorher: `setQualis([...(qualis||[]),{id:uid(),maId,name:nn,ablauf:abl||"",fileId,fname,von:"Disposition"}]);`,
    nachher: `setQualis(qualisMit(qualis,{id:uid(),maId,name:nn,ablauf:abl||"",fileId,fname,von:"Disposition"}));`,
    // 27.10.2026 (Dokumente & Befähigungen, décision du Inhaber) — la PORTE
    // D'AJOUT de ZertPflege n'existe plus : la saisie a déménagé sous Personal →
    // Dokumente & Befähigungen. Le fait gardé tient alors entier : ZertPflege
    // n'écrit plus RIEN dans `state:qualis` hormis le retrait par `qualisOhne`,
    // qui refuse un registre pas lu.
    posee: zertpflegeSchreibtNicht },
  { id: "zertpflege-anzeige",
    vorher: `{list.length?list.map(q=>{const dl=q.ablauf?berlinTageDiff(today0(),q.ablauf):null;`,
    nachher: `{list===null?<Empty>{tt(QUALIS_UNGELESEN_TEXT)}</Empty>:list.length?list.map(q=>{const dl=q.ablauf?berlinTageDiff(today0(),q.ablauf):null;` },
  { id: "zertpflege-loeschen",
    vorher: `<button className="edp-del" onClick={()=>setQualis((qualis||[]).filter(x=>x.id!==q.id))}>{tt("×")}</button></div>);})`,
    nachher: `<button className="edp-del" onClick={()=>setQualis(qualisOhne(qualis,q.id))}>{tt("×")}</button></div>);})`,
    // 27.10.2026 (Dokumente & Befähigungen) — le « × » se tait sur une pièce
    // tirée du lieu (`q.ausDokument`) : la ligne a grandi d'une condition. Le
    // fait gardé ne bouge pas : le retrait passe par `qualisOhne`.
    // Wagon e ④ (11.11.2026) : une question (frage) précède le retrait, une trace le suit ; le retrait passe toujours par `qualisOhne`.
    posee: (hote) => hote.includes('))return;setQualis(qualisOhne(qualis,q.id));logEreignis({domaene:"stammdaten",aktion:"nachweis_entfernt"') },
  { id: "maprofil-liste",
    vorher: `const meineQ=(qualis||[]).filter(q=>q.maId===me.id).sort((a,b)=>String(a.ablauf||"9999").localeCompare(String(b.ablauf||"9999")));`,
    nachher: `const meineQ=qualisVon(qualis,me.id);   // B3 : null = pas lu` },
  { id: "maprofil-tor",
    vorher: `const n=clean(qn);if(!n)return toast(tt("Bezeichnung angeben"),"warn");`,
    nachher: `const n=clean(qn);if(!n)return toast(tt("Bezeichnung angeben"),"warn");\n    if(!Array.isArray(qualis))return toast(tt(QUALIS_UNGELESEN_TEXT),"warn");` },
  { id: "maprofil-schreiben",
    vorher: `setQualis([...(qualis||[]),{id:uid(),maId:me.id,name:n,ablauf:qd||"",fileId,fname}]);`,
    nachher: `setQualis(qualisMit(qualis,{id:uid(),maId:me.id,name:n,ablauf:qd||"",fileId,fname}));`,
    // W1-f (30.10.2026, 04-3) : le verdict est attendu — `rueckmeldung(setQualis(...),"state:qualis")`.
    posee: (t) => t.includes(`rueckmeldung(setQualis(qualisMit(qualis,{id:uid(),maId:me.id,name:n,ablauf:qd||"",fileId,fname})),"state:qualis")`) },
  { id: "maprofil-anzeige",
    vorher: `{meineQ.length?meineQ.map(q=>{const dl=q.ablauf?berlinTageDiff(today0(),q.ablauf):null;`,
    nachher: `{meineQ===null?<Empty>{tt(QUALIS_UNGELESEN_TEXT)}</Empty>:meineQ.length?meineQ.map(q=>{const dl=q.ablauf?berlinTageDiff(today0(),q.ablauf):null;` },
  { id: "maprofil-loeschen",
    vorher: `setQualis((qualis||[]).filter(x=>x.id!==q.id));}}>{tt("×")}</button></div>);})`,
    nachher: `setQualis(qualisOhne(qualis,q.id));}}>{tt("×")}</button></div>);})`,
    // 27.10.2026 (Dokumente & Befähigungen) — le « × » se tait sur une pièce
    // tirée du lieu (`q.ausDokument`) : la ligne a grandi d'une condition. Le
    // fait gardé ne bouge pas : le retrait passe par `qualisOhne`.
    posee: (hote) => hote.includes('setQualis(qualisOhne(qualis,q.id));}}>{tt("×")}</button>}</div>);})') },
];

const zaehle = (text, nadel) => text.split(nadel).length - 1;
/** L'hôte, la table appliquée. Une ancre déjà remplacée est sautée. */
const hoteGepatcht = (text) => HOTE_LIGNES.reduce(
  // Une ligne DÉJÀ posée ne se repose pas : quand `nachher` garde `vorher`
  // en tête (l'import), l'ancre reste dans l'hôte après la pose, et la
  // table la reposait une seconde fois.
  (t, l) => (zaehle(t, l.nachher) >= 1 ? t
    : zaehle(t, l.vorher) === 1 ? t.replace(l.vorher, () => l.nachher) : t), text);

// ============================================================
describe("GARDE · B3 — aucune lecture de state:qualis ne transforme « pas lu » en « lu et vide »", () => {
  const dateien = quelltexte().map((p) => ({ p, rel: rel(p), text: fs.readFileSync(p, "utf8") }));

  it("le balayage voit les fichiers que B3 a touchés (sinon il balaie du vide)", () => {
    const sichtbar = dateien.map((d) => d.rel);
    for (const f of ["lib/planungsAssistent.js", "modules/einsatzsteuerung/logic.js",
      "modules/einsatzsteuerung/saat.js", "lib/qualisStand.js", "legacy/App.jsx",
      "modules/projekte/components/AkteAnsicht.jsx", "modules/datencenter/repository.js"]) {
      expect(sichtbar, f).toContain(f);
    }
  });

  it("aucun fichier hors hôte ne porte une des cinq fautes (hors liste écrite des exceptions)", () => {
    const fehler = [];
    for (const d of dateien) {
      if (d.rel === HOTE) continue;
      const erlaubt = ERLAUBT[d.rel] || [];
      for (const v of qualisVerstoesse(d.text)) {
        if (!erlaubt.includes(v.regel)) fehler.push(`${d.rel}:${v.zeile} [${v.regel}] ${v.text}`);
      }
    }
    expect(fehler, fehler.join("\n")).toEqual([]);
    expect(dateien.find((d) => d.rel === "modules/planspiel1215/host/plan1222/ville-module-planung/quellen.js").text).toContain("if (!r || r.gefallen) throw new NichtGelesen(WORT[key] || key);\n    if (r.wert == null && !KANN_FEHLEN.includes(key)) throw new NichtGelesen(WORT[key] || key);");
    expect(dateien.find((d) => d.rel === "modules/statistik/baustellenKosten1222.js").text).toContain("const v = await sGet(k, null); return !frischGelesen(k) || leseFehlerFuer(k) ? null : v ?? leer;");
    expect(dateien.find((d) => d.rel === "modules/assistent/wissen/fragen-quellen/grund.js").text).toContain("return schluesselLesen(k, leer);");
  });

  it("chaque exception écrite est RÉELLE : elle sert encore (sinon on la retire)", () => {
    for (const [datei, regeln] of Object.entries(ERLAUBT)) {
      const d = dateien.find((x) => x.rel === datei);
      expect(d, datei).toBeTruthy();
      const gesehen = new Set(qualisVerstoesse(d.text).map((v) => v.regel));
      for (const r of regeln) expect(gesehen.has(r), `${datei} n'a plus la forme « ${r} » : retirer l'exception`).toBe(true);
    }
  });

  it("HÔTE · cliquet : seules les lignes de la table peuvent encore porter une faute", () => {
    const text = quelle() /* T36 : l’hôte = App.jsx + écrans sortis */;
    const bekannt = new Set(HOTE_LIGNES.map((l) => l.vorher));
    const lines = ohneKommentare(text).split("\n");
    const fremde = [];
    lines.forEach((zeile, i) => {
      if (!REGELN.some((r) => r.re.test(zeile))) return;
      const gedeckt = [...bekannt].some((v) => zeile.includes(v) || v.includes(zeile.trim()));
      if (!gedeckt) fremde.push(`${HOTE}:${i + 1} ${zeile.trim()}`);
    });
    expect(fremde, "une faute NOUVELLE dans l'hôte, ou une ligne absente de la table :\n" + fremde.join("\n")).toEqual([]);
  });

  it("HÔTE · chaque ancre `vorher` est UNIQUE dans l'hôte, ou déjà remplacée", () => {
    const text = quelle() /* T36 : l’hôte = App.jsx + écrans sortis */;
    for (const l of HOTE_LIGNES) {
      const n = zaehle(text, l.vorher);
      // Une ligne peut declarer une DERIVATION (`posee`) au lieu de se laisser
      // reconnaitre par le prefixe litteral de son `nachher` : c'est ce qu'il
      // faut des que l'hote a repris la ligne et l'a fait grandir. La
      // derivation doit nommer le FAIT, jamais se contenter d'etre vraie.
      const schonDa = n === 0 && (l.posee
        ? l.posee(text)
        : text.includes(l.nachher.split("\n")[0]));
      expect(n === 1 || schonDa, `ancre « ${l.id} » : ${n} occurrence(s) — ni unique ni déjà posée`).toBe(true);
    }
  });

  it("HÔTE · la table appliquée ne laisse AUCUNE faute — les lignes du rapport suffisent", () => {
    const text = quelle() /* T36 : l’hôte = App.jsx + écrans sortis */;
    const v = qualisVerstoesse(hoteGepatcht(text));
    expect(v, v.map((x) => `${x.zeile}: ${x.text}`).join("\n")).toEqual([]);
  });

  it("HÔTE · les symboles que la table nomme existent, et leurs noms ne sont pas déjà pris", async () => {
    const stand = await import("../qualisStand.js");
    for (const nom of ["qualisVon", "qualisMit", "qualisOhne", "qualisMitDatei", "qualisAusLesung", "QUALIS_UNGELESEN_TEXT"]) {
      expect(typeof stand[nom], nom).not.toBe("undefined");
    }
    const text = ohneKommentare(quelle() /* T36 : l’hôte = App.jsx + écrans sortis */);
    const vorherHote = text; // l'hôte AVANT la table : aucun de ces noms ne doit y exister déjà
    const gepatcht = hoteGepatcht(quelle() /* T36 : l’hôte = App.jsx + écrans sortis */);
    if (gepatcht !== quelle() /* T36 : l’hôte = App.jsx + écrans sortis */) {
      for (const nom of ["qualisVon", "qualisMit", "qualisOhne", "qualisMitDatei", "qualisAusLesung", "QUALIS_UNGELESEN_TEXT"]) {
        expect(new RegExp("\\b" + nom + "\\b").test(vorherHote), `${nom} existe déjà dans l'hôte`).toBe(false);
      }
    }
  });
});

describe("GARDE · B3 — le MUTANT rouge : le garde tombe quand on rejoue les fautes", () => {
  const GESUND = [
    "const[qualis,setQualisS]=useState(null);",
    "const meine = Array.isArray(qualis) ? qualis.filter((q) => q) : null;",
    "const { sd = {}, qualis = null } = ctx;",
    "const neu = qualisMit(qualis, eintrag);",
    "qualis={props.qualis}",
    "const v = await sGet(\"state:qualis\", null);",
    "const q = qualisAusLesung(await sGet(QUALIS_KEY, null), frischGelesen(QUALIS_KEY));",
  ];
  const MUTANTEN = {
    "repli-liste-vide": "const meine = (qualis || []).filter((q) => q);",
    "useState-liste-vide": "const[qualis,setQualisS]=useState([]);",
    "defaut-liste-vide": "const { sd = {}, qualis = [] } = ctx;",
    "liste-non-vide-pour-pas-lu": "qualis={props.qualis&&props.qualis.length?props.qualis:null}",
    "ecrivain-sans-lecture": "setQualis([...qualis, eintrag]);",
    "lecture-repli-liste-vide": "const v = await sGet(\"state:qualis\", []);",
  };

  it("la copie SAINE ne déclenche rien", () => {
    for (const z of GESUND) expect(qualisVerstoesse(z), z).toEqual([]);
  });

  for (const [regel, kaputt] of Object.entries(MUTANTEN)) {
    it(`le mutant « ${regel} » est VU`, () => {
      expect(qualisVerstoesse(kaputt).map((v) => v.regel), kaputt).toContain(regel);
    });
  }

  it("le mutant glissé dans un vrai fichier de B3 est vu à la ligne près", () => {
    const echt = fs.readFileSync(path.join(SRC, "lib/planungsAssistent.js"), "utf8");
    expect(qualisVerstoesse(echt), "le fichier réel est sain").toEqual([]);
    const kaputt = echt.replace("if (!Array.isArray(qualis)) return { noetig, meine: [], passt: [], gelesen: false };",
      "const roh = (qualis || []);");
    expect(kaputt, "le remplacement a eu lieu").not.toBe(echt);
    expect(qualisVerstoesse(kaputt).map((v) => v.regel)).toContain("repli-liste-vide");
  });

  it("un commentaire qui NOMME la faute pour l'interdire ne la déclenche pas", () => {
    expect(qualisVerstoesse("// interdit : qualis || []\n/* aussi qualis = [] */\nconst x = 1;")).toEqual([]);
  });

  it("le garde de logique tient à la source : `qualifikationFuer` rend `ungelesen` avant `fehlt`", () => {
    const echt = ohneKommentare(fs.readFileSync(path.join(SRC, "lib/planungsAssistent.js"), "utf8"));
    const iUngelesen = echt.indexOf('return "ungelesen"');
    const iFehlt = echt.indexOf('if (!meine.length) return "fehlt"');
    expect(iUngelesen, "la branche `ungelesen` existe").toBeGreaterThan(-1);
    expect(iUngelesen, "et elle vient AVANT tout `fehlt`").toBeLessThan(iFehlt);
    // le mutant : sans cette branche, un registre non lu redevient « fehlt »
    const kaputt = echt.replace('if (!treffer.gelesen) return "ungelesen";', "");
    expect(kaputt.indexOf('return "ungelesen"'), "le mutant a retiré la branche").toBe(-1);
  });
});

describe("GARDE · B3 — la porte du SaatPanel est posée AVANT la première écriture (banc de source)", () => {
  const SAAT = ohneKommentare(fs.readFileSync(path.join(SRC, "modules/einsatzsteuerung/components/SaatPanel.jsx"), "utf8"));
  const corps = (nom) => {
    const i = SAAT.indexOf("async function " + nom + "(");
    expect(i, nom + " introuvable").toBeGreaterThan(-1);
    return SAAT.slice(i, SAAT.indexOf("\n  }", i));
  };
  const TOR = "if (!Array.isArray(qualis))";

  it("saen : le refus d'un registre non lu précède Stammdaten, bloc et registre", () => {
    const k = corps("saen");
    const iTor = k.indexOf(TOR);
    expect(iTor, "la porte existe").toBeGreaterThan(-1);
    expect(iTor).toBeLessThan(k.indexOf("setStammdaten("));
    expect(iTor).toBeLessThan(k.indexOf("setQualis("));
    expect(iTor).toBeLessThan(k.indexOf('setLaeuft("saat")'));
  });

  it("purgieren : le refus précède la boîte de confirmation, donc toute destruction", () => {
    const k = corps("purgieren");
    const iTor = k.indexOf(TOR);
    expect(iTor, "la porte existe").toBeGreaterThan(-1);
    expect(iTor).toBeLessThan(k.indexOf("await frage({"));
    expect(iTor).toBeLessThan(k.indexOf("unterkunftRepository.loeschen("));
  });

  it("MUTANT : sans la porte, le banc la voit absente", () => {
    const kaputt = corps("saen").replace(TOR, "if (false)");
    expect(kaputt.indexOf(TOR), "le mutant a retiré la porte").toBe(-1);
  });
});

describe("GARDE · B3 — l'hôte, la table appliquée, est encore du JSX valide", () => {
  const roh = () => appAllein();   // T36 : on PARSE un module à la fois — App.jsx seul (le mutant y vit)
  const parse = async (text) => {
    const { parse: babelParse } = await import("@babel/parser");
    return babelParse(text, { sourceType: "module", plugins: ["jsx"], errorRecovery: false });
  };

  it("l'hôte tel qu'il est se lit (témoin : le lecteur n'est pas aveugle)", async () => {
    await expect(parse(roh())).resolves.toBeTruthy();
  });

  it("la table appliquée se lit aussi — les lignes du rapport ne cassent pas l'hôte", async () => {
    await expect(parse(hoteGepatcht(roh()))).resolves.toBeTruthy();
  });

  it("MUTANT : une ligne du rapport mal fermée est vue", async () => {
    const kaputt = hoteGepatcht(roh()).replace("const list=qualisVon(qualis,maId);", "const list=qualisVon(qualis,maId;");
    await expect(parse(kaputt)).rejects.toThrow();
  });
});
