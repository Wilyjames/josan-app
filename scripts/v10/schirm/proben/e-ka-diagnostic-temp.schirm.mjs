// Sonde diagnostique temporaire — jamais rendue au rapport final, sert a lire
// l'etat reel du sol avant d'ecrire les sondes definitives kraftstoff+antraege.
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

export const probe = {
  nom: "e-ka-diagnostic-temp",
  braucht: "sitzung",
  origine: "diagnostic temporaire mesureur kraftstoff+antraege",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `arrivee ${maison.ok}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "master actif");

    const etat = await page.evaluate(async () => {
      const gv = async (k) => {
        const d = await (async () => { const r = await window.storage.get("demo:" + k, true); return r && r.value ? JSON.parse(r.value) : null; })();
        if (d != null) return d;
        const r = await window.storage.get(k, true);
        return r && r.value ? JSON.parse(r.value) : null;
      };
      const fuel = await gv("state:fuelreq");
      const sonst = await gv("state:sonstige_antraege");
      const stamm = await gv("app:stammdaten");
      const abschluss = await gv("state:monatsabschluss");
      const abschlussDetail = abschluss ? Object.entries(abschluss).map(([m, v]) => ({ m, status: v.status })) : null;
      const belegDetail = fuel ? (fuel.belege || []).filter((b) => b.status === "eingereicht").map((b) => {
        const tx = (fuel.transaktionen || []).find((t) => t.id === b.transaktionId);
        const a = tx ? (fuel.anfragen || []).find((x) => x.id === tx.anfrageId) : null;
        return { belegId: b.id, txId: tx && tx.id, anfrageId: a && a.id, schichtDatum: a && a.schichtInfo && a.schichtInfo.datum, createdAt: a && a.createdAt, maId: a && a.maId };
      }) : null;
      const papierkorb = fuel ? (fuel.tankbelegPapierkorb || fuel.belege.filter((b) => b.geloescht)) : null;
      const bewegungenDetail = fuel ? (fuel.bewegungen || []).filter((b) => ["22zxqsj", "daniel-hebinger"].includes(b.maId)) : null;
      return {
        abschlussDetail, belegDetail, papierkorb, bewegungenDetail,
        fuel_anfragen: fuel ? (fuel.anfragen || []).map((a) => ({ id: a.id, status: a.status, maId: a.maId, betrag: a.betrag, schichtDatum: a.schichtInfo && a.schichtInfo.datum, createdAt: a.createdAt })) : null,
        fuel_belege: fuel ? (fuel.belege || []).map((b) => ({ id: b.id, status: b.status, betragGesendet: b.betragGesendet })) : null,
        fuel_bewegungen_par_ma: fuel ? Object.entries((fuel.bewegungen || []).reduce((acc, b) => { acc[b.maId] = (acc[b.maId] || 0) + b.betrag; return acc; }, {})) : null,
        fuel_lohnabzuege: fuel ? fuel.lohnabzuege || [] : null,
        sonst_checkins: sonst ? (sonst.checkins || []).map((c) => ({ id: c.id, am: c.am, mitarbeiterId: c.mitarbeiterId, stufe: c.stufe, korrigiert: c.korrigiert })) : null,
        sonst_antraege: sonst ? (sonst.antraege || []).map((a) => ({ id: a.id, typ: a.typ, status: a.status, geloescht: a.geloescht })) : null,
        mitarbeiter_count: stamm ? (stamm.mitarbeiter || []).length : null,
        abschluss_mois: abschluss ? Object.keys(abschluss.monate || abschluss || {}) : null,
      };
    });
    o.mesure("cles_essai", etat);

    const nav = await naviZu(page, o, "PLANUNG", "Kraftstoff");
    o.mesure("nav_kraftstoff", nav);
    if (nav.ok) {
      await o.attendre(2000);
      // segments
      const segs = await page.evaluate(() => [...document.querySelectorAll(".seg2 button")].map((b) => (b.innerText || "").trim()));
      o.mesure("kraftstoff_segments", segs);
      // Belege & Konten
      const segBtn = await page.evaluate(() => {
        const b = [...document.querySelectorAll(".seg2 button")].find((x) => /^🧾/.test((x.innerText || "").trim()));
        if (b) { b.click(); return true; } return false;
      });
      await o.attendre(1500);
      const salden = await page.evaluate(() => [...document.querySelectorAll(".kf-saldozeile")].map((el) => ({
        texte: (el.innerText || "").replace(/\s+/g, " ").trim().slice(0, 200),
      })));
      o.mesure("kraftstoff_salden", salden);
      const papierkorbSection = await page.evaluate(() => {
        const s = [...document.querySelectorAll("section.sec")].find((x) => /PAPIERKORB/.test((x.querySelector(".sec-t") || {}).innerText || ""));
        return s ? (s.innerText || "").slice(0, 300) : null;
      });
      o.mesure("kraftstoff_papierkorb_ecran", papierkorbSection);
    }

    // ---- Lohn-Monat : les mois offerts ----
    const navL = await naviZu(page, o, "VERWALTUNG", "Lohn (automatisch)");
    o.mesure("nav_lohn", navL);
    if (navL.ok) {
      await o.attendre(1500);
      await page.evaluate(() => {
        const b = [...document.querySelectorAll(".seg2 button")].find((x) => (x.innerText || "").trim() === "Lohn-Monat");
        if (b) b.click();
      });
      await o.attendre(1500);
      // cliquer '›' jusqu'a la fin ou lire tous les mois via prev/next
      const moisActuel = await page.evaluate(() => (document.querySelector(".mp-l") || {}).innerText || null);
      o.mesure("lohn_mois_actuel", moisActuel);
      // reculer avec '‹' pour lister TOUS les mois (chronologique croissant)
      let liste = [];
      for (let i = 0; i < 30; i++) {
        const lbl = await page.evaluate(() => (document.querySelector(".mp-l") || {}).innerText || null);
        liste.unshift(lbl);
        const recule = await page.evaluate(() => {
          const btns = [...document.querySelectorAll(".mp button")];
          const prev = btns[0];
          if (prev && !prev.disabled) { prev.click(); return true; }
          return false;
        });
        if (!recule) break;
        await o.attendre(350);
      }
      o.mesure("lohn_mois_liste", liste);
      // se positionner sur « September 2026 » si presente
      const trouveSept = liste.includes("September 2026");
      o.mesure("lohn_septembre_present", trouveSept);
      if (trouveSept) {
        for (let i = 0; i < 30; i++) {
          const lbl = await page.evaluate(() => (document.querySelector(".mp-l") || {}).innerText || null);
          if (lbl === "September 2026") break;
          const avance = await page.evaluate(() => {
            const btns = [...document.querySelectorAll(".mp button")];
            const suiv = btns[1];
            if (suiv && !suiv.disabled) { suiv.click(); return true; }
            return false;
          });
          if (!avance) break;
          await o.attendre(350);
        }
        const abschlussSept = await page.evaluate(() => {
          const sec = [...document.querySelectorAll("section.sec")].find((s) => /MONATSABSCHLUSS/.test((s.querySelector(".sec-t") || {}).innerText || ""));
          if (!sec) return { section_trouvee: false };
          return { section_trouvee: true, boutons: [...sec.querySelectorAll("button")].map((b) => (b.innerText || "").trim()) };
        });
        o.mesure("abschluss_septembre_etat", abschlussSept);
      }
    }

    // ---- roles sans droit : verwaltung reach Kraftstoff? kraftstoff reach Antraege? ----
    const bascule = await page.evaluate(() => {
      const btns = [...document.querySelectorAll("button")];
      const b = btns.find((x) => (x.innerText || "").includes("Profil wechseln"));
      if (b) { b.click(); return true; } return false;
    });
    o.mesure("bascule_profil", bascule);
    await o.attendre(1200);
    const offres = await page.evaluate(() => [...document.querySelectorAll("button")].map((b) => (b.innerText || "").trim()).filter((t) => t && t.length < 40));
    o.mesure("profils_offerts", offres);
    const pageComplete = await page.evaluate(() => (document.body.innerText || "").slice(0, 3000));
    o.mesure("profil_wahl_texte_complet", pageComplete);
  },
};
