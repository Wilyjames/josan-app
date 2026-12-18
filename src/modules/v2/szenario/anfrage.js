// ============================================================
//  V2 · C2-FAISABLE (compte 2, lot 2, 19.12.2026) — LE MOTEUR DE FAISABILITÉ GLOBALE, VU DE LA DEMANDE.
//  Concept 7.1 (le calcul attendu), 7.2 (construction d'une solution, les neuf étapes), 7.5 (degré de certitude).
//  AJOUT seulement : les moteurs existants (personal, ressourcen, gesamt, nachweis) ne changent pas ; ce fichier les
//  appelle dans l'ordre du concept et rend la réponse au format de 7.1 :
//    · ENTRÉE (7.1) : engagements protégés, besoins nouveaux, période, état de référence, contraintes, objectif ;
//    · SORTIE (7.1) : des plans réalisables (« plaene »), une incompatibilité expliquée (« unvereinbar ») ou une réponse
//      incomplète (« unvollstaendig ») ; chaque résultat porte son DOMAINE DE VALIDITÉ (`geltung`) ;
//    · « mobilisable localement » (chaque besoin seul) reste DISTINCT du verdict commun de la semaine (7.1 al. 2) ;
//    · `schritte` : la trace des neuf étapes de 7.2, chacune avec ce qu'elle a produit ;
//    · `gewissheit` (7.5) : un des CINQ cas du concept, affiché sur TROIS niveaux, avec ce qui manque pour monter.
//  Valeurs par défaut (2bis, sources dans docs/schalter/concept-v2-faisable-1219.md) : fenêtre élargie de 660 min de part
//  et d'autre (= repos de la maison, RUHE_STANDARD, personal/motor.js) ; borne de recherche 200 000 nœuds (GRENZE_KNOTEN) ;
//  objectif « Abdeckung » dans l'ordre RANGFOLGE de ziel/varianten.js (8.2).
//  Tout est calculé sur COPIE : `kopie: true`, `schreibt: false` ; une hypothèse (renfort, véhicule loué) ne consomme
//  aucune ressource réelle. Le mot « optimal » n'apparaît que si la recherche est complète ET l'objectif explicite.
//  PUR : importe seulement des fichiers de src/modules/v2 (kern, personal/motor, ziel/varianten, szenario).
// ============================================================
import { gesamtPruefen, variante, personalBedarf, ZUSTAND } from "./gesamt.js";
import { machbarkeitsNachweis, fingerabdruck } from "./nachweis.js";
import { personalPruefen, RUHE_STANDARD, GRENZE_KNOTEN } from "../personal/motor.js";
import { RANGFOLGE } from "../ziel/varianten.js";
import { stundenText, tagVon, GRUND, ZUSTAND_TEXT } from "../kern/index.js";

const liste = (x) => (Array.isArray(x) ? x : []);
const kopie = (x) => JSON.parse(JSON.stringify(x == null ? null : x));

/** Les six parties d'une demande (7.1, première phrase). */
export const ANFRAGE_TEILE = Object.freeze(["geschuetzt", "neu", "periode", "referenz", "regeln", "ziel"]);
/** Les trois formes de réponse (7.1, deuxième phrase). */
export const ANTWORT = Object.freeze({ PLAENE: "plaene", UNVEREINBAR: "unvereinbar", UNVOLLSTAENDIG: "unvollstaendig" });
/** Les cinq cas du tableau 7.5. */
export const FALL = Object.freeze({
  BEREIT: "bereit_geprueft", BEDINGT: "bedingt", UNVEREINBAR: "unvereinbar_bewiesen", ABGEBROCHEN: "suche_abgebrochen", QUELLEN: "quellen_fehlen",
});
/** Les valeurs par défaut posées (2bis) ; chacune a sa source dans la fiche de la clé. */
export const STANDARD = Object.freeze({ fensterMinuten: RUHE_STANDARD, grenzeKnoten: GRENZE_KNOTEN, ziel: "abdeckung", paareBis: 6 });
export const ZIEL_TEXT = Object.freeze({ abdeckung: `Abdeckung zuerst (Rangfolge: ${RANGFOLGE.join(" › ")})`, kosten: "Bekannte Mehrkosten zuerst, bei gleicher Abdeckung" });

// Les trois niveaux affichés (7.5) : 3 = verdict vérifié (positif ou négatif), 2 = sous conditions, 1 = aucun verdict complet.
const STUFE = { [FALL.BEREIT]: 3, [FALL.UNVEREINBAR]: 3, [FALL.BEDINGT]: 2, [FALL.ABGEBROCHEN]: 1, [FALL.QUELLEN]: 1 };
export const STUFE_TEXT = Object.freeze({ 3: "Geprüft", 2: "Unter Bedingungen", 1: "Kein vollständiges Verdikt" });
const DOMAENE_TEXT = { fahrzeug: "Fahrzeuge", betten: "Unterkünfte", material: "Material" };

/** Contrôle de la demande : les parties absentes sont dites, jamais devinées. */
export function anfragePruefen(a = {}) {
  const fehlt = [];
  if (!a || typeof a !== "object") return { ok: false, fehlt: [...ANFRAGE_TEILE] };
  if (!a.referenz || typeof a.referenz !== "object") fehlt.push("referenz");
  if (!liste(a.neu).length && !liste(a.geschuetzt).length) fehlt.push("neu");
  const p = a.periode;
  if (!p || !Number.isInteger(p.von) || !Number.isInteger(p.bis) || p.bis <= p.von) fehlt.push("periode");
  return { ok: fehlt.length === 0, fehlt };
}

const ueber = (s, f) => s.von < f.bis && f.von < s.bis;
const posten = (e) => liste(e.posten).reduce((n, x) => n + (Number(x.anzahl) || 0), 0);
const gefordert = (e) => posten(e) * (e.segment.bis - e.segment.von);

/** Étapes 1 à 4 : le monde de travail (copie), la fenêtre élargie, les besoins développés, l'existant protégé. */
function vorbereiten(a, std) {
  const ref = kopie(a.referenz);
  const geschuetzt = new Set(liste(a.geschuetzt));
  const fenster = { von: a.periode.von - std.fensterMinuten, bis: a.periode.bis + std.fensterMinuten };
  const alle = liste(ref.engagements);
  const imFenster = alle.filter((e) => e && e.segment && ueber(e.segment, fenster));
  const nachbarn = imFenster.filter((e) => !ueber(e.segment, a.periode)).map((e) => e.engagementId);
  const draussen = alle.filter((e) => !imFenster.includes(e)).map((e) => e.engagementId);
  // ④ protéger : tout engagement existant de la fenêtre est ferme s'il est nommé, et les voisins le sont toujours
  const bestand = imFenster.map((e) => ({ ...e, geschuetzt: !!e.geschuetzt || geschuetzt.has(e.engagementId) || nachbarn.includes(e.engagementId) }));
  const neu = liste(a.neu).map((e) => ({ ...kopie(e), geschuetzt: false }));
  const welt = { ...ref, engagements: [...bestand, ...neu],
    personal: { ...(ref.personal || {}), regeln: { ...((ref.personal && ref.personal.regeln) || {}), ...((a.regeln && a.regeln.ruheMinuten != null) ? { ruheMinuten: a.regeln.ruheMinuten } : {}) },
      ...(a.regeln && Array.isArray(a.regeln.pflichtQuellen) ? { pflichtQuellen: a.regeln.pflichtQuellen } : {}),
      grenzeKnoten: (a.regeln && Number.isInteger(a.regeln.grenzeKnoten)) ? a.regeln.grenzeKnoten : std.grenzeKnoten } };
  const bedarf = neu.map((e) => ({ engagementId: e.engagementId, posten: posten(e), pflicht: liste(e.posten).filter((p) => p.pflicht !== false).reduce((n, p) => n + (Number(p.anzahl) || 0), 0),
    funktionen: [...new Set(liste(e.posten).map((p) => p.funktion))], teilbar: e.teilbar === true, fahrzeug: !!e.fahrzeug, bett: !!e.bett, material: liste(e.material).length }));
  return { welt, fenster, nachbarn, draussen, bestand: bestand.map((e) => e.engagementId), geschuetzt: bestand.filter((e) => e.geschuetzt).map((e) => e.engagementId), neu: neu.map((e) => e.engagementId), bedarf };
}

/** Étapes 5 et 6 : les candidats écartés, « à confirmer », et l'ordre de rareté des postes (lus dans le détail du moteur). */
function kandidatenBild(personal) {
  let ausgeschlossen = 0, zuBestaetigen = 0;
  const knapp = [];
  for (const v of personal.verdikte) for (const t of v.detail.teams) for (const p of t.posten) {
    const zul = p.kandidaten.filter((k) => k.zulaessig);
    ausgeschlossen += p.kandidaten.length - zul.length;
    zuBestaetigen += zul.filter((k) => !k.sicher).length;
    knapp.push({ engagementId: v.engagementId, funktion: p.funktion, alternativen: zul.length });
  }
  knapp.sort((a, b) => a.alternativen - b.alternativen || (a.engagementId < b.engagementId ? -1 : a.engagementId > b.engagementId ? 1 : 0));
  return { ausgeschlossen, zuBestaetigen, knapp };
}

/** Les quellen non lues de tous les domaines (règle des trois états : jamais « bereit » sans elles). */
function quellenLuecken(g, angefragt) {
  const fehlt = new Set();
  for (const x of g.jeEngagement) for (const v of Object.values(x.domaene)) if (v) for (const gr of v.gruende) {
    if (gr.code === GRUND.QUELLE_NICHT_GELESEN || gr.code === GRUND.DATEN_FEHLEN) fehlt.add(gr.quelle || gr.text);
  }
  for (const d of angefragt) if (!g[d]) fehlt.add(`${DOMAENE_TEXT[d]} nicht gelesen`);
  return [...fehlt].sort();
}

/** Un plan : le monde (copie) + une option ; ce qu'il couvre, coûte, réserve, change et laisse en attente (7.2 ⑧). */
function planBewerten(name, welt, option, basis, vorbereitet) {
  const w = option ? variante(welt, option) : welt;
  const g = gesamtPruefen(w);
  const neuSet = new Set(vorbereitet.neu);
  const zeilen = g.jeEngagement;
  // violation ferme : un engagement protégé que l'état de référence tenait et que ce plan ne tient plus
  const vorher = new Map(basis.jeEngagement.map((x) => [x.engagementId, x.zustand]));
  const verletzt = zeilen.filter((x) => x.geschuetzt && vorher.get(x.engagementId) !== ZUSTAND.NICHT_MOEGLICH && x.zustand === ZUSTAND.NICHT_MOEGLICH).map((x) => x.engagementId);
  const neuZeilen = zeilen.filter((x) => neuSet.has(x.engagementId));
  const bestandZeilen = zeilen.filter((x) => !neuSet.has(x.engagementId));
  const nachweis = machbarkeitsNachweis(w, g, {});
  const reserve = nachweis.zeilen.reduce((n, z) => n + Object.values(z.reserve).reduce((s, k) => s + k, 0), 0);
  const ref = new Set(liste(basis.zuteilungen).map((z) => `${z.ressourceId}>${z.engagementId}`));
  const aenderungen = g.zuteilungen.filter((z) => !neuSet.has(z.engagementId) && !ref.has(`${z.ressourceId}>${z.engagementId}`)).length;
  const kosten = option ? (option.kosten && Number.isFinite(option.kosten.betrag) ? { betrag: option.kosten.betrag, quelle: option.kosten.quelle || null } : { betrag: null, text: "nicht gemessen" }) : { betrag: 0, quelle: "keine Änderung" };
  const offen = zeilen.filter((x) => x.zustand === ZUSTAND.ZU_BESTAETIGEN).map((x) => ({ engagementId: x.engagementId, domaenen: x.offen, frist: x.segment.von }));
  return {
    name, option: option ? option.id || name : null, hypothese: !!option, g, nachweis, verletzt,
    zulaessig: verletzt.length === 0,
    abdeckung: { minutenBereit: neuZeilen.reduce((n, x) => n + x.minuten.bereit, 0), minutenBedingt: neuZeilen.reduce((n, x) => n + x.minuten.bedingt, 0),
      minutenGefordert: neuZeilen.reduce((n, x) => n + x.minuten.gefordert, 0), nichtMoeglich: neuZeilen.filter((x) => x.zustand === ZUSTAND.NICHT_MOEGLICH).map((x) => x.engagementId),
      // 8.2 « feste Zusagen halten » avant le service nouveau : la couverture de l'existant de la fenêtre, à part
      bestandBereit: bestandZeilen.reduce((n, x) => n + x.minuten.bereit, 0), bestandBedingt: bestandZeilen.reduce((n, x) => n + x.minuten.bedingt, 0),
      bestandGefordert: bestandZeilen.reduce((n, x) => n + x.minuten.gefordert, 0) },
    kosten, reserve, aenderungen, offen,
    restzeit: offen.length ? Math.min(...offen.map((o) => o.frist)) : null,
    traegt: neuZeilen.length > 0 && neuZeilen.every((x) => x.zustand !== ZUSTAND.NICHT_MOEGLICH),
  };
}

/** 7.2 ⑥ : chaque option seule, puis chaque PAIRE d'options (un seul changement ne suffit pas toujours, 6.3 « 2 causes »).
 *  Borne : au-delà de `paareBis` options, seules les options isolées sont essayées (dit dans la trace). */
export function optionenUndPaare(optionen = [], paareBis = STANDARD.paareBis) {
  const einzeln = optionen.map((o, i) => ({ ...o, id: o.id || `Variante ${i + 1}` }));
  if (einzeln.length > paareBis) return einzeln;
  const paare = [];
  for (let i = 0; i < einzeln.length; i++) for (let j = i + 1; j < einzeln.length; j++) {
    const x = einzeln[i], y = einzeln[j];
    const betrag = x.kosten && Number.isFinite(x.kosten.betrag) && y.kosten && Number.isFinite(y.kosten.betrag) ? x.kosten.betrag + y.kosten.betrag : null;
    paare.push({ id: `${x.id} + ${y.id}`,
      plusRessourcen: [...liste(x.plusRessourcen), ...liste(y.plusRessourcen)], plusFahrzeuge: [...liste(x.plusFahrzeuge), ...liste(y.plusFahrzeuge)],
      ohneRessourcen: [...liste(x.ohneRessourcen), ...liste(y.ohneRessourcen)], ohneFahrzeuge: [...liste(x.ohneFahrzeuge), ...liste(y.ohneFahrzeuge)],
      // C2-RELECTURE : les engagements ajoutés / retirés (gesamt.js `variante`) de chaque option restent dans la paire
      plusEngagements: [...liste(x.plusEngagements), ...liste(y.plusEngagements)], ohneEngagements: [...liste(x.ohneEngagements), ...liste(y.ohneEngagements)],
      ...(x.aendern || y.aendern ? { aendern: (w) => { if (x.aendern) x.aendern(w); if (y.aendern) y.aendern(w); } } : {}),
      kosten: betrag == null ? null : { betrag, quelle: [x.kosten.quelle, y.kosten.quelle].filter(Boolean).join(" + ") || null } });
  }
  return [...einzeln, ...paare];
}

/** Comparateur des plans (7.2 ⑧ + RANGFOLGE 8.2) : négatif si `a` passe avant `b`. */
export function planRang(a, b, ziel = STANDARD.ziel) {
  if (a.zulaessig !== b.zulaessig) return a.zulaessig ? -1 : 1;
  if (a.traegt !== b.traegt) return a.traegt ? -1 : 1;
  const kA = a.kosten.betrag == null ? Infinity : a.kosten.betrag, kB = b.kosten.betrag == null ? Infinity : b.kosten.betrag;
  if (ziel === "kosten" && kA !== kB) return kA - kB;
  const fest = (p) => p.abdeckung.bestandBereit * 2 + p.abdeckung.bestandBedingt;
  if (fest(a) !== fest(b)) return fest(b) - fest(a);
  const abd = (p) => p.abdeckung.minutenBereit * 2 + p.abdeckung.minutenBedingt;
  if (abd(a) !== abd(b)) return abd(b) - abd(a);
  if (a.reserve !== b.reserve) return b.reserve - a.reserve;
  if (kA !== kB) return kA - kB;
  const wa = a.aenderungen + a.offen.length, wb = b.aenderungen + b.offen.length;
  if (wa !== wb) return wa - wb;
  return a.name < b.name ? -1 : a.name > b.name ? 1 : 0;
}

/**
 * 7.5 — le degré de certitude d'une réponse : un des cinq cas, son texte (« ce que le produit peut dire »), le niveau
 * affiché (1–3) et ce qui manque pour monter d'un niveau.
 */
export function gewissheit({ antwort, quellenFehlen = [], abgebrochen = false, bester = null, zielExplizit = false, naechstePruefung = null, versionen = null } = {}) {
  let fall;
  if (quellenFehlen.length) fall = FALL.QUELLEN;
  else if (abgebrochen) fall = FALL.ABGEBROCHEN;
  else if (antwort === ANTWORT.UNVEREINBAR) fall = FALL.UNVEREINBAR;
  else if (bester && bester.offen.length === 0 && bester.abdeckung.minutenBedingt === 0 && !bester.hypothese) fall = FALL.BEREIT;
  else fall = FALL.BEDINGT;
  const stufe = STUFE[fall];
  let text, fuerNaechsteStufe = [];
  if (fall === FALL.QUELLEN) {
    text = `Es fehlen ${quellenFehlen.join(", ")}. Kein vollständiges Verdikt.`;
    fuerNaechsteStufe = quellenFehlen.map((q) => `${q.replace(/ nicht gelesen$/, "")} lesen`);
  } else if (fall === FALL.ABGEBROCHEN) {
    text = "Beste Variante, die in der vorgegebenen Rechenzeit gefunden wurde. Andere Möglichkeiten können existieren.";
    fuerNaechsteStufe = ["Suche ohne Grenze wiederholen oder den Umfang verkleinern"];
  } else if (fall === FALL.UNVEREINBAR) {
    text = bester && bester.erklaerung ? bester.erklaerung : "Nachweislich unvereinbar: eine Pflichtbedingung ist mit keiner geprüften Variante erfüllt.";
    fuerNaechsteStufe = [];
  } else if (fall === FALL.BEDINGT) {
    const bed = [...(bester && bester.hypothese ? [`Annahme ${bester.option}`] : []),
      ...(bester ? bester.offen.map((o) => `${o.engagementId}: ${o.domaenen.map((d) => ({ personal: "Personal", fahrzeug: "Fahrzeug", bett: "Unterkunft", material: "Material", projekt: "Projekt" }[d] || d)).join(", ")} bis ${tagVon(o.frist)}`) : [])];
    text = `Möglich, wenn bestätigt ist: ${bed.join("; ") || "die genannten Bedingungen"}. Annahmen verbrauchen keine echte Ressource.`;
    fuerNaechsteStufe = bed.map((b) => `${b} bestätigen`);
  } else {
    // AUDIT-07 (7.5) : « Voici les versions lues et la prochaine échéance de vérification. »
    text = `Eine gemeinsame Lösung ist geprüft. Alle Pflichtbestätigungen liegen vor.${versionen ? ` Gelesene Stände: ${versionen}.` : ""}${naechstePruefung != null ? ` Nächste Prüfung: ${tagVon(naechstePruefung)}.` : ""}`;
  }
  const optimal = zielExplizit && !abgebrochen && fall !== FALL.QUELLEN;
  return { fall, stufe, stufeText: STUFE_TEXT[stufe], text, fuerNaechsteStufe, optimal,
    optimalText: optimal ? "Optimal bezogen auf das angegebene Ziel, unter den geprüften Varianten." : "Nicht als optimal bewiesen." };
}

/**
 * 7.1 + 7.2 — la demande complète.
 * @param {object} a  { geschuetzt: id[], neu: Engagement[], periode: {von,bis}, referenz: welt (gesamtPruefen),
 *                      regeln?: { ruheMinuten?, pflichtQuellen?, grenzeKnoten?, domaenen?: ["fahrzeug","betten","material"] },
 *                      ziel?: "abdeckung"|"kosten", optionen?: [{ id, plusRessourcen?, plusFahrzeuge?, aendern?, kosten? }] }
 */
export function machbarkeitAnfrage(a = {}) {
  const check = anfragePruefen(a);
  if (!check.ok) {
    return { kopie: true, schreibt: false, antwort: ANTWORT.UNVOLLSTAENDIG, fehlt: check.fehlt, plaene: [], schritte: [],
      geltung: null, gewissheit: gewissheit({ antwort: ANTWORT.UNVOLLSTAENDIG, quellenFehlen: check.fehlt.map((t) => `Anfrage: ${t} fehlt`) }) };
  }
  const std = { ...STANDARD, ...(a.regeln && Number.isInteger(a.regeln.fensterMinuten) ? { fensterMinuten: a.regeln.fensterMinuten } : {}) };
  const zielExplizit = a.ziel === "abdeckung" || a.ziel === "kosten";
  const ziel = zielExplizit ? a.ziel : STANDARD.ziel;
  const schritte = [];
  // ① figer
  const stand = fingerabdruck(a.referenz);
  schritte.push({ nr: 1, name: "Ausgangslage festhalten", ergebnis: { fingerabdruck: stand.gesamt, quellen: { ...((a.referenz.personal && a.referenz.personal.quellen) || {}) } } });
  // ② ③ ④
  const v = vorbereiten(a, std);
  schritte.push({ nr: 2, name: "Zeitfenster erweitern", ergebnis: { fenster: v.fenster, nachbarn: v.nachbarn, ausserhalb: v.draussen } });
  schritte.push({ nr: 3, name: "Bedarfe entwickeln", ergebnis: { bedarf: v.bedarf } });
  schritte.push({ nr: 4, name: "Bestand schützen", ergebnis: { geschuetzt: v.geschuetzt } });
  // la référence sans les besoins nouveaux : ce que les engagements déjà servis tiennent aujourd'hui
  const basisWelt = { ...v.welt, engagements: v.welt.engagements.filter((e) => !v.neu.includes(e.engagementId)) };
  const basis = gesamtPruefen(basisWelt);
  const kopf = planBewerten("Plan ohne Änderung", v.welt, null, basis, v);
  const kb = kandidatenBild(kopf.g.personal);
  schritte.push({ nr: 5, name: "Unzulässige Kandidaten ausschließen", ergebnis: { ausgeschlossen: kb.ausgeschlossen, zuBestaetigen: kb.zuBestaetigen } });
  schritte.push({ nr: 6, name: "Knappste Ressourcen zuerst", ergebnis: { reihenfolge: kb.knapp, suche: kopf.g.personal.suche } });
  const angefragt = liste(a.regeln && a.regeln.domaenen).filter((d) => DOMAENE_TEXT[d]);
  schritte.push({ nr: 7, name: "Verbundene Wirkungen rechnen", ergebnis: { domaenen: ["personal", ...["fahrzeug", "betten", "material"].filter((d) => kopf.g[d])], nichtGelesen: angefragt.filter((d) => !kopf.g[d]) } });
  // ⑧ comparer
  const plaene = [kopf, ...optionenUndPaare(liste(a.optionen), std.paareBis).map((o) => planBewerten(o.id || "Variante", v.welt, o, basis, v))];
  const sortiert = [...plaene].sort((x, y) => planRang(x, y, ziel));
  const tragend = sortiert.filter((p) => p.zulaessig && p.traegt);
  const verworfen = plaene.filter((p) => !p.zulaessig).map((p) => ({ name: p.name, verletzt: p.verletzt }));
  schritte.push({ nr: 8, name: "Lösungen vergleichen", ergebnis: { ziel, geprueft: plaene.length, paare: liste(a.optionen).length <= std.paareBis, verworfen, reihenfolge: sortiert.map((p) => p.name) } });
  // ⑨ expliquer
  const bester = tragend[0] || sortiert[0];
  const umstritten = [...new Set(bester.g.personal.verdikte.flatMap((x) => x.gruende.filter((gr) => gr.code === "RESSOURCE_GETEILT").map((gr) => gr.ressourceId)).filter(Boolean))].sort();
  // le plus petit changement connu qui atteint la même couverture que le meilleur plan (existant ET nouveau)
  const gleich = (p) => p.abdeckung.bestandBereit + p.abdeckung.bestandBedingt === bester.abdeckung.bestandBereit + bester.abdeckung.bestandBedingt
    && p.abdeckung.minutenBereit + p.abdeckung.minutenBedingt === bester.abdeckung.minutenBereit + bester.abdeckung.minutenBedingt;
  const kleinste = tragend.filter((p) => p.hypothese && gleich(p)).sort((x, y) => (x.kosten.betrag ?? Infinity) - (y.kosten.betrag ?? Infinity))[0] || null;
  const abgebrochen = plaene.some((p) => p.g.personal.suche && p.g.personal.suche.vollstaendig === false);
  const quellenFehlen = quellenLuecken(kopf.g, angefragt);
  const konflikt = bester.nachweis.zeilen.find((z) => z.konflikt);
  const erklaerung = konflikt
    ? `${konflikt.engagementId}: ${konflikt.konflikt.verschiedeneRessourcen} zulässige Ressource${konflikt.konflikt.verschiedeneRessourcen === 1 ? "" : "n"} für gleichzeitige Posten; ${konflikt.konflikt.alternative.text}`
    : null;
  bester.erklaerung = erklaerung;
  schritte.push({ nr: 9, name: "Erklärung", ergebnis: { umstritten, kleinsteAenderung: kleinste ? { option: kleinste.option, kosten: kleinste.kosten } : null, erklaerung,
    weiterPruefen: quellenFehlen } });
  // 7.1 — la forme de la réponse
  //  source manquante ou recherche interrompue : réponse INCOMPLÈTE (les meilleurs plans trouvés restent rendus, dits tels)
  const antwort = quellenFehlen.length || abgebrochen ? ANTWORT.UNVOLLSTAENDIG : tragend.length ? ANTWORT.PLAENE : ANTWORT.UNVEREINBAR;
  // 7.1 al. 2 — mobilisable localement (chaque besoin seul sur le personnel de référence) ≠ verdict commun de la semaine
  const lokal = v.neu.map((id) => {
    const e = v.welt.engagements.find((x) => x.engagementId === id);
    const r = personalPruefen({ ...v.welt.personal, bedarfe: [personalBedarf(e)] });
    const gem = kopf.g.jeEngagement.find((x) => x.engagementId === id);
    return { engagementId: id, lokal: r.verdikte[0] ? r.verdikte[0].zustand : null, gemeinsam: gem ? gem.zustand : null,
      // AUDIT-07 (LANGUE) : le texte affiche le mot allemand (kern ZUSTAND_TEXT), jamais le code (« nicht_moeglich »)
      text: `Lokal einsetzbar: ${r.verdikte[0] ? ZUSTAND_TEXT[r.verdikte[0].zustand] || r.verdikte[0].zustand : "–"} · mit der ganzen Woche vereinbar: ${gem ? ZUSTAND_TEXT[gem.zustand] || gem.zustand : "–"}` };
  });
  const geltung = {
    periode: { ...a.periode }, fenster: v.fenster, engagements: [...v.bestand, ...v.neu],
    domaenen: schritte[6].ergebnis.domaenen, nichtGeprueft: [...quellenFehlen],
    stand: stand.gesamt, text: `Gültig für ${tagVon(a.periode.von)} bis ${tagVon(a.periode.bis - 1)} (Fenster ±${stundenText(std.fensterMinuten)}), ${v.bestand.length + v.neu.length} Engagements, geprüft: ${schritte[6].ergebnis.domaenen.join(", ")}${quellenFehlen.length ? `; nicht gelesen: ${quellenFehlen.join(", ")}` : ""}.`,
  };
  // 7.5 « les versions lues » : les sources lues de l'état de référence et l'empreinte de l'état figé (étape ①)
  const gelesen = Object.entries((a.referenz.personal && a.referenz.personal.quellen) || {}).filter(([, z]) => z === "gelesen").map(([n]) => n).sort();
  const versionen = `${gelesen.length ? `${gelesen.join(", ")}, ` : ""}Stand ${stand.gesamt}`;
  const g = gewissheit({ antwort, quellenFehlen, abgebrochen, bester: antwort === ANTWORT.UNVEREINBAR ? { ...bester, erklaerung } : bester, zielExplizit, versionen,
    naechstePruefung: bester.g.jeEngagement.length ? Math.min(...bester.g.jeEngagement.map((x) => x.segment.von)) : null });
  const aus = (p) => ({ name: p.name, option: p.option, hypothese: p.hypothese, zulaessig: p.zulaessig, traegt: p.traegt, verletzt: p.verletzt,
    abdeckung: { ...p.abdeckung, text: `Neu: ${stundenText(p.abdeckung.minutenBereit)} bereit, ${stundenText(p.abdeckung.minutenBedingt)} unter Bedingungen von ${stundenText(p.abdeckung.minutenGefordert)} · Bestand: ${stundenText(p.abdeckung.bestandBereit)} bereit, ${stundenText(p.abdeckung.bestandBedingt)} unter Bedingungen von ${stundenText(p.abdeckung.bestandGefordert)}` },
    kosten: p.kosten, reserve: p.reserve, aenderungen: p.aenderungen, offen: p.offen, restzeit: p.restzeit, zuteilungen: p.g.zuteilungen.length, geltung: geltung.text });
  return {
    kopie: true, schreibt: false, antwort, ziel, zielText: ZIEL_TEXT[ziel], zielExplizit,
    plaene: tragend.map(aus), alle: sortiert.map(aus), verworfen,
    unvereinbar: antwort === ANTWORT.UNVEREINBAR ? { erklaerung, umstritten } : null,
    lokal, geltung, schritte, gewissheit: g,
  };
}

/** Le nombre d'heures demandées par les besoins nouveaux (aide de lecture, 6.3) ; jamais 0 inventé. */
export function bedarfStunden(neu = []) {
  const m = liste(neu).filter((e) => e && e.segment).reduce((n, e) => n + gefordert(e), 0);
  return m > 0 ? stundenText(m) : "nicht gemessen";
}
