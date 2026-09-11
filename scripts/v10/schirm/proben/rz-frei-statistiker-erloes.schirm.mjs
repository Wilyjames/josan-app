// ============================================================
//  VT2609 · GESTE LIBRE — STATISTIKER, Erlös reconstruit (11.09.2026).
//  2026-10-07|statistiker|0 : Erlös 189 300 € reconstruit par la chaîne
//  (Plan → LN → Rechnung → Leistungszeitraum → Zuordnung → Nachtrag) ;
//  Finance Gate ; Kosten 130 830 € par sept sources.
//  « Finance Gate » : recherché dans tout src/, absent de tout composant
//  (confirmé aussi par FREIE-GESTEN.md) — ce n'est pas un écran de l'appli.
//  La CHAÎNE Plan→LN→Rechnung n'est pas rejouée maillon par maillon ici
//  (une sonde dédiée, vt2609-rechnungen-oracle, le fait déjà) : ce geste
//  relit le résultat AGRÉGÉ (la ligne Summe de Rentabilität je Baustelle).
// ============================================================
import { gestenLesen, gesteErgebnis, warten } from "./_vt2609-kampagne.mjs";
import { anfang } from "./_vt2609-gemeinsam.mjs";
import { naviZu } from "./_a9-navi.mjs";

export const probe = {
  nom: "rz-frei-statistiker-erloes",
  braucht: "sitzung",
  origine: "VT2609 · geste libre, profil statistiker (FREIE-GESTEN.md, joué à la main) — StatistikBereich.jsx (Rentabilität je Baustelle, ligne Summe)",
  joue: async (page, o) => {
    const gesten = gestenLesen();
    const g = gesten.find((x) => x.id === "2026-10-07|statistiker|0");
    if (!g) return;
    if (!(await anfang(page, o))) { gesteErgebnis(o, g, "BLOCKED", null, "session absente"); return; }
    try {
      await page.evaluate(() => window.__josanUhr && window.__josanUhr.setzen("2026-10-07T18:00:00+02:00"));
      const nav = await naviZu(page, o, "STATISTIK", "Rentabilität je Baustelle");
      if (!nav.ok) { gesteErgebnis(o, g, "BLOCKED", { nav }, `écran Rentabilität je Baustelle non atteint : ${nav.grund || nav.aktiv}`); return; }
      await warten(1800);

      // Chercher la période la plus large possible (tout le campagne) si un
      // sélecteur de période existe, pour que la Summe couvre les 14 jours.
      const periode = await page.evaluate(() => {
        const n = (s) => (s || "").replace(/\s+/g, " ").trim();
        const btns = [...document.querySelectorAll("button")].map((b) => n(b.innerText)).filter(Boolean);
        return btns.filter((t) => /Jahr|Monat|Woche|Zeitraum|gesamt/i.test(t)).slice(0, 10);
      });
      o.mesure(`geste:${g.id}:periode_boutons`, periode);

      const sumRow = await page.evaluate(() => {
        const n = (s) => (s || "").replace(/\s+/g, " ").trim();
        const tr = document.querySelector("tr.st-sum");
        if (!tr) return null;
        const cellules = [...tr.querySelectorAll("td")].map((td) => ({ lbl: td.getAttribute("data-lbl"), texte: n(td.innerText) }));
        return cellules;
      });
      o.mesure(`geste:${g.id}:sum_row`, sumRow);

      const colonnesKosten = sumRow ? sumRow.filter((c) => c.lbl && !["Summe", "Erlös", "Kosten", "Gewinn", "Marge"].includes(c.lbl)) : [];
      const erloesLu = sumRow && sumRow.find((c) => c.lbl === "Erlös");
      const kostenLu = sumRow && sumRow.find((c) => c.lbl === "Kosten");

      const hatErloes = erloesLu && /189[ .]?300,00/.test(erloesLu.texte);
      const hatKosten = kostenLu && /130[ .]?830,00/.test(kostenLu.texte);

      // Finance Gate : recherche à l'écran, jamais supposée absente sans preuve.
      const financeGateTexte = await page.evaluate(() => (document.body.innerText || "").match(/Finance[ -]?Gate/i)?.[0] || null);
      o.mesure(`geste:${g.id}:finance_gate`, financeGateTexte);

      const lu = { sum_row: sumRow, colonnes_kosten_vues: colonnesKosten.map((c) => c.lbl), nb_sources_kosten_visibles: colonnesKosten.length, erloes_189300_vu: !!hatErloes, kosten_130830_vu: !!hatKosten, finance_gate_trouve: !!financeGateTexte };

      if (!sumRow) {
        gesteErgebnis(o, g, "BLOCKED", lu, "aucune ligne Summe (tr.st-sum) trouvée sur l'écran Rentabilität je Baustelle au 07.10");
      } else if (hatErloes && hatKosten && !financeGateTexte) {
        gesteErgebnis(o, g, "BLOCKED", lu, `Erlös 189 300,00 € et Kosten 130 830,00 € relus sur la ligne Summe, mais ${colonnesKosten.length} sources de coût visibles seulement (${colonnesKosten.map((c) => c.lbl).join(", ")}), pas sept — et « Finance Gate » n'existe dans aucun composant (confirmé au code et à l'écran) : ce n'est pas un écran de l'application. La chaîne Plan→LN→Rechnung→Leistungszeitraum→Zuordnung→Nachtrag n'a pas été rejouée maillon par maillon (sonde dédiée déjà existante, hors budget de ce geste)`);
      } else {
        gesteErgebnis(o, g, "BLOCKED", lu, `Erlös attendu 189 300,00 € (lu : ${erloesLu ? erloesLu.texte : "absent"}) ; Kosten attendu 130 830,00 € (lu : ${kostenLu ? kostenLu.texte : "absent"})`);
      }
    } catch (e) { gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200)); }
  },
};
