// ============================================================
//  V10 · SCHIRM — CHOISIR LE MOIS QUI PORTE LA LIGNE, AVANT DE LIRE.
//
//  LEÇON n°435, puis K-1414 (02.09.2026) : une sonde ne déduit pas un défaut
//  de l'application de sa propre cécité. Trois sondes du Lohn lisaient
//  `tr.lm-row` sans jamais toucher au sélecteur de mois `.mp`. Tant que la
//  production ouvrait sur août 2026, elles trouvaient leur témoin ; le jour où
//  l'écran s'est mis à ouvrir sur février 2027 — une seule ligne, T12-B à
//  165,00 € — elles ont rendu ROUGE un étalon qui valait 88,00 €, une case
//  « abgerechnet » lue `null`, et un témoin « introuvable par la recherche ».
//  Aucune de ces trois rougeurs ne disait quoi que ce soit de l'application.
//
//  POURQUOI L'ÉCRAN OUVRE OÙ IL OUVRE : la barre des mois ne porte que les
//  mois qui comptent une Schicht planifiée, et l'atterrissage suit les
//  données. le propriétaire l'a vu de lui-même le 02.09 (« ca spingen d aout a
//  decembre ») et a tranché — K-1417 : le mois COURANT y entre TOUJOURS. Il
//  n'a jamais été tranché que l'écran ouvre sur AOÛT : une sonde qui compte
//  là-dessus compte sur un hasard.
//
//  CE QUE K-1417 CHANGE POUR CET OUTIL (03.09.2026, tick schirm-monat).
//  Tant que la barre ne portait que des mois de données, « reculer » suffisait
//  presque toujours : l'atterrissage tombait au bout de la barre. Depuis que
//  le mois courant y est TOUJOURS, l'écran peut atterrir AU MILIEU — et un
//  témoin planté dans un mois POSTÉRIEUR (février 2027 était exactement cela)
//  devient INATTEIGNABLE pour un outil qui ne sait que reculer. Une recherche
//  qui n'a regardé qu'un côté et conclut « introuvable » refait, par l'autre
//  bout, la faute même que K-1414 a nommée. Le parcours va donc en arrière
//  D'ABORD (le cas mesuré), puis en avant, et `visites` porte les deux.
//
//  CE QUE CE MODULE DONNE : le geste, une seule fois, pour toutes les sondes
//  du Lohn. Il rend ce qu'il a visité — pour que l'échec, s'il vient, nomme
//  les mois regardés au lieu d'accuser l'application.
//
//  Il vit HORS de `proben/` : ce dossier ne contient que des sondes
//  (`*.schirm.mjs`), et un fichier qui n'en est pas une y tuait la volée
//  entière (K-0087).
//
//  ÉTAT AU 03.09.2026, MATIN (l'en-tête se met à jour, il ne s'efface pas) —
//  RELU SUR LES 34 SONDES, pas déduit :
//   · AUCUNE sonde ne compare son mois courant à une date écrite en dur. Les
//     « 2026-08 » qui restent (lohn-absenzen-kategorien, lohn-ausfallschicht,
//     lohn-buerolohn-doppelzugehoerigkeit, lohn-nachweis-pdf-vorlage,
//     lohn-zuschlaege-kumul, lohn-etalon-sechs-flaechen) sont des ÉTALONS —
//     le mois du semis — et ils ont le droit d'être datés : c'est
//     exactement ce que garde l'assertion ③ du banc
//     v10.keine-sonde-friert-ein-datum-ein.
//   · SIX sondes gardent encore une copie locale de la ligne d'horloge
//     (`new Date().toISOString().slice(0, 7)`) au lieu d'appeler
//     `monatJetzt()`. Deux d'entre elles y sont ÉPINGLÉES par l'assertion ②
//     du même banc : les rassembler ici est une réparation qui se paie aussi
//     dans le banc, donc elle appartient à un tick qui possède les deux.
//     Une copie ne ment pas — c'est le même geste — mais la prochaine ne le
//     saura pas.
//   · LE QUOTA DE SORTIE (Supabase coupé à 402 le 03.09) NE VIENT PAS D'ICI :
//     une recherche de mois CLIQUE, elle ne renavigue pas — l'app n'est pas
//     rechargée, et `schirm.mjs` ne comptera donc aucun chargement pour ce
//     parcours. Ce qu'il coûte est en requêtes de données, un mois visité à
//     la fois, et c'est `BUDGET_MS` qui le borne. Ne pas relever ce budget
//     pour « voir plus de mois » sans regarder ce que la barre tire.
// ============================================================

//  03.09.2026 (tick schirm-monat) — LE MOIS COURANT SE LIT À L'HORLOGE, ICI.
//  Deux sondes portaient « 2026-08 » écrit à la main pour dire « ce mois-ci » :
//  vrai le jour où elles ont été écrites, ROUGES le 1er septembre à minuit sans
//  qu'une ligne de l'application ait bougé (banc
//  v10.keine-sonde-friert-ein-datum-ein). Le geste est offert une fois, ici,
//  pour qu'aucune sonde n'ait plus de raison de le réécrire chez elle.
export const monatJetzt = () => new Date().toISOString().slice(0, 7);

//  03.09.2026 — UNE RECHERCHE NE MANGE PAS LE BUDGET DE LA SONDE. Une volée
//  SCHIRM tient en minutes ; 20 pas à 700 ms font déjà 14 s pour une seule
//  lecture, et le parcours regarde désormais les deux côtés. Le plafond de
//  temps est donc explicite et RENDU au rapport : une recherche coupée par son
//  budget doit le DIRE, jamais se faire passer pour un « introuvable ».
const BUDGET_MS = 30000;

//  03.09.2026 — LE `.mp` QU'ON LIT ET LE `.mp` QU'ON CLIQUE SONT LE MÊME.
//  L'app rend PLUSIEURS `.mp`, et l'un d'eux n'a PAS de bouton : en mode
//  « Gesamt » la barre se réduit à son seul libellé (src/legacy/App.jsx:5133,
//  « Gesamt — alle geladenen Wochen »), tandis que la vraie barre porte
//  ‹ label › (App.jsx:7495, LohnBereich.jsx:411). L'ancien code prenait le
//  libellé du PREMIER `.mp` et le bouton du premier `.mp button` du document —
//  deux éléments qui peuvent appartenir à des barres DIFFÉRENTES : on lisait
//  alors « Gesamt … » en croyant reculer dans les mois, jusqu'à la borne. On
//  choisit donc LA barre qui sait bouger, et on lui prend son libellé ET ses
//  boutons.
const LAGE = (t) => {
  const barres = [...document.querySelectorAll(".mp")];
  const mp = barres.find((b) => b.querySelector("button")) || barres[0] || null;
  const lab = mp ? mp.querySelector(".mp-l") : null;
  const boutons = mp ? [...mp.querySelectorAll("button")] : [];
  const prec = boutons[0] || null;   // le ‹ est le PREMIER bouton de SA barre
  const suiv = boutons[1] || null;   // le › est le second
  const zeilen = [...document.querySelectorAll("tr.lm-row")];
  return {
    mois: lab ? lab.innerText.trim() : null,
    barre: !!mp,
    recul_possible: !!prec && !prec.disabled,
    avance_possible: !!suiv && !suiv.disabled,
    zeilen: zeilen.length,
    // `t` vide = on ne cherche aucune ligne, on ne lit que le mois. L'ancien
    // appel passait « " " » comme non-cible : un espace est contenu dans
    // presque toute ligne, et `cible` rendait vrai pour rien.
    cible: !t ? false : zeilen.some((r) => (r.innerText || "").toLowerCase().includes(String(t).toLowerCase())),
  };
};

//  JAMAIS DE CATCH MUET (leçon « le garde-fou qui cache le manque »). Une
//  `page.evaluate` meurt pour de bonnes raisons — l'app renavigue et le
//  contexte d'exécution disparaît. Avalée, l'erreur devient « mois
//  introuvable » et accuse l'application ; relancée nue, elle devient une
//  exception sans sujet au rapport. Elle est donc PORTÉE dans l'état, nommée,
//  et la phrase d'échec la recopie.
const etatLeer = (grund) => ({
  mois: null, barre: false, recul_possible: false, avance_possible: false,
  zeilen: 0, cible: false, fehler: grund,
});

const monatsLage = async (page, treffer) => {
  try {
    return await page.evaluate(LAGE, treffer || "");
  } catch (e) {
    return etatLeer(`la barre des mois n'a pas pu être lue : ${String(e).slice(0, 140)}`);
  }
};

//  Un pas, dans un sens ou dans l'autre. Rend `false` dès que le bouton manque
//  ou est désactivé — c'est la BORNE naturelle de la barre. L'erreur de
//  lecture est retenue par l'état suivant, pas ici : un pas qui n'a pas eu
//  lieu arrête la boucle, et `bloque`/`fehler` diront pourquoi.
const einenMonat = async (page, vor) => {
  try {
    return await page.evaluate((v) => {
      const barres = [...document.querySelectorAll(".mp")];
      const mp = barres.find((b) => b.querySelector("button"));
      if (!mp) return false;
      const bs = [...mp.querySelectorAll("button")];
      const b = v ? bs[1] : bs[0];
      if (!b || b.disabled) return false;
      b.click();
      return true;
    }, !!vor);
  } catch {
    return false;
  }
};

//  L'attente vient de la sonde quand elle en a une (`o.attendre`), sinon de
//  nous : un outil partagé ne doit pas mourir sur `o.attendre is not a
//  function` chez un appelant qui ne passe pas les outils du cadre.
const warte = (o, ms) => (o && typeof o.attendre === "function"
  ? o.attendre(ms)
  : new Promise((r) => setTimeout(r, ms)));

/**
 * Le parcours commun aux deux recherches : un pas tant que `atteint(etat)` est
 * faux, en arrière puis en avant, sous TROIS bornes — le nombre de pas, le
 * budget de temps, et le mois qui NE BOUGE PAS.
 *
 * 03.09.2026 — LA BARRE BLOQUÉE EST UN FAIT, PAS UN SILENCE. Un clic qui ne
 * change pas le libellé (le repeint n'est pas venu, ou le bouton ne mène nulle
 * part) faisait brûler les 14 pas puis rendre « introuvable » : la sonde
 * accusait l'application d'un mois manquant alors que l'instrument n'avait pas
 * bougé. On s'arrête au premier pas stérile, et `bloque` le dit.
 */
async function parcourir(page, o, treffer, atteint, { max, warten, budgetMs }) {
  const debut = Date.now();
  const visites = [];
  let e = await monatsLage(page, treffer);
  visites.push(e.mois);
  let bloque = false;
  let budget_depasse = false;

  const sens = async (vor) => {
    const peut = () => (vor ? e.avance_possible : e.recul_possible);
    for (let i = 0; i < max && !atteint(e) && peut(); i++) {
      if (Date.now() - debut > budgetMs) { budget_depasse = true; return; }
      const avant = e.mois;
      if (!(await einenMonat(page, vor))) break;
      await warte(o, warten);
      e = await monatsLage(page, treffer);
      visites.push(e.mois);
      if (e.mois && e.mois === avant) { bloque = true; return; }
    }
  };

  await sens(false);                                   // en arrière d'abord : le cas mesuré (K-1414)
  if (!atteint(e) && !bloque && !budget_depasse && !e.fehler) {
    // K-1417 : le mois courant est TOUJOURS dans la barre, l'atterrissage peut
    // donc tomber au milieu. Le côté qu'on n'a pas regardé n'est pas un vide.
    await sens(true);
  }

  return {
    trouve: atteint(e),
    mois: e.mois,
    zeilen: e.zeilen,
    visites,
    bloque,
    budget_depasse,
    fehler: e.fehler || null,
    dauer_ms: Date.now() - debut,
  };
}

/**
 * Parcourt la barre des mois jusqu'à ce que `nom` paraisse dans une ligne.
 * @returns {{trouve:boolean, mois:string|null, zeilen:number, visites:string[],
 *            bloque:boolean, budget_depasse:boolean, fehler:string|null, dauer_ms:number}}
 *   `visites` nomme les mois regardés : un échec doit dire OÙ il a cherché.
 */
export async function monatMitZeileSuchen(page, o, nom, { max = 14, warten = 700, budgetMs = BUDGET_MS } = {}) {
  return parcourir(page, o, nom, (e) => !!e.cible, { max, warten, budgetMs });
}

/**
 * Parcourt jusqu'au MOIS NOMMÉ (ex. « August 2026 »). À utiliser quand la sonde
 * porte un étalon daté : trouver « une ligne au nom du témoin » ne suffit pas,
 * car le même témoin peut avoir une ligne dans un autre mois, avec un autre
 * montant — c'est exactement ce qui a fait lire 165,00 € là où l'étalon vaut
 * 88,00 € (K-1414, février 2027 au lieu d'août 2026).
 *
 * Un ÉTALON a le droit d'être daté : le banc
 * v10.keine-sonde-friert-ein-datum-ein n'interdit que la date en dur donnée
 * pour « le mois courant ». Pour celui-là, `monatJetzt()` est au-dessus.
 */
export async function monatSuchenNachLabel(page, o, muster, { max = 20, warten = 700, budgetMs = BUDGET_MS } = {}) {
  const re = muster instanceof RegExp ? muster : new RegExp(String(muster), "i");
  //  Aucune cible de ligne : on ne lit que le mois.
  return parcourir(page, o, "", (e) => !!(e.mois && re.test(e.mois)), { max, warten, budgetMs });
}

/** La phrase à poser quand la recherche échoue — elle nomme les mois visités,
 *  pour qu'aucun lecteur ne prenne une cécité d'instrument pour un défaut.
 *  03.09.2026 : elle nomme AUSSI la barre bloquée, le budget dépassé et
 *  l'erreur de lecture — trois silences qui se rendaient jusqu'ici sous le seul
 *  mot « introuvable », c'est-à-dire au compte de l'application. */
export const monatFehlschlagSatz = (nom, r) =>
  `${nom} est introuvable dans la barre des mois — visités : ${(r.visites || []).filter(Boolean).join(" → ") || "aucun"}`
  + ` (dernier mois ouvert : ${r.mois || "?"}, ${r.zeilen} ligne(s))`
  + (r.fehler ? ` · LECTURE IMPOSSIBLE : ${r.fehler} — c'est l'instrument, pas l'application` : "")
  + (r.bloque ? " · la barre N'A PAS BOUGÉ au clic : cécité d'instrument, aucun verdict sur l'application" : "")
  + (r.budget_depasse ? ` · recherche coupée par son budget de ${BUDGET_MS} ms : tous les mois n'ont PAS été vus` : "");
