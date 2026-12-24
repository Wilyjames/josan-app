// K7 · S3 (24.12) — « du texte écrit par une personne, montré à une autre » : dans le monde INVENTÉ, chaque nom, chantier et
// texte libre porte une balise inerte (<i data-k7>). On ouvre les écrans et la ville : une balise devenue ÉLÉMENT = un écran
// qui prend du texte pour du HTML.   BANK_TMP=<dossier> node scripts/k7-s3/gift.mjs <cles.tsv> <drole> <largeur> [vues,…]
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const [karte, drole = "chefin", breite = "1440", nur] = process.argv.slice(2);
const GIFT = `'"><i data-k7=1>`, IN_JSON = JSON.stringify(GIFT).slice(1, -1);
const FELD = /^(name|text|titel|title|notiz|notizen|grund|kommentar|beschreibung|kunde|a|ap|tp|fname|dateiname|bezeichnung|ort|betreff|nachricht|frage|antwort|anmerkung|hinweis|bemerkung|adresse|strasse|wer|label|wert|zweck|info|maName|akteur)$/;
async function vergiften(db) {
  const q = async (s, p) => (await db.query(s, p)).rows;
  const ziele = new Set();
  const sammeln = (v, k) => { if (Array.isArray(v)) v.forEach((x) => sammeln(x, k)); else if (v && typeof v === "object") for (const [kk, x] of Object.entries(v)) sammeln(x, kk);
    else if (typeof v === "string" && FELD.test(k || "") && v.length >= 4 && v.length <= 200 && /\p{L}{3}/u.test(v) && /[\sA-ZÄÖÜ]/.test(v) && !/^[\w.+-]+@|^https?:|^data:|^[a-z0-9_:.-]+$/.test(v)) ziele.add(v); };
  const zeilen = await q("select key, value from public.app_state where value is not null");
  const lesen = zeilen.map((r) => { try { return [r.key, JSON.parse(r.value)]; } catch { return [r.key, null]; } });
  for (const [, j] of lesen) if (j) sammeln(j);
  const liste = [...ziele].sort((a, b) => b.length - a.length);
  // chaque cible seulement comme chaîne JSON ENTIÈRE ou élément d'un texte : les mêmes partout, les liens par nom tiennent
  const karteZ = new Map(liste.map((z) => [z, z + GIFT]));
  const um = (v) => Array.isArray(v) ? v.map(um) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [karteZ.get(k) || k, um(x)])) : typeof v === "string" ? karteZ.get(v) || v : v;
  await db.exec("set session_replication_role = replica");
  let n = 0;
  for (const [key, j] of lesen) if (j && !/^(app:config|state:conf)/.test(key)) { await db.query("update public.app_state set value=$1 where key=$2", [JSON.stringify(um(j)), key]); n++; }
  const cols = await q(`select c.table_name t, c.column_name c, c.data_type d from information_schema.columns c join information_schema.tables t using (table_schema, table_name)
    where c.table_schema='public' and t.table_type='BASE TABLE' and c.data_type in ('text','jsonb','character varying') and c.table_name not in ('app_state','app_config','role_permissions','rechte_katalog','profiles_x')
    and c.is_generated='NEVER' and c.column_name not in ('id','key','email','role','drole','rolle','status','typ','art','quelle','modul','domaene','aktion')`);
  let sp = 0;
  for (const { t, c, d } of cols) {
    let rows; try { rows = await q(`select tableoid::int o, ctid::text z, "${c}" v from public."${t}" where "${c}" is not null limit 2000`); } catch { continue; }
    for (const r of rows) { const neu = um(r.v); if (JSON.stringify(neu) === JSON.stringify(r.v)) continue;
      try { await db.query(`update public."${t}" set "${c}"=$1 where tableoid=$2 and ctid=$3::tid`, [d === "jsonb" ? JSON.stringify(neu) : neu, r.o, r.z]); sp++; } catch { /* contrainte : la valeur reste */ } }
  }
  await db.exec("set session_replication_role = origin");
  console.log("vergiftet:", liste.length, "textes,", n, "magasins,", sp, "cellules");
}
const bank = await bankStarten({ karte, weltFertig: process.env.KEIN_GIFT ? null : vergiften, dist: process.env.BANK_TMP + "/dist", bauen: true });
const s = await bank.sitzung({ drole, breite: Number(breite), planspiel: false }); const p = s.page;
const befunde = new Map(); let sichtbar = 0;
async function schauen(wo) {
  for (const f of p.frames()) { const r = await f.evaluate(() => ({ el: [...document.querySelectorAll("[data-k7]")].slice(0, 6).map((e) => { const v = e.parentElement; return v.tagName.toLowerCase() + "." + String(v.getAttribute("class") || "").split(" ")[0] + " « " + v.textContent.replace(/\s+/g, " ").slice(0, 50) + " »"; }), txt: (document.body && document.body.innerText.split("<i data-k7").length - 1) || 0 })).catch(() => null);
    if (!r) continue; sichtbar += r.txt; if (r.el.length) befunde.set(wo, (befunde.get(wo) || []).concat(r.el).slice(0, 6)); }
}
const vues = nur ? nur.split(",") : (drole === "mitarbeiter" ? "heute plan zeiten antraege chat konto material fahrzeug unterkunft dokumente lohn mein_zwilling msgs todos meldungen" : "datencenter dokumentation abweichungen unterkunft fahrgemeinschaft cockpit koord todosall ziele ueberwachung monat finanzen rentab plan quartal bilanz postfach fuel material matverfolgung ln wa unbest durchfuehrung msgs antr abwesenheiten verlauf projekte stamm notation todos showroom assistent lage mein_zwilling zentrale chat fuhrpark").split(" ");
if (process.env.BILD) { await s.ruhig(15000, 1500); await p.screenshot({ path: process.env.BILD }); console.log("ecran:", (await p.evaluate(() => document.body.innerText)).replace(/\s+/g, " ").slice(0, 700)); }
for (const v of vues) { try { await s.geh("/" + v); await s.ruhig(8000, 700); const vorher = sichtbar; await schauen(v); console.log("vue", v, "textes porteurs visibles", sichtbar - vorher, befunde.has(v) ? "BALISE" : ""); } catch (e) { console.log("vue", v, "FEHLER", e.message.slice(0, 80)); } }
if (drole === "mitarbeiter") for (const tab of ["Plan", "Stunden", "Team", "Tank", "Material", "Heute"]) { try { await p.getByText(tab, { exact: true }).filter({ visible: true }).last().click({ timeout: 5000 }); await s.ruhig(8000, 700); const vorher = sichtbar; await schauen("ma " + tab); console.log("onglet", tab, "textes porteurs visibles", sichtbar - vorher);
  for (const w of ["Vorherige Woche"]) if (tab === "Plan") for (let i = 0; i < 2; i++) { await p.getByText(w).first().click({ timeout: 3000 }).catch(() => {}); await p.waitForTimeout(1500); await schauen("ma semaine -" + (i + 1)); console.log("semaine", i + 1, "textes porteurs", sichtbar - vorher); } } catch (e) { console.log("onglet", tab, "FEHLER", e.message.slice(0, 60)); } }
// la ville
if (drole !== "mitarbeiter") try {
  await s.geh("/mein_zwilling"); await s.ruhig(10000, 1000);
  await p.locator('[data-anker="zentrale.zwilling.mein_zwilling.stadt"]').or(p.getByText("Digitaler Zwilling", { exact: true })).filter({ visible: true }).first().click({ timeout: 15000 });
  await p.waitForSelector("iframe", { timeout: 40000 }); await p.waitForTimeout(Number(process.env.WARTEN || 20000)); await schauen("ville"); if (process.env.STADTBILD) await p.screenshot({ path: process.env.STADTBILD });
  let ges = 0;
  for (const f of p.frames()) {
    const ids = await f.evaluate(() => [...new Set([...document.querySelectorAll("[data-o],[data-do]")].map((e) => e.hasAttribute("data-o") ? "o|" + e.getAttribute("data-o") : "do|" + e.getAttribute("data-do")))]).catch(() => []);
    console.log("cadre", f.url().replace(/^https?:\/\/[^/]+/, ""), "lieux et boutons", ids.length, "textes", await f.evaluate(() => document.body.innerText.length).catch(() => -1));
    for (const id of ids.filter((x) => !/schliess|zurueck|zurück|beenden|abmelden|modul:|hell|dunkel|sprache|^do\|app/i.test(x)).slice(0, 110)) { const [a, v] = [id.slice(0, id.indexOf("|")), id.slice(id.indexOf("|") + 1)];
      try { await f.evaluate(([a, v]) => { const e = document.querySelector(`[data-${a}="${CSS.escape(v)}"]`); if (e) e.dispatchEvent(new MouseEvent("click", { bubbles: true })); }, [a, v]); await p.waitForTimeout(600); await schauen("ville " + v); ges++; } catch (e) { console.log("ville-x", v, e.message.split("\n")[0].slice(0, 90)); break; } }
  }
  console.log("ville: ouverts", ges, "textes porteurs vus", sichtbar);
} catch (e) { console.log("ville FEHLER", e.message.slice(0, 200)); }
console.log("ERGEBNIS", drole, breite, "écrans avec balise devenue élément:", befunde.size);
for (const [wo, l] of befunde) console.log("@@", wo, JSON.stringify(l).slice(0, 500));
console.log("konsole", s.konsole.filter((x) => !/Failed to load/.test(x)).slice(0, 8).join(" | ").slice(0, 1500));
await bank.zu(); process.exit(0);
