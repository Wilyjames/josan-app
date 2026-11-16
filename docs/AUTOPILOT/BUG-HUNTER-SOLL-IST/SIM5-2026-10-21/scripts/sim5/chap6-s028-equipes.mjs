// ============================================================
//  SIM5-2026-10-21 · CHAPITRE 6 · S028 — AFFECTER LES EQUIPES A/B/C SUR KW45.
//
//  Chaque Kasten A/B/C/jour est deja une Baustelle A PART (pas une Spur
//  F/T/S/N : verifie par chap6-s028-explore.mjs, zero funktionSelects, zero
//  gemeldetInputs, aucune spur posee). Le mecanisme reel : bouton
//  ".btn-addp" (addP(bi,d)) ajoute une ligne de personne VIDE sur le jour
//  actif, puis le select natif [data-anker="k2-funktion"] (par zeile pi)
//  choisit la fonction, puis NamensWahl [data-anker="k2-gemeldet"] (meme
//  zeile) saisit le nom par CHOIX DANS LA LISTE (jamais fill libre : le
//  champ n'est pas freieEingabe, il faut le maId).
//
//  A = M01 Alice Muster (150 SA) + M02 Benoit Muster (100 SI)
//  B = M03 Cem Muster  (150 SA) + M04 Daria Muster (100 SI)
//  C = M05 Elena Beispiel (150 SA)
//
//  Apres CHAQUE Kasten (pas apres chaque champ) : schreibungenAbwarten,
//  capture, fermeture, RECHARGEMENT COMPLET, reouverture, relecture. Tout
//  champ perdu est note dans ist/ecriture-plan-pertes.json avec son releve
//  reseau et re-tente UNE fois, puis on passe au suivant (consigne §2).
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser, wiederholtPruefen, hausInDerSeite, waehlen, RUN_DIR } from "./aides.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

const FUNKTION = { "150 SA": "150 SA", "100 SI": "100 SI" };
const SITES = [
  { site: "A", equipe: [{ name: "Alice Muster", funktion: "150 SA" }, { name: "Benoit Muster", funktion: "100 SI" }] },
  { site: "B", equipe: [{ name: "Cem Muster", funktion: "150 SA" }, { name: "Daria Muster", funktion: "100 SI" }] },
  { site: "C", equipe: [{ name: "Elena Beispiel", funktion: "150 SA" }] },
];
const DAYS_S = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];

async function selectionnerKW45(page) { await waehlen(page, ".wp", ["KW", "45"], { timeoutMs: 8000 }); await page.waitForTimeout(800); }

async function trouverLigne(page, { jourAttendu, siteAttendu }) {
  const lignes = await page.evaluate(() => Array.from(document.querySelectorAll('[data-anker="wochenplan.zeile"]'))
    .map((z) => (z.querySelector(".wm-zl-name")?.textContent || "").trim()));
  for (let i = 0; i < lignes.length; i++) {
    if (!lignes[i].includes(`Musterstadt ${siteAttendu} -`)) continue;
    const ligne = page.locator('[data-anker="wochenplan.zeile"]').nth(i);
    await ligne.click();
    await wiederholtPruefen(async () => ({ ok: (await page.locator("#k2-detail").count()) > 0 }), { timeoutMs: 8000, taktMs: 300 });
    const jours = await page.locator("#k2-detail .k2-days .daychip.on").allTextContents().catch(() => []);
    if (jours.includes(jourAttendu)) {
      const bi = await page.locator('#k2-detail [data-anker="kasten.duplizieren"]').first().getAttribute("data-id").catch(() => null);
      return { index: i, bi: bi != null ? Number(bi) : null };
    }
    await page.locator("#k2-detail .k2-close").first().click({ timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(200);
  }
  return { index: -1, bi: null };
}

async function namensWahlChoisir(page, { kasten, zeile }, nom, { timeoutMs = 8000 } = {}) {
  const conteneur = page.locator(`#k2-detail [data-anker="k2-gemeldet"][data-kasten="${kasten}"][data-zeile="${zeile}"]`).first();
  const feld = conteneur.locator('[data-anker="k2-gemeldet-feld"]');
  await feld.waitFor({ state: "visible", timeout: timeoutMs });
  await feld.click();
  await feld.press("Control+A").catch(() => {});
  await feld.press("Delete").catch(() => {});
  await feld.type(nom, { delay: 45 });
  const liste = conteneur.locator('[data-anker="k2-gemeldet-zeile"]');
  const trouve = await wiederholtPruefen(async () => {
    const n = await liste.count();
    for (let i = 0; i < n; i++) { const t = (await liste.nth(i).innerText().catch(() => "")).trim(); if (t.startsWith(nom)) return { ok: true, i }; }
    return { ok: false };
  }, { timeoutMs: 5000, taktMs: 200 });
  if (!trouve.ok) return { ok: false, grund: `« ${nom} » absent de la liste NamensWahl (fonction non qualifiante, ou autre)`, texte_liste: await liste.allTextContents().catch(() => []) };
  await liste.nth(trouve.i).click({ timeout: timeoutMs });
  await feld.blur().catch(() => {});
  const relu = await feld.inputValue().catch(() => null);
  return { ok: relu === nom, valeur_relue: relu };
}

async function fonctionChoisir(page, { kasten, zeile }, fonction, { timeoutMs = 8000 } = {}) {
  const sel = page.locator(`#k2-detail [data-anker="k2-funktion"][data-kasten="${kasten}"][data-zeile="${zeile}"]`).first();
  await sel.waitFor({ state: "visible", timeout: timeoutMs });
  await sel.selectOption(fonction).catch((e) => ({ erreur: e.message }));
  await sel.evaluate((el) => el.dispatchEvent(new Event("change", { bubbles: true }))).catch(() => {});
  const relu = await sel.inputValue().catch(() => null);
  return { ok: relu === fonction, valeur_relue: relu };
}

async function lireKasten(page, { bi, nbPersonnes }) {
  return page.evaluate(({ bi, nbPersonnes }) => {
    const out = [];
    for (let pi = 0; pi < nbPersonnes; pi++) {
      const f = document.querySelector(`#k2-detail [data-anker="k2-funktion"][data-kasten="${bi}"][data-zeile="${pi}"]`);
      const g = document.querySelector(`#k2-detail [data-anker="k2-gemeldet"][data-kasten="${bi}"][data-zeile="${pi}"] [data-anker="k2-gemeldet-feld"]`);
      out.push({ pi, funktion: f ? f.value : null, gemeldet: g ? g.value : null, funktion_present: !!f, gemeldet_present: !!g });
    }
    return out;
  }, { bi, nbPersonnes });
}

async function consoleErreurs(page) {
  // best-effort : la page garde ses propres erreurs si un ecouteur a ete pose en amont ; ici on relit juste ce que la page sait d'elle-meme.
  return page.evaluate(() => (window.__erreursConsoleSim5 || []).slice(-20)).catch(() => []);
}

function posePecouteConsole(page, erreurs) {
  page.on("console", (msg) => { if (msg.type() === "error") erreurs.push({ horodatage: new Date().toISOString(), texte: msg.text().slice(0, 500) }); });
  page.on("pageerror", (err) => { erreurs.push({ horodatage: new Date().toISOString(), texte: String(err).slice(0, 500) }); });
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const dir = dossierPreuve("S028-equipes");
  const out = { konto: "p-rolle-einsatzleiter", quand: new Date().toISOString(), resultats: [] };
  const pertesPath = join(RUN_DIR, "ist", "ecriture-plan-pertes.json");
  mkdirSync(join(RUN_DIR, "ist"), { recursive: true });
  const pertes = existsSync(pertesPath) ? JSON.parse(readFileSync(pertesPath, "utf8")) : { entrees: [] };

  const c = await ouvrirCompte(browser, "p-rolle-einsatzleiter", { pfad: "/plan" });
  const ecritures = [];
  const erreursConsole = [];
  posePecouteConsole(c.page, erreursConsole);
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  try {
    await wiederholtPruefen(async () => { const h = await c.page.evaluate(hausInDerSeite); return { ok: h.haus }; }, { timeoutMs: 90000, taktMs: 500 });
    out.build_servi = await c.page.evaluate(() => {
      const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.getAttribute("src"));
      const idx = s.find((x) => /index-.*\.js/.test(x || ""));
      return idx ? idx.replace(/^.*\//, "") : null;
    }).catch(() => null);

    for (const { site, equipe } of SITES) {
      for (const jour of ["Mo", "Di", "Mi", "Do", "Fr"]) {
        const rK = { site, jour };
        await selectionnerKW45(c.page);
        const { bi } = await trouverLigne(c.page, { jourAttendu: jour, siteAttendu: site });
        rK.bi = bi;
        if (bi == null) { rK.refus = "Kasten introuvable"; out.resultats.push(rK); console.log(`${site} ${jour} : INTROUVABLE`); continue; }

        rK.avant = await lireKasten(c.page, { bi, nbPersonnes: equipe.length });
        rK.ecritures_avant = ecritures.length;
        for (let pi = 0; pi < equipe.length; pi++) {
          const m = equipe[pi];
          // Une ligne par personne : addP(bi,d) pousse une ligne vide au bout de b.pers → pi == b.pers.length AVANT le clic.
          await c.page.locator("#k2-detail .btn-addp").first().click({ timeout: 8000 });
          await c.page.waitForTimeout(250);
          const rf = await fonctionChoisir(c.page, { kasten: bi, zeile: pi }, m.funktion);
          const rn = await namensWahlChoisir(c.page, { kasten: bi, zeile: pi }, m.name);
          rK[`pi${pi}_fonction`] = rf;
          rK[`pi${pi}_nom`] = rn;
          await c.page.waitForTimeout(250);
        }

        // UNE ECRITURE CONFIRMEE PAR KASTEN (pas par champ) : on laisse la
        // file se vider, on capture, on ferme, et SURTOUT on relit par
        // rechargement COMPLET avant de declarer quoi que ce soit pose —
        // decision du 22.10 12h40.
        await c.page.waitForTimeout(1200);
        rK.juste_apres = await lireKasten(c.page, { bi, nbPersonnes: equipe.length });
        await c.page.screenshot({ path: join(dir, `${site}-${jour}-avant-reload.png`), fullPage: false }).catch(() => {});
        await c.page.locator("#k2-detail .k2-close").first().click({ timeout: 5000 }).catch(() => {});
        await c.page.waitForTimeout(300);

        await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
        await wiederholtPruefen(async () => { const h = await c.page.evaluate(hausInDerSeite); return { ok: h.haus }; }, { timeoutMs: 90000, taktMs: 500 });
        await selectionnerKW45(c.page);
        const { bi: bi2 } = await trouverLigne(c.page, { jourAttendu: jour, siteAttendu: site });
        rK.bi_apres_reload = bi2;
        if (bi2 != null) {
          rK.apres_reload = await lireKasten(c.page, { bi: bi2, nbPersonnes: equipe.length });
          await c.page.screenshot({ path: join(dir, `${site}-${jour}-apres-reload.png`), fullPage: false }).catch(() => {});
          await c.page.locator("#k2-detail .k2-close").first().click({ timeout: 5000 }).catch(() => {});
        }

        // --- Detection des pertes, UNE RETENTATIVE, releve reseau exact. ---
        const champsAttendus = [];
        equipe.forEach((m, pi) => { champsAttendus.push({ pi, champ: "funktion", attendu: m.funktion }, { pi, champ: "gemeldet", attendu: m.name }); });
        const lusApres = rK.apres_reload || [];
        const pertesDeCeKasten = [];
        for (const ch of champsAttendus) {
          const ligneLue = lusApres.find((l) => l.pi === ch.pi) || {};
          const valeur = ch.champ === "funktion" ? ligneLue.funktion : ligneLue.gemeldet;
          if (clean(valeur) !== clean(ch.attendu)) pertesDeCeKasten.push({ ...ch, lu: valeur ?? null });
        }
        function clean(x) { return (x || "").toString().trim(); }

        if (pertesDeCeKasten.length) {
          for (const p of pertesDeCeKasten) {
            const ecrituresDuKasten = ecritures.slice(rK.ecritures_avant).filter((e) => /plan_woche_schreiben|app_state/.test(e.chemin));
            pertes.entrees.push({
              id: `PERTE-S028-${site}-${jour}-pi${p.pi}-${p.champ}`,
              heure: new Date().toISOString(),
              site, jour, pi: p.pi, champ: p.champ, attendu: p.attendu, lu: p.lu,
              reponse_reseau: ecrituresDuKasten,
              erreurs_console: erreursConsole.slice(-10),
              essai: 1,
            });
          }
          // UNE RETENTATIVE, le meme geste, pas de boucle.
          await selectionnerKW45(c.page);
          const { bi: bi3 } = await trouverLigne(c.page, { jourAttendu: jour, siteAttendu: site });
          if (bi3 != null) {
            for (const p of pertesDeCeKasten) {
              const m = equipe[p.pi];
              if (p.champ === "funktion") await fonctionChoisir(c.page, { kasten: bi3, zeile: p.pi }, m.funktion).catch(() => {});
              else await namensWahlChoisir(c.page, { kasten: bi3, zeile: p.pi }, m.name).catch(() => {});
              await c.page.waitForTimeout(300);
            }
            await c.page.waitForTimeout(1200);
            await c.page.locator("#k2-detail .k2-close").first().click({ timeout: 5000 }).catch(() => {});
            await c.page.waitForTimeout(300);
            await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
            await wiederholtPruefen(async () => { const h = await c.page.evaluate(hausInDerSeite); return { ok: h.haus }; }, { timeoutMs: 90000, taktMs: 500 });
            await selectionnerKW45(c.page);
            const { bi: bi4 } = await trouverLigne(c.page, { jourAttendu: jour, siteAttendu: site });
            if (bi4 != null) {
              rK.apres_retentative = await lireKasten(c.page, { bi: bi4, nbPersonnes: equipe.length });
              for (const p of pertesDeCeKasten) {
                const ligneLue = (rK.apres_retentative || []).find((l) => l.pi === p.pi) || {};
                const valeur = p.champ === "funktion" ? ligneLue.funktion : ligneLue.gemeldet;
                const pEntry = pertes.entrees.find((e) => e.id === `PERTE-S028-${site}-${jour}-pi${p.pi}-${p.champ}`);
                if (pEntry) pEntry.apres_retentative = valeur ?? null;
              }
              await c.page.locator("#k2-detail .k2-close").first().click({ timeout: 5000 }).catch(() => {});
            }
          }
          writeFileSync(pertesPath, JSON.stringify(pertes, null, 2) + "\n");
        }
        rK.pertes = pertesDeCeKasten;
        out.resultats.push(rK);
        console.log(`${site} ${jour} : pertes=${pertesDeCeKasten.length} bi=${bi}`);
      }
    }
    out.ecritures = ecritures;
    out.erreurs_console = erreursConsole;
  } catch (e) {
    out.erreur_en_cours_de_route = e.message;
    out.pile = e.stack;
  } finally {
    off();
    await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
  const pfad = join(dir, `S028-equipes-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  mkdirSync(dir, { recursive: true });
  writeFileSync(pfad, JSON.stringify(out, null, 2) + "\n");
  console.log("ECRIT:", pfad);
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
