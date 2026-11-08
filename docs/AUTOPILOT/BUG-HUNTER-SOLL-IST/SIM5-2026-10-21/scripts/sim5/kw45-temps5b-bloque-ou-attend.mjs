// ============================================================
//  SIM5 · TEMPS ⑤ bis — LE FIL EST-IL BLOQUE, OU ATTEND-IL ?
//
//  CE QUE LA MESURE PRECEDENTE A ETABLI : 131,7 s avant que la PATCH
//  state:verwaltung parte, 0,6 s pour la requete elle-meme, 284 ecritures
//  pour un seul geste. Le reseau est hors de cause.
//  CE QUE LA POSE (coordination) AJOUTE : la base sert cette clef en ~108 ms
//  au staging — le serveur est hors de cause aussi. Et state:verwaltung pese
//  ~190 kB, state:personalakte ~35-45 kB : ~230 kB reecrits par ajout.
//
//  IL RESTE DEUX EXPLICATIONS POSSIBLES, et elles se distinguent :
//    · BLOQUE  — le fil principal passe son temps a calculer (serialiser
//      230 kB, encore et encore, pour chaque reprise). Signature : la boucle
//      d'evenements DERIVE — un battement regle a 100 ms arrive bien plus
//      tard.
//    · ATTEND  — le fil est libre, les promesses font la queue. Signature :
//      aucune derive, mais beaucoup d'ecritures EN VOL en meme temps.
//  On mesure les deux pendant le geste : la derive du battement, et le
//  nombre d'ecritures en vol. La taille des corps est relevee en OCTETS
//  seulement (jamais le contenu).
//
//  LE GESTE : retrait motive PUIS Wiederherstellen (S022 dans sa forme
//  complete) sur l'unique piece de M01 — un ALLER-RETOUR qui laisse l'etat
//  comme il etait. Aucune trace nouvelle.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, STAGING } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen, waehlen } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

const NOM = "Alice Muster", TYPE = "Prüfungsschein 150 SA Sakra";
const ECRITURE = new Set(["POST", "PATCH", "PUT", "DELETE"]);
const attendre = (page, sel, t = 45000) =>
  wiederholtPruefen(async () => ({ ok: (await page.locator(sel).count()) > 0 }), { timeoutMs: t, taktMs: 1200 });
const clefDe = (u) => { try { const k = new URL(u).searchParams.get("key"); return k ? k.replace(/^eq\./, "") : null; } catch { return null; } };

/** Le battement : un intervalle REGLE a 100 ms qui note son retard reel.
 *  Un fil occupe a calculer ne peut pas le servir a l'heure. */
const BATTEMENT = `window.__battement = { derives: [], arret: null };
(() => { let prev = performance.now();
  const id = setInterval(() => { const n = performance.now();
    window.__battement.derives.push(Math.round(n - prev - 100)); prev = n; }, 100);
  window.__battement.arret = () => clearInterval(id); })();`;

async function gesteInstrumente(c, dir, nom, lancer, fini, hote) {
  const o = { nom };
  await c.page.evaluate(BATTEMENT);
  let t0 = Date.now();
  const horloge = () => Math.round((Date.now() - t0) / 100) / 10;
  const debuts = new Map(), trafic = [], enVol = [];
  let ouvertes = 0;
  const onReq = (r) => { if (!ECRITURE.has(r.method())) return; debuts.set(r, horloge()); ouvertes++; };
  const onRes = (res) => {
    try {
      const r = res.request(); if (!ECRITURE.has(r.method())) return;
      const u = new URL(res.url()); if (u.host !== hote) return;
      ouvertes--;
      let octets = null;
      try { const d = r.postData(); octets = d ? Buffer.byteLength(d, "utf8") : null; } catch { /* corps illisible */ }
      trafic.push({ clef: clefDe(res.url()), methode: r.method(), chemin: u.pathname,
        t_depart: debuts.get(r) ?? null, t_arrivee: horloge(), octets, statut: res.status() });
    } catch { /* rien */ }
  };
  c.context.on("request", onReq); c.context.on("response", onRes);
  const echantillon = setInterval(() => enVol.push({ t: horloge(), en_vol: ouvertes }), 1000);

  t0 = Date.now();
  await lancer();
  o.attente_s = null;
  for (let i = 0; i < 200; i++) {
    await c.page.waitForTimeout(1000);
    if (await fini()) { o.attente_s = horloge(); break; }
  }
  clearInterval(echantillon);
  c.context.off("request", onReq); c.context.off("response", onRes);

  const derives = await c.page.evaluate(`(() => { const b = window.__battement;
    if (b && b.arret) b.arret(); return (b && b.derives) || []; })()`).catch(() => []);
  const tries = [...derives].sort((a, b) => a - b);
  o.battement = tries.length ? {
    battements: tries.length,
    derive_mediane_ms: tries[Math.floor(tries.length / 2)],
    derive_p95_ms: tries[Math.floor(tries.length * 0.95)],
    derive_max_ms: tries[tries.length - 1],
    battements_au_dela_de_500ms: tries.filter((d) => d > 500).length,
  } : null;
  o.en_vol = { max: enVol.reduce((m, x) => Math.max(m, x.en_vol), 0),
    moyenne: enVol.length ? Math.round(enVol.reduce((s, x) => s + x.en_vol, 0) / enVol.length * 10) / 10 : null,
    echantillons: enVol.length };
  o.nb_ecritures = trafic.length;
  const verw = trafic.filter((x) => x.clef === "state:verwaltung");
  o.state_verwaltung = verw.map((x) => ({ t_depart: x.t_depart, duree_s: x.t_arrivee - x.t_depart, octets: x.octets, statut: x.statut }));
  o.octets_total = trafic.reduce((s, x) => s + (x.octets || 0), 0);
  o.octets_par_clef = Object.fromEntries(Object.entries(
    trafic.reduce((a, x) => { const k = x.clef || x.chemin; a[k] = (a[k] || 0) + (x.octets || 0); return a; }, {}),
  ).sort((a, b) => b[1] - a[1]).slice(0, 8));
  await c.page.screenshot({ path: join(dir, `${nom}.png`), fullPage: true }).catch(() => {});
  return o;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const dir = dossierPreuve("temps5b-bloque-ou-attend"); mkdirSync(dir, { recursive: true });
  const hote = supabaseHosts().staging;
  const o = { quand: new Date().toISOString(), staging: STAGING,
    geste: "S022 aller-retour (retrait motivé puis Wiederherstellen) — l'état revient comme il était" };
  let c = null;
  try {
    c = await ouvrirCompte(browser, "p-rolle-verwaltung", { pfad: "/dokumente" });
    await navigieren(c.page, "/dokumente");
    await attendre(c.page, 'table.tbl.vw-tbl tbody tr[data-verwaltung-key]');
    await waehlen(c.page, "verwaltung.ma-wahl", NOM, { timeoutMs: 12000 });
    await c.page.waitForTimeout(1200);
    const kasten = c.page.locator('[data-anker="verwaltung.unterlagenkasten"]');
    const lignes = kasten.locator('[data-anker="verwaltung.dokument"]', { hasText: TYPE });
    o.exemplaires_avant = await lignes.count().catch(() => -1);
    if (o.exemplaires_avant !== 1) { o.verdict = `ÉTAT INATTENDU — ${o.exemplaires_avant} exemplaire(s)`; throw new Error("__fin__"); }

    // ---- ALLER : retrait motivé ----
    o.aller = await gesteInstrumente(c, dir, "aller-retrait", async () => {
      await lignes.first().locator('[data-anker="verwaltung.verwaltung.dokument-loeschen"]').click({ timeout: 15000 });
      await c.page.waitForTimeout(600);
      const d = c.page.locator('.frage-bg[role="dialog"]').first();
      await d.locator("input.frage-voll, textarea.frage-voll").fill("SIM5 temps ⑤ bis — aller-retour de mesure, restauration immédiate.");
      await d.getByRole("button", { name: /^OK, löschen$/ }).click({ timeout: 10000 })
        .catch(async () => { await d.locator(".btn-prim").click({ timeout: 10000 }); });
    }, async () => (await lignes.count().catch(() => 1)) === 0, hote);

    // ---- RETOUR : Wiederherstellen ----
    const archive = c.page.locator("details.vw-archiv", { hasText: "Archivierte Dokumente" }).first();
    o.archiv_trouve = await archive.count().then((n) => n > 0);
    if (o.archiv_trouve) {
      await archive.locator("summary").click().catch(() => {});
      await c.page.waitForTimeout(800);
      const ligneArch = archive.locator("[data-archiv]", { hasText: TYPE }).first();
      o.ligne_archivee = await ligneArch.count().then((n) => n > 0);
      if (o.ligne_archivee) {
        o.retour = await gesteInstrumente(c, dir, "retour-restauration", async () => {
          await ligneArch.getByRole("button", { name: /Wiederherstellen/ }).click({ timeout: 15000 });
          await c.page.waitForTimeout(600);
          const d2 = c.page.locator('.frage-bg[role="dialog"]').first();
          if (await d2.count()) {
            await d2.locator("input.frage-voll, textarea.frage-voll").fill("SIM5 temps ⑤ bis — restauration de l'aller-retour.");
            await d2.getByRole("button", { name: "Wiederherstellen" }).click({ timeout: 10000 }).catch(() => {});
          }
        }, async () => (await lignes.count().catch(() => 0)) === 1, hote);
      }
    }

    await c.page.waitForTimeout(8000);
    await c.page.reload({ waitUntil: "domcontentloaded" });
    await c.page.waitForTimeout(4000);
    await navigieren(c.page, "/dokumente");
    await attendre(c.page, 'table.tbl.vw-tbl tbody tr[data-verwaltung-key]');
    await waehlen(c.page, "verwaltung.ma-wahl", NOM, { timeoutMs: 12000 });
    await c.page.waitForTimeout(1500);
    o.exemplaires_apres = await c.page.locator('[data-anker="verwaltung.unterlagenkasten"]')
      .locator('[data-anker="verwaltung.dokument"]', { hasText: TYPE }).count().catch(() => -1);
    o.verdict = o.exemplaires_apres === 1 ? "ÉTAT RENDU TEL QUEL — 1 exemplaire, comme avant" : `À VÉRIFIER — ${o.exemplaires_apres}`;
  } catch (e) { if (e.message !== "__fin__") { o.erreur = e.message; o.verdict ||= `SANS MESURE — ${e.message}`; } }
  finally { if (c) await fermerCompte(c).catch(() => {}); }
  await browser.close().catch(() => {});
  writeFileSync(join(dir, "mesure.json"), JSON.stringify(o, null, 2), "utf8");
  console.log(JSON.stringify({ verdict: o.verdict, avant: o.exemplaires_avant, apres: o.exemplaires_apres,
    aller: o.aller && { attente_s: o.aller.attente_s, battement: o.aller.battement, en_vol: o.aller.en_vol,
      nb_ecritures: o.aller.nb_ecritures, octets_total: o.aller.octets_total, verw: o.aller.state_verwaltung },
    retour: o.retour && { attente_s: o.retour.attente_s, battement: o.retour.battement, en_vol: o.retour.en_vol } }, null, 2));
}
main().catch((e) => { console.error("ECHEC:", e.message); process.exit(1); });
