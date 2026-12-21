// L9b · la mesure commune aux bancs d'égalité (ancien / nouveau chemin) : les fonctions passées en `f`, les données inventées.
import { WOCHEN, LEGACY, ZEITEN, ORTE, FELDER, FUNKTIONEN, SNAPS, ROH_FP, EINTRAEGE, CONF, CONF2 } from "./schicht-kern-1221b.daten.js";

/** `f` : { weekEinsaetze, schnappschuss, fingerprint, gleicherFingerprint, normZeit, normOrt, normFeld, leseLegacyConf, statusFuer,
 *  vergleicheSchnappschuss, bestaetigungErneutNoetig, wochenStatus? }. → objet JSON. */
export function messenB(f) {
  const fps = SNAPS.map((s) => f.fingerprint(s));
  const alleFp = [...fps, ...ROH_FP];
  const eintrag = (x, e, monday) => {
    if (!x) return null;
    const { snapIdx, aktuelleIdx, ...r } = x;
    const snap = snapIdx == null ? null : (snapIdx === 0 && e ? f.schnappschuss(e, monday) : SNAPS[snapIdx]);
    return { ...r, v: snap ? f.fingerprint(snap) : null, snap, ...(aktuelleIdx != null ? { aktuelleVersion: fps[aktuelleIdx] } : {}) };
  };
  const out = {
    norm: {
      zeit: ZEITEN.map((z) => f.normZeit(z)),
      ort: ORTE.map((o) => f.normOrt(o)),
      feld: FELDER.flatMap((fe) => [...ZEITEN, ...ORTE, ...FUNKTIONEN].map((w) => f.normFeld(fe, w))),
    },
    fp: fps,
    gleich: alleFp.map((a) => alleFp.map((b) => f.gleicherFingerprint(a, b))),
    legacy: LEGACY.map((l) => f.leseLegacyConf(l)),
    vergleich: SNAPS.map((a) => SNAPS.map((b) => f.vergleicheSchnappschuss(a, b))),
    erneut: SNAPS.map((a) => SNAPS.map((b) => f.bestaetigungErneutNoetig({ alt: a, neu: b }))),
    status: [],
  };
  for (const w of WOCHEN.slice(0, 2)) {
    const es = f.weekEinsaetze(w).slice(0, 6);
    for (const e of es) for (const l of LEGACY.slice(0, 6)) for (const x of EINTRAEGE) for (const h of [false, true]) {
      out.status.push(f.statusFuer(e, w.monday, l, eintrag(x, e, w.monday), h));
    }
  }
  if (f.wochenStatus) out.woche = WOCHEN.map((w) => [...f.wochenStatus(w, CONF, CONF2).entries()]);
  return JSON.parse(JSON.stringify(out));
}
