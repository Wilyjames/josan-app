// ============================================================
//  05.09.2026 (soir) — SOL FINAL, VOIE5 KONF2 (S29/S30 nachmessung).
//  Les deux fiches temoins de ce passage (P-KETTE-S29-K2, P-KETTE-MA2-V5)
//  ont chacune porte, a un moment, l'e-mail du compte de role partage
//  p-rolle-mitarbeiter — les deux cleanups en `finally` des sondes de
//  nachmessung ont echoue (reconnexion Administrator tombee entre-temps).
//  Cette sonde REND LE SOL : les deux fiches perdent l'adresse, pour que
//  p-rolle-mitarbeiter redevienne orphelin (temoin de S26/S28) et ne
//  collisionne plus avec aucune autre voie cette nuit.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

const EMAIL = "p-rolle-mitarbeiter@josan-test.invalid";
const NOMS = ["P-KETTE-S29-K2", "P-KETTE-MA2-V5"];

const emailFeldParNomVider = (page, nom) => page.evaluate((n) => {
  const nameInp = [...document.querySelectorAll("input")].find((e) => e.value === n);
  const row = nameInp && nameInp.closest("tr");
  const emailInp = row ? row.querySelector("input[type=email]") : null;
  if (!emailInp) return { ok: false, indice: "fiche ou champ e-mail introuvable" };
  const avant = emailInp.value;
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
  setter.call(emailInp, "");
  emailInp.dispatchEvent(new Event("input", { bubbles: true }));
  emailInp.dispatchEvent(new Event("change", { bubbles: true }));
  emailInp.dispatchEvent(new Event("blur", { bubbles: true }));
  return { ok: true, avant };
}, nom);

export const probe = {
  nom: "zz-voie5-konf2-sol-final",
  braucht: "sitzung",
  origine: "nettoyage final — retire l'e-mail partage des deux fiches temoins de la nachmessung S29/S30 (voie5)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session du couloir arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif au depart");
    const navR = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.ok(navR.ok, `ecran « VERWALTUNG > Stammdaten » atteint${navR.ok ? "" : ` — ${navR.grund}`}`);
    if (!navR.ok) return;
    await o.attendre(1800);
    for (const nom of NOMS) {
      const r = await emailFeldParNomVider(page, nom);
      o.mesure(`vide_${nom}`, r);
      await o.attendre(1200);
    }
    const etatFinal = await page.evaluate((email) => [...document.querySelectorAll("input[type=email]")]
      .filter((e) => (e.value || "").toLowerCase() === email.toLowerCase())
      .map((e) => { const r = e.closest("tr"); const n = r && [...r.querySelectorAll("input")].find((x) => x !== e); return n ? n.value : "?"; }), EMAIL);
    o.mesure("fiches_portant_encore_email", etatFinal);
    o.ok(etatFinal.length === 0, `sol — plus aucune fiche ne porte ${EMAIL}${etatFinal.length ? ` — ENCORE SUR : ${etatFinal.join(", ")}` : ""}`);
    try { await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05-KONF2/zz-sol-final.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }
  },
};
