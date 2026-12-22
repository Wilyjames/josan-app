// ============================================================
//  V2 · R-B vague 2 — §7.7 NOUVEAU CHANTIER ET COMPARAISON A/B, sur le même calendrier (personnel + ressources R-C).
//   · date imposée : les postes fictifs sont insérés à cette date, les engagements en cours sont PROTÉGÉS, le groupe
//     de ressources est recalculé ; on affiche les heures demandées, affectables ensemble, conditionnelles, prêtes ;
//   · date négociable : chaque départ autorisé est testé à part (week-end compris si le projet le permet) ; un séjour
//     de plusieurs journées indissociables n'est possible que si TOUTES ses journées le sont (continuité) ;
//   · jours-personnes dispersés : comptés à part (« théoriques »), jamais confondus avec une équipe simultanée ;
//   · variante sans solution : le changement minimal à négocier (renfort pour la fonction et la date, ou autre date) ;
//   · les engagements déjà servis sont recalculés : un engagement protégé qui se dégrade est nommé (7.4, dernier point) ;
//   · A/B : deux variantes sur la même base ; deux variantes identiques ne sont pas présentées comme deux choix (8.2).
//  Copie seulement : rien n'est écrit, le plan de production ne change pas.
//  PUR.
// ============================================================
import { gesamtPruefen, variante, ZUSTAND } from "./gesamt.js";
import { schichtSegment, plusTage, stundenText, tagVon } from "../kern/index.js";

const liste = (x) => (Array.isArray(x) ? x : []);
const kopie = (x) => JSON.parse(JSON.stringify(x));
const RANG = { bereit: 0, zu_bestaetigen: 1, nicht_moeglich: 2 };
const wd = (iso) => { const [y, m, d] = iso.split("-").map(Number); return new Date(Date.UTC(y, m - 1, d)).getUTCDay(); };

/** Les départs possibles d'une fenêtre : un segment par jour [von, bis] (heures de Berlin), week-end exclu sauf `wochenende`. */
export function termineAusFenster(vonIso, bisIso, uhrVon, uhrBis, { wochenende = false } = {}) {
  const out = [];
  for (let d = vonIso; d && d <= bisIso; d = plusTage(d, 1)) {
    if (!wochenende && (wd(d) === 0 || wd(d) === 6)) continue;
    const s = schichtSegment(d, uhrVon, uhrBis);
    out.push({ von: s.von, bis: s.bis });
  }
  return out;
}

/** Les journées d'un séjour de `tage` jours à partir d'un segment de départ (même heure de Berlin chaque jour). */
function aufenthalt(start, tage, uhr) {
  const iso0 = tagVon(start.von);
  return Array.from({ length: Math.max(1, tage) }, (_, i) => {
    if (i === 0) return start;
    const s = schichtSegment(plusTage(iso0, i), uhr.von, uhr.bis);
    return { von: s.von, bis: s.bis };
  });
}

/**
 * @param {object} welt      le monde de `gesamtPruefen` (sans le nouveau chantier)
 * @param {object} vorlage   { engagementId, baustelle, posten, fahrzeug?, bett?: { naechteNach?: 0|1 }, material?, tage?: n, uhr?: { von, bis } }
 * @param {Array}  termine   Segment[] : un départ par colonne
 * @param {object} o.basis   `gesamtPruefen(welt)` déjà fait par l'appelant (K10, 22.12 : un départ à la fois sans refaire la base) ; absent : calculé ici
 */
export function neueBaustellePruefen(welt, vorlage, termine = [], { basis: schonDa = null } = {}) {
  const basis = schonDa || gesamtPruefen(welt);
  const vorher = new Map(basis.jeEngagement.map((x) => [x.engagementId, x]));
  const tage = Math.max(1, Math.trunc(Number(vorlage.tage) || 1));
  const spalten = liste(termine).map((start) => {
    const segmente = tage > 1 && vorlage.uhr ? aufenthalt(start, tage, vorlage.uhr) : [start];
    const neue = segmente.map((seg, i) => {
      const e = { ...kopie(vorlage), engagementId: `${vorlage.engagementId}@${tagVon(start.von)}${tage > 1 ? `#${i + 1}` : ""}`, segment: { ...seg }, geschuetzt: false };
      delete e.tage; delete e.uhr;
      if (vorlage.bett) e.bett = { ...kopie(vorlage.bett), naechte: [plusTage(tagVon(seg.von), vorlage.bett.naechteNach ?? 0)] };
      return e;
    });
    const r = gesamtPruefen(variante(welt, { plusEngagements: neue }));
    const meine = r.jeEngagement.filter((x) => neue.some((n) => n.engagementId === x.engagementId));
    const zustand = meine.reduce((z, x) => (RANG[x.zustand] > RANG[z] ? x.zustand : z), ZUSTAND.BEREIT);
    // les engagements protégés qui se dégradent à cause du nouveau chantier
    const verletzt = r.jeEngagement.filter((x) => vorher.has(x.engagementId) && RANG[x.zustand] > RANG[vorher.get(x.engagementId).zustand])
      .map((x) => ({ engagementId: x.engagementId, vorher: vorher.get(x.engagementId).zustand, nachher: x.zustand, geschuetzt: x.geschuetzt }));
    const gefordert = meine.reduce((n, x) => n + x.minuten.gefordert, 0);
    const individuell = meine.reduce((n, x) => n + (x.domaene.personal ? x.domaene.personal.detail.teams.reduce((k, t) => k + t.posten.filter((p) => p.ressourceId).length, 0) * (x.segment.bis - x.segment.von) : 0), 0);
    const theoretisch = new Set();
    for (const x of meine) for (const t of x.domaene.personal ? x.domaene.personal.detail.teams : []) for (const p of t.posten) for (const k of p.kandidaten) if (k.zulaessig) theoretisch.add(`${k.ressourceId}|${tagVon(x.segment.von)}`);
    // séjour indissociable : possible seulement si TOUTES les journées le sont
    const alleMoeglich = meine.every((x) => x.zustand !== ZUSTAND.NICHT_MOEGLICH);
    const ersterMangel = meine.flatMap((x) => x.fehlend.map((f) => ({ engagementId: x.engagementId, ...f })))[0] || null;
    const bereit = alleMoeglich ? meine.reduce((n, x) => n + x.minuten.bereit, 0) : 0;
    const bedingt = alleMoeglich ? meine.reduce((n, x) => n + x.minuten.bedingt, 0) : 0;
    const aenderung = !alleMoeglich && ersterMangel
      ? (ersterMangel.domaene === "personal"
        ? `Verstärkung für ${ersterMangel.anzahl} × ${ersterMangel.funktion} am ${tagVon(ersterMangel.segment.von)} beschaffen oder einen anderen Termin verhandeln.`
        : `${ersterMangel.typ || ersterMangel.domaene} für ${tagVon(ersterMangel.segment.von)} beschaffen oder einen anderen Termin verhandeln.`)
      : verletzt.some((v) => v.geschuetzt) ? "Geschützte Einsätze würden leiden: Termin ändern oder Verstärkung prüfen." : null;
    const zustandGesamt = verletzt.some((v) => v.geschuetzt) && zustand === ZUSTAND.BEREIT ? ZUSTAND.ZU_BESTAETIGEN : alleMoeglich ? zustand : ZUSTAND.NICHT_MOEGLICH;
    return {
      start: { ...start }, tag: tagVon(start.von), zustand: zustandGesamt, segmente,
      minuten: { gefordert, individuell, bedingt, bereit },
      personenTageTheoretisch: theoretisch.size,
      ersterMangel, verletzt, aenderung,
      text: !alleMoeglich
        ? `${tagVon(start.von)}: kein vollständiger Einsatz – ${stundenText(0)} von ${stundenText(gefordert)} möglich${ersterMangel ? `; zuerst fehlt ${ersterMangel.funktion ? `${ersterMangel.anzahl} × ${ersterMangel.funktion}` : ersterMangel.typ}` : ""}.`
        : `${tagVon(start.von)}: ${stundenText(bereit)} bereit, ${stundenText(bedingt)} unter Bedingungen, von ${stundenText(gefordert)}${verletzt.length ? `; schlechter wird: ${verletzt.map((v) => v.engagementId).join(", ")}` : ""}.`,
      ergebnis: r,
    };
  });
  return { kopie: true, schreibt: false, basis, spalten, moeglicheTermine: spalten.filter((s) => s.zustand !== ZUSTAND.NICHT_MOEGLICH).map((s) => s.tag) };
}

/** Le résumé comparable d'un résultat de `gesamtPruefen`. */
function kurz(r) {
  return { zustaende: Object.fromEntries(r.jeEngagement.map((x) => [x.engagementId, x.zustand])), summe: r.summe,
    zuteilungen: r.zuteilungen.map((z) => `${z.ressourceId}>${z.engagementId}:${z.rolle}`).sort() };
}

/**
 * Comparaison A/B sur la même base (7.7, 8.2). `a` et `b` : changements de `variante()` (+ `name`).
 * → { a, b, gleich, unterschiede: [{ engagementId, a, b }], text }
 */
export function vergleichAB(welt, a = {}, b = {}) {
  const ra = gesamtPruefen(variante(welt, a)), rb = gesamtPruefen(variante(welt, b));
  const ka = kurz(ra), kb = kurz(rb);
  const ids = [...new Set([...Object.keys(ka.zustaende), ...Object.keys(kb.zustaende)])].sort();
  const unterschiede = ids.filter((id) => ka.zustaende[id] !== kb.zustaende[id]).map((id) => ({ engagementId: id, a: ka.zustaende[id] || "—", b: kb.zustaende[id] || "—" }));
  const gleich = !unterschiede.length && ka.summe.minutenBereit === kb.summe.minutenBereit && ka.summe.minutenBedingt === kb.summe.minutenBedingt;
  const na = a.name || "A", nb = b.name || "B";
  const text = gleich
    ? `${na} und ${nb} ergeben dieselbe Deckung (${ka.summe.text}): keine echte Alternative.`
    : `${na}: ${ka.summe.text}. ${nb}: ${kb.summe.text}.${unterschiede.length ? ` Unterschiede: ${unterschiede.map((u) => `${u.engagementId} ${u.a} → ${u.b}`).join("; ")}.` : ""}`;
  return { kopie: true, schreibt: false, a: { name: na, ergebnis: ra, kurz: ka }, b: { name: nb, ergebnis: rb, kurz: kb }, gleich, unterschiede, text };
}
