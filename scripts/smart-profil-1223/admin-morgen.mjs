// Z0 · 24.12.2026 — « Zugänge und Server » dans l'app montée (tout est inventé) : la ligne dans la Lage, le bloc ouvert, « Erneut senden » jusqu'à sa réponse.
//  KARTE=<cles.tsv> BANK_TMP=<dossier> [DIST=…] [LAGE=gut|schlecht|zu] node scripts/smart-profil-1223/admin-morgen.mjs <sortie> <largeur>
import fs from "node:fs";
import path from "node:path";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
import { SERVER_JOBS } from "../../src/modules/v2/ansicht/ueberwachung/register.js";
const [aus, breite = "390"] = process.argv.slice(2), B = +breite, E = process.env, LAGE = E.LAGE || "schlecht", schlecht = LAGE === "schlecht";
fs.mkdirSync(aus, { recursive: true });
const vorH = (h) => new Date(Date.now() - h * 3600000).toISOString(), gesendet = []; let listen = 0;
const konten = () => [["Ada Beispiel", 700], ["Bo Muster", 400], ["Cem Vorlage", 190], ["Dora Probe", 90], ["Emil Entwurf", 60], ["Fee Skizze", 50], ["Gero Modell", 30], ["Hanna Übung", 3]].map(([name, h], i) => ({ id: `00000000-0000-4000-8000-00000000000${i}`,
  name, email: `${name.split(" ")[0].toLowerCase()}@beispiel.invalid`, role: i % 3 ? "mitarbeiter" : "disposition", drole: null, mitarbeiter_id: null, aktiv: true, confirmed: !schlecht, created_at: vorH(h) }));
const jobs = () => [...SERVER_JOBS, "v2-ueberwachung-waechter"].map((name) => ({ name, zeitplan: name === "push-uhr" ? "* * * * *" : "17 1 * * *", aktiv: !(schlecht && name === "papierkorb-frist"), status: schlecht && name === "sicherung-taeglich" ? "failed" : "succeeded", zuletzt: vorH(schlecht && name === "push-uhr" ? 5 : 0) }));
const ja = (x, status = 200) => ({ status, body: JSON.stringify(x) });
const fremdRest = async ({ method, pfad, body }) => {
  if (method === "OPTIONS") return null;
  if (/admin-accounts/.test(pfad)) { if (LAGE === "zu") return ja({ error: "Keine Berechtigung" }, 403); const b = typeof body === "string" ? JSON.parse(body || "{}") : body || {};
    if (b.action === "reinvite") { gesendet.push(b.email); return /^bo@/.test(b.email) ? ja({ error: "Die E-Mail ging nicht raus.", grund: "mail_versand" }, 502) : ja({ ok: true, delivery: "smtp_accepted", art: "passwort_link" }); } listen += 1; return ja({ profiles: konten() }); }
  if (/rpc\/zwilling_ueberwachung_stand/.test(pfad)) return LAGE === "zu" ? ja({ code: "42501", message: "Keine Berechtigung" }, 403) : ja({ quellen: [], jobs: jobs(), stand: vorH(0) });
  if (/rpc\/server_heilung_lesen/.test(pfad)) return LAGE === "zu" ? ja({ code: "42501", message: "Keine Berechtigung" }, 403) : ja({ offen: schlecht ? HEILUNG : [], geheilt: [{ name: "ln-mail", grund: "fehlgeschlagen", seit: vorH(3), zu_am: vorH(2.9), versuche: 1 }], puls: vorH(0), stand: vorH(0) });
  return null;
};
// HEILT=1 : la clé server:selbstheilung_1224 allumée, réponses inventées
const fall = (name, versuche, mehr) => ({ name, grund: "fehlgeschlagen", seit: vorH(5), versuche, laeuft: false, naechster: vorH(-0.6), allein: true, ...mehr });
const HEILUNG = [fall("sicherung-taeglich", 4), fall("kraftstoff-lexoffice", 0, { allein: false }), fall("push-uhr", 1, { grund: "stumm" })];
const bank = await bankStarten({ karte: E.KARTE, dist: E.DIST, an: ["josan:zwilling_eins_1223", ...(E.HEILT ? ["server:selbstheilung_1224"] : [])], fremdRest }), z = { lage: LAGE, breite: B };
try {
  const s = await bank.sitzung({ drole: "master", breite: B, hoehe: B < 600 ? 780 : 900, planspiel: false, fremdRest }), p = s.page, bild = (n) => p.screenshot({ path: path.join(aus, `${LAGE}-${B}-${n}.png`) });
  z.start = new URL(p.url()).pathname; await s.geh("/lage"); await s.ruhig(20000, 1200); await p.waitForTimeout(4000);
  const block = p.locator('[data-anker="lage.admin"]'), kopf = block.locator(".lgn-block-kopf");
  z.kopf = (await kopf.innerText()).replace(/\s+/g, " "); z.oben = await kopf.evaluate((n) => ({ y: Math.round(n.getBoundingClientRect().top + scrollY), h: Math.round(n.getBoundingClientRect().height), beidir: Math.round(document.querySelector('[data-anker="lage.beidir"]').getBoundingClientRect().top + scrollY) }));
  await kopf.scrollIntoViewIfNeeded(); await bild("zu"); await kopf.click(); await s.ruhig(8000, 800); await p.waitForTimeout(600);
  z.zeilen = await block.locator(".lgn-admin-z").evaluateAll((l) => l.map((x) => x.innerText.replace(/\s*\n\s*/g, " | "))); z.quer = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  { const n = listen; await block.locator('[data-geste="admin-neu"]').click(); await p.waitForTimeout(1200); z.neuGelesen = listen - n; }
  z.hoehe = await block.evaluate((n) => Math.round(n.getBoundingClientRect().height)); await block.screenshot({ path: path.join(aus, `${LAGE}-${B}-auf.png`) });
  if (schlecht) for (const name of ["Ada Beispiel", "Bo Muster"]) {
    const li = block.locator(".lgn-admin-z", { hasText: name }); await li.locator('[data-geste="admin-erneut"]').click(); await p.waitForTimeout(500); await bild(`frage-${name[0]}`);
    await p.getByRole("button", { name: "Senden", exact: true }).click(); await p.waitForTimeout(1500); (z.antwort = z.antwort || []).push((await li.innerText()).replace(/\s*\n\s*/g, " | "));
  }
  if (schlecht) { await block.screenshot({ path: path.join(aus, `${LAGE}-${B}-danach.png`) }); await block.getByRole("button", { name: "Jetzt selbst sichern" }).click(); await p.waitForTimeout(2500); z.sichern = { ort: new URL(p.url()).pathname, knopf: await p.locator('[data-anker="master-backup-herunterladen"]').count() }; }
  z.gesendet = gesendet; z.konsole = s.konsole.slice(0, 5); await s.zu();
} catch (e) { z.fehler = String(e).slice(0, 400); }
fs.writeFileSync(path.join(aus, `${LAGE}-${B}.json`), JSON.stringify(z, null, 1)); console.log(JSON.stringify(z, null, 1));
await bank.zu(); process.exit(0);
