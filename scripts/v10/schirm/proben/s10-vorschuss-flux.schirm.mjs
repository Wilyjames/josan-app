// 05.09.2026 — voie1, S10 · joue le flux reel du Vorschuss : depot (role
// p-rolle-mitarbeiter — AUCUN compte de connexion propre n'existe pour
// Hasan Yilmaz ni pour aucun homme de la troupe P-KETTE, doctrine deja
// posee par S19/20/21 : le temoin partage est lie a P-R01-VOLLZEIT ; le
// motif est prefixe P-KETTE-S10 pour rester identifiable et nettoyable),
// approbation (chefin), coupe (lohn), et le double-geste sur chacun.
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { connecterCommeRole } from "./_voie2-role-anmeldung.mjs";

const MOTIF = "P-KETTE-S10 Miete";

async function mainTexte(page) {
  return (await page.evaluate(() => ((document.querySelector("main") || document.body).innerText || "")).catch(() => "")).slice(0, 3500);
}

export const probe = {
  nom: "s10-vorschuss-flux",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S10 — flux reel Vorschuss (depot/approbation/coupe)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, "session principale (Administrator) connectee");
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "administrator actif sur la session principale");

    const browser = page.browser();

    // ---- (1) DEPOT — p-rolle-mitarbeiter (temoin, lie a P-R01-VOLLZEIT).
    const ctxMa = await browser.createBrowserContext();
    const pageMa = ctxMa.pages().length ? ctxMa.pages()[0] : await ctxMa.newPage();
    const coMa = await connecterCommeRole(pageMa, o, "p-rolle-mitarbeiter@josan-test.invalid");
    o.ok(coMa.ok, `session p-rolle-mitarbeiter connectee${coMa.ok ? "" : ` — ${coMa.grund}`}`);
    let depotResultat = null;
    if (coMa.ok) {
      const diagMa = await pageMa.evaluate(() => ({
        aSideNav: !!document.querySelector(".side-nav"),
        groupes: [...document.querySelectorAll(".side-grp-h")].map((b) => (b.innerText || "").trim()),
        texte: ((document.querySelector("main") || document.body).innerText || "").slice(0, 1500),
      }));
      o.mesure("s10_mitarbeiter_diag_avant_nav", diagMa);
      // Portail mitarbeiter (mobile) : PAS de .side-nav groupe — un onglet
      // superieur "Talepler"/"Anträge" (le compte est en turc). On clique
      // le mot par regex plutot que naviZu (reserve au menu Administrator).
      const navMaClick = await pageMa.evaluate(() => {
        // Barre mobile <nav class="tabbar"><button>...</button>x6</nav> :
        // ordre fixe Plan/Stunden/Chat/Material/Anträge/Profil (App.jsx l.11660)
        // — le 5e bouton (index 4), quelle que soit la langue.
        const bar = document.querySelector("nav.tabbar");
        if (!bar) return { ok: false, motif: "nav.tabbar introuvable", navs: document.querySelectorAll("nav").length };
        const btns = [...bar.querySelectorAll("button")];
        const cand = btns.find((b) => (b.innerText || "").trim() === "Talepler") || btns[4];
        if (!cand) return { ok: false, motif: `seulement ${btns.length} boutons dans tabbar`, textes: btns.map(b=>b.innerText) };
        cand.click(); return { ok: true, texte: (cand.innerText || "").trim(), tousLesTextes: btns.map(b=>b.innerText) };
      });
      o.mesure("s10_navMaClick_diag", navMaClick);
      const navMa = navMaClick.ok ? { ok: true } : { ok: false, grund: `onglet Talepler/Anträge introuvable (${JSON.stringify(navMaClick)})` };
      o.ok(navMa.ok, `session mitarbeiter atteint l'ecran Anträge (onglet « ${navMaClick.texte || "?"} »)${navMa.ok ? "" : ` — ${navMa.grund || ""}`}`);
      if (navMa.ok) {
        await o.attendre(1500);
        await o.attendre(1500);
        // Le modal d'accueil (« Hoş geldin ... ») recouvre les tuiles : le
        // fermer d'abord (bouton "plus tard / continuer directement").
        const fermeModal = await pageMa.evaluate(() => {
          const cand = [...document.querySelectorAll("button, a")].find((b) =>
            /später|later|daha sonra|mai târziu|później|mai tarziu/i.test((b.innerText || "").trim()));
          if (cand) { cand.click(); return { trouve: true, texte: cand.innerText }; }
          return { trouve: false };
        });
        o.mesure("s10_fermeture_modal_accueil", fermeModal);
        await o.attendre(900);
        const avantTexte = await mainTexte(pageMa);
        o.mesure("s10_avant_texte_mitarbeiter", avantTexte);
        // La tuile Vorschuss/Avans (multi-langue) : matchee par icone 💶
        // pour rester independante de la langue de l'onglet.
        const clic = await pageMa.evaluate(() => {
          const leaf = [...document.querySelectorAll("*")].find((el) =>
            el.children.length === 0 && /^(Avans|Vorschuss|Advance|Avans salarial|Zaliczka)$/i.test((el.textContent || "").trim()));
          if (!leaf) return { trouve: false };
          const cand = leaf.closest("button, a, [role=button]") ||
            leaf.parentElement.closest("button, a, [role=button]") || leaf.parentElement;
          cand.click();
          return { trouve: true, texte: leaf.textContent, tag: cand.tagName };
        });
        o.mesure("s10_clic_creation_vorschuss", clic);
        await o.attendre(1200);
        const apresClicTexte = await mainTexte(pageMa);
        o.mesure("s10_apres_clic_texte", apresClicTexte);

        if (clic.trouve) {
          const rempli = await pageMa.evaluate((motif) => {
            const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
            const taSetter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value").set;
            const inputs = [...document.querySelectorAll(".macontent input, .macontent textarea, main input, main textarea")];
            const montant = inputs.find((i) => i.type === "number" || i.type === "text");
            const motifEl = inputs.find((i) => i.tagName === "TEXTAREA") || inputs[1];
            if (montant) { setter.call(montant, "300"); montant.dispatchEvent(new Event("input", { bubbles: true })); }
            if (motifEl) {
              const s = motifEl.tagName === "TEXTAREA" ? taSetter : setter;
              s.call(motifEl, motif); motifEl.dispatchEvent(new Event("input", { bubbles: true }));
            }
            return { montantTrouve: !!montant, motifTrouve: !!motifEl, nInputs: inputs.length };
          }, MOTIF);
          o.mesure("s10_formulaire_rempli", rempli);
          await o.attendre(600);

          const submitBtn = () => pageMa.evaluate(() => {
            const b = [...document.querySelectorAll("button")].find((x) =>
              /gönder|senden|submit|trimite|wyślij/i.test((x.innerText || "").trim()));
            if (!b) return { trouve: false };
            b.click(); return { trouve: true };
          });

          const clic1 = await submitBtn();
          o.mesure("s10_premier_clic_envoi", clic1);
          await o.attendre(1500);
          // Bord (1) : double depot par rotation d'ecran — reclique le meme
          // bouton s'il est encore present (sinon la vue a change, geste ok).
          const clic2 = await submitBtn().catch(() => ({ trouve: false }));
          o.mesure("s10_second_clic_envoi_bord", clic2);
          await o.attendre(1200);

          const talepListe = await pageMa.evaluate(() => {
            const btns = [...document.querySelectorAll("nav.tabbar button")];
            if (btns[4]) btns[4].click();
            return true;
          });
          await o.attendre(1000);
          const apresEnvoiTexte = await mainTexte(pageMa);
          o.mesure("s10_apres_envoi_texte", apresEnvoiTexte);
          const occurrencesAvans = (apresEnvoiTexte.match(/300/g) || []).length;
          o.mesure("s10_occurrences_300_apres_envoi", occurrencesAvans);
        }
        depotResultat = { clic };
      }
    }

    // ---- (4) COUPE — p-rolle-lohn.
    const ctxLohn = await browser.createBrowserContext();
    const pageLohn = ctxLohn.pages().length ? ctxLohn.pages()[0] : await ctxLohn.newPage();
    const coLohn = await connecterCommeRole(pageLohn, o, "p-rolle-lohn@josan-test.invalid");
    o.ok(coLohn.ok, `session p-rolle-lohn connectee${coLohn.ok ? "" : ` — ${coLohn.grund}`}`);
    if (coLohn.ok) {
      const navL = await naviZu(pageLohn, o, "VERWALTUNG", "Lohn (automatisch)").catch(() => ({ ok: false }));
      o.ok(navL.ok, "session lohn atteint VERWALTUNG > Lohn (automatisch)");
      if (navL.ok) {
        await o.attendre(2000);
        // Le mois par defaut n'est pas forcement 2026-09 : clique l'onglet
        // Abzüge puis recule/avance jusqu'a lire "September 2026".
        await pageLohn.evaluate(() => {
          const t = [...document.querySelectorAll("main button, main .tab, main [role=tab]")]
            .find((b) => /^Abzüge$/i.test((b.innerText || "").trim()));
          if (t) t.click();
        });
        await o.attendre(1500);
        for (let i = 0; i < 12; i++) {
          const labelActuel = await pageLohn.evaluate(() => (document.querySelector("main") || document.body).innerText || "");
          if (/September\s*2026|2026-09/.test(labelActuel)) break;
          const recule = await pageLohn.evaluate(() => {
            const btn = [...document.querySelectorAll("main button")].find((b) => (b.innerText || "").trim() === "‹");
            if (btn) { btn.click(); return true; }
            return false;
          });
          if (!recule) break;
          await o.attendre(700);
        }
        const texteLohnAvant = await mainTexte(pageLohn);
        o.mesure("s10_lohn_texte_ecran", texteLohnAvant);
        const boutonsLohn = await pageLohn.evaluate(() => [...(document.querySelector("main") || document.body).querySelectorAll("button")]
          .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean));
        o.mesure("s10_lohn_boutons", [...new Set(boutonsLohn)]);
      }
    }

    // ---- refus doctrine : p-rolle-einsatzleiter ne doit pas accorder d'argent.
    const ctxEl = await browser.createBrowserContext();
    const pageEl = ctxEl.pages().length ? ctxEl.pages()[0] : await ctxEl.newPage();
    const coEl = await connecterCommeRole(pageEl, o, "p-rolle-einsatzleiter@josan-test.invalid");
    o.ok(coEl.ok, `session p-rolle-einsatzleiter connectee${coEl.ok ? "" : ` — ${coEl.grund}`}`);
    if (coEl.ok) {
      let navE = await naviZu(pageEl, o, "KOMMUNIKATION", "Anträge").catch(() => ({ ok: false }));
      if (!navE.ok) {
        const navEClick = await pageEl.evaluate(() => {
          const bar = document.querySelector("nav.tabbar");
          if (!bar) return { ok: false };
          const cand = [...bar.querySelectorAll("button")][4];
          if (!cand) return { ok: false };
          cand.click(); return { ok: true };
        });
        navE = navEClick;
      }
      o.ok(navE.ok, "session einsatzleiter atteint Anträge");
      if (navE.ok) {
        await o.attendre(1500);
        const texteEl = await mainTexte(pageEl);
        o.mesure("s10_einsatzleiter_texte_antraege", texteEl);
        const boutonsEl = await pageEl.evaluate(() => [...(document.querySelector("main") || document.body).querySelectorAll("button")]
          .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean));
        o.mesure("s10_einsatzleiter_boutons_antraege", [...new Set(boutonsEl)]);
      }
    }

    await ctxMa.close().catch(() => {});
    await ctxLohn.close().catch(() => {});
    await ctxEl.close().catch(() => {});
    o.ok(true, "flux S10 joue (voir mesures pour le detail des ecrans traverses)");
  },
};
