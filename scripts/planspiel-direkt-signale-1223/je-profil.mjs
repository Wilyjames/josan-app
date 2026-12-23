// K4 · 23.12.2026 — « Signale: nicht gelesen » : quelle maison lit ses signaux, et chacun ne reçoit que SES messages. Base inventée, RLS du serveur, aucun réseau.
//   node scripts/planspiel-direkt-signale-1223/je-profil.mjs <CLES….tsv> <bus>/docs/plan-1217/planspiel-direkt-1223 <profil>      (un processus = un profil)
// Les messages sont posés par le banc, avant la lecture : deux canaux, un message personnel, un de paie. Attendu : seulement le canal du profil et le sien.
import path from "node:path"; import { oeffnen, KONTEN } from "./bank-daten.mjs";
const [karte, bus, profil = "chefin"] = process.argv.slice(2); const B = await oeffnen({ karte, bus: path.resolve(bus), profil }), { db } = B;
const konto = (p) => KONTEN.find((k) => k.drole === p).id;
// comme en vrai : la table (read_from.notifications = tables) et une ligne par destinataire, avec son canal
await db.query(`update public.app_config set value = value || '{"notifications":"tables"}'::jsonb where key = 'read_from'`); const F = await B.modul("/src/data/backendFlag.js"); F._readFromFuerBank({ ...F.readFromKarte(), notifications: "tables" });
// le faux serveur du banc ne connaît pas cette relation imbriquée : il répond comme PostgREST sans elle, l'app prend alors son propre repli
const netz = globalThis.fetch; globalThis.fetch = (u, i) => (/notification_gelesen/.test(decodeURIComponent(typeof u === "string" ? u : u.url || String(u))) ? Promise.resolve(new Response(JSON.stringify({ code: "PGRST200", message: "Could not find a relationship between 'notifications' and 'notification_gelesen' in the schema cache" }), { status: 400, headers: { "content-type": "application/json" } })) : netz(u, i));
let nr = 0; const setz = async (p, typ, n) => { for (let i = 0; i < n; i++) await db.query("insert into public.notifications(typ, titel, an, empfaenger_id, quelle_id, ziel) values ($1, $4, $2, $3, $4, $5::jsonb)", [typ, "dispo:" + p, konto(p), `uebung-${p}-${typ}-${++nr}`, JSON.stringify({ art: "fahrzeug", id: `uebung-${nr}` })]); };
for (const [p, n] of Object.entries({ fuhrpark: 2, chefin: 3, verwaltung: 1 })) await setz(p, "fz_tuev", n);
await setz("chefin", "lv_alarm", 1); await setz("chefin", "vorschuss_offen", 5); await setz("lohn", "lohn_pruefung", 4);
// die Glocke des Büros selbst, für dieses Konto, ohne Lohn, Vorschuss, Abwesenheit und Bestätigtes (Regeln von innenSignale1220.js)
const { notificationsRepository: N } = await B.modul("/src/modules/notifications/repository.js"), { signalVon, neuVon } = await B.modul("/src/modules/signale1216/signalPlan.js");
const glocke = async () => (await N.list({ art: "dispo", drole: profil, kontoId: konto(profil) })).filter((n) => !n.bestaetigt_am && !/lohn|vorschuss|gehalt|abwesen|krank|urlaub/i.test(n.typ));
const soll = async () => { const z = {}; for (const n of await glocke()) { if (!signalVon(n.typ) && !neuVon("glocke:" + n.typ)) continue; if (/^(fz_|lv_|rechnung_)/.test(n.typ)) z[n.typ] = (z[n.typ] || 0) + 1; } return Object.fromEntries(Object.entries(z).sort()); };
const lauf = async () => { const K = B.kontextNeu({ sb: B.sb, jetzt: Date.now(), profil }); await B.laufen(K, B.teile.filter((t) => ["eingang", "quellen", "bau", "bsplan", "einzel"].includes(t.name) || (t.liefert || []).some((x) => ["I", "Q", "IQ"].includes(x)))); return K; };
const zahl = (l) => (Array.isArray(l) ? l.filter((s) => s && s.anzahl !== 0 && s.code).map((s) => `${s.code}×${s.anzahl}`).join(", ") || "0" : "nicht gelesen");
let K = await lauf(); const BAU = K.werte.get("BAU"); console.log("Profil", profil, "· Glocke in der Bank:", (await db.query("select an, typ, count(*)::int n from public.notifications group by 1,2 order by 1,2")).rows.map((r) => `${r.an || "persönlich"} ${r.typ} ${r.n}`).join(" | "));
for (const [h, x] of Object.entries(BAU || {})) { if (h.startsWith("profil/")) continue; const ng = x.alt && (x.alt.ng || []).some((q) => (q && (q.id || q)) === "signale" || (q && (q.id || q)) === "meldungen"); console.log(`${ng ? "NICHT GELESEN" : x.art === "verweigert" ? "kein Recht    " : "gelesen      "} ${h.padEnd(24)} ${x.alt ? zahl(x.alt.signale) : x.art || x.fehler}`); }
const vor = K, sollVor = await soll(); await setz(profil, profil === "chefin" ? "rechnung_fehlt" : "lv_alarm", 1); K = await lauf();
const nach = K;
const ist = (k) => Object.fromEntries((k.werte.get("BAU").signale.alt.signale || []).filter((s) => s.anzahl > 0 && /^(fz_|lv_|rechnung_)/.test(s.code)).map((s) => [s.code, s.anzahl]).sort());
const gleich = (a, b) => JSON.stringify(a) === JSON.stringify(b); let rot = 0; const ok = (n, w, m) => { if (!w) rot++; console.log(w ? "ok  " : "ROT ", n, JSON.stringify(m)); };
ok("vorher: genau die eigenen Meldungen", gleich(sollVor, ist(vor)), [sollVor, ist(vor)]); const s2 = await soll(); ok("eine Meldung mehr kommt an", gleich(s2, ist(nach)) && !gleich(s2, sollVor), [s2, ist(nach)]);
const fremd = (await db.query("select quelle_id from public.notifications where empfaenger_id is distinct from $1", [konto(profil)])).rows.map((r) => r.quelle_id), meine = (await glocke()).map((n) => String(n.id)); ok("keine fremde Meldung", !meine.some((x) => fremd.includes(x)), [meine.length, fremd.length]);
ok("keine Zahl aus Lohn oder Vorschuss", !/lohn|vorschuss/i.test(JSON.stringify(Object.values(nach.werte.get("BAU")).map((x) => (x.alt && x.alt.signale) || []).flat().filter((s) => s.anzahl > 0))), "");
console.log("geschrieben:", [...new Set(B.rufe.filter((x) => !/^(GET|HEAD)$/.test(x[0]) && !/^rpc\//.test(x[1])).map((x) => x[0] + " " + x[1]))].join(", ") || "nichts"); await B.zu(); process.exit(rot ? 1 : 0);
