// C2-PROFILE13 · 23.12.2026 — LA VILLE S'OUVRE TOUJOURS : vraie table des droits, vraie carte des clés, et le serveur qui refuse.
// Le banc d'avant répondait à tout le monde : il était vert pendant que la préproduction restait fermée chez Fuhrpark.
//   node scripts/planspiel-direkt-1223/oeffnet-immer.mjs --karte <CLES-PROD.tsv> --dist <app bâtie, la page dedans> [--profile fuhrpark,lohn] [--faelle prod,schluessel,nullzeilen,nurschluessel] [--keys state:conf,…]
//   [--breite 390] [--bilder <dossier>]
//   prod          les droits de la prod, rien d'autre
//   schluessel    chaque clé que la page lit, refusée SEULE à ce profil (app_state_lesbar dit non), une ouverture par clé
//   nurschluessel toutes ces clés refusées à la fois
//   nullzeilen    la RLS rend zéro ligne partout (sauf compte, droits, réglages)
// Rouge : la page ne s'ouvre pas, ou s'ouvre après --frist (10 000 ms). La carte se prend au registre du jour, jamais une vieille : fix:lesung_vollstaendig_1222 y manquait.
import fs from "node:fs"; import { bankStarten, KONTEN } from "../planspiel-abnahme-1222/bank.mjs"; import { rechtePosen, gelesen, matrix } from "./rechte-matrix.mjs"; import { BUERO, LEITUNG } from "../../src/modules/planspielFassung/direkt/rechte.js";
const arg = (n, v = null) => { const i = process.argv.indexOf("--" + n); return i < 0 ? v : process.argv[i + 1]; }, frist = +arg("frist", 10000), breite = +arg("breite", 1440), K = '[data-geste="planspiel-reiter-planspiel"]';
const karte = arg("karte"), text = fs.readFileSync(karte, "utf8"); if (!/^fix:lesung_vollstaendig_1222\tan/m.test(text)) throw new Error("diese Karte ist zu alt: fix:lesung_vollstaendig_1222 fehlt");
const bank = await bankStarten({ karte, dist: arg("dist"), an: ["planspiel:fassung_1223", "planspiel:plan_konzept_1222", "planspiel:innen_modell_1222", "planspiel:fassung_alle_profile_1223"] }), db = bank.db; await rechtePosen(db);
// le refus passe par la vraie porte : le corps d'origine reste, une ligne devant
await db.exec("create table public.bank_zu (drole text, key text)");
const def = (await db.query("select pg_get_functiondef('public.app_state_lesbar(text)'::regprocedure) d")).rows[0].d, neu = def.replace(/\bbegin\b/i, "begin\n  if exists (select 1 from public.bank_zu z where z.drole = public.app_state_drole() and z.key = p_key) then return false; end if;"); if (neu === def) throw new Error("app_state_lesbar: Stelle nicht gefunden"); await db.exec(neu);
let rot = 0, gut = 0;
async function oeffnen(drole, fall) {
  let s, z = ""; const t0 = [], warn = []; await db.exec("delete from public.planspiel_fassung where position('.' in fassung) > 0");   // sonst öffnet die abgelegte Lesung des vorigen Falls, und der Fall beweist nichts
  try {
    s = await bank.sitzung({ drole, breite, planspiel: false }); const p = s.page; p.on("console", (c) => { if (/planspiel-fassung/.test(c.text())) warn.push(c.text()); });
    await s.geh("/mein_zwilling"); if (!(await p.waitForSelector(K, { timeout: 30000 }).then(() => 1, () => 0))) throw new Error("kein Reiter");
    await s.ruhig(6000); t0.push(Date.now()); await p.click(K); const auf = await p.waitForSelector('.pfh[data-phase="seite"]', { timeout: 40000 }).then(() => true, () => false), ms = Date.now() - t0[0];
    if (auf && arg("bilder")) { await s.ruhig(20000); await p.waitForTimeout(2500); await s.bild(`${arg("bilder")}/${drole}-${breite}-${fall.replace(/\W+/g, "_")}.png`); }
    if (auf && ms <= frist) { gut++; z = `offen ${ms} ms`; } else { rot++; z = auf ? `ROT zu spät: ${ms} ms` : "ROT nicht offen · " + (warn.filter((x) => /Teil |braucht noch/.test(x)).join(" | ").slice(0, +arg("lang", 500))); }
  } catch (e) { rot++; z = "ROT Abbruch " + e.message.slice(0, 160); }
  if (s) await s.zu().catch(() => {}); console.log(`${drole} · ${fall} · ${z}`);
}
for (const drole of arg("profile", [...LEITUNG, ...BUERO].join(",")).split(",")) {
  const m = (await matrix(db, KONTEN.filter((k) => k.drole === drole), gelesen()))[drole], keys = Object.keys(m).filter((k) => m[k] === true);
  for (const fall of arg("faelle", "prod,nurschluessel,nullzeilen").split(",")) {
    const zu = async (liste) => { await db.exec("delete from public.bank_zu"); for (const k of liste) await db.query("insert into public.bank_zu values ($1,$2)", [drole, k]); };
    if (fall === "schluessel") for (const k of arg("keys", "") ? arg("keys").split(",") : keys) { await zu([k]); await oeffnen(drole, "zu: " + k); }
    else if (fall === "nurschluessel") { await zu(keys); await oeffnen(drole, `alle ${keys.length} Schlüssel zu`); }
    else if (fall === "nullzeilen") {
      const t = (await db.query("select c.relname n from pg_class c join pg_namespace s on s.oid=c.relnamespace where s.nspname='public' and c.relkind in ('r','p') and c.relrowsecurity and c.relname not in ('profiles','app_config','role_permissions')")).rows.map((x) => x.n);
      for (const n of t) await db.exec(`create policy bank_null on public."${n}" as restrictive for select to authenticated using (false)`); await zu(keys); await oeffnen(drole, "null Zeilen überall");
      for (const n of t) await db.exec(`drop policy bank_null on public."${n}"`);
    } else { await zu([]); await oeffnen(drole, "Rechte der Produktion"); }
    await zu([]);
  }
}
await bank.zu(); console.log(`${gut}/${gut + rot}${rot ? " · ROT" : " in Ordnung"}`); process.exit(rot ? 1 : 0);
