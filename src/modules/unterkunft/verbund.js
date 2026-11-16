// ============================================================
//  VERBUND — PLUSIEURS BAUSTELLEN PROCHES, UN SEUL SÉJOUR.
//  Concept Unterkunft et Tankgeld du 30.09, §8 : « Plusieurs Baustellen
//  proches appartenant au même séjour. » Dernier des cas ouverts du §8 qui
//  coûte de l'argent, et le trou tombe exactement sur l'exemple que la
//  Chefin a nommé.
//
//  LE TROU, MESURÉ AVANT D'ÊTRE ÉCRIT (01.10.2026). Un homme, une semaine,
//  deux chantiers du même code postal : lundi et mardi sur l'un, mercredi à
//  vendredi sur l'autre, 100 € de Tank par jour. Ce que l'app voyait,
//  dossier par dossier :
//    · chantier 1 : 2 jours, 200 € — signal actif, famille « kosten » ;
//    · chantier 2 : 3 jours, 300 € — signal actif, famille « kosten ».
//  Ce que l'homme vit : CINQ jours d'affilée loin de chez lui et 500 € de
//  Tank sur la semaine. Vu d'un seul bloc, le signal rend DEUX familles,
//  « kosten » ET « ruhe », et il devient urgent. Deux conséquences, les deux
//  au cœur de la clause 269 :
//    ① LE REPOS NE PARLE JAMAIS. Le seuil est de cinq jours d'affilée ; deux
//       et trois ne l'atteignent pas. L'homme qui roule du lundi au vendredi
//       passe sans un mot, alors que la clause 269 ④ existe pour lui.
//    ② L'URGENCE N'EST JAMAIS ATTEINTE. Le seuil est de 400 € dans la
//       semaine (clause 273 ①). Chaque dossier plafonne à 200 et à 300 : le
//       cas que la Chefin a nommé mot pour mot (« au lieu de payer 500 € de
//       Tank en une semaine à un Mitarbeiter ») reste un simple avertissement.
//  Et l'économie se calcule sur des bouts : « Unterkunft lohnt sich bis … »
//  ne vaut que pour deux jours, là où la décision porte sur cinq.
//
//  CE QUE « PROCHE » VEUT DIRE, ET POURQUOI CE N'EST PAS UN SEUIL NEUF. La
//  même règle que la mémoire des bons logements emploie déjà
//  (`erfahrung.js`, `naeheZwischen`) : `naehe()` de lib/geo.js sur les
//  adresses de BAUSTELLE, jamais sur un domicile. « nah » (même code postal
//  ou même lieu) et « mittel » (même région) comptent ; « fern » et inconnu
//  ne comptent pas. Inventer un second seuil ici donnerait deux notions de
//  « proche » dans le même module.
//
//  CE QUE CE MODULE NE FAIT PAS, ET C'EST VOULU. Il ne FUSIONNE pas les
//  dossiers. Une décision et une Zuordnung appartiennent à UNE Baustelle
//  (`unterkunftZuordnungRepository` en pose une par Baustelle et par
//  période) : fusionner les dossiers obligerait à choisir laquelle porte le
//  logement, et ce choix est une question de conception, pas de calcul. Il
//  rend un FAIT que chaque dossier affiche à côté des siens, et il le nomme
//  comme tel pour que personne n'additionne deux fois les mêmes 500 €.
// ============================================================
// `euro` et pas un montant composé à la main : règle n°91. Un montant écrit
// à la main finit par sortir avec un point décimal ou sans son espace, selon
// l'endroit, et un montant mal écrit dans une phrase qui parle d'argent se
// lit comme une erreur de calcul. C'est le banc n91-euro-in-den-texten qui
// m'a repris, sur ce fichier même, le jour où je l'ai écrit.
import { clean, euro, gleicherName, namensSchluessel } from "../../lib/format.js";
import { naehe } from "../../lib/geo.js"; import { baustellenAdresse } from "../../lib/baustellen-adresse.js";
import { betragDerAnfrage, rund2 } from "../kraftstoff/logic.js";
import { tageInFolge } from "./entscheidung.js";
import { tankParameter, tankTagIso, tankBaustelle } from "./tankgeld.js";

/** Les degrés de proximité qui font un même séjour. Les mêmes que la
 *  mémoire des logements (`erfahrung.js`) : une seule notion de « proche ». */
export const VERBUND_NAEHE = Object.freeze(["nah", "mittel"]);

/** Deux Baustellen sont-elles assez proches pour un même séjour ? Même nom :
 *  la même, et il n'y a pas de Verbund à faire. Sans l'une des deux adresses,
 *  `null` : on n'invente pas une proximité qu'on ne peut pas mesurer, et
 *  `null` n'est pas « loin ». */
export function nahBeieinander(bsA, bsB, baustellenAdr = {}) {
  if (gleicherName(bsA, bsB)) return null;
  const a = clean(baustellenAdresse(baustellenAdr || {}, clean(bsA)));   // MOD-1111 (n°399) : le carnet se lit sans égard à la casse
  const b = clean(baustellenAdresse(baustellenAdr || {}, clean(bsB)));
  if (!a || !b) return null;
  const s = naehe(a, b).stufe;
  return VERBUND_NAEHE.includes(s) ? s : null;
}

/** Les jours d'un dossier, triés et sans doublon. */
const tageVon = (f) => [...new Set((f && f.tage) || [])].map((t) => clean(t)).filter(Boolean).sort();

/**
 * Regroupe les dossiers d'un MÊME homme dont les Baustellen sont proches.
 *
 * Le regroupement est transitif : si A est proche de B et B proche de C, les
 * trois font un séjour. C'est voulu — un homme logé une semaine ne change pas
 * de lit parce que le troisième chantier est à l'autre bout du même code
 * postal. Chaque paire reste mesurée, et le degré le plus LOIN du groupe est
 * rendu, pour que l'écran puisse dire « même lieu » ou « même région ».
 *
 * @returns {Array<{mitarbeiterName:string, baustellen:string[], tage:string[],
 *   folge:object, naehe:string, paare:Array}>} un groupe par séjour, et
 *   seulement quand il réunit au moins DEUX Baustellen : un homme sur un seul
 *   chantier n'a pas de Verbund, et en fabriquer un pour lui ajouterait une
 *   ligne qui ne dit rien.
 */
export function verbundeBilden({ faelle = [], baustellenAdr = {} } = {}) {
  // ============================================================
  //  BUGS-947 · S200-2 — UN SEUL HOMME, MÊME ÉCRIT DE DEUX FAÇONS.
  //
  //  Le groupement se faisait sur `clean(nom)` — la casse distinguait donc
  //  « Hans Müller » du plan de « hans müller » de la fiche, et l'homme se
  //  retrouvait en DEUX paquets d'un seul chantier chacun : aucun Verbund,
  //  donc aucun regroupement de séjour, et le Tank du séjour entier restait
  //  invisible (c'est très exactement ce que ce fichier existe pour voir).
  //  `verbundVon`, lui, cherche déjà avec `gleicherName` : les deux moitiés
  //  ne disaient pas la même chose — le piège du n°319, à nouveau.
  //
  //  On groupe donc sur la clé normalisée de la maison (`namensSchluessel`,
  //  celle qui DÉFINIT `gleicherName`), et on garde la PREMIÈRE écriture
  //  rencontrée pour l'afficher : la clé groupe, le nom se lit.
  // ============================================================
  const jeMann = new Map();
  for (const f of faelle || []) {
    const n = clean(f && f.mitarbeiterName);
    const bs = clean(f && f.baustelle);
    if (!n || !bs) continue;
    const k = namensSchluessel(n);
    if (!jeMann.has(k)) jeMann.set(k, { name: n, liste: [] });
    jeMann.get(k).liste.push(f);
  }
  const out = [];
  for (const { name, liste } of jeMann.values()) {
    // Union-find à la main sur les dossiers de cet homme : l'indice du
    // groupe de chacun, fusionné dès qu'une paire est proche.
    const groupe = liste.map((_, i) => i);
    const trouve = (i) => { let r = i; while (groupe[r] !== r) r = groupe[r]; return r; };
    const paare = [];
    for (let i = 0; i < liste.length; i++)
      for (let j = i + 1; j < liste.length; j++) {
        const s = nahBeieinander(liste[i].baustelle, liste[j].baustelle, baustellenAdr);
        if (!s) continue;
        paare.push({ a: clean(liste[i].baustelle), b: clean(liste[j].baustelle), naehe: s });
        const ri = trouve(i), rj = trouve(j);
        if (ri !== rj) groupe[rj] = ri;
      }
    const paquets = new Map();
    for (let i = 0; i < liste.length; i++) {
      const r = trouve(i);
      if (!paquets.has(r)) paquets.set(r, []);
      paquets.get(r).push(liste[i]);
    }
    for (const paquet of paquets.values()) {
      if (paquet.length < 2) continue;
      const baustellen = [...new Set(paquet.map((f) => clean(f.baustelle)))].sort();
      const tage = [...new Set(paquet.flatMap(tageVon))].sort();
      const miens = paare.filter((p) => baustellen.includes(p.a) && baustellen.includes(p.b));
      // Le degré le plus LOIN du groupe : dire « même lieu » quand une paire
      // n'est que « même région » serait plus beau que vrai.
      const stufe = miens.some((p) => p.naehe === "mittel") ? "mittel" : "nah";
      out.push({ mitarbeiterName: name, baustellen, tage,
        folge: tageInFolge(tage), naehe: stufe, paare: miens });
    }
  }
  return out;
}

/** Le Verbund auquel un dossier appartient, ou `null`. */
export function verbundVon(verbunde = [], fall = null) {
  if (!fall) return null;
  const n = clean(fall.mitarbeiterName), bs = clean(fall.baustelle);
  return (verbunde || []).find((v) => gleicherName(v.mitarbeiterName, n)
    && v.baustellen.some((b) => gleicherName(b, bs))) || null;
}

/**
 * Le Tank d'un homme sur TOUT le séjour : ses demandes dont la Baustelle est
 * l'une de celles du Verbund et dont le jour est l'un des jours du Verbund.
 *
 * `tankDerWoche` ne sait sommer que sur UNE Baustelle et sur une semaine ISO ;
 * c'est justement ce qui laissait les 500 € invisibles. Ici la borne est le
 * SÉJOUR : ses chantiers et ses jours, ni plus ni moins.
 *
 * `anfragen` non lu (tout ce qui n'est pas un tableau, `null` compris) rend
 * `null` : sans la lecture, on ne dit pas « zéro euro ».
 */
export function verbundTank({ verbund = null, anfragen = null, weeks = [],
  maId = "", maName = "" } = {}) {
  if (!verbund || !Array.isArray(anfragen)) return null;
  const bs = new Set((verbund.baustellen || []).map((b) => clean(b).toLowerCase()));
  const jours = new Set(verbund.tage || []);
  const id = clean(maId), nom = clean(maName) || clean(verbund.mitarbeiterName);
  let summe = 0, anzahl = 0;
  for (const a of anfragen) {
    if (!a || a.besonderheit || a.status === "abgelehnt") continue;
    const meme = id && clean(a.maId) ? clean(a.maId) === id : gleicherName(a.name, nom);
    if (!meme) continue;
    if (!bs.has(tankBaustelle(a).toLowerCase())) continue;
    if (!jours.has(tankTagIso(a, weeks))) continue;
    summe = rund2(summe + betragDerAnfrage(a));
    anzahl += 1;
  }
  return { summe, anzahl };
}

const NAEHE_WORT = Object.freeze({ nah: "am selben Ort", mittel: "in derselben Region" });

/**
 * Ce que le séjour entier dit, là où chaque dossier ne voyait que son bout.
 *
 * `tankEuro` vient de l'appelant, qui seul sait lire les demandes de Tank de
 * TOUTES les Baustellen du Verbund ; `null` quand il ne l'a pas lu, et `null`
 * n'est pas zéro : sans ce montant, seule la famille Repos peut parler.
 *
 * LES DEUX FAMILLES SE JUGENT SUR LE SÉJOUR, avec les seuils de la clause
 * 273, et chaque raison DIT qu'elle parle du séjour entier. Sans cette
 * mention, deux dossiers affichant « 500 € » feraient lire mille.
 */
export function verbundSignal({ verbund = null, tankEuro = null, regeln = null } = {}) {
  const leer = { aktiv: false, stark: false, familien: [], gruende: [], tage: 0,
    baustellen: [], tankEuro: null };
  if (!verbund || !Array.isArray(verbund.baustellen) || verbund.baustellen.length < 2) return leer;
  const P = tankParameter(regeln);
  const tage = verbund.folge ? verbund.folge.laenge : 0;
  const t = Number(tankEuro);
  const betrag = tankEuro != null && Number.isFinite(t) && t >= 0 ? rund2(t) : null;
  const wo = `${verbund.baustellen.length} Baustellen ${NAEHE_WORT[verbund.naehe] || "in der Nähe"}`
    + ` (${verbund.baustellen.join(", ")})`;
  const gruende = [];
  // ① LE REPOS, sur les jours du SÉJOUR et non d'un seul chantier.
  const ruhe = tage >= P.ruheHinweisAbTagenInFolge;
  if (ruhe)
    gruende.push(`Ein Einsatz über ${wo}: ${tage} Tage in Folge täglich hin und zurück`
      + " — der Ruhe-Hinweis zählt den ganzen Einsatz, nicht eine Baustelle");
  // ② LE MONTANT, cumulé sur le séjour.
  const kosten = betrag != null && betrag >= P.tankAufmerksamkeitAbEuro
    && tage >= P.tankAufmerksamkeitAbTagen;
  if (kosten)
    gruende.push(`Tank über den ganzen Einsatz (${wo}): ${euro(betrag)}`
      + ` für ${tage} Tag(e) — je Baustelle einzeln bleibt jeder Betrag unter der Schwelle`);
  const aktiv = ruhe || kosten;
  const stark = aktiv && (ruhe || (betrag != null && betrag >= P.tankHochAbEuro));
  return { aktiv, stark, familien: [kosten ? "kosten" : null, ruhe ? "ruhe" : null].filter(Boolean),
    gruende, tage, baustellen: verbund.baustellen, naehe: verbund.naehe, tankEuro: betrag };
}
