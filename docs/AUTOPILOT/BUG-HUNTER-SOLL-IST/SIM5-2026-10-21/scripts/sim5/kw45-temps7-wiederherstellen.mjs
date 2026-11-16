// ============================================================
//  SIM5 · KW45 · TEMPS ⑦ — « Wiederherstellen sans effet » : CANDIDAT → ÉTABLI ou FAUX.
//
//  Au temps ⑤ bis je l'ai signalé comme CANDIDAT, honnêtement, parce que je
//  ne l'avais pas instrumenté au niveau des clefs : j'avais cliqué, attendu
//  480 s, et constaté que la pièce ne revenait pas. Ça ne suffit pas à
//  nommer un écart. Trois causes restaient ouvertes, et ce banc les sépare :
//
//   (a) LA PORTE REFUSE. `dokumentWiederherstellen` lève sur cinq conditions
//       (rôle, motif, pièce introuvable, pièce non retirée, MOIS CLOS) et
//       `RueckwegKnopf` affiche le message de la porte MOT POUR MOT dans un
//       toast d'erreur. Un toast vit ~3 s : ma passe précédente ne l'a pas
//       guetté, donc je ne l'ai pas vu. S'il y en a un, il NOMME la cause,
//       et le geste n'est pas un défaut mais un REFUS — à qualifier comme tel.
//   (b) L'ÉCRITURE N'ARRIVE JAMAIS / ARRIVE ET N'A PAS D'EFFET. Le journal
//       des écritures par clef (méthode + chemin + clef, jamais un corps)
//       tranche : pas de PATCH `state:verwaltung` = rien n'est parti ;
//       PATCH 200 + pièce toujours archivée = écart réel.
//   (c) C'EST LA LATENCE DÉJÀ MESURÉE, pas un second défaut. Le temps ⑤ bis
//       a montré que l'écriture métier part APRÈS ~133 Mo de journal, et que
//       ce coût CROÎT avec l'heure. 480 s pouvaient être trop courts. Le
//       plafond passe donc à 1200 s, et on horodate la PATCH.
//
//  ON ATTEND LE FAIT : actives +1 ET archivées −1, lus à l'écran. Jamais une
//  durée devinée — c'est la leçon du temps ④.
//
//  REMISE EN ÉTAT : si la pièce revient, M01 porterait 2 pièces actives là où
//  la source n'en prescrit qu'une. Le banc la retire alors par le geste S022
//  avec un motif écrit, pour rendre M01 à l'état prescrit (1 active,
//  2 archivées). Dans les deux branches, l'état final est l'état prescrit.
//
//  MORCEAU SERVI relevé au début ET à la fin (train 24 en cours de pose).
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, STAGING } from "./comptes.mjs";
import { wiederholtPruefen, waehlen, dossierPreuve, capturerSelecteur } from "./aides.mjs";
import { navigieren, TOAST_QUELLE } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const NOM = "Alice Muster";
const ID = "temps7-wiederherstellen";
const PLAFOND_MS = 1200000;   // 20 min — plus long que les 480 s du temps ⑤ bis
const TAKT_MS = 1500;
const MOTIF = "SIM5 KW45 temps 7 : mesure instrumentee du geste de restauration (S022 retour)";
const MOTIF_REMISE = "SIM5 KW45 temps 7 : remise de M01 a l'etat prescrit par S013 (1 piece active) apres la mesure";

const S_KASTEN = '[data-anker="verwaltung.unterlagenkasten"]';
const S_RETOUR = '[data-anker="verwaltung-dokument-entfernen-retour"]';
const S_ARCHIV = "details.vw-archiv";

const lireBuild = (page) => page.evaluate(() => {
  const s = [...document.querySelectorAll("script[src]")].map((x) => x.getAttribute("src"));
  const i = s.find((x) => /index-.*\.js/.test(x || ""));
  return i ? i.split("/").pop() : null;
});
const attendreSel = (page, sel, t = 45000) =>
  wiederholtPruefen(async () => ({ ok: (await page.locator(sel).count()) > 0 }), { timeoutMs: t, taktMs: 1200 });

async function ouvrirDossier(page) {
  await navigieren(page, "/dokumente");
  await attendreSel(page, 'table.tbl.vw-tbl tbody tr[data-verwaltung-key]');
  await waehlen(page, "verwaltung.ma-wahl", NOM, { timeoutMs: 12000 });
  await page.waitForTimeout(2500);
  await attendreSel(page, S_KASTEN);
  await page.evaluate(TOAST_QUELLE).catch(() => {});   // le guetteur de toasts
}

/** Les deux comptes, lus SANS ouvrir l'archive : le <summary> porte le sien. */
async function comptes(page) {
  const actives = await page.locator(S_KASTEN).locator('[data-anker="verwaltung.dokument"]').count().catch(() => -1);
  const t = await page.locator(S_ARCHIV).first().locator("summary").innerText().catch(() => "");
  const m = /\((\d+)\)/.exec(t || "");
  return { actives, archivees: m ? +m[1] : -1 };
}
const ramasserToasts = (page) =>
  page.evaluate(() => { const l = window.__rzToasts || []; window.__rzToasts = []; return l; }).catch(() => []);

const b = await chromium.launch({ headless: true, executablePath: resoudreCheminChromium() || undefined });
let c = null;
const out = { quand: new Date().toISOString(), staging: STAGING, mitarbeiter: NOM,
  question: "le geste de restauration (S022, retour) produit-il son effet ?",
  plafond_attente_s: PLAFOND_MS / 1000, ecritures: [], toasts: [] };
const t0 = Date.now();
try {
  c = await ouvrirCompte(b, "p-rolle-verwaltung", { pfad: "/dokumente" });
  c.context.on("request", (q) => {
    try {
      const m = q.method(); if (m !== "PATCH" && m !== "POST") return;
      const u = new URL(q.url()); if (!/supabase\.co$/.test(u.hostname)) return;
      out.ecritures.push({ t_s: +((Date.now() - t0) / 1000).toFixed(1), m, chemin: u.pathname,
        clef: (u.searchParams.get("key") || "").replace(/^eq\./, "") || null });
    } catch { /* URL illisible : la mesure continue */ }
  });
  c.context.on("response", (r) => {
    try {
      const q = r.request(); const m = q.method(); if (m !== "PATCH" && m !== "POST") return;
      const u = new URL(q.url()); if (!/supabase\.co$/.test(u.hostname)) return;
      const k = (u.searchParams.get("key") || "").replace(/^eq\./, "");
      if (k === "state:verwaltung") out.reponses_verwaltung = [...(out.reponses_verwaltung || []),
        { t_s: +((Date.now() - t0) / 1000).toFixed(1), statut: r.status() }];
    } catch { /* idem */ }
  });

  await ouvrirDossier(c.page);
  out.build_debut = await lireBuild(c.page);
  out.avant = await comptes(c.page);

  // --- ouvrir l'archive et viser UNE pièce --------------------------------
  const arch = c.page.locator(S_ARCHIV).first();
  await arch.locator("summary").click().catch(() => {});
  await c.page.waitForTimeout(1200);
  const boutons = arch.locator(S_RETOUR);
  out.boutons_retour = await boutons.count().catch(() => -1);
  if (!out.boutons_retour || out.boutons_retour < 1) {
    // `RueckwegKnopf` ne rend RIEN sans le droit : zéro bouton = refus de rôle,
    // et c'est un FAIT à consigner, pas une panne du banc.
    out.verdict = "AUCUN bouton Wiederherstellen rendu — le rôle n'a pas le droit de retour (RueckwegKnopf#darf=false)";
  } else {
    const cible = boutons.first();
    out.cible_id = await cible.getAttribute("data-id").catch(() => null);
    await ramasserToasts(c.page);
    await cible.click();
    await c.page.waitForTimeout(1200);
    const boite = c.page.locator(".frage-box").first();
    out.dialogue_ouvert = (await boite.count()) > 0;
    if (!out.dialogue_ouvert) {
      out.verdict = "le dialogue de motif ne s'ouvre pas";
    } else {
      await boite.locator("textarea.inp.frage-voll, input.inp.frage-voll").first().fill(MOTIF);
      try { out.capture_dialogue = await capturerSelecteur(c.page, ".frage-box", { id: ID, nom: "A-dialogue-motif" }); } catch { /* capture non bloquante */ }
      const tClic = Date.now();
      await boite.locator(".m-actions button.btn-prim").first().click();
      out.clic_ok_a_t_s = +((tClic - t0) / 1000).toFixed(1);

      // --- LE FAIT, et les toasts pendant qu'on l'attend ------------------
      const vise = { actives: out.avant.actives + 1, archivees: out.avant.archivees - 1 };
      let atteint = false, dernier = null;
      const tAttente = Date.now();
      while (Date.now() - tAttente < PLAFOND_MS) {
        const t = await ramasserToasts(c.page);
        for (const x of t) out.toasts.push({ t_s: +((Date.now() - t0) / 1000).toFixed(1), typ: x.typ, text: x.text });
        dernier = await comptes(c.page).catch((e) => ({ erreur: e.message }));
        if (dernier.actives === vise.actives && dernier.archivees === vise.archivees) { atteint = true; break; }
        await c.page.waitForTimeout(TAKT_MS);
      }
      out.fait_atteint = atteint;
      out.secondes_jusqu_au_fait = +((Date.now() - tAttente) / 1000).toFixed(1);
      out.vise = vise; out.dernier_etat = dernier;
      for (const x of await ramasserToasts(c.page)) out.toasts.push({ t_s: +((Date.now() - t0) / 1000).toFixed(1), typ: x.typ, text: x.text });

      // --- persistance -----------------------------------------------------
      await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
      await ouvrirDossier(c.page);
      out.apres_rechargement = await comptes(c.page);
      out.persiste = out.apres_rechargement.actives === vise.actives && out.apres_rechargement.archivees === vise.archivees;

      // --- REMISE À L'ÉTAT PRESCRIT (seulement si la pièce est revenue) ----
      if (out.persiste) {
        const k = c.page.locator(S_KASTEN);
        // LA PIÈCE RESTAURÉE, PAS « LA PREMIÈRE ». M01 porte désormais une
        // pièce GEPRÜFT (étape 14, temps ⑥) : un `.first()` aurait pu la
        // retirer, elle, et défaire le geste que je venais de mesurer. On
        // vise la pièce par SON identifiant, celui qu'on a restauré.
        const sup = k.locator(`[data-anker="verwaltung.verwaltung.dokument-loeschen"][data-verwaltung-key="${out.cible_id}"]`).first();
        if (await sup.count()) {
          await sup.click(); await c.page.waitForTimeout(1200);
          const b2 = c.page.locator(".frage-box").first();
          if (await b2.count()) {
            await b2.locator("textarea.inp.frage-voll, input.inp.frage-voll").first().fill(MOTIF_REMISE);
            await b2.locator(".m-actions button.btn-prim").first().click();
            const tR = Date.now(); let ok = false;
            while (Date.now() - tR < PLAFOND_MS) {
              const d = await comptes(c.page).catch(() => ({}));
              if (d.actives === out.avant.actives && d.archivees === out.avant.archivees) { ok = true; break; }
              await c.page.waitForTimeout(TAKT_MS);
            }
            out.remise_etat = { faite: ok, secondes: +((Date.now() - tR) / 1000).toFixed(1), motif_ecrit: true };
          } else out.remise_etat = { faite: false, pourquoi: "dialogue de motif absent au retrait" };
        } else out.remise_etat = { faite: false, pourquoi: "bouton de retrait absent" };
      }
    }
  }
  out.etat_final = await comptes(c.page);
  out.build_fin = await lireBuild(c.page);
} catch (e) { out.erreur = e.message; } finally { if (c) await fermerCompte(c).catch(() => {}); }
await b.close().catch(() => {});

out.bundle_stable = !!out.build_debut && out.build_debut === out.build_fin;
out.verdict_passe = out.bundle_stable
  ? "passe VALIDE — un seul morceau servi du début à la fin"
  : `PASSE MIXTE — à REJOUER (début=${out.build_debut} fin=${out.build_fin})`;
const parClef = {};
for (const e of out.ecritures) parClef[e.clef || "(sans clef)"] = (parClef[e.clef || "(sans clef)"] || 0) + 1;
out.ecritures_par_clef = parClef; out.ecritures_total = out.ecritures.length;
out.ecritures_verwaltung = out.ecritures.filter((e) => e.clef === "state:verwaltung");
delete out.ecritures;

const dir = dossierPreuve(ID);
writeFileSync(join(dir, "mesure.json"), JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2));
