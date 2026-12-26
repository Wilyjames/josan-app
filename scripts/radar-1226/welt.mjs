// DIE ERFUNDENE WELT DES RADARS (Z4, 26.12.2026) : acht Abweichungen (drei dürfen NICHT erscheinen), ein Arbeitsunfall seit fünf Tagen, ein Sicherheitsrisiko.
import { weltMitEchtzeit } from "../echtzeit-1226/geraete.mjs";
const vor = (n) => new Date(Date.now() - n * 864e5).toISOString(), tag = (n) => vor(n).slice(0, 10), pause = (ms) => new Promise((r) => setTimeout(r, ms));
export async function radarWelt() {
const w = await weltMitEchtzeit({ mehr: (process.env.MEHR || "").split(",").filter(Boolean) });
const enno = (await w.q("select id from public.profiles where mitarbeiter_id = 'enno-sandmark'"))[0].id, KEY = "state:nichtkonformitaeten";
const nk = (id, titel, x) => ({ id, titel, herkunft: "kontrolle", schwere: "mittel", erfasstAm: vor(9), erfasstVon: "Bank", massnahmen: [], ...x }), bew = { bewertung: { text: "Bank", am: vor(8), von: "Bank" } }, m = (x) => ({ id: "m1", art: "korrektur", text: "Zaun setzen", verantwortlich: "Enno Sandmark", ...x });
const NK = [nk("nk-neu", "Neu ohne Bewertung", {}), nk("nk-ohne", "Bewertet ohne Massnahme", bew), nk("nk-frist", "Massnahme zu spaet", { ...bew, massnahmen: [m({ frist: tag(3) })] }), nk("nk-ohnefrist", "Massnahme ohne Frist", { ...bew, massnahmen: [m({})] }),
  nk("nk-wirkt", "Wirkung nicht geprueft", { ...bew, massnahmen: [m({ frist: tag(3), gemeldetAm: vor(2) })] }), nk("nk-fehl", "Korrektur hat nicht gewirkt", { ...bew, massnahmen: [m({ frist: tag(5), gemeldetAm: vor(4) })], wirksamkeit: { wirksam: false, am: vor(1), von: "Bank" } }),
  nk("nk-zukunft", "Massnahme laeuft noch", { ...bew, massnahmen: [m({ frist: tag(-6) })] }), nk("nk-zu", "Geschlossen", { ...bew, abschluss: { am: vor(1), von: "Bank" } })];
const nkSetzen = async (l) => { const r = await w.q("update public.app_state set value = $2, version = version + 1, updated_at = now() where key = $1 returning version", [KEY, JSON.stringify(l)]); if (!r.length) await w.q("insert into public.app_state (key, value, version) values ($1, $2, 1)", [KEY, JSON.stringify(l)]); await w.q("insert into public.app_state_signal (key, version) values ($1, 1) on conflict (key) do update set version = app_state_signal.version + 1", [KEY]).catch((e) => console.error("[signal]", e.message)); };
await nkSetzen(NK);
const unfall = (await w.q("insert into public.arbeitsunfaelle (id, profil, ma_id, ma_name, unfall_am, baustelle, hergang, koerperteil, erste_hilfe, arbeitsunfaehig) values (gen_random_uuid(), $1, 'enno-sandmark', 'Enno Sandmark', $2, 'Musterstadt Gbf', 'Probe', 'Hand', true, true) returning id", [enno, vor(5)]))[0].id;
await w.q("insert into public.zwilling_fakten (id, quelle, herkunft, regel, objekt_art, objekt_ref, titel, schwere, inhaber, geschuetzt) values ('ereignis:sicherheitsrisiko:baustelle:musterstadt', 'ereignis', 'sicherheitsrisiko', 'sicherheitsrisiko', 'baustelle', 'musterstadt', 'Sicherheitsrisiko gemeldet — sofort prüfen', 'rot', array['chefin'], false)").catch((e) => console.error("[risiko]", e.message));
return Object.assign(w, { NK, nkSetzen, unfall });
}
/** Die Lage, frisch geladen, alle Abschnitte offen. */
export async function radarOeffnen(s) {
  await s.geh("/lage"); await s.ruhig(20000, 2000); await s.page.waitForSelector("details[data-dimension=radar]", { state: "attached", timeout: 20000 }).catch(() => {});
  for (let i = 0; i < 3; i++) { await s.page.evaluate(() => document.querySelectorAll("details:not([open])").forEach((x) => { x.open = true; })); await pause(300); }
  await s.page.evaluate(() => document.querySelectorAll("details[data-dimension=radar] h4 button[aria-expanded=false]").forEach((x) => x.click())); await pause(200);   // « Alle zeigen »
}
