// PASSAGE D (dernier, cible unique) : S35#L7 — clique le LABEL (le radio
// n'a pas d'id ; le clic par id echouait silencieusement aux passages B/C).
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

async function profilWechseln(page, o, roleLabel) {
  const bascule = await klickText(page, "Profil wechseln");
  if (!bascule) return { ok: false, grund: "bouton absent" };
  await o.attendre(1200);
  const clic = await klickText(page, roleLabel);
  if (!clic) return { ok: false, grund: `tuile « ${roleLabel} » absente` };
  await o.attendre(1600);
  return { ok: true };
}
const frageLire = (page) => page.evaluate(() => {
  const box = document.querySelector(".frage-box");
  if (!box) return { present: false };
  const ok = box.querySelector("button.btn-prim");
  return { present: true, titre: (box.querySelector(".modal-h b") || {}).textContent || null,
    texte: (box.querySelector(".frage-t") || {}).textContent || null,
    okLabel: ok ? ok.textContent.trim() : null, okDisabled: ok ? ok.disabled : null,
    gefahr: !!box.querySelector(".gefahr, [class*=gefahr]") };
});
async function frageAnnulieren(page) {
  return page.evaluate(() => {
    const box = document.querySelector(".frage-box");
    if (!box) return false;
    const b = [...box.querySelectorAll("button")].find((x) => /Abbrechen/i.test(x.innerText || ""));
    if (!b) return false;
    b.click();
    return true;
  });
}

export const probe = {
  nom: "s35-s36-s37-konf2-voie2d",
  braucht: "sitzung",
  origine: "KONF2 voie2 — PASSAGE D, cible unique : S35#L7 (clic par LABEL, pas par id vide)",
  joue: async (page, o) => {
    const BILD = (n) => `docs/AUTOPILOT/V10/BILDER/2026-09-05-KONF2/voie2-s3537d-${n}.png`;
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "Administrator actif au depart");
    const rV = await profilWechseln(page, o, "Verwaltung");
    o.ok(rV.ok, `role Verwaltung actif${rV.ok ? "" : ` — ${rV.grund}`}`);
    if (!rV.ok) return;
    const nav = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.ok(nav.ok, `Stammdaten atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
    if (!nav.ok) return;
    await o.attendre(2000);
    await page.evaluate(() => {
      const h = [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && /SPERRREGEL/i.test(e.textContent || ""));
      if (h) h.scrollIntoView({ block: "center" });
    });
    await o.attendre(700);
    const avant = await page.evaluate(() => [...document.querySelectorAll("input[type=radio][name=dokregel]")].map((r) => r.checked));
    o.mesure("s35d_avant", avant);
    // Clique le LABEL du radio actuellement DECOCHE (l'autre valeur).
    const clique = await page.evaluate(() => {
      const labels = [...document.querySelectorAll("label")].filter((l) => l.querySelector("input[type=radio][name=dokregel]"));
      const cible = labels.find((l) => !l.querySelector("input").checked);
      if (!cible) return { ok: false, motif: "aucune label decochee trouvee", nLabels: labels.length };
      cible.scrollIntoView({ block: "center" });
      cible.click();
      return { ok: true, texte: cible.innerText.slice(0, 80) };
    });
    o.mesure("s35d_clic_label", clique);
    await o.attendre(1200);
    const boite = await frageLire(page);
    o.mesure("s35d_frage_lue", boite);
    o.ok(boite.present === true && !!boite.okLabel,
      `S35#L7 — la bascule du regime documentaire ouvre une DECISION (frage()) AVANT l'acte : titre="${boite.titre}" texte="${(boite.texte || "").slice(0, 220)}" okLabel="${boite.okLabel}" gefahr=${boite.gefahr}`);
    await page.screenshot({ path: BILD("frage-regime") }).catch(() => {});
    if (boite.present) {
      const annule = await frageAnnulieren(page);
      o.mesure("s35d_annule", annule);
      await o.attendre(900);
      const apres = await page.evaluate(() => [...document.querySelectorAll("input[type=radio][name=dokregel]")].map((r) => r.checked));
      o.mesure("s35d_apres_annulation", apres);
      o.ok(JSON.stringify(apres) === JSON.stringify(avant), `S35 (securite) — apres Abbrechen, le regime documentaire n'a PAS change : avant=${JSON.stringify(avant)} apres=${JSON.stringify(apres)}`);
    } else {
      // Si aucune boite ne s'est ouverte, verifie qu'AUCUNE ecriture n'a
      // non plus eu lieu directement (securite : pas de frage() = ecrit
      // sans demander, ou rien ne s'est passe).
      const apresSansBoite = await page.evaluate(() => [...document.querySelectorAll("input[type=radio][name=dokregel]")].map((r) => r.checked));
      o.mesure("s35d_apres_sans_boite", apresSansBoite);
      o.ok(JSON.stringify(apresSansBoite) === JSON.stringify(avant), "S35 (securite) — sans boite de decision, verifie qu'aucune ecriture silencieuse n'a eu lieu non plus");
    }
  },
};
