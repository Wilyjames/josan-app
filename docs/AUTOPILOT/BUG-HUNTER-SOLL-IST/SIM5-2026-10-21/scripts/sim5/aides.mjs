// ============================================================
//  SIM5-2026-10-21 · LOT 0 · LES AIDES DU JOUEUR — réexport de ce qui existe
//  déjà (scripts/v10/lauf4/ecran/seite.mjs, déjà écrit pour cliquer/remplir/
//  choisir par ANCRE, naviguer par le menu, attendre la fin du chargement,
//  lire les refus .jg-err/role=alert, traverser « Profil wählen » à une
//  tuile) PLUS les quelques conforts que les 144 étapes réclament en plus et
//  que seite.mjs ne rend pas : capture d'ÉLÉMENT (pas toute la page), relevé
//  de texte, journal des écritures qui ONT RÉUSSI (la garde ne note que ce
//  qu'elle abandonne), rechargement+relecture, largeur 375 px, « Profil
//  wählen » à PLUSIEURS tuiles (un compte MA en a plus d'une), et un point
//  d'entrée pour choisir la langue (ancre à vérifier au premier usage réel :
//  aucune des 144 étapes de chapitre 1-2 ne l'exige encore).
// ============================================================
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export {
  ankerResolution, ankerSelektor, schirmForm, schirmAdresse, befundInDerSeite, befundLesen,
  ankerInDerSeite, ankerLesen, zahlLesen, wertPasst, zustandPasst, wiederholtPruefen,
  voletOeffnen, lesenPruefen, ohnePruefen, aktionLesen, istAktAnker, panneauInDerSeite,
  klicken, probeDatei, laden, zeichnen, fuellen, waehlen, refusInDerSeite, refusGelesen,
  toastsHolen, hausInDerSeite, ankommen, geheInDerSeite, navigieren, menueHatInDerSeite,
  schreibungenAbwarten, montagVon,
} from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { ankommen as _ankommen, hausInDerSeite as _hausInDerSeite, wiederholtPruefen as _wiederholtPruefen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const ICI = fileURLToPath(new URL(".", import.meta.url));
export const RUN_DIR = join(ICI, "..", "..");
export const EVIDENCE_DIR = join(RUN_DIR, "evidence");

/** Dossier de preuve d'une instance/d'un écart : RUN/evidence/<id>/. */
export function dossierPreuve(id) {
  const d = join(EVIDENCE_DIR, String(id).replace(/[^A-Za-z0-9_.-]/g, "_"));
  mkdirSync(d, { recursive: true });
  return d;
}

/**
 * Capture l'ÉLÉMENT nommé par l'ancre (jamais la page entière, jamais une
 * liste de Mitarbeiter d'un coup — la consigne de la mission : une capture
 * de l'élément seul, ou `mask`). `mask` : tableau d'ancres/sélecteurs à
 * masquer (noms d'autres personnes que les 5 MA du jeu).
 */
export async function capturerElement(page, anker, { id, nom = "capture", mask = [], timeoutMs = 8000 } = {}) {
  const { ankerSelektor } = await import("../../../../../../scripts/v10/lauf4/ecran/seite.mjs");
  const sel = ankerSelektor(anker);
  const loc = page.locator(sel).first();
  await loc.waitFor({ state: "visible", timeout: timeoutMs });
  const dir = dossierPreuve(id || anker);
  const pfad = join(dir, `${nom}.png`);
  const maskLoc = (mask || []).map((a) => page.locator(ankerSelektor(a)));
  await loc.screenshot({ path: pfad, mask: maskLoc.length ? maskLoc : undefined });
  return pfad;
}

/** Capture d'un SEUL ÉCRAN RESTREINT (ex. l'en-tête du profil pour l'essai
 *  de fumée) par sélecteur CSS brut, quand il n'y a pas encore d'ancre
 *  `data-anker` posée. À préférer rarement : l'ancre de la maison d'abord. */
export async function capturerSelecteur(page, selecteurCss, { id, nom = "capture", timeoutMs = 8000 } = {}) {
  const loc = page.locator(selecteurCss).first();
  await loc.waitFor({ state: "visible", timeout: timeoutMs });
  const dir = dossierPreuve(id || nom);
  const pfad = join(dir, `${nom}.png`);
  await loc.screenshot({ path: pfad });
  return pfad;
}

/** Le texte visible d'une ancre (innerText, pas textContent : un
 *  <details> fermé ou un onglet caché ne doit pas rendre un texte qu'on
 *  n'a pas réellement VU — mémoire « innertext sous details fermé »). */
export async function texteDe(page, anker, { timeoutMs = 8000 } = {}) {
  const { ankerSelektor } = await import("../../../../../../scripts/v10/lauf4/ecran/seite.mjs");
  const sel = ankerSelektor(anker);
  const loc = page.locator(sel).first();
  await loc.waitFor({ state: "visible", timeout: timeoutMs });
  return (await loc.innerText()).trim();
}

/** Largeur 375 px (téléphone), hauteur raisonnable — mesure de la maison
 *  pour « trois largeurs ne trouvent pas un intervalle » : 375 est LA
 *  largeur de mesure par défaut de cette campagne, pas la seule qui existe. */
export async function largeur375(context, page) {
  await page.setViewportSize({ width: 375, height: 812 });
}

/** Rechargement + nouvelle lecture (un `reload` ne suffit pas : il faut
 *  rattendre la maison posée, sinon on relit un sol vide). */
export async function rechargerEtRelire(page, basisUrl, pfad = "/", opts = {}) {
  await page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
  return _ankommen(page, basisUrl, pfad, opts);
}

/**
 * « Profil wählen » à PLUSIEURS tuiles (seite.mjs#ankommen ne traverse que
 * la tuile UNIQUE). `label` : le texte EXACT de la tuile à choisir (relu à
 * l'écran, jamais deviné) — role=button ou texte, jamais une position.
 */
export async function profilChoisir(page, label, { timeoutMs = 8000 } = {}) {
  const loc = page.locator("button.pw-tile", { hasText: label }).first();
  await loc.waitFor({ state: "visible", timeout: timeoutMs });
  await loc.click();
  const r = await _wiederholtPruefen(async () => { const h = await page.evaluate(_hausInDerSeite); return { ok: h.haus, ...h }; }, { timeoutMs: 30000, taktMs: 500 });
  if (!r.ok) throw new Error(`« Profil wählen » : tuile « ${label} » cliquée, la maison ne s'est pas posée`);
  return r;
}

/**
 * Langue : AUCUNE ancre n'est encore établie pour ce sélecteur dans
 * ANKER-RESOLUTION-LAUF3.json ni dans src/ (mesure du 21.10, lot 0, grep
 * négatif) — les 80 contrôles profil × MA et les chapitres 1-2 ne l'exigent
 * pas. Ce point reste donc à vérifier au premier usage réel plutôt que
 * deviné ici : un faux sélecteur plausible qui « marche » sans ouvrir le
 * bon menu serait pire qu'un refus nommé. `candidats` : noms d'ancre à
 * essayer dans l'ordre, à compléter quand un chapitre en a besoin.
 */
export async function langueChoisir(page, code, { candidats = ["profil.sprache", "sprache", "profil.langue"], timeoutMs = 4000 } = {}) {
  const { waehlen } = await import("../../../../../../scripts/v10/lauf4/ecran/seite.mjs");
  for (const anker of candidats) {
    const r = await waehlen(page, anker, code, { timeoutMs }).catch((e) => ({ ok: false, grund: e.message }));
    if (r && r.ok) return { ok: true, grund: `choisi par l'ancre ${anker}` };
  }
  return { ok: false, grund: `aucune des ancres candidates (${candidats.join(", ")}) n'a pris « ${code} » : ancre réelle à établir au premier usage` };
}

// ------------------------------------------------------------
//  LE JOURNAL DES ÉCRITURES QUI ONT RÉUSSI (méthode, chemin, statut — jamais
//  un en-tête, jamais une valeur). La garde (garde-reseau.mjs) ne note que ce
//  qu'elle ABANDONNE ; ceci note ce qui a ÉTÉ LAISSÉ PASSER vers l'hôte
//  Supabase du staging avec une méthode d'écriture, et son statut HTTP réel.
// ------------------------------------------------------------
const METHODES_ECRITURE = new Set(["POST", "PATCH", "PUT", "DELETE"]);

/** Pose un écouteur de réponses qui alimente le journal `lignes` (tableau
 *  fourni par l'appelant, un par compte/contexte). Rend une fonction `off()`
 *  pour s'en détacher. N'enregistre QUE les requêtes vers l'hôte Supabase du
 *  staging (le reste n'est pas une écriture applicative du jeu). */
export function journalEcrituresPoser(context, lignes, { hoteStagingSupabase } = {}) {
  const ecouteur = async (response) => {
    try {
      const req = response.request();
      const m = req.method();
      if (!METHODES_ECRITURE.has(m)) return;
      const u = new URL(response.url());
      if (hoteStagingSupabase && u.host !== hoteStagingSupabase) return;
      lignes.push({ horodatage: new Date().toISOString(), methode: m, chemin: u.pathname, statut: response.status() });
    } catch { /* réponse illisible : rien d'écrit plutôt qu'une ligne fausse */ }
  };
  context.on("response", ecouteur);
  return () => context.off("response", ecouteur);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log("aides.mjs : module de bibliothèque, rien à exécuter seul. Voir README-HARNAIS.md.");
}
