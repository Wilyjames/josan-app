// ============================================================
//  S20 — CONFIRMATION KONF2 (voie2), complement cible : LA TROISIEME
//  BARRE DES MOIS, celle de STEUERUNG > Monat & Statistik (App.jsx
//  #MonatView, mode==="monat", ligne ~7080 : `<div className="mp">`).
//
//  POURQUOI CE FICHIER. Le rejeu de s20-schicht-auf-der-monatsgrenze
//  (ce meme lot, ce meme passage) a confirme EN DIRECT les deux autres
//  barres promises par S20.fix.json (KONF2) : le MODULE (LohnBereich.jsx
//  #MonatTab, VERT — « Februar 2027 », title="2027-02", fleche gauche
//  nommee) et le MENU (App.jsx#LohnMonatView, ROUGE — title/aria-label
//  toujours NULS, exactement la reparation non encore compilee dans
//  dist/, comme le fix.json KONF2 le previent lui-meme : « LE BUILD
//  SERVI NE PORTE PAS ENCORE CETTE REPARATION »). La sonde de base ne
//  visite PAS la troisieme barre (MonatView) : ce complement la lit,
//  seul, sans rien semer ni ecrire, pour que la ligne repariert #2 du
//  fix.json KONF2 (« La TROISIEME barre... etait anonyme elle aussi »)
//  soit lue et non supposee.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

export const probe = {
  nom: "s20-monatview-konf2-voie2",
  braucht: "sitzung",
  origine: "S20.fix.json (KONF2) repariert #2 — App.jsx#MonatView, troisieme barre .mp",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `S20-MV : session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "S20-MV : role Administrator actif");

    const nav = await naviZu(page, o, "STEUERUNG", "Monat & Statistik");
    o.ok(nav.ok, `S20-MV : STEUERUNG > Monat & Statistik (App.jsx#MonatView) atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
    if (!nav.ok) return;
    await o.attendre(2000);

    const leisten = await page.evaluate(() => [...document.querySelectorAll(".mp")].map((mp, i) => {
      const lab = mp.querySelector(".mp-l");
      return {
        i,
        gewaehlt: lab ? (lab.innerText || "").replace(/\s+/g, " ").trim() : null,
        schluessel: lab ? lab.getAttribute("title") : null,
        pfeile: [...mp.querySelectorAll("button")].map((b) => ({
          pfeil: (b.innerText || "").trim(),
          fuehrtZu: b.getAttribute("aria-label") || b.getAttribute("title") || null,
          gesperrt: !!b.disabled,
        })),
      };
    }));
    o.mesure("s20mv_barres_mp", leisten);
    await page.screenshot({ path: "s20mv-01-monatview.jpeg", type: "jpeg", quality: 70 }).catch(() => {});

    const leiste = leisten.find((l) => l.pfeile.length > 0);
    o.ok(!!leiste, `S20-MV : une barre des mois « ‹ | span.mp-l | › » est rendue sur MonatView (lu: ${JSON.stringify(leisten)})`);
    if (!leiste) return;
    o.ok(!!leiste.gewaehlt, `S20-MV : la barre nomme le mois choisi (lu: « ${leiste.gewaehlt} »)`);
    o.ok(/^\d{4}-\d{2}$/.test(String(leiste.schluessel || "")),
      `S20-MV : le libelle porte sa CLE en title — AAAA-MM (lu: ${JSON.stringify(leiste.schluessel)})`);
    const fuehrende = leiste.pfeile.filter((p) => !p.gesperrt);
    const ohneName = fuehrende.filter((p) => !p.fuehrtZu);
    o.ok(ohneName.length === 0,
      `S20-MV : chaque fleche QUI MENE quelque part porte le mois ou elle mene (${fuehrende.length} ouverte(s), ${ohneName.length} sans nom — lu: ${JSON.stringify(leiste.pfeile)})`);
  },
};
