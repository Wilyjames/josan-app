// ============================================================
//  T15 · X02-WRONG-ACTOR, sous-cas (c) : « aucun effet métier NI FUITE ».
//  Un rôle sans droit sur un domaine ouvre l'écran de ce domaine. On relève
//  (1) le refus à l'écran, (2) CHAQUE réponse réseau de la table dédiée et
//  son statut, (3) si des lignes en reviennent malgré le refus d'écran.
//  Mesure seule : aucune écriture tentée (aucun bouton d'action cliqué).
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, STAGING } from "../sim5/comptes.mjs";
import { ankommen, navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const SORTIE = join(import.meta.dirname, "..", "..", "evidence", "t15-x02");
mkdirSync(SORTIE, { recursive: true });

// Le témoin : kraftstoff voit le Fuhrpark en LECTURE SEULE et n'a JAMAIS
// lohn.select ni lohnsatz.select (rollen-konten.mjs, migrations Q15/Q23).
const ESSAIS = [
  { konto: "p-rolle-kraftstoff", interdits: ["/lohnmonat", "/loehne", "/lohn"], tables: ["lohn", "lohnsaetze", "lohnsatz"] },
];

const lire = () => {
  const m = document.querySelector("main.main") || document.querySelector("main");
  const t = (m?.innerText || "");
  return { pfad: location.pathname, texte: t.replace(/\s+/g, " ").trim().slice(0, 1200),
    refus: Array.from(document.querySelectorAll(".jg-err,[role=alert]")).map((x) => (x.innerText || "").trim()).filter(Boolean).slice(0, 5),
    lignes_tableau: document.querySelectorAll("main table tbody tr").length,
    euros: (t.match(/\d+[.,]\d\d\s?€/g) || []).slice(0, 12) };
};

const releve = { staging: STAGING, horodatage: new Date().toISOString(), essais: [] };
const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
try {
  for (const essai of ESSAIS) {
    const bloc = { ...essai, ecrans: [] };
    let c = null;
    try {
      c = await ouvrirCompte(browser, essai.konto);
      const { page, context } = c;
      // Journal des RÉPONSES touchant les tables interdites.
      const reseau = [];
      context.on("response", async (r) => {
        try {
          const u = new URL(r.url());
          if (!essai.tables.some((t) => u.pathname.includes(`/rest/v1/${t}`) || u.searchParams.toString().includes(t) || u.pathname.includes(t))) return;
          let n = null;
          try { const b = await r.json(); n = Array.isArray(b) ? b.length : (b && typeof b === "object" ? 1 : 0); } catch { n = null; }
          reseau.push({ methode: r.request().method(), chemin: u.pathname + (u.search ? "?" + u.search.slice(0, 160) : ""), statut: r.status(), lignes_rendues: n });
        } catch { /* réponse illisible : rien plutôt qu'une ligne fausse */ }
      });
      bloc.arrivee = await ankommen(page, STAGING, "/");
      console.log(`\n=== ${essai.konto} — arrivée ${bloc.arrivee.ok ? "ok" : "REFUS : " + bloc.arrivee.grund}`);
      for (const p of essai.interdits) {
        const nav = await navigieren(page, p).catch((e) => ({ ok: false, grund: e.message.slice(0, 140) }));
        await page.waitForTimeout(3000);
        const e = await page.evaluate(lire);
        bloc.ecrans.push({ demande: p, nav, ...e });
        console.log(`    ${p} -> ${e.pfad} | écran ${nav.ok ? "ATTEINT" : "rabattu"} | ${e.lignes_tableau} ligne(s) | euros lus: ${JSON.stringify(e.euros)}`);
        if (!nav.ok) console.log(`      motif du rabat : ${(nav.grund || "").slice(0, 200)}`);
        if (e.refus.length) console.log(`      refus affiché : ${e.refus[0].slice(0, 180)}`);
      }
      await page.waitForTimeout(1500);
      bloc.reseau = reseau;
      console.log(`    RÉSEAU sur les tables interdites (${essai.tables.join(", ")}) : ${reseau.length} réponse(s)`);
      for (const r of reseau.slice(0, 14)) console.log(`      ${r.methode} ${r.chemin.slice(0, 120)} -> ${r.statut}${r.lignes_rendues != null ? ` (${r.lignes_rendues} ligne(s) rendues)` : ""}`);
    } catch (e) { bloc.erreur = e.message.slice(0, 220); console.log(`    ÉCHEC : ${bloc.erreur}`); }
    finally { if (c) await fermerCompte(c).catch(() => {}); }
    releve.essais.push(bloc);
  }
} catch (e) { releve.erreur = e.message; console.error("ERREUR :", e.message); }
finally { await browser.close().catch(() => {}); }
const f = join(SORTIE, `x02-fuite-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
writeFileSync(f, JSON.stringify(releve, null, 1));
console.log("\nrelevé écrit :", f);
