// ============================================================
//  05/06.09.2026 (nuit) — S40 · RECONFIRMATION KONF2, voie3, VAGUE 2.
//  Aucun nouveau .fix.json en KONF2 pour S40 (deja VERT au passage
//  precedent, 21h43, avec le meme mecanisme). Ordre de le propriétaire (19h50) :
//  retester A L'ECRAN meme ce qui est deja corrige/confirme. On rejoue la
//  lecture DIRECTE (sans le clic surnumeraire "Lohn-Monat" qui glisse vers
//  l'ecran V1 sœur — defaut d'INSTRUMENT deja nomme, jamais corrige dans
//  s40-jouer.schirm.mjs par doctrine "je ne touche pas le fichier d'autrui"),
//  pour les TROIS lignes repariert[] de S40.fix.json (2026-09-05/S40.fix.json).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { profilWechseln } from "./_s41-42-voie3-gemeinsam.mjs";

const boutons = (page) => page.evaluate(() => [...document.querySelectorAll("button")]
  .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean));

export const probe = {
  nom: "s40-konf2-voie3-vague2-reconfirm",
  braucht: "sitzung",
  origine: "docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05/S40.fix.json — 3 lignes repariert[], toutes wo=scripts/v10/schirm/proben/s40-jouer.schirm.mjs",
  joue: async (page, o) => {
    const bilan = {};
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "role Administrator actif au depart");

    // ---- ligne (1)/(2) : Lohn (automatisch) porte bien Freigeben + Monat schliessen.
    const roleL = await profilWechseln(page, o, "Lohnbuchhaltung");
    o.ok(roleL.ok, `role Lohnbuchhaltung actif${roleL.ok ? "" : ` — ${roleL.grund}`}`);
    if (roleL.ok) {
      const nav = await naviZu(page, o, "VERWALTUNG", "Lohn (automatisch)");
      o.ok(nav.ok, `ecran VERWALTUNG > Lohn (automatisch) atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
      if (nav.ok) {
        await o.attendre(1500);
        const btns = await boutons(page);
        bilan.lohn_boutons_count = btns.length;
        bilan.lohn_boutons_sample = btns.slice(0, 30);
        const bFreigeben = btns.find((b) => /freigeben/i.test(b));
        const bMonatSchliessen = btns.find((b) => /Monat schließen|Monat abschließen|Trotzdem schließen/i.test(b));
        const bDatev = btns.find((b) => /DATEV/i.test(b));
        const bLoSetzen = btns.find((b) => /LO setzen/i.test(b));
        bilan.bFreigeben = bFreigeben || null; bilan.bMonatSchliessen = bMonatSchliessen || null;
        bilan.bDatev = bDatev || null; bilan.bLoSetzenPresent = !!bLoSetzen;
        o.ok(!!bMonatSchliessen, `ligne repariert(1/2) — « Monat schließen »/« Trotzdem schließen » present sur Lohn (automatisch) (lu parmi ${btns.length} boutons)`);
        o.ok(!!bFreigeben, `ligne repariert(1/2) — « Lohn freigeben » present sur Lohn (automatisch) (lu parmi ${btns.length} boutons)`);
        o.ok(!bLoSetzen, `ecran bien « Lohn (automatisch) », PAS l'ecran V1 sœur (0 occurrence de « LO setzen »)`);
        o.ok(!!bDatev, "export DATEV present");
      }
    }

    // ---- ligne (3), acte 2 : Dokumente & Scheine (nom reel remplace « Personalakte »).
    const roleV = await profilWechseln(page, o, "Verwaltung");
    o.ok(roleV.ok, `role Verwaltung actif${roleV.ok ? "" : ` — ${roleV.grund}`}`);
    if (roleV.ok) {
      const nav = await naviZu(page, o, "PERSONAL & KOSTEN", "Dokumente & Befähigungen");
      o.ok(nav.ok, `ligne repariert(3) — ecran PERSONAL & KOSTEN > Dokumente & Scheine atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
    }

    // ---- ligne (3), acte 3 : Leistungsnachweise sous Administrator (isolation Verwaltung).
    const roleA = await profilWechseln(page, o, "Administrator");
    o.ok(roleA.ok, `role Administrator repris${roleA.ok ? "" : ` — ${roleA.grund}`}`);
    const navLn = await naviZu(page, o, "PLANUNG", "Leistungsnachweise");
    o.ok(navLn.ok, `ligne repariert(3) — ecran Leistungsnachweise atteint sous Administrator${navLn.ok ? "" : ` — ${navLn.grund}`}`);

    o.mesure("s40v2_bilan", bilan);
  },
};
