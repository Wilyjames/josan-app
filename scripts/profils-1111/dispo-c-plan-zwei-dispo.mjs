// ============================================================
//  PROFILS 1111 · Dispo · axe C · groupe plan — DEUX DISPONENTEN SUR LA MÊME SEMAINE (KW 46).
//
//  JOUÉ (A et B Einsatzleiter, deux contextes) :
//   Z1 même Kasten, MÊME champ : A pose l'Uhrzeit du Kasten 0 lundi, B (écran périmé :
//      temps réel coupé le temps du geste) en pose une AUTRE. Qui gagne ? Le perdant le sait-il ?
//   Z2 l'un supprime la Schicht que l'autre édite : A « × › OK, Schicht löschen » (Kasten 0 jeudi),
//      B (écran périmé) change son Uhrzeit.
//   (ordre joué : Z1, Z2, Z4, Z3)
//   Z3 l'un publie pendant que l'autre modifie : A « Plan an alle senden › Senden », B change une
//      Uhrzeit pendant l'envoi (la copie envoyée s'écrit dans la semaine).
//   Z4 les DEUX publient au même instant : combien de Mitteilungen par homme ?
//  ATTENDU : même champ → le perdant le SAIT (porte des conflits ou toast) ; rien n'est écrasé en
//   silence ; une Schicht supprimée ne revient pas sans un mot et l'édition perdue se dit ;
//   l'envoi ne défait pas la saisie de l'autre ; 1 Mitteilung par homme, pas 2.
//  SORTIE : 0 vert, 1 rouge, 2 banc cassé.
//  USAGE : TZ=UTC DISPO_C_DIST=<dist> node scripts/profils-1111/dispo-c-plan-zwei-dispo.mjs [--json <fichier>]
// ============================================================
import { bank, DISPO_A, DISPO_B, kaputt, warte, relevé } from "./dispo-c-lib.mjs";
import { TAG, zumPlan, kastenOeffnen, feld, feldSetzen, standLesen, uhr, toasts, planSchreibungen, istPlanSchreiben } from "./dispo-c-plan-gemein.mjs";

const b = await bank();
const mes = { faelle: [] }; let rot = false;
const pruefe = (fall, was, ok, detail) => { mes.faelle.push({ fall, was, ok, detail }); console.log(`${ok ? "  ok  " : "  ROT "} ${fall} · ${was} — ${JSON.stringify(detail)}`); if (!ok) rot = true; };
const karteZeit = (k, bi, ti) => k.page.locator(`#wp-k-${bi}-${ti} .wm-zeit`).first().innerText({ timeout: 3000 }).catch(() => null);
const konfliktTuer = (k) => k.page.locator("[data-anker='plan-konflikte-tuer']").first().innerText({ timeout: 1500 }).then((t) => t.replace(/\s+/g, " ").replace(/Kasten „[^“]*“/g, "Kasten „…“").slice(0, 420)).catch(() => null);
const neueToasts = async (k, ab) => (await toasts(k)).slice(ab);
try {
  const A = await b.kontext({ email: DISPO_A, name: "A" }); const B = await b.kontext({ email: DISPO_B, name: "B" });
  await Promise.all([A.anmelden(), B.anmelden()]);
  await zumPlan(A); await zumPlan(B);

  // ---------- Z1 : même Kasten, même champ ----------
  b.relaisSchalter(false);
  let tA = (await toasts(A)).length, tB = (await toasts(B)).length; let nA = A.anfragen.length, nB = B.anfragen.length;
  await kastenOeffnen(A, 0, 0); await feldSetzen(A, "kasten-uhrzeit", "06:00-14:00"); await A.ruhe(2500, 40000);
  await kastenOeffnen(B, 0, 0); await feldSetzen(B, "kasten-uhrzeit", "08:30-16:30"); await B.ruhe(2500, 40000);
  b.relaisSchalter(true);
  let st = await standLesen(b);
  const z1 = { base: uhr(st, 0, 0), A: planSchreibungen(A, nA), B: planSchreibungen(B, nB), toastsB: (await neueToasts(B, tB)).filter((x) => !/^plan\|/.test(x)), porteConflitsB: await konfliktTuer(B), ecranB: { champ: await feld(B, "kasten-uhrzeit").inputValue().catch(() => null), carte: await karteZeit(B, 0, 0) } };
  console.log("  Z1", JSON.stringify(z1));
  const gagnant = z1.base.tab === "06:00-14:00" ? "A (premier)" : z1.base.tab === "08:30-16:30" ? "B (second)" : "aucun";
  const perdantPrevenu = !!z1.porteConflitsB || z1.toastsB.some((x) => /ander|Konflikt|inzwischen|zusammengef/i.test(x));
  pruefe("Z1", `même champ : gagnant = ${gagnant} ; l'écran de B dit le conflit`, perdantPrevenu, { base: z1.base, porteConflitsB: z1.porteConflitsB, toastsB: z1.toastsB });
  pruefe("Z1", "tables et copie KV d'accord", z1.base.tab === z1.base.kv, z1.base);
  pruefe("Z1", "l'écran de B montre ce que la base tient (pas de valeur fantôme)", z1.ecranB.carte === z1.base.tab || !!z1.porteConflitsB, z1.ecranB);
  mes.z1 = { ...z1, gagnant };
  // B tranche : « meine Eingabe behalten » — sa valeur part-elle, la porte se ferme-t-elle ?
  nB = B.anfragen.length;
  const meins = B.page.locator("[data-anker='plan-konflikte-tuer'] button.pk-knopf").first();
  if (await meins.count()) { await meins.click(); await B.ruhe(2500, 40000); }
  st = await standLesen(b);
  const z1b = { base: uhr(st, 0, 0), B: planSchreibungen(B, nB), porteApres: await konfliktTuer(B) };
  console.log("  Z1 (choix de B)", JSON.stringify(z1b));
  pruefe("Z1", "B choisit « meine Eingabe » : sa valeur est en base, la porte des conflits est vide", z1b.base.tab === "08:30-16:30" && z1b.base.kv === "08:30-16:30" && !z1b.porteApres, z1b);
  mes.z1.choix = z1b;
  await A.ruhe(2000, 20000);

  // ---------- Z2 : A supprime la Schicht que B édite ----------
  await kastenOeffnen(B, 0, 3);               // B ouvre le Kasten de jeudi AVANT la suppression
  b.relaisSchalter(false);
  tA = (await toasts(A)).length; tB = (await toasts(B)).length; nA = A.anfragen.length; nB = B.anfragen.length;
  const nSchVor = (await standLesen(b)).schichten.filter((s) => s.u).length;
  await A.page.keyboard.press("Escape").catch(() => {});
  await A.page.locator("#wp-k-0-3 [data-anker='einsatzleiter-plan-schicht-supprimer']").first().click();
  await A.page.getByRole("button", { name: "OK, Schicht löschen" }).click(); await A.ruhe(2500, 40000);
  let stMid = await standLesen(b);
  await feldSetzen(B, "kasten-uhrzeit", "10:00-18:00"); await B.ruhe(2500, 40000);
  b.relaisSchalter(true);
  st = await standLesen(b);
  const z2 = { apresSuppression: uhr(stMid, 0, 3), apresEdition: uhr(st, 0, 3), schichtenAvecUhrzeit: [nSchVor, stMid.schichten.filter((s) => s.u).length, st.schichten.filter((s) => s.u).length], A: planSchreibungen(A, nA), B: planSchreibungen(B, nB), toastsB: (await neueToasts(B, tB)).filter((x) => !/^plan\|/.test(x)), porteConflitsB: await konfliktTuer(B), toastsA: (await neueToasts(A, tA)).filter((x) => !/^plan\|/.test(x)) };
  console.log("  Z2", JSON.stringify(z2));
  const revenue = !!z2.apresEdition.tab; const ditB = !!z2.porteConflitsB || z2.toastsB.some((x) => /gelöscht|ander|Konflikt|inzwischen|nicht gespeichert/i.test(x));
  pruefe("Z2", revenue ? "la Schicht supprimée par A REVIENT avec l'Uhrzeit de B : quelqu'un l'apprend" : "la Schicht reste supprimée : B apprend que sa saisie n'est pas partie", ditB, { base: z2.apresEdition, porteConflitsB: z2.porteConflitsB, toastsB: z2.toastsB });
  mes.z2 = { ...z2, schichtRevenue: revenue };
  await A.ruhe(2500, 30000); await B.ruhe(2500, 30000);

  const msgsStand = async () => { const v = await b.kv("state:msgs"); const l = Array.isArray(v && v.value) ? v.value : []; return { version: v ? v.version : null, n: l.length, liste: l }; };
  const waStand = async () => { const v = await b.kv("state:wa"); return { version: v ? v.version : null, n: v ? Object.keys(v.value || {}).filter((k) => k.includes(TAG)).length : 0 }; };
  const notifStand = async () => { const v = await b.kv("state:notifv2"); const l = v ? (Array.isArray(v.value) ? v.value : (v.value.liste || v.value.items || [])) : []; return { version: v ? v.version : null, n: l.length }; };
  const senden = async (k) => {
    const knopf = k.page.locator("button.linkbtn").filter({ hasText: "Plan an alle senden" }).first();
    await knopf.scrollIntoViewIfNeeded(); await knopf.click();
    await k.page.getByRole("button", { name: "Senden", exact: true }).click();
  };
  // ---------- Z4 : A et B publient au même instant ----------
  await A.ruhe(2500, 30000); await B.ruhe(2500, 30000);
  const m2 = await msgsStand(); const nf2 = await notifStand();
  const knopfDa = async (k) => k.page.locator("button.linkbtn").filter({ hasText: "Plan an alle senden" }).count();
  const da = [await knopfDa(A), await knopfDa(B)];
  if (da[0] && da[1]) {
    nA = A.anfragen.length; nB = B.anfragen.length;
    await Promise.all([senden(A), senden(B)]);
    await A.ruhe(3000, 40000); await B.ruhe(3000, 40000);
    const m3 = await msgsStand(); const nf3 = await notifStand();
    const neu = m3.liste.slice(m2.n); const proHomme = {}; for (const x of neu) proHomme[x.maId] = (proHomme[x.maId] || 0) + 1;
    const z4 = { mitteilungenNeu: neu.length, hommesServis: Object.keys(proHomme).length, maxParHomme: Math.max(0, ...Object.values(proHomme)), clochesNeu: nf3.n - nf2.n, versionMsgs: [m2.version, m3.version] };
    console.log("  Z4", JSON.stringify(z4));
    pruefe("Z4", "deux envois simultanés : 1 Mitteilung par homme, pas 2", z4.maxParHomme <= 1, z4);
    mes.z4 = z4;
  } else { mes.z4 = { nonJoué: "bouton « Plan an alle senden » absent (personne à servir)", boutons: da }; console.log("  Z4 NON JOUÉ", JSON.stringify(mes.z4)); }
  // ---------- Z3 : A publie pendant que B modifie ----------
  // B change d'abord une Uhrzeit : l'homme de ce Kasten a un plan « veraltet », il y a de nouveau quelqu'un à servir
  await kastenOeffnen(B, 1, 4); await feldSetzen(B, "kasten-uhrzeit", "21:15-05:15"); await B.ruhe(2500, 40000); await A.ruhe(2500, 30000);
  const m0 = await msgsStand(); const w0 = await waStand(); const nf0 = await notifStand();
  tA = (await toasts(A)).length; tB = (await toasts(B)).length; nA = A.anfragen.length; nB = B.anfragen.length;
  const pKopie = A.porte(istPlanSchreiben, "vor", { einmal: true });      // la copie envoyée de A est retenue…
  await senden(A); await pKopie.gesehenP;
  await kastenOeffnen(B, 1, 5); await feldSetzen(B, "kasten-uhrzeit", "12:45-20:45"); await B.ruhe(2500, 40000);   // …B modifie pendant ce temps
  pKopie.auf(); await A.ruhe(3000, 40000); await B.ruhe(2000, 30000);
  st = await standLesen(b); const m1 = await msgsStand(); const w1 = await waStand(); const nf1 = await notifStand();
  const kopien = st.kvBlocks.reduce((n, bl) => n + JSON.stringify(bl).split('"gesendet"').length - 1, 0);
  const z3 = { uhrzeitB: uhr(st, 1, 5), A: planSchreibungen(A, nA), B: planSchreibungen(B, nB), mitteilungenNeu: m1.n - m0.n, waEintraege: [w0.n, w1.n], cloches: [nf0.n, nf1.n], toastsA: (await neueToasts(A, tA)).filter((x) => !/^plan\|/.test(x)).map((x) => x.replace(/\d+ Mitarbeiter/, "N Mitarbeiter").slice(0, 120)) };
  console.log("  Z3", JSON.stringify(z3));
  pruefe("Z3", "la saisie de B pendant l'envoi de A est en base (table et KV)", z3.uhrzeitB.tab === "12:45-20:45" && z3.uhrzeitB.kv === "12:45-20:45", z3.uhrzeitB);
  pruefe("Z3", "la copie envoyée de A est écrite, ou son refus est DIT à l'écran (une Mitteilung identique à la dernière n'est pas réécrite : 0 neuve est permis)", w1.n >= w0.n && (z3.A.every((x) => x.ok) || z3.toastsA.some((x) => /^err/.test(x))), { mitteilungenNeu: z3.mitteilungenNeu, wa: z3.waEintraege, A: z3.A, toastsA: z3.toastsA });
  mes.z3 = z3;

  mes.fremd = b.fremd.length;
} catch (e) { await b.schluss(); kaputt("sonde", e); }
mes.verdict = rot ? "ROUGE" : "VERT";
console.log("VERDICT", mes.verdict);
relevé("dispo-c-plan-zwei-dispo", mes);
await b.schluss(); process.exit(rot ? 1 : 0);
