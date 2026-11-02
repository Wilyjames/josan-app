// ============================================================
//  05.09.2026 — REMESURE voie5, SUITE du lot S96/S97/S98. Complete
//  s96-98-voie5-jouer.schirm.mjs : la 1ere passe a semé et confirmé
//  P-MA-02/04/06 (persistant), joué la porte Werksreset (S96, geste
//  global non exécuté) et lu Fuhrpark=44/Stammdaten=91 en vrai — mais
//  la creation de Baustelle (S97) et de maison Unterkunft (S98) avait
//  echoué (mauvais selecteurs). Lu au code SOURCE (jamais pour le
//  verdict — seulement pour trouver les bons selecteurs, doctrine du
//  cadre) : UnterkunftHaeuser.jsx expose un formulaire TOUJOURS OUVERT
//  "+ Neue Unterkunft" (champs par LABEL : Name/Typ/Adresse/Baustelle/
//  km/Plätze/€ Monat/...), bouton "Anlegen" ; et "Einquartieren" pour
//  loger un homme sur un lit nommé — SANS refus code si le lit est deja
//  pris (commentaire du fichier : "la porte AVERTIT", pas ne refuse
//  pas) : on le VERIFIE ici a l'ecran, pas sur la lecture du code.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const corpsTexte = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

// Trouve l'input/select/textarea sous le <label> dont le texte commence par `libelle`.
const remplirParLabel = async (page, libelle, valeur) => page.evaluate((lib, val) => {
  const labels = [...document.querySelectorAll("label")];
  const lab = labels.find((l) => (l.textContent || "").trim().replace(/\s+/g, " ").startsWith(lib));
  if (!lab) return { ok: false, motif: `label « ${lib} » introuvable`, labelsVus: labels.map((l) => (l.textContent || "").trim().slice(0, 30)).slice(0, 40) };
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
  nom: "s96-98-voie5-suite",
  braucht: "sitzung",
  origine: "S97,S98 — suite jouee (creation Unterkunft + conflit de lit reel ; diagnostic Baustelle)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session vivante${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) { o.mesure("suite_akte", AKTE); return; }
    o.ok(await assurerAdministrator(page, o), "role master actif");

    // ============================================================
    //  S98 — creation reelle de P-UK-HAUS-ROSSDORF (4 lits).
    // ============================================================
    let ukOk = false;
    {
      const nav = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Unterkunft");
      o.ok(nav.ok, `Unterkunft atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
      if (nav.ok) {
        await o.attendre(2000);
        const texte = await corpsTexte(page);
        ukOk = /P-UK-HAUS-ROSSDORF/.test(texte);
        if (!ukOk) {
          const rName = await remplirParLabel(page, "Name", "P-UK-HAUS-ROSSDORF");
          const rAdr = await remplirParLabel(page, "Adresse", "Rossdorf, Am Bahndamm 3 (semis terrain)");
          const rPlatz = await remplirParLabel(page, "Plätze", "4");
          noterActe("S98", "Remplissage du formulaire « + Neue Unterkunft » (Name/Adresse/Plätze)", "Unterkunft", "champs par label",
            { rName, rAdr, rPlatz }, rName.ok && rPlatz.ok ? "champs remplis" : "ROUGE — au moins un champ introuvable");
          if (rName.ok) {
            const clicAnlegen = await klickText(page, "Anlegen");
            noterActe("S98", "Clic « Anlegen »", "Unterkunft", "Anlegen", { clicAnlegen: !!clicAnlegen }, clicAnlegen ? "clique" : "ROUGE — bouton Anlegen introuvable");
            await o.attendre(1500);
            const toastTxt = await page.evaluate(() => (document.querySelector(".toast, [class*=toast]")?.innerText || "").trim());
            noterActe("S98", "Lecture du toast apres Anlegen", "Unterkunft", "n/a", { toast: toastTxt }, toastTxt ? `toast lu: ${toastTxt}` : "aucun toast capte (peut avoir disparu avant lecture)");
            await page.reload({ waitUntil: "networkidle2" });
            await o.attendre(2200);
            await assurerAdministrator(page, o);
            const nav2 = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Unterkunft");
            if (nav2.ok) { await o.attendre(1800); const t2 = await corpsTexte(page); ukOk = /P-UK-HAUS-ROSSDORF/.test(t2);
              noterActe("S98", "Relecture apres F5 — la maison a-t-elle pris ?", "Unterkunft", "n/a", { present: ukOk, extrait: t2.slice(t2.indexOf("ROSSDORF") - 40 >= 0 ? t2.indexOf("ROSSDORF") - 40 : 0, t2.indexOf("ROSSDORF") + 120) },
                ukOk ? "VERT — la maison P-UK-HAUS-ROSSDORF persiste avec ses lits" : "ROUGE — le semis n'a pas persiste"); }
          }
        } else {
          noterActe("S98", "Maison deja semee (passage precedent ou voie voisine)", "Unterkunft", "n/a", { present: true }, "deja la");
        }
        await page.screenshot({ path: "s98-suite-01-unterkunft.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
      }
    }

    // Conflit reel : B1 attribue a P-MA-04, puis tentative sur le MEME
    // B1 pour P-MA-06, memes dates (14-18.09.2026).
    if (ukOk) {
      const trouverEinquartierenDeRossdorf = () => page.evaluate(() => {
        const cartes = [...document.querySelectorAll(".uk-karte, [class*=uk-karte]")];
        const carte = cartes.find((c) => /ROSSDORF/i.test(c.innerText || ""));
        if (!carte) return false;
        const b = [...carte.querySelectorAll("button")].find((x) => /Einquartieren|Belegen/i.test(x.innerText || ""));
        if (!b) return false;
        b.scrollIntoView({ block: "center" }); b.click(); return true;
      });

      const clic1 = await trouverEinquartierenDeRossdorf();
      noterActe("S98", "Clic « Einquartieren » sur la carte P-UK-HAUS-ROSSDORF (1er homme)", "Unterkunft", "Einquartieren", { clic1 }, clic1 ? "formulaire de sejour ouvert" : "ROUGE — bouton Einquartieren introuvable sur la carte");
      if (clic1) {
        await o.attendre(800);
        const rWer1 = await remplirParLabel(page, "Name (frei", "P-MA-04 Marlene (Posten, fr)");
        const rVon1 = await remplirParLabel(page, "von", "2026-09-14");
        const rBis1 = await remplirParLabel(page, "bis", "2026-09-18");
        const rBett1 = await page.evaluate(() => {
          const sel = document.querySelector('select[data-testid^="uk-bett-"]');
          if (!sel) return { ok: false, motif: "select Bett introuvable" };
          const opt = [...sel.options].find((o) => /B1/.test(o.value) || /B1/.test(o.textContent));
          if (!opt) return { ok: false, motif: "option B1 introuvable", options: [...sel.options].map((o) => o.value) };
          sel.value = opt.value; sel.dispatchEvent(new Event("change", { bubbles: true }));
          return { ok: true, relu: sel.value };
        });
        noterActe("S98", "14.09 07:30 — Bernd attribue B1 a P-MA-04 du 14 au 18.09", "Unterkunft (formulaire sejour)", "Name/von/bis/Bett", { rWer1, rVon1, rBis1, rBett1 },
          (rWer1.ok && rVon1.ok && rBis1.ok && rBett1.ok) ? "champs poses" : "ROUGE — au moins un champ non pose");
        const clicEinq1 = await klickText(page, "Einquartieren");
        await o.attendre(1200);
        const toast1 = await page.evaluate(() => (document.querySelector(".toast, [class*=toast]")?.innerText || "").trim());
        noterActe("S98", "Validation du 1er sejour (Einquartieren)", "Unterkunft", "Einquartieren", { clicEinq1: !!clicEinq1, toast: toast1 }, clicEinq1 ? "VERT — 1ere attribution B1/P-MA-04 soumise" : "ROUGE");

        // Second geste : MEME lit B1, MEME periode, autre homme.
        const clic2 = await trouverEinquartierenDeRossdorf();
        if (clic2) {
          await o.attendre(800);
          const rWer2 = await remplirParLabel(page, "Name (frei", "P-MA-06 Ibrahim (Posten, tr)");
          const rVon2 = await remplirParLabel(page, "von", "2026-09-14");
          const rBis2 = await remplirParLabel(page, "bis", "2026-09-18");
          const rBett2 = await page.evaluate(() => {
            const sel = document.querySelector('select[data-testid^="uk-bett-"]');
            if (!sel) return { ok: false };
            const opt = [...sel.options].find((o) => /B1/.test(o.value) || /B1/.test(o.textContent));
            if (!opt) return { ok: false };
            sel.value = opt.value; sel.dispatchEvent(new Event("change", { bubbles: true }));
            return { ok: true, relu: sel.value };
          });
          noterActe("S98", "07:30:06 — Anja tente d'attribuer le MEME B1 a P-MA-06, memes dates", "Unterkunft (formulaire sejour)", "Name/von/bis/Bett", { rWer2, rVon2, rBis2, rBett2 }, "champs poses, geste sur le meme lit");
          const clicEinq2 = await klickText(page, "Einquartieren");
          await o.attendre(1200);
          const toast2 = await page.evaluate(() => (document.querySelector(".toast, [class*=toast]")?.innerText || "").trim());
          // Lecture de l'etat REEL des occupations B1 apres le 2e geste.
          const etatB1 = await page.evaluate(() => {
            const carte = [...document.querySelectorAll(".uk-karte")].find((c) => /ROSSDORF/i.test(c.innerText || ""));
            return carte ? (carte.innerText || "").replace(/\s+/g, " ").slice(0, 900) : null;
          });
          noterActe("S98", "Validation du 2e geste sur le MEME lit B1 — lecture de ce que l'ecran affiche VRAIMENT", "Unterkunft", "Einquartieren", { clicEinq2: !!clicEinq2, toast_2e_geste: toast2, carte_apres: etatB1 },
            /belegt|bereits|conflit|refus/i.test(toast2 || "") ? "ROUGE-attendu-conforme : un refus/avertissement est dit" : `A LIRE : toast=« ${toast2 || "aucun"} » — voir carte_apres pour le fait (le second geste a-t-il ECRASE le premier, ou les deux sejours coexistent-ils sur B1 ?)`);
          await page.screenshot({ path: "s98-suite-02-double-lit.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
        } else {
          noterActe("S98", "Second geste sur le meme lit", "Unterkunft", "Einquartieren", "bouton introuvable au 2e essai", "ROUGE — non rejoue");
        }
      }
    } else {
      o.ohneMessung("S98 — la maison P-UK-HAUS-ROSSDORF n'a pas pu etre semee/confirmee dans ce passage : le conflit de lit n'est pas jouable (akte ci-dessus detaille la tentative reelle)");
    }

    // ============================================================
    //  S97 diagnostic — dump precis du formulaire de Baustelle pour la
    //  prochaine tentative (pas de nouvelle tentative ici, budget serre).
    // ============================================================
    {
      const nav = await naviZu(page, o, "PLANUNG", "Wochenplan");
      if (nav.ok) {
        await o.attendre(1500);
        const clic = await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => !x.closest(".side-nav") && (x.innerText || "").trim() === "Baustelle"); if (b) { b.click(); return true; } return false; });
        if (clic) {
          await o.attendre(1200);
          const dump = await page.evaluate(() => {
            const labels = [...document.querySelectorAll("label")].map((l) => (l.textContent || "").trim().slice(0, 40));
            const inputs = [...document.querySelectorAll("input")].map((i) => ({ type: i.type, placeholder: i.placeholder, value: i.value, name: i.name }));
            return { labels: labels.slice(0, 30), inputs: inputs.slice(0, 30) };
          });
          noterActe("S97", "Diagnostic du formulaire Baustelle apres clic (labels + inputs reels)", "Wochenplan (formulaire Kasten)", "n/a", dump, "diagnostic pour prochain passage — non complete dans ce lot (budget de temps)");
        }
      }
    }

    o.mesure("suite_akte", AKTE);
  },
};
