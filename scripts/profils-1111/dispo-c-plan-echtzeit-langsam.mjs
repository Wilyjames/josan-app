// ============================================================
//  PROFILS 1111 · Dispo · axe C · groupe plan — TEMPS RÉEL PENDANT UNE SAISIE, RÉPONSE LENTE,
//  RÉPONSE PERDUE, FILE HORS LIGNE (Wochenplan KW 46).
//
//  JOUÉ :
//   E1 A a un Kasten ouvert et TAPE une Uhrzeit sans quitter le champ ; B enregistre un AUTRE champ
//      (Treffpunkt) du même Kasten ; le temps réel arrive chez A. La frappe de A est-elle effacée,
//      le Kasten fermé ? Puis A quitte le champ : les deux valeurs sont-elles en base ?
//   E2 idem, mais B enregistre le MÊME champ (Uhrzeit). A quitte ensuite son champ : écrase-t-il B
//      sans un mot ?
//   E3 réponse LENTE : l'écriture de A (Uhrzeit) est faite au serveur, sa réponse retenue ; A fait
//      une seconde saisie (Treffpunkt du même Kasten) ; la réponse arrive.
//   E4 réponse PERDUE : le serveur A ÉCRIT, le client reçoit une coupure. Rejeu : écrit deux fois ?
//      L'écran dit-il vrai ? Puis une saisie suivante.
//   E5 file hors ligne, DEUX ONGLETS du même compte : geste hors ligne dans l'onglet 1, retour du
//      réseau : une écriture, pas deux ; rien de perdu. (P091-2 — rechargement dans les 420 ms —
//      est connue et n'est pas rejouée ici.)
//  ATTENDU : aucune frappe effacée en silence, aucun écrasement muet, 1 écriture par geste, l'écran dit vrai.
//  SORTIE : 0 vert, 1 rouge, 2 banc cassé.
//  USAGE : TZ=UTC DISPO_C_DIST=<dist> node scripts/profils-1111/dispo-c-plan-echtzeit-langsam.mjs [--json <fichier>]
// ============================================================
import { bank, DISPO_A, DISPO_B, kaputt, warte, relevé } from "./dispo-c-lib.mjs";
import { TAG, zumPlan, kastenOeffnen, feld, feldSetzen, standLesen, uhr, toasts, planSchreibungen, istPlanSchreiben } from "./dispo-c-plan-gemein.mjs";

const b = await bank();
const mes = { faelle: [] }; let rot = false;
const pruefe = (fall, was, ok, detail) => { mes.faelle.push({ fall, was, ok, detail }); console.log(`${ok ? "  ok  " : "  ROT "} ${fall} · ${was} — ${JSON.stringify(detail)}`); if (!ok) rot = true; };
const konfliktTuer = (k) => k.page.locator("[data-anker='plan-konflikte-tuer']").first().innerText({ timeout: 1500 }).then((t) => t.replace(/\s+/g, " ").replace(/Kasten „[^“]*“/g, "Kasten „…“").slice(0, 300)).catch(() => null);
const tp = (st, bi, ti) => (st.schichten.find((s) => s.i === bi && s.t === ti) || {}).tp ?? null;
const ohnePlan = (l) => l.filter((x) => !/^plan\|/.test(x)).map((x) => x.slice(0, 160));
const leiste = (page) => page.evaluate(() => document.body.innerText.split("\n").map((x) => x.trim()).filter((x) => /Kein Netz|wartet|nicht gesendet|Prüfen & senden|Verwerfen|offline|noch nicht gespeichert|Jemand anderes/i.test(x)).slice(0, 6).map((x) => x.replace(/\s+/g, " ").slice(0, 160)));
const planVersion = async () => Number(((await b.lesen("select version from public.plan_wochen where tag = $1", [TAG]))[0] || {}).version || 0);
try {
  const A = await b.kontext({ email: DISPO_A, name: "A" }); const B = await b.kontext({ email: DISPO_B, name: "B" });
  await Promise.all([A.anmelden(), B.anmelden()]);
  await zumPlan(A); await zumPlan(B);
  let st, nA, nB, tA;

  // ---------- E1 : temps réel pendant la frappe, AUTRE champ ----------
  await kastenOeffnen(A, 0, 1); await feld(A, "kasten-uhrzeit").click(); await feld(A, "kasten-uhrzeit").fill("18:00-02:00");   // frappe non quittée
  nA = A.anfragen.length; nB = B.anfragen.length; tA = (await toasts(A)).length;
  await kastenOeffnen(B, 0, 1); await feldSetzen(B, "kasten-treffpunkt", "Tor E1"); await B.ruhe(2500, 40000); await A.ruhe(2500, 30000);
  const e1 = { lecturesDeA: A.anfragen.slice(nA).filter((x) => /plan_woche/.test(x.rpc || "")).length, champA: await feld(A, "kasten-uhrzeit").inputValue().catch(() => null), kastenOuvert: await feld(A, "kasten-uhrzeit").count() > 0, focusGardé: await A.page.evaluate(() => (document.activeElement && document.activeElement.getAttribute("data-anker")) || null), treffpunktVuParA: await feld(A, "kasten-treffpunkt").inputValue().catch(() => null) };
  pruefe("E1", "la frappe non enregistrée de A survit au temps réel (Kasten ouvert, champ intact)", e1.kastenOuvert && e1.champA === "18:00-02:00", e1);
  await feld(A, "kasten-uhrzeit").press("Tab"); await A.ruhe(2500, 40000);
  st = await standLesen(b);
  pruefe("E1", "après l'enregistrement de A : son Uhrzeit ET le Treffpunkt de B sont en base", uhr(st, 0, 1).tab === "18:00-02:00" && tp(st, 0, 1) === "Tor E1", { uhr: uhr(st, 0, 1), treffpunkt: tp(st, 0, 1), A: planSchreibungen(A, nA), toastsA: ohnePlan((await toasts(A)).slice(tA)) });
  mes.e1 = e1;

  // ---------- E2 : temps réel pendant la frappe, MÊME champ ----------
  await A.ruhe(2000, 30000); await B.ruhe(2000, 30000);
  await kastenOeffnen(A, 0, 2); await feld(A, "kasten-uhrzeit").click(); await feld(A, "kasten-uhrzeit").fill("11:11-19:19");
  nA = A.anfragen.length; nB = B.anfragen.length; tA = (await toasts(A)).length;
  await kastenOeffnen(B, 0, 2); await feldSetzen(B, "kasten-uhrzeit", "12:12-20:20"); await B.ruhe(2500, 40000); await A.ruhe(2500, 30000);
  const e2 = { champAApresTempsReel: await feld(A, "kasten-uhrzeit").inputValue().catch(() => null), kastenOuvert: await feld(A, "kasten-uhrzeit").count() > 0 };
  st = await standLesen(b); e2.baseApresB = uhr(st, 0, 2).tab;
  if (e2.kastenOuvert) { await feld(A, "kasten-uhrzeit").press("Tab"); await A.ruhe(2500, 40000); }
  st = await standLesen(b);
  e2.baseApresA = uhr(st, 0, 2); e2.A = planSchreibungen(A, nA); e2.porteConflitsA = await konfliktTuer(A); e2.toastsA = ohnePlan((await toasts(A)).slice(tA)); e2.ecranA = await feld(A, "kasten-uhrzeit").inputValue().catch(() => null);
  console.log("  E2", JSON.stringify(e2));
  pruefe("E2", "la frappe de A n'est pas effacée en silence par le temps réel", e2.champAApresTempsReel === "11:11-19:19" || !!e2.porteConflitsA || e2.toastsA.some((x) => /^(err|warn)/.test(x)), { champ: e2.champAApresTempsReel });
  const aEcrase = e2.baseApresA.tab === "11:11-19:19"; const dit = !!e2.porteConflitsA || e2.toastsA.some((x) => /ander|Konflikt|inzwischen|zusammengef/i.test(x));
  pruefe("E2", aEcrase ? "A a écrasé l'Uhrzeit de B : quelqu'un le sait" : "la valeur de B reste : A sait que la sienne n'est pas partie", dit || (!aEcrase && e2.ecranA === e2.baseApresA.tab && e2.champAApresTempsReel !== "11:11-19:19" ? false : dit), { base: e2.baseApresA, aEcrase, porteConflitsA: e2.porteConflitsA, toastsA: e2.toastsA, ecranA: e2.ecranA });
  mes.e2 = e2;
  const mA = A.page.locator("[data-anker='plan-konflikte-tuer'] button.pk-knopf").nth(1); if (await mA.count()) { await mA.click().catch(() => {}); await A.ruhe(2000, 30000); }

  // ---------- E3 : réponse lente ----------
  await A.ruhe(2000, 30000); await B.ruhe(2000, 30000);
  let v0 = await planVersion(); nA = A.anfragen.length; tA = (await toasts(A)).length;
  let p = A.porte(istPlanSchreiben, "nach", { einmal: true });
  await kastenOeffnen(A, 0, 6); await feldSetzen(A, "kasten-uhrzeit", "05:15-13:15"); await p.gesehenP; await warte(800);
  await feldSetzen(A, "kasten-treffpunkt", "Tor E3"); await warte(1500);      // seconde saisie pendant que la 1re réponse est retenue
  p.auf(); await A.ruhe(3000, 40000);
  st = await standLesen(b);
  const e3 = { uhr: uhr(st, 0, 6), treffpunkt: tp(st, 0, 6), A: planSchreibungen(A, nA), versionSemaine: [v0, await planVersion()], toastsA: ohnePlan((await toasts(A)).slice(tA)), nSchichten: st.nSchichten };
  pruefe("E3", "réponse lente : les deux saisies en base, 2 écritures, aucun refus", e3.uhr.tab === "05:15-13:15" && e3.uhr.kv === "05:15-13:15" && e3.treffpunkt === "Tor E3" && e3.A.length === 2 && e3.A.every((x) => x.ok), e3);
  mes.e3 = e3;

  // ---------- E4 : réponse perdue ----------
  await A.ruhe(2000, 30000);
  v0 = await planVersion(); nA = A.anfragen.length; tA = (await toasts(A)).length; const nSch0 = st.nSchichten; const nBl0 = st.nBloecke;
  p = A.porte(istPlanSchreiben, "verlust", { einmal: true });
  await kastenOeffnen(A, 1, 5); await feldSetzen(A, "kasten-uhrzeit", "13:30-21:30"); await p.gesehenP; p.auf(); await A.ruhe(4000, 60000);
  st = await standLesen(b);
  const e4 = { base: uhr(st, 1, 5), A: planSchreibungen(A, nA), versionSemaine: [v0, await planVersion()], toastsA: ohnePlan((await toasts(A)).slice(tA)), bandeau: await leiste(A.page), ecranA: await feld(A, "kasten-uhrzeit").inputValue().catch(() => null), nSchichten: [nSch0, st.nSchichten], nBloecke: [nBl0, st.nBloecke] };
  console.log("  E4", JSON.stringify(e4));
  pruefe("E4", "réponse perdue : la valeur est en base UNE fois (aucune ligne en double)", e4.base.tab === "13:30-21:30" && st.nSchichten === nSch0 && st.nBloecke === nBl0, { base: e4.base, nSchichten: e4.nSchichten });
  const ditPanne = e4.toastsA.some((x) => /^err/.test(x)) || e4.bandeau.length > 0; const rejoue = e4.A.filter((x) => !x.verloren && x.ok).length > 0;
  pruefe("E4", "l'écran ne ment pas : soit le rejeu a confirmé l'écriture, soit la panne est dite", rejoue || ditPanne, { rejeuConfirmé: rejoue, toastsA: e4.toastsA, bandeau: e4.bandeau, ecran: e4.ecranA });
  // saisie suivante
  nA = A.anfragen.length; const tA2 = (await toasts(A)).length;
  if (!(await feld(A, "kasten-treffpunkt").count())) await kastenOeffnen(A, 1, 5);
  await feldSetzen(A, "kasten-treffpunkt", "Tor E4"); await A.ruhe(3000, 40000);
  st = await standLesen(b);
  e4.suite = { base: uhr(st, 1, 5), treffpunkt: tp(st, 1, 5), A: planSchreibungen(A, nA), toastsA: ohnePlan((await toasts(A)).slice(tA2)), bandeau: await leiste(A.page), porteConflits: await konfliktTuer(A) };
  console.log("  E4 suite", JSON.stringify(e4.suite));
  pruefe("E4", "la saisie suivante passe et ne défait pas la précédente", e4.suite.base.tab === "13:30-21:30" && e4.suite.treffpunkt === "Tor E4", e4.suite);
  mes.e4 = e4;

  // ---------- E5 : file hors ligne, deux onglets ----------
  await A.ruhe(2500, 30000);
  const p2 = await A.ctx.newPage(); await p2.goto(b.APP); await p2.waitForSelector("nav.side-nav, .side", { timeout: 120000 }); await A.ruhe(3000, 40000);
  v0 = await planVersion(); nA = A.anfragen.length; tA = (await toasts(A)).length;
  await A.page.bringToFront();
  await A.ctx.setOffline(true);
  await kastenOeffnen(A, 1, 4); await feldSetzen(A, "kasten-uhrzeit", "20:45-04:45"); await warte(3000);
  const hors = { bandeau: await leiste(A.page), toasts: ohnePlan((await toasts(A)).slice(tA)), baseHorsLigne: uhr(await standLesen(b), 1, 4).tab };
  await A.ctx.setOffline(false);
  await A.page.evaluate(() => window.dispatchEvent(new Event("online"))); await p2.evaluate(() => window.dispatchEvent(new Event("online")));
  await warte(3000); await A.ruhe(4000, 60000);
  st = await standLesen(b);
  const e5 = { hors, base: uhr(st, 1, 4), ecrituresPlan: planSchreibungen(A, nA), versionSemaine: [v0, await planVersion()], bandeauApres: await leiste(A.page), bandeauOnglet2: await leiste(p2), toastsApres: ohnePlan((await toasts(A)).slice(tA)), nSchichten: st.nSchichten };
  console.log("  E5", JSON.stringify(e5));
  pruefe("E5", "hors ligne : la saisie n'est pas en base, l'écran le dit", hors.baseHorsLigne !== "20:45-04:45" && (hors.bandeau.length > 0 || hors.toasts.length > 0), hors);
  const okE = e5.ecrituresPlan.filter((x) => x.ok && x.kv !== "unveraendert").length;
  pruefe("E5", "retour du réseau, deux onglets : la saisie est en base, écrite UNE fois", e5.base.tab === "20:45-04:45" && okE <= 1 && e5.versionSemaine[1] - e5.versionSemaine[0] <= 1, { base: e5.base, ecrituresOk: okE, versionSemaine: e5.versionSemaine, bandeauApres: e5.bandeauApres, bandeauOnglet2: e5.bandeauOnglet2 });
  mes.e5 = e5; mes.fremd = b.fremd.length;
} catch (e) { await b.schluss(); kaputt("sonde", e); }
mes.verdict = rot ? "ROUGE" : "VERT";
console.log("VERDICT", mes.verdict);
relevé("dispo-c-plan-echtzeit-langsam", mes);
await b.schluss(); process.exit(rot ? 1 : 0);
