// ============================================================
//  05.09.2026 (soir) — voie2, KONF2, TROISIEME COMPLEMENT, S21 L3 SEUL.
//  Le complement 2 a liste les boutons reels de l'onglet Medizinisch : le
//  declencheur du formulaire s'appelle "＋ Hochladen" (pas "dokument
//  hinzu"/"neues dokument" — encore un mot que la sonde devinait sans le
//  lire). Ce complement le clique et lit l'etat de repos du formulaire.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

export const probe = {
  nom: "s21-supplement3-konf2-voie2",
  braucht: "sitzung",
  origine: "complement 3 KONF2 voie2 — vrai bouton « ＋ Hochladen » de Medizin. Unterlagen (S21 L3)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `SUPP3 : session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "SUPP3 : role Administrator actif");
    const rVw = await klickText(page, "Profil wechseln") ? (await (async () => { await o.attendre(1000); return klickText(page, "Verwaltung"); })()) : false;
    await o.attendre(1500);
    o.ok(rVw, `SUPP3 : role Verwaltung actif (${rVw})`);
    if (!rVw) return;
    const navMed = await naviZu(page, o, "PERSONAL & KOSTEN", "Medizin. Unterlagen");
    o.ok(navMed.ok, `SUPP3 : ecran Medizinisch atteint${navMed.ok ? "" : ` — ${navMed.grund}`}`);
    if (!navMed.ok) return;
    await o.attendre(1800);
    const clicUpload = await klickText(page, "＋ Hochladen");
    o.ok(clicUpload, `SUPP3 : bouton « ＋ Hochladen » clique (${clicUpload})`);
    await o.attendre(1200);
    const etatMed = await page.evaluate(() => {
      const selects = [...document.querySelectorAll("select")];
      const selMa = selects.find((s) => [...s.options].some((o2) => /wählen/i.test(o2.textContent || "")) && [...s.options].some((o2) => /Popa|Kılıç|Wójcik|Barbu|Frei|Demir|Nguemnang/i.test(o2.textContent || "")));
      const selTyp = selects.find((s) => s !== selMa && [...s.options].some((o2) => /wählen/i.test(o2.textContent || "")));
      const boutons = [...document.querySelectorAll("button")];
      const btn = boutons.find((b) => /^speichern$/i.test((b.innerText || "").trim()) || /hochladen|speichern/i.test((b.innerText || "").trim()));
      return {
        nSelects: selects.length,
        selMaTrouve: !!selMa, selMaValeur: selMa ? selMa.value : null, selMaOptions: selMa ? selMa.options.length : null,
        selTypTrouve: !!selTyp, selTypValeur: selTyp ? selTyp.value : null,
        boutonTrouve: !!btn, boutonTexte: btn ? btn.innerText.trim() : null, boutonDisabled: btn ? btn.disabled : null,
        formTexte: (document.querySelector("form, .modal, .panel, .k2") || document.body).innerText.replace(/\s+/g, " ").slice(0, 500),
      };
    });
    o.mesure("supp3_s21_medizinisch_formulaire", etatMed);
    o.ok(etatMed.selMaTrouve && etatMed.selMaValeur === "",
      `SUPP3 : selecteur Mitarbeiter (Medizinisch) part vide (lu: ${JSON.stringify({ trouve: etatMed.selMaTrouve, valeur: etatMed.selMaValeur })})`);
    o.ok(etatMed.selTypTrouve && etatMed.selTypValeur === "",
      `SUPP3 : selecteur Dokumenttyp (Medizinisch) part vide (lu: ${JSON.stringify({ trouve: etatMed.selTypTrouve, valeur: etatMed.selTypValeur })})`);
    o.ok(etatMed.boutonTrouve && etatMed.boutonDisabled === true,
      `SUPP3 : bouton d'enregistrement (Medizinisch) FERME tant que les deux champs manquent (lu: texte=« ${etatMed.boutonTexte} », disabled=${etatMed.boutonDisabled})`);
    await page.screenshot({ path: "s21-supp3-medizinisch-formulaire-ouvert.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
  },
};
