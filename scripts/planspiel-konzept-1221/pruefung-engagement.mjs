// PLANSPIEL · KONZEPT P1 (planspiel:konzept_engagement_1221) — ce que la ville montre dans l'app montée (banc echt.mjs).
export async function pruefen(page, { an }) {
  return page.evaluate(async (an) => {
    const ruhe = () => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));
    const seite = () => [...document.querySelectorAll(".pl-seite:not([hidden]), .pl-fragen:not([hidden]), .pl-blatt:not([hidden])")].map((e) => e.textContent || "").join(" · ");
    const A = window.PL_APP || {}, Z = [];
    const hat = "engagement" in A;
    if (!an) {
      const ok = !hat && !document.querySelector("style[data-pl-eng]") && Object.keys(A).indexOf("engagement") < 0;
      window.PL_SEITE.frage("ueberblick", true); await ruhe(); const t = seite();
      const ok2 = !/Einsatzzusagen|Wahrheit der Zahlen/.test(t);
      Z.push(`AUS : PL_APP.engagement absent=${!hat}, aucun bloc=${ok2}`);
      return { ok: ok && ok2, zeilen: Z };
    }
    const E = A.engagement;
    if (!E) { Z.push("AN : engagement null (Wochenplan nicht gelesen)"); }
    const nicht = Object.keys(A).includes("engagement");
    Z.push(`AN : ${E ? `${E.engagements.length} Einsatzzusagen (${E.zaehlung.bereit} bereit · ${E.zaehlung.wackelt} wackeln · ${E.zaehlung.verhindert} verhindert) · ${E.kw || "KW ?"}` : "—"} · énumérable=${nicht}`);
    const G = E ? E.glieder : [];
    Z.push(`Bahnhöfe : ${G.map((g) => `${g.nr}:${g.art}${g.wert != null ? `=${g.wert}` : ""}/${g.farbe}`).join(" ")}`);
    // la ville : gares mesurées
    const k = window.PL && window.PL.appKette ? window.PL.appKette() : null;
    const grau = k ? k.glieder.filter((g, i) => !g.gemessen && G[i] && G[i].wert != null).map((g) => g.nr) : [];
    Z.push(`gares grises alors qu'une valeur existe : ${grau.length ? grau.join(",") : "aucune"}`);
    // Überblick
    window.PL_SEITE.frage("ueberblick", true); await ruhe(); await ruhe(); const tU = seite();
    const okU = /Einsatzzusagen/.test(tU) && /Die 7 Bahnhöfe/.test(tU) && /Real/.test(tU) && /Probe auf Kopie/.test(tU);
    // fiche d'une gare
    window.PL_SEITE.frage(null); window.PL_SEITE.oeffne("g3", "was"); await ruhe(); await ruhe(); const tG = seite();
    const okG = /Wahrheit der Zahlen/.test(tG) && /Zähler ÷ Nenner/.test(tG);
    // fiche d'une Baustelle (s'il y en a)
    const H = window.PL && window.PL.bauHaeuser ? window.PL.bauHaeuser() : [];
    let okB = true, tB = "";
    if (H.length) { window.PL_SEITE.oeffne(H[0].id, "was"); await ruhe(); tB = seite(); okB = /Einsatzzusagen/.test(tB); }
    const prozentTeam = /\d+\s?%\s*(der\s)?(Posten|Plätze|Funktionen)/.test(tU + tB);
    const ng = G.some((g) => g.wert != null) && /Bahnhof[^·]*nicht gemessen/.test(tU);
    Z.push(`Überblick=${okU} · fiche g3=${okG} · Baustelle (${H.length} maisons)=${okB} · « % de postes »=${prozentTeam} · « nicht gemessen » avec donnée=${ng}`);
    if (!okU) Z.push(`Überblick lu : ${tU.slice(0, 240)}`); if (!okG) Z.push(`g3 lu : ${tG.slice(0, 240)}`); const i = tU.indexOf("Einsatzzusagen"); if (i >= 0) Z.push(`extrait : ${tU.slice(i, i + 400)}`);
    return { ok: !nicht && okU && okG && okB && !prozentTeam && !ng && grau.length === 0, zeilen: Z };
  }, an);
}
