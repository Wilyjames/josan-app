// ============================================================
//  07.10.2026 · Q6 — L'AUDIT-MAPPE : PRÉPARER UN AUDIT DE LA DEUTSCHE BAHN
//  SANS LE PRÉPARER À LA MAIN.
//
//  ORDRE DE LE PROPRIÉTAIRE : « il doi avoir tout les outils necessaires pour
//  preparer un audit de la DB. ( et ence moment cette preparation est tres
//  mediocre et pas conforfortable) ».
//
//  CE QUI RENDAIT LA PRÉPARATION PÉNIBLE, et la mesure le dit : les pièces
//  d'un audit EXISTENT toutes, mais elles sont dispersées sur six écrans, et
//  l'Audit-Probe comme le Nachweis-Paket partent de l'AKTE d'UN chantier. Il
//  n'existait aucun endroit où l'on prépare un audit COMME ON PRÉPARE UN
//  AUDIT : sur un ÉCHANTILLON de chantiers, dans l'ordre de celui qui vient
//  contrôler, et en plusieurs fois.
//
//  CE FICHIER EST LA LOGIQUE PURE DES QUATRE PAS. Il ne lit aucun magasin et
//  ne rend aucun écran : il décrit un périmètre, tire un échantillon de
//  façon REJOUABLE, et range la chaîne de preuve d'un chantier en maillons
//  dont chacun n'a que trois états.
//
//  TROIS ÉTATS, ET JAMAIS UN QUATRIÈME. « Présent », « manquant », « non
//  mesuré ». Le troisième est le plus important : il dit qu'une source n'a
//  pas répondu, et il ne se confond ni avec un vide ni avec une faute. Un
//  audit préparé sur des cases vertes qu'une question fait tomber est pire
//  qu'un audit préparé sur des lacunes déclarées.
//
//  LE TIRAGE EST REJOUABLE, ET CE N'EST PAS UN DÉTAIL. Un auditeur peut
//  demander comment l'échantillon a été choisi. Un tirage dont on garde la
//  GRAINE se rejoue devant lui à l'identique : il cesse d'être une faveur
//  qu'on se fait à soi-même. Le générateur est écrit ici, court et sans
//  dépendance, parce qu'un tirage « au hasard » qui change à chaque
//  rechargement ne prouverait rien.
// ============================================================
import { clean } from "../format.js";
import { fortbildungStand, nachweisForm, sicherungsplanStand } from "../gleissicherung.js";

/** Les trois états d'un maillon, et la maison n'en connaîtra pas d'autre. */
export const MAILLON_STAND = Object.freeze({
  DA: "vorhanden",
  FEHLT: "fehlt",
  UNGEMESSEN: "nicht_gemessen",
});

/** Les maillons de la chaîne de preuve, DANS L'ORDRE où un auditeur les
 *  demande : du cadre contractuel jusqu'à l'empreinte du paquet. Chacun
 *  nomme sa source dans l'app, pour que personne n'ait à la chercher. */
export const MAILLONS = Object.freeze([
  { code: "auftrag", wort: "Auftrag und A-Nummer", quelle: "projekte" },
  { code: "sicherungsplan", wort: "Sicherungsplan in der geforderten Form", quelle: "akte" },
  { code: "betra", wort: "Betra", quelle: "akte" },
  { code: "besetzung", wort: "Wer an diesem Tag da war", quelle: "durchfuehrung" },
  { code: "qualifikation", wort: "Gültige Befähigung zum Tag der Leistung", quelle: "dokumente" },
  { code: "fortbildung", wort: "Fortbildung innerhalb der Frist", quelle: "schulungen" },
  { code: "unterweisung", wort: "Unterweisung erteilt und unterschrieben", quelle: "schulungen" },
  { code: "psa", wort: "PSA ausgegeben und quittiert", quelle: "psakleidung" },
  { code: "material", wort: "Sicherungsmaterial zugeordnet", quelle: "material" },
  { code: "kontrolle", wort: "Baustellenkontrolle mit unterschriebenem Bericht", quelle: "projekte" },
  { code: "abweichungen", wort: "Abweichungen, Maßnahmen und Wirksamkeit", quelle: "abweichungen" },
  { code: "leistungsnachweis", wort: "Leistungsnachweis, unterschrieben und deckungsgleich", quelle: "ln" },
  { code: "paket", wort: "Nachweis-Paket mit Prüfsumme und Vorgänger", quelle: "datencenter" },
]);

const CODES = new Set(MAILLONS.map((m) => m.code));
const txt = (v) => clean(v);

/** Un générateur pseudo-aléatoire court, déterministe, semé par une chaîne.
 *  Mulberry32 : trente-deux bits d'état, une ligne, et la même graine rend
 *  toujours la même suite — c'est tout ce qu'on lui demande. */
function semence(graine) {
  let h = 2166136261 >>> 0;
  for (const c of String(graine)) {
    h ^= c.charCodeAt(0);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return () => {
    h = (h + 0x6D2B79F5) >>> 0;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** PAS 1 — LE PÉRIMÈTRE.
 *
 *  Ce que l'auditeur a annoncé : une période, un client, des A-Nummern, ou
 *  un échantillon de taille `n` tiré dans ce qui reste. Le tirage garde sa
 *  GRAINE, et la Mappe la porte : elle se rejoue à l'identique devant lui.
 *
 *  L'ordre de tirage ne dépend pas de l'ordre d'arrivée des chantiers : la
 *  liste est triée par A-Nummer avant d'être brassée, sans quoi deux
 *  lectures du magasin donneraient deux échantillons pour la même graine.
 */
export function umfangWaehlen(baustellen, { zeitraum = null, kunde = "", aNummern = null,
  stichprobe = 0, graine = "" } = {}) {
  const alle = (Array.isArray(baustellen) ? baustellen : []).filter(Boolean);
  const gewaehlt = new Set((Array.isArray(aNummern) ? aNummern : []).map(txt).filter(Boolean));
  const k = txt(kunde);
  let liste = alle.filter((b) => {
    if (gewaehlt.size && !gewaehlt.has(txt(b.aNummer))) return false;
    if (k && txt(b.kunde) !== k) return false;
    if (zeitraum && zeitraum.von && txt(b.bis || b.von) && txt(b.bis || b.von) < zeitraum.von) return false;
    if (zeitraum && zeitraum.bis && txt(b.von || b.bis) && txt(b.von || b.bis) > zeitraum.bis) return false;
    return true;
  });
  liste = liste.slice().sort((a, b) => txt(a.aNummer).localeCompare(txt(b.aNummer)));

  const n = Number(stichprobe) > 0 ? Math.floor(Number(stichprobe)) : 0;
  let gezogen = null;
  if (n > 0 && n < liste.length) {
    const g = txt(graine);
    // SANS GRAINE, PAS DE TIRAGE : un échantillon qu'on ne peut pas rejouer
    // devant l'auditeur ne vaut pas mieux qu'un choix arbitraire, et il en a
    // l'apparence trompeuse. On refuse plutôt que de tirer en silence.
    if (!g) return { refus: "ohne_graine", baustellen: liste, umfang: null };
    const rnd = semence(g);
    const copie = liste.slice();
    for (let i = copie.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [copie[i], copie[j]] = [copie[j], copie[i]];
    }
    gezogen = copie.slice(0, n).sort((a, b) => txt(a.aNummer).localeCompare(txt(b.aNummer)));
  }

  return {
    baustellen: gezogen || liste,
    umfang: {
      zeitraum: zeitraum || null,
      kunde: k || null,
      aNummern: gewaehlt.size ? [...gewaehlt].sort() : null,
      stichprobe: gezogen ? n : null,
      graine: gezogen ? txt(graine) : null,
      ausWievielen: liste.length,
    },
  };
}

/** PAS 2 — LA CHAÎNE DE PREUVE D'UN CHANTIER.
 *
 *  `befunde` est ce que les sources ont répondu, maillon par maillon : une
 *  valeur absente n'est pas « manquant », elle est « non mesuré ». C'est la
 *  seule règle de cette fonction, et c'est celle qui compte.
 */
export function ketteFuer(baustelle, befunde = {}) {
  const b = baustelle || {};
  const glieder = MAILLONS.map((m) => {
    const roh = befunde ? befunde[m.code] : undefined;
    const stand = roh === true ? MAILLON_STAND.DA
      : roh === false ? MAILLON_STAND.FEHLT
        : Object.values(MAILLON_STAND).includes(roh) ? roh
          : MAILLON_STAND.UNGEMESSEN;
    // 08.10.2026 (clause 396) : d'où vient l'état, quand on le sait
    // (« gemessen » par une règle, « hand » par la personne qui prépare).
    const herkunft = txt(befunde && befunde[`${m.code}_quelle`]) || null;
    return { ...m, stand, hinweis: txt(befunde && befunde[`${m.code}_hinweis`]) || null, herkunft };
  });
  return {
    aNummer: txt(b.aNummer) || null,
    baustelle: txt(b.name || b.bezeichnung) || null,
    glieder,
    da: glieder.filter((g) => g.stand === MAILLON_STAND.DA).length,
    fehlt: glieder.filter((g) => g.stand === MAILLON_STAND.FEHLT).length,
    ungemessen: glieder.filter((g) => g.stand === MAILLON_STAND.UNGEMESSEN).length,
  };
}

/** PAS 3 — LES LACUNES DÉCLARÉES.
 *
 *  Ce qui manque n'est pas caché : il est écrit, rattaché à son chantier et
 *  à son maillon. Un maillon NON MESURÉ entre aussi dans la liste, et il y
 *  entre sous son propre mot : « nous ne l'avons pas regardé » et « il
 *  manque » sont deux aveux différents, et l'auditeur fait la différence.
 */
export function luecken(ketten) {
  const out = [];
  for (const k of Array.isArray(ketten) ? ketten : []) {
    for (const g of (k && k.glieder) || []) {
      if (g.stand === MAILLON_STAND.DA) continue;
      out.push({
        aNummer: k.aNummer, baustelle: k.baustelle,
        glied: g.code, wort: g.wort, quelle: g.quelle,
        stand: g.stand, hinweis: g.hinweis || null,
      });
    }
  }
  return out;
}

/** PAS 4 — CE QUE LA MAPPE REMET AU PAQUET DE PREUVES.
 *
 *  Elle ne FABRIQUE pas le paquet : `nachweisPaketErstellen` le fait déjà,
 *  et deux fabricants auraient produit deux formats. Elle lui remet son
 *  périmètre et ses lacunes, dans la forme que le manifeste attend.
 */
export function mappeFuerPaket(mappe) {
  const m = mappe || {};
  const ketten = Array.isArray(m.ketten) ? m.ketten : [];
  const l = luecken(ketten);
  return {
    umfang: m.umfang || null,
    baustellen: ketten.map((k) => ({ aNummer: k.aNummer, da: k.da, fehlt: k.fehlt, ungemessen: k.ungemessen })),
    luecken: l,
    // Le compte qui dit la vérité d'un coup d'œil, et qui ne cache pas son
    // troisième terme : un audit « complet à 90 % » dont 10 % ne sont pas
    // mesurés n'est pas complet à 90 %.
    summe: {
      baustellen: ketten.length,
      glieder: ketten.reduce((n, k) => n + ((k.glieder || []).length), 0),
      da: ketten.reduce((n, k) => n + k.da, 0),
      fehlt: ketten.reduce((n, k) => n + k.fehlt, 0),
      ungemessen: ketten.reduce((n, k) => n + k.ungemessen, 0),
    },
  };
}

/** Un maillon connu ? La question se pose ici, et pas dans un écran. */
export const istMaillon = (code) => CODES.has(txt(code));

// ============================================================
//  08.10.2026 · CLAUSE 396 — Q7 BRANCHÉ DANS LA PRÉPARATION.
//
//  La reprise du 07.10 nommait la dette telle quelle : « le branchement de
//  Q7 dans l'écran de préparation ». La préparation est CELLE-CI, celle de
//  l'audit (« preparer un audit de la DB »), et la porte est cette fonction :
//  ce que la Mappe sait de la Gleissicherung d'un chantier (la forme du
//  Sicherungsplan requise et celle au dossier, les hommes en fonction de
//  sécurité avec leur dernière Fortbildung et la forme de leur preuve) passe
//  par les verdicts de `lib/gleissicherung.js`, et par eux seuls, avant de
//  devenir trois maillons de la chaîne.
//
//  TROIS MAILLONS, ET PAS UN DE PLUS :
//    · `sicherungsplan`  ← sicherungsplanStand (V10 à V13) ;
//    · `fortbildung`     ← fortbildungStand (dix-huit mois, au jour du
//                          contrôle) ;
//    · `qualifikation`   ← nachweisForm (ElBa, prescrite depuis le
//                          01.01.2025 ; une pièce papier existe et ne
//                          suffit plus).
//
//  LA RÈGLE DE Q7 PASSE TELLE QUELLE : ce que personne n'a saisi rend
//  « non mesuré », jamais « manquant », et jamais « présent ». Une fonction
//  qui n'est pas de sécurité ne compte ni pour ni contre : un chantier dont
//  aucun homme saisi ne porte la sécurité ne dit rien de la Fortbildung.
//
//  LE VERDICT MESURÉ L'EMPORTE SUR LA MAIN. `befundeZusammenfuehren` laisse
//  la personne qui prépare marquer un maillon que les sources n'ont pas
//  mesuré ; elle ne la laisse PAS couvrir un manque que la règle a trouvé.
//  Une case verte posée à la main sur une Fortbildung tombée serait
//  exactement le garde-fou qui cache le manque.
// ============================================================

/** Le détail de la Gleissicherung d'un chantier, et les maillons qu'il
 *  mesure. `stichtag` se DEMANDE (jour ISO) : la Mappe passe la fin de sa
 *  période, ou le jour de la préparation. */
export function gleisBefunde(gleis, stichtag) {
  const g = gleis && typeof gleis === "object" ? gleis : {};
  const befunde = {};
  const sp = g.sicherungsplan && typeof g.sicherungsplan === "object"
    ? sicherungsplanStand(g.sicherungsplan) : null;
  if (sp && sp.stand === "ja") befunde.sicherungsplan = MAILLON_STAND.DA;
  else if (sp && (sp.stand === "fehlt" || sp.stand === "falsche_form")) befunde.sicherungsplan = MAILLON_STAND.FEHLT;

  const posten = (Array.isArray(g.posten) ? g.posten : [])
    .filter((p) => p && txt(p.name))
    .map((p) => ({
      id: txt(p.id) || null,
      name: txt(p.name),
      funktion: txt(p.funktion) || null,
      fortbildung: fortbildungStand(p, txt(p.funktion), stichtag),
      nachweis: nachweisForm(p),
    }));
  const pflichtig = posten.filter((p) => p.fortbildung !== "ohne_pflicht");
  if (pflichtig.length) {
    if (pflichtig.some((p) => p.fortbildung === "abgelaufen")) befunde.fortbildung = MAILLON_STAND.FEHLT;
    else if (pflichtig.every((p) => p.fortbildung === "ja")) befunde.fortbildung = MAILLON_STAND.DA;
    if (pflichtig.some((p) => p.nachweis === "papier")) befunde.qualifikation = MAILLON_STAND.FEHLT;
    else if (pflichtig.every((p) => p.nachweis === "elba")) befunde.qualifikation = MAILLON_STAND.DA;
  }
  return {
    befunde,
    detail: {
      sicherungsplan: sp,
      posten,
      pflichtig: pflichtig.length,
      abgelaufen: pflichtig.filter((p) => p.fortbildung === "abgelaufen").length,
      papier: pflichtig.filter((p) => p.nachweis === "papier").length,
    },
  };
}

/** Ce que les sources ont mesuré, complété par la main là où elles se sont
 *  tues. `hand` est `{ [code]: { stand, hinweis } }`, tel que le magasin le
 *  garde. Un état inconnu de la main est ignoré, pas deviné. Chaque maillon
 *  rendu dit d'où vient son état (`<code>_quelle` : « gemessen » ou
 *  « hand ») : l'auditeur demande toujours qui l'a constaté. */
export function befundeZusammenfuehren(gemessen = {}, hand = {}) {
  const out = {};
  const g = gemessen && typeof gemessen === "object" ? gemessen : {};
  const h = hand && typeof hand === "object" ? hand : {};
  for (const m of MAILLONS) {
    const auto = g[m.code];
    const manuell = h[m.code];
    if (auto === MAILLON_STAND.DA || auto === MAILLON_STAND.FEHLT) {
      out[m.code] = auto;
      out[`${m.code}_quelle`] = "gemessen";
    } else if (manuell && (manuell.stand === MAILLON_STAND.DA || manuell.stand === MAILLON_STAND.FEHLT)) {
      out[m.code] = manuell.stand;
      out[`${m.code}_quelle`] = "hand";
      if (txt(manuell.hinweis)) out[`${m.code}_hinweis`] = txt(manuell.hinweis);
    }
  }
  return out;
}
