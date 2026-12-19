import { banc, warten } from "./fv-bank-lib.mjs";
const ZUSATZ = { "fuhrpark:fahrzeug_akte": "an", "fuhrpark:akte_journal_1124": "an", "fuhrpark:akte_unterkunft_1124": "an", "fuhrpark:akte_wochenplan_1124": "an" };
const karte = (kurz, body) => { if (!/app_config\?select=key,value&key=in\.\(read_from/.test(kurz)) return body; try { const rows = JSON.parse(body); const z = rows.find((x) => x && x.key === "read_from"); let v = z ? (typeof z.value === "string" ? JSON.parse(z.value) : z.value) || {} : {}; v = { ...v, ...ZUSATZ }; if (z) z.value = typeof z.value === "string" ? JSON.stringify(v) : v; return JSON.stringify(rows); } catch { return body; } };
const b = await banc({ dist: process.argv[2] });
try {
  const fz = { fahrzeuge: [{ id: "fz-banc-1219", kennzeichen: "B-FV 1219", marke: "Banc", modell: "Erfunden", typ: "Bus", sitze: 8, aktiv: true }] };
  await b.db.query("insert into public.app_state (key, value, updated_at, version) values ($1, $2, now(), 1) on conflict (key) do update set value = excluded.value", ["state:fuhrpark", JSON.stringify(fz)]);
  const s = await b.sitzung("chefin", { umschreiben: karte });
  for (const v of ["fzliste", "fzzuord", "fzprotokoll", "fzfahrten", "fzereignis"]) {
    await s.oeffnen(v); await warten(6000);
    const a = await s.page.evaluate(() => [...new Set([...document.querySelectorAll("[data-anker]")].map((e) => e.getAttribute("data-anker")).filter((a) => /akte|verlauf/i.test(a)))]);
    console.log(v, JSON.stringify(a));
  }
  await s.zu();
} finally { await b.zu(); }
