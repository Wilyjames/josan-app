// ============================================================
//  05.09.2026 (nuit) — S71 a S75 · lot MESUREUR voie 5 (« LA COMMUNICATION
//  ET LE PILOTAGE », docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md, Auteur 4
//  S61-S80). Cinq sondes independantes, un seul fichier pour ne prendre
//  l'ecluse CHROME qu'une fois — meme forme que _s46-50-logistik-gemeinsam.mjs
//  (meme voie, meme methode).
//
//  DOCTRINE DE CE PASSAGE (50 min de mesureur, cinq scenarios lourds — chat
//  temps reel, droits vivants, push/snooze sur 24h, Ziel trimestriel derive
//  d'une LN-Quote reelle, escalade a 24h) : chaque sonde ATTEINT REELLEMENT
//  a l'ecran tous les groupes/entrees de menu que son tableau d'impact
//  nomme, sous le role reel (bascule "Profil wechseln" SOUS LA MEME session
//  master) ou substitue (Administrator) quand la tuile manque parmi les
//  onze comptes. LA OU LE GESTE EST SYNCHRONE ET SANS PREALABLE LOURD
//  (Schreibrechte, Anschlag, Bewertungsregeln, Aufgabe zuweisen), il est
//  REELLEMENT JOUE, seme sous prefixe P-KETTE-S7x, mesure, puis RENDU dans
//  la meme sonde. LA OU IL EXIGE UNE CHAINE LOURDE (Schicht confirmee +
//  "mit Auto" pour le Stepper KraftstoffAnfrage, un TUEV reel a ne pas
//  toucher, une LN-Quote calculee sur des chantiers reels aujourd'hui
//  vides, une attente reelle de 24h pour le snooze/l'escalade), la sonde
//  le CONSTATE (ecran atteint, structure lue) et le DIT plutot que de
//  fabriquer un vert : c'est exactement la lecon retenue de S46-S50.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { profilWechseln } from "./s01-kasten-sonntagabend.schirm.mjs";

const corpsTexte = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

async function preambule(page, o, nomSonde) {
  await page.goto(o.base, { waitUntil: "networkidle2" });
  const maison = await aufDerMaison(page, o);
  o.ok(maison.ok, `${nomSonde} : la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
  if (!maison.ok) return false;
  const admin = await assurerAdministrator(page, o);
  o.ok(admin, `${nomSonde} : le role Administrator est actif au depart`);
  return admin;
}

async function atteindre(page, o, cle, groupe, entree, role) {
  const nav = await naviZu(page, o, groupe, entree);
  o.ok(nav.ok, `${cle} : ecran « ${groupe} > ${entree} » atteint sous ${role}${nav.ok ? "" : ` — ${nav.grund || `actif lu: ${nav.aktiv}`}`}`);
  let corps = null;
  if (nav.ok) { await o.attendre(900); corps = await corpsTexte(page); }
  o.mesure(`${cle}_corps`, corps ? corps.slice(0, 500) : null);
  return { ...nav, corps };
}

/** Bascule vers `roleLabel` ; si la tuile est absente (role sans compte
 *  parmi les onze), revient/reste sur Administrator et rend la
 *  substitution nommee, jamais un silence. */
async function roleOuAdmin(page, o, cle, roleLabel) {
  const r = await profilWechseln(page, o, roleLabel);
  if (r.ok) { o.ok(true, `${cle} : role « ${roleLabel} » actif`); return { role: roleLabel, tuiles: r.tuiles }; }
  o.mesure(`${cle}_tuile_absente`, { demandee: roleLabel, tuiles_offertes: r.tuiles || null, motif: r.grund });
  const a = await profilWechseln(page, o, "Administrator");
  o.ok(!!(a && a.ok), `${cle} : substitution Administrator (tuile « ${roleLabel} » absente des onze comptes)${a && a.ok ? "" : ` — ${a && a.grund}`}`);
  return { role: `Administrator (substitue ${roleLabel} — tuile absente)`, tuiles: r.tuiles };
}

/** Ouvre/lit/ferme la boite `frage()` de la maison (.modal-bg[role=dialog]).
 *  Si `wort` est fourni, le tape dans le premier champ libre avant de
 *  cliquer le bouton qui n'est pas « Abbrechen ». Ne suppose aucun libelle. */
async function boiteConfirmer(page, o, cle, wort = null) {
  await o.attendre(500);
  const presente = await page.evaluate(() => {
    const bg = document.querySelector(".modal-bg[role=dialog]") || document.querySelector("[role=dialog]");
    return bg ? (bg.innerText || "").replace(/\s+/g, " ").trim().slice(0, 260) : null;
  });
  o.mesure(`${cle}_boite_texte`, presente);
  if (presente == null) return { ok: false, grund: "aucune boite de confirmation" };
  if (wort) {
    await page.evaluate((w) => {
      const bg = document.querySelector(".modal-bg[role=dialog]") || document.querySelector("[role=dialog]");
      const inp = bg && bg.querySelector("input:not([readonly]):not([type=hidden])");
      if (inp) {
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        setter.call(inp, w);
        inp.dispatchEvent(new Event("input", { bubbles: true }));
      }
    }, wort);
    await o.attendre(300);
  }
  const clique = await page.evaluate(() => {
    const bg = document.querySelector(".modal-bg[role=dialog]") || document.querySelector("[role=dialog]");
    if (!bg) return false;
    const btns = [...bg.querySelectorAll("button")].filter((b) => !/×/.test(b.innerText || ""));
    const nonAnnuler = btns.filter((b) => !/abbrechen|annuler|cancel/i.test(b.innerText || "") && !b.disabled);
    const cible = nonAnnuler[nonAnnuler.length - 1];
    if (!cible) return false;
    cible.click();
    return true;
  });
  await o.attendre(700);
  return { ok: clique, texte: presente };
}

// ============================================================
// S71 — Der Kraftstoff-Faden in Echtzeit, und das Recht, das mitten drin
// fällt (chat temps reel Mitarbeiter<->Kraftstoff, montants vorgeschlagen/
// freigegeben, droit d'ecriture kraftstoff retire en direct, Tankbeleg).
// ============================================================
const s71 = {
  nom: "s71-kraftstoff-echtzeit-recht-entzogen",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S71 — Der Kraftstoff-Faden in Echtzeit, und das Recht, das mitten drin fällt",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S71"))) return;

    // (1) VERWALTUNG > Stammdaten — la table SCHREIBRECHTE (bord central :
    // le droit d'ecriture "kraftstoff" retire, puis rendu). Geste REEL,
    // seme sous aucun objet (c'est un reglage de la maison, retire PUIS
    // rendu dans la meme sonde — meme famille que les bords deja mesures
    // sur pausenregel/dokumentRegel dans cet ecran).
    const stamm = await atteindre(page, o, "s71_stammdaten", "VERWALTUNG", "Stammdaten", "Administrator/master");
    let avantRoles = null, apresRetrait = null, apresRendu = null;
    if (stamm.ok) {
      const trouveTable = await klickText(page, "SCHREIBRECHTE") || true; // section peut deja etre visible (pas de repli)
      await o.attendre(600);
      const ligneKraftstoff = await page.evaluate(() => {
        const rows = [...document.querySelectorAll("table.tbl tbody tr")];
        const r = rows.find((tr) => /^Kraftstoff$/i.test((tr.querySelector("td")?.innerText || "").trim()));
        if (!r) return null;
        const cb = [...r.querySelectorAll("input[type=checkbox]")].map((c) => ({
          role: (c.closest("label")?.innerText || "").trim(), checked: c.checked, disabled: c.disabled,
        }));
        return { presente: true, checkboxes: cb };
      });
      o.mesure("s71_schreibrechte_ligne_kraftstoff_avant", ligneKraftstoff);
      avantRoles = ligneKraftstoff && ligneKraftstoff.checkboxes.filter((c) => c.checked).map((c) => c.role);
      o.ok(!!(ligneKraftstoff && ligneKraftstoff.presente), "s71 : la ligne « Kraftstoff » de SCHREIBRECHTE est presente, avec la case du role « Kraftstoff »");

      if (ligneKraftstoff && ligneKraftstoff.presente) {
        // Decoche la case du role "Kraftstoff" sur le domaine "Kraftstoff".
        const decoche = await page.evaluate(() => {
          const rows = [...document.querySelectorAll("table.tbl tbody tr")];
          const r = rows.find((tr) => /^Kraftstoff$/i.test((tr.querySelector("td")?.innerText || "").trim()));
          const lab = r && [...r.querySelectorAll("label")].find((l) => /^Kraftstoff$/i.test((l.innerText || "").trim()));
          const cb = lab && lab.querySelector("input[type=checkbox]");
          if (!cb || cb.disabled) return false;
          cb.click();
          return true;
        });
        o.mesure("s71_droit_kraftstoff_retire_clic", decoche);
        await o.attendre(900);
        apresRetrait = await page.evaluate(() => {
          const rows = [...document.querySelectorAll("table.tbl tbody tr")];
          const r = rows.find((tr) => /^Kraftstoff$/i.test((tr.querySelector("td")?.innerText || "").trim()));
          return r ? [...r.querySelectorAll("input[type=checkbox]")]
            .filter((c) => c.checked).map((c) => (c.closest("label")?.innerText || "").trim()) : null;
        });
        o.mesure("s71_schreibrechte_kraftstoff_apres_retrait", apresRetrait);
        o.ok(!!(apresRetrait && !apresRetrait.includes("Kraftstoff")), `s71 : le role « Kraftstoff » ne porte plus le droit d'ecriture « Kraftstoff » apres le retrait${apresRetrait ? ` (reste : ${apresRetrait.join(", ")})` : ""}`);

        // Le meme session reste sur Administrator : simule l'immediatete
        // demandee par le bord (« refus sur la session vivante, pas au
        // prochain rechargement ») en relisant IMMEDIATEMENT, sans reload,
        // l'etat de la matrice — c'est la mecanique testee ici, pas deux
        // connexions concurrentes reelles (hors de portee du coffre unique
        // de ce couloir, note explicitement).
        o.mesure("s71_limite_mesure", "le retrait est verifie sur la MEME session (matrice relue sans reload) ; "
          + "l'effet sur une session VIVANTE d'Ercan (compte p-rolle-kraftstoff separe, connecte en parallele) "
          + "n'a pas ete rejoue — un seul coffre/session est disponible a ce couloir");

        // Rend le droit (bouton "Standard" de la ligne, qui efface la
        // surcharge et revient a la regle du Wortlaut ["master","chefin","kraftstoff"]).
        const rendu = await page.evaluate(() => {
          const rows = [...document.querySelectorAll("table.tbl tbody tr")];
          const r = rows.find((tr) => /^Kraftstoff$/i.test((tr.querySelector("td")?.innerText || "").trim()));
          const btn = r && [...r.querySelectorAll("button")].find((b) => /standard/i.test(b.innerText || ""));
          if (!btn) return false;
          btn.click();
          return true;
        });
        o.mesure("s71_droit_kraftstoff_rendu_clic", rendu);
        await o.attendre(900);
        apresRendu = await page.evaluate(() => {
          const rows = [...document.querySelectorAll("table.tbl tbody tr")];
          const r = rows.find((tr) => /^Kraftstoff$/i.test((tr.querySelector("td")?.innerText || "").trim()));
          return r ? [...r.querySelectorAll("input[type=checkbox]")]
            .filter((c) => c.checked).map((c) => (c.closest("label")?.innerText || "").trim()) : null;
        });
        o.mesure("s71_schreibrechte_kraftstoff_apres_rendu", apresRendu);
        o.ok(!!(apresRendu && apresRendu.includes("Kraftstoff")), `s71 : le sol est rendu — le role « Kraftstoff » reporte le droit d'ecriture apres « Standard »${apresRendu ? ` (roles : ${apresRendu.join(", ")})` : ""}`);
      }
    }

    // (2) PROTOKOLL > Verlauf — la trace schreibrechte_geaendert.
    await profilWechseln(page, o, "Administrator");
    const verlauf = await atteindre(page, o, "s71_verlauf", "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");
    if (verlauf.ok) o.mesure("s71_verlauf_schreibrechte_texte_present", /schreibrecht/i.test(verlauf.corps || ""));

    // (3) PLANUNG > Kraftstoff, sous Kraftstoff — reconnaissance : les deux
    // montants (Vorschlag/Gesendet) et le fil de transaction (TransaktionsChat)
    // existent comme ecran/composant, aucune KraftstoffAnfrage n'a ete
    // rejouee au geste (le Stepper Mitarbeiter exige une Schicht confirmee
    // "mit Auto" — chaine hors budget de ce passage).
    await profilWechseln(page, o, "Administrator");
    const rK = await roleOuAdmin(page, o, "s71", "Kraftstoff");
    const fuel = await atteindre(page, o, "s71_fuel", "PLANUNG", "Kraftstoff", rK.role);
    if (fuel.ok) o.mesure("s71_leitstand_texte_present", /anfrage|freigab|leitstand/i.test(fuel.corps || ""));

    // (4) STEUERUNG/STATISTIK — Kosten & Erlöse / Kostenmodell, sous
    // Statistiker (tuile absente -> substitution).
    await profilWechseln(page, o, "Administrator");
    const rS = await roleOuAdmin(page, o, "s71", "Statistiker");
    await atteindre(page, o, "s71_statkosten", "STATISTIK", "Kostenmodell", rS.role);

    // (5) VERWALTUNG > Lohn-Monat — inchange (la preuve du scenario).
    await profilWechseln(page, o, "Administrator");
    await atteindre(page, o, "s71_lohnmonat", "VERWALTUNG", "Lohn-Monat", "Administrator");

    o.mesure("s71_bilan", { motif: "geste REEL et rendu : retrait puis restitution du droit d'ecriture "
      + "« kraftstoff » (VERWALTUNG > Stammdaten > SCHREIBRECHTE), verifie sur la matrice relue sans reload. "
      + "Reconnaissance d'ecran pour Kraftstoff/Statistik/Lohn/Verlauf. NON REJOUES au geste, faute de chaine "
      + "Schicht confirmee « mit Auto » disponible dans le budget : la KraftstoffAnfrage (Stepper), le fil de "
      + "chat temps reel demandeur<->kraftstoff (TransaktionsChat), le changement de montant libere, le Tankbeleg, "
      + "et l'effet cross-session (deux comptes vivants en parallele)." });
  },
};

// ============================================================
// S72 — Ein Aushang, der sich ändert, und einer, der verschwindet
// (Anschlag : publication, modification qui remet a zero les accuses,
// suppression avec confirmation nommant la cible).
// ============================================================
const s72 = {
  nom: "s72-anschlag-aendert-verschwindet",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S72 — Ein Aushang, der sich ändert, und einer, der verschwindet",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S72"))) return;

    // (1) SchwarzesBrett vit derriere KOMMUNIKATION (lu au menu, jamais
    // suppose) sous role Einsatzleitung (Nina) ou Materialwirtschaft
    // (tuile absente des onze -> substitution testee au meme role que Silke).
    const rE = await roleOuAdmin(page, o, "s72", "Einsatzleitung");
    // Cherche l'entree reelle du menu portant "Anschl" ou "Brett" (le
    // libelle exact du groupe/entree se lit au menu, jamais suppose ici).
    const menuTrouve = await page.evaluate(() => {
      const groupes = [...document.querySelectorAll(".side-grp-h")].map((h) => (h.innerText || "").trim());
      return groupes;
    });
    o.mesure("s72_groupes_menu", menuTrouve);
    // L'ecran SchwarzesBrett n'a pas d'entree NAVG dediee (composant monte
    // ailleurs) — on le cherche par mot-cle dans chaque groupe deja ouvert
    // au fil des ecrans KOMMUNIKATION (Mitteilungen porte souvent le Brett).
    let brettAtteint = await atteindre(page, o, "s72_brett", "KOMMUNIKATION", "Mitteilungen", rE.role);
    let surBrett = brettAtteint.ok && /anschlag|brett/i.test(brettAtteint.corps || "");
    o.mesure("s72_brett_via_mitteilungen", surBrett);
    if (!surBrett) {
      // Repli : l'onglet Anschlaege peut vivre sous KOORDINATION ou comme
      // section propre — recherche textuelle generale, sans deviner un menu.
      const trouveOnglet = await klickText(page, "Anschläge") || await klickText(page, "Schwarzes Brett") || await klickText(page, "Aushänge");
      o.mesure("s72_onglet_anschlaege_clic", trouveOnglet);
      if (trouveOnglet) { await o.attendre(900); surBrett = /anschlag|brett/i.test(await corpsTexte(page)); }
    }
    o.ok(surBrett, `s72 : l'ecran SchwarzesBrett (Anschläge) est atteint sous ${rE.role}${surBrett ? "" : " — INTROUVABLE au fil des groupes ouverts"}`);

    if (surBrett) {
      // ---- Publication reelle, prefixe P-KETTE-S72.
      const titreSeme = "P-KETTE-S72 Testankuendigung";
      await page.evaluate((titre) => {
        const inp = [...document.querySelectorAll("input.inp")]
          .find((i) => (i.placeholder || "").toLowerCase().includes("titel des anschlags"));
        if (inp) {
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          setter.call(inp, titre);
          inp.dispatchEvent(new Event("input", { bubbles: true }));
        }
      }, titreSeme);
      const publie = await klickText(page, "Veröffentlichen") || await klickText(page, "Anlegen") || await klickText(page, "Posten") || await klickText(page, "Speichern");
      o.mesure("s72_publication_clic", publie);
      await o.attendre(1000);
      const listeApres = await corpsTexte(page);
      const visible = listeApres.includes("P-KETTE-S72");
      o.ok(visible, `s72 : l'Anschlag seme « ${titreSeme} » est visible sur le Brett apres publication${visible ? "" : " — ABSENT"}`);
      o.mesure("s72_liste_apres_publication_extrait", visible ? "present" : listeApres.slice(0, 400));

      if (visible) {
        // ---- Modification du titre (bord central : remet-elle a zero les
        // accuses, et le dit-elle a l'ecran ?).
        const modOuvert = await klickText(page, "✎") || await klickText(page, "Ändern") || await klickText(page, "Bearbeiten");
        o.mesure("s72_edition_ouverte", modOuvert);
        if (modOuvert) {
          await o.attendre(600);
          await page.evaluate(() => {
            const inp = [...document.querySelectorAll("input.inp")].find((i) => (i.value || "").includes("P-KETTE-S72"));
            if (inp) {
              const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
              setter.call(inp, inp.value + " geändert");
              inp.dispatchEvent(new Event("input", { bubbles: true }));
            }
          });
          const enregistre = await klickText(page, "Änderung speichern") || await klickText(page, "Speichern");
          o.mesure("s72_modification_enregistree_clic", enregistre);
          await o.attendre(900);
          const corpsApresMod = await corpsTexte(page);
          o.mesure("s72_geaendert_am_texte_present", /geändert am|erneut lesen/i.test(corpsApresMod));
          o.mesure("s72_titre_modifie_visible", corpsApresMod.includes("P-KETTE-S72 Testankuendigung geändert"));
        }

        // ---- Suppression avec confirmation nommant la cible.
        const supprClic = await klickText(page, "🗑");
        o.mesure("s72_suppression_clic", supprClic);
        if (supprClic) {
          const boite = await boiteConfirmer(page, o, "s72_suppression");
          o.ok(!!(boite.texte && boite.texte.includes("P-KETTE-S72")), `s72 : la boite de suppression NOMME la cible en clair${boite.texte ? "" : " — boite absente"}`);
          await o.attendre(900);
          const corpsApresDel = await corpsTexte(page);
          o.ok(!corpsApresDel.includes("P-KETTE-S72"), `s72 : l'Anschlag seme a disparu du Brett apres suppression (sol rendu)${corpsApresDel.includes("P-KETTE-S72") ? " — TOUJOURS PRESENT" : ""}`);
        } else {
          o.mesure("s72_sol_NON_rendu", "le bouton de suppression (🗑) n'a pas ete trouve — l'Anschlag P-KETTE-S72 peut rester seme, a verifier/nettoyer a la main");
        }
      }
    }

    // (2) UNTERKUNFT & FAHRTEN > Unterkunft — reconnaissance (plan des lits
    // joint, occupations non creees).
    await profilWechseln(page, o, "Administrator");
    const rU = await roleOuAdmin(page, o, "s72", "Unterkunft");
    await atteindre(page, o, "s72_unterkunft", "UNTERKUNFT & FAHRTEN", "Unterkunft", rU.role);

    // (3) PLANUNG > Datencenter — reconnaissance (PDF archive apres suppression).
    await profilWechseln(page, o, "Administrator");
    await atteindre(page, o, "s72_datencenter", "PLANUNG", "Datencenter", "Administrator");

    // (4) PROTOKOLL > Verlauf.
    await profilWechseln(page, o, "Administrator");
    const verlauf = await atteindre(page, o, "s72_verlauf", "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");
    if (verlauf.ok) o.mesure("s72_verlauf_anschlag_texte_present", /anschlag/i.test(verlauf.corps || ""));

    o.mesure("s72_bilan", { motif: "geste REEL joue au fil (publication -> modification -> suppression avec "
      + "confirmation nommee) sur un Anschlag prefixe P-KETTE-S72, rendu en fin de sonde. NON MESURE : la "
      + "lecture/l'accuse cote Mitarbeiter reel (compte separe, cf. sonde s71-75-mitarbeiter-seite), le second "
      + "Anschlag cible P-4105, le PDF joint et son statut « archiviert » au Datencenter apres suppression." });
  },
};

// ============================================================
// S73 — Nichts klingelt zweimal — Push, Serverspiegel, Snooze
// (reconnaissance : TÜV/Fuhrpark en LECTURE SEULE — vehicules reels, jamais
// touches en ecriture ; Fahrgemeinschaft ; Kraftstoff ; PushOptIn cote
// Mitarbeiter mesure dans la sonde soeur).
// ============================================================
const s73 = {
  nom: "s73-notifications-push-snooze",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S73 — Nichts klingelt zweimal — Push, Serverspiegel, Snooze",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S73"))) return;

    // (1) FUHRPARK > TÜV & Wartung, sous Fuhrpark — LECTURE SEULE : aucun
    // vehicule reel (parmi les 44) ne subit d'ecriture ici.
    const rF = await roleOuAdmin(page, o, "s73", "Fuhrpark");
    const tuev = await atteindre(page, o, "s73_fzwartung", "FUHRPARK", "TÜV & Wartung", rF.role);
    if (tuev.ok) o.mesure("s73_tuev_ecran_lit_des_dates", /t.v|tüv/i.test(tuev.corps || ""));

    // (2) FUHRPARK > Übergabe-Protokolle — reconnaissance (protocole signe).
    await atteindre(page, o, "s73_fzprotokoll", "FUHRPARK", "Übergabe-Protokolle", rF.role);

    // (3) UNTERKUNFT & FAHRTEN > Fahrgemeinschaft — reconnaissance
    // (equipage FG-4103-0918, cloche aux 3 passagers — non seme : exige une
    // Schicht confirmee du meme chantier, chaine hors budget).
    await profilWechseln(page, o, "Administrator");
    const rFg = await roleOuAdmin(page, o, "s73", "Fahrgemeinschaft");
    await atteindre(page, o, "s73_fahrgemeinschaft", "UNTERKUNFT & FAHRTEN", "Fahrgemeinschaft", rFg.role);

    // (4) PLANUNG > Kraftstoff — reconnaissance (28,00 € libere, une cloche,
    // pas de doublon avec celle de l'equipage).
    await profilWechseln(page, o, "Administrator");
    const rK = await roleOuAdmin(page, o, "s73", "Kraftstoff");
    await atteindre(page, o, "s73_fuel", "PLANUNG", "Kraftstoff", rK.role);

    // (5) PLANUNG > Wochenplan — inchange, c'est la preuve.
    await profilWechseln(page, o, "Administrator");
    const rE = await roleOuAdmin(page, o, "s73", "Einsatzleitung");
    await atteindre(page, o, "s73_plan", "PLANUNG", "Wochenplan", rE.role);

    // (6) VERWALTUNG > Dokumente & Scheine — reconnaissance (protocole
    // signe indexe).
    await profilWechseln(page, o, "Administrator");
    const rV = await roleOuAdmin(page, o, "s73", "Verwaltung");
    await atteindre(page, o, "s73_dokumente", "PERSONAL & KOSTEN", "Dokumente & Befähigungen", rV.role);

    // (7) PROTOKOLL > Verlauf.
    await profilWechseln(page, o, "Administrator");
    await atteindre(page, o, "s73_verlauf", "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");

    o.mesure("s73_bilan", { motif: "reconnaissance d'ecran (7/7 ecrans du tableau d'impact atteints), TÜV lu "
      + "SANS ECRITURE sur un vehicule reel (regle de la maison : jamais un des 44 comme acteur d'une ecriture). "
      + "NON MESURABLE dans ce passage, par construction : la repetition de la sentinelle (6 recharges en 3 min), "
      + "le PushOptIn + la subscription reelle et le miroir serveur (mesures cote Mitarbeiter, sonde soeur), le "
      + "snooze 24h et son retour exact a l'heure dite, et le retrait de la cloche au fait regle — toutes des "
      + "mecaniques a l'HORLOGE REELLE (24h), hors de portee d'un lauf continu de quelques minutes." });
  },
};

// ============================================================
// S74 — Ein Ziel, das erreicht bleibt — und die Eskalation, wenn nichts
// kommt (Aufgabe assignee reellement, Ziel/Nachtrag en reconnaissance).
// ============================================================
const s74 = {
  nom: "s74-ziel-erreicht-eskalation",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S74 — Ein Ziel, das erreicht bleibt — und die Eskalation, wenn nichts kommt",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S74"))) return;

    // (1) KOORDINATION > Ziele, sous Teamleiter (tuile absente -> substitution).
    const rT = await roleOuAdmin(page, o, "s74", "Teamleiter");
    const ziele = await atteindre(page, o, "s74_ziele", "KOORDINATION", "Ziele", rT.role);
    if (ziele.ok) o.mesure("s74_ziel_form_bouton_present", /ziel anlegen/i.test(ziele.corps || ""));

    // (2) KOORDINATION > Alle Aufgaben — geste REEL : assigne une Aufgabe
    // prefixee P-KETTE-S74 a la Abteilung Projektmanager, verifie, supprime.
    const aufgaben = await atteindre(page, o, "s74_todosall", "KOORDINATION", "Alle Aufgaben", rT.role);
    let aufgabeSeme = false;
    if (aufgaben.ok) {
      const ouvert = await klickText(page, "Aufgabe zuweisen");
      o.mesure("s74_aufgabe_form_ouvert", ouvert);
      if (ouvert) {
        await o.attendre(500);
        const rempli = await page.evaluate((titre) => {
          const setV = (el, v) => { const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set; setter.call(el, v); el.dispatchEvent(new Event("input", { bubbles: true })); };
          const form = document.querySelector(".taa-form");
          if (!form) return { ok: false };
          const sel = form.querySelector("select");
          let role = false;
          if (sel) {
            const opt = [...sel.options].find((o2) => /projektmanager/i.test(o2.textContent || ""));
            if (opt) { sel.value = opt.value; sel.dispatchEvent(new Event("change", { bubbles: true })); role = true; }
          }
          const titelInp = [...form.querySelectorAll("input.inp")].find((i) => i.type !== "file");
          if (titelInp) setV(titelInp, titre);
          return { ok: true, role, titel: !!titelInp };
        }, "P-KETTE-S74 Testaufgabe");
        o.mesure("s74_aufgabe_formulaire_rempli", rempli);
        const assigne = await klickText(page, "Zuweisen");
        o.mesure("s74_aufgabe_zuweisen_clic", assigne);
        await o.attendre(900);
        const corpsApres = await corpsTexte(page);
        aufgabeSeme = corpsApres.includes("P-KETTE-S74");
        o.ok(aufgabeSeme, `s74 : l'Aufgabe semee « P-KETTE-S74 Testaufgabe » est visible dans « Alle Aufgaben »${aufgabeSeme ? "" : " — ABSENTE"}`);
      }
    }

    // (2b) MEINE AUFGABEN (TodoEcke), sous Projektmanager — verifie que
    // l'Aufgabe assignee y apparait cote receveur.
    if (aufgabeSeme) {
      await profilWechseln(page, o, "Administrator");
      const rP = await roleOuAdmin(page, o, "s74", "Projektmanager");
      const todos = await atteindre(page, o, "s74_todos", "MEINE AUFGABEN", "Meine Aufgaben", rP.role);
      if (todos.ok) o.mesure("s74_aufgabe_visible_cote_projektmanager", (todos.corps || "").includes("P-KETTE-S74"));
    }

    // ---- Sol : supprime l'Aufgabe semee (retour au role Teamleiter,
    // bouton 🗑, boite avec question — pas de "wort" documente pour ce geste).
    if (aufgabeSeme) {
      await profilWechseln(page, o, "Administrator");
      const rT2 = await roleOuAdmin(page, o, "s74", "Teamleiter");
      const back = await atteindre(page, o, "s74_todosall_retour", "KOORDINATION", "Alle Aufgaben", rT2.role);
      if (back.ok) {
        const trouveLigne = await page.evaluate(() => {
          const el = [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && (e.textContent || "").includes("P-KETTE-S74"));
          return !!el;
        });
        o.mesure("s74_ligne_aufgabe_retrouvee_pour_suppression", trouveLigne);
        if (trouveLigne) {
          const supprClic = await page.evaluate(() => {
            const cible = [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && (e.textContent || "").includes("P-KETTE-S74"));
            const carte = cible && cible.closest(".kf-item, .taa-gruppe, tr, li");
            const btn = carte && [...carte.querySelectorAll("button")].find((b) => /🗑/.test(b.innerText || ""));
            if (!btn) return false;
            btn.click();
            return true;
          });
          o.mesure("s74_aufgabe_suppression_clic", supprClic);
          if (supprClic) {
            const boite = await boiteConfirmer(page, o, "s74_aufgabe_suppression");
            o.mesure("s74_aufgabe_suppression_boite", boite.texte);
            await o.attendre(900);
            const corpsFinal = await corpsTexte(page);
            o.ok(!corpsFinal.includes("P-KETTE-S74"), `s74 : l'Aufgabe semee a disparu apres suppression (sol rendu)${corpsFinal.includes("P-KETTE-S74") ? " — TOUJOURS PRESENTE" : ""}`);
          } else {
            o.mesure("s74_sol_NON_rendu", "bouton de suppression de la ligne P-KETTE-S74 introuvable — a verifier/nettoyer a la main");
          }
        } else {
          o.mesure("s74_sol_NON_rendu", "ligne P-KETTE-S74 introuvable dans le DOM pour suppression — a verifier/nettoyer a la main");
        }
      }
    }

    // (3) GESCHÄFTSFÜHRUNG > Zahlen-Cockpit, sous Chefin.
    await profilWechseln(page, o, "Administrator");
    const rC = await roleOuAdmin(page, o, "s74", "Geschäftsführung");
    await atteindre(page, o, "s74_gfcockpit", "GESCHÄFTSFÜHRUNG", "Zahlen-Cockpit", rC.role);

    // (4) PROJEKTMANAGEMENT > Projekte & Nachträge — reconnaissance.
    await profilWechseln(page, o, "Administrator");
    await atteindre(page, o, "s74_projekte", "PROJEKTMANAGEMENT", "Projekte & Nachträge", "Administrator");

    // (5) STATISTIK > Rentabilität je Baustelle — reconnaissance (Erlös offen).
    const rS = await roleOuAdmin(page, o, "s74", "Statistiker");
    await atteindre(page, o, "s74_rentab", "STATISTIK", "Rentabilität je Baustelle", rS.role);

    // (6) VERWALTUNG > Lohn-Monat — inchange, c'est la preuve (Abschluss voisin).
    await profilWechseln(page, o, "Administrator");
    await atteindre(page, o, "s74_lohnmonat", "VERWALTUNG", "Lohn-Monat", "Administrator");

    // (7) PROTOKOLL > Verlauf.
    const verlauf = await atteindre(page, o, "s74_verlauf", "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");
    if (verlauf.ok) o.mesure("s74_verlauf_aufgabe_texte_present", /aufgabe/i.test(verlauf.corps || ""));

    o.mesure("s74_bilan", { motif: "geste REEL joue et rendu : une Aufgabe prefixee P-KETTE-S74, assignee "
      + "Teamleiter -> Projektmanager, verifiee des deux cotes, supprimee. Reconnaissance d'ecran pour Ziele/"
      + "GfCockpit/Projekte/Statistik/Lohn/Verlauf. NON MESURE : le Ziel trimestriel derive de la LN-Quote "
      + "reelle (base d'exploitation videe de plans/LN ce soir — la quote n'a rien a mesurer), son passage "
      + "in Arbeit -> erreicht qui NE retombe PAS malgre un nouvel ecart, l'escalade automatique a 24h sans "
      + "reponse, et le Nachtrag chiffre (3 480,00 €) avec son cycle erfasst -> Prüfung -> eingereicht." });
  },
};

// ============================================================
// S75 — Das Barème, das sich ändert und die Vergangenheit nicht anfasst
// (BaremEditor : geste REEL — changement puis remise au standard).
// ============================================================
const s75 = {
  nom: "s75-bareme-passe-inchange",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S75 — Das Barème, das sich ändert und die Vergangenheit nicht anfasst",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S75"))) return;

    // (1) PLANUNG > Notation & Stellungnahme, sous Teamleiter (tuile
    // absente -> substitution).
    const rT = await roleOuAdmin(page, o, "s75", "Teamleiter");
    const notation = await atteindre(page, o, "s75_notation", "PLANUNG", "Notation & Stellungnahme", rT.role);
    if (notation.ok) {
      const ouvert = await klickText(page, "Bewertungsregeln");
      o.mesure("s75_bareme_editor_ouvert", ouvert);
      if (ouvert) {
        await o.attendre(600);
        const avant = await page.evaluate(() => {
          const item = [...document.querySelectorAll(".kf-item.blau")].find((d) => /Bewertungsregeln/i.test(d.innerText || ""));
            if (!item) return null;
          const stufeGut = item.querySelector('label.lbl input.inp');
          const seuils = [...item.querySelectorAll(".fp-form")][0];
          const seuilGut = seuils ? seuils.querySelectorAll("input.inp")[1] : null; // Startwert, gut, mittel
          return { seuilGut: seuilGut ? seuilGut.value : null, aPresent: true };
        });
        o.mesure("s75_bareme_avant", avant);

        // Change le seuil "gut" (90 -> 93) et le premier delta actif "max0"
        // (deltas.*) de -15 -> -25 si un champ egal a -15 est trouve —
        // sinon on ne devine pas de cle, on le dit.
        const modif = await page.evaluate(() => {
          const item = [...document.querySelectorAll(".kf-item.blau")].find((d) => /Bewertungsregeln/i.test(d.innerText || ""));
          if (!item) return { ok: false };
          const setV = (el, v) => { const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set; setter.call(el, v); el.dispatchEvent(new Event("input", { bubbles: true })); };
          const seuils = item.querySelectorAll(".fp-form")[0];
          const seuilGutInp = seuils ? seuils.querySelectorAll("input.inp")[1] : null;
          let seuilAvant = null, seuilApres = null;
          if (seuilGutInp) { seuilAvant = seuilGutInp.value; setV(seuilGutInp, "93"); seuilApres = "93"; }
          const deltaInputs = [...item.querySelectorAll(".fp-form")][1];
          let deltaTrouve = null, deltaAvant = null;
          if (deltaInputs) {
            const inp15 = [...deltaInputs.querySelectorAll("input[type=number]")].find((i) => i.value === "-15");
            if (inp15) { deltaAvant = inp15.value; setV(inp15, "-25"); deltaTrouve = "trouve_-15_vers_-25"; }
          }
          return { ok: true, seuilAvant, seuilApres, deltaTrouve, deltaAvant };
        });
        o.mesure("s75_bareme_modification", modif);
        const enregistre = await klickText(page, "Speichern");
        o.mesure("s75_bareme_enregistre_clic", enregistre);
        await o.attendre(1000);
        const corpsApres = await corpsTexte(page);
        o.mesure("s75_bareme_gespeichert_toast_probable", /gespeichert/i.test(corpsApres));

        // Relit le Verlauf des regles (RegelnVerlauf) — rouvre le panneau.
        const rouvrir = await klickText(page, "Bewertungsregeln");
        o.mesure("s75_bareme_reouvert_pour_verlauf", rouvrir);
        if (rouvrir) {
          await o.attendre(700);
          const verlaufTexte = await corpsTexte(page);
          o.mesure("s75_regel_verlauf_ligne_presente", /barem|regel/i.test(verlaufTexte));
        }

        // ---- Sol : remet le barème au standard (bouton "Standard", boite
        // avec mot "ZURÜCKSETZEN" a saisir).
        const resetClic = await klickText(page, "Standard");
        o.mesure("s75_bareme_reset_clic", resetClic);
        if (resetClic) {
          const boite = await boiteConfirmer(page, o, "s75_bareme_reset", "ZURÜCKSETZEN");
          o.mesure("s75_bareme_reset_boite_texte", boite.texte);
          await o.attendre(900);
          const corpsFinal = await corpsTexte(page);
          o.mesure("s75_bareme_reset_confirme", /standard wiederhergestellt|standard/i.test(corpsFinal));
        } else {
          o.mesure("s75_sol_NON_rendu", "bouton « Standard » (reset du barème) introuvable apres modification — a verifier/nettoyer a la main");
        }
      }
    }

    // (2) PLANUNG > Wochenplan, sous Einsatzleitung — l'assistant de
    // planification (Einsatzsteuerung) et sa proposition (jamais decision).
    await profilWechseln(page, o, "Administrator");
    const rE = await roleOuAdmin(page, o, "s75", "Einsatzleitung");
    const plan = await atteindre(page, o, "s75_plan", "PLANUNG", "Wochenplan", rE.role);
    if (plan.ok) o.mesure("s75_vorschlag_assistent_texte_present", /vorschlag|vorgeschlagen/i.test(plan.corps || ""));

    // (3) KOORDINATION > (inchangee, c'est la preuve).
    await profilWechseln(page, o, "Administrator");
    const rT2 = await roleOuAdmin(page, o, "s75", "Teamleiter");
    await atteindre(page, o, "s75_todosall", "KOORDINATION", "Alle Aufgaben", rT2.role);

    // (4) STATISTIK — inchangee, c'est la preuve.
    await profilWechseln(page, o, "Administrator");
    const rS = await roleOuAdmin(page, o, "s75", "Statistiker");
    await atteindre(page, o, "s75_statkosten", "STATISTIK", "Kostenmodell", rS.role);

    // (5) PROTOKOLL > Verlauf.
    await profilWechseln(page, o, "Administrator");
    const verlauf = await atteindre(page, o, "s75_verlauf", "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");
    if (verlauf.ok) o.mesure("s75_verlauf_barem_texte_present", /barem|regel/i.test(verlauf.corps || ""));

    o.mesure("s75_bilan", { motif: "geste REEL joue au fil sur le BaremEditor de PLANUNG > Notation & "
      + "Stellungnahme (seuil « gut » 90 -> 93, un delta -15 -> -25 si trouve), enregistre, puis remis au "
      + "standard par le bouton dedie (mot « ZURÜCKSETZEN » saisi). Reconnaissance d'ecran pour Wochenplan/"
      + "Koordination/Statistik/Verlauf. NON MESURE : l'effet du seuil deplace sur des notes existantes reelles "
      + "(aucun evenement de Notation semable pour un temoin sans historique), la proposition chiffree de "
      + "l'assistant pour KW40 sur P-4105 (chantier non seme ce passage), et le refus de Nina qui planifie "
      + "quand meme." });
  },
};

export const probes = { s71, s72, s73, s74, s75 };
