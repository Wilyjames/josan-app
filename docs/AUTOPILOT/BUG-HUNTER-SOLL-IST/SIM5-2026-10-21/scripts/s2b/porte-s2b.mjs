// ============================================================
//  SIM5-2026-10-21 · LIGNE S2B (re-mesure du 24.10, compte qm SEUL) · UNE
//  PORTE PATIENTE, pour `p-rolle-qm` et AUCUN AUTRE.
//
//  Reprend exactement la leçon de S3 (`scripts/s3/porte-s3.mjs`, 21.10) :
//  `porte.mjs#connecter` peut conclure « le formulaire de connexion TIENT »
//  alors que la maison se pose quelques secondes plus tard (schirmUrteil()
//  juge trop vite). On enveloppe `connecter` et, sur ce verdict précis, on
//  redemande au juge patient `sitzungAmSchirm` avant de conclure.
//
//  La garde du compte est ICI, portée par l'outil et non par la discipline :
//  cette porte REFUSE tout konto qui n'est pas `p-rolle-qm`. Le repartage de
//  d2 du 24.10 a scindé la ligne S2 (lohn, lnb, qm) en deux re-mesures : S2
//  garde lohn/lnb, S2B (ce fichier) ne tient que qm.
// ============================================================
import { readFileSync } from "node:fs";
import { sitzungAmSchirm } from "../../../../../../scripts/v10/gemeinsam.mjs";
import { statePfad, stateSchreiben, originVon, kontoPruefen } from "../../../../../../scripts/v10/lauf4/ecran/konten.mjs";
import { basisPruefen, journalGefahr, kontoAnmelden } from "../../../../../../scripts/v10/lauf4/ecran/anmelden.mjs";
import { kampagneCoffreVorhanden } from "../../../../../../scripts/v10/oeil/vt2609-anmeldung.mjs";
import { gardeJeuPoser, supabaseHosts } from "../sim5/garde-reseau.mjs";
import { connecter } from "../sim5/porte.mjs";
import { SIM5_STATE_DIR, STAGING, mondeDuCompte, etatCompte } from "../sim5/comptes.mjs";

/** Le seul compte que cette porte ouvre. */
export const SEUL_COMPTE_S2B = "p-rolle-qm";

export function comptePruefenS2B(konto) {
  const k = kontoPruefen(konto);
  if (k !== SEUL_COMPTE_S2B) {
    throw new Error(`REFUS : « ${k} » n'est pas le compte de la ligne S2B. Elle ne tient que ${SEUL_COMPTE_S2B} — lohn/lnb restent à la ligne S2 (repartage de d2, 24.10). Le refresh token Supabase tourne à chaque chargement : deux sessions sur un compte se déconnectent mutuellement.`);
  }
  return k;
}

async function portePatiente(page, { karte, sekunden } = {}) {
  const r = await connecter(page, { konto: karte.kurz, mail: karte.konto, welt: mondeDuCompte(karte.kurz), sekunden });
  if (r.lebt || !["anmeldeformular", "kein_netz"].includes(r.zustand)) return r;
  const second = await sitzungAmSchirm(page, { sekunden: 75, jetonLebt: true });
  if (second.lebt) {
    return { ...r, lebt: true, zustand: second.zustand, geste: "angemeldet_apres_attente",
      grund: `${second.grund} — la porte avait conclu trop tôt (${r.sekunden} s) ; le juge patient a tranché après ${second.sekunden} s` };
  }
  return { ...r, grund: `${r.grund} — confirmé par le juge patient : ${second.grund}` };
}

/** Ouvre `p-rolle-qm` sur le staging, garde du jeu réel posée. Refuse tout
 *  autre konto. Rend { context, page, konto, connexion }. */
export async function ouvrirCompteS2B(browser, konto = SEUL_COMPTE_S2B, { dir = SIM5_STATE_DIR, basis = STAGING, log = console.log, viewport = { width: 1440, height: 900 }, essais = 2, melde = () => {} } = {}) {
  const k = comptePruefenS2B(konto);
  basisPruefen(basis);
  const hotes = supabaseHosts();
  let connexion = { deja: true, grund: "état de session encore vivant" };
  const et = etatCompte(k, { dir, origin: basis });
  if (!et.ok) {
    log(`  ${k} : ${et.grund} — connexion par la porte patiente de S2B…`);
    const gefahr = journalGefahr();
    if (gefahr) throw new Error(`connexion refusée : ${gefahr}`);
    const coffre = kampagneCoffreVorhanden();
    if (!coffre.da) throw new Error(`coffre de campagne absent : ${coffre.grund}`);
    let dernier = null;
    for (let i = 0; i < essais; i++) {
      dernier = await kontoAnmelden(browser, { konto: k, basis, dir, log, porte: portePatiente, schreiben: stateSchreiben });
      if (dernier.lebt) break;
      log(`  ${k} : essai ${i + 1}/${essais} refusé — ${dernier.grund}`);
    }
    if (!dernier || !dernier.lebt) throw new Error(`connexion refusée pour ${k} : ${dernier && dernier.grund}`);
    connexion = { deja: false, grund: dernier.grund };
  }
  const state = JSON.parse(readFileSync(statePfad(dir, k), "utf8"));
  const context = await browser.newContext({ storageState: state, locale: "de-DE", timezoneId: "Europe/Berlin", viewport });
  const garde = await gardeJeuPoser(context, { hotes, compte: k, melde, geste: () => ({ id: `s2b:${k}` }) });
  if (!garde) { await context.close().catch(() => {}); throw new Error(`la garde réseau n'a pas pu être posée sur le contexte de ${k}`); }
  const page = await context.newPage();
  return { context, page, konto: k, connexion };
}

export async function fermerCompteS2B({ context, konto }, { dir = SIM5_STATE_DIR, basis = STAGING, log = console.log } = {}) {
  try {
    const state = await context.storageState();
    const r = stateSchreiben(statePfad(dir, konto), state, originVon(basis));
    log(`  ${konto} : ${r.geschrieben ? "état réécrit" : r.grund}`);
  } finally { await context.close().catch(() => {}); }
}

export { STAGING, SIM5_STATE_DIR };
