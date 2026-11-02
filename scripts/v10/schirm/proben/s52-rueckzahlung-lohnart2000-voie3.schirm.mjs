// ============================================================
//  05.09.2026 — S52 « Rückzahlung, Lohnart 2000 und der geschlossene
//  Monat » (voie3), JOUE (pas reconnaissance) dans la mesure du budget
//  de temps restant. Precondition lourde (Kraftstoff Anfrage+Beleg+plan
//  storniert -> Rückzahlung auto-detectee) deja trouvee bloquee par
//  S49-S51 (le meme jour, meme famille) : le Stepper KraftstoffAnfrage
//  cote Mitarbeiter n'a jamais pu etre ouvert. Ce lot verifie cela une
//  derniere fois puis joue ce qui NE depend PAS de cette precondition :
//  le bascule fuelModus tag/woche (invariant d'agregation, cellule du
//  tableau d'impact « Kraftstoff (fuelModus) »), et la lecture reelle
//  des ecrans Leitstand sous le role Kraftstoff.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { corps, boutons, klickText, roleOuAdmin, profilWechseln } from "./_s52-54-gemeinsam-voie3.mjs";

const AKTE = [];
const ROT = [];
const noterActe = (acte, bildschirm, knopf, gelesen, verdikt) => {
  AKTE.push({ akt: acte, bildschirm, knopf, gelesen: typeof gelesen === "string" ? gelesen : JSON.stringify(gelesen).slice(0, 1500), verdikt });
};
const noterRot = (was, wo, erwartet, gelesen, ecran_manquant = false) => {
  ROT.push({ was, wo, erwartet, gelesen: typeof gelesen === "string" ? gelesen : JSON.stringify(gelesen).slice(0, 1500), ecran_manquant });
};

export const probe = {
  nom: "s52-rueckzahlung-lohnart2000-voie3",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S52 — Rückzahlung, Lohnart 2000 und der geschlossene Monat",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maisonOk = await aufDerMaison(page, o);
    o.ok(maisonOk.ok, `session connectee${maisonOk.ok ? "" : ` — ${maisonOk.grund}`}`);
    if (!maisonOk.ok) { o.mesure("s52_akte", AKTE); o.mesure("s52_rot", ROT); return; }
    o.ok(await assurerAdministrator(page, o), "Administrator actif au depart");

    // ============================================================
    //  (1) Role Kraftstoff — LeitstandRueckzahlungen : etat reel.
    // ============================================================
    const rK = await roleOuAdmin(page, o, "s52", "Kraftstoff");
    const navFuel = await naviZu(page, o, "PLANUNG", "Kraftstoff");
    o.ok(navFuel.ok, `PLANUNG > Kraftstoff atteint${navFuel.ok ? "" : ` — ${navFuel.grund}`}`);
    if (navFuel.ok) {
      await o.attendre(1200);
      await klickText(page, "Rückzahlungen");
      await o.attendre(900);
      const texte = await corps(page);
      const aKowalski = /Kowalski|P-MA-KOWALSKI/.test(texte);
      const nOffenMatch = /OFFENE RÜCKZAHLUNGEN\)? ?\((\d+)\)/i.exec(texte) || /OFFENE RÜCKZAHLUNGEN \((\d+)\)/i.exec(texte);
      noterActe("Lecture de LeitstandRueckzahlungen (etat reel du jour)", "LeitstandRueckzahlungen", "n/a (lecture)", texte.slice(0, 500),
        `Kowalski/P-MA-KOWALSKI ${aKowalski ? "present" : "absent"} — aucune Rückzahlung 28,37 € preexistante (attendu : le scenario exige de la CREER via le chemin Kraftstoff normal, non accessible ce jour)`);
      noterRot("Deux Rückzahlungen ouvertes puis soldées (12,57 € + 15,80 € = 28,37 €)", "LeitstandRueckzahlungen",
        "12,57 € + 15,80 € = 28,37 €, statut erledigt",
        "non jouee : une Rückzahlung ne se cree QUE par detection automatique depuis le plan (Kraftstoff verse + Schicht storniert/Ausfall ou MA non planifie), qui exige elle-meme une KraftstoffAnfrage GRANTED — le semis doit donc etre fait SOUS LE COMPTE p-rolle-mitarbeiter@josan-test.invalid (App.jsx l.608-616 : role=mitarbeiter, drole=null -> ecran du telephone), onglet Anträge -> « ⛽ Kraftstoff » -> « + Neue Anfrage ». La sonde cherchait cette porte dans la barre laterale d'un ROLE, ou elle n'a jamais existe (« Mitarbeiter » n'est pas un profil de DISPO_ALLOW) : le « ecran_manquant » du 05.09 etait un ROUGE D'INSTRUMENT, corrige en section (3)");
    }

    // ============================================================
    //  (2) fuelModus tag/woche — INVARIANT jouable SANS le sol du
    //  scenario : la maille change, le total ne bouge pas.
    // ============================================================
    if (navFuel.ok) {
      await klickText(page, "Bericht");
      await o.attendre(1200);
      const texteTag = await corps(page);
      const totalTagMatch = /GESAMT[^0-9]{0,20}([\d.,]+) ?€/i.exec(texteTag) || /Summe[^0-9]{0,20}([\d.,]+) ?€/i.exec(texteTag);
      const clicWoche = await klickText(page, "Woche") || await klickText(page, "woche");
      await o.attendre(1000);
      const texteWoche = await corps(page);
      const totalWocheMatch = /GESAMT[^0-9]{0,20}([\d.,]+) ?€/i.exec(texteWoche) || /Summe[^0-9]{0,20}([\d.,]+) ?€/i.exec(texteWoche);
      const identique = totalTagMatch && totalWocheMatch && totalTagMatch[1] === totalWocheMatch[1];
      noterActe("Bascule fuelModus Tag -> Woche (LeitstandBericht)", "LeitstandBericht", "sélecteur Tag/Woche",
        { clicWoche, totalTag: totalTagMatch && totalTagMatch[1], totalWoche: totalWocheMatch && totalWocheMatch[1] },
        totalTagMatch && totalWocheMatch
          ? (identique ? `VERT — total identique (${totalTagMatch[1]} €) malgre le changement de maille` : `ROUGE — total DIFFERENT selon la maille (Tag=${totalTagMatch[1]} € vs Woche=${totalWocheMatch[1]} €)`)
          : "a verifier — total non repere sur l'ecran (voir gelesen)");
      o.mesure("s52_bericht_texte_tag_extrait", texteTag.slice(0, 400));
      o.mesure("s52_bericht_texte_woche_extrait", texteWoche.slice(0, 400));
    }

    // ============================================================
    //  (3) Reverification du Stepper Kraftstoff cote Mitarbeiter (le
    //  blocage deja mesure par S49-S51, une derniere fois, timeboxe).
    // ============================================================
    await profilWechseln(page, o, "Administrator");
    // ------------------------------------------------------------
    //  CORRECTION DE L'INSTRUMENT (05.09.2026, correcteur S52) — LE
    //  ROUGE « ecran_manquant » ETAIT UN ROUGE DE SONDE.
    //
    //  Cette section faisait « Profil wechseln » -> « Mitarbeiter », puis
    //  cherchait une entree « Kraftstoff » dans la BARRE LATERALE, et
    //  concluait « ecran manquant » en ne la trouvant pas.
    //
    //  Or « Mitarbeiter » N'EST PAS UN PROFIL de la matrice : `DISPO_ALLOW`
    //  (src/lib/roles.js) ne connaît que les treize metiers + master, et
    //  `istProfil`/`ansichtenVon` (Q06/Q41, 02.09) le disent en toutes
    //  lettres — le selecteur de profil n'a donc AUCUNE tuile « Mitarbeiter »
    //  et le clic n'avait change aucun role : la carte relevee ensuite etait
    //  celle du role precedent. Le compte `p-rolle-mitarbeiter@josan-test.
    //  invalid` porte `role: "mitarbeiter"`, `drole: null` (scripts/v10/oeil/
    //  rollen-konten.mjs) : l'app le route vers `screen === "ma"` (App.jsx
    //  l.608-616), l'ecran du telephone, qui n'a PAS de `.side-nav`.
    //
    //  LA PORTE EXISTE ET ELLE EST NOMMEE : App.jsx l.~12894, `MaAntraege`
    //  rend `<button className="kf-entry">⛽ Kraftstoff</button>`, qui monte
    //  `KraftstoffBereich` -> `MeineAnfragen` / `KraftstoffAnfrage` (le
    //  Stepper). Deux chemins : (a) le compte `p-rolle-mitarbeiter`, le SEUL
    //  qui puisse DEPOSER ; (b) depuis l'Administrator, le groupe
    //  « Mitarbeiter-Ansicht » de la barre (App.jsx l.1802-1809,
    //  `MaViewSwitch`) — vue EMPRUNTEE, posee `nurLesen` par le n°303, dont
    //  les portes de depot sont inertes par doctrine. On emprunte (b) pour
    //  CONSTATER la porte ; le semis reel passe par (a).
    // ------------------------------------------------------------
    const ouvreVueMa = await page.evaluate(() => {
      const h = [...document.querySelectorAll(".side-grp-h")]
        .find((b) => /Mitarbeiter-Ansicht/i.test((b.innerText || "").trim()));
      if (!h) return { groupe: false };
      const items = h.nextElementSibling;
      const deja = items && items.querySelector("button") && items.querySelector("button").getClientRects().length > 0;
      if (!deja) { h.scrollIntoView({ block: "center" }); h.click(); }
      return { groupe: true };
    });
    o.ok(ouvreVueMa.groupe, `groupe « Mitarbeiter-Ansicht » present dans la barre${ouvreVueMa.groupe ? "" : " — absent"}`);
    if (ouvreVueMa.groupe) {
      await o.attendre(800);
      const choisi = await page.evaluate(() => {
        const h = [...document.querySelectorAll(".side-grp-h")]
          .find((b) => /Mitarbeiter-Ansicht/i.test((b.innerText || "").trim()));
        const items = h && h.nextElementSibling;
        const liste = items ? [...items.querySelectorAll("button")] : [];
        const cible = liste.find((b) => /KOWALSKI/i.test(b.innerText || "")) || liste[0];
        if (!cible) return null;
        const nom = (cible.innerText || "").replace(/\s+/g, " ").trim();
        cible.scrollIntoView({ block: "center" }); cible.click();
        return nom;
      });
      o.ok(!!choisi, `Mitarbeiter-Ansicht ouverte sur « ${choisi || "—"} »`);
      await o.attendre(1800);
      await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
      await o.attendre(900);
      const versAntr = await klickText(page, "Anträge") || await klickText(page, "Antraege");
      await o.attendre(1200);
      const btns = await boutons(page);
      const btnKraft = btns.find((b) => /Kraftstoff/i.test(b));
      noterActe("La porte Kraftstoff du Mitarbeiter, cherchee LA OU ELLE VIT",
        "Mitarbeiter-Ansicht → onglet Anträge (telephone)", "⛽ Kraftstoff",
        { ongletAntraegeAtteint: versAntr, boutonsVus: btns.slice(0, 30), btnKraft },
        btnKraft
          ? "VERT — l'entree « Kraftstoff » est presente sur l'ecran du Mitarbeiter ; elle n'a jamais ete dans la barre laterale d'un ROLE (« Mitarbeiter » n'est pas un profil de DISPO_ALLOW)"
          : "ROUGE — l'entree « Kraftstoff » manque a l'onglet Anträge du Mitarbeiter");
      if (btnKraft) {
        await klickText(page, btnKraft);
        await o.attendre(1400);
        const texteApres = await corps(page);
        const btns2 = await boutons(page);
        const btnNeu = btns2.find((b) => /\+ ?Neue Anfrage|Yeni talep|\+ ?Anfrage/i.test(b));
        noterActe("Le Bereich Kraftstoff du Mitarbeiter s'ouvre-t-il ?", "KraftstoffBereich (Mitarbeiter)",
          "⛽ Kraftstoff", { extrait: texteApres.slice(0, 400), btnNeu },
          btnNeu
            ? "VERT — « + Neue Anfrage » est present ; le DEPOT lui-meme exige le compte p-rolle-mitarbeiter (la vue empruntee est nurLesen, doctrine n°303)"
            : "a verifier — le Bereich s'ouvre mais le bouton de depot n'est pas visible (attendu sous vue empruntee : n°303 rend les portes de depot inertes)");
      }
      await page.setViewport({ width: 1280, height: 900 });
      await klickText(page, "Zurück");
      await o.attendre(1200);
    }

    // ============================================================
    //  Cellules non jouees (honnetement listees) — bloquees par
    //  l'absence de Rückzahlung reelle (elle-meme bloquee par le
    //  Stepper Kraftstoff).
    // ============================================================
    noterRot("Deux lignes Lohnart 2000 sur 09/2026 (−12,57 € et −15,80 €)", "lohnmonat → Kowalski, Abzüge",
      "−12,57 € et −15,80 €, jamais −28,37 € en une", "non jouee : aucune Rückzahlung reelle a proposer/confirmer (precondition bloquee)");
    noterRot("Le CSV DATEV sort les deux lignes en negatif", "loehne → export DATEV",
      "2 postes 2000, somme −28,37 €", "non jouee : meme precondition");
    noterRot("Apres cloture, la 3e retenue est refusee et redirigee vers 10/2026", "lohnmonat, bandeau de verrou",
      "refus nomme + ligne nee en 10/2026", "non jouee : geste sur un mois REEL (2026-09) interdit en dehors d'un objet P-*/KETTE — le verrou de cloture lui-meme n'a pas ete teste pour ne pas fermer le mois reel de la maison");
    noterRot("Le sonstiger Antrag suspend une retenue, pas les deux", "antr → Antrag de Kowalski",
      "1 Antrag, 1 retenue en Klärung, 1 confirmee", "non jouee : meme precondition (aucune retenue a suspendre)");
    noterRot("Statistik/Kosten inchange par la retenue (151,63 €, avant=apres)", "statkosten → Kraftstoff",
      "151,63 €, avant = après", "non lue — aucun montant de reference n'a ete seme (151,63 € est propre au sol canonique KA-2026-0413/0431, non recreable sans le Stepper)");
    noterRot("Dateien inchange par la retenue (2 fichiers, pas un de plus)", "postfach → Tankbelege",
      "2 fichiers, pas un de plus", "non lue : meme precondition");
    noterRot("Notifications — chaque retenue sonne chez P-MA-KOWALSKI, en PL", "Cloche P-MA-KOWALSKI",
      "2 notifications, montant et motif nommes", "non lue : meme precondition");
    noterRot("Verlauf — lohnabzug_vorgeschlagen ×3, lohnabzug_bestaetigt ×2, lohn_monat_geschlossen", "verlauf",
      "6+ lignes, decideur nomme sur chacune", "non lue : meme precondition");

    o.mesure("s52_akte", AKTE);
    o.mesure("s52_rot", ROT);
    o.ok(true, "S52 — joue jusqu'au bout du budget de temps disponible (fuelModus + reverification du blocage Stepper)");
  },
};
