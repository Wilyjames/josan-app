// ============================================================
//  VT2609 · GESTES LIBRES — KRAFTSTOFF (11.09.2026, joués à la main).
//  Sept sous-faits (FREIE-GESTEN.md) : multi-files, beleg-inferieur,
//  belege-rappel, ocr-papierkorb, confirmed-shift, offline-ohne-km, anker.
//
//  08.10.2026 (LAUF 3) — L'AIGUILLAGE PAR IDENTIFIANT ÉCRIT NE TROUVAIT PLUS
//  RIEN (`parId["2026-09-25|kraftstoff|3"]`), et chacun des six blocs posait
//  l'horloge sur une date de septembre ÉCRITE. Les blocs s'appellent par leur
//  sous-fait, et l'horloge se pose au jour du geste, à l'heure que la table
//  des sous-faits déclare. Sonde jetable
//  (REZEPTE.md §8.2), un bloc par jour, ordre chronologique (une seule
//  session, l'horloge avance, jamais ne recule — §2.4).
//
//  11.09.2026 (groupe F4, deuxième passe) — TROIS LEÇONS DE LA PREMIÈRE :
//   ① L'HORLOGE NE SUFFIT PAS SANS RECHARGEMENT. `window.__josanUhr.setzen`
//      décale la page, mais l'écran Kraftstoff garde les listes qu'il a
//      montées à l'ancienne heure : au 04.10 la recette relisait encore les
//      cartes de Belege du 25.09 et concluait « le refus nr 31 ne se relit
//      pas » alors que la carte ABGELEHNT du 04.10 était bien là (mesurée
//      par rz-ks-stand : « M03 Camille Perrin ABGELEHNT · B01 · 04/10/26 »).
//      Chaque geste passe donc par `jour()` : on attend les écritures en vol
//      (§7.16), on pose l'heure, ON RECHARGE, et on revient à l'écran.
//   ② LE BADGE N'EST PAS LA PORTE. « Beleg fehlt seit N Tagen » ne se rend
//      que si `belegFehltSeitTagen` rend un nombre ; le bouton « 🔔 Erinnern »,
//      lui, vit sur toute carte en phase `freigegeben` (LeitstandBelege.jsx
//      l.277-280). La relance se prouve par le COMPTEUR du bouton
//      (« (1× erinnert) »), jamais par le badge.
//   ③ LE TEXTE DU DREHBUCH A CHANGÉ POUR LE 26.09 : la décision n°7 (§7.11)
//      dit qu'un écart de Beleg n'est JAMAIS une Rückzahlung — il vit au
//      Kraftstoff-Konto de l'homme et se règle par la paie. La recette relit
//      donc le Saldo négatif et la proposition de Lohnabzug, et vérifie
//      qu'aucun Fall de Rückzahlung ne porte ces deux hommes.
// ============================================================
import { gestenLesen, gesteErgebnis, texte, warten, maName, baustelleName, hatBetrag, eur, DATENSATZ, schreibungenAbwarten, berlin } from "./_vt2609-kampagne.mjs";
import { naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { gesteSpielen } from "./_vt2609-l3-anker.mjs";
import { sousFaitInconnu } from "./_vt2609-l3-recours-verdikt.mjs";
import { eindeutig } from "./_vt2609-l3-recours.mjs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ici = dirname(fileURLToPath(import.meta.url));
const BELEG_DATEI = join(ici, "..", "..", "tmp", "f4-tankbeleg.jpg");
const MARQUE = "VT2609-F4 Tankbeleg direkt (geste libre 02.10)";

async function connecte(page, o) {
  await page.goto(o.base, { waitUntil: "networkidle2" });
  const m = await aufDerMaison(page, o);
  o.ok(m.ok, `session connectée${m.ok ? "" : " — " + m.grund}`);
  return m.ok;
}
const surLeitstand = async (page, o) => (await naviZu(page, o, "PLANUNG", "Kraftstoff")).ok
  || (await naviZu(page, o, "KRAFTSTOFF", "Kraftstoff")).ok;

/** L'onglet du Leitstand, visé par son emoji (rz-ks-stand : le segment large). */
const onglet = (page, emoji) => page.evaluate((e) => {
  const b = [...document.querySelectorAll(".kf-lt .seg2.wide button, .seg2.wide button")].find((x) => (x.innerText || "").trim().startsWith(e));
  if (!b) return false;
  b.scrollIntoView({ block: "center" }); b.click(); return true;
}, emoji);
const ongletActif = (page) => page.evaluate(() => {
  const b = document.querySelector(".seg2.wide button.on");
  return b ? (b.innerText || "").trim() : null;
});

/** Le jour du geste : écritures en vol vidées, horloge posée, page RECHARGÉE,
 *  écran Kraftstoff repris. Rend ce que la page dit de l'heure. */
async function jour(page, o, iso, { ecran = "kraftstoff" } = {}) {
  await schreibungenAbwarten(page, 60);
  await page.evaluate((z) => window.__josanUhr && window.__josanUhr.setzen(z), iso);
  await page.reload({ waitUntil: "domcontentloaded" });
  await warten(3500);
  let ok = true;
  if (ecran === "kraftstoff") ok = await surLeitstand(page, o);
  else if (ecran === "postfach") ok = (await naviZu(page, o, "PLANUNG", "Baustellen-Postfach")).ok;
  await warten(1500);
  const uhr = await page.evaluate(() => new Date().toISOString());
  return { ok, uhr };
}

const kartenLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  return [...document.querySelectorAll(".kf-item")].map((c, i) => ({ i, t: n(c.innerText).slice(0, 420), abl: !!c.querySelector(".kf-abl") }));
});

const anfrageDuMonde = (nr) => (DATENSATZ.kosten || []).find((k) => k.quelle === "kraftstoff" && k.nr === nr);
// 11.09.2026 (F4) — DEUX ÉCRANS, DEUX FORMATS DE DATE. La carte d'Anfrage écrit
// « Samstag 03.10.26 », la carte de Beleg « 25.09.2026 06:00 » : chercher le seul
// format court ne trouvait jamais le Beleg de nr 6 (et la recette concluait que
// l'écart n'existait pas). Les deux formes, toujours.
const tagLabels = (iso) => {
  const [y, m, d] = String(iso || "").split("-");
  return d ? [`${d}.${m}.${y}`, `${d}/${m}/${y}`, `${d}.${m}.${y.slice(2)}`, `${d}/${m}/${y.slice(2)}`] : [];
};

export const probe = {
  nom: "rz-frei-kraftstoff",
  braucht: "sitzung",
  origine: "VT2609 · gestes libres, profil kraftstoff (FREIE-GESTEN.md, joué à la main)",
  joue: async (page, o) => {
    const gesten = gestenLesen();
    // LE GESTE SE TROUVE PAR SON SOUS-FAIT, jamais par son identifiant : un
    // identifiant porte le jour et le rang du geste dans son cahier, et les
    // deux changent d'un lauf à l'autre.
    const parSousFait = {};
    for (const g of gesten) { const w = (g.params || {}).was; if (w) (parSousFait[w] = parSousFait[w] || []).push(g); }
    const unDe = (was) => {
      const l = parSousFait[was] || [];
      if (!l.length) return null;
      const e = eindeutig(l, `geste « ${was} »`, (x) => x.id);
      if (!e.ok) { for (const g of l) gesteErgebnis(o, g, "BLOCKED", { was }, e.grund); return null; }
      return e.wahl;
    };
    /** L'instant du geste : son jour, et l'heure que sa table déclare. */
    const stunde = (g, repli) => (g.params || {}).stunde || repli;
    // 08.10.2026, audit 3 : l'heure de Berlin SELON LA DATE (_berlin-zeit.mjs).
    // « +02:00 » écrit en dur mettait l'horloge une heure trop tôt sur toute
    // la fenêtre du LAUF 3 (26.11 au 09.12, heure d'hiver, +01:00).
    const instant = (g, hhmm) => berlin(g.tag, hhmm);
    if (!(await connecte(page, o))) { for (const g of gesten) gesteErgebnis(o, g, "BLOCKED", null, "session absente"); return; }

    // ============================================================
    //  SOUS-FAIT « multi-files » — Multi-files, clientRequestId,
    //  brouillon persistant (M14, nr 32), refus « adresse invalide » (nr 28).
    // ============================================================
    const g1 = unDe("multi-files");
    if (g1) {
      try {
        const j = await jour(page, o, instant(g1, stunde(g1, "09:00")));
        if (!j.ok) { gesteErgebnis(o, g1, "BLOCKED", { uhr: j.uhr }, "écran Kraftstoff (Leitstand) non atteint"); }
        else {
          await onglet(page, "⛽");
          await warten(1500);
          const file = await page.evaluate(() => {
            const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
            const sec = [...document.querySelectorAll("section")].find((s) => /ANFRAGEN — FREIGABE/i.test(n((s.querySelector(".sec-t") || {}).innerText || "")));
            const titre = sec ? n((sec.querySelector(".sec-t") || {}).innerText) : null;
            const cartes = sec ? [...sec.querySelectorAll(".kf-item")].map((c) => n(c.innerText).slice(0, 90)) : [];
            const offen = cartes.filter((t) => /EINGEREICHT/.test(t));
            return { titre, total: cartes.length, offen: offen.length, extrait: offen.slice(0, 8) };
          });
          o.mesure(`geste:${g1.id}:file`, file);
          const nr28 = anfrageDuMonde(28), nr32 = anfrageDuMonde(32);
          const lu = {
            file_multiple: file,
            nr28: { monde: nr28 && { maId: nr28.maId, baustelle: nr28.baustelle, datum: nr28.datum, fall: nr28.fall } },
            nr32: { monde: nr32 && { maId: nr32.maId, baustelle: nr32.baustelle, datum: nr32.datum, fall: nr32.fall } },
          };
          gesteErgebnis(o, g1, "BLOCKED", lu, `la file du Leitstand porte ${file.total} Anfrage(s) le ${g1.tag}, dont ${file.offen} encore EINGEREICHT — le « multi-files » (plusieurs demandes simultanées, chacune sa carte, aucune collision) se relit donc bien. Les trois autres faits de la phrase ne sont PAS des gestes du profil kraftstoff au 25.09 : nr 28 (« adresse invalide → refus ») appartient au ${nr28 && nr28.datum} et à la famille ks-ablehnen ; nr 32 (brouillon de M14, jamais envoyé) appartient au ${nr32 && nr32.datum} et à l'écran du Mitarbeiter (KraftstoffAnfrage) ; clientRequestId (résistance à la double soumission) est un mécanisme de la saisie du Mitarbeiter, invisible depuis le Leitstand. §8.4 : la phrase nomme plusieurs faits, elle se joue en entier ou pas du tout`);
        }
      } catch (e) { gesteErgebnis(o, g1, "FAIL", null, String((e && e.message) || e).slice(0, 200)); }
    }

    // ============================================================
    //  SOUS-FAIT « beleg-inferieur » — Beleg inférieur → dette au
    //  Kraftstoff-Konto (nr 1, nr 6) ; la retenue se propose au Lohn
    //  (décision n°7 : jamais de Rückzahlung pour un écart de Beleg).
    // ============================================================
    const g2 = unDe("beleg-inferieur");
    if (g2) {
      try {
        const j = await jour(page, o, instant(g2, stunde(g2, "18:00")));
        if (!j.ok) { gesteErgebnis(o, g2, "BLOCKED", { uhr: j.uhr }, "écran Kraftstoff (Leitstand) non atteint"); }
        else {
          await onglet(page, "🧾");
          await warten(1800);
          const m1 = anfrageDuMonde(1), m6 = anfrageDuMonde(6);
          const nom1 = maName(m1.maId), nom6 = maName(m6.maId);
          // Les deux écarts, lus sur leur carte de Beleg (la date de la Schicht
          // écarte l'homonymie : M03 a deux Anfragen sur B01).
          const belege = await page.evaluate(({ paires }) => {
            const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
            const out = {};
            for (const p of paires) {
              const cartes = [...document.querySelectorAll(".kf-item")].filter((x) => n(x.innerText).includes(p.nom) && n(x.innerText).includes(p.bs));
              const c = cartes.find((x) => p.tags.some((t) => n(x.innerText).includes(t))) || cartes[0];
              out[p.cle] = c ? n(c.innerText).slice(0, 400) : null;
            }
            return out;
          }, { paires: [
            { cle: "nr1", nom: nom1, bs: baustelleName(m1.baustelle), tags: tagLabels(m1.datum) },
            { cle: "nr6", nom: nom6, bs: baustelleName(m6.baustelle), tags: tagLabels(m6.datum) },
          ] });
          o.mesure(`geste:${g2.id}:belege`, belege);
          const ecart1 = belege.nr1 && hatBetrag(belege.nr1, m1.betrag) && hatBetrag(belege.nr1, m1.beleg);
          const ecart6 = belege.nr6 && hatBetrag(belege.nr6, m6.betrag) && hatBetrag(belege.nr6, m6.beleg);

          // La section BELEGDIFFERENZEN et les comptes des deux hommes.
          const konten = await page.evaluate(({ noms }) => {
            const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
            const sec = [...document.querySelectorAll("section")].find((s) => /MITARBEITER-KONTEN/i.test(n((s.querySelector(".sec-t") || {}).innerText || "")));
            const lignes = sec ? [...sec.querySelectorAll(".kf-saldozeile")].map((z) => n(z.innerText).slice(0, 220)) : [];
            const diff = [...document.querySelectorAll(".kf-item")].map((c) => n(c.innerText)).filter((t) => /BELEGDIFFERENZ/i.test(t)).map((t) => t.slice(0, 220));
            return { lignes: lignes.filter((t) => noms.some((x) => t.includes(x))), toutes: lignes.length, differenzen: diff };
          }, { noms: [nom1, nom6] });
          o.mesure(`geste:${g2.id}:konten`, konten);

          // L'onglet ↩ porte les ABWEICHUNGEN : un écart de Beleg y vit comme
          // BELEGDIFFERENZ, jamais comme Rückzahlung (décision n°7, §7.11).
          await onglet(page, "↩");
          await warten(1800);
          const abw = await page.evaluate(({ noms }) => {
            const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
            const cartes = [...document.querySelectorAll(".kf-item")].map((c) => n(c.innerText)).filter((t) => noms.some((x) => t.includes(x)));
            return {
              cartes: cartes.map((t) => t.slice(0, 220)),
              differenzen: cartes.filter((t) => /BELEGDIFFERENZ/i.test(t)).map((t) => t.slice(0, 220)),
              rueckzahlungen: cartes.filter((t) => /Rückzahlung|RUECKZAHLUNG/i.test(t)).map((t) => t.slice(0, 220)),
            };
          }, { noms: [nom1, nom6] });
          o.mesure(`geste:${g2.id}:abweichungen`, abw);

          // « La retenue se propose au Lohn » : le Kraftstoff PROPOSE (💶 Vom Lohn
          // abziehen), le Lohn confirme. Le compte de M09 porte encore -100 € : on
          // pose la proposition et on la relit sur la ligne du compte.
          const aProposer = konten.lignes.find((t) => /Vom Lohn abziehen/i.test(t));
          let vorschlag = { noetig: !!aProposer };
          if (aProposer) {
            await onglet(page, "🧾");
            await warten(1800);
            vorschlag.clic = await page.evaluate((nom) => {
              const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
              const z = [...document.querySelectorAll(".kf-saldozeile")].find((x) => n(x.innerText).includes(nom));
              const b = z && [...z.querySelectorAll("button")].find((x) => /Vom Lohn abziehen/i.test(x.innerText || ""));
              if (!b || b.disabled) return false;
              b.scrollIntoView({ block: "center" }); b.click(); return true;
            }, nom6);
            for (let i = 0; i < 24 && vorschlag.clic; i++) {
              await warten(1000);
              vorschlag.zeile = await page.evaluate((nom) => {
                const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
                const z = [...document.querySelectorAll(".kf-saldozeile")].find((x) => n(x.innerText).includes(nom));
                return z ? n(z.innerText).slice(0, 220) : null;
              }, nom6);
              if (vorschlag.zeile && /Lohnabzug vorgeschlagen/i.test(vorschlag.zeile)) break;
            }
            await schreibungenAbwarten(page, 60);
          }
          o.mesure(`geste:${g2.id}:lohnabzug`, vorschlag);

          const kontenApres = await page.evaluate(({ noms }) => {
            const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
            return [...document.querySelectorAll(".kf-saldozeile")].map((z) => n(z.innerText).slice(0, 220)).filter((t) => noms.some((x) => t.includes(x)));
          }, { noms: [nom1, nom6] });
          const retenue = kontenApres.filter((t) => /Lohnabzug vorgeschlagen|ABGEZOGEN/i.test(t));
          const retenueLue = retenue.length > 0
            || abw.differenzen.some((t) => /LOHNABZUG/i.test(t))
            || (!aProposer && kontenApres.length > 0);
          const lu = { nr1: belege.nr1, nr6: belege.nr6, ecart1: !!ecart1, ecart6: !!ecart6, konten_avant: konten.lignes, konten_apres: kontenApres, belegdifferenzen: abw.differenzen, rueckzahlungen_des_deux: abw.rueckzahlungen, lohnabzug: vorschlag };
          if (ecart1 && ecart6 && abw.differenzen.length >= 2 && abw.rueckzahlungen.length === 0 && retenueLue) {
            gesteErgebnis(o, g2, "PASS", lu, "");
          } else {
            gesteErgebnis(o, g2, "BLOCKED", lu, `écart nr 1 relu : ${!!ecart1} ; écart nr 6 relu : ${!!ecart6} ; ${abw.differenzen.length} carte(s) BELEGDIFFERENZ pour les deux hommes ; ${abw.rueckzahlungen.length} Rückzahlung à leur nom (la décision n°7 en veut zéro) ; retenue relue au compte : ${retenueLue}`);
          }
        }
      } catch (e) { gesteErgebnis(o, g2, "FAIL", null, String((e && e.message) || e).slice(0, 200)); }
    }

    // ============================================================
    //  SOUS-FAIT « belege-rappel » — Tankbelege > 3 Tage : rappel.
    //  Le bouton « 🔔 Erinnern » vit sur toute carte en phase freigegeben ;
    //  la preuve est SON COMPTEUR après le clic, pas le badge du retard.
    // ============================================================
    const g3 = unDe("belege-rappel");
    if (g3) {
      try {
        const j = await jour(page, o, instant(g3, stunde(g3, "18:00")));
        if (!j.ok) { gesteErgebnis(o, g3, "BLOCKED", { uhr: j.uhr }, "écran Kraftstoff (Leitstand) non atteint"); }
        else {
          await onglet(page, "🧾");
          await warten(1800);
          const avant = await page.evaluate(() => {
            const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
            const banniere = document.querySelector(".warn-gross");
            const cartes = [...document.querySelectorAll(".kf-item")].map((c, i) => {
              const t = n(c.innerText);
              const b = [...c.querySelectorAll("button")].find((x) => /Erinnern/i.test(x.innerText || ""));
              const m = t.match(/Beleg fehlt seit (\d+) Tag/);
              return b ? { i, tage: m ? Number(m[1]) : null, knopf: n(b.innerText), texte: t.slice(0, 200) } : null;
            }).filter(Boolean);
            return { banniere: banniere ? n(banniere.innerText).slice(0, 200) : null, kandidaten: cartes };
          });
          o.mesure(`geste:${g3.id}:avant`, avant);
          if (!avant.kandidaten.length) {
            gesteErgebnis(o, g3, "BLOCKED", avant, `aucune carte n'offre « 🔔 Erinnern » au ${g3.tag} (aucun Beleg attendu)${avant.banniere ? " — la bannière dit pourtant : « " + avant.banniere + " »" : ""}`);
          } else {
            const cible = avant.kandidaten.slice().sort((a, b) => (b.tage || 0) - (a.tage || 0))[0];
            const clic = await page.evaluate((i) => {
              const c = [...document.querySelectorAll(".kf-item")][i];
              const b = c && [...c.querySelectorAll("button")].find((x) => /Erinnern/i.test(x.innerText || ""));
              if (!b || b.disabled) return false;
              b.scrollIntoView({ block: "center" }); b.click(); return true;
            }, cible.i);
            // L'écran attend sa journalisation avant de rendre la main (§7.14) :
            // on guette le compteur ET le toast jusqu'à 45 s, puis on RECHARGE et
            // on relit — un rafraîchissement manqué est une mesure, jamais un vert.
            let apres = null, toasts = [];
            for (let i = 0; i < 45; i++) {
              apres = await page.evaluate((idx) => {
                const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
                const c = [...document.querySelectorAll(".kf-item")][idx];
                const b = c && [...c.querySelectorAll("button")].find((x) => /Erinnern/i.test(x.innerText || ""));
                return { knopf: b ? n(b.innerText) : null, toast: [...document.querySelectorAll(".toast")].map((x) => n(x.innerText)).slice(0, 3), carte: c ? n(c.innerText).slice(0, 220) : null };
              }, cible.i);
              if (apres.toast.length) toasts = toasts.concat(apres.toast);
              if (apres.knopf && /erinnert/i.test(apres.knopf)) break;
              await warten(1000);
            }
            apres.toasts_vus = [...new Set(toasts)];
            if (!(apres.knopf && /erinnert/i.test(apres.knopf))) {
              // Une demi-heure plus tard, LE MÊME JOUR : un rechargement pour
              // relire le bouton, pas un autre jour.
              const r = await jour(page, o, instant(g3, "18:30"));
              if (r.ok) {
                await onglet(page, "🧾");
                await warten(2000);
                apres.apres_rechargement = await page.evaluate(() => {
                  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
                  const c = [...document.querySelectorAll(".kf-item")].find((x) => [...x.querySelectorAll("button")].some((b) => /Erinnern/i.test(b.innerText || "")));
                  const b = c && [...c.querySelectorAll("button")].find((x) => /Erinnern/i.test(x.innerText || ""));
                  return { knopf: b ? n(b.innerText) : null, carte: c ? n(c.innerText).slice(0, 220) : null };
                });
                if (apres.apres_rechargement.knopf) apres.knopf = apres.apres_rechargement.knopf;
              }
            }
            o.mesure(`geste:${g3.id}:apres`, apres);
            const compte = apres.knopf && /erinnert/i.test(apres.knopf);
            const lu = { banniere: avant.banniere, cible_avant: cible, apres, compteur_lu: !!compte };
            if (compte) {
              gesteErgebnis(o, g3, "PASS", lu, cible.tage == null ? "note : la carte ne portait pas le badge « Beleg fehlt seit N Tagen » (le badge ne se rend que si la Freigabe a une date de transaction) ; le rappel a bien été posé et RELU sur le compteur du bouton" : "");
            } else {
              gesteErgebnis(o, g3, "BLOCKED", lu, `le clic sur « 🔔 Erinnern » (clic ${clic}) ne se relit pas : le bouton porte « ${apres.knopf} » au lieu d'un compteur « N× erinnert »`);
            }
          }
        }
      } catch (e) { gesteErgebnis(o, g3, "FAIL", null, String((e && e.message) || e).slice(0, 200)); }
    }

    // ============================================================
    //  SOUS-FAIT « ocr-papierkorb » — OCR faux (nr 7), Beleg illisible
    //  puis nachgereicht (nr 19), Beleg multiple (nr 4, 23), Tankbeleg
    //  direct Postfach, detach Zuordnung, Papierkorb, recover ; le mot
    //  « unwiderruflich » comparé.
    //
    //  LE CYCLE DU BELEG DIRECT (BaustellenPostfach.jsx l.246 addTankbeleg,
    //  l.878 delTankbeleg ; LeitstandBelege.jsx l.377 le Papierkorb) : on
    //  dépose SANS MONTANT — un Beleg sans euro n'ajoute rien aux
    //  Kraftstoffkosten du chantier, donc rien à l'oracle (§7.10) —, on le
    //  relit, on le détache (la boîte dit « unwiderruflich »), on le
    //  retrouve au Papierkorb (donc PAS irréversible : c'est le mot qui
    //  ment, pas la pièce), on le restaure avec motif, et on le renvoie au
    //  Papierkorb pour laisser le monde comme on l'a pris.
    //
    //  LE BELEG D'UNE ANFRAGE, LUI, NE SE DÉTACHE PAS EN ESSAI : son montant
    //  compte sur la Baustelle et l'oracle l'attend (§7.10). Sa boîte est
    //  OUVERTE et LUE (c'est le second terme de la comparaison), puis
    //  ANNULÉE.
    // ============================================================
    const g4 = unDe("ocr-papierkorb");
    if (g4) {
      try {
        const j = await jour(page, o, instant(g4, stunde(g4, "18:00")));
        if (!j.ok) { gesteErgebnis(o, g4, "BLOCKED", { uhr: j.uhr }, "écran Kraftstoff (Leitstand) non atteint"); }
        else {
          await onglet(page, "🧾");
          await warten(1800);
          const lireCarte = async (nr) => {
            const m = anfrageDuMonde(nr);
            return page.evaluate(({ nom, bs, tags }) => {
              const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
              const cartes = [...document.querySelectorAll(".kf-item")].filter((x) => n(x.innerText).includes(nom) && n(x.innerText).includes(bs));
              const c = cartes.find((x) => tags.some((t) => n(x.innerText).includes(t))) || cartes[0];
              return c ? n(c.innerText).slice(0, 400) : null;
            }, { nom: maName(m.maId), bs: baustelleName(m.baustelle), tags: tagLabels(m.datum) });
          };
          const c7 = await lireCarte(7), c19 = await lireCarte(19), c4 = await lireCarte(4), c23 = await lireCarte(23);
          const casVus = {
            nr7_ocr_geprueft: !!(c7 && /geprüft/i.test(c7) && hatBetrag(c7, 350)),
            nr19_geprueft: !!(c19 && /geprüft/i.test(c19) && hatBetrag(c19, 200)),
            nr4_geprueft: !!(c4 && /geprüft/i.test(c4) && hatBetrag(c4, 300)),
            nr23_geprueft: !!(c23 && /geprüft/i.test(c23) && hatBetrag(c23, 250)),
          };
          o.mesure(`geste:${g4.id}:cartes`, { c7, c19, c4, c23, casVus });

          // --- ① Le dossier de la Baustelle, et le dépôt direct. ---
          const navPost = (await naviZu(page, o, "PLANUNG", "Baustellen-Postfach")).ok;
          await warten(3000);
          const zeilen = () => page.evaluate((m) => {
            const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
            const sec = [...document.querySelectorAll("section, .sec")].find((s) => /KRAFTSTOFF & TANKBELEGE/i.test(n(s.innerText).slice(0, 120)));
            const rows = sec ? [...sec.querySelectorAll(".drow")] : [];
            return rows.map((r, i) => ({ i, t: n(r.innerText).slice(0, 200), mien: n(r.innerText).includes(m) }));
          }, MARQUE);
          const avant = await zeilen();
          const modeOk = await page.evaluate(() => {
            const b = [...document.querySelectorAll(".seg button")].find((x) => /Tankbeleg/i.test(x.innerText || ""));
            if (!b) return false; b.scrollIntoView({ block: "center" }); b.click(); return true;
          });
          await warten(1200);
          const depot = { navPost, modeOk, zeilen_avant: avant.length };
          if (modeOk) {
            depot.note = await page.evaluate((m) => {
              const el = [...document.querySelectorAll("input")].find((x) => /Diesel|besondere/i.test(x.placeholder || ""));
              if (!el) return false;
              const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
              el.focus(); setter.call(el, m);
              el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true }));
              return true;
            }, MARQUE);
            // 11.09.2026 (F4) — LE BON CHAMP DE FICHIER, PAS LE DERNIER. L'écran
            // porte deux `input[type=file]` (l'import des Wochenblätter et celui du
            // Tankbeleg) : déposer dans le dernier venu rendait « Import-Fehler:
            // Keine Wochenblätter gefunden ». On passe par le BOUTON de la maison
            // (« 📎 Tankbeleg hochladen ») et le sélecteur qu'il ouvre. Le dépôt
            // met une trentaine de secondes (fichier + Beleg + Zuordnung) : on
            // guette la LIGNE, jamais un délai fixe (§7.14).
            try {
              const [chooser] = await Promise.all([
                page.waitForFileChooser({ timeout: 15000 }),
                page.evaluate(() => {
                  const b = [...document.querySelectorAll("button")].find((x) => /Tankbeleg hochladen/i.test(x.innerText || ""));
                  if (!b || b.disabled) return false; b.scrollIntoView({ block: "center" }); b.click(); return true;
                }),
              ]);
              await chooser.accept([BELEG_DATEI]);
              depot.datei_gewaehlt = true;
            } catch (e) { depot.datei_gewaehlt = String((e && e.message) || e).slice(0, 120); }
            for (let i = 0; i < 60; i++) {
              const z = await zeilen();
              if (z.some((x) => x.mien)) { depot.zeile = z.find((x) => x.mien).t; depot.dauer_s = i; break; }
              await warten(1000);
            }
            await schreibungenAbwarten(page, 90);
          }
          o.mesure(`geste:${g4.id}:depot`, depot);

          // --- ② Les deux libellés de la boîte de retrait. ---
          const boiteLire = () => page.evaluate(() => {
            const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
            const b = document.querySelector(".modal.frage-box, .modal-bg .modal");
            if (!b) return null;
            return { texte: n(b.innerText).slice(0, 700), boutons: [...b.querySelectorAll("button")].map((x) => n(x.innerText)) };
          });
          const boiteAnnuler = () => page.evaluate(() => {
            const b = document.querySelector(".modal.frage-box, .modal-bg .modal");
            const x = b && [...b.querySelectorAll("button")].find((e) => /Abbrechen/i.test(e.innerText || ""));
            if (!x) return false; x.click(); return true;
          });
          const korbOeffnen = (mien) => page.evaluate(({ m, mien }) => {
            const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
            const sec = [...document.querySelectorAll("section, .sec")].find((s) => /KRAFTSTOFF & TANKBELEGE/i.test(n(s.innerText).slice(0, 120)));
            const rows = sec ? [...sec.querySelectorAll(".drow")] : [];
            const r = rows.find((x) => (n(x.innerText).includes(m)) === mien);
            const b = r && [...r.querySelectorAll("button")].find((x) => /🗑/.test(x.innerText || ""));
            if (!b) return false; b.scrollIntoView({ block: "center" }); b.click(); return true;
          }, { m: MARQUE, mien });

          const wording = {};
          const ouvreAnfrage = await korbOeffnen(false);
          await warten(1500);
          if (ouvreAnfrage) { wording.anfrage = await boiteLire(); await boiteAnnuler(); await warten(1000); }
          const ouvreDirekt = depot.zeile ? await korbOeffnen(true) : false;
          await warten(1500);
          let detache = null;
          if (ouvreDirekt) {
            wording.direkt = await boiteLire();
            const ok = await page.evaluate(() => {
              const b = document.querySelector(".modal.frage-box, .modal-bg .modal");
              const y = b && [...b.querySelectorAll("button")].find((x) => /Ja,/i.test(x.innerText || ""));
              if (!y) return false; y.click(); return true;
            });
            let reste = true;
            for (let i = 0; i < 45; i++) {
              await warten(1000);
              const z = await zeilen();
              if (!z.some((x) => x.mien)) { reste = false; break; }
            }
            await schreibungenAbwarten(page, 90);
            detache = { confirme: ok, encore_dans_le_dossier: reste };
          }
          o.mesure(`geste:${g4.id}:wording`, wording);
          o.mesure(`geste:${g4.id}:detache`, detache);

          // --- ③ Le Papierkorb du Leitstand, et la restauration. ---
          const j2 = await jour(page, o, instant(g4, "19:00"));
          let korb = { ecran: j2.ok, present: false };
          if (j2.ok) {
            await onglet(page, "🧾");
            await warten(2000);
            korb = await page.evaluate((m) => {
              const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
              const sec = [...document.querySelectorAll("section")].find((s) => /PAPIERKORB/i.test(n((s.querySelector(".sec-t") || {}).innerText || "")));
              if (!sec) return { present: false };
              const items = [...sec.querySelectorAll(".kf-papierkorb")].map((c, i) => ({ i, t: n(c.innerText).slice(0, 240) }));
              return { present: true, titre: n((sec.querySelector(".sec-t") || {}).innerText), hint: n((sec.querySelector(".hint") || {}).innerText || "").slice(0, 260), total: items.length, items, mien: items.findIndex((x) => x.t.includes(m)) };
            }, MARQUE);
          }
          o.mesure(`geste:${g4.id}:papierkorb`, korb);
          let recover = null;
          if (korb.present && korb.mien >= 0) {
            const ouvre = await page.evaluate((i) => {
              const sec = [...document.querySelectorAll("section")].find((s) => /PAPIERKORB/i.test(((s.querySelector(".sec-t") || {}).innerText || "")));
              const item = sec && [...sec.querySelectorAll(".kf-papierkorb")][i];
              const b = item && [...item.querySelectorAll("button")].find((x) => /wiederherstellen/i.test(x.innerText || ""));
              if (!b || b.disabled) return false; b.scrollIntoView({ block: "center" }); b.click(); return true;
            }, korb.mien);
            await warten(1200);
            // Audit 3 (08.10) : le motif et la confirmation vivent DANS la
            // carte du Papierkorb (RevisionKnopf.jsx, `.kf-revision`). La
            // première textarea de la page et le premier bouton
            // « wiederherstellen » de la page pouvaient être ceux d'une autre
            // pièce (son bouton d'ouverture reste armé) : on vise la carte.
            const motif = await page.evaluate((i) => {
              const sec = [...document.querySelectorAll("section")].find((s) => /PAPIERKORB/i.test(((s.querySelector(".sec-t") || {}).innerText || "")));
              const item = sec && [...sec.querySelectorAll(".kf-papierkorb")][i];
              const ta = item && item.querySelector(".kf-revision textarea");
              if (!ta) return false;
              const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set;
              ta.focus(); setter.call(ta, "VT2609-F4 : la piece detachee revient — le Papierkorb la garde, elle n'est pas detruite");
              ta.dispatchEvent(new Event("input", { bubbles: true })); ta.dispatchEvent(new Event("change", { bubbles: true }));
              return true;
            }, korb.mien);
            await warten(600);
            const valide = await page.evaluate((i) => {
              const sec = [...document.querySelectorAll("section")].find((s) => /PAPIERKORB/i.test(((s.querySelector(".sec-t") || {}).innerText || "")));
              const item = sec && [...sec.querySelectorAll(".kf-papierkorb")][i];
              const b = item && item.querySelector(".kf-revision button.bst-ok");
              if (!b || b.disabled) return false; b.click(); return true;
            }, korb.mien);
            let apres = null;
            for (let i = 0; i < 45; i++) {
              await warten(1000);
              apres = await page.evaluate((m) => {
                const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
                const sec = [...document.querySelectorAll("section")].find((s) => /PAPIERKORB/i.test(n((s.querySelector(".sec-t") || {}).innerText || "")));
                const items = sec ? [...sec.querySelectorAll(".kf-papierkorb")].map((c) => n(c.innerText)) : [];
                return { total: items.length, mien_encore: items.some((t) => t.includes(m)) };
              }, MARQUE);
              if (!apres.mien_encore) break;
            }
            await schreibungenAbwarten(page, 90);
            recover = { ouvre, motif, valide, total_avant: korb.total, apres };
          }
          o.mesure(`geste:${g4.id}:recover`, recover);

          // 11.09.2026 (F4) — LA PIÈCE N'EST NI DANS LE DOSSIER NI DANS LA
          // CORBEILLE : on va la chercher DANS LE MAGASIN, par la porte de
          // lecture de la maison (window.storage.get, jamais une écriture).
          // C'est la mesure qui transforme « le Papierkorb est vide » en
          // constat : le Beleg existe encore, `geloescht` est resté faux.
          o.mesure(`geste:${g4.id}:magasin`, await page.evaluate(async (m) => {
            try {
              const r = await window.storage.get("state:fuelreq", true);
              let S = r && r.value; if (typeof S === "string") S = JSON.parse(S);
              if (!S || !Array.isArray(S.belege)) return { lisible: false };
              const d = S.belege.filter((b) => b.direkt);
              return { lisible: true, belege_total: S.belege.length, direkt: d.length,
                marques: d.filter((b) => String(b.note || "").includes(m)).length,
                geloescht: d.filter((b) => b.geloescht).length,
                datei_geloescht: d.filter((b) => b.dateiGeloescht).length };
            } catch (e) { return { lisible: false, erreur: String((e && e.message) || e).slice(0, 120) }; }
          }, MARQUE));

          const nOk = Object.values(casVus).filter(Boolean).length;
          const depotOk = !!depot.zeile;
          const detacheOk = !!(detache && detache.confirme && !detache.encore_dans_le_dossier);
          const korbOk = !!(korb.present && korb.mien >= 0);
          const recoverOk = !!(recover && recover.valide && recover.apres && !recover.apres.mien_encore);
          const motDirekt = !!(wording.direkt && /unwiderruflich/i.test(wording.direkt.texte));
          const motAnfrage = !!(wording.anfrage && /nur die Zuordnung/i.test(wording.anfrage.texte) && !/unwiderruflich/i.test(wording.anfrage.texte));
          const motLu = motDirekt && motAnfrage;
          const lu = { casVus, depot: { zeile: depot.zeile, dauer_s: depot.dauer_s }, wording, detache, papierkorb: korb, recover, mot_compare: { direkt_dit_unwiderruflich: motDirekt, anfrage_dit_nur_die_zuordnung: motAnfrage } };
          if (nOk === 4 && depotOk && detacheOk && korbOk && recoverOk && motLu) {
            gesteErgebnis(o, g4, "PASS", lu, "");
          } else {
            gesteErgebnis(o, g4, "BLOCKED", lu, `${nOk}/4 Belege (OCR nr 7, illisible nr 19, multiples nr 4 et 23) relus geprüft ; dépôt direct au Postfach : ${depotOk} ; détachement : ${detacheOk} ; retrouvé au Papierkorb : ${korbOk} ; restauré : ${recoverOk} ; les deux libellés comparés : ${motLu}`);
          }
        }
      } catch (e) { gesteErgebnis(o, g4, "FAIL", null, String((e && e.message) || e).slice(0, 200)); }
    }

    // ============================================================
    //  SOUS-FAIT « confirmed-shift » — Confirmed shift obligatoire :
    //  refus (nr 30) ; Tankbelege > 3 Tage traités.
    // ============================================================
    const g5 = unDe("confirmed-shift");
    if (g5) {
      try {
        const j = await jour(page, o, instant(g5, stunde(g5, "18:00")));
        if (!j.ok) { gesteErgebnis(o, g5, "BLOCKED", { uhr: j.uhr }, "écran Kraftstoff (Leitstand) non atteint"); }
        else {
          await onglet(page, "⛽");
          await warten(2000);
          const m30 = anfrageDuMonde(30);
          const nom30 = maName(m30.maId), b30 = baustelleName(m30.baustelle);
          const carte30 = await page.evaluate(({ nom, bs, tags }) => {
            const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
            const cartes = [...document.querySelectorAll(".kf-item")].filter((x) => n(x.innerText).includes(nom) && n(x.innerText).includes(bs) && !!x.querySelector(".kf-abl"));
            const c = cartes.find((x) => tags.some((t) => n(x.innerText).includes(t))) || cartes[0];
            return c ? n(c.innerText).slice(0, 500) : null;
          }, { nom: nom30, bs: b30, tags: tagLabels(m30.datum) });
          const refusOk = !!(carte30 && /ABGELEHNT/i.test(carte30) && /confirmed shift/i.test(carte30));
          o.mesure(`geste:${g5.id}:nr30`, { carte30, refusOk });

          await onglet(page, "🧾");
          await warten(1800);
          const retard = await page.evaluate(() => {
            const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
            const cartes = [...document.querySelectorAll(".kf-item")].map((c) => n(c.innerText));
            const jours = cartes.map((t) => t.match(/Beleg fehlt seit (\d+) Tag/)).filter(Boolean).map((m) => Number(m[1]));
            const attente = cartes.filter((t) => /Erinnern/i.test(t)).length;
            return { jours, en_attente: attente };
          });
          o.mesure(`geste:${g5.id}:retard`, retard);
          const traite = retard.jours.every((x) => x <= 3);
          const lu = { carte30, refusOk, retards_restants: retard.jours, belege_en_attente: retard.en_attente, tous_dans_les_3_jours: traite };
          if (refusOk && traite) {
            gesteErgebnis(o, g5, "PASS", lu, `note : le refus nr 30 est déjà PASS au registre par la famille ks-ablehnen (03.10) — il est ici RELU, pas reposé ; aucun Beleg n'accuse plus de 3 jours de retard au ${g5.tag} (${retard.en_attente} Beleg(e) encore attendu(s))`);
          } else if (!refusOk) {
            gesteErgebnis(o, g5, "BLOCKED", lu, `le refus « confirmed shift obligatoire » (nr 30, ${nom30} · ${b30} · ${m30.datum}) ne se relit pas sur l'écran Anfragen au ${g5.tag}`);
          } else {
            gesteErgebnis(o, g5, "BLOCKED", lu, `le refus nr 30 se relit bien, mais ${retard.jours.filter((x) => x > 3).length} Beleg(e) restent en retard de plus de 3 jours (${retard.jours.join(", ")})`);
          }
        }
      } catch (e) { gesteErgebnis(o, g5, "FAIL", null, String((e && e.message) || e).slice(0, 200)); }
    }

    // ============================================================
    //  SOUS-FAIT « offline-ohne-km » — Offline sans km : refus (nr 31).
    // ============================================================
    const g6 = unDe("offline-ohne-km");
    if (g6) {
      try {
        const j = await jour(page, o, instant(g6, stunde(g6, "18:00")));
        if (!j.ok) { gesteErgebnis(o, g6, "BLOCKED", { uhr: j.uhr }, "écran Kraftstoff (Leitstand) non atteint"); }
        else {
          await onglet(page, "⛽");
          await warten(2000);
          o.mesure(`geste:${g6.id}:onglet`, await ongletActif(page));
          const m31 = anfrageDuMonde(31);
          const nom31 = maName(m31.maId), b31 = baustelleName(m31.baustelle);
          const diag = await page.evaluate(({ nom, bs, tags }) => {
            const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
            const toutes = [...document.querySelectorAll(".kf-item")].filter((x) => n(x.innerText).includes(nom));
            const memeBs = toutes.filter((x) => n(x.innerText).includes(bs));
            const abl = memeBs.filter((x) => !!x.querySelector(".kf-abl"));
            const c = abl.find((x) => tags.some((t) => n(x.innerText).includes(t))) || abl[0];
            return { total_nom: toutes.length, sur_bs: memeBs.length, refusees: abl.length, carte: c ? n(c.innerText).slice(0, 500) : null };
          }, { nom: nom31, bs: b31, tags: tagLabels(m31.datum) });
          o.mesure(`geste:${g6.id}:diag`, diag);
          const ok = !!(diag.carte && /ABGELEHNT/i.test(diag.carte) && /offline/i.test(diag.carte));
          const lu = { carte31: diag.carte, diag };
          gesteErgebnis(o, g6, ok ? "PASS" : "BLOCKED", lu, ok
            ? "note : ce refus est déjà PASS au registre par la famille ks-ablehnen — il est ici RELU, pas reposé"
            : `le refus « offline sans km » (nr 31, ${nom31} · ${b31} · ${m31.datum}) ne se relit pas sur l'écran Anfragen au ${g6.tag} (${diag.total_nom} carte(s) au nom de ${nom31}, ${diag.sur_bs} sur ${b31}, ${diag.refusees} refusée(s))`);
        }
      } catch (e) { gesteErgebnis(o, g6, "FAIL", null, String((e && e.message) || e).slice(0, 200)); }
    }

    // ============================================================
    //  CE QUI RESTE : LES AUTRES SOUS-FAITS, ET AUCUN SILENCE.
    //  Un geste conduit ici et laissé sans verdict se lirait « la recette n'a
    //  pas rendu de verdict » (leçon du 13.09). Les gestes de couverture
    //  partent à la lecture par ancre, chez ce profil ; tout autre sous-fait
    //  inconnu rend un refus qui NOMME la phrase.
    // ============================================================
    const joues = new Set([g1, g2, g3, g4, g5, g6].filter(Boolean).map((g) => g.id));
    const connusIci = ["multi-files", "beleg-inferieur", "belege-rappel", "ocr-papierkorb", "confirmed-shift", "offline-ohne-km"];
    for (const g of gesten) {
      if (joues.has(g.id)) continue;
      const p = g.params || {};
      if (connusIci.includes(p.was)) continue; // déjà refusé par `unDe`, motif nommé
      try {
        if (p.was === "anker") await gesteSpielen(page, o, g, { stunde: p.stunde || "09:00" });
        else sousFaitInconnu(o, g, "rz-frei-kraftstoff");
      } catch (e) { gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200)); }
    }

    // La dernière écriture part avant que l'onglet se referme (§7.16).
    o.mesure("schreibungen_am_ende", await schreibungenAbwarten(page, 90));
    o.mesure("karten_am_ende", (await kartenLesen(page)).length);
  },
};
