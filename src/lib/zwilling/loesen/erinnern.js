// ============================================================
//  DER ZWILLING LÖST · ERINNERN (JUMEAU-1, 24.12.2026) — une cloche par PERSONNE, qui nomme toutes ses choses. Pour toute cause qui rappelle.
//  La porte du serveur est à Z1 (20261224016000 : zwilling_erinnern_1224, …_lesen, …_zurueck) : qui a rappelé et quand se lit pour tout le bureau, double clic avalé, retour possible.
//  Tant qu'elle manque au serveur : la même cloche groupée par la porte de toujours (notificationsRepository.sende), sans « qui et quand ».
//  Aucun cran ne monte (erinnerungsStufe mène à la retenue sur salaire : seul l'écran Kraftstoff le monte, un par un).
// ============================================================
import { nichts, uhr, viele } from "./vertrag.js";

const L = (l) => (Array.isArray(l) ? l : []), txt = (v) => String(v ?? "").trim();
const FEHLT = (e, status) => !!e && (e.code === "PGRST202" || e.code === "42883" || status === 404);
const sb = async () => (await import("../../../supabase.js")).supabase, demo = async () => (await import("../../storage.js")).DEMO === true;
const glocken = async () => (await import("../../../modules/notifications/repository.js")).notificationsRepository;
const lauf = () => (globalThis.crypto && crypto.randomUUID ? crypto.randomUUID() : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) => (+c ^ ((Math.random() * 16) >> (+c / 4))).toString(16)));
async function rpc(name, args) { const { data, error, status } = await (await sb()).rpc(name, args); if (FEHLT(error, status)) return { fehlt: true }; if (error) throw new Error(txt(error.message) || "Der Server hat nicht geantwortet."); return { data }; }

/** La cloche d'une personne, comme le serveur la compose. */
export function glockeVon(meldung, zeilen) {
  const n = zeilen.length, t = zeilen.map((z) => txt(z.text)).filter(Boolean), l = [txt(meldung.kopf), ...t.slice(0, 12).map((x) => `• ${x}`), t.length > 12 ? `und ${t.length - 12} weitere` : ""].filter(Boolean);
  return { titel: n === 1 ? meldung.titel : txt(meldung.titel_mehr || `${meldung.titel} ({n})`).replace("{n}", n), text: l.join("\n") };
}
/**
 * @param zeilen [{ ding, an: "ma:<id>" | "konto:<uuid>" | "dispo:<profil>", name, text?, glocke? }]   glocke : l'id que l'app retire quand la chose est réglée
 * @param meldung { typ, prioritaet, titel, titel_mehr, kopf, ziel }
 * @returns ERGEBNIS du contrat ; `gesendet` : les lignes parties
 */
export async function erinnern({ ursache, zeilen, meldung, nicht = [] }, wer) {
  const l = L(zeilen); if (!l.length) return { ...nichts([], (nicht[0] || [])[1] || "Hier ist niemand zu erinnern."), nicht, gesendet: [] };
  const name = new Map(l.map((z) => [z.an, z.name || ""])); if (await demo()) return ohnePorte({ ursache, l, meldung, nicht, name }, wer);
  const getan = new Set(), an = new Set(), ohne = new Set(), nein = [], laeufe = []; let am = null, fehler = "";
  for (const teil of stuecke(l)) {   // la porte prend 500 lignes : une personne n'est jamais coupée en deux
    const id = lauf(); let r; try { r = await rpc("zwilling_erinnern_1224", { p_lauf: id, p_ursache: ursache, p_dinge: teil.map(({ ding, an: a, text, glocke }) => ({ ding, an: a, ...(text ? { text } : {}), ...(glocke ? { glocke } : {}) })), p_meldung: meldung }); } catch (e) { if (!laeufe.length && !nein.length) throw e; fehler = txt(e.message); break; }
    if (r.fehlt) return ohnePorte({ ursache, l, meldung, nicht, name }, wer);
    const d = r.data || {}, da = new Set(L(d.erinnert)), weg = new Map(L(d.nicht).map((x) => [x[0], x])); if (da.size) laeufe.push(d.lauf || id); am = am || (d.am ? new Date(d.am) : null);
    for (const z of teil) if (da.has(z.ding)) { getan.add(z.ding); an.add(z.an); } for (const a of L(d.ohne_konto)) ohne.add(a);
    for (const [x, [, g, a, von]] of weg) if (!da.has(x)) nein.push([x, g === "gerade_erinnert" ? `${von || "Jemand"} hat gerade erinnert, ${uhr(new Date(a))}.` : "Keine erreichbare Person dazu gefunden."]);
  }
  const g = [...getan], rest = fehler ? [...new Set(l.map((z) => z.ding))].filter((x) => !getan.has(x) && !nein.some(([y]) => y === x)).map((x) => [x, fehler]) : [], ab = [...nicht, ...nein.filter(([x]) => !getan.has(x)), ...rest], worte = (m) => [...m].map((a) => name.get(a)).filter(Boolean);
  return { getan: g, nicht: ab, gesendet: l.filter((z) => getan.has(z.ding)), namen: worte(an), hinweis: g.length ? ohneSatz(worte(ohne), an.size) : "", text: g.length ? satz(an.size, worte(an), am || wer.jetzt) : (ab[0] || [])[1] || "Es wurde nichts gesendet.", zurueck: g.length ? { porte: "erinnernZurueck", args: { laeufe, dinge: g } } : null };
}
/** Par personne entière, 500 lignes au plus par appel. */
export function stuecke(l, max = 500) {
  const je = new Map(); for (const z of l) je.set(z.an, [...(je.get(z.an) || []), z]); const aus = [[]]; for (const z of je.values()) for (let i = 0; i < z.length; i += max) { const t = z.slice(i, i + max); if (aus.at(-1).length + t.length > max && aus.at(-1).length) aus.push([]); aus.at(-1).push(...t); } return aus.filter((x) => x.length);
}
/** « 6 Personen erinnert, 23:12 » ; une seule : son nom. */
const satz = (n, namen, am) => `${n === 1 && namen[0] ? namen[0] : viele(n, "Person", "Personen")} erinnert, ${uhr(am)}`;
/** Sans compte dans l'app, la cloche va à la Verwaltung : c'est dit, avec les noms. */
const ohneSatz = (ohne, n) => (!ohne.length ? "" : ohne.length === n ? "Ohne Zugang zur App. Die Verwaltung hat die Nachricht und gibt sie weiter." : `Ohne Zugang zur App: ${ohne.slice(0, 5).join(", ")}${ohne.length > 5 ? ` und ${ohne.length - 5} weitere` : ""}. Die Verwaltung hat die Nachricht und gibt sie weiter.`);

async function ohnePorte({ ursache, l, meldung, nicht, name }, wer) {
  const repo = await glocken(), je = new Map(), ab = []; for (const z of l) je.set(z.an, [...(je.get(z.an) || []), z]); const getan = new Set(), namen = [], gesendet = [], idsG = [];
  for (const [an, z] of je) {
    const id = `zw-erinnern:${ursache}:${an}`; try { await repo.sende({ id, an, typ: meldung.typ, prioritaet: meldung.prioritaet, ...glockeVon(meldung, z), ziel: meldung.ziel }); idsG.push(id); namen.push(name.get(an)); for (const x of z) { getan.add(x.ding); gesendet.push(x); } } catch (e) { for (const x of z) ab.push([x.ding, txt(e && e.message) || "Nicht gesendet."]); }
  }
  const g = [...getan]; return { getan: g, nicht: [...nicht, ...ab.filter(([d]) => !getan.has(d))], gesendet, namen: namen.filter(Boolean), text: g.length ? satz(idsG.length, namen.filter(Boolean), wer.jetzt) : (ab[0] || nicht[0] || [])[1] || "Es wurde nichts gesendet.", zurueck: g.length ? { porte: "erinnernZurueck", args: { glocken: idsG, dinge: g } } : null };
}
/** Le retour : les cloches s'en vont ; celles déjà lues sont dites. */
export async function erinnernZurueck({ laeufe, glocken: ohne, dinge }, wer) {
  if (ohne) { const r = await glocken(); for (const g of ohne) await r.zurueckziehen(g); return { getan: dinge, nicht: [], text: `Erinnerung zurückgenommen, ${uhr(wer.jetzt)}`, zurueck: null }; }
  let g = 0; for (const id of L(laeufe)) { const { data, fehlt } = await rpc("zwilling_erinnern_zurueck_1224", { p_lauf: id }); if (fehlt) return nichts(dinge, "Das lässt sich gerade nicht zurücknehmen."); g += (data && data.schon_gelesen) || 0; }
  return { getan: dinge, nicht: [], text: `Erinnerung zurückgenommen, ${uhr(wer.jetzt)}${g ? `. ${viele(g, "Person hatte", "Personen hatten")} sie schon gelesen.` : ""}`, zurueck: null };
}
/** { [ding]: { am, von, wort } } : le dernier rappel de chaque chose, pour tout le bureau ; {} si le serveur ne le sait pas. */
export async function erinnertLesen(ursache, dinge) {
  const aus = {}; if (!dinge.length || await demo()) return aus;
  try { const { data } = await rpc("zwilling_erinnert_lesen_1224", { p_ursache: ursache, p_dinge: dinge.slice(0, 2000) }); for (const x of L(data)) aus[x.ding] = { am: x.am, von: x.von, mal: x.mal, wort: `erinnert, ${wann(new Date(x.am))}` }; } catch (e) { console.warn("[zwilling-loesen] erinnert", e && e.message); }
  return aus;
}
/** « 23:12 » aujourd'hui, sinon « 23.12., 23:12 » */
export function wann(d, jetzt = new Date()) { const t = (x) => x.toLocaleDateString("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit" }); return t(d) === t(jetzt) ? uhr(d) : `${t(d)}, ${uhr(d)}`; }
