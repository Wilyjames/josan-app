// ============================================================
//  SIM5 · S2 · A/B DU TRAIN 24 — LA RELECTURE DU JOURNAL, PAR QM.
//
//  POURQUOI UN SECOND COMPTE, ET POURQUOI CELUI-LÀ. `p-rolle-lohn` ÉCRIT au
//  Verlauf mais n'a pas le droit de le LIRE : la vue globale `verlauf`
//  n'est pas dans sa liste (`roles.js:354` — la paie a `lohnauto`, `lohn`,
//  `lohnmonat`, `loehne`, pas `verlauf`), et le repli des « domaines qui
//  sont les siens » (`App.jsx:3846`) ne couvre que `verwaltung`. L'écrivain
//  ne relit donc pas ce qu'il écrit — ce n'est pas un défaut, c'est le
//  découpage des droits, et il faut le dire plutôt que de le contourner en
//  silence.
//
//  `p-rolle-qm` a `verlauf` (`roles.js:546`) ET il est dans le périmètre de
//  S2 (PERIMETRES-SIM5.md : « S2 · p-rolle-lohn, lnb, qm »). On reste donc
//  chez soi. C'est AUSSI le compte et l'écran par lesquels le lot QM a
//  mesuré le « avant » (bloc 6, build `BpVJWF4F`) : même porte, même filtre,
//  même lecture — les deux moitiés de l'A/B se comparent sans conversion.
//
//  UN COMPTE = UNE SESSION : cette passe ne tourne JAMAIS en même temps que
//  celle des gestes. Elle vient après, et seule.
//
//  COMMENT ON COMPTE. Par ÉGALITÉ EXACTE sur `data-wert` de
//  `[data-anker='verlauf-zeile']` — jamais par sous-chaîne, jamais par la
//  recherche de l'écran. `azk_korrektur` est un PRÉFIXE de
//  `azk_korrektur_gesetzt` et de `azk_korrektur_zurueckgenommen` : une
//  comparaison lâche ferait « bouger » le témoin pour la seule raison que
//  ses voisins ont changé.
//
//  Usage : node scripts/sim5/s2-ab-train24-lesen.mjs [--url …] [--konto qm]
// ============================================================
import { mkdirSync, writeFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { anmeldenVt2609ImFenster, kampagneCoffreVorhanden } from "../v10/oeil/vt2609-anmeldung.mjs";
import { basisPruefen, journalGefahr } from "../v10/lauf4/ecran/anmelden.mjs";
import { navigieren, fensterSchliessen, refusGelesen } from "../v10/lauf4/ecran/seite.mjs";
import { resoudreCheminChromium } from "../v10/lauf4/ecran/chromium-resoudre.mjs";
import { chaineLesen, garde, morceauImFenster } from "./s2-ab-train24-garde.mjs";
import { bisFakt } from "./s2-ab-train24-erkunden.mjs";
import { verlaufInDerSeite, zeilenEinesCodes, csvZerlegen } from "./s2-ab-train24-gesten.mjs";

const STAGING = "https://josan-app-staging.josan-cockpit.workers.dev";
const KURZ = "p-rolle-qm";
const KONTO = "p-rolle-qm@josan-test.invalid";
const ANKER = "verlauf.filter-bereich";
const PLAFOND = 150; // VerlaufView.jsx:253
const ZIEL = ["azk_korrektur_gesetzt", "azk_korrektur_zurueckgenommen",
  "lohn_sonderfall_gesetzt", "lohn_sonderfall_aufgehoben"];
const ZEUGE = "azk_korrektur";
const CODES = [...ZIEL, ZEUGE];
const warten = (ms) => new Promise((r) => setTimeout(r, ms));

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const args = process.argv.slice(2);
  const arg = (n, d = null) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d; };
  const basis = basisPruefen(arg("--url", STAGING));
  const g = journalGefahr(); if (g) { console.error(`S2-LESEN : ${g}`); process.exit(2); }
  const c = kampagneCoffreVorhanden(); if (!c.da) { console.error(`S2-LESEN : ${c.grund}`); process.exit(2); }
  const MIT_ARCHIV = args.includes("--mit-archiv");
  const sortie = arg("--sortie", join(process.cwd(), "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/S2-AB-TRAIN24"));
  mkdirSync(sortie, { recursive: true });

  const b = { lot: "sim5-ab-train24-s2", bloc: "la relecture du journal, par QM", mit_archiv: MIT_ARCHIV,
    erzeugtAm: new Date().toISOString(), basis, konto: KURZ, plafond_anzeige: PLAFOND,
    ziel_codes: ZIEL, zeuge_code: ZEUGE,
    warum_dieses_konto: "p-rolle-lohn n'a pas la vue « verlauf » (roles.js:354) ; p-rolle-qm l'a (roles.js:546) et appartient au même périmètre S2",
    chaine_anfang: null, chaine_ende: null, morceau_fenster_anfang: null, morceau_fenster_ende: null,
    anmeldung: null, gesten: [], konsole: [], verlauf: null, csv: null, fehler: [] };
  // 25.10 — UN RELEVÉ QUI NE DATE QUE SON DÉBUT NE SE RECOUPE AVEC RIEN.
  // Chaque fait portait sa DURÉE (« 21,7 s ») et le relevé un seul instant
  // absolu, `erzeugtAm`, qui est le départ du script. Deux lots ont essayé de
  // recouper leurs mesures sur ce seul point et se sont trompés trois fois, dans
  // les deux sens : une heure de départ de script lue comme une heure de lecture.
  // Le script de gestes datait déjà chaque geste (`um`) ; les trois scripts de
  // LECTURE ne le faisaient pas. Ils le font maintenant.
  const geste = (was, ok, grund = null) => { b.gesten.push({ was, ok, grund, um: new Date().toISOString() }); console.log(`  ${ok ? "✓" : "✗"} ${was}${grund ? ` : ${grund}` : ""}`); };

  console.log(`S2 · RELECTURE · ${basis} · ${KURZ}`);
  b.chaine_anfang = await chaineLesen(basis, { praefixe: ["App", "DiagnoseView"], nebenMorceaux: ["sonderfall"], codes: CODES });
  console.log(`  chaîne au bord, DÉBUT : ${b.chaine_anfang.kopf}`);

  const { chromium } = await import("playwright");
  const chromePfad = resoudreCheminChromium();
  const browser = await chromium.launch({ headless: true, ...(chromePfad ? { executablePath: chromePfad } : {}) });
  const context = await browser.newContext({ locale: "de-DE", timezoneId: "Europe/Berlin", viewport: { width: 1600, height: 1100 }, acceptDownloads: true });
  try {
    const page = await context.newPage();
    // DEUX LIGNES DE MEME CLEF, REACT LE DIT. `VerlaufView.jsx:531` rend
    // `key={e.id}` : si la MEME entree arrive deux fois dans `quelle`, React
    // avertit « Encountered two children with the same key » et NOMME la
    // clef. C'est la preuve d'identite que le DOM ne porte pas.
    page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") b.konsole.push(String(m.text()).slice(0, 300)); });
    page.on("pageerror", (e) => { b.konsole.push(`pageerror: ${String((e && e.message) || e).slice(0, 300)}`); });
    await page.goto(basis, { waitUntil: "domcontentloaded", timeout: 120000 });
    const r = await anmeldenVt2609ImFenster(page, { karte: { konto: KONTO, kurz: KURZ }, sekunden: 90 });
    b.anmeldung = { lebt: r.lebt, zustand: r.zustand, grund: r.grund, sekunden: r.sekunden };
    if (!r.lebt) throw new Error(`connexion impossible : ${r.grund}`);
    geste(`connexion ${KURZ}`, true, `${r.sekunden} s`);
    b.morceau_fenster_anfang = await page.evaluate(morceauImFenster);
    console.log(`  morceau à l'écran : ${b.morceau_fenster_anfang}`);

    await fensterSchliessen(page).catch(() => {});
    const nav = await navigieren(page, "/verlauf", { haltenMs: 3000 });
    geste("ouvrir /verlauf", nav.ok, nav.grund);
    const pose = await bisFakt(page, () => ({ fertig: document.querySelectorAll("[data-anker='verlauf-zeile']").length > 0 }), { sekunden: 300, taktMs: 4000 });
    geste("/verlauf posé (au moins une ligne rendue)", pose.ok, `${pose.s} s`);
    if (!pose.ok) throw new Error(`/verlauf n'a rendu aucune ligne en ${pose.s} s`);

    // ------------------------------------------------------------
    //  L'ARCHIVE, DÉPLIÉE — SANS ELLE LA FENÊTRE NE PORTE QUE LE FRAIS.
    //
    //  Première lecture, sans archive : le domaine `lohn` rendait DEUX
    //  lignes — exactement mes deux gestes. Le lot QM, lui, en voyait 150
    //  au plafond. Les deux lectures sont justes et ne disent pas la même
    //  chose : la fenêtre VIVE (`verlaufListe`) se vide dans l'archive, et
    //  l'archive ne se CHARGE qu'au clic (`VerlaufView.jsx:288` — l'effet
    //  ne se rejoue que si les bornes de période ou le dépliage changent).
    //  Sans ce clic, le témoin `azk_korrektur` lit zéro — et zéro n'est
    //  alors PAS « le témoin a disparu », c'est « il n'est pas dans cette
    //  fenêtre-là ». On déplie, pour que le témoin soit lisible au même
    //  endroit que les cibles.
    // ------------------------------------------------------------
    if (MIT_ARCHIV) {
      // LE FAIT EST L'ÉTIQUETTE DU BOUTON, PAS UN NOMBRE DE LIGNES. Première
      // tentative : j'avais pris « plus de 2 lignes à l'écran » pour le signe
      // du dépliage — or le filtre n'était pas encore posé et l'écran en
      // portait déjà 644 : mon fait était VRAI avant le clic, et le relevé a
      // dit « déplié en 0 s » sans rien prouver. Le bouton, lui, change de
      // mot : « Archiv einblenden (N) » devient « Archiv ausblenden »
      // (VerlaufView.jsx:486-488). C'est CE basculement qui dit que
      // `mitArchiv` a pris, et c'est lui qu'on attend.
      const vorher = await page.evaluate(() => {
        const b2 = Array.from(document.querySelectorAll("button")).find((x) => /Archiv/i.test(String(x.textContent || "")));
        const z = Array.from(document.querySelectorAll("div,span")).map((x) => String(x.textContent || "").replace(/\s+/g, " ").trim())
          .find((t) => /\bEinträge\b/.test(t) && t.length < 120) || null;
        return { knopf: b2 ? String(b2.textContent || "").replace(/\s+/g, " ").trim() : null, zeile: z,
          zeilen: document.querySelectorAll("[data-anker='verlauf-zeile']").length };
      });
      const ak = await page.$("button:has-text('Archiv')");
      if (!ak) geste("déplier l'archive", false, "bouton d'archive introuvable");
      else {
        await ak.click();
        // ET LE FAIT N'EST PAS NON PLUS L'ÉTIQUETTE DU BOUTON. Deuxième
        // tentative : l'étiquette bascule tout de suite (c'est un état React),
        // mais les ENTRÉES de l'archive arrivent par le réseau, bien après —
        // `verlaufArchiv` n'est appelé qu'au rejeu de l'effet. J'ai filtré
        // 4 s plus tard sur un `quelle` encore à 662, et le CSV l'a dit tout
        // seul : « teilweise — 2 von 662 ». Le fait est donc le COMPTE des
        // entrées tenues : il doit GRANDIR. Tant qu'il n'a pas bougé,
        // l'archive n'est pas là, quoi que dise le bouton.
        const zaehler = () => {
          const el = Array.from(document.querySelectorAll(".kpi")).find((k) => /Einträge/i.test(String(k.textContent || "")));
          const t = el ? String(el.textContent || "").replace(/\s+/g, " ").trim() : "";
          const m = /(\d[\d .]*)/.exec(t);
          return { text: t.slice(0, 80), zahl: m ? Number(String(m[1]).replace(/[ .]/g, "")) : null };
        };
        // ET LE BON FAIT, A LA TROISIEME TENTATIVE : le nombre de BEREICHE.
        // « Einträge (aktuell) » compte la fenetre VIVE — il monte et descend
        // tout seul pendant que le journal tourne (mesure : 657 -> 625 en
        // 300 s, l'inverse de ce que j'attendais). Le compteur « Bereiche »,
        // lui, passe de 13 a 28 quand l'archive entre : il ne bouge QUE pour
        // cette raison.
        const bereiche = () => {
          const el = Array.from(document.querySelectorAll(".kpi")).find((k) => /Bereiche/i.test(String(k.textContent || "")));
          const m = /(\d+)/.exec(el ? String(el.textContent || "") : "");
          return m ? Number(m[1]) : null;
        };
        const vorBereiche = await page.evaluate(bereiche);
        const vorZahl = await page.evaluate(zaehler);
        const auf = await bisFakt(page, (v) => {
          const el = Array.from(document.querySelectorAll(".kpi")).find((k) => /Bereiche/i.test(String(k.textContent || "")));
          const m = /(\d+)/.exec(el ? String(el.textContent || "") : "");
          const n = m ? Number(m[1]) : null;
          const b2 = Array.from(document.querySelectorAll("button")).find((x) => /Archiv/i.test(String(x.textContent || "")));
          return { fertig: Number.isFinite(n) && Number.isFinite(v) && n > v, bereiche: n, vorher: v,
            knopf: b2 ? String(b2.textContent || "").replace(/\s+/g, " ").trim() : null,
            zeilen: document.querySelectorAll("[data-anker='verlauf-zeile']").length };
        }, { sekunden: 300, taktMs: 4000, arg: vorBereiche });
        vorher.zaehler = vorZahl;
        const nachher = await page.evaluate(() => ({
          zeilen: document.querySelectorAll("[data-anker='verlauf-zeile']").length,
          zeile: Array.from(document.querySelectorAll("div,span")).map((x) => String(x.textContent || "").replace(/\s+/g, " ").trim())
            .find((t) => /\bEinträge\b/.test(t) && t.length < 120) || null,
        }));
        b.archiv = { vorher, nachher, gelungen: auf.ok, sekunden: auf.s, lage: auf.lage };
        geste("déplier l'archive", auf.ok,
          `« ${vorher.knopf} » → « ${(auf.lage || {}).knopf} » · Bereiche ${vorBereiche} → ${(auf.lage || {}).bereiche} en ${auf.s} s · « ${nachher.zeile} »`);
      }
    }

    // Le filtre par sa VRAIE porte : un `button.jw-knopf` qui PORTE l'ancre,
    // et une feuille `[data-anker='….blatt'][role=listbox]` d'options
    // `button[role=option][data-wert]` (leçon du bloc 6 du lot QM).
    const knopf = await page.$(`button[data-anker='${ANKER}']`);
    if (!knopf) throw new Error(`le bouton du filtre (button[data-anker='${ANKER}']) est introuvable — la porte a changé`);
    await knopf.click(); await warten(1200);
    const ziel = await page.$(`[data-anker='${ANKER}.blatt'] button[role='option'][data-wert='lohn']`);
    if (!ziel) throw new Error("l'option « lohn » est absente de la feuille du filtre");
    await ziel.click(); await warten(4000);
    geste("filtrer sur le domaine lohn", true);

    const v = await bisFakt(page, verlaufInDerSeite, { sekunden: 120, taktMs: 2000 });
    b.verlauf = { gelesen: v.ok, sekunden: v.s, ...(v.lage || {}) };
    b.verlauf.pro_ziel = {};
    for (const code of CODES) b.verlauf.pro_ziel[code] = await page.evaluate(zeilenEinesCodes, code);
    console.log(`  Verlauf (domaine lohn) : ${b.verlauf.zeilen_gesamt} lignes${b.verlauf.am_plafond ? " ⚠ AU PLAFOND (150)" : ""} · ${Object.keys(b.verlauf.pro_aktion || {}).length} codes distincts`);
    for (const code of CODES) {
      const zs = b.verlauf.pro_ziel[code];
      const mit = zs.filter((x) => x.hat_grund).length;
      console.log(`    ${code === ZEUGE ? "témoin" : "cible "} ${code.padEnd(31)} ${String(zs.length).padStart(3)} ligne(s), ${String(mit).padStart(3)} avec 💬`);
    }

    // Les preuves d'écran : CHAQUE ligne cible, l'ÉLÉMENT seul — jamais la
    // page (l'écran nomme des personnes réelles, CONSIGNES-SIM5 §7).
    b.verlauf.bilder = [];
    for (const code of CODES) {
      try {
        const els = await page.$$(`[data-anker='verlauf-zeile'][data-wert='${code}']`);
        if (!els.length) { b.verlauf.bilder.push({ code, bild: null, grund: "aucune ligne de ce code dans la fenêtre" }); continue; }
        const f = `VERLAUF-ZEILE-${code}${MIT_ARCHIV ? "-MIT-ARCHIV" : ""}.png`;
        await els[0].screenshot({ path: join(sortie, f) });
        b.verlauf.bilder.push({ code, bild: f });
      } catch (e) { b.verlauf.bilder.push({ code, bild: null, grund: String((e && e.message) || e).slice(0, 120) }); }
    }

    // ---------- Le CSV : la colonne « Grund », index 7 de VERLAUF_CSV_KOPF ----------
    try {
      const [dl] = await Promise.all([
        page.waitForEvent("download", { timeout: 90000 }),
        page.evaluate(() => {
          const x = Array.from(document.querySelectorAll("[data-anker='verlauf.liste'] .sec-act button"))
            .find((y) => /CSV/i.test(String(y.textContent || "")));
          if (x) x.click();
          return !!x;
        }),
      ]);
      const pfad = join(sortie, MIT_ARCHIV ? "VERLAUF-LOHN-MIT-ARCHIV.csv" : "VERLAUF-LOHN.csv");
      await dl.saveAs(pfad);
      const txt = await readFile(pfad, "utf8");
      const rows = csvZerlegen(txt);
      const kopfI = rows.findIndex((x) => x.includes("Zeitpunkt") && x.includes("Grund"));
      const kopf = kopfI >= 0 ? rows[kopfI] : null;
      const iAktion = kopf ? kopf.indexOf("Aktion") : -1;
      const iGrund = kopf ? kopf.indexOf("Grund") : -1;
      // Le CSV écrit le LIBELLÉ de l'action (`aktionLabel`), pas son code :
      // on prend le libellé À L'ÉCRAN pour chaque code, et on compare le
      // libellé À L'IDENTIQUE — jamais un mot contenu dans un autre.
      const etiketten = {};
      for (const code of CODES) { const z = (b.verlauf.pro_ziel[code] || [])[0]; if (z && z.etikett) etiketten[code] = z.etikett; }
      const proEtikett = {};
      if (kopf && iAktion >= 0 && iGrund >= 0) {
        for (const x of rows.slice(kopfI + 1)) {
          const a = x[iAktion]; if (a === undefined) continue;
          if (!proEtikett[a]) proEtikett[a] = { zeilen: 0, mit_grund: 0, beispiel: [] };
          proEtikett[a].zeilen += 1;
          if (String(x[iGrund] || "").trim()) { proEtikett[a].mit_grund += 1; if (proEtikett[a].beispiel.length < 2) proEtikett[a].beispiel.push(String(x[iGrund]).slice(0, 150)); }
        }
      }
      b.csv = { datei: MIT_ARCHIV ? "VERLAUF-LOHN-MIT-ARCHIV.csv" : "VERLAUF-LOHN.csv", name_vom_browser: dl.suggestedFilename(), oktette: Buffer.byteLength(txt),
        vermerk_zeile: kopfI > 0 ? rows[0] : null, kopf_index: kopfI, kopf,
        spalte_aktion: iAktion, spalte_grund: iGrund, grund_in_spalte_7: iGrund === 7,
        zeilen_gesamt: kopfI >= 0 ? Math.max(0, rows.length - (kopfI + 1)) : 0,
        etikett_je_code: etiketten,
        je_code: Object.fromEntries(CODES.map((code) => [code, etiketten[code]
          ? { etikett: etiketten[code], ...(proEtikett[etiketten[code]] || { zeilen: 0, mit_grund: 0, beispiel: [] }) }
          : { etikett: null, grund: "aucune ligne de ce code à l'écran : son libellé est inconnu, le CSV ne peut pas être interrogé pour lui" }])),
        alle_etiketten: Object.fromEntries(Object.entries(proEtikett).map(([k, x]) => [k, { zeilen: x.zeilen, mit_grund: x.mit_grund }])),
      };
      geste("export CSV du Verlauf", kopfI >= 0 && iGrund === 7,
        `en-tête ligne ${kopfI} · « Grund » colonne ${iGrund} (attendu 7) · ${b.csv.zeilen_gesamt} ligne(s)`);
      for (const code of CODES) {
        const x = b.csv.je_code[code];
        if (x && x.zeilen !== undefined) console.log(`    CSV ${code.padEnd(31)} « ${x.etikett} » ${String(x.zeilen).padStart(3)} ligne(s), ${String(x.mit_grund).padStart(3)} avec Grund`);
        else console.log(`    CSV ${code.padEnd(31)} — ${x.grund}`);
      }
    } catch (e) {
      b.csv = { fehler: String((e && e.message) || e).slice(0, 220) };
      geste("export CSV du Verlauf", false, b.csv.fehler);
    }

    b.refus = await refusGelesen(page);
    b.morceau_fenster_ende = await page.evaluate(morceauImFenster);
  } catch (e) {
    b.fehler.push(String((e && e.message) || e).slice(0, 300));
    console.error(`S2-LESEN : ${(e && e.message) || e}`);
  } finally {
    await context.close().catch(() => {});
    await browser.close().catch(() => {});
  }

  b.chaine_ende = await chaineLesen(basis, { praefixe: ["App", "DiagnoseView"], nebenMorceaux: ["sonderfall"], codes: CODES });
  b.garde = garde(b.chaine_anfang, b.chaine_ende);
  b.garde.morceau_fenster = { anfang: b.morceau_fenster_anfang, ende: b.morceau_fenster_ende, gleich: b.morceau_fenster_anfang === b.morceau_fenster_ende };
  console.log(`  ${b.garde.verdict}`);
  console.log(`  morceau à l'écran : ${b.morceau_fenster_anfang} → ${b.morceau_fenster_ende}`);
  const datei = join(sortie, MIT_ARCHIV ? "RELEVE-04-RELECTURE-MIT-ARCHIV.json" : "RELEVE-03-RELECTURE.json");
  writeFileSync(datei, JSON.stringify(b, null, 2) + "\n");
  console.log(`relevé écrit : ${datei}`);
  process.exit(b.fehler.length || b.garde.gemischt ? 1 : 0);
}
