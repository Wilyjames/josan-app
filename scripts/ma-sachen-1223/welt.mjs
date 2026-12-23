// MA-3 · MEINE SACHEN · 23.12.2026 — les personnes du banc (monde INVENTÉ), un compte Mitarbeiter chacune.
//   tag     : Schicht aujourd'hui, Sakra, conduit (compte de base du banc)      · frei : aucune Schicht, aucune absence
//   nacht   : Schicht de nuit avec Unterkunft, Sicherungsposten                  · nachtSakra : la même équipe, Sakra
//   fahrer  : Sakra, véhicule, Tank, LN dans tous les états                      · posten : Schicht aujourd'hui, pas Sakra
//   ablauf  : une Qualifikation déjà dépassée                                    · neu : compte tout neuf, aucune donnée
import { KONTEN } from "../r33/boot-bank/welt.mjs"; import { NEUE } from "../planspiel-abnahme-1222/woche.mjs";
const P = { nachtSakra: "arvid-brachfeld", fahrer: "linus-tannreich", posten: NEUE[1].id, nacht: NEUE[4].id, ablauf: NEUE[5].id, frei: NEUE[10].id, neu: "ma3-neu" };
export const PERSONEN = Object.freeze(P);
Object.values(P).forEach((id, i) => { if (!KONTEN.some((k) => k.person === id)) KONTEN.push({ id: `00000000-0000-4000-8000-00000000e3${10 + i}`, email: `person-${id}@bank.test`, rolle: "Mitarbeiter", drole: "mitarbeiter", role: "mitarbeiter", person: id }); });
export const welt = async (db) => {
  const [{ value }] = (await db.query("select value from public.app_state where key = 'app:stammdaten'")).rows; const st = typeof value === "string" ? JSON.parse(value) : value;
  if (!st.mitarbeiter.some((m) => m.id === P.neu)) st.mitarbeiter.push({ id: P.neu, name: "Nele Neuling", start: "", tel: "", pin: "0000", setupOk: true, sprache: "de" });
  await db.query("update public.app_state set value = $1, version = version + 1 where key = 'app:stammdaten'", [JSON.stringify(st)]);
  for (const k of KONTEN.filter((x) => Object.values(P).includes(x.person))) { await db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [k.id, k.email]);
    await db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id, aktiv) values ($1, $2, 'mitarbeiter', null, $3, true) on conflict (id) do update set role = excluded.role, mitarbeiter_id = excluded.mitarbeiter_id", [k.id, k.email, k.person]); }
  // Le lien serveur de chaque personne (profiles.mitarbeiter_uuid), comme en ligne : sans lui, meine_lohnabrechnungen rend toujours vide.
  for (const k of KONTEN.filter((x) => x.role === "mitarbeiter")) { const id = k.person || String(st.mitarbeiter[0].id), m = st.mitarbeiter.find((x) => x.id === id) || {};
    const u = (await db.query("insert into public.mitarbeiter (name, source_key, quelle, aktiv, planbar, funktionen) values ($1, $2, 'bank', true, true, '{}') returning id", [m.name || id, id])).rows[0].id;
    await db.query("update public.profiles set mitarbeiter_uuid = $1 where id = $2", [u, k.id]); }
  // Deux Lohnabrechnungen inventées (la seconde sans fichier) et une pour une AUTRE personne ; un Dokument de la Verwaltung avec son fichier.
  const pdf = "data:application/pdf;base64," + Buffer.from("%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj 2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj 3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 300 300]>>endobj\ntrailer<</Root 1 0 R>>").toString("base64");
  const kv = (k, v) => db.query("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [k, JSON.stringify(v)]);
  const ich = String(st.mitarbeiter[0].id);
  await kv("state:lohn", [{ id: "lo1", maId: ich, monat: "2026-11", fname: "Lohn_2026-11.pdf", fileId: "loh1", ts: "2026-12-02T08:00:00Z" }, { id: "lo2", maId: ich, monat: "2026-10", fname: "Lohn_2026-10.pdf", fileId: null, ts: "2026-11-02T08:00:00Z" },
    { id: "lo3", maId: P.fahrer, monat: "2026-11", fname: "Lohn_2026-11.pdf", fileId: "loh-weg", ts: "2026-12-02T08:00:00Z" }]);
  await kv("file:loh1", { name: "Lohn_2026-11.pdf", type: "application/pdf", data: pdf });
  const sp = (await db.query("select value from public.app_config where key = 'kv_spiegel'")).rows[0], f = [];
  for (const k of Object.keys((sp && sp.value) || {})) await db.query("select public.kv_spiegel_angleichen($1, true)", [k]).catch((e) => f.push(k + ": " + e.message.slice(0, 80)));
  return `MA-3 : ${Object.keys(P).length} personnes${f.length ? " — " + f.join(" | ") : ""}`;
};
