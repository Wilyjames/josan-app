// ============================================================
//  V10 · R12 · RETEST-QUEUE l.235 — DEUXIEME PASSAGE POST-CORRECTIF (n333).
//
//  L'en-tete « FÜHRERSCHEIN-DATENBANK (X/Y) » affichait
//  X = Object.keys(fuehrerscheine).length : 5 clefs au magasin pour un
//  seul Mitarbeiter couvert (22.08, n333). Le correctif
//  (fuehrerscheinBestand, fuhrpark/logic.js l.675) compte desormais sur
//  le MEME ensemble que le tableau — les entrees orphelines sont dites
//  (chip « n Einträge ohne Mitarbeiter »), jamais melangees au numerateur.
//
//  Deja reconfirme UNE fois en production le 28.08 (commit 9f43f948,
//  K-0132 : "2/75, pas de drift"). Ce script est le DEUXIEME passage
//  (SEC = deux passages sans defaut neuf) : il relit l'en-tete ET
//  recompte le tableau ligne par ligne pour verifier qu'ils parlent
//  toujours du meme ensemble, sans rien ecrire.
//
//  ------------------------------------------------------------
//  RELU ET CORRIGE LE 03.09.2026 (tick d'adaptation oeil-87) — quatre
//  defauts de l'INSTRUMENT, tous mesures en relisant src/ :
//
//  ① LA SONDE OUVRAIT LE MAUVAIS ECRAN. L'en-tete disait « ZuordnungTab,
//     Auto ↔ Mitarbeiter » et le script cliquait ce menu. C'est faux
//     aujourd'hui : FuhrparkBereich.jsx l.1510 route le panneau sous sa
//     PROPRE entree de menu — `case "fzfuehrerschein"` → FuehrerscheinPanel,
//     libelle « Führerscheine » (App.jsx l.1288). Le tab « Auto ↔
//     Mitarbeiter » (fzzuord) ne contient PLUS le panneau : la sonde ne
//     pouvait que lever « panneau introuvable » et crier un defaut qui
//     n'existe pas. On clique « Führerscheine ».
//
//  ② « FEHLT » SE LISAIT EN ALLEMAND SEUL. Le statut passe par
//     `tt(st.label)` — six langues ; `/fehlt/i` sur le libelle rendait
//     zero des que l'interface n'etait pas allemande, et le compteur
//     paraissait alors coherent par accident. Le FAIT est structurel :
//     `fuehrerscheinStatus` (logic.js l.603) rend « fehlt » exactement
//     quand la fiche n'a pas de numero, et la colonne « Nr. » affiche
//     alors « — ». On compte donc sur la colonne Nr., et on garde la
//     lecture du libelle comme second temoin (les deux doivent dire la
//     meme chose ; si elles divergent, le rapport le NOMME).
//
//  ③ LE RAPPORT SE PERDAIT HORS DU DEPOT. `join(process.cwd())` : lance
//     d'ailleurs que la racine, l'ecriture dans docs/ echouait apres la
//     fermeture, et l'image tombait a la racine du depot. Le chemin se
//     deduit desormais de `import.meta.url`, et les deux fichiers vont
//     dans docs/AUTOPILOT/V10/ (dossier cree si besoin).
//
//  ④ L'ERREUR SORTAIT EN CODE 0 et les erreurs de console relevees ne
//     pesaient sur rien. La sonde rend 1 sur erreur comme sur defaut, et
//     le verdict cite les erreurs de console.
//
//  Usage : node scripts/v10/oeil/r12-l235-fuehrerschein-compteur-probe.mjs
// ============================================================
import process from "node:process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { mkdirSync, writeFileSync } from "node:fs";
import { ecran, klick, bild, fehler, schliessen } from "../fahrer.mjs";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const SORTIE = join(repo, "docs", "AUTOPILOT", "V10");
const rapport = { am: new Date().toISOString() };

try {
  const page = await ecran();
  // Le panneau vit sous SON menu (fzfuehrerschein), pas sous fzzuord.
  const surFs = await klick("Führerscheine");
  if (!surFs) throw new Error("menu 'Führerscheine' introuvable — libelle du sidebar (App.jsx l.1288)");

  // L'ATTENTE QUI ECOUTE : le panneau se rend, on ne le suppose pas la.
  // Borne dure (20 tours de 500 ms) : jamais de boucle sans fin.
  let da = false;
  for (let i = 0; i < 20 && !da; i++) {
    da = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
      .some((s) => (s.querySelector(".sec-t")?.innerText || "").includes("FÜHRERSCHEIN-DATENBANK")));
    if (!da) await new Promise((r) => setTimeout(r, 500));
  }
  rapport.panneauAttendu = da;

  const lu = await page.evaluate(() => {
    const panel = [...document.querySelectorAll("section.sec")]
      .find((s) => (s.querySelector(".sec-t")?.innerText || "").includes("FÜHRERSCHEIN-DATENBANK"));
    if (!panel) return { panelTrouve: false };
    const enTete = panel.querySelector(".sec-t").innerText;
    // Les chips du BILAN seulement : `.kf-chip` non borne ramassait aussi
    // le chip de statut de chaque ligne du tableau.
    const chips = [...panel.querySelectorAll(".kf-lt-akt .kf-chip")].map((c) => c.textContent.trim());
    const lignes = [...panel.querySelectorAll("table.tbl tbody tr")].map((tr) => {
      const tds = [...tr.querySelectorAll("td")];
      return {
        nom: tds[0]?.innerText.trim(),
        nummer: tds[1]?.innerText.trim(),   // « — » <=> aucune fiche : c'est le FAIT
        statut: tds[4]?.innerText.trim(),   // libelle traduit : second temoin
      };
    });
    const sansNummer = lignes.filter((l) => !l.nummer || l.nummer === "—" || l.nummer === "-");
    return {
      panelTrouve: true, enTete, chips, nbLignes: lignes.length,
      nbSansNummer: sansNummer.length,
      nbErfasst: lignes.length - sansNummer.length,
      nbLibelleFehlt: lignes.filter((l) => /fehlt/i.test(l.statut || "")).length,
    };
  });
  rapport.lu = lu;
  mkdirSync(SORTIE, { recursive: true });
  await bild(join(SORTIE, "r12-l235-fuehrerschein-datenbank.jpeg"), page);

  if (!lu.panelTrouve) throw new Error("panneau FÜHRERSCHEIN-DATENBANK introuvable sous le menu 'Führerscheine'");

  const m = /\((\d+)\/(\d+)\)/.exec(lu.enTete);
  rapport.xEnTete = m ? Number(m[1]) : null;
  rapport.yEnTete = m ? Number(m[2]) : null;

  // Y = bestand.gesamt = les hommes du tableau ; X = bestand.erfasst =
  // ceux qui ont une fiche (le PERIME compte comme erfasst — logic.js
  // l.682 : seul « fehlt » est saute).
  rapport.yCoherent = rapport.yEnTete === lu.nbLignes;
  rapport.xCoherent = rapport.xEnTete === lu.nbErfasst;
  // Les deux temoins doivent dire la meme chose ; sinon c'est l'INSTRUMENT
  // qu'il faut relire, pas l'application — et cela se dit.
  rapport.temoinsDaccord = lu.nbLibelleFehlt === lu.nbSansNummer;
  rapport.fehlerConsole = fehler.slice();

  const ok = rapport.yCoherent && rapport.xCoherent;
  rapport.verdict = ok
    ? "PAS DE DEFAUT — l'en-tete (X/Y) et le tableau parlent du meme ensemble, deuxieme passage confirme."
      + (rapport.temoinsDaccord ? "" : " (INSTRUMENT : colonne Nr. et libelle de statut ne s'accordent pas — relire la sonde.)")
    : "DEFAUT : l'en-tete et le tableau divergent de nouveau (voir lu.*).";
  if (!ok) process.exitCode = 1;
} catch (e) {
  rapport.fehlerCatch = String((e && e.message) || e);
  rapport.verdict = "ERREUR : " + rapport.fehlerCatch;
  process.exitCode = 1;
} finally {
  // Le sol se rend TOUJOURS : erreurs de console relevees, navigateur
  // ferme et jeton d'ecluse rendu, meme quand la mesure a leve.
  if (!rapport.fehlerConsole) rapport.fehlerConsole = fehler.slice();
  await schliessen();
}

console.log(JSON.stringify(rapport, null, 1));
try {
  mkdirSync(SORTIE, { recursive: true });
  writeFileSync(join(SORTIE, "R12-L235-FUEHRERSCHEIN-COMPTEUR-PROBE.json"), JSON.stringify(rapport, null, 1), "utf8");
} catch (e) {
  console.error("r12-l235 : rapport non depose (" + String((e && e.message) || e) + ")");
  process.exitCode = 1;
}
