// ============================================================
//  05.09.2026 — S47 « Der Vorschlag, der aus dem Plan geboren wird »
//  (voie4, PASSAGE DE CONFIRMATION apres reset production 04.09 soir).
//
//  Le sol de la vague precedente a ete BALAYE par le reset : le Kasten
//  KW37/P-S41-BAHNHOF-NORD, le vehicule P-FZ-HAN-JS-412 et les Belegungen
//  de P-UK-HAUS-LINDEN n'existent plus (verifie a l'ecran, voie4-diag,
//  05.09). Braun/Kowalski/Yilmaz/Dumitru (Mitarbeiter) et l'Unterkunft
//  P-UK-HAUS-LINDEN elle-meme (8 lits, vide) SURVIVENT au reset et ne
//  sont pas reseme s ici. Le permis de Braun (B, D-4471-88, 12.03.2029)
//  est deja VALIDE : rien a poser pour S47.
//
//  Cette sonde SEME ce qui manque (troupe partagee S41-S60, DOCTRINE :
//  jamais rendue par ce passage) puis rejoue le geste central corrige
//  par 47.fix.json (fgAnalyse : un detour compte UNE fois par porte,
//  pas par tete — decision #12 du 05.09 : km mesures depuis le depart
//  reel du conducteur, 95,6 km attendus, PAS 83,6).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { profilWechseln } from "./_s41-42-voie3-gemeinsam.mjs";

const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

const TROUPE = [
  { code: "P-MA-KOWALSKI", nom: "P-MA-KOWALSKI (Tomasz Kowalski)" },
  { code: "P-MA-YILMAZ", nom: "P-MA-YILMAZ (Emre Yılmaz)" },
  { code: "P-MA-DUMITRU", nom: "P-MA-DUMITRU (Ionuț Dumitru)" },
  { code: "P-MA-BRAUN", nom: "P-MA-BRAUN (Kai Braun)" },
];

export const probe = {
  nom: "s47-voie4-confirm",
  braucht: "sitzung",
  origine: "SZENARIEN-100-LAUF/2026-09-05/47.json (ROUGE) + 47.fix.json (correcteur) + decision #12 (ENTSCHEIDUNGEN-26) — passage de confirmation, sol reseme apres reset",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    // ------------------------------------------------------------
    //  05.09.2026 (KONF2, voie1, complement d'instrument) — LA LANGUE DE
    //  L'ECRAN PEUT AVOIR DERIVE D'UN PASSAGE PRECEDENT (persistee dans ce
    //  profil Chrome dedie). Un passage anterieur a laisse l'ecran en
    //  polonais (« Wybierz profil ») — `aufDerMaison`/`assurerAdministrator`
    //  cherchent des libelles allemands et sautent sinon. On repose
    //  « Deutsch » AVANT toute lecture ; sans effet si deja allemand ou si
    //  le selecteur n'est pas encore visible a cet instant.
    // ------------------------------------------------------------
    await klickText(page, "Deutsch").catch(() => {});
    await new Promise((r) => setTimeout(r, 600));
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `s47c : session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "s47c : Administrator actif au depart");

    // ------------------------------------------------------------
    //  05.09.2026 (KONF2, voie1, complement d'instrument) — UN BANDEAU DE
    //  CONFLIT PEUT RESTER COLLE D'UN LAUF PRECEDENT. Ce meme fichier bascule
    //  de role tres vite (profilWechseln repete) ; l'ecriture optimiste sur
    //  `dispoprofiles` peut en perdre une, et le bandeau « Jemand anderes hat
    //  inzwischen gespeichert … wartet auf dein OK » reste affiche au
    //  rechargement suivant tant que personne ne clique « ✕ Verwerfen ». On
    //  le referme AVANT de semer, pour ne pas melanger ce residu (sans
    //  rapport avec le Kasten) avec la mesure du jour.
    // ------------------------------------------------------------
    const bandeauFerme = await klickText(page, "Verwerfen");
    if (bandeauFerme) { o.mesure("s47c_bandeau_conflit_referme", true); await o.attendre(800); }

    // ============================================================
    // (0a) SOL — Wochenplan KW37 : Baustelle + Kasten P-S41-BAHNHOF-NORD,
    // Lundi 07.09.2026 06:00-14:30, quatre hommes.
    // ============================================================
    const rEl = await profilWechseln(page, o, "Einsatzleitung");
    o.ok(rEl.ok, `s47c : role Einsatzleitung actif${rEl.ok ? "" : ` — ${rEl.grund}`}`);
    const navWp = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(navWp.ok, `s47c : Wochenplan atteint${navWp.ok ? "" : ` — ${navWp.grund}`}`);
    if (!navWp.ok) return;
    await o.attendre(1500);

    // Navigue vers KW37 (07.-13.09.2026) — semaine SUIVANTE (aujourd'hui
    // 05.09 est un samedi de KW36) : clique « › » jusqu'a lire 07.09/13.09.
    let c = await corps(page);
    let essai = 0;
    while (!/07\.09|13\.09/.test(c) && essai < 8) {
      const suivant = await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => x.innerText.trim() === "›"); if (b) { b.click(); return true; } return false; });
      if (!suivant) break;
      await new Promise((r) => setTimeout(r, 900));
      c = await corps(page);
      essai++;
    }
    o.mesure("s47c_semaine_atteinte_essais", essai);
    const kw37Ok = /07\.09|13\.09/.test(c);
    o.ok(kw37Ok, `s47c : semaine KW37 (07.-13.09.2026) atteinte au Wochenplan (lu apres ${essai} clic(s) « › » : ${kw37Ok})`);

    const bahnhofDejaLa = c.includes("BAHNHOF-NORD");
    o.mesure("s47c_bahnhof_nord_deja_seme_kw37", bahnhofDejaLa);

    if (!bahnhofDejaLa) {
      const clicBaustelle = await page.evaluate(() => {
        const b = [...document.querySelectorAll("button.btn-dark")].find((x) => /Baustelle/.test(x.innerText || ""));
        if (!b) return false; b.click(); return true;
      });
      o.ok(clicBaustelle, "s47c : « + Baustelle » se clique");
      await o.attendre(1200);
      const nomPose = await page.evaluate((val) => {
        const el = document.querySelector("input.k2-name");
        if (!el) return false;
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        setter.call(el, val);
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("blur", { bubbles: true }));
        return true;
      }, "P-S41-BAHNHOF-NORD");
      o.ok(nomPose, "s47c : nom « P-S41-BAHNHOF-NORD » saisi");
      await o.attendre(800);

      // Active UNIQUEMENT Lundi (jour analyse par le scenario, 07.09).
      const jourActive = await page.evaluate(() => {
        const chips = [...document.querySelectorAll("button.daychip")];
        if (!chips.length) return null;
        chips[0].click();
        return chips[0].innerText;
      });
      o.mesure("s47c_jour_active", jourActive);
      await o.attendre(1200);

      const heurePosee = await page.evaluate((val) => {
        const inputs = [...document.querySelectorAll("input.k2-in.t")];
        if (!inputs.length) return 0;
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        setter.call(inputs[0], val);
        inputs[0].dispatchEvent(new Event("input", { bubbles: true }));
        inputs[0].dispatchEvent(new Event("blur", { bubbles: true }));
        return 1;
      }, "06:00-14:30");
      o.mesure("s47c_heure_posee_nb", heurePosee);
      await o.attendre(1000);
    }

    // ============================================================
    // La ligne P-S41-BAHNHOF-NORD porte-t-elle deja du monde ce lundi
    // (« n/n » > 0/0) ? Independant du fait que le Kasten lui-meme ait
    // ete cree a ce passage ou a un passage precedent (05.09, 1er essai
    // voie4 : Kasten cree mais reste a « 0/0 », personne injecte).
    // ============================================================
    c = await corps(page);
    const idxBhf = c.indexOf("BAHNHOF-NORD");
    const finBhf = idxBhf >= 0 ? c.slice(idxBhf, idxBhf + 60) : "";
    const mDemande = finBhf.match(/(\d+)\/(\d+)/);
    o.mesure("s47c_bahnhof_nord_compteur_avant_personnes", mDemande ? mDemande[0] : finBhf);
    const dejaPersonnes = mDemande && +mDemande[2] > 0;
    // DIAGNOSTIC — pourquoi .btn-addp est introuvable : dump des boutons et
    // de la structure autour de la carte BAHNHOF-NORD.
    const diagKasten = await page.evaluate(() => {
      const carte = [...document.querySelectorAll("*")].find((el) => el.children && el.children.length && (el.className && typeof el.className === "string" && /k2|kasten|blok|block/i.test(el.className)) && /BAHNHOF-NORD/.test(el.innerText || "") && el.innerText.length < 3000);
      const boutonsAddp = document.querySelectorAll("button.btn-addp").length;
      const boutonsTousTexteMitarbeiter = [...document.querySelectorAll("button")].filter((b) => /Mitarbeiter/i.test(b.innerText || "")).map((b) => b.innerText.trim());
      const manames = document.querySelectorAll('input[list="k2-manames"]').length;
      const k2team = document.querySelectorAll(".k2-team").length;
      const daychipsEtat = [...document.querySelectorAll("button.daychip")].map((c) => ({ texte: c.innerText.trim(), classe: c.className }));
      return { boutonsAddp, boutonsTousTexteMitarbeiter, manames, k2team, daychipsEtat, carteTrouvee: !!carte, carteClasse: carte ? carte.className : null };
    });
    o.mesure("s47c_diag_kasten_dom", diagKasten);
    const diagHtml = await page.evaluate(() => {
      const cartes = [...document.querySelectorAll(".bcard.k2, .k2")];
      const carte = cartes.find((el) => /BAHNHOF-NORD/.test(el.innerText || ""));
      if (!carte) return { trouve: false, nbCartesK2: cartes.length };
      return { trouve: true, html: carte.outerHTML.slice(0, 4000) };
    });
    o.mesure("s47c_diag_kasten_html", diagHtml);
    // ------------------------------------------------------------
    //  05.09.2026 (KONF2, voie1, complement d'instrument) — LA CARTE EST
    //  REPLIEE. `creerKasten` (S16-18) referme la carte au ⌊Zuklappen⌋ des
    //  la fin de la creation ; une session FRAICHE (nouveau Chrome, nouvelle
    //  page) la retrouve donc collapsed, et `.btn-addp`/`input[list=k2-manames]`
    //  n'existent que carte OUVERTE — d'ou `boutonsAddp:0` / `carteTrouvee:false`
    //  au diagnostic ci-dessus, sur un Kasten qui EXISTE bel et bien (diag
    //  confirme). On la ROUVRE avant d'injecter, meme technique que
    //  `reouvreKasten` (s16-s17-s18-konf2-voie1.schirm.mjs) : jamais de
    //  nouvelle logique d'app, juste le geste d'ecran qui manquait ici.
    // ------------------------------------------------------------
    if (!dejaPersonnes) {
      // ------------------------------------------------------------
      //  05.09.2026 (KONF2, voie1, complement d'instrument, 3e passe) —
      //  `klickText` (gemeinsam.mjs) EST L'OUTIL EPROUVE DE LA MAISON pour
      //  ce geste exact : il ne cherche que dans les elements CLIQUABLES
      //  (button, a, [role=button]…) — `.wm-card` en fait partie
      //  (App.jsx l.3407 : `role="button"`) — et, a egalite de rendu,
      //  PREFERE LE TEXTE LE PLUS COURT qui contient la cible : precisement
      //  ce qu'il faut pour toucher LA carte, jamais un conteneur plus
      //  large qui l'engloberait. La requete maison (`.wm-name`
      //  `.textContent`) visait juste en theorie ; en pratique elle a
      //  ouvert un panneau SANS RAPPORT (verifie : « BAUSTELLEN-NAME » —
      //  probablement un onClick different porte par un ELEMENT PARENT
      //  ou VOISIN que `.wm-top` seul, sans passer par le clic NATUREL sur
      //  la carte). On confie desormais ce geste a l'outil partage.
      // ------------------------------------------------------------
      const clicCarte = await klickText(page, "BAHNHOF-NORD");
      o.mesure("s47c_kasten_reouvert_voie", clicCarte ? "klickText" : "introuvable");
      if (clicCarte) await o.attendre(1200);
      // ------------------------------------------------------------
      //  05.09.2026 (KONF2, voie1, complement d'instrument, 2e passe) —
      //  LE PANNEAU OUVERT N'EST PAS SCOPE. `reouvreKasten` (S16-18) le dit
      //  lui-meme dans son commentaire : `.wm-top` → `#k2-detail` ouvre un
      //  panneau qui n'est PLUS a l'interieur de la carte cliquee — c'est un
      //  second element, ailleurs dans le DOM. Chercher `button.btn-addp`
      //  SANS PORTEE (document entier) risquait de cibler la ligne d'un
      //  AUTRE Kasten deja visible en detail (plusieurs cartes P-KETTE-*
      //  partagees par d'autres voies peuvent l'etre simultanement) — un
      //  risque pour LEURS donnees, pas seulement une mesure fausse pour
      //  S47. On confirme la PORTEE avant tout clic : `#k2-detail` doit
      //  lui-meme porter le titre BAHNHOF-NORD.
      // ------------------------------------------------------------
      const portee = await page.evaluate(() => {
        const panneau = document.querySelector("#k2-detail");
        if (!panneau) return { trouve: false, motif: "#k2-detail absent apres clic" };
        const nomme = /BAHNHOF-NORD/.test(panneau.innerText || "");
        return { trouve: nomme, motif: nomme ? "ok" : "#k2-detail present mais ne nomme pas BAHNHOF-NORD",
          addpDansPanneau: panneau.querySelectorAll("button.btn-addp").length,
          extrait: (panneau.innerText || "").replace(/\s+/g, " ").slice(0, 300) };
      });
      o.mesure("s47c_k2detail_portee", portee);
      if (!portee.trouve) { o.mesure("s47c_noms_injectes", "ABANDON — panneau de detail non scope sur BAHNHOF-NORD, aucun clic tente pour ne pas ecrire sur le mauvais Kasten"); }
      else {
      // Chaque personne exige d'abord son propre clic « + Mitarbeiter »
      // (bouton .btn-addp DU JOUR actif — addP(bi,d), App.jsx l.4614) : la
      // ligne nait VIDE et INVISIBLE tant qu'elle n'a pas ete declaree ainsi
      // (R08/A6). Puis on remplit la DERNIERE ligne k2-manames apparue —
      // le tout SCOPE a `#k2-detail`, jamais au document entier (ci-dessus).
      const nomsInjectes = [];
      for (const m of TROUPE) {
        const clicAddP = await page.evaluate(() => {
          const panneau = document.querySelector("#k2-detail");
          if (!panneau) return "panneau_disparu";
          const btns = [...panneau.querySelectorAll("button.btn-addp")].filter((x) => x.offsetParent !== null);
          const b = btns[0];
          if (!b) return "bouton_addp_absent";
          b.click();
          return "clique";
        });
        await o.attendre(600);
        const injecte = await page.evaluate((nom) => {
          const panneau = document.querySelector("#k2-detail");
          if (!panneau) return "panneau_disparu";
          const inputs = [...panneau.querySelectorAll('input[list="k2-manames"]')].filter((i) => i.offsetParent !== null);
          const cible = inputs[inputs.length - 1];
          if (!cible) return "aucune_ligne";
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          setter.call(cible, nom);
          cible.dispatchEvent(new Event("input", { bubbles: true }));
          cible.dispatchEvent(new Event("blur", { bubbles: true }));
          return "ok";
        }, m.nom);
        nomsInjectes.push({ nom: m.nom, addp: clicAddP, resultat: injecte });
        await o.attendre(800);
      }
      o.mesure("s47c_noms_injectes", nomsInjectes);
      await o.attendre(1500);
      // ------------------------------------------------------------
      //  05.09.2026 (KONF2, voie1, complement d'instrument) — UNE ECRITURE
      //  MISE EN FILE N'EST PAS UNE ECRITURE ENVOYEE. Mesure sur les deux
      //  premiers essais : le bandeau « Wieder online … 1 wartet auf dein OK
      //  … Jetzt senden » restait affiche APRES l'injection, et le compteur
      //  du Kasten restait a 0/0 — la saisie locale (setter + Event) est
      //  bien arrivee jusqu'a la file d'attente hors-ligne de l'app, mais
      //  cette file exige un clic explicite avant de partir vers le serveur.
      //  On le donne ici ; sans lui, aucune des quatre lignes injectees
      //  n'atteint jamais la base.
      // ------------------------------------------------------------
      const clicEnvoyer = await klickText(page, "Jetzt senden");
      o.mesure("s47c_file_attente_envoyee", clicEnvoyer);
      if (clicEnvoyer) await o.attendre(1800);
      }
    }
    o.mesure("s47c_personnes_deja_presentes", !!dejaPersonnes);

    await o.attendre(1000);
    c = await corps(page);
    o.ok(c.includes("BAHNHOF-NORD"), `s47c : « P-S41-BAHNHOF-NORD » lisible au Wochenplan KW37 apres semis`);
    const quatreLisibles = TROUPE.every((m) => c.includes(m.code.replace("P-MA-", "")) || c.includes(m.nom.split("(")[1]?.replace(")", "") || m.code));
    o.mesure("s47c_wochenplan_kw37_corps_apres", c.slice(Math.max(0, c.indexOf("BAHNHOF-NORD") - 50), c.indexOf("BAHNHOF-NORD") + 500));

    // ============================================================
    // (0b) SOL — Unterkunft P-UK-HAUS-LINDEN : 3 Belegungen 07.-18.09
    // pour Kowalski/Yilmaz/Dumitru (LINDEN existe deja, vide — mesure
    // voie4-diag : « 8 Plätze, niemand untergebracht »).
    // ============================================================
    await profilWechseln(page, o, "Administrator");
    const rUk = await profilWechseln(page, o, "Unterkunft");
    o.ok(rUk.ok, `s47c : role Unterkunft actif${rUk.ok ? "" : ` — ${rUk.grund}`}`);
    const navUk = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Unterkunft");
    o.ok(navUk.ok, `s47c : Unterkunft atteint${navUk.ok ? "" : ` — ${navUk.grund}`}`);
    if (navUk.ok) {
      await o.attendre(1200);
      await klickText(page, "🏠 Unterkünfte");
      await o.attendre(1000);
      let cUk = await corps(page);
      const dejaLoge = cUk.includes("Kowalski") && cUk.includes("Dumitru");
      o.mesure("s47c_linden_deja_loge", dejaLoge);
      if (!dejaLoge) {
        for (const nom of ["Tomasz Kowalski", "Emre Yılmaz", "Ionuț Dumitru"]) {
          const clicBelegen = await page.evaluate(() => {
            const carte = [...document.querySelectorAll(".uk-karte")].find((el) => /LINDEN/.test(el.innerText || ""));
            if (!carte) return "carte_absente";
            const btn = [...carte.querySelectorAll("button")].find((b) => /belegen|einquartieren/i.test(b.innerText || "") || /belegen|einquartieren/i.test(b.title || ""));
            if (!btn) return "bouton_absent";
            btn.click();
            return "clique";
          });
          o.mesure(`s47c_clic_belegen_${nom.split(" ")[1]}`, clicBelegen);
          if (clicBelegen !== "clique") continue;
          await o.attendre(700);
          const rempli = await page.evaluate((val) => {
            const lbl = [...document.querySelectorAll("label")].find((l) => /Name \(frei/i.test(l.innerText || ""));
            const input = lbl && lbl.querySelector("input");
            if (!input) return "input_absent";
            const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
            setter.call(input, val);
            input.dispatchEvent(new Event("input", { bubbles: true }));
            input.dispatchEvent(new Event("change", { bubbles: true }));
            return "ok";
          }, nom);
          o.mesure(`s47c_beleg_nom_${nom.split(" ")[1]}`, rempli);
          const datesPosees = await page.evaluate(({ von, bis }) => {
            const labels = [...document.querySelectorAll("label")];
            const lVon = labels.find((l) => /^von/i.test((l.innerText || "").trim()));
            const lBis = labels.find((l) => /^bis/i.test((l.innerText || "").trim()));
            const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
            let n = 0;
            if (lVon) { const i = lVon.querySelector("input"); if (i) { setter.call(i, von); i.dispatchEvent(new Event("input", { bubbles: true })); i.dispatchEvent(new Event("change", { bubbles: true })); n++; } }
            if (lBis) { const i = lBis.querySelector("input"); if (i) { setter.call(i, bis); i.dispatchEvent(new Event("input", { bubbles: true })); i.dispatchEvent(new Event("change", { bubbles: true })); n++; } }
            return n;
          }, { von: "2026-09-07", bis: "2026-09-18" });
          o.mesure(`s47c_beleg_dates_${nom.split(" ")[1]}`, datesPosees);
          await o.attendre(400);
          const clicEinquartieren = await klickText(page, "Einquartieren");
          o.mesure(`s47c_clic_einquartieren_${nom.split(" ")[1]}`, clicEinquartieren);
          await o.attendre(1200);
        }
      }
      await o.attendre(800);
      cUk = await corps(page);
      o.mesure("s47c_linden_apres_semis", cUk.includes("LINDEN") ? cUk.slice(cUk.indexOf("LINDEN"), cUk.indexOf("LINDEN") + 500) : "absent");
    }

    // ============================================================
    // (0c) SOL — Fuhrpark : vehicule P-FZ-HAN-JS-412 (VW Crafter),
    // zugeordnet a Braun. Absent au sol (voie4-diag : 46 vehicules, pas
    // de « 412 »).
    // ============================================================
    await profilWechseln(page, o, "Administrator");
    const rFp = await profilWechseln(page, o, "Fuhrpark");
    o.ok(rFp.ok, `s47c : role Fuhrpark actif${rFp.ok ? "" : ` — ${rFp.grund}`}`);
    const navFzl = await naviZu(page, o, "FUHRPARK", "Fahrzeugliste");
    o.ok(navFzl.ok, `s47c : Fahrzeugliste atteint${navFzl.ok ? "" : ` — ${navFzl.grund}`}`);
    if (navFzl.ok) {
      await o.attendre(1200);
      let cFz = await corps(page);
      const dejaLa412 = cFz.includes("412");
      o.mesure("s47c_412_deja_seme", dejaLa412);
      if (!dejaLa412) {
        const clicPlus = await klickText(page, "＋ Fahrzeug hinzufügen") || await klickText(page, "+ Fahrzeug hinzufügen") || await klickText(page, "Fahrzeug hinzufügen");
        o.ok(clicPlus, "s47c : « + Fahrzeug hinzufügen » se clique");
        await o.attendre(800);
        const champsRemplis = await page.evaluate((vals) => {
          const setVal = (labelRx, val) => {
            const lbl = [...document.querySelectorAll("label.lbl")].find((l) => labelRx.test(l.textContent || ""));
            const input = lbl && lbl.querySelector("input");
            if (!input) return false;
            const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
            setter.call(input, val);
            input.dispatchEvent(new Event("input", { bubbles: true }));
            input.dispatchEvent(new Event("change", { bubbles: true }));
            return true;
          };
          return {
            kennzeichen: setVal(/Kennzeichen/i, vals.kennzeichen),
            name: setVal(/Bezeichnung/i, vals.name),
            tuev: setVal(/T.V bis/i, vals.tuev),
          };
        }, { kennzeichen: "P-FZ-HAN-JS-412", name: "VW Crafter", tuev: "2026-09-30" });
        o.mesure("s47c_412_champs_remplis", champsRemplis);
        await o.attendre(500);
        const clicSpeichern = await klickText(page, "Fahrzeug speichern");
        o.ok(clicSpeichern, "s47c : « Fahrzeug speichern » se clique");
        await o.attendre(1500);
      }
      cFz = await corps(page);
      o.ok(cFz.includes("412"), `s47c : « P-FZ-HAN-JS-412 » lisible dans Fahrzeugliste apres semis (lu present=${cFz.includes("412")})`);
    }

    // Zuordnung -412 <-> Braun
    const navFzz = await naviZu(page, o, "FUHRPARK", "Auto ↔ Mitarbeiter");
    o.ok(navFzz.ok, `s47c : Auto ↔ Mitarbeiter atteint${navFzz.ok ? "" : ` — ${navFzz.grund}`}`);
    if (navFzz.ok) {
      await o.attendre(1200);
      let cZ = await corps(page);
      const idxBraun = cZ.indexOf("Braun");
      const ligneBraun = idxBraun >= 0 ? cZ.slice(Math.max(0, idxBraun - 30), idxBraun + 150) : "absent";
      o.mesure("s47c_zuordnung_braun_avant", ligneBraun);
      const dejaZugeordnet = /Braun[^—]{0,60}412/.test(ligneBraun) || /412[^—]{0,60}Braun/.test(cZ);
      o.mesure("s47c_412_deja_zugeordnet_braun", dejaZugeordnet);
      if (!dejaZugeordnet) {
        // Chaque vehicule est sa propre carte .kf-item, avec un select
        // « Aktueller Fahrer (sofort) » qui ecrit AU CHANGE (tuZuordnen) —
        // pas de bouton « zuordnen » separe (FuhrparkBereich.jsx l.652).
        const choix = await page.evaluate(() => {
          const carte = [...document.querySelectorAll(".kf-item")].find((c) => /412/.test(c.innerText || ""));
          if (!carte) return "carte_412_absente";
          const sel = [...carte.querySelectorAll("select")].find((s) => [...s.options].some((o2) => /Braun/.test(o2.textContent || "")));
          if (!sel) return "select_fahrer_absent";
          const opt = [...sel.options].find((o2) => /Braun/.test(o2.textContent || ""));
          if (!opt) return "option_braun_absente";
          const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
          setter.call(sel, opt.value);
          sel.dispatchEvent(new Event("change", { bubbles: true }));
          return "ok:" + opt.textContent.trim();
        });
        o.mesure("s47c_choix_fahrer_412_braun", choix);
        await o.attendre(1200);
      }
      cZ = await corps(page);
      const idxBraun2 = cZ.indexOf("Braun");
      o.mesure("s47c_zuordnung_braun_apres", idxBraun2 >= 0 ? cZ.slice(Math.max(0, idxBraun2 - 30), idxBraun2 + 150) : "absent");
    }

    // ============================================================
    // (1) LE GESTE CENTRAL — Fahrgemeinschaft > Vorschläge, 07.09.2026,
    // chantier P-S41-BAHNHOF-NORD choisi explicitement (fix : la sonde
    // choisit desormais le chantier au lieu de subir le plus peuple).
    // ============================================================
    await profilWechseln(page, o, "Administrator");
    const rFg = await profilWechseln(page, o, "Fahrgemeinschaft");
    o.ok(rFg.ok, `s47c : role Fahrgemeinschaft actif${rFg.ok ? "" : ` — ${rFg.grund}`}`);
    const navFg = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Fahrgemeinschaft");
    o.ok(navFg.ok, `s47c : Fahrgemeinschaft atteint${navFg.ok ? "" : ` — ${navFg.grund}`}`);
    if (!navFg.ok) return;
    await o.attendre(1000);
    await klickText(page, "🎯 Vorschläge");
    await o.attendre(500);

    const dateReglee = await page.evaluate((iso) => {
      const input = document.querySelector('input[type="date"]');
      if (!input) return "input_date_absent";
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(input, iso);
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));
      return "ok:" + input.value;
    }, "2026-09-07");
    o.mesure("s47c_date_reglee_07_09", dateReglee);
    await o.attendre(1200);

    const bsChoisie = await page.evaluate((cherche) => {
      const sel = [...document.querySelectorAll("select")]
        .find((s) => [...s.options].some((o2) => /BAHNHOF-NORD/.test(o2.textContent || "")));
      if (!sel) return { etat: "select_baustelle_absent", options: [] };
      const options = [...sel.options].map((o2) => o2.value);
      const cible = options.find((v) => (v || "").toUpperCase().includes(cherche));
      if (!cible) return { etat: "chantier_absent_des_options", options };
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
      setter.call(sel, cible);
      sel.dispatchEvent(new Event("change", { bubbles: true }));
      return { etat: "ok", options, actif: sel.value };
    }, "BAHNHOF-NORD");
    o.mesure("s47c_baustelle_options", bsChoisie.options);
    o.mesure("s47c_baustelle_analysee", bsChoisie.actif || null);
    o.ok(bsChoisie.etat === "ok", `s47c : chantier BAHNHOF-NORD choisi avant l'analyse (etat: ${bsChoisie.etat})`);
    await o.attendre(900);

    const clicAnalyse = await klickText(page, "🔄 Analyse aktualisieren") || await klickText(page, "Analyse aktualisieren");
    o.ok(clicAnalyse, "s47c : « Analyse aktualisieren » se clique");
    await o.attendre(1800);

    const cVorschlaege = await corps(page);
    o.mesure("s47c_corps_apres_analyse", cVorschlaege.slice(0, 2500));
    const mNombre = cVorschlaege.match(/VORSCHL.GE\s*\((\d+)\)/i);
    o.mesure("s47c_nombre_vorschlaege", mNombre ? +mNombre[1] : null);
    o.ok(mNombre !== null, `s47c : le nombre de Vorschläge est LU (lu: ${mNombre ? mNombre[0] : "absent — " + cVorschlaege.slice(0, 300)})`);

    const warum = await page.evaluate(() => {
      const p = [...document.querySelectorAll(".ln-panel")].find((x) => /Nicht vorgeschlagen/i.test(x.innerText || ""));
      if (!p) return { panneau: false, zeilen: [] };
      return { panneau: true, zeilen: [...p.querySelectorAll(".drow")].map((d) => (d.innerText || "").replace(/\s+/g, " ").trim()) };
    });
    o.mesure("s47c_panneau_warum", warum);

    // Lecture des km / places du Vorschlag (attendu, decision #12 : 95,6 km
    // depuis le depart reel de Braun — PAS 83,6 km).
    const detailVorschlag = await page.evaluate(() => {
      const ligne = [...document.querySelectorAll("[class*=row],tr,.ln-card,.card")].find((el) => /BAHNHOF-NORD/.test(el.innerText || "") && /km/i.test(el.innerText || ""));
      return ligne ? (ligne.innerText || "").replace(/\s+/g, " ").trim().slice(0, 400) : null;
    });
    o.mesure("s47c_detail_vorschlag_ligne", detailVorschlag);
    const mKm = cVorschlaege.match(/(\d+[.,]\d+)\s*km/);
    o.mesure("s47c_km_lu", mKm ? mKm[0] : null);
    if (mKm) {
      const kmVal = parseFloat(mKm[1].replace(",", "."));
      o.ok(Math.abs(kmVal - 95.6) < 3, `s47c : km A/R proche de 95,6 (decision #12, depart reel du conducteur) — lu ${mKm[0]}`);
    }
    const mPlaces = cVorschlaege.match(/(\d+)\s*Pl.tze|Plätze:\s*(\d+)/i);
    o.mesure("s47c_places_lu", mPlaces ? mPlaces[0] : null);
    const boutonAblehnen = await page.evaluate(() => [...document.querySelectorAll("button")].some((b) => /ablehnen/i.test(b.innerText || "")));
    o.mesure("s47c_bouton_ablehnen_present", boutonAblehnen);
    const boutonBestaetigen = await page.evaluate(() => [...document.querySelectorAll("button")].some((b) => /best.tigen/i.test(b.innerText || "")));
    o.mesure("s47c_bouton_bestaetigen_present", boutonBestaetigen);

    // ============================================================
    // (2) CONFIRMATION du Vorschlag -> naissance de l'equipage (fgId)
    // ============================================================
    if (boutonBestaetigen) {
      const clicBest = await page.evaluate(() => {
        const b = [...document.querySelectorAll("button")].find((x) => /best.tigen/i.test(x.innerText || "") && x.offsetParent !== null);
        if (!b) return "absent"; b.click(); return "clique";
      });
      o.mesure("s47c_clic_bestaetigen", clicBest);
      await o.attendre(1500);
      const navFgListe = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Fahrgemeinschaft");
      if (navFgListe.ok) {
        await o.attendre(1000);
        await klickText(page, "👥") ; // onglet "equipes/liste" au cas ou un onglet distinct existe — sans effet si absent
        const cApresBest = await corps(page);
        o.mesure("s47c_corps_apres_bestaetigen", cApresBest.slice(0, 1500));
        const fahrerBraun = /Braun/.test(cApresBest);
        o.ok(fahrerBraun, `s47c : l'equipage confirme porte Braun comme Fahrer (lu present=${fahrerBraun})`);
      }
    }

    // ============================================================
    // (3) Wochenplan inchange (accepter le covoiturage ne cree pas de
    // Schicht supplementaire) — lecture apres coup.
    // ============================================================
    await profilWechseln(page, o, "Administrator");
    await profilWechseln(page, o, "Einsatzleitung");
    const navWp2 = await naviZu(page, o, "PLANUNG", "Wochenplan");
    if (navWp2.ok) {
      await o.attendre(1200);
      let c2 = await corps(page);
      let essai2 = 0;
      while (!/07\.09|13\.09/.test(c2) && essai2 < 8) {
        await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => x.innerText.trim() === "›"); if (b) b.click(); });
        await new Promise((r) => setTimeout(r, 900));
        c2 = await corps(page); essai2++;
      }
      o.mesure("s47c_wochenplan_apres_bestaetigen_kw37", c2.includes("BAHNHOF-NORD"));
    }
  },
};
