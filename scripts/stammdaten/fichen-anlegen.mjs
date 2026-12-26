// ============================================================
//  26.12.2026 · Ordre du Chef (« Cree les fiches des noms qui n y sont pas »).
//  Crée des fiches Mitarbeiter comme « + Mitarbeiter » les crée (neueMitarbeiterFiche :
//  id neuve, nom, start/tel/email vides, fonction standard), dans app:stammdaten (compare-and-swap
//  sur la version lue) ET dans leur ligne `mitarbeiter` (sd_fiche_ablegen), en UNE transaction.
//  Aucun accès de connexion, aucune cloche. Un nom déjà porté est refusé. Photo relue avant l'écriture.
//  node scripts/stammdaten/fichen-anlegen.mjs --welt=prod|staging --namen="A|B" [--akteur=<uuid> --anwenden]
// ============================================================
import { sql } from "../v10/balayage/sql-mondes.mjs";
import { neueMitarbeiterFiche } from "../../src/modules/verwaltung/mitarbeiterAnlegen.js";
import { mitarbeiterAlphabetisch } from "../../src/lib/stammdaten.js";
import { verlaufEintrag } from "../v10/balayage/excel-import-zuruecknehmen.mjs";
import { verlaufAnhaengen, verlaufPorte, verlaufProbe, akteurPruefen, lit } from "../reparatur/_rahmen.mjs";

const arg = (n) => (process.argv.find((x) => x.startsWith(`--${n}=`)) || "").slice(n.length + 3), an = process.argv.includes("--anwenden");
const welt = { prod: "production", staging: "staging" }[arg("welt")], namen = arg("namen").split("|").map((x) => x.replace(/\s+/g, " ").trim()).filter(Boolean);
const stopp = (t, c = 2) => { console.error(`REFUS : ${t}`); process.exit(c); };
if (!welt || !namen.length) stopp("--welt=prod|staging et --namen=\"A|B\"");
const norm = (s) => String(s || "").toLowerCase().split(/[\s,]+/).filter(Boolean).sort().join(" ");

const [zeile] = await sql(welt, "select value, version from public.app_state where key = 'app:stammdaten'");
const sd = typeof zeile.value === "string" ? JSON.parse(zeile.value) : zeile.value, alt = sd.mitarbeiter;
if (!Array.isArray(alt) || !alt.length) stopp("app:stammdaten sans liste mitarbeiter");
for (const n of namen) if (alt.some((m) => norm(m.name) === norm(n))) stopp(`« ${n} » a déjà une fiche`);
const neu = namen.map((name) => ({ ...neueMitarbeiterFiche(), name }));
if (new Set([...alt, ...neu].map((m) => m.id)).size !== alt.length + neu.length) stopp("identifiant déjà pris");
const wert = JSON.stringify({ ...sd, mitarbeiter: mitarbeiterAlphabetisch([...alt, ...neu]) });
console.log(`${welt} : ${alt.length} fiches → ${alt.length + neu.length}`); for (const f of neu) console.log(`  + « ${f.name} » (${f.id} ; ${f.funktionen.join(", ")})`);
if (!an) { console.log("Rien n'a été écrit. Ajouter --anwenden."); process.exit(0); }

const akteur = await akteurPruefen(verlaufPorte(sql, welt), arg("akteur").toLowerCase());
const spuren = neu.map((f) => verlaufEintrag({ aktion: "mitarbeiter_angelegt", ref: f.id, details: `${f.name} : Karte angelegt (Name aus dem Wochenplan)`, grund: "Ordre du Chef du 26.12.2026", vorher: null, nachher: f.name })).map((e) => ({ ...e, domaene: "stammdaten" }));
const probe = await verlaufProbe(verlaufPorte(sql, welt), akteur, spuren);
if (!probe.ok) stopp(`la trace serait refusée : ${probe.fehler}`);
const photo = `backup:fichen-anlegen:${new Date().toISOString().replace(/[:.]/g, "-")}`;
await sql(welt, `insert into public.app_state (key, value, version, updated_at) select ${lit(photo)}, value, 1, now() from public.app_state where key = 'app:stammdaten' and version = ${Number(zeile.version)}`);
const [ph] = await sql(welt, `select (p.value = s.value) as gleich from public.app_state p, public.app_state s where p.key = ${lit(photo)} and s.key = 'app:stammdaten'`);
if (!ph || ph.gleich !== true) stopp("la photo ne se relit pas, rien n'est écrit", 1);
await sql(welt, `do $fa$ begin
  update public.app_state set value = ${lit(wert)}, version = ${Number(zeile.version) + 1}, updated_at = now() where key = 'app:stammdaten' and version = ${Number(zeile.version)};
  if not found then raise exception 'COLLISION : app:stammdaten a bougé, rien n''est écrit'; end if;
  ${neu.map((f) => `if public.sd_fiche_ablegen(${lit(JSON.stringify(f))}::jsonb, 'app') is null then raise exception 'fiche refusée'; end if;`).join("\n  ")}
end $fa$`);
console.log(`  écrit. Photo ${photo}`);
for (const s of spuren) await verlaufAnhaengen(verlaufPorte(sql, welt), akteur, s, { schonGetan: "Les fiches SONT écrites." });
