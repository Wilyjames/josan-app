// ============================================================
//  05.09.2026 — VOIE 2 · S99 « Der geschlossene Monat, überall zugleich »
//  PASSAGE DE CONFIRMATION (troisieme mesure du meme scenario, voie5 avait
//  deja joue 3 passages ; ceci est le passage de CONFIRMATION apres
//  99.fix.json, correcteur Opus, meme jour). On ne rejoue pas tout : on
//  cible precisement les QUATRE reparations du correcteur, dans la mesure
//  ou l'ecran les rend atteignables SANS toucher au mois REEL 2026-09
//  (regle (4) — geste global interdit) :
//
//   (repare 3) « le refus etait en allemand a un profil turc » — les
//     phrases passent desormais par tt(). VERIFIABLE SANS geste global :
//     on se connecte comme Osman (p-rolle-mitarbeiter, coffre role), on
//     bascule Türkçe, on tente un geste de confirmation et on LIT le texte
//     rendu, mot pour mot. Deux phrases prouvees VERTES au banc portent une
//     traduction turque REELLE (src/i18n.auto.js, verifie avant ce passage) :
//       · « diese Schicht gehört einer anderen Person — sie kann nicht für
//         sie bestätigt werden » -> tr existe
//       · « Die Schicht ist vorbei — nachträglich bestätigt nur die
//         Einsatzleitung. » -> tr existe
//     UNE phrase citee par le meme fix N'A PAS ENCORE sa traduction turque
//     au dictionnaire (« nichts zu bestätigen » — i18n_manquant, 99.fix.json) :
//     si c'est CELLE-LA que l'ecran rend, l'allemand est ATTENDU et connu,
//     pas un rouge nouveau — on le distingue explicitement.
//
//   (repare 1+2, LN neuZuordnen/boxNeuZuordnen) et (repare 4, Kraftstoff
//     rueckzahlungErledigen) exigent tous deux un mois DEJA CLOS pour
//     produire un refus visible. Le seul mois clos de la maison est
//     2026-09 lui-meme sur cette base d'exploitation (aucun autre mois n'a
//     jamais ete ferme ici) — les READ-ONLY de la porte n'ont donc rien a
//     montrer sans le geste global. Cellules marquees « non jouee : geste
//     global » (regle (4)), pas SANS_MESURE.
//
//   Porte 8 (DATEV) est re-verifiee rapidement (VERTE 3x deja) pour
//   confirmer qu'elle tient toujours apres les quatre reparations du
//   meme fichier de module (kraftstoff/repository.js a change).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { connecterCommeRole } from "./_voie2-role-anmeldung.mjs";

const corpsTexte = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

async function profilWechseln(page, o, libelle) {
  const clicBascule = await klickText(page, "Profil wechseln");
  if (!clicBascule) return { ok: false, grund: "bouton « Profil wechseln » introuvable" };
  await o.attendre(1000);
  const clicRole = await klickText(page, libelle);
  if (!clicRole) return { ok: false, grund: `role « ${libelle} » introuvable` };
  await o.attendre(1500);
  return { ok: true };
}

const AKTE = [];
const ROT = [];
const noterActe = (acte, bildschirm, knopf, gelesen, verdikt) => {
  AKTE.push({ akt: acte, bildschirm, knopf, gelesen: typeof gelesen === "string" ? gelesen : JSON.stringify(gelesen).slice(0, 1500), verdikt });
};
const noterRot = (was, wo, erwartet, gelesen, ecran_manquant = false) => {
  ROT.push({ was, wo, erwartet, gelesen: typeof gelesen === "string" ? gelesen : JSON.stringify(gelesen).slice(0, 1500), ecran_manquant });
};

export const probe = {
  nom: "s99-confirm-voie2",
  braucht: "sitzung",
  origine: "S99 — passage de confirmation (99.fix.json, correcteur Opus, 05.09.2026), voie2",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) { o.mesure("s99c_akte", AKTE); o.mesure("s99c_rot", ROT); return; }
    o.ok(await assurerAdministrator(page, o), "le role master (Administrator) est actif au depart");

    // ============================================================
    //  (0) LECTURE SEULE — l'etat du mois 09/2026, sans le basculer.
    // ============================================================
    {
      const nav = await naviZu(page, o, "VERWALTUNG", "Lohn (automatisch)");
      if (nav.ok) {
        await o.attendre(2000);
        const etat = await page.evaluate(() => {
          const sec = [...document.querySelectorAll(".sec")].find((s) => /MONATSABSCHLUSS/i.test(s.querySelector(".sec-t")?.innerText || ""));
          if (!sec) return { trouve: false };
          return { trouve: true, chip: sec.querySelector(".wchip")?.innerText || null, texte: (sec.innerText || "").replace(/\s+/g, " ").slice(0, 300) };
        });
        noterActe("Lecture (sans bascule) de l'etat MONATSABSCHLUSS", "Lohn (automatisch)", "n/a (lecture)", etat,
          etat.trouve ? `porte lue, chip=« ${etat.chip} » — aucun geste de cloture tente (regle 4)` : "ROUGE — section introuvable");
      }

      // Porte 8 (DATEV) — recheck rapide, role Lohnbuchhaltung.
      const roleLnb = await profilWechseln(page, o, "Lohnbuchhaltung");
      if (roleLnb.ok) {
        const nav2 = await naviZu(page, o, "VERWALTUNG", "Lohn (automatisch)");
        if (nav2.ok) {
          await o.attendre(2000);
          const clicDatev = await klickText(page, "DATEV");
          await o.attendre(1500);
          const toast = await page.evaluate(() => {
            const t = document.querySelector(".toast, [class*=toast]");
            return t ? t.innerText.trim() : (document.body.innerText.match(/DATEV[- ]Export erstellt/) || [null])[0];
          });
          try { await page.screenshot({ path: "s99c-01-datev.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }
          noterActe("Porte 8 — recheck DATEV (role Lohnbuchhaltung)", "Lohn (automatisch)", "DATEV", { clic: clicDatev, toast },
            (toast && /DATEV.*Export erstellt/i.test(toast)) ? "VERT — export toujours reussi apres les 4 reparations" : "ROUGE — le toast attendu n'apparait plus, a verifier");
        }
      }
      await profilWechseln(page, o, "Administrator");
    }

    // ============================================================
    //  (1) LN — lecture SEULE du bouton « Neu zuordnen » (porte 2),
    //      structure inchangee, aucun geste (exige un LN reel + mois clos).
    // ============================================================
    {
      const roleLnb2 = await profilWechseln(page, o, "LN-Management");
      if (roleLnb2.ok) {
        const nav = await naviZu(page, o, "PLANUNG", "Leistungsnachweise");
        if (nav.ok) {
          await o.attendre(1800);
          const boutons = await page.evaluate(() => [...document.querySelectorAll("button")].map((b) => (b.innerText || "").trim()).filter(Boolean).slice(0, 60));
          const aNeuZuordnen = boutons.some((b) => /Neu zuordnen/i.test(b));
          noterActe("Lecture structure LnManagementView (porte 2, sans geste)", "Leistungsnachweise", "n/a (lecture)",
            { boutons_vus_extrait: boutons.filter((b) => /zuordn|LN|Nachweis/i.test(b)).slice(0, 15) },
            "structure lue — geste de re-zuordnement sur mois clos non joue : exige P-LN-HANAU-37 (hors budget) ET le mois reel clos (geste global, regle 4)");
        }
      }
      await profilWechseln(page, o, "Administrator");
    }
    noterRot("LN neuZuordnen/boxNeuZuordnen — verrou de mois (source ET cible) repare au 05.09", "LnManagementView, managementRepository.js",
      "refus motive nommant le mois quand source OU cible est close", "non jouee : geste global (mois reel 2026-09 clos) requis, jamais declenche", false);
    noterRot("Kraftstoff rueckzahlungErledigen — verrou de mois repare au 05.09", "kraftstoff/repository.js, LohnabzuegeTab",
      "refus motive nommant le mois sur solde d'une Rueckzahlung en mois clos", "non jouee : geste global (mois reel 2026-09 clos) requis, jamais declenche", false);

    // ============================================================
    //  (2) LE REFUS EN TURC — deuxieme contexte, p-rolle-mitarbeiter,
    //      bascule Türkçe, tentative de confirmation, lecture mot pour mot.
    // ============================================================
    const ctx = await page.browser().createBrowserContext();
    try {
      const pageMa = await ctx.newPage();
      const conn = await connecterCommeRole(pageMa, o, "p-rolle-mitarbeiter@josan-test.invalid");
      noterActe("Connexion REELLE, second contexte, p-rolle-mitarbeiter@josan-test.invalid", "ecran d'accueil", "formulaire de connexion", conn, conn.ok ? "session vivante" : `ROUGE — ${conn.grund}`);
      if (conn.ok) {
        await pageMa.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
        await new Promise((r) => setTimeout(r, 1200));
        const clicTr = await klickText(pageMa, "Türkçe");
        noterActe("Bascule de langue vers le turc", "onboarding mitarbeiter", "🇹🇷 Türkçe", { clique: clicTr }, clicTr ? "langue basculee" : "ROUGE — option Türkçe introuvable");
        await new Promise((r) => setTimeout(r, 1500));
        try { await pageMa.screenshot({ path: "s99c-02-osman-turc-avant.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }

        const avant = (await pageMa.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "))).slice(0, 600);
        const clicBest = await klickText(pageMa, "Ganze Woche bestätigen") || await klickText(pageMa, "Bestätigen") || await klickText(pageMa, "Onayla") || await klickText(pageMa, "Tümünü onayla");
        await new Promise((r) => setTimeout(r, 1800));
        const apres = (await pageMa.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "))).slice(0, 900);
        try { await pageMa.screenshot({ path: "s99c-03-osman-turc-apres.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }

        const portePhraseTraduite = /başka bir kişiye ait|Vardiya bitti|Vardiya sona erdi/i.test(apres);
        const porteAllemandeConnue = /nichts zu bestätigen/i.test(apres);
        const porteAllemandeInattendue = /gehört einer anderen Person|Die Schicht ist vorbei/i.test(apres) && !portePhraseTraduite;

        noterActe("Tentative de confirmation (Osman, turc) et lecture MOT POUR MOT du resultat", "ecran mitarbeiter (tr)", clicBest ? "Bestätigen/Onayla" : "n/a",
          { clic: !!clicBest, texte_avant_extrait: avant, texte_apres_extrait: apres },
          clicBest
            ? (portePhraseTraduite
              ? "VERT — un refus attendu est apparu EN TURC (fix confirme a l'ecran)"
              : porteAllemandeInattendue
                ? "ROUGE — un refus traduit (fix.json) apparait encore EN ALLEMAND"
                : porteAllemandeConnue
                  ? "ATTENDU (pas un rouge nouveau) — « nichts zu bestätigen » apparait en allemand ; cette phrase precise N'A PAS de traduction turque au dictionnaire, connu et note par le correcteur (i18n_manquant)"
                  : "aucune des phrases attendues n'a ete lue — voir texte_apres_extrait pour ce que l'ecran a reellement montre")
            : "aucun bouton de confirmation trouve sur cet ecran a ce moment (etat du plan de ce compte, pas necessairement un defaut)");
      }
    } finally {
      try { await ctx.close(); } catch { /* pas bloquant */ }
    }

    o.mesure("s99c_akte", AKTE);
    o.mesure("s99c_rot", ROT);
    o.ok(true, "passage de confirmation S99 termine");
  },
};
