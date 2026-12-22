// ============================================================
//  V2 · R-C — MATERIAL : STOCK PAR ARTICLE, PAR LIEU ET PAR INTERVALLE (concept 3.3 essai 6, 7.4, 7.8 « Stock
//  interchangeable » et « Matériel individualisé », R08, R48, R49). Clé concept:v2_ressourcen_1216 (AUS).
//
//  Le stock d'un article est celui que le module Material calcule déjà (`artikelStand` : bestand, defekt, draußen
//  par Baustelle, imLager) — le lecteur le passe, ce fichier ne recompte rien. Lieux : « Lager » (imLager) et chaque
//  Baustelle (ce qui y est déjà sorti). Les sorties PRÉVUES par le plan ailleurs (`materialVerlauf`) et les
//  réservations déjà dans l'app sont des consommations datées (`reservierungen`) : elles réduisent le stock du Lager
//  sur leur intervalle.
//
//  Un stock n'est compté qu'UNE fois par lieu et par intervalle (CONTRAT §2 règle 5) : le temps est découpé aux
//  bornes de toutes les demandes et réservations, et sur chaque morceau les demandes se servent dans l'ordre
//  (protégées d'abord). Deux lignes d'un même article dans un même engagement s'additionnent (R48) ; une ligne
//  RETRANSMISE (même `zeilenId`) compte une fois (règle de paar1215 `einmalJeZeile`). Si le manque vient seulement
//  de lignes en double possible, le verdict est « zu_bestaetigen » : confirmer l'intention.
//  Une unité sortie sur UNE AUTRE Baustelle n'est pas comptée pour celle-ci : retour, contrôle et transfert ne sont
//  pas lisibles dans l'app → « zu_bestaetigen » si elle seule comblerait le manque (R49).
//  PUR.
// ============================================================
import { ZUSTAND, GELESEN, NICHT_GELESEN, verdikt, ueberlappt, istSegment as segGueltig } from "./kernBruecke.js"; import { lagerZahl, BESTAND_NICHT_GELESEN } from "./bestand1219/ungelesen.js"; import { doppelabzugAn, reservierungenAbziehen, ABGLEICH_TEXT } from "./doppelabzug1222.js";   /* 7.8 : fix:v2_material_doppelabzug_1222 (AUS : le retrait d'avant) */   /* HOTFIX K-BESTAND-NULL : fix:bestand_ungelesen_1219 (AUS : rien) */ import { transferMin, reihenfolge, TRANSFER_TEXT } from "./transfer1222.js";

export const DOMAENE_MATERIAL = "material";
export const LAGER = "Lager";

export const MAT_TEXT = Object.freeze({
  REICHT: "Material über den ganzen Einsatz verfügbar",
  FEHLT: "Bestand reicht nicht",
  DOPPELT: "Mehrere Zeilen für denselben Artikel — Absicht bitte bestätigen",
  UNBEKANNT: "Artikel nicht im Lagerbestand",
  MENGE: "Menge nicht angegeben",
  ANDERE_BAUSTELLE: "Fehlende Stücke stehen auf einer anderen Baustelle — Rückgabe, Prüfung und Transport nicht erfasst",
  NICHT_GELESEN: "Lagerbestand nicht gelesen",
});

const text = (s) => String(s == null ? "" : s).trim();
const norm = (s) => text(s).toLowerCase().replace(/\s+/g, " ");
const R2 = (x) => Math.round(x * 100) / 100;
const zahl = (v) => { if (v == null || v === "") return null; const n = Number(String(v).replace(",", ".")); return Number.isFinite(n) ? n : null; };

/** Une ligne retransmise (même `zeilenId`) compte une fois, avec sa dernière valeur. */
function einmalJeZeile(posten) {
  const letzte = new Map();
  for (const p of posten) if (p && text(p.zeilenId)) letzte.set(text(p.zeilenId), p);
  const gesehen = new Set(), out = [];
  for (const p of posten) {
    const id = text(p && p.zeilenId);
    if (!id) { out.push(p); continue; }
    if (gesehen.has(id)) continue;
    gesehen.add(id); out.push(letzte.get(id));
  }
  return out;
}

/** Les postes d'un besoin regroupés par article : [{ artikelId|null, name, menge|null, zeilen }]. */
export function postenGruppieren(posten, artikel) {
  const g = new Map();
  for (const p of einmalJeZeile(Array.isArray(posten) ? posten : [])) {
    if (!p || !text(p.name || p.artikelId)) continue;
    const a = (artikel || []).find((x) => x && ((p.artikelId && x.id === p.artikelId) || (text(p.name) && norm(x.name) === norm(p.name)))) || null;
    const k = a ? `id:${a.id}` : `name:${norm(p.name)}`;
    const m = zahl(p.menge);
    const x = g.get(k);
    if (!x) g.set(k, { artikelId: a ? a.id : null, name: a ? text(a.name) : text(p.name), menge: m, zeilen: 1, einzeln: m == null ? [] : [m] });
    else { x.zeilen += 1; x.menge = x.menge == null || m == null ? null : R2(x.menge + m); if (m != null) x.einzeln.push(m); }
  }
  return [...g.values()];
}

/**
 * @param {object} a
 * @param {Array} a.bedarfe   [{ engagementId, baustelle, segment, posten:[{ zeilenId?, artikelId?, name, menge }], geschuetzt }]
 * @param {Array|null} a.artikel  [{ id, name, imLager, jeBaustelle:{ [baustelle]: n } }] ; `null` = non lu
 * @param {Array} a.reservierungen [{ artikelId, menge, segment, baustelle, engagementId }] — déjà dans l'app
 * @param {object} a.quellen
 * → { verdikte: Verdikt[], zuteilungen: Zuteilung[] }
 */
export function materialPruefen({ bedarfe = [], artikel = null, reservierungen = [], quellen = {} } = {}, nach = transferMin()) {   // R49 : `nach` = minutes de transfert vers une autre Baustelle (0 : clé AUS, le calcul d'avant)
  const gelesen = Array.isArray(artikel);
  const q = { ...quellen, artikel: gelesen ? GELESEN : NICHT_GELESEN };
  const liste = (Array.isArray(bedarfe) ? bedarfe : []).filter((b) => b && b.engagementId && segGueltig(b.segment));
  const ordnung = liste.map((b, i) => ({ b, i })).sort((x, y) => (y.b.geschuetzt === true) - (x.b.geschuetzt === true) || x.i - y.i).map((x) => x.b);
  const gruppiert = new Map(liste.map((b) => [b, postenGruppieren(b.posten, gelesen ? artikel : [])]));
  // une ligne par (besoin, article connu, quantité connue) : la demande à servir
  const anfragen = [];
  for (const b of ordnung) for (const p of gruppiert.get(b)) if (p.artikelId && p.menge != null) anfragen.push({ b, p, fehltMax: 0, ausAndererBaustelle: 0 });
  const zuteilungen = [];
  if (gelesen) {
    for (const art of artikel) {
      const meine = anfragen.filter((x) => x.p.artikelId === art.id);
      if (!meine.length) continue; if (lagerZahl(art.imLager) == null) { for (const x of meine) x.ungelesen = true; continue; }   /* HOTFIX AN : stock inconnu */
      const fremd = (reservierungen || []).filter((r) => r && r.artikelId === art.id && segGueltig(r.segment)
        && !meine.some((x) => x.b.engagementId === r.engagementId));
      const grenzen = [...new Set([...meine.flatMap((x) => nach ? [x.b.segment.von, x.b.segment.bis, x.b.segment.bis + nach] : [x.b.segment.von, x.b.segment.bis]), ...fremd.flatMap((r) => [r.segment.von, r.segment.bis])])].sort((a, b) => a - b);
      for (let i = 0; i + 1 < grenzen.length; i += 1) {
        const stueck = { von: grenzen[i], bis: grenzen[i + 1] };
        const aktiv = meine.filter((x) => ueberlappt(x.b.segment, stueck));
        if (!aktiv.length) continue;
        let lager = Number(art.imLager) || 0;
        const einmalig = doppelabzugAn(); if (!einmalig) for (const r of fremd) if (ueberlappt(r.segment, stueck)) lager -= Number(r.menge) || 0;
        lager = Math.max(0, R2(lager));
        const vorOrt = new Map(Object.entries(art.jeBaustelle || {}).map(([k, v]) => [norm(k), Number(v) || 0])); if (einmalig) { const a = reservierungenAbziehen({ lager, vorOrt, reservierungen: fremd.filter((r) => ueberlappt(r.segment, stueck)) }); lager = a.lager; for (const x of aktiv) x.abgleich = Math.max(x.abgleich || 0, a.offen); }   // 7.8 : AN → une réservation prend d'abord les pièces déjà sorties sur SA Baustelle
        for (const { x, menge } of reihenfolge({ meine, aktiv, stueck, nach, norm })) {
          const k = norm(x.b.baustelle);
          let rest = menge;
          const hier = Math.min(rest, vorOrt.get(k) || 0);
          if (hier) { vorOrt.set(k, R2((vorOrt.get(k) || 0) - hier)); rest = R2(rest - hier); }
          const ausLager = Math.min(rest, lager);
          lager = R2(lager - ausLager); rest = R2(rest - ausLager);
          if (rest > x.fehltMax) x.fehltMax = rest;
          if (rest > 0) {
            const andere = Object.entries(art.jeBaustelle || {}).filter(([kk]) => norm(kk) !== k).reduce((s, [, v]) => s + (Number(v) || 0), 0);
            x.ausAndererBaustelle = Math.max(x.ausAndererBaustelle, Math.min(rest, R2(andere)));
          }
        }
      }
      for (const x of meine) {
        const genommen = R2(x.p.menge - x.fehltMax);
        if (genommen > 0) zuteilungen.push({ ressourceId: `artikel:${art.id}`, engagementId: x.b.engagementId, segment: { ...x.b.segment }, rolle: `menge:${genommen}` });
      }
    }
  }
  const ohneNach = nach && anfragen.some((x) => x.fehltMax > 0) ? materialPruefen({ bedarfe, artikel, reservierungen, quellen }, 0).verdikte : null;   // R49 : ce qui manquerait même sans transfert
  const verdikte = [];
  for (const b of liste) {
    const gruende = [], fehlend = [];
    let zustand = ZUSTAND.BEREIT;
    const positionen = [];
    if (!gelesen) {
      zustand = ZUSTAND.ZU_BESTAETIGEN;
      gruende.push({ code: "MAT_NICHT_GELESEN", text: MAT_TEXT.NICHT_GELESEN, quelle: "artikel" });
    }
    for (const p of gruppiert.get(b)) {
      if (!gelesen) { positionen.push({ ...p, status: "nicht_gelesen" }); continue; }
      if (!p.artikelId) {
        zustand = zustand === ZUSTAND.NICHT_MOEGLICH ? zustand : ZUSTAND.ZU_BESTAETIGEN;
        gruende.push({ code: "MAT_UNBEKANNT", text: `${p.name}: ${MAT_TEXT.UNBEKANNT}`, quelle: "artikel" });
        positionen.push({ ...p, status: "unbekannt" }); continue;
      }
      if (p.menge == null) {
        zustand = zustand === ZUSTAND.NICHT_MOEGLICH ? zustand : ZUSTAND.ZU_BESTAETIGEN;
        gruende.push({ code: "MAT_MENGE", text: `${p.name}: ${MAT_TEXT.MENGE}`, quelle: "bedarf" });
        positionen.push({ ...p, status: "unbekannt" }); continue;
      }
      const x = anfragen.find((y) => y.b === b && y.p === p);
      if (x && x.ungelesen) { zustand = zustand === ZUSTAND.NICHT_MOEGLICH ? zustand : ZUSTAND.ZU_BESTAETIGEN; gruende.push({ code: "MAT_BESTAND_NICHT_GELESEN", text: `${p.name}: ${BESTAND_NICHT_GELESEN}`, quelle: "artikel" }); positionen.push({ ...p, status: "nicht_gelesen" }); continue; } const fehlt = x ? x.fehltMax : 0;   /* HOTFIX AN : jamais « bereit » sur un stock inconnu */
      const doppelt = p.zeilen > 1;
      if (doppelt) gruende.push({ code: "MAT_DOPPELT", text: `${p.name}: ${MAT_TEXT.DOPPELT} (${p.einzeln.join(" + ")} = ${p.menge})`, quelle: "bedarf" });
      if (fehlt > 0) {
        fehlend.push({ typ: "artikel", artikelId: p.artikelId, segment: { ...b.segment }, anzahl: Math.ceil(fehlt) });
        gruende.push({ code: "MAT_FEHLT", text: `${p.name}: ${p.menge} gebraucht, ${R2(p.menge - fehlt)} frei — ${fehlt} ${fehlt === 1 ? "fehlt" : "fehlen"}`, quelle: "artikel" });
        if (ohneNach && !(ohneNach[verdikte.length].positionen[positionen.length].fehlt > 0)) gruende.push({ code: "MAT_TRANSFER", text: `${p.name}: ${TRANSFER_TEXT}`, quelle: "artikel" });
        // le manque vient-il seulement des lignes en double ? (une seule ligne, la plus grande, tiendrait-elle ?)
        const nurDoppelt = doppelt && Math.max(...p.einzeln) <= R2(p.menge - fehlt);
        const nurTransfer = x && x.ausAndererBaustelle >= fehlt;
        if (nurTransfer) gruende.push({ code: "MAT_ANDERE_BAUSTELLE", text: `${p.name}: ${MAT_TEXT.ANDERE_BAUSTELLE}`, quelle: "artikel" });
        const nurAbgleich = !!x && (x.abgleich || 0) >= fehlt; if (nurAbgleich) gruende.push({ code: "MAT_ABGLEICH", text: `${p.name}: ${ABGLEICH_TEXT}`, quelle: "artikel" }); const z = nurDoppelt || nurTransfer || nurAbgleich ? ZUSTAND.ZU_BESTAETIGEN : ZUSTAND.NICHT_MOEGLICH;
        if (z === ZUSTAND.NICHT_MOEGLICH || zustand === ZUSTAND.BEREIT) zustand = z;
        positionen.push({ ...p, status: "fehlt", fehlt });
      } else {
        positionen.push({ ...p, status: "reicht", fehlt: 0 });
      }
    }
    if (gelesen && zustand === ZUSTAND.BEREIT) gruende.unshift({ code: "MAT_REICHT", text: MAT_TEXT.REICHT, quelle: "artikel" });
    verdikte.push(verdikt({ engagementId: b.engagementId, segment: b.segment, domaene: DOMAENE_MATERIAL, zustand, gruende, fehlend,
      quellen: q, extra: { positionen } }));
  }
  return { verdikte, zuteilungen };
}
