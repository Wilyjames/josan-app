// ============================================================
//  PROFILS 1111 · Dispo · axe C · groupe plan — PREUVE DE P091-1 À DEUX DISPONENTEN.
//
//  JOUÉ (Wochenplan KW 46, deux Einsatzleiter A et B, deux contextes) :
//   Le temps réel est COUPÉ entre les deux écrans (relaisSchalter(false)) : celui
//   qui écrit en second tient donc un écran et une base PÉRIMÉS, et son écriture
//   passe par la fusion à trois voies (planMerge.blockFusion) — le chemin de P091-1.
//   ① A pose une Sollbesetzung sur la Baustelle du Kasten 0 ; B (écran périmé) change
//      l'Uhrzeit du même Kasten (lundi), puis l'Uhrzeit d'un AUTRE Kasten.
//   ② ordre inverse sur le Kasten 1 : B (Uhrzeit) d'abord, A (écran périmé) pose le Soll.
//   ③ B change l'Uhrzeit du Kasten 0 (mardi) ; A (écran périmé) fait « ＋ Früh ›
//      Schichten anlegen » (pose Spur + Zeile sur le Kasten 0).
//   ④ B change l'Uhrzeit du Kasten 0 (jeudi) ; A (écran périmé) fait « ＋ Spät › Schichten
//      anlegen » (crée UNE ligne neuve de la même Zeile, Spur S).
//   (La course dans la fenêtre lecture→écriture est une AUTRE sonde : dispo-c-plan-kasten-wettlauf.mjs.)
//  ATTENDU : Soll (sl), Spur (sp), Zeile (zl) ET les Uhrzeiten survivent, dans
//   plan_bloecke.kasten / schichten ET dans la copie KV plan:week:<tag>.
//  SORTIE : 0 vert (P091-1 prouvée corrigée), 1 rouge, 2 banc cassé.
//  USAGE : TZ=UTC DISPO_C_DIST=<dist> node scripts/profils-1111/dispo-c-plan-soll-spur-zwei.mjs [--json <fichier>]
// ============================================================
import { bank, DISPO_A, DISPO_B, kaputt, warte, relevé } from "./dispo-c-lib.mjs";
import { zumPlan, kastenOeffnen, feldSetzen, standLesen, uhr, warnungen, planSchreibungen } from "./dispo-c-plan-gemein.mjs";

const b = await bank();
const mes = { faelle: [] }; let rot = false;
const pruefe = (fall, was, ok, detail) => { mes.faelle.push({ fall, was, ok, detail }); console.log(`${ok ? "  ok  " : "  ROT "} ${fall} · ${was} — ${JSON.stringify(detail)}`); if (!ok) rot = true; };
try {
  const A = await b.kontext({ email: DISPO_A, name: "A" }); const B = await b.kontext({ email: DISPO_B, name: "B" });
  await Promise.all([A.anmelden(), B.anmelden()]);
  await zumPlan(A); await zumPlan(B);
  b.relaisSchalter(false);
  const kb = (st, i) => (st.kvBlocks[i] || {}); const tb = (st, i) => ((st.bloecke.find((x) => x.i === i) || {}).kasten || {});
  const sollSetzen = async (k, bi, fn) => {
    await k.page.locator(`section#wp-l-k${bi} [data-anker='wochenplan.soll']`).first().click();
    const m = k.page.locator("[data-anker='wochenplan.soll-bogen']"); await m.waitFor();
    await m.locator(".jw-knopf").click(); await k.page.getByRole("option", { name: fn, exact: true }).click();
    await m.locator("[data-anker='wochenplan.soll-ok']").click();
  };
  const st0 = await standLesen(b);
  console.log("AVANT", JSON.stringify({ kvVersion: st0.kvVersion, nBloecke: st0.nBloecke, nSchichten: st0.nSchichten, kastenFelder: Object.keys(tb(st0, 0)) }));

  // ---------- ① A Soll, puis B (écran périmé) Uhrzeit du même Kasten ----------
  let nA = A.anfragen.length, nB = B.anfragen.length;
  await sollSetzen(A, 0, "100 SI"); await A.ruhe(2500, 40000);
  await kastenOeffnen(B, 0, 0); await feldSetzen(B, "kasten-uhrzeit", "06:30-14:30"); await B.ruhe(2500, 40000);
  // B : un autre Kasten (bloc 1, samedi)
  await kastenOeffnen(B, 1, 5); await feldSetzen(B, "kasten-uhrzeit", "13:00-21:00"); await B.ruhe(2500, 40000);
  let st = await standLesen(b);
  pruefe("①", "Soll du Kasten 0 en table", JSON.stringify(tb(st, 0)).includes("100 SI"), { sl_tab: tb(st, 0).sl ?? tb(st, 0).soll ?? null });
  pruefe("①", "Soll du Kasten 0 en copie KV", JSON.stringify(kb(st, 0).sl || null).includes("100 SI"), { sl_kv: kb(st, 0).sl ?? null });
  pruefe("①", "Uhrzeit de B (même Kasten)", uhr(st, 0, 0).tab === "06:30-14:30" && uhr(st, 0, 0).kv === "06:30-14:30", uhr(st, 0, 0));
  pruefe("①", "Uhrzeit de B (autre Kasten)", uhr(st, 1, 5).tab === "13:00-21:00" && uhr(st, 1, 5).kv === "13:00-21:00", uhr(st, 1, 5));
  console.log("  écritures A", JSON.stringify(planSchreibungen(A, nA)), "B", JSON.stringify(planSchreibungen(B, nB)));
  mes.eins = { A: planSchreibungen(A, nA), B: planSchreibungen(B, nB), kvVersion: st.kvVersion };

  // ---------- ② ordre inverse, Kasten 1 : B d'abord, A (Soll) sur écran périmé ----------
  await A.ruhe(2000, 30000); await B.ruhe(2000, 30000);
  nA = A.anfragen.length; nB = B.anfragen.length;
  await kastenOeffnen(B, 1, 4); await feldSetzen(B, "kasten-uhrzeit", "21:30-05:30"); await B.ruhe(2500, 40000);
  await sollSetzen(A, 1, "300 SAS"); await A.ruhe(2500, 40000);
  st = await standLesen(b);
  pruefe("②", "Soll du Kasten 1 en table (A sur base périmée)", JSON.stringify(tb(st, 1)).includes("300 SAS"), { sl_tab: tb(st, 1).sl ?? tb(st, 1).soll ?? null });
  pruefe("②", "Soll du Kasten 1 en copie KV", JSON.stringify(kb(st, 1).sl || null).includes("300 SAS"), { sl_kv: kb(st, 1).sl ?? null });
  pruefe("②", "Uhrzeit de B (même Kasten)", uhr(st, 1, 4).tab === "21:30-05:30" && uhr(st, 1, 4).kv === "21:30-05:30", uhr(st, 1, 4));
  pruefe("②", "le Soll de ① est toujours là", JSON.stringify(kb(st, 0).sl || null).includes("100 SI"), { sl_kv: kb(st, 0).sl ?? null });
  console.log("  écritures A", JSON.stringify(planSchreibungen(A, nA)), "B", JSON.stringify(planSchreibungen(B, nB)));
  mes.zwei = { A: planSchreibungen(A, nA), B: planSchreibungen(B, nB), kvVersion: st.kvVersion };

  // ---------- ③ Spur + Zeile : A « ＋ Früh › Schichten anlegen », B Uhrzeit du Kasten 0 mardi ; B d'abord ----------
  await A.ruhe(2000, 30000); await B.ruhe(2000, 30000);
  const nBl = st.nBloecke;
  nA = A.anfragen.length; nB = B.anfragen.length;
  await kastenOeffnen(B, 0, 1); await feldSetzen(B, "kasten-uhrzeit", "19:30-04:00"); await B.ruhe(2500, 40000);
  const schichtAnlegen = async (k, bi, titel) => {
    await k.page.locator("section.wm-linie").nth(bi).locator(".wm-schicht-tuer button").filter({ hasText: titel }).first().click();
    const sb = k.page.locator("[data-anker='wochenplan.schichten-bogen']"); await sb.waitFor();
    await sb.locator("[data-anker='wochenplan.schichten-ok']").click(); await k.ruhe(2500, 40000);
  };
  await schichtAnlegen(A, 0, "Früh");
  st = await standLesen(b);
  const k0 = kb(st, 0); const neuK = st.kvBlocks.filter((x, i) => i !== 0 && x && x.zl && x.zl === k0.zl);
  pruefe("③", "Spur du Kasten de départ (sp) en table et en KV", !!k0.sp && !!(tb(st, 0).sp || tb(st, 0).spur), { sp_kv: k0.sp ?? null, sp_tab: tb(st, 0).sp ?? tb(st, 0).spur ?? null });
  pruefe("③", "Zeile du Kasten de départ (zl) en table et en KV", !!k0.zl && !!(tb(st, 0).zl || tb(st, 0).zeile), { zl_kv: !!k0.zl, zl_tab: !!(tb(st, 0).zl || tb(st, 0).zeile) });
  pruefe("③", "aucun Kasten créé en trop (le premier « ＋ Früh » donne sa Spur au Kasten de départ)", st.nBloecke === nBl && neuK.length === 0, { blocsAvant: nBl, blocsAprès: st.nBloecke });
  pruefe("③", "Uhrzeit de B (même Kasten, mardi)", uhr(st, 0, 1).tab === "19:30-04:00" && uhr(st, 0, 1).kv === "19:30-04:00", uhr(st, 0, 1));
  pruefe("③", "Soll ① et ② toujours là", JSON.stringify(k0.sl || null).includes("100 SI") && JSON.stringify(kb(st, 1).sl || null).includes("300 SAS"), { sl0: k0.sl ?? null, sl1: kb(st, 1).sl ?? null });
  pruefe("③", "Uhrzeiten de ① et ② toujours là", uhr(st, 0, 0).kv === "06:30-14:30" && uhr(st, 1, 5).kv === "13:00-21:00" && uhr(st, 1, 4).kv === "21:30-05:30", { a: uhr(st, 0, 0).kv, b: uhr(st, 1, 5).kv, c: uhr(st, 1, 4).kv });
  console.log("  écritures A", JSON.stringify(planSchreibungen(A, nA)), "B", JSON.stringify(planSchreibungen(B, nB)));
  mes.drei = { A: planSchreibungen(A, nA), B: planSchreibungen(B, nB), kvVersion: st.kvVersion, nBloecke: st.nBloecke };
  // ---------- ④ ligne neuve : B Uhrzeit du Kasten 0 (jeudi) ; A (écran périmé) « ＋ Spät › Schichten anlegen » ----------
  nA = A.anfragen.length; nB = B.anfragen.length;
  await kastenOeffnen(B, 0, 3); await feldSetzen(B, "kasten-uhrzeit", "09:00-17:00"); await B.ruhe(2500, 40000);
  await schichtAnlegen(A, 0, "Spät");
  st = await standLesen(b);
  const k0b = kb(st, 0); const neu2 = st.kvBlocks.map((x, i) => ({ x, i })).filter(({ x, i }) => i !== 0 && x && x.zl && x.zl === k0b.zl);
  const neuTab = neu2[0] ? tb(st, neu2[0].i) : {};
  pruefe("④", "UNE ligne neuve, même Zeile, Spur S — en KV et en table", st.nBloecke === nBl + 1 && neu2.length === 1 && neu2[0].x.sp === "S" && (neuTab.sp || neuTab.spur) === "S" && !!(neuTab.zl || neuTab.zeile), { blocsAvant: nBl, blocsAprès: st.nBloecke, memeZeile: neu2.length, sp_kv: neu2[0] ? neu2[0].x.sp : null, sp_tab: neuTab.sp ?? neuTab.spur ?? null });
  pruefe("④", "la ligne neuve hérite du Soll de la Baustelle ?", true, { sl_neu: neu2[0] ? (neu2[0].x.sl ?? null) : null });
  pruefe("④", "Kasten de départ : Spur F, Zeile, Soll gardés", k0b.sp === "F" && !!k0b.zl && JSON.stringify(k0b.sl || null).includes("100 SI"), { sp: k0b.sp ?? null, zl: !!k0b.zl, sl: k0b.sl ?? null });
  pruefe("④", "Uhrzeit de B (jeudi)", uhr(st, 0, 3).tab === "09:00-17:00" && uhr(st, 0, 3).kv === "09:00-17:00", uhr(st, 0, 3));
  console.log("  écritures A", JSON.stringify(planSchreibungen(A, nA)), "B", JSON.stringify(planSchreibungen(B, nB)));
  mes.vier = { A: planSchreibungen(A, nA), B: planSchreibungen(B, nB), kvVersion: st.kvVersion, nBloecke: st.nBloecke };
  // tables = copie KV ?
  const gleich = st.bloecke.every((x) => JSON.stringify((x.kasten || {}).sl ?? null) === JSON.stringify(kb(st, x.i).sl ?? null));
  pruefe("fin", "tables et copie KV d'accord sur le Soll de chaque Kasten", gleich, { nBloecke: st.nBloecke, kvBlocks: st.kvBlocks.length });
  mes.warnA = (await warnungen(A)).treffer; mes.warnB = (await warnungen(B)).treffer;
  console.log("AVERTISSEMENTS A", JSON.stringify(mes.warnA), "B", JSON.stringify(mes.warnB));
  mes.konsole = { A: A.konsole.length, B: B.konsole.length }; mes.fremd = b.fremd.length;
} catch (e) { await b.schluss(); kaputt("sonde", e); }
mes.verdict = rot ? "ROUGE" : "VERT — P091-1 prouvée corrigée à deux Disponenten";
console.log("VERDICT", mes.verdict);
relevé("dispo-c-plan-soll-spur-zwei", mes);
await b.schluss(); process.exit(rot ? 1 : 0);
