// ============================================================
//  T15 · CHAPITRE 5 · S023-S026 — p-rolle-projektmanager crée SIM-A/B/C
//  (même client), règle le Kundenkatalog, lance Machbarkeit prüfen sur C et
//  enregistre une variante. COMMUN : une seule instance par étape.
//
//  S026 (Soll puis Nachtrag-Kandidaten APRÈS une prestation supplémentaire
//  jouée plus loin dans la campagne) n'est PAS joué ici : le texte source dit
//  lui-même « après la prestation supplémentaire jouée plus loin » — rien à
//  mesurer avant que ce geste existe (même dépendance que S022/chapitre 4).
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen, journalEcrituresPoser } from "./aides.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";
import { toastsHolen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const KUNDE = "KUNDE-MUSTER";
// Codes du catalogue maison (src/lib/funktionen.js) choisis pour porter,
// un par salarié, les tarifs du §24 — convention de CE script, documentée
// ici : rien dans le contrat ni dans la fixture ne nomme la fonction jouée
// par chaque M0x, donc aucun code « deviné comme celui de la maison » n'est
// affirmé — seule la PERSISTANCE prix par code/client est mesurée.
const PROJEKTE = [
  { ref: "SIM-A", budget: 720, soll: { "100": 10, "150": 8 } },
  { ref: "SIM-B", budget: 640, soll: { "200": 10, "225": 8 } },
  { ref: "SIM-C", budget: 480, soll: { "250": 6 } },
];
const KATALOG = { "100": "50", "150": "40", "200": "45", "225": "35", "250": "60" };
const ZEITRAUM = { von: "2026-11-02", bis: "2026-11-27" };

function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

/** `label:has-text(...)` scopé à un conteneur — les formulaires de ce
 *  chapitre ne portent pas d'ancre par champ (seule la feuille entière
 *  l'est), donc on cible le libellé EXACT tel que lu dans le JSX. */
function champ(container, labelExact) {
  return container.locator("label", { hasText: labelExact }).first().locator("input, textarea");
}

async function attendreEtage1(page) {
  return wiederholtPruefen(async () => {
    const n = await page.locator('[data-anker="projekte"]').count().catch(() => 0);
    return { ok: n > 0 };
  }, { timeoutMs: 30000, taktMs: 800 });
}

async function creerProjet(page, p, log) {
  const o = { ref: p.ref };
  await attendreEtage1(page);
  const bouton = page.locator("button", { hasText: "Neues Projekt" }).first();
  await bouton.click();
  const conteneur = page.locator('[data-anker="pm-projekt-anlegen"]');
  await conteneur.waitFor({ state: "visible", timeout: 10000 });
  await champ(conteneur, "Titel (Maßnahme)").fill(p.ref);
  await champ(conteneur, "Kunde").fill(KUNDE);
  await champ(conteneur, "Budget (€, vom Kunden)").fill(String(p.budget));
  await conteneur.locator("button", { hasText: "Anlegen" }).click();
  const r = await wiederholtPruefen(async () => {
    const t = await page.locator('[data-anker="projekte.titel"]').innerText().catch(() => "");
    return { ok: t.trim() === p.ref, t };
  }, { timeoutMs: 15000, taktMs: 500 });
  o.etage2_ouvert = r.ok;
  const toasts = await toastsHolen(page);
  o.toasts_creation = toasts;
  o.doublon_signale = toasts.some((t) => /gibt es schon/i.test(String(t && t.texte || t)));
  if (!r.ok) { o.erreur = "le titre attendu n'est pas apparu en étage 2"; return o; }

  // S023.N01 — aucune Schicht créée par la seule création du projet.
  const hintAucunEinsatz = page.locator(".sec", { hasText: "VERLAUF" }).locator(".hint", { hasText: "Noch kein Einsatz" });
  o.aucun_einsatz_a_la_naissance = await hintAucunEinsatz.count().then((n) => n > 0).catch(() => false);
  await page.locator('[data-anker="projekte.titel"]').first().screenshot({
    path: join(dossierPreuve("S023-" + p.ref), "titre.png"),
  }).catch(() => {});

  // Zeitraum + Soll(h) par code. L'ancre « projekte.soll » est posée sur le
  // petit span du TITRE (sec-t), pas sur la section entière — il faut donc
  // remonter à la `section.sec` qui la porte pour atteindre les champs.
  const sollSection = page.locator('section.sec:has([data-anker="projekte.soll"])');
  await champ(sollSection, "Zeitraum von").fill(ZEITRAUM.von);
  await champ(sollSection, "bis").fill(ZEITRAUM.bis);
  for (const [code, heures] of Object.entries(p.soll)) {
    const th = sollSection.locator("table thead th", { hasText: code }).first();
    const idx = await th.evaluate((el) => Array.from(el.parentElement.children).indexOf(el));
    const ligneSoll = sollSection.locator("table tbody tr", { hasText: "Soll (h)" }).first();
    await ligneSoll.locator("td input").nth(idx - 1).fill(String(heures));
    await ligneSoll.locator("td input").nth(idx - 1).blur();
  }
  await sollSection.screenshot({ path: join(dossierPreuve("S023-" + p.ref), "soll.png") }).catch(() => {});

  await page.locator('[data-anker="projekte.zurueck"]').click();
  await attendreEtage1(page);
  return o;
}

async function reglerKatalog(page) {
  const o = {};
  await attendreEtage1(page);
  const conteneur = page.locator('[data-anker="pm-projekt-bearbeiten"]');
  await conteneur.locator('input[placeholder]').first().fill(KUNDE);
  await wiederholtPruefen(async () => {
    const n = await conteneur.locator("table").count().catch(() => 0);
    return { ok: n > 0 };
  }, { timeoutMs: 8000, taktMs: 400 });
  for (const [code, prix] of Object.entries(KATALOG)) {
    const anker = `projekte.preiskatalog.${KUNDE}.${code}`;
    const el = page.locator(`[data-anker="${anker}"] input`);
    await el.fill(prix);
    await el.blur();
  }
  o.capture = join(dossierPreuve("S024"), "katalog.png");
  await conteneur.screenshot({ path: o.capture }).catch(() => {});
  return o;
}

async function relireKatalogApresReload(page) {
  await attendreEtage1(page);
  const conteneur = page.locator('[data-anker="pm-projekt-bearbeiten"]');
  await conteneur.locator("input[placeholder]").first().fill(KUNDE);
  await wiederholtPruefen(async () => {
    const n = await conteneur.locator("table").count().catch(() => 0);
    return { ok: n > 0 };
  }, { timeoutMs: 8000, taktMs: 400 });
  const releve = {};
  for (const code of Object.keys(KATALOG)) {
    const el = page.locator(`[data-anker="projekte.preiskatalog.${KUNDE}.${code}"] input`);
    releve[code] = await el.inputValue().catch(() => null);
  }
  return releve;
}

async function relireProjetsApresReload(page) {
  await attendreEtage1(page);
  const releve = {};
  for (const p of PROJEKTE) {
    const carte = page.locator('[data-anker="projekte.projekt"]', { hasText: p.ref }).first();
    releve[p.ref] = { present: await carte.count().then((n) => n > 0).catch(() => false),
      texte: await carte.innerText().catch(() => null) };
  }
  return releve;
}

async function machbarkeitEtVariante(page, log) {
  const o = {};
  await attendreEtage1(page);
  const carteC = page.locator('[data-anker="projekte.projekt"]', { hasText: "SIM-C" }).first();
  await carteC.click();
  await wiederholtPruefen(async () => {
    const t = await page.locator('[data-anker="projekte.titel"]').innerText().catch(() => "");
    return { ok: t.trim() === "SIM-C" };
  }, { timeoutMs: 15000, taktMs: 500 });

  const anfrage = page.locator('[data-anker="machbarkeit.anfrage"]');
  await champ(anfrage, "Baustelle").fill("SIM-C");
  await champ(anfrage, "von").fill(ZEITRAUM.von);
  await champ(anfrage, "bis").fill(ZEITRAUM.bis);
  // Fonction : JosanWahl (pas une liste native) — ouvrir, choisir « 250 ».
  // Le bouton `.jw-knopf` est soit l'élément ancré lui-même, soit un enfant
  // (même garde que seite.mjs#waehlen, qui n'est pas réutilisable ici : ce
  // champ ne porte pas d'ancre dans ANKER-RESOLUTION, donc `waehlen` ne le
  // trouverait pas par anker).
  const racineFonction = anfrage.locator('[data-anker="machbarkeit.funktion-0"]').first();
  const estKnopf = await racineFonction.evaluate((e) => e.classList.contains("jw-knopf"));
  const knopfFonction = estKnopf ? racineFonction : racineFonction.locator(".jw-knopf").first();
  await knopfFonction.click();
  await page.locator('[role="option"]', { hasText: /^250\b/ }).first().click();
  const anzahl = anfrage.locator(".mbk-funktion input[type=number]").first();
  await anzahl.fill("1");

  await page.locator('[data-anker="machbarkeit.pruefen"]').click();
  await wiederholtPruefen(async () => {
    const n = await page.locator('[data-anker="machbarkeit.stand"]').count().catch(() => 0);
    return { ok: n > 0 };
  }, { timeoutMs: 15000, taktMs: 500 });

  // Preuve SCOPÉE : la ligne d'état (sources lues/non lues), jamais le
  // détail « Je Nacht » (il peut nommer du personnel réel hors des 5
  // identités de jeu — même risque identifié et évité en S008/chapitre 2).
  const standTexte = await page.locator('[data-anker="machbarkeit.stand"]').innerText().catch(() => "");
  o.sources_non_lues = standTexte;
  await page.locator('[data-anker="machbarkeit.stand"]').screenshot({
    path: join(dossierPreuve("S025"), "stand.png"),
  }).catch(() => {});
  // Statuts des lignes (Gedeckt/Lücke/…) — le chip seul, pas la cellule
  // « Je Nacht » qui porte les noms.
  o.statuts_lignes = await page.locator('[data-anker^="machbarkeit.zeile-"] td:nth-child(2) .kf-chip').allInnerTexts().catch(() => []);
  o.zeilen_absentes = !(await page.locator('[data-anker="machbarkeit.tabelle"]').count().then((n) => n > 0).catch(() => false));

  // Variante « plan » (sans option), un motif, Variante speichern.
  const varianteBloc = page.locator('[data-anker="machbarkeit.variante"]');
  const ok = await varianteBloc.count().then((n) => n > 0).catch(() => false);
  o.bloc_variante_present = ok;
  if (ok) {
    await varianteBloc.locator(".jw-knopf").first().click();
    await page.locator('[role="option"]', { hasText: "Variante ohne Option" }).first().click();
    await champ(varianteBloc, "Grund (Pflicht)").fill("T15 SIM5 25.10 — mesure S025, pas de décision réelle");
    await page.locator('[data-anker="machbarkeit.variante.speichern"]').click();
    const toasts = await toastsHolen(page);
    o.toasts_variante = toasts;
    await wiederholtPruefen(async () => {
      const n = await page.locator('[data-anker="machbarkeit.varianten"]').count().catch(() => 0);
      return { ok: n > 0 };
    }, { timeoutMs: 10000, taktMs: 500 }).catch(() => {});
    o.variante_listee = await page.locator('[data-anker="machbarkeit.varianten"]').count().then((n) => n > 0).catch(() => false);
    await page.locator('[data-anker="machbarkeit.varianten"]').screenshot({
      path: join(dossierPreuve("S025"), "variante.png"),
    }).catch(() => {});
  }
  return o;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const resultat = { quand: new Date().toISOString(), chapitre: 5 };
  const ecritures = [];
  try {
    const hotes = supabaseHosts();
    const c = await ouvrirCompte(browser, "p-rolle-projektmanager", { pfad: "/projekte" });
    const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
    try {
      resultat.build_servi = await lireBuild(c.page);
      resultat.S023 = {};
      for (const p of PROJEKTE) resultat.S023[p.ref] = await creerProjet(c.page, p, console.log);
      resultat.S024 = { ecriture: await reglerKatalog(c.page) };

      await c.page.reload({ waitUntil: "domcontentloaded" });
      resultat.apres_reload = {
        projets: await relireProjetsApresReload(c.page),
        katalog: await relireKatalogApresReload(c.page),
      };

      resultat.S025 = await machbarkeitEtVariante(c.page, console.log);
    } finally {
      off();
      resultat.ecritures = ecritures;
      await fermerCompte(c);
    }
  } finally {
    await browser.close().catch(() => {});
  }
  const dirJ = dossierPreuve("S023-S026-journal");
  writeFileSync(join(dirJ, `RESULTAT-${new Date().toISOString().replace(/[:.]/g, "-")}.json`), JSON.stringify(resultat, null, 2) + "\n");
  console.log(JSON.stringify(resultat, null, 2));
}
main();
