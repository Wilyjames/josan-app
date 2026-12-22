// PLANSPIEL · KONZEPT P3 (planspiel:konzept_lernen_1221) — ce que la ville montre et ouvre dans l'app montée (banc echt.mjs).
// Le panneau « Überblick » ouvert ici est refermé à la fin : sinon la relecture de 60 s de l'app le réaffiche pendant le relevé
// des fiches (texteLesen d'echt.mjs) et deux fiches au hasard lisent « Überblick » (écart AUS ≠ prod sans cause).
const zu = (page) => page.evaluate(() => { const f = document.querySelector(".pl-fragen:not([hidden])"); if (f && window.PL_SEITE) window.PL_SEITE.frage("ueberblick"); });
export async function pruefen(page, { an }) {
  const r = await page.evaluate(async (an) => {
    const ruhe = () => new Promise((res) => requestAnimationFrame(() => setTimeout(res, 0)));
    const seite = () => [...document.querySelectorAll(".pl-seite:not([hidden]), .pl-fragen:not([hidden]), .pl-blatt:not([hidden])")].map((e) => e.textContent || "").join(" · ");
    const A = window.PL_APP || {}, Z = [], hat = "lernen" in A;
    window.PL_SEITE.frage("ueberblick", true); await ruhe(); await ruhe(); const tU = seite();
    if (!an) { const ok = !hat && !/Lernen und Gedächtnis/.test(tU) && !(window.PL_WURZEL && window.PL_WURZEL.querySelector("style[data-pl-lern]")); Z.push(`AUS : PL_APP.lernen absent=${!hat}, aucun bloc=${!/Lernen und Gedächtnis/.test(tU)}`); return { ok, zeilen: Z }; }
    const M = A.lernen, enum_ = Object.keys(A).includes("lernen");
    Z.push(`AN : ${M ? `${M.historie.satz} · Lektionen ${M.lektionen.length} · Warum Einsatz ${Object.keys(M.einsatz).length} · Bahnhof ${Object.keys(M.bahnhof).length} · neu prüfen ${Object.values(M.glieder).reduce((s, g) => s + g.zuPruefen.length, 0)}` : "null"} · énumérable=${enum_}`);
    const okU = /Lernen und Gedächtnis/.test(tU) && /sechs Beweisstufen/.test(tU) && /Frage, Übung, Anwendung/.test(tU);
    // la fiche d'une gare : « Warum? » avec son cadre 15.3 et les semaines alignées
    window.PL_SEITE.oeffne("g3"); await ruhe(); await ruhe(); const tG = seite();
    const okG = /Warum\? · Josan-Assistent/.test(tG) && /Rechnung/.test(tG) && /Es fehlt/.test(tG) && /ausgerichtete Wochen/.test(tG);
    const z = (M && M.glieder && M.glieder[3] && M.glieder[3].zusammenhang) ? M.glieder[3].zusammenhang.text : "—";
    Z.push(`Überblick=${okU} · fiche g3=${okG} · ${z}`);
    // dates : jamais AAAA-MM-JJ dans les blocs P3
    const bloecke = [...document.querySelectorAll(".pl-lern")].map((e) => e.textContent || "").join(" ");
    const okD = !/\b\d{4}-\d{2}-\d{2}\b/.test(bloecke);
    // le bouton « Gedächtnis öffnen » ouvre le lieu EXISTANT
    window.PL_SEITE.frage("ueberblick", true); await ruhe(); await ruhe();
    const k = document.querySelector('[data-pl-lern-ort="org.gedaechtnis"]'); let ort = "kein Knopf";
    if (k) { k.click(); await new Promise((res) => setTimeout(res, 2500)); const el = document.querySelector(".pl-innen"); ort = el ? `Inneres: ${(el.innerText || "").replace(/\s+/g, " ").slice(0, 200)}` : `Blatt: ${seite().replace(/\s+/g, " ").slice(0, 200)}`; }
    Z.push(`dates TT.MM.JJJJ=${okD} · Gedächtnis : ${ort}`);
    return { ok: !enum_ && !!M && okU && okG && okD && /^Inneres: .*(Gedächtnis|Zwilling|nicht gelesen|Ergebnis)|^Blatt: .*Gedächtnis/.test(ort), zeilen: Z };
  }, an);
  await zu(page); await page.waitForTimeout(300);
  return r;
}
