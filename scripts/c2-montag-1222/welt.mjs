// C2-LUECKEN-A · 22.12.2026 — LE LUNDI AVANT 05:40 : la semaine commune (planspiel-abnahme-1222/woche.mjs), remise à « tout est en ordre ce
// matin », plus un jeu de remplaçants construit exprès : trois possibles, et une raison d'exclusion par personne. Tout est inventé.
import { BAUSTELLEN, NEUE } from "../planspiel-abnahme-1222/woche.mjs";
const HEUTE = "2026-12-28", plus = (n) => { const d = new Date(`${HEUTE}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const m = (i) => ({ id: NEUE[i - 5].id, name: NEUE[i - 5].name });
export const ORT = BAUSTELLEN[0], ORT_B = BAUSTELLEN[1];
/** Enno (compte « mitarbeiter ») : Aufsicht, conducteur, un lit ; sa Schicht de lundi 07:00–15:00 = 7,5 Std. */
export const P = {
  weg: { id: "enno-sandmark", name: "Enno Sandmark" },
  gut: m(15), gut2: m(16), gut3: m(17), ohneFahrerlaubnis: m(23),           // peuvent remplacer
  unbekannt: m(21), abgelaufen: m(22), krank: m(20), urlaub: m(18), vergeben: { id: "linus-tannreich", name: "Linus Tannreich" },   // pas admissibles, chacun pour sa raison
};
/** Un compte « mitarbeiter » par remplaçant : mot de passe et rôle comme les autres comptes du banc. */
export const KONTO_ERSATZ = [P.gut, P.gut2, P.gut3].map((p, i) => ({ id: `00000000-0000-4000-8000-0000000e000${i + 1}`, email: `p-ersatz-${i + 1}@bank.test`, rolle: "Ersatz", drole: `ersatz${i + 1}`, role: "mitarbeiter", maId: p.id }));
export const GRUND_PRIVAT = "Bandscheibe Übungsbefund 4711";   // le motif privé : ne doit apparaître sur aucun autre écran
const SCHEIN = { "150 SA": "Sakra 150 SA (Übung)", "100 SI": "SiPo 100 SI (Übung)", "200 ARB": "200 Helfer (Übung)", "300 SAS": "SAS 300 (Übung)", "325 BÜP": "BÜP 325 (Übung)" };
export async function weltMontag(db) {
  const q = async (s, p) => (await db.query(s, p)).rows, alle = ["enno-sandmark", "linus-tannreich", "arvid-brachfeld", "sverre-morgental", "joris-fernbach", ...NEUE.map((x) => x.id)];
  const holen = async (k) => { const v = (await q("select value from public.app_state where key = $1", [k]))[0]?.value; return typeof v === "string" ? JSON.parse(v) : v; };
  const kv = (k, w) => q("insert into public.app_state (key, value, version) values ($1, $2, 900001) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [k, JSON.stringify(w)]);
  await q("select set_config('request.jwt.claims', '', false)");
  for (const k of KONTO_ERSATZ) { await q("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [k.id, k.email]); await q("insert into public.profiles (id, email, role, drole, mitarbeiter_id, aktiv) values ($1, $2, 'mitarbeiter', null, $3, true) on conflict (id) do update set mitarbeiter_id = excluded.mitarbeiter_id", [k.id, k.email, k.maId]); }
  await kv("state:antraege", (await holen("state:antraege")).filter((a) => !["pa-krank-1", "pa-krank-2"].includes(a.id)));   // ce matin, personne n'est encore absent
  const weg = (id) => String(id || "").includes("abwesenheit_ersatz");
  await kv("state:ketten", (await holen("state:ketten")).filter((k) => !weg(k.id)));
  const ko = await holen("state:koordination"); await kv("state:koordination", { ...ko, todos: ko.todos.filter((t) => !weg(t.id)) });
  await kv("state:anwesen", Object.fromEntries(Object.entries(await holen("state:anwesen")).filter(([, v]) => !(String(v.ts) > `${HEUTE}T00`))));
  const v = await holen("state:verwaltung"), sa = [P.gut, P.gut2, P.gut3, P.ohneFahrerlaubnis, P.unbekannt, P.abgelaufen, P.krank, m(13)];
  for (const p of sa) v.maFunktionen[p.id] = ["150 SA", "100 SI"];
  const dok = (p, tage) => ({ id: `mo-md-${p.id}`, mitarbeiterId: p.id, typId: "dt-sa", ausgestelltAm: plus(-700), ablaufAm: plus(tage), notiz: null, deletedAt: null, createdAt: new Date().toISOString(), pruefung: { status: "geprueft", wer: "Verwaltung (Übung)", am: new Date().toISOString(), notiz: null } });
  v.maDokumente.push(dok(P.gut, 300), dok(P.gut2, 300), dok(P.gut3, 300), dok(P.ohneFahrerlaubnis, 300), dok(P.abgelaufen, -4), dok(P.krank, 300));   // P.unbekannt : aucun document = « nicht erfasst »
  await kv("state:verwaltung", v);
  // Führerscheine : l'app lit un objet { maId: Akte } (fuhrpark/logic.js#fuehrerscheinStatus) ; la semaine commune pose une liste.
  const f = await holen("state:fuhrpark"), akte = (id) => ({ id: `mo-fs-${id}`, mitarbeiterId: id, nummer: `UEB-${id}`, klassen: ["B"], gueltigBis: plus(900), geprueftAm: plus(-20) });
  f.fuehrerscheine = Object.fromEntries([P.weg, P.vergeben, { id: "arvid-brachfeld" }, { id: "sverre-morgental" }, { id: "joris-fernbach" }, m(13), P.gut, P.gut2, P.gut3, P.abgelaufen, P.unbekannt].map((p) => [p.id, akte(p.id)]));
  await kv("state:fuhrpark", f);
  // Scheine und Verfügbarkeit : l'équipe est en règle ; les remplaçants chacun selon son cas.
  const schein = (id, fn, tage) => ({ id: `mo-q-${id}-${fn.replace(/ /g, "")}`, maId: id, name: SCHEIN[fn], ablauf: plus(tage) });
  const qualis = []; for (const b of BAUSTELLEN) for (const [fn, i] of b.team) qualis.push(schein(alle[i], fn, 300));
  for (const p of [P.gut, P.gut2, P.gut3, P.ohneFahrerlaubnis, P.krank]) qualis.push(schein(p.id, "150 SA", 300));
  qualis.push(schein(P.abgelaufen.id, "150 SA", -4));
  await kv("state:qualis", qualis);
  const verf = {}, ja = Object.fromEntries(Array.from({ length: 14 }, (_, i) => [plus(i), "ja"]));
  for (const p of [P.gut, P.gut2, P.gut3, P.ohneFahrerlaubnis, P.abgelaufen]) verf[p.id] = ja;   // P.unbekannt : rien de déclaré
  await kv("state:verf", verf);
  const u = await holen("state:unterkunft"), h = u.unterkuenfte.find((x) => x.baustelle === ORT.name);
  h.belegungen.push({ id: "mo-b-enno", maId: P.weg.id, name: P.weg.name, von: plus(-1), bis: plus(4), bett: "Bett 3" });
  await kv("state:unterkunft", u);
  const sp = (await q("select value from public.app_config where key = 'kv_spiegel'"))[0], fehler = [];
  for (const d of Object.keys((sp && sp.value) || {})) await q("select public.kv_spiegel_angleichen($1, true)", [d]).catch((e) => fehler.push(`${d}: ${e.message.slice(0, 80)}`));
  if (fehler.length) console.error("[montag] Spiegel", fehler);
}
