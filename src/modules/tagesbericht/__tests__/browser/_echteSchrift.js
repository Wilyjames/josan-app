// ============================================================
//  LA VRAIE POLICE DE L'APP POUR LES SCÈNES DE CAPTURE (DOK 14.12) : le <style> d'index.html (--jf = Inter, échelle --fs-*),
//  la feuille de l'app (styles.js) et /fonts/inter.css (public/fonts, servi par le serveur de dev), puis document.fonts.ready.
//  Sans ce passage, une scène rend en police par défaut (Times) : une capture qui ment sur la typographie.
// ============================================================
import { css } from "../../../../styles.js";

export async function echteSchrift() {
  const html = await (await fetch("/index.html")).text();
  const kopf = /<style>([\s\S]*?)<\/style>/.exec(html);
  if (kopf) { const s = document.createElement("style"); s.dataset.quelle = "index.html"; s.textContent = kopf[1]; document.head.appendChild(s); }
  const app = document.createElement("style"); app.dataset.quelle = "styles.js"; app.textContent = css; document.head.appendChild(app);
  await new Promise((fertig) => { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "/fonts/inter.css"; l.onload = fertig; l.onerror = fertig; document.head.appendChild(l); });
  await Promise.all([document.fonts.load("400 1rem Inter"), document.fonts.load("600 1rem Inter"), document.fonts.load("700 1rem Inter")]).catch(() => {});
  await document.fonts.ready;
}
/** Après le rendu : les fontes des textes peints sont chargées, la scène se déclare prête (data-schrift="inter" si Inter est là). */
export async function bereitMelden(wurzel) {
  await document.fonts.ready;
  wurzel.dataset.schrift = document.fonts.check("1rem Inter") ? "inter" : "ersatz";
  wurzel.dataset.szene = "bereit";
}
