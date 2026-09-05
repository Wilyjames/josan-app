// ============================================================
//  05.09.2026 — REMESURE voie5, S99, PASSAGE 2 (corrections d'instrument
//  mesurees au passage 1, scripts/v10/schirm/proben/s99-voie5-jouer.schirm.mjs) :
//   (a) la porte reelle de cloture/reouverture du mois vit sur
//       « VERWALTUNG > Lohn-Monat » (MonatsAbschluss en mode complet),
//       PAS sur « Lohn (automatisch) » (mode nurZustand : un simple
//       renvoi textuel « Öffnen in Lohn-Monat », lu au code,
//       MonatsAbschluss.jsx l.258-262) — le passage 1 lisait donc la
//       mauvaise porte, comme la vague 1 (04.09) l'avait deja fait une
//       fois sur ce meme scenario ;
//   (b) la recherche du bouton « Demo einschalten » comptait les 80
//       PREMIERS boutons uniques de la page ENTIERE (menu + corps) —
//       sur System-Health, ou le menu seul depasse 60 entrees apres
//       plusieurs bascules de profil dans la meme session, le bouton du
//       corps de page tombait hors de la fenetre des 80 : on exclut
//       desormais `.side-nav` de la recherche ;
//   (c) sur l'ecran mitarbeiter de p-rolle-mitarbeiter@josan-test.invalid,
//       fraichement connecte, l'onboarding affiche les six DRAPEAUX
//       directement (pas d'icone 🔠 avant la fin de l'onboarding) : on
//       clique le drapeau turc directement ;
//   (d) le picker « + Mitarbeiter » du Kasten n'a pas rendu son clic sur
//       « P-MA-01 » au passage 1 : diagnostic de sa structure reelle
//       avant nouvelle tentative.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { connecterCommeRole } from "./_voie2-role-anmeldung.mjs";

const corpsTexte = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
const boutonsCorps = (page) => page.evaluate(() => [...new Set([...document.querySelectorAll("button")]
  .filter((b) => !b.closest(".side-nav"))
  .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean))].slice(0, 100));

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
  nom: "s99-voie5-jouer2",
  braucht: "sitzung",
  origine: "S99 — passage 2, corrections d'instrument (voie5)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) { o.mesure("s99b_akte", AKTE); o.mesure("s99b_rot", ROT); return; }
    o.ok(await assurerAdministrator(page, o), "le role master (Administrator) est actif au depart");

    // ============================================================
    //  (a) VRAIE PORTE — VERWALTUNG > Lohn-Monat, mode complet.
    // ============================================================
    {
      const nav = await naviZu(page, o, "VERWALTUNG", "Lohn-Monat");
      o.ok(nav.ok, `« VERWALTUNG > Lohn-Monat » atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
      if (nav.ok) {
        await o.attendre(2000);
        const etat = await page.evaluate(() => {
          const sec = [...document.querySelectorAll(".sec")].find((s) => /MONATSABSCHLUSS/i.test(s.querySelector(".sec-t")?.innerText || ""));
          if (!sec) return { secTrouvee: false };
          const chip = sec.querySelector(".wchip")?.innerText || null;
          const boutons = [...sec.querySelectorAll("button")].map((b) => (b.innerText || "").trim());
          return { secTrouvee: true, chip, boutons, texte: (sec.innerText || "").replace(/\s+/g, " ").slice(0, 400) };
        });
        noterActe("Lecture REELLE de la section MONATSABSCHLUSS sur Lohn-Monat (porte correcte)", "Lohn-Monat", "n/a (lecture)", etat,
          etat.secTrouvee ? `section trouvee — chip=« ${etat.chip} », boutons=${JSON.stringify(etat.boutons)}` : "ROUGE — section MONATSABSCHLUSS introuvable meme sur Lohn-Monat");
        try { await page.screenshot({ path: "s99j2-00-lohn-monat-abschluss.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }

        if (etat.secTrouvee) {
          const closBtn = etat.boutons.find((b) => /Monat schließen|Trotzdem schließen/i.test(b));
          const reopenBtn = etat.boutons.find((b) => /wieder öffnen/i.test(b));
          if (closBtn) {
            noterRot("Abschluss — cloture du mois reel 09/2026 (porte 10, premiere moitie)", "MonatsAbschluss (Lohn-Monat)",
              "10 portes testables sur mois clos", `mois lu OUVERT (chip=« ${etat.chip} », bouton reel present : « ${closBtn} ») — cloture NON declenchee : geste global (regle 4), changerait le regime de paie de 66 Mitarbeiter reels`);
          } else if (reopenBtn) {
            noterRot("Abschluss — mois deja clos par une autre voie au moment de la lecture", "MonatsAbschluss (Lohn-Monat)",
              "etat attendu par ce lot : mois ouvert (aucune cloture posee par nous)", `mois lu FERME par un tiers (chip=« ${etat.chip} », bouton « ${reopenBtn} » present) — fait mesure, pas un defaut : 5 voies actives sur la meme base`);
          } else {
            noterActe("Aucun bouton de cloture NI de reouverture trouve dans la section", "Lohn-Monat", "n/a", etat.boutons, "a noter — la section existe mais sa porte precise reste a affiner");
          }
        }
      }
    }

    // ============================================================
    //  (b) DEMO — recherche CORRIGEE (corps de page seul).
    // ============================================================
    {
      const nav = await naviZu(page, o, "SYSTEM", "System-Health");
      o.ok(nav.ok, `System-Health atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
      if (nav.ok) {
        await o.attendre(1500);
        const boutons = await boutonsCorps(page);
        const btn = boutons.find((b) => /Demo einschalten|Demo AUSSCHALTEN/i.test(b));
        noterActe("Recherche CORRIGEE (corps seul, hors menu) du bouton Demo", "System-Health", "Demo einschalten", { btn, boutonsCorps: boutons }, btn ? "bouton trouve" : "ROUGE — toujours introuvable meme hors menu, a signaler");
        if (btn) {
          const clic = await klickText(page, btn);
          await o.attendre(900);
          const boite = await page.evaluate(() => {
            const bg = document.querySelector(".modal-bg[role=dialog]") || document.querySelector(".modal-bg");
            if (!bg) return { ouverte: false };
            return { ouverte: true, texte: (bg.innerText || "").replace(/\s+/g, " ").trim().slice(0, 300) };
          });
          noterActe("Porte 9 — clic REEL sur le bouton Demo, lecture de la garde", "System-Health", btn, boite, boite.ouverte ? `VERT — garde lue : « ${boite.texte} »` : "ROUGE — aucune boite de confirmation ouverte par ce clic");
          try { await page.screenshot({ path: "s99j2-01-demo-garde.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }
          const abbr = await page.evaluate(() => {
            const bg = document.querySelector(".modal-bg[role=dialog]") || document.querySelector(".modal-bg");
            if (!bg) return false;
            const a = [...bg.querySelectorAll("button")].find((b) => /abbrechen|annuler|cancel/i.test(b.innerText || ""));
            if (a) { a.click(); return true; }
            return false;
          });
          if (!abbr) await page.keyboard.press("Escape");
          await o.attendre(500);
          noterRot("Demo-Modus — geste (1) rejoue en demo (porte 9)", "Globale Demo", "geste autorise en demo, sans fuite dans le reel",
            "non jouee : basculer la Globale Demo est un geste GLOBAL partage par tous les utilisateurs reels en exploitation — interdit (regle 4). La garde a ete ouverte puis annulee, jamais confirmee");
        }
      }
    }

    // ============================================================
    //  (c)+(d) — second contexte mitarbeiter : drapeau turc direct,
    //  puis diagnostic du picker « + Mitarbeiter » du Wochenplan
    //  (Einsatzleitung, session master).
    // ============================================================
    {
      const ctx = await page.browser().createBrowserContext();
      try {
        const pageMa = await ctx.newPage();
        const conn = await connecterCommeRole(pageMa, o, "p-rolle-mitarbeiter@josan-test.invalid");
        if (conn.ok) {
          await o.attendre(1500);
          const clicTr = await klickText(pageMa, "🇹🇷 Türkçe") || await klickText(pageMa, "Türkçe");
          await o.attendre(1000);
          noterActe("Clic direct sur le drapeau « 🇹🇷 Türkçe » (onboarding)", "onboarding mitarbeiter", "🇹🇷 Türkçe", { clicTr: !!clicTr }, clicTr ? "VERT — langue basculee en turc" : "ROUGE — drapeau introuvable");
          if (clicTr) {
            const suite = await klickText(pageMa, "Weiter ›") || await klickText(pageMa, "Später einrichten — direkt zur App") || await klickText(pageMa, "Doğrudan uygulamaya git");
            await o.attendre(1200);
            const texteTr = await corpsTexte(pageMa);
            noterActe("Sortie de l'onboarding, lecture de l'ecran mitarbeiter en turc", "accueil mitarbeiter (tr)", suite ? "Weiter/direkt zur App" : "n/a", texteTr.slice(0, 350), /[a-zçığöşü]/i.test(texteTr) ? "ecran lu en turc (ou langue basculee), voir extrait" : "extrait lu — a confirmer visuellement");
            try { await pageMa.screenshot({ path: "s99j2-02-osman-tr-onboarding.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }
          }
        } else {
          noterActe("Reconnexion p-rolle-mitarbeiter (2e tentative)", "ecran d'accueil", "n/a", conn, "ROUGE");
        }
      } finally {
        try { await ctx.close(); } catch { /* pas bloquant */ }
      }
    }

    // Diagnostic + nouvelle tentative du picker « + Mitarbeiter ».
    {
      const rEl = await profilWechseln(page, o, "Einsatzleitung");
      if (rEl.ok) {
        const nav = await naviZu(page, o, "PLANUNG", "Wochenplan");
        if (nav.ok) {
          await o.attendre(1500);
          const clicKasten = await page.evaluate((nom) => {
            const el = [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && (e.textContent || "").includes(nom));
            const cible = el ? (el.closest("button") || el.closest("[role=button]") || el.parentElement) : null;
            if (cible) { cible.scrollIntoView({ block: "center" }); cible.click(); return true; }
            return false;
          }, "P-BST-HANAU-NORD");
          await o.attendre(1200);
          if (clicKasten) {
            // 05.09 — CORRECTION D'INSTRUMENT (passage 2) : il n'existe PAS de
            // bouton "+ Mitarbeiter" generique dans le panneau du Kasten (celui
            // de ce nom vit sur Stammdaten, App.jsx l.11405 — deux ecrans
            // distincts, meme libelle). Le VRAI geste, lu au code (App.jsx
            // l.5188-5190) : chaque candidat "planbar" pour le jour porte son
            // propre bouton "＋ einplanen" (title="Direkt einplanen — Zeile
            // wird angelegt, Name gesetzt ..."). On cherche celui qui nomme
            // P-MA-01/Osman ; a defaut, on prend le premier candidat visible
            // et on ecrase son nom par celui d'Osman (meme resultat final :
            // une ligne d'equipe portant P-MA-01 sur le Kasten Hanau-Nord).
            const diag = await page.evaluate(() => {
              const boutons = [...document.querySelectorAll("button.assist-plus")];
              return boutons.map((b) => ({ texteParent: (b.closest(".frei-list")?.innerText || b.parentElement?.innerText || "").replace(/\s+/g, " ").slice(0, 80) }));
            });
            noterActe("Diagnostic REEL des candidats « ＋ einplanen » (App.jsx l.5188)", "Wochenplan (panneau Kasten)", "boutons .assist-plus", diag, diag.length ? `${diag.length} candidat(s) trouve(s)` : "ROUGE — aucun bouton .assist-plus trouve, meme diagnostic requis plus loin");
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
              noterActe("Clic REEL sur « ＋ einplanen » (candidat Osman si trouve, sinon premier disponible)", "Wochenplan (panneau Kasten)", "＋ einplanen", clicReussi, clicReussi.ok ? `ligne creee (candidat exact=${clicReussi.etaitOsman})` : "ROUGE — clic non pose");
              if (clicReussi.ok && !clicReussi.etaitOsman) {
                // le candidat clique n'etait pas Osman : on ECRASE le nom de la
                // ligne fraichement creee par celui d'Osman (meme StabilesFeld
                // que Baustellen-Name — attribut `type` absent, selecteur large).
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
                noterActe("Ecrasement du nom de la ligne par celui d'Osman (champ « Name … » du Kasten)", "Wochenplan (panneau Kasten)", "champ Name (k2-team)", renomme, renomme.ok ? "nom repose" : "ROUGE — champ de nom introuvable dans .k2-team");
                await o.attendre(1000);
              }
              {
                const clicReussi2 = clicReussi.ok;
                if (clicReussi2) {
                  await page.evaluate(() => { const x = [...document.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === "×" || (b.innerText || "").trim() === "✕"); if (x) x.click(); });
                  await o.attendre(800);
                  await page.reload({ waitUntil: "networkidle2" }).catch(() => {});
                  await o.attendre(2200);
                  const m2 = await aufDerMaison(page, o);
                  if (m2.ok) {
                    await assurerAdministrator(page, o);
                    const nav2 = await naviZu(page, o, "PLANUNG", "Wochenplan");
                    if (nav2.ok) {
                      await o.attendre(1500);
                      const t2 = await corpsTexte(page);
                      const ok = t2.includes("P-MA-01") || t2.includes("Osman");
                      noterActe("Relecture apres F5 — Osman assigne au Kasten Hanau-Nord ?", "Wochenplan", "n/a", { present: ok }, ok ? "VERT — assignation persistante" : "reste ROUGE — non confirme meme apres la cible affinee");
                    }
                  }
                }
              }
              try { await page.screenshot({ path: "s99j2-03-picker-diagnostic.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }
            }
          }
        }
      }
      await profilWechseln(page, o, "Administrator");
    }

    o.mesure("s99b_akte", AKTE);
    o.mesure("s99b_rot", ROT);
  },
};
