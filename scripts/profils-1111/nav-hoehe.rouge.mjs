#!/usr/bin/env node
// =============================================================================
// PROFILS 1111 · HOTFIX NAV (Wilfrid, 11.11 13:35Z, porté par A.hotfix-bureau sur a/hotfix-nav-1111)
// SONDE ROUGE CHROMIUM : barre de navigation latérale du bureau, tous les profils de bureau.
//
// Attendu (ordre) : Admin (master) et GF (chefin) sont pleines → INCHANGÉES (identiques à la référence prod).
// Les autres profils : les entrées occupent la hauteur — chaque entrée ≥ 44 px et ≤ ~64 px,
// pas de grand vide sous la liste (sauf si toutes les entrées sont déjà au plafond), pas de scroll.
// Mesuré à 1440×900 et 1280×720, compte de banc par rôle, build de banc, réseau coupé hors 127.0.0.1.
//
//   TZ=UTC node scripts/profils-1111/nav-hoehe.rouge.mjs [--referenz-schreiben <f>] [--referenz <f>] [--json <f>]
//   (TMPDIR/BANK_TMP court et neuf par tête : /tmp/bk-*)
// Sortie : 0 = vert ; 1 = au moins un profil rouge ; 2 = banc cassé.
// Seuils : MIN 44, MAX 66 (plafond ~64 + arrondi), VIDE_MAX 64 px sous le contenu de la nav (Tutorial/Ordnung compris).
// Scroll : rouge s'il apparaît là où la prod (référence --referenz) n'en avait pas. Référence prod 31d : docs/PROFILS-1111/mesures/nav-hoehe-referenz-prod-31d.json
// =============================================================================
import fs from "node:fs";
import { starten } from "./tl-f-harnais.mjs";
import { KONTEN } from "../r33/boot-bank/welt.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const MIN = 44, MAX = 66, VIDE_MAX = 64;
const VOLL = ["master", "chefin"];
const GROESSEN = arg("groessen") ? arg("groessen").split(",").map((g) => g.split("x").map(Number)) : [[1440, 900], [1280, 720]];
const ROLLEN = KONTEN.map((k) => k.drole).filter((d) => d !== "mitarbeiter");
let h; try { h = await starten({ dist: arg("dist") }); } catch (e) { console.error("BANK KAPUTT " + String(e.message || e)); process.exit(2); }
const messen = () => {
  // Structure mesurée sur la prod 31d : aside.side (hauteur de l'écran) > nav.side-nav > div.side-grp > div.side-grp-items > button
  // (1 bouton visible = 1 entrée ; les sous-boutons sont repliés), puis « Tutorial » et « Nach Nutzung ordnen » en bas de la nav.
  const nav = document.querySelector("nav.side-nav"); if (!nav) return null;
  const side = nav.closest("aside, .side") || nav.parentElement;
  const vh = window.innerHeight;
  const sichtbar = (el) => { const r = el.getBoundingClientRect(); return r.height > 0 && r.width > 0 && getComputedStyle(el).visibility !== "hidden"; };
  const items = [...nav.querySelectorAll(".side-grp")].map((g) => [...g.querySelectorAll(".side-grp-items > button")].find(sichtbar)).filter(Boolean);
  const hs = items.map((el) => Math.round(el.getBoundingClientRect().height));
  const sr = side.getBoundingClientRect();
  // vide = de la fin du contenu de la nav (entrées + Tutorial + Ordnung) jusqu'au prochain élément visible de la barre (pied) ou au bas de l'écran
  const navUnten = Math.max(...[...nav.querySelectorAll("*")].filter(sichtbar).map((el) => el.getBoundingClientRect().bottom));
  const darunter = [...side.querySelectorAll("*")].filter((el) => !nav.contains(el) && sichtbar(el)).map((el) => el.getBoundingClientRect().top).filter((t) => t >= navUnten - 1);
  const grenze = Math.min(sr.bottom, vh, ...darunter);
  const inhaltUnten = navUnten + (Math.min(sr.bottom, vh) - grenze);
  const letzteUnten = items.length ? Math.max(...items.map((el) => el.getBoundingClientRect().bottom)) : sr.top;
  const scroll = [side, nav].some((e) => e.scrollHeight > e.clientHeight + 1 && /(auto|scroll)/.test(getComputedStyle(e).overflowY)) || letzteUnten > vh + 1;
  return { n: items.length, hoehen: hs, min: Math.min(...hs), max: Math.max(...hs),
    vide_unter_liste: Math.round(Math.min(sr.bottom, vh) - inhaltUnten), scroll, liste_bis: Math.round(letzteUnten), vh,
    texte: items.map((el) => (el.innerText || "").trim().split("\n")[0].slice(0, 30)) };
};
const aus = {}; let rot = 0;
const ref = arg("referenz") && fs.existsSync(arg("referenz")) ? JSON.parse(fs.readFileSync(arg("referenz"), "utf8")) : null;
const refNeu = {};
try {
  for (const drole of ROLLEN) for (const [b, hh] of GROESSEN) {
    const key = `${drole}@${b}x${hh}`; let s;
    try { s = await h.sitzung({ breite: b, hoehe: hh, drole }); }
    catch (e) { aus[key] = { kaputt: String(e.message || e).slice(0, 160) }; continue; }
    const m = await s.page.evaluate(messen); await s.zu();
    if (!m) { aus[key] = { kaputt: "keine nav.side-nav" }; continue; }
    const gruende = [];
    refNeu[key] = { n: m.n, hoehen: m.hoehen, scroll: m.scroll };
    if (VOLL.includes(drole)) {
      if (ref && ref[key] && JSON.stringify(ref[key]) !== JSON.stringify(refNeu[key])) gruende.push("Admin/GF verändert gegenüber Prod-Referenz");
    } else {
      if (m.min < MIN) gruende.push(`Eintrag ${m.min}px < ${MIN}`);
      if (m.max > MAX) gruende.push(`Eintrag ${m.max}px > ${MAX}`);
      if (m.vide_unter_liste > VIDE_MAX && m.min < MAX - 4) gruende.push(`${m.vide_unter_liste}px leer unter der Liste`);
      // « pas de scroll » : jugé contre la prod (référence) — un scroll que la prod n'avait pas est rouge ;
      // sans référence, le scroll est rouge seulement s'il reste de la place (vide > 0) ou si les entrées dépassent le plafond.
      if (m.scroll && (ref && ref[key] ? !ref[key].scroll : m.vide_unter_liste > 0)) gruende.push("Scroll (neu)");
    }
    aus[key] = { ...m, texte: undefined, rot: gruende };
    if (gruende.length) rot++;
    console.log(`${gruende.length ? "ROUGE" : "VERT "} ${key.padEnd(28)} n=${m.n} h=${m.min}-${m.max}px vide=${m.vide_unter_liste}px scroll=${m.scroll}${gruende.length ? " — " + gruende.join(" ; ") : ""}`);
  }
} catch (e) { console.error("BANK KAPUTT " + String(e.stack || e)); await h.schluss().catch(() => {}); process.exit(2); }
await h.schluss().catch(() => {});
if (arg("referenz-schreiben")) fs.writeFileSync(arg("referenz-schreiben"), JSON.stringify(refNeu, null, 1));
if (arg("json")) fs.writeFileSync(arg("json"), JSON.stringify(aus, null, 1));
const kaputt = Object.values(aus).filter((v) => v.kaputt).length;
console.log(JSON.stringify({ sonde: "nav-hoehe", rouges: rot, kaputt, profile: Object.keys(aus).length, referenz: !!ref }));
process.exit(kaputt && !rot ? 2 : rot ? 1 : 0);
