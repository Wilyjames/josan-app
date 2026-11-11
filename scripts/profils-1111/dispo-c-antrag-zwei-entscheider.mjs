// ============================================================
//  PROFILS 1111 · Dispo · axe C · groupe antrag — DEUX DISPONENTEN, UN ANTRAG.
//
//  Écran : Kommunikation › Anträge (Krankmeldung déposée par le Mitarbeiter, state:antraege).
//  Joué (chaque cas sur une Krankmeldung neuve, déposée par l'écran du Mitarbeiter 390×844) :
//   E1  même instant : A « Bestätigen › Ja, bestätigen », B « Ablehnen › motif › Ablehnen ».
//   E2  double clic sur « Ja, bestätigen ».
//   E3  décalé : la boîte « Antrag ablehnen? » de B est ouverte (motif tapé) ; A confirme ; B valide sa boîte.
//   E4  réponse PERDUE de l'écriture de A (le serveur a écrit) puis rejeu de la file.
//   E5  A hors ligne confirme ; B refuse ; A revient en ligne (rejeu du geste).
//  Attendu : UNE décision en base par geste gagnant, le perdant PRÉVENU, un seul message au
//  Mitarbeiter par décision, une ligne de Verlauf, et le Verlauf dit le vrai « vorher ».
//  E3 et E5 = faute DÉJÀ CONNUE P025-F7 (abwesenheitTor.entscheiden ne sait pas ce que le
//  décideur voyait) : la sonde dit seulement si elle est encore là.
//
//  Usage : TZ=UTC DISPO_C_DIST=<build> node scripts/profils-1111/dispo-c-antrag-zwei-entscheider.mjs
//          [--json docs/PROFILS-1111/mesures/dispo-c-antrag-zwei-entscheider.json] [--arbeit <dossier captures>]
//  Sortie : 0 vert · 1 faute prouvée · 2 banc cassé.
// ============================================================
import { bank, DISPO_A, DISPO_B, kaputt, relevé } from "./dispo-c-lib.mjs";
import { nav, toasts, schr, maKontext, maKrank, karte, frageOk, bestaetigen, ablehnenOeffnen, antragStand, offlineSchalter, protokoll, bild, warte } from "./dispo-c-antrag-hilfen.mjs";

const P = protokoll("dispo-c-antrag-zwei-entscheider");
let b;
try {
  b = await bank();
  const a = await b.kontext({ email: DISPO_A, name: "A" }); const bb = await b.kontext({ email: DISPO_B, name: "B" });
  await Promise.all([a.anmelden(), bb.anmelden()]);
  const m = await maKontext(b);
  await nav(a, "Anträge"); await nav(bb, "Anträge");
  const neu = async (von) => { const id = await maKrank(b, m, von); await a.ruhe(); await bb.ruhe(); await karte(a, von).waitFor(); await karte(bb, von).waitFor(); return id; };
  const istKollision = (t) => /NICHT gespeichert|anderes Gerät|inzwischen|bereits entschieden/i.test(t);

  // ---- E1 : même instant ----
  { const von = "2026-11-25"; const id = await neu(von); const v0 = (await antragStand(b, id)).version;
    await karte(a, von).locator("button.ok").click(); await frageOk(a).waitFor(); await ablehnenOeffnen(bb, von, "Kollisionsprobe E1");
    const na = a.anfragen.length, nb = bb.anfragen.length;
    await Promise.all([frageOk(a).click(), frageOk(bb).click()]); await warte(400);
    const tA = await toasts(a), tB = await toasts(bb); await a.ruhe(); await bb.ruhe();
    const s = await antragStand(b, id); const entsch = s.verlauf.filter((x) => /antrag_(genehmigt|abgelehnt)/.test(x)).length;
    const gewarnt = istKollision(tA) || istKollision(tB);
    P.fall("E1", "Anträge (Krank)", "A bestätigt et B lehnt ab au même instant", { versionAvant: v0, versionApres: s.version, statut: s.status, decisionsVerlauf: entsch, messagesMA: s.nachrichten, perdantPrevenu: gewarnt,
      ecrituresA: schr(a, na, /antraege/), ecrituresB: schr(bb, nb, /antraege/) },
    s.version === v0 + 1 && entsch === 1 && s.nachrichten.length === 1 && gewarnt ? "OK" : "FAUTE"); }

  // ---- E2 : double clic ----
  { const von = "2026-12-01"; const id = await neu(von); const v0 = (await antragStand(b, id)).version; const na = a.anfragen.length;
    await karte(a, von).locator("button.ok").click(); await frageOk(a).waitFor(); await frageOk(a).dblclick({ delay: 25 }).catch(() => {}); await a.ruhe(); await bb.ruhe();
    const s = await antragStand(b, id);
    P.fall("E2", "Anträge (Krank)", "double clic sur « Ja, bestätigen »", { versionAvant: v0, versionApres: s.version, statut: s.status, verlauf: s.verlauf.length - 1, messagesMA: s.nachrichten, ecritures: schr(a, na, /antraege/) },
      s.version === v0 + 1 && s.status === "genehmigt" && s.nachrichten.length === 1 && s.verlauf.filter((x) => /antrag_genehmigt/.test(x)).length === 1 ? "OK" : "FAUTE"); }

  // ---- E3 : la boîte de refus de B est ouverte quand A confirme ----
  { const von = "2026-12-08"; const id = await neu(von);
    await ablehnenOeffnen(bb, von, "Kollisionsprobe E3");
    await bestaetigen(a, von); await a.ruhe(); await bb.ruhe();
    const nachA = await antragStand(b, id);
    const hinter = (await bb.page.evaluate(() => (document.querySelector("main") || document.body).innerText)).includes("Bestätigt");
    const nb = bb.anfragen.length; await frageOk(bb).click(); await warte(400); const tB = await toasts(bb); await bb.ruhe(); await a.ruhe();
    const s = await antragStand(b, id); await bild(bb, "E3-B");
    const ueberschrieben = nachA.status === "genehmigt" && s.status === "abgelehnt";
    const verlaufLuegt = s.verlauf.some((x) => /antrag_abgelehnt\(eingereicht→/.test(x));
    P.fall("E3", "Anträge (Krank)", "B valide « Antrag ablehnen? » ouverte AVANT la confirmation de A", { apresA: nachA.status, apresB: s.status, toastB: tB, perdantPrevenu: istKollision(tB), ecranBMontraitDejaLaDecision: hinter,
      verlauf: s.verlauf, verlaufDitEingereichtAuLieuDeGenehmigt: verlaufLuegt, messagesMA: s.nachrichten, ecrituresB: schr(bb, nb, /antraege|msgs/) },
    ueberschrieben && !istKollision(tB) ? "FAUTE" : "OK", "P025-F7"); }

  // ---- E4 : réponse perdue ----
  { const von = "2026-12-15"; const id = await neu(von); const v0 = (await antragStand(b, id)).version; const na = a.anfragen.length;
    const tor = a.porte((e) => !!e.rpc && /schreiben/.test(e.rpc) && e.key === "state:antraege", "verlust", { einmal: true });
    await bestaetigen(a, von); await tor.gesehenP; await a.ruhe(2500, 40000); tor.auf(); await bb.ruhe();
    const s = await antragStand(b, id);
    P.fall("E4", "Anträge (Krank)", "réponse de l'écriture perdue (le serveur a écrit), rejeu", { versionAvant: v0, versionApres: s.version, statut: s.status, messagesMA: s.nachrichten, verlauf: s.verlauf.length - 1, toastA: await toasts(a), ecritures: schr(a, na, /antraege/) },
      s.version === v0 + 1 && s.status === "genehmigt" && s.nachrichten.length === 1 && s.verlauf.filter((x) => /antrag_genehmigt/.test(x)).length === 1 ? "OK" : "FAUTE"); }

  // ---- E5 : A hors ligne confirme, B refuse, A revient ----
  { const von = "2026-12-22"; const id = await neu(von); const netz = await offlineSchalter(a);
    await netz(true); const na = a.anfragen.length;
    await karte(a, von).locator("button.ok").click(); await frageOk(a).waitFor(); await frageOk(a).click(); await warte(2500);
    const tOff = await toasts(a); const offBasis = (await antragStand(b, id)).status;
    await ablehnenOeffnen(bb, von, "Kollisionsprobe E5"); await frageOk(bb).click(); await bb.ruhe();
    const nachB = await antragStand(b, id);
    await netz(false); await warte(1500); await a.ruhe(3000, 45000); await bb.ruhe();
    const tA = await toasts(a); const s = await antragStand(b, id); await bild(a, "E5-A");
    const ueberschrieben = nachB.status === "abgelehnt" && s.status === "genehmigt";
    P.fall("E5", "Anträge (Krank) + hors ligne", "A hors ligne confirme ; B refuse ; A revient en ligne", { toastHorsLigne: tOff, baseHorsLigne: offBasis, apresB: nachB.status, apresRetourA: s.status, motifRestant: s.grund, toastA: tA, perdantPrevenu: istKollision(tA),
      verlauf: s.verlauf, messagesMA: s.nachrichten, ecrituresA: schr(a, na, /antraege|msgs/) },
    ueberschrieben && !istKollision(tA) ? "FAUTE" : "OK", "P025-F7 (variante hors ligne)"); }

  const code = P.ende();
  relevé("dispo-c-antrag-zwei-entscheider", { ecran: "Kommunikation › Anträge (Krankmeldung)", cas: P.faelle, hotesEtrangers: b.fremd.length, code });
  await b.schluss(); process.exit(code);
} catch (e) { try { if (b) await b.schluss(); } catch { /* déjà fermé */ } kaputt("sonde", e); }
