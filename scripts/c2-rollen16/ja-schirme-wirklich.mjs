// zwilling:ja_nur_zustaendige_1223 in der wirklichen App, erfundene Welt (PGlite, 127.0.0.1) : wer nicht zuständig ist, sieht den Satz statt der Knöpfe ; der Zuständige antwortet.
//   KARTE=<CLES-PROD.tsv> BANK_TMP=<Ordner> node scripts/c2-rollen16/ja-schirme-wirklich.mjs <Ausgabe>
import path from "node:path"; import fs from "node:fs";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs"; import { prodRechtePosen } from "./prod-rechte.mjs";
const aus = process.argv[2]; fs.mkdirSync(aus, { recursive: true }); let rot = 0, ab = "", nr = 0;
const soll = (ok, was) => { if (!ok) rot += 1; console.log((ok ? "✓ " : "✗ ") + was); }, SATZ = "Das entscheidet: Fuhrpark, Einsatzleitung, Geschäftsführung.";
const bank = await bankStarten({ karte: process.env.KARTE, an: ["planspiel:rechte_1223", "planspiel:fassung_antwort_1223", "zwilling:ja_nur_zustaendige_1223"], ohne: ["zwilling:mein_fokus_1208"] /* mit ihm zeigt « Mein Zwilling » nur die Aufträge der Projekte */, ...(process.env.DIST ? { dist: process.env.DIST } : {}), welt: prodRechtePosen });
const q = async (s, p) => (await bank.db.query(s, p)).rows;
ab = (await q("select ablauf_id a from public.zwilling_ablauf_zustaendig z where profil = 'fuhrpark' and (select count(*) from public.zwilling_ablauf_zustaendig y where y.ablauf_id = z.ablauf_id) = 1 and not public.zwilling_ja_lohn(ablauf_id, null, null) order by 1 limit 1"))[0].a;
const neu = async (status, stufe) => (await q("insert into public.zwilling_auftraege (schluessel, geste, ablauf, schritt, entwurf, stufe, status, einspruch_bis) values ($1,'probe.erfunden',$2,'1','{}',$3,$4,now()+interval '20 hours') returning id", [`erfunden:schirm:${nr += 1}`, ab, stufe, status]))[0].id;
const ids = { ja: await neu("wartet_ja", 3), frist: await neu("einspruch_frist", 4), vor: await neu("vorschlag", 2) };
for (const [drole, breite] of process.env.NUR_SEITE ? [] : [["statistiker", 1440], ["statistiker", 390], ["fuhrpark", 1440]]) {
  const s = await bank.sitzung({ drole, breite, planspiel: false }), P = s.page, darf = drole === "fuhrpark"; await s.geh("/mein_zwilling"); await s.ruhig(20000, 1200);
  const z = P.locator(`[data-auftrag="${ids.ja}"]`), da = await z.first().waitFor({ timeout: 25000 }).then(() => true, () => false); await s.bild(path.join(aus, `ja-${drole}-${breite}.jpg`));
  if (!da) { soll(false, `${drole} ${breite} : die Zeile steht da (${P.url()})`); await s.zu(); continue; }
  for (const id of Object.values(ids)) { const r = P.locator(`[data-auftrag="${id}"]`).first(), t = await r.innerText(), n = await r.locator("button").count(); soll(darf ? n > 0 && !t.includes(SATZ) : n === 0 && t.includes(SATZ), `${drole} ${breite} : ${darf ? `${n} Knöpfe` : "kein Knopf, der Satz steht da"}`); }
  await z.first().scrollIntoViewIfNeeded(); await s.bild(path.join(aus, `ja-${drole}-${breite}.jpg`));
  if (darf) { await P.locator(`[data-auftrag="${ids.frist}"] button`).first().click(); await s.ruhig(8000, 800); const st = (await q("select status from public.zwilling_auftraege where id=$1", [ids.frist]))[0].status; soll(st === "einspruch", `der Zuständige legt Einspruch ein : ${st}`); }
  const h = s.http4.filter((x) => /zwilling_auftrag/.test(x)); soll(!h.length, `${drole} ${breite} : kein abgelehnter Ruf ${h.slice(0, 2).join(" | ")}`); await s.zu();
}
await neu("wartet_ja", 3);   // die Seite des Planspiels : dieselben Felder, dieselbe Stelle am Server
for (const drole of ["chefin"]) {   // die anderen Profile sehen auf h96 noch die Stadt ; ihr Fall steht in ja-nur-zustaendige-1223.test.jsx
  const s = await bank.sitzung({ drole, breite: 1440 }), P = s.page, fr = P.locator("iframe").first();
  if (!(await fr.waitFor({ timeout: 40000 }).then(() => true, () => false))) { await s.bild(path.join(aus, `seite-${drole}.jpg`)); soll(false, `${drole} : keine Seite (${P.url()})`); await s.zu(); continue; }
  await s.ruhig(15000, 800); const f = await (await fr.elementHandle()).contentFrame();
  const r = await f.evaluate(() => new Promise((gut) => { addEventListener("message", (e) => { if (e.data && e.data.art === "antwort-stand" && e.data.ruf === "probe") gut(e.data); }); setTimeout(() => gut(null), 9000); parent.postMessage({ kanal: "josan-planspiel", v: 1, art: "antwort-lesen", ruf: "probe" }, location.origin); }));
  const g = r && r.gelesen && r.gruppen.find((x) => x.k === "wartet_ja:probe.erfunden"); soll(!!g && (drole === "chefin" ? !g.entscheidet && g.darf.length > 0 : g.entscheidet === SATZ && !g.darf.length), `Planspiel als ${drole} : ${JSON.stringify(g || r)}`); await s.zu(); }
console.log(rot ? `${rot} ROT` : "alles grün"); await bank.zu?.(); process.exit(rot ? 1 : 0);
