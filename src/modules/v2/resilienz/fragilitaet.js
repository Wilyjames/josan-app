// ============================================================
//  V2 · L5 RÉSILIENCE (T-C) · fragilitaet.js — MESURER LA FRAGILITÉ (concept 8.3, 7.4, 12.1, 6.7).
//   · entfernen()        : on RETIRE une ou plusieurs ressources (véhicule, lit, titulaire, ou ressource COMMUNE) →
//                          engagements touchés (direct + étendu : équipe indivisible, dépendants par haengtAn,
//                          toutes les nuits d'un lit), heures distinctes, repli INDÉPENDANT, verdict par engagement ;
//   · einzelpunkte()     : retrait successif de chaque ressource critique → services non tenables (point unique) ;
//   · reserve()          : combien de besoins SUPPLÉMENTAIRES simultanés tiennent après réservation de l'existant ;
//   · exposition()       : heures distinctes menacées par plusieurs causes, gain d'une levée isolée (9.4 l. 3, R10).
//  Une personne polyvalente compte UNE fois dans un scénario simultané (6.4). Aucun montant inventé.
//  PUR : kern + modell + ersatz.
// ============================================================
import { minutenEinmal, dauer, ueberlappt, stundenText, verdikt, GRUND, schlechtester } from "../kern/index.js";
import { DOMAENE, liste, unbrauchbar, gemeinsameAbhaengigkeit, engagementsVon, hauptSegment, ungelesen } from "./modell.js";
import { besteZuteilung, postenVon } from "./ersatz.js"; import { ersatzEchtAn, istEchteWelt } from "./ersatzEcht.js"; import { arbzgArbeitsMinuten } from "../../../lib/pauseRegel.js";   // ERSATZ-ECHT (fix:ersatz_echte_personen_1222)
import { zuteilungKonflikte, berlinTeile } from "../kern/index.js"; import { fragilitaetDoppelAn } from "./doppelSchalter.js";   // FRAGILITAET-DOPPEL (c3, fix:fragilitaet_doppel_1219)

const WT_DOPPEL = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];   // FRAGILITAET-DOPPEL
/** FRAGILITAET-DOPPEL : les doubles affectations déjà présentes dans le plan, en CONSTAT lisible — personne + jour, aucun id. */
export function bestehendeDoppelbelegung(welt = {}, zuteilungen = []) {
  const name = new Map(liste(welt.ressourcen).map((r) => [r.id, String((r.eigenschaften && r.eigenschaften.anzeige) || "").trim()]));
  const out = new Map();
  for (const k of zuteilungKonflikte(liste(zuteilungen))) {
    const t = berlinTeile(k.segment.von), [, m, d] = t.tag.split("-");
    const tag = `${WT_DOPPEL[new Date(`${t.tag}T12:00:00Z`).getUTCDay()]} ${d}.${m}.`;
    const roh = name.get(k.ressourceId) || "";   // `anzeige` = le Kürzel, ou l'id quand la personne n'en a pas : l'id n'est JAMAIS rendu
    const person = roh && roh !== String(k.ressourceId) && !/^name:/.test(roh) && !/^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(roh) ? roh : "Person ohne Namen";
    const text = `Bereits doppelt eingeteilt: ${person} (${tag})`;
    if (!out.has(text)) out.set(text, { person, tag, text });
  }
  return [...out.values()].sort((a, b) => (a.text < b.text ? -1 : a.text > b.text ? 1 : 0));
}


/** Heures distinctes d'un engagement : l'union des segments de ses postes, poste par poste (deux personnes = deux contributions). */
function engagementMinuten(welt, engagementId) {
  const p = postenVon(welt, [engagementId]).filter((x) => !["bett"].includes(x.funktion));
  const echt = ersatzEchtAn() && istEchteWelt(welt);   // ERSATZ-ECHT : sur la semaine réelle, les heures de la chaîne (Pause déduite : 8 h = 7,5)
  return p.reduce((s, x) => s + (echt ? arbzgArbeitsMinuten(dauer(x.segment)) : dauer(x.segment)), 0);
}

/**
 * Retirer des ressources d'un plan.
 * @param welt   { bedarfe, ressourcen, quellen }
 * @param plan   { zuteilungen: Zuteilung[] }  (la situation tenue avant le retrait)
 * @param o.ohne ids retirés ; o.geschuetzt engagements protégés ; o.gruppen covoiturages (voir mobilitaet.js)
 */
export function entfernen(welt = {}, plan = {}, { ohne = [], geschuetzt = [] } = {}) {
  const echt = ersatzEchtAn() && istEchteWelt(welt);   // ERSATZ-ECHT : AUS → la suite est celle d'hier, à l'octet
  const mitBedarf = echt ? new Set(liste(welt.bedarfe).map((b) => b && b.engagementId)) : null;
  // ERSATZ-ECHT : une affectation d'une autre semaine (sans besoin lu) occupe sa personne (repos), elle n'est jamais « touchée »
  const z = echt ? liste(plan.zuteilungen).filter((x) => x && mitBedarf.has(x.engagementId)) : liste(plan.zuteilungen);
  const sonst = echt ? [...liste(plan.zuteilungen).filter((x) => x && !mitBedarf.has(x.engagementId)), ...liste(plan.belegt)] : [];
  const weg = unbrauchbar(welt.ressourcen, ohne);
  // vague 2 : ce qui partage une dépendance avec le retiré n'est JAMAIS un repli (8.3) — exclu de la recherche, listé à part
  const geteilt = gemeinsameAbhaengigkeit(welt.ressourcen, ohne, weg);
  const ohneAlle = [...liste(ohne), ...geteilt.keys()];
  const direkt = z.filter((x) => liste(ohne).includes(x.ressourceId));
  const ueberAbh = z.filter((x) => weg.has(x.ressourceId) && !liste(ohne).includes(x.ressourceId));
  const betroffenIds = [...new Set([...direkt, ...ueberAbh].map((x) => x.engagementId))].sort();
  const unberuehrt = z.filter((x) => !betroffenIds.includes(x.engagementId));
  // repli : les engagements touchés repartent de zéro (équipe indivisible), le reste du plan est figé
  let rep = betroffenIds.length ? besteZuteilung(welt, { engagements: betroffenIds, geschuetzt, ohne: ohneAlle, fest: echt ? [...unberuehrt, ...sonst] : unberuehrt,
    ...(echt ? { halten: z.filter((x) => betroffenIds.includes(x.engagementId)), verloren: z.filter((x) => weg.has(x.ressourceId)) } : {}) }) : null;   // ERSATZ-ECHT : les autres gardent leur poste
  // 1er essai : repli SANS toucher aux autres engagements. 2e essai, si un engagement touché reste ouvert : on rejoue tout
  // le plan (retour sur les choix, 7.6) — le repli exige alors de DÉPLACER des affectations ailleurs (umbau, à confirmer).
  let umbau = [];
  if (rep && rep.offen.length && !echt) {   // ERSATZ-ECHT : sur la semaine réelle, les Schichten confirmées ne bougent pas
    const alle = [...new Set(z.map((x) => x.engagementId))].sort();
    const voll = besteZuteilung(welt, { engagements: alle, geschuetzt, ohne: ohneAlle });
    const andereBleiben = alle.filter((e) => !betroffenIds.includes(e)).every((e) => voll.gedeckt.includes(e));
    if (andereBleiben && voll.gedeckt.filter((e) => betroffenIds.includes(e)).length > rep.gedeckt.length) {
      umbau = voll.zuteilungen.filter((x) => !betroffenIds.includes(x.engagementId) && !z.some((y) => y.engagementId === x.engagementId && y.ressourceId === x.ressourceId && y.rolle === x.rolle));
      rep = { ...voll, zuteilungen: voll.zuteilungen.filter((x) => betroffenIds.includes(x.engagementId)), gedeckt: voll.gedeckt.filter((e) => betroffenIds.includes(e)), offen: voll.offen.filter((o) => betroffenIds.includes(o.engagementId)) };
    }
  }
  const ab = engagementsVon(welt.bedarfe);
  const unabh = new Set(liste(ohne));
  const betroffen = betroffenIds.map((e) => {
    const verloren = z.filter((x) => x.engagementId === e && weg.has(x.ressourceId));
    const nachher = rep ? rep.zuteilungen.filter((x) => x.engagementId === e) : [];
    const gedeckt = !!rep && rep.gedeckt.includes(e);
    // repli seulement possible avec une ressource à dépendance commune : visible, jamais compté
    let nurAbhaengig = [];
    if (!gedeckt && geteilt.size) {
      const r2 = besteZuteilung(welt, { engagements: [e], geschuetzt, ohne, fest: unberuehrt });
      if (r2.gedeckt.includes(e)) nurAbhaengig = [...new Set(r2.zuteilungen.map((x) => x.ressourceId).filter((id) => geteilt.has(id)))].sort();
    }
    const minuten = engagementMinuten(welt, e);
    const neu = nachher.filter((x) => !z.some((y) => y.engagementId === e && y.ressourceId === x.ressourceId && y.rolle === x.rolle));
    return {
      engagementId: e,
      direkt: verloren.filter((x) => unabh.has(x.ressourceId)).map((x) => ({ ressourceId: x.ressourceId, rolle: x.rolle })),
      erweitert: verloren.filter((x) => !unabh.has(x.ressourceId)).map((x) => ({ ressourceId: x.ressourceId, rolle: x.rolle, warum: weg.get(x.ressourceId) })),
      // équipe indivisible : un seul poste perdu expose TOUTES les heures de l'équipe (9.2)
      stundenBetroffen: stundenText(minuten), minutenBetroffen: minuten,
      naechte: z.filter((x) => x.engagementId === e && weg.has(x.ressourceId) && x.rolle === "bett").map((x) => x.segment),
      ersatz: gedeckt ? { zuteilungen: nachher, neu, unabhaengig: true, umbau } : null,
      nurAbhaengigerErsatz: nurAbhaengig, gemeinsam: nurAbhaengig.map((id) => ({ id, gemeinsam: geteilt.get(id) })),
      offen: gedeckt ? [] : liste(rep && rep.offen).filter((o) => o.engagementId === e),
      verdikt: engagementVerdikt(welt, ab.get(e), { gedeckt, rep, e }),
    };
  });
  return {
    ohne: liste(ohne), ausgeschlossen: [...weg.entries()].map(([id, warum]) => ({ id, warum })), gemeinsamAusgeschlossen: [...geteilt.keys()].sort(),
    betroffen, unberuehrt: [...new Set(unberuehrt.map((x) => x.engagementId))].filter((e) => !umbau.some((u) => u.engagementId === e)).sort(), umbau,
    kosten: rep ? rep.kosten : { bekannt: 0, posten: [], nichtGemessen: [] }, abgebrochen: !!(rep && rep.abgebrochen),
    ...(fragilitaetDoppelAn() ? { bestehendeDoppelbelegung: bestehendeDoppelbelegung(welt, z) } : {}),   // FRAGILITAET-DOPPEL : AUS, aucun champ de plus
  };
}

/** Le verdict d'un engagement après retrait : bereit | zu_bestaetigen | nicht_moeglich. */
export function engagementVerdikt(welt, bedarfe, { gedeckt, rep, e }) {
  const s = hauptSegment(bedarfe);
  const quellen = { ...(welt.quellen || {}) };
  if (!gedeckt) {
    const o = liste(rep && rep.offen).find((x) => x.engagementId === e) || { fehlend: [] };
    const fehlend = o.fehlend.length ? o.fehlend : [{ funktion: "team", segment: s, anzahl: 1 }];
    return verdikt({ engagementId: e, segment: s, domaene: DOMAENE, zustand: "nicht_moeglich", quellen, fehlend,
      gruende: [{ code: GRUND.TEAM_UNVOLLSTAENDIG, text: `${e} ist nicht gedeckt, bis eine andere Lösung belegt ist: ${fehlend.map((f) => `${f.anzahl} × ${f.funktion}`).join(", ")} fehlt. Das ganze Team fällt aus.`, quelle: "resilienz" }] });
  }
  const unbest = liste(rep && rep.unbestaetigt).filter((rid) => rep.zuteilungen.some((x) => x.engagementId === e && x.ressourceId === rid));
  if (unbest.length) {
    if (rep.echt) {   // ERSATZ-ECHT : les réserves en mots, jamais un identifiant
      const warum = [...new Set(rep.zuteilungen.filter((x) => x.engagementId === e).flatMap((x) => liste(x.vorbehalt)))];
      return verdikt({ engagementId: e, segment: s, domaene: DOMAENE, zustand: "zu_bestaetigen", quellen,
        gruende: [{ code: "BESTAETIGUNG_OFFEN", text: `Möglich, aber noch zu bestätigen: ${warum.join(", ")}.`, quelle: "resilienz" }] });
    }
    return verdikt({ engagementId: e, segment: s, domaene: DOMAENE, zustand: "zu_bestaetigen", quellen,
      gruende: [{ code: "BESTAETIGUNG_OFFEN", text: `Möglich, wenn ${unbest.join(", ")} bestätigt. Bis dahin nicht bereit.`, quelle: "resilienz" }] });
  }
  return verdikt({ engagementId: e, segment: s, domaene: DOMAENE, zustand: "bereit", quellen,
    gruende: [{ code: "ERSATZ_GEFUNDEN", text: `Ersatz ohne die entfernte Ressource gefunden.`, quelle: "resilienz" }] });
}

/**
 * Point unique de rupture : retirer successivement CHAQUE ressource critique (défaut : toutes celles du plan) et compter
 * les engagements qui ne tiennent plus, même après repli. Tri : la ressource qui fait tomber le plus d'engagements d'abord.
 */
export function einzelpunkte(welt = {}, plan = {}, { kritisch = null, geschuetzt = [] } = {}) {
  const ids = kritisch ? liste(kritisch) : [...new Set(liste(plan.zuteilungen).map((x) => x.ressourceId))].sort();
  const zeilen = ids.map((id) => {
    const r = entfernen(welt, plan, { ohne: [id], geschuetzt });
    const faellt = r.betroffen.filter((b) => !b.ersatz).map((b) => b.engagementId);
    return { ressourceId: id, faellt, betroffen: r.betroffen.map((b) => b.engagementId), einzelpunkt: faellt.length > 0, mehrere: faellt.length > 1,
      minuten: r.betroffen.filter((b) => !b.ersatz).reduce((s, b) => s + b.minutenBetroffen, 0) };
  });
  zeilen.sort((a, b) => b.faellt.length - a.faellt.length || b.minuten - a.minuten || (a.ressourceId < b.ressourceId ? -1 : 1));
  return { zeilen, einzelpunkte: zeilen.filter((z) => z.einzelpunkt).map((z) => z.ressourceId), mehrfach: zeilen.filter((z) => z.mehrere).map((z) => z.ressourceId) };
}

/**
 * Réserve RÉELLEMENT mobilisable : combien de postes supplémentaires simultanés (fonction, segment, admissibilité) on
 * couvre encore APRÈS réservation de l'existant (le plan est figé). On ajoute un poste fictif à la fois jusqu'à l'échec.
 * @param o.ohne  scénario de retrait (ex. la ressource commune) : la réserve « résiste-t-elle » à cette perte ?
 */
export function reserve(welt = {}, plan = {}, { funktion, segment, engagementId = "__reserve__", baustelle = "Reserve", ohne = [], max = 50 } = {}) {
  let n = 0, letzte = null;
  for (let k = 1; k <= max; k += 1) {
    const w = { ...welt, bedarfe: [...liste(welt.bedarfe), { engagementId, baustelle, segment, posten: [{ funktion, anzahl: k, pflicht: true }] }] };
    const r = besteZuteilung(w, { engagements: [engagementId], ohne, fest: liste(plan.zuteilungen) });
    if (!r.gedeckt.includes(engagementId)) break;
    n = k; letzte = r;
  }
  const personen = letzte ? [...new Set(letzte.zuteilungen.map((x) => x.ressourceId))] : [];
  return { anzahl: n, ressourcen: personen.sort(), text: `${n} zusätzliche ${funktion}-${n === 1 ? "Stelle" : "Stellen"} gleichzeitig mobilisierbar` };
}

/**
 * Exposition unique (6.7, 9.4 l. 3, R10, R44–R45) : postes × causes. Chaque cause porte un segment et, facultatif, les
 * postes visés (défaut : toute l'équipe, l'engagement étant indivisible).
 * @param posten  [{ key, segment }]   les postes de l'engagement
 * @param ursachen [{ id, segment, posten?: [key] }]
 * @param o.teilbar  le service est-il fractionnable ? (défaut : non, décision R-A)
 * @returns { minuten, stunden, jeUrsache: {id: minutes}, gewinnEinzeln: {id: minutes « prêtes » rendues en levant seulement elle}, gewinnAlle }
 */
export function exposition(posten = [], ursachen = [], { teilbar = false } = {}) {
  const team = liste(posten);
  const treffer = (u) => (liste(u.posten).length ? team.filter((p) => u.posten.includes(p.key)) : team);
  const menge = (us) => {
    let m = 0;
    for (const p of team) {
      const segs = us.filter((u) => treffer(u).includes(p) && ueberlappt(u.segment, p.segment)).map((u) => u.segment);
      m += minutenEinmal(segs.map((s) => ({ von: Math.max(s.von, p.segment.von), bis: Math.min(s.bis, p.segment.bis) })));
    }
    return m;
  };
  const voll = team.reduce((s, p) => s + dauer(p.segment), 0);
  const bereitMin = (us) => {
    if (!us.length) return voll;
    if (!teilbar) return 0;                                 // indivisible : une cause restante = 0 h de service prêt
    return voll - menge(us);
  };
  const alle = liste(ursachen);
  const ausgangBereit = bereitMin(alle);
  const jeUrsache = {}, gewinnEinzeln = {};
  for (const u of alle) {
    jeUrsache[u.id] = menge([u]);
    gewinnEinzeln[u.id] = bereitMin(alle.filter((x) => x !== u)) - ausgangBereit;
  }
  const minuten = menge(alle);
  return { minuten, stunden: stundenText(minuten), ursachen: alle.length, jeUrsache, gewinnEinzeln, gewinnAlle: voll - ausgangBereit,
    text: `${stundenText(minuten)} bedroht · ${alle.length} ${alle.length === 1 ? "Ursache" : "Ursachen"} · ${stundenText(Math.max(0, ...Object.values(gewinnEinzeln), 0))} durch eine einzelne Maßnahme · ${stundenText(voll - ausgangBereit)} wenn alle behoben sind` };
}

/** L'état le plus défavorable d'une liste de résultats entfernen() (pour une ligne de synthèse). */
export const gesamtZustand = (r) => schlechtester(liste(r && r.betroffen).map((b) => b.verdikt.zustand));

/** Les sources non lues qui empêchent « bereit » (pour le rapport à l'écran). */
export const fehlendeQuellen = (welt) => ungelesen(welt && welt.quellen);

