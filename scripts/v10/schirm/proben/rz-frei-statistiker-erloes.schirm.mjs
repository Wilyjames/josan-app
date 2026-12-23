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
//
//  08.10.2026 (LAUF 3) — DEUX CHOSES CHANGENT, ET LA SECONDE EST LA PLUS
//  GRAVE.
//
//  ① CETTE RECETTE NE CHERCHE PLUS UN IDENTIFIANT ÉCRIT, ET NE SE TAIT PLUS.
//     Elle lisait `gesten.find((x) => x.id === "2026-10-07|statistiker|0")`,
//     une clef qui porte le jour ET le rang du geste et que la fenêtre de
//     novembre ne produit plus — le même geste y est
//     « 2026-12-09|statistiker|0 ». La ligne suivante était `if (!g) return;` :
//     la recette rendait la main AVANT d'ouvrir un écran, et le geste sortait
//     du lauf sans AUCUN verdict. Ni BLOCKED, ni FAIL, rien. Elle lit
//     maintenant son SOUS-FAIT (`g.params.was` = « erloes-kette »), et
//     `sousFaktGeste` garantit qu'aucun manque ne passe en silence.
//
//  ② LES DEUX MONTANTS ATTENDUS SE LISENT DANS LA PHRASE DU GESTE, et ne
//     s'écrivent plus ici. Ils étaient écrits en dur — `/189[ .]?300,00/` et
//     `/130[ .]?830,00/` — alors que la phrase du cahier les porte déjà :
//     c'est le même plafond à deux endroits, et rien ne disait lequel faisait
//     foi ([[un-plafond-vit-a-deux-endroits]]). Le cahier est le producteur, la
//     recette lui demande. Et si la phrase ne les porte pas, la recette REFUSE
//     au lieu de mesurer contre un chiffre inventé : une recette qui attend
//     « 0,00 € » parce qu'elle n'a rien lu rendrait un rouge qui n'accuse rien
//     ([[une-source-absente-et-un-zero-disent-deux-choses]]).
// ============================================================
import { gestenLesen, gesteErgebnis, warten, uhrSetzen, berlin } from "./_vt2609-kampagne.mjs";
import { anfang } from "./_vt2609-gemeinsam.mjs";
import { naviZu } from "./_a9-navi.mjs";
import { eindeutig } from "./_vt2609-l3-recours.mjs";
import { sousFaktGeste } from "./_vt2609-l3-recours-verdikt.mjs";

/** Le montant d'un poste nommé dans la phrase du geste (« Erlös 189 300 € »,
 *  « Kosten 130 830 € par sept sources »). Rend le nombre en euros, ou `null`
 *  — et l'appelant refuse, il n'invente pas de plafond.
 *
 *  Les espaces du cahier sont des espaces FINES INSÉCABLES autant que des
 *  espaces ordinaires : on accepte les deux, comme partout dans la maison. */
export function betragAusText(text, posten) {
  const m = new RegExp(`${posten}\\s+([\\d][\\d .  ]*)\\s*€`).exec(String(text || ""));
  if (!m) return null;
  const n = Number(String(m[1]).replace(/[ .  ]/g, ""));
  return Number.isFinite(n) && n > 0 ? n : null;
}

/** Le motif qui reconnaît ce montant à l'écran, dans l'écriture allemande que
 *  la maison emploie (« 189.300,00 » ou « 189 300,00 »). Il se DÉRIVE du
 *  nombre : le nombre vit dans le cahier, sa forme vit chez l'écran. */
export function betragMuster(n) {
  const milliers = String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "\u0001");
  return new RegExp(milliers.split("\u0001").join("[ .  ]?") + ",00");
}

export const probe = {
  nom: "rz-frei-statistiker-erloes",
  braucht: "sitzung",
  origine: "VT2609 · geste libre, profil statistiker (FREIE-GESTEN.md, joué à la main) — StatistikBereich.jsx (Rentabilität je Baustelle, ligne Summe)",
  joue: async (page, o) => {
    const gesten = gestenLesen();
    const g = sousFaktGeste(o, gesten, "rz-frei-statistiker-erloes", "erloes-kette", eindeutig);
    if (!g) return;
    // LES DEUX MONTANTS VIENNENT DE LA PHRASE, et une phrase qui ne les porte
    // pas est un refus NOMMÉ, jamais une mesure contre zéro.
    const erloesSoll = betragAusText(g.text, "Erlös");
    const kostenSoll = betragAusText(g.text, "Kosten");
    if (!erloesSoll || !kostenSoll) {
      gesteErgebnis(o, g, "BLOCKED", { erloes_soll: erloesSoll, kosten_soll: kostenSoll, text: String(g.text || "").slice(0, 200) },
        `la phrase de ce geste ne porte pas les deux montants attendus (Erlös lu : ${erloesSoll ?? "aucun"}, Kosten lu : ${kostenSoll ?? "aucun"}) : rien n'a été ouvert. Cette recette mesure la ligne Summe CONTRE le cahier et ne garde aucun plafond à elle — mesurer contre un chiffre inventé rendrait un rouge qui n'accuse rien`);
      return;
    }
    const erloesMuster = betragMuster(erloesSoll), kostenMuster = betragMuster(kostenSoll);
    if (!(await anfang(page, o))) { gesteErgebnis(o, g, "BLOCKED", null, "session absente"); return; }
    try {
      await uhrSetzen(page, berlin(g.tag, (g.params || {}).stunde || "18:00"));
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

      const colonnesKosten = sumRow ? sumRow.filter((c) => c.lbl && !["Summe", "Erlös", "Kosten", "Gewinn", "Gewinn mit Plan", "Marge"].includes(c.lbl)) : [];
      const erloesLu = sumRow && sumRow.find((c) => c.lbl === "Erlös");
      const kostenLu = sumRow && sumRow.find((c) => c.lbl === "Kosten");

      // Les deux motifs se DÉRIVENT des montants lus dans la phrase du geste,
      // jamais écrits ici : un plafond ne vit qu'à un endroit.
      const hatErloes = erloesLu && erloesMuster.test(erloesLu.texte);
      const hatKosten = kostenLu && kostenMuster.test(kostenLu.texte);

      // Finance Gate : recherche à l'écran, jamais supposée absente sans preuve.
      const financeGateTexte = await page.evaluate(() => (document.body.innerText || "").match(/Finance[ -]?Gate/i)?.[0] || null);
      o.mesure(`geste:${g.id}:finance_gate`, financeGateTexte);

      const soll = { erloes: erloesSoll, kosten: kostenSoll, quelle: "la phrase du geste (DREHBUCH-14-TAGE.json)" };
      const lu = { soll, sum_row: sumRow, colonnes_kosten_vues: colonnesKosten.map((c) => c.lbl),
        nb_sources_kosten_visibles: colonnesKosten.length,
        erloes_vu: !!hatErloes, kosten_vu: !!hatKosten, finance_gate_trouve: !!financeGateTexte };

      if (!sumRow) {
        gesteErgebnis(o, g, "BLOCKED", lu, `aucune ligne Summe (tr.st-sum) trouvée sur l'écran Rentabilität je Baustelle au ${g.tag}`);
      } else if (hatErloes && hatKosten && !financeGateTexte) {
        gesteErgebnis(o, g, "BLOCKED", lu, `Erlös ${erloesSoll} € et Kosten ${kostenSoll} € (les deux lus dans la phrase du geste) relus sur la ligne Summe, mais ${colonnesKosten.length} sources de coût visibles seulement (${colonnesKosten.map((c) => c.lbl).join(", ")}), pas sept — et « Finance Gate » n'existe dans aucun composant (confirmé au code et à l'écran) : ce n'est pas un écran de l'application. La chaîne Plan→LN→Rechnung→Leistungszeitraum→Zuordnung→Nachtrag n'a pas été rejouée maillon par maillon (sonde dédiée déjà existante, hors budget de ce geste)`);
      } else {
        gesteErgebnis(o, g, "BLOCKED", lu, `Erlös attendu ${erloesSoll} € (lu : ${erloesLu ? erloesLu.texte : "absent"}) ; Kosten attendu ${kostenSoll} € (lu : ${kostenLu ? kostenLu.texte : "absent"}) — les deux attentes viennent de la phrase du geste, pas de cette recette`);
      }
    } catch (e) { gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200)); }
  },
};
