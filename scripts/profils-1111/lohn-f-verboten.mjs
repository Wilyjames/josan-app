// PROFIL LOHN / BÜRO — axe F : ce que le Büro ne doit PAS voir. Liens profonds vers les vues hors de sa liste
// (roles.js DISPO_ALLOW.lohn), recherche globale, cloche. Rend, par vue, le chemin final et les 80 premiers caractères du titre.
// TZ=UTC node scripts/profils-1111/lohn-f-sonde.mjs scripts/profils-1111/lohn-f-verboten.mjs --rolle lohn --groesse 1440
export const VERBOTEN = ["stamm", "kosten", "finanzen", "rentab", "gfcockpit", "cockpit", "koord", "speicher", "verlauf", "diagnose", "medizinisch", "dokumente", "schulungen", "bestaetigungen", "psakleidung", "material", "matverfolgung", "ln", "wa", "statzuord", "statkosten", "defizit", "fzliste", "fzkosten", "unterkunft", "fahrgemeinschaft", "projekte", "notation", "entscheidungen", "auditmappe", "qmcockpit", "ziele", "ueberwachung", "todosall"];
export default async (w) => {
  const page = w.page || (await w.sitzung("lohn", 1440)).page;
  const aus = { tief: {}, menue: [] };
  aus.menue = await page.evaluate(() => [...document.querySelectorAll("button[data-view]")].map((b) => b.getAttribute("data-view")).filter((v, i, a) => a.indexOf(v) === i));
  aus.menueVerboten = aus.menue.filter((v) => VERBOTEN.includes(v));
  for (const v of VERBOTEN) {
    await page.goto(w.APP + v, { waitUntil: "load" });
    await page.waitForTimeout(3500);
    aus.tief[v] = await page.evaluate(() => ({ pfad: location.pathname, anker: [...document.querySelectorAll("main [data-anker], [data-anker]")].map((e) => e.getAttribute("data-anker")).filter((a) => !/^menue|^mobbar|^zentrale/.test(a)).slice(0, 4), euro: (document.querySelector("main") || document.body).innerText.match(/\d[\d.]*,\d\d\s?€/g)?.length || 0, login: !!document.querySelector("input[type=password]") }));
  }
  return aus;
};
