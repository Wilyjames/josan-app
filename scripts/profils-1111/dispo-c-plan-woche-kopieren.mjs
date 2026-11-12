// ============================================================
//  PROFILS 1111 · Dispo · axe C · groupe plan — « WOCHE KOPIEREN → +7 TAGE » À DEUX DISPONENTEN.
//
//  `copyWeek` (src/legacy/App.jsx:2666-2715) bâtit la copie sur l'écran, refuse
//  « Zielwoche existiert bereits » seulement si l'ÉCRAN la connaît, garde contre
//  le double par `kopierRef` (local au navigateur), puis `persistAll` écrit
//  l'index des semaines ENTIER depuis l'écran (`writeIndex(d.weeks.map(tag))`,
//  App.jsx:2286) et la semaine neuve par `writeWeek` (sans fusion).
//
//  JOUÉ (dernière semaine du plan, la copie n'existe pas encore) :
//   K1 A et B cliquent « Woche kopieren » au même instant → la semaine neuve
//      existe UNE fois (index sans doublon, une seule série de Schichten),
//      le perdant est-il prévenu ?
//   K2 A copie, puis A modifie la copie (Uhrzeit) ; B (écran périmé : ne voit
//      pas encore la copie, temps réel coupé) copie à son tour → la saisie de
//      A sur la copie survit-elle ? B est-il prévenu ?
//   K3 double clic sur « Woche kopieren » (un seul Disponent) → 1 semaine.
//  ATTENDU : une semaine, une série de lignes, aucune saisie effacée en silence.
//  SORTIE : 0 vert, 1 rouge, 2 banc cassé.
//  USAGE : TZ=UTC DISPO_C_DIST=<build> node scripts/profils-1111/dispo-c-plan-woche-kopieren.mjs [--json <fichier>]
// ============================================================
import { bank, DISPO_A, DISPO_B, kaputt, warte, relevé } from "./dispo-c-lib.mjs";
import { zumPlan, toasts } from "./dispo-c-plan-gemein.mjs";

const b = await bank();
const mes = { faelle: [] }; let rot = false;
const pruefe = (fall, was, ok, detail) => { mes.faelle.push({ fall, was, ok, detail }); console.log(`${ok ? "  ok  " : "  ROT "} ${fall} · ${was} — ${JSON.stringify(detail)}`); if (!ok) rot = true; };
const index = async () => { const v = await b.kv("plan:index"); return (v && v.value) || []; };
const kopierKnopf = (k) => k.page.getByRole("button", { name: /Woche kopieren/ }).first();
const zurLetzten = async (k) => {
  for (let i = 0; i < 40; i++) {
    const n = k.page.getByRole("button", { name: "Nächste Woche" }).first();
    if (!(await n.count()) || await n.isDisabled().catch(() => true)) break;
    const vor = k.page.url(); await n.click(); await warte(250); if (k.page.url() === vor) break;
  }
  await k.ruhe(1500, 30000);
};
const ziel = async () => { const ix = await index(); return ix[ix.length - 1]; };
const zeilen = async (tag) => (await b.lesen("select count(*)::int n from public.schichten s join public.plan_wochen w on w.id = s.woche_id where w.tag = $1", [tag]).catch(() => [{ n: -1 }]))[0].n;
const kvWoche = async (tag) => { const v = await b.kv("plan:week:" + tag); return v ? { version: v.version, bloecke: (v.value.blocks || []).length, sids: [...new Set((v.value.blocks || []).flatMap((bl) => (bl.sid || []).flat()).filter(Boolean))].length, hat0505: JSON.stringify(v.value).includes("05:05-13:05") } : null; };
const tab0505 = async (tag) => (await b.lesen("select count(*)::int n from public.schichten s join public.plan_wochen w on w.id = s.woche_id where w.tag = $1 and s.uhrzeit_text = '05:05-13:05'", [tag]))[0].n;
const ohne = (l, n) => l.slice(n).filter((t) => !/Aus dem Wochenplan abgeleitet/.test(t));
try {
  const A = await b.kontext({ email: DISPO_A, name: "A" }); const B = await b.kontext({ email: DISPO_B, name: "B" });
  await Promise.all([A.anmelden(), B.anmelden()]);
  await zumPlan(A); await zumPlan(B);
  await zurLetzten(A); await zurLetzten(B);
  const ix0 = await index(); const letzte = ix0[ix0.length - 1];
  mes.start = { semaines: ix0.length, letzte };

  // ---------- K1 : les deux au même instant ----------
  let tA = (await toasts(A)).length, tB = (await toasts(B)).length;
  await Promise.all([kopierKnopf(A).click(), kopierKnopf(B).click()]);
  await A.ruhe(2500, 40000); await B.ruhe(2500, 40000);
  const ix1 = await index(); const neu = ix1.filter((t) => !ix0.includes(t));
  const k1 = { index: ix1.length, neu, doublons: ix1.length - new Set(ix1).size, zeilen: neu[0] ? await zeilen(neu[0]) : null, kv: neu[0] ? await kvWoche(neu[0]) : null,
    toastsA: ohne(await toasts(A), tA), toastsB: ohne(await toasts(B), tB) };
  console.log("  K1", JSON.stringify(k1));
  pruefe("K1", "une seule semaine neuve, index sans doublon", neu.length === 1 && k1.doublons === 0, { neu, doublons: k1.doublons });
  mes.k1 = k1;

  // ---------- K2 : A modifie la copie, B (périmé) copie à son tour ----------
  // on recopie depuis la NOUVELLE dernière semaine : A d'abord, puis A tape dans la copie
  b.relaisSchalter(false);
  await A.page.reload(); await A.page.waitForSelector("nav.side-nav, .side", { timeout: 120000 }); await A.ruhe(); await zumPlan(A); await zurLetzten(A);
  await B.page.reload(); await B.page.waitForSelector("nav.side-nav, .side", { timeout: 120000 }); await B.ruhe(); await zumPlan(B); await zurLetzten(B);
  const ix2a = await index();
  tA = (await toasts(A)).length; tB = (await toasts(B)).length;
  await kopierKnopf(A).click(); await A.ruhe(2500, 40000);
  const ix2b = await index(); const kopie = ix2b.filter((t) => !ix2a.includes(t))[0];
  let k2 = { kopie };
  if (kopie) {
    await zurLetzten(A);
    await A.page.locator("#wp-k-0-0 .wm-card").first().click(); await A.page.waitForSelector("input[data-anker=kasten-uhrzeit]", { timeout: 30000 });
    const f = A.page.locator("input[data-anker=kasten-uhrzeit]").first(); await f.fill("05:05-13:05"); await f.press("Tab"); await A.ruhe(2500, 40000);
    k2.nachA = await kvWoche(kopie); k2.zeilenNachA = await zeilen(kopie); k2.tabA = await tab0505(kopie);
        await kopierKnopf(B).click(); await B.ruhe(2500, 40000);
    k2.nachB = await kvWoche(kopie); k2.zeilenNachB = await zeilen(kopie); k2.tabB = await tab0505(kopie); k2.index = await index();
    k2.toastsB = ohne(await toasts(B), tB);
    const saisieA = !!(k2.nachA && k2.nachA.hat0505) || k2.tabA > 0; const reste = !!(k2.nachB && k2.nachB.hat0505) && k2.tabB > 0;
    console.log("  K2", JSON.stringify(k2));
    pruefe("K2", "la saisie de A sur la copie survit à la copie de B (ou B est arrêté et prévenu)", !saisieA || reste || k2.toastsB.some((x) => /existiert|ander|schneller|nicht gespeichert/i.test(x)), { saisieA, reste, toastsB: k2.toastsB, doublons: k2.index.length - new Set(k2.index).size });
    pruefe("K2", "index sans doublon", k2.index.length === new Set(k2.index).size, { n: k2.index.length });
  } else { console.log("  K2 non joué : la copie de A n'est pas née"); mes.nichtGespielt = ["K2"]; }
  mes.k2 = k2;
  b.relaisSchalter(true);

  // ---------- K3 : double clic ----------
  await A.page.reload(); await A.page.waitForSelector("nav.side-nav, .side", { timeout: 120000 }); await A.ruhe(); await zumPlan(A); await zurLetzten(A);
  const ix3a = await index();
  await kopierKnopf(A).dblclick(); await A.ruhe(2500, 40000);
  const ix3b = await index(); const neu3 = ix3b.filter((t) => !ix3a.includes(t));
  mes.k3 = { neu: neu3, doublons: ix3b.length - new Set(ix3b).size };
  pruefe("K3", "double clic : une semaine", neu3.length === 1 && mes.k3.doublons === 0, mes.k3);
  mes.fremd = b.fremd.length;
} catch (e) { await b.schluss(); kaputt("geste", e); }
relevé("plan-woche-kopieren", mes);
console.log(rot ? "VERDICT ROUGE" : "VERDICT VERT");
await b.schluss(); process.exit(rot ? 1 : 0);
