// PR-off-c-01 — SONDE ROUGE (Playwright, build de prod local, monde de banc PGlite, réseau bloqué hors 127.0.0.1).
// Un Mitarbeiter saisit une Kraftstoff-Anfrage hors ligne ; un autre compte se connecte sur le même téléphone ;
// le Mitarbeiter revient, réseau présent. Attendu : la demande arrive au serveur (une fois) OU l'écran lui offre
// une sortie. Mesuré : 0 écriture, entrée garée « konto_rueckkehr », aucun mot à l'écran.
// Lancer : node scripts/profils-1111/off-c-01-retour-compte.rouge.mjs   (code 1 = ROUGE, 0 = VERT)
import { welt } from "./off-c-boot.mjs";
import { netzSchalter, tankOeffnen, tankAnfrage, file, anfragen, warteBis, urteil } from "./off-c-gestes.mjs";

// 12.11.2026 · M2.chef-profils-2 — réécriture DÉCLARÉE (règle A …dvpj : un navigateur de banc ne part QUE de vitest).
// Le corps de la sonde est inchangé ; process.exit(c) devient `return { code: c }`. Lancée par
// src/__tests__/profils-1111/<profil>-sondes.rouge.test.js. Code : 0 vert ; 1/3/4/5 rouge ; 2 banc cassé.
export async function lauf() {
  const __fin = (code) => ({ code: code ?? 0 });
  try {
const GRUND = "off-c-01 saisie hors ligne avant le changement de compte";
const w = await welt();
let code = 1;
try {
  const netz = netzSchalter(w);
  const ctx = await w.kontext({ name: "tel", viewport: { width: 390, height: 844 }, sw: true });
  const p = await w.seite(ctx);
  await w.anmelden(p, "mitarbeiter");
  await p.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller, null, { timeout: 30000 });
  await tankOeffnen(p); await p.waitForTimeout(3000);

  await netz(ctx, "tel", false);
  await tankAnfrage(p, GRUND);
  const inFile = await warteBis(async () => (await file(p))["state:fuelreq"], { ms: 60000 });

  // L'autre compte prend le téléphone (réseau revenu), puis se déconnecte.
  await netz(ctx, "tel", true);
  await p.evaluate(() => { for (const k of Object.keys(localStorage)) if (/^sb-.*-auth-token$/.test(k)) localStorage.removeItem(k); });
  await p.reload();
  await w.anmelden(p, "master");
  const sousAutre = (await anfragen(w)).filter((a) => a.besonderheitGrund === GRUND).length;
  await p.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /^Abmelden/.test((x.innerText || "").trim())); if (b) b.click(); });
  await p.waitForSelector("input[type=email]", { timeout: 60000 });

  // Le Mitarbeiter revient.
  await p.getByText("Mitarbeiter", { exact: true }).first().click().catch(() => {});
  w.schreiben.length = 0;
  await w.anmelden(p, "mitarbeiter");
  await warteBis(async () => (await anfragen(w)).some((a) => a.besonderheitGrund === GRUND), { ms: 40000 });
  await p.reload(); await p.waitForTimeout(12000);

  const amServer = (await anfragen(w)).filter((a) => a.besonderheitGrund === GRUND).length;
  const f = await file(p);
  const text = await p.evaluate(() => document.body.innerText);
  const sortie = /Prüfen & senden|wartet auf dein OK|anderes Konto angemeldet/.test(text);
  code = urteil("PR-off-c-01", amServer === 1 || sortie, {
    saisieEnFileHorsLigne: !!inFile, ecrituresSousLAutreCompte: sousAutre, demandesAuServeurApresRetour: amServer,
    ecrituresFuelreqApresRetour: w.schreiben.filter((s) => /fuelreq/.test(s.body)).length,
    file: f, sortieAEcran: sortie,
  }, process.env.OFFC_MESURE);
} finally { await w.ende(); }
return __fin(code);
  } catch (e) { if (e && e.__sortie != null) return { code: e.__sortie }; throw e; }
  return { code: 0 };
}
