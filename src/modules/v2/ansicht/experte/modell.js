// ============================================================
//  V2 · ANSICHT · experte/modell.js (compte 3, K-EXPERTE, 19.12.2026) — « MODE EXPERT » D'UN VERDICT RÉEL (concept §10.7 l. 822 :
//  « Donner les versions, les règles appliquées, les délais de lecture et les objets ayant servi au calcul » ; étude-1 E1-400).
//  Reçoit le résultat de `anschluss/echt.js lauf` (DÉJÀ calculé par l'hôte, EchtAnsicht.jsx, lecteur inscrit de LAUF_LESER) et
//  l'id d'un engagement ; ne recalcule rien, n'écrit rien. Quatre parties, en mots :
//   · Fassungen : la semaine lue, et pour chaque source dont le verdict dépend : « gelesen · Fassung vom TT.MM.JJJJ hh:mm » ou
//     « nicht gelesen » (l'empreinte technique de la version n'est JAMAIS montrée) ;
//   · Lesezeiten : l'âge de chaque lecture (« vor 12 Min. ») ; sans heure : « Lesezeit nicht erfasst » ; la durée de validité
//     n'étant pas décidée (DECISIONS D4) : « Gültigkeitsdauer nicht festgelegt » ;
//   · Regeln : celles que le calcul a réellement appliquées (repos lu dans `a.eingabe.regeln`, couverture du plan, équipe
//     indivisible, source des fonctions, absences « nur ob, nie warum ») ;
//   · Gerechnet mit : des NOMBRES (postes et fonctions de la Schicht, personnes lues, personnes inscrites sur la Schicht,
//     domaines vérifiés / non vérifiés) — aucun nom, aucun id, aucun montant, aucun motif.
//  Les sources passent par quellenZeit.js (droits du lecteur : une source « nicht erlaubt » n'a ni heure ni détail).
//  PUR : aucune horloge (`jetzt` passé), aucun import hors de la V2.
// ============================================================
import { quellenZeit } from "../../anschluss/quellenZeit.js";
import { berlinTeile, stundenText } from "../../kern/zeit.js";

const liste = (v) => (Array.isArray(v) ? v : []);
const zwei = (n) => String(n).padStart(2, "0");
/** minute (epoch) → « TT.MM.JJJJ hh:mm » (Berlin). */
export function zeitText(min) {
  if (!Number.isInteger(min)) return "";
  const b = berlinTeile(min); const [y, m, d] = b.tag.split("-");
  return `${d}.${m}.${y} ${zwei(b.stunde)}:${zwei(b.minute)}`;
}
const tagText = (iso) => { const [y, m, d] = String(iso || "").split("-"); return y && m && d ? `${d}.${m}.${y}` : ""; };
/** « vor 12 Min. » / « vor 3 Std. » / « vor 2 Tagen » ; négatif ou inconnu : "". */
export function alterText(min) {
  if (!Number.isFinite(min) || min < 0) return "";
  if (min < 60) return `vor ${Math.round(min)} Min.`;
  if (min < 48 * 60) return `vor ${stundenText(Math.round(min))}`;
  return `vor ${Math.floor(min / 1440)} Tagen`;
}

/** Les sources dont dépend chaque domaine du verdict. */
export const QUELLEN_JE_DOMAENE = Object.freeze({
  personal: ["Wochenplan", "Stammdaten", "Qualifikationen", "Abwesenheiten", "Verfügbarkeit", "Mitarbeiter-Dokumente", "Schulungen"],
  fahrzeug: ["Fahrzeuge", "Fahrzeug-Zuordnungen", "Führerscheine"],
  bett: ["Unterkünfte"],
  material: ["Material", "Material-Bewegungen"],
});
const DOMAENE_WORT = Object.freeze({ personal: "Personal", fahrzeug: "Fahrzeug", bett: "Unterkunft", material: "Material" });

/**
 * @param l             résultat de `lauf` (lecture seule)
 * @param engagementId  la Schicht ouverte
 * @param o             { zeiten: appStandZeiten(), jetzt: minute (Berlin, epoch), L: lecteur sicht.js, funktion: code → « 100 SI » }
 * @returns { gelesen, titel, teile: [{ titel, zeilen: [string] }] } ; non lu → { gelesen:false, text:"nicht gelesen" }
 */
export function expertenSicht(l, engagementId, { zeiten = {}, jetzt = null, L = null, funktion = (c) => String(c || "") } = {}) {
  if (!l || !l.gelesen || !l.a || !l.a.eingabe) return { gelesen: false, text: "Wie gerechnet: nicht gelesen" };
  const e = l.a.eingabe;
  const bedarf = liste(e.bedarfe).find((b) => b && b.engagementId === engagementId);
  if (!bedarf) return { gelesen: false, text: "Wie gerechnet: nicht gelesen" };
  const p = (l.pruef && l.pruef[engagementId]) || {};
  const domaenen = Object.keys(QUELLEN_JE_DOMAENE).filter((d) => d === "personal" || p[d]);
  const brauche = new Set(domaenen.flatMap((d) => QUELLEN_JE_DOMAENE[d]));
  const qz = quellenZeit(l.a, { zeiten, L, jetzt: Number.isInteger(jetzt) ? jetzt : null });
  const zeilenQ = qz.zeilen.filter((z) => brauche.has(z.quelle));
  const fassungen = [`Woche ${tagText(l.von)} – ${tagText(l.bis)}`,
    ...zeilenQ.map((z) => (z.zustand === "nicht erlaubt" ? `${z.quelle}: nicht erlaubt` : z.zustand === "gelesen" || z.zustand === "teilweise" || z.zustand === "veraltet"
      ? `${z.quelle}: ${z.zustand}${Number.isInteger(z.um) ? ` · Fassung vom ${zeitText(z.um)}` : " · Lesezeit nicht erfasst"}` : `${z.quelle}: nicht gelesen`))];
  const lesezeiten = zeilenQ.filter((z) => z.zustand !== "nicht erlaubt" && z.zustand !== "nicht gelesen").map((z) => {
    const alt = Number.isInteger(z.um) && Number.isInteger(jetzt) ? alterText(jetzt - z.um) : "";
    return `${z.quelle}: ${alt ? `gelesen ${alt}` : "Lesezeit nicht erfasst"}`;
  });
  if (qz.gueltigkeit) lesezeiten.push("Gültigkeitsdauer nicht festgelegt: „veraltet“ wird nicht beurteilt.");
  const q = l.a.quellen || {};
  const ruhe = e.regeln && Number.isFinite(e.regeln.ruheMinuten) ? e.regeln.ruheMinuten : null;
  const regeln = [
    ruhe != null ? `Ruhezeit zwischen zwei Schichten derselben Person: ${stundenText(ruhe)}` : "Ruhezeit: nicht gelesen",
    bedarf.teilbar === true ? "Jeder Posten zählt für sich (teilbar)." : "Ein Team gilt als unteilbar: fehlt eine Pflichtfunktion, arbeitet das ganze Team nicht.",
    q.Qualifikationen === "gelesen" ? "Funktionen: aus den Qualifikationen" : "Funktionen: aus dem Plan (Qualifikationen nicht gelesen)",
    q.Abwesenheiten === "gelesen" ? "Abwesenheiten: nur ob jemand abwesend ist, nie warum" : "Abwesenheiten: nicht gelesen",
    "Bereits geplante Posten bleiben bei ihrer Person, solange sie zulässig ist.",
  ];
  const posten = liste(bedarf.posten).filter((x) => x && Number(x.anzahl) > 0);
  const nPosten = posten.reduce((s, x) => s + Math.trunc(Number(x.anzahl)), 0);
  const personen = liste(e.ressourcen).filter((r) => r && r.typ === "person").length;
  const hier = new Set(liste(e.zuteilungen).filter((z) => z && z.engagementId === engagementId).map((z) => z.ressourceId)).size;
  const geprueft = domaenen.filter((d) => d === "personal" || (p[d] && p[d].geprueft)).map((d) => DOMAENE_WORT[d]);
  const ungeprueft = domaenen.filter((d) => d !== "personal" && !(p[d] && p[d].geprueft)).map((d) => DOMAENE_WORT[d]);
  const objekte = [
    `Posten der Schicht: ${nPosten} (${posten.map((x) => `${Math.trunc(Number(x.anzahl))} × ${funktion(x.funktion)}`).join(", ")})`,
    `Personen gelesen: ${personen} · auf dieser Schicht eingeplant: ${hier}`,
    `Geprüft: ${geprueft.join(", ") || "—"}${ungeprueft.length ? ` · nicht geprüft: ${ungeprueft.join(", ")}` : ""}`,
  ];
  return { gelesen: true, titel: "Wie gerechnet", teile: [
    { titel: "Fassungen", zeilen: fassungen }, { titel: "Lesezeiten", zeilen: lesezeiten },
    { titel: "Regeln", zeilen: regeln }, { titel: "Gerechnet mit", zeilen: objekte },
  ] };
}
