// ============================================================
//  PROFILS 1111 · Dispo · axe C · groupe « komm » — AIDES COMMUNES des sondes
//  dispo-c-komm-*.mjs (aucune sonde par elle-même ; ne s'exécute pas seule).
//  Ce qui est ici : ouvrir Kommunikation › Team, ouvrir une ligne de la liste
//  des fils, écrire dans la saisie, compter, sortir (0 vert, 1 rouge, 2 banc cassé).
// ============================================================
import { warte, relevé, kaputt } from "./dispo-c-lib.mjs";

/** Clique le premier élément `sel` dont la 1re ligne de texte est `txt`. */
export const klickText = (page, sel, txt) => page.evaluate(([s, t]) => {
  const alle = [...document.querySelectorAll(s)];
  const x = alle.find((e) => (e.innerText || "").trim().split("\n")[0] === t);
  if (!x) throw new Error("introuvable « " + t + " » dans " + s + " — vus : " + alle.map((e) => (e.innerText || "").trim().split("\n")[0]).slice(0, 40).join(" | "));
  x.click();
}, [sel, txt]);

/** Kommunikation › Team : la maquette `.teamapp` est montée et calme. */
export async function teamOeffnen(k) {
  await k.menue("Kommunikation"); await k.ruhe(800, 15000);
  await klickText(k.page, "button.zentrale-glied, main button", "Team");
  await k.page.waitForSelector(".teamapp", { timeout: 60000 });
  await k.page.waitForSelector(".teamapp button.row", { timeout: 60000 });
  await k.ruhe(1500, 30000);
}

/** Ouvre une ligne de la liste des fils (Ganzes Team, Schwarzes Brett, un collègue …). */
export async function zeileOeffnen(k, titel) {
  await klickText(k.page, ".teamapp button.row", titel);
  await k.ruhe(1000, 20000);
}

/** Les libellés des lignes de la liste. */
export const zeilen = (k) => k.page.evaluate(() => [...document.querySelectorAll(".teamapp button.row")].map((e) => e.innerText.trim().split("\n")[0]));

/** Texte visible de la maquette Team. */
export const teamText = (k) => k.page.evaluate(() => { const t = document.querySelector(".teamapp"); return t ? t.innerText : ""; });

/** Boutons / champs visibles (exploration). */
export const knoepfe = (k, wurzel = ".teamapp") => k.page.evaluate((w) => [...document.querySelectorAll(w + " button, " + w + " textarea, " + w + " input, " + w + " select")]
  .map((x) => x.tagName + "." + String(x.className).slice(0, 30) + "#" + x.id + "[" + (x.getAttribute("aria-label") || x.title || x.placeholder || x.innerText || "").trim().slice(0, 30).split("\n").join("/") + "]" + (x.disabled ? "(dis)" : ""))
  .filter((s) => !/\[.{1,3}\]$/.test(s)).join(" ; "), wurzel);

/** Les toasts à l'écran (la personne est-elle prévenue ?). */
export const toasts = (k) => k.page.evaluate(() => [...document.querySelectorAll(".toast, [role=status], [role=alert], .toasts > *")].map((e) => (e.innerText || "").trim()).filter(Boolean));

/** Observe les toasts au fil de l'eau (ils disparaissent) : pose un MutationObserver. */
export async function toastsMitschreiben(k) {
  await k.page.evaluate(() => {
    if (window.__dcToasts) return; window.__dcToasts = [];
    const seh = () => { for (const e of document.querySelectorAll(".toast, [role=alert], [role=status]")) { const t = (e.innerText || "").trim(); if (t && !window.__dcToasts.includes(t)) window.__dcToasts.push(t); } };
    new MutationObserver(seh).observe(document.body, { childList: true, subtree: true, characterData: true }); seh();
  });
}
export const toastsGesehen = (k) => k.page.evaluate(() => window.__dcToasts || []);

/** Attend qu'une condition (fonction async → vrai) tienne, au plus `max` ms. */
export async function bis(fn, max = 20000, schritt = 150) {
  const ende = Date.now() + max; let v;
  while (Date.now() < ende) { v = await fn(); if (v) return v; await warte(schritt); }
  return v;
}

/** Fin commune : imprime, écrit le relevé, sort. `fautes` = liste de chaînes. */
export async function ende(b, nom, mesures, fautes, nichtGespielt = []) {
  console.log("\n=== " + nom + " ===");
  console.log(JSON.stringify(mesures, null, 1));
  if (nichtGespielt.length) console.log("NON JOUÉ : " + nichtGespielt.join(" ; "));
  console.log(fautes.length ? "ROUGE — " + fautes.length + " faute(s) :\n - " + fautes.join("\n - ") : "VERT — aucune faute");
  relevé(nom, { mesures, fautes, non_joue: nichtGespielt, hotes_etrangers: b.fremd.length });
  await b.schluss();
  process.exit(fautes.length ? 1 : 0);
}

export const fang = (w) => (e) => kaputt(w, e);
