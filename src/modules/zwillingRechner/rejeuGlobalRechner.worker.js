// ============================================================
//  ZWILLING · LE REJEU GLOBAL HORS DU FIL PRINCIPAL (M10-A2, 04.12 ; lot G1-bis, clé zwilling:rejeu_global_1204).
//  Un seul travail : recevoir le verlauf lu (par morceaux — rejeuGlobalRechner.js), puis rejouer TOUT le réseau avec une Änderung
//  (rejeuGlobalSchritte, le MÊME calcul que sur le fil : src/modules/tagesbericht/rejeuGlobalKern.js) et rendre le résultat. Le
//  verlauf reste ici tant que la carte vit : la mémoire de « avant » (WeakMap du calcul) est celle de CE Worker — un deuxième
//  « Simulieren » ne rejoue que « après ». Aucun réseau, aucun stockage, aucune minuterie ; tué à « Abbrechen », quand le verlauf
//  change ou quand la carte disparaît.
// ============================================================
import { rejeuGlobalSchritte } from "../tagesbericht/rejeuGlobalKern.js";

let bau = null;       // le verlauf en cours de réception : { kopf, felder: Map(feld → lignes) }
let verlauf = null;   // le verlauf complet (le même objet d'un calcul à l'autre : la mémoire de « avant » y tient)
const jetzt = () => performance.now();
const ich = self;   // la portée de CE Worker, prise à la naissance

ich.onmessage = (e) => {
  const m = e.data || {};
  if (m.typ === "kopf") { bau = { kopf: m.kopf, felder: new Map() }; verlauf = null; return; }
  if (m.typ === "teil" && bau) { const l = bau.felder.get(m.feld) || []; for (const z of m.zeilen) l.push(z); bau.felder.set(m.feld, l); return; }
  if (m.typ === "fertig" && bau) {   // les champs dans l'ordre d'origine (m.reihe), les listes recollées
    const v = {};
    for (const k of m.reihe) v[k] = bau.felder.has(k) ? bau.felder.get(k) : bau.kopf[k];
    verlauf = v; bau = null; return;
  }
  if (m.typ !== "rechnen") return;
  let antwort;
  try {
    if (!verlauf) throw new Error("verlauf");
    const gen = rejeuGlobalSchritte(verlauf, m.a, { takt: m.takt });
    let fertig = 0; let zuletzt = jetzt();
    let x = gen.next();
    while (!x.done) {
      if (typeof x.value === "number" && x.value > 0) fertig += x.value;
      if (jetzt() - zuletzt >= 40) { zuletzt = jetzt(); ich.postMessage({ typ: "fortschritt", id: m.id, fertig }); }
      x = gen.next();
    }
    antwort = { typ: "ergebnis", id: m.id, ok: true, wert: x.value };
  } catch {
    antwort = { typ: "ergebnis", id: m.id, ok: false };
  }
  ich.postMessage(antwort);
};
