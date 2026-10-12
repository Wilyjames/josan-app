// AUTO-CONTRÔLE DE LA MESURE D'HARMONIE.
//
// L'essai de calibrage rend « OK » partout. Un auditeur qui ne trouve jamais
// rien ne prouve rien : avant de produire quatre cents lignes, on FABRIQUE
// chaque défaut dans la page et on exige que la mesure le voie. Même code de
// mesure que l'auditeur (mesure.mjs), sur un vrai écran de l'app.
import { chromium } from "@playwright/test";
import { resolve, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const W = resolve(fileURLToPath(import.meta.url), "../../../../..");
const seite = await import(pathToFileURL(join(W, "scripts/v10/lauf4/ecran/seite.mjs")).href);
const { mesurerDansLaPage } = await import("./mesure.mjs");

const BASE = "http://lauf4.staging.localhost:4609";
const ETAT = "C:/Users/wilfr/JosanV10/lauf4-state/p-rolle-einsatzleiter.json";

const essais = [
  {
    nom: "hors_cadre (a moitie dehors, hors defileur)",
    poser: () => {
      const d = document.createElement("div");
      d.id = "m3-essai-hors";
      d.textContent = "je depasse";
      d.setAttribute("style", `position:absolute;left:${window.innerWidth - 40}px;top:120px;width:300px;height:40px;background:#c00;z-index:9`);
      document.body.appendChild(d);
    },
    attendu: (m) => m.hors.some((h) => /m3-essai-hors/.test(h.el)),
  },
  {
    nom: "texte_tronque (ellipsis, sans title)",
    poser: () => {
      const d = document.createElement("div");
      d.id = "m3-essai-tronque";
      d.textContent = "un libelle beaucoup trop long pour la place qu on lui laisse ici";
      d.setAttribute("style", "position:absolute;left:10px;top:180px;width:60px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;background:#eee;z-index:9");
      document.body.appendChild(d);
    },
    attendu: (m) => m.tronques.some((t) => /m3-essai-tronque/.test(t.el)),
  },
  {
    nom: "libelle_vide (bouton sans texte ni aria-label)",
    poser: () => {
      const b = document.createElement("button");
      b.id = "m3-essai-vide";
      b.setAttribute("style", "position:absolute;left:10px;top:240px;width:40px;height:30px;z-index:9");
      document.body.appendChild(b);
    },
    attendu: (m) => m.vides.some((v) => /m3-essai-vide/.test(v.el)),
  },
  {
    nom: "mot_suspect undefined",
    poser: () => {
      const d = document.createElement("div");
      d.textContent = "Stand: undefined Stunden";
      d.setAttribute("style", "position:absolute;left:10px;top:300px;z-index:9");
      document.body.appendChild(d);
    },
    attendu: (m) => Boolean(m.mots.undefined),
  },
  {
    nom: "mot_suspect [object Object]",
    poser: () => {
      const d = document.createElement("div");
      d.textContent = "Baustelle: [object Object]";
      d.setAttribute("style", "position:absolute;left:10px;top:330px;z-index:9");
      document.body.appendChild(d);
    },
    attendu: (m) => Boolean(m.mots.objectObject),
  },
  {
    nom: "mot_suspect NaN",
    poser: () => {
      const d = document.createElement("div");
      d.textContent = "Summe: NaN EUR";
      d.setAttribute("style", "position:absolute;left:10px;top:360px;z-index:9");
      document.body.appendChild(d);
    },
    attendu: (m) => Boolean(m.mots.NaN),
  },
  {
    nom: "cle i18n brute",
    poser: () => {
      const d = document.createElement("div");
      d.textContent = "plan.woche.titel";
      d.setAttribute("style", "position:absolute;left:10px;top:390px;z-index:9");
      document.body.appendChild(d);
    },
    attendu: (m) => Boolean(m.mots.cleI18n),
  },
  {
    // Le sombre (ordre du 12.10) : un texte gris sur fond gris passe WCAG AA.
    nom: "contraste_faible (gris sur gris, ratio ~1,6)",
    poser: () => {
      const d = document.createElement("div");
      d.id = "m3-essai-contraste";
      d.textContent = "un texte qui se devine a peine";
      d.setAttribute("style", "position:absolute;left:10px;top:700px;width:260px;background:#6b6b6b;color:#8a8a8a;font-size:14px;z-index:9");
      document.body.appendChild(d);
    },
    attendu: (m) => m.contrastes.some((c) => /m3-essai-contraste/.test(c.el) && c.ratio < c.seuil),
  },
  {
    nom: "couleur_en_dur posee EN LIGNE par le composant",
    poser: () => {
      const d = document.createElement("div");
      d.id = "m3-essai-dur";
      d.textContent = "une couleur qui ne suit aucun theme";
      d.setAttribute("style", "position:absolute;left:10px;top:730px;color:#B45A1B;background:#ffffff;z-index:9");
      document.body.appendChild(d);
    },
    attendu: (m) => m.dur.some((d) => /m3-essai-dur/.test(d.el)),
  },
  {
    // L'indecidable se COMPTE, il ne se declare pas vert : un texte sur image
    // de fond n'a pas de contraste calculable.
    // Ce qui est garanti : un contraste NON CALCULABLE n'est jamais declare
    // fautif. Le releve des indecidables est plafonne (l app en porte des
    // dizaines), donc on ne cherche pas l essai dedans : on exige qu il soit
    // ABSENT des contrastes et que le compte des indecidables ne soit pas nul.
    nom: "texte sur IMAGE de fond — jamais compte en contraste faible",
    poser: () => {
      const w = document.createElement("div");
      w.setAttribute("style", "position:absolute;left:10px;top:760px;width:200px;background-image:url(data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7);z-index:9");
      const d = document.createElement("span");
      d.id = "m3-essai-image";
      d.textContent = "texte pose sur une image";
      w.appendChild(d);
      document.body.appendChild(w);
    },
    attendu: (m) => !m.contrastes.some((c) => /m3-essai-image/.test(c.el)) && m.nb_indecidables > 0,
  },
  {
    nom: "defilement_horizontal_page",
    poser: () => {
      const d = document.createElement("div");
      d.id = "m3-essai-large";
      d.setAttribute("style", "width:5000px;height:8px;background:#0c0");
      document.body.appendChild(d);
    },
    attendu: (m) => m.page_scroll_x > 1,
  },
  {
    nom: "placeholder {{...}} non substitue",
    poser: () => {
      const d = document.createElement("div");
      d.textContent = "Willkommen {{name}}";
      d.setAttribute("style", "position:absolute;left:10px;top:420px;z-index:9");
      document.body.appendChild(d);
    },
    attendu: (m) => Boolean(m.mots.placeholder),
  },
];

// Ce qui doit RESTER muet : les trois faux positifs du calibrage.
const nonEssais = [
  {
    nom: "tiroir RANGE entierement dehors — doit rester muet",
    poser: () => {
      const d = document.createElement("aside");
      d.id = "m3-essai-tiroir";
      d.textContent = "tiroir";
      d.setAttribute("style", `position:fixed;left:${window.innerWidth + 20}px;top:0;width:320px;height:400px;background:#09c;z-index:9`);
      document.body.appendChild(d);
    },
    attendu: (m) => !m.hors.some((h) => /m3-essai-tiroir/.test(h.el)),
  },
  {
    nom: "table large DANS un defileur — doit rester muette",
    poser: () => {
      const w = document.createElement("div");
      w.setAttribute("style", "position:absolute;left:10px;top:470px;width:200px;overflow-x:auto;z-index:9");
      const t = document.createElement("div");
      t.id = "m3-essai-table";
      t.textContent = "colonnes larges";
      t.setAttribute("style", "width:3000px;height:30px;background:#fc0");
      w.appendChild(t);
      document.body.appendChild(w);
    },
    attendu: (m) => !m.hors.some((h) => /m3-essai-table/.test(h.el)),
  },
  {
    // La garde du Tutorial (ordre du 12.10) : condamné, donc jamais mesuré.
    // Sans cet essai, je dirais que la garde est là sans montrer qu'elle mord.
    nom: "mot suspect DANS le Tutorial condamne — doit rester muet",
    poser: () => {
      const h = document.createElement("div");
      h.setAttribute("data-anker", "tutorial.essai-m3");
      h.setAttribute("style", "position:absolute;left:10px;top:560px;z-index:9");
      h.textContent = "Kapitel: undefined — [object Object]";
      document.body.appendChild(h);
    },
    attendu: (m) => !m.mots.undefined && !m.mots.objectObject,
  },
  {
    nom: "element coupe DANS le Tutorial condamne — doit rester muet",
    poser: () => {
      const h = document.createElement("div");
      h.className = "tutorial-leiste";
      h.setAttribute("style", "position:absolute;left:10px;top:600px;width:40px;height:40px;z-index:9");
      const d = document.createElement("div");
      d.id = "m3-essai-tut-hors";
      d.textContent = "je depasse dans le tutorial";
      d.setAttribute("style", `position:absolute;left:${window.innerWidth - 30}px;top:0;width:300px;height:30px;background:#c0c`);
      h.appendChild(d);
      document.body.appendChild(h);
    },
    attendu: (m) => !m.hors.some((x) => /m3-essai-tut-hors/.test(x.el)),
  },
  {
    // Le patron du lecteur d'ecran (M6, 12.10) : 1x1 px, clip rect(0 0 0 0),
    // nowrap. Il deborde de lui-meme par construction et personne ne le voit.
    nom: "patron sr-only (1x1 px, clip rect(0 0 0 0)) — doit rester muet",
    poser: () => {
      const d = document.createElement("h3");
      d.id = "m3-essai-sronly";
      d.textContent = "Kunden — un titre que seul le lecteur d ecran entend";
      d.setAttribute("style", "position:absolute;left:10px;top:640px;width:1px;height:1px;white-space:nowrap;overflow:hidden;clip:rect(0 0 0 0);z-index:9");
      document.body.appendChild(d);
    },
    attendu: (m) => !m.tronques.some((t) => /m3-essai-sronly/.test(t.el)) && !m.hors.some((h) => /m3-essai-sronly/.test(h.el)),
  },
  {
    nom: "texte coupe MAIS avec title — doit rester muet",
    poser: () => {
      const d = document.createElement("div");
      d.id = "m3-essai-title";
      d.textContent = "un autre libelle beaucoup trop long pour sa place";
      d.setAttribute("title", "un autre libelle beaucoup trop long pour sa place");
      d.setAttribute("style", "position:absolute;left:10px;top:520px;width:60px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;z-index:9");
      document.body.appendChild(d);
    },
    attendu: (m) => !m.tronques.some((t) => /m3-essai-title/.test(t.el)),
  },
];

let nav = null;
let rates = 0;
try {
  nav = await chromium.launch({ channel: "chrome", headless: true });
  const ctx = await nav.newContext({ storageState: ETAT, viewport: { width: 1366, height: 768 }, reducedMotion: "reduce", locale: "de-DE" });
  await ctx.route("**/*", async (route) => {
    const r = route.request();
    const u = r.url();
    if (r.method() === "GET" || r.method() === "HEAD" || !/supabase\.co/.test(u)) return route.continue();
    if (/\/auth\/v1\/|\/rpc\/[a-z_]*lesen$/.test(u.replace(/\?.*/, ""))) return route.continue();
    return route.abort("blockedbyclient");
  });
  const page = await ctx.newPage();
  const pose = await seite.ankommen(page, BASE, "/plan/kw49-2026", { timeoutMs: 90000 });
  console.log("ecran de depart : " + (pose.ok ? "pose" : pose.ursache + " " + pose.grund));
  await page.waitForTimeout(3000);

  const vierge = await page.evaluate(mesurerDansLaPage);
  console.log(`sol vierge : theme=${vierge.theme} hors=${vierge.hors.length} tronques=${vierge.tronques.length} vides=${vierge.vides.length} mots=${Object.keys(vierge.mots).join(",") || "(aucun)"} scroll_x=${vierge.page_scroll_x}`);
  console.log(`             contrastes=${vierge.nb_contrastes} indecidables=${vierge.nb_indecidables} couleurs_en_dur=${vierge.nb_dur}`);

  console.log("\n--- ce qui DOIT etre vu ---");
  for (const e of [...essais]) {
    await page.evaluate(e.poser);
    await page.waitForTimeout(150);
    const m = await page.evaluate(mesurerDansLaPage);
    const ok = e.attendu(m);
    if (!ok) rates += 1;
    console.log(`  ${ok ? "VU   " : "RATE "} ${e.nom}`);
    await page.evaluate(() => { for (const id of ["m3-essai-hors", "m3-essai-tronque", "m3-essai-vide", "m3-essai-large"]) document.getElementById(id)?.remove(); for (const d of document.querySelectorAll("div[style*='z-index:9']")) if (!d.id) d.remove(); });
    await page.waitForTimeout(100);
  }

  console.log("\n--- ce qui DOIT rester muet (les faux positifs du calibrage) ---");
  for (const e of nonEssais) {
    await page.evaluate(e.poser);
    await page.waitForTimeout(150);
    const m = await page.evaluate(mesurerDansLaPage);
    const ok = e.attendu(m);
    if (!ok) rates += 1;
    console.log(`  ${ok ? "MUET " : "CRIE "} ${e.nom}`);
  }
} finally {
  if (nav) await nav.close();
  console.log(`\nAUTO-CONTROLE : ${rates === 0 ? "tout juste" : rates + " essai(s) rate(s)"}`);
  process.exitCode = rates === 0 ? 0 : 1;
}
