// ============================================================
//  C2-PLAN-ABNAHME · 23.12.2026 — LA RECETTE DU DIRECT (contrat CONTRAT-DIRECT-1223, ligne 29), monde inventé, app montée :
//  un vrai geste dans l'app, sur un autre écran, se voit dans la ville ouverte en moins de 5 s, sans recharger, sans perdre la vue.
//    KARTE=<CLES….tsv> [AN=cle1,cle2] [DIST=<build>] [BREITE=1440|390] node scripts/planspiel-direkt-abnahme-1223/direkt.mjs
//  Le temps part de l'écriture REÇUE par la base (pas du clic) et s'arrête quand le mot attendu est LISIBLE à l'écran de la ville.
//  Sort 0 si tout est vert, 1 sinon. Rapport : $BANK_TMP/direkt-abnahme.json ; images : $BANK_TMP/bilder-direkt/
// ============================================================
import fs from "node:fs"; import path from "node:path";
import { direktStarten } from "./bank-direkt.mjs"; import { weltDirekt, PERSON } from "./welt-direkt.mjs";
import { stadtOeffnen, tip, text, zeilen, blick, finden, stand, SCHMUTZ } from "./stadt.mjs";
const HAUS = "#innen, #seite", GRENZE = 5000, WARTEN = 20000, TMP = path.resolve(process.env.BANK_TMP || "/tmp/planspiel-abnahme"), BILD = path.join(TMP, "bilder-direkt"); fs.mkdirSync(BILD, { recursive: true });
const bericht = [], schlaf = (ms) => new Promise((r) => setTimeout(r, ms));
const bank = await direktStarten({ karte: process.env.KARTE, an: (process.env.AN || "").split(",").filter(Boolean), dist: process.env.DIST, bauen: !process.env.DIST, weltFertig: weltDirekt });

/** Le geste du salarié : répondre à sa prochaine Schicht ouverte (elle peut être la semaine suivante). Rend l'heure de l'écriture. */
async function antworten(ma, wort) {
  const p = ma.page, knopf = p.locator("button").filter({ hasText: wort }).first();
  for (let i = 0; i < 3 && !(await knopf.count()); i++) { await p.getByLabel("Nächste Woche").first().click().catch(() => {}); await schlaf(1200); }
  if (!(await knopf.count())) return { grund: `Knopf ${wort} fehlt beim Mitarbeiter` };
  const n = ma.schreiben.length; await knopf.scrollIntoViewIfNeeded(); await knopf.tap(); await schlaf(500);
  // une feuille peut demander la raison ou un dernier oui
  for (let i = 0; i < 4 && ma.schreiben.length === n; i++) { const blatt = p.locator('[role="dialog"], dialog[open]').last(); if (await blatt.count()) { const feld = blatt.locator("textarea, input[type=text]").first(); if (await feld.count()) await feld.fill("Termin (erfunden)").catch(() => {}); await blatt.locator("button").filter({ hasText: /Ablehnen|Absenden|Senden|Bestätigen|Ja|Termin|Weiter/ }).last().tap({ timeout: 2000 }).catch(() => {}); } await schlaf(700); }
  const w = ma.schreiben.slice(n).filter((x) => !/fehler|telemetr|nutzung|praesenz|presence/i.test(x.pfad)); return w.length ? { ab: w[0].wann, wege: [...new Set(w.map((x) => x.pfad.split("/").pop()))] } : { grund: `nichts geschrieben nach ${wort}` };
}

async function lauf(breite, hoehe) {
  const aus = [], pruef = (was, ok, mehr = "", ms = null) => { aus.push({ was, ok: ok === true, mehr: ok === true ? "" : String(mehr || ok || "").slice(0, 260), ms }); };
  const fertig = () => { bericht.push({ breite, gut: aus.filter((z) => z.ok).length, von: aus.length, liste: aus }); };
  const chef = await bank.sitzung({ drole: "chefin", breite, hoehe, planspiel: false }), ma = await bank.sitzung({ drole: "mitarbeiter", breite: 390, planspiel: false });
  const o = await stadtOeffnen(chef), f = o.f; await chef.page.screenshot({ path: path.join(BILD, `direkt-ankunft-${breite}.png`) });
  pruef(`Die neue Stadt öffnet sich in der App (${o.weg.join(" › ")})`, !!f, o.grund);
  // le geste lui-même est prouvé même sans la ville : le rouge vient alors de la ville seule
  if (!f) { for (const [n, w] of [["Zusage", /^\s*Bestätigen\s*$/], ["Absage", /Ablehnen/]]) { const g = await antworten(ma, w); pruef(`Geste „${n}“ in der App schreibt`, !g.grund, g.grund); }
    for (const w of ["Zusage in der App → Stadt in unter 5 s", "Absage in der App → Stadt in unter 5 s", "Die Sicht bleibt, wo sie war", "Stand mit Sekunden, jünger als die Änderung", "Während einer Probe ändert sich nichts unter der Hand", "Eine Quelle fällt aus: „nicht gelesen“ steht da"]) pruef(w, false, "keine Stadt"); await chef.zu(); await ma.zu(); return fertig(); }
  const marke = await f.evaluate(() => (window.__abnahme = Math.random()));   // disparaît si la page est rechargée
  pruef("Der erste direkte Stand kommt", await (async () => { const bis = Date.now() + 90000; while (Date.now() < bis) { if (await stand(f)) return true; await schlaf(300); } return "kein „Stand HH:MM:SS“ nach 90 s"; })());
  pruef("Die Stadt hört auf Änderungen (Abonnements)", bank.abonniert(chef).filter((t) => t !== "role_permissions").length > 0, "keine Tabelle abonniert");

  /** Ouvre la personne, joue le geste, attend le mot. */
  const messen = async (name, wort, erwartet) => {
    const r = await finden(f, PERSON.name); if (r !== true) return pruef(name, false, `${PERSON.name} in der Stadt nicht gefunden: ${r}`);
    const vor = await blick(f), da = new Map(); for (const z of zeilen(await text(f, HAUS))) da.set(z, (da.get(z) || 0) + 1);
    const daten = () => f.evaluate((n) => JSON.stringify((window.MA || []).filter((x) => x.n === n)), PERSON.name).catch(() => ""), d0 = await daten();   // à part : quand la donnée arrive, quand le mot se lit
    const g = await antworten(ma, wort); if (g.grund) return pruef(name, false, g.grund);
    let ms = null, neu = [], dMs = null; while (Date.now() - g.ab < WARTEN && ms == null) { const jetzt = new Map(); for (const z of zeilen(await text(f, HAUS))) jetzt.set(z, (jetzt.get(z) || 0) + 1); neu = [...jetzt].filter(([z, n]) => n > (da.get(z) || 0) && erwartet.test(z)).map(([z]) => z); if (dMs == null && (await daten()) !== d0) dMs = Date.now() - g.ab; if (neu.length) ms = Date.now() - g.ab; else await schlaf(100); }
    await chef.page.screenshot({ path: path.join(BILD, `direkt-${name.split(" ")[0].toLowerCase()}-${breite}.png`) });
    pruef(name, ms != null && ms < GRENZE, ms == null ? `nach ${WARTEN / 1000} s nichts zu lesen (Daten der Seite ${dMs == null ? "unverändert" : "neu nach " + dMs + " ms"} ; geschrieben: ${g.wege.join(", ")} ; gemeldet: ${[...new Set(bank.post.filter((x) => x.wann >= g.ab && x.an === "chefin").map((x) => x.tabelle))].join(", ") || "keine Tabelle"})` : `erst nach ${ms} ms`, ms);
    const st = await stand(f); pruef(`${name}: „Stand“ mit Sekunden, jünger als die Änderung`, st != null && st + 999 >= g.ab, st == null ? "kein Stand" : `${Math.round((g.ab - st) / 1000)} s älter`);
    const nach = await blick(f), anders = Object.keys(vor).filter((k) => JSON.stringify(vor[k]) !== JSON.stringify(nach[k])); pruef(`${name}: die Sicht bleibt, wo sie war`, !anders.length && (await f.evaluate(() => window.__abnahme).catch(() => null)) === marke, anders.length ? "geändert: " + anders.join(", ") : "die Seite wurde neu geladen");
  };
  await messen("Zusage in der App → Stadt in unter 5 s", /^\s*Bestätigen\s*$/, /bestätigt|zugesagt|zusage/i);
  await messen("Absage in der App → Stadt in unter 5 s", /Ablehnen/, /abgelehnt|abgesagt|absage/i);

  // pendant une Probe : rien ne bouge sous la main, la page dit que du neuf attend
  await chef.page.keyboard.press("Escape"); await tip(f, /^Simulation$/i, { in: "nav" }); await schlaf(2500); await f.waitForFunction(() => !window.R || window.R.laeuft === 0, null, { timeout: 60000 }).catch(() => {});
  const probe = await text(f, "#seite"), g = await antworten(ma, /Bestätigen|Ablehnen|Doch zusagen|Ändern/);
  if (g.grund) pruef("Während einer Probe ändert sich nichts unter der Hand", false, g.grund); else { let sagt = false; while (Date.now() - g.ab < GRENZE && !sagt) { sagt = /neue daten/i.test(await text(f, "body")); await schlaf(150); } pruef("Während einer Probe ändert sich nichts unter der Hand", (await text(f, "#seite")).replace(/neue daten[^\n]*/gi, "").trim() === probe.trim(), "die Tafel der Probe hat sich geändert"); pruef("Während einer Probe: „Neue Daten sind da“ in unter 5 s", sagt, "steht nirgends"); }
  await tip(f, /^Jetzt$/i, { in: "nav" });

  // une lecture tombe en panne : la page le dit, avec l'heure de la dernière lecture ; puis elle se remet
  chef.stoerung = (pfad, m) => m === "GET" || /\/rpc\//.test(pfad); const h = await antworten(ma, /Bestätigen|Ablehnen|Doch zusagen|Ändern/); await schlaf(h.grund ? 0 : 9000); const t = await text(f, "body");
  pruef("Eine Lesung fällt aus: die Stadt sagt es, mit der Uhrzeit des letzten Standes", h.grund ? h.grund : /nicht gelesen|unterbrochen|nicht verbunden|keine verbindung/i.test(t) && /\d{1,2}:\d\d/.test(t), "kein Hinweis"); await chef.page.screenshot({ path: path.join(BILD, `direkt-stoerung-${breite}.png`) }); chef.stoerung = null;
  const dreck = zeilen(await text(f)).filter((z) => SCHMUTZ.test(z)); pruef("Kein leeres Wort auf dem Bildschirm", !dreck.length, dreck.slice(0, 3).join(" | "));
  const seiten = chef.konsole.filter((x) => /pageerror/.test(x)); pruef("Kein Fehler der Seite", !seiten.length, seiten.slice(0, 2).join(" | "));
  pruef("Die Stadt hat nichts geschrieben", !chef.schreiben.some((x) => /schicht|plan_woche|antrag|bestaetig/i.test(x.pfad)), chef.schreiben.map((x) => x.pfad.split("/").pop()).join(", "));
  await chef.zu(); await ma.zu(); fertig();
}
for (const [b, h] of [[1440, 900], [390, 844]].filter(([b]) => !process.env.BREITE || +process.env.BREITE === b)) await lauf(b, h).catch((e) => bericht.push({ breite: b, gut: 0, von: 1, liste: [{ was: "Lauf", ok: false, mehr: String(e.message).split("\n")[0] }] }));
for (const b of bericht) { console.log(`\n${b.breite} : ${b.gut}/${b.von}`); for (const z of b.liste) console.log(`  ${z.ok ? "GRÜN" : "ROT "} ${z.was}${z.ms != null ? ` · ${z.ms} ms` : ""}${z.ok ? "" : " — " + z.mehr}`); }
fs.writeFileSync(path.join(TMP, "direkt-abnahme.json"), JSON.stringify({ am: new Date().toISOString(), bericht }, null, 1)); await bank.zu(); process.exit(bericht.every((b) => b.gut === b.von) ? 0 : 1);
