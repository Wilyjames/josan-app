#!/usr/bin/env node
// ============================================================
//  PROFILS 1111 · Mitarbeiter · collisions — PR-ma-c-01 et PR-ma-c-02 : LE MESSAGE SUIVANT SE PERD.
//
//  Deux contextes sur la même base : le Mitarbeiter (360×740) dans Team › Chat Disposition, l'Einsatzleitung (1440×900)
//  dans Kommunikation avec le fil de CE Mitarbeiter ouvert. Rien n'est simulé : la Dispo lit le message elle-même
//  (elle écrit `rd` dans state:msgs), le temps réel app_state_signal est relayé par le banc à tous les contextes.
//
//  Joué, N paires : le MA envoie « <n>-1 », attend `--pause` ms (défaut 4000), envoie « <n>-2 », attend `--entre` ms.
//  Attendu : 2·N messages en base, aucun 409, aucun « NICHT gespeichert », champ jamais vidé sans envoi.
//  Contre-épreuve `--dispo-spaet 3000` : l'écriture de la Dispo est retenue 3 s (hors fenêtre de 1,6 s) → tout passe.
//
//    node scripts/profils-1111/ma-c-chat-dispo-liest.mjs [--paare 3] [--pause 4000] [--entre 30000] [--dispo-spaet 0] [--json <fichier>] [--dist <dir>]
//  Sortie 0 = vert (rien de perdu) ; 1 = rouge ; 2 = banc cassé. DONNÉES INVENTÉES, 127.0.0.1 seulement.
// ============================================================
import fs from "node:fs";
import { bancStarten, arg, warten } from "./ma-c-_banc.mjs";

const PAARE = Number(arg("paare", 3)); const PAUSE = Number(arg("pause", 4000)); const ENTRE = Number(arg("entre", 30000)); const SPAET = Number(arg("dispo-spaet", 0));
let b;
try {
  b = await bancStarten({ log: (s) => console.error("[welt] " + s) });
  const ma = await b.sitzung("mitarbeiter");
  const dispo = await b.sitzung("einsatzleiter", { viewport: { width: 1440, height: 900 }, name: "dispo" });
  ma.page.setDefaultTimeout(15000); dispo.page.setDefaultTimeout(15000);
  if (SPAET) dispo.regel = async (r) => (r.schreibt && r.key === "state:msgs" ? { warteMs: SPAET } : null);

  // le Mitarbeiter ouvre son fil Dispo
  await ma.page.click('[data-anker="ma-tab-chat"]'); await ma.ruhig(600);
  await ma.page.getByRole("button", { name: "Chat Disposition" }).click(); await ma.ruhig(800);
  const feld = ma.page.locator('input[placeholder="Nachricht an die Disposition"]');
  const sende = async (t) => { await feld.fill(t); await ma.page.getByRole("button", { name: "Senden" }).click(); };
  // premier message : fait apparaître le fil chez la Dispo, qui l'ouvre et le garde ouvert
  await sende("PMAC-0 bonjour"); await ma.ruhig(1500);
  await dispo.page.getByText("Kommunikation", { exact: false }).nth(1).click(); await dispo.ruhig(1500);
  await dispo.page.getByText("Dorian Hellmann").first().click(); await dispo.ruhig(2000);
  await warten(ENTRE > 5000 ? 5000 : ENTRE);

  const inBasis = async (re) => (await b.kv("state:msgs")).value.filter((x) => re.test(x.text || "")).map((x) => x.text);
  const paare = []; const gesendet = [];
  for (let i = 1; i <= PAARE; i++) {
    const f0 = ma.fehler.length; const m0 = ma.marke(); const d0 = dispo.marke();
    await sende(`PMAC-${i}-1`); gesendet.push(`PMAC-${i}-1`); await warten(PAUSE);
    await sende(`PMAC-${i}-2`); gesendet.push(`PMAC-${i}-2`); await ma.ruhig(2500); await dispo.ruhig(1500);
    const da = await inBasis(new RegExp(`^PMAC-${i}-`));
    const schirm = await ma.page.evaluate(() => document.body.innerText);
    paare.push({ paar: i, in_basis: da, konflikte_409: ma.fehler.slice(f0).filter((x) => x.startsWith("409")).length,
      ma_schreibversuche_msgs: ma.seit(m0).filter((e) => e.key === "state:msgs").map((e) => e.st), dispo_schreibt_msgs: dispo.seit(d0).filter((e) => e.key === "state:msgs").length,
      toast_nicht_gespeichert: /NICHT gespeichert/.test(schirm), feld_danach: await feld.inputValue() });
    console.error(JSON.stringify(paare[paare.length - 1]));
    if (i < PAARE) await warten(ENTRE);
  }
  const alle = await inBasis(/^PMAC-\d+-\d$/);
  const verloren = gesendet.filter((t) => !alle.includes(t));
  const bericht = { sonde: "ma-c-chat-dispo-liest", viewport: "360x740", dispo_spaet_ms: SPAET, pause_ms: PAUSE, entre_ms: ENTRE, gesendet: gesendet.length, in_basis: alle.length, verloren,
    konflikte_409: paare.reduce((n, p) => n + p.konflikte_409, 0), fremde_anfragen: ma.fremd.length + dispo.fremd.length, paare };
  console.log(`${verloren.length ? "ROT " : "GRÜN"} ${gesendet.length} envoyés, ${alle.length} en base, perdus : ${verloren.join(", ") || "aucun"} ; 409 : ${bericht.konflikte_409}`);
  const j = arg("json", null); if (j) fs.writeFileSync(j, JSON.stringify(bericht, null, 1) + "\n");
  await b.ende();
  process.exit(verloren.length || bericht.konflikte_409 ? 1 : 0);
} catch (e) { console.error("BANC CASSÉ : " + (e && e.stack || e)); if (b) await b.ende().catch(() => {}); process.exit(2); }
