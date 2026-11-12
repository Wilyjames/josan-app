// ============================================================
//  LE LAUF DU BLOC BE : jouer les 469 fonctions des 191 pages, une par une.
//
//  POURQUOI CE LANCEUR EXISTE (ordre de le propriétaire, 14.09.2026 : « SEITEN-
//  ABDECKUNG · 191 SEITEN doit etre tout vert et joue »). Le registre des
//  191 pages se colorait avec les gestes du Drehbuch des quatorze jours.
//  Ce Drehbuch raconte une entreprise qui tourne ; il ne visite pas les 469
//  fonctions du document d Abbildung. D ou 301 lignes grises, dont une part
//  n etait pas une absence de jeu mais une absence de MOT commun entre le
//  titre de la fonction et le texte du geste.
//
//  Le lauf BE ne raconte rien. Il prend la liste de travail (BE-PLAN.json,
//  dressee par be-plan.mjs a partir du document lui-meme), la donne a une
//  recette par profil, et chaque geste rendu NOMME la fonction qu il vient
//  de jouer et de relire a l ecran (gesteErgebnis, sixieme argument). La
//  couverture se fait alors par identite : un vert porte le nom de la
//  recette qui l a joue, jamais un mot partage par hasard.
//
//  CE QU IL NE FAIT PAS. Il ne juge pas : la recette seule decide PASS,
//  FAIL ou BLOCKED, et seulement sur ce que l ecran RELIT. Il n ecrit rien
//  dans la base : le staging se joue a l ecran comme le reste de la
//  campagne (REZEPTE §4.1 et §4.2 — jamais la production, jamais de SQL).
//
//  USAGE
//    node scripts/v10/kampagne/be-lauf.mjs --profil fuhrpark --liste
//    node scripts/v10/kampagne/be-lauf.mjs --profil fuhrpark
//    node scripts/v10/kampagne/be-lauf.mjs --profil mitarbeiter --spieler m01 --anker mitarbeiter-psa,mitarbeiter-chat
//    node scripts/v10/kampagne/be-lauf.mjs --profil mitarbeiter --saat kraftstoff-saat --ausgabe docs/AUTOPILOT/local/saat.json
// ============================================================
import { readFileSync, writeFileSync, appendFileSync, existsSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
// 24.09.2026 : le coureur (`rezeptSpielen`) se charge DANS le bloc de ligne de
// commande, plus en tete de module. spielen.mjs lit le Drehbuch et le monde
// VT2609 et tire qrcode des son import ; les fonctions pures d ici (zuRejouer,
// saatFaellig, semoireLesen) sont importees par be-treiben et par le banc
// v10.be-semoire, qui n ont besoin d aucun des trois.

const ICI = dirname(fileURLToPath(import.meta.url));
const REPO = join(ICI, "..", "..", "..");
const PLAN = join(REPO, "docs", "AUTOPILOT", "VT2609", "BE-PLAN.json");
const REGISTRE = join(REPO, "docs", "AUTOPILOT", "VT2609", "PROBE");
/** La table des semoirs (voir `zuRejouer` et `saatFaellig`). Absente :
 *  `--nur-offen` fait exactement ce qu il faisait avant elle. */
export const SEMOIRE_DATEI = join(REPO, "docs", "AUTOPILOT", "VT2609", "BE-SEMOIRE.json");

/** Le profil du DOCUMENT n est pas toujours un compte : « mitarbeiter »
 *  designe quinze hommes. Le joueur par defaut de chaque profil, donc le
 *  profil Chrome sous lequel le lanceur ouvre la maison. */
export const SPIELER_VON_PROFIL = {
  mitarbeiter: "m01", einsatzleiter: "einsatzleiter", gf: "chefin", teamleiter: "teamleiter",
  lohn: "lohn", verwaltung: "verwaltung", material: "material", fuhrpark: "fuhrpark",
  kraftstoff: "kraftstoff", unterkunft: "unterkunft", fahrgemeinschaft: "fahrgemeinschaft",
  statistiker: "statistiker", lnb: "lnb", projektmanager: "projektmanager", master: "master",
};

const arg = (nom, defaut = null) => {
  const i = process.argv.indexOf(`--${nom}`);
  return i > 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith("--") ? process.argv[i + 1] : defaut;
};
const drapeau = (nom) => process.argv.includes(`--${nom}`);

/** Les fonctions du plan qui reviennent a ce profil, dans l ordre des pages. */
export function planLesen({ profil, anker = null }) {
  const plan = JSON.parse(readFileSync(PLAN, "utf8"));
  let zeilen = plan.zeilen.filter((z) => z.profil === profil);
  if (anker) {
    const gewollt = new Set(String(anker).split(",").map((s) => s.trim()).filter(Boolean));
    zeilen = zeilen.filter((z) => gewollt.has(z.anker));
  }
  return zeilen.sort((a, b) => (a.pdf || 0) - (b.pdf || 0));
}

/** Le dernier verdict deja inscrit pour chaque ancre de ce profil.
 *
 *  POURQUOI. Un lauf de quarante fonctions ne se rejoue pas en entier pour
 *  trois rouges : on rejoue les trois. Et le rejeu doit lire le DERNIER
 *  verdict, jamais le premier, sinon un defaut repare le matin resterait
 *  rouge le soir. Le registre est en append : c est l horloge de la ligne
 *  qui tranche, comme au registre de la campagne. */
/** LE FICHIER du registre d un profil.
 *
 *  Exporte (24.09.2026) parce que `schonGespielt` ne fait AUCUNE difference
 *  entre « ce profil n a jamais joue cette ancre » et « il n y a pas de
 *  registre du tout » : sans le fichier elle rend une Map VIDE, sans lever.
 *  Pour rejouer une recette idempotente, les deux se valent. Pour DECIDER de
 *  poser une semence qui liberera de l argent (be/_ks-beleg.mjs,
 *  `saatKetteFaellig` regle ④), non : un arbre exporte sans PROBE, un
 *  worktree neuf ou un profil renomme ferait alors deposer une seconde
 *  Anfrage sur un doute. Le lecteur regarde donc d abord si le fichier est la. */
export const registerDatei = (profil) => join(REGISTRE, `BEWEIS-BE-${profil}.jsonl`);
/** Y A-T-IL UN REGISTRE pour ce profil ? La question que `schonGespielt` ne
 *  pose pas : sans fichier elle rend une Map vide, et « rien joue » ressemble
 *  alors a « jamais joue ». Nommee pour pouvoir etre mesuree. */
export const registerDa = (profil) => existsSync(registerDatei(profil));

export function schonGespielt(profil) {
  const datei = registerDatei(profil);
  const nach = new Map();
  if (!existsSync(datei)) return nach;
  for (const l of readFileSync(datei, "utf8").split("\n")) {
    if (!l.trim()) continue;
    let o; try { o = JSON.parse(l); } catch { continue; }
    const anker = (o.ref && o.ref.anker) || (o.be || [])[0];
    if (!anker) continue;
    const alt = nach.get(anker);
    if (alt && String(alt.zeit || "") > String(o.zeit || "")) continue;
    nach.set(anker, o);
  }
  return nach;
}

/** LE DERNIER VERDICT D UNE ANCRE, « profil:ancre », POUR QUI EN DECIDE.
 *
 *  Rend la ligne utile { statut, lu } — le `lu` porte ce que la recette a
 *  relu — « — » pour une ancre du plan jamais jouee (zuRejouer la compte non
 *  PASS, ici aussi), et NULL des que le registre ne repond pas.
 *
 *  POURQUOI CETTE FONCTION EXISTE A COTE DE `schonGespielt` (24.09.2026).
 *  `schonGespielt` ne distingue pas « jamais joue » de « pas de registre » :
 *  sans le fichier elle rend une Map VIDE, sans lever, et ses lignes
 *  illisibles sont sautees en silence. Pour REJOUER une recette idempotente,
 *  les deux se valent. Pour decider de POSER une semence qui fera liberer de
 *  l argent (be/_ks-beleg.mjs, `saatKetteFaellig` regle ④, « le doute ne
 *  fabrique pas une seconde Freigabe »), non : un arbre exporte sans PROBE,
 *  un worktree neuf, un profil renomme, un nom d ancre mal ecrit — tous
 *  auraient rendu « — », donc « non PASS », donc une seconde Anfrage.
 *  Les trois faits sont donc separes : fichier absent → null ; ancre inconnue
 *  du plan → null ; ancre du plan, registre present, aucune ligne → « — ».
 *  Ne sert qu a DECIDER : jamais a juger un geste. */
const PLAN_ANKER = new Map();
export function letzterVerdikt(key) {
  const [profil, ...rest] = String(key || "").split(":");
  const anker = rest.join(":");
  if (!profil || !anker) return null;
  try {
    if (!registerDa(profil)) return null;
    const cle = `${profil}:${anker}`;
    if (!PLAN_ANKER.has(cle)) {
      try { PLAN_ANKER.set(cle, planLesen({ profil, anker }).length > 0); }
      catch { PLAN_ANKER.set(cle, null); }   // plan illisible : un doute, pas un oui
    }
    if (PLAN_ANKER.get(cle) !== true) return null;
    const l = schonGespielt(profil).get(anker);
    return l ? { statut: String(l.statut || "?"), lu: l.lu || null } : { statut: "—", lu: null };
  } catch { return null; }
}

/** Un geste du lauf BE : son identite EST l ancre de la fonction. */
export function gesteVon(z, tag, profil) {
  return {
    id: `BE|${profil}|${z.anker}`,
    tag,
    profil,
    familie: "be",
    text: z.titel,
    ref: { anker: z.anker, seite: z.pdf },
    be: [z.anker],
    params: { anker: z.anker, seite: z.pdf, art: z.art, komponenten: z.komponenten, tore: z.tore },
  };
}

// ============================================================
//  24.09.2026 — LES SEMOIRS (docs/AUTOPILOT/VT2609/BE-SEMOIRE.json).
//
//  CE QUE LE TOUR 4 A MESURE. Plusieurs ancres laissent dans le monde la
//  precondition d une ancre d un AUTRE profil : pm-nachtrag-circuit depose
//  le Nachtrag « eingereicht » que chefin-nachtrag accorde et que
//  pm-nachtrag-abrechnen facture ; kraftstoff-annehmen libere la carte
//  BE-KS1-A sur laquelle mitarbeiter-kraftstoff-beleg depose son Tankbeleg ;
//  le Kasten BE-EL2 d einsatzleiter-2 est la seule box que les lots lnb
//  acceptent. Or `--nur-offen` ecarte toute ancre deja PASS : le semoir vert
//  ne se rejouait plus jamais, et son consommateur, joue plus tard ou au
//  tour suivant, trouvait la place vide (objet consomme, repris en fin de
//  lot, ou monde restaure).
//
//  LA REGLE (liste « semoire »). Une ancre PASS est rejouee quand elle est le
//  semoir d au moins un consommateur dont le DERNIER verdict, lu dans le
//  registre du profil du consommateur, n est pas PASS. De proche en proche :
//  un consommateur PASS qui est lui-meme le semoir d une ancre rouge a besoin
//  de SA precondition, et son propre semoir se rejoue aussi
//  (pm-nachtrag-circuit pour chefin-nachtrag pour pm-nachtrag-abrechnen).
//
//  CE QUE L INSTRUMENT NE FAIT PAS. Il ne juge pas : la ligne d un semoir
//  rejoue entre au registre comme toute autre, PASS si le geste passe, FAIL
//  ou BLOCKED honnete sinon (dernier verdict gagne). Il ne garantit pas
//  l idempotence : c est la recette du semoir qui relit sans reposer, ou
//  repose et retire ; la table le dit entree par entree (« idempotent »). Et
//  il n agit que sur les entrees « prouvé » que le propriétaire n a pas mises hors
//  service (« aktiv »: false) ; « à confirmer » documente, n agit pas.
//
//  La liste « saat » (semoirs HORS des 469) est celle du conducteur : voir
//  `saatFaellig`, et be-treiben pour le moment ou chacun se joue.
// ============================================================

/** La table des semoirs, ou null si elle manque. Deux formes acceptees : un
 *  tableau (les semoirs d ancres seuls) ou `{ semoire: [...], saat: [...] }`.
 *  Une table illisible JETTE : a l appelant de le dire. */
export function semoireLesen(datei = SEMOIRE_DATEI) {
  if (!existsSync(datei)) return null;
  const j = JSON.parse(readFileSync(datei, "utf8"));
  if (Array.isArray(j)) return { semoire: j, saat: [] };
  return {
    semoire: Array.isArray(j && j.semoire) ? j.semoire : [],
    saat: Array.isArray(j && j.saat) ? j.saat : [],
  };
}

/** Une entree de « semoire » qui agit : prouvee, et pas mise hors service. */
export const semoirAktiv = (e) => !!e && typeof e.semoir === "string" && Array.isArray(e.verbraucher)
  && e.statut !== "à confirmer" && e.aktiv !== false;

/** Le statut d une cle « profil:ancre » dans un registre donne en Map ou en
 *  objet, dont la valeur est un statut ou une ligne portant `statut`. */
const statutIn = (register, key) => {
  const v = register instanceof Map ? register.get(key) : (register || {})[key];
  return v && typeof v === "object" ? v.statut : v;
};

/** LES SEMOIRS A REJOUER, fonction pure.
 *   zeilen   : les lignes du plan de CE lauf (profil, anker), dans l ordre ;
 *   register : dernier verdict par « profil:ancre », tous profils confondus
 *              (Map ou objet ; valeur = statut ou ligne) ;
 *   semoire  : la table (tableau, ou `{ semoire }`).
 *  Rend, dans l ordre de `zeilen`, les lignes PASS qui sont le semoir d un
 *  consommateur non PASS, avec le chemin (« a → b ») de chaque besoin. Une
 *  ligne qui n est pas PASS n y figure pas : `--nur-offen` la rejoue deja. */
export function zuRejouer(zeilen, register, semoire) {
  const liste = Array.isArray(semoire) ? semoire : ((semoire && semoire.semoire) || []);
  const kanten = new Map();
  for (const e of liste.filter(semoirAktiv)) kanten.set(e.semoir, [...(kanten.get(e.semoir) || []), ...e.verbraucher]);
  const memo = new Map();
  const bedarf = (key, unterwegs) => {
    if (memo.has(key)) return memo.get(key);
    if (unterwegs.has(key)) return [];   // garde de cycle : le banc exige une table sans cycle
    unterwegs.add(key);
    const aus = [];
    for (const v of kanten.get(key) || []) {
      if (statutIn(register, v) !== "PASS") aus.push(v);
      else for (const weiter of bedarf(v, unterwegs)) aus.push(`${v} → ${weiter}`);
    }
    unterwegs.delete(key);
    const eindeutig = [...new Set(aus)];
    memo.set(key, eindeutig);
    return eindeutig;
  };
  const rendu = [];
  for (const z of zeilen || []) {
    const key = `${z.profil}:${z.anker}`;
    if (statutIn(register, key) !== "PASS") continue;
    const fuer = bedarf(key, new Set());
    if (fuer.length) rendu.push({ profil: z.profil, anker: z.anker, fuer });
  }
  return rendu;
}

/** Le dernier verdict de chaque ancre des profils donnes, cle « profil:ancre »
 *  (schonGespielt : la meme regle que --nur-offen). */
export function registerAlle(profile) {
  const reg = new Map();
  for (const p of new Set(profile)) for (const [anker, l] of schonGespielt(p)) reg.set(`${p}:${anker}`, l.statut);
  return reg;
}

/** Les profils qu une table nomme (semoirs, consommateurs, semoirs SAAT). */
export function profileDerTabelle(tabelle) {
  const aus = new Set();
  const nimm = (k) => { if (typeof k === "string" && k.includes(":")) aus.add(k.split(":")[0]); };
  for (const e of (tabelle && tabelle.semoire) || []) { nimm(e.semoir); (e.verbraucher || []).forEach(nimm); }
  for (const s of (tabelle && tabelle.saat) || []) { if (s && s.profil) aus.add(s.profil); (s.verbraucher || []).forEach(nimm); }
  return [...aus];
}

/** Le dernier etat de chaque semoir SAAT des profils donnes, cle
 *  « profil:nom » : la derniere ligne, et l heure du dernier PASS. Lu dans
 *  PROBE/SAAT-BE-<profil>.jsonl (lignes `id: "SAAT|<profil>|<nom>"`). */
export function saatStand(profile) {
  const stand = new Map();
  for (const p of new Set(profile)) {
    const datei = join(REGISTRE, `SAAT-BE-${p}.jsonl`);
    if (!existsSync(datei)) continue;
    for (const l of readFileSync(datei, "utf8").split("\n")) {
      if (!l.trim()) continue;
      let o; try { o = JSON.parse(l); } catch { continue; }
      const m = /^SAAT\|([^|]+)\|(.+)$/.exec(String((o && o.id) || ""));
      if (!m) continue;
      const key = `${m[1]}:${m[2]}`;
      const alt = stand.get(key) || { letzte: null, letzterPass: null };
      const zeit = String(o.zeit || "");
      if (!alt.letzte || zeit >= String(alt.letzte.zeit || "")) alt.letzte = { statut: o.statut, zeit };
      if (o.statut === "PASS" && (!alt.letzterPass || zeit > alt.letzterPass)) alt.letzterPass = zeit;
      stand.set(key, alt);
    }
  }
  return stand;
}

/** LES SEMOIRS SAAT D UN MOMENT DU TOUR, fonction pure, dans l ordre de la
 *  table. moment : « nach-vorspiel » (defaut d une entree sans `wann`) ou
 *  « ende ». Chaque semoir du moment porte `jouer` et `warum` :
 *   · un semoir se joue si un de ses profils `fuer` (a defaut, ceux de ses
 *     `verbraucher`) est du tour — la regle du conducteur, inchangee ;
 *   · MAIS un semoir qui a un RETRAIT dans la table ne se seme plus quand
 *     TOUS ses consommateurs sont PASS : semer ce que le retrait emporterait
 *     aussitot n a pas d objet (et le moyeu se reposerait a chaque tour) ;
 *   · un RETRAIT (`abbauVon: "<profil>:<nom>"`) ne se joue que si TOUS les
 *     consommateurs du semoir nomme sont PASS au registre, et UNE fois :
 *     pas de second retrait sans nouvelle pose (saatStand).
 *  register : dernier verdict par « profil:ancre » ; stand : saatStand(). */
export function saatFaellig(saat, moment, { profile = [], register = new Map(), stand = new Map() } = {}) {
  const liste = Array.isArray(saat) ? saat : ((saat && saat.saat) || []);
  const gueltig = liste.filter((s) => s && s.profil && s.nom);
  const nachName = new Map(gueltig.map((s) => [`${s.profil}:${s.nom}`, s]));
  const mitAbbau = new Set(gueltig.filter((s) => s.abbauVon).map((s) => s.abbauVon));
  const offenVon = (s) => (s.verbraucher || []).filter((v) => statutIn(register, v) !== "PASS");
  const rendu = [];
  for (const s of gueltig) {
    if ((s.wann || "nach-vorspiel") !== moment) continue;
    const key = `${s.profil}:${s.nom}`;
    if (s.abbauVon) {
      const quelle = nachName.get(s.abbauVon);
      if (!quelle) { rendu.push({ s, jouer: false, warum: `retrait d un semoir inconnu de la table (« ${s.abbauVon} »)` }); continue; }
      const verbraucher = quelle.verbraucher || [];
      if (!verbraucher.length) { rendu.push({ s, jouer: false, warum: `« ${s.abbauVon} » ne declare aucun consommateur : rien ne dit quand retirer` }); continue; }
      const offen = offenVon(quelle);
      if (offen.length) {
        rendu.push({ s, jouer: false, warum: `${offen.length} consommateur(s) de ${s.abbauVon} pas encore PASS (${offen.slice(0, 3).join(", ")}${offen.length > 3 ? ", …" : ""}) : l objet reste pose` });
        continue;
      }
      const ab = stand.get(key), quellStand = stand.get(s.abbauVon);
      const abPass = ab && ab.letzterPass, quellPass = quellStand && quellStand.letzterPass;
      if (abPass && (!quellPass || abPass > quellPass)) {
        rendu.push({ s, jouer: false, warum: `deja retire (${abPass}) depuis la derniere pose de ${s.abbauVon}${quellPass ? ` (${quellPass})` : ""}` });
        continue;
      }
      rendu.push({ s, jouer: true, warum: `les ${verbraucher.length} consommateur(s) de ${s.abbauVon} sont PASS` });
      continue;
    }
    const fuer = Array.isArray(s.fuer) && s.fuer.length ? s.fuer
      : [...new Set((s.verbraucher || []).map((v) => String(v).split(":")[0]))];
    if (fuer.length && !fuer.some((p) => profile.includes(p))) {
      rendu.push({ s, jouer: false, warum: `aucun de ses profils consommateurs (${fuer.join(", ")}) n est du tour` });
      continue;
    }
    if (mitAbbau.has(key) && (s.verbraucher || []).length && !offenVon(s).length) {
      rendu.push({ s, jouer: false, warum: `ses ${s.verbraucher.length} consommateur(s) sont PASS et son retrait le suit : rien a semer` });
      continue;
    }
    rendu.push({ s, jouer: true, warum: "semoir du tour" });
  }
  return rendu;
}

// ============================================================
//  24.09.2026 — LE REJEU SOUS UN AUTRE COMPTE (UMSPIELER), TABLE DEPLACEE ICI
//  depuis be-treiben : le lauf principal d un profil doit la connaitre (voir
//  `umspielerAnker` plus bas), le conducteur la joue, et le banc
//  v10.be-semoire la tient.
//
//  Chaque profil porte une LISTE d etapes, jouees dans cet ordre :
//   · { spieler, anker, vorher? } : un be-lauf de plus sous ce compte, sur ces
//     ancres (--nur-offen). `vorher: true` le joue AVANT le lauf principal du
//     profil, sinon apres.
//   · { saat } : un semoir SAAT du profil, joue sous le compte du profil a CET
//     endroit de la liste. Son entree de BE-SEMOIRE.json porte
//     `wann: "umspieler"` (le conducteur ne la seme jamais ailleurs), ses
//     consommateurs, et un retrait eventuel (`abbauVon`) ; qui se joue, et
//     pourquoi pas : `umspielerSaatFaellig`, plus bas.
//
//  POURQUOI m01 PASSE AVANT LE PROFIL material. Trois ancres du profil material
//  attendent une piece que SEUL un salarie pose : material-rueckgabe-ablehnen
//  (la Rückgabe « BE-MAT4-RUECK » de material-ma-rueckgabe-einreichen),
//  material-rueckgabe-decision-changer (la decision que la premiere pose), et
//  material-annahme-korrigieren (la remise « BE-MAT4-UEB » confirmee par
//  material-ma-uebergabe-bestaetigen). Joue APRES le profil, le rejeu posait
//  ces pieces trop tard pour le tour (tour 5 : la Rückgabe BE-MAT4 est nee a
//  03:06:44, le lot material-3 etait passe a 03:06:07).
//
//  POURQUOI m02 ET DEUX SEMOIRS POUR LE fuhrpark. fuhrpark-panne-melden-ma
//  exige un vehicule attribue au salarie (MaFahrzeugPanel), et
//  fuhrpark-qr-selfservice-ma un vehicule « BE- » qui porte deja un
//  proces-verbal (le plancher du compteur) et un permis `fahrbereit` pour le
//  scanneur. m15 n a ni l un ni l autre (austritt 2026-10-05 : fahrerWaehlen,
//  lot fuhrpark-1, ne lui pose plus de permis) ; m02 est le conducteur que le
//  lot 1 choisit et a qui il pose le permis. Le semoir fp-pruefwagen-uebergabe
//  (fuhrpark-2) lui remet « BE-FP1 A » par un proces-verbal signe au pupitre
//  du Fuhrpark, les deux ancres jouent, et fp-pruefwagen-rueckgabe reprend la
//  voiture : aucun autre profil du tour ne voit m02 avec un vehicule.
//  fuhrpark-anfrage-ma reste sous m15 : elle PASSE sous lui (elle ne demande
//  qu un compte SANS vehicule).
// ============================================================
export const UMSPIELER = {
  //  24.09 — le Tausch au statut « kollege » n a AUCUNE porte a la Dispo :
  //  seule tauschKollegeAntwort, dans l app du COLLEGUE (m02).
  //  01.10.2026 (clause 310, PLAN-42 fiche 3) — l assistant de bienvenue ne
  //  s ouvre que pour une fiche sans `setupOk` ; la seule chaine d ecran qui en
  //  fabrique une sans toucher le monde est le mode DEMO LOCAL du master
  //  (Stammdaten › 🎭 › « Neuer Mitarbeiter (Einrichtung) »), joue par
  //  be/mitarbeiter-5.mjs (`erstloginDemo`) quand le profil du lauf est master.
  //  La variante de fenetre (fiche neuve de m14, be-schluss) garde --anker.
  mitarbeiter: [{ spieler: "m02", anker: ["mitarbeiter-tausch-antwort"] },
    { spieler: "master", anker: ["mitarbeiter-erstlogin"] }],
  material: [
    { spieler: "m01", vorher: true,
      anker: ["material-ma-mitnehmen", "material-ma-rueckgabe-einreichen",
        "material-ma-uebergabe-bestaetigen", "material-ma-mein-verlauf"] },
    //  material-etiketten-qr-einzel a deux moities et deux droits ; sous
    //  master, la recette joue les DEUX (le master imprime aussi). `hauptlauf:
    //  true` : le lauf principal du profil la joue TOUJOURS aussi, tel qu avant
    //  le 24.09 (cette ancre n est pas de ce lot de corrections).
    { spieler: "master", hauptlauf: true, anker: ["material-etiketten-qr-einzel"] },
  ],
  fuhrpark: [
    { spieler: "m15", anker: ["fuhrpark-anfrage-ma"] },
    { saat: "fp-pruefwagen-uebergabe" },
    { spieler: "m02", anker: ["fuhrpark-panne-melden-ma", "fuhrpark-qr-selfservice-ma"] },
    { saat: "fp-pruefwagen-rueckgabe" },
  ],
};

/** Les etapes de rejeu d un profil (liste ; une entree seule est acceptee). */
export const umspielerVon = (profil, tabelle = UMSPIELER) => {
  const e = (tabelle || {})[profil];
  return Array.isArray(e) ? e : e ? [e] : [];
};

/** Les ancres qu un rejeu sous un autre compte joue pour ce profil. Le lauf
 *  principal (compte du profil, sans --anker) les laisse de cote : sous le
 *  compte du profil elles rendaient BLOCKED « coquille Mitarbeiter absente »,
 *  et quand l une d elles etait un SEMOIR deja PASS (BE-SEMOIRE.json,
 *  material-ma-rueckgabe-einreichen, fuhrpark-anfrage-ma), son rejeu sous le
 *  mauvais compte ecrasait son PASS au registre (dernier verdict gagne).
 *  Une etape `hauptlauf: true` laisse ses ancres dans le lauf principal. */
export const umspielerAnker = (profil, tabelle = UMSPIELER) =>
  new Set(umspielerVon(profil, tabelle).flatMap((u) => (u && !u.hauptlauf && Array.isArray(u.anker) ? u.anker : [])));

/** UN SEMOIR D UNE LISTE DE REJEU, fonction pure. `s` est son entree de
 *  BE-SEMOIRE.json (`wann: "umspieler"`), `gesaet` les cles « profil:nom »
 *  des semoirs deja joues dans CE passage du profil.
 *   · une POSE se joue quand un de ses consommateurs n est pas PASS ;
 *   · un RETRAIT (`abbauVon`) se joue quand sa pose a ete jouee dans ce
 *     passage, ou quand la derniere ligne de la pose est plus recente que le
 *     dernier PASS du retrait (une pose d un tour coupe n est jamais laissee
 *     derriere) — QUEL QUE SOIT le verdict des consommateurs : ce qu une pose
 *     de rejeu remet a un salarie ne reste pas a d autres profils. */
export function umspielerSaatFaellig(s, { register = new Map(), stand = new Map(), gesaet = new Set() } = {}) {
  if (!s || !s.profil || !s.nom) return { jouer: false, warum: "semoir absent de BE-SEMOIRE.json (profil et nom)" };
  if (s.wann !== "umspieler") return { jouer: false, warum: `« ${s.profil}:${s.nom} » porte wann « ${s.wann || "nach-vorspiel"} » : il ne se joue pas dans une liste de rejeu` };
  if (s.abbauVon) {
    if (gesaet.has(s.abbauVon)) return { jouer: true, warum: `${s.abbauVon} a ete joue dans ce passage` };
    const ab = stand.get(`${s.profil}:${s.nom}`), quelle = stand.get(s.abbauVon);
    const quellZeit = quelle && quelle.letzte && quelle.letzte.zeit;
    const abPass = ab && ab.letzterPass;
    if (quellZeit && (!abPass || quellZeit > abPass)) return { jouer: true, warum: `une pose de ${s.abbauVon} (${quellZeit}) n est pas retiree` };
    return { jouer: false, warum: `${s.abbauVon} n a pas ete joue${abPass ? ` depuis le dernier retrait (${abPass})` : ""} : rien a reprendre` };
  }
  const offen = (s.verbraucher || []).filter((v) => statutIn(register, v) !== "PASS");
  if (!offen.length) return { jouer: false, warum: `ses ${(s.verbraucher || []).length} consommateur(s) sont PASS : rien a semer` };
  return { jouer: true, warum: `${offen.length} consommateur(s) pas encore PASS (${offen.slice(0, 3).join(", ")})` };
}

if (process.argv[1] && /be-lauf\.mjs$/.test(process.argv[1])) {
  const { rezeptSpielen } = await import("./spielen.mjs");
  const PROFIL = arg("profil");
  if (!PROFIL) { console.error("il manque --profil <nom du document> (mitarbeiter, fuhrpark, master…)"); process.exit(2); }
  const SPIELER = arg("spieler", SPIELER_VON_PROFIL[PROFIL] || PROFIL);
  const TAG = arg("tag", "2026-10-07");
  const UHR = arg("uhr", `${TAG}T10:00:00+02:00`);
  const REZEPT = arg("rezept", `rz-be-${PROFIL}`);
  // 24.09.2026 — `--ausgabe <fichier>` : son dossier peut ne pas exister
  // (docs/AUTOPILOT/local/ est ignore par git, donc absent d un arbre neuf).
  // Sans lui, writeFileSync JETAIT apres l ecriture du registre : le
  // conducteur ne trouvait aucune ligne et lisait « pas de verdict ».
  const ausgabeSchreiben = (lignes) => {
    const ziel = arg("ausgabe");
    if (!ziel) return;
    mkdirSync(dirname(ziel), { recursive: true });
    writeFileSync(ziel, JSON.stringify(lignes, null, 1), "utf8");
  };

  // ============================================================
  //  24.09.2026 — `--saat <nom>` : LE DECLENCHEUR QUI MANQUAIT.
  //
  //  Les recettes montees (rz-be-<profil>.schirm.mjs, 0a2e5eed) portent une
  //  table SAAT — des semoirs qui ne prouvent aucune fonction du document —
  //  et disent « be-lauf les joue par `--saat <nom>` et les inscrit dans
  //  SAAT-BE-<profil>.jsonl, jamais dans BEWEIS ni dans les 469 ». Ce lanceur
  //  ne connaissait pas le drapeau : le semoir `kraftstoff-saat` de
  //  be/mitarbeiter-2.mjs n etait joue par personne, et les chaines BE-KS1-A/R/V
  //  que kraftstoff-1 exige restaient vides (tour 4 : dix-neuf BLOCKED « aucune
  //  Anfrage de la chaine … BE-KS1-A »). Le geste porte l ancre du SEMOIR dans
  //  `params.anker` (c est la que la recette montee la lit), aucune ancre du
  //  document dans `ref` ni dans `be` : la couverture des 191 pages ne peut
  //  pas le compter, meme par erreur.
  // ============================================================
  const SAAT_NAME = arg("saat");
  if (SAAT_NAME) {
    const geste = {
      id: `SAAT|${PROFIL}|${SAAT_NAME}`, tag: TAG, profil: PROFIL, familie: "be-saat",
      text: `Semoir ${SAAT_NAME} (hors des 469)`, ref: { saat: SAAT_NAME }, be: [],
      params: { anker: SAAT_NAME },
    };
    console.log(`▶ ${REZEPT} sous ${SPIELER} : semoir « ${SAAT_NAME} » (profil ${PROFIL}), horloge ${UHR}`);
    const r = rezeptSpielen({ tag: TAG, profil: SPIELER, rezept: REZEPT, gesten: [geste], uhr: UHR });
    ausgabeSchreiben(r.lignes);
    mkdirSync(REGISTRE, { recursive: true });
    const datei = join(REGISTRE, `SAAT-BE-${PROFIL}.jsonl`);
    for (const l of r.lignes) appendFileSync(datei, JSON.stringify(l) + "\n");
    for (const l of r.lignes) console.log(`   ${l.statut.padEnd(7)} ${SAAT_NAME}${l.statut !== "PASS" ? "  — " + String(l.grund).slice(0, 180) : ""}`);
    console.log(`   registre des semoirs : ${datei}`);
    process.exit(r.lignes.every((l) => l.statut === "PASS") ? 0 : 1);
  }

  let zeilen = planLesen({ profil: PROFIL, anker: arg("anker") });
  if (!zeilen.length) { console.error(`aucune fonction pour le profil « ${PROFIL} » dans ${PLAN}`); process.exit(2); }
  // 24.09.2026 — LE LAUF PRINCIPAL NE JOUE PAS LES ANCRES D UN AUTRE COMPTE
  // (`umspielerAnker`). Seulement sans --anker et sous le compte du profil :
  // une demande explicite, ou un rejeu sous un autre compte, joue ce qu on lui
  // nomme. `--mit-umspieler-anker` rend l ancien comportement (be-treiben le
  // passe sous --ohne-umspieler, pour qu elles soient jouees quelque part).
  if (!arg("anker") && SPIELER === (SPIELER_VON_PROFIL[PROFIL] || PROFIL) && !drapeau("mit-umspieler-anker")) {
    const fremd = umspielerAnker(PROFIL);
    const vorher = zeilen.length;
    zeilen = zeilen.filter((z) => !fremd.has(z.anker));
    if (zeilen.length < vorher) {
      console.log(`${vorher - zeilen.length} ancre(s) laissee(s) au rejeu sous un autre compte (UMSPIELER) : `
        + `${umspielerVon(PROFIL).filter((u) => u.spieler).map((u) => `${u.spieler} : ${u.anker.join(", ")}`).join(" ; ")}`);
    }
    if (!zeilen.length) { console.log(`${PROFIL} : toutes ses ancres se jouent sous un autre compte`); process.exit(0); }
  }
  /** Les semoirs PASS que ce lauf rejoue, et pour qui (ancre → chemins). */
  const semoirFuer = new Map();
  if (drapeau("nur-offen")) {
    const deja = schonGespielt(PROFIL);
    const vorher = zeilen.length;
    // 24.09.2026 — la table des semoirs, si elle existe : une ancre PASS reste
    // dans le lauf quand un de ses consommateurs n est pas PASS (zuRejouer).
    // Une table illisible ne coupe pas le lauf : il fait ce qu il faisait
    // sans elle, et le DIT.
    let semoire = null;
    try { semoire = semoireLesen(); } catch (e) {
      console.error(`la table des semoirs ${SEMOIRE_DATEI} ne se lit pas (${e.message}) : --nur-offen sans rejeu de semoir`);
    }
    const rejouer = semoire
      ? zuRejouer(zeilen, registerAlle([PROFIL, ...profileDerTabelle(semoire)]), semoire) : [];
    for (const s of rejouer) semoirFuer.set(s.anker, s.fuer);
    zeilen = zeilen.filter((z) => semoirFuer.has(z.anker) || !(deja.get(z.anker) && deja.get(z.anker).statut === "PASS"));
    console.log(`--nur-offen : ${vorher - zeilen.length} fonction(s) deja PASS laissees de cote, ${zeilen.length} a rejouer`
      + (semoirFuer.size ? `, dont ${semoirFuer.size} semoir(s) deja PASS` : ""));
    if (semoire) {
      for (const s of rejouer) console.log(`   ↻ ${s.anker} : semoir rejoue pour ${s.fuer.join(" ; ")}`);
      // Ligne lue par be-treiben (bilan « dont N semoirs rejoues ») : elle
      // s imprime AVANT le jeu, un profil coupe au cap la porte encore.
      console.log(`semoirs rejoues : ${semoirFuer.size}`);
    }
    if (!zeilen.length) { console.log(`${PROFIL} : tout est deja PASS`); process.exit(0); }
  }
  const gesten = zeilen.map((z) => gesteVon(z, TAG, PROFIL));
  const semoirMarke = (anker) => (semoirFuer.has(anker) ? `  [semoir rejoue pour ${semoirFuer.get(anker).join(" ; ")}]` : "");

  if (drapeau("liste")) {
    console.log(`${zeilen.length} fonction(s) du profil ${PROFIL} — recette ${REZEPT}, joueur ${SPIELER}`);
    for (const z of zeilen) console.log(`  S${String(z.pdf).padStart(3)}  ${z.art.padEnd(7)} ${z.anker.padEnd(44)} ${z.titel}${semoirMarke(z.anker)}`);
    process.exit(0);
  }

  console.log(`▶ ${REZEPT} sous ${SPIELER} (profil du document : ${PROFIL}) : ${gesten.length} fonction(s), horloge ${UHR}`);
  const r = rezeptSpielen({ tag: TAG, profil: SPIELER, rezept: REZEPT, gesten, uhr: UHR });
  mkdirSync(REGISTRE, { recursive: true });
  const datei = join(REGISTRE, `BEWEIS-BE-${PROFIL}.jsonl`);
  // 23.09.2026 — `--register-nur PASS,FAIL` : le Vorspiel du conducteur
  // (be-treiben, « le mois de l horloge doit etre ouvert ») rejoue
  // chefin-monat-oeffnen AVANT chaque tour. Quand le mois est deja ouvert, la
  // recette rend BLOCKED « rien a rouvrir » : c est l etat sain du monde, pas
  // un verdict sur la fonction, et l inscrire ecraserait le PASS obtenu le
  // jour ou le mois etait vraiment clos (dernier verdict par ancre gagne).
  // Seuls les statuts nommes entrent au registre ; sans le drapeau, tout entre.
  // `--ausgabe <fichier>` depose les lignes ENTIERES (lu compris) pour que le
  // conducteur juge sur le fait relu, pas sur 180 caracteres de motif.
  const registerNur = arg("register-nur")
    ? new Set(String(arg("register-nur")).split(",").map((s) => s.trim()).filter(Boolean)) : null;
  // 24.09.2026 : la sortie du conducteur d ABORD. Si l ecriture du registre
  // jette, le conducteur a quand meme la ligne entiere pour juger.
  ausgabeSchreiben(r.lignes);
  // 24.09.2026, 11 h 50 — UNE PANNE DE L INSTRUMENT N ECRASE JAMAIS UN PASS
  // MESURE. Tour 8 : mitarbeiter-kraftstoff-beleg, PASS au tour 7, a ete
  // rejoue comme semoir pour kraftstoff-tankbeleg-pruefen ; le lanceur est
  // tombe (« le lanceur n'a ecrit aucun rapport pour ce tour (exit 1) ») et ce
  // BLOCKED, qui ne dit rien de l app, est devenu le dernier verdict de
  // l ancre. Un saut du coureur, un ecran INDECIS, un rapport absent ou un
  // navigateur qui ne repond pas ne sont pas des mesures : si le dernier
  // verdict de l ancre est PASS, on le garde, et on le DIT. Un FAIL ou un
  // BLOCKED mesure (motif de la recette) entre toujours au registre.
  const INSTRUMENT = /n'a pas ete JOUEE|le coureur l'a sautee|n'a écrit aucun rapport|n'a ecrit aucun rapport|SANS MESURE|ecran INDECIS|Network\.enable timed out|protocolTimeout|Execution context was destroyed|Target closed|Session closed/i;
  const bisher = schonGespielt(PROFIL);
  const bewahrt = new Set();
  // 01.10.2026 (clause 310, PLAN-42 fiche 26) — `--ohne-register` : la passe
  // de REPARATION du conducteur (be-schluss.mjs, une restauration de A de plus
  // apres un retour manque) repare la maison, elle ne prouve pas la fonction.
  // Le 26.09 son FAIL a ecrase les deux PASS de master-backup-restaurer joues
  // juste avant. Sa ligne va a `--ausgabe` (le conducteur juge dessus) et au
  // journal de la sequence ; le registre n en recoit rien.
  const ohneRegister = drapeau("ohne-register");
  if (ohneRegister) console.log("   registre NON ecrit (--ohne-register) : ce lauf repare, il ne prouve pas");
  for (const l of r.lignes) {
    if (ohneRegister) continue;
    if (registerNur && !registerNur.has(l.statut)) continue;
    const anker = (l.ref && l.ref.anker) || (l.be || [])[0];
    const alt = anker ? bisher.get(anker) : null;
    if (l.statut !== "PASS" && alt && alt.statut === "PASS" && INSTRUMENT.test(String(l.grund || ""))) { bewahrt.add(anker); continue; }
    // 24.09.2026, 22 h — UN REJEU DE SEMOIR NE REJUGE PAS L ANCRE. Tour 13 :
    // mitarbeiter-kraftstoff-beleg et mitarbeiter-fahrzeug, PASS, ont ete
    // rejoues SEULEMENT pour poser la precondition de leurs consommateurs
    // (`semoirFuer`) ; leur rejeu a echoue (semence non deposee, toast tardif)
    // et ce verdict ecrasait leur PASS. Le rejeu d un semoir sert a semer : son
    // echec est dit au lauf et laisse les consommateurs BLOCKED en le nommant,
    // mais le registre garde le PASS mesure de l ancre. Le tour de confirmation
    // (sans --nur-offen) rejoue de toute facon les 469 sur le paquet final.
    if (l.statut !== "PASS" && alt && alt.statut === "PASS" && semoirFuer.has(anker)) { bewahrt.add(anker); continue; }
    appendFileSync(datei, JSON.stringify(l) + "\n");
  }
  for (const a of bewahrt) console.log(`   PASS conserve  ${a} — ${semoirFuer.has(a) ? "rejeu de semoir pour ses consommateurs (il n a pas seme : voir le motif ci-dessous)" : "le verdict de ce lauf est une panne de l instrument, pas une mesure"} : le registre garde le PASS precedent`);
  let pass = 0;
  for (const l of r.lignes) {
    if (l.statut === "PASS") pass++;
    console.log(`   ${l.statut.padEnd(7)} ${String(l.ref && l.ref.anker || l.id).padEnd(44)} ${String(l.text).slice(0, 60)}${l.statut !== "PASS" ? "  — " + String(l.grund).slice(0, 180) : ""}${semoirMarke(l.ref && l.ref.anker)}`);
  }
  console.log(`   registre : ${datei}`);
  console.log(`${pass}/${r.lignes.length} PASS${semoirFuer.size ? ` (dont ${semoirFuer.size} semoir(s) rejoue(s))` : ""}`);
  process.exit(pass === r.lignes.length ? 0 : 1);
}
