// ============================================================
//  05.09.2026 — S46 « Das Auto geht, die Leiter bleibt » (voie3) — ACTE
//  CENTRAL REELLEMENT JOUE : creation d'un Ereignis (panne, 1480,00 EUR)
//  sur le vehicule reel de la troupe Auteur 3 `P-FZ-HAN-JS-412`, puis
//  suppression du vehicule a l'ecran (FUHRPARK > Fahrzeugliste), lecture
//  VERBATIM de la boite de confirmation, et lecture de la cascade sur
//  Ereignisse + Verlauf.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { profilWechseln } from "./_s41-42-voie3-gemeinsam.mjs";

const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

export const probe = {
  nom: "s46-auto-leiter-voie3",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S46 — Das Auto geht, die Leiter bleibt",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `s46 : session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "s46 : Administrator actif au depart");

    // ---------- (1) FUHRPARK > Ereignisse : panne 1480,00 EUR sur -412 ----------
    const rF = await profilWechseln(page, o, "Fuhrpark");
    o.ok(rF.ok, `s46 : role Fuhrpark actif${rF.ok ? "" : ` — ${rF.grund}`}`);
    const navEreig = await naviZu(page, o, "FUHRPARK", "Ereignisse");
    o.ok(navEreig.ok, `s46 : ecran Ereignisse atteint${navEreig.ok ? "" : ` — ${navEreig.grund}`}`);
    if (!navEreig.ok) return;
    await o.attendre(1000);
    const avantEreig = await page.evaluate(() => { const m = (document.body.innerText || "").match(/EREIGNISSE\s*\((\d+)\)/); return m ? +m[1] : -1; });
    o.mesure("s46_ereignisse_avant", avantEreig);

    const clicPlus = await klickText(page, "＋ Ereignis") || await klickText(page, "+ Ereignis") || await klickText(page, "Ereignis");
    o.ok(clicPlus, "s46 : « + Ereignis » se clique");
    await o.attendre(800);

    const fahrzeugChoisi = await page.evaluate(() => {
      const sel = [...document.querySelectorAll("select")].find((s) => [...s.options].some((op) => /412/.test(op.textContent || "")));
      if (!sel) return "select_absent";
      const opt = [...sel.options].find((op) => /412/.test(op.textContent || ""));
      sel.value = opt.value; sel.dispatchEvent(new Event("change", { bubbles: true }));
      return "ok:" + opt.textContent.trim();
    });
    o.mesure("s46_fahrzeug_412_choisi", fahrzeugChoisi);
    await o.attendre(400);

    const kostenPose = await page.evaluate((val) => {
      const label = [...document.querySelectorAll("label")].find((l) => /Kosten/i.test(l.innerText || ""));
      const input = label && label.querySelector("input");
      if (!input) return false;
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(input, val);
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }, "1480");
    o.mesure("s46_kosten_1480_pose", kostenPose);

    const beschreibungPose = await page.evaluate((val) => {
      const label = [...document.querySelectorAll("label")].find((l) => /Beschreibung/i.test(l.innerText || ""));
      const ta = label && label.querySelector("textarea");
      if (!ta) return false;
      const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value").set;
      setter.call(ta, val);
      ta.dispatchEvent(new Event("input", { bubbles: true }));
      ta.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }, "Panne KW39 P-KETTE-S46 : Kupplung durch, Fahrzeug steht (Sarstedt)");
    o.ok(beschreibungPose, "s46 : description de la panne saisie");
    await o.attendre(300);

    const clicSpeichern = await klickText(page, "Speichern");
    o.ok(clicSpeichern, "s46 : « Speichern » de l'Ereignis se clique");
    await o.attendre(1200);
    const apresEreig = await page.evaluate(() => { const m = (document.body.innerText || "").match(/EREIGNISSE\s*\((\d+)\)/); return m ? +m[1] : -1; });
    o.mesure("s46_ereignisse_apres_creation", apresEreig);
    o.ok(apresEreig === avantEreig + 1, `s46 : 1 Ereignis de plus (avant=${avantEreig}, apres=${apresEreig})`);
    const cEreig = await corps(page);
    o.mesure("s46_ereignis_1480_visible", cEreig.includes("1.480,00") || cEreig.includes("1480,00") || cEreig.includes("1 480,00"));

    // ---------- (2) FUHRPARK > Fahrzeugliste : suppression de -412 ----------
    const navFz = await naviZu(page, o, "FUHRPARK", "Fahrzeugliste");
    o.ok(navFz.ok, `s46 : ecran Fahrzeugliste atteint${navFz.ok ? "" : ` — ${navFz.grund}`}`);
    if (!navFz.ok) return;
    await o.attendre(1000);
    const nbAvant = await page.evaluate(() => { const m = (document.body.innerText || "").match(/FAHRZEUGE\s*\((\d+)\)/); return m ? +m[1] : -1; });
    o.mesure("s46_fahrzeuge_avant_suppression", nbAvant);

    // Localise la carte du vehicule -412 puis son bouton "Löschen" A L'INTERIEUR de cette carte.
    const clicLoeschen = await page.evaluate(() => {
      const cartes = [...document.querySelectorAll(".kf-item, .kf-liste > *")];
      const carte = cartes.find((c) => /412/.test(c.innerText || ""));
      if (!carte) return "carte_absente";
      const btn = [...carte.querySelectorAll("button")].find((b) => /L.schen|löschen/i.test(b.innerText || ""));
      if (!btn) return "bouton_absent";
      btn.scrollIntoView({ block: "center", behavior: "instant" });
      btn.click();
      return "clique";
    });
    o.ok(clicLoeschen === "clique", `s46 : bouton « Löschen » de la carte -412 clique (lu: ${clicLoeschen})`);
    if (clicLoeschen !== "clique") return;
    await o.attendre(900);

    // ---------- (3) Boite de confirmation : lecture VERBATIM ----------
    const boite = await page.evaluate(() => {
      const modal = document.querySelector(".modal-bg .modal");
      if (!modal) return null;
      const titel = modal.querySelector(".modal-h b");
      const texte = modal.querySelector("p");
      const hints = [...modal.querySelectorAll(".hint")].map((h) => h.innerText.trim());
      const wortHint = [...modal.querySelectorAll("div")].find((d) => /Zum Best.tigen dieses Wort/i.test(d.innerText || ""));
      return {
        titel: titel ? titel.innerText.trim() : null,
        texte: texte ? texte.innerText.trim() : null,
        hints,
        mot_exige_present: !!wortHint,
        boutons: [...modal.querySelectorAll("button")].map((b) => b.innerText.trim()).filter(Boolean),
      };
    });
    o.mesure("s46_boite_confirmation_verbatim", boite);
    o.ok(!!boite, "s46 : la boite de confirmation de suppression s'affiche");
    if (boite) {
      o.ok(boite.titel && /Fahrzeug.*l.schen/i.test(boite.titel), `s46 : titre de la boite (lu: « ${boite.titel} »)`);
      const nommeEnClair = boite.texte && /412/.test(boite.texte) && !/[0-9a-f]{8}-[0-9a-f]{4}/.test(boite.texte);
      o.ok(nommeEnClair, `s46 : la cible est nommee EN CLAIR (kennzeichen), jamais un UUID (lu texte: « ${boite.texte} »)`);
      const emportChiffre = boite.hints.join(" ");
      const aDesChiffres = /\d+\s*(Protokoll|Dokument|Anfrage)/i.test(emportChiffre);
      o.mesure("s46_emport_chiffre_present", aDesChiffres);
      o.ok(aDesChiffres, `s46 : la boite annonce l'emport avec des CHIFFRES (protocoles/documents/demandes) — lu details: « ${emportChiffre} » (attendu : « 1 protocole, 2 documents, 1 demande » selon le scenario)`);
    }

    // Saisit le mot LÖSCHEN si exige, puis confirme.
    if (boite && boite.mot_exige_present) {
      await page.evaluate(() => {
        const modal = document.querySelector(".modal-bg .modal");
        const input = modal.querySelector("input.inp");
        if (input) {
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          setter.call(input, "LÖSCHEN");
          input.dispatchEvent(new Event("input", { bubbles: true }));
          input.dispatchEvent(new Event("change", { bubbles: true }));
        }
      });
      await o.attendre(300);
    }
    const clicConfirmer = await page.evaluate(() => {
      const modal = document.querySelector(".modal-bg .modal");
      if (!modal) return "modal_absente";
      const btn = [...modal.querySelectorAll("button")].find((b) => /Ja, Fahrzeug l.schen/i.test(b.innerText || ""));
      if (!btn) return "bouton_confirmer_absent";
      if (btn.disabled) return "bouton_desactive";
      btn.click();
      return "clique";
    });
    o.ok(clicConfirmer === "clique", `s46 : confirmation de suppression cliquee (lu: ${clicConfirmer})`);
    await o.attendre(1500);

    // ---------- (4) Lecture post-suppression : Fahrzeugliste ----------
    const cApresListe = await corps(page);
    o.mesure("s46_412_absent_apres_suppression", !cApresListe.includes("412"));
    const nbApres = await page.evaluate(() => { const m = (document.body.innerText || "").match(/FAHRZEUGE\s*\((\d+)\)/); return m ? +m[1] : -1; });
    o.mesure("s46_fahrzeuge_apres_suppression", nbApres);
    o.ok(nbApres === nbAvant - 1, `s46 : 1 vehicule de moins (avant=${nbAvant}, apres=${nbApres})`);

    // ---------- (5) Ereignisse : la panne 1480,00 EUR a-t-elle survecu (archivee) ? ----------
    const navEreig2 = await naviZu(page, o, "FUHRPARK", "Ereignisse");
    if (navEreig2.ok) {
      await o.attendre(1000);
      const cE = await corps(page);
      const panneSurvit = cE.includes("Kupplung durch") || cE.includes("1.480,00") || cE.includes("1480,00");
      o.mesure("s46_panne_1480_survit_apres_suppression", panneSurvit);
      o.ok(panneSurvit, `s46 : l'evenement panne (1480,00 EUR) reste lisible APRES la suppression du vehicule, comme archive (attendu par le scenario) — lu present=${panneSurvit}`);
      const nbEreigApresSuppr = await page.evaluate(() => { const m = (document.body.innerText || "").match(/EREIGNISSE\s*\((\d+)\)/); return m ? +m[1] : -1; });
      o.mesure("s46_ereignisse_apres_suppression_vehicule", nbEreigApresSuppr);
    }

    // ---------- (6) Verlauf : fahrzeug_geloescht signe son auteur ----------
    await profilWechseln(page, o, "Administrator");
    const navVerlauf = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
    if (navVerlauf.ok) {
      await o.attendre(1200);
      const cV = await corps(page);
      const ligneTrouvee = /fahrzeug.geloescht/i.test(cV) || /412/.test(cV);
      o.mesure("s46_verlauf_corps_extrait", cV.slice(0, 1200));
      o.ok(ligneTrouvee, `s46 : une ligne de Verlauf mentionne la suppression du vehicule -412 (lu present=${ligneTrouvee})`);
    } else {
      o.mesure("s46_verlauf_nav_echec", navVerlauf.grund);
    }
  },
};
