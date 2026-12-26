// WER= DIST= : depuis chaque page du Zwilling, pose une phrase à Wily, lit le champ, touche « Fragen », lit la réponse (sessions en parallèle)
import fs from "node:fs";
import { bankStarten } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/bank.mjs";
import { weltFaelle } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/welt-faelle.mjs";
const S = "/tmp/claude-0/s/419036702540/scratchpad", E = process.env, BES = "/home/user/josan-app/docs/plan-1217/compte3/besoins/", OUT = S + "/wily"; fs.mkdirSync(OUT, { recursive: true });
const wieProd = async (db) => { for (const f of ["concept_v2_praeferenzen_1220.sql", "concept-v2-sicht-audit-1220.sql", "concept-v2-dossier-statistik-1220.sql", "concept-v2-dossier-phasen-1220.sql", "concept-v2-dossier-mehrere-auftraege-1220.sql", "fix-v2-ja-veraltet-1220.sql", "concept-v2-pilot-passage-1220.sql"]) { try { await db.exec(fs.readFileSync(BES + f, "utf8")); } catch { /* */ } } };
const b = await bankStarten({ weltFertig: wieProd, karte: S + "/karte-prod.tsv", dist: E.DIST, bauen: false, welt: weltFaelle({}) });
const FR = (E.FRAGEN || "Was ist heute am dringendsten?;Was wartet auf mein Ja?;Was hat der Zwilling heute getan?;Welche Abläufe hängen gerade?;Bei wem liegt der nächste Schritt?;Was wartet auf mich?;Was tut der Zwilling gerade von allein?;Was soll ich bei „Schicht ohne Besetzung“ tun?").split(";");
const N = 3, aus = [];
await Promise.all(Array.from({ length: N }, async (_, k) => {
  const s = await b.sitzung({ drole: E.WER, breite: 1440, planspiel: false, skala: 1 }), p = s.page;
  for (let i = k; i < FR.length; i += N) {
    await s.geh("/mein_zwilling"); const o = { q: FR[i] };
    try {
      await p.locator('[data-anker="zn.wily"] summary').click({ timeout: 20000 }); await p.locator(".zw-wily-feld input").fill(FR[i]); await p.locator('[data-geste="zn-wily-fragen"]').click();
      const felder = async () => p.evaluate(() => [...document.querySelectorAll("textarea,input")].filter((x) => x.getBoundingClientRect().width > 0).map((x) => x.value).filter(Boolean));
      await p.waitForTimeout(3500); o.feld = (await felder()).join(" | ");
      const vor = await p.evaluate(() => document.querySelector("main").innerText); const kn = p.getByRole("button", { name: "Fragen", exact: true }).first();
      o.knopf = await kn.isEnabled().catch(() => null); if (o.knopf) { await kn.click(); await p.waitForTimeout(5000); }
      const t = await p.evaluate(() => document.querySelector("main").innerText); o.neu = t !== vor; const j = t.lastIndexOf(FR[i]); o.antwort = j < 0 ? "FRAGE NICHT DA" : t.slice(j, j + 520).replace(/\s+/g, " ");
      await p.screenshot({ path: `${OUT}/${E.WER}-${i}.png` });
    } catch (e) { o.fehler = e.message.slice(0, 200); }
    aus[i] = o;
  }
}));
for (const o of aus) console.log(E.WER, "|", o.q, "\n   →", o.fehler || o.antwort); await b.zu(); process.exit(0);
