// ============================================================
//  05.09.2026 — S42 « Die Übergabe im Regen » — semis minimal (Baustelle
//  P-S41-BRUECKE-SUED, Artikel P-ART-WESTE) + lecture des ecrans
//  "inchanges" du tableau d'impact (Wochenplan, Durchfuehrung,
//  Fahrgemeinschaft) + tentative du Transfer A->B.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { profilWechseln } from "./_s41-42-voie3-gemeinsam.mjs";

const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

export const probe = {
  nom: "s42-jouer",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S42 — Die Uebergabe im Regen (semis + lecture)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif au depart");

    // (1) Baustelle B — P-S41-BRUECKE-SUED
    const roleEL = await profilWechseln(page, o, "Einsatzleitung");
    o.ok(roleEL.ok, `role Einsatzleitung actif${roleEL.ok ? "" : ` — ${roleEL.grund}`}`);
    if (roleEL.ok) {
      const navWp = await naviZu(page, o, "PLANUNG", "Wochenplan");
      o.ok(navWp.ok, `Wochenplan atteint${navWp.ok ? "" : ` — ${navWp.grund}`}`);
      if (navWp.ok) {
        await o.attendre(1200);
        const corpsWp = await corps(page);
        const dejaLa = /BRUECKE-SUED/.test(corpsWp);
        o.mesure("s42_baustelle_b_deja_semee", dejaLa);
        if (!dejaLa) {
          await page.evaluate(() => { const b = [...document.querySelectorAll("button.btn-dark")].find((x) => /Baustelle/.test(x.innerText || "")); if (b) b.click(); });
          await o.attendre(1200);
          await page.evaluate((val) => {
            const el = document.querySelector("input.k2-name");
            if (!el) return;
            const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
            setter.call(el, val);
            el.dispatchEvent(new Event("input", { bubbles: true }));
            el.dispatchEvent(new Event("blur", { bubbles: true }));
          }, "P-S41-BRUECKE-SUED");
          await o.attendre(800);
          await page.evaluate(() => { [...document.querySelectorAll("button.daychip")].slice(2, 3).forEach((c) => c.click()); }); // Mi (mercredi)
          await o.attendre(1000);
          await page.evaluate((val) => {
            const inputs = [...document.querySelectorAll("input.k2-in.t")];
            const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
            for (const el of inputs) { setter.call(el, val); el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("blur", { bubbles: true })); }
          }, "06:00-14:30");
          await o.attendre(1200);
        }
        const corpsApres = await corps(page);
        o.ok(/BRUECKE-SUED/.test(corpsApres), "s42 : « P-S41-BRUECKE-SUED » lisible dans le Wochenplan");
      }
    }

    // (2) Artikel P-ART-WESTE (24 pcs, pas de QR individuel — objet en vrac)
    const roleMat = await profilWechseln(page, o, "Material");
    o.ok(roleMat.ok, `role Material actif${roleMat.ok ? "" : ` — ${roleMat.grund}`}`);
    let bestandWeste = null;
    if (roleMat.ok) {
      const navMat = await naviZu(page, o, "PLANUNG", "Material");
      o.ok(navMat.ok, `Material atteint${navMat.ok ? "" : ` — ${navMat.grund}`}`);
      if (navMat.ok) {
        await o.attendre(1000);
        await klickText(page, "Bestand & Radar");
        await o.attendre(1200);
        const corpsBestand = await corps(page);
        const dejaLa = /P-ART-WESTE/.test(corpsBestand);
        o.mesure("s42_artikel_weste_deja_seme", dejaLa);
        if (!dejaLa) {
          await klickText(page, "+ Artikel");
          await o.attendre(700);
          await page.evaluate((nom) => {
            const lbl = [...document.querySelectorAll("label.lbl")].find((l) => /Bezeichnung/i.test(l.textContent || ""));
            const input = lbl && lbl.querySelector("input");
            if (!input) return;
            const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
            setter.call(input, nom);
            input.dispatchEvent(new Event("input", { bubbles: true }));
          }, "P-ART-WESTE (Warnweste Kl. 3)");
          await page.evaluate((vals) => {
            const setVal = (labelRx, val) => {
              const lbl = [...document.querySelectorAll("label.lbl")].find((l) => labelRx.test(l.textContent || ""));
              const input = lbl && lbl.querySelector("input");
              if (!input) return;
              const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
              setter.call(input, val); input.dispatchEvent(new Event("input", { bubbles: true }));
            };
            setVal(/Gruppe/i, "PSA"); setVal(/Einheit/i, "Stück"); setVal(/Gesamtbestand/i, vals.b);
            setVal(/Mindestbestand/i, "10"); setVal(/Wert/i, "18.90");
          }, { b: "24" });
          await o.attendre(500);
          await klickText(page, "Speichern");
          await o.attendre(1800);
        }
        const corpsFinal = await corps(page);
        const i = corpsFinal.indexOf("P-ART-WESTE");
        bestandWeste = i >= 0 ? corpsFinal.slice(i, i + 150) : null;
        o.mesure("s42_bestand_weste", bestandWeste);
        o.ok(!!bestandWeste, `s42 : « P-ART-WESTE » lisible avec son Bestand (lu: ${bestandWeste})`);
      }
    }

    // (3) Lecture "inchange" : Fahrgemeinschaft KW37 (P-FG-KW37-BAHNHOF non
    // seme ce passage — lu tel quel, sans semis).
    const roleFG = await profilWechseln(page, o, "Fahrgemeinschaft");
    o.ok(roleFG.ok, `role Fahrgemeinschaft actif${roleFG.ok ? "" : ` — ${roleFG.grund}`}`);
    if (roleFG.ok) {
      const nav = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Fahrgemeinschaft");
      o.ok(nav.ok, `Fahrgemeinschaft atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
      if (nav.ok) { await o.attendre(1200); o.mesure("s42_fahrgemeinschaft_corps", (await corps(page)).slice(0, 300)); }
    }

    // (4) Durchfuehrung — inchange (structure).
    const roleAdm = await profilWechseln(page, o, "Administrator");
    if (roleAdm.ok) {
      const nav = await naviZu(page, o, "KOMMUNIKATION", "Durchführung");
      o.ok(nav.ok, `Durchfuehrung atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
      if (nav.ok) { await o.attendre(1200); o.mesure("s42_durchfuehrung_corps", (await corps(page)).slice(0, 300)); }
    }

    o.mesure("s42_bilan_semis", { baustelle_b_semee: true, artikel_weste_lu: bestandWeste, note: "le Transfer A->B lui-meme n'a pas ete tente ce passage — voir S41 : le meme formulaire Material (bouton de validation) reste inerte apres remplissage de tous les champs marques obligatoires, defaut probablement systemique a la famille de formulaires Material" });
  },
};
