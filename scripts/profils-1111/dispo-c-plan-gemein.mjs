// ============================================================
//  PROFILS 1111 · Dispo · axe C · groupe « plan » — GESTES COMMUNS des sondes
//  dispo-c-plan-*.mjs (Wochenplan). N'écrit rien dans l'app ; s'appuie sur le
//  pilote commun dispo-c-lib.mjs (non modifié).
//
//  Usage : import { … } from "./dispo-c-plan-gemein.mjs";
// ============================================================
import { warte } from "./dispo-c-lib.mjs";

export const TAG = "09.11-15.11.26";       // semaine courante du monde : KW 46
export const KVKEY = "plan:week:" + TAG;
export const istPlanSchreiben = (e) => e.rpc === "plan_woche_schreiben_zeile" || e.rpc === "plan_woche_schreiben";

/** Ouvre le Wochenplan (KW 46) et pose un témoin des toasts (window.__toasts). */
export async function zumPlan(k) {
  const { page } = k;
  await page.evaluate(() => {
    if (!window.__toasts) {
      window.__toasts = [];
      const gesehen = new WeakSet();   // chaque toast compté UNE fois (deux toasts du même texte = deux entrées)
      const sehen = () => { for (const t of document.querySelectorAll("[data-testid=toast]")) { if (gesehen.has(t)) continue; gesehen.add(t); window.__toasts.push((t.getAttribute("data-typ") || "") + "|" + t.innerText.trim()); } };
      new MutationObserver(sehen).observe(document.body, { childList: true, subtree: true, characterData: true }); sehen();
    }
  });
  await page.evaluate(() => { const b = [...document.querySelectorAll(".side button, nav.side-nav button")].find((x) => x.innerText.trim().split("\n")[0] === "Disposition"); if (!b) throw new Error("menu Disposition absent"); b.click(); });
  await page.waitForSelector("button.zentrale-glied", { timeout: 60000 });
  await page.evaluate(() => { const b = [...document.querySelectorAll("button.zentrale-glied")].find((x) => x.innerText.trim().split("\n")[0] === "Wochenplan"); if (!b) throw new Error("Wochenplan absent"); b.click(); });
  await page.waitForSelector("#wp-k-0-0 .wm-card", { timeout: 120000 });
  await k.ruhe();
}
export const toasts = (k) => k.page.evaluate(() => window.__toasts || []);
/** Tout texte d'avertissement visible (toasts vus + bandeaux) qui parle d'un autre / d'un conflit. */
export async function warnungen(k) {
  const t = await toasts(k);
  const band = await k.page.evaluate(() => [...document.querySelectorAll(".offline-leiste, .ol, [data-anker*=kollision], [data-anker*=konflikt], .konflikt, .wm-konflikt, [role=alert]")].filter((x) => x.getClientRects().length).map((x) => x.innerText.trim().replace(/\s+/g, " ").slice(0, 200)));
  const re = /jemand|ander|inzwischen|zusammengef|Konflikt|Kollision|überschrieb|nicht gespeichert|gelöscht|geändert/i;
  return { toasts: t, treffer: [...t, ...band].filter((s) => re.test(s)) };
}

/** Ouvre le Kasten (block bi) au jour ti (0 = lundi). */
export async function kastenOeffnen(k, bi, ti) {
  const { page } = k;
  await page.keyboard.press("Escape").catch(() => {});
  await page.locator(`#wp-k-${bi}-${ti} .wm-card`).first().click();
  await page.waitForSelector("input[data-anker=kasten-uhrzeit]", { timeout: 30000 });
  await warte(300);
}
export const feld = (k, anker) => k.page.locator(`input[data-anker=${anker}]`).first();
/** Remplit un champ du Kasten ouvert et le quitte (Tab) : c'est le geste qui enregistre. */
export async function feldSetzen(k, anker, wert, { verlassen = true } = {}) {
  const f = feld(k, anker); await f.fill(wert); if (verlassen) await f.press("Tab");
}
export async function kastenSchliessen(k) {
  const z = k.page.getByRole("button", { name: /Zuklappen/ }); if (await z.count()) await z.first().click().catch(() => {});
}

/** L'état de la semaine en base : tables (plan_bloecke.kasten, schichten) et copie KV. Aucun nom de personne. */
export async function standLesen(b, tag = TAG) {
  const bl = await b.lesen("select b.block_index i, b.kasten, b.adresse, b.zeilen_anzahl, b.inhalt_hash h from public.plan_bloecke b join public.plan_wochen w on w.id = b.woche_id where w.tag = $1 order by b.block_index", [tag]);
  const sch = await b.lesen("select s.block_index i, s.wochentag t, s.uhrzeit_text u, s.status_v1 st, s.version v, s.sid, s.treffpunkt tp, s.notiz from public.schichten s join public.plan_wochen w on w.id = s.woche_id where w.tag = $1 order by s.block_index, s.wochentag", [tag]);
  const zuw = (await b.lesen("select count(*)::int n from public.zuweisungen z join public.schichten s on s.id = z.schicht_id join public.plan_wochen w on w.id = s.woche_id where w.tag = $1", [tag]))[0].n;
  const w = (await b.lesen("select version, struktur_hash from public.plan_wochen where tag = $1", [tag]))[0] || {};
  const kv = await b.kv("plan:week:" + tag);
  const j = (x) => (typeof x === "string" ? JSON.parse(x) : x);
  return {
    wocheVersion: Number(w.version || 0), nBloecke: bl.length, nSchichten: sch.length, nZuweisungen: zuw,
    bloecke: bl.map((x) => ({ i: x.i, kasten: j(x.kasten), adresse: x.adresse })),
    schichten: sch,
    kvVersion: kv ? kv.version : null, kvUpdated: kv ? kv.updated_at : null,
    kvBlocks: kv ? (kv.value.blocks || []) : [],
  };
}
/** Uhrzeit d'un Kasten-jour : dans la table schichten et dans la copie KV. */
export const uhr = (st, bi, ti) => ({
  tab: (st.schichten.find((s) => s.i === bi && s.t === ti) || {}).u ?? null,
  kv: ((st.kvBlocks[bi] || {}).d || [])[ti] ? st.kvBlocks[bi].d[ti][0] : null,
});
/** Nombre de personnes posées (cases non vides) dans la copie KV du Kasten-jour. */
export const personenKv = (st, bi, ti) => ((st.kvBlocks[bi] || {}).p || []).filter((z) => z[ti] && (z[ti][0] || z[ti][1])).length;

export const kurz = (x, n = 300) => String(x == null ? "" : x).slice(0, n);
/** Journal court des écritures du plan d'un contexte (sans corps). */
export const planSchreibungen = (k, ab = 0) => k.anfragen.slice(ab).filter(istPlanSchreiben).map((x) => ({ st: x.st, verloren: !!x.verloren, ok: /"ok":\s*true/.test(x.antwort || ""), code: (/"code":\s*"([^"]+)"/.exec(x.antwort || "") || [])[1] || null, kv: (/"kv":\s*"([^"]+)"/.exec(x.antwort || "") || [])[1] || null }));
