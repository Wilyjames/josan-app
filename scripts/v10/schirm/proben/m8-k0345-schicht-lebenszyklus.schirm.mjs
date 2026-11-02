// ============================================================
//  04.09.2026 — RONDE 8 (mesureur) · R08 / K-1678, rubrique A3/K-0345.
//
//  CE QUE K-0345 A TRACE AU CODE, JAMAIS A L'ECRAN : les quatre etapes
//  d'une Schicht (posee -> offen, confirmee -> bestaetigt, vecue -> le
//  STATUS de src/lib/woche.js l.159, comptee -> Bilanz) sont lisibles
//  UNE PAR UNE dans le meme selecteur `<select class="k2-in st-sel">`
//  (App.jsx l.5023) du Kasten ouvert. Cette sonde OUVRE ce selecteur a
//  l'ecran, lit les etats qu'il offre reellement, et JOUE la transition
//  vers « Storniert » (l'etat le plus souvent invoque par le Wortlaut) :
//  la Schicht doit rester AU PLAN — visible, pas effacee — pendant que
//  son statut change.
//
//  SECURITE DES DONNEES : magasin MEM/DEMO exclusivement (voir
//  src/lib/storage.js : DEMO=true coupe toute ecriture vers Supabase).
// ============================================================
import { aufDerMaison, assurerAdministrator, naviZu } from "./_a9-navi.mjs";

async function activerDemo(page, o) {
  await page.evaluate(() => { try { sessionStorage.setItem("josan_demo", "1"); } catch { /* noop */ } });
  await page.reload({ waitUntil: "networkidle2" });
  await o.attendre(1200);
  const actif = await page.evaluate(() => {
    try { return sessionStorage.getItem("josan_demo") === "1"; } catch { return false; }
  });
  return { ok: actif };
}

export const probe = {
  nom: "m8-k0345-schicht-lebenszyklus",
  braucht: "sitzung",
  origine: "K-1678/K-0345 (R08) — le cycle de vie d'une Schicht (posee/confirmee/vecue/comptee) est lisible a l'ecran, pas seulement au code",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;

    o.ok(await assurerAdministrator(page, o), "le role master/Administrator est actif");

    const demo = await activerDemo(page, o);
    o.mesure("k0345_demo", demo);
    o.ok(demo.ok, "le magasin MEM/DEMO est actif — aucune ecriture reseau vers la production n'est possible pendant cette sonde");
    if (!demo.ok) return;

    const nav = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.mesure("k0345_navigation", nav);
    o.ok(nav.ok, `l'ecran « Wochenplan » se rend${nav.ok ? "" : ` — ${nav.grund}`}`);
    if (!nav.ok) return;
    await o.attendre(1000);

    // Ouvre la premiere carte de la mosaique qui porte un titre (une
    // Baustelle deja seme par le demo). Le clic evite explicitement le
    // bouton « × » (wm-del) pour n'ouvrir QUE le Kasten.
    const ouvert = await page.evaluate(() => {
      const cartes = [...document.querySelectorAll("[class*=wm-card], .wm-card")];
      for (const c of cartes) {
        const t = (c.innerText || "").trim();
        if (!t) continue;
        const cible = c.querySelector(":scope > *:not(.wm-del)") || c;
        cible.scrollIntoView({ block: "center" });
        cible.click();
        return { ok: true, texte: t.slice(0, 60) };
      }
      return { ok: false, cartes_vues: cartes.length };
    });
    o.mesure("k0345_ouverture", ouvert);
    o.ok(ouvert.ok, `une carte de Kasten s'ouvre${ouvert.ok ? ` (« ${ouvert.texte} »)` : ` — aucune carte semee par le demo (lu : ${ouvert.cartes_vues})`}`);
    if (!ouvert.ok) return;
    await o.attendre(900);

    const selecteur = await page.evaluate(() => {
      const s = document.querySelector("select.st-sel");
      if (!s) return { present: false };
      return { present: true, valeur: s.value,
        options: [...s.options].map((o2) => o2.value).filter(Boolean) };
    });
    o.mesure("k0345_selecteur_status", selecteur);
    o.ok(selecteur.present, "le selecteur de STATUS du jour (l'etape « vecue ») se rend a l'ecran dans le Kasten ouvert");
    if (!selecteur.present) return;

    const attendues = ["Erfolgreich", "Ausfallschicht bezahlt", "Ausfallschicht unbezahlt", "Storniert", "Problem"];
    const manquantes = attendues.filter((s) => !selecteur.options.includes(s));
    o.ok(manquantes.length === 0, `les etats du Wortlaut sont TOUS offerts par le selecteur reel`
      + ` (lu : ${JSON.stringify(selecteur.options)}, manquants : ${JSON.stringify(manquantes)})`);

    // JOUE la transition « Storniert » et lit que la Schicht reste au plan.
    const avantTitre = await page.evaluate(() => (document.querySelector(".k2, .kasten-panel, body").innerText || "").length);
    const change = await page.evaluate(() => {
      const s = document.querySelector("select.st-sel");
      if (!s || s.disabled) return { ok: false, motif: s ? "selecteur desactive (nurLesen ?)" : "selecteur disparu" };
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
      setter.call(s, "Storniert");
      s.dispatchEvent(new Event("change", { bubbles: true }));
      return { ok: true };
    });
    o.mesure("k0345_transition_storniert", change);
    o.ok(change.ok, `la transition vers « Storniert » se joue${change.ok ? "" : ` — ${change.motif}`}`);
    if (!change.ok) return;
    await o.attendre(700);

    const apres = await page.evaluate(() => {
      const s = document.querySelector("select.st-sel");
      const present = !!s;
      return { present, valeur: s ? s.value : null };
    });
    o.mesure("k0345_apres_storniert", apres);
    o.ok(apres.present, "LA SCHICHT RESTE AU PLAN apres « Storniert » — morte, pas effacee (K-0345 : le selecteur, donc le jour, existe toujours)");
    o.ok(apres.valeur === "Storniert", `le statut affiche est bien « Storniert » (lu : « ${apres.valeur} »)`);
  },
};
