// ============================================================
//  VT2609 · GESTE LIBRE — VERWALTUNG (11.09.2026, joué à la main).
//  Un seul geste frei pour ce profil sur les quatre jours clos :
//    2026-09-24|verwaltung|0 — « Dossiers des quinze relus ; radar
//    J-60 / J-30 / J-7 ; Schulung planifiée ; Urlaubskonto ».
//
//  LA PHRASE NOMME QUATRE FAITS, ET §8.4 DU CONTRAT EXIGE QUE TOUT SOIT
//  POSÉ ET RELU POUR UN PASS. Chacun reçoit donc sa propre mesure :
//    ① les quinze dossiers se relisent dans la matrice Mitarbeiter ×
//      Dokumenttypen de l'écran « Dokumente & Scheine » ;
//    ② les deux radars (« WER IST NICHT PLANBAR », « LÄUFT DEMNÄCHST AB »)
//      sont là, et l'escalier d'avertissement d'un Dokumenttyp est POSÉ à
//      60, 30, 7 puis relu en trois puces « J-60 · J-30 · J-7 » (le champ
//      data-testid="dokumenttyp-warnstufen" du registre, VerwaltungBereich
//      .jsx l.427 — la seule main de l'app sur cet escalier) ;
//    ③ une Schulung est PLANIFIÉE et relue dans la liste ;
//    ④ l'Urlaubskonto rend les quinze comptes.
//
//  POURQUOI LA SCHULUNG EST DATÉE HORS CAMPAGNE. Une Schulung est une
//  PÉRIODE : ses jours comptent comme UP au Nachweis et bloquent la
//  planification (VerwaltungBereich.jsx l.920). Les quinze UP que le monde
//  porte sont datées du 29.09 au 02.10 et appartiennent à la famille
//  vw-schulung ; en poser une de plus dans la fenêtre de la campagne
//  ajouterait des jours d'UP que l'oracle n'attend pas — « le sol fait
//  foi » (REZEPTE §7.10). Celle-ci est donc planifiée bien APRÈS le
//  dernier jour du cahier : c'est un vrai acte de planification, relu à
//  l'écran, qui ne déplace pas un centime du mois de septembre ni
//  d'octobre. Son Thema porte la marque VT2609 pour le nettoyage.
// ============================================================
import { gestenLesen, gesteErgebnis, uhrSetzen, berlin, warten, feld, klick, DATENSATZ } from "./_vt2609-kampagne.mjs";
import { naviZu, aufDerMaison } from "./_a9-navi.mjs";

const norm = (t) => String(t || "").replace(/\s+/g, " ").trim();
const NAMEN = (DATENSATZ.mitarbeiter || []).map((m) => m.name);

const THEMA_PLAN = "VT2609 Jahresunterweisung (geplant)";
const SCHULUNG_VON = "2026-11-10";     // hors des 14 jours du cahier : aucun UP ajouté au mois joué
const SCHULUNG_BIS = "2026-11-10";

/** Le texte d'une section repérée par son titre `.sec-t`. */
const sektion = (page, titel) => page.evaluate((titel) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const t = [...document.querySelectorAll(".sec-t")].find((x) => n(x.innerText).toUpperCase().includes(titel.toUpperCase()));
  if (!t) return null;
  const sec = t.closest(".sec") || t.parentElement.parentElement;
  return sec ? n(sec.innerText).slice(0, 2500) : null;
}, titel);

export const probe = {
  nom: "rz-frei-verwaltung",
  braucht: "sitzung",
  origine: "VT2609 · geste libre du profil verwaltung (FREIE-GESTEN.md, joué à la main)",
  joue: async (page, o) => {
    const gesten = gestenLesen();
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session Verwaltung connectée${maison.ok ? "" : " — " + maison.grund}`);
    if (!maison.ok) { for (const g of gesten) gesteErgebnis(o, g, "BLOCKED", null, "session absente : " + maison.grund); return; }

    for (const g of gesten) {
      const fehlt = [];
      const lu = {};
      try {
        await uhrSetzen(page, berlin(g.tag, "09:00"));

        // ---------- ① les dossiers des quinze ----------
        const nav1 = await naviZu(page, o, "PERSONAL & KOSTEN", "Dokumente & Scheine");
        if (!nav1.ok) { gesteErgebnis(o, g, "BLOCKED", null, `écran « Dokumente & Scheine » inatteignable : ${nav1.grund}`); continue; }
        await warten(2000);
        const matrix = await sektion(page, "ÜBERSICHT — ALLE MITARBEITER");
        const vus = NAMEN.filter((n) => matrix && matrix.includes(n));
        lu.dossiers = { gelesen: vus.length, erwartet: NAMEN.length, fehlende: NAMEN.filter((n) => !vus.includes(n)) };
        if (vus.length !== NAMEN.length) fehlt.push(`la matrice des dossiers ne relit que ${vus.length} des ${NAMEN.length} Mitarbeiter`);

        // ---------- ② les deux radars, et l'escalier J-60 · J-30 · J-7 ----------
        const radar1 = await sektion(page, "WER IST NICHT PLANBAR");
        const radar2 = await sektion(page, "LÄUFT DEMNÄCHST AB");
        lu.radar = { nicht_planbar: radar1 ? radar1.slice(0, 400) : null, laeuft_ab: radar2 ? radar2.slice(0, 400) : null };
        if (!radar1) fehlt.push("le radar « WER IST NICHT PLANBAR » est absent de l'écran");
        if (!radar2) fehlt.push("le radar « LÄUFT DEMNÄCHST AB » (J-30/J-7) est absent de l'écran");

        // La ligne du registre sur laquelle poser l'escalier : la première qui
        // offre son crayon (les types médicaux n'en ont pas, l.758).
        const ziel = await page.evaluate(() => {
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          const tr = [...document.querySelectorAll(".tbl.vw-tbl tbody tr")]
            .find((r) => [...r.querySelectorAll("td")].some((td) => (td.dataset || {}).testid && String(td.dataset.testid).startsWith("dokumenttyp-stufen-"))
              && [...r.querySelectorAll("button.linkbtn")].some((b) => n(b.innerText) === "✎"));
          if (!tr) return null;
          const td = [...tr.querySelectorAll("td")].find((x) => String((x.dataset || {}).testid || "").startsWith("dokumenttyp-stufen-"));
          const stift = [...tr.querySelectorAll("button.linkbtn")].find((b) => n(b.innerText) === "✎");
          stift.scrollIntoView({ block: "center" }); stift.click();
          return { testid: td.dataset.testid, name: n(tr.querySelector("td").innerText), stufen_vorher: n(td.innerText) };
        });
        if (!ziel) {
          fehlt.push("le registre des Dokumenttypen n'offre aucune ligne modifiable (crayon ✎) pour poser l'escalier d'avertissement");
        } else {
          await warten(800);
          const pose = await page.evaluate(() => {
            const el = document.querySelector('[data-testid="dokumenttyp-warnstufen"]');
            if (!el) return false;
            const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
            el.focus(); setter.call(el, "60, 30, 7");
            el.dispatchEvent(new Event("input", { bubbles: true }));
            el.dispatchEvent(new Event("change", { bubbles: true }));
            return true;
          });
          if (!pose) fehlt.push("le champ « Warnung (Tage vor Ablauf) » (data-testid=dokumenttyp-warnstufen) est absent du formulaire du type");
          else {
            await warten(400);
            const gespeichert = await klick(page, "Speichern", { tag: "button" });
            if (!gespeichert) fehlt.push("le bouton « Speichern » du Dokumenttyp est introuvable");
            // L'écriture journalise (state:eventlog) : on attend le FAIT, pas un délai.
            const fin = Date.now() + 60000;
            let stufen = null;
            for (;;) {
              stufen = await page.evaluate((id) => {
                const td = document.querySelector(`[data-testid="${id}"]`);
                return td ? String(td.innerText || "").replace(/\s+/g, " ").trim() : null;
              }, ziel.testid);
              if ((stufen && /J-60/.test(stufen) && /J-30/.test(stufen) && /J-7/.test(stufen)) || Date.now() > fin) break;
              await warten(1000);
            }
            lu.warnstufen = { typ: ziel.name, vorher: ziel.stufen_vorher, nachher: stufen };
            if (!(stufen && /J-60/.test(stufen) && /J-30/.test(stufen) && /J-7/.test(stufen)))
              fehlt.push(`l'escalier du type « ${ziel.name} » ne se relit pas « J-60 · J-30 · J-7 » (lu « ${stufen || "—"} »)`);
          }
        }

        // ---------- ③ la Schulung planifiée ----------
        const nav2 = await naviZu(page, o, "PERSONAL & KOSTEN", "Schulungen");
        if (!nav2.ok) fehlt.push(`écran « Schulungen » inatteignable : ${nav2.grund}`);
        else {
          await warten(1800);
          const ma = NAMEN[1] || NAMEN[0];        // M02 : le premier UP du cahier (29.09)
          const ligne = () => page.evaluate(({ nom, thema }) => {
            const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
            const r = [...document.querySelectorAll(".vw-tbl tbody tr")].map((x) => n(x.innerText)).find((t) => t.includes(nom) && t.includes(thema));
            return r ? r.slice(0, 260) : null;
          }, { nom: ma, thema: THEMA_PLAN });
          let schon = await ligne();
          if (!schon) {
            const ouvert = await page.evaluate(() => {
              const b = [...document.querySelectorAll("button.btn-ghost.sm")].find((x) => /schulung/i.test(x.innerText || "") && (x.innerText || "").trim().length < 20);
              if (!b) return false;
              b.scrollIntoView({ block: "center" }); b.click(); return true;
            });
            if (!ouvert) fehlt.push("le bouton « ＋ Schulung » est absent de l'écran Schulungen");
            else {
              await warten(700);
              const champs = {
                Thema: await feld(page, "Thema", THEMA_PLAN),
                Mitarbeiter: await feld(page, "Mitarbeiter", ma),
                Von: await feld(page, "Von", SCHULUNG_VON),
                Bis: await feld(page, "Bis", SCHULUNG_BIS),
              };
              lu.schulung_felder = champs;
              const manque = Object.entries(champs).filter(([, v]) => !v).map(([k]) => k);
              if (manque.length) fehlt.push(`le formulaire de Schulung n'a pas accepté : ${manque.join(", ")}`);
              else {
                await warten(300);
                await klick(page, "Speichern", { tag: "button" });
                const fin = Date.now() + 60000;
                for (;;) { schon = await ligne(); if (schon || Date.now() > fin) break; await warten(1000); }
              }
            }
          }
          lu.schulung = { mitarbeiter: ma, thema: THEMA_PLAN, von: SCHULUNG_VON, zeile: schon };
          if (!schon) fehlt.push(`la liste des Schulungen ne relit pas « ${ma} · ${THEMA_PLAN} » après l'enregistrement`);
        }

        // ---------- ④ l'Urlaubskonto ----------
        const nav3 = await naviZu(page, o, "PERSONAL & KOSTEN", "Urlaub");
        if (!nav3.ok) fehlt.push(`écran « Urlaub » inatteignable : ${nav3.grund}`);
        else {
          await warten(2000);
          const konto = await page.evaluate(() => {
            const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
            const c = document.querySelector(".content") || document.body;
            return n(c.innerText).slice(0, 3000);
          });
          const vusU = NAMEN.filter((n) => konto.includes(n));
          lu.urlaubskonto = { gelesen: vusU.length, erwartet: NAMEN.length, auszug: konto.slice(0, 500) };
          if (vusU.length !== NAMEN.length) fehlt.push(`l'Urlaubskonto ne relit que ${vusU.length} des ${NAMEN.length} Mitarbeiter`);
        }

        try { await page.screenshot({ path: `v10-rz-frei-verwaltung-${g.tag}.jpeg`, type: "jpeg", quality: 60 }); } catch { /* confort */ }
        gesteErgebnis(o, g, fehlt.length ? "BLOCKED" : "PASS", lu, fehlt.join(" ; "));
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", lu, String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};
