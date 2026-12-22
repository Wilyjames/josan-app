// PLANSPIEL · KONZEPT P4 (planspiel:konzept_zeit_1221) — ce que la ville montre et ouvre dans l'app montée (banc echt.mjs).
// Le panneau « Überblick » ouvert ici est refermé à la fin : sinon la relecture de 60 s de l'app le réaffiche pendant le relevé
// des fiches (texteLesen d'echt.mjs) et deux fiches au hasard lisent « Überblick » (écart AUS ≠ prod sans cause).
const zu = (page) => page.evaluate(() => { const f = document.querySelector(".pl-fragen:not([hidden])"); if (f && window.PL_SEITE) window.PL_SEITE.frage("ueberblick"); });
export async function pruefen(page, { an }) {
  const r = await page.evaluate(async (an) => {
    const ruhe = () => new Promise((res) => requestAnimationFrame(() => setTimeout(res, 0)));
    const seite = () => [...document.querySelectorAll(".pl-seite:not([hidden]), .pl-fragen:not([hidden]), .pl-blatt:not([hidden])")].map((e) => e.textContent || "").join(" · ");
    const A = window.PL_APP || {}, Z = [], hat = "zeitKonzept" in A;
    window.PL_SEITE.frage("ueberblick", true); await ruhe(); await ruhe(); const tU = seite();
    if (!an) { const ok = !hat && !/Zeit und Qualität der Daten/.test(tU) && !(window.PL_WURZEL && window.PL_WURZEL.querySelector("style[data-pl-zk]")); Z.push(`AUS : PL_APP.zeitKonzept absent=${!hat}, aucun bloc=${!/Zeit und Qualität der Daten/.test(tU)}`); return { ok, zeilen: Z }; }
    const M = A.zeitKonzept, enum_ = Object.keys(A).includes("zeitKonzept");
    Z.push(`AN : ${M ? `${M.bezug.text} · Quellen ${M.quellen.eintraege.map((q) => `${q.titel}=${q.zustand}`).join(", ")} · Wochen ${M.prognose.wochen.length} · ${M.prognose.fehler ? M.prognose.fehler.text : "Fehler —"} · nächste: ${M.naechste.wort}` : "null"} · énumérable=${enum_}`);
    const okU = /Zeit und Qualität der Daten/.test(tU) && /Sechs Horizonte/.test(tU) && /Vorhersage gegen Ist/.test(tU) && /Bezug: /.test(tU);
    const bloecke = [...document.querySelectorAll(".pl-zk")].map((e) => e.textContent || "").join(" ");
    const okD = !/\b\d{4}-\d{2}-\d{2}\b/.test(bloecke);
    // le Zeitregler : une semaine passée → les Einsatzzusagen et la date de référence suivent (lecture seule)
    let okZ = "kein Zeitregler";
    if (typeof A.zeitSetzen === "function") {
      const vor = A.engagement ? A.engagement.kw : null;
      A.zeitSetzen("w:-2"); await new Promise((r) => setTimeout(r, 600));
      const nach = A.engagement ? A.engagement.kw : null, b = A.zeitKonzept ? A.zeitKonzept.bezug : null;
      okZ = `${vor} → ${nach} · Bezug ${b ? b.text : "—"}`;
      A.zeitSetzen(null); await new Promise((r) => setTimeout(r, 400));
      if (!(b && b.nurLesen && b.art === "vergangenheit")) okZ = `FALSCH ${okZ}`;
    }
    Z.push(`Überblick=${okU} · dates TT.MM.JJJJ=${okD} · Zeitregler : ${okZ}`);
    return { ok: !enum_ && !!M && okU && okD && !/^FALSCH/.test(okZ), zeilen: Z };
  }, an);
  await zu(page); await page.waitForTimeout(300);
  return r;
}
