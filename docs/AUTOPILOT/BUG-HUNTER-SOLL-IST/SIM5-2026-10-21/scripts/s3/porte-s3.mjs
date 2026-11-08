// ============================================================
//  SIM5-2026-10-21 · LIGNE S3 · UNE PORTE PATIENTE, pour les trois comptes
//  de cette ligne et aucun autre.
//
//  MESURE DU 21.10 (S3, ~12 h 30) : `p-rolle-projektmanager` est refusé de
//  façon REPRODUCTIBLE par `scripts/sim5/porte.mjs#connecter` avec la phrase
//  « le formulaire de connexion TIENT » — et c'est FAUX. Le diagnostic
//  (`scripts/s3/porte-diag.mjs`, preuve `evidence/S3-porte/…`) montre
//  `POST /auth/v1/token → 200`, aucun bandeau d'erreur, et la maison
//  réellement posée sur `/lage` quelques secondes plus tard. La cause est
//  dans l'instrument, pas dans Josan :
//
//    · `porte.mjs#connecter` juge après soumission avec `schirmUrteil()`
//      SEUL, qui tient « anmeldeformular » pour un verdict DÉFINITIF dès la
//      première lecture qui le voit (ici à 12,4 s) ;
//    · `gemeinsam.mjs#sitzungAmSchirm`, le lecteur patient de la maison,
//      exige au contraire que le formulaire TIENNE `haltenMs` (8 s) avant de
//      conclure — c'est lui qui a raison, et c'est la règle écrite dans
//      CONSIGNES-SIM5 § 4 (« attends jusqu'à 45 s par demi-seconde avant de
//      conclure »).
//
//  Ce module ne TOUCHE PAS `scripts/sim5/` (fichiers de la ligne S1) : il
//  enveloppe `connecter` et, quand le verdict est « le formulaire tient »,
//  redemande à `sitzungAmSchirm` — le juge patient de la maison — avant de
//  conclure. Un vrai refus (mot de passe, monde, quota) reste un refus : le
//  formulaire tient alors vraiment, et `sitzungAmSchirm` le dit aussi.
// ============================================================
import { readFileSync, existsSync } from "node:fs";
import { sitzungAmSchirm } from "../../../../../../scripts/v10/gemeinsam.mjs";
import {
  statePfad, stateSchreiben, kontoMail, originVon, kontoPruefen,
} from "../../../../../../scripts/v10/lauf4/ecran/konten.mjs";
import { basisPruefen, journalGefahr, kontoAnmelden } from "../../../../../../scripts/v10/lauf4/ecran/anmelden.mjs";
import { kampagneCoffreVorhanden } from "../../../../../../scripts/v10/oeil/vt2609-anmeldung.mjs";
import { gardeJeuPoser, supabaseHosts } from "../sim5/garde-reseau.mjs";
import { connecter } from "../sim5/porte.mjs";
import { SIM5_STATE_DIR, STAGING, mondeDuCompte, etatCompte } from "../sim5/comptes.mjs";

/** QUI TIENT QUOI — `PERIMETRES-SIM5.md`, et la règle de non-collision est
 *  portée PAR L'OUTIL, pas par la bonne volonté de qui l'appelle : depuis
 *  l'arbitrage du 21.10 (« chacun mesure SES profils »), les quatre autres
 *  lignes jouent leurs contrôles avec cet instrument, et il doit refuser de
 *  lui-même un compte qui n'est pas celui de la ligne déclarée. */
export const COMPTES_PAR_LIGNE = Object.freeze({
  S1: ["p-rolle-master", "p-rolle-chefin", "p-rolle-teamleiter", "p-rolle-einsatzleiter", "p-rolle-verwaltung"],
  S2: ["p-rolle-lohn", "p-rolle-lnb", "p-rolle-qm"],
  S3: ["p-rolle-projektmanager", "p-rolle-statistiker", "p-rolle-kraftstoff"],
  S4: ["p-rolle-fuhrpark", "p-rolle-material"],
  S5: ["p-rolle-unterkunft", "p-rolle-fahrgemeinschaft"],
});
/** Les trois comptes de la ligne S3 — le défaut de cet outil. */
export const COMPTES_S3 = COMPTES_PAR_LIGNE.S3;

/** Refuse tout compte qui n'est pas celui de la ligne DÉCLARÉE. Le défaut
 *  reste S3 : une invocation nue dans la session S3 ne peut toucher que ses
 *  trois comptes. */
export function comptePruefenS3(konto, ligne = "S3") {
  const k = kontoPruefen(konto);
  const liste = COMPTES_PAR_LIGNE[ligne];
  if (!liste) throw new Error(`REFUS : ligne « ${ligne} » inconnue (${Object.keys(COMPTES_PAR_LIGNE).join(", ")})`);
  if (!liste.includes(k)) {
    const vraie = Object.entries(COMPTES_PAR_LIGNE).find(([, l]) => l.includes(k));
    throw new Error(`REFUS : ${k} n'appartient pas à la ligne ${ligne}${vraie ? ` — il est tenu par ${vraie[0]}` : ""}. Le refresh token Supabase tourne à chaque chargement : deux sessions sur un compte se déconnectent mutuellement (règle des comptes, PERIMETRES-SIM5.md).`);
  }
  return k;
}

/** La porte de SIM5, suivie du juge patient quand elle dit « le formulaire tient ». */
async function portePatiente(page, { karte, sekunden } = {}) {
  const r = await connecter(page, { konto: karte.kurz, mail: karte.konto, welt: mondeDuCompte(karte.kurz), sekunden });
  // Deux états que la porte tient pour DÉFINITIFS et qui ne le sont pas dans
  // ce conteneur :
  //   · « anmeldeformular » — mesuré sur p-rolle-projektmanager (12,4 s), la
  //     maison se posait ensuite ;
  //   · « kein_netz » (« Keine Verbindung zum Server ») — mesuré par S1 sur
  //     p-rolle-einsatzleiter à 22-26 s, et le même compte s'ouvre à 56,8 s
  //     quand on attend. Le réseau de ce conteneur lâche par à-coups
  //     (`TypeError: Failed to fetch` dans la console de l'app, garde réseau
  //     hors de cause — vérifiée adresse par adresse) : un à-coup pendant le
  //     démarrage n'est pas un refus de session.
  if (r.lebt || !["anmeldeformular", "kein_netz"].includes(r.zustand)) return r;
  // `geste: "nichts"` et « le formulaire TIENT » : avant de le croire, on
  // laisse au juge patient (haltenMs = 8 s, jusqu'à 45 s) le dernier mot.
  const second = await sitzungAmSchirm(page, { sekunden: 75, jetonLebt: true });
  if (second.lebt) {
    return { ...r, lebt: true, zustand: second.zustand, geste: "angemeldet_apres_attente",
      grund: `${second.grund} — la porte avait conclu trop tôt (${r.sekunden} s) ; le juge patient a tranché après ${second.sekunden} s` };
  }
  return { ...r, grund: `${r.grund} — confirmé par le juge patient : ${second.grund}` };
}

/**
 * Ouvre UN compte de S3 sur le staging, avec la garde du jeu réel posée.
 * Rend { context, page, konto, connexion }.
 */
export async function ouvrirCompteS3(browser, konto, { dir = SIM5_STATE_DIR, basis = STAGING, log = console.log, viewport = { width: 1440, height: 900 }, essais = 2, melde = () => {}, ligne = "S3" } = {}) {
  const k = comptePruefenS3(konto, ligne);
  basisPruefen(basis);
  const hotes = supabaseHosts();
  let connexion = { deja: true, grund: "état de session encore vivant" };
  const et = etatCompte(k, { dir, origin: basis });
  if (!et.ok) {
    log(`  ${k} : ${et.grund} — connexion par la porte patiente de S3…`);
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
  const garde = await gardeJeuPoser(context, { hotes, compte: k, melde, geste: () => ({ id: `s3:${k}` }) });
  if (!garde) { await context.close().catch(() => {}); throw new Error(`la garde réseau n'a pas pu être posée sur le contexte de ${k}`); }
  const page = await context.newPage();
  return { context, page, konto: k, connexion };
}

export async function fermerCompteS3({ context, konto }, { dir = SIM5_STATE_DIR, basis = STAGING, log = console.log } = {}) {
  try {
    const state = await context.storageState();
    const r = stateSchreiben(statePfad(dir, konto), state, originVon(basis));
    log(`  ${konto} : ${r.geschrieben ? "état réécrit" : r.grund}`);
  } finally { await context.close().catch(() => {}); }
}

export { STAGING, SIM5_STATE_DIR, kontoMail, existsSync };
