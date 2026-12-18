// ============================================================
//  PUPITRE · PROBE (clé planspiel:pupitre_probe_1218, AUS ; fenêtre P, lot P-A de l'audit docs/plan-1217/audit/AUDIT-09-10.md,
//  concept 10.6 « une modification préparée affiche la règle actuelle, la modification, les données utilisées pour le rejeu,
//  les conséquences attendues et les limites de l'exercice »).
//  Avant qu'un niveau d'Ablauf, de Bereich, de Kette ou un Stopp ne soit posé au Steuerpult : ce qui changerait, calculé
//  SEULEMENT à partir de ce que le pupitre a déjà lu (pupitreLesen : stufe, quelle, deckel, wirksam par Ablauf et par pas ; les
//  ordres du Zwilling par statut) et des textes existants (laeuftText, STUFE_NAME). AUCUN NOUVEAU MOTEUR, aucun chiffre inventé :
//  pour ces Abläufe il n'existe pas encore de verlauf de quatre semaines — c'est écrit en toutes lettres (PROBE_GRENZE).
//  Le rejeu V1 (tagesbericht/rejeuReglage.js) rejoue les Abläufe du Tagesbericht ; le Netz-Motor du pupitre passe déjà par lui.
//  Règles serveur reprises telles quelles (pas recalculées) : le Stopp met tout le Bereich à 0 sans toucher aux réglages ; une
//  Kette ne touche ni les Abläufe réglés « eigen » ni la paie ; chaque pas reste borné par son code (deckel).
//  PUR : ni React, ni réseau, ni horloge.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { STUFE_NAME, laeuftText } from "../../lesen/pupitre.js";
import { KETTEN } from "../../../../lib/vernetzung/ketten.gen.js";

export const PROBE_SCHALTER = "planspiel:pupitre_probe_1218";
/** La clé, lue comme toutes les autres (read_from). */
export function probeAn(an = schalterAn) {
  try { return an(PROBE_SCHALTER) === true; } catch { return false; }
}

export const PROBE_GRENZE = "Kein Nachspielen: für diese Abläufe gibt es noch keinen Verlauf der letzten vier Wochen.";
export const PROBE_TEXT = Object.freeze({
  titel: "Probe vor dem Übernehmen",
  regel: "Jetzt",
  aenderung: "Änderung",
  daten: "Gerechnet mit",
  folgen: "Was sich ändert",
  grenzen: "Grenzen",
  nichts: "An dem, was die Abläufe tun, ändert sich nichts.",
  auftraege: "Offene Aufträge bleiben in ihrem Status; die neue Stufe gilt für neue Aufträge.",
  deckel: "Jeder Schritt bleibt höchstens bei dem, was sein Code erlaubt.",
  eigen: "Einzeln eingestellte Abläufe und Lohn bleiben, wie sie sind.",
  stopp_offen: "Aufträge, die noch auf Ja oder auf das Ende der Einspruchsfrist warten, werden nicht ausgeführt, solange der Stopp gilt.",
  start: "Der Bereich läuft wieder genau so, wie er vor dem Stopp eingestellt war.",
});

const name = (n) => (Number.isInteger(n) ? `${n} · ${STUFE_NAME[n] || ""}`.trim() : "nicht gemessen");
const alleAblaeufe = (pult) => ((pult && pult.domaenen) || []).flatMap((d) => d.ablaeufe || []);
const OFFEN = ["vorschlag", "wartet_ja", "einspruch_frist", "faellig"];
const offenZahl = (a) => (a && a.auftraege ? OFFEN.reduce((n, s) => n + (Number.isInteger(a.auftraege[s]) ? a.auftraege[s] : 0), 0) : null);

/** Le plafond venu d'une ligne Netz quand il a coupé la Stufe (wirksam < stufe) ; sinon aucun (5). */
const kappe = (a) => (Number.isInteger(a.wirksam) && Number.isInteger(a.stufe) && a.wirksam < a.stufe ? a.wirksam : 5);

/** F49-1 (C, 19.12) — la nouvelle Stufe posée comme LIGNE PROPRE de l'Ablauf (« eigen » ou « kette »), lue comme le lecteur
 *  unique la lira (lib/vernetzung/stufe.js, étape 3 « l’Ablauf ») : une ligne propre remplace la ligne Netz de l'Ablauf, donc
 *  son plafond ne s'applique plus (le pupitre ne lit ni Katalogzeile ni paie : il ne reste aucun autre plafond d'Ablauf).
 *  Les lignes propres ne sont lues que sous la clé des chaînes (vernetzung:kette_1217) : sans elle, rien ne change.
 *  Avant : la Probe gardait le plafond Netz et annonçait « rien ne change » alors que l'Ablauf passait de 2 à 3. */
const eigeneStufe = (a, neuStufe, s) => (s && s.kette ? neuStufe : Number.isInteger(a.wirksam) ? a.wirksam : null);

/** Un Ablauf, ses pas, avant / après une nouvelle Stufe. `eigeneZeile` : la Stufe devient la ligne propre de l'Ablauf. */
function zeile(a, neuStufe, s, { gestoppt = false, eigeneZeile = false } = {}) {
  const alt = Number.isInteger(a.wirksam) ? a.wirksam : null;
  const neu = gestoppt ? 0 : !Number.isInteger(neuStufe) ? alt : eigeneZeile ? eigeneStufe(a, neuStufe, s) : Math.min(neuStufe, kappe(a));
  const schritte = (a.schritte || []).filter((x) => !x.ohneGeste).map((x) => {
    const v = alt == null ? null : Math.min(alt, x.deckel), n = neu == null ? null : Math.min(neu, x.deckel);
    return { id: x.id, text: x.text, vorher: v, nachher: n, gedeckelt: neu != null && neu > x.deckel, deckel: x.deckel };
  }).filter((x) => x.vorher !== x.nachher);
  // ce que l'Ablauf FAIT : la Stufe bornée par le plus haut de ses pas (comme laeuftText) — un changement sans effet n'est pas compté
  const wirkt = (n) => (n == null ? null : Math.min(n, Number.isInteger(a.deckel) ? a.deckel : 5));
  return {
    id: a.id, titel: a.titel, domaene: a.domaene, vorher: wirkt(alt), nachher: wirkt(neu),
    vorherText: a.laeuft || laeuftText(a, s), nachherText: gestoppt ? "Gestoppt: der Zwilling startet und erledigt nichts" : laeuftText({ ...a, wirksam: neu }, s),
    schritte, offen: offenZahl(a),
  };
}

function bild({ pult, regel, aenderung, zeilen, extra = [] }) {
  const gelesen = (pult && pult.gelesen) || {};
  const geaendert = zeilen.filter((z) => z.vorher !== z.nachher || z.schritte.length);
  const offen = geaendert.reduce((n, z) => (z.offen == null ? n : n + z.offen), 0);
  return {
    titel: PROBE_TEXT.titel, regel, aenderung,
    daten: [
      `Stufen je Ablauf: ${gelesen.stufen ? "gelesen" : "nicht gelesen"}`,
      `Selbstständigkeit der Bereiche: ${gelesen.autopilot ? "gelesen" : "nicht gelesen"}`,
      `Aufträge des Zwillings: ${gelesen.auftraege ? "gelesen" : "nicht gelesen"}`,
      `Netz-Steuerung: ${gelesen.netz ? "gelesen" : "nicht gelesen"}`,
    ],
    zeilen: geaendert, unveraendert: zeilen.length - geaendert.length,
    offen: geaendert.some((z) => z.offen != null) ? offen : null,
    grenzen: [PROBE_GRENZE, ...extra],
    schreibt: false,
  };
}

/** Un Ablauf (plan de regeln.einzelPlan). */
export function probeAblauf(pult, plan) {
  const p = plan && plan.ablaeufe && plan.ablaeufe[0];
  const a = p && alleAblaeufe(pult).find((x) => x.id === p.id);
  if (!a) return null;
  const s = pult.schluessel;
  return bild({ pult, regel: `${a.titel}: ${a.grund || name(a.stufe)} · ${a.laeuft}`, aenderung: `${a.titel}: Stufe ${name(p.nach)} (eigene Einstellung)`,
    zeilen: [zeile(a, p.nach, s, { eigeneZeile: true })], extra: [PROBE_TEXT.deckel, PROBE_TEXT.auftraege] });
}

/** Un Bereich (plan de regeln.bereichPlan) : seuls les Abläufe qui tiennent leur Stufe du Bereich ou du défaut suivent. */
export function probeBereich(pult, plan) {
  const b = plan && plan.bereiche && plan.bereiche[0];
  const g = b && ((pult && pult.domaenen) || []).find((d) => d.id === b.domaene);
  if (!g) return null;
  const s = pult.schluessel;
  const zeilen = g.ablaeufe.filter((a) => !a.paie).map((a) => zeile(a, a.quelle === "domaene" || a.quelle === "standard" ? b.nach : null, s));
  return bild({ pult, regel: `${g.name}: Selbstständigkeit ${name(b.von)}`, aenderung: `${g.name}: Selbstständigkeit ${name(b.nach)}`, zeilen,
    extra: ["Abläufe mit eigener Stufe, aus einer Kette oder aus der Netz-Steuerung behalten diese.", PROBE_TEXT.deckel, PROBE_TEXT.auftraege] });
}

/** Une ou plusieurs Ketten (plan de motor.kettePlan / kettenMaximumPlan). */
export function probeKetten(pult, plan, ketten = KETTEN) {
  if (!plan || !Array.isArray(plan.ketten) || !plan.ketten.length) return null;
  const s = pult && pult.schluessel;
  const nach = new Map();
  for (const k of plan.ketten) for (const gl of ketten[k.id] || []) if (!gl.paie) nach.set(gl.id, k.nach);
  const zeilen = alleAblaeufe(pult).filter((a) => nach.has(a.id) && !a.paie).map((a) => zeile(a, a.eigen && a.eigen.quelle === "eigen" ? null : nach.get(a.id), s, { eigeneZeile: true }));
  const titel = plan.ketten.length === 1 ? plan.ketten[0].titel : `${plan.ketten.length} Ketten`;
  const von = (n) => (Number.isInteger(n) ? `Stufe ${name(n)}` : "Stufen gemischt oder nicht gesetzt");
  return bild({ pult, regel: plan.ketten.length === 1 ? `${titel}: ${von(plan.ketten[0].von)}` : `${titel}: Stufen wie gelesen`,
    aenderung: plan.ketten.length === 1 ? `${titel}: Stufe ${name(plan.ketten[0].nach)}` : `${titel}: je Stufe ${name(plan.ketten[0].nach)}`, zeilen,
    extra: [PROBE_TEXT.eigen, PROBE_TEXT.deckel, PROBE_TEXT.auftraege] });
}

/** Un Stopp ou un redémarrage de Bereich. `art` : « stopp » | « start ». */
export function probeStopp(pult, bereich, art = "stopp") {
  const g = ((pult && pult.domaenen) || []).find((d) => d.id === bereich);
  if (!g) return null;
  const s = pult.schluessel;
  if (art === "start") {
    return bild({ pult, regel: `${g.name}: gestoppt`, aenderung: `${g.name}: wieder starten`, zeilen: [],
      extra: [PROBE_TEXT.start, "Was der Bereich danach tut, zeigt der Steuerpult nach dem Neustart: die Einstellungen von vorher werden wieder gelesen."] });
  }
  const zeilen = g.ablaeufe.filter((a) => !a.paie).map((a) => zeile(a, null, s, { gestoppt: true }));
  return bild({ pult, regel: `${g.name}: läuft`, aenderung: `${g.name}: Stopp (alles auf Stufe 0)`, zeilen, extra: [PROBE_TEXT.stopp_offen, "Die Einstellungen bleiben gespeichert."] });
}
