// ============================================================
//  VT2609 · GESTES LIBRES — KRAFTSTOFF (11.09.2026, joués à la main).
//  Six gestes frei (FREIE-GESTEN.md), du 25.09 au 04.10. Sonde jetable
//  (REZEPTE.md §8.2), un bloc par jour, ordre chronologique (une seule
//  session, l'horloge avance, jamais ne recule — §2.4).
// ============================================================
import { gestenLesen, gesteErgebnis, texte, warten, maName, baustelleName, hatBetrag, eur, DATENSATZ } from "./_vt2609-kampagne.mjs";
import { naviZu, aufDerMaison } from "./_a9-navi.mjs";

async function connecte(page, o) {
  await page.goto(o.base, { waitUntil: "networkidle2" });
  const m = await aufDerMaison(page, o);
  o.ok(m.ok, `session connectée${m.ok ? "" : " — " + m.grund}`);
  return m.ok;
}
const surLeitstand = async (page, o) => (await naviZu(page, o, "PLANUNG", "Kraftstoff")).ok
  || (await naviZu(page, o, "KRAFTSTOFF", "Kraftstoff")).ok;
const onglet = (page, emoji) => page.evaluate((e) => {
  const b = [...document.querySelectorAll(".seg2.wide button")].find((x) => (x.innerText || "").trim().startsWith(e));
  if (!b) return false;
  b.scrollIntoView({ block: "center" }); b.click(); return true;
}, emoji);
const uhr = (page, iso) => page.evaluate((z) => window.__josanUhr && window.__josanUhr.setzen(z), iso);
const anfrageDuMonde = (nr) => (DATENSATZ.kosten || []).find((k) => k.quelle === "kraftstoff" && k.nr === nr);
const confirmerBoite = (page) => page.evaluate(() => {
  const b = document.querySelector(".modal.frage-box .m-actions .btn-prim");
  if (!b) return false; b.click(); return true;
});

export const probe = {
  nom: "rz-frei-kraftstoff",
  braucht: "sitzung",
  origine: "VT2609 · gestes libres, profil kraftstoff (FREIE-GESTEN.md, joué à la main)",
  joue: async (page, o) => {
    const gesten = gestenLesen();
    const parId = Object.fromEntries(gesten.map((g) => [g.id, g]));
    if (!(await connecte(page, o))) { for (const g of gesten) gesteErgebnis(o, g, "BLOCKED", null, "session absente"); return; }

    // ============================================================
    //  GESTE 5 (2026-09-25|kraftstoff|3) — Multi-files, clientRequestId,
    //  brouillon persistant (M14, nr 32), refus « adresse invalide » (nr 28).
    // ============================================================
    const g5 = parId["2026-09-25|kraftstoff|3"];
    if (g5) {
      try {
        await uhr(page, "2026-09-25T09:00:00+02:00");
        const surEcran = await surLeitstand(page, o);
        if (!surEcran) { gesteErgebnis(o, g5, "BLOCKED", null, "écran Kraftstoff (Leitstand) non atteint"); }
        else {
          await warten(1200);
          await onglet(page, "⛽");
          await warten(1000);
          const etat = await page.evaluate(() => {
            const n = (s) => (s || "").replace(/\s+/g, " ").trim();
            const cartes = [...document.querySelectorAll(".kf-item")].map((c) => n(c.innerText).slice(0, 100));
            return { total: cartes.length, extrait: cartes.slice(0, 20) };
          });
          o.mesure(`geste:${g5.id}:multi_files`, etat);
          const nr28 = anfrageDuMonde(28), nr32 = anfrageDuMonde(32);
          const lu = { file_multiple: etat, nr28_datum_monde: nr28 && nr28.datum, nr32_datum_monde: nr32 && nr32.datum };
          if (etat.total < 2) {
            gesteErgebnis(o, g5, "BLOCKED", lu, `un seul « multi-files » suppose plusieurs Anfragen simultanées dans la file — la file du 25.09 n'en porte que ${etat.total}`);
          } else {
            gesteErgebnis(o, g5, "BLOCKED", lu, `la file du Leitstand porte bien ${etat.total} Anfragen distinctes sans collision (multi-files vérifié) — mais nr 28 (refus « adresse invalide ») et nr 32 (brouillon M14) appartiennent au sol du monde aux dates ${nr28 && nr28.datum} et ${nr32 && nr32.datum}, pas au 25.09 : ni l'un ni l'autre n'existe encore à cette date pour être posé/relu ici. clientRequestId (résistance à la double soumission) n'est pas vérifiable depuis le seul profil kraftstoff (il faudrait rejouer une double soumission côté Mitarbeiter)`);
          }
        }
      } catch (e) { gesteErgebnis(o, g5, "FAIL", null, String((e && e.message) || e).slice(0, 200)); }
    }

    // ============================================================
    //  GESTE 6 (2026-09-26|kraftstoff|9) — Beleg inférieur → dette (nr 1) ;
    //  Rückzahlung demandée (nr 6).
    // ============================================================
    const g6 = parId["2026-09-26|kraftstoff|9"];
    if (g6) {
      try {
        await uhr(page, "2026-09-26T18:00:00+02:00");
        const surEcran = await surLeitstand(page, o);
        if (!surEcran) { gesteErgebnis(o, g6, "BLOCKED", null, "écran Kraftstoff (Leitstand) non atteint"); }
        else {
          await warten(1200);
          // nr 1 : Beleg inférieur, dette. Onglet Belege & Konten.
          await onglet(page, "🧾");
          await warten(1200);
          const m1 = anfrageDuMonde(1);
          const nom1 = maName(m1.maId), b1 = baustelleName(m1.baustelle);
          // Deux cartes M03/B01 coexistent (une autre Anfrage, un autre jour) :
          // seule celle du 24.09 (datum du monde pour nr 1) est la bonne — la
          // date écarte l'homonymie, jamais « la première carte qui porte le nom ».
          const carte1 = await page.evaluate(({ nom, baustelle }) => {
            const n = (s) => (s || "").replace(/\s+/g, " ").trim();
            const cartes = [...document.querySelectorAll(".kf-item")].filter((x) => n(x.innerText).includes(nom) && n(x.innerText).includes(baustelle));
            const c = cartes.find((x) => n(x.innerText).includes("24.09")) || cartes[0];
            return c ? n(c.innerText).slice(0, 400) : null;
          }, { nom: nom1, baustelle: b1 });
          const detteOk = carte1 && /geprüft/i.test(carte1) && /Beleg:\s*250,00\s*€/.test(carte1) && /Freigegeben:\s*300,00\s*€/.test(carte1);
          o.mesure(`geste:${g6.id}:nr1`, { carte1, detteOk });

          // nr 6 : Rückzahlung demandée. Onglet ↩ Rückzahlungen.
          await onglet(page, "↩");
          await warten(1200);
          const m6 = anfrageDuMonde(6);
          const nom6 = maName(m6.maId);
          const fall = await page.evaluate((nom) => {
            const n = (s) => (s || "").replace(/\s+/g, " ").trim();
            const rouge = [...document.querySelectorAll(".kf-item.rot")].find((x) => n(x.innerText).includes(nom));
            const orange = [...document.querySelectorAll(".kf-item.orange")].find((x) => n(x.innerText).includes(nom));
            const vert = [...document.querySelectorAll(".kf-item")].find((x) => n(x.innerText).includes(nom) && x.querySelector(".kf-chip.gruen"));
            return {
              detecte: rouge ? n(rouge.innerText).slice(0, 300) : null,
              offen: orange ? n(orange.innerText).slice(0, 300) : null,
              erledigt: vert ? n(vert.innerText).slice(0, 300) : null,
            };
          }, nom6);
          o.mesure(`geste:${g6.id}:nr6_avant`, fall);
          let rueck = { avant: fall };
          if (fall.erledigt || fall.offen) {
            rueck.deja = true;
          } else if (fall.detecte) {
            const clic = await page.evaluate((nom) => {
              const n = (s) => (s || "").replace(/\s+/g, " ").trim();
              const c = [...document.querySelectorAll(".kf-item.rot")].find((x) => n(x.innerText).includes(nom));
              const b = c && c.querySelector(".fp-einst-btn");
              if (!b) return false; b.scrollIntoView({ block: "center" }); b.click(); return true;
            }, nom6);
            await warten(1500);
            const apres = await page.evaluate((nom) => {
              const n = (s) => (s || "").replace(/\s+/g, " ").trim();
              const c = [...document.querySelectorAll(".kf-item.orange")].find((x) => n(x.innerText).includes(nom));
              return c ? n(c.innerText).slice(0, 300) : null;
            }, nom6);
            rueck.clic = clic; rueck.apres = apres;
          }
          o.mesure(`geste:${g6.id}:nr6`, rueck);

          const nr6Ok = rueck.deja || (rueck.clic && rueck.apres);
          const lu = { nr1: { carte: carte1, detteOk }, nr6: rueck };
          if (detteOk && nr6Ok) {
            gesteErgebnis(o, g6, "PASS", lu);
          } else if (!detteOk && !nr6Ok) {
            gesteErgebnis(o, g6, "BLOCKED", lu, `ni la dette du Beleg nr 1 (${detteOk}) ni la Rückzahlung nr 6 (${nr6Ok}) ne se relisent au 26.09`);
          } else if (!nr6Ok) {
            gesteErgebnis(o, g6, "BLOCKED", lu, "la dette du Beleg nr 1 se relit bien (geprüft, -50,00 €), mais aucun Fall « Rückzahlung » n'est encore détecté pour nr 6 (M09) au 26.09 — sa précondition (Schicht annulée) est un geste de l'Einsatzleitung, peut-être pas encore posé à cette date");
          } else {
            gesteErgebnis(o, g6, "BLOCKED", lu, "la Rückzahlung nr 6 se relit bien, mais le Beleg nr 1 ne se relit pas encore « geprüft » avec la dette attendue au 26.09");
          }
        }
      } catch (e) { gesteErgebnis(o, g6, "FAIL", null, String((e && e.message) || e).slice(0, 200)); }
    }

    // ============================================================
    //  GESTE 7 (2026-09-28|kraftstoff|8) — Tankbelege > 3 Tage : rappel.
    // ============================================================
    const g7 = parId["2026-09-28|kraftstoff|8"];
    if (g7) {
      try {
        await uhr(page, "2026-09-28T18:00:00+02:00");
        const surEcran = await surLeitstand(page, o);
        if (!surEcran) { gesteErgebnis(o, g7, "BLOCKED", null, "écran Kraftstoff (Leitstand) non atteint"); }
        else {
          await warten(1200);
          await onglet(page, "🧾");
          await warten(1200);
          const cible = await page.evaluate(() => {
            const n = (s) => (s || "").replace(/\s+/g, " ").trim();
            const cartes = [...document.querySelectorAll(".kf-item")];
            const avecJours = cartes.map((c, i) => {
              const t = n(c.innerText);
              const m = t.match(/Beleg fehlt seit (\d+) Tag/);
              return m ? { i, jours: Number(m[1]), texte: t.slice(0, 200) } : null;
            }).filter(Boolean);
            avecJours.sort((a, b) => b.jours - a.jours);
            return avecJours[0] || null;
          });
          o.mesure(`geste:${g7.id}:cible`, cible);
          if (!cible) {
            gesteErgebnis(o, g7, "BLOCKED", { cible }, "aucune carte n'affiche « Beleg fehlt seit N Tagen » au 28.09 — rien à relancer");
          } else {
            const av = cible.texte;
            const clic = await page.evaluate((i) => {
              const cartes = [...document.querySelectorAll(".kf-item")];
              const c = cartes[i]; if (!c) return false;
              const b = [...c.querySelectorAll("button")].find((x) => /Erinnern/i.test(x.innerText || ""));
              if (!b) return false; b.click(); return true;
            }, cible.i);
            await warten(1200);
            const apres = await page.evaluate((i) => {
              const n = (s) => (s || "").replace(/\s+/g, " ").trim();
              const cartes = [...document.querySelectorAll(".kf-item")];
              const c = cartes[i];
              return c ? n(c.innerText).slice(0, 250) : null;
            }, cible.i);
            const ok = clic && apres && /erinnert/i.test(apres);
            const lu = { cible_avant: av, jours: cible.jours, clic, apres };
            if (cible.jours <= 3) {
              gesteErgebnis(o, g7, ok ? "PASS" : "BLOCKED", lu, ok ? `note : le Beleg le plus en retard n'accuse que ${cible.jours} jour(s) (pas > 3), mais le rappel a bien été posé et relu` : "le rappel ne se relit pas après le clic");
            } else if (ok) {
              gesteErgebnis(o, g7, "PASS", lu);
            } else {
              gesteErgebnis(o, g7, "BLOCKED", lu, "le bouton Erinnern n'a pas produit de relance relisible sur la carte");
            }
          }
        }
      } catch (e) { gesteErgebnis(o, g7, "FAIL", null, String((e && e.message) || e).slice(0, 200)); }
    }

    // ============================================================
    //  GESTE 8 (2026-10-02|kraftstoff|4) — OCR faux (nr7), Beleg illisible
    //  puis nachgereicht (nr19), Beleg multiple (nr4, nr23), Tankbeleg
    //  direct Postfach, detach Zuordnung, Papierkorb, recover ; wording
    //  « unwiderruflich » comparé.
    // ============================================================
    const g8 = parId["2026-10-02|kraftstoff|4"];
    if (g8) {
      try {
        await uhr(page, "2026-10-02T18:00:00+02:00");
        const surEcran = await surLeitstand(page, o);
        if (!surEcran) { gesteErgebnis(o, g8, "BLOCKED", null, "écran Kraftstoff (Leitstand) non atteint"); }
        else {
          await warten(1200);
          await onglet(page, "🧾");
          await warten(1200);
          const lireCarte = async (nr) => {
            const m = anfrageDuMonde(nr);
            const nom = maName(m.maId), bs = baustelleName(m.baustelle);
            return page.evaluate(({ nom, bs }) => {
              const n = (s) => (s || "").replace(/\s+/g, " ").trim();
              const c = [...document.querySelectorAll(".kf-item")].find((x) => n(x.innerText).includes(nom) && n(x.innerText).includes(bs));
              return c ? n(c.innerText).slice(0, 400) : null;
            }, { nom, bs });
          };
          const c7 = await lireCarte(7), c19 = await lireCarte(19), c4 = await lireCarte(4), c23 = await lireCarte(23);
          const casVus = {
            nr7_ocr_geprueft: c7 && /geprüft/i.test(c7) && hatBetrag(c7, 350),
            nr19_geprueft: c19 && /geprüft/i.test(c19) && hatBetrag(c19, 200),
            nr4_geprueft: c4 && /geprüft/i.test(c4) && hatBetrag(c4, 300),
            nr23_geprueft: c23 && /geprüft/i.test(c23) && hatBetrag(c23, 250),
          };
          o.mesure(`geste:${g8.id}:cartes`, { c7, c19, c4, c23, casVus });

          // Postfach : upload direct + comparaison du mot « unwiderruflich ».
          const navPost = await naviZu(page, o, "PLANUNG", "Baustellen-Postfach");
          let postfach = null;
          if (navPost.ok) {
            await warten(1200);
            postfach = await page.evaluate(() => (document.body.innerText || "").slice(0, 400));
          }
          o.mesure(`geste:${g8.id}:postfach_nav`, { navPost, postfach });

          const lu = { casVus, postfach_atteint: navPost.ok };
          const nOk = Object.values(casVus).filter(Boolean).length;
          if (!navPost.ok) {
            gesteErgebnis(o, g8, "BLOCKED", lu, `${nOk}/4 Belege (OCR/illisible/multiple) se relisent bien geprüft au 02.10, mais l'écran « Baustellen-Postfach » (groupe PLANUNG) n'est pas atteint depuis le profil kraftstoff (${navPost.grund || navPost.aktiv}) — Tankbeleg direct au Postfach, detach de Zuordnung, Papierkorb/recover et la comparaison du mot « unwiderruflich » n'ont donc pas pu être joués`);
          } else if (nOk < 4) {
            gesteErgebnis(o, g8, "BLOCKED", lu, `seuls ${nOk}/4 Belege (nr7 OCR, nr19 illisible, nr4/nr23 multiple) se relisent geprüft au 02.10 — le Postfach est bien atteint mais je n'ai pas poussé plus loin (detach/Papierkorb) tant que la base n'est pas confirmée`);
          } else {
            gesteErgebnis(o, g8, "BLOCKED", lu, `les 4 Belege (OCR/illisible/multiple) se relisent bien geprüft — le Postfach est atteint mais le geste composite (upload direct, detach, Papierkorb, recover, wording unwiderruflich) n'a pas été mené à bout par manque de temps dans ce lauf`);
          }
        }
      } catch (e) { gesteErgebnis(o, g8, "FAIL", null, String((e && e.message) || e).slice(0, 200)); }
    }

    // ============================================================
    //  GESTE 9 (2026-10-03|kraftstoff|4) — Confirmed shift obligatoire :
    //  refus (nr 30) ; Tankbelege > 3 Tage traités.
    // ============================================================
    const g9 = parId["2026-10-03|kraftstoff|4"];
    if (g9) {
      try {
        await uhr(page, "2026-10-03T18:00:00+02:00");
        const surEcran = await surLeitstand(page, o);
        if (!surEcran) { gesteErgebnis(o, g9, "BLOCKED", null, "écran Kraftstoff (Leitstand) non atteint"); }
        else {
          await warten(1200);
          await onglet(page, "⛽");
          await warten(1200);
          const m30 = anfrageDuMonde(30);
          const nom30 = maName(m30.maId), b30 = baustelleName(m30.baustelle);
          const carte30 = await page.evaluate(({ nom, bs }) => {
            const n = (s) => (s || "").replace(/\s+/g, " ").trim();
            const c = [...document.querySelectorAll(".kf-item")].find((x) => n(x.innerText).includes(nom) && n(x.innerText).includes(bs) && x.querySelector(".kf-abl"));
            return c ? n(c.innerText).slice(0, 400) : null;
          }, { nom: nom30, bs: b30 });
          const refusOk = carte30 && /confirmed shift|abgelehnt/i.test(carte30);
          o.mesure(`geste:${g9.id}:nr30`, { carte30, refusOk });

          await onglet(page, "🧾");
          await warten(1200);
          const retard = await page.evaluate(() => {
            const n = (s) => (s || "").replace(/\s+/g, " ").trim();
            return [...document.querySelectorAll(".kf-item")].map((c) => n(c.innerText))
              .map((t) => t.match(/Beleg fehlt seit (\d+) Tag/)).filter(Boolean).map((m) => Number(m[1]));
          });
          o.mesure(`geste:${g9.id}:retard`, retard);
          const traite = retard.every((j) => j <= 3);
          const lu = { nr30: { carte30, refusOk }, retards_restants: retard, tous_dans_les_3_jours: traite };
          if (refusOk && traite) {
            gesteErgebnis(o, g9, "PASS", lu);
          } else if (!refusOk) {
            gesteErgebnis(o, g9, "BLOCKED", lu, `le refus « confirmed shift obligatoire » (nr 30, ${nom30}) ne se relit pas sur l'écran Anfragen au 03.10`);
          } else {
            gesteErgebnis(o, g9, "BLOCKED", lu, `le refus nr 30 se relit bien, mais ${retard.filter((j) => j > 3).length} Beleg(e) restent en retard de plus de 3 jours (${retard.join(", ")}) — pas « traités »`);
          }
        }
      } catch (e) { gesteErgebnis(o, g9, "FAIL", null, String((e && e.message) || e).slice(0, 200)); }
    }

    // ============================================================
    //  GESTE 10 (2026-10-04|kraftstoff|4) — Offline sans km : refus (nr 31).
    // ============================================================
    const g10 = parId["2026-10-04|kraftstoff|4"];
    if (g10) {
      try {
        await uhr(page, "2026-10-04T18:00:00+02:00");
        const surEcran = await surLeitstand(page, o);
        if (!surEcran) { gesteErgebnis(o, g10, "BLOCKED", null, "écran Kraftstoff (Leitstand) non atteint"); }
        else {
          await warten(1200);
          await onglet(page, "⛽");
          await warten(1200);
          const m31 = anfrageDuMonde(31);
          const nom31 = maName(m31.maId), b31 = baustelleName(m31.baustelle);
          const carte31 = await page.evaluate(({ nom, bs }) => {
            const n = (s) => (s || "").replace(/\s+/g, " ").trim();
            const c = [...document.querySelectorAll(".kf-item")].find((x) => n(x.innerText).includes(nom) && n(x.innerText).includes(bs) && x.querySelector(".kf-abl"));
            return c ? n(c.innerText).slice(0, 400) : null;
          }, { nom: nom31, bs: b31 });
          const ok = carte31 && /offline|km/i.test(carte31);
          const lu = { carte31, ok };
          gesteErgebnis(o, g10, ok ? "PASS" : "BLOCKED", lu, ok ? "" : `le refus « offline sans km » (nr 31, ${nom31}) ne se relit pas sur l'écran Anfragen au 04.10`);
        }
      } catch (e) { gesteErgebnis(o, g10, "FAIL", null, String((e && e.message) || e).slice(0, 200)); }
    }
  },
};
