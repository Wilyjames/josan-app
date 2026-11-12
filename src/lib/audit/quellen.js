// ============================================================
//  S5 · 01.10.2026 — CE QUE L'AUDIT-PROBE REÇOIT, MIS EN FORME ICI.
//
//  POURQUOI CE FICHIER EXISTE. `probe.js` est pur et ne lit aucun magasin ;
//  l'écran, lui, a des magasins mais pas le droit d'écrire une règle métier.
//  Entre les deux il faut une couche qui TRADUIT, et elle doit être pure, sans
//  quoi la seule façon de la vérifier serait de monter un écran — et un banc
//  qui monte un écran pour juger une règle de validité est un banc qui ne juge
//  plus la règle.
//
//  LA LIGNE DES QUALIFICATIONS, et pourquoi elle ne se calcule pas ici. C'est
//  la ligne que la lettre de la Deutsche Bahn cite en premier, et la seule où
//  un manque engage la maison sur une personne nommée. Le jugement appartient
//  donc au registre des obligations (S1, `lib/pflichten/`) : `pflichtenFuer`
//  dit ce qui est EXIGÉ pour une fonction, `deckungVon` dit si c'est COUVERT à
//  une date, avec la dominance des sept résultats écrite une seule fois. Ce
//  fichier n'ajoute aucun jugement : il appelle, il traduit, il compte.
//
//  LA PÉRIODE VOYAGE TOUJOURS AVEC. Sans elle, le registre juge à l'instant
//  présent, et une pièce parfaitement valable le jour de la prestation
//  sortirait « non évalué » : un faux « non évalué » est aussi grave qu'un faux
//  vert, parce que c'est une ignorance posée sur un fait.
//
//  ET CE QU'ON NE SAIT PAS, ON NE LE CACHE PAS. La date de DÉPÔT d'un titre
//  n'est enregistrée nulle part dans la maison. On ne peut donc pas établir
//  qu'un titre était là le jour de l'affectation — et c'est exactement ce que
//  la lettre reproche. `spaetEingegangen` reste donc absent, la probe compte la
//  pièce comme « sans date d'entrée connue », et la ligne reste non évaluée
//  jusqu'au jour où la maison enregistrera ce jour-là.
// ============================================================
import { clean, slug } from "../format.js";
import { berlinTag } from "../dates.js";
import { pflichtenFuer, PFLICHT_ART } from "../pflichten/registre.js"; import { deckungVon, DECKUNG } from "../pflichten/deckung.js";
// Les clés du constat sont POSÉES par `durchfuehrung/logic.js` et DEMANDÉES
// ici : deux fabricants d'une même clé finissent toujours par diverger (n°323,
// et la maison l'a déjà payé au n°319). Une seule autorité des deux côtés.
import { dwKey, dsKey } from "../../modules/durchfuehrung/logic.js";

/** LES TITRES D'UNE PERSONNE, dans la forme que `deckungVon` attend.
 *  `state:qualis` porte `{ maId, name, ablauf }` ; la couverture lit `titel`,
 *  `gueltigVon` et `gueltigBis`.
 *
 *  `null` quand la source n'est pas une liste — et c'est important : une source
 *  muette rend « non évalué », une liste vide rend « manquant », et les deux ne
 *  disent pas la même chose.
 *
 *  Le rattachement passe par `slug`, la fonction de la maison, celle que
 *  `qualifikationFuer` emploie déjà : une seconde règle écrite à la main
 *  divergerait au premier nom accentué. */
export function nachweiseAusQualis(qualis, name, maId = "") {
  if (!Array.isArray(qualis)) return null;
  const id = slug(name), mid = String(maId || "");   // CORR-LIB 2 (L6b, 11.11.2026) : aussi par l'identifiant, comme `scheineFuer` — un `mid` VIDE ne matche rien
  if (!id && !mid) return [];
  return qualis
    .filter((q) => q && ((mid && String(q.maId || "") === mid) || (!!id && slug(q.maId) === id)))
    .map((q) => ({ titel: clean(q.name), gueltigVon: null, gueltigBis: clean(q.ablauf) || null, ...(Array.isArray(q.fuerFunktionen) ? { fuerFunktionen: q.fuerFunktionen.slice() } : null) }));   // CORR-LIB 3 (L6a) : les fonctions que le document nomme (27.10) voyagent jusqu'à `deckungVon`
}

/**
 *  LES QUALIFICATIONS DU PÉRIMÈTRE, pour la ligne ③ de l'Audit-Probe.
 *
 *  @param team      `[{ name, funktion, maId? }]` — l'équipe du chantier.
 *  @param qualis    `state:qualis`, ou `null` quand il n'a pas été lu.
 *  @param zeitraum  `{ von, bis }` en jours ISO. OBLIGATOIRE pour juger à la
 *                   date des prestations ; sans lui on rend `null`, c'est-à-dire
 *                   « pas évalué », plutôt qu'un jugement pris au mauvais jour.
 *  @param jetzt     l'instant de référence, passé par l'appelant.
 *
 *  Rend la liste que `auditProbe` attend sous `quellen.qualifikationen`, ou
 *  `null` quand rien ne peut être évalué.
 */
export function qualifikationenFuerProbe({ team = null, qualis = null, zeitraum = null, jetzt = null } = {}) {
  if (!Array.isArray(team)) return null;
  if (!zeitraum || !zeitraum.von) return null;
  const moment = jetzt instanceof Date && !Number.isNaN(jetzt.getTime()) ? jetzt : new Date();
  const aus = [];
  for (const p of team) {
    const name = clean(p && p.name);
    if (!name) continue;
    const r = pflichtenFuer({
      objekt: { art: "person", id: name, name },
      taetigkeit: { funktion: clean(p && p.funktion) },
      zeitraum,
      quellen: { qualis },
      arten: [PFLICHT_ART.QUALIFIKATION],
      jetzt: moment,
    });
    // Aucune famille n'a répondu : on ne sait rien de cette personne, et on le
    // dit plutôt que de la compter comme en règle.
    if (!r.gemessen || !Array.isArray(r.pflichten)) {
      aus.push({ personId: name, dokumentId: null });
      continue;
    }
    // Aucune obligation de titre pour cette fonction : il n'y a rien à
    // couvrir, donc rien à montrer comme manque. C'est un FAIT, pas une
    // ignorance — le registre le dit par une limite, pas par une obligation.
    if (!r.pflichten.length) continue;
    for (const pflicht of r.pflichten) {
      const d = deckungVon(pflicht, nachweiseAusQualis(qualis, name, clean(p && p.maId)));   // CORR-LIB 2 (L6b) : l'identifiant de l'équipe, quand l'hôte le donne
      aus.push({
        personId: name,
        dokumentId: pflicht.id,
        // Les sept résultats du §5 se ramènent aux trois états de la probe, et
        // la réduction est écrite ICI, une seule fois : couvert est couvert ;
        // échu, pas encore valable et manquant sont des manques CONNUS ; tout
        // le reste (à vérifier, refusé, non évalué) reste un inconnu.
        gueltigAmTag: d.ergebnis === DECKUNG.GEDECKT ? true
          : (d.ergebnis === DECKUNG.ABGELAUFEN || d.ergebnis === DECKUNG.FEHLT ? false : null),
        deckung: d.ergebnis,
      });
    }
  }
  return aus;
}

// ============================================================
//  LES TROIS DERNIÈRES SOURCES (01.10.2026, ordre de le propriétaire :
//  « branche les trois dernières sources »).
//
//  Jusqu'ici l'écran de l'AKTE donnait à l'examen les jours du plan, leur état
//  LN, les Kontrollbögen et le registre des non-conformités, et il DÉCLARAIT ne
//  pas lire les trois autres. Les voici. Chacune garde la règle du fichier :
//  une source muette rend `null`, une liste vide est une réponse, et aucun
//  inconnu ne devient un fait.
// ============================================================

/**
 *  ① LE CONSTAT D'UNE PRESTATION — `state:durchfuehrung`.
 *
 *  Le plan dit ce qui était PRÉVU ; le constat dit ce qui a EU LIEU, et c'est
 *  une autre source. Trois états vivent dans la maison (`DURCH_STATUS`) :
 *  « durchgefuehrt », « nicht_durchgefuehrt » et « offen ».
 *
 *  L'AGRÉGATION EST UNE RÈGLE, et je l'écris plutôt que de la laisser
 *  deviner : le constat se pose par PERSONNE et par jour, l'examen compte des
 *  SCHICHTEN. Un jour n'est donc constaté que lorsque PLUS AUCUN de ses
 *  Einsätze n'est « offen » — il est alors réalisé si au moins un homme y a
 *  travaillé, non réalisé si aucun. Tant qu'un seul Einsatz reste ouvert, le
 *  jour est INCONNU et l'examen le dira : déclarer constaté un jour dont une
 *  ligne attend encore serait exactement le faux que cette probe existe pour
 *  empêcher.
 *
 *  @param einsaetze  `bund.einsaetze` — `{ weekTag, block, tag, pi, name }`.
 *  @param durchfuehrung  `state:durchfuehrung`, ou `null` s'il n'a pas été lu.
 *  @param tage  les jours du périmètre, `[{ sid, weekTag, bi, d }]`.
 *  Rend `[{ sid, tag, festgestellt }]` — la clé `festgestellt` ABSENTE quand
 *  le jour reste inconnu — ou `null` quand rien ne peut être évalué.
 */
export function feststellungenFuerProbe({ einsaetze = null, durchfuehrung = null, tage = null } = {}) {
  if (!Array.isArray(tage) || !tage.length) return null;
  // La source muette ne devient pas un constat : on rend les Schichten SANS
  // la clé, et la ligne ① dira que le Zeitbefund n'a pas été lu.
  const D = durchfuehrung && typeof durchfuehrung === "object" ? durchfuehrung : null;
  const parJour = new Map();
  if (D && Array.isArray(einsaetze)) {
    for (const e of einsaetze) {
      if (!e || !clean(e.name)) continue;
      const cle = `${clean(e.weekTag)}|${e.block}|${e.tag}`;
      const w = D[dwKey(clean(e.weekTag), clean(e.name))];
      const ds = w && w.schichten ? w.schichten[dsKey({ block: e.block, tag: e.tag, pi: e.pi })] : null;
      const st = clean(ds && ds.st) || "offen";
      const vu = parJour.get(cle) || { offen: 0, gemacht: 0, nicht: 0 };
      if (st === "durchgefuehrt") vu.gemacht += 1;
      else if (st === "nicht_durchgefuehrt") vu.nicht += 1;
      else vu.offen += 1;
      parJour.set(cle, vu);
    }
  }
  return tage.filter(Boolean).map((t) => {   // CORR-LIB 4 (11.11.2026) : un trou dans la liste n'est pas un jour
    const base = { sid: t.sid, tag: t.tag || null };
    if (!D) return base;                                  // pas lu : inconnu
    const vu = parJour.get(`${clean(t.weekTag)}|${t.bi}|${t.d}`);
    if (!vu || vu.offen > 0) return base;                 // une ligne attend encore
    return { ...base, festgestellt: vu.gemacht > 0 };
  });
}

/**
 *  ② LES EINWEISUNGEN — le Zusatz de la Schicht.
 *
 *  Le Zusatz d'un jour porte `einweisung.status`, pris dans une liste fermée
 *  (`ZUSATZ_EINWEISUNG_STATUS`). Deux de ces états disent qu'une PREUVE
 *  existe : « nachweis_erhalten » et « unterschrift_ausstehend » — le second
 *  parce que le document est là et attend une signature, ce qui n'est pas la
 *  même chose que rien. « erfolgt », « geplant » et « zu_tun » disent un fait
 *  SANS preuve rattachée, et c'est précisément ce que le concept appelle « une
 *  preuve non rattachée ».
 *
 *  ET L'ABSENCE DE ZUSATZ N'EST PAS UNE EINWEISUNG MANQUANTE : le gabarit de
 *  la Kontrolle le dit déjà pour son compte (« Zur Einweisung ist kein Stand
 *  hinterlegt »). Un jour sans Zusatz rend donc `nachweisId: undefined`,
 *  c'est-à-dire INCONNU, et jamais `null` qui voudrait dire « absente ».
 *
 *  @param tage  `[{ sid, einweisungStatus }]`, le statut lu par l'hôte sur le
 *               Zusatz du jour (`undefined` quand il n'y a pas de Zusatz).
 */
export const EINWEISUNG_MIT_NACHWEIS = Object.freeze(["nachweis_erhalten", "unterschrift_ausstehend"]);

export function einweisungenFuerProbe({ tage = null } = {}) {
  if (!Array.isArray(tage) || !tage.length) return null;
  return tage.filter(Boolean).map((t) => {   // CORR-LIB 4 : idem — `t.sid` se lisait sans garde
    const st = clean(t && t.einweisungStatus);
    if (!st) return { sid: t.sid };                       // aucun stand : inconnu
    return { sid: t.sid, nachweisId: EINWEISUNG_MIT_NACHWEIS.includes(st) ? `${t.sid}:${st}` : null };
  });
}

/**
 *  ③ L'HISTORIQUE — `state:eventlog`.
 *
 *  La ligne du Verlauf ne juge aucune décision : elle dit si l'on POURRAIT les
 *  relire. Une entrée compte quand elle touche l'un des objets lus — l'AKTE
 *  par son numéro, un Kasten par sa clé, une Schicht par son sid — et quand
 *  elle tombe dans la période.
 *
 *  LA PÉRIODE SE LIT SUR L'ENTRÉE ET NON SUR L'OBJET : un geste fait
 *  aujourd'hui sur une Schicht de septembre est un geste d'aujourd'hui. Sans
 *  période, tout compte.
 *
 *  @param eintraege  `state:eventlog`, ou `null` s'il n'a pas été lu.
 *  @param refs       les identifiants des objets lus (numéro d'AKTE, clés de
 *                    Kasten, sids). Vide = rien à relier, donc `[]`.
 */
export function verlaufFuerProbe({ eintraege = null, refs = null, zeitraum = null } = {}) {
  if (!Array.isArray(eintraege)) return null;
  const cles = new Set((Array.isArray(refs) ? refs : []).map(clean).filter(Boolean));
  if (!cles.size) return [];
  const von = clean(zeitraum && zeitraum.von);
  const bis = clean(zeitraum && zeitraum.bis);
  const out = [];
  for (const e of eintraege) {
    if (!e || typeof e !== "object") continue;
    // ------------------------------------------------------------
    //  S040-5 (BUGS-947) — LA SOUS-CHAINE FAISAIT PASSER DES ETRANGERS.
    //
    //  Le rapprochement se faisait dans les DEUX sens par `includes`. Mesure
    //  faite sur une copie, avec refs = ['A-9001'] : l entree de ref 'A-900'
    //  passait (`c.includes(ref)`), et celle de ref '1' aussi. La ligne
    //  « Verlauf » de l Audit-Probe se lisait alors `gedeckt: true` alors
    //  qu AUCUNE entree pertinente n existait — et une couverture inventee est
    //  pire qu une couverture absente : elle ferme la question.
    //
    //  CE QUI COMPTE DESORMAIS : le meme identifiant, exactement. Plus le cas
    //  qui motivait la souplesse : un ref COMPOSE par la maison, « <cle>:<quoi> »
    //  (c est la forme que `einweisungFuerProbe` ecrit juste au-dessus), dont le
    //  segment de tete est la cle. Un separateur nomme, jamais une sous-chaine
    //  flottante.
    // ------------------------------------------------------------
    const ref = clean(e.ref);
    if (!ref) continue;
    const kopf = ref.includes(":") ? ref.slice(0, ref.indexOf(":")) : "";
    const touche = cles.has(ref) || (!!kopf && cles.has(kopf));
    if (!touche) continue;
    // R3.3 : le jour de BERLIN, pas la tranche UTC (meme regle que S039-7).
    const roh = clean(e.ts || e.am || e.zeit);
    const jour = (/^\d{4}-\d{2}-\d{2}$/.test(roh) ? roh : berlinTag(roh)) || roh.slice(0, 10);
    // S040-5 ⒝ : une entree SANS date traversait la periode sans etre jugee.
    //  Elle ne peut pas prouver qu un geste a eu lieu dans la periode demandee :
    //  on ne la compte pas quand une periode est demandee. Sans periode, tout
    //  compte — c est ce que dit l en-tete, et cela ne change pas.
    if ((von || bis) && !jour) continue;
    if (von && jour && jour < von) continue;
    if (bis && jour && jour > bis) continue;
    out.push({ id: clean(e.id) || ref, ref, aktion: clean(e.aktion) || null });
  }
  return out;
}
