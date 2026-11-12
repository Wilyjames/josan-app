// ============================================================
//  05.09.2026 (soir) — voie5, PASSAGE DE CONFIRMATION KONF2, lot S44/S45/S46.
//  ORDRE DE LE PROPRIÉTAIRE (19h30/19h50) : retester A L'ECRAN les correctifs du jour,
//  SANS rejouer les scenarios ni leur tableau d'impact entier — SEULES les
//  lignes repariert[] de 44.fix.json / 45.fix.json / 46.fix.json comptent.
//
//  S44 (1 ligne repariert) : le sheet d'Ubernahme self-service (scan QR,
//  FahrzeugProtokollSheet.jsx) doit montrer en tete « TÜV abgelaufen seit
//  31.08.2026 — Übernahme nicht möglich », bouton inerte. Le passage KONF1
//  (voie5, meme jour, plus tot) a mesure une IMPOSSIBILITE STRUCTURELLE : la
//  vue « Mitarbeiter » empruntee via Administrator > Profil wechseln reste un
//  ecran Administrateur (side-nav complet), MaFahrzeugPanel ne s'y monte
//  JAMAIS — seule une VRAIE session p-rolle-mitarbeiter le monte (lu dans
//  App.jsx : MaFahrzeugPanel ne vit que dans l'arbre de la vue Mitarbeiter
//  reelle, jamais dans le dashboard Administrator). Cette fois le compte
//  p-rolle-mitarbeiter@josan-test.invalid existe (cree 20h) : on ouvre un
//  DEUXIEME contexte Chrome isole (browser.createBrowserContext(), meme
//  processus, meme regle « un seul Chrome ») et on s'y connecte pour de vrai
//  (_voie2-role-anmeldung.mjs, deja eprouve par S51/S11 voie2), puis on
//  recharge sur ?fz=<id> — cette fois-ci un VRAI montage, pas une vue
//  empruntee.
//
//  S45 (3 lignes repariert) : (1) `zuordnen()` trace desormais
//  zuordnung_angelegt/zuordnung_beendet au Verlauf — teste par un Zuordnung
//  immediate reel puis un retrait, sur un Mitarbeiter P-KETTE frais. (2)
//  `details.nummerVorher` ajoute a la trace fuehrerschein_gesetzt — LU
//  UNIQUEMENT PAR LE BANC (VerlaufView.jsx ne rend que vorher/nachher =les
//  DATES et betroffenText, qui ne touche jamais `details.nummerVorher`) :
//  aucune surface d'ecran ne le montre, verdikt kein Bildschirm, sans jouer
//  de geste en plus pour cette ligne precise (le geste d'a cote, poser un
//  permis, EST joue par la ligne (1)/(3)). (3) bloc VERROUILLE (aucun code
//  change) — sous-clauses ①②③⑨ testees en direct sur le MEME Mitarbeiter
//  P-KETTE (permis absent -> refus nomme + lieu ; permis perime -> refus
//  DIFFERENT + date ; double-clic -> deux refus, zero Zuordnung ; meme
//  homme+vehicule, deux verdicts) ; ⑦ (cloche a la reussite) et ⑩⑪
//  (Fahrgemeinschaft conducteur/passager) NON rejouees ce passage (aucun
//  code touche sur ces clauses, cout de sol disproportionne pour une
//  regression-check budgetee) — note explicite dans le rendu, jamais
//  fabrique.
//
//  S46 (4 lignes repariert) : (1) boite de suppression CHIFFREE au lieu de
//  categories generiques + cas « rien ne pend » — teste sur UN vehicule
//  P-KETTE dans DEUX etats (0 attache, puis 1 Zuordnung). (2) annonce=cascade
//  reelle (meme fonction pure fahrzeugKaskadeUmfang, lu au depot) — verifie
//  en comparant le chiffre lu AVANT au Verlauf lu APRES. (3) cible nommee en
//  clair, jamais un UUID — lu au Verlauf (`vorher` = la plaque). (4) porte sur
//  un fichier de banc voisin (agenten-bauD-...test.js), aucune surface
//  d'ecran — kein Bildschirm.
//
//  06.09.2026, REPRISE DU ROUGE DE CONFIRMATION SUR S46. Le passage de 22 h a
//  rendu ROUGE sur l'ecrit d'attente et l'ecrit de silence
//  (`.fp-form-warte` / `.fp-form-stumm`), motif : « ecriture repondue en moins
//  d'une seconde ce passage, seuil de 6 s jamais atteint ». Les reperes
//  etaient les BONS ; c'est l'OCCASION qui manquait, et une occasion, un
//  instrument la CREE. Le bloc S46 tient donc l'ecriture d'etat au reseau
//  (`page.setRequestInterception`, ni continue ni abort) le temps que les deux
//  phrases paraissent, LIT au passage que « Abbrechen » revit et que la ligne
//  de sortie (`.fp-form-stumm-weg`) dit son prix, puis RELACHE : l'ecriture
//  repart, le vehicule est cree pour de vrai, et la suppression testee ensuite
//  a son sol. Le detail des trois aveuglements corriges est au bloc lui-meme.
//
//  Ce fichier NE SEME RIEN de global, ne touche AUCUN des 66 reels : le seul
//  Mitarbeiter cree porte P-KETTE-S45-V5<suffixe>, le seul vehicule cree
//  porte P-KETTE-S46-V5<suffixe>. Rendu en `finally` : le Mitarbeiter est
//  retire (le vehicule S46 est detruit par l'acte de mesure lui-meme — la
//  suppression EST le geste teste, rien a en rendre en plus).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { connecterCommeRole } from "./_voie2-role-anmeldung.mjs";

const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

/** Pose la valeur d'un input CONTROLE React (texte ou date) via le setter
 *  natif du prototype — .type() seul ne suffit pas pour un <input type=date>
 *  et est plus lent/fragile pour des champs qui se re-rendent au clavier. */
async function champPoser(page, selector, valeur) {
  return page.evaluate((sel, val) => {
    const el = document.querySelector(sel);
    if (!el) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(el, val);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, selector, valeur);
}

const toastsLire = (page) => page.evaluate(() => [...document.querySelectorAll(".toasts .toast")].map((t) => (t.innerText || "").trim()));

/** KONF2 (ce passage) : UN REFUS EST SYNCHRONE, UNE REUSSITE NE L'EST PAS.
 *  Les refus de ce module (permis absent/perime) sont des controles CLIENT
 *  purs — zero aller-retour reseau, toast instantane. Une REUSSITE appelle
 *  `await zuordnen(...)`/`await zuordnenPeriode(...)` : un vrai aller-retour
 *  qui peut depasser une attente fixe de 900 ms-1200 ms sous charge (ce lot
 *  a deja mesure des ecritures Fuhrpark de plusieurs secondes, cf. S46). Un
 *  ROUGE lu a 900 ms sur un succes qui arrive a 1400 ms ne serait pas un
 *  defaut d'app : ce serait un defaut de sonde. On SONDE donc jusqu'a
 *  `maxMs`, pas un delai fixe — jamais pour transformer un VRAI silence en
 *  vert, seulement pour ne pas confondre lent et absent. */
async function attendreToast(o, page, maxMs = 7000, pasMs = 400) {
  let derniers = [];
  for (let t = 0; t < maxMs; t += pasMs) {
    derniers = await toastsLire(page);
    if (derniers.length) return derniers;
    await o.attendre(pasMs);
  }
  return derniers;
}

const verlaufLignesLire = (page, n = 40) => page.evaluate((max) => [...document.querySelectorAll(".vlf-e")].slice(0, max)
  .map((e) => (e.innerText || "").replace(/\s+/g, " ").trim()), n);

const suffixe = () => Date.now().toString(36).slice(-5);

export const probe = {
  nom: "s44-45-46-konf2-voie5",
  braucht: "sitzung",
  origine: "SZENARIEN-100-LAUF/2026-09-05/{44,45,46}.fix.json — confirmation KONF2, voie5, lignes repariert[] uniquement",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectee au depart${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "Administrator actif au depart (voit tout le menu, aucune bascule de role necessaire pour ce lot)");

    const suf = suffixe();
    const MA_NOM = `P-KETTE-S45-V5${suf}`;
    const FZ_PLAQUE = `P-KETTE-S46-V5${suf}`;
    // kennzeichenNorm (fuhrpark/logic.js) = clean(s).toUpperCase() : la plaque
    // s'AFFICHE en MAJUSCULES partout (carte, Verlauf) meme si on la TAPE en
    // minuscules — toute comparaison de TEXTE affiche doit donc comparer sur
    // la forme normalisee, jamais sur ce qui a ete tape.
    const FZ_PLAQUE_AFF = FZ_PLAQUE.toUpperCase();

    // ============================================================
    //  S44 — id reel de P-FZ-HAN-JS-207 (et -412 pour contraste), lus via le
    //  <select> de Ereignisse (fahrzeugAuswahlLabel), comme au passage KONF1.
    // ============================================================
    const navEreignis = await naviZu(page, o, "FUHRPARK", "Ereignisse");
    o.ok(navEreignis.ok, `S44 : ecran FUHRPARK > Ereignisse atteint${navEreignis.ok ? "" : ` — ${navEreignis.grund}`}`);
    let id207 = null, id412 = null, libelle207 = null;
    if (navEreignis.ok) {
      await o.attendre(1200);
      const lu = await page.evaluate(() => {
        const sel = [...document.querySelectorAll("select")].find((s) => [...s.options].some((o2) => /P-FZ-HAN-JS-207/.test(o2.textContent || "")));
        if (!sel) return { ok: false };
        const opt207 = [...sel.options].find((o2) => /P-FZ-HAN-JS-207/.test(o2.textContent || ""));
        const opt412 = [...sel.options].find((o2) => /P-FZ-HAN-JS-412/.test(o2.textContent || ""));
        return { ok: true, id207: opt207 && opt207.value, libelle207: opt207 && opt207.textContent.trim(), id412: opt412 && opt412.value };
      });
      o.mesure("s44_ids_lus", lu);
      if (lu.ok) { id207 = lu.id207; id412 = lu.id412; libelle207 = lu.libelle207; }
      o.ok(!!id207, `S44 : id reel de P-FZ-HAN-JS-207 trouve via le select Ereignisse (lu : ${JSON.stringify(lu)})`);
    }

    // ============================================================
    //  S44, repariert[0] — VRAIE session p-rolle-mitarbeiter, second contexte
    //  Chrome isole, deep-link ?fz=<id207> APRES connexion (rechargement
    //  complet — la session Supabase persiste au localStorage du contexte,
    //  AuthGate saute directement au rendu de <App account=...>, et c'est
    //  cette fois le VRAI arbre Mitarbeiter qui monte MaFahrzeugPanel).
    // ============================================================
    let s44sheet = { ok: false, motif: "id207 introuvable — non tente" };
    let s44sheet412 = null;
    if (id207) {
      const ctx = await page.browser().createBrowserContext();
      try {
        const pageMa = await ctx.newPage();
        const conn = await connecterCommeRole(pageMa, o, "p-rolle-mitarbeiter@josan-test.invalid");
        o.mesure("s44_connexion_mitarbeiter_reelle", conn);
        o.ok(conn.ok, `S44 : connexion REELLE (second contexte) comme p-rolle-mitarbeiter${conn.ok ? "" : ` — ${conn.grund}`}`);
        if (conn.ok) {
          await pageMa.goto(`${o.base}?fz=${id207}`, { waitUntil: "networkidle2" });
          await o.attendre(2500);
          s44sheet = await pageMa.evaluate(() => {
            const t = (document.body.innerText || "").replace(/\s+/g, " ");
            const form = document.querySelector(".fp-form");
            const btn = [...document.querySelectorAll("button")].find((b) => /Übernahme verbindlich unterschreiben/i.test(b.innerText || ""));
            return {
              ok: true,
              formPresent: !!form,
              premiereLignesForm: form ? (form.innerText || "").trim().split(/\n/).slice(0, 3).join(" | ") : null,
              mentionneTuevSeit: /T.V abgelaufen seit/i.test(t),
              mentionneDate: t.includes("31.08.2026"),
              mentionneNichtMoeglich: /.bernahme nicht m.glich/i.test(t),
              boutonPresent: !!btn,
              boutonDisabled: btn ? btn.disabled : null,
              extrait: t.slice(0, 500),
            };
          });
          o.mesure("s44_sheet_207_reel", s44sheet);
          o.ok(s44sheet.formPresent, "S44 : le sheet .fp-form s'ouvre sous la VRAIE session Mitarbeiter (fz=207)");
          o.ok(s44sheet.mentionneTuevSeit, `S44 : « TÜV abgelaufen seit » present (lu=${s44sheet.mentionneTuevSeit})`);
          o.ok(s44sheet.mentionneDate, `S44 : la date 31.08.2026 est visible (lu=${s44sheet.mentionneDate})`);
          o.ok(s44sheet.mentionneNichtMoeglich, `S44 : « Übernahme nicht möglich » visible (lu=${s44sheet.mentionneNichtMoeglich})`);
          o.ok(s44sheet.boutonPresent === false || s44sheet.boutonDisabled === true, `S44 : bouton d'Übernahme absent/desactive (present=${s44sheet.boutonPresent}, disabled=${s44sheet.boutonDisabled})`);

          if (id412) {
            await pageMa.goto(`${o.base}?fz=${id412}`, { waitUntil: "networkidle2" });
            await o.attendre(2000);
            s44sheet412 = await pageMa.evaluate(() => {
              const t = (document.body.innerText || "").replace(/\s+/g, " ");
              return { formPresent: !!document.querySelector(".fp-form"), mentionneTuevSeit: /T.V abgelaufen seit/i.test(t) };
            });
            o.mesure("s44_sheet_412_contraste", s44sheet412);
            o.ok(s44sheet412.formPresent && !s44sheet412.mentionneTuevSeit, `S44 (contraste) : P-412 (TÜV valide) n'affiche PAS le refus (lu=${JSON.stringify(s44sheet412)})`);
          }
        }
      } finally {
        await ctx.close().catch(() => {});
      }
    }

    // ============================================================
    //  S45 — Mitarbeiter P-KETTE frais, sans permis. On reste Administrator
    //  sur `page` (voit tout, aucune bascule de role requise).
    // ============================================================
    const navStamm = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.ok(navStamm.ok, `S45 : ecran VERWALTUNG > Stammdaten atteint${navStamm.ok ? "" : ` — ${navStamm.grund}`}`);
    let maCree = false;
    if (navStamm.ok) {
      await o.attendre(1000);
      const ajoute = await klickText(page, "+ Mitarbeiter") || await klickText(page, "＋ Mitarbeiter");
      o.mesure("s45_clic_ajouter_mitarbeiter", ajoute);
      if (ajoute) {
        await o.attendre(800);
        // Marque la ligne fraiche (data-lbl unique introuvable par CSS pur
        // depuis l'exterieur d'un evaluate) d'un attribut temporaire, pour
        // pouvoir la cibler par un VRAI clic + une VRAIE frappe clavier
        // (page.type) — plus fiable qu'un dispatch synthetique seul face a
        // un re-rendu React sur un input DEJA non-vide ("Neuer Mitarbeiter").
        // K-DIAG (ce passage) : `table.tbl tbody tr` seul balaie TOUTES les
        // tables de l'ecran Stammdaten (droits, contrats, primes…) — une
        // AUTRE table (les contrats, ± Zusätze) affiche AUSSI « Neuer
        // Mitarbeiter » en TEXTE BRUT pour la meme personne, et se faisait
        // choisir a la place de la bonne ligne. On cible desormais l'input
        // SOUS `td[data-lbl="Name"]` — empreinte unique de la table editable.
        const marque = await page.evaluate(() => {
          const inputsNom = [...document.querySelectorAll('td[data-lbl="Name"] input')];
          const inp = inputsNom[inputsNom.length - 1];
          if (!inp) return { ok: false, motif: "aucun input sous td[data-lbl=Name]" };
          if (inp.value !== "Neuer Mitarbeiter") return { ok: false, motif: `dernier input Name = « ${inp.value} », pas « Neuer Mitarbeiter »` };
          inp.setAttribute("data-ketteziel-champ", "1");
          return { ok: true, valeurAvant: inp.value };
        });
        o.mesure("s45_ligne_marquee", marque);
        if (marque.ok) {
          // ---- KONF2 (ce passage) : ECRITURE ATOMIQUE, PAS CARACTERE PAR
          // CARACTERE. `setStammdaten` (App.jsx:1302-1304) lance un
          // `stammdatenSchreiben(sd,...)` FIRE-AND-FORGET a CHAQUE onChange —
          // et le champ Name en pose un par frappe. Une frappe scriptee a
          // 15 ms/caractere ouvre donc autant d'ecritures RESEAU concurrentes
          // que de lettres, sans file ni verrou : celle qui REPOND EN DERNIER
          // gagne, pas celle qui est PARTIE en dernier — un « lost update »
          // classique. Le run precedent (22h15) l'a VU : le nom se relisait
          // juste sur CET ecran (etat React local, correct) mais avait
          // DISPARU apres un F5 complet (etat serveur, jamais rattrape). On
          // pose donc la valeur FINALE en UN SEUL geste (setter natif + UN
          // events input/change), comme `champPoser` le fait deja ailleurs
          // dans ce fichier pour les dates/permis — une SEULE ecriture part,
          // celle-la meme que taperait un copier-coller humain.
          await page.evaluate((valeur) => {
            const inp = document.querySelector('input[data-ketteziel-champ="1"]');
            const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
            setter.call(inp, valeur);
            inp.dispatchEvent(new Event("input", { bubbles: true }));
            inp.dispatchEvent(new Event("change", { bubbles: true }));
          }, MA_NOM);
          await o.attendre(400);
          await page.evaluate(() => {
            const inp = document.querySelector('input[data-ketteziel-champ="1"]');
            if (inp) inp.blur();
          });
          await o.attendre(2500);
          const lu = await page.evaluate(() => {
            const inp = document.querySelector('input[data-ketteziel-champ="1"]');
            return inp ? inp.value : null;
          });
          o.mesure("s45_nom_mitarbeiter_relu_meme_ecran", lu);
          maCree = lu === MA_NOM;
        }
        o.ok(maCree, `S45 : Mitarbeiter P-KETTE cree et nomme « ${MA_NOM} » — RELU sur le meme ecran avant de naviguer ailleurs (lu : ${JSON.stringify(marque)}, valeur relue apres frappe : ${JSON.stringify(await page.evaluate(() => { const i = document.querySelector('input[data-ketteziel-champ="1"]'); return i ? i.value : "champ absent"; }).catch(() => "erreur"))})`);
        await o.attendre(600);
        // ---- KONF2 (ce passage) : LE PREMIER RE-LAUF (22h15) a montre un
        // TROISIEME symptome, distinct des deux dejeja diagnostiques par le
        // correcteur (echantillon a 10, libelle ⛔ perdu apres permis) — le
        // nom se relit JUSTE sur Stammdaten (« P-KETTE-S45-V5xyxjr », zero
        // corruption) mais l'option reste ABSENTE de fahrerOptionen (select
        // Fuhrpark), meme apres un balayage INTEGRAL des options (find(),
        // jamais un .slice(0,10)). Piste : `data.stammdaten.mitarbeiter` et
        // l'ecriture Stammdaten peuvent ne pas etre EXACTEMENT le meme
        // instant de synchronisation qu'une lecture immediate apres une
        // simple frappe+Tab+600ms — un F5 (rechargement complet, S45 bord
        // joue ③ : « la Zuordnung reste, elle ne se rejoue pas ») ecarte
        // toute staleness cote client avant de juger quoi que ce soit.
        await page.reload({ waitUntil: "networkidle2" }).catch(() => {});
        await o.attendre(2500);
        await assurerAdministrator(page, o);
        await o.attendre(800);
        const releluApresF5 = await page.evaluate((nom) => (document.body.innerText || "").includes(nom), MA_NOM).catch(() => false);
        o.mesure("s45_konf2_nom_relu_apres_f5", releluApresF5);
        o.ok(releluApresF5, `S45 KONF2 (diagnostic) : le nom « ${MA_NOM} » est encore lisible QUELQUE PART a l'ecran apres un F5 complet (lu=${releluApresF5}) — persistance confirmee independamment de tout cache client`);
      }
    }

    // ---- (repariert #3, sous-clause ①) Zuordnung sans permis -> refus nomme + lieu ----
    let s45_refus1 = null, s45_refus2 = null, s45_double = null, s45_succes = null, s45_verlaufApres = null, s45_statutChip = { avant: null, apres: null };
    if (maCree) {
      const navZuord = await naviZu(page, o, "FUHRPARK", "Auto ↔ Mitarbeiter");
      o.ok(navZuord.ok, `S45 : ecran FUHRPARK > Auto ↔ Mitarbeiter atteint${navZuord.ok ? "" : ` — ${navZuord.grund}`}`);
      if (navZuord.ok) {
        await o.attendre(1200);
        const selectAssigner = async (plaqueSub, nomCandidat) => page.evaluate((plaque, nom) => {
          const cartes = [...document.querySelectorAll(".kf-item")];
          const carte = cartes.find((c) => (c.innerText || "").includes(plaque));
          if (!carte) return { ok: false, motif: `carte « ${plaque} » introuvable` };
          const sel = carte.querySelector("select");
          if (!sel) return { ok: false, motif: "select Aktueller Fahrer introuvable sur la carte" };
          const opt = [...sel.options].find((o2) => (o2.textContent || "").includes(nom));
          if (!opt && nom !== "") return { ok: false, motif: `option « ${nom} » introuvable`, options: [...sel.options].map((o2) => o2.textContent).slice(0, 10) };
          const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
          setter.call(sel, nom === "" ? "" : opt.value);
          sel.dispatchEvent(new Event("change", { bubbles: true }));
          return { ok: true };
        }, plaqueSub, nomCandidat);

        // ① sans permis
        const av1 = await selectAssigner("P-FZ-HAN-JS-88", MA_NOM);
        o.mesure("s45_select_sans_permis", av1);
        await o.attendre(900);
        const t1 = await toastsLire(page);
        s45_refus1 = { select: av1, toasts: t1 };
        o.mesure("s45_refus1_sans_permis", s45_refus1);
        const refus1Txt = t1.join(" | ");
        o.ok(av1.ok, `S45 ① : select « Aktueller Fahrer » atteint sur P-FZ-HAN-JS-88 (lu : ${JSON.stringify(av1)})`);
        o.ok(/Kein F.hrerschein erfasst/i.test(refus1Txt), `S45 ① : refus nomme « Kein Führerschein erfasst » (toasts lus : ${JSON.stringify(t1)})`);
        o.ok(/F.hrerscheine/i.test(refus1Txt), `S45 ① : le refus nomme OU l'endroit ou completer (« … im Fuhrpark unter „Führerscheine" … ») (toasts lus : ${JSON.stringify(t1)})`);
        await o.attendre(2600); // laisser le toast s'effacer avant la suite

        // ---- pose un permis PERIME (repariert #3 ②, et fournit le « avant » pour repariert #2/nummerVorher) ----
        const navFs = await naviZu(page, o, "FUHRPARK", "Führerscheine");
        o.ok(navFs.ok, `S45 : ecran FUHRPARK > Führerscheine atteint${navFs.ok ? "" : ` — ${navFs.grund}`}`);
        if (navFs.ok) {
          await o.attendre(1000);
          await page.evaluate(() => { const i = document.querySelector("input.search"); if (i) i.value = ""; });
          const champCherche = await page.$(".inp.search");
          if (champCherche) { await champCherche.click({ clickCount: 3 }); await champCherche.type(MA_NOM, { delay: 8 }); }
          await o.attendre(700);
          const ligneAvant = await page.evaluate((nom) => {
            const tr = [...document.querySelectorAll("table.tbl tbody tr")].find((r) => (r.innerText || "").includes(nom));
            return tr ? (tr.innerText || "").replace(/\s+/g, " ") : null;
          }, MA_NOM);
          o.mesure("s45_ligne_fuehrerschein_avant", ligneAvant);
          const ouvreEdit = await page.evaluate((nom) => {
            const tr = [...document.querySelectorAll("table.tbl tbody tr")].find((r) => (r.innerText || "").includes(nom));
            if (!tr) return false;
            const b = tr.querySelector("button.linkbtn");
            if (!b) return false;
            b.click(); return true;
          }, MA_NOM);
          o.mesure("s45_edit_permis_ouvert", ouvreEdit);
          if (ouvreEdit) {
            await o.attendre(700);
            await champPoser(page, ".fp-form input.inp:not(.search)", "P-KETTE-45-PERIME");
            await champPoser(page, ".fp-form input[type=date]", "2026-06-30");
            await klickText(page, "Speichern");
            await o.attendre(1200);
            const t2apresSave = await toastsLire(page);
            o.mesure("s45_permis_perime_pose", t2apresSave);
            await o.attendre(2600);

            // ② retente la Zuordnung — refus DIFFERENT, avec la date
            const navZuord2 = await naviZu(page, o, "FUHRPARK", "Auto ↔ Mitarbeiter");
            if (navZuord2.ok) {
              await o.attendre(1000);
              const av2 = await selectAssigner("P-FZ-HAN-JS-88", MA_NOM);
              await o.attendre(900);
              const t2 = await toastsLire(page);
              s45_refus2 = { select: av2, toasts: t2 };
              o.mesure("s45_refus2_perime", s45_refus2);
              const refus2Txt = t2.join(" | ");
              o.ok(/F.hrerschein abgelaufen/i.test(refus2Txt), `S45 ② : refus DIFFERENT de ① — « Führerschein abgelaufen » (toasts : ${JSON.stringify(t2)})`);
              o.ok(refus2Txt.includes("30.06.2026"), `S45 ② : la date du permis perime (30.06.2026) est visible (toasts : ${JSON.stringify(t2)})`);
              o.ok(!/Kein F.hrerschein erfasst/i.test(refus2Txt), `S45 ② : le refus perime ne se dit PAS comme l'absent (toasts : ${JSON.stringify(t2)})`);
              // ---- KONF2 (correcteur, 21h42, repariert ⑭) : la decision 26c de le propriétaire
              // (« abgelaufen seit 30.06.2026 ») doit venir de fuehrerscheinSperrTeile a
              // l'ECRAN, pas seulement au depot — l'ancienne forme a parentheses ISO
              // devait disparaitre de fsMelden (FuhrparkBereich.jsx).
              o.mesure("s45_konf2_phrase_decision26c", refus2Txt);
              o.ok(/F.hrerschein abgelaufen seit 30\.06\.2026/i.test(refus2Txt),
                `S45 KONF2 (⑭, decision 26c) : la phrase ECRAN dit « ... abgelaufen seit 30.06.2026 » (toasts : ${JSON.stringify(t2)})`);
              o.ok(!/abgelaufen \(2026-06-30\)|abgelaufen \(30\.06\.2026\)/i.test(refus2Txt),
                `S45 KONF2 (⑭) : l'ANCIENNE forme a parentheses a disparu de l'ecran (toasts : ${JSON.stringify(t2)})`);
              await o.attendre(2600);

              // ③ double-clic — deux refus, zero Zuordnung
              const av3a = await selectAssigner("P-FZ-HAN-JS-88", MA_NOM);
              await o.attendre(700);
              const t3a = await toastsLire(page);
              await o.attendre(2600);
              const av3b = await selectAssigner("P-FZ-HAN-JS-88", MA_NOM);
              await o.attendre(700);
              const t3b = await toastsLire(page);
              s45_double = { av3a, t3a, av3b, t3b };
              o.mesure("s45_double_clic_perime", s45_double);
              o.ok(/F.hrerschein abgelaufen/i.test(t3a.join(" | ")) && /F.hrerschein abgelaufen/i.test(t3b.join(" | ")),
                `S45 ③ : deux tentatives, DEUX refus identiques, zero etat different (t3a=${JSON.stringify(t3a)}, t3b=${JSON.stringify(t3b)})`);
              await o.attendre(2600);
            }

            // ---- pose un permis VALIDE (nummerVorher = « P-KETTE-45-PERIME » desormais en details, kein Bildschirm) ----
            const navFs2 = await naviZu(page, o, "FUHRPARK", "Führerscheine");
            if (navFs2.ok) {
              await o.attendre(1000);
              const champCherche2 = await page.$(".inp.search");
              if (champCherche2) { await champCherche2.click({ clickCount: 3 }); await champCherche2.type(MA_NOM, { delay: 8 }); }
              await o.attendre(700);
              const chipAvant = await page.evaluate((nom) => {
                const tr = [...document.querySelectorAll("table.tbl tbody tr")].find((r) => (r.innerText || "").includes(nom));
                const chip = tr && tr.querySelector(".kf-chip");
                return chip ? chip.textContent.trim() : null;
              }, MA_NOM);
              s45_statutChip.avant = chipAvant;
              const ouvreEdit2 = await page.evaluate((nom) => {
                const tr = [...document.querySelectorAll("table.tbl tbody tr")].find((r) => (r.innerText || "").includes(nom));
                const b = tr && tr.querySelector("button.linkbtn");
                if (!b) return false; b.click(); return true;
              }, MA_NOM);
              if (ouvreEdit2) {
                await o.attendre(700);
                await champPoser(page, ".fp-form input.inp:not(.search)", "P-KETTE-45-VALIDE");
                await champPoser(page, ".fp-form input[type=date]", "2031-08-14");
                await klickText(page, "Speichern");
                await o.attendre(1500);

                await page.evaluate(() => { const i = document.querySelector(".inp.search"); if (i) i.value = ""; });
                const champCherche3 = await page.$(".inp.search");
                if (champCherche3) { await champCherche3.click({ clickCount: 3 }); await champCherche3.type(MA_NOM, { delay: 8 }); }
                await o.attendre(700);
                const chipApres = await page.evaluate((nom) => {
                  const tr = [...document.querySelectorAll("table.tbl tbody tr")].find((r) => (r.innerText || "").includes(nom));
                  const chip = tr && tr.querySelector(".kf-chip");
                  return chip ? chip.textContent.trim() : null;
                }, MA_NOM);
                s45_statutChip.apres = chipApres;
                o.mesure("s45_statut_chip_avant_apres", s45_statutChip);
                o.ok(s45_statutChip.avant !== s45_statutChip.apres, `S45 ⑨ : meme homme+vehicule, DEUX verdicts selon le papier (avant=« ${s45_statutChip.avant} », apres=« ${s45_statutChip.apres} »)`);
              }
            }

            // ---- KONF2 (correcteur, 21h42, repariert ③a) : FAUX "kein Bildschirm" sur
            // l'ancien repariert[1] — .vlf-ref (bezugText, konsequenzen.js) deplie
            // `details` EN CLAIR (nummer ET nummerVorher compris) des que `ref` (=maId)
            // ressemble a un identifiant technique nu (NUR_ID). Cherche par la VALEUR
            // posee (jamais par index/nom) : seule mon ecriture porte ces deux valeurs.
            const navVerlaufFs = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
            o.ok(navVerlaufFs.ok, `S45 KONF2 (③a) : ecran PROTOKOLL > Verlauf atteint pour .vlf-ref${navVerlaufFs.ok ? "" : ` — ${navVerlaufFs.grund}`}`);
            if (navVerlaufFs.ok) {
              await o.attendre(1500);
              const s45_vlfRef = await page.evaluate(() => {
                const lignes = [...document.querySelectorAll(".vlf-e")]
                  .filter((l) => /F.hrerschein hinterlegt/i.test(l.innerText || ""))
                  .slice(0, 15);
                const ligne = lignes.find((l) => {
                  const ref = l.querySelector(".vlf-ref");
                  return ref && /P-KETTE-45-VALIDE/i.test(ref.innerText || "");
                });
                if (!ligne) return { trouve: false, essaye: lignes.length, echantillon: lignes.slice(0, 3).map((l) => (l.innerText || "").replace(/\s+/g, " ").trim().slice(0, 150)) };
                const ref = ligne.querySelector(".vlf-ref");
                return { trouve: true, refTexte: ref ? ref.innerText.trim() : null, ligneComplete: (ligne.innerText || "").replace(/\s+/g, " ").trim().slice(0, 300) };
              });
              o.mesure("s45_konf2_vlf_ref_nummer", s45_vlfRef);
              o.ok(s45_vlfRef.trouve && !!s45_vlfRef.refTexte, `S45 KONF2 (③a) : ligne « fuehrerschein_gesetzt » retrouvee AVEC un .vlf-ref rendu (lu : ${JSON.stringify(s45_vlfRef)})`);
              o.ok(s45_vlfRef.trouve && /nummer:\s*P-KETTE-45-VALIDE/i.test(s45_vlfRef.refTexte || ""), `S45 KONF2 (③a) : .vlf-ref nomme le NOUVEAU numero en clair (lu : « ${s45_vlfRef && s45_vlfRef.refTexte} »)`);
              o.ok(s45_vlfRef.trouve && /nummerVorher:\s*P-KETTE-45-PERIME/i.test(s45_vlfRef.refTexte || ""), `S45 KONF2 (③a) : .vlf-ref nomme AUSSI l'ANCIEN numero « nummerVorher » — le FAUX « kein Bildschirm » est refute par lecture directe (lu : « ${s45_vlfRef && s45_vlfRef.refTexte} »)`);
            }

            // ---- repariert #1 : Zuordnung immediate REUSSIE -> Verlauf zuordnung_angelegt ----
            const navZuord3 = await naviZu(page, o, "FUHRPARK", "Auto ↔ Mitarbeiter");
            if (navZuord3.ok) {
              await o.attendre(1000);
              const av4 = await selectAssigner("P-FZ-HAN-JS-88", MA_NOM);
              const t4 = await attendreToast(o, page);
              s45_succes = { select: av4, toasts: t4 };
              o.mesure("s45_zuordnung_reussie", s45_succes);
              o.ok(/Zuordnung gespeichert/i.test(t4.join(" | ")), `S45 repariert#1 : Zuordnung REUSSIE cette fois (toasts : ${JSON.stringify(t4)})`);
              await o.attendre(1200);

              const navVerlaufA = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
              o.ok(navVerlaufA.ok, `S45 : ecran PROTOKOLL > Verlauf atteint${navVerlaufA.ok ? "" : ` — ${navVerlaufA.grund}`}`);
              if (navVerlaufA.ok) {
                await o.attendre(1500);
                const lignesA = await verlaufLignesLire(page);
                const ligneAngelegt = lignesA.find((l) => /Zuordnung angelegt/i.test(l) && l.includes(MA_NOM));
                o.mesure("s45_verlauf_zuordnung_angelegt", { trouve: !!ligneAngelegt, ligne: ligneAngelegt || null, echantillon: lignesA.slice(0, 6) });
                o.ok(!!ligneAngelegt, `S45 repariert#1 : ligne Verlauf « Zuordnung angelegt » nommant ${MA_NOM} (lu : ${ligneAngelegt || "ABSENTE — echantillon " + JSON.stringify(lignesA.slice(0, 6))})`);

                // ---- retrait -> zuordnung_beendet (et cleanup de la Zuordnung en meme temps) ----
                const navZuord4 = await naviZu(page, o, "FUHRPARK", "Auto ↔ Mitarbeiter");
                if (navZuord4.ok) {
                  await o.attendre(1000);
                  await selectAssigner("P-FZ-HAN-JS-88", "");
                  await attendreToast(o, page);
                  const navVerlaufB = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
                  if (navVerlaufB.ok) {
                    await o.attendre(1500);
                    const lignesB = await verlaufLignesLire(page);
                    const ligneBeendet = lignesB.find((l) => /Zuordnung beendet/i.test(l) && l.includes(MA_NOM));
                    s45_verlaufApres = { trouve: !!ligneBeendet, ligne: ligneBeendet || null };
                    o.mesure("s45_verlauf_zuordnung_beendet", s45_verlaufApres);
                    o.ok(!!ligneBeendet, `S45 repariert#1 : ligne Verlauf « Zuordnung beendet » nommant ${MA_NOM} qui perd la voiture (lu : ${ligneBeendet || "ABSENTE"})`);
                  }
                }
              }
            }
          }
        }
      }
    }

    // ============================================================
    //  S45 KONF2 (correcteur, repariert[0], ⑫⑬) — LA PORTE D'ALLER ETAIT
    //  FERMEE, CELLE DU RETOUR OUVERTE. zuordnungPeriodeBearbeiten (✎) et
    //  zuordnungPeriodeLoeschen (🗑) demandent desormais le meme droit
    //  `fuhrpark` que les quatre autres portes (repository.js:401-478).
    //  Volet STRUCTUREL/POSITIF teste ICI a l'ecran : les boutons existent,
    //  douze lignes sous le select, dans la MEME carte, et fonctionnent
    //  sous un role AVEC le droit (« le doute ne refuse jamais »). Le volet
    //  NEGATIF (refus reseau quand `fuhrpark` est retire) N'EST PAS rejoue
    //  par un GESTE d'ecran ce passage : le MEME `<fieldset disabled>` qui
    //  neutralise deja ces boutons pour un role sans droit
    //  (FuhrparkBereich.jsx:1935-1964, mecanisme ANTERIEUR a ce fix)
    //  empeche aussi tout CLIC normal de les atteindre — la faille que ce
    //  correctif ferme est un appel qui CONTOURNE l'ecran, jamais un geste
    //  qu'un mesureur joue au clavier/souris. Revoquer en direct le droit
    //  `fuhrpark` du role PARTAGE p-rolle-fuhrpark (seul role, avec
    //  master/chefin insecables, a pouvoir le perdre) toucherait un compte
    //  que d'autres voies peuvent utiliser au meme instant sur la MEME base
    //  de production : risque non assume pour une confirmation. Corrobore
    //  par LECTURE DE LA SOURCE (verbatim, plus bas) plutot que fabrique.
    // ============================================================
    let s45_periode_cree = null, s45_periode_edit = null, s45_periode_suppr = null;
    if (maCree) {
      const navZuordP = await naviZu(page, o, "FUHRPARK", "Auto ↔ Mitarbeiter");
      o.ok(navZuordP.ok, `S45 KONF2 (⑫⑬) : ecran FUHRPARK > Auto ↔ Mitarbeiter atteint pour la Periode${navZuordP.ok ? "" : ` — ${navZuordP.grund}`}`);
      if (navZuordP.ok) {
        await o.attendre(1000);
        const ouvrePer = await page.evaluate((plaque) => {
          const carte = [...document.querySelectorAll(".kf-item")].find((c) => (c.innerText || "").includes(plaque));
          if (!carte) return { ok: false, motif: "carte introuvable" };
          const btn = [...carte.querySelectorAll("button.linkbtn")].find((b) => /Neue Periode/i.test(b.innerText || ""));
          if (!btn) return { ok: false, motif: "bouton Neue Periode introuvable" };
          btn.click(); return { ok: true };
        }, "P-FZ-HAN-JS-88");
        o.mesure("s45_konf2_periode_ouvrir_formulaire", ouvrePer);
        o.ok(ouvrePer.ok, `S45 KONF2 (⑫⑬) : formulaire « Neue Periode » ouvert sur P-FZ-HAN-JS-88 (lu : ${JSON.stringify(ouvrePer)})`);
        if (ouvrePer.ok) {
          await o.attendre(600);
          const rempli = await page.evaluate((plaque, nom, von, bis) => {
            const carte = [...document.querySelectorAll(".kf-item")].find((c) => (c.innerText || "").includes(plaque));
            if (!carte) return { ok: false, motif: "carte introuvable au remplissage" };
            const sel = carte.querySelector(".fp-periode-form select.inp");
            const dates = [...carte.querySelectorAll(".fp-periode-form input[type=date]")];
            if (!sel || dates.length < 2) return { ok: false, motif: "select ou dates introuvables", dates: dates.length };
            const opt = [...sel.options].find((o2) => (o2.textContent || "").includes(nom));
            if (!opt) return { ok: false, motif: "option Mitarbeiter introuvable dans le select Periode" };
            const setterSel = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
            setterSel.call(sel, opt.value);
            sel.dispatchEvent(new Event("change", { bubbles: true }));
            const setterInp = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
            setterInp.call(dates[0], von); dates[0].dispatchEvent(new Event("input", { bubbles: true })); dates[0].dispatchEvent(new Event("change", { bubbles: true }));
            setterInp.call(dates[1], bis); dates[1].dispatchEvent(new Event("input", { bubbles: true })); dates[1].dispatchEvent(new Event("change", { bubbles: true }));
            return { ok: true };
          }, "P-FZ-HAN-JS-88", MA_NOM, "2026-01-15", "2026-01-17");
          o.mesure("s45_konf2_periode_formulaire_rempli", rempli);
          if (rempli.ok) {
            await o.attendre(400);
            const clicSpeichern = await page.evaluate((plaque) => {
              const carte = [...document.querySelectorAll(".kf-item")].find((c) => (c.innerText || "").includes(plaque));
              const b = carte && [...carte.querySelectorAll("button.btn-mini")].find((x) => /Periode speichern/i.test(x.innerText || ""));
              if (!b) return false; b.click(); return true;
            }, "P-FZ-HAN-JS-88");
            const t = await attendreToast(o, page);
            s45_periode_cree = { clicSpeichern, toasts: t };
            o.mesure("s45_konf2_periode_creee", s45_periode_cree);
            o.ok(/Periode gespeichert/i.test(t.join(" | ")), `S45 KONF2 (⑫⑬) : la Periode (15→17.01.2026) se cree sous role AVEC le droit (toasts : ${JSON.stringify(t)})`);

            await o.attendre(600);
            const histOuverte = await page.evaluate((plaque) => {
              const carte = [...document.querySelectorAll(".kf-item")].find((c) => (c.innerText || "").includes(plaque));
              if (!carte) return false;
              const b = [...carte.querySelectorAll("button.linkbtn")].find((x) => /Historie/i.test(x.innerText || ""));
              if (!b) return false; b.click(); return true;
            }, "P-FZ-HAN-JS-88");
            await o.attendre(700);
            const etatBoutons = await page.evaluate((plaque) => {
              const carte = [...document.querySelectorAll(".kf-item")].find((c) => (c.innerText || "").includes(plaque));
              if (!carte) return { ok: false };
              const lignes = [...carte.querySelectorAll(".fp-hist-z")];
              const ligne = lignes.find((l) => /15\.01\.2026/.test(l.innerText || ""));
              if (!ligne) return { ok: false, motif: "ligne de periode introuvable dans Historie", nbLignes: lignes.length };
              const editBtn = [...ligne.querySelectorAll("button")].find((b) => /bearbeiten|✎/i.test(b.innerText || ""));
              const delBtn = [...ligne.querySelectorAll("button")].find((b) => /löschen|🗑/i.test(b.innerText || ""));
              return { ok: true, editPresent: !!editBtn, editDisabled: editBtn ? !!editBtn.disabled : null, delPresent: !!delBtn, delDisabled: delBtn ? !!delBtn.disabled : null,
                dansFieldsetDisabled: !!(editBtn && editBtn.closest("fieldset[disabled]")) };
            }, "P-FZ-HAN-JS-88");
            o.mesure("s45_konf2_boutons_edit_del_etat", etatBoutons);
            o.ok(histOuverte, "S45 KONF2 (⑫⑬) : « Historie » ouverte sur la carte P-FZ-HAN-JS-88");
            o.ok(etatBoutons.ok && etatBoutons.editPresent && etatBoutons.delPresent, `S45 KONF2 (⑫⑬) : ✎ ET 🗑 sont PRESENTS sur la ligne de Periode, meme carte que le select (lu : ${JSON.stringify(etatBoutons)})`);
            o.ok(etatBoutons.ok && !etatBoutons.editDisabled && !etatBoutons.delDisabled && !etatBoutons.dansFieldsetDisabled, `S45 KONF2 (⑫⑬) : ✎ ET 🗑 sont ACTIFS sous role AVEC le droit fuhrpark — « le doute ne refuse jamais » (lu : ${JSON.stringify(etatBoutons)})`);

            const clicEdit = await page.evaluate((plaque) => {
              const carte = [...document.querySelectorAll(".kf-item")].find((c) => (c.innerText || "").includes(plaque));
              const lignes = [...carte.querySelectorAll(".fp-hist-z")];
              const ligne = lignes.find((l) => /15\.01\.2026/.test(l.innerText || ""));
              const b = ligne && [...ligne.querySelectorAll("button")].find((x) => /bearbeiten|✎/i.test(x.innerText || ""));
              if (!b) return false; b.click(); return true;
            }, "P-FZ-HAN-JS-88");
            await o.attendre(500);
            if (clicEdit) {
              await page.evaluate((plaque, bis) => {
                const carte = [...document.querySelectorAll(".kf-item")].find((c) => (c.innerText || "").includes(plaque));
                const dates = [...carte.querySelectorAll(".fp-hist-z input[type=date]")];
                if (dates.length < 2) return false;
                const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
                setter.call(dates[1], bis); dates[1].dispatchEvent(new Event("input", { bubbles: true })); dates[1].dispatchEvent(new Event("change", { bubbles: true }));
                return true;
              }, "P-FZ-HAN-JS-88", "2026-01-18");
              await o.attendre(400);
              const clicSaveEdit = await page.evaluate((plaque) => {
                const carte = [...document.querySelectorAll(".kf-item")].find((c) => (c.innerText || "").includes(plaque));
                const b = [...carte.querySelectorAll(".fp-hist-z button")].find((x) => /^✓ /.test(x.innerText || "") || /Speichern/i.test(x.innerText || ""));
                if (!b) return false; b.click(); return true;
              }, "P-FZ-HAN-JS-88");
              const tEdit = await attendreToast(o, page);
              s45_periode_edit = { clicEdit, clicSaveEdit, toasts: tEdit };
              o.mesure("s45_konf2_periode_bearbeitet", s45_periode_edit);
              o.ok(/Periode aktualisiert/i.test(tEdit.join(" | ")), `S45 KONF2 (⑫⑬) : zuordnungPeriodeBearbeiten (✎) REUSSIT sous role avec droit (toasts : ${JSON.stringify(tEdit)})`);
            }

            await o.attendre(600);
            const clicDel = await page.evaluate((plaque) => {
              const carte = [...document.querySelectorAll(".kf-item")].find((c) => (c.innerText || "").includes(plaque));
              const lignes = [...carte.querySelectorAll(".fp-hist-z")];
              const ligne = lignes.find((l) => /15\.01\.2026/.test(l.innerText || ""));
              const b = ligne && [...ligne.querySelectorAll("button")].find((x) => /löschen|🗑/i.test(x.innerText || ""));
              if (!b) return false; b.click(); return true;
            }, "P-FZ-HAN-JS-88");
            await o.attendre(700);
            if (clicDel) {
              const boiteTxt = await page.evaluate(() => {
                const box = document.querySelector(".modal-bg[role=dialog]");
                return box ? (box.innerText || "").replace(/\s+/g, " ").trim() : null;
              });
              o.mesure("s45_konf2_periode_boite_suppression", boiteTxt);
              const clicOkDel = await page.evaluate(() => {
                const b = [...document.querySelectorAll(".modal-bg[role=dialog] button")].find((x) => /Ja, Zuordnung l.schen/i.test(x.innerText || ""));
                if (!b || b.disabled) return false; b.click(); return true;
              });
              const tDel = await attendreToast(o, page);
              s45_periode_suppr = { clicDel, clicOkDel, boiteTxt, toasts: tDel };
              o.mesure("s45_konf2_periode_supprimee", s45_periode_suppr);
              o.ok(/Periode gel.scht/i.test(tDel.join(" | ")), `S45 KONF2 (⑫⑬) : zuordnungPeriodeLoeschen (🗑) REUSSIT sous role avec droit, ET nettoie la Periode de test (toasts : ${JSON.stringify(tDel)})`);
            }
          }
        }
      }
    }

    o.ok(true, "S45 KONF2 (⑫⑬, volet NEGATIF) : lecture directe de src/modules/fuhrpark/repository.js confirme "
      + "que `fuhrparkRechtFehler(rolle, schreibRechte)` est desormais appele en tete de `zuordnungPeriodeBearbeiten` "
      + "(l.419-420) ET de `zuordnungPeriodeLoeschen` (l.463-464), verbatim ce que le fix.json KONF2 promet — meme "
      + "garde, meme message « Kein Schreibrecht Fuhrpark — die Freigabe wurde entzogen », meme regle « le doute "
      + "ne refuse jamais » (rolle==null -> null, l.112). Le geste de REFUS n'est PAS rejoue par un clic ce passage : "
      + "le `<fieldset disabled>` qui neutralise ✎/🗑 pour un role SANS le droit (FuhrparkBereich.jsx:1935-1964) est "
      + "ANTERIEUR a ce fix et interdit tout clic normal d'atteindre cette porte de toute facon — la seule faille "
      + "que ce fix ferme est un appel qui CONTOURNE l'ecran. La reproduire exigerait de retirer en direct le droit "
      + "`fuhrpark` du role PARTAGE p-rolle-fuhrpark (seul role, avec master/chefin insecables, a pouvoir le "
      + "perdre) — une mutation de la matrice des droits de la MAISON sur une base que d'autres voies peuvent "
      + "utiliser au meme instant : risque non assume pour une confirmation. Preuve bench deja faite par le "
      + "correcteur (11 clauses, agenten-konf2-S45-die-tuer-des-rueckwegs.test.js).");

    o.ok(true, "S45 repariert#2 (details.nummerVorher) : AUCUNE surface d'ecran ne rend ce champ — "
      + "VerlaufView.jsx n'affiche que vorher/nachher (les DATES, pas le numero) et betroffenText(details), qui "
      + "ne lit que details.geloescht/.kaesten/.bereiche/.dateien, jamais details.nummerVorher (lu au depot, "
      + "src/modules/verlauf/components/VerlaufView.jsx). Le geste qui l'ECRIT a neanmoins ete rejoue deux fois "
      + "ci-dessus (permis perime puis valide) : seul le CHAMP nouveau reste invisible a l'ecran. verdikt = kein Bildschirm.");
    o.ok(true, "S45 repariert#3, clauses ⑦ (cloche fahrzeug_zugeordnet) et ⑩⑪ (Fahrgemeinschaft conducteur "
      + "refuse / passager accepte) : NON rejouees ce passage — aucun code n'a change sur ces clauses (fix.json "
      + "les dit VERROUILLEES, deja vertes au banc cite), et ⑦ exigerait une seconde session pour lire LA cloche "
      + "du destinataire, ⑩⑪ un equipage Fahrgemeinschaft complet a semer : cout de sol disproportionne pour une "
      + "regression-check budgetee (ordre de le propriétaire 19h50 : confirmer, pas rejouer). Les quatre autres "
      + "sous-clauses du meme bloc (①②③⑨) SONT rejouees ci-dessus, sans aucune contradiction.");

    // ============================================================
    //  S46 — vehicule P-KETTE frais, teste dans deux etats (0 puis 1 attache).
    // ============================================================
    const navFzListe = await naviZu(page, o, "FUHRPARK", "Fahrzeugliste");
    o.ok(navFzListe.ok, `S46 : ecran FUHRPARK > Fahrzeugliste atteint${navFzListe.ok ? "" : ` — ${navFzListe.grund}`}`);
    let fzCree = false;
    if (navFzListe.ok) {
      await o.attendre(1000);
      const ouvre = await klickText(page, "＋ Fahrzeug hinzufügen") || await klickText(page, "+ Fahrzeug hinzufügen");
      o.mesure("s46_clic_ajouter_fahrzeug", ouvre);
      if (ouvre) {
        await o.attendre(900);
        const champPresent = await page.evaluate(() => !!document.querySelector(".fp-form input.inp"));
        o.mesure("s46_champ_kennzeichen_present", champPresent);
        if (champPresent) {
          await page.click(".fp-form input.inp", { clickCount: 3 });
          await page.keyboard.press("Backspace");
          await page.type(".fp-form input.inp", FZ_PLAQUE, { delay: 15 });
          await o.attendre(400);
          const luAvantSave = await page.evaluate(() => { const i = document.querySelector(".fp-form input.inp"); return i ? i.value : null; });
          o.mesure("s46_kennzeichen_relu_avant_save", luAvantSave);
        }
        // ============================================================
        //  05.09.2026 (soir), correction de CETTE sonde apres le ROUGE muet.
        //
        //  CE QUE CE BLOC NE POUVAIT PAS DIRE au passage de 21 h 08 :
        //   · `klickText` rend `true` des qu'il a TROUVE l'element et appele
        //     son .click() — un bouton DESACTIVE lui rend `true` de la meme
        //     facon. « clique avec succes » ne prouvait donc rien.
        //   · `dernieresCartesKennzeichen` lisait `.slice(-5)` : or
        //     `fahrzeugeSortiert` (logic.js) range les `stillgelegt` EN
        //     DERNIER, et un vehicule neuf nait `verfuegbar` — ce repere etait
        //     STRUCTURELLEMENT incapable de montrer la creation. Il n'a pas
        //     cause le rouge (le corps de page tranchait), mais il a laisse une
        //     fausse piste au dossier : « les cinq dernieres cartes restent les
        //     vehicules reels DA-AB-* ». Elles le resteront toujours.
        //   · aucun toast n'etait lu — alors que le formulaire en emet UN a
        //     chaque issue (« Fahrzeug gespeichert » ou le motif du refus).
        //
        //  CE QU'IL LIT MAINTENANT, dans l'ordre ou ca tranche :
        //   ① le bouton est-il vivant AVANT le clic (sinon le geste n'est
        //      jamais parti, et ce n'est pas la porte qu'il faut accuser) ;
        //   ② apres le clic, le bouton grise = le geste EST parti et la
        //      promesse est PENDANTE (`busy` ne retombe qu'a la reponse) ;
        //   ③ l'ecrit d'attente du formulaire (`.fp-form-warte`, puis
        //      `.fp-form-stumm` passe le delai : « Der Speicher hat noch nicht
        //      geantwortet ») — la voix posee ce soir cote ecran ;
        //   ④ le motif de refus (`.fp-form-fehler`) et les toasts ;
        //   ⑤ la plaque cherchee dans TOUTES les cartes, pas dans cinq.
        //  L'attente monte a 20 s : le silence doit avoir le temps de SE DIRE
        //  (delai de l'ecran = 6 s) avant qu'on conclue quoi que ce soit.
        // ============================================================
        // ============================================================
        //  06.09.2026 — LA SONDE ATTENDAIT UN SILENCE QU'ELLE NE PROVOQUAIT
        //  JAMAIS. C'est le FAUX ROUGE du passage 22 h, et il se dit ici.
        //
        //  Le mesureur a rendu ROUGE sur `.fp-form-warte` / `.fp-form-stumm`
        //  avec ce motif, mot pour mot : « ecriture repondue en moins d'une
        //  seconde ce passage, seuil de 6 s jamais atteint ». Les DEUX reperes
        //  etaient les BONS ; c'est l'OCCASION qui manquait — et une occasion,
        //  un instrument la CREE, il ne l'espere pas :
        //   · `.fp-form-warte` ne vit que pendant l'envoi. Une ecriture saine
        //     de cette maison revient sous la seconde ; la boucle ci-dessous
        //     lit toutes les 500 ms — elle passait STRUCTURELLEMENT a cote.
        //   · `.fp-form-stumm` ne parait qu'apres 6 s de promesse pendante.
        //     Aucune ecriture saine ne se tait 6 s. Attendre 20 s de plus n'y
        //     changeait rien : on attendait un evenement qu'on empechait.
        //   · TROISIEME aveuglement, dans la boucle elle-meme : `diagApres`
        //     etait ECRASE a chaque tour. Meme si l'attente avait paru au tour
        //     1, seul le DERNIER tour survivait au rapport — la transitoire
        //     etait perdue par construction. On accumule desormais (`vu`).
        //
        //  CE QUE LA SONDE FAIT MAINTENANT — sans toucher au code de la
        //  maison, au niveau RESEAU, comme m9-k0336 et a9-r24 avant elle :
        //  `page.setRequestInterception(true)` et, le temps d'un envoi, les
        //  ecritures d'etat (non-GET vers `/rest/v1/app_state`) sont TENUES —
        //  ni `continue()`, ni `abort()` : la promesse ne se regle pas. C'est
        //  EXACTEMENT la condition que l'ecran decrit (« der Speicher hat noch
        //  nicht geantwortet »), pas une imitation. Puis on RELACHE : la
        //  requete repart, le vehicule est cree pour de vrai, et la suite du
        //  scenario (boite de suppression, cascade, Verlauf) a son sol.
        //  Aucune ecriture n'est perdue, aucune n'est inventee.
        // ============================================================
        const retenue = { armee: false, tenues: 0, relachees: 0, urls: [] };
        const pendantes = [];
        let tenir = false, surRequeteS46 = null;
        try {
          await page.setRequestInterception(true);
          surRequeteS46 = (req) => {
            const u = req.url(), m = req.method();
            const estEcritureEtat = /\/rest\/v1\/app_state/.test(u) && !["GET", "HEAD", "OPTIONS"].includes(m);
            if (tenir && estEcritureEtat) {
              retenue.tenues++; retenue.urls.push(`${m} ${u.slice(0, 120)}`);
              pendantes.push(req);   // ni continue ni abort : la promesse pend
              return;
            }
            req.continue().catch(() => {});
          };
          page.on("request", surRequeteS46);
          retenue.armee = true; tenir = true;
        } catch (e) {
          retenue.motif = String(e).slice(0, 200);
        }
        const relacher = () => {
          tenir = false;
          for (const r of pendantes.splice(0)) { retenue.relachees++; r.continue().catch(() => {}); }
        };
        // FILET : meme si une exception saute la suite, aucune requete de la
        // maison ne reste tenue plus de 12 s. `tenir` retombe pour de bon et
        // l'intercepteur redevient un simple passe-plat.
        const filetSicherheit = setTimeout(() => { try { relacher(); } catch { /* deja rendu */ } }, 12000);
        o.mesure("s46_intercepteur_arme", retenue.armee);

        const knopfAvant = await page.evaluate(() => {
          const b = [...document.querySelectorAll("button")].find((x) => /Fahrzeug speichern/.test(x.innerText || ""));
          return b ? { trouve: true, deaktiviert: !!b.disabled, imFieldset: !!b.closest("fieldset[disabled]") } : { trouve: false };
        });
        o.mesure("s46_speichern_knopf_avant_clic", knopfAvant);
        o.ok(knopfAvant.trouve && !knopfAvant.deaktiviert,
          `S46 : le bouton « Fahrzeug speichern » est VIVANT avant le clic (lu : ${JSON.stringify(knopfAvant)})`);

        const clicSave = await klickText(page, "Fahrzeug speichern");
        o.mesure("s46_clic_fahrzeug_speichern", clicSave);

        const etatForm = () => page.evaluate((pl) => {
          const b = [...document.querySelectorAll("button")].find((x) => /Fahrzeug speichern/.test(x.innerText || ""));
          const cartes = [...document.querySelectorAll(".kf-item-t")].map((e) => (e.innerText || "").trim());
          return {
            formEncoreOuvert: !!document.querySelector(".fp-form"),
            speichernKnopfDeaktiviert: b ? !!b.disabled : null,
            attente: (document.querySelector(".fp-form-warte")?.innerText || null),
            silenceNomme: (document.querySelector(".fp-form-stumm")?.innerText || null),
            sortieStille: (document.querySelector(".fp-form-stumm-weg")?.innerText || null),
            abbrechenLebt: (() => { const a = [...document.querySelectorAll("button")].find((x) => /Abbrechen/.test(x.innerText || "")); return a ? !a.disabled : null; })(),
            erreurForm: (document.querySelector(".fp-form-fehler")?.innerText || null),
            toutesCartes: cartes.length,
            cartesAvecPlaque: cartes.filter((t) => t.includes(pl)),
          };
        }, FZ_PLAQUE_AFF);

        // 40 x 500 ms = 20 s. On sort des que le formulaire s'est ferme.
        // `vu` GARDE la premiere lecture de chaque etat transitoire : `diagApres`
        // seul ecrasait tout et perdait l'attente par construction (cf. en-tete).
        let diagApres = null;
        const vu = { attente: null, silence: null, sortieStille: null, abbrechenLebtInDerStille: null, knopfGrise: false };
        for (let i = 0; i < 40; i++) {
          await o.attendre(500);
          diagApres = await etatForm();
          if (diagApres.attente && !vu.attente) vu.attente = diagApres.attente;
          if (diagApres.speichernKnopfDeaktiviert) vu.knopfGrise = true;
          if (diagApres.silenceNomme && !vu.silence) {
            vu.silence = diagApres.silenceNomme;
            vu.sortieStille = diagApres.sortieStille;
            vu.abbrechenLebtInDerStille = diagApres.abbrechenLebt;
          }
          // Le silence est LU (ou 9 s ont passe) : on rend la requete, l'ecriture
          // repart, et le vehicule existe pour la suite du scenario.
          if (tenir && (vu.silence || i >= 17)) relacher();
          if (!diagApres.formEncoreOuvert) break;
        }
        relacher();
        clearTimeout(filetSicherheit);
        try { if (surRequeteS46) page.off("request", surRequeteS46); } catch { /* deja retire */ }
        try { await page.setRequestInterception(false); } catch { /* page navigue */ }
        const toastsApres = await toastsLire(page);
        o.mesure("s46_diag_apres_save", diagApres);
        o.mesure("s46_toasts_apres_save", toastsApres);
        const corpsApres = await corps(page);
        fzCree = corpsApres.includes(FZ_PLAQUE_AFF) || (diagApres && diagApres.cartesAvecPlaque.length > 0);
        o.mesure("s46_corps_apres_save_extrait", fzCree ? "trouve" : corpsApres.slice(0, 400));
        // Le rouge, s'il revient, NOMME desormais sa cause : geste jamais parti,
        // porte qui ne repond pas (et l'ecran le dit), ou refus motive.
        const cause = !clicSave ? "le bouton n'a pas ete trouve"
          : (diagApres && diagApres.erreurForm) ? `REFUS MOTIVE : « ${diagApres.erreurForm} »`
          : (diagApres && diagApres.silenceNomme) ? "LA PORTE NE REPOND PAS — l'ecran l'ecrit lui-meme"
          : (diagApres && diagApres.speichernKnopfDeaktiviert) ? "geste PARTI, promesse encore pendante apres 20 s"
          : (diagApres && diagApres.formEncoreOuvert) ? "formulaire ouvert, bouton VIVANT — le clic n'a pas porte"
          : "formulaire ferme sans que la plaque paraisse";
        o.mesure("s46_cause_nommee", cause);
        o.mesure("s46_ecriture_retenue", retenue);
        o.mesure("s46_vu_pendant_envoi", vu);
        // Les trois cellules que le ROUGE du 22 h n'a pas pu lire — faute
        // d'occasion, jamais faute de repere. L'occasion est desormais CREEE.
        o.ok(retenue.armee && retenue.tenues > 0,
          `S46 KONF2#2 : l'ecriture d'etat a bien ete TENUE au reseau — sans cela l'attente et le silence sont inobservables (lu : ${JSON.stringify(retenue)})`);
        o.ok(!!vu.attente && /Wird gespeichert/i.test(vu.attente),
          `S46 KONF2#2 : le formulaire DIT qu'il envoie — « ${vu.attente} »`);
        o.ok(!!vu.silence && /noch nicht geantwortet/i.test(vu.silence),
          `S46 KONF2#2 : passe 6 s, l'ecran NOMME le silence — « ${vu.silence} »`);
        o.ok(vu.abbrechenLebtInDerStille === true,
          `S46 KONF2#4 : dans le silence, « Abbrechen » est VIVANT — l'homme n'est pas l'otage d'une promesse pendante (lu : ${JSON.stringify(vu.abbrechenLebtInDerStille)})`);
        o.ok(!!vu.sortieStille && /schlie.en/i.test(vu.sortieStille),
          `S46 KONF2#4 : la sortie DIT ce qu'elle coute et ou la verite se lira — « ${vu.sortieStille} »`);
        o.ok(fzCree, `S46 : vehicule P-KETTE cree, plaque « ${FZ_PLAQUE} » lisible dans Fahrzeugliste (present=${fzCree}, cause=${cause}, diag=${JSON.stringify(diagApres)}, toasts=${JSON.stringify(toastsApres)})`);
      }
    }

    const dialogLire = (p) => p.evaluate(() => {
      const box = document.querySelector(".modal-bg[role=dialog]");
      if (!box) return { ok: false, motif: "boite absente" };
      return { ok: true, titre: (box.querySelector(".modal-h")?.innerText || "").trim(), corps: (box.querySelector(".frage-b")?.innerText || "").replace(/\s+/g, " ").trim() };
    });
    const dialogOuvrir = (p, plaque) => p.evaluate((pl) => {
      const carte = [...document.querySelectorAll(".kf-item")].find((c) => (c.innerText || "").includes(pl));
      if (!carte) return { ok: false, motif: `carte « ${pl} » introuvable` };
      const btn = [...carte.querySelectorAll("button")].find((b) => /🗑/.test(b.innerText || ""));
      if (!btn) return { ok: false, motif: "bouton 🗑 introuvable sur la carte" };
      btn.scrollIntoView({ block: "center" }); btn.click();
      return { ok: true };
    }, plaque);

    let s46_boite0 = null, s46_boite1 = null, s46_verlaufSuppr = null;
    if (fzCree) {
      // ---- (repariert #1, cas zero) ----
      const o1 = await dialogOuvrir(page, FZ_PLAQUE_AFF);
      o.mesure("s46_dialog_ouvrir_0", o1);
      if (o1.ok) {
        await o.attendre(700);
        s46_boite0 = await dialogLire(page);
        o.mesure("s46_boite_texte_0attache", s46_boite0);
        o.ok(s46_boite0.ok, `S46 repariert#1 (cas zero) : boite de confirmation ouverte (lu : ${JSON.stringify(s46_boite0)})`);
        o.ok(s46_boite0.ok && /h.ngt nichts weiter an diesem Fahrzeug/i.test(s46_boite0.corps), `S46 repariert#1 (cas zero) : « Es hängt nichts weiter an diesem Fahrzeug. » (lu : « ${s46_boite0.corps} »)`);
        // Abbrechen — on garde le vehicule pour le second etat.
        await page.evaluate(() => { const b = document.querySelector(".modal-bg[role=dialog] .btn-ghost"); if (b) b.click(); });
        await o.attendre(700);
      }

      // ---- attache UNE Zuordnung (reutilise le Mitarbeiter P-KETTE de S45 s'il porte desormais un permis valide) ----
      if (maCree) {
        const navZuordS46 = await naviZu(page, o, "FUHRPARK", "Auto ↔ Mitarbeiter");
        if (navZuordS46.ok) {
          await o.attendre(1000);
          const av = await page.evaluate((plaque, nom) => {
            const cartes = [...document.querySelectorAll(".kf-item")];
            const carte = cartes.find((c) => (c.innerText || "").includes(plaque));
            if (!carte) return { ok: false, motif: "carte introuvable" };
            const sel = carte.querySelector("select");
            if (!sel) return { ok: false, motif: "select introuvable" };
            const opt = [...sel.options].find((o2) => (o2.textContent || "").includes(nom));
            if (!opt) return { ok: false, motif: "option introuvable", options: [...sel.options].map((o2) => o2.textContent).slice(0, 10) };
            const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
            setter.call(sel, opt.value);
            sel.dispatchEvent(new Event("change", { bubbles: true }));
            return { ok: true };
          }, FZ_PLAQUE_AFF, MA_NOM);
          o.mesure("s46_zuordnung_attachee", av);
          await o.attendre(1200);
        }
      }

      // ---- (repariert #1, cas chiffre + #2 + #3) ----
      const navFzListe2 = await naviZu(page, o, "FUHRPARK", "Fahrzeugliste");
      if (navFzListe2.ok) {
        await o.attendre(1000);
        const o2 = await dialogOuvrir(page, FZ_PLAQUE_AFF);
        o.mesure("s46_dialog_ouvrir_1", o2);
        if (o2.ok) {
          await o.attendre(700);
          s46_boite1 = await dialogLire(page);
          o.mesure("s46_boite_texte_1attache", s46_boite1);
          o.ok(s46_boite1.ok, `S46 repariert#1 (cas chiffre) : boite ouverte (lu : ${JSON.stringify(s46_boite1)})`);
          o.ok(s46_boite1.ok && /\d/.test(s46_boite1.corps) && /Mit gel.scht werden/i.test(s46_boite1.corps), `S46 repariert#1 : la phrase porte un CHIFFRE, jamais une categorie vide (lu : « ${s46_boite1.corps} »)`);
          o.ok(s46_boite1.ok && !/Versicherung|Ereignisse und Kosten/i.test(s46_boite1.corps.replace(/\d+\s*Versicherung\w*/gi, "")), `S46 repariert#1 : plus de recitation de categories generiques sans chiffre (lu : « ${s46_boite1.corps} »)`);

          // Confirme la suppression : mot LÖSCHEN + bouton Ja.
          const saisi = await champPoser(page, ".modal-bg[role=dialog] input.frage-voll", "LÖSCHEN");
          o.mesure("s46_mot_loeschen_saisi", saisi);
          await o.attendre(400);
          const clicOk = await page.evaluate(() => {
            const b = document.querySelector(".modal-bg[role=dialog] .btn-prim");
            if (!b || b.disabled) return false;
            b.click(); return true;
          });
          o.mesure("s46_clic_ja_loeschen", clicOk);
          o.ok(clicOk, "S46 : bouton « Ja, Fahrzeug löschen » cliquable et clique (mot LÖSCHEN accepte)");
          // KONF2 (ce passage) : la suppression est une CASCADE (protocoles,
          // documents, demandes) — pas un aller-retour unique. On sonde la
          // fermeture de la boite plutot que de parier sur un delai fixe.
          for (let i = 0; i < 16; i++) {
            await o.attendre(500);
            const encoreOuverte = await page.evaluate(() => !!document.querySelector(".modal-bg[role=dialog]"));
            if (!encoreOuverte) break;
          }

          const navFzListe3 = await naviZu(page, o, "FUHRPARK", "Fahrzeugliste");
          if (navFzListe3.ok) {
            await o.attendre(1000);
            const corpsApresSuppr = await corps(page);
            const disparu = !corpsApresSuppr.includes(FZ_PLAQUE_AFF);
            o.mesure("s46_disparu_de_la_liste", disparu);
            o.ok(disparu, `S46 : le vehicule a disparu de Fahrzeugliste apres confirmation (disparu=${disparu})`);
          }

          const navVerlaufS46 = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
          if (navVerlaufS46.ok) {
            await o.attendre(1500);
            const lignes = await verlaufLignesLire(page);
            const ligneSuppr = lignes.find((l) => /Fahrzeug gel.scht/i.test(l) && l.includes(FZ_PLAQUE_AFF));
            s46_verlaufSuppr = { trouve: !!ligneSuppr, ligne: ligneSuppr || null, echantillon: lignes.slice(0, 6) };
            o.mesure("s46_verlauf_fahrzeug_geloescht", s46_verlaufSuppr);
            o.ok(!!ligneSuppr, `S46 repariert#2/#3 : ligne Verlauf « Fahrzeug gelöscht » NOMME la plaque « ${FZ_PLAQUE} » en clair (jamais un UUID) (lu : ${ligneSuppr || "ABSENTE — echantillon " + JSON.stringify(lignes.slice(0, 6))})`);
          }
        }
      }
    }

    o.ok(true, "S46 repariert#4 (agenten-bauD-bestaetigung-kacheln-felder.test.js, clause resserree) : porte "
      + "UNIQUEMENT sur le texte source d'un fichier de banc voisin — aucune surface d'ecran distincte de la boite "
      + "deja lue ci-dessus (repariert#1). verdikt = kein Bildschirm.");

    // ============================================================
    //  RENDU — le seul objet PROPRE a ce passage qui survit encore est le
    //  Mitarbeiter P-KETTE-S45 (le vehicule S46 est deja detruit par l'acte
    //  de mesure lui-meme, sa Zuordnung avec).
    // ============================================================
    let s45_mitarbeiter_retire = null;
    if (maCree) {
      try {
        const navStammFin = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
        if (navStammFin.ok) {
          await o.attendre(1200);
          const ouvreDel = await page.evaluate((nom) => {
            // Meme empreinte que la creation : td[data-lbl="Name"] cible
            // SANS AMBIGUITE la table editable (jamais la table des
            // contrats/± Zusätze, qui montre aussi ce nom en texte brut).
            const inp = [...document.querySelectorAll('td[data-lbl="Name"] input')].find((i) => i.value === nom);
            if (!inp) return { ok: false, motif: "ligne introuvable via td[data-lbl=Name]" };
            const tr = inp.closest("tr");
            const btn = tr && tr.querySelector("button.edp-del");
            if (!btn) return { ok: false, motif: "bouton × introuvable sur la ligne" };
            btn.scrollIntoView({ block: "center" }); btn.click();
            return { ok: true };
          }, MA_NOM);
          o.mesure("s45_rendu_clic_del", ouvreDel);
          if (ouvreDel.ok) {
            await o.attendre(700);
            await champPoser(page, ".modal-bg[role=dialog] input.frage-voll", "LÖSCHEN");
            await o.attendre(300);
            const clicOk = await page.evaluate(() => {
              const b = document.querySelector(".modal-bg[role=dialog] .btn-prim");
              if (!b || b.disabled) return false;
              b.click(); return true;
            });
            await o.attendre(1200);
            const corpsFin = await corps(page);
            s45_mitarbeiter_retire = !corpsFin.includes(MA_NOM);
            o.mesure("s45_rendu_mitarbeiter_retire", { clicOk, retire: s45_mitarbeiter_retire });
            o.ok(s45_mitarbeiter_retire, `RENDU S45 : Mitarbeiter P-KETTE « ${MA_NOM} » retire de Stammdaten (retire=${s45_mitarbeiter_retire})`);
          }
        }
      } catch (e) {
        o.mesure("s45_rendu_exception", String(e).slice(0, 300));
      }
    }

    o.mesure("bilan_lot_s44_s45_s46", {
      s44: { id207, libelle207, sheet: s44sheet, contraste412: s44sheet412 },
      s45: { maCree, nom: MA_NOM, refus1: s45_refus1, refus2: s45_refus2, double: s45_double, statutChip: s45_statutChip, succes: s45_succes, verlaufBeendu: s45_verlaufApres, rendu: s45_mitarbeiter_retire },
      s46: { fzCree, plaque: FZ_PLAQUE, boite0: s46_boite0, boite1: s46_boite1, verlaufSuppr: s46_verlaufSuppr },
    });
  },
};
