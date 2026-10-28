// ============================================================
//  EXT-26 · 28.10.2026 — HOTFIX 3.5.4.1 « DUPLIZIEREN » · LA SEMAINE
//  EST-ELLE ENCORE CELLE QUE L'ÉCRAN MONTRE ?
//
//  `dupB` (App.jsx) décide « daneben » / « ans Ende » sur la semaine de
//  l'écran, puis décale les magasins à clé de position (state:ln,
//  durchfuehrung, fotos, contrôles, chat, conf2 …) relativement à CETTE
//  semaine. Si un autre poste a inséré, supprimé ou déplacé un Kasten
//  entre-temps, l'écran est périmé : le décalage tomberait à côté et un LN
//  pendrait au Kasten voisin (Koordinator #20 6477538263, cas ③).
//
//  La règle : la suite des Kästen (leurs identités `sid`) de l'écran doit
//  être celle du magasin, AVANT la question et APRÈS la réponse. Sinon la
//  duplication n'a pas lieu et la personne le lit — jamais un geste
//  silencieusement autre. Une semaine que le magasin ne porte pas encore
//  (`null`) n'a rien à contredire. Une lecture tombée : on ne sait pas →
//  pas de duplication (le doute ne déplace rien).
// ============================================================
import { planungRepository, planGeschriebenAbonnieren } from "../data/repositories/planung.js";

export const DUPLIZIEREN_VERALTET = "Die Woche wurde inzwischen geändert (anderes Gerät oder noch nicht gespeichert) — bitte kurz warten bzw. neu laden und erneut duplizieren. Es wurde nichts dupliziert.";

/** L'identité de chaque Kasten : ses `sid` de jour (F1), à défaut ses titres. */
export function kastenKennungen(week) {
  return ((week && week.blocks) || []).map((b) => {
    const sids = ((b && b.days) || []).map((d) => (d && d.sid) || "").join(",");
    return sids.replace(/,/g, "") ? sids : "t:" + JSON.stringify((b && b.titles) || []);
  });
}

// EXT-26 · 3.5.5 (OFFEN-Liste, fausse alerte) — l'écran porte un geste du
// MÊME poste pas encore écrit (file à 400 ms) : le magasin est « en retard »,
// pas « autre ». Avant de refuser, on attend UNE écriture de cette semaine
// (au plus `warten` ms) et on relit une fois. Un autre poste reste refusé :
// après l'écriture, son Kasten est au magasin et pas à l'écran.
export async function wocheNochFrisch(week, {
  lesen = (tag) => planungRepository.readWeek(tag, { basis: false }),
  abonnieren = planGeschriebenAbonnieren,
  warten = 2000,
} = {}) {
  if (!week || !week.tag) return true;
  const gleich = async () => {
    let server;
    try { server = await lesen(week.tag); } catch { return false; }
    if (!server) return true;
    return JSON.stringify(kastenKennungen(server)) === JSON.stringify(kastenKennungen(week));
  };
  if (!(warten > 0)) return gleich();
  let geschrieben = false, wecken = null;
  const weg = abonnieren((t) => { if (t !== week.tag) return; geschrieben = true; if (wecken) wecken(); }) || (() => {});
  try {
    if (await gleich()) return true;
    if (!geschrieben) await new Promise((r) => { wecken = r; setTimeout(r, warten); });
    return geschrieben ? await gleich() : false;
  } finally { weg(); }
}

// ------------------------------------------------------------
//  EXT-26 · 3.5.5 (OFFEN-Liste n°2) — LE DÉCALAGE DES MAGASINS ATTEND QUE
//  LA SEMAINE SOIT ÉCRITE, ET TELLE QU'ANNONCÉE.
//  Entre la garde ci-dessus et l'écriture (file à 400 ms) un autre poste peut
//  encore changer la semaine. `dupB` ne décale donc state:ln, durchfuehrung,
//  fotos, contrôles, chat et conf2 qu'APRÈS l'écriture de SA semaine, et
//  seulement si le magasin porte exactement l'ancienne suite de Kästen plus
//  UN Kasten neuf à `bi+1`. Sinon : rien ne bouge, et l'écran le dit.
//  → "ok" | "anders" (écrite, mais pas comme annoncé) | "zeit" (pas écrite
//  dans la `frist`).
// ------------------------------------------------------------
export const DUPLIKAT_NICHT_NACHGEZOGEN = "Die Kopie ist angelegt, aber die Woche wurde nicht wie angekündigt gespeichert (anderes Gerät oder keine Verbindung) — Leistungsnachweise, Durchführungen, Fotos, Kontrollen und Chats der folgenden Kästen wurden NICHT verschoben. Bitte neu laden und prüfen.";

// SCHALTER (Leitstand 20:00Z, Koordinator #20 6479167889 : « wenn riskant,
// hinter einen Schalter, standardmäßig aus »). Le risque : une écriture lente
// (hors ligne, > `frist`) laisserait la copie à bi+1 SANS décalage. Tant que
// `VITE_DUPLIKAT_NACH_SPEICHERN` n'est pas "1" au build, la réponse est "ok"
// tout de suite : le décalage part comme avant 3.5.5 (la garde
// `wocheNochFrisch` et la fusion de planMerge restent, elles, actives).
export const duplikatNachSpeichernAn = () => !!(import.meta.env && import.meta.env.VITE_DUPLIKAT_NACH_SPEICHERN === "1");

export function duplikatGespeichert(tag, bi, vorher, {
  abonnieren = planGeschriebenAbonnieren,
  lesen = (t) => planungRepository.readWeek(t, { basis: false }),
  frist = 10000,
  an = duplikatNachSpeichernAn(),
} = {}) {
  if (!an) return Promise.resolve("ok");
  const O = JSON.stringify(vorher || []);
  return new Promise((fertig) => {
    let aus = false, weg = () => {};
    const ende = (r) => { if (aus) return; aus = true; clearTimeout(uhr); weg(); fertig(r); };
    const uhr = setTimeout(() => ende("zeit"), frist);
    weg = abonnieren(async (t) => {
      if (aus || t !== tag) return;
      let w;
      try { w = await lesen(tag); } catch { return; }
      const K = kastenKennungen(w);
      if (K.length < (vorher || []).length + 1) return;   // une écriture d'avant la copie : on attend la suivante
      const ohne = K.filter((_, i) => i !== bi + 1);
      ende(K.length === (vorher || []).length + 1 && !(vorher || []).includes(K[bi + 1]) && JSON.stringify(ohne) === O ? "ok" : "anders");
    }) || (() => {});
  });
}
