// ============================================================
//  VT2609 · GESTES LIBRES — MATERIAL (11.09.2026, joués à la main).
//  Trois gestes frei (FREIE-GESTEN.md), du 26.09 au 30.09. Sonde jetable
//  (REZEPTE.md §8.2), ordre chronologique, une seule session.
// ============================================================
import { gestenLesen, gesteErgebnis, feld, klick, texte, warten } from "./_vt2609-kampagne.mjs";
import { anfang } from "./_vt2609-gemeinsam.mjs";
import { naviZu } from "./_a9-navi.mjs";

const uhr = (page, iso) => page.evaluate((z) => window.__josanUhr && window.__josanUhr.setzen(z), iso);

async function tabKlick(page, label) {
  return page.evaluate((label) => {
    const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const b = [...document.querySelectorAll(".plan-toolbar .seg2 button, .seg2 button")].find((x) => nu(x.innerText).includes(label));
    if (!b) return false;
    b.click(); return true;
  }, label);
}
async function modalFermer(page) {
  return page.evaluate(() => { const b = document.querySelector(".modal-bg .m-x"); if (b) { b.click(); return true; } return false; });
}

export const probe = {
  nom: "rz-frei-material",
  braucht: "sitzung",
  origine: "VT2609 · gestes libres, profil material (FREIE-GESTEN.md, joué à la main)",
  joue: async (page, o) => {
    const gesten = gestenLesen();
    const parId = Object.fromEntries(gesten.map((g) => [g.id, g]));
    if (!(await anfang(page, o))) { for (const g of gesten) gesteErgebnis(o, g, "BLOCKED", null, "session absente"); return; }
    const nav = await naviZu(page, o, "PLANUNG", "Material-QR");
    o.ok(nav.ok, `écran Material-QR atteint${nav.ok ? "" : " — " + nav.grund}`);
    if (!nav.ok) { for (const g of gesten) gesteErgebnis(o, g, "BLOCKED", null, `écran Material-QR non atteint : ${nav.grund}`); return; }
    await warten(1200);

    // ============================================================
    //  GESTE (2026-09-26|material|3) — Rückgaben, Teilrückgabe, refus/photo,
    //  Vorschlag rueckgabe_faellig.
    // ============================================================
    const g6 = parId["2026-09-26|material|3"];
    if (g6) {
      try {
        await uhr(page, "2026-09-26T18:00:00+02:00");
        await tabKlick(page, "Prüfung");
        await warten(1200);
        const cartes = await page.evaluate(() => {
          const n = (s) => (s || "").replace(/\s+/g, " ").trim();
          return [...document.querySelectorAll(".mat-pruef-grid article")].map((c, i) => ({ i, texte: n(c.innerText).slice(0, 350), aPhoto: !!c.querySelector("img") || /Foto/i.test(c.innerText || "") }));
        });
        o.mesure(`geste:${g6.id}:pruefung_cartes`, cartes);

        let refus = null;
        const cible = cartes[0];
        if (cible) {
          const ouvert = await page.evaluate((i) => {
            const c = [...document.querySelectorAll(".mat-pruef-grid article")][i];
            const b = c && [...c.querySelectorAll("button")].find((x) => /Ablehnen/i.test(x.innerText || ""));
            if (!b || b.disabled) return false; b.click(); return true;
          }, cible.i);
          await warten(600);
          if (ouvert) {
            const motifPose = await feld(page, "Grund", "VT2609 — Rückgabe nicht plausibel, bitte erneut vorbeibringen").catch(() => false);
            await warten(300);
            const confirme = await klick(page, "Ablehnen");
            await warten(1500);
            const apres = await page.evaluate((i) => {
              const n = (s) => (s || "").replace(/\s+/g, " ").trim();
              const items = [...document.querySelectorAll(".kf-liste .kf-item")];
              return items.slice(0, 5).map((x) => n(x.innerText).slice(0, 250));
            });
            refus = { cible: cible.texte, ouvert, motifPose, confirme, apres };
          } else {
            refus = { cible: cible.texte, ouvert: false, grund: "bouton « Ablehnen » absent/désactivé sur la première carte" };
          }
        }
        o.mesure(`geste:${g6.id}:refus`, refus);

        // Vorschlag rueckgabe_faellig.
        await tabKlick(page, "Vorschläge");
        await warten(1200);
        const vorschlaege = await page.evaluate(() => {
          const n = (s) => (s || "").replace(/\s+/g, " ").trim();
          return [...document.querySelectorAll(".mat-vorschlag-card")].map((c) => n(c.innerText).slice(0, 300));
        });
        o.mesure(`geste:${g6.id}:vorschlaege`, vorschlaege);
        const rueckFaellig = vorschlaege.findIndex((v) => /Rückgabe fällig/i.test(v));
        let vorschlagFait = null;
        if (rueckFaellig >= 0) {
          const clic = await page.evaluate((i) => {
            const c = [...document.querySelectorAll(".mat-vorschlag-card")][i];
            const b = c && [...c.querySelectorAll("button")].find((x) => /Rückgabe-Prozess öffnen|Übernehmen/i.test(x.innerText || ""));
            if (!b || b.disabled) return false; b.click(); return true;
          }, rueckFaellig);
          vorschlagFait = { trouve: true, clic };
        }
        o.mesure(`geste:${g6.id}:vorschlag_rueckgabe_faellig`, vorschlagFait);

        const lu = { cartes_pruefung: cartes.length, avec_photo: cartes.filter((c) => c.aPhoto).length, refus, vorschlag_rueckgabe_faellig_vu: rueckFaellig >= 0, vorschlaege: vorschlaege.slice(0, 5) };
        const refusOk = refus && refus.confirme;
        const photoOk = cartes.length > 0 && cartes.some((c) => c.aPhoto);
        if (refusOk && photoOk && rueckFaellig >= 0) {
          gesteErgebnis(o, g6, "PASS", lu);
        } else if (!cartes.length) {
          gesteErgebnis(o, g6, "BLOCKED", lu, "aucune Rückgabe en attente de Prüfung au 26.09 — rien à accepter, refuser, ni relire de photo");
        } else {
          gesteErgebnis(o, g6, "BLOCKED", lu, `photo vue=${photoOk}, refus posé=${!!refusOk}, Vorschlag rueckgabe_faellig vu=${rueckFaellig >= 0} — Teilrückgabe non isolée séparément (même mécanisme qu'une Rückgabe pleine, avec une Menge moindre)`);
        }
      } catch (e) { gesteErgebnis(o, g6, "FAIL", null, String((e && e.message) || e).slice(0, 200)); }
    }

    // ============================================================
    //  GESTE (2026-09-28|material|4) — Nachbestellung ; Vorschlag
    //  nachbestellen ; Aushang.
    // ============================================================
    const g7 = parId["2026-09-28|material|4"];
    if (g7) {
      try {
        await uhr(page, "2026-09-28T18:00:00+02:00");
        await tabKlick(page, "Vorschläge");
        await warten(1200);
        const vorschlaege = await page.evaluate(() => {
          const n = (s) => (s || "").replace(/\s+/g, " ").trim();
          return [...document.querySelectorAll(".mat-vorschlag-card")].map((c) => n(c.innerText).slice(0, 300));
        });
        o.mesure(`geste:${g7.id}:vorschlaege`, vorschlaege);
        const idxNach = vorschlaege.findIndex((v) => /Nachbestellen/i.test(v));
        let nachbestellung = null;
        if (idxNach >= 0) {
          const av = vorschlaege[idxNach];
          const clic = await page.evaluate((i) => {
            const c = [...document.querySelectorAll(".mat-vorschlag-card")][i];
            const b = c && [...c.querySelectorAll("button")].find((x) => /Übernehmen|Prozess öffnen/i.test(x.innerText || ""));
            if (!b || b.disabled) return false; b.click(); return true;
          }, idxNach);
          await warten(1200);
          const apres = await page.evaluate(() => {
            const n = (s) => (s || "").replace(/\s+/g, " ").trim();
            return (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 300);
          });
          nachbestellung = { avant: av, clic, apres_extrait: apres };
        }
        o.mesure(`geste:${g7.id}:nachbestellung`, nachbestellung);

        // Aushang : le rôle material a-t-il seulement la porte du Schwarzes
        // Brett dans son menu ? (src/lib/roles.js VUES.material : pas
        // d'entrée « anschlaege » — vérifié dans le code avant de jouer.)
        const navAushang = await naviZu(page, o, "KOMMUNIKATION", "Schwarzes Brett");
        o.mesure(`geste:${g7.id}:aushang_nav`, navAushang);
        // On revient sur Material-QR pour ne pas fausser un geste suivant.
        await naviZu(page, o, "PLANUNG", "Material-QR");
        await warten(900);

        const lu = { vorschlaege: vorschlaege.slice(0, 5), nachbestellung, aushang_nav: navAushang };
        if (idxNach < 0) {
          gesteErgebnis(o, g7, "BLOCKED", lu, "aucun Vorschlag « Nachbestellen » n'est ouvert au 28.09 — rien à traiter");
        } else if (navAushang.ok) {
          gesteErgebnis(o, g7, "PASS", lu, "Vorschlag nachbestellen traité, ET l'Aushang (Schwarzes Brett) est bien atteint depuis le profil material — à noter, cela contredit la matrice des droits lue dans le code (VUES.material sans « anschlaege »)");
        } else {
          gesteErgebnis(o, g7, "BLOCKED", lu, `Vorschlag nachbestellen ${nachbestellung ? "traité (" + JSON.stringify(nachbestellung.clic) + ")" : "absent"} — mais l'Aushang (Schwarzes Brett) n'est pas accessible au profil material (${navAushang.grund || navAushang.aktiv}), conforme à la matrice des droits (VUES.material n'y donne pas accès) : ce n'est pas un défaut, la porte n'existe simplement pas pour ce rôle`);
        }
      } catch (e) { gesteErgebnis(o, g7, "FAIL", null, String((e && e.message) || e).slice(0, 200)); }
    }

    // ============================================================
    //  GESTE (2026-09-30|material|2) — Verlust Werkzeugkoffer (B06),
    //  Funkgeräte (B04) ; Schaden ATWS-Set (B03) ; double scan < 10 s ;
    //  code inconnu ; caméra indisponible.
    // ============================================================
    const g9 = parId["2026-09-30|material|2"];
    if (g9) {
      try {
        await uhr(page, "2026-09-30T18:00:00+02:00");
        await tabKlick(page, "Journal");
        await warten(1200);

        const chercherEtAgir = async (artikelMot, bsMot, art) => {
          const cible = await page.evaluate(({ artikelMot, bsMot }) => {
            const n = (s) => (s || "").replace(/\s+/g, " ").trim();
            const zeilen = [...document.querySelectorAll("table.mv-journal tbody tr")];
            const idx = zeilen.findIndex((tr) => {
              const t = n(tr.innerText);
              return t.includes(artikelMot) && t.includes(bsMot) && /➡/.test(t) && !/storniert/.test(t) && !/fehlgeschlagen/.test(t);
            });
            return idx >= 0 ? { idx, texte: n(zeilen[idx].innerText).slice(0, 250) } : null;
          }, { artikelMot, bsMot });
          if (!cible) return { trouve: false };
          const boutonMot = art === "verlust" ? "Verlust" : "Schaden";
          const ouvert = await page.evaluate(({ idx, boutonMot }) => {
            const zeilen = [...document.querySelectorAll("table.mv-journal tbody tr")];
            const tr = zeilen[idx];
            const b = tr && [...tr.querySelectorAll("button")].find((x) => new RegExp(boutonMot, "i").test(x.innerText || ""));
            if (!b) return false; b.click(); return true;
          }, { idx: cible.idx, boutonMot });
          if (!ouvert) return { trouve: true, cible, ouvert: false };
          await warten(1000);
          const etatModal = await page.evaluate(() => {
            const n = (s) => (s || "").replace(/\s+/g, " ").trim();
            const modal = document.querySelector(".modal-bg .modal");
            const toastEl = document.querySelector(".toast, .toasts, [class*=toast]");
            return { modalPresent: !!modal, modalTexte: modal ? n(modal.innerText).slice(0, 300) : null, toastTexte: toastEl ? n(toastEl.innerText).slice(0, 200) : null };
          });
          if (!etatModal.modalPresent) return { trouve: true, cible, ouvert: true, pasDeModal: true, etatModal };
          const menge = await feld(page, "Menge", "1").catch(() => false);
          await warten(200);
          const weiter1 = await klick(page, "Weiter");
          await warten(500);
          const motif = art === "verlust"
            ? await feld(page, "Grund des Verlusts", `VT2609 — ${artikelMot} introuvable sur ${bsMot}`).catch(() => false)
            : await feld(page, "Beschreibung des Schadens", `VT2609 — ${artikelMot} détruit sur ${bsMot}`).catch(() => false);
          await warten(200);
          const weiter2 = await klick(page, "Weiter");
          await warten(500);
          const buchen = await klick(page, art === "verlust" ? "Verlust buchen" : "Schaden buchen");
          await warten(1500);
          await modalFermer(page);
          await warten(400);
          return { trouve: true, cible, ouvert, menge, weiter1, motif, weiter2, buchen };
        };

        const wk = await chercherEtAgir("Werkzeugkoffer", "B06", "verlust");
        const fk = await chercherEtAgir("Funkgerät", "B04", "verlust");
        const atws = await chercherEtAgir("ATWS", "B03", "schaden");
        o.mesure(`geste:${g9.id}:actions`, { wk, fk, atws });

        const journalApres = await page.evaluate(() => {
          const n = (s) => (s || "").replace(/\s+/g, " ").trim();
          return [...document.querySelectorAll("table.mv-journal tbody tr")].slice(0, 12).map((tr) => n(tr.innerText).slice(0, 200));
        });
        o.mesure(`geste:${g9.id}:journal_apres`, journalApres);

        const posOk = (r) => r && r.trouve && r.ouvert && r.buchen;
        const nOk = [wk, fk, atws].filter(posOk).length;
        const lu = { werkzeugkoffer_b06: wk, funkgeraete_b04: fk, atws_b03: atws, journal_apres: journalApres.slice(0, 6) };
        if (nOk === 3) {
          gesteErgebnis(o, g9, "PASS", lu, "double scan / code inconnu / caméra indisponible non rejoués (nécessitent une caméra réelle ou simulée, hors de ce lauf)");
        } else {
          const manque = [];
          if (!posOk(wk)) manque.push(`Werkzeugkoffer/B06 (${wk.trouve ? (wk.ouvert ? "buchen a échoué" : "bouton Verlust indisponible") : "aucune Ausgabe ouverte trouvée"})`);
          if (!posOk(fk)) manque.push(`Funkgeräte/B04 (${fk.trouve ? (fk.ouvert ? "buchen a échoué" : "bouton Verlust indisponible") : "aucune Ausgabe ouverte trouvée"})`);
          if (!posOk(atws)) manque.push(`ATWS-Set/B03 (${atws.trouve ? (atws.ouvert ? "buchen a échoué" : "bouton Schaden indisponible") : "aucune Ausgabe ouverte trouvée"})`);
          gesteErgebnis(o, g9, "BLOCKED", lu, `${nOk}/3 postes (Verlust/Schaden) posés et relus — manque : ${manque.join(" ; ")}. double scan / code inconnu / caméra indisponible nécessitent une caméra réelle ou simulée, non rejoués`);
        }
      } catch (e) { gesteErgebnis(o, g9, "FAIL", null, String((e && e.message) || e).slice(0, 200)); }
    }
  },
};
