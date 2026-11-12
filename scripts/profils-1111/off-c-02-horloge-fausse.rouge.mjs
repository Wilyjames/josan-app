// PR-off-c-02 — SONDE ROUGE (Playwright, build de prod local, monde de banc PGlite, réseau bloqué hors 127.0.0.1).
// L'horloge du téléphone est fausse (3 semaines de retard). Le Mitarbeiter envoie une Kraftstoff-Anfrage EN LIGNE.
// Attendu (par analogie avec la règle Material du 31.10, migration 20261031151200 : « createdAt der Rückgabe setzt
// der Server (now()) ») : la date qui range la demande (semaine, mois, tri « Neueste zuerst ») est celle du serveur,
// à quelques minutes près. Mesuré : createdAt = l'heure du téléphone ; la demande neuve n'est pas en tête de liste.
// Lancer : node scripts/profils-1111/off-c-02-horloge-fausse.rouge.mjs   (code 1 = ROUGE, 0 = VERT)
import { welt } from "./off-c-boot.mjs";
import { tankAnfrage, anfragen, warteBis, urteil } from "./off-c-gestes.mjs";

// 12.11.2026 · M2.chef-profils-2 — réécriture DÉCLARÉE (règle A …dvpj : un navigateur de banc ne part QUE de vitest).
// Le corps de la sonde est inchangé ; process.exit(c) devient `return { code: c }`. Lancée par
// src/__tests__/profils-1111/<profil>-sondes.rouge.test.js. Code : 0 vert ; 1/3/4/5 rouge ; 2 banc cassé.
export async function lauf() {
  const __fin = (code) => ({ code: code ?? 0 });
  try {
const GRUND = "off-c-02 horloge fausse";
const FAUX = new Date("2026-10-20T09:00:00+02:00");
const w = await welt();
let code = 1;
try {
  // Une demande à l'heure juste d'abord (elle doit rester DERRIÈRE la neuve dans « Neueste zuerst »).
  const juste = await w.kontext({ name: "juste", viewport: { width: 390, height: 844 } });
  const pj = await w.seite(juste); await w.anmelden(pj, "mitarbeiter");
  await tankAnfrage(pj, "off-c-02 demande a l'heure juste");
  await warteBis(async () => (await anfragen(w)).length === 1);
  await juste.close();

  const ctx = await w.kontext({ name: "faux", viewport: { width: 390, height: 844 } });
  await ctx.clock.install({ time: FAUX });
  const p = await w.seite(ctx); await w.anmelden(p, "mitarbeiter");
  const vorher = Date.now();
  await tankAnfrage(p, GRUND);
  const a = await warteBis(async () => (await anfragen(w)).find((x) => x.besonderheitGrund === GRUND));
  await p.waitForTimeout(3000);
  const text = await p.evaluate(() => document.body.innerText);
  const i = text.indexOf("Meine Anfragen"); const liste = text.slice(i, i + 400);
  const neueZuerst = liste.indexOf(GRUND) >= 0 && liste.indexOf(GRUND) < liste.indexOf("heure juste");
  const serverZeit = a && (a.eingegangenAm || a.serverAm || a.createdAt);
  const ecartMin = serverZeit ? Math.round(Math.abs(new Date(serverZeit).getTime() - vorher) / 60000) : null;
  code = urteil("PR-off-c-02", !!a && ecartMin !== null && ecartMin <= 10 && neueZuerst, {
    horlogeTelephone: FAUX.toISOString(), horlogeVraie: new Date(vorher).toISOString(),
    createdAtAuServeur: a ? a.createdAt : null, ecartMinutes: ecartMin, demandeNeuveEnTeteDeListe: neueZuerst,
  }, process.env.OFFC_MESURE);
} finally { await w.ende(); }
return __fin(code);
  } catch (e) { if (e && e.__sortie != null) return { code: e.__sortie }; throw e; }
  return { code: 0 };
}
