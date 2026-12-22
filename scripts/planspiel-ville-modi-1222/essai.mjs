// ============================================================
//  PLANSPIEL 1222 · K12 ville-modi — essai dans l'app montée, avec de vrais clics (base inventée, aucune requête hors 127.0.0.1).
//  Le banc est celui de C2-PLAN-ABNAHME (branche c2/plan-abnahme-1222) : le poser d'abord dans scripts/planspiel-abnahme-1222/.
//  node scripts/planspiel-ville-modi-1222/essai.mjs --karte <CLES-PROD….tsv> [--breiten 1440,390] [--profil chefin] [--bilder <dir>] [--ohne]
//  --ohne : clé AUS, contrôle que rien du paquet n'est là. Sort en 1 si un point est rouge.
// ============================================================
import path from "node:path";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i > 0 ? process.argv[i + 1] : d; };
const AUS = process.argv.includes("--ohne"), BILDER = arg("bilder", null), profil = arg("profil", "chefin");
const bank = await bankStarten({ karte: arg("karte"), an: AUS ? [] : ["planspiel:ville_modi_1222"] });
let rot = 0;
await Promise.all(arg("breiten", "1440,390").split(",").map(async (b) => {
  const s = await bank.sitzung({ drole: profil, breite: Number(b) }), p = s.page, Z = [], langsam = [];
  const sag = (n, ok, w = "") => { if (!ok) rot += 1; Z.push(`${ok ? "OK   " : "ROUGE"} ${b} ${n}${w ? ` — ${w}` : ""}`); };
  const da = (q) => p.locator(q).count(), text = async (q) => ((await da(q)) ? (await p.locator(q).first().innerText()).replace(/\s+/g, " ") : "");
  const klick = async (q) => { const t = Date.now(); await p.locator(q).first().click({ timeout: 20000 }); const ms = Date.now() - t; if (ms > 1500) langsam.push(`${q} ${ms} ms`); await p.waitForTimeout(600); };
  const bild = async (n) => { if (BILDER) await s.bild(path.join(BILDER, `${n}-${b}.png`)); };
  const marken = () => p.evaluate(() => [...document.querySelectorAll(".vm-haus")].length), frage = () => p.evaluate(() => window.PL_SEITE.stand().frage);
  const kopf = () => p.evaluate(() => document.querySelector(".pl").scrollIntoView({ block: "start" }));
  try {
    if (AUS) { await p.waitForTimeout(1500); sag("clé AUS : aucun bandeau, aucune feuille", !(await da(".vm-leiste, #ps1215-ville-modi, .vm-platz"))); return; }
    await p.waitForSelector(".vm-modi", { timeout: 15000 }); await kopf(); sag("bandeau : cinq modes", (await da("[data-vm-modus]")) === 5); const vorher = s.schreiben.length;
    await klick("[data-vm-modus=lage]"); await p.waitForTimeout(700); sag("Lage : phrase et maisons marquées", /Std\. noch zu klären|Kein Dienst|bestätigt/.test(await text("[data-vm-satz]")) && (await marken()) > 0, await text("[data-vm-satz]")); await bild("lage");
    await klick("[data-vm-horizont=h24]"); sag("frise : 24 Std. choisie", (await p.getAttribute("[data-vm-horizont=h24]", "aria-pressed")) === "true"); await klick("[data-vm-horizont=t7]");
    await klick("[data-vm-stufe=fragil]"); await klick("[data-vm-dienst]"); sag("décision ouverte, liste gardée", (await da("[data-vm-fall]")) === 1 && (await da("[data-vm-dienst]")) > 0, await text("[data-vm-fall] .vm-reihe")); await p.waitForTimeout(700); await bild("entscheidung");
    await klick("[data-vm-fall] button.vm-zeile"); sag("condition → fiche du bâtiment", await p.evaluate(() => !!window.PL_SEITE.stand().karte)); await p.keyboard.press("Escape"); await p.waitForTimeout(700);
    sag("retour de la fiche : la décision est encore là", (await da("[data-vm-fall]")) === 1);
    if (await da("[data-vm-ansicht]")) { await klick("[data-vm-ansicht]"); await p.waitForTimeout(1200); const ort = new URL(p.url()).pathname; sag("geste → écran existant", !/mein_zwilling/.test(ort), ort); } else { sag("aucun geste offert sans le droit d'ouvrir l'écran", true, profil); await p.evaluate(() => { const o = document.querySelector(".vm"); o.parentElement.scrollTop = 0; }); }
    await s.geh("/mein_zwilling"); if (await da('[data-geste="planspiel-reiter-planspiel"]')) await klick('[data-geste="planspiel-reiter-planspiel"]'); await p.waitForSelector("section[data-vm]", { timeout: 20000 }).catch(() => {}); await p.waitForTimeout(800);
    sag("retour : mode, filtre et décision rendus", (await da("section[data-vm=lage]")) === 1 && (await p.getAttribute("[data-vm-stufe=fragil]", "aria-pressed")) === "true" && (await da("[data-vm-fall]")) === 1); await kopf();
    await klick("[data-vm-modus=unternehmen]"); await p.waitForFunction(() => { const e = document.querySelector("[data-vm-fristen]"); return e && !/wird gelesen/.test(e.innerText); }, null, { timeout: 15000 }).catch(() => {});
    sag("Unternehmen : quatre blocs", (await da("[data-vm-dienste],[data-vm-einzelpunkte],[data-vm-fristen],[data-vm-seit]")) === 4 && !/wird gelesen/.test(await text("[data-vm-einzelpunkte]")), (await text("[data-vm-einzelpunkte]")).slice(0, 110)); await bild("unternehmen");
    await klick("[data-vm-modus=karte]"); const alle = await marken(); await klick("[data-vm-bau]"); await p.waitForTimeout(700); const linien = await p.evaluate(() => document.querySelectorAll(".bz .bz-linie").length);
    sag("Karte : une Baustelle, ses liens", alle > 1 && (await marken()) === 1 && linien > 0, `${linien} liens · ${(await text("[data-vm-anfahrt]")).slice(0, 90)}`); await bild("karte");
    await klick("[data-vm-modus=szenarien]"); sag("Szenarien : dans « Was wäre, wenn? », bandeau Simulation", (await frage()) === "wenn" && /keine Änderungen/.test(await text(".vm .vm-sim"))); await bild("szenarien");
    await klick("[data-vm-frage=krise]"); sag("le bâtiment s'ouvre, le bandeau Simulation reste", (await p.locator(".pl-innen").isVisible()) && (await p.evaluate(() => { const e = document.querySelector(".vm-simband .vm-sim"), r = e && e.getBoundingClientRect(); return !!r && r.height > 0 && r.top >= 0 && r.bottom < innerHeight && !!e.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)); }))); await bild("szenarien-innen");
    await p.keyboard.press("Escape"); await p.waitForTimeout(600); if (await p.locator(".pl-innen").count()) { await p.locator(".pl-innen button").filter({ hasText: /Stadt|Zurück/ }).first().click().catch(() => {}); await p.waitForTimeout(600); } await kopf();
    await klick("[data-vm-modus=organisation]"); sag("Organisation : profils et lieux", (await da("[data-vm-profil]")) >= 6 && (await da("[data-vm-org]")) === 6, await text("[data-vm-profil]")); await bild("organisation");
    await klick("[data-vm-modus=organisation]"); sag("mode refermé : la ville d'avant", !(await da("section[data-vm]")) && !(await marken()) && (await frage()) == null);
    await klick("[data-vm-modus=lage]"); await klick("[data-frage=laeuft]"); sag("autre question : le mode se termine", !(await da("section[data-vm]")) && (await frage()) === "laeuft");
    await klick("[data-frage=platz]"); await p.waitForFunction(() => { const e = document.querySelector(".vm[data-vm=platz]"); return e && !/wird gelesen/.test(e.innerText); }, null, { timeout: 15000 }).catch(() => {});
    const platz = await text(".vm[data-vm=platz]"), oben = await da("[data-vm-aktion]"); sag("Mein Platz : rôle, objectif, suppléance", /Deine Rolle heute: (?!nicht)/.test(platz) && !!(await text("[data-vm-ziel]")) && (await da("[data-vm-vertretung]")) === 1, platz.slice(0, 230));
    sag("Mein Platz : trois actions au plus hors alertes obligatoires, ou un zéro qui dit son périmètre", oben ? (await p.evaluate(() => [...document.querySelectorAll("[data-vm-aktion]")].filter((e) => !/Pflicht-Alarm/.test(e.innerText)).length)) <= 3 : /Keine eigene Aufgabe offen|Noch nicht vollständig geprüft/.test(platz), `${oben} actions`); await kopf(); await bild("platz");
    if (oben) { await klick("[data-vm-aktion] .vm-zeile"); await p.waitForTimeout(500); sag("action choisie : heures en jeu, chemin sur la carte", (await da("[data-vm-tun]")) === 1, (await text("[data-vm-aktion].vm-fall")).slice(0, 260)); await bild("platz-aktion");
      await klick("[data-vm-tun]"); await p.waitForTimeout(1500); const wo = new URL(p.url()), schritt = (await p.getAttribute('[data-geste="planspiel-reiter-zwilling"]', "aria-selected").catch(() => null)) === "true"; sag("le verbe ouvre l'écran existant, avec le cas (une étape : « Mein Zwilling »)", !/mein_zwilling/.test(wo.pathname) || schritt, `${wo.pathname} ${wo.searchParams.has("v2fall") ? "avec v2fall" : "sans v2fall"}`);
      await s.geh("/mein_zwilling"); if (await da('[data-geste="planspiel-reiter-planspiel"]')) await klick('[data-geste="planspiel-reiter-planspiel"]'); await p.waitForSelector("[data-vm-tun]", { timeout: 20000 }).catch(() => {}); sag("retour : « Mein Platz » et l'action rendus", (await frage()) === "platz" && (await da("[data-vm-tun]")) === 1); await kopf(); }
    await p.context().grantPermissions(["clipboard-read", "clipboard-write"]).catch(() => {});
    await klick("[data-vm-modus=lage]"); if (await da("[data-vm-stufe=fragil]")) await klick("[data-vm-stufe=fragil]"); if (await da("[data-vm-dienst]")) { await klick("[data-vm-dienst]"); const fall = await text("[data-vm-fall]");
      await klick("[data-vm-womit] summary"); sag("« Womit gerechnet? » : règle, lectures datées", /Regel:/.test(await text("[data-vm-womit]")) && /Wochenplan: gelesen/.test(await text("[data-vm-womit]")), (await text("[data-vm-womit]")).slice(150, 420));
      await klick("[data-vm-link]"); await p.waitForFunction(() => document.querySelector("[data-vm-hinweis]"), null, { timeout: 10000 }).catch(() => {}); const url = await p.evaluate(() => navigator.clipboard.readText()).catch(() => ""); sag("lien du cas copié", /Link kopiert/.test(await text("[data-vm-hinweis]")) && /v2fall=/.test(url), await text("[data-vm-hinweis]"));
      if (/v2fall=/.test(url)) { const teile = new URL(url).searchParams.get("v2fall").split("|"), alt = [...teile]; alt[2] = "0"; alt[3] = encodeURIComponent("nicht_moeglich"); const fremd = [...teile]; fremd[1] = "gibt-es-nicht";
        const oeffnen = async (t) => { if (await da("[data-vm-fall]")) await klick("[data-vm-stufe=fragil]"); await s.geh(`/mein_zwilling?v2fall=${encodeURIComponent(t.join("|"))}`); if (await da('[data-geste="planspiel-reiter-planspiel"]')) await klick('[data-geste="planspiel-reiter-planspiel"]'); await p.waitForSelector("[data-vm-hinweis]", { timeout: 20000 }).catch(() => {}); return text("[data-vm-hinweis]"); };
        const h1 = await oeffnen(teile); sag("lien ouvert : même jour, même Baustelle, même Schicht", /unverändert/.test(h1) && (await text("[data-vm-fall]")).slice(0, 60) === fall.slice(0, 60), h1);
        const h2 = await oeffnen(alt); sag("lien périmé : état actuel et résumé des changements", /aktuellen Stand/.test(h2) && /Zustand/.test(h2) && (await da("[data-vm-fall]")) === 1, h2); await kopf(); await bild("link");
        const h3 = await oeffnen(fremd); sag("cas invisible : aucun libellé", /nicht sichtbar/.test(h3) && !(await da("[data-vm-fall]")), h3); } }
    if (await da('[data-geste="zeit-zurueck"]')) { if (!(await da("section[data-vm=lage]"))) await klick("[data-vm-modus=lage]"); await klick('[data-geste="zeit-zurueck"]'); await p.waitForTimeout(800); const t = await text("section[data-vm=lage]"); sag("autre semaine : son nom, jamais la valeur d'avant", !/nächste 7 Tage/.test(t) && /KW|nicht gelesen/.test(t), t.slice(40, 190)); }
    const breit = await p.evaluate(() => [...document.querySelectorAll(".vm *")].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.right > innerWidth + 1; }).length); sag("aucun texte hors de l'écran", !breit, String(breit));
    const klein = await p.evaluate(() => [...document.querySelectorAll(".vm button,.vm-modi button")].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.height < 43.5; }).length); sag("cibles d'au moins 44 px", !klein, String(klein));
    sag("aucune erreur de page", !s.konsole.some((x) => /pageerror/.test(x)), s.konsole.filter((x) => /pageerror/.test(x)).join(" | "));
    Z.push(`     ${b} clics de plus de 1,5 s : ${langsam.join(" · ") || "aucun"}`);
    Z.push(`     ${b} requêtes non GET pendant l'essai : ${[...new Set(s.schreiben.slice(vorher).map((x) => x.pfad.split("/").pop()))].join(", ") || "aucune"}`);
  } catch (e) { sag("essai interrompu", false, String(e).slice(0, 1800)); await bild("arret"); }
  finally { console.log(Z.join("\n")); await s.zu(); }
}));
await bank.zu(); process.exit(rot ? 1 : 0);
