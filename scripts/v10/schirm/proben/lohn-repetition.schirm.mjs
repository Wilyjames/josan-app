// ============================================================
//  SCHIRM · R01 · A6 (LA REPETITION) — REVIERE.md, verbatim : « Double
//  clic sur l'export (un seul fichier), F5 en pleine Klärung (aucune
//  perte, aucune double écriture), double clic sur la cloture. »
//
//  TROIS BORDS, TROIS TRAITEMENTS :
//
//  1. DOUBLE CLIC SUR L'EXPORT — un clic double réel (deux .click()
//     synchrones dans le même appel page.evaluate, sans await entre les
//     deux : le geste qu'un utilisateur pressé produit) sur le bouton
//     CSV du module. Mesuré : aucune erreur, le récapitulatif du mois
//     (ligne « Summe ») est IDENTIQUE avant et après — un export est une
//     LECTURE, un double export ne peut donc écrire nulle part si l'app
//     est correcte.
//
//  2. F5 EN PLEINE KLÄRUNG — un second Fall, marqueur propre
//     (P-R01-A6-KLAERUNG-F5, distinct de celui de TEST 51 : jamais
//     toucher la carte d'un autre test), mené jusqu'à « Frage gesendet »
//     PUIS un rechargement franc (page.reload, l'équivalent F5). Preuve
//     exigée : aucune perte (le statut « Frage gesendet » et la question
//     tiennent après reload) et aucune double écriture (une seule carte
//     porte ce marqueur, jamais deux). Le cas est ensuite mené jusqu'à
//     « für Lohn freigegeben » avant la fin du lauf — doctrine TEST 51 :
//     rien n'est laissé en suspens sur un compte P-R01-*.
//
//  3. DOUBLE CLIC SUR LA CLOTURE — JAMAIS EXERCÉ EN RÉEL. Fermer un mois
//     est une action financière et de droits qui touche la paie de tous
//     les Mitarbeiter réels (les deux interdits définitifs du contrat du
//     worker) ; la cloture comme DROIT appartient à la frontière R5, pas
//     à ce dossier (même doctrine que TEST 53, l.22-31 de ce fichier
//     jumeau). Cette sonde se borne à vérifier qu'AUCUN doublon de rendu
//     n'existe déjà sur le bouton « schließen » lui-même (un bug de rendu
//     qui en poserait deux serait, lui, un fait de LECTURE, sans jamais
//     cliquer dessus).
// ============================================================
import { klickText } from "../../gemeinsam.mjs";

const MARKER = "P-R01-A6-KLAERUNG-F5";
const MA = "P-R01-TEILZEIT80";
const FRAGE = "F5 pendant Klärung (A6) : la question tient-elle après un rechargement franc ?";
const ANTWORT = "Ja, rien perdu — carte relue identique après F5, prise en compte par l'Einsatzleitung.";
const ENTSCHEIDUNG = "Confirmé par Einsatzleitung après reload — aucune perte, aucune double écriture.";

async function naviLohnAutomatisch(page, o) {
  const geste = async () => {
    await klickText(page, "Lohn");
    await o.attendre(1200);
    await klickText(page, "Lohn (automatisch)", { genau: true });
    let ok = false;
    for (let i = 0; i < 10 && !ok; i++) {
      await o.attendre(600);
      ok = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
        .some((s) => /LOHN-MONAT — AUTOMATISCH|LOHN-KLÄRUNG/.test((s.querySelector(".sec-t") || {}).innerText || "")));
    }
    return ok;
  };
  let pret = await geste();
  if (!pret) pret = await geste();
  return pret;
}

async function segment(page, o, label) {
  const ok = await page.evaluate((label) => {
    const btn = [...document.querySelectorAll(".plan-toolbar .seg2 button")]
      .find((b) => (b.innerText || "").trim() === label);
    if (!btn) return false;
    btn.scrollIntoView({ block: "center" });
    btn.click();
    return true;
  }, label);
  await o.attendre(1200);
  return ok;
}

const warteAufTitel = async (page, o, muster) => {
  for (let i = 0; i < 12; i++) {
    const ok = await page.evaluate((m) => [...document.querySelectorAll("section.sec")]
      .some((s) => new RegExp(m).test((s.querySelector(".sec-t") || {}).innerText || "")), muster);
    if (ok) return true;
    await o.attendre(500);
  }
  return false;
};

const liesToasts = (page) => page.evaluate(() => [...document.querySelectorAll(".toast")]
  .map((t) => ({ texte: t.innerText, type: t.className })));

const liesModulRecap = (page) => page.evaluate(() => {
  const s = [...document.querySelectorAll("section.sec")].find((x) => /LOHN-MONAT — AUTOMATISCH/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return null;
  const monat = (s.querySelector(".mp-l") || {}).innerText || null;
  const sum = s.querySelector("tr.st-sum");
  const tds = sum ? [...sum.querySelectorAll("td")].map((td) => td.innerText.trim()) : null;
  return { monat, tds };
});

// ---------- clic DOUBLE réel : deux .click() synchrones, aucun await entre les deux ----------
async function doppelKlickButtonInSektion(page, titleMuster, buttonText) {
  return page.evaluate((titleMuster, buttonText) => {
    const s = [...document.querySelectorAll("section.sec")]
      .find((x) => new RegExp(titleMuster).test((x.querySelector(".sec-t") || {}).innerText || ""));
    if (!s) return false;
    const btn = [...s.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === buttonText);
    if (!btn) return false;
    btn.scrollIntoView({ block: "center" });
    btn.click();
    btn.click();
    return true;
  }, titleMuster, buttonText);
}

// ---------- Onglet Klärung : formulaire « Fall anlegen » ----------
async function fallAnlegen(page, ma, schicht, grund) {
  return page.evaluate((ma, schicht, grund) => {
    const kartes = [...document.querySelectorAll(".uk-karte")];
    const formKarte = kartes.find((k) => ((k.querySelector(".uk-name") || {}).innerText || "").trim() === "⚖ Fall anlegen");
    if (!formKarte) return false;
    const sel = formKarte.querySelector("select.inp");
    const setterSel = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setterSel.call(sel, ma);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    const inputs = [...formKarte.querySelectorAll("input.inp")];
    const setterInp = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setterInp.call(inputs[0], schicht);
    inputs[0].dispatchEvent(new Event("input", { bubbles: true }));
    setterInp.call(inputs[1], grund);
    inputs[1].dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, ma, schicht, grund);
}
async function fallAnlegenAbsenden(page) {
  return page.evaluate(() => {
    const kartes = [...document.querySelectorAll(".uk-karte")];
    const formKarte = kartes.find((k) => ((k.querySelector(".uk-name") || {}).innerText || "").trim() === "⚖ Fall anlegen");
    if (!formKarte) return false;
    const btn = formKarte.querySelector(".fakt button.btn-mini");
    if (!btn) return false;
    btn.click();
    return true;
  });
}

// ---------- Lire TOUTES les cartes portant le marqueur (compte les doublons) ----------
const zaehleKarten = (page, marker) => page.evaluate((marker) => [...document.querySelectorAll(".uk-karte")]
  .filter((k) => (k.innerText || "").includes(marker)).length, marker);

const liesKarte = (page, marker) => page.evaluate((marker) => {
  const k = [...document.querySelectorAll(".uk-karte")].find((k) => (k.innerText || "").includes(marker));
  if (!k) return null;
  const chip = k.querySelector(".wchip");
  const frage = k.querySelector(".klr-dialog.frage");
  const antwort = k.querySelector(".klr-dialog.antwort");
  const entscheidung = k.querySelector(".klr-dialog.fertig");
  return {
    status: chip ? chip.textContent.trim() : null,
    frage: frage ? frage.innerText.trim() : null,
    antwort: antwort ? antwort.innerText.trim() : null,
    entscheidung: entscheidung ? entscheidung.innerText.trim() : null,
  };
}, marker);

async function klickExactInKarte(page, marker, texteExact) {
  return page.evaluate((marker, texteExact) => {
    const k = [...document.querySelectorAll(".uk-karte")].find((k) => (k.innerText || "").includes(marker));
    if (!k) return false;
    const btn = [...k.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === texteExact);
    if (!btn) return false;
    btn.click();
    return true;
  }, marker, texteExact);
}
async function fuelleTextareaInKarte(page, marker, texte) {
  return page.evaluate((marker, texte) => {
    const k = [...document.querySelectorAll(".uk-karte")].find((k) => (k.innerText || "").includes(marker));
    if (!k) return false;
    const ta = k.querySelector("textarea.inp");
    if (!ta) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value").set;
    setter.call(ta, texte);
    ta.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, marker, texte);
}
async function zeigeErledigteAktivieren(page) {
  return page.evaluate(() => {
    const cb = [...document.querySelectorAll(".chk.fns input[type=checkbox]")][0];
    if (!cb) return false;
    if (!cb.checked) cb.click();
    return true;
  });
}

// ---------- Durchführung : la section « KLÄRUNGEN DES LOHNBÜROS » ----------
const liesDurchfuehrungKarte = (page, marker) => page.evaluate((marker) => {
  const s = [...document.querySelectorAll("section.sec")].find((x) => /KLÄRUNGEN DES LOHNBÜROS/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return null;
  const k = [...s.querySelectorAll(".ln-panel")].find((k) => (k.innerText || "").includes(marker));
  if (!k) return null;
  return { texte: k.innerText.trim() };
}, marker);
async function klickExactDansDurchfuehrungKarte(page, marker, texteExact) {
  return page.evaluate((marker, texteExact) => {
    const s = [...document.querySelectorAll("section.sec")].find((x) => /KLÄRUNGEN DES LOHNBÜROS/.test((x.querySelector(".sec-t") || {}).innerText || ""));
    if (!s) return false;
    const k = [...s.querySelectorAll(".ln-panel")].find((k) => (k.innerText || "").includes(marker));
    if (!k) return false;
    const btn = [...k.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === texteExact);
    if (!btn) return false;
    btn.click();
    return true;
  }, marker, texteExact);
}
async function fuelleTextareaDansDurchfuehrungKarte(page, marker, texte) {
  return page.evaluate((marker, texte) => {
    const s = [...document.querySelectorAll("section.sec")].find((x) => /KLÄRUNGEN DES LOHNBÜROS/.test((x.querySelector(".sec-t") || {}).innerText || ""));
    if (!s) return false;
    const k = [...s.querySelectorAll(".ln-panel")].find((k) => (k.innerText || "").includes(marker));
    if (!k) return false;
    const ta = k.querySelector("textarea.inp");
    if (!ta) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value").set;
    setter.call(ta, texte);
    ta.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, marker, texte);
}

const liesAbschluss = (page) => page.evaluate(() => {
  const s = [...document.querySelectorAll("section.sec")].find((x) => /MONATSABSCHLUSS/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return null;
  const boutons = [...s.querySelectorAll("button")].map((b) => b.innerText.trim());
  return { boutons };
});

export const probe = {
  nom: "lohn-repetition",
  braucht: "sitzung",
  origine: "R01 · A6 (LA REPETITION)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    await o.attendre(3000);
    const surLaMaison = await page.evaluate(() => !document.querySelector("input[type=password]"));
    o.ok(surLaMaison, "le profil V10 arrive connecté (aucun formulaire de connexion)");
    if (!surLaMaison) return;

    // ============================================================
    //  1. DOUBLE CLIC SUR L'EXPORT
    // ============================================================
    let pret = await naviLohnAutomatisch(page, o);
    o.ok(pret, "l'écran « Lohn (automatisch) » se rend");
    if (!pret) return;
    await segment(page, o, "Lohn-Monat");

    const recapAvant = await liesModulRecap(page);
    o.mesure("recap_avant_double_export", recapAvant);
    o.ok(!!recapAvant && Array.isArray(recapAvant.tds), "le récapitulatif du mois se lit avant le double clic");

    const doubleOk = await doppelKlickButtonInSektion(page, "LOHN-MONAT — AUTOMATISCH", "CSV");
    o.ok(doubleOk, "le bouton « CSV » se double-clique (deux .click() synchrones, sans attente entre les deux)");
    await o.attendre(2000);

    const toastsApres = await liesToasts(page);
    o.mesure("toasts_apres_double_export", toastsApres);
    o.ok(toastsApres.every((t) => !/err/.test(t.type)),
      `aucun des toasts affichés après le double clic n'est une erreur — lu ${JSON.stringify(toastsApres)}`);

    const recapApres = await liesModulRecap(page);
    o.mesure("recap_apres_double_export", recapApres);
    o.ok(!!recapApres && !!recapAvant && JSON.stringify(recapApres.tds) === JSON.stringify(recapAvant.tds),
      `un export est une LECTURE : le récapitulatif du mois est IDENTIQUE avant et après le double clic — lu avant=${JSON.stringify(recapAvant && recapAvant.tds)} après=${JSON.stringify(recapApres && recapApres.tds)}`);

    // ============================================================
    //  2. F5 EN PLEINE KLÄRUNG
    // ============================================================
    await segment(page, o, "Klärung");
    const surKlaerung1 = await warteAufTitel(page, o, "LOHN-KLÄRUNG");
    o.ok(surKlaerung1, "l'onglet Klärung se rend, avant de poser le cas de ce bord");
    if (surKlaerung1) {
      await zeigeErledigteAktivieren(page);
      await o.attendre(1000);
      const dejaJoue = await liesKarte(page, MARKER);

      if (dejaJoue && dejaJoue.status === "für Lohn freigegeben") {
        // Rejeu (doctrine TEST 43/51) : le cas terminal existe déjà, le
        // circuit ne se rejoue pas une deuxième fois.
        o.mesure("f5_dejavu_terminal", dejaJoue);
        o.ok(true, `rejeu : le cas du marqueur ${MARKER} est déjà terminal (posé par un lauf antérieur) — le bord F5 n'est pas rejoué, seul l'état final est revérifié`);
        const nb = await zaehleKarten(page, MARKER);
        o.ok(nb === 1, `une SEULE carte porte ce marqueur, même après plusieurs lauf de cette sonde (aucune double écriture accumulée) — lu ${nb}`);
      } else {
        // ---------- Poser le cas, jusqu'à « Frage gesendet » ----------
        if (!dejaJoue) {
          const formOk = await fallAnlegen(page, MA, MARKER, "A6 SCHIRM — " + FRAGE);
          o.ok(formOk, "le formulaire « Fall anlegen » se remplit (Mitarbeiter/Schicht/Grund)");
          await o.attendre(400);
          const absOk = await fallAnlegenAbsenden(page);
          o.ok(absOk, "le bouton « Fall anlegen » se clique");
          await o.attendre(1800);
        }
        let k1 = await liesKarte(page, MARKER);
        o.ok(!!k1, `le cas ${MARKER} existe (« Klärung erforderlich ») — lu ${JSON.stringify(k1)}`);

        if (k1 && k1.status === "Klärung erforderlich") {
          const revealOk = await klickExactInKarte(page, MARKER, "📨 Frage an Einsatzleitung");
          o.ok(revealOk, "le bouton « Frage an Einsatzleitung » se clique");
          await o.attendre(500);
          const remplOk = await fuelleTextareaInKarte(page, MARKER, FRAGE);
          o.ok(remplOk, "la zone de texte de la question se remplit");
          await o.attendre(300);
          const sendOk = await klickExactInKarte(page, MARKER, "📨 Senden");
          o.ok(sendOk, "le bouton « Senden » se clique");
          await o.attendre(1800);
        }

        const avantReload = await liesKarte(page, MARKER);
        o.mesure("f5_avant_reload", avantReload);
        o.ok(!!avantReload && avantReload.status === "Frage gesendet",
          `AVANT le F5 : le cas porte « Frage gesendet » — lu ${JSON.stringify(avantReload && avantReload.status)}`);

        // ---------- LE GESTE DU BORD : rechargement franc, équivalent F5 ----------
        await page.reload({ waitUntil: "networkidle2" });
        await o.attendre(3000);

        const surProfilChoix = await page.evaluate(() => !document.querySelector(".side-nav"));
        if (surProfilChoix) { await klickText(page, "Lohn"); await o.attendre(1500); }
        await naviLohnAutomatisch(page, o);
        await segment(page, o, "Klärung");
        const surKlaerung2 = await warteAufTitel(page, o, "LOHN-KLÄRUNG");
        o.ok(surKlaerung2, "après F5 : l'onglet Klärung se retrouve (la session tient au rechargement)");

        if (surKlaerung2) {
          await zeigeErledigteAktivieren(page);
          await o.attendre(1000);
          const nb = await zaehleKarten(page, MARKER);
          o.mesure("f5_nb_cartes_apres_reload", nb);
          o.ok(nb === 1, `AUCUNE DOUBLE ÉCRITURE : une seule carte porte ce marqueur après le F5 — lu ${nb}`);

          const apresReload = await liesKarte(page, MARKER);
          o.mesure("f5_apres_reload", apresReload);
          o.ok(!!apresReload && apresReload.status === "Frage gesendet",
            `AUCUNE PERTE : après F5, le cas porte ENCORE « Frage gesendet » (pas retombé à « Klärung erforderlich », pas avancé tout seul) — lu ${JSON.stringify(apresReload && apresReload.status)}`);
          o.ok(!!apresReload && (apresReload.frage || "").includes(FRAGE),
            "la question posée avant le F5 reste lisible sur la carte après le F5");

          // ---------- Refermer le circuit — doctrine TEST 51 : rien en suspens ----------
          await klickText(page, "Durchführung");
          const surDf = await warteAufTitel(page, o, "KLÄRUNGEN DES LOHNBÜROS|DURCHFÜHRUNG DER SCHICHTEN");
          o.ok(surDf, "l'écran Durchführung se rend (frontière traversée, Wortlaut 176)");
          if (surDf) {
            const carteDf = await liesDurchfuehrungKarte(page, MARKER);
            o.ok(!!carteDf, "le cas apparaît côté Einsatzleitung, après le F5");
            const revealAntwort = await klickExactDansDurchfuehrungKarte(page, MARKER, "💬 Antworten");
            if (revealAntwort) {
              await o.attendre(500);
              await fuelleTextareaDansDurchfuehrungKarte(page, MARKER, ANTWORT);
              await o.attendre(300);
              await klickExactDansDurchfuehrungKarte(page, MARKER, "Antworten");
              await o.attendre(1800);
            }
          }

          await naviLohnAutomatisch(page, o);
          await segment(page, o, "Klärung");
          await warteAufTitel(page, o, "LOHN-KLÄRUNG");
          const revealGekl = await klickExactInKarte(page, MARKER, "✔ geklärt …");
          if (revealGekl) {
            await o.attendre(500);
            await fuelleTextareaInKarte(page, MARKER, ENTSCHEIDUNG);
            await o.attendre(300);
            await klickExactInKarte(page, MARKER, "✔ geklärt");
            await o.attendre(1800);
          }
          const freiOk = await klickExactInKarte(page, MARKER, "💶 für Lohn freigeben");
          if (freiOk) await o.attendre(1800);

          await zeigeErledigteAktivieren(page);
          await o.attendre(1000);
          const kFinal = await liesKarte(page, MARKER);
          o.mesure("f5_fall_final", kFinal);
          o.ok(!!kFinal && kFinal.status === "für Lohn freigegeben",
            `le cas est refermé jusqu'à « für Lohn freigegeben » avant la fin du lauf — rien laissé en suspens sur ce compte P-R01-* — lu ${JSON.stringify(kFinal && kFinal.status)}`);
        }
      }
    }

    // ============================================================
    //  3. DOUBLE CLIC SUR LA CLOTURE — JAMAIS EXERCÉ EN RÉEL (R5)
    // ============================================================
    await naviLohnAutomatisch(page, o);
    await segment(page, o, "Lohn-Monat");
    const abschluss = await liesAbschluss(page);
    o.mesure("abschluss_boutons", abschluss);
    const nbSchliessen = abschluss ? abschluss.boutons.filter((b) => /schließen/i.test(b)).length : 0;
    o.ok(nbSchliessen === 1,
      `le panneau MONATSABSCHLUSS ne porte QU'UN SEUL bouton de clôture (aucun doublon de rendu) — jamais cliqué par cette sonde, action financière réelle hors périmètre R01 (même doctrine que TEST 53) — lu boutons=${JSON.stringify(abschluss && abschluss.boutons)}`);

    await page.screenshot({ path: "v10-r01-a6-repetition.jpeg", type: "jpeg", quality: 70 });
  },
};
