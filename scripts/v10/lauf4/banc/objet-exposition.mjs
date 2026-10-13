// ------------------------------------------------------------
//  LE PASSAGE PAR OBJET, LA OU IL EST FAUX  (13.10.2026, lot K8)
// ------------------------------------------------------------
//  LA QUESTION POSEE. Combien de lignes de preuve, sur les 28 fichiers
//  BEWEIS-BANC, portent a la fois `aufruf.modus: "objet"` et une porte dont
//  la signature ne pouvait pas etre remplie ? Parmi elles, lesquelles
//  finissent en REFUS (un refus que le banc a peut-etre fabrique lui-meme) et
//  lesquelles finissent en « ok » (un vert que personne n'a regarde, parce
//  qu'un objet fusionne peut aussi faire PASSER une porte qui aurait du
//  refuser) ?
//
//  CE QUE LA LECTURE DE LA SOURCE CORRIGE DANS LA QUESTION.
//
//  1. « sans entree dediee dans AUFRUFER » ne trie rien : `modus: "objet"`
//     (aufrufer.mjs:1279) est le DERNIER recours, atteint seulement si le
//     geste ne porte pas d'`aufruf` en liste, si `AUFRUFER[tor]` est vide, et
//     si `argumenteNachSignatur` (l.470) a rendu null. Toute ligne « objet »
//     est deja une porte sans adaptateur.
//
//  2. « au moins un parametre destructure » ne fait pas une faute.
//     `argumenteNachSignatur` decline des que `namen.length < 2`, donc une
//     porte qui prend UN SEUL objet (`async eintragen({ maId, datum })`, la
//     forme de la maison) tombe en « objet » par construction, et c'est
//     EXACTEMENT juste. Les compter exposees rendrait un chiffre enorme et
//     faux : elles sont 3 000 et des.
//
//  3. LA FAMILLE QUE NI LA QUESTION NI MON PREMIER INSTRUMENT NE VOYAIENT.
//     `chatRepository.senden` n'est pas la fonction du fichier : c'est
//     l'enveloppe que `mitWache` rend, `(...a) => sSeriell(key, () => …)`.
//     Son unique parametre est un RESTE, donc `parameterNamen` rend null et
//     `arite` rend 1 : mon premier compte l'a rangee dans « un seul objet,
//     aucune exposition ». C'est l'inverse : l'arite VRAIE est invisible, et
//     la porte derriere peut etre positionnelle. C'est cette famille qui a
//     deja mordu la maison — ergebnis.mjs:92-97 consigne trois envois de chat
//     du 26.11 comptes PASS alors que le fil restait muet, « l'appel recevait
//     un seul objet la ou la porte prend (konvId, msg) ». Le correctif pose
//     alors lit `{ leer: true }` : il rattrape UN symptome d'UNE porte, pas
//     la famille. Pour ces enveloppes, l'instrument va lire la DECLARATION
//     dans le fichier, par son nom, et dit quand le fichier en porte
//     plusieurs au lieu de choisir.
//
//  4. UN SEUL PARAMETRE A NOM SIMPLE N'EST PAS UN SCALAIRE. Mon deuxieme
//     compte rangeait `fuhrparkRepository.kfzKostenSpeichern(k)` en « expose »
//     parce que `k` est un nom simple. Lu au fichier (fuhrpark/repository.js:665),
//     `k` est un OBJET : `k && k.rolle`, `kfzKostenFehler(k)`. Lui passer un
//     objet est juste, et 27 lignes auraient ete declarees exposees a tort.
//     `parameterNamen` ne distingue pas `wocheLesen(tag)` de
//     `kfzKostenSpeichern(k)` : seul le CORPS le dit. L'instrument regarde donc
//     si le corps fait un acces de propriete sur ce parametre (`k.` ou `k[`).
//     Quand aucune declaration ne le montre, il ne conclut pas : il range la
//     porte en « probablement scalaire, non verifie », a part du chiffre.
//
//  LA DECISION QUE CHAQUE DECLARATION REND, et c'est elle qui compte, pas
//  la forme syntaxique :
//    · EIN_OBJEKT  : un parametre, et c'est un objet (destructure, ou nom
//                    simple dont le corps lit des champs). Le passage par
//                    objet est la forme juste. Aucune exposition.
//    · MEHRERE:n   : n >= 2 parametres. L'objet entier entre dans le PREMIER
//                    et les autres restent vides. EXPOSE, sans discussion :
//                    c'est la forme `(donnee, { drole, akteur })` de la maison,
//                    ou la session est le SECOND parametre, et c'est
//                    `notificationsRepository.markGelesen(who, id)`, ou `id`
//                    reste vide et rien n'est marque lu.
//    · EIN_SKALAR  : un parametre a nom simple dont aucun corps ne lit de
//                    champ. Probablement expose, NON VERIFIE : un transitaire
//                    pur (`m: (a) => reel(a)`) a le meme corps vide. Rendu a
//                    part.
//    · OHNE        : aucun parametre. L'objet est ignore.
//    · MEHRDEUTIG  : le fichier porte des declarations qui ne rendent pas la
//                    meme decision. L'instrument ne tranche pas, il le DIT.
//                    Un gabarit faux est pire qu'un gabarit absent.
//
//  CE QUE CET INSTRUMENT NE DIT PAS. Il nomme l'EXPOSITION, pas le DEFAUT :
//  une porte d'arite >= 2 appelee avec un objet peut rendre le bon verdict si
//  son premier parametre est le seul qui compte pour le chemin joue. « Expose »
//  veut dire « a regarder », pas « faux ». Le partage ok / refus est la pour
//  dire OU regarder.
//
//  LA PORTE LUE EST LA PORTE BRUTE, comme en aufrufer.mjs:1273 :
//  `tor.objekt[tor.methode]` et non `tor.fn`, qui est l'enveloppe que
//  `torAufloesen` fabrique et qui porterait la signature de l'enveloppe.
// ------------------------------------------------------------
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { parameterNamen } from "./aufrufer.mjs";
import { torAufloesen } from "./tore.mjs";

const RACINE = process.cwd();
const ORDNER = join(RACINE, "docs/AUTOPILOT/VT2609/LAUF-4");

/** La liste des parametres de premier niveau d'un texte de fonction, ou null
 *  si le texte ne porte pas de parenthese lisible. `fn.length` ne sert pas :
 *  il s'arrete au premier parametre a valeur par defaut. */
export function parameterListe(txt) {
  const auf = txt.indexOf("(");
  if (auf < 0) return null;
  let tiefe = 0; let ende = -1;
  for (let i = auf; i < txt.length; i++) {
    const c = txt[i];
    if (c === "(") tiefe++;
    else if (c === ")") { tiefe--; if (!tiefe) { ende = i; break; } }
  }
  if (ende < 0) return null;
  const inner = txt.slice(auf + 1, ende).trim();
  if (!inner) return [];
  const teile = []; let t = 0; let kopf = 0;
  for (let i = 0; i <= inner.length; i++) {
    const c = inner[i];
    if (c === "{" || c === "[" || c === "(") t++;
    else if (c === "}" || c === "]" || c === ")") t--;
    if (i === inner.length || (c === "," && !t)) { teile.push(inner.slice(kopf, i).trim()); kopf = i + 1; }
  }
  return teile;
}

const EINFACH = /^[A-Za-z_$][\w$]*$/;
const istReste = (p) => p.startsWith("...");

/** Le corps qui suit une liste de parametres : le bloc `{ … }` equilibre, ou
 *  l'expression d'une flechee jusqu'au bout de sa ligne. Tronque a 6000
 *  caracteres : au-dela, un acces de propriete au parametre n'a plus de sens
 *  pour juger sa forme. */
function korpusNach(txt) {
  const auf = txt.indexOf("(");
  if (auf < 0) return "";
  let t = 0; let ende = -1;
  for (let i = auf; i < txt.length; i++) {
    const c = txt[i];
    if (c === "(") t++;
    else if (c === ")") { t--; if (!t) { ende = i; break; } }
  }
  if (ende < 0) return "";
  const rest = txt.slice(ende + 1);
  const klammer = rest.indexOf("{");
  if (klammer >= 0 && klammer < 12) {
    let k = 0;
    for (let i = klammer; i < rest.length && i < klammer + 6000; i++) {
      if (rest[i] === "{") k++;
      else if (rest[i] === "}") { k--; if (!k) return rest.slice(klammer, i + 1); }
    }
  }
  return rest.slice(0, 6000);
}

/** La decision d'une declaration : ce que le passage par objet lui fait. */
function entscheidung(teile, korpus) {
  if (!teile) return { entscheid: "UNLESBAR" };
  if (!teile.length) return { entscheid: "OHNE", arite: 0 };
  if (teile.length === 1 && istReste(teile[0])) return { entscheid: "RESTE", arite: 1 };
  const namen = teile.map((p) => p.split("=")[0].trim());
  if (teile.length === 1) {
    if (!EINFACH.test(namen[0])) return { entscheid: "EIN_OBJEKT", arite: 1, grund: "parametre destructure" };
    const n = namen[0].replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const k = korpus || "";
    const liest = new RegExp(`\\b${n}\\s*(?:\\?\\.)?\\s*[.\\[]`).test(k);
    if (liest) return { entscheid: "EIN_OBJEKT", arite: 1, namen, grund: `le corps lit « ${namen[0]}. » : c'est un objet` };
    // LE TRANSITAIRE. `async kfzKostenSpeichern(args) { return kv.kfzKostenSpeichern(args); }`
    // (fuhrpark/repository.js:1482) ne lit aucun champ, et ne dit RIEN de la
    // forme attendue : il passe son parametre entier a la porte vraie. Le
    // prendre pour un scalaire a fait, dans mon troisieme compte, 924 lignes
    // « indecidables » qui ne l'etaient pas. Un transitaire s'efface donc
    // devant la declaration qui decide.
    const gibtWeiter = new RegExp(`[(,]\\s*${n}\\s*[,)]`).test(k);
    return gibtWeiter
      ? { entscheid: "WEITERGABE", arite: 1, namen, grund: `« ${namen[0]} » n'est que transmis en entier : ce transitaire ne dit pas la forme` }
      : { entscheid: "EIN_SKALAR", arite: 1, namen, grund: `aucun acces de propriete a « ${namen[0]} » dans le corps` };
  }
  const alleEinfach = namen.every((nn) => EINFACH.test(nn));
  return { entscheid: `MEHRERE:${teile.length}`, arite: teile.length, namen: alleEinfach ? namen : null,
    grund: alleEinfach ? "tous les noms simples" : "au moins un parametre destructure" };
}

/** Les declarations d'une methode dans un fichier, lues au TEXTE. Quatre
 *  formes de la maison : `function m(`, methode abregee `  m(` ou `  async m(`,
 *  propriete `m: (` et `const m = (`. Un appel (`kv.senden(…)`) ne commence
 *  pas une ligne par le nom, donc il n'entre pas. */
function deklarationen(datei, methode) {
  const pfad = join(RACINE, datei);
  if (!existsSync(pfad)) return [];
  const txt = readFileSync(pfad, "utf8");
  const m = methode.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const formen = [
    new RegExp(`(?:export\\s+)?(?:async\\s+)?function\\s+${m}\\s*\\(`, "g"),
    new RegExp(`^[ \\t]*(?:async\\s+)?${m}\\s*\\(`, "gm"),
    new RegExp(`\\b${m}\\s*:\\s*(?:async\\s*)?(?:function\\s*)?\\(`, "g"),
    new RegExp(`(?:export\\s+)?(?:const|let|var)\\s+${m}\\s*=\\s*(?:async\\s*)?\\(`, "g"),
  ];
  const stellen = new Set();
  for (const re of formen) { let t; while ((t = re.exec(txt))) stellen.add(t.index + t[0].length - 1); }
  const out = [];
  for (const i of [...stellen].sort((x, y) => x - y)) {
    const ab = txt.slice(i);
    out.push({ zeile: txt.slice(0, i).split("\n").length, ...entscheidung(parameterListe(ab), korpusNach(ab)) });
  }
  return out;
}

/** La decision d'un jeu de declarations : l'accord, ou MEHRDEUTIG. */
function ausDeklarationen(alle) {
  if (!alle.length) return { entscheid: "UNGELESEN" };
  // Un transitaire s'efface devant une declaration qui decide ; si toutes
  // transmettent, personne ne decide et on le dit.
  const dek = alle.some((d) => d.entscheid !== "WEITERGABE")
    ? alle.filter((d) => d.entscheid !== "WEITERGABE") : alle;
  const e = [...new Set(dek.map((d) => d.entscheid))];
  if (e.length > 1) return { entscheid: "MEHRDEUTIG", entscheide: e };
  return { entscheid: e[0], arite: dek[0].arite ?? null, namen: dek[0].namen || null, grund: dek[0].grund || null };
}

async function signaturLesen(tor) {
  let t;
  try { t = await torAufloesen(tor); }
  catch (e) { return { entscheid: "UNAUFLOESBAR", fehler: String((e && e.message) || e) }; }
  const roh = t.objekt ? t.objekt[t.methode] : null;
  const datei = t.datei || null;
  if (typeof roh !== "function") return { entscheid: "KEINE_FUNKTION", datei };
  const eigen = entscheidung(parameterListe(String(roh)), korpusNach(String(roh)));
  if (eigen.entscheid !== "RESTE") return { ...eigen, datei, huelle: false };
  // Enveloppe (`mitWache`, torwache.js:93, et la variante `sSeriell` du chat) :
  // elle transmet TOUS les arguments (`wert.apply(repo, a)`), donc son arite
  // vraie est celle de la declaration, qu'on va lire au fichier.
  const dek = datei ? deklarationen(datei, t.methode) : [];
  return { ...ausDeklarationen(dek), datei, huelle: true, deklarationen: dek };
}

const dateien = readdirSync(ORDNER).filter((f) => /^BEWEIS-BANC-\d{4}-\d{2}-\d{2}\.jsonl$/.test(f)).sort();
const zeilen = [];
for (const f of dateien) {
  for (const l of readFileSync(join(ORDNER, f), "utf8").split("\n")) {
    if (!l.trim()) continue;
    let d; try { d = JSON.parse(l); } catch { continue; }
    zeilen.push({ ...d, datei: f });
  }
}

const objet = zeilen.filter((z) => z.aufruf && z.aufruf.modus === "objet");
const tore = [...new Set(objet.map((z) => z.tor))].sort();
const sig = new Map();
for (const t of tore) sig.set(t, await signaturLesen(t));

//  EXPOSE : l'objet entier part la ou la porte attendait plusieurs arguments.
//  Les trois autres sacs sont nommes, et aucun n'entre dans le chiffre.
const entscheid = (z) => (sig.get(z.tor) || {}).entscheid || "?";
const istExponiert = (z) => /^MEHRERE:/.test(entscheid(z));
const istSkalar = (z) => entscheid(z) === "EIN_SKALAR";
const istJust = (z) => ["EIN_OBJEKT", "OHNE"].includes(entscheid(z));
const istUnbekannt = (z) => ["MEHRDEUTIG", "UNGELESEN", "WEITERGABE", "RESTE", "UNLESBAR", "KEINE_FUNKTION", "UNAUFLOESBAR"].includes(entscheid(z));

const erhalten = (z) => (z.ergebnis && z.ergebnis.erhalten) || null;
const erwartet = (z) => (z.ergebnis && z.ergebnis.erwartet) || null;

const zaehlen = (liste, schluessel) => {
  const m = {};
  for (const z of liste) { const k = schluessel(z); m[k] = (m[k] || 0) + 1; }
  return Object.fromEntries(Object.entries(m).sort((a2, b2) => b2[1] - a2[1]));
};
const kurz = (z) => ({ id: z.id, tor: z.tor, quelle: z.quelle, verdict: z.verdict,
  arite: (sig.get(z.tor) || {}).arite ?? null, namen: (sig.get(z.tor) || {}).namen || null,
  erwartet: erwartet(z), erhalten: erhalten(z), motif: (z.ergebnis && z.ergebnis.motif) || null,
  motifErwartet: (z.ergebnis && z.ergebnis.motifErwartet) || null, kontrollen: (z.kontrollen || []).length });

// ------------------------------------------------------------
//  LE REFUS QUI N'A PAS ATTENDU LES ARGUMENTS
// ------------------------------------------------------------
//  `mitWache` (torwache.js:78-82) juge le DROIT dans l'enveloppe, avant
//  d'appeler la porte : `wache(name)` ne regarde pas les arguments, il regarde
//  le role que l'enveloppe tient. Son refus — « Keine Berechtigung: Rolle „X“
//  darf im Bereich „Y“ nicht schreiben » — tombe donc identique, quelle que
//  soit la forme de l'appel. Une ligne exposee qui finit sur CE refus est
//  exposee en forme et inoffensive en fait : le passage par objet n'a rien
//  change. Les compter dans l'alarme gonflerait le chiffre d'un tiers.
const WACHE_REFUS = /darf im Bereich .* nicht schreiben/;
const istWacheRefus = (z) => !!(z.ergebnis && z.ergebnis.motif && WACHE_REFUS.test(z.ergebnis.motif));

const exposees = objet.filter(istExponiert);
const skalar = objet.filter(istSkalar);
const unbekannt = objet.filter(istUnbekannt);
const refus = exposees.filter((z) => erhalten(z) === "refus");
const verts = exposees.filter((z) => erhalten(z) === "ok");
const ungespielt = exposees.filter((z) => erhalten(z) === null);

const bericht = {
  instrument: "scripts/v10/lauf4/banc/objet-exposition.mjs",
  kopf: process.env.KOPF || null,
  dateien: dateien.length,
  zeilen: zeilen.length,
  par_modus: zaehlen(zeilen, (z) => ((z.aufruf && z.aufruf.modus) || "sans-appel")),
  objet: objet.length,
  tore_objet: tore.length,
  par_decision: zaehlen(objet, entscheid),
  huellen: [...sig.values()].filter((s) => s.huelle === true).length,
  portes_nues: [...sig.values()].filter((s) => s.huelle === false).length,
  // 1. le compte expose
  exposees: exposees.length,
  exposees_tore: new Set(exposees.map((z) => z.tor)).size,
  exposees_par_corpus: zaehlen(exposees, (z) => z.quelle),
  exposees_par_arite: zaehlen(exposees, entscheid),
  exposees_par_tor: zaehlen(exposees, (z) => z.tor),
  // 2. les refus, partages par ce que l'oracle attendait
  refus: refus.length,
  refus_oracle_attendait_ok: refus.filter((z) => erwartet(z) === "ok").length,
  refus_oracle_attendait_refus: refus.filter((z) => erwartet(z) === "refus").length,
  refus_detail: refus.map(kurz),
  // le partage qui compte : le refus de la GARDE n'a pas vu les arguments
  refus_der_wache: refus.filter(istWacheRefus).length,
  refus_der_wache_pass: refus.filter((z) => istWacheRefus(z) && z.verdict === "PASS").length,
  refus_im_koerper: refus.filter((z) => !istWacheRefus(z)).length,
  refus_im_koerper_fail: refus.filter((z) => !istWacheRefus(z) && z.verdict === "FAIL").length,
  refus_im_koerper_motifs: zaehlen(refus.filter((z) => !istWacheRefus(z)), (z) => ((z.ergebnis && z.ergebnis.motif) || "").slice(0, 90)),
  // l'exposition qui peut mordre : hors refus de la garde
  exposees_wirksam: exposees.filter((z) => !istWacheRefus(z)).length,
  exposees_wirksam_par_corpus: zaehlen(exposees.filter((z) => !istWacheRefus(z)), (z) => z.quelle),
  // 3. les verts : ceux que personne n'a regardes
  verts: verts.length,
  verts_par_tor: zaehlen(verts, (z) => z.tor),
  verts_ohne_kontrolle: verts.filter((z) => !(z.kontrollen || []).length).length,
  verts_pass: verts.filter((z) => z.verdict === "PASS").length,
  verts_fail: verts.filter((z) => z.verdict === "FAIL").length,
  verts_pass_par_tor: zaehlen(verts.filter((z) => z.verdict === "PASS"), (z) => z.tor),
  verts_detail: verts.map(kurz),
  ungespielt: ungespielt.length,
  ungespielt_detail: ungespielt.map(kurz),
  // 4. les sacs que le chiffre n'avale pas
  juste: objet.filter(istJust).length,
  skalar_ungeprueft: skalar.length,
  skalar_par_tor: zaehlen(skalar, (z) => z.tor),
  skalar_verts: skalar.filter((z) => erhalten(z) === "ok").length,
  skalar_refus: skalar.filter((z) => erhalten(z) === "refus").length,
  unbekannt: unbekannt.length,
  unbekannt_par_decision: zaehlen(unbekannt, entscheid),
  unbekannt_par_tor: zaehlen(unbekannt, (z) => z.tor),
  unbekannt_verts: unbekannt.filter((z) => erhalten(z) === "ok").length,
  unbekannt_refus: unbekannt.filter((z) => erhalten(z) === "refus").length,
  // 5. la preuve ne garde pas l'objet qu'elle a passe
  objet_mit_objekt: objet.filter((z) => z.aufruf.objekt != null).length,
  signaturen: Object.fromEntries([...sig.entries()]),
};
if (!process.argv.includes("--epreuve")) process.stdout.write(JSON.stringify(bericht, null, 1) + "\n");

// ------------------------------------------------------------
//  L'EPREUVE DE L'INSTRUMENT, AVANT QU'ON CROIE SES CHIFFRES
// ------------------------------------------------------------
//  La lecture par TEXTE est un pari : elle cherche une declaration par son
//  nom. Pour les portes qui ne sont PAS des enveloppes, je tiens la verite
//  (la fonction elle-meme) ET la lecture par texte. Les comparer dit le taux
//  d'erreur de l'instrument sur des centaines de cas reels. Si la lecture par
//  texte se trompe sur les portes nues, ses reponses sur les enveloppes ne
//  valent rien, et le chiffre ne doit pas etre publie.
//  `--epreuve` rend cette comparaison au lieu du compte rendu.
// ------------------------------------------------------------
if (process.argv.includes("--epreuve")) {
  // L'epreuve prend TOUTES les portes du corpus, pas seulement celles du
  // passage par objet : chaque porte NUE de plus est un cas de verification en
  // plus, et dix-neuf cas ne font pas une preuve pour 438 enveloppes.
  const alle = [...new Set(zeilen.map((z) => z.tor).filter(Boolean))].sort();
  const weit = new Map(sig);
  for (const t of alle) if (!weit.has(t)) weit.set(t, await signaturLesen(t));
  const nackt = [...weit.entries()].filter(([, s]) => s.huelle === false);
  const faelle = [];
  for (const [tor, s] of nackt) {
    const methode = tor.includes(".") ? tor.split(".")[1] : tor;
    const gelesen = ausDeklarationen(s.datei ? deklarationen(s.datei, methode) : []);
    faelle.push({ tor, wahr: s.entscheid, gelesen: gelesen.entscheid, datei: s.datei });
  }
  const unentschieden = new Set(["MEHRDEUTIG", "UNGELESEN"]);
  const falsch = faelle.filter((f) => f.wahr !== f.gelesen && !unentschieden.has(f.gelesen));
  process.stdout.write(JSON.stringify({
    epreuve: "la decision LUE au texte, confrontee a la decision TENUE sur la fonction",
    portes_nues: faelle.length,
    exact: faelle.filter((f) => f.wahr === f.gelesen).length,
    unentschieden: faelle.filter((f) => unentschieden.has(f.gelesen)).length,
    falsch: falsch.length, falsch_detail: falsch, faelle,
  }, null, 1) + "\n");
}
