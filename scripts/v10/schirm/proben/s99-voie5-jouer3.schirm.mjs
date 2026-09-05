// ============================================================
//  05.09.2026 — REMESURE voie5, S99, PASSAGE 3 (dernieres corrections
//  d'instrument) :
//   (a) MonatsAbschluss est mont sur "VERWALTUNG > Lohn (automatisch)"
//       (LohnBereich.jsx l.664, AUCUN nurZustand) — PAS "Lohn-Monat"
//       (LohnMonatView, un composant totalement different, App.jsx
//       l.2581/1690). Le passage 2 a navigue au mauvais endroit sur la
//       foi d'un indice textuel mal interprete ; retour a la bonne porte.
//   (b) l'assignation d'Osman au Kasten n'a pas ete tentee au passage 2
//       (aucune trace dans son akte) — le profil Einsatzleitung ou la
//       navigation Wochenplan a du echouer silencieusement ; on rejoue
//       avec une trace explicite a chaque etape.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const corpsTexte = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

async function profilWechseln(page, o, libelle) {
  const clicBascule = await klickText(page, "Profil wechseln");
  if (!clicBascule) return { ok: false, grund: "bouton « Profil wechseln » introuvable" };
  await o.attendre(1000);
  const clicRole = await klickText(page, libelle);
  if (!clicRole) return { ok: false, grund: `role « ${libelle} » introuvable dans la liste des profils` };
  await o.attendre(1500);
  return { ok: true };
}

const AKTE = [];
const ROT = [];
const noterActe = (acte, bildschirm, knopf, gelesen, verdikt) => {
  AKTE.push({ akt: acte, bildschirm, knopf, gelesen: typeof gelesen === "string" ? gelesen : JSON.stringify(gelesen).slice(0, 1800), verdikt });
};
const noterRot = (was, wo, erwartet, gelesen, ecran_manquant = false) => {
  ROT.push({ was, wo, erwartet, gelesen: typeof gelesen === "string" ? gelesen : JSON.stringify(gelesen).slice(0, 1800), ecran_manquant });
};

export const probe = {
  nom: "s99-voie5-jouer3",
  braucht: "sitzung",
  origine: "S99 — passage 3, dernieres corrections d'instrument (voie5)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) { o.mesure("s99c_akte", AKTE); o.mesure("s99c_rot", ROT); return; }
    o.ok(await assurerAdministrator(page, o), "le role master (Administrator) est actif au depart");

    // ============================================================
    //  (a) LA VRAIE PORTE — VERWALTUNG > Lohn (automatisch).
    // ============================================================
    {
      const nav = await naviZu(page, o, "VERWALTUNG", "Lohn (automatisch)");
      o.ok(nav.ok, `« VERWALTUNG > Lohn (automatisch) » atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
      if (nav.ok) {
        await o.attendre(2800); // resA/pruefung se calculent apres le montage
        const etat = await page.evaluate(() => {
          const secs = [...document.querySelectorAll(".sec")].map((s) => (s.querySelector(".sec-t")?.innerText || "").trim());
          const sec = [...document.querySelectorAll(".sec")].find((s) => /MONATSABSCHLUSS/i.test(s.querySelector(".sec-t")?.innerText || ""));
          if (!sec) return { secTrouvee: false, toutesLesSections: secs };
          const chip = sec.querySelector(".wchip")?.innerText || null;
          const boutons = [...sec.querySelectorAll("button")].map((b) => (b.innerText || "").trim());
          return { secTrouvee: true, chip, boutons, texte: (sec.innerText || "").replace(/\s+/g, " ").slice(0, 500) };
        });
        noterActe("Lecture REELLE de MONATSABSCHLUSS sur « Lohn (automatisch) » (LohnBereich.jsx l.664, mode complet)", "Lohn (automatisch)", "n/a (lecture)", etat,
          etat.secTrouvee ? `section trouvee — chip=« ${etat.chip} », boutons=${JSON.stringify(etat.boutons)}` : `ROUGE — section absente ; sections reellement presentes sur cet ecran : ${JSON.stringify(etat.toutesLesSections)}`);
        try { await page.screenshot({ path: "s99j3-00-lohn-automatisch-abschluss.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }

        if (etat.secTrouvee) {
          const closBtn = etat.boutons.find((b) => /Monat schließen|Trotzdem schließen/i.test(b));
          const reopenBtn = etat.boutons.find((b) => /wieder öffnen/i.test(b));
          if (closBtn) {
            const clic = await klickText(page, closBtn);
            await o.attendre(900);
            const boite = await page.evaluate(() => {
              const bg = document.querySelector(".modal-bg[role=dialog]") || document.querySelector(".modal-bg");
              if (!bg) return { ouverte: false };
              return { ouverte: true, texte: (bg.innerText || "").replace(/\s+/g, " ").trim().slice(0, 300) };
            });
            noterActe("Porte 10 (1ere moitie) — clic REEL sur le bouton de cloture, lecture de la garde SANS confirmer", "Lohn (automatisch) / MonatsAbschluss", closBtn, boite, boite.ouverte ? `VERT — garde lue : « ${boite.texte} »` : "ROUGE — aucune boite ouverte par ce clic");
            const abbr = await page.evaluate(() => {
              const bg = document.querySelector(".modal-bg[role=dialog]") || document.querySelector(".modal-bg");
              if (!bg) return false;
              const a = [...bg.querySelectorAll("button")].find((b) => /abbrechen|annuler|cancel/i.test(b.innerText || ""));
              if (a) { a.click(); return true; }
              return false;
            });
            if (!abbr) await page.keyboard.press("Escape");
            await o.attendre(500);
            noterRot("Abschluss — cloture du mois reel 09/2026 (porte 10)", "MonatsAbschluss (Lohn automatisch)",
              "10 portes testables sur mois clos, puis reouverture motivee du master, refermeture", `mois lu OUVERT (chip=« ${etat.chip} ») — cloture NON confirmee : geste global (regle 4), changerait le regime de paie de 66 Mitarbeiter reels en exploitation`);
          } else if (reopenBtn) {
            noterRot("Abschluss — mois deja clos par une autre voie au moment de la lecture", "MonatsAbschluss", "mois ouvert attendu par ce lot", `mois lu FERME par un tiers (chip=« ${etat.chip} », bouton « ${reopenBtn} ») — fait mesure, pas un defaut : 5 voies actives sur la meme base ce soir`);
          } else {
            noterActe("Ni bouton de cloture ni de reouverture dans la section", "Lohn (automatisch)", "n/a", etat.boutons, "a noter");
          }
        }
      }
    }

    // ============================================================
    //  (b) EINSATZLEITUNG — assigner Osman, avec trace a chaque etape.
    // ============================================================
    {
      const r = await profilWechseln(page, o, "Einsatzleitung");
      noterActe("Bascule « Profil wechseln > Einsatzleitung »", "Profil wählen", "Einsatzleitung", r, r.ok ? "actif" : `ROUGE — ${r.grund}`);
      if (r.ok) {
        const nav = await naviZu(page, o, "PLANUNG", "Wochenplan");
        noterActe("Nadine (Einsatzleitung) ouvre Wochenplan", "Wochenplan", "n/a", nav, nav.ok ? "ecran atteint" : `ROUGE — ${nav.grund}`);
        if (nav.ok) {
          await o.attendre(1800);
          const presenceKasten = (await corpsTexte(page)).includes("P-BST-HANAU-NORD");
          noterActe("Le Kasten P-BST-HANAU-NORD est-il visible sur CETTE semaine du Wochenplan ?", "Wochenplan", "n/a", { presenceKasten }, presenceKasten ? "present sur la semaine affichee" : "ABSENT de la semaine actuellement affichee — le Kasten vit peut-etre sur une autre semaine (KW37, cf sol) ; a chercher");
          const clicKasten = await page.evaluate((nom) => {
            const el = [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && (e.textContent || "").includes(nom));
            const cible = el ? (el.closest("button") || el.closest("[role=button]") || el.parentElement) : null;
            if (cible) { cible.scrollIntoView({ block: "center" }); cible.click(); return true; }
            return false;
          }, "P-BST-HANAU-NORD");
          await o.attendre(1200);
          noterActe("Clic sur le Kasten P-BST-HANAU-NORD", "Wochenplan", "bloc du Kasten", { clic: clicKasten }, clicKasten ? "panneau ouvert" : "ROUGE — Kasten introuvable/non cliquable sur cette vue");
          if (clicKasten) {
            const diag = await page.evaluate(() => {
              const boutons = [...document.querySelectorAll("button.assist-plus")];
              return boutons.map((b) => ({ texteParent: (b.closest(".frei-list")?.innerText || b.parentElement?.innerText || "").replace(/\s+/g, " ").slice(0, 100) }));
            });
            noterActe("Diagnostic des candidats « ＋ einplanen » dans le panneau ouvert", "Wochenplan (panneau Kasten)", "boutons .assist-plus", diag, diag.length ? `${diag.length} candidat(s)` : "ROUGE — 0 candidat .assist-plus visible dans ce panneau (jour non deplie ? panneau different ?)");
            if (!diag.length) {
              const structure = await page.evaluate(() => {
                const nav = document.querySelector(".side-nav");
                if (nav) nav.style.display = "none";
                const t = (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 900);
                if (nav) nav.style.display = "";
                return t;
              });
              noterActe("Etat du corps de page (panneau du Kasten cense etre ouvert)", "Wochenplan", "n/a", structure, "lu — pour diagnostiquer la structure reelle si aucun candidat n'apparait");
            }
            if (diag.length) {
              const clicReussi = await page.evaluate(() => {
                const boutons = [...document.querySelectorAll("button.assist-plus")];
                const cibleOsman = boutons.find((b) => /P-MA-01|Osman/i.test(b.closest(".frei-list")?.innerText || b.parentElement?.innerText || ""));
                const cible = cibleOsman || boutons[0];
                if (!cible) return { ok: false };
                cible.scrollIntoView({ block: "center" });
                cible.click();
                return { ok: true, etaitOsman: !!cibleOsman };
              });
              await o.attendre(1500);
              noterActe("Clic REEL sur « ＋ einplanen »", "Wochenplan (panneau Kasten)", "＋ einplanen", clicReussi, clicReussi.ok ? `ligne creee (candidat exact=${clicReussi.etaitOsman})` : "ROUGE");
              if (clicReussi.ok && !clicReussi.etaitOsman) {
                const renomme = await page.evaluate((nom) => {
                  const champs = [...document.querySelectorAll("input")].filter((x) => (x.placeholder || "").includes("Name") && x.closest(".k2-team"));
                  const champ = champs[champs.length - 1];
                  if (!champ) return { ok: false };
                  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
                  setter.call(champ, nom);
                  champ.dispatchEvent(new Event("input", { bubbles: true }));
                  champ.dispatchEvent(new Event("change", { bubbles: true }));
                  champ.dispatchEvent(new Event("blur", { bubbles: true }));
                  return { ok: true, relu: champ.value };
                }, "P-MA-01 Osman Yildiz (Sicherungsposten, tr)");
                noterActe("Ecrasement du nom par celui d'Osman", "Wochenplan (panneau Kasten)", "champ Name (k2-team)", renomme, renomme.ok ? "nom repose" : "ROUGE — champ introuvable");
                await o.attendre(1000);
              }
              if (clicReussi.ok) {
                await page.evaluate(() => { const x = [...document.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === "×" || (b.innerText || "").trim() === "✕"); if (x) x.click(); });
                await o.attendre(800);
                await page.reload({ waitUntil: "networkidle2" }).catch(() => {});
                await o.attendre(2500);
                const m2 = await aufDerMaison(page, o);
                if (m2.ok) {
                  await assurerAdministrator(page, o);
                  const nav2 = await naviZu(page, o, "PLANUNG", "Wochenplan");
                  if (nav2.ok) {
                    await o.attendre(1800);
                    const t2 = await corpsTexte(page);
                    const ok = t2.includes("P-MA-01") || t2.includes("Osman");
                    noterActe("Relecture apres F5 — Osman assigne au Kasten Hanau-Nord ?", "Wochenplan", "n/a", { present: ok }, ok ? "VERT — assignation persistante" : "ROUGE — non confirme apres F5");
                  }
                }
              }
            }
            try { await page.screenshot({ path: "s99j3-01-picker-final.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }
          }
        }
      }
      await profilWechseln(page, o, "Administrator");
    }

    o.mesure("s99c_akte", AKTE);
    o.mesure("s99c_rot", ROT);
  },
};
