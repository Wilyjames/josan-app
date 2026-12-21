// ============================================================
//  LA DÉMO À L'ÉCRAN (11.09.2026, minuit) — preuve de Wortlaut 194.
//
//  La démo locale se branche par sessionStorage « josan_demo = 1 » : l'app
//  passe en mode DEMO (tout en mémoire, aucune écriture au serveur), charge
//  demoData() et joue ses vingt semis, puis le semis du reste
//  (src/lib/demoWeltRest.js). Cette sonde branche la démo, puis LIT cinq
//  écrans que la démo laissait vides jusqu'à ce soir : les Konditionen du
//  Lohn (Stundensätze), les Fahrgemeinschaften bestätigt, les Verträge des
//  Unterkünfte, les Projekte et leurs Nachträge, les décisions de la
//  Statistik. Elle débranche la démo à la fin (sessionStorage vidé).
//  Rien n'est écrit au staging : le mode DEMO lit et écrit la mémoire seule.
// ============================================================
import { gestenLesen, gesteErgebnis, warten, klick, wartenAufText } from "./_vt2609-kampagne.mjs";
import { aufDerMaison, naviZu } from "./_a9-navi.mjs";

const inhalt = (page) => page.evaluate(() => {
  const c = document.querySelector(".content") || document.querySelector(".main") || document.querySelector("main") || document.body;
  return (c.innerText || "").replace(/\s+/g, " ").trim();
});

export const probe = {
  nom: "rz-demo-blick",
  braucht: "sitzung",
  origine: "Wortlaut 194 · la démo couvre toute l'app — cinq écrans lus en mode DEMO local",
  joue: async (page, o) => {
    const gesten = gestenLesen();
    const g = gesten[0] || { id: "demo|blick|0", text: "démo à l'écran" };
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectée${maison.ok ? "" : " — " + maison.grund}`);
    if (!maison.ok) return gesteErgebnis(o, g, "BLOCKED", null, "session absente");
    await page.evaluate(() => { try { sessionStorage.setItem("josan_demo", "1"); } catch (e) { /* rien */ } });
    await page.reload({ waitUntil: "networkidle2" });
    const demoDa = await wartenAufText(page, "Demo", 60);
    await warten(4000);
    o.mesure("demo_banner", demoDa);
    const lu = {};
    try {
      // 1. Lohn → Lohn-Monat : les Stundensätze sont en vigueur (des montants en € dans la table du mois).
      const n1 = await naviZu(page, o, "VERWALTUNG", "Lohn (automatisch)");
      if (n1.ok) {
        await warten(1500);
        // Audit 3 (08.10) : « Lohn-Monat » est AUSSI une entrée du menu
        // (VERWALTUNG › Lohn-Monat) ; un clic au texte pouvait partir dans
        // la barre latérale. On vise le segment de la barre de l'écran Lohn.
        await klick(page, "Lohn-Monat", { genau: true, tag: ".plan-toolbar .seg2 button" });
        await warten(2500);
        const t = await inhalt(page);
        lu.konditionen = { saetze: (t.match(/\d{1,3}(\.\d{3})*,\d{2}\s*€/g) || []).length, hellmann: /Hellmann/.test(t), auszug: t.slice(0, 200) };
      } else lu.konditionen = { grund: n1.grund };
      // 2. Fahrgemeinschaft → Statistik : les équipages bestätigt comptent.
      const n2 = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Fahrgemeinschaft");
      if (n2.ok) {
        await warten(1500);
        // Audit 3 (08.10) : l'onglet par son ancre (FahrgemeinschaftBereich.jsx
        // l.269), et le nombre lu dans la tuile « Bestätigt » (FgStatistik.jsx
        // l.93 : `.kl` puis `.kv`). L'ancien compte additionnait les
        // OCCURRENCES du mot « Bestätigt » : l'étiquette de la tuile suffisait
        // à rendre 1 même avec zéro équipage confirmé.
        await page.evaluate(() => { const b = document.querySelector('[data-anker="fg.reiter-statistik"]'); if (b) { b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); } });
        await warten(1500);
        const t = await inhalt(page);
        const kpi = await page.evaluate(() => {
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          const k = [...document.querySelectorAll(".fg-kpi")].find((x) => n((x.querySelector(".kl") || {}).textContent) === "Bestätigt");
          if (!k) return null;
          const v = n((k.querySelector(".kv") || {}).textContent);
          return /^\d+$/.test(v) ? Number(v) : null;
        });
        lu.fahrgemeinschaft = { bestaetigt: kpi == null ? 0 : kpi, kpiGelesen: kpi != null, sammelplatz: /Sammelplatz/.test(t), auszug: t.slice(0, 260) };
      } else lu.fahrgemeinschaft = { grund: n2.grund };
      // 3. Unterkunft → Verträge & Zahlungen : le Vertrag et l'échéancier.
      const n3 = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Unterkunft");
      if (n3.ok) {
        await warten(1500);
        // Audit 3 (08.10) : le segment par son ancre (UnterkunftBereich.jsx l.301).
        await page.evaluate(() => { const b = document.querySelector('[data-anker="unterkunft.seg-vertraege"]'); if (b) { b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); } });
        await warten(1500);
        const t = await inhalt(page);
        lu.unterkunft = { vertrag: /Pension Bahnblick GmbH/.test(t), zahlung: /Demo-Zahlung|Bezahlt|bezahlt/.test(t), auszug: t.slice(0, 200) };
      } else lu.unterkunft = { grund: n3.grund };
      // 4. Projekte & Nachträge.
      const n4 = await naviZu(page, o, "PROJEKTMANAGEMENT", "Projekte & Nachträge");
      if (n4.ok) { await warten(2000); const t = await inhalt(page); lu.projekte = { projekt: /Kaiserslautern Hbf|Mannheim Rbf/.test(t), nachtrag: /N-00\d|Nachtr/.test(t), auszug: t.slice(0, 200) }; }
      else lu.projekte = { grund: n4.grund };
      // 5. Les décisions de la Statistik : elles vivent dans le Wirtschafts-Cockpit (Kosten & Erlöse) et dans la Defizit-Analyse.
      let t5 = "";
      // Audit 3 (08.10) : l'entrée « Defizit-Analyse » n'existe plus au menu ;
      // la vue `defizit` s'appelle « Wirtschaft » (NAVG, App.jsx l.3375).
      for (const [grp, eintrag] of [["STEUERUNG", "Kosten & Erlöse"], ["STATISTIK", "Wirtschaft"], ["GESCHÄFTSFÜHRUNG", "Zahlen-Cockpit"]]) {
        const n5 = await naviZu(page, o, grp, eintrag);
        if (!n5.ok) continue;
        await warten(2500);
        t5 = await inhalt(page);
        if (/Sammelplatz|Marge unter Ziel|Material über Plan/.test(t5)) break;
      }
      lu.statistik = { entscheidung: /Sammelplatz|Marge unter Ziel|Material über Plan/.test(t5), auszug: t5.slice(0, 200) };
    } finally {
      await page.evaluate(() => { try { sessionStorage.removeItem("josan_demo"); } catch (e) { /* rien */ } });
    }
    o.mesure("demo_lu", lu);
    // Le verdict tient aux quatre faits que l'écran RELIT sans ambiguïté (mesuré à minuit sur BJwgWSax) : des montants
    // en € dans le Lohn-Monat (les Sätze agissent), « BESTÄTIGT n » dans la Statistik des Fahrgemeinschaften, « VERTRÄGE (1) »,
    // « PROJEKTE & NACHTRÄGE (2) ». Les décisions de la Statistik sont prouvées au banc (clé pleine) ; leur écran reste une mesure.
    const ok = !!(lu.konditionen && lu.konditionen.saetze > 0 && lu.fahrgemeinschaft && lu.fahrgemeinschaft.bestaetigt > 0
      && lu.unterkunft && lu.unterkunft.vertrag && lu.projekte && lu.projekte.projekt && lu.projekte.nachtrag);
    const manque = [
      lu.konditionen && !lu.konditionen.saetze ? "Lohn-Monat ohne Beträge" : "",
      lu.fahrgemeinschaft && !lu.fahrgemeinschaft.bestaetigt ? "keine Fahrgemeinschaft bestätigt" : "",
      lu.unterkunft && !lu.unterkunft.vertrag ? "kein Vertrag" : "",
      lu.projekte && !(lu.projekte.projekt && lu.projekte.nachtrag) ? "kein Projekt/Nachtrag" : "",
    ].filter(Boolean).concat(Object.entries(lu).filter(([, v]) => v.grund).map(([k, v]) => `${k}: ${v.grund}`));
    gesteErgebnis(o, g, ok ? "PASS" : "FAIL", lu, ok ? "" : `écrans sans le semis du reste — ${manque.join(" · ")}`);
  },
};
