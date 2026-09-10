// ============================================================
//  VT2609 · CE QUE LES SONDES vt2609-* PARTAGENT — l'oracle, le monde, les
//  lecteurs de montants. 10.09.2026. Copie de _vt10f-gemeinsam.mjs pointant
//  sur le second monde du cahier complet (15 Mitarbeiter m01…m15, 7
//  Baustellen B01…B07, même fenêtre 24.09→07.10.2026).
//
//  L'oracle (src/__tests__/vt2609/welt/orakel.json) est DÉRIVÉ des moteurs par
//  les bancs à blanc ; le monde (datensatz.json) est ce que le semis versera
//  dans staging. Aucune sonde vt2609-* ne sème ni n'écrit : elles relisent
//  l'écran et le comparent à l'oracle.
// ============================================================
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { assurerAdministrator, aufDerMaison } from "./_a9-navi.mjs";

const lis = (rel) => JSON.parse(readFileSync(fileURLToPath(new URL(rel, import.meta.url)), "utf8"));
export const ORAKEL = lis("../../../../src/__tests__/vt2609/welt/orakel.json");
export const DATENSATZ = lis("../../../../src/__tests__/vt2609/welt/datensatz.json");
export const NAME = Object.fromEntries((DATENSATZ.mitarbeiter || []).map((m) => [m.id, m.name]));
export const BAUSTELLE = Object.fromEntries((DATENSATZ.baustellen || []).map((b) => [b.key, b.name]));
/** Les quinze ids (m01…m15) et les sept keys (B01…B07) du monde — jamais recopiés en dur ailleurs. */
export const MA_IDS = (DATENSATZ.mitarbeiter || []).map((m) => m.id);
export const KEYS = (DATENSATZ.baustellen || []).map((b) => b.key);

/** « 2915,20 € » — l'écran n'écrit pas de séparateur de milliers. */
export const eur = (n) => new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR", useGrouping: false }).format(Number(n)).replace(/[  ]/g, " ");
export const norm = (t) => String(t || "").replace(/[\s  ]+/g, " ").trim();
/** Un montant lu à l'écran, en nombre : « 20.000,00 € » → 20000 ; « −25,00 € » → -25. */
export function zahl(t) {
  const s = norm(t).replace(/[−–]/g, "-").replace(/[^0-9,.\-]/g, "");
  if (!s) return null;
  const sansPunkt = s.includes(",") ? s.replace(/\./g, "").replace(",", ".") : s;
  const n = Number(sansPunkt);
  return Number.isFinite(n) ? n : null;
}
/** « 2025,00 € » se lit-il dans le texte, quel que soit le blanc devant € ? */
export const hatBetrag = (txt, n) => new RegExp(Number(n).toFixed(2).replace(".", ",") + "[" + String.fromCharCode(32, 160, 8239) + "]*€").test(String(txt || ""));
export const gleich = (a, b, eps = 0.005) => a != null && b != null && Math.abs(Number(a) - Number(b)) < eps;

/** Le texte visible de la page, blancs normalisés. */
export const seitenText = (page) => page.evaluate(() => {
  const c = document.querySelector(".content") || document.querySelector(".main") || document.body;
  return (c.innerText || "").replace(/\s+/g, " ");
});

/** Le début commun : la maison, puis Administrator. Rend false si la session manque. */
export async function anfang(page, o) {
  await page.goto(o.base, { waitUntil: "networkidle2" });
  const maison = await aufDerMaison(page, o);
  o.ok(maison.ok, `session connectée${maison.ok ? "" : " — " + maison.grund}`);
  if (!maison.ok) return false;
  o.ok(await assurerAdministrator(page, o), "Administrator actif");
  return true;
}

/** Les lignes d'une table dont l'en-tête contient `kopfMuster` : chaque ligne = cellules texte. */
export const tabelleLesen = (page, kopfMuster) => page.evaluate((muster) => {
  const re = new RegExp(muster, "i");
  const t = [...document.querySelectorAll("table")].find((x) => re.test((x.querySelector("thead") || {}).innerText || ""));
  if (!t) return null;
  const kopf = [...t.querySelectorAll("thead th")].map((th) => th.innerText.replace(/\s+/g, " ").trim());
  const zeilen = [...t.querySelectorAll("tbody tr")].map((tr) => [...tr.querySelectorAll("td,th")].map((td) => td.innerText.replace(/\s+/g, " ").trim()));
  return { kopf, zeilen };
}, kopfMuster);
