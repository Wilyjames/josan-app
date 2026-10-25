// ============================================================
//  SIM5 · LOT QM TRAIN 3 — BLOC 7 : FERMER « lohn » PAR LE COMPTE, ET
//  MESURER UNE ANOMALIE QUE MES PROPRES CHIFFRES ONT RÉVÉLÉE.
//
//  ① FERMER « lohn ». Le bloc 6 a montré que le domaine `lohn` porte
//  **169** entrées et que l'écran n'en rend que 150 : 19 restaient sous la
//  coupe, et tant qu'elles y restent, « `azk_korrektur_gesetzt` n'existe
//  pas » est indémontrable — un échantillon prouve une existence, jamais
//  une absence. La sortie est le filtre de PÉRIODE : en découpant `lohn`
//  en fenêtres dont AUCUNE ne touche 150, la couverture devient entière.
//  Et elle se PROUVE : la somme des fenêtres doit retomber sur 169. Si
//  elle n'y retombe pas, le bloc le dit et ne conclut rien.
//
//  ② L'ANOMALIE. `VerlaufView.jsx:366-374` découpe `gefiltert.slice(0,
//  limit)` avec `limit = 150` (`:253`), et `:531` est le SEUL endroit du
//  code qui émette `data-anker="verlauf-zeile"`. Une vue ne peut donc pas
//  rendre plus de 150 lignes sans que le bouton « +150 » (`:659`) soit
//  pressé — et je ne l'ai pas pressé. Or le bloc 6 a compté **222** lignes
//  sur `planung`, **161** sur `plan`, **151** sur `projekte`.
//  Je ne sais pas pourquoi, et je ne vais pas le deviner : ce bloc MESURE.
//  Trois hypothèses, trois mesures qui les séparent :
//    (a) deux listes montées à la fois → compter `verlauf.koerper` ;
//    (b) des lignes en double (clés `e.id` répétées) → compter les
//        signatures distinctes contre le nombre de lignes ;
//    (c) une lecture prise pendant que la liste se remplace → relire la
//        même vue après un temps franc et comparer.
//  Si (b) ou (a) se vérifie, **mes comptes par domaine du bloc 6 sont
//  gonflés** et il faudra le dire — c'est pourquoi ce bloc passe avant
//  toute autre mesure de contenu.
//
//  LECTURES SEULES, comme les blocs précédents. Aucune capture de
//  `/verlauf` (huit personnes réelles — CONSIGNES-SIM5 §7), aucun nom
//  recopié, aucun export. Garde réseau en filet, garde de bloc aux quatre
//  coins. Aucun `catch` muet sur un geste qui porte le bloc.
//
//  Usage : node scripts/sim5/qm-train3-bloc7-lohn.mjs [--url …] [--sekunden 150]
// ============================================================
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { anmeldenVt2609ImFenster, kampagneCoffreVorhanden } from "../v10/oeil/vt2609-anmeldung.mjs";
import { basisPruefen, journalGefahr } from "../v10/lauf4/ecran/anmelden.mjs";
import { gardeSetzen } from "../v10/lauf4/ecran/netz.mjs";
import { navigieren, fensterSchliessen, refusGelesen } from "../v10/lauf4/ecran/seite.mjs";
import { resoudreCheminChromium } from "../v10/lauf4/ecran/chromium-resoudre.mjs";
import { morceauVomRand, morceauImFenster, garde } from "./qm-bloc-garde.mjs";

const STAGING = "https://josan-app-staging.josan-cockpit.workers.dev";
const KONTO = "p-rolle-qm@josan-test.invalid";
const KURZ = "p-rolle-qm";
const A_BEREICH = "verlauf.filter-bereich";
const A_ZEIT = "verlauf.filter-zeitraum";
const PLAFOND = 150;

const ZIEL_AKTIONEN = ["azk_korrektur", "azk_korrektur_gesetzt", "azk_korrektur_zurueckgenommen",
  "lohn_sonderfall_gesetzt", "lohn_sonderfall_aufgehoben"];

function lageInDerSeite() {
  const vu = (e) => !!(e && (e.offsetParent || e.getClientRects().length));
  const txt = String(document.body.innerText || "");
  const schirm = [...new Set(Array.from(document.querySelectorAll("[data-anker]")).filter(vu)
    .map((e) => e.getAttribute("data-anker")).filter(Boolean))].filter((a) => !/^menue-/.test(a));
  return { laedt: /wird geladen|lädt\b|loading/i.test(txt), zeichen: txt.length, schirm_anker_anzahl: schirm.length };
}

/** Le relevé d'une vue : les lignes, le compte que l'écran annonce, et de
 *  quoi trancher l'anomalie — combien de corps de liste, et combien de
 *  signatures DISTINCTES pour autant de lignes. */
function sichtInDerSeite() {
  const txt = (s) => String((s && s.textContent) || "").replace(/\s+/g, " ").trim();
  const zeilen = Array.from(document.querySelectorAll("[data-anker='verlauf-zeile']"));
  const pro = {};
  const signaturen = [];
  for (const z of zeilen) {
    const a = z.getAttribute("data-wert") || "(ohne)";
    if (!pro[a]) pro[a] = { zeilen: 0, mit_grund: 0 };
    pro[a].zeilen += 1;
    if (z.querySelector(".vlf-grund")) pro[a].mit_grund += 1;
    // Signature SANS nom : action + horodatage + longueur du texte.
    signaturen.push(`${a}|${txt(z.querySelector(".vlf-zeit"))}|${txt(z).length}`);
  }
  const angezeigt = (Array.from(document.querySelectorAll("div")).map(txt)
    .find((t) => /\bEinträge\b/.test(t) && /angezeigt/.test(t) && t.length < 120)) || null;
  const gesamtZeile = (Array.from(document.querySelectorAll("div")).map(txt)
    .find((t) => /\bEinträge\b/.test(t) && t.length < 60)) || null;
  return {
    zeilen: zeilen.length,
    signaturen_einzig: new Set(signaturen).size,
    doppelte: zeilen.length - new Set(signaturen).size,
    koerper_anzahl: document.querySelectorAll("[data-anker='verlauf.koerper']").length,
    listen_anzahl: document.querySelectorAll(".vlf-liste").length,
    mehr_knopf: Array.from(document.querySelectorAll("button")).some((x) => /\+\s*150|mehr/i.test(txt(x))),
    angezeigt_zeile: angezeigt, gesamt_zeile: gesamtZeile,
    pro_aktion: pro,
  };
}

/** Choisir dans un JosanWahl, par sa vraie porte. Jette si ça rate. */
async function wahlSetzen(page, anker, wert, warten) {
  const knopf = await page.$(`button[data-anker='${anker}']`);
  if (!knopf) throw new Error(`bouton [data-anker='${anker}'] introuvable`);
  await knopf.click(); await warten(900);
  const opt = await page.$(`[data-anker='${anker}.blatt'] button[role='option'][data-wert='${wert}']`);
  if (!opt) throw new Error(`option « ${wert} » absente de [data-anker='${anker}.blatt']`);
  await opt.click(); await warten(2600);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const args = process.argv.slice(2);
  const arg = (n, d = null) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d; };
  const warten = (ms) => new Promise((r) => setTimeout(r, ms));
  const geduldMs = Number(arg("--sekunden", "150")) * 1000;

  const basis = basisPruefen(arg("--url", STAGING));
  const gefahr = journalGefahr();
  if (gefahr) { console.error(`QM-BLOC7 : ${gefahr}`); process.exit(2); }
  const coffre = kampagneCoffreVorhanden();
  if (!coffre.da) { console.error(`QM-BLOC7 : ${coffre.grund}`); process.exit(2); }
  const sortie = arg("--sortie", join(process.cwd(), "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/LOT-QM-TRAIN3"));
  mkdirSync(sortie, { recursive: true });

  const b = { lot: "lot-mesures-qm-train3", bloc: 7, titel: "fermer « lohn » par le compte, et mesurer l'anomalie des lignes",
    erzeugtAm: new Date().toISOString(), basis, konto: KURZ, plafond_anzeige: PLAFOND,
    morceau: { rand_anfang: null, rand_ende: null, fenster_anfang: null, fenster_ende: null },
    gesten: [], anomalie: null, lohn_ganz: null, lohn_jahre: [], deckung: null,
    anmeldung: null, abgewiesen: [], fehler: [] };
  const geste = (was, ok, grund = null) => { b.gesten.push({ was, ok, grund }); if (!ok) console.log(`  ✗ ${was} : ${grund}`); };

  b.morceau.rand_anfang = await morceauVomRand(basis);
  console.log(`QM-BLOC7 · ${basis} · ${KURZ}`);
  console.log(`  morceau au bord, DÉBUT : ${b.morceau.rand_anfang.morceau || "illisible"}`);

  const { chromium } = await import("playwright");
  const chromePfad = resoudreCheminChromium();
  const browser = await chromium.launch({ headless: true, ...(chromePfad ? { executablePath: chromePfad } : {}) });
  const context = await browser.newContext({ locale: "de-DE", timezoneId: "Europe/Berlin", viewport: { width: 1440, height: 900 } });
  try {
    const abg = [];
    if (!await gardeSetzen(context, (n) => abg.push(n), { basis, lesenOffen: true, geste: () => ({ id: "qm-bloc7" }) })) {
      throw new Error("la garde réseau n'a pas pu être posée : aucune mesure ne commence sans elle");
    }
    const page = await context.newPage();
    await page.goto(basis, { waitUntil: "domcontentloaded", timeout: 120000 });
    const r = await anmeldenVt2609ImFenster(page, { karte: { konto: KONTO, kurz: KURZ }, sekunden: 90 });
    b.anmeldung = { lebt: r.lebt, grund: r.grund, sekunden: r.sekunden };
    if (!r.lebt) throw new Error(`connexion impossible : ${r.grund}`);
    await warten(4000);
    b.morceau.fenster_anfang = await page.evaluate(morceauImFenster);
    console.log(`  morceau à l'écran, DÉBUT : ${b.morceau.fenster_anfang || "illisible"}`);

    await fensterSchliessen(page).catch(() => {});
    await navigieren(page, "/verlauf", { haltenMs: 2500 });
    const depart = Date.now(); let pose = null;
    while (Date.now() - depart < geduldMs) {
      const l = await page.evaluate(lageInDerSeite);
      if (!l.laedt && l.schirm_anker_anzahl >= 13) { pose = { s: Math.round((Date.now() - depart) / 100) / 10, ...l }; break; }
      await warten(5000);
    }
    if (!pose) throw new Error(`/verlauf jamais posé en ${geduldMs / 1000} s — le bloc ne rend rien`);
    b.pose_apres_sekunden = pose.s;
    console.log(`  /verlauf posé à ${pose.s} s`);

    const arch = await page.$("button:has-text('Archiv')");
    if (!arch) throw new Error("bouton d'archive absent — sans l'archive le compte n'est pas entier");
    await arch.click(); await warten(10000); geste("déplier l'archive", true);

    // ---- ② L'ANOMALIE, d'abord : `planung` a rendu 222 lignes au bloc 6.
    await wahlSetzen(page, A_BEREICH, "planung", warten);
    geste("choisir le domaine « planung »", true);
    const erst = await page.evaluate(sichtInDerSeite);
    await warten(6000); // un temps franc : hypothèse (c)
    const zweit = await page.evaluate(sichtInDerSeite);
    b.anomalie = {
      bereich: "planung", erste_lesung: erst, zweite_lesung: zweit,
      stabil: erst.zeilen === zweit.zeilen,
      ueber_plafond: Math.max(erst.zeilen, zweit.zeilen) > PLAFOND,
      urteil: null,
    };
    const z = zweit;
    b.anomalie.urteil = z.koerper_anzahl > 1 ? `(a) DEUX corps de liste montés (${z.koerper_anzahl})`
      : z.doppelte > 0 ? `(b) LIGNES EN DOUBLE : ${z.zeilen} lignes pour ${z.signaturen_einzig} signatures distinctes`
      : erst.zeilen !== zweit.zeilen ? `(c) lecture instable : ${erst.zeilen} puis ${zweit.zeilen} lignes`
      : z.zeilen > PLAFOND ? `AUCUNE des trois : ${z.zeilen} lignes, 1 corps, 0 doublon, lecture stable — inexpliqué`
      : `pas d'anomalie sur cette vue (${z.zeilen} lignes)`;
    console.log(`  anomalie « planung » : ${erst.zeilen} puis ${zweit.zeilen} lignes · ${z.koerper_anzahl} corps · ${z.doppelte} doublon(s)`);
    console.log(`  → ${b.anomalie.urteil}`);

    // ---- ① « lohn » en entier.
    await wahlSetzen(page, A_BEREICH, "lohn", warten);
    geste("choisir le domaine « lohn »", true);
    b.lohn_ganz = await page.evaluate(sichtInDerSeite);
    console.log(`  lohn, sans découpe : ${b.lohn_ganz.zeilen} lignes · ${b.lohn_ganz.angezeigt_zeile || b.lohn_ganz.gesamt_zeile}`);

    // Par année, jusqu'à ce qu'aucune fenêtre ne touche le plafond.
    await wahlSetzen(page, A_ZEIT, "jahr", warten);
    geste("choisir la période « jahr »", true);
    for (const jahr of ["2024", "2025", "2026"]) {
      const feld = await page.$(".vlf-wann input[type='number']");
      if (!feld) { geste(`poser l'année ${jahr}`, false, "champ d'année absent"); continue; }
      await feld.fill(jahr); await warten(3000);
      const s = await page.evaluate(sichtInDerSeite);
      const ziele = ZIEL_AKTIONEN.filter((a) => s.pro_aktion[a]);
      b.lohn_jahre.push({ jahr, zeilen: s.zeilen, am_plafond: s.zeilen >= PLAFOND,
        doppelte: s.doppelte, ziel_aktionen: ziele, pro_aktion: s.pro_aktion,
        angezeigt_zeile: s.angezeigt_zeile, gesamt_zeile: s.gesamt_zeile });
      geste(`poser l'année ${jahr}`, true);
      console.log(`  lohn ${jahr} : ${s.zeilen} lignes${s.zeilen >= PLAFOND ? " ⚠ AU PLAFOND" : ""}${ziele.length ? ` — CIBLES ${ziele.join(", ")}` : ""}`);
    }

    // ---- LA PREUVE DE COUVERTURE : la somme doit retomber sur le total.
    const somme = b.lohn_jahre.reduce((s, x) => s + x.zeilen, 0);
    const mTotal = /(\d+)\s*Einträge/.exec(b.lohn_ganz.angezeigt_zeile || b.lohn_ganz.gesamt_zeile || "");
    const total = mTotal ? Number(mTotal[1]) : null;
    const amPlafond = b.lohn_jahre.filter((x) => x.am_plafond).map((x) => x.jahr);
    const alleZiele = [...new Set(b.lohn_jahre.flatMap((x) => x.ziel_aktionen))];
    b.deckung = {
      summe_der_fenster: somme, angekuendigtes_total: total,
      fenster_am_plafond: amPlafond,
      vollstaendig: total != null && somme === total && amPlafond.length === 0,
      ziel_aktionen_gefunden: alleZiele,
      ziel_aktionen_fehlend: ZIEL_AKTIONEN.filter((a) => !alleZiele.includes(a)),
      urteil: null,
    };
    b.deckung.urteil = b.deckung.vollstaendig
      ? `COUVERTURE ENTIÈRE : ${somme} = ${total}, aucune fenêtre au plafond. L'ABSENCE des codes manquants est DÉMONTRÉE pour le domaine lohn.`
      : `COUVERTURE INCOMPLÈTE : somme ${somme}, total annoncé ${total}${amPlafond.length ? `, fenêtres au plafond : ${amPlafond.join(", ")}` : ""}. Aucune absence n'est démontrée.`;
    console.log(`  → ${b.deckung.urteil}`);

    b.refus = await refusGelesen(page);
    b.morceau.fenster_ende = await page.evaluate(morceauImFenster);

    const parPfad = new Map();
    for (const a of abg.filter((x) => x.blockiert)) {
      const k = `${a.methode} ${a.host}${a.pfad}`; parPfad.set(k, (parPfad.get(k) || 0) + 1);
    }
    b.abgewiesen = [...parPfad.entries()].map(([k, n]) => ({ anfrage: k, mal: n })).sort((x, y) => y.mal - x.mal);
    b.schreibversuche_arretees = b.abgewiesen.reduce((s, x) => s + x.mal, 0);
  } catch (e) {
    b.fehler.push(String(e.message || e).slice(0, 300));
    console.error(`QM-BLOC7 : ${e.message || e}`);
  } finally {
    await context.close().catch(() => {});
    await browser.close().catch(() => {});
  }

  b.morceau.rand_ende = await morceauVomRand(basis);
  b.morceau = garde(b.morceau);
  b.gesten_gescheitert = b.gesten.filter((g) => !g.ok).length;
  console.log(`  morceau au bord, FIN : ${b.morceau.rand_ende.morceau || "illisible"}`);
  console.log(`  ${b.morceau.verdict} · gestes ratés : ${b.gesten_gescheitert}`);

  const datei = join(sortie, "RELEVE-BLOC7-LOHN.json");
  writeFileSync(datei, JSON.stringify(b, null, 2) + "\n");
  console.log(`relevé écrit : ${datei}`);
  process.exit(b.fehler.length || b.morceau.gemischt || b.gesten_gescheitert ? 1 : 0);
}
