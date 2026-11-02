// ============================================================
//  SIM5 · LOT QM TRAIN 3 — BLOC 8 : LA COUVERTURE ENTIÈRE DU DOMAINE
//  « lohn », ET LES DEUX DÉFAUTS DE MESURE DES BLOCS 6 ET 7 RÉPARÉS.
//
//  CE QUE LES BLOCS PRÉCÉDENTS ONT LAISSÉ. Le domaine `lohn` porte 169
//  entrées, toutes en 2026 (2024 et 2025 : zéro). La fenêtre « année 2026 »
//  touche encore le plafond de 150, donc 19 entrées restent sous la coupe,
//  et tant qu'elles y sont, « `azk_korrektur_gesetzt` n'existe pas » est
//  indémontrable. On découpe donc 2026 en MOIS, et la couverture se PROUVE
//  au lieu de se supposer : la somme des douze fenêtres doit retomber sur
//  169, et aucune fenêtre ne doit toucher 150. Si l'un des deux manque, le
//  bloc ne conclut rien — c'est écrit dans le relevé, pas dans ma tête.
//
//  DÉFAUT DE MESURE n°1, RÉPARÉ : LE TEMPS DE POSE. Le bloc 7 a montré que
//  lire 2,6 s après un changement de filtre attrape la liste avant qu'elle
//  ait fini de se remplacer — d'où les 151, 161, 222 lignes « au-dessus du
//  plafond » du bloc 6, qui étaient de moi et non de l'app. Ici chaque vue
//  est lue DEUX FOIS, à 3 s puis à 9 s, et seule la seconde compte ; si les
//  deux diffèrent, la vue est marquée instable et ne nourrit pas la preuve
//  de couverture.
//
//  DÉFAUT DE MESURE n°2, RÉPARÉ : LA SIGNATURE. Le bloc 7 croyait compter
//  des doublons avec `action | heure | longueur du texte` — trois champs
//  que soixante-dix lignes légitimes d'un même mouvement de masse partagent
//  sans être des doublons. Ici la signature est une EMPREINTE du texte
//  entier de la ligne (hachage 32 bits calculé DANS la page). Elle ne sort
//  jamais la ligne : on garde le nombre, jamais le texte — l'écran nomme
//  huit personnes réelles (CONSIGNES-SIM5 §7).
//
//  LECTURES SEULES. Aucune capture de `/verlauf`, aucun nom, aucun export.
//  Garde réseau en filet, garde de bloc aux quatre coins, aucun `catch`
//  muet sur un geste qui porte le bloc.
//
//  Usage : node scripts/sim5/qm-train3-bloc8-couverture.mjs [--url …] [--bereich lohn]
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

/** Le relevé d'une vue. La signature est une EMPREINTE du texte entier :
 *  elle distingue deux lignes réellement différentes, et elle ne sort
 *  jamais le texte — un hachage n'est pas un nom. */
function sichtInDerSeite() {
  const txt = (s) => String((s && s.textContent) || "").replace(/\s+/g, " ").trim();
  const hash = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return h; };
  const zeilen = Array.from(document.querySelectorAll("[data-anker='verlauf-zeile']"));
  const pro = {}; const sig = [];
  for (const z of zeilen) {
    const a = z.getAttribute("data-wert") || "(ohne)";
    if (!pro[a]) pro[a] = { zeilen: 0, mit_grund: 0 };
    pro[a].zeilen += 1;
    if (z.querySelector(".vlf-grund")) pro[a].mit_grund += 1;
    sig.push(hash(a + "|" + txt(z)));
  }
  const alleDivs = Array.from(document.querySelectorAll("div")).map(txt);
  return {
    zeilen: zeilen.length,
    signaturen_einzig: new Set(sig).size,
    doppelte: zeilen.length - new Set(sig).size,
    koerper_anzahl: document.querySelectorAll("[data-anker='verlauf.koerper']").length,
    angezeigt_zeile: alleDivs.find((t) => /\bEinträge\b/.test(t) && /angezeigt/.test(t) && t.length < 120) || null,
    gesamt_zeile: alleDivs.find((t) => /\bEinträge\b/.test(t) && t.length < 60) || null,
    pro_aktion: pro,
  };
}

async function wahlSetzen(page, anker, wert, warten) {
  const knopf = await page.$(`button[data-anker='${anker}']`);
  if (!knopf) throw new Error(`bouton [data-anker='${anker}'] introuvable`);
  await knopf.click(); await warten(900);
  const opt = await page.$(`[data-anker='${anker}.blatt'] button[role='option'][data-wert='${wert}']`);
  if (!opt) throw new Error(`option « ${wert} » absente de [data-anker='${anker}.blatt']`);
  await opt.click(); await warten(2000);
}

/** Lire DEUX FOIS, et ne garder que la seconde — avec le témoin de stabilité. */
async function zweimalLesen(page, warten) {
  await warten(3000);
  const frueh = await page.evaluate(sichtInDerSeite);
  await warten(6000);
  const spaet = await page.evaluate(sichtInDerSeite);
  return { ...spaet, frueh_zeilen: frueh.zeilen, stabil: frueh.zeilen === spaet.zeilen };
}

const zahlAus = (s) => { const m = /(\d+)\s*Einträge/.exec(s || ""); return m ? Number(m[1]) : null; };

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const args = process.argv.slice(2);
  const arg = (n, d = null) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d; };
  const warten = (ms) => new Promise((r) => setTimeout(r, ms));
  const geduldMs = Number(arg("--sekunden", "150")) * 1000;
  const BEREICH = arg("--bereich", "lohn");
  const JAHR = arg("--jahr", "2026");

  const basis = basisPruefen(arg("--url", STAGING));
  const gefahr = journalGefahr();
  if (gefahr) { console.error(`QM-BLOC8 : ${gefahr}`); process.exit(2); }
  const coffre = kampagneCoffreVorhanden();
  if (!coffre.da) { console.error(`QM-BLOC8 : ${coffre.grund}`); process.exit(2); }
  const sortie = arg("--sortie", join(process.cwd(), "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/LOT-QM-TRAIN3"));
  mkdirSync(sortie, { recursive: true });

  const b = { lot: "lot-mesures-qm-train3", bloc: 8, titel: `la couverture entière du domaine « ${BEREICH} »`,
    erzeugtAm: new Date().toISOString(), basis, konto: KURZ, bereich: BEREICH, jahr: JAHR, plafond_anzeige: PLAFOND,
    morceau: { rand_anfang: null, rand_ende: null, fenster_anfang: null, fenster_ende: null },
    gesten: [], ganz: null, monate: [], deckung: null, anmeldung: null, abgewiesen: [], fehler: [] };
  const geste = (was, ok, grund = null) => { b.gesten.push({ was, ok, grund }); if (!ok) console.log(`  ✗ ${was} : ${grund}`); };

  b.morceau.rand_anfang = await morceauVomRand(basis);
  console.log(`QM-BLOC8 · ${basis} · ${KURZ} · domaine « ${BEREICH} », année ${JAHR}`);
  console.log(`  morceau au bord, DÉBUT : ${b.morceau.rand_anfang.morceau || "illisible"}`);

  const { chromium } = await import("playwright");
  const chromePfad = resoudreCheminChromium();
  const browser = await chromium.launch({ headless: true, ...(chromePfad ? { executablePath: chromePfad } : {}) });
  const context = await browser.newContext({ locale: "de-DE", timezoneId: "Europe/Berlin", viewport: { width: 1440, height: 900 } });
  try {
    const abg = [];
    if (!await gardeSetzen(context, (n) => abg.push(n), { basis, lesenOffen: true, geste: () => ({ id: "qm-bloc8" }) })) {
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

    await wahlSetzen(page, A_BEREICH, BEREICH, warten);
    geste(`choisir le domaine « ${BEREICH} »`, true);
    b.ganz = await zweimalLesen(page, warten);
    b.ganz.total_angekuendigt = zahlAus(b.ganz.angezeigt_zeile || b.ganz.gesamt_zeile);
    console.log(`  ${BEREICH}, sans découpe : ${b.ganz.zeilen} lignes rendues · total annoncé ${b.ganz.total_angekuendigt} · ${b.ganz.stabil ? "stable" : `INSTABLE (${b.ganz.frueh_zeilen} → ${b.ganz.zeilen})`}`);

    await wahlSetzen(page, A_ZEIT, "monat", warten);
    geste("choisir la période « monat »", true);
    for (let m = 1; m <= 12; m++) {
      const monat = `${JAHR}-${String(m).padStart(2, "0")}`;
      const feld = await page.$(".vlf-wann input[type='month']");
      if (!feld) { geste(`poser le mois ${monat}`, false, "champ de mois absent"); continue; }
      await feld.fill(monat);
      const s = await zweimalLesen(page, warten);
      const ziele = ZIEL_AKTIONEN.filter((a) => s.pro_aktion[a]);
      b.monate.push({ monat, zeilen: s.zeilen, frueh_zeilen: s.frueh_zeilen, stabil: s.stabil,
        am_plafond: s.zeilen >= PLAFOND, doppelte: s.doppelte, signaturen_einzig: s.signaturen_einzig,
        ziel_aktionen: ziele, pro_aktion: s.pro_aktion,
        total_angekuendigt: zahlAus(s.angezeigt_zeile || s.gesamt_zeile) });
      geste(`poser le mois ${monat}`, true);
      console.log(`  ${monat} : ${s.zeilen} lignes${s.stabil ? "" : ` ⚠ INSTABLE (${s.frueh_zeilen}→${s.zeilen})`}${s.zeilen >= PLAFOND ? " ⚠ AU PLAFOND" : ""}${s.doppelte ? ` ⚠ ${s.doppelte} doublon(s)` : ""}${ziele.length ? ` — CIBLES ${ziele.map((a) => `${a} (${s.pro_aktion[a].zeilen}, ${s.pro_aktion[a].mit_grund} avec 💬)`).join(" · ")}` : ""}`);
    }

    // ---- LA PREUVE DE COUVERTURE.
    const somme = b.monate.reduce((s, x) => s + x.zeilen, 0);
    const total = b.ganz.total_angekuendigt;
    const plafond = b.monate.filter((x) => x.am_plafond).map((x) => x.monat);
    const instabil = b.monate.filter((x) => !x.stabil).map((x) => x.monat);
    const doppelt = b.monate.filter((x) => x.doppelte > 0).map((x) => ({ monat: x.monat, doppelte: x.doppelte }));
    const gefunden = [...new Set(b.monate.flatMap((x) => x.ziel_aktionen))];
    b.deckung = {
      summe_der_fenster: somme, angekuendigtes_total: total,
      fenster_am_plafond: plafond, fenster_instabil: instabil, fenster_mit_doppelten: doppelt,
      vollstaendig: total != null && somme === total && plafond.length === 0 && instabil.length === 0,
      ziel_aktionen_gefunden: gefunden,
      ziel_aktionen_fehlend: ZIEL_AKTIONEN.filter((a) => !gefunden.includes(a)),
      urteil: null,
    };
    b.deckung.urteil = b.deckung.vollstaendig
      ? `COUVERTURE ENTIÈRE : ${somme} = ${total}, aucune fenêtre au plafond, aucune instable. L'ABSENCE de ${b.deckung.ziel_aktionen_fehlend.join(", ") || "(rien)"} est DÉMONTRÉE pour le domaine ${BEREICH} en ${JAHR}.`
      : `COUVERTURE INCOMPLÈTE : somme ${somme}, total annoncé ${total}${plafond.length ? `, au plafond : ${plafond.join(", ")}` : ""}${instabil.length ? `, instables : ${instabil.join(", ")}` : ""}. AUCUNE absence n'est démontrée.`;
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
    console.error(`QM-BLOC8 : ${e.message || e}`);
  } finally {
    await context.close().catch(() => {});
    await browser.close().catch(() => {});
  }

  b.morceau.rand_ende = await morceauVomRand(basis);
  b.morceau = garde(b.morceau);
  b.gesten_gescheitert = b.gesten.filter((g) => !g.ok).length;
  console.log(`  morceau au bord, FIN : ${b.morceau.rand_ende.morceau || "illisible"}`);
  console.log(`  ${b.morceau.verdict} · gestes ratés : ${b.gesten_gescheitert}`);

  const datei = join(sortie, "RELEVE-BLOC8-COUVERTURE.json");
  writeFileSync(datei, JSON.stringify(b, null, 2) + "\n");
  console.log(`relevé écrit : ${datei}`);
  process.exit(b.fehler.length || b.morceau.gemischt || b.gesten_gescheitert ? 1 : 0);
}
