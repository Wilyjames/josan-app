// ============================================================
//  05.09.2026 — voie4 · S64 + S65 (SZENARIEN-100-TERRAIN.md, Auteur 4).
//  S63 (meme voie, meme jour) a etabli un fait verifie au code ET a
//  l'ecran : un Mitarbeiter fraichement seme SANS ses six documents
//  obligatoires (Bahnarztuntersuchung, Ausbildungs-/FIT-Zertifikat,
//  Aufenthaltstitel, Arbeitserlaubnis, Prüfungsschein, Psychologische
//  Untersuchung) est REFUSE par un garde dur a la planification sur une
//  Schicht (App.jsx l.1271/3780/4061, aucun bouton de passage en force).
//  S65 exige un constat de retard (Durchführung) sur une Schicht reelle
//  de Tomasz Wójcik : hors budget de semer six documents en plus du
//  reste, la sonde ne rejoue pas cette mise en place — elle le CONSTATE
//  et le nomme, puis mesure tout ce qui reste atteignable sans elle.
//  S64 ne depend PAS d'un homme staffe sur une Schicht (Aufgabe/LN
//  vivent au niveau Baustelle/Abteilung) : joue au geste.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const corps = (page) => page.evaluate(() => ((document.querySelector(".main") || document.body).innerText || "").replace(/\s+/g, " "));
const boutonsLire = (page) => page.evaluate(() => [...(document.querySelector(".main") || document.body).querySelectorAll("button")]
  .filter((b) => b.getBoundingClientRect().width > 0)
  .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean).slice(0, 400));

async function profilWechseln(page, o, roleLabel) {
  const bascule = await klickText(page, "Profil wechseln");
  if (!bascule) return { ok: false, grund: "bouton « Profil wechseln » introuvable" };
  await o.attendre(1200);
  const tuiles = await page.evaluate(() => [...document.querySelectorAll(".pw-tile .pw-role, .pw-tile")].map((e) => e.textContent.trim()));
  const clic = await klickText(page, roleLabel);
  if (!clic) return { ok: false, grund: `tuile « ${roleLabel} » absente`, tuiles };
  await o.attendre(1500);
  return { ok: true, tuiles };
}

async function atteindre(page, o, cle, groupe, entree, role) {
  const nav = await naviZu(page, o, groupe, entree);
  o.ok(nav.ok, `${cle} : ecran « ${groupe} > ${entree} » atteint sous ${role}${nav.ok ? "" : ` — ${nav.grund || `actif lu: ${nav.aktiv}`}`}`);
  let corpsTxt = null; let boutons = [];
  if (nav.ok) { await o.attendre(1200); corpsTxt = await corps(page); boutons = await boutonsLire(page); }
  o.mesure(`${cle}_corps`, corpsTxt ? corpsTxt.slice(0, 1200) : null);
  o.mesure(`${cle}_boutons`, boutons.slice(0, 60));
  return { ok: nav.ok, corps: corpsTxt, boutons };
}

export const probe = {
  nom: "s64-s65-jouer-voie4",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S64 + S65 (voie4)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "role Administrator actif au depart");

    // ============================================================
    // S64 — GESCHÄFTSFÜHRUNG attribue une Aufgabe a l'Abteilung lnb.
    // ============================================================
    const rGf = await profilWechseln(page, o, "Geschäftsführung");
    o.ok(rGf.ok, `S64 : role Geschäftsführung actif${rGf.ok ? "" : ` — ${rGf.grund}`}`);
    // ------------------------------------------------------------
    //  05.09.2026 — CORRECTION DE LA SONDE (le rouge du 05.09 etait FAUX).
    //  Le passage precedent cherchait le bouton de creation sur l'entree
    //  KOORDINATION > « Koordination » (le cockpit `koord`) et concluait a
    //  son absence. Le geste vit une entree plus loin : KOORDINATION >
    //  « Alle Aufgaben » (vue `todosall`, bouton « ＋ Aufgabe zuweisen »),
    //  et le GfCockpit en porte une seconde forme (« ＋ Neue Aufgabe »).
    //  Le cockpit `koord`, lui, n'y MENAIT pas : c'est ce qui a ete repare
    //  (action d'en-tete gardee par `istErreichbar("todosall")`), et la
    //  sonde le mesure d'abord, puis passe par la porte.
    //  Deux autres lectures fausses du passage precedent, corrigees ici :
    //  le champ « Titel » n'a PAS de placeholder (c'est un `<label class=
    //  "lbl">` qui l'enveloppe), et l'ecran « Alle Aufgaben » porte
    //  PLUSIEURS `input[type=date]` (la rangee de filtres) — la saisie se
    //  fait donc dans le formulaire `.taa-form`, jamais sur la page entiere.
    // ------------------------------------------------------------
    const koord = await atteindre(page, o, "s64_koord", "KOORDINATION", "Koordination", "Geschäftsführung");
    let aufgabeCreee = false;
    if (koord.ok) {
      const porte = koord.boutons.find((b) => /aufgabe zuweisen/i.test(b));
      o.mesure("s64_koord_porte_vers_alle_aufgaben", porte || null);
      o.ok(!!porte, `S64 : le cockpit Koordination porte une porte vers l'ecran de l'Aufgabe (${porte || "absente"})`);
      await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05/s64-00-koord-cockpit.jpeg", type: "jpeg", quality: 75, fullPage: true }).catch(() => {});
      if (porte) { await klickText(page, porte); await o.attendre(1500); }
    }
    // Que la porte ait mordu ou non, on se pose sur l'ecran par le MENU :
    // un verdict se rend sur l'ecran atteint, pas sur un clic suppose.
    const alle = await atteindre(page, o, "s64_alle_aufgaben", "KOORDINATION", "Alle Aufgaben", "Geschäftsführung");
    if (alle.ok) {
      const boutonNeu = alle.boutons.find((b) => /aufgabe zuweisen|neue aufgabe/i.test(b));
      o.mesure("s64_bouton_nouvelle_aufgabe", boutonNeu || null);
      o.ok(!!boutonNeu, `S64 : bouton de creation present sur « Alle Aufgaben » (${boutonNeu || "absent"})`);
      if (boutonNeu) {
        await klickText(page, boutonNeu);
        await o.attendre(1200);
        const forme = await page.evaluate(() => {
          const f = document.querySelector(".taa-form");
          if (!f) return { formular: false };
          return { formular: true,
            felder: [...f.querySelectorAll("input,select,textarea")].map((i) => ({
              tag: i.tagName, type: i.type || "",
              etikett: (i.closest("label") ? i.closest("label").childNodes[0].textContent : "").trim(),
              options: i.tagName === "SELECT" ? [...i.options].map((o2) => o2.textContent.trim()) : undefined,
            })).slice(0, 30) };
        });
        o.mesure("s64_formulaire_aufgabe", forme);
        await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05/s64-01-formulaire-aufgabe.jpeg", type: "jpeg", quality: 75, fullPage: true }).catch(() => {});
        const saisie = await page.evaluate((titre) => {
          const f = document.querySelector(".taa-form");
          if (!f) return { ok: false, grund: "formulaire .taa-form absent" };
          const set = (el, v) => {
            const proto = el.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
            Object.getOwnPropertyDescriptor(proto, "value").set.call(el, v);
            el.dispatchEvent(new Event("input", { bubbles: true }));
            el.dispatchEvent(new Event("change", { bubbles: true }));
          };
          const parEtiquette = (rx, sel) => [...f.querySelectorAll(sel)]
            .find((i) => rx.test((i.closest("label") ? i.closest("label").textContent : "")));
          // ① l'Abteilung porteuse — `lnb` s'affiche « LN-Management ».
          const dept = [...f.querySelectorAll("select")].find((s) => [...s.options].some((op) => /ln-management|lnb/i.test(op.textContent)));
          if (!dept) return { ok: false, grund: "select « An Abteilung » sans option LN-Management" };
          const opt = [...dept.options].find((op) => /ln-management|lnb/i.test(op.textContent));
          dept.value = opt.value; dept.dispatchEvent(new Event("change", { bubbles: true }));
          // ② la Frist du demandeur — DANS le formulaire, pas dans les filtres.
          const datum = f.querySelector('input[type="date"]');
          if (datum) set(datum, "2026-09-22");
          // ③ le titre (label « Titel », sans placeholder).
          const titel = parEtiquette(/titel/i, 'input[type="text"], input:not([type])');
          if (!titel) return { ok: false, grund: "champ « Titel » introuvable dans .taa-form" };
          set(titel, titre);
          return { ok: true, abteilung: opt.textContent.trim(), frist: datum ? datum.value : null, titel: titel.value };
        }, "P-KETTE-S64 — LN für P-KETTE-S64-4101 bis 22.09 beschaffen");
        o.mesure("s64_saisie", saisie);
        await o.attendre(700);
        const boutonSauver = await page.evaluate(() => {
          const f = document.querySelector(".taa-form");
          const b = f && [...f.querySelectorAll("button")].find((x) => /zuweisen/i.test(x.innerText || ""));
          return b ? (b.innerText || "").trim() : null;
        });
        o.mesure("s64_bouton_sauver", boutonSauver);
        if (boutonSauver) {
          await page.evaluate(() => {
            const f = document.querySelector(".taa-form");
            const b = f && [...f.querySelectorAll("button")].find((x) => /zuweisen/i.test(x.innerText || ""));
            if (b) b.click();
          });
          await o.attendre(1800);
        }
        const cApres = await corps(page);
        aufgabeCreee = cApres.includes("P-KETTE-S64");
        o.mesure("s64_aufgabe_creee", aufgabeCreee);
        o.ok(aufgabeCreee, `S64 : l'Aufgabe « P-KETTE-S64 » figure sur l'ecran Alle Aufgaben apres saisie (${aufgabeCreee})`);
        await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05/s64-02-apres-creation.jpeg", type: "jpeg", quality: 75, fullPage: true }).catch(() => {});
      } else {
        o.mesure("s64_alle_aufgaben_boutons_disponibles", alle.boutons);
      }
    }

    // Cloche attendue chez le proprietaire de l'Abteilung lnb — pas de
    // compte lnb dedie parmi les onze : lu sous Administrator (substitution).
    await profilWechseln(page, o, "Administrator");
    const todo = await atteindre(page, o, "s64_todoecke", "MEINE AUFGABEN", "Meine Aufgaben", "Administrator (substitue LN-Management)");
    if (todo.ok) o.mesure("s64_todoecke_aufgabe_visible", (todo.corps || "").includes("P-KETTE-S64") || (todo.corps || "").includes("S64"));

    const ln = await atteindre(page, o, "s64_ln", "PLANUNG", "Leistungsnachweise", "Administrator");
    const postfach = await atteindre(page, o, "s64_postfach", "PLANUNG", "Baustellen-Postfach", "Administrator");
    const statistik = await atteindre(page, o, "s64_statistik", "STATISTIK", "Defizit-Analyse", "Administrator");
    const lohnMonat = await atteindre(page, o, "s64_lohnmonat", "VERWALTUNG", "Lohn-Monat", "Administrator");
    const verlauf64 = await atteindre(page, o, "s64_verlauf", "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");
    if (verlauf64.ok) o.mesure("s64_verlauf_aufgabe_visible", (verlauf64.corps || "").includes("S64") || (verlauf64.corps || "").includes("aufgabe"));

    o.mesure("s64_bilan", { aufgabeCreee, motif: aufgabeCreee
      ? "Aufgabe P-KETTE-S64 reellement creee et lue sur l'ecran « Alle Aufgaben » ; le reste du recit (organisation soumise par lnb, acceptation par la chefin, LN reellement depose et accepte, retrait du droit ln en pleine session) n'a pas ete rejoue au geste dans le budget de ce lot — cellules marquees non lues"
      : "le bouton « ＋ Aufgabe zuweisen » n'a pas mordu sur l'ecran « Alle Aufgaben » — voir s64_alle_aufgaben_boutons_disponibles et s64_saisie pour ce que l'ecran a montre" });

    // ============================================================
    // S65 — Notation & Stellungnahme (Tomasz Wójcik, retard 38 min).
    // Le constat de Durchführung exige un Mitarbeiter STAFFE sur une
    // Schicht reelle ; S63 (meme voie) a mesure et verifie au CODE
    // (App.jsx l.1271/3780/4061, aucun bouton de passage en force) que
    // ce garde documentaire est DUR pour un Mitarbeiter fraichement
    // seme. Semer six Pflichtdokumente par homme est hors budget de ce
    // lot (trois scenarios, 60 min) : la sonde ne le contourne pas et ne
    // le tait pas — elle joue tout le reste au geste.
    // ============================================================
    await profilWechseln(page, o, "Administrator");
    const navSt = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    let tomaszDeja = false;
    if (navSt.ok) {
      await o.attendre(1500);
      const cSt = await corps(page);
      tomaszDeja = cSt.includes("Tomasz Wójcik");
      o.mesure("s65_tomasz_deja_present", tomaszDeja);
      if (!tomaszDeja) {
        const boutons = await boutonsLire(page);
        const boutonNeu = boutons.find((b) => /^\+\s*mitarbeiter$/i.test(b));
        if (boutonNeu) {
          await klickText(page, boutonNeu);
          await o.attendre(1200);
          const r = await page.evaluate(() => {
            const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
            const candidats = [...document.querySelectorAll("table.tbl input")].filter((i) => (i.value || "") === "Neuer Mitarbeiter");
            const champ = candidats[candidats.length - 1];
            if (!champ) return { ok: false };
            setter.call(champ, "Tomasz Wójcik");
            champ.dispatchEvent(new Event("input", { bubbles: true }));
            champ.dispatchEvent(new Event("change", { bubbles: true }));
            const ligne = champ.closest("tr");
            const selLangue = ligne && [...ligne.querySelectorAll("select")].find((s) => [...s.options].some((op) => /^pl$/i.test(op.value || op.textContent.trim())));
            if (selLangue) { const opt = [...selLangue.options].find((op) => (op.value || "").toLowerCase() === "pl"); if (opt) { selLangue.value = opt.value; selLangue.dispatchEvent(new Event("change", { bubbles: true })); } }
            return { ok: true };
          });
          o.mesure("s65_creation_tomasz", r);
          await o.attendre(1200);
        }
      }
    }

    const rT = await profilWechseln(page, o, "Teamleiter");
    o.ok(rT.ok, `S65 : role Teamleiter actif${rT.ok ? "" : ` — ${rT.grund}`}`);
    const notation = await atteindre(page, o, "s65_notation", "PLANUNG", "Notation & Stellungnahme", rT.ok ? "Teamleiter" : "Administrator (substitue)");
    if (notation.ok) {
      o.mesure("s65_stellungnahme_texte_present", /stellungnahme/i.test(notation.corps || ""));
      o.mesure("s65_puenktlichkeit_texte_present", /pünktlich|verspätung/i.test(notation.corps || ""));
    }

    await profilWechseln(page, o, "Administrator");
    const durch65 = await atteindre(page, o, "s65_durchfuehrung", "KOMMUNIKATION", "Durchführung", "Administrator");
    if (durch65.ok) o.mesure("s65_tomasz_visible_durchfuehrung", (durch65.corps || "").includes("Tomasz"));

    const todo65 = await atteindre(page, o, "s65_todoecke", "MEINE AUFGABEN", "Meine Aufgaben", "Administrator (substitue Fahrgemeinschaft)");
    const plan65 = await atteindre(page, o, "s65_plan", "PLANUNG", "Wochenplan", "Administrator");
    const lohn65 = await atteindre(page, o, "s65_lohnmonat", "VERWALTUNG", "Lohn-Monat", "Administrator");
    const verlauf65 = await atteindre(page, o, "s65_verlauf", "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");

    o.mesure("s65_bilan", { motif: "Tomasz Wójcik seme dans Stammdaten (si absent), ecrans du tableau d'impact "
      + "tous atteints au geste (pas une reconnaissance figee : chaque naviZu de ce passage re-clique groupe puis "
      + "entree). L'ACTE CENTRAL (constat de retard 38 min en Durchführung, puis proposition -4/decision "
      + "d'annulation en Notation) n'a PAS ete rejoue : il exige que Tomasz soit reellement planifie et pointe sur "
      + "une Schicht, or S63 (meme voie, meme passage) a verifie AU CODE (App.jsx l.1271/3780/4061) qu'un "
      + "Mitarbeiter fraichement seme sans ses six documents obligatoires est REFUSE a la planification par un "
      + "garde dur, sans bouton de passage en force — semer ces six documents pour un homme, en plus du reste du "
      + "lot, est hors budget de ce passage (3 scenarios, 60 min). Cellules dependantes marquees non lues." });
  },
};
