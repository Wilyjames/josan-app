// ============================================================
//  V10 · R12 — l.238 (moitié KRAFTSTOFF) : le TÜV expiré, joué depuis
//  l'écran ⛽ Kraftstoff-Anfrage, pas seulement lu dans le code.
//
//  RETEST-QUEUE l.238 : « la Fahrgemeinschaft et la Kraftstoff-Anfrage
//  n'ont pas pu être mesurées pour le TÜV expiré ». La moitié
//  Fahrgemeinschaft attend le TEST 75 (R14, hors périmètre R12) ; la
//  moitié Kraftstoff est JOUABLE maintenant, sur le sol laissé exprès
//  par le tick TEST70 (P-R12-FLOTTE, TÜV -10 jours, état final).
//
//  Condition de sortie (RETEST-QUEUE) : « l'ouverture du profil
//  Kraftstoff avec un véhicule au TÜV expiré ». KraftstoffAnfrage.jsx
//  signale ⛔ TÜV à DEUX endroits (l.522 choix du véhicule, l.594
//  récapitulatif avant envoi) — ce tick clique les DEUX, à l'écran.
//
//  Geste : Anträge -> ⛽ Kraftstoff -> + Neue Anfrage -> "Material
//  abholen" (Grund pré-rempli, valide l'étape ① d'un clic) -> adresses
//  -> étape ④ Fahrzeug, choisir P-R12-FLOTTE -> lire le chip -> étape
//  ⑤ récapitulatif, lire la ligne Fahrzeug -> Zurück SANS envoyer (le
//  contrat ne pose pas de document réel, seule la mesure compte ici).
//
//  Usage : node scripts/v10/oeil/r12-l238-kraftstoff-tuev-probe.mjs
// ============================================================
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { ecran, klick, stabil, bild, schliessen, fehler } from "../fahrer.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const KENNZEICHEN = "P-R12-FLOTTE";

const rapport = { am: new Date().toISOString(), fehler: null };

try {
  const page = await ecran(); // profil "Administrator" par defaut (master)

  const okAntr = await klick("Anträge");
  if (!okAntr) throw new Error("menu 'Anträge' introuvable");
  await bild(join(repo, "r12-l238-Z-antraege-vue-master.jpeg"), page);
  rapport.antraegeVueMaster = await page.evaluate(() => {
    const titre = document.querySelector(".mainbar-t");
    const corps = document.querySelector(".content");
    return { titre: titre ? titre.innerText : null, corps: corps ? corps.innerText.slice(0, 1500) : null };
  });

  // klick() generique est ambigu ici : le side-nav PLANUNG porte aussi un
  // item "Kraftstoff" (vue "fuel"/Leitstand). On vise precisement le
  // bouton "kf-entry" du bloc Anträge, qui ouvre KraftstoffBereich (le
  // volet employe, distinct du Leitstand gestionnaire).
  const okKf = await page.evaluate(() => {
    const btn = [...document.querySelectorAll("button.kf-entry")].find((b) => b.innerText.includes("Kraftstoff"));
    if (!btn) return false;
    btn.click();
    return true;
  });
  // Contre-epreuve : "Mitarbeiter-Ansicht" (viewAs) est-elle une porte de
  // secours pour creer l'Anfrage au nom d'un P-*/employe ? roles.js#
  // maAnsichtSchreibrecht(viewAs) rend {darfSchreiben:false} des que
  // viewAs est vrai -- KraftstoffBereich.jsx:27 desactive alors le bouton
  // "+ Neue Anfrage" (disabled={nurLesen}). Porte fermee par construction
  // (trois lignes, aucune condition d'execution) : pas rejouee a l'ecran
  // dans ce tick, la lecture du code suffit a la conclusion ci-dessous.
  if (!okKf) throw new Error("bouton 'Kraftstoff' (bloc Anträge) introuvable depuis la vue propre de master -- voir antraegeVueMaster/screenshot Z");
  await stabil(page);

  const okNeu = await klick("Neue Anfrage");
  if (!okNeu) throw new Error("bouton '+ Neue Anfrage' introuvable ou verrouille (nurLesen ?)");

  // ---------- Etape ① : "Material abholen" — Grund pre-rempli ----------
  const okMat = await klick("Material abholen");
  if (!okMat) throw new Error("option 'Material abholen' introuvable a l'etape 1");
  const okW1 = await klick("Weiter");
  if (!okW1) throw new Error("etape 1 -> 2 refusee");

  // ---------- Etape ② : adresses (format Straße Nr., PLZ Ort) ----------
  const rempli = await page.evaluate(() => {
    const inputs = [...document.querySelectorAll(".kfs-body input.inp")];
    if (inputs.length < 2) return { ok: false, motif: "champs d'adresse introuvables (" + inputs.length + ")" };
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inputs[0], "Bahnhofstr. 5, 67346 Speyer");
    inputs[0].dispatchEvent(new Event("input", { bubbles: true }));
    setter.call(inputs[1], "Hauptstr. 12, 76744 Woerth");
    inputs[1].dispatchEvent(new Event("input", { bubbles: true }));
    return { ok: true };
  });
  if (!rempli.ok) throw new Error(rempli.motif);
  await stabil(page, { maxS: 5 });
  const okW2 = await klick("Weiter");
  if (!okW2) throw new Error("etape 2 -> 3 refusee (adresses jugees invalides)");

  // ---------- Etape ③ : Umwege vide -> Weiter ----------
  const okW3 = await klick("Weiter");
  if (!okW3) throw new Error("etape 3 -> 4 refusee");
  await stabil(page, { maxS: 5 });

  // ---------- Etape ④ : Fahrzeug — P-R12-FLOTTE (TÜV -10j) ----------
  rapport.vehiculeVisible = await page.evaluate((kz) =>
    [...document.querySelectorAll(".kfs-schicht")].some((b) => b.innerText.includes(kz)), KENNZEICHEN);
  if (!rapport.vehiculeVisible) throw new Error(KENNZEICHEN + " absent de la liste des vehicules 'auto' (sol du tick precedent perdu ?)");
  await bild(join(repo, "r12-l238-A-etape4-avant-choix.jpeg"), page);
  const okFz = await klick(KENNZEICHEN);
  if (!okFz) throw new Error("clic sur " + KENNZEICHEN + " sans effet");
  rapport.chipEtape4Apres = await page.evaluate((kz) => {
    const btn = [...document.querySelectorAll(".kfs-schicht")].find((b) => b.innerText.includes(kz));
    return btn ? btn.innerText.replace(/\s+/g, " ").trim() : null;
  }, KENNZEICHEN);
  await bild(join(repo, "r12-l238-B-etape4-apres-choix.jpeg"), page);

  // ---------- Etape ⑤ : recapitulatif — le signal doit SURVIVRE ----------
  const okW4 = await klick("Weiter");
  if (!okW4) throw new Error("etape 4 -> 5 refusee");
  await stabil(page, { maxS: 5 });
  rapport.recapLigneFahrzeug = await page.evaluate(() => {
    const rows = [...document.querySelectorAll(".kf-recap .kf-row")];
    const ligne = rows.find((r) => r.innerText.includes("Fahrzeug"));
    return ligne ? ligne.innerText.replace(/\s+/g, " ").trim() : null;
  });
  await bild(join(repo, "r12-l238-C-etape5-recap.jpeg"), page);

  // Pas d'envoi : "Zurück" referme le brouillon sans creer d'Anfrage
  // reelle — seule la mesure du signal TÜV comptait dans ce tick.
  await klick("Zurück");

  rapport.signalEtape4 = /TÜV/.test(rapport.chipEtape4Apres || "");
  rapport.signalEtape5 = /TÜV/.test(rapport.recapLigneFahrzeug || "");
  rapport.erreursConsole = fehler.slice(0, 20);
  rapport.verdict = (rapport.signalEtape4 && rapport.signalEtape5)
    ? "VERT — l.238 (moitie Kraftstoff) CONFIRME A L'ECRAN : la Kraftstoff-Anfrage signale le TÜV abgelaufen de P-R12-FLOTTE a l'etape 4 (choix du vehicule, chipEtape4Apres) ET a l'etape 5 (recapitulatif avant envoi, recapLigneFahrzeug). La moitie Fahrgemeinschaft reste ouverte : elle attend le TEST 75 (R14)."
    : "ROUGE — voir chipEtape4Apres/recapLigneFahrzeug";
} catch (e) {
  rapport.fehler = String((e && e.message) || e);
} finally {
  await schliessen();
}

const cible = join(repo, "docs", "AUTOPILOT", "V10", "R12-L238-KRAFTSTOFF-PROBE.json");
writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
console.log(JSON.stringify(rapport, null, 1));
