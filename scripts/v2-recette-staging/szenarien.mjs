// ============================================================
//  V2-RECETTE · R7 (LISTE-RESTE-V2-1218 §3.G) — RECETTE RÉELLE : CONCURRENCE, NAVIGATEURS FERMÉS, DEUX SESSIONS.
//  Les SCÉNARIOS, purs : chacun reçoit deux sessions `a` et `b` (deux comptes, deux appareils) sous la forme
//  rpc(nom, args) → résultat JSON de la fonction serveur, et rend { id, cas, ok, schritte[], befund }.
//  Le même code tourne :
//   · en PGlite (base entière, toutes les migrations) : src/modules/v2/recette/__tests__/r7-staging-szenarien-pglite.test.js ;
//   · sur STAGING : scripts/v2-recette-staging/lauf.mjs (deux jetons de session de comptes de TEST), APRÈS la pose k,
//     sur ordre de la coordination.
//  Porte serveur éprouvée : plan_woche_lesen / plan_woche_schreiben (grain de la concurrence = le Kasten, empreinte
//  par Kasten, refus nommé `kasten_geaendert`). Semaine de TEST seulement : TEST_TAG (2031), jamais une semaine réelle.
//  Rien d'autre n'est écrit. Données inventées (« R7 Kasten A/B »), aucun nom.
//  Cas couverts : R16 (deux gestes sur la même unité → un seul effet, conflit expliqué), R18 (coupure entre geste et
//  réponse → relecture, même demande renvoyée, pas de second effet), R20 (fermé ici, repris ailleurs → même état relu),
//  « deux sessions sur la même semaine » (Kästen différents : les deux passent ; même Kasten : un seul gagne).
//  R35 (tous les navigateurs fermés) : lecture SQL seule, navigateurs-fermes.sql.
// ============================================================
export const TEST_TAG = "KW02-2031";
export const TEST_MONTAG = "2031-01-06T11:00:00.000Z";
const LEER7 = () => [null, null, null, null, null, null, null];
const kasten = (titel) => ({ t: [titel, "", "", "", "", "", ""], d: LEER7(), p: [], m: [] });
/** La semaine de test, dans la forme compacte que plan_woche_lesen rend (Kästen « R7 Kasten A », « R7 Kasten B »). */
export const testWoche = (titel = ["R7 Kasten A", "R7 Kasten B"]) => ({ tag: TEST_TAG, monday: TEST_MONTAG, blocks: titel.map(kasten) });
const kopie = (x) => JSON.parse(JSON.stringify(x));
/** La semaine lue, avec le titre du Kasten `i` remplacé (le seul geste des scénarios). */
export function mitTitel(woche, i, titel) { const w = kopie(woche); w.blocks[i].t[0] = titel; return w; }
const titelVon = (woche, i) => (woche && woche.blocks && woche.blocks[i] && woche.blocks[i].t ? woche.blocks[i].t[0] : null);

const lesen = (s) => s("plan_woche_lesen", { p_tag: TEST_TAG });
const schreiben = (s, woche, gelesen) => s("plan_woche_schreiben", { p_tag: TEST_TAG, p_woche: woche, p_gelesen: gelesen });
const kurz = (r) => (r && typeof r === "object" ? { ok: r.ok, code: r.code || null, kaesten: r.kaesten || null, version: r.version ?? null, geschrieben: r.geschrieben || null } : { fehler: String(r) });

/** Prépare la semaine de test : la crée si elle manque, puis la remet à « R7 Kasten A / B ». Rend la lecture. */
export async function vorbereiten(a) {
  let l = await lesen(a);
  if (!l || !l.woche) {
    const r = await schreiben(a, testWoche(), null);
    if (!r || r.ok !== true) throw new Error(`Testwoche ${TEST_TAG} nicht anlegbar: ${JSON.stringify(kurz(r))}`);
    l = await lesen(a);
  }
  const soll = testWoche();
  if (titelVon(l.woche, 0) !== titelVon(soll, 0) || titelVon(l.woche, 1) !== titelVon(soll, 1)) {
    const w = mitTitel(mitTitel(l.woche, 0, titelVon(soll, 0)), 1, titelVon(soll, 1));
    const r = await schreiben(a, w, l.gelesen);
    if (!r || r.ok !== true) throw new Error(`Testwoche nicht zurücksetzbar: ${JSON.stringify(kurz(r))}`);
    l = await lesen(a);
  }
  return l;
}

const ergebnis = (id, cas, schritte, ok, befund) => ({ id, cas, ok: !!ok, schritte, befund });

/** ① même Kasten, lecture périmée : A écrit ; B (lu avant) écrit le même Kasten → refus `kasten_geaendert`, A gardé. */
export async function veraltet({ a, b }) {
  const s = [];
  const la = await vorbereiten(a), lb = await lesen(b);
  const ra = await schreiben(a, mitTitel(la.woche, 0, "R7 A von Sitzung A"), la.gelesen); s.push(["A schreibt Kasten 0", kurz(ra)]);
  const rb = await schreiben(b, mitTitel(lb.woche, 0, "R7 A von Sitzung B"), lb.gelesen); s.push(["B schreibt Kasten 0 (alt gelesen)", kurz(rb)]);
  const nach = await lesen(b); s.push(["B liest neu", { titel0: titelVon(nach.woche, 0), version: nach.version }]);
  const ok = ra && ra.ok === true && rb && rb.ok === false && rb.code === "kasten_geaendert" && (rb.kaesten || []).includes(0)
    && titelVon(nach.woche, 0) === "R7 A von Sitzung A";
  return ergebnis("veraltet", "R16 · deux sessions, même unité", s, ok, ok ? "Ein Effekt; der zweite Schritt wird mit Grund (kasten_geaendert, Kasten 0) abgelehnt; A bleibt." : "ABWEICHUNG");
}

/** ② deux sessions, Kästen différents, toutes deux sur une lecture ancienne : les deux passent, rien n'est perdu. */
export async function getrennt({ a, b }) {
  const s = [];
  const la = await vorbereiten(a), lb = await lesen(b);
  const ra = await schreiben(a, mitTitel(la.woche, 0, "R7 A neu"), la.gelesen); s.push(["A schreibt Kasten 0", kurz(ra)]);
  const rb = await schreiben(b, mitTitel(lb.woche, 1, "R7 B neu"), lb.gelesen); s.push(["B schreibt Kasten 1 (alt gelesen)", kurz(rb)]);
  const nach = await lesen(a); s.push(["A liest neu", { titel0: titelVon(nach.woche, 0), titel1: titelVon(nach.woche, 1), version: nach.version }]);
  const ok = ra && ra.ok === true && rb && rb.ok === true && titelVon(nach.woche, 0) === "R7 A neu" && titelVon(nach.woche, 1) === "R7 B neu";
  return ergebnis("getrennt", "deux sessions sur la même semaine, Kästen différents", s, ok, ok ? "Beide Änderungen stehen; keine überschreibt die andere." : "ABWEICHUNG");
}

/** ③ en même temps, même Kasten : exactement un gagnant, l'autre refusé avec son motif ; la relecture montre le gagnant. */
export async function gleichzeitig({ a, b }) {
  const s = [];
  const la = await vorbereiten(a), lb = await lesen(b);
  const [ra, rb] = await Promise.all([schreiben(a, mitTitel(la.woche, 0, "R7 gleichzeitig A"), la.gelesen), schreiben(b, mitTitel(lb.woche, 0, "R7 gleichzeitig B"), lb.gelesen)]);
  s.push(["A und B schreiben Kasten 0 gleichzeitig", { a: kurz(ra), b: kurz(rb) }]);
  const nach = await lesen(a); s.push(["Neu gelesen", { titel0: titelVon(nach.woche, 0), version: nach.version }]);
  const oks = [ra, rb].filter((r) => r && r.ok === true).length;
  const verlierer = [ra, rb].find((r) => r && r.ok !== true);
  const sieger = ra && ra.ok === true ? "R7 gleichzeitig A" : "R7 gleichzeitig B";
  const ok = oks === 1 && verlierer && verlierer.code === "kasten_geaendert" && titelVon(nach.woche, 0) === sieger;
  return ergebnis("gleichzeitig", "R16 · même Kasten au même instant", s, ok, ok ? "Genau ein Gewinner, der andere mit Grund abgelehnt." : "ABWEICHUNG");
}

/** ④ coupure entre geste et réponse : la même demande renvoyée (même semaine, même lecture) ne fait pas un second effet. */
export async function wiederholt({ a }) {
  const s = [];
  const la = await vorbereiten(a);
  const anfrage = mitTitel(la.woche, 1, "R7 einmal");
  const r1 = await schreiben(a, anfrage, la.gelesen); s.push(["A schreibt (Antwort geht verloren)", kurz(r1)]);
  const v1 = (await lesen(a)).version;
  const r2 = await schreiben(a, anfrage, la.gelesen); s.push(["A sendet DIESELBE Anfrage erneut", kurz(r2)]);
  const nach = await lesen(a); s.push(["A liest neu", { titel1: titelVon(nach.woche, 1), version: nach.version, version_nach_erstem: v1 }]);
  // zulässig : refus nommé (lecture périmée) OU succès sans nouvelle écriture ; jamais une 2e version de la semaine
  const keinZweiter = nach.version === v1 && (r2 && (r2.ok === false ? r2.code === "kasten_geaendert" : (r2.geschrieben || []).length === 0));
  const ok = r1 && r1.ok === true && titelVon(nach.woche, 1) === "R7 einmal" && keinZweiter;
  return ergebnis("wiederholt", "R18 · coupure, même demande renvoyée", s, ok, ok ? "Kein zweiter Effekt: dieselbe Version, Wiederholung abgelehnt oder ohne Schreiben." : "ABWEICHUNG");
}

/** ⑤ fermé ici, repris ailleurs : B relit exactement l'état et les empreintes que la dernière réponse de A portait. */
export async function anderswo({ a, b }) {
  const s = [];
  const la = await vorbereiten(a);
  const ra = await schreiben(a, mitTitel(la.woche, 0, "R7 vor dem Schließen"), la.gelesen); s.push(["A schreibt und schließt", kurz(ra)]);
  const lb = await lesen(b); s.push(["B öffnet anderswo", { titel0: titelVon(lb.woche, 0), version: lb.version }]);
  const ok = ra && ra.ok === true && lb.version === ra.version && JSON.stringify(lb.gelesen) === JSON.stringify(ra.gelesen) && titelVon(lb.woche, 0) === "R7 vor dem Schließen";
  return ergebnis("anderswo", "R20 · navigateur fermé, reprise ailleurs", s, ok, ok ? "Gleicher Stand, gleiche Version, gleiche Fingerabdrücke — nichts geht verloren, nichts doppelt." : "ABWEICHUNG");
}

export const SZENARIEN = Object.freeze([veraltet, getrennt, gleichzeitig, wiederholt, anderswo]);

/** Tous les scénarios, dans l'ordre ; un scénario qui lève est un ÉCHEC (jamais sauté). La semaine est remise à la fin. */
export async function alleSpielen(sitzungen) {
  const out = [];
  for (const sz of SZENARIEN) {
    try { out.push(await sz(sitzungen)); } catch (e) { out.push(ergebnis(sz.name, "", [], false, `FEHLER: ${String((e && e.message) || e).slice(0, 200)}`)); }
  }
  try { await vorbereiten(sitzungen.a); } catch { /* la remise est retentée au prochain lauf */ }
  return out;
}
