import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

// Le texte de la ZONE DE CONTENU seule (sans la barre laterale, qui pollue
// tout body.innerText avec 150+ noms). On retire .side-nav du calcul.
const contenu = (page, n = 3000) => page.evaluate((n2) => {
  const nav = document.querySelector(".side-nav");
  const clone = document.body.cloneNode(true);
  const navClone = clone.querySelector(".side-nav");
  if (navClone) navClone.remove();
  return (clone.innerText || "").replace(/\s+/g, " ").trim().slice(0, n2);
}, n);

export const probe = {
  nom: "s16-recon3-inhalt",
  braucht: "sitzung",
  origine: "reconnaissance voie2 (lot S16-S18) — contenu reel hors barre laterale",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role master/Administrator est actif");

    const ecrans = [
      ["VERWALTUNG", "Stammdaten"],
      ["PLANUNG", "Wochenplan"],
      ["PLANUNG", "Datencenter"],
      ["STEUERUNG", "Kosten & Erlöse"],
      ["STATISTIK", "Rentabilität je Baustelle"],
      ["STATISTIK", "Kosten-Zuordnung"],
      ["STATISTIK", "Defizit-Analyse"],
      ["PROJEKTMANAGEMENT", "Projekte & Nachträge"],
      ["PROTOKOLL", "Verlauf (wer hat was getan)"],
      ["VERWALTUNG", "Lohn-Monat"],
      ["UNTERKUNFT & FAHRTEN", "Unterkunft"],
      ["UNTERKUNFT & FAHRTEN", "Fahrgemeinschaft"],
      ["PLANUNG", "Baustellen-Postfach"],
    ];

    for (const [g, e] of ecrans) {
      const nav = await naviZu(page, o, g, e);
      const cle = `r3_${g}_${e}`.replace(/[^A-Za-z0-9_]/g, "_");
      if (!nav.ok) { o.mesure(cle, nav); continue; }
      await o.attendre(1400);
      const c = await contenu(page);
      o.mesure(cle, {
        ok: true,
        p_kette: /P-KETTE/i.test(c),
        bs_kette: /BS-KETTE/i.test(c),
        ali_demir: /Ali Demir/i.test(c),
        marek_nowak: /Marek Nowak/i.test(c),
        re_2026_0912: /RE-2026-0912/i.test(c),
        extrait: c.slice(0, 1200),
      });
    }
    o.ok(true, "recon3 terminee");
  },
};
