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

// ------------------------------------------------------------
//  K4-DUPLIKAT-KOLLISION · 29.10.2026 — DEUX POSTES DUPLIQUENT LE MÊME
//  KASTEN DANS LA MÊME SECONDE.
//
//  MESURÉ (src/__tests__/k4/duplikat-zwei-geraete-pglite.test.js) : les deux
//  passent `wocheNochFrisch` (rien n'est encore écrit), chacun pose sa copie
//  à l'écran et décale les magasins ; l'entrepôt de 400 ms écrit ensuite. Le
//  second se fait refuser par le CAS du serveur (`struktur_geaendert`) — mais
//  sa copie reste à l'écran et part avec sa saisie suivante, que la fusion
//  accepte : deux copies, et les LN/contrôles des Kästen suivants décalés
//  d'un cran de trop ou de trop peu. Ou bien, décalé de 150 ms, la fusion
//  prend les deux copies sans un mot.
//
//  LA RÈGLE : la copie est ÉCRITE avant que l'écran ne la montre et avant que
//  le moindre magasin ne glisse. L'écriture passe par la porte qui fusionne,
//  dans sa file, avec une condition jugée contre la semaine RELUE : la suite
//  des Kästen du serveur doit être celle que l'écran a montrée. La semaine
//  écrite est la semaine relue plus UNE copie à `pos` (la source est prise
//  dans la semaine relue, pas dans un écran peut-être en retard). Entre la
//  relecture et l'écriture, le CAS du serveur (`struktur_geaendert`) tient la
//  porte : un seul des deux passe, l'autre lit « nichts dupliziert ».
//  → { ok:true, woche } | { ok:false, grund:"veraltet"|"fehler"|"anders", text, woche? }
//  `kopieBauen(quelle)` rend le Kasten copié (sids neufs, porte des noms) —
//  il peut être appelé plus d'une fois (reprise de la file) : la dernière
//  copie est celle qui est écrite.
// ------------------------------------------------------------
// FAUTE-A2-plan-14 — « KÄSTEN NEU ZUORDNEN ». Le cas « anders » laissait la
// copie écrite et les magasins des Kästen suivants (LN, Durchführung, chat,
// conf2…) à leur ancien rang. La copie a une identité : sa POSITION RÉELLE k
// dans la semaine relue dit seule le décalage juste — tout ce qui est à k ou
// après dans la semaine sans la copie avance d'un rang, c'est-à-dire le même
// décalage qu'une duplication du Kasten k-1. Rend k (k >= 1), ou null si la
// copie manque, est en double, ou est en tête (rien à quoi la rattacher).
export function kopieStelle(woche, kennung) {
  if (!kennung) return null;
  const K = kastenKennungen(woche);
  const treffer = K.reduce((a, k, i) => (k === kennung ? [...a, i] : a), []);
  return treffer.length === 1 && treffer[0] >= 1 ? treffer[0] : null;
}
export const DUPLIKAT_NEU_ZUORDNEN = "planung:duplikat_neu_zuordnen";   // AUS par défaut (« an » pour allumer)
export const DUPLIKAT_NEU_ZUORDNEN_FRAGE = "Die Kopie steht an einer anderen Stelle als angekündigt. Leistungsnachweise, Durchführungen, Fotos, Kontrollen, Chats und Bestätigungen der Kästen danach jetzt um eins nachrücken lassen?";

export const DUPLIZIEREN_NICHT_GESPEICHERT = "Die Kopie konnte nicht gespeichert werden (keine Verbindung oder keine Berechtigung) — es wurde nichts dupliziert. Bitte neu laden und erneut versuchen.";

export async function duplikatAnlegen(week, bi, pos, kopieBauen, {
  schreiben = (tag, w, o) => planungRepository.writeWeekZusammengefuehrt(tag, w, o),
} = {}) {
  const vorher = kastenKennungen(week);
  let kopie = null;
  const mitKopie = (w) => {
    const n = JSON.parse(JSON.stringify(w));
    n.blocks = (n.blocks || []).slice();
    kopie = kopieBauen(n.blocks[bi]);
    n.blocks.splice(pos, 0, kopie);
    return n;
  };
  // Une semaine que le magasin ne porte pas encore n'a rien à contredire
  // (même règle que `wocheNochFrisch`) : la copie part sur la semaine de l'écran.
  const ausServer = (server) => {
    if (!server) return mitKopie(week);
    return JSON.stringify(kastenKennungen(server)) === JSON.stringify(vorher) ? mitKopie(server) : null;
  };
  let r;
  try { r = await schreiben(week.tag, week, { ausServer }); }
  catch (e) {
    if (e && e.code === "struktur_geaendert") return { ok: false, grund: "veraltet", text: DUPLIZIEREN_VERALTET };
    return { ok: false, grund: "fehler", text: DUPLIZIEREN_NICHT_GESPEICHERT, fehler: e };
  }
  if (!r || r.abgelehnt || !r.woche) return { ok: false, grund: "veraltet", text: DUPLIZIEREN_VERALTET };
  // Écrite — et telle qu'annoncée ? L'ancienne suite, plus CETTE copie à `pos`.
  const soll = vorher.slice(); soll.splice(pos, 0, kastenKennungen({ blocks: [kopie] })[0]);
  if (JSON.stringify(kastenKennungen(r.woche)) !== JSON.stringify(soll)) {
    // FAUTE-A2-plan-14 : la copie a une identité (ses sids neufs). `stelle` dit
    // où elle est VRAIMENT dans la semaine écrite (null : absente ou ambiguë),
    // pour que l'écran puisse proposer « Kästen neu zuordnen » (AUS).
    return { ok: false, grund: "anders", text: DUPLIKAT_NICHT_NACHGEZOGEN, woche: r.woche,
      stelle: kopieStelle(r.woche, kastenKennungen({ blocks: [kopie] })[0]) };
  }
  return { ok: true, woche: r.woche };
}
