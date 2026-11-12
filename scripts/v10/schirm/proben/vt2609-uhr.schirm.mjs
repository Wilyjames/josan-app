// ============================================================
//  VT2609 · L'HORLOGE DE TEST TIENT — la page croit être au jour demandé
//  (JOSAN_V10_UHR), la session survit (la bibliothèque d'authentification
//  lit l'heure réelle : pas de rafraîchissement en boucle), et l'heure
//  s'avance en cours de page.
//    JOSAN_V10_UHR=2026-09-24T06:00:00+02:00 node scripts/v10/schirm/schirm.mjs --url <staging> --profil <profil> --filtre vt2609-uhr
// ============================================================
import { anfang } from "./_vt2609-gemeinsam.mjs";

export const probe = {
  nom: "vt2609-uhr",
  braucht: "sitzung",
  origine: "VT2609 · horloge de test (KAMPAGNE.md, temps compressé décidé par le propriétaire le 10.09 au soir)",
  joue: async (page, o) => {
    if (!(await anfang(page, o))) return;
    const ziel = (process.env.JOSAN_V10_UHR || "").trim();
    o.ok(!!ziel, `JOSAN_V10_UHR est posée (${ziel || "absente"})`);
    if (!ziel) return;
    const lu = await page.evaluate(() => ({
      da: !!window.__josanUhr, heute: new Date().toString().slice(0, 24), iso: new Date().toISOString(),
      echt: window.__josanUhr ? new Date(window.__josanUhr.echt()).toISOString() : null,
      instanz: (new Date()) instanceof Date, parse: Date.parse("2026-01-01T00:00:00Z"),
    }));
    o.mesure("horloge", lu);
    o.ok(lu.da, "window.__josanUhr est installée dans la page");
    o.ok(lu.iso && Math.abs(new Date(lu.iso).getTime() - new Date(ziel).getTime()) < 120000, `la page croit être le ${ziel.slice(0, 10)} (lu ${lu.iso})`);
    o.ok(lu.instanz && lu.parse === 1767225600000, "instanceof Date et Date.parse restent intacts");
    await o.attendre(40000);
    const netz = await page.evaluate(() => {
      const e = performance.getEntriesByType("resource").map((r) => r.name);
      return { token: e.filter((n) => n.indexOf("/auth/v1/token") >= 0).length, rest: e.filter((n) => n.indexOf("/rest/v1/") >= 0).length,
        abgelaufen: (document.body.innerText || "").indexOf("Sitzung ist abgelaufen") >= 0 };
    });
    o.mesure("netz_40s", netz);
    o.ok(netz.token <= 2, `au plus 2 rafraîchissements du jeton en 40 s sous l'horloge feinte (lu ${netz.token})`);
    o.ok(!netz.abgelaufen, "la session n'est pas déclarée périmée par la page");
    const nach = await page.evaluate(() => { window.__josanUhr.setzen("2026-09-24T18:12:00+02:00"); return new Date().toISOString(); });
    o.mesure("nach_sprung", nach);
    o.ok(Math.abs(new Date(nach).getTime() - new Date("2026-09-24T18:12:00+02:00").getTime()) < 5000, `l'heure s'avance à 18:12 en cours de page (lu ${nach})`);
  },
};
