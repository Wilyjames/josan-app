// Recette C4 : un oui ne vaut que pour ce qui a été montré. Changements tirés au hasard ; la vérité vient du code d'envoi. Données inventées.
// Copier dans src/modules/projekte/lnVersand/__tests__/ ; à lancer sans l'exclusion PGlite. R_AUS=<fichier> pour le détail.
import { it, expect, beforeAll, afterAll, beforeEach, afterEach } from "vitest";
import { writeFileSync } from "node:fs";
import { weltAufbauen, PF, PK } from "./offenbach-mail-1204-welt.js";
import { empfaengerWaehlen } from "../lnMailLage.js";
let w; beforeAll(async () => { w = await weltAufbauen(); }, 240000); afterAll(async () => { if (w) await w.db.close(); });
beforeEach(async () => { await w.beginn(); }); afterEach(async () => { await w.ende(); });
let s = 5; const r = (n) => ((s = (s * 1103515245 + 12345) % 2147483648) >> 8) % n, z = (a) => a[r(a.length)];
const A = ["a@uebung.example", "b@uebung.example", "c@uebung.example"]; const liste = () => A.filter(() => r(2)).slice(0, 2);
const zeile = async (k) => (await w.q("select * from public.ln_mail_einstellungen where projekt_key = $1", [k]))[0];
const real = async (k) => { const p = await zeile(k), g = await zeile("*"); const e = empfaengerWaehlen(p, g); const plan = { ...(g?.plan || {}), ...(p.plan || {}) }; const so = (l) => [...l].map((x) => x.toLowerCase()).sort();
  return JSON.stringify([so(e.an), so(e.cc), so(e.bcc), p.zustaendig ?? g?.zustaendig ?? null, p.vertretung ?? g?.vertretung ?? null, plan.rhythmus || "woechentlich", String(plan.wochentag ?? 1), plan.uhrzeit || "08:00", plan.periode || "vorwoche", !!plan.pausiert, plan.nachtrag || "naechster_termin", p.aktiv]); };
it("hasard", async () => {
  const abs = (await w.q("select distinct zustaendig z from public.ln_mail_einstellungen where zustaendig is not null")).map((x) => x.z);
  const c = { ja: 0, schritte: 0, haelt: 0, faellt: 0, FALSCH_HAELT: 0, unnoetig: 0, abgelehnt: 0 }, bsp = []; const keys = [PF.id, PK.id];
  for (let runde = 0; runde < 150; runde++) {
    await w.q("update public.ln_mail_einstellungen set aktiv = true where projekt_key = any($1)", [keys]);
    for (const k of keys) { const st = (await w.q("select stand from public.ln_mail_ja_staende() where projekt_key = $1", [k]))[0].stand;
      const a = (await w.q("select public.ln_mail_bestaetigen($1, gen_random_uuid(), $2, null) a", [k, st]))[0].a; expect(a).toBe("ok"); c.ja++; }
    const beim = {}; for (const k of keys) beim[k] = await real(k); const tot = {}; const weg = [];
    for (let i = 0; i < 1 + r(4); i++) { const k = z([...keys, "*"]); const art = z(["an", "an", "cc", "bcc", "plan", "zustaendig", "vertretung", "aktiv", "text"]);
      const wert = ["an", "cc", "bcc"].includes(art) ? liste() : art === "plan" ? z([{}, { wochentag: 2 }, { uhrzeit: "09:00" }, { pausiert: true }, { wochentag: 1 }]) : art === "aktiv" ? !!r(2) : art === "text" ? "Übung " + r(9) : z([null, ...abs]);
      await w.db.exec("savepoint f"); try { await w.q(`update public.ln_mail_einstellungen set ${art} = $2 where projekt_key = $1`, [k, art === "plan" ? JSON.stringify(wert) : wert]); weg.push([k === "*" ? "Standard" : k, art, wert]); } catch (e) { await w.db.exec("rollback to savepoint f"); c.abgelehnt++; continue; }
      c.schritte++; for (const q of keys) { const jetzt = await real(q); if (jetzt !== beim[q]) tot[q] = true; const ja = !!(await zeile(q)).bestaetigt_am;
        if (ja) c.haelt++; else c.faellt++; if (ja && tot[q]) { c.FALSCH_HAELT++; if (bsp.length < 3) bsp.push({ q, beim: beim[q], jetzt, weg: [...weg] }); } if (!ja && !tot[q]) { c.unnoetig++; if (bsp.length < 3) bsp.push({ art: "unnoetig", q, weg: [...weg], beim: beim[q], jetzt, w: (await zeile(q)).bestaetigt_weg }); } } }
  }
  if (process.env.R_AUS) writeFileSync(process.env.R_AUS, [c, ...bsp].map((x) => JSON.stringify(x)).join("\n")); expect(c.FALSCH_HAELT).toBe(0);
}, 90000);
