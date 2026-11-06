// ============================================================
//  BUGS-947 · L01 — RENOMMER UN MITARBEITER SANS LE DETACHER DE SA VIE.
//  (X11 / T11 du rapport L16.)
//
//  CE QUI ETAIT FAUX. `Stammdaten.upd(id,"name",v)` ecrivait le nouveau nom
//  dans les Stammdaten, posait une ligne de Verlauf — et rien d'autre. Or le
//  nom est la CLEF de l'identite dans cinq endroits :
//
//    · `w.blocks[*].pers[*].perDay[*].gemeldet` et `.abgerechnet` — le plan
//      porte le NOM, pas l'identifiant ;
//    · `conf`          clefe `${tag}_${namensSchluessel(nom)}` (wKey) ;
//    · `waState`       la meme clef ;
//    · `durchfuehrung` la meme clef (dwKey) — c'est le ZEITBEFUND, la
//      decision prise sur chaque Schicht ;
//    · `antraege[].name` — et avec lui `abs`, qui en DERIVE
//      (`buildAbsences`, lib/woche.js:1140).
//
//  Apres un changement de nom, l'homme gardait sa fiche et perdait son plan,
//  ses confirmations, ses decisions et ses demandes. Rien ne le disait.
//
//  CE QUI N'EST PAS CONCERNE, mesure magasin par magasin (le rapport L16
//  nommait deux faux coupables) : `msgs[].maId`, `anwesen`, `psaq`, `verf`
//  sont clefes par IDENTIFIANT ; `noten` par `m.id` ; `abs` est DERIVE
//  d'`antraege` et suit tout seul. `wKey` passe par `namensSchluessel`, qui
//  minuscule et recolle les espaces : un changement de CASSE SEULE ne casse
//  donc aucune clef, et ce fichier ne fait rien dans ce cas.
//
//  AUCUNE ETAPE NE PEUT PERDRE UNE DECISION. C'est la seule facon de faire
//  une migration a cinq magasins sans transaction. Les trois cartes a clefs
//  sont RECOPIEES sous la clef neuve, l'ancienne clef RESTE EN PLACE. Si
//  l'application tombe au milieu, les deux noms repondent ; rien n'est
//  orphelin, et la clef restante est inerte puisque plus personne ne porte
//  l'ancien nom. Le plan et les demandes, eux, ne portent qu'UN nom : ils
//  sont remplaces — et un echec les laisse simplement dans l'etat
//  d'aujourd'hui, jamais dans un etat pire.
//
//  LES HOMONYMES SONT LA LIMITE, ET ELLE EST DITE. `conf`, `waState` et
//  `durchfuehrung` sont clefes par le NOM : deux homonymes y partagent DEJA
//  une seule case (c'est le defaut A.2/LL954, qui n'est pas de ce lot).
//  Quand l'ancien ou le nouveau nom est porte par quelqu'un d'autre, la
//  valeur de cette case est genuinement ambigue : la recopier donnerait a
//  l'un les decisions de l'autre. Ce fichier REFUSE alors de toucher aux
//  trois cartes, migre ce qui est sans ambiguite (le plan, ligne par ligne,
//  par `maId`) et le DIT a l'appelant, qui le dit a l'homme. Un demi-geste
//  annonce vaut mieux qu'un geste entier qui se trompe de personne.
// ============================================================
import { clean, namensSchluessel } from "../format.js";

/** La clef d'une carte par semaine et par personne — la MEME autorite que
 *  `wKey` (modules/bestaetigung/logic.js) et `dwKey`
 *  (modules/durchfuehrung/logic.js). Elle n'est pas recopiee ici pour etre
 *  jolie : deux fabricants d'une meme clef finissent toujours par diverger
 *  (n°319, n°323). Elle est VERIFIEE contre les deux dans le banc. */
export const personenSchluessel = (tag, name) => `${tag}_${namensSchluessel(name)}`;

/** Le nom `n` est-il porte par quelqu'un d'AUTRE que `id` ? */
export function nameGeteilt(mitarbeiter, n, id) {
  const k = namensSchluessel(n);
  if (!k) return false;
  return (mitarbeiter || []).some((m) => m && m.id !== id && namensSchluessel(m.name) === k);
}

/** Recopie sous la clef neuve toutes les entrees de l'ancienne personne.
 *  L'ANCIENNE CLEF RESTE : rien n'est jamais retire.
 *  Rend la carte inchangee (le MEME objet) quand il n'y a rien a faire. */
export function karteUmhaengen(karte, alt, neu) {
  if (!karte || typeof karte !== "object") return { karte, zahl: 0 };
  const a = namensSchluessel(alt), b = namensSchluessel(neu);
  if (!a || !b || a === b) return { karte, zahl: 0 };
  const neuEintraege = {};
  let zahl = 0;
  for (const k of Object.keys(karte)) {
    const i = k.lastIndexOf("_");
    if (i < 0 || k.slice(i + 1) !== a) continue;
    const ziel = k.slice(0, i + 1) + b;
    if (karte[ziel] !== undefined) continue;        // deja la : on n'ecrase pas
    neuEintraege[ziel] = karte[k];
    zahl++;
  }
  return zahl ? { karte: { ...karte, ...neuEintraege }, zahl } : { karte, zahl: 0 };
}

/** LAUF 4 · ma-erreichbarkeit tour 10 (MJ1) — state:wa_ohne : { <tag>_<nom>: « pos@maId,… » },
 *  la liste des cellules orphelines au moment de l'envoi de la clef. Recopier la liste ENTIÈRE
 *  sous le nom neuf, en laissant l'ancienne, se trompe deux fois : l'ancienne liste pointe des
 *  cellules qui ne portent plus l'ancien nom (périmée → renvoi à celui qui garde l'ancien nom),
 *  et la neuve liste des cellules d'un autre (périmée → renvoi). La règle suit donc les
 *  CELLULES, comme `wocheUmbenennen` : une entrée sans maId, ou avec la maId renommée, part
 *  sous la clef neuve et QUITTE l'ancienne ; une entrée d'une autre maId reste. Une clef neuve
 *  déjà là reçoit l'union (une entrée de plus = un renvoi, jamais un faux reçu). Rejouée : rien.
 *  Même règle en SQL : wa_ohne_umbenennen_karte (20261106150700). */
export function waOhneKarteUmhaengen(karte, alt, neu, id) {
  if (!karte || typeof karte !== "object") return { karte, zahl: 0 };
  const a = namensSchluessel(alt), b = namensSchluessel(neu);
  if (!a || !b || a === b) return { karte, zahl: 0 };
  const mid = clean(id);
  const eigen = (x) => { const i = x.indexOf("@"); const m = i < 0 ? "" : clean(x.slice(i + 1)); return !m || m === mid; };
  const teile = (v) => String(v).split(",").filter(Boolean);
  const aus = {};
  let zahl = 0;
  for (const k of Object.keys(karte)) {
    const i = k.lastIndexOf("_");
    if (i < 0 || k.slice(i + 1) !== a || typeof karte[k] !== "string") continue;
    const ziel = k.slice(0, i + 1) + b;
    if (karte[ziel] !== undefined && typeof karte[ziel] !== "string") continue;
    const liste = teile(karte[k]);
    const mit = liste.filter(eigen), bleibt = liste.filter((x) => !eigen(x));
    if (karte[ziel] !== undefined && !mit.length) continue;
    aus[ziel] = [...new Set([...(karte[ziel] !== undefined ? teile(karte[ziel]) : []), ...mit])].join(",");
    if (mit.length) aus[k] = bleibt.join(",");
    zahl++;
  }
  return zahl ? { karte: { ...karte, ...aus }, zahl } : { karte, zahl: 0 };
}

/** Les demandes de cette personne portent le nom neuf. */
export function antraegeUmbenennen(antraege, alt, neu) {
  if (!Array.isArray(antraege)) return { antraege, zahl: 0 };
  const a = namensSchluessel(alt);
  if (!a || a === namensSchluessel(neu)) return { antraege, zahl: 0 };
  let zahl = 0;
  const out = antraege.map((x) => {
    if (!x || namensSchluessel(x.name) !== a) return x;
    zahl++;
    return { ...x, name: neu };
  });
  return zahl ? { antraege: out, zahl } : { antraege, zahl: 0 };
}

/** Une cellule de jour porte-t-elle CETTE personne sous l'ancien nom ?
 *  `maId` vide = on ne sait pas, et le nom suffit ; `maId` d'un AUTRE =
 *  c'est un homonyme, on ne touche pas. */
const zelleGehoert = (zelle, feld, idFeld, a, id) => {
  if (!zelle || namensSchluessel(zelle[feld]) !== a) return false;
  const mid = clean(zelle[idFeld]);
  return !mid || mid === clean(id);
};

/** Reecrit les deux colonnes de noms du plan d'UNE semaine, ligne par ligne.
 *  Mute `woche` en place — l'appelant lui donne une copie (`updateWeek` le
 *  fait deja : il passe un `JSON.parse(JSON.stringify(...))`). */
export function wocheUmbenennen(woche, alt, neu, id) {
  const a = namensSchluessel(alt);
  let zahl = 0;
  if (!woche || !a || a === namensSchluessel(neu)) return 0;
  ((woche.blocks) || []).forEach((b) => {
    ((b && b.pers) || []).forEach((p) => {
      ((p && p.perDay) || []).forEach((z) => {
        if (zelleGehoert(z, "gemeldet", "maId", a, id)) { z.gemeldet = neu; zahl++; }
        if (zelleGehoert(z, "abgerechnet", "abMaId", a, id)) { z.abgerechnet = neu; zahl++; }
      });
    });
  });
  return zahl;
}

/** TOUT le calcul d'un changement de nom, sans aucune ecriture.
 *  Rend ce qu'il faut ecrire, ce qui a ete refuse, et de quoi le dire. */
//  LAUF 4 · ma-erreichbarkeit tour 10 (MJ1) — `waOhne` : state:wa_ohne, la liste des cellules
//  orphelines à l'envoi, clefée comme state:wa (<tag>_<nom>). Elle suit le renommage avec la
//  clef d'envoi, sinon la clef neuve porte l'heure SANS sa liste et l'orpheline devenue
//  livrable passe pour reçue. Absente (appelant d'avant), elle n'est pas touchée.
export function umbenennenPlan({ mitarbeiter, weeks, conf, wa, waOhne, durchfuehrung, antraege, id, alt, neu } = {}) {
  const a = namensSchluessel(alt), b = namensSchluessel(neu);
  // Une casse qui change, un espace en trop : aucune clef ne bouge.
  if (!a || !b || a === b) return { nichts: true };

  // Les trois cartes sont clefees par le NOM : un homonyme des deux cotes
  // rend leur contenu ambigu. On n'y touche pas, et on le dit.
  const geteilt = nameGeteilt(mitarbeiter, alt, id) || nameGeteilt(mitarbeiter, neu, id);

  const c = geteilt ? { karte: conf, zahl: 0 } : karteUmhaengen(conf, alt, neu);
  const w = geteilt ? { karte: wa, zahl: 0 } : karteUmhaengen(wa, alt, neu);
  const wo = geteilt ? { karte: waOhne, zahl: 0 } : waOhneKarteUmhaengen(waOhne, alt, neu, id);
  const d = geteilt ? { karte: durchfuehrung, zahl: 0 } : karteUmhaengen(durchfuehrung, alt, neu);
  const an = antraegeUmbenennen(antraege, alt, neu);

  // Le plan se migre TOUJOURS : il est ligne par ligne, et `maId` y tranche
  // l'homonymie sans ambiguite.
  const wochen = [];
  (Array.isArray(weeks) ? weeks : []).forEach((wo) => {
    if (!wo || !wo.tag) return;
    const probe = JSON.parse(JSON.stringify(wo));
    const n = wocheUmbenennen(probe, alt, neu, id);
    if (n) wochen.push({ tag: wo.tag, zahl: n });
  });

  const zahlen = {
    plan: wochen.reduce((s, x) => s + x.zahl, 0),
    wochen: wochen.length,
    conf: c.zahl, wa: w.zahl, ...(waOhne !== undefined ? { waOhne: wo.zahl } : {}), durchfuehrung: d.zahl, antraege: an.zahl,
  };
  return {
    nichts: !(zahlen.plan || zahlen.conf || zahlen.wa || zahlen.waOhne || zahlen.durchfuehrung || zahlen.antraege) && !geteilt,
    geteilt,
    conf: c.karte, wa: w.karte, ...(waOhne !== undefined ? { waOhne: wo.karte } : {}), durchfuehrung: d.karte, antraege: an.antraege,
    wochen, zahlen,
  };
}
