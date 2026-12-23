// K5 : la note écrite depuis la ville, puis les phases « revenu » et « prévu » sur l'app MONTÉE (même banc, monde inventé).
// Usage : node scripts/planspiel-ville-passation-1222/phasen.mjs <clés-prod.tsv> <dossier des images>
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";

const [karte, aus = "."] = process.argv.slice(2), bank = await bankStarten({ karte, an: ["planspiel:ville_passation_1222"] });
const fehler = [], ok = (n, w, d = "") => { console.log(`${w ? "OK  " : "ROT "} ${n}${d ? ` — ${d}` : ""}`); if (!w) fehler.push(n); };
const rein = async (s, id) => { const k = await s.klick(id); if (k !== true) await s.page.evaluate((i) => window.PL_SEITE.innen(i), id); await s.page.waitForSelector(".pli .vp-lift", { timeout: 40000 }); };
const text = async (s) => (await s.text(".pli .vp-oben")).replace(/\s+/g, " ");
try {
  const s = await bank.sitzung({ drole: "fuhrpark", breite: 1440, skala: 2 }), p = s.page; await s.page.emulateMedia({ reducedMotion: "reduce" }); p.setDefaultTimeout(30000);
  await rein(s, "prof.fuhrpark"); const feld = p.locator(".pli .vp-notiz textarea").first(); await feld.waitFor();
  await feld.fill("Bus 5 steht in der Werkstatt (Übung)."); await p.locator(".pli .vp-notiz button").filter({ hasText: /speichern|übergeben|senden/i }).first().click(); await p.waitForTimeout(3500);
  const n = (await bank.db.query("select count(*)::int as n from public.tagesbericht_uebergaben")).rows[0].n; ok("la note est écrite depuis le bâtiment", n > 0, `${n} · ${s.schreiben.map((x) => x.pfad).join(" ").slice(0, 200)}`);
  const t = await text(s); ok("la pièce Übergabe est faite", /1 Notiz geschrieben/.test(t), t.slice(0, 500)); await p.locator(".pli .vp-oben").screenshot({ path: `${aus}/notiz-fuhrpark-1440.png` }); await s.zu();
  // le titulaire est revenu hier ; Material part dans trois jours
  await bank.db.query("update public.tagesbericht_fenster set von = current_date - 5, bis = current_date - 1");
  await bank.db.query("insert into public.tagesbericht_fenster (id, profil_id, von, bis, quelle) select gen_random_uuid(), id, current_date + 3, current_date + 6, 'leitung' from public.profiles where drole = 'material' limit 1");
  for (const breite of [1440, 390]) await (async () => {
    const c = await bank.sitzung({ drole: "chefin", breite, skala: 2 }); await c.page.emulateMedia({ reducedMotion: "reduce" }); c.page.setDefaultTimeout(30000); await c.page.waitForSelector(".vp-ebene .vp-lien").catch(() => {});
    const l = (await c.page.evaluate(() => [...document.querySelectorAll(".vp-lien")].map((g) => `${g.getAttribute("class")} ${g.getAttribute("aria-label")}`))).join(" | "); ok(`${breite} : la ville dit le retour et le départ prévu`, /vp-zurueck/.test(l) && /vp-geplant/.test(l), l);
    await c.bild(`${aus}/phasen-stadt-${breite}.png`); await rein(c, "prof.fuhrpark"); const r = await text(c); ok(`${breite} : le résumé du retour`, /Zurück im Dienst/.test(r) && /offen/.test(r), r.slice(0, 700)); await c.page.locator(".pli .vp-oben").screenshot({ path: `${aus}/zurueck-${breite}.png` }); await c.zu();
  })();
} finally { await bank.zu(); }
console.log(fehler.length ? `${fehler.length} ROT` : "TOUT OK"); process.exit(fehler.length ? 1 : 0);
