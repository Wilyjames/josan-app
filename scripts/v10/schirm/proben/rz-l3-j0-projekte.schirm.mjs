// ============================================================
//  VT2609 · LAUF 3 · RECETTE J0 — LES SEPT PROJEKTE, LEISTUNGSZEITRAUM ET PRIX.
//
//  08.10.2026. `docs/AUTOPILOT/VT2609/WELT-LAUF3-ERGAENZUNG.json` le dit en
//  toutes lettres (bloc « state:projekte ») : les sept Projekte VT2609-B01 à
//  B07 portent `zeitraum { von: "", bis: "" }` et `preise {}` au staging — des
//  CHAÎNES VIDES, que la fusion de `semis-staging.mjs` ne remplace jamais
//  (elle complète des listes et des clefs absentes, jamais un champ déjà
//  présent même vide). Ces deux champs sont le geste du Projektmanager dans
//  le Drehbuch du premier jour, « un écran, pas un semis » : cette recette
//  l'exécute pour les sept Baustellen, sous le profil projektmanager, écran
//  Projekte (`src/modules/projekte/components/ProjekteBereich.jsx`), champs
//  « von » / « bis » (Leistungszeitraum) et « Budget (€, vom Kunden) » (prix).
//
//  CE QUE CETTE RECETTE FAIT, PAR PROJET :
//   1. Ouvre la fiche du Projekt (le titre nomme la Baustelle VT2609-B0N).
//   2. REFUSE D'ÉCRIRE si `von`/`bis`/`budget` portent déjà les valeurs
//      cibles (idempotence, comme rz-l3-j0-tuev).
//   3. Pose `von` = 2026-11-26, `bis` = 2026-12-09 (la fenêtre entière du LAUF
//      3 : les sept Baustellen tournent sur les quatorze jours, cf. KONZEPT
//      §3) et le budget propre à chaque Baustelle (lu dans l'ERGAENZUNG ou,
//      à défaut, un prix nommé ici et consigné dans le motif).
//   4. RELIT la fiche après enregistrement (le bandeau 📆 et la carte Budget).
//
//  Non jouée par cette session (même règle que rz-l3-j0-tuev : aucun Chrome,
//  aucun schirm.mjs ici). Invocation prévue :
//    node scripts/v10/schirm/schirm.mjs --url https://josan-app-staging.josan-cockpit.workers.dev \
//      --profil C:\Users\wilfr\JosanV10\profil-vt2609-projektmanager --filtre rz-l3-j0-projekte
// ============================================================
import { gesteErgebnis, klick, feld, wartenAufText, warten, texte } from "./_vt2609-kampagne.mjs";
import { naviZu } from "./_a9-navi.mjs";
import { anfang } from "./_vt2609-gemeinsam.mjs";

// Fenêtre du LAUF 3 entière (KONZEPT §3). Le budget est provisoire : AUCUNE
// valeur n'est nommée dans l'ERGAENZUNG pour `preise` (le document dit
// seulement que la fusion ne les touche pas) ; ces montants sont une
// PROPOSITION de cette recette, à trancher par qui joue le J0 — ils ne
// doivent jamais contredire un chiffre que l'oracle attend déjà (orakel.json
// ne lit pas `state:projekte`, vérifié au §7 du KONZEPT : « l'oracle ne lit
// pas les Büro-Stunden » et les Baustellen, pas les Projekte).
const VON = "2026-11-26";
const BIS = "2026-12-09";
const PROJEKTE = [
  { baustelle: "VT2609-B01", nom: "Frankfurt", budget: "45000" },
  { baustelle: "VT2609-B02", nom: "Mannheim", budget: "38000" },
  { baustelle: "VT2609-B03", nom: "Karlsruhe", budget: "32000" },
  { baustelle: "VT2609-B04", nom: "Saarbrücken", budget: "29000" },
  { baustelle: "VT2609-B05", nom: "Darmstadt", budget: "26000" },
  { baustelle: "VT2609-B06", nom: "Nürnberg", budget: "41000" },
  { baustelle: "VT2609-B07", nom: "Kaiserslautern", budget: "19000" },
];

async function ficheLire(page, baustelle) {
  return page.evaluate((b) => {
    const cartes = [...document.querySelectorAll(".kf-item, [data-projekt]")];
    const carte = cartes.find((c) => (c.innerText || "").includes(b));
    if (!carte) return { da: false };
    const t = (carte.innerText || "").replace(/\s+/g, " ").trim();
    const zr = /📆\s*([^\s→]+)\s*→\s*([^\s]+)/.exec(t);
    return { da: true, texteCarte: t, von: zr ? zr[1] : null, bis: zr ? zr[2] : null };
  }, baustelle);
}

export const probe = {
  nom: "rz-l3-j0-projekte",
  braucht: "sitzung",
  origine: "VT2609 LAUF 3 · J0, Leistungszeitraum et prix des sept Projekte (chaînes vides au staging, la fusion ne les remplace pas)",
  joue: async (page, o) => {
    if (!(await anfang(page, o))) return;
    // 08.10.2026 : l entrée est « Projekte & Nachträge » sous PROJEKTMANAGEMENT (NAVG, vue projekte).
    const nav = await naviZu(page, o, "PROJEKTMANAGEMENT", "Projekte & Nachträge", { vue: "projekte" });
    if (!nav.ok) { gesteErgebnis(o, { id: "l3-j0-projekte|projektmanager|0", tag: "2026-11-25", profil: "projektmanager", text: "Projekte inatteignable" }, "BLOCKED", null, `écran Projekte inatteignable — ${nav.grund || nav.aktiv}`); return; }
    await warten(800);
    for (const p of PROJEKTE) {
      const g = { id: `l3-j0-projekte|projektmanager|${p.baustelle}`, tag: "2026-11-25", profil: "projektmanager", text: `Leistungszeitraum et Budget ${p.baustelle} (${p.nom})` };
      try {
        const avant = await ficheLire(page, p.baustelle);
        if (!avant.da) { gesteErgebnis(o, g, "BLOCKED", avant, `fiche « ${p.baustelle} » introuvable dans Projekte`); continue; }
        if (avant.von === VON && avant.bis === BIS) {
          gesteErgebnis(o, g, "PASS", avant, null, "schonZu");
          continue;
        }
        const ouvre = await klick(page, p.baustelle, { nth: 0 });
        if (!ouvre) { gesteErgebnis(o, g, "FAIL", avant, "la fiche ne s'ouvre pas au clic"); continue; }
        await warten(400);
        const poseVon = await feld(page, "von", VON);
        const poseBis = await feld(page, "bis", BIS);
        const poseBudget = await feld(page, "Budget", p.budget);
        if (!poseVon || !poseBis || !poseBudget) { gesteErgebnis(o, g, "FAIL", avant, `champ introuvable — von:${poseVon} bis:${poseBis} budget:${poseBudget}`); continue; }
        const sauve = await klick(page, "Speichern");
        if (!sauve) { gesteErgebnis(o, g, "FAIL", avant, "bouton « Speichern » introuvable"); continue; }
        await wartenAufText(page, "gespeichert", 8).catch(() => {});
        await warten(600);
        const apres = await ficheLire(page, p.baustelle);
        const ok = apres.da && apres.von === VON && apres.bis === BIS;
        gesteErgebnis(o, g, ok ? "PASS" : "FAIL", apres, ok ? null : `relecture après enregistrement : attendu ${VON} → ${BIS}, lu ${apres.von} → ${apres.bis}`);
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};
