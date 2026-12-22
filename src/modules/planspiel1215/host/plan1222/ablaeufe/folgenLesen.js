// ============================================================
//  PLANSPIEL · PLAN 1222 · ABLÄUFE — d'où viennent les dossiers de la propagation. LECTURE SEULE, aucune requête réseau.
//   1. app.folgen, si le moteur (motor/ ou simkern/) l'a posé : réel ou simulé ;
//   2. sinon la chaîne de l'app elle-même : l'état déjà chargé (v2/anschluss/appStand.js) → v2Signale, la même que « Meine Signale ».
//  Le gros du calcul passe par laufImHintergrund (Worker, mémorisé). Pas d'état déposé → null = « nicht gelesen ».
// ============================================================
export async function folgenRoh(app, { jetzt = Math.floor(Date.now() / 60000), teile = null } = {}) {
  if (app && app.folgen !== undefined) return app.folgen && app.folgen.gelesen !== false ? app.folgen : null;
  const [{ appStand }, { v2Signale }, { laufImHintergrund }, { tagVon }, { v2FaktenLesen }, { v2EchteDatenAn }] = teile || await Promise.all([
    import("../../../../v2/anschluss/appStand.js"), import("../../../../v2/anschluss/signale.js"), import("../../../../v2/anschluss/laufHintergrund.js"),
    import("../../../../v2/kern/zeit.js"), import("../../../../v2/anschluss/signaleTor.js"), import("../../../../v2/anschluss/schalter.js")]);
  const s = v2EchteDatenAn() ? appStand() : null;
  if (!s || !Array.isArray(s.weeks)) return null;
  const heute = tagVon(jetzt);
  const l = await laufImHintergrund(s, { heute });
  const r = v2Signale(s, { jetzt, heute, fakten: v2FaktenLesen() });
  return { gelesen: true, dossiers: r.dossiers, baustelle: r.baustelle, minutenJe: Object.fromEntries(l.a.eingabe.bedarfe.map((b) => [b.engagementId, b.segment.bis - b.segment.von])) };
}
