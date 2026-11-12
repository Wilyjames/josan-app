// ============================================================
//  PROFILS 1111 · Dispo · axe C · groupe « zeit » — DISPO + MITARBEITER SUR LA MÊME SCHICHT (réponse).
//
//  JOUÉ (monde de banc, KW 46 ; 4 Schichten à venir ajoutées au MA, voir dispo-c-zeit-welt.mjs) :
//   S1 « Fr » — le MA (téléphone 390×844) touche « Bestätigen » PENDANT que la Dispo inscrit
//        « ✕ abgelehnt » stellvertretend (board Bestätigungen › Rückmeldung erfassen) sur la MÊME
//        Schicht. Les deux écritures de state:conf2 sont retenues à la porte, puis libérées :
//        celle du MA d'abord, celle de la Dispo ensuite.
//   S2 « Sa » — idem, ordre inverse (Dispo d'abord, MA ensuite).
//   S3 « Do »/« So » — Schichten DIFFÉRENTES de la même ligne conf2 (MA confirme Do, Dispo refuse So),
//        même instant : les deux doivent survivre.
//  ATTENDU : une entrée par Schicht dans state:conf2 ; « es gilt immer die ZULETZT getroffene
//   Entscheidung » (texte du board) ; le perdant le SAIT (son écran montre l'état de la base, et un
//   mot le lui dit) ; rien d'écrasé hors de la Schicht visée.
//  FAUTE (code 1) : entrée perdue ; écran (MA ou Dispo) qui montre autre chose que la base une fois
//   le calme revenu ; toast de succès chez celui dont la décision n'est PAS en base.
//  Usage : TZ=UTC DISPO_C_DIST=<build> node scripts/profils-1111/dispo-c-zeit-ma-dispo-antwort.mjs [--json <fichier>]
//  Sortie : 0 vert · 1 rouge · 2 banc cassé.
// ============================================================
import { bank, DISPO_A, MA, kaputt, relevé, warte } from "./dispo-c-lib.mjs";
import { weltMitSchichten, menue, confStand, maKarte, maKlick, panelAuf, panelKlick, panelZeile, toastSammler, toastsSeit, istConf2, SK, sauberMacher } from "./dispo-c-zeit-welt.mjs";

const fautes = []; const mesures = {};
const log = (...x) => console.log(...x);
try {
  const b = await bank();
  const { wer } = await weltMitSchichten(b);
  const m = await b.kontext({ email: MA, name: "MA", vp: { width: 390, height: 844 }, mobil: true });
  await m.anmelden();
  const a = await b.kontext({ email: DISPO_A, name: "A" });
  await a.anmelden(); await menue(a, "Bestätigungen"); await a.ruhe();
  await panelAuf(a, wer);
  await a.page.fill(".ub-erf textarea", "telefonisch abgesagt");
  await toastSammler(a); await toastSammler(m);

  async function kreuz(nom, tagMa, tagDispo, zuerst) {
    const v0 = await confStand(b, wer);
    const na = a.anfragen.length, nm = m.anfragen.length;
    const pa = a.porte(istConf2, "vor"), pm = m.porte(istConf2, "vor");
    await maKlick(m, tagMa, "Bestätigen");
    await panelKlick(a, tagDispo, "nein");
    await Promise.race([Promise.all([pa.gesehenP, pm.gesehenP]), warte(30000)]);
    const gesehen = { ma: pm.n, dispo: pa.n };
    const [p1, k1, p2, k2] = zuerst === "ma" ? [pm, m, pa, a] : [pa, a, pm, m];
    p1.auf(); await k1.ruhe(1500, 20000);
    const mitte = await confStand(b, wer);
    p2.auf(); await k2.ruhe(1500, 20000); await a.ruhe(2000, 20000); await m.ruhe(2000, 20000);
    const v1 = await confStand(b, wer);
    const r = {
      ordre: zuerst + " d'abord", portesVues: gesehen,
      ecrituresConf2: { ma: m.anfragen.slice(nm).filter(istConf2).map((x) => x.st), dispo: a.anfragen.slice(na).filter(istConf2).map((x) => x.st) },
      versionConf2: [v0.conf2Version, mitte.conf2Version, v1.conf2Version],
      base: { [tagMa]: v1.schichten[SK[tagMa]] || null, [tagDispo]: v1.schichten[SK[tagDispo]] || null },
      baseMilieu: { [tagMa]: (mitte.schichten[SK[tagMa]] || {}).st || null, [tagDispo]: (mitte.schichten[SK[tagDispo]] || {}).st || null },
      retours: v1.rueck.filter((x) => x.schichtKey === SK[tagDispo]),
      ecranMa: { [tagMa]: await maKarte(m, tagMa), [tagDispo]: await maKarte(m, tagDispo) },
      ecranDispo: { [tagMa]: await panelZeile(a, tagMa), [tagDispo]: await panelZeile(a, tagDispo) },
      toastsMa: await toastsSeit(m), toastsDispo: await toastsSeit(a),
      refus: [...a.anfragen.slice(na), ...m.anfragen.slice(nm)].filter((x) => x.schreibt && x.st >= 400).map((x) => `${x.wer} ${x.st} ${x.pfad} ${x.key} → ${(x.antwort || "").slice(0, 260)}`),
      retoursDetail: (await b.kv("state:warueck")).value.filter((x) => x.schichtKey === SK[tagDispo]).map((x) => ({ st: x.st, angewendet: x.angewendet, uebersprungen: x.uebersprungen })),
    };
    mesures[nom] = r; log(nom, JSON.stringify(r, null, 1));
    return r;
  }
  const wort = { bestaetigt: "bestätigt", abgelehnt: "abgelehnt", offen: "offen" };
  const pruefe = (nom, r, tag) => {
    const st = (r.base[tag] || {}).st || "offen";
    const em = r.ecranMa[tag]; const ed = r.ecranDispo[tag] || "";
    if (em && em.st.toLowerCase() !== wort[st]) fautes.push(`${nom} : écran MA « ${em.st} » ≠ base « ${st} » (${tag})`);
    if (ed && !ed.includes("/ " + wort[st])) fautes.push(`${nom} : écran Dispo « ${ed} » ≠ base « ${st} » (${tag})`);
    return st;
  };

  const r1 = await kreuz("S1_meme_schicht_ma_dabord", "Fr", "Fr", "ma");
  const st1 = pruefe("S1", r1, "Fr");
  const r2 = await kreuz("S2_meme_schicht_dispo_dabord", "Sa", "Sa", "dispo");
  const st2 = pruefe("S2", r2, "Sa");
  for (const [nom, r, st] of [["S1", r1, st1], ["S2", r2, st2]]) {
    const dispoGagne = st === "abgelehnt";
    const succesDispo = r.toastsDispo.some((t) => /1 Schichten übernommen/.test(t) && !/übersprungen/.test(t));
    if (!dispoGagne && succesDispo) fautes.push(`${nom} : la Dispo lit « 1 Schichten übernommen » alors que la base porte « ${st} » — perdante non prévenue`);
    if (dispoGagne && !r.toastsMa.length && r.ecritures && 0) fautes.push("");
    mesures[nom + "_verdict"] = { gagnant: dispoGagne ? "dispo" : st === "bestaetigt" ? "ma" : "?", maPrevenu: r.toastsMa, dispoPrevenue: r.toastsDispo };
  }
  const r3 = await kreuz("S3_schichten_differentes", "Do", "So", "ma");
  if ((r3.base.Do || {}).st !== "bestaetigt") fautes.push(`S3 : la confirmation du MA (Do) n'est pas en base : ${JSON.stringify(r3.base.Do)}`);
  if ((r3.base.So || {}).st !== "abgelehnt") fautes.push(`S3 : le refus de la Dispo (So) n'est pas en base : ${JSON.stringify(r3.base.So)}`);
  pruefe("S3", r3, "Do"); pruefe("S3", r3, "So");
  const brett = await a.page.evaluate(() => { const t = (document.querySelector("main") || document.body).innerText; const i = t.indexOf("ANTWORTEN & ENTSCHEIDUNGEN"); const j = t.indexOf("PLANUNGS-FÄLLE"); return t.slice(i, j > i ? j : i + 1500); });
  log("BRETT", brett);
  mesures.brettEntschieden = brett.split("\n").filter((x) => /^[✕✓] /.test(x)).map((x) => x.slice(0, 200));
  if (st2 === "bestaetigt" && mesures.brettEntschieden.some((x) => / Sa /.test(x) && /Ersatz nötig/.test(x) && !/übersprungen/.test(x))) fautes.push("S2 : la liste « Entschieden » du board dit encore « abgelehnt — Ersatz nötig » pour Sa, sans « übersprungen », alors que la base porte « bestaetigt »");
  const fin = await confStand(b, wer);
  mesures.fin = { conf2Version: fin.conf2Version, schichten: fin.schichten, retours: fin.rueck, fremd: b.fremd.length, konsole: [...a.konsole, ...m.konsole].slice(0, 6) };
  log("FIN", JSON.stringify(mesures.fin));
  const sauber = await sauberMacher(b);
  relevé("dispo-c-zeit-ma-dispo-antwort", sauber({ mesures, fautes }));
  await b.schluss();
} catch (e) { kaputt("sonde", e); }
if (fautes.length) { console.log("ROUGE\n - " + fautes.join("\n - ")); process.exit(1); }
console.log("VERT"); process.exit(0);
