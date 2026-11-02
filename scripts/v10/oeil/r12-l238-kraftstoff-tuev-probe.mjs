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
//  signale ⛔ TÜV à DEUX endroits (l.527/531 choix du véhicule, l.596
//  récapitulatif avant envoi) — ce tick clique les DEUX, à l'écran.
//
//  Geste : Anträge -> ⛽ Kraftstoff -> + Neue Anfrage -> "Material
//  abholen" (Grund pré-rempli, valide l'étape ① d'un clic) -> adresses
//  -> étape ④ Fahrzeug, choisir P-R12-FLOTTE -> lire le chip -> étape
//  ⑤ récapitulatif, lire la ligne Fahrzeug -> Zurück SANS envoyer (le
//  contrat ne pose pas de document réel, seule la mesure compte ici).
//
//  Usage : node scripts/v10/oeil/r12-l238-kraftstoff-tuev-probe.mjs
//
//  03.09.2026 (tick oeil-90 — on adapte l'INSTRUMENT, pas l'application).
//  QUATRE CÉCITÉS ÔTÉES, chacune mesurée en relisant src/ :
//  ① L'ÉTAPE ⑤ ÉTAIT LUE SUR UNE CLASSE QUI N'EXISTE PAS. La sonde
//     interrogeait `.kf-recap .kf-row` ; KraftstoffAnfrage.jsx rend
//     `<div className="kfs-recap">` (l.565). Le sélecteur ne rendait
//     JAMAIS rien : `recapLigneFahrzeug` restait null, `signalEtape5`
//     faux, et le verdict aurait crié ROUGE contre une application qui
//     affiche pourtant `⛔ TÜV abgelaufen — bitte melden` (l.596, dans un
//     `<b class="kf-tuev-weg">`). On lit la vraie classe, ET le témoin
//     dédié : un signal se prouve par sa marque, pas par une sous-chaîne.
//  ② LE MOT « Fahrzeug » PASSE PAR tt() (six langues, comme l'écran de
//     connexion) : la ligne du récapitulatif se vise par son icône 🚗 ;
//     son texte ne sert qu'à rendre compte.
//  ③ LE SOL SE REND TOUJOURS. « Zurück » n'était cliqué que sur le chemin
//     heureux : une erreur au milieu de l'assistant laissait le brouillon
//     ouvert pour le mesureur suivant. Il part désormais en `finally`, et
//     les erreurs de console y sont recueillies aussi (elles étaient
//     perdues exactement le jour où elles comptaient).
//  ④ « AUCUN SIGNAL AUX DEUX ÉTAPES » N'EST PAS UNE PREUVE DE DÉFAUT :
//     le sol (P-R12-FLOTTE, TÜV -10 j) a pu être nettoyé, ou son
//     `tuevBis` renouvelé — depuis l'assistant, la sonde ne peut pas
//     trancher. Elle rend INCONCLUANT et NOMME les deux causes, au lieu
//     d'accuser l'application de sa propre cécité (leçon K-1414).
//
//  03.09.2026, MATIN (tick oeil-zeit-geld) — deux corrections de plus, après
//  la relecture de KraftstoffAnfrage.jsx du matin :
//  ⑤ LES NUMÉROS DE LIGNE CITÉS ONT BOUGÉ. Relevé du 03.09 : le chip du
//     choix du véhicule est l.527 (`tt("· ⛔ TÜV")` dans le `<b>`) et l.531
//     (`" · " + tt("TÜV abgelaufen — bitte melden")`) ; le récapitulatif est
//     l.565 (`kfs-recap`), la ligne 🚗 l.584, la marque `kf-tuev-weg` l.596.
//     Les CLASSES et les icônes, elles, sont vérifiées inchangées.
//  ⑥ « TÜV » N'EST PAS UN SIGNAL, C'EST UN MOT — ET IL PASSE PAR tt().
//     `signalEtape4` ne testait que `/TÜV/`. Sur un écran en polonais ou en
//     turc, la phrase du chip est traduite : rien ne garantit que ces trois
//     lettres survivent, et la sonde rendrait « aucun signal » sur un écran
//     qui signale. Ce qui NE se traduit PAS, c'est le pictogramme ⛔ (écrit
//     en dur des deux côtés du tt(), l.527 et l.596). On accepte donc ⛔ OU
//     « TÜV », et le rapport dit LEQUEL des deux a porté.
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
  // 03.09.2026 — LA VRAIE CLASSE EST `kfs-recap` (KraftstoffAnfrage.jsx
  // l.565), et la ligne se vise par son icone 🚗 (l.584) : le mot "Fahrzeug" passe
  // par tt() et change avec la langue de l'ecran. `.kf-tuev-weg` (l.596) est
  // la marque meme du signal ; `nLignes` dit si l'ecran a seulement ete lu.
  const recap = await page.evaluate(() => {
    const rows = [...document.querySelectorAll(".kfs-recap .kf-row")];
    const ligne = rows.find((r) => ((r.querySelector(".kf-k") || {}).innerText || "").includes("🚗"))
      || rows.find((r) => (r.innerText || "").includes("Fahrzeug"));
    return {
      texte: ligne ? ligne.innerText.replace(/\s+/g, " ").trim() : null,
      marque: !!(ligne && ligne.querySelector(".kf-tuev-weg")),
      nLignes: rows.length,
    };
  });
  rapport.recapLigneFahrzeug = recap.texte;
  rapport.recapMarqueTuev = recap.marque;
  rapport.recapNLignes = recap.nLignes;
  await bild(join(repo, "r12-l238-C-etape5-recap.jpeg"), page);

  // 03.09.2026 ⑥ — LE PICTOGRAMME D'ABORD, LE MOT ENSUITE. « ⛔ » est ecrit en
  // dur (l.527 et l.596) ; « TÜV » vient de tt() et peut disparaitre avec la
  // langue. Le rapport dit lequel des deux temoins a porte.
  const signeTuev = (txt) => {
    const s = String(txt || "");
    return { par_pictogramme: s.includes("⛔"), par_mot: /TÜV/.test(s) };
  };
  rapport.temoinsEtape4 = signeTuev(rapport.chipEtape4Apres);
  rapport.temoinsEtape5 = { ...signeTuev(rapport.recapLigneFahrzeug), par_marque: recap.marque };
  rapport.signalEtape4 = rapport.temoinsEtape4.par_pictogramme || rapport.temoinsEtape4.par_mot;
  rapport.signalEtape5 = recap.marque
    || rapport.temoinsEtape5.par_pictogramme || rapport.temoinsEtape5.par_mot;
  rapport.verdict = (rapport.signalEtape4 && rapport.signalEtape5)
    ? "VERT — l.238 (moitie Kraftstoff) CONFIRME A L'ECRAN : la Kraftstoff-Anfrage signale le TÜV abgelaufen de P-R12-FLOTTE a l'etape 4 (choix du vehicule, chipEtape4Apres) ET a l'etape 5 (recapitulatif avant envoi, recapLigneFahrzeug + marque .kf-tuev-weg). La moitie Fahrgemeinschaft reste ouverte : elle attend le TEST 75 (R14)."
    : (!rapport.signalEtape4 && !rapport.signalEtape5)
      // 03.09.2026 — une sonde ne deduit pas un defaut de sa propre cecite
      // (K-1414). Aucun signal NULLE PART se lit d'abord comme un sol perdu.
      ? "INCONCLUANT — aucun signal TÜV ni a l'etape 4 ni a l'etape 5, et cet assistant ne permet pas de trancher entre : (a) LE SOL A DISPARU — P-R12-FLOTTE supprime, ou son tuevBis renouvele donc plus 'abgelaufen' (le chip n'a alors AUCUNE raison de paraitre) ; (b) l'application ne signale plus rien. A trancher en lisant le TÜV de P-R12-FLOTTE dans Fahrzeugliste AVANT de conclure quoi que ce soit. Voir chipEtape4Apres, recapLigneFahrzeug, recapNLignes."
      : "ROUGE — le signal existe d'un cote et pas de l'autre (le sol est donc bon, un vehicule au TÜV expire est bien choisi) : etape 4 = " + rapport.signalEtape4 + ", etape 5 = " + rapport.signalEtape5 + ". Voir chipEtape4Apres et recapLigneFahrzeug/recapMarqueTuev.";
} catch (e) {
  rapport.fehler = String((e && e.message) || e);
} finally {
  // 03.09.2026 — LE SOL SE REND TOUJOURS, MEME QUAND LA MESURE ECHOUE.
  // "Zurück" referme le brouillon sans creer d'Anfrage reelle ; il n'etait
  // clique que sur le chemin heureux, donc jamais le jour d'une erreur —
  // l'assistant restait ouvert au milieu pour le mesureur suivant. L'echec
  // du retour est NOMME, jamais avale.
  try { await klick("Zurück"); } catch (e2) { rapport.retourAbandonEchoue = String((e2 && e2.message) || e2); }
  // Les erreurs de console etaient recueillies sur le seul chemin heureux :
  // perdues exactement le jour ou elles expliquent l'echec.
  rapport.erreursConsole = fehler.slice(0, 20);
  await schliessen();
}

const cible = join(repo, "docs", "AUTOPILOT", "V10", "R12-L238-KRAFTSTOFF-PROBE.json");
writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
console.log(JSON.stringify(rapport, null, 1));
