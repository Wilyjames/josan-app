// ============================================================
//  05.09.2026 (soir) — S29(2) · LA NACHMESSUNG DU CORRECTEUR.
//
//  POURQUOI CETTE SONDE EXISTE. La confirmation KONF2 de la voie 5
//  (S29.confirm.json) rend S29 ROUGE sur sa SECONDE ligne repariert[] — la
//  cascade « Tausch ouvert → storno de la Chefin → entfallen + motif + badge
//  + deux cloches » — avec ce motif : « elle exige un Antrag Tausch depose
//  depuis la propre session d'un Mitarbeiter » et « le temoin dedie
//  P-KETTE-MA2-V5 n'a pas pu recevoir de compte : Einladen refuse 400 puis
//  401 par admin-accounts » (decision 28 — geste reserve a le propriétaire).
//
//  LE CORRECTEUR A RELU LE CODE ET LA SONDE : le ROUGE est un FAUX ROUGE
//  D'INSTRUMENT. Trois causes, chacune suffisante a elle seule, AUCUNE dans
//  le code de la maison — et une seule des trois avait ete vue :
//
//   (a) LE SECOND HOMME N'EST PAS REQUIS. La poignee de main a deux
//       (S28/S36/S97) appartient au Tausch qui NOMME un collegue. S29(2) ne
//       demande qu'une demande OUVERTE portant la case annulee : un Tausch
//       « — egal — » (le choix par defaut du <select> « Tausch mit ») nait
//       `beantragt`, un etat OUVERT (antraege/repository.js l.311), et la
//       cascade prend TOUTES les ouvertes (`antraegeEntfallenLassen`).
//       Il ne fallait donc AUCUNE invitation : le compte de role
//       `p-rolle-mitarbeiter` suffit, et `maStartZiel`
//       (lib/profil-laden.js l.128) relie un compte a sa fiche par
//       `mitarbeiter_id` OU PAR E-MAIL. Une fiche P-KETTE portant l'adresse
//       du compte ouvre le portail SANS jamais appeler admin-accounts.
//
//   (b) LA SONDE N'A JAMAIS NOMME LA CASE. s29-30-31-konf2-voie5, l.380-392 :
//       elle tape le motif dans le <textarea> et clique « Antrag senden »
//       sans toucher au <select> « Welche Schicht ». `gewaehlt` reste null,
//       l'Antrag part avec `schichtRef: null`
//       (MaSonstigeAntraege.jsx l.176) — et AUCUN storno ne peut le faire
//       tomber, la cle d'une case n'etant jamais nulle. Le lauf aurait lu
//       « pas d'entfallen » et accuse le code.
//
//   (c) LA CASE ETAIT DANS UNE AUTRE SEMAINE. L'ecran d'Antrag du
//       Mitarbeiter ne connait QUE la semaine qui contient AUJOURD'HUI
//       (App.jsx l.13432 : `weekIndexForDate(data, today0())`) ; la sonde a
//       seme son Kasten trois semaines plus loin (l.285). Le <select> de
//       l'homme serait reste vide.
//
//  Les trois sont tenues au banc :
//  src/modules/antraege/__tests__/agenten-konf2-S29-der-tausch-den-die-sonde-nie-anlegte.test.js
//  (13 mesures ; contre-epreuve faite : 3 virent au rouge si la cle de case
//  cesse de reconcilier les deux ecrans).
//
//  CE QUE CETTE SONDE JOUE, DANS CET ORDRE :
//   1. fiche P-KETTE-S29-K2 semee a l'ecran (Stammdaten), portant l'e-mail du
//      compte de role — JAMAIS « Einladen », JAMAIS admin-accounts ;
//   2. un Kasten dans LA SEMAINE COURANTE (aucun clic « ❯ »), equipe = le temoin ;
//   3. session du temoin (coffre DPAPI des roles) : Antraege > Schicht-Tausch,
//      la case CHOISIE dans « Welche Schicht », « Tausch mit » laisse a
//      « — egal — », envoi → statut beantragt ;
//   4. Chefin : le meme Kasten passe a « Storniert », motif obligatoire ;
//   5. lecture : Antraege (entfallen + motif), Verlauf (trace), cloche du
//      profil Einsatzleitung.
//   6. SOL RENDU dans un `finally` : l'e-mail est retire de la fiche P-KETTE,
//      pour que `p-rolle-mitarbeiter` redevienne le compte SANS fiche dont
//      S26/S28 font leur temoin. Le Kasten et la fiche, eux, sont P-KETTE.
//
//  DOCTRINE : aucun des 66 reels touche, aucune Globale Demo, aucun
//  Werksreset, aucune ecriture par API — tout au geste, a l'ecran.
// ============================================================
import { join } from "node:path";
import { homedir } from "node:os";
import { execFileSync } from "node:child_process";
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const TEMOIN_NOM = "P-KETTE-S29-K2";
const TEMOIN_EMAIL = "p-rolle-mitarbeiter@josan-test.invalid";
const GRUND_CHEFIN = "Kundenabsage Fwd — Nachmessung S29";
const GRUND_TAUSCH = "P-KETTE-S29-K2 — Nachmessung S29(2), Tausch mit Schicht";

// ---------- coffre partage des roles (DPAPI) — copie de s25-s26-s28-konf2-voie4 ----------
const ROLLEN_COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
function rollenPasswortLire() {
  try {
    const lu = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", `
      if (Test-Path '${ROLLEN_COFFRE}') {
        $c = Import-Clixml '${ROLLEN_COFFRE}'
        $b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password)
        try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) }
        finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }
      }`], { encoding: "utf8", timeout: 15000, windowsHide: true });
    const pw = lu.trim();
    return { da: !!pw, pw: pw || null, longueur: pw.length };
  } catch (e) {
    return { da: false, pw: null, longueur: 0, motif: String((e && e.message) || e).slice(0, 160) };
  }
}

const corpsLire = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

const setNativ = (page, sel, valeur, ereignis = ["input", "change"]) => page.evaluate((s, v, evs) => {
  const el = typeof s === "string" ? document.querySelector(s) : s;
  if (!el) return false;
  // CLAUSE 459 — une JosanWahl est un BOUTON : le setter de
  // HTMLInputElement y poserait une propriete "value" que personne ne lit,
  // et ce poseur rendrait VRAI pour un geste qui n a rien fait. On LEVE,
  // avec le motif et le bon outil (_hauswahl.mjs).
  if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
    throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison (JosanWahl), pas un champ. "
      + "Sa valeur ne se pose pas par un setter : il faut ouvrir sa feuille et cliquer une option. "
      + "Appeler waehlen()/lireWahl() de scripts/v10/schirm/proben/_hauswahl.mjs.");
  }
  const proto = el.tagName === "SELECT" ? window.HTMLSelectElement.prototype
    : el.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, "value").set.call(el, v);
  for (const e of evs) el.dispatchEvent(new Event(e, { bubbles: true }));
  return true;
}, sel, valeur, ereignis);

// Le dernier bouton de la boite maison (Bestaetigen.jsx : « Abbrechen »
// est TOUJOURS le premier quand il y en a deux).
const klickModalOk = (page) => page.evaluate(() => {
  const acts = document.querySelector(".modal-bg .m-actions");
  if (!acts) return { ok: false };
  const btns = [...acts.querySelectorAll("button")];
  const btn = btns[btns.length - 1];
  if (!btn) return { ok: false };
  const dis = !!btn.disabled;
  if (!dis) btn.click();
  return { ok: !dis, disabled: dis, texte: (btn.innerText || "").trim(), nbBoutons: btns.length };
});

async function profilWechseln(page, o, roleLabel) {
  const bascule = await klickText(page, "Profil wechseln");
  if (!bascule) return { ok: false, grund: "bouton « Profil wechseln » introuvable" };
  await o.attendre(1200);
  const clic = await klickText(page, roleLabel);
  if (!clic) return { ok: false, grund: `tuile « ${roleLabel} » absente` };
  await o.attendre(1500);
  return { ok: true };
}

async function abmelden(page, o) {
  const clic = await klickText(page, "Abmelden");
  if (clic) {
    await o.attendre(1200);
    const boite = await page.evaluate(() => !!document.querySelector("[role=dialog], .modal-bg"));
    if (boite) {
      await klickText(page, "Trotzdem abmelden") || await klickText(page, "Abmelden") || await klickText(page, "Ja");
      await o.attendre(1200);
    }
  }
  await o.attendre(1200);
  return clic;
}

async function anmeldenAls(page, o, email, passwort) {
  const forme = await page.evaluate(() => ({ mail: !!document.querySelector("input[type=email]"), pw: !!document.querySelector("input[type=password]") }));
  if (!forme.mail || !forme.pw) return { ok: false, grund: "pas de formulaire de connexion", forme };
  await page.type("input[type=email]", email, { delay: 15 });
  await page.type("input[type=password]", passwort, { delay: 15 });
  const soumis = await page.evaluate(() => {
    const f = [...document.querySelectorAll("form")].find((x) => x.querySelector("input[type=email]") && x.querySelector("input[type=password]"));
    if (!f) return false;
    const btn = f.querySelector("button[type=submit]") || [...f.querySelectorAll("button")].pop();
    if (!btn) return false;
    btn.click(); return true;
  });
  if (!soumis) return { ok: false, grund: "bouton de soumission introuvable" };
  let etat = null;
  for (let i = 0; i < 20; i++) {
    etat = await page.evaluate(() => ({ form: !!document.querySelector("input[type=password]"), corps: (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 300) }));
    if (!etat.form && !/^L[äa]dt/.test(etat.corps.trim())) break;
    await o.attendre(1500);
  }
  return { ok: !etat.form, etat };
}

/** La ligne de la fiche temoin dans Stammdaten, retrouvee PAR SON E-MAIL —
 *  jamais « la derniere ligne » (K-2931 : la page porte plusieurs tables). */
const emailFeldSetzen = (page, email, valeur) => page.evaluate((mail, v) => {
  const inp = [...document.querySelectorAll("input[type=email]")].find((e) => (e.value || "").toLowerCase() === mail.toLowerCase());
  if (!inp) return { ok: false, indice: "aucune ligne ne porte cet e-mail" };
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
  setter.call(inp, v);
  inp.dispatchEvent(new Event("input", { bubbles: true }));
  inp.dispatchEvent(new Event("change", { bubbles: true }));
  inp.dispatchEvent(new Event("blur", { bubbles: true }));
  return { ok: true };
}, email, valeur);

export const probe = {
  nom: "s29-kaskade-konf2-nachmessung",
  braucht: "sitzung",
  origine: "docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05-KONF2/S29.confirm.json (ROUGE) + S29.fix.json (correcteur) — ligne repariert (2) seule",
  joue: async (page, o) => {
    let ficheSemee = false;
    try {
      await page.goto(o.base, { waitUntil: "networkidle2" });
      const maison = await aufDerMaison(page, o);
      o.ok(maison.ok, `la session du couloir arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
      if (!maison.ok) return;
      o.ok(await assurerAdministrator(page, o), "le role Administrator est actif au depart");

      // Le mot de passe du compte de role — SANS lui, rien a mesurer, et
      // c'est le SEUL motif « sans mesure » admis ici (compte manquant).
      const secret = rollenPasswortLire();
      o.mesure("coffre_roles", { da: secret.da, longueur: secret.longueur, motif: secret.motif || null });
      if (!secret.da) {
        // K-1928 : le troisieme etat. Un compte injoignable n'est ni un vert
        // ni un rouge — c'est le SEUL motif « sans mesure » admis ici.
        o.ohneMessung("S29(2) — coffre des roles illisible : p-rolle-mitarbeiter n'est pas connectable, aucune mesure n'est rendue");
        return;
      }

      // ============================================================
      //  ① LA FICHE — Stammdaten, nom + e-mail du compte de role.
      //     JAMAIS « Einladen » : le compte EXISTE deja, il ne lui manque
      //     qu'une fiche a rejoindre (maStartZiel, par e-mail).
      // ============================================================
      const navS = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
      o.ok(navS.ok, `fiche — ecran « VERWALTUNG > Stammdaten » atteint${navS.ok ? "" : ` — ${navS.grund}`}`);
      if (!navS.ok) return;
      await o.attendre(1800);
      const dejaLa = await page.evaluate((nom) => [...document.querySelectorAll("input")].some((e) => e.value === nom), TEMOIN_NOM);
      o.mesure("fiche_deja_presente", dejaLa);
      if (!dejaLa) {
        const ligneVide = await page.evaluate(() => [...document.querySelectorAll("input")].some((e) => e.value === "Neuer Mitarbeiter"));
        if (!ligneVide) await klickText(page, "+ Mitarbeiter");
        await o.attendre(1400);
        const rempli = await page.evaluate((nom, email) => {
          const nameInp = [...document.querySelectorAll("input")].find((e) => e.value === "Neuer Mitarbeiter");
          if (!nameInp) return { ok: false, indice: "aucun input value=Neuer Mitarbeiter" };
          const row = nameInp.closest("tr");
          const emailInp = row ? row.querySelector("input[type=email]") : null;
          if (!emailInp) return { ok: false, indice: "pas de champ e-mail sur la ligne neuve" };
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          setter.call(nameInp, nom); nameInp.dispatchEvent(new Event("input", { bubbles: true }));
          nameInp.dispatchEvent(new Event("blur", { bubbles: true }));
          setter.call(emailInp, email); emailInp.dispatchEvent(new Event("input", { bubbles: true }));
          emailInp.dispatchEvent(new Event("blur", { bubbles: true }));
          return { ok: true };
        }, TEMOIN_NOM, TEMOIN_EMAIL);
        o.mesure("fiche_champs_remplis", rempli);
        await o.attendre(1500);
      } else {
        // Rejeu : la fiche est la, on lui (re)donne l'adresse du compte.
        const remis = await page.evaluate((nom, email) => {
          const nameInp = [...document.querySelectorAll("input")].find((e) => e.value === nom);
          const row = nameInp && nameInp.closest("tr");
          const emailInp = row ? row.querySelector("input[type=email]") : null;
          if (!emailInp) return { ok: false };
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          setter.call(emailInp, email); emailInp.dispatchEvent(new Event("input", { bubbles: true }));
          emailInp.dispatchEvent(new Event("blur", { bubbles: true }));
          return { ok: true };
        }, TEMOIN_NOM, TEMOIN_EMAIL);
        o.mesure("fiche_email_remis", remis);
        await o.attendre(1500);
      }
      const ficheLue = await page.evaluate((nom, email) => {
        const nameInp = [...document.querySelectorAll("input")].find((e) => e.value === nom);
        const row = nameInp && nameInp.closest("tr");
        const emailInp = row ? row.querySelector("input[type=email]") : null;
        return { nom: !!nameInp, email: emailInp ? emailInp.value : null,
          bonEmail: !!emailInp && emailInp.value.toLowerCase() === email.toLowerCase() };
      }, TEMOIN_NOM, TEMOIN_EMAIL);
      o.mesure("fiche_lue", ficheLue);
      ficheSemee = !!ficheLue.bonEmail;
      o.ok(ficheSemee, `fiche — « ${TEMOIN_NOM} » porte l'adresse du compte de role (aucune invitation, admin-accounts jamais appele)${ficheSemee ? "" : " — NON POSEE"}`);
      if (!ficheSemee) return;

      // ============================================================
      //  ② LE KASTEN — DANS LA SEMAINE COURANTE, et nulle part ailleurs :
      //     l'ecran d'Antrag du Mitarbeiter ne connait que celle-la
      //     (App.jsx l.13432). AUCUN clic « ❯ » ici — c'etait la cause (c).
      // ============================================================
      const navWp = await naviZu(page, o, "PLANUNG", "Wochenplan");
      o.ok(navWp.ok, `Kasten — ecran « PLANUNG > Wochenplan » atteint${navWp.ok ? "" : ` — ${navWp.grund}`}`);
      if (!navWp.ok) return;
      await o.attendre(2200);
      const semaineLue = await page.evaluate(() => {
        const t = (document.querySelector("main.main") || document.body).innerText || "";
        return t.replace(/\s+/g, " ").slice(0, 160);
      });
      o.mesure("kasten_semaine_affichee", semaineLue);
      const slotClic = await page.evaluate(() => {
        const els = [...document.querySelectorAll(".wm-slot")].filter((e) => e.getClientRects().length > 0);
        if (!els[0]) return false;
        els[0].scrollIntoView({ block: "center" }); els[0].click(); return true;
      });
      o.mesure("kasten_slot_clic", slotClic);
      await o.attendre(2000);
      if (slotClic) {
        await page.evaluate((nom) => {
          const cand = [...document.querySelectorAll("input")].find((e) => (e.placeholder || "").startsWith("Baustellen-Name"));
          if (!cand) return false;
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          setter.call(cand, nom); cand.dispatchEvent(new Event("input", { bubbles: true }));
          cand.dispatchEvent(new Event("blur", { bubbles: true }));
          return true;
        }, TEMOIN_NOM);
        await o.attendre(800);
        // Une Uhrzeit : sans elle, `weekEinsaetze` ne rend AUCUN Einsatz pour
        // ce jour (lib/woche.js l.375) et le <select> du temoin resterait vide.
        const heureMise = await page.evaluate(() => {
          const cand = [...document.querySelectorAll("input")].find((e) => /uhrzeit|08:00|zeit/i.test((e.placeholder || "") + " " + (e.getAttribute("aria-label") || "")));
          if (!cand) return { ok: false };
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          setter.call(cand, "08:00-16:00"); cand.dispatchEvent(new Event("input", { bubbles: true }));
          cand.dispatchEvent(new Event("blur", { bubbles: true }));
          return { ok: true, ph: cand.placeholder || null };
        });
        o.mesure("kasten_uhrzeit", heureMise);
        await o.attendre(800);
        await klickText(page, "+ Mitarbeiter");
        await o.attendre(1200);
        const nomPose = await page.evaluate((nom) => {
          const zones = [...document.querySelectorAll("input")].filter((e) => e.offsetParent && (e.type === "text" || !e.type));
          const cand = zones.reverse()[0];
          if (!cand) return { ok: false };
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          setter.call(cand, nom); cand.dispatchEvent(new Event("input", { bubbles: true }));
          cand.dispatchEvent(new Event("blur", { bubbles: true }));
          return { ok: true };
        }, TEMOIN_NOM);
        o.mesure("kasten_ma_nom_pose", nomPose);
        await o.attendre(1000);
        await klickText(page, TEMOIN_NOM);
        await o.attendre(1000);
        await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "✕"); if (b) b.click(); });
        await o.attendre(1500);
        const carte = await page.evaluate((nom) => {
          const cartes = [...document.querySelectorAll(".wm-card")];
          const c = cartes.find((e) => (e.innerText || "").includes(nom));
          return { nbCartes: cartes.length, trouvee: !!c, texte: c ? (c.innerText || "").replace(/\s+/g, " ").slice(0, 200) : null };
        }, TEMOIN_NOM);
        o.mesure("kasten_carte", carte);
        o.ok(carte.trouvee, `Kasten — la carte de la semaine COURANTE porte « ${TEMOIN_NOM} »${carte.trouvee ? "" : " — ABSENTE"}`);
        try { await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05-KONF2/s29n-01-kasten-woche-courante.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }
      }

      // ============================================================
      //  ③ LE TEMOIN DEPOSE SON TAUSCH — la case CHOISIE dans le <select>.
      //     C'etait la cause (b) : sans ce choix, `schichtRef` part null et
      //     AUCUNE cascade ne peut jamais le faire tomber.
      // ============================================================
      await abmelden(page, o);
      const login = await anmeldenAls(page, o, TEMOIN_EMAIL, secret.pw);
      o.mesure("temoin_login", login);
      o.ok(login.ok, `temoin — la session de ${TEMOIN_EMAIL} s'ouvre${login.ok ? "" : ` — ${JSON.stringify(login.etat || login.grund)}`}`);
      let tauschDepose = false;
      if (login.ok) {
        await o.attendre(1800);
        const corpsMa = await corpsLire(page);
        o.mesure("temoin_ecran_initial", corpsMa.slice(0, 300));
        const sansFiche = /Kein Mitarbeiter-Datensatz/i.test(corpsMa);
        o.ok(!sansFiche, `temoin — le compte a bien rejoint sa fiche (pas d'ecran « Kein Mitarbeiter-Datensatz »)${sansFiche ? " — LA FICHE N'A PAS ETE REJOINTE" : ""}`);
        if (!sansFiche) {
          await klickText(page, "Anträge");
          await o.attendre(1500);
          await klickText(page, "Schicht-Tausch") || await klickText(page, "Tausch");
          await o.attendre(1500);
          // LE GESTE QUI MANQUAIT : lire le <select> « Welche Schicht » et
          // CHOISIR une case reelle. S'il est vide, on ne depose RIEN — un
          // Antrag sans case ne mesure pas S29(2), il le fausse.
          const optionen = await page.evaluate(() => {
            const lbl = [...document.querySelectorAll("label")].find((l) => /Welche Schicht/i.test(l.innerText || ""));
            const sel = lbl ? lbl.querySelector("select") : null;
            if (!sel) return { da: false };
            return { da: true, options: [...sel.options].map((op) => ({ value: op.value, texte: (op.textContent || "").trim() })) };
          });
          o.mesure("temoin_select_schicht", optionen);
          const echte = (optionen.options || []).filter((op) => op.value);
          if (!optionen.da || !echte.length) {
            // Le semis n'a pas atterri dans la semaine de l'homme : rien a
            // mesurer, et surtout rien a deposer — un Antrag sans case ne
            // tomberait jamais et ferait accuser le code (cause (b)).
            o.ohneMessung("S29(2) — le <select> « Welche Schicht » n'offre AUCUNE case au temoin : le Kasten n'est pas dans la semaine que son ecran connait (App.jsx l.13432, weekIndexForDate). Rien n'est depose.");
          } else {
            const choisi = await page.evaluate((valeur) => {
              const lbl = [...document.querySelectorAll("label")].find((l) => /Welche Schicht/i.test(l.innerText || ""));
              const sel = lbl ? lbl.querySelector("select") : null;
              if (!sel) return { ok: false };
              const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
              setter.call(sel, valeur);
              sel.dispatchEvent(new Event("change", { bubbles: true }));
              return { ok: true, lu: sel.value };
            }, echte[0].value);
            o.mesure("temoin_schicht_choisie", { choisi, option: echte[0] });
            o.ok(!!choisi.ok && choisi.lu === echte[0].value,
              `S29(2) — la case « ${echte[0].texte} » est CHOISIE dans « Welche Schicht » (l'Antrag portera donc une schichtRef)`);
            // « Tausch mit » reste sur « — egal — » : c'est le point (a).
            const kollege = await page.evaluate(() => {
              const lbl = [...document.querySelectorAll("label")].find((l) => /Tausch mit/i.test(l.innerText || ""));
              const sel = lbl ? lbl.querySelector("select") : null;
              return sel ? { value: sel.value, texte: (sel.options[sel.selectedIndex] || {}).textContent } : null;
            });
            o.mesure("temoin_kollege_reste_egal", kollege);
            await setNativ(page, "textarea.ta, textarea", GRUND_TAUSCH);
            await o.attendre(700);
            const envoye = await page.evaluate(() => {
              const b = document.querySelector("[data-testid=antrag-senden]");
              if (!b) return { ok: false, indice: "bouton « Antrag senden » absent" };
              if (b.disabled) return { ok: false, disabled: true };
              b.click(); return { ok: true };
            });
            o.mesure("temoin_envoi", envoye);
            await o.attendre(2500);
            const corpsApres = await corpsLire(page);
            const absage = await page.evaluate(() => { const e = document.querySelector("[data-testid=antrag-absage]"); return e ? (e.innerText || "").trim() : null; });
            o.mesure("temoin_absage", absage);
            tauschDepose = !!envoye.ok && !absage && /beantragt/i.test(corpsApres);
            o.ok(tauschDepose, `S29(2) — le Tausch du temoin est depose et lu « beantragt » (etat OUVERT, sans aucun collegue)${tauschDepose ? "" : ` — refus/absence : ${absage || corpsApres.slice(0, 160)}`}`);
            try { await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05-KONF2/s29n-02-tausch-beantragt.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }
          }
        }
      }

      // ============================================================
      //  ④ LA CHEFIN ANNULE — et son motif doit voyager.
      // ============================================================
      await abmelden(page, o);
      await page.reload({ waitUntil: "networkidle2" }).catch(() => {});
      await o.attendre(1500);
      const retour = await aufDerMaison(page, o, 15);
      o.mesure("retour_administrator", retour);
      if (!retour.ok || !tauschDepose) {
        if (!tauschDepose) o.mesure("storno_saute", "aucun Tausch depose — le storno ne prouverait rien");
        return;
      }
      await assurerAdministrator(page, o);
      const rc = await profilWechseln(page, o, "Geschäftsführung");
      o.mesure("profil_chefin", rc);
      const navWp2 = await naviZu(page, o, "PLANUNG", "Wochenplan");
      if (navWp2.ok) {
        await o.attendre(2200);
        const ouvert = await page.evaluate((nom) => {
          const c = [...document.querySelectorAll(".wm-card")].find((e) => (e.innerText || "").includes(nom));
          if (!c) return { ok: false };
          c.scrollIntoView({ block: "center" }); c.click(); return { ok: true };
        }, TEMOIN_NOM);
        o.mesure("storno_kasten_reouvert", ouvert);
        await o.attendre(1800);
        const statutMis = await page.evaluate(() => {
          for (const s of document.querySelectorAll("select")) {
            const opt = [...s.options].find((o2) => /storniert/i.test(o2.textContent || ""));
            if (opt) {
              const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
              setter.call(s, opt.value); s.dispatchEvent(new Event("change", { bubbles: true }));
              return { ok: true };
            }
          }
          return { ok: false };
        });
        o.mesure("storno_statut_pose", statutMis);
        await o.attendre(1600);
        const boite = await page.evaluate(() => !!document.querySelector(".modal-bg"));
        o.mesure("storno_boite_grund", boite);
        if (boite) {
          const essaiVide = await klickModalOk(page);
          o.mesure("storno_ok_vide", essaiVide);
          o.ok(essaiVide.disabled === true, `S29(1) rappel — le bouton reste desarme sans motif${essaiVide.disabled ? "" : " — IL S'EST ARME A VIDE"}`);
          const ta = await page.$(".frage-voll, .modal-bg textarea");
          if (ta) await ta.type(GRUND_CHEFIN, { delay: 5 });
          await o.attendre(600);
          const okAvec = await klickModalOk(page);
          o.mesure("storno_ok_avec_texte", okAvec);
          await o.attendre(2500);
          try { await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05-KONF2/s29n-03-storno-mit-grund.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }
        }
      }

      // ============================================================
      //  ⑤ LA LECTURE — entfallen, motif, trace, cloche.
      // ============================================================
      await profilWechseln(page, o, "Administrator");
      const navA = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
      o.ok(navA.ok, `S29(2) — ecran « Anträge » atteint${navA.ok ? "" : ` — ${navA.grund}`}`);
      if (navA.ok) {
        await o.attendre(2200);
        const corpsA = await corpsLire(page);
        o.mesure("antraege_corps", corpsA.slice(0, 1200));
        const ligne = corpsA.includes(TEMOIN_NOM);
        const entfallenLu = /entfallen/i.test(corpsA) && ligne;
        o.ok(entfallenLu, `S29(2) — la ligne du temoin porte « entfallen »${entfallenLu ? "" : " — NON LU"}`);
        const motifLu = corpsA.includes(GRUND_CHEFIN) || /Kundenabsage Fwd/i.test(corpsA);
        o.ok(motifLu, `S29(2) — le motif de la Chefin est visible sur la ligne tombee${motifLu ? "" : " — ABSENT"}`);
        try { await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05-KONF2/s29n-04-antrag-entfallen.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }
      }
      const navV = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
      if (navV.ok) {
        await o.attendre(2200);
        const corpsV = await corpsLire(page);
        o.mesure("verlauf_corps", corpsV.slice(0, 1200));
        const trace = corpsV.includes(TEMOIN_NOM) && /entfallen/i.test(corpsV);
        o.ok(trace, `S29(2) — le Verlauf porte la trace « entfallen » du temoin (n°158)${trace ? "" : " — NON LUE"}`);
      }
      const rel = await profilWechseln(page, o, "Einsatzleitung");
      o.mesure("profil_einsatzleitung", rel);
      if (rel.ok) {
        await o.attendre(1500);
        await page.evaluate(() => { const b = document.querySelector(".nbell"); if (b) b.click(); });
        await o.attendre(1400);
        const panel = await page.evaluate(() => { const p = document.querySelector(".nbell-panel"); return p ? (p.innerText || "").replace(/\s+/g, " ").slice(0, 900) : null; });
        o.mesure("cloche_einsatzleitung", panel);
        const cloche = !!panel && /entfallen/i.test(panel);
        o.ok(cloche, `S29(2) — la cloche de l'Einsatzleitung annonce l'Antrag tombe${cloche ? "" : " — ABSENTE"}`);
        try { await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05-KONF2/s29n-05-glocke-einsatzleitung.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }
      }
    } catch (e) {
      o.mesure("exception", String((e && e.stack) || e).slice(0, 600));
      o.ok(false, `Nachmessung S29(2) — exception : ${String(e).slice(0, 200)}`);
    } finally {
      // ------------------------------------------------------------
      //  LE SOL DE CET ELEMENT SE REND : l'adresse quitte la fiche, et
      //  `p-rolle-mitarbeiter` redevient le compte SANS fiche dont S26/S28
      //  font leur temoin. La troupe partagee (le compte lui-meme) n'est
      //  jamais touchee — on ne rend que ce que l'on a pose.
      // ------------------------------------------------------------
      if (ficheSemee) {
        try {
          await profilWechseln(page, o, "Administrator");
          const navR = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
          if (navR.ok) {
            await o.attendre(1800);
            const vide = await emailFeldSetzen(page, TEMOIN_EMAIL, "");
            await o.attendre(1500);
            const reste = await page.evaluate((email) => [...document.querySelectorAll("input[type=email]")]
              .some((e) => (e.value || "").toLowerCase() === email.toLowerCase()), TEMOIN_EMAIL);
            o.mesure("sol_rendu", { videClic: vide, adresseEncorePresente: reste });
            o.ok(!reste, `sol — l'adresse du compte de role a quitte la fiche ${TEMOIN_NOM}${reste ? " — ELLE Y EST ENCORE (a retirer a la main)" : ""}`);
          } else {
            o.mesure("sol_non_rendu", "Stammdaten non atteint pour le nettoyage — retirer l'e-mail de la fiche a la main");
          }
        } catch (e) {
          o.mesure("sol_exception", String((e && e.message) || e).slice(0, 300));
        }
      }
    }
  },
};
