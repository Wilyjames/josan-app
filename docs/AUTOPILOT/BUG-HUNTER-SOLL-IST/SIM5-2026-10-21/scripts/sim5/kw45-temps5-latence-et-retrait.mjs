// ============================================================
//  SIM5 · TEMPS ⑤ · OU PASSE LE TEMPS ? (et retrait de ma propre trace)
//
//  LA QUESTION. Le geste Verwaltung aboutit, mais met 20 a 111 s, muet. La
//  question n'est plus « l'ecriture part-elle ? » (mesure du 25.10 : PATCH
//  app_state clef state:verwaltung -> 200) mais OU LE TEMPS PASSE.
//
//  L'INSTRUMENT. On horodate tout par rapport au CLIC (t=0) :
//    · chaque requete d'ecriture : debut (t_depart), fin (t_arrivee), clef,
//      methode, statut — jamais un corps, jamais un en-tete ;
//    · chaque avertissement de la console (les collisions « Kollision beim
//      Nachsenden », les renvois) avec son instant.
//  Cela decoupe l'attente en trois : le temps AVANT que la requete de
//  state:verwaltung parte (file locale : sSeriell, mitWiederholung,
//  collisions des clefs voisines), le temps de la requete elle-meme
//  (reseau), et le reste (rendu).
//
//  LE GESTE JOUE. Le retrait motive (S022) du DOUBLON que mes propres
//  passes de mesure ont laisse sur M01 — decision de la coordination. Un
//  seul des deux exemplaires est retire ; la source en prescrit un.
//  C'est une ecriture Verwaltung comme une autre : elle sert donc aussi de
//  sujet de mesure.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, STAGING } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen, waehlen } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

const NOM = "Alice Muster", TYPE = "Prüfungsschein 150 SA Sakra";
const MOTIF = "SIM5 temps ⑤ — retrait du doublon créé par mes propres passes de mesure (une seule pièce prescrite).";
const ECRITURE = new Set(["POST", "PATCH", "PUT", "DELETE"]);
const attendre = (page, sel, t = 45000) =>
  wiederholtPruefen(async () => ({ ok: (await page.locator(sel).count()) > 0 }), { timeoutMs: t, taktMs: 1200 });
const toastDe = (page) => page.locator('[data-testid="toast"]').first().innerText().catch(() => null);
const clefDe = (u) => { try { const k = new URL(u).searchParams.get("key"); return k ? k.replace(/^eq\./, "") : null; } catch { return null; } };

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const dir = dossierPreuve("temps5-latence"); mkdirSync(dir, { recursive: true });
  const hote = supabaseHosts().staging;
  const o = { quand: new Date().toISOString(), staging: STAGING,
    geste: "S022 — retrait motivé du doublon M01 (décision de coordination), instrumenté" };
  let c = null;
  try {
    c = await ouvrirCompte(browser, "p-rolle-verwaltung", { pfad: "/dokumente" });
    await navigieren(c.page, "/dokumente");
    await attendre(c.page, 'table.tbl.vw-tbl tbody tr[data-verwaltung-key]');
    await waehlen(c.page, "verwaltung.ma-wahl", NOM, { timeoutMs: 12000 });
    await c.page.waitForTimeout(1000);

    const kasten = c.page.locator('[data-anker="verwaltung.unterlagenkasten"]');
    const lignes = kasten.locator('[data-anker="verwaltung.dokument"]', { hasText: TYPE });
    o.doublons_avant = await lignes.count().catch(() => -1);
    await c.page.screenshot({ path: join(dir, "1-avant-retrait.png"), fullPage: true }).catch(() => {});
    if (o.doublons_avant < 2) {
      o.verdict = `RIEN À RETIRER — ${o.doublons_avant} exemplaire(s) trouvé(s), le doublon n'est plus là`;
      throw new Error("__fin__");
    }

    // ---------- instrument ----------
    let t0 = Date.now();
    const horloge = () => Math.round((Date.now() - t0) / 100) / 10;   // secondes, 1 décimale
    const requetes = new Map(), trafic = [], konsole = [];
    c.context.on("request", (r) => { if (ECRITURE.has(r.method())) requetes.set(r, horloge()); });
    c.context.on("response", (res) => {
      try {
        const r = res.request();
        if (!ECRITURE.has(r.method())) return;
        const u = new URL(res.url());
        if (u.host !== hote) return;
        const depart = requetes.get(r);
        trafic.push({ clef: clefDe(res.url()), methode: r.method(), chemin: u.pathname,
          t_depart: depart ?? null, t_arrivee: horloge(),
          duree_s: depart != null ? Math.round((horloge() - depart) * 10) / 10 : null, statut: res.status() });
      } catch { /* illisible */ }
    });
    c.page.on("console", (m) => {
      if (!["error", "warning"].includes(m.type())) return;
      konsole.push({ t: horloge(), type: m.type(), texte: m.text().slice(0, 220) });
    });

    // ---------- LE GESTE : retrait motivé du SECOND exemplaire ----------
    const cible = lignes.nth(1);
    await cible.locator('[data-anker="verwaltung.verwaltung.dokument-loeschen"]').click({ timeout: 15000 });
    await c.page.waitForTimeout(600);
    const dialog = c.page.locator('.frage-bg[role="dialog"]').first();
    o.dialogue_retrait = await dialog.count().then((n) => n > 0);
    if (!o.dialogue_retrait) { o.verdict = "SANS MESURE — le dialogue de retrait ne s'est pas ouvert"; throw new Error("__fin__"); }
    await dialog.locator("input.frage-voll, textarea.frage-voll").fill(MOTIF);
    await c.page.screenshot({ path: join(dir, "2-dialogue-motif.png"), fullPage: true }).catch(() => {});

    t0 = Date.now();                                   // ⟵ t = 0 : LE CLIC
    await dialog.getByRole("button", { name: /^OK, löschen$/ }).click({ timeout: 10000 })
      .catch(async () => { await dialog.locator(".btn-prim").click({ timeout: 10000 }); });

    // ---------- on attend le FAIT, en chroniquant ----------
    o.chronique = [];
    for (let i = 0; i < 180; i++) {
      await c.page.waitForTimeout(1000);
      const restant = await lignes.count().catch(() => -1);
      const t = await toastDe(c.page);
      if (i % 5 === 0 || restant < o.doublons_avant)
        o.chronique.push({ t: horloge(), exemplaires: restant, toast: t });
      if (restant < o.doublons_avant) { o.attente_s = horloge(); o.toast = t; break; }
    }
    o.trafic = trafic;
    o.console_avertissements = konsole;

    // ---------- où le temps est passé ----------
    const verw = trafic.filter((x) => x.clef === "state:verwaltung");
    o.ecritures_state_verwaltung = verw;
    const premiere = verw[0] || null;
    o.decoupage = premiere ? {
      avant_le_depart_de_la_requete_s: premiere.t_depart,
      duree_de_la_requete_s: premiere.duree_s,
      apres_la_reponse_s: o.attente_s != null ? Math.round((o.attente_s - premiere.t_arrivee) * 10) / 10 : null,
      lecture: "avant = file locale (sSeriell, reprises, collisions des clefs voisines) ; durée = réseau ; après = rendu",
    } : { note: "aucune écriture state:verwaltung observée dans la fenêtre" };
    o.trafic_par_clef = Object.fromEntries(Object.entries(
      trafic.reduce((a, x) => { const k = x.clef || x.chemin; (a[k] ||= []).push(x.duree_s); return a; }, {}),
    ).map(([k, v]) => [k, { n: v.length, duree_totale_s: Math.round(v.reduce((s, d) => s + (d || 0), 0) * 10) / 10 }]));

    o.exemplaires_apres = await lignes.count().catch(() => -1);
    await c.page.screenshot({ path: join(dir, "3-apres-retrait.png"), fullPage: true }).catch(() => {});

    // ---------- persistance du retrait ----------
    await c.page.waitForTimeout(8000);
    await c.page.reload({ waitUntil: "domcontentloaded" });
    await c.page.waitForTimeout(4000);
    await navigieren(c.page, "/dokumente");
    await attendre(c.page, 'table.tbl.vw-tbl tbody tr[data-verwaltung-key]');
    await waehlen(c.page, "verwaltung.ma-wahl", NOM, { timeoutMs: 12000 });
    await c.page.waitForTimeout(1500);
    o.exemplaires_apres_rechargement = await c.page.locator('[data-anker="verwaltung.unterlagenkasten"]')
      .locator('[data-anker="verwaltung.dokument"]', { hasText: TYPE }).count().catch(() => -1);
    await c.page.screenshot({ path: join(dir, "4-apres-rechargement.png"), fullPage: true }).catch(() => {});
    o.verdict = o.exemplaires_apres_rechargement === 1
      ? "RETRAIT FAIT — un seul exemplaire reste, comme la source le prescrit"
      : `À VÉRIFIER — ${o.exemplaires_apres_rechargement} exemplaire(s) après rechargement`;
  } catch (e) {
    if (e.message !== "__fin__") { o.erreur = e.message; o.verdict ||= `SANS MESURE — ${e.message}`; }
  } finally { if (c) await fermerCompte(c).catch(() => {}); }
  await browser.close().catch(() => {});
  writeFileSync(join(dir, "mesure.json"), JSON.stringify(o, null, 2), "utf8");
  console.log(JSON.stringify({ verdict: o.verdict, doublons_avant: o.doublons_avant,
    attente_s: o.attente_s, decoupage: o.decoupage, apres: o.exemplaires_apres_rechargement }, null, 2));
}
main().catch((e) => { console.error("ECHEC:", e.message); process.exit(1); });
