// MA-2 · MEINE NACHWEISE · 23.12.2026 — les personnes du banc (monde INVENTÉ), un compte Mitarbeiter chacune.
//   tag     : Schicht aujourd'hui, Sakra, conduit (compte de base du banc)      · frei : aucune Schicht, aucune absence
//   nacht   : Schicht de nuit avec Unterkunft, Sicherungsposten                  · nachtSakra : la même équipe, Sakra
//   fahrer  : Sakra, véhicule, Tank, LN dans tous les états                      · posten : Schicht aujourd'hui, pas Sakra
//   ablauf  : une Qualifikation déjà dépassée                                    · neu : compte tout neuf, aucune donnée
import { KONTEN } from "../r33/boot-bank/welt.mjs"; import { NEUE } from "../planspiel-abnahme-1222/woche.mjs";
const P = { nachtSakra: "arvid-brachfeld", fahrer: "linus-tannreich", posten: NEUE[1].id, nacht: NEUE[4].id, ablauf: NEUE[5].id, frei: NEUE[10].id, neu: "ma2-neu" };
export const PERSONEN = Object.freeze(P);
Object.values(P).forEach((id, i) => { if (!KONTEN.some((k) => k.person === id)) KONTEN.push({ id: `00000000-0000-4000-8000-00000000e2${10 + i}`, email: `person-${id}@bank.test`, rolle: "Mitarbeiter", drole: "mitarbeiter", role: "mitarbeiter", person: id }); });
export const welt = async (db) => {
  const [{ value }] = (await db.query("select value from public.app_state where key = 'app:stammdaten'")).rows; const st = typeof value === "string" ? JSON.parse(value) : value;
  if (!st.mitarbeiter.some((m) => m.id === P.neu)) st.mitarbeiter.push({ id: P.neu, name: "Nele Neuling", start: "", tel: "", pin: "0000", setupOk: true, sprache: "de" });
  await db.query("update public.app_state set value = $1, version = version + 1 where key = 'app:stammdaten'", [JSON.stringify(st)]);
  for (const k of KONTEN.filter((x) => Object.values(P).includes(x.person))) { await db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [k.id, k.email]);
    await db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id, aktiv) values ($1, $2, 'mitarbeiter', null, $3, true) on conflict (id) do update set role = excluded.role, mitarbeiter_id = excluded.mitarbeiter_id", [k.id, k.email, k.person]); }
  // relevé par RECETTE : comme en production, la cloche va dans ses tables (bank.mjs ne garde que « an » et « ein »)
  await db.query("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify({ notifications: "tables", "notifications:kv": "aus", "chat:bilanz": "server" })]);
  const sp = (await db.query("select value from public.app_config where key = 'kv_spiegel'")).rows[0], f = [];
  for (const k of Object.keys((sp && sp.value) || {})) await db.query("select public.kv_spiegel_angleichen($1, true)", [k]).catch((e) => f.push(k + ": " + e.message.slice(0, 80)));
  return `MA-2 : ${Object.keys(P).length} personnes${f.length ? " — " + f.join(" | ") : ""}`;
};
