// Der Arbeitstag am Telefon : unterwegs, vor Ort, Feierabend, Check-in auf Heute, Bestätigung, Unfall. Braucht einen Werktag : `--tag -3`.
// Jeder Lauf beginnt ohne Anwesenheit ; die Spur zählt, was der eine Druck in der Basis hinterlässt (nicht das Wort : ein Status hat keins).
import { auf, foto } from "./gesten-ma.mjs";
export const drole = "mitarbeiter", person = null;
const setzen = (b, key, wert) => b.db.query("update public.app_state set value = $2, version = version + 1 where key = $1", [key, wert]);
const lies = async (b, key) => { const r = (await b.db.query("select value::text w from public.app_state where key=$1", [key])).rows[0]; try { let v = JSON.parse(r.w); if (typeof v === "string") v = JSON.parse(v); return v; } catch { return null; } };
let seit = null;
const leer = async (b) => { if (!seit) { seit = 1;   // das Konto braucht seine Personalakte, sonst nimmt die Tür keinen Status
    await b.db.query("insert into public.mitarbeiter (name, source_key) select p.mitarbeiter_id, 'netz:' || p.mitarbeiter_id from (select distinct mitarbeiter_id from public.profiles where mitarbeiter_id is not null and mitarbeiter_uuid is null) p on conflict do nothing");
    await b.db.query("update public.profiles p set mitarbeiter_uuid = m.id from public.mitarbeiter m where p.mitarbeiter_uuid is null and m.source_key = 'netz:' || p.mitarbeiter_id"); }
  await b.db.query("delete from public.ma_checkin_status"); await setzen(b, "state:anwesen", "{}");
  const a = await lies(b, "state:sonstige_antraege"); if (a) await setzen(b, "state:sonstige_antraege", JSON.stringify({ ...a, checkins: [] })); };
const status = async (h) => { const n = {}; const plus = (k, m = 1) => { if (m) n[k] = (n[k] || 0) + m; };
  for (const z of (await h.b.db.query("select unterwegs_am u, vor_ort_am v, feierabend_am f from public.ma_checkin_status")).rows) { plus("status:unterwegs", z.u ? 1 : 0); plus("status:vorort", z.v ? 1 : 0); plus("status:feierabend", z.f ? 1 : 0); }
  for (const x of Object.values(await lies(h.b, "state:anwesen") || {})) if (x && x.st) plus("anwesen:" + x.st);
  plus("checkins", ((await lies(h.b, "state:sonstige_antraege") || {}).checkins || []).length); return n; };
/** die Schicht von heute im Plan öffnen */
const karte = async (h) => { await h.geh("/ma/heute"); await h.geh("/ma/plan"); const n = h.p().locator('[data-anker="ma-anwesenheit-unterwegs"]:visible'); if (await n.count()) return;
  const tag = await h.p().evaluate(() => { const d = new Date(); return `${d.getDate()}`; }), k = h.p().locator(".mx-sc:visible"); if (process.env.LAUT) console.log("   karten", tag, await k.allInnerTexts().then((l) => l.map((x) => x.replace(/\s+/g, " ").slice(0, 70)).join(" || ")));
  for (let i = 0; i < await k.count(); i++) { await k.nth(i).tap({ timeout: 5000 }).catch(() => {}); await h.warte(700); if (await n.count()) return; await h.p().keyboard.press("Escape"); await h.warte(500); } throw new Error("keine Schicht von heute im Plan"); };
const druecke = (s) => async (h) => { await karte(h); const k = h.p().locator(`[data-anker="ma-anwesenheit-${s}"]:visible`).first(); await k.scrollIntoViewIfNeeded({ timeout: 6000 }); return () => k.tap({ timeout: 5000 }); };
const wartetBis = async (h, k, ms = 15000) => { for (const e = Date.now() + ms; Date.now() < e; await h.warte(400)) if ((await status(h))[k]) return; throw new Error("Vorlauf fehlt: " + k); };
const unfallBlatt = async (h) => { await h.geh("/ma/heute"); await h.tip(/^Team/, "nav"); await h.warte(800); if (process.env.LAUT) console.log("   knöpfe", await h.p().evaluate(() => [...document.querySelectorAll("button")].filter((b) => b.getClientRects().length).map((b) => (b.innerText || b.ariaLabel || "").replace(/\s+/g, " ").slice(0, 40)).join(" | ")));
      await h.tip(/Einreichen|Antrag|Neu/); await h.warte(500); await h.tip(/Problem/); await h.warte(500); await h.tip(/Arbeitsunfall/); await h.warte(700); const p = h.p();
      await p.locator("#au-bs").fill("Musterbau"); await p.locator("#au-hg").fill(h.wort); await p.locator("#au-kt").fill("linke Hand"); await p.locator('[data-ja="au-eh"]').tap(); await p.locator('[data-nein="au-au"]').tap(); return p; };
const SENDEN = '[data-anker="arbeitsunfall.senden"]', unfallId = async (h) => ((await h.b.db.query("select id, foto_datei f from public.arbeitsunfaelle where hergang = $1", [h.wort])).rows[0] || {});
export const gesten = [
  { name: "unterwegs", ort: "/ma/plan", basis: leer, bereit: druecke("unterwegs"), spur: status },
  { name: "vorort", ort: "/ma/plan", basis: leer, bereit: druecke("vorort"), spur: status },
  { name: "feierabend", ort: "/ma/plan", basis: leer, bereit: async (h) => { const v = await druecke("vorort")(h); await v(); await wartetBis(h, "status:vorort"); await h.warte(1500); return druecke("feierabend")(h); }, spur: status },
  { name: "checkin", ort: "/ma/heute", basis: leer, bereit: async (h) => { await h.geh("/ma/plan"); await h.geh("/ma/heute"); const k = h.p().locator('[data-anker="heute.checkin"]:visible').first(); await k.scrollIntoViewIfNeeded({ timeout: 6000 }); return () => k.tap({ timeout: 5000 }); }, spur: status },
  // « Team melden (Sakra) » : das Konto ist für diesen Lauf der Sakra seiner Schicht ; gezählt wird, was über den ersten Kollegen in der Anwesenheit und in der Durchführung steht
  { name: "sakrateam", ort: "/ma/plan", basis: async (b) => { await leer(b); const sa = (((await lies(b, "app:stammdaten")) || {}).mitarbeiter || []).find((m) => m.name === "Enno Sandmark"); if (!sa) throw new Error("Enno Sandmark fehlt"); await b.db.query("update public.profiles set mitarbeiter_id = $1, mitarbeiter_uuid = null where drole is null and mitarbeiter_id is not null", [String(sa.id)]); seit = null; await leer(b); for (const x of ["event_log", "notifications"]) await b.db.query(`delete from public.${x}`).catch(() => {}); },
    bereit: async (h) => { await karte(h); const k = h.p().locator('[data-anker="mitarbeiter-sakra-team"]:visible button').nth(1); await k.scrollIntoViewIfNeeded({ timeout: 6000 }); return () => k.tap({ timeout: 5000 }); },
    spur: async (h) => { const n = {}; for (const x of Object.values(await lies(h.b, "state:anwesen") || {})) if (x && x.st) n["anwesen:" + x.st] = (n["anwesen:" + x.st] || 0) + 1; for (const [k, sql] of [["verlauf", "select count(*)::int n from public.event_log where payload::text ilike '%praesenz_sakra%' or aktion like 'praesenz_sakra%'"], ["glocke", "select count(*)::int n from public.notifications where payload::text ilike '%zeitbefund_gemeldet%'"]]) { const z = (await h.b.db.query(sql).catch((e) => { if (process.env.LAUT) console.log("   " + k, e.message); return { rows: [{ n: 0 }] }; })).rows[0].n; if (z) n[k] = z; } return n; } },
  { name: "unfall", ort: "/ma/team", bereit: async (h) => { const p = await unfallBlatt(h); return () => p.locator(SENDEN).tap({ timeout: 5000 }); },
    // die Meldung, ihre Glocken und ihre Zeile im Verlauf : je einmal
    spur: async (h) => { const { id } = await unfallId(h); return id ? h.spur(id) : {}; } },
  { name: "unfallfoto", ort: "/ma/team", bereit: async (h) => { const p = await unfallBlatt(h), bild = await foto(h); await p.locator("#au-foto").setInputFiles({ ...bild, name: h.wort + ".jpg" }); await p.locator('[data-anker="arbeitsunfall.foto-name"]').waitFor({ timeout: 6000 }); return () => p.locator(SENDEN).tap({ timeout: 5000 }); },
    // dazu das Foto : es liegt da UND die Meldung nennt es ; ein Foto ohne Meldung wäre nicht hinter dem Verbandbuch geschützt
    spur: async (h) => { const { id, f } = await unfallId(h), l = (await h.b.db.query("select key k from public.app_state where key like 'file:%' and value::text like $1", [`%${h.wort}%`])).rows.map((z) => z.k); return { ...(id ? await h.spur(id) : {}), ...(l.includes("file:" + f) ? { fotoAmUnfall: 1 } : {}), ...(l.some((k) => k !== "file:" + f) ? { fotoAllein: 1 } : {}) }; } },
];
