// ============================================================
//  PROFILS 1111 · Dispo · axe C · groupe plan — DEUX DISPONENTEN, MÊME KASTEN, CHAMPS DIFFÉRENTS,
//  DANS LA FENÊTRE LECTURE → ÉCRITURE (le refus `kasten_geaendert` du serveur).
//
//  JOUÉ (Wochenplan KW 46, A et B Einsatzleiter, temps réel EN MARCHE) :
//   W1 porte : A change l'Adresse du Kasten 0, B l'Uhrzeit du même Kasten (lundi). Les deux
//      écritures plan_woche_schreiben_zeile sont retenues AVANT le serveur (chacun a donc relu
//      et fusionné avant l'écriture de l'autre), puis lâchées A d'abord, B ensuite.
//      Puis B fait un « prochain enregistrement » (Hinweis du même Kasten) : la phrase du refus
//      promet « Beim nächsten Speichern wird zusammengeführt ».
//   W2 sans porte : 6 tours, A (Treffpunkt) et B (Uhrzeit) quittent leur champ au même instant.
//   W3 porte : deux Kästen DIFFÉRENTS (A Kasten 0, B Kasten 1) — le compare-and-swap est par Kasten.
//  ATTENDU : champs différents du même Kasten → les DEUX survivent (BRIEF scénario 2 ; Wortlaut
//   « plusieurs planificateurs, une semaine », clause 241 ②) ; rien n'est perdu après un toast qui promet la fusion.
//  SORTIE : 0 vert, 1 rouge (saisie perdue prouvée), 2 banc cassé.
//  USAGE : TZ=UTC DISPO_C_DIST=<dist> node scripts/profils-1111/dispo-c-plan-kasten-wettlauf.mjs [--json <fichier>]
// ============================================================
import { bank, DISPO_A, DISPO_B, kaputt, warte, relevé } from "./dispo-c-lib.mjs";
import { istPlanSchreiben, zumPlan, kastenOeffnen, feld, feldSetzen, standLesen, uhr, toasts, planSchreibungen } from "./dispo-c-plan-gemein.mjs";

const b = await bank();
const mes = { faelle: [] }; let rot = false;
const pruefe = (fall, was, ok, detail) => { mes.faelle.push({ fall, was, ok, detail }); console.log(`${ok ? "  ok  " : "  ROT "} ${fall} · ${was} — ${JSON.stringify(detail)}`); if (!ok) rot = true; };
const karteZeit = (k, bi, ti) => k.page.locator(`#wp-k-${bi}-${ti} .wm-zeit`).first().innerText().catch(() => null);
const feldWert = (k, anker) => feld(k, anker).inputValue().catch(() => null);
try {
  const A = await b.kontext({ email: DISPO_A, name: "A" }); const B = await b.kontext({ email: DISPO_B, name: "B" });
  await Promise.all([A.anmelden(), B.anmelden()]);
  await zumPlan(A); await zumPlan(B);
  const adr = (st, i) => ({ tab: (st.bloecke.find((x) => x.i === i) || {}).adresse ?? null, kv: (st.kvBlocks[i] || {}).a ?? null });
  const tp = (st, bi, ti) => (st.schichten.find((s) => s.i === bi && s.t === ti) || {}).tp ?? null;

  // ---------- W1 : porte, même Kasten, champs différents ----------
  let pA = A.porte(istPlanSchreiben, "vor"), pB = B.porte(istPlanSchreiben, "vor"); let nA = A.anfragen.length, nB = B.anfragen.length;
  await kastenOeffnen(A, 0, 0); await feldSetzen(A, "kasten-adresse", "Bank-Adresse W1"); await pA.gesehenP;
  await kastenOeffnen(B, 0, 0); await feldSetzen(B, "kasten-uhrzeit", "06:30-14:30"); await pB.gesehenP;
  pA.auf(); await A.ruhe(); pB.auf(); await B.ruhe(3000, 40000);
  let st = await standLesen(b);
  const sB = planSchreibungen(B, nB); const tB = await toasts(B);
  const ecranB = { champ: await feldWert(B, "kasten-uhrzeit"), carte: await karteZeit(B, 0, 0) };
  console.log("  W1 écritures A", JSON.stringify(planSchreibungen(A, nA)), "B", JSON.stringify(sB));
  console.log("  W1 toasts de B", JSON.stringify(tB), "écran de B", JSON.stringify(ecranB));
  pruefe("W1", "Adresse de A enregistrée", adr(st, 0).tab === "Bank-Adresse W1" && adr(st, 0).kv === "Bank-Adresse W1", adr(st, 0));
  const refus = sB.some((x) => x.code === "kasten_geaendert");
  pruefe("W1", "Uhrzeit de B enregistrée (champ différent du même Kasten)", uhr(st, 0, 0).tab === "06:30-14:30", { ...uhr(st, 0, 0), refusServeur: refus, rejeuDeB: sB.length - 1 });
  mes.w1 = { ecrituresA: planSchreibungen(A, nA), ecrituresB: sB, toastsB: tB.filter((t) => /Kasten|zusammengef|ander/i.test(t)), ecranBApresRefus: ecranB, base: { ...uhr(st, 0, 0) } };
  // le « prochain enregistrement » promis par le toast : B change le Hinweis du même Kasten
  nB = B.anfragen.length;
  if (!(await feld(B, "kasten-hinweis").count())) await kastenOeffnen(B, 0, 0);
  await feldSetzen(B, "kasten-hinweis", "Hinweis W1"); await B.ruhe(3000, 40000);
  st = await standLesen(b);
  pruefe("W1", "après le « prochain enregistrement » de B : son Uhrzeit est fusionnée, comme promis", uhr(st, 0, 0).tab === "06:30-14:30", { ...uhr(st, 0, 0), ecrituresB: planSchreibungen(B, nB), carteB: await karteZeit(B, 0, 0) });
  mes.w1.apresProchainEnregistrement = { ...uhr(st, 0, 0), ecrituresB: planSchreibungen(B, nB) };

  // ---------- W2 : sans porte, 6 tours ----------
  await A.ruhe(2500, 30000); await B.ruhe(2500, 30000);
  const tage = [1, 2, 3, 6, 1, 2]; const tours = [];
  for (let i = 0; i < tage.length; i++) {
    const d = tage[i]; const u = `0${i + 1}:10-1${i}:40`; const t = `Tor ${i + 1} W2`;
    nA = A.anfragen.length; nB = B.anfragen.length; const tA0 = (await toasts(A)).length, tB0 = (await toasts(B)).length;
    await kastenOeffnen(A, 0, d); await kastenOeffnen(B, 0, d);
    await feld(A, "kasten-treffpunkt").fill(t); await feld(B, "kasten-uhrzeit").fill(u);
    await Promise.all([feld(A, "kasten-treffpunkt").press("Tab"), feld(B, "kasten-uhrzeit").press("Tab")]);
    await A.ruhe(3000, 40000); await B.ruhe(3000, 40000);
    st = await standLesen(b);
    const r = { tour: i + 1, jour: d, treffpunktA: tp(st, 0, d) === t, uhrzeitB: uhr(st, 0, d).tab === u, A: planSchreibungen(A, nA).map((x) => x.code || (x.ok ? "ok" : "?")), B: planSchreibungen(B, nB).map((x) => x.code || (x.ok ? "ok" : "?")), toastsA: (await toasts(A)).slice(tA0).filter((x) => /^err|^warn/.test(x)).length, toastsB: (await toasts(B)).slice(tB0).filter((x) => /^err|^warn/.test(x)).length };
    tours.push(r); console.log("  W2", JSON.stringify(r));
  }
  const perdus = tours.filter((r) => !r.treffpunktA || !r.uhrzeitB).length;
  pruefe("W2", "course naturelle : aucune saisie perdue sur 6 tours", perdus === 0, { toursAvecPerte: perdus, sur: tours.length });
  mes.w2 = { tours, toursAvecPerte: perdus };

  // ---------- W3 : porte, deux Kästen différents ----------
  await A.ruhe(2500, 30000); await B.ruhe(2500, 30000);
  pA = A.porte(istPlanSchreiben, "vor"); pB = B.porte(istPlanSchreiben, "vor"); nA = A.anfragen.length; nB = B.anfragen.length;
  await kastenOeffnen(A, 0, 6); await feldSetzen(A, "kasten-uhrzeit", "05:45-13:45"); await pA.gesehenP;
  await kastenOeffnen(B, 1, 5); await feldSetzen(B, "kasten-uhrzeit", "13:15-21:15"); await pB.gesehenP;
  pA.auf(); await A.ruhe(); pB.auf(); await B.ruhe(3000, 40000);
  st = await standLesen(b);
  pruefe("W3", "deux Kästen différents : les deux Uhrzeiten enregistrées, sans refus", uhr(st, 0, 6).tab === "05:45-13:45" && uhr(st, 1, 5).tab === "13:15-21:15" && uhr(st, 0, 6).kv === "05:45-13:45" && uhr(st, 1, 5).kv === "13:15-21:15", { a: uhr(st, 0, 6), b: uhr(st, 1, 5), A: planSchreibungen(A, nA), B: planSchreibungen(B, nB) });
  mes.w3 = { A: planSchreibungen(A, nA), B: planSchreibungen(B, nB) };
  mes.nSchichten = st.nSchichten; mes.nBloecke = st.nBloecke; mes.fremd = b.fremd.length;
} catch (e) { await b.schluss(); kaputt("sonde", e); }
mes.verdict = rot ? "ROUGE" : "VERT";
console.log("VERDICT", mes.verdict);
relevé("dispo-c-plan-kasten-wettlauf", mes);
await b.schluss(); process.exit(rot ? 1 : 0);
