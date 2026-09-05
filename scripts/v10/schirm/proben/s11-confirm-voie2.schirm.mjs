// ============================================================
//  05.09.2026 — VOIE 2 · S11 « Der Tankbeleg, der zur Lohnart 2000 wird »
//  PASSAGE DE CONFIRMATION (pas une premiere mesure). Rejoue A L'ECRAN,
//  exactement, ce que 11.fix.json (correcteur, meme jour) affirme avoir
//  repare, et verifie independamment le « faux rouge » de doctrine :
//
//   (a) FahrzeugFormular (FuhrparkBereich.jsx) montrait ses refus dans un
//       toast qui s'efface — deux tentatives de semer H-JS 412 avaient
//       echoue SANS QU'ON PUISSE LIRE POURQUOI. Le correcteur dit avoir
//       ecrit le motif AU FORMULAIRE (`.fp-form-fehler`) et avoir empeche
//       la fermeture du formulaire sur un refus. On rejoue le geste EXACT
//       (Kennzeichen seul + TUEV) et on lit ce que l'ecran montre.
//   (b) « ecart de doctrine — deduction datee am 15. » : le correcteur dit
//       que le mesureur a lu la section VOISINE (VORSCHUESSE) et que
//       KRAFTSTOFF-ABZUEGE ne porte AUCUNE date. On relit les DEUX
//       sections a l'ecran, texte complet, et on cherche « 15. » dans
//       chacune independamment — jamais une relecture du code.
//
//  CE QUI RESTE HORS DE PORTEE DE CE PASSAGE, ET POURQUOI (limite
//  STRUCTURELLE du dispositif de test, pas un defaut d'app, pas un
//  manque de temps) : la chaine complete Anfrage->Freigabe->Rueckzahlung
//  exige que « Piotr Kowal » (P-KETTE-OHNE-SATZ, troupe S01-20) DEPOSE
//  lui-meme un Tankbeleg depuis le telephone MITARBEITER. Le seul compte
//  de test capable d'ouvrir cet ecran (p-rolle-mitarbeiter@josan-test.
//  invalid) est LIE SERVEUR a UN SEUL Mitarbeiter stand-in (mesure
//  independante S99, meme jour : P-R01-VOLLZEIT) — il n'existe aucun
//  moyen, cote test, de le faire parler pour Piotr Kowal precisement.
//  Ces cellules sont donc marquees « non lue » dans le rendu, jamais
//  SANS_MESURE pour le scenario entier (regle du mesureur).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const corpsTexte = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

const AKTE = [];
const ROT = [];
const noterActe = (acte, bildschirm, knopf, gelesen, verdikt) => {
  AKTE.push({ akt: acte, bildschirm, knopf, gelesen: typeof gelesen === "string" ? gelesen : JSON.stringify(gelesen).slice(0, 1500), verdikt });
};
const noterRot = (was, wo, erwartet, gelesen, ecran_manquant = false) => {
  ROT.push({ was, wo, erwartet, gelesen: typeof gelesen === "string" ? gelesen : JSON.stringify(gelesen).slice(0, 1500), ecran_manquant });
};

export const probe = {
  nom: "s11-confirm-voie2",
  braucht: "sitzung",
  origine: "S11 — passage de confirmation (11.fix.json, correcteur Opus, 05.09.2026), voie2",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) { o.mesure("s11c_akte", AKTE); o.mesure("s11c_rot", ROT); return; }
    o.ok(await assurerAdministrator(page, o), "le role master (Administrator) est actif au depart");

    // ============================================================
    //  (a) FUHRPARK > Fahrzeugliste — semis reel de H-JS 412, geste EXACT
    //      de la premiere mesure (Kennzeichen + TUEV bis), lecture du
    //      formulaire APRES Speichern (motif attendu au formulaire, pas
    //      un toast qui s'efface).
    // ============================================================
    const navF = await naviZu(page, o, "FUHRPARK", "Fahrzeugliste");
    o.ok(navF.ok, `« FUHRPARK > Fahrzeugliste » atteint${navF.ok ? "" : ` — ${navF.grund}`}`);
    if (navF.ok) {
      await o.attendre(1800);
      let texte = await corpsTexte(page);
      const dejaLa = texte.includes("H-JS 412");
      noterActe("Recherche de H-JS 412 dans Fahrzeugliste avant semis", "Fahrzeugliste — FUHRPARK", "n/a (lecture)",
        { present_avant: dejaLa }, dejaLa ? "deja seme par un passage anterieur" : "absent, comme attendu — semis a suivre");

      if (!dejaLa) {
        const clicAjout = await klickText(page, "Fahrzeug hinzufügen");
        noterActe("Clic « ＋ Fahrzeug hinzufügen »", "Fahrzeugliste", "＋ Fahrzeug hinzufügen", { clique: clicAjout }, clicAjout ? "formulaire ouvert" : "ROUGE — bouton introuvable");
        await o.attendre(1000);

        const rempli = await page.evaluate(() => {
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          const champKz = [...document.querySelectorAll("main input")].find((x) => x.placeholder === "GG-JS 123");
          if (!champKz) return { ok: false, motif: "champ Kennzeichen (placeholder GG-JS 123) introuvable" };
          setter.call(champKz, "H-JS 412");
          champKz.dispatchEvent(new Event("input", { bubbles: true }));
          champKz.dispatchEvent(new Event("change", { bubbles: true }));
          const champTuev = document.querySelector('main input[type="date"]');
          let tuevOk = false;
          if (champTuev) {
            const dSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
            dSetter.call(champTuev, "2026-11-30");
            champTuev.dispatchEvent(new Event("input", { bubbles: true }));
            champTuev.dispatchEvent(new Event("change", { bubbles: true }));
            tuevOk = champTuev.value === "2026-11-30";
          }
          return { ok: true, kennzeichenRelu: champKz.value, tuevOk };
        });
        noterActe("Remplissage Kennzeichen=« H-JS 412 » (placeholder GG-JS 123) + TÜV bis=2026-11-30", "Fahrzeugliste — formulaire", "n/a (saisie)",
          rempli, rempli.ok ? `champs remplis, relu « ${rempli.kennzeichenRelu} », tuevOk=${rempli.tuevOk}` : `ROUGE — ${rempli.motif}`);

        const clicSave = await klickText(page, "Speichern", { genau: true });
        await o.attendre(1200);
        const apresSave = await page.evaluate(() => {
          const fehler = document.querySelector(".fp-form-fehler");
          const formuleEncoreOuvert = !!document.querySelector('main input[placeholder="GG-JS 123"]');
          return {
            fehlerTexte: fehler ? fehler.innerText.trim() : null,
            formuleEncoreOuvert,
          };
        });
        try { await page.screenshot({ path: "s11c-01-fahrzeug-apres-speichern.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }
        noterActe("Clic « Speichern », lecture immediate de l'ecran (motif au formulaire, pas de toast)", "Fahrzeugliste — formulaire", "Speichern",
          apresSave, apresSave.fehlerTexte
            ? `motif LU au formulaire : « ${apresSave.fehlerTexte} » — le formulaire reste ouvert (${apresSave.formuleEncoreOuvert})`
            : `aucun motif affiche — formulaire ${apresSave.formuleEncoreOuvert ? "TOUJOURS OUVERT (ROUGE, ni erreur ni fermeture)" : "ferme (succes probable)"}`);

        // relecture apres F5 — la vraie preuve de persistance
        await page.reload({ waitUntil: "networkidle2" });
        await o.attendre(2200);
        const maison2 = await aufDerMaison(page, o);
        if (maison2.ok) {
          await assurerAdministrator(page, o);
          const navF2 = await naviZu(page, o, "FUHRPARK", "Fahrzeugliste");
          if (navF2.ok) {
            await o.attendre(1800);
            texte = await corpsTexte(page);
            const presentApres = texte.includes("H-JS 412");
            noterActe("Relecture Fahrzeugliste apres F5 complet + renavigation", "Fahrzeugliste — FUHRPARK", "n/a (lecture)",
              { present_apres_reload: presentApres }, presentApres ? "VERT — H-JS 412 seme et PERSISTANT" : "ROUGE — toujours absent apres reload, le defaut d'instrument tient encore");
            try { await page.screenshot({ path: "s11c-02-fahrzeugliste-apres-reload.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }

            if (presentApres) {
              // lire l'etat TUEV de la ligne H-JS 412 (pas d'alerte attendue, paliers 60/30/7)
              const ligneTuev = await page.evaluate(() => {
                const lignes = [...document.querySelectorAll("main *")].filter((el) => el.children.length === 0 && /H-JS 412/.test(el.textContent || ""));
                const conteneur = lignes[0] && lignes[0].closest("tr, .kf-item, li");
                return conteneur ? (conteneur.innerText || "").replace(/\s+/g, " ").slice(0, 300) : null;
              });
              const alerteTuev = ligneTuev && /TÜV.*(bald|ablauf|abgelaufen|⚠|❗)/i.test(ligneTuev);
              noterActe("Lecture de l'alerte TÜV sur la ligne H-JS 412 (attendu : silence, TÜV 30.11.2026)", "Fahrzeugliste, ligne H-JS 412", "n/a (lecture)",
                { ligne: ligneTuev, alerte_lue: !!alerteTuev }, alerteTuev ? "ROUGE — une alerte TUEV est affichee alors qu'elle ne devrait pas l'etre" : "VERT — silence, comme attendu (hors des paliers 60/30/7)");
            }
          }
        }
      }
    }

    // ============================================================
    //  (b) VERWALTUNG > Lohn (automatisch) > Abzüge — relecture INDEPENDANTE
    //      des deux sections, texte complet, recherche de « 15. ».
    // ============================================================
    const navL = await naviZu(page, o, "VERWALTUNG", "Lohn (automatisch)");
    o.ok(navL.ok, `« VERWALTUNG > Lohn (automatisch) » atteint${navL.ok ? "" : ` — ${navL.grund}`}`);
    if (navL.ok) {
      await o.attendre(2000);
      const clicAbzuege = await klickText(page, "Abzüge", { genau: true });
      noterActe("Clic sur l'onglet « Abzüge »", "Lohn (automatisch)", "Abzüge", { clique: clicAbzuege }, clicAbzuege ? "onglet ouvert" : "ROUGE — onglet introuvable");
      await o.attendre(1800);

      const lecture = await page.evaluate(() => {
        const secs = [...document.querySelectorAll("main .sec")];
        const secVorschuss = secs.find((s) => /VORSCH[ÜU]SSE/i.test(s.querySelector(".sec-t")?.innerText || ""));
        const secKraftstoff = secs.find((s) => /KRAFTSTOFF-ABZ[ÜU]GE/i.test(s.querySelector(".sec-t")?.innerText || ""));
        const texteDe = (s) => s ? (s.innerText || "").replace(/\s+/g, " ") : null;
        const tV = texteDe(secVorschuss);
        const tK = texteDe(secKraftstoff);
        return {
          vorschuss_titre: secVorschuss ? secVorschuss.querySelector(".sec-t")?.innerText : null,
          vorschuss_porte_15: tV ? /\b15\./.test(tV) : null,
          vorschuss_extrait: tV ? tV.slice(0, 260) : null,
          kraftstoff_titre: secKraftstoff ? secKraftstoff.querySelector(".sec-t")?.innerText : null,
          kraftstoff_porte_15: tK ? /\b15\./.test(tK) : null,
          kraftstoff_extrait: tK ? tK.slice(0, 260) : null,
        };
      });
      try { await page.screenshot({ path: "s11c-03-lohn-abzuege.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }
      noterActe("Lecture texte complet des DEUX sections (VORSCHÜSSE et KRAFTSTOFF-ABZÜGE), recherche de « 15. » dans chacune", "Lohn (automatisch) > Abzüge", "n/a (lecture)",
        lecture,
        (lecture.vorschuss_porte_15 === true && lecture.kraftstoff_porte_15 === false)
          ? "VERT — confirme a l'ecran, independamment du code : « am 15. » n'existe que dans VORSCHÜSSE, KRAFTSTOFF-ABZÜGE n'en porte aucune trace — le rouge du 04.09 etait une lecture de la section voisine"
          : `ROUGE ou INDETERMINE — vorschuss_porte_15=${lecture.vorschuss_porte_15}, kraftstoff_porte_15=${lecture.kraftstoff_porte_15} (attendu true/false)`);
    }

    // ============================================================
    //  (c) PLANUNG > Kraftstoff > Anfragen — structure seule (aucune
    //      Anfrage de Piotr Kowal ne peut naitre dans ce passage, voir
    //      l'en-tete : limite structurelle du dispositif de test).
    // ============================================================
    const navK = await naviZu(page, o, "PLANUNG", "Kraftstoff");
    o.ok(navK.ok, `« PLANUNG > Kraftstoff » atteint${navK.ok ? "" : ` — ${navK.grund}`}`);
    if (navK.ok) {
      await o.attendre(1800);
      const onglets = await page.evaluate(() => [...document.querySelectorAll('[role="tab"],button.on,button')]
        .map((b) => (b.innerText || "").trim()).filter((t) => t && t.length < 40));
      noterActe("Lecture de la structure de PLANUNG > Kraftstoff (Anfragen)", "Kraftstoff", "n/a (lecture)",
        { onglets_vus: onglets.slice(0, 20) }, "structure lue — aucune Anfrage Piotr Kowal possible dans ce passage (voir en-tete)");
      try { await page.screenshot({ path: "s11c-04-kraftstoff-anfragen.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }
    }

    noterRot(
      "Cellules du tableau d'impact S11 non atteignables dans ce passage : Kraftstoff (Anfrage/Beleg/Rueckzahlung 89,47€/41,84€/47,63€), Fuhrpark Kfz-Kosten (89,47€ · 11.09), Abzuege (47,63€ Piotr), Lohn-Monat (810,00/47,63/762,00/-0,37), DATEV (3 lignes), Bestaetigung (Board 11.09), Statistik (41,84€ net), Notifications (2 cloches), Verlauf (3 lignes), Abschluss (Tankbelege 1->0)",
      "Kraftstoff > Anfragen, Fuhrpark > Kfz-Kosten, Lohn > Abzüge (ligne Piotr), Lohn-Monat, DATEV, Bestaetigung, Statistik, Notifications, Verlauf, Abschluss",
      "voir tableau d'impact du scenario S11",
      "non lue — exige que le compte de role p-rolle-mitarbeiter (lie server a UN SEUL Mitarbeiter stand-in) parle pour Piotr Kowal precisement : limite STRUCTURELLE du dispositif de test, pas un geste global, pas un manque de temps",
      false,
    );

    o.mesure("s11c_akte", AKTE);
    o.mesure("s11c_rot", ROT);
    o.ok(true, "passage de confirmation S11 termine");
  },
};
