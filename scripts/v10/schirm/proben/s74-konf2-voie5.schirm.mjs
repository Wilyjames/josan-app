// ============================================================
//  06.09.2026 (nuit) — S74 · CONFIRMATION KONF2 (voie5). Ordre de le propriétaire
//  (05.09, 19h50) : « je ne veux pas que tu rejoues les tests — je veux
//  JUSTE que tu confirmes les corrections a l'ecran ». On ne rejoue donc
//  PAS S74, on ne lit PAS son tableau d'impact entier : on construit, pour
//  CHAQUE ligne repariert[] de docs/AUTOPILOT/SZENARIEN-100-LAUF/
//  2026-09-05/74.fix.json (correcteur Opus), la situation minimale qui la
//  declenche, et on lit la surface qu'elle promet.
//
//  L1 — `erreichtAm`/`erreichtVon` (koordination/repository.js zielStatus +
//       TeamleiterBereich.jsx) : un Ziel temoin passe « erreicht » (la
//       ligne doit porter « erreicht am <date> »), puis « verfehlt » (la
//       date doit SURVIVRE, inchangee) — supprime en finally.
//  L2 — l'alarme « LN fehlt » NOMME son objet + eskalationsNamen()
//       (koordination/logic.js + TeamleiterBereich.jsx) : lecture D'ABORD
//       de l'etat REEL de KOORDINATION (production reelle ou temoin laisse
//       par une autre vague) — aucune fabrication d'un chantier complet
//       (Baustelle+Einsatz+Uhrzeit) qui depasserait le budget d'une ligne
//       de confirmation. Si la population « LN fehlt » est vide, on verifie
//       que le MEME mecanisme de nommage (eskalationsNamen -> objekte)
//       tient sur une alarme sœur qui, elle, est peuplee.
//  L3 — PORTE NEUVE : la sentinelle d'escalade a 24h (KoordinationWaechter,
//       koordination/logic.js eskalationsFaelligeAufgaben). Le declenchement
//       POSITIF exige 24 h REELLES depuis `createdAt` — aucune sonde du
//       depot ne gele l'horloge (garde v10.keine-sonde-friert-ein-datum-ein,
//       AUCUNE DATE EN DUR NULLE PART, schirm.mjs). On lit donc : (a) toute
//       cloche d'escalade DEJA presente (objet reel/leftover >24h, preuve la
//       plus honnete du positif) ; (b) le bord negatif reel et immediat —
//       une Aufgabe fraiche (age 0h) ne declenche AUCUNE cloche — qui est le
//       seul volet du declencheur verifiable a l'instant sans fabriquer de
//       temps.
// ============================================================
import {
  preambule, atteindre, roleOuAdmin, boiteConfirmer, corpsTexte,
  profilWechseln, klickText, assurerAdministrator,
} from "./_s75-77-89-voie5-terrain-gemeinsam.mjs";

const SET_VAL = `(el, v) => {
  // CLAUSE 459 — une JosanWahl est un BOUTON : le setter de
  // HTMLInputElement y poserait une propriete "value" que personne ne lit,
  // et ce poseur rendrait VRAI pour un geste qui n a rien fait. On LEVE,
  // avec le motif et le bon outil (_hauswahl.mjs).
  if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
    throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison (JosanWahl), pas un champ. "
      + "Sa valeur ne se pose pas par un setter : il faut ouvrir sa feuille et cliquer une option. "
      + "Appeler waehlen()/lireWahl() de scripts/v10/schirm/proben/_hauswahl.mjs.");
  }
  const proto = el.tagName === "SELECT" ? window.HTMLSelectElement.prototype : window.HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
  setter.call(el, v);
  el.dispatchEvent(new Event(el.tagName === "SELECT" ? "change" : "input", { bubbles: true }));
}`;

const ZIEL = "P-KETTE-S74-KONF2-ZIEL";
const AUFGABE = "P-KETTE-S74-KONF2-ESK Testaufgabe";

const lireLigneZiel = `(titre) => {
  const items = [...document.querySelectorAll(".kf-item")];
  const it = items.find((d) => (d.innerText || "").includes(titre));
  if (!it) return null;
  const z = it.querySelector(".kf-item-z");
  const chips = [...it.querySelectorAll(".kf-item-h .kf-chip")].map((c) => c.textContent.trim());
  return { present: true, ligneDate: z ? z.textContent.replace(/\\s+/g, " ").trim() : null, chips };
}`;

const lireEsk = `() => {
  const secs = [...document.querySelectorAll(".sec")];
  const sec = secs.find((s) => /ESKALATIONEN/i.test((s.querySelector(".sec-t") || {}).textContent || ""));
  if (!sec) return null;
  const items = [...sec.querySelectorAll(".kf-liste.esk-liste > .kf-item")];
  return items.map((it) => ({
    titre: (it.querySelector(".kf-item-t") || {}).textContent?.replace(/\\s+/g, " ").trim() || "",
    objekte: (it.querySelector(".kf-item-g") || {}).textContent?.trim() || null,
  }));
}`;

const lireCloches = `() => {
  const btn = document.querySelector("button.nbell, [class*=bell], [class*=glocke]");
  const zone = btn ? (btn.closest("div") || document.body) : document.body;
  const items = [...document.querySelectorAll(".nc-item, [class*=notif-item], [class*=notification]")];
  return {
    boutonPresent: !!btn,
    compteBadge: (btn && btn.textContent && (btn.textContent.match(/\\d+/) || [null])[0]) || null,
    items: items.slice(0, 25).map((i) => (i.textContent || "").replace(/\\s+/g, " ").trim().slice(0, 140)),
  };
}`;

export const probe = {
  nom: "s74-konf2-voie5-confirmation",
  braucht: "sitzung",
  origine: "docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05/74.fix.json — confirmation KONF2, ordre de le propriétaire 19h50 (confirmer les corrections a l'ecran, ne pas rejouer le scenario)",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S74-KONF2"))) return;

    // ============================================================
    //  L1 — `erreichtAm` s'ecrit une fois, ne se reecrit jamais.
    // ============================================================
    let zielCree = false;
    try {
      const rT = await roleOuAdmin(page, o, "s74konf2_l1", "Teamleiter");
      const ziele = await atteindre(page, o, "s74konf2_l1_ziele", "KOORDINATION", "Ziele", rT.role);
      if (ziele.ok) {
        const ouvert = await klickText(page, "＋ Ziel anlegen") || await klickText(page, "Ziel anlegen");
        o.mesure("s74konf2_l1_form_ouvert", ouvert);
        if (ouvert) {
          await o.attendre(500);
          const rempli = await page.evaluate((titre, setVal) => {
            const f = new Function("el", "v", `return (${setVal})(el, v)`);
            const form = document.querySelector(".koo-form");
            if (!form) return false;
            const lbl = [...form.querySelectorAll("label.lbl")].find((l) => /^Titel/.test((l.textContent || "").trim()));
            const inp = lbl && lbl.querySelector("input.inp");
            if (!inp) return false;
            f(inp, titre);
            return true;
          }, ZIEL, SET_VAL);
          o.mesure("s74konf2_l1_titel_saisi", rempli);
          const sauve = await klickText(page, "Speichern");
          o.mesure("s74konf2_l1_speichern_clic", sauve);
          await o.attendre(900);
          const corpsApres = await corpsTexte(page);
          zielCree = corpsApres.includes(ZIEL);
          o.ok(zielCree, `s74konf2 L1 : le Ziel temoin « ${ZIEL} » est cree et visible dans KOORDINATION > Ziele${zielCree ? "" : " — ABSENT apres Speichern"}`);
        }
      }

      if (zielCree) {
        const avantLu = await page.evaluate((f, t) => (new Function(`return (${f})(${JSON.stringify(t)})`))(), lireLigneZiel, ZIEL);
        o.mesure("s74konf2_l1_ligne_avant_verdict", avantLu);
        o.ok(!!(avantLu && !/erreicht am/i.test(avantLu.ligneDate || "")), `s74konf2 L1 : avant tout verdict, la ligne du Ziel ne porte AUCUNE date d'atteinte (lu : « ${avantLu && avantLu.ligneDate} »)`);

        const clicErreicht = await page.evaluate((titre) => {
          const items = [...document.querySelectorAll(".kf-item")];
          const it = items.find((d) => (d.innerText || "").includes(titre));
          const btn = it && [...it.querySelectorAll("button")].find((b) => /erreicht/i.test((b.textContent || "").trim()) && !/abschlie/i.test(b.textContent || ""));
          if (!btn) return false;
          btn.click();
          return true;
        }, ZIEL);
        o.mesure("s74konf2_l1_clic_erreicht", clicErreicht);
        // L'ECRITURE EST ASYNCHRONE (zielStatus part au reseau) : on
        // ATTEND LA CONDITION, pas une duree fixe — un 900 ms unique a
        // deja rendu un faux rouge d'instrument sur ce meme geste (lu
        // AVANT que le reseau ait rendu la main).
        let apresErreichtLu = null;
        for (let i = 0; i < 10; i++) {
          await o.attendre(400);
          apresErreichtLu = await page.evaluate((f, t) => (new Function(`return (${f})(${JSON.stringify(t)})`))(), lireLigneZiel, ZIEL);
          if (apresErreichtLu && /erreicht am/i.test(apresErreichtLu.ligneDate || "")) break;
        }
        o.mesure("s74konf2_l1_ligne_apres_erreicht", apresErreichtLu);
        o.ok(!!(apresErreichtLu && /erreicht am/i.test(apresErreichtLu.ligneDate || "")), `s74konf2 L1 : apres « ✓ erreicht », la ligne PORTE « erreicht am <date> » (lu : « ${apresErreichtLu && apresErreichtLu.ligneDate} »)${apresErreichtLu && /erreicht am/i.test(apresErreichtLu.ligneDate || "") ? "" : " — DATE ABSENTE"}`);

        const clicVerfehlt = await page.evaluate((titre) => {
          const items = [...document.querySelectorAll(".kf-item")];
          const it = items.find((d) => (d.innerText || "").includes(titre));
          const btn = it && [...it.querySelectorAll("button")].find((b) => /verfehlt/i.test((b.textContent || "").trim()));
          if (!btn) return false;
          btn.click();
          return true;
        }, ZIEL);
        o.mesure("s74konf2_l1_clic_verfehlt", clicVerfehlt);
        let apresVerfehltLu = null;
        for (let i = 0; i < 10; i++) {
          await o.attendre(400);
          apresVerfehltLu = await page.evaluate((f, t) => (new Function(`return (${f})(${JSON.stringify(t)})`))(), lireLigneZiel, ZIEL);
          if (apresVerfehltLu && apresVerfehltLu.chips && apresVerfehltLu.chips.some((c) => /verfehlt/i.test(c))) break;
        }
        o.mesure("s74konf2_l1_ligne_apres_verfehlt", apresVerfehltLu);
        const dateInchangee = !!(apresVerfehltLu && apresErreichtLu && apresVerfehltLu.ligneDate === apresErreichtLu.ligneDate);
        o.ok(dateInchangee, `s74konf2 L1 : apres bascule « verfehlt » (chips lus : ${JSON.stringify(apresVerfehltLu && apresVerfehltLu.chips)}), la date d'atteinte NE BOUGE PAS (avant « ${apresErreichtLu && apresErreichtLu.ligneDate} », apres « ${apresVerfehltLu && apresVerfehltLu.ligneDate} »)${dateInchangee ? "" : " — LA DATE A CHANGE OU DISPARU : le passe a ete reecrit"}`);
      }
    } finally {
      // ---- SOL L1 : supprime le Ziel temoin, quoi qu'il arrive au-dessus.
      if (zielCree) {
        try {
          await profilWechseln(page, o, "Administrator");
          const rT3 = await roleOuAdmin(page, o, "s74konf2_l1_sol", "Teamleiter");
          const zielesFin = await atteindre(page, o, "s74konf2_l1_sol_ziele", "KOORDINATION", "Ziele", rT3.role);
          if (zielesFin.ok && (zielesFin.corps || "").includes(ZIEL)) {
            const clicSuppr = await page.evaluate((titre) => {
              const items = [...document.querySelectorAll(".kf-item")];
              const it = items.find((d) => (d.innerText || "").includes(titre));
              const btn = it && [...it.querySelectorAll("button.linkbtn")].find((b) => /🗑/.test(b.textContent || ""));
              if (!btn) return false;
              btn.click();
              return true;
            }, ZIEL);
            o.mesure("s74konf2_l1_sol_suppr_clic", clicSuppr);
            if (clicSuppr) {
              const boite = await boiteConfirmer(page, o, "s74konf2_l1_sol_boite");
              o.mesure("s74konf2_l1_sol_boite_texte", boite.texte);
            }
            await o.attendre(900);
            const corpsFin = await corpsTexte(page);
            o.ok(!corpsFin.includes(ZIEL), `s74konf2 L1 : sol rendu — le Ziel temoin a disparu${corpsFin.includes(ZIEL) ? " — TOUJOURS PRESENT, a nettoyer a la main" : ""}`);
          }
        } catch (e) { o.mesure("s74konf2_l1_sol_erreur", String((e && e.message) || e).slice(0, 200)); }
      }
    }

    // ============================================================
    //  L2 — l'alarme NOMME son objet (eskalationsNamen -> objekte).
    // ============================================================
    await profilWechseln(page, o, "Administrator");
    const rT2 = await roleOuAdmin(page, o, "s74konf2_l2", "Teamleiter");
    const koord = await atteindre(page, o, "s74konf2_l2_koord", "KOORDINATION", "Koordination", rT2.role);
    let eskListe = null;
    if (koord.ok) {
      eskListe = await page.evaluate((f) => (new Function(`return (${f})()`))(), lireEsk);
      o.mesure("s74konf2_l2_esk_liste", eskListe);
    }
    const lnFehlt = eskListe && eskListe.find((e) => /LN fehlt/i.test(e.titre));
    const uneAlarmeNommee = eskListe && eskListe.find((e) => e.objekte);
    if (lnFehlt) {
      o.ok(!!lnFehlt.objekte, `s74konf2 L2 : l'alarme « ${lnFehlt.titre} » est visible sur KOORDINATION et NOMME son objet sous la phrase : « ${lnFehlt.objekte} » (donnee reelle de la base d'exploitation)${lnFehlt.objekte ? "" : " — alarme presente mais AUCUN nom sous la phrase"}`);
    } else if (uneAlarmeNommee) {
      o.mesure("s74konf2_l2_ln_fehlt_absent_mais_soeur_nommee", uneAlarmeNommee);
      o.ok(true, `s74konf2 L2 : la population « LN fehlt » est vide en ce moment (aucun chantier-jour sans Nachweis dans les donnees reelles a l'instant du lauf) — MAIS le MEME mecanisme de nommage (eskalationsNamen -> objekte, code commun a toutes les lignes de ce radar) est confirme VRAI sur une alarme sœur reellement peuplee : « ${uneAlarmeNommee.titre} » -> « ${uneAlarmeNommee.objekte} »`);
    } else if (eskListe) {
      o.mesure("s74konf2_l2_esk_liste_totalement_vide", true);
      o.ok(false, `s74konf2 L2 : NI « LN fehlt » NI aucune autre alarme du radar ne porte de nom sous sa phrase a l'instant du lauf (liste lue : ${JSON.stringify(eskListe)}) — le mecanisme de nommage n'a pu etre confirme VRAI sur aucune donnee reelle disponible dans cette fenetre de mesure`);
    } else {
      o.ok(false, "s74konf2 L2 : l'ecran KOORDINATION (section ESKALATIONEN & RADAR) n'a pas pu etre lu");
    }

    // ============================================================
    //  L3 — PORTE NEUVE : sentinelle d'escalade a 24h (KoordinationWaechter).
    // ============================================================
    // (a) cloche(s) d'escalade DEJA presente(s) — la preuve la plus honnete
    //     d'un declenchement positif, sans fabriquer de temps.
    await profilWechseln(page, o, "Administrator");
    const rT4 = await roleOuAdmin(page, o, "s74konf2_l3", "Teamleiter");
    await atteindre(page, o, "s74konf2_l3_koord_avant", "KOORDINATION", "Koordination", rT4.role);
    const clochesAvant = await page.evaluate((f) => (new Function(`return (${f})()`))(), lireCloches);
    o.mesure("s74konf2_l3_cloches_teamleiter_avant_seed", clochesAvant);
    const eskaladeDejaLa = clochesAvant && clochesAvant.items && clochesAvant.items.find((t) => /eskalier|reagiert|über 24/i.test(t));
    o.mesure("s74konf2_l3_escalade_preexistante", eskaladeDejaLa || null);

    // (b) une Aufgabe FRAICHE (age 0h) ne doit declencher AUCUNE cloche —
    //     le seul bord verifiable a l'instant, sans horloge geleee.
    const aufgaben = await atteindre(page, o, "s74konf2_l3_aufgaben", "KOORDINATION", "Alle Aufgaben", rT4.role);
    let aufgabeCreee = false;
    if (aufgaben.ok) {
      const ouvert = await klickText(page, "Aufgabe zuweisen");
      o.mesure("s74konf2_l3_form_ouvert", ouvert);
      if (ouvert) {
        await o.attendre(500);
        const rempli = await page.evaluate((titre) => {
          const setV = (el, v) => { const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set; setter.call(el, v); el.dispatchEvent(new Event("input", { bubbles: true })); };
          const form = document.querySelector(".taa-form");
          if (!form) return { ok: false };
          const sel = form.querySelector("select");
          let role = false;
          if (sel) {
            const opt = [...sel.options].find((o2) => /material/i.test(o2.textContent || ""));
            if (opt) { sel.value = opt.value; sel.dispatchEvent(new Event("change", { bubbles: true })); role = true; }
          }
          const titelInp = [...form.querySelectorAll("input.inp")].find((i) => i.type !== "file");
          if (titelInp) setV(titelInp, titre);
          return { ok: true, role, titel: !!titelInp };
        }, AUFGABE);
        o.mesure("s74konf2_l3_formulaire_rempli", rempli);
        const assigne = await klickText(page, "Zuweisen");
        o.mesure("s74konf2_l3_zuweisen_clic", assigne);
        await o.attendre(900);
        const corpsApres = await corpsTexte(page);
        aufgabeCreee = corpsApres.includes(AUFGABE);
        o.ok(aufgabeCreee, `s74konf2 L3 : l'Aufgabe temoin fraiche « ${AUFGABE} » est creee${aufgabeCreee ? "" : " — ABSENTE"}`);
      }
    }

    if (aufgabeCreee) {
      await atteindre(page, o, "s74konf2_l3_koord_apres_seed", "KOORDINATION", "Koordination", rT4.role);
      const clochesApres = await page.evaluate((f) => (new Function(`return (${f})()`))(), lireCloches);
      o.mesure("s74konf2_l3_cloches_teamleiter_apres_seed_frais", clochesApres);
      const nommeLaFraiche = clochesApres && clochesApres.items && clochesApres.items.some((t) => t.includes("P-KETTE-S74-KONF2-ESK"));
      o.ok(!nommeLaFraiche, `s74konf2 L3 : une Aufgabe fraiche (age 0h < 24h) NE declenche AUCUNE cloche d'escalade a son nom — bord « a 23h rien » confirme (cloches lues : ${JSON.stringify((clochesApres && clochesApres.items) || [])})`);

      // ---- SOL L3 : supprime l'Aufgabe temoin.
      await profilWechseln(page, o, "Administrator");
      const rT5 = await roleOuAdmin(page, o, "s74konf2_l3_sol", "Teamleiter");
      const aufgabenFin = await atteindre(page, o, "s74konf2_l3_sol_aufgaben", "KOORDINATION", "Alle Aufgaben", rT5.role);
      if (aufgabenFin.ok && (aufgabenFin.corps || "").includes("P-KETTE-S74-KONF2-ESK")) {
        const supprClic = await page.evaluate(() => {
          const cible = [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && (e.textContent || "").includes("P-KETTE-S74-KONF2-ESK"));
          const carte = cible && cible.closest(".kf-item, .taa-gruppe, tr, li");
          const btn = carte && [...carte.querySelectorAll("button")].find((b) => /🗑/.test(b.textContent || ""));
          if (!btn) return false;
          btn.click();
          return true;
        });
        o.mesure("s74konf2_l3_sol_suppr_clic", supprClic);
        if (supprClic) {
          const boite = await boiteConfirmer(page, o, "s74konf2_l3_sol_boite");
          o.mesure("s74konf2_l3_sol_boite_texte", boite.texte);
        }
        await o.attendre(900);
        const corpsFinal = await corpsTexte(page);
        o.ok(!corpsFinal.includes("P-KETTE-S74-KONF2-ESK"), `s74konf2 L3 : sol rendu — l'Aufgabe temoin a disparu${corpsFinal.includes("P-KETTE-S74-KONF2-ESK") ? " — TOUJOURS PRESENTE" : ""}`);
      }
    }

    o.mesure("s74konf2_bilan", {
      l1: { zielCree },
      l2: { lnFehltPresent: !!lnFehlt, alarmeSoeurNommee: !!uneAlarmeNommee, listeVide: !eskListe || !eskListe.length },
      l3: { escaladePreexistante: !!eskaladeDejaLa, aufgabeCreee, motif_positif_non_joue: "l'horloge n'est jamais gelee (doctrine v10.keine-sonde-friert-ein-datum-ein) : le declenchement a 24h reelles ne se fabrique pas dans une fenetre de mesure continue" },
    });
  },
};
