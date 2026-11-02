// ============================================================
//  05.09.2026 — RECON2 voie2 (lot S16-S18) · le menu a change (plus de
//  groupe DATENCENTER/LOHN au sommet ; Stammdaten vit sous VERWALTUNG,
//  Verlauf sous PROTOKOLL, Kosten & Erloese sous STEUERUNG). Cette sonde
//  lit le contenu REEL de chaque ecran cite par S16/S17/S18 pour savoir
//  ce qui existe deja (troupe P-KETTE, chantiers BS-KETTE, mois clos,
//  factures) avant de semer quoi que ce soit. N'ecrit rien.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

const corps = async (page, n = 4000) => page.evaluate((n2) => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, n2), n);

export const probe = {
  nom: "s16-recon2-etat-reel",
  braucht: "sitzung",
  origine: "reconnaissance voie2 (lot S16-S18), apres decouverte du menu",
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
      const cle = `recon2_${g}_${e}`.replace(/[^A-Za-z0-9_]/g, "_");
      if (!nav.ok) { o.mesure(cle, nav); continue; }
      await o.attendre(1400);
      const c = await corps(page);
      o.mesure(cle, {
        ok: true,
        p_kette: /P-KETTE/i.test(c),
        bs_kette: /BS-KETTE/i.test(c),
        ali_demir: /Ali Demir/i.test(c),
        marek_nowak: /Marek Nowak/i.test(c),
        re_2026_0912: /RE-2026-0912/i.test(c),
        extrait: c.slice(0, 1800),
      });
    }
    o.ok(true, "recon2 terminee");
  },
};
