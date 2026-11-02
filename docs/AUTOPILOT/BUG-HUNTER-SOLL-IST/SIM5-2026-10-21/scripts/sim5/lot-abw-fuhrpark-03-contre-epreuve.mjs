// ============================================================
//  LOT ABW-FUHRPARK-03 · LA CONTRE-ÉPREUVE — OÙ VIT L'ÜBERNAHME SIGNÉE,
//  ET CE QUE LE PROFIL EN LIT.
//
//  L'écart dit « Aktuell ist dir kein Fahrzeug zugeordnet » à un homme dont
//  l'Übernahme EST signée. Deux lectures possibles du même fait :
//    · l'ACTE  : `state:fuhrpark`.protokolle[] — ce que `protokollAnlegen`
//      écrit et n'efface jamais (repository.js l.1246) ;
//    · le MIROIR : `state:fuhrpark`.fahrzeuge[].mitarbeiterId — dérivé, que
//      la même écriture pose « comme kv.zuordnen » (l.1249-1252).
//  Le Profil (App.jsx l.20413) ne lit QUE le miroir. Cette sonde va donc
//  chercher les deux, sur le staging, et dit lequel porte le fait.
//
//  AUCUNE ÉCRITURE, AUCUN SECRET, AUCUN RÔLE AJOUTÉ. On n'interroge pas la
//  base : on ÉCOUTE la réponse que l'application demande déjà elle-même pour
//  peindre l'écran (`GET /rest/v1/app_state`) — même session, même droits
//  que le salarié. Le relevé ne garde que les 3 véhicules SIM5-V* et les
//  comptes p-sim5-m01/m03 ; tout autre nom est remplacé par « (autre) ».
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";
import { fensterSchliessen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const MA = [
  { id: "p-sim5-m01", role_fixture: "conductrice SIM5-VA (Übernahme signée, 100 km, 21.10)" },
  { id: "p-sim5-m03", role_fixture: "conducteur SIM5-VB (protocole PAPIER déposé)" },
];

//  `sGet` lit la ligne une par une — `.select("value,version").eq("key", k)
//  .maybeSingle()` (supabase.js l.208) : la reponse ne porte donc PAS la
//  clef, elle est dans l'adresse (`?key=eq.state:fuhrpark`). La lecture en
//  bloc (l.268) rend `{key,value}`. On accepte les deux formes.
const CLEF = "state:fuhrpark";
const clefDerAdresse = (u) => String(u.searchParams.get("key") || "").replace(/^eq\./, "");
const estFuhrpark = (o, clef) => o && typeof o === "object"
  && (o.key === CLEF || o.schluessel === CLEF || (clef === CLEF && !o.key && !o.schluessel));

/** Un nom qui n'est pas de la fixture SIM5 ne figure pas dans la preuve. Les
 *  CINQ noms du jeu (Muster/Beispiel, deja nommes par le RENDU de S1B) sont
 *  la matiere meme de la mesure ; tout autre nom devient « (autre) ». Un ID
 *  interne n'est pas un nom : il passe tel quel, c'est lui qui prouve le
 *  lien entre l'acte et le miroir. */
const FIXTURE = /^(SIM5-|p-sim5-m0\d$|Alice Muster$|Benoit Muster$|Cem Muster$|Daria Muster$|Elena Beispiel$)/;
const nom = (s) => (s == null || s === "" ? null : (FIXTURE.test(String(s)) ? String(s) : "(autre)"));
const ident = (s) => (s == null || s === "" ? null : String(s));

async function uneSession(browser, hotes, ma) {
  const o = { ma: ma.id, role_fixture: ma.role_fixture, dossier_vu: false };
  const c = await ouvrirCompte(browser, ma.id, { pfad: "/" });
  let dossier = null;
  const vus = new Set();
  c.page.on("response", async (r) => {
    try {
      const u = new URL(r.url());
      if (u.hostname !== hotes.staging || !/app_state/.test(u.pathname + u.search)) return;
      vus.add(u.pathname + " key=" + (clefDerAdresse(u) || "(toutes)"));
      if (!r.ok()) return;
      const corps = await r.json().catch(() => null);
      const clef = clefDerAdresse(u);
      for (const l of (Array.isArray(corps) ? corps : [corps])) {
        if (!estFuhrpark(l, clef)) continue;
        const v = l.value ?? l.wert ?? l.data;
        dossier = typeof v === "string" ? JSON.parse(v) : v;
      }
    } catch { /* une reponse illisible n'est pas un fait */ }
  });
  try {
    // L'ecoute est posee APRES que `ouvrirCompte` a deja charge l'app : les
    // premieres lectures sont donc passees sans temoin, et le cache de
    // TanStack Query ne les redemandera pas. On RECHARGE pour que la session
    // rejoue, sous l'oreille, exactement les memes lectures qu'au depart.
    await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
    // On ouvre le Profil : c'est l'ecran qui FAIT demander le dossier Fuhrpark.
    const onglet = c.page.locator('[data-anker="ma-tab-profil"]');
    const debut = Date.now();
    while (Date.now() - debut < 60000) {
      await fensterSchliessen(c.page).catch(() => {});
      if (await onglet.count().then((n) => n > 0).catch(() => false)) { await onglet.first().click({ timeout: 5000 }).catch(() => {}); break; }
      await c.page.waitForTimeout(1000);
    }
    await c.page.locator('[data-anker="fuhrpark-qr-selfservice-ma"]').first()
      .waitFor({ state: "visible", timeout: 45000 }).catch(() => {});
    await c.page.waitForTimeout(2000);
    // Qui suis-je, selon l'application elle-meme ? (id du Mitarbeiter courant)
    o.mein_konto = ma.id;
    o.lecture_fuhrpark_vue = [...vus].some((x) => x.endsWith(CLEF));
    if (!dossier) { o.grund = "la reponse app_state(state:fuhrpark) n'a pas ete vue sur cette session"; return o; }
    o.dossier_vu = true;
    const fz = (dossier.fahrzeuge || []).filter((f) => /^SIM5-V/.test(String(f && f.kennzeichen || "")));
    o.fahrzeuge = fz.map((f) => ({ id: f.id, kennzeichen: f.kennzeichen, status: f.status || null,
      miroir_mitarbeiterId: f.mitarbeiterId || null }));
    const ids = new Set(fz.map((f) => f.id));
    o.protokolle = (dossier.protokolle || []).filter((p) => p && ids.has(p.fahrzeugId))
      .map((p) => ({ fahrzeugId: p.fahrzeugId, kennzeichen: p.kennzeichen, art: p.art,
        maId: ident(p.maId), maName: nom(p.maName), km: p.km, ts: p.ts,
        widerrufen: !!p.widerrufen, mitarbeiterIdVorher: ident(p.mitarbeiterIdVorher) }));
    o.dokumente = (dossier.dokumente || []).filter((d) => d && ids.has(d.fahrzeugId))
      .map((d) => ({ fahrzeugId: d.fahrzeugId, art: d.art, maId: ident(d.maId), maName: nom(d.maName), ts: d.ts || null }));
    o.zuordnungen = (dossier.zuordnungen || []).filter((z) => z && ids.has(z.fahrzeugId))
      .map((z) => ({ fahrzeugId: z.fahrzeugId, mitarbeiterId: ident(z.mitarbeiterId),
        mitarbeiterName: nom(z.mitarbeiterName), von: z.von || null, bis: z.bis || null }));
  } catch (e) { o.erreur = e.message; }
  finally { await fermerCompte(c); }
  return o;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const resultat = { quand: new Date().toISOString(), ecart: "ABW-FUHRPARK-03", contre_epreuve: {} };
  for (const ma of MA) resultat.contre_epreuve[ma.id] = await uneSession(browser, hotes, ma).catch((e) => ({ erreur_fatale: e.message }));
  await browser.close().catch(() => {});
  const dirJ = dossierPreuve("lot-abw-fuhrpark-03-journal");
  mkdirSync(dirJ, { recursive: true });
  const pfad = join(dirJ, `contre-epreuve-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(resultat, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(resultat, null, 2));
}
main().catch((e) => { console.error("contre-epreuve ABW-FUHRPARK-03 : ECHEC FATAL", e); process.exit(2); });
