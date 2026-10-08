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

// 08.10.2026, premier jeu du J0 à l'écran (ProjekteBereich.jsx) : la liste
// rend des cartes `[data-anker="projekte.projekt"]` ; le détail n'a PAS de
// bouton « Speichern », chaque champ du bloc SOLL s'écrit à son onBlur
// (« Budget (€, vom Kunden) », « Zeitraum von », « bis »). Un champ se
// cherche donc par le texte PROPRE de son label, jamais par une sous-chaîne
// (« von » se trouve aussi dans « vom Kunden »).
async function listeSicher(page) {
  await page.evaluate(() => { const z = document.querySelector('[data-anker="projekte.zurueck"]'); if (z) z.click(); });
  for (let i = 0; i < 10; i++) {
    await warten(400);
    const n = await page.evaluate(() => document.querySelectorAll('[data-anker="projekte.projekt"]').length);
    if (n) return true;
  }
  return false;
}
async function ficheOuvrir(page, baustelle) {
  const clic = await page.evaluate((b) => {
    const c = [...document.querySelectorAll('[data-anker="projekte.projekt"]')].find((x) => { const t = x.querySelector(".kf-item-t"); return t && (t.innerText || "").includes(b); });
    if (!c) return false;
    c.scrollIntoView({ block: "center", behavior: "instant" }); c.click(); return true;
  }, baustelle);
  if (!clic) return { ok: false, grund: `carte « ${baustelle} » introuvable dans la liste des Projekte` };
  for (let i = 0; i < 10; i++) {
    await warten(400);
    const titre = await page.evaluate(() => { const t = document.querySelector('[data-anker="projekte.titel"]'); return t ? t.innerText : null; });
    if (titre != null) return titre.includes(baustelle) ? { ok: true } : { ok: false, grund: `détail ouvert sur « ${titre} », pas sur « ${baustelle} » : rien n'est écrit` };
  }
  return { ok: false, grund: "le détail du Projekt ne s'ouvre pas" };
}
// Lit ou écrit les trois champs du bloc SOLL du détail ouvert.
async function sollFelder(page, werte) {
  return page.evaluate((werte) => {
    const sec = document.querySelector('[data-anker="projekte.soll"]');
    const bloc = sec && sec.closest(".sec");
    if (!bloc) return { da: false };
    const propre = (l) => [...l.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join("").replace(/\s+/g, " ").trim();
    const champ = (nom) => { const l = [...bloc.querySelectorAll("label")].find((x) => propre(x) === nom); return l ? l.querySelector("input") : null; };
    const els = { budget: champ("Budget (€, vom Kunden)"), von: champ("Zeitraum von"), bis: champ("bis") };
    const lu = () => ({ da: true, budget: els.budget && els.budget.value, von: els.von && els.von.value, bis: els.bis && els.bis.value, manque: Object.keys(els).filter((k) => !els[k]) });
    if (!werte) return lu();
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
    for (const k of Object.keys(werte)) {
      const el = els[k]; if (!el || el.disabled) continue;
      el.focus(); setter.call(el, String(werte[k]));
      el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true }));
      el.blur();
    }
    const r = lu(); r.gesperrt = Object.keys(els).filter((k) => els[k] && els[k].disabled); return r;
  }, werte || null);
}
async function bandeauLire(page) {
  return page.evaluate(() => {
    const t = (document.body.innerText || "").replace(/\s+/g, " ");
    const zr = /📆\s*([0-9]{4}-[0-9]{2}-[0-9]{2})\s*→\s*([0-9]{4}-[0-9]{2}-[0-9]{2})/.exec(t);
    return { von: zr ? zr[1] : null, bis: zr ? zr[2] : null };
  });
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
        if (!(await listeSicher(page))) { gesteErgebnis(o, g, "BLOCKED", null, "la liste des Projekte ne se rend pas"); continue; }
        const ouvre = await ficheOuvrir(page, p.baustelle);
        if (!ouvre.ok) { gesteErgebnis(o, g, ouvre.grund.startsWith("carte") ? "BLOCKED" : "FAIL", null, ouvre.grund); continue; }
        const avant = await sollFelder(page);
        if (!avant.da || avant.manque.length) { gesteErgebnis(o, g, "FAIL", avant, `bloc SOLL incomplet, champs absents : ${(avant.manque || []).join(", ") || "le bloc"}`); continue; }
        const cible = { budget: p.budget, von: VON, bis: BIS };
        if (avant.von === VON && avant.bis === BIS && String(avant.budget) === String(p.budget)) { gesteErgebnis(o, g, "PASS", { ...avant, schonZu: true }, null); continue; } // « schonZu » dans `lu`, le 6e argument est la liste des ANCRES (lot 9)
        // Jamais écraser une valeur posée par quelqu'un d'autre : seul un champ vide ou nul s'écrit.
        const autre = ["von", "bis"].filter((k) => avant[k] && avant[k] !== cible[k]).concat(avant.budget && avant.budget !== "0" && String(avant.budget) !== String(p.budget) ? ["budget"] : []);
        if (autre.length) { gesteErgebnis(o, g, "BLOCKED", avant, `valeur déjà posée par quelqu'un d'autre (${autre.map((k) => `${k}=${avant[k]}`).join(", ")}) : rien n'est écrit`); continue; }
        // UN CHAMP À LA FOIS, 1,5 s entre deux. Constat du 08.10 (BEFUNDE,
        // ProjekteBereich.jsx sollSetzen) : « von » et « bis » s'écrivent
        // chacun en `{ ...projekt.zeitraum, x }` sur le projet du dernier
        // rendu ; deux blurs rapprochés, le second efface le premier.
        let pose = {};
        for (const k of ["budget", "von", "bis"]) {
          pose = await sollFelder(page, { [k]: cible[k] });
          if (pose.gesperrt && pose.gesperrt.length) break;
          await warten(1500);
        }
        if (pose.gesperrt && pose.gesperrt.length) { gesteErgebnis(o, g, "FAIL", pose, `champs verrouillés pour ce profil : ${pose.gesperrt.join(", ")}`); continue; }
        // Relecture sur un détail rouvert : la liste, puis la fiche.
        await listeSicher(page);
        const re = await ficheOuvrir(page, p.baustelle);
        const apres = re.ok ? await sollFelder(page) : { da: false };
        const bandeau = re.ok ? await bandeauLire(page) : {};
        const ok = apres.da && apres.von === VON && apres.bis === BIS && String(apres.budget) === String(p.budget) && bandeau.von === VON && bandeau.bis === BIS;
        gesteErgebnis(o, g, ok ? "PASS" : "FAIL", { ...apres, bandeau }, ok ? null : `relecture : attendu ${VON} → ${BIS}, budget ${p.budget} ; lu ${apres.von} → ${apres.bis}, budget ${apres.budget}, bandeau ${bandeau.von} → ${bandeau.bis}`);
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};
