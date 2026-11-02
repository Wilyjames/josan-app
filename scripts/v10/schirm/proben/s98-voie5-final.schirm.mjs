// ============================================================
//  05.09.2026 — S98, dernier passage voie5 : le sous-onglet "🏠
//  Unterkünfte" (seg=haeuser) porte le formulaire de creation, distinct
//  de "📊 Übersicht" (seg=uebersicht, ou naviZu atterrit par defaut) —
//  UnterkunftBereich.jsx l.87-90, lu pour trouver le bon onglet
//  seulement (jamais pour le verdict).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const corpsTexte = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
const remplirParLabel = async (page, libelle, valeur) => page.evaluate((lib, val) => {
  const labels = [...document.querySelectorAll("label")];
  const lab = labels.find((l) => (l.textContent || "").trim().replace(/\s+/g, " ").startsWith(lib));
  if (!lab) return { ok: false, motif: `label « ${lib} » introuvable`, labelsVus: labels.map((l) => (l.textContent || "").trim().slice(0, 30)).slice(0, 30) };
  const champ = lab.querySelector("input, select, textarea");
  if (!champ) return { ok: false, motif: "aucun champ sous le label" };
  const proto = champ.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype
    : champ.tagName === "SELECT" ? window.HTMLSelectElement.prototype : window.HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
  setter.call(champ, val);
  champ.dispatchEvent(new Event("input", { bubbles: true }));
  champ.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true, relu: champ.value };
}, libelle, valeur);

const AKTE = [];
const noterActe = (scenario, acte, bildschirm, knopf, gelesen, verdikt) => {
  AKTE.push({ scenario, akt: acte, bildschirm, knopf, gelesen: typeof gelesen === "string" ? gelesen : JSON.stringify(gelesen), verdikt });
};

export const probe = {
  nom: "s98-voie5-final",
  braucht: "sitzung",
  origine: "S98 — creation reelle de P-UK-HAUS-ROSSDORF sous l'onglet 🏠 Unterkünfte, puis conflit de lit B1",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session vivante${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) { o.mesure("final_akte", AKTE); return; }
    o.ok(await assurerAdministrator(page, o), "role master actif");

    const nav = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Unterkunft");
    o.ok(nav.ok, `Unterkunft atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
    if (!nav.ok) { o.mesure("final_akte", AKTE); return; }
    await o.attendre(1800);

    const clicOnglet = await klickText(page, "Unterkünfte");
    noterActe("S98", "Clic sur le sous-onglet « 🏠 Unterkünfte » (seg=haeuser)", "Unterkunft", "Unterkünfte", { clicOnglet: !!clicOnglet }, clicOnglet ? "onglet ouvert" : "ROUGE — onglet introuvable");
    await o.attendre(1200);

    let ukOk = (await corpsTexte(page)).includes("P-UK-HAUS-ROSSDORF");
    if (!ukOk) {
      const rName = await remplirParLabel(page, "Name", "P-UK-HAUS-ROSSDORF");
      const rAdr = await remplirParLabel(page, "Adresse", "Rossdorf, Am Bahndamm 3 (semis terrain S98)");
      const rPlatz = await remplirParLabel(page, "Plätze", "4");
      noterActe("S98", "Remplissage « + Neue Unterkunft » sous l'onglet Unterkünfte", "Unterkunft > Unterkünfte", "Name/Adresse/Plätze",
        { rName, rAdr, rPlatz }, (rName.ok && rPlatz.ok) ? "champs remplis" : "ROUGE — champ introuvable");
      if (rName.ok) {
        const clicAnlegen = await klickText(page, "Anlegen");
        noterActe("S98", "Clic « Anlegen »", "Unterkunft > Unterkünfte", "Anlegen", { clicAnlegen: !!clicAnlegen }, clicAnlegen ? "clique" : "ROUGE");
        await o.attendre(1500);
        await page.reload({ waitUntil: "networkidle2" });
        await o.attendre(2200);
        await assurerAdministrator(page, o);
        const nav2 = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Unterkunft");
        if (nav2.ok) {
          await o.attendre(1500);
          await klickText(page, "Unterkünfte");
          await o.attendre(1200);
          const t2 = await corpsTexte(page);
          ukOk = t2.includes("P-UK-HAUS-ROSSDORF");
          noterActe("S98", "Relecture apres F5 — la maison a-t-elle pris ?", "Unterkunft > Unterkünfte", "n/a",
            { present: ukOk, extrait: t2.slice(Math.max(0, t2.indexOf("ROSSDORF") - 60), t2.indexOf("ROSSDORF") + 150) },
            ukOk ? "VERT — P-UK-HAUS-ROSSDORF persiste, 4 Plätze" : "ROUGE — semis non persistant");
        }
      }
    } else {
      noterActe("S98", "Maison deja presente (passage precedent)", "Unterkunft > Unterkünfte", "n/a", { present: true }, "deja la");
    }
    await page.screenshot({ path: "s98-final-01-haeuser.jpeg", type: "jpeg", quality: 70 }).catch(() => {});

    if (ukOk) {
      const ouvrirEinquartieren = () => page.evaluate(() => {
        const carte = [...document.querySelectorAll(".uk-karte")].find((c) => /ROSSDORF/i.test(c.innerText || ""));
        if (!carte) return { ok: false, motif: "carte ROSSDORF introuvable" };
        const b = [...carte.querySelectorAll("button")].find((x) => /Einquartieren/i.test(x.innerText || ""));
        if (!b) return { ok: false, motif: "bouton Einquartieren introuvable sur la carte", boutonsCarte: [...carte.querySelectorAll("button")].map((x) => (x.innerText || "").trim()).slice(0, 15) };
        b.scrollIntoView({ block: "center" }); b.click();
        return { ok: true };
      });

      const o1 = await ouvrirEinquartieren();
      noterActe("S98", "07:30 — Bernd clique « Einquartieren » sur la carte Rossdorf (1er homme)", "Unterkunft > Unterkünfte", "Einquartieren", o1, o1.ok ? "formulaire ouvert" : "ROUGE");
      if (o1.ok) {
        await o.attendre(900);
        const rWer1 = await remplirParLabel(page, "Name (frei", "P-MA-04 Marlene (Posten, fr)");
        const rVon1 = await remplirParLabel(page, "von", "2026-09-14");
        const rBis1 = await remplirParLabel(page, "bis", "2026-09-18");
        const rBett1 = await page.evaluate(() => {
          const sel = document.querySelector('select[data-testid^="uk-bett-"]');
          if (!sel) return { ok: false, motif: "select bett introuvable" };
          const opt = [...sel.options].find((o) => /B1\b/.test(o.textContent));
          if (!opt) return { ok: false, options: [...sel.options].map((o) => o.textContent) };
          sel.value = opt.value; sel.dispatchEvent(new Event("change", { bubbles: true }));
          return { ok: true, relu: sel.value };
        });
        noterActe("S98", "B1 pose sur P-MA-04, 14→18.09.2026", "formulaire de sejour", "Name/von/bis/Bett", { rWer1, rVon1, rBis1, rBett1 },
          (rWer1.ok && rVon1.ok && rBis1.ok && rBett1.ok) ? "champs poses" : "ROUGE — au moins un champ non pose (voir gelesen)");
        const clicE1 = await klickText(page, "Einquartieren");
        await o.attendre(1400);
        const toast1 = await page.evaluate(() => (document.querySelector(".toast, [class*=toast]")?.innerText || "").trim());
        noterActe("S98", "Validation du 1er sejour", "Unterkunft", "Einquartieren", { clicE1: !!clicE1, toast: toast1 }, clicE1 ? "VERT — 1ere attribution soumise" : "ROUGE");

        const o2 = await ouvrirEinquartieren();
        if (o2.ok) {
          await o.attendre(900);
          const rWer2 = await remplirParLabel(page, "Name (frei", "P-MA-06 Ibrahim (Posten, tr)");
          const rVon2 = await remplirParLabel(page, "von", "2026-09-14");
          const rBis2 = await remplirParLabel(page, "bis", "2026-09-18");
          const rBett2 = await page.evaluate(() => {
            const sel = document.querySelector('select[data-testid^="uk-bett-"]');
            if (!sel) return { ok: false };
            const opt = [...sel.options].find((o) => /B1\b/.test(o.textContent));
            if (!opt) return { ok: false };
            sel.value = opt.value; sel.dispatchEvent(new Event("change", { bubbles: true }));
            return { ok: true, relu: sel.value };
          });
          noterActe("S98", "07:30:06 — Anja tente le MEME B1 pour P-MA-06, memes dates", "formulaire de sejour", "Name/von/bis/Bett", { rWer2, rVon2, rBis2, rBett2 }, "champs poses sur le meme lit");
          const clicE2 = await klickText(page, "Einquartieren");
          await o.attendre(1400);
          const toast2 = await page.evaluate(() => (document.querySelector(".toast, [class*=toast]")?.innerText || "").trim());
          const carteApres = await page.evaluate(() => {
            const carte = [...document.querySelectorAll(".uk-karte")].find((c) => /ROSSDORF/i.test(c.innerText || ""));
            return carte ? (carte.innerText || "").replace(/\s+/g, " ") : null;
          });
          const b1Occurrences = (carteApres || "").split("B1").length - 1;
          const marleneEtIbrahimPresents = /Marlene/i.test(carteApres || "") && /Ibrahim/i.test(carteApres || "");
          noterActe("S98", "LECTURE REELLE de l'etat de B1 apres le 2e geste (le fait, pas le code)", "Unterkunft > Unterkünfte", "n/a",
            { toast_2e_geste: toast2, occurrences_B1_dans_la_carte: b1Occurrences, marlene_et_ibrahim_tous_deux_visibles: marleneEtIbrahimPresents, carte_brute: carteApres ? carteApres.slice(0, 1200) : null },
            /belegt|bereits|conflit/i.test(toast2 || "") ? "REFUS/AVERTISSEMENT dit par l'app — conforme a l'attendu S98" : (marleneEtIbrahimPresents ? "ECART : aucun refus dit, ET les deux sejours coexistent sur B1 — l'app AVERTIT-ELLE quelque part (cloche/Verlauf) ? non verifie ici" : "A CLARIFIER — voir carte_brute"));
          await page.screenshot({ path: "s98-final-02-double-b1.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
        }
      }
    } else {
      o.ohneMessung("S98 — P-UK-HAUS-ROSSDORF non confirmee malgre la tentative sous le bon onglet (🏠 Unterkünfte) : voir akte pour le detail exact de l'echec");
    }

    o.mesure("final_akte", AKTE);
  },
};
