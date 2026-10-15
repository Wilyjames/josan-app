// ---------------------------------------------------------------------------
//  15.10.2026 · D1 — LE CLASSEMENT DU DOMAINE SCHICHT, RE-JOUABLE.
//
//  Les 37 cellules FAIL de `zeitbefund`, `durchfuehrung` et `bestaetigung`,
//  réattribuées à D1 par la coordination (le domaine Schicht est à ce lot).
//  37 gestes, 16 portes.
//
//  COMME POUR LE PAQUET 2 : ce fichier NE JUGE PAS, il RANGE, et il refuse de
//  deviner — une seule cellule non rangée et il SORT 1. Le classement est une
//  PRÉSOMPTION ; le verdict vient du banc, après, porte par porte.
//
//  LES TROIS QUESTIONS, posées AVANT de lire une garde (la troisième est de
//  D2, la première de M4 via la coordination, la seconde est la mienne) :
//    ① la garde a-t-elle été ATTEINTE ? Une porte POSITIONNELLE appelée en
//       mode OBJET reçoit l'enveloppe entière dans son premier paramètre, et
//       aucune lecture de garde ne le dira.
//    ② surveille-t-elle ce que le SUCCÈS déplace ? (`belegErgaenzen` : la
//       garde lisait un statut que le succès ne bougeait pas.)
//    ③ le contrôle était-il seulement JOUÉ ? Un PASS né de « rien n'a été
//       mesuré » qui devient FAIL n'est pas une régression.
//
//  ET UNE QUATRIÈME, QUE CE BLOC M'A APPRISE : **la `mesure` du contrôle et le
//  texte du `grund` peuvent se CONTREDIRE.** Huit cellules du relevé entier
//  (4 portes, dont TROIS à moi) portent `abweichung: []` — rien n'a dévié —
//  sous un `grund` qui raconte un monde qui change. C'est la mesure qui fait
//  foi. Pour quatre d'entre elles la cause est nommée : le `grund` compte la
//  boîte d'avis en ABSOLU (« 1106 → 1107 avis ») sur une boîte qui porte la
//  GRAINE DE DÉMO. 28 des 71 cellules DOUBLE CLICK / IDEMPOTENCE du relevé
//  citent un compte d'avis sous cette forme absolue.
//
//  Usage :  node scripts/v10/lauf4/schicht-klassen.mjs
// ---------------------------------------------------------------------------
import fs from "node:fs";

const RELEVE = new URL(
  "../../../docs/AUTOPILOT/VT2609/LAUF-4/FAIL-BANC-K12-POUR-M4.json",
  import.meta.url,
);

export const SCHICHT = [
  "src/modules/zeitbefund/repository.js",
  "src/modules/durchfuehrung/repository.js",
  "src/modules/durchfuehrung/kontrolle.js",
  "src/modules/bestaetigung/repository.js",
];

export const CLASSES = {
  A: "présumé DÉFAUT de l'app",
  N: "NICHT_SPIELBAR — la porte n'a jamais été interrogée",
  D: "la garde marche, ou DÉCISION : la colonne du registre est périmée",
  E: "7e espèce — libellé composé contre un champ simple",
  F: "la cellule SE CONTREDIT : abweichung vide sous un grund qui raconte",
};

export const TABLE = {
  // ── A — présumés DÉFAUTS (abweichung RÉELLE, ou silence mesuré) ──────────
  "zeitbefundRepository.abrechnungNachtragen|DOUBLE CLICK": ["A", "abweichung: <meldungen> + state:zeitbefunde — déviation réelle"],
  "zeitbefundRepository.abrechnungNachtragen|IDEMPOTENCE": ["A", "idem — le rejeu déplace deux magasins"],
  "zeitbefundRepository.abwesenheitEintragen|DOUBLE CLICK": ["A", "abweichung: state:antraege — déviation réelle"],
  "zeitbefundRepository.abwesenheitEintragen|IDEMPOTENCE": ["A", "idem"],
  "durchfuehrungRepository.setzen|AUDIT": ["A", "aucune entrée au journal — et l'appel porte un objet RÉEL"],
  "durchfuehrungRepository.setzen|NOTIFICATION": ["A", "aucun avis n'est parti, appel avec objet réel"],
  "durchfuehrungRepository.alleDurchgefuehrt|NOTIFICATION": ["A", "aucun avis n'est parti"],
  // ── N — jamais interrogée (M4 a déjà tranché « les sept lignes du mois
  //        clos » et `zeileEntfernt` ; je vérifie, je ne re-dérive pas) ─────
  "durchfuehrungRepository.alleDurchgefuehrt|CLOSED MONTH": ["N", "« l'écriture datée de 2026-12 passe », objet null"],
  "zeitbefundRepository.abrechnungNachtragen|CLOSED MONTH": ["N", "tranché par M4 : la porte n'a pas été interrogée"],
  "zeitbefundRepository.kastenNachPlan|CLOSED MONTH": ["N", "« l'écriture datée de 2026-12 passe », objet null"],
  "zeitbefundRepository.kastenNachPlanZuruecknehmen|CLOSED MONTH": ["N", "idem"],
  "bestaetigungRepository.zeileEntfernt|MISSING REASON": ["N", "porte POSITIONNELLE appelée en mode objet — tranché par M4/K12"],
  // ── D — la garde marche, la colonne du registre est périmée ──────────────
  "durchfuehrungRepository.setzen|CLOSED MONTH": ["D", "M2 affirmé, mais la porte a sa garde et refuse"],
  "kontrolleRepository.setzen|CLOSED MONTH": ["D", "M2 affirmé, mais la porte a sa garde et refuse"],
  "zeitbefundRepository.durchfuehrungSetzen|CLOSED MONTH": ["D", "M2 affirmé, mais la porte a sa garde et refuse"],
  "durchfuehrungRepository.setzen|MISSING REASON": ["D", "Grund ist Pflicht — die Schicht… garde de motif réelle"],
  "zeitbefundRepository.abrechnungNachtragen|MISSING REASON": ["D", "Ein Nachtrag braucht einen Grund"],
  "zeitbefundRepository.abrechnungSetzen|MISSING REASON": ["D", "Text ist Pflicht — die Kategorie…"],
  "zeitbefundRepository.istSetzen|MISSING REASON": ["D", "Ist-Zeiten gehören zu einer…"],
  "zeitbefundRepository.korrigieren|MISSING REASON": ["D", "Text ist Pflicht — die Kategorie…"],
  "zeitbefundRepository.qualifizieren|MISSING REASON": ["D", "Grund ist Pflicht — eine Abweichung…"],
  "zeitbefundRepository.durchfuehrungSetzen|NOTIFICATION": ["D", "N0 affirmé, mais 1 avis partent : c'est la COLONNE qui est périmée"],
  // ── E — 7e espèce : « aucune entrée au nom de « VT2609 X · Nom » (vus : Nom) »
  "durchfuehrungRepository.alleDurchgefuehrt|AUDIT": ["E", "libellé composé contre le champ akteur"],
  "kontrolleRepository.setzen|AUDIT": ["E", "libellé composé contre le champ akteur"],
  "zeitbefundRepository.abwesenheitEintragen|AUDIT": ["E", "libellé composé contre le champ akteur"],
  "zeitbefundRepository.durchfuehrungSetzen|AUDIT": ["E", "libellé composé contre le champ akteur"],
  "zeitbefundRepository.kastenNachPlan|AUDIT": ["E", "libellé composé contre le champ akteur"],
  "zeitbefundRepository.kastenNachPlanZuruecknehmen|AUDIT": ["E", "libellé composé contre le champ akteur"],
  "zeitbefundRepository.korrigieren|AUDIT": ["E", "libellé composé contre le champ akteur"],
  "zeitbefundRepository.qualifizieren|AUDIT": ["E", "libellé composé contre le champ akteur"],
  "zeitbefundRepository.qualifizierungZuruecknehmen|AUDIT": ["E", "libellé composé contre le champ akteur"],
  // ── F — la cellule se contredit : abweichung VIDE ────────────────────────
  "bestaetigungRepository.antwort|DOUBLE CLICK": ["F", "abweichung: [] et le grund compte 1106 → 1107 avis en ABSOLU"],
  "bestaetigungRepository.antwort|IDEMPOTENCE": ["F", "abweichung: [] — rien n'a dévié"],
  "rueckRepository.erfassen|DOUBLE CLICK": ["F", "abweichung: [] sous un grund qui cite state:warueck"],
  "rueckRepository.erfassen|IDEMPOTENCE": ["F", "abweichung: [] — rien n'a dévié"],
  "zeitbefundRepository.korrigieren|DOUBLE CLICK": ["F", "le 2e appel REFUSE et abweichung: [] — la porte est idempotente"],
  "zeitbefundRepository.korrigieren|IDEMPOTENCE": ["F", "refus « Für dieses Jahr ist kein Verfall gebucht » et abweichung: []"],
};

const cle = (z) => `${z.porte}|${z.kontrolle}`;

export function cellules() {
  const j = JSON.parse(fs.readFileSync(RELEVE, "utf8"));
  return j.zeilen.filter(
    (z) => !z.lotEmpfohlen && SCHICHT.includes(z.quelle.replace(/:\d+$/, "")),
  );
}

export function classer(liste = cellules()) {
  const par = {};
  const nonClasses = [];
  for (const z of liste) {
    const t = TABLE[cle(z)];
    if (!t) { nonClasses.push(cle(z)); continue; }
    (par[t[0]] ||= { gestes: 0, portes: new Set() });
    par[t[0]].gestes += 1;
    par[t[0]].portes.add(z.porte);
  }
  return { par, nonClasses };
}

const liste = cellules();
const { par, nonClasses } = classer(liste);
for (const c of Object.keys(CLASSES))
  if (par[c])
    console.log(`${c} · ${CLASSES[c]} — ${par[c].gestes} gestes · ${par[c].portes.size} portes`);
console.log(
  `TOTAL ${liste.length} gestes · ${new Set(liste.map((z) => z.porte)).size} portes` +
    ` · NON CLASSÉS ${nonClasses.length}`,
);
if (nonClasses.length) {
  console.error("NON CLASSÉS : " + nonClasses.join(" ; "));
  process.exitCode = 1;
}
