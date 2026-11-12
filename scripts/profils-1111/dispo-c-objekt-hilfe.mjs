// ============================================================
//  PROFILS 1111 · Dispo · axe C — AIDES DU GROUPE « objekt » (Fuhrpark,
//  Fahrgemeinschaft, Unterkunft, Material, Baustellen-Postfach).
//  Ne joue rien seul : semis du monde (app_state), liste de choix de la maison
//  (JosanWahl), compteurs. Importé par les sondes dispo-c-objekt-*.mjs.
//  Aucun nom de personne : les Mitarbeiter sont lus dans le monde de banc et
//  ne sortent que comme « ma0 », « ma1 » … dans les relevés.
// ============================================================
export const iso = (d) => d.toISOString().slice(0, 10);
export const heuteIso = () => iso(new Date());
export const inTagen = (n) => iso(new Date(Date.now() + n * 86400000));

/** Pose une clé KV dans le monde (avant la connexion). */
export async function saat(b, key, wert) {
  await b.lesen(`insert into public.app_state (key, value, version) values ($1, $2, 1)
    on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`, [key, JSON.stringify(wert)]);
}
/** Les Mitarbeiter du monde ({id, name}) — lus dans app:stammdaten. */
export async function mitarbeiter(b) {
  const sd = await b.kv("app:stammdaten");
  return ((sd && sd.value && sd.value.mitarbeiter) || []).map((m) => ({ id: String(m.id), name: m.name }));
}
/** Fuhrpark de banc : `n` voitures disponibles (5 places) + un permis valable pour chaque Mitarbeiter. */
export async function fuhrparkSaat(b, { n = 3 } = {}) {
  const ma = await mitarbeiter(b);
  const fahrzeuge = Array.from({ length: n }, (_, i) => ({ id: "fz-bank-" + i, kennzeichen: "BK-DC " + (100 + i), name: "Bankwagen " + i,
    typ: "auto", verbrauch: 7, tuevBis: inTagen(300), status: "verfuegbar", mitarbeiterId: null, notiz: null, createdAt: new Date(Date.now() - 4e9).toISOString() }));
  const fuehrerscheine = Object.fromEntries(ma.map((m, i) => [m.id, { nummer: "BANK-" + i, klasse: "B", gueltigBis: inTagen(900), geprueftAm: inTagen(-30), geprueftVon: "Bank", privatAuto: false }]));
  await saat(b, "state:fuhrpark", { fahrzeuge, zuordnungen: [], einstellungen: { verbrauchAuto: null, verbrauchBus: 12.5 }, ereignisse: [], kfzKosten: [], fuehrerscheine });
  return { ma, fahrzeuge };
}
/** Choisir dans une liste de la maison (JosanWahl) : `knopf` = locator du bouton `.jw-knopf`. */
export async function wahl(page, knopf, wert) {
  await knopf.scrollIntoViewIfNeeded(); await knopf.click();
  const z = page.locator(`.jw-blatt button[role=option][data-wert="${wert}"]`).first();
  await z.waitFor({ state: "visible", timeout: 15000 }); await z.click();
  await page.locator(".jw-blatt").waitFor({ state: "detached", timeout: 15000 }).catch(() => {});
}
/** La liste de choix sous une étiquette (label contenant le texte exact en tête). */
export const wahlUnter = (wurzel, etikett) => wurzel.locator("label", { hasText: etikett }).locator(".jw-knopf").first();
export const feldUnter = (wurzel, etikett) => wurzel.locator("label", { hasText: etikett }).locator("input, textarea").first();
/** Les toasts à l'écran (texte). */
export const toasts = (page) => page.evaluate(() => [...document.querySelectorAll(".toast, .toasts > *, [role=status], [role=alert]")].map((x) => x.innerText.trim().replace(/\s+/g, " ").slice(0, 200)).filter(Boolean));
/** Attendre une condition (fonction async → vrai) au plus `max` ms. */
export async function bis(fn, max = 30000, pas = 150) {
  const ende = Date.now() + max; let v;
  while (Date.now() < ende) { try { v = await fn(); if (v) return v; } catch { /* encore */ } await new Promise((r) => setTimeout(r, pas)); }
  return v || null;
}
/** Écritures KV sur une clé dans un journal (anfragen) depuis l'indice `ab`. */
export const kvSchreibungen = (k, key, ab = 0) => k.anfragen.slice(ab).filter((x) => x.schreibt && (x.key === key || (x.body || "").includes('"' + key + '"')) && !/lesen|_lesen|stand/.test(x.rpc || ""));
/** Résumé court d'une requête. */
export const kurz = (x) => `${x.st}${x.verloren ? "(perdue)" : ""} ${x.m} ${x.pfad} ${x.key}`;
/** Verdict + sortie. */
export function schlussCode(fautes) { return fautes.length ? 1 : 0; }

/** Journal des toasts d'une page (texte + type), posé une fois ; `toastsAb(page, n)` rend ceux depuis l'indice n. */
export async function toastSpur(page) {
  await page.evaluate(() => {
    if (window.__dcToasts) return; window.__dcToasts = []; const gesehen = new WeakSet();
    const lesen = () => { for (const t of document.querySelectorAll('[data-testid="toast"]')) { if (gesehen.has(t)) continue; gesehen.add(t); window.__dcToasts.push({ typ: t.getAttribute("data-typ") || "", text: t.innerText.trim().replace(/\s+/g, " ").slice(0, 240) }); } };
    new MutationObserver(lesen).observe(document.body, { childList: true, subtree: true }); lesen();
  });
}
export const toastsAb = (page, n = 0) => page.evaluate((k) => (window.__dcToasts || []).slice(k), n);
export const toastZahl = (page) => page.evaluate(() => (window.__dcToasts || []).length);
/** Prédicat : écriture KV (insert/update de la ligne app_state) sur `key`. */
export const kvSchreibt = (key) => (e) => e.schreibt && e.pfad.startsWith("app_state") && e.key === key;
/** Étiquette → champ, par expression régulière sur le début du texte de l'étiquette. */
export const wahlBei = (wurzel, re) => wurzel.locator("label").filter({ hasText: re }).locator(".jw-knopf").first();
export const feldBei = (wurzel, re) => wurzel.locator("label").filter({ hasText: re }).locator("input, textarea").first();
/** Les lignes du Verlauf (journal) envoyées par un contexte pour une action donnée. */
export const verlaufGesendet = (k, aktion, ab = 0) => k.anfragen.slice(ab).filter((x) => x.rpc === "verlauf_anhaengen" && (x.body || "").includes('"aktion":"' + aktion + '"')).length;

/** VRAI hors-ligne pour un contexte : `ctx.setOffline` ne coupe pas les requêtes déjà routées par le pilote
 *  (elles sont servies par le double) ; on pose donc une route PRIORITAIRE qui coupe le faux Supabase avant le serveur. */
export async function netz(k) {
  const z = { aus: false, gekappt: 0 };
  await k.ctx.route("https://bank.supabase.co/**", (route) => { if (!z.aus) return route.fallback(); z.gekappt++; return route.abort("internetdisconnected"); });
  return { z,
    async trennen() { z.aus = true; await k.ctx.setOffline(true); },
    async verbinden() { z.aus = false; await k.ctx.setOffline(false); for (const p of k.ctx.pages()) await p.evaluate(() => window.dispatchEvent(new Event("online"))).catch(() => {}); } };
}
/** Clic d'un menu latéral sur une page quelconque (second onglet). */
export const menueAuf = (page, n) => page.evaluate((nm) => { const b = [...document.querySelectorAll(".side button, nav.side-nav button")].find((x) => x.innerText.trim().split("\n")[0] === nm); if (!b) throw new Error("menu " + nm); b.click(); }, n);
/** Un second onglet du MÊME compte (même contexte, session partagée). */
export async function zweiterTab(b, k) {
  const page = await k.ctx.newPage(); await page.goto(b.APP); await page.waitForSelector("nav.side-nav, .side", { timeout: 120000 }); await k.ruhe();
  return page;
}
/** La file hors ligne de l'app (localStorage ausstand:schreiben) : clés en attente. */
export const fileOffen = (page) => page.evaluate(() => { try { return Object.keys(JSON.parse(localStorage.getItem("ausstand:schreiben") || "{}")); } catch { return ["?"]; } });

/** Une Unterkunft de banc (forme de `unterkunftRepository.anlegen`). */
export const hausSaat = (id, name, plaetze, extra = {}) => ({ id, name, adresse: name + "weg 1, 60000 Bankstadt", baustelle: "", entfernungKm: 0, plaetze, kostenMonat: 0,
  vertragsBeginn: "", vertragsEnde: "", kontakt: "", eigentuemer: "", notiz: "", dateien: [], typ: "", telefon: "", email: "", verfuegbarVon: "", verfuegbarBis: "",
  status: "Aktiv", betten: [], belegungen: [], zahlungen: [], ts: new Date(Date.now() - 1e9).toISOString(), ...extra });
