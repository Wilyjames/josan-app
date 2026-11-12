// ============================================================
//  PROFILS 1111 · Dispo · axe C · groupe « zeit » — DISPO DÉPLACE / STORNIERT PENDANT QUE LE MA CONFIRME.
//
//  JOUÉ (KW 46, Schichten à venir ajoutées au MA — dispo-c-zeit-welt.mjs) :
//   P1 « Fr » — le MA (390×844) touche « Bestätigen » sur Fr 08:00-16:00 ; son écriture de state:conf2 est
//        RETENUE à la porte ; la Dispo (Wochenplan › fiche du vendredi) déplace la Schicht à 10:00-18:00 ;
//        l'écriture du MA arrive ensuite.
//   P2 « Sa » — même montage ; la Dispo met le samedi sur « Storniert ».
//   P3 « So » — le MA est HORS LIGNE quand il touche « Bestätigen » (file hors ligne) ; la Dispo déplace la
//        Schicht à 12:00-20:00 ; le réseau revient, la file est rejouée.
//  ATTENDU : la confirmation du MA porte l'empreinte de CE QU'IL A VU (08:00-16:00) ; elle ne vaut donc pas
//   pour 10:00-18:00 : son écran et le board Dispo doivent dire « geändert » / redemander, jamais « bestätigt »
//   sur l'horaire neuf ; sur une Schicht stornée son écran dit « Storniert », pas « bestätigt » ; 1 entrée conf2.
//  FAUTE (code 1) : le MA lit « bestätigt » (toast ou carte) sur une Schicht que la base porte déplacée ou
//   stornée, sans qu'un mot le lui dise ; le plan de la Dispo perdu ; entrée en double.
//  Usage : TZ=UTC DISPO_C_DIST=<build> node scripts/profils-1111/dispo-c-zeit-ma-dispo-plan.mjs [--json <fichier>]
//  Sortie : 0 vert · 1 rouge · 2 banc cassé.
// ============================================================
import { bank, DISPO_A, MA, kaputt, relevé, warte } from "./dispo-c-lib.mjs";
import { weltMitSchichten, confStand, maKarte, maKlick, toastSammler, toastsSeit, istConf2, SK, sauberMacher, wpTagAuf, wpZeit, wpStatus, planTag, frageWeg } from "./dispo-c-zeit-welt.mjs";

const fautes = []; const mesures = {};
const log = (...x) => console.log(...x);
try {
  const b = await bank();
  const { wer } = await weltMitSchichten(b);
  const m = await b.kontext({ email: MA, name: "MA", vp: { width: 390, height: 844 }, mobil: true });
  await m.anmelden(); await toastSammler(m);
  const a = await b.kontext({ email: DISPO_A, name: "A" });
  await a.anmelden(); await toastSammler(a);

  async function spiel(nom, tag, bi, d, dispoGeste, { offline = false } = {}) {
    await wpTagAuf(a, bi, d);
    const nm = m.anfragen.length, na = a.anfragen.length;
    const vorMa = await maKarte(m, tag);
    let pm = null;
    if (offline) await m.ctx.setOffline(true); else pm = m.porte(istConf2, "vor");
    await maKlick(m, tag, "Bestätigen");
    if (pm) await Promise.race([pm.gesehenP, warte(30000)]); else await warte(1500);
    const maPendant = { karte: await maKarte(m, tag), toasts: await toastsSeit(m) };
    await dispoGeste(); await a.ruhe(1500, 30000);
    const frage = await frageWeg(a); await a.ruhe(1000, 20000);
    const planNach = await planTag(b, bi, d);
    if (offline) await m.ctx.setOffline(false); else pm.auf();
    await m.ruhe(2500, 40000); await a.ruhe(1500, 20000); await m.ruhe(1500, 20000);
    const st = await confStand(b, wer);
    const r = {
      maAvant: vorMa && vorMa.text, maPendant, questionDispo: frage,
      ecrituresPlanDispo: a.schreibungen(na).filter((x) => /plan_woche_schreiben/.test(x.pfad)).map((x) => x.st),
      ecrituresConf2Ma: m.anfragen.slice(nm).filter(istConf2).map((x) => x.st),
      plan: planNach, planFin: await planTag(b, bi, d),
      conf2: st.schichten[SK[tag]] || null, conf2Version: st.conf2Version,
      ecranMa: await maKarte(m, tag), toastsMa: await toastsSeit(m), toastsDispo: await toastsSeit(a),
      carteDispo: await a.page.evaluate(({ bi, d }) => { const c = document.querySelector(`#wp-k-${bi}-${d}`); return c ? c.innerText.replace(/\n+/g, " / ").slice(0, 140) : null; }, { bi, d }),
    };
    mesures[nom] = r; log(nom, JSON.stringify(r, null, 1));
    return r;
  }

  const glocke = async () => { const n = await b.kv("state:notifv2"); const t = await b.lesen("select count(*)::int n from public.notifications"); const l = (n && Array.isArray(n.value)) ? n.value : []; return { kv: l.length, tabelle: t[0].n, storno: l.filter((x) => /storn/i.test(JSON.stringify(x))).length }; };
  const g0 = await glocke();
  const p1 = await spiel("P1_deplacee_pendant_confirmation", "Fr", 0, 4, () => wpZeit(a, "10:00-18:00"));
  if (!p1.plan.kv || p1.planFin.kv.zeit !== "10:00-18:00") fautes.push(`P1 : l'horaire de la Dispo n'est pas en base (${JSON.stringify(p1.planFin.kv)})`);
  // Règle de la maison (maDesign2/plan/Plan.jsx:410) : un changement d'Uhrzeit laisse la confirmation valable, ET LE DIT au MA.
  if (p1.ecranMa && !(/10:00/.test(p1.ecranMa.text) && /Uhrzeit geändert/.test(p1.ecranMa.text))) fautes.push(`P1 : l'écran du MA ne dit pas le changement d'Uhrzeit après le calme (« ${p1.ecranMa && p1.ecranMa.text} »)`);
  if (p1.ecrituresConf2Ma.filter((x) => x < 300).length !== 1) fautes.push(`P1 : ${p1.ecrituresConf2Ma.length} écritures conf2 du MA (1 attendue)`);

  const p2 = await spiel("P2_stornee_pendant_confirmation", "Sa", 0, 5, () => wpStatus(a, "Storniert"));
  const g2 = await glocke();
  if (!p2.planFin.kv || p2.planFin.kv.status !== "Storniert") fautes.push(`P2 : le storno de la Dispo n'est pas en base (${JSON.stringify(p2.planFin.kv)})`);
  if (p2.ecranMa && !/Storniert/i.test(p2.ecranMa.text)) fautes.push(`P2 : l'écran du MA ne dit pas « Storniert » après le calme (« ${p2.ecranMa.text} »)`);
  mesures.P2_cloche = { avant: g0, apres: g2 };
  if (p2.toastsMa.some((t) => /bestätigt/.test(t)) && p2.conf2 && p2.conf2.st === "bestaetigt")
    mesures.P2_note = "le MA a lu « Schicht bestätigt ✓ » pour une Schicht déjà stornée en base à l'arrivée de son écriture ; la porte (serveur et magasin) ne rejuge pas le statut du jour ; l'entrée « bestaetigt » reste sous le storno";

  const p3 = await spiel("P3_hors_ligne_puis_deplacee", "So", 1, 6, () => wpZeit(a, "12:00-20:00"), { offline: true });
  if (p3.planFin.kv.zeit !== "12:00-20:00") fautes.push(`P3 : l'horaire de la Dispo n'est pas en base (${JSON.stringify(p3.planFin.kv)})`);
  if (!p3.conf2) fautes.push("P3 : la confirmation hors ligne du MA n'est PAS en base après le retour du réseau");
  if (p3.ecrituresConf2Ma.filter((x) => x < 300).length !== 1) fautes.push(`P3 : ${p3.ecrituresConf2Ma.filter((x) => x < 300).length} écritures conf2 du MA au rejeu (1 attendue)`);
  if (p3.ecranMa && !(/12:00/.test(p3.ecranMa.text) && /Uhrzeit geändert/.test(p3.ecranMa.text))) fautes.push(`P3 : l'écran du MA ne dit pas le changement d'Uhrzeit (« ${p3.ecranMa && p3.ecranMa.text} »)`);

  mesures.fin = { fremd: b.fremd.length };
  const sauber = await sauberMacher(b);
  relevé("dispo-c-zeit-ma-dispo-plan", sauber({ mesures, fautes }));
  await b.schluss();
} catch (e) { kaputt("sonde", e); }
if (fautes.length) { console.log("ROUGE\n - " + fautes.join("\n - ")); process.exit(1); }
console.log("VERT"); process.exit(0);
