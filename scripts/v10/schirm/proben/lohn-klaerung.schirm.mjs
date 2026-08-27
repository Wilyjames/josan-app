// ============================================================
//  SCHIRM · TEST 51 (KLÄRUNG) — ouvre une Klärung entre Lohnmanager et
//  Einsatzleiter.
//
//  ORIGINE : docs/TEST-ULTIME-COMPLET.md l.807-813 — « Ouvre une Klärung
//  entre Lohnmanager et Einsatzleiter. Vérifie : la question, la
//  réponse, le délai, la résolution, la trace — et que la paie du point
//  contesté attend la réponse. »
//
//  LE CIRCUIT (src/modules/lohn/klaerung.js) : Klärung erforderlich →
//  Frage gesendet → Antwort erhalten → geklärt → für Lohn freigegeben.
//  Le n°236 (clos, campagne v6) a câblé `offeneFaelleImMonat` comme
//  SEULE autorité de « qui attend encore » — lue par le bandeau rouge du
//  Lohn-Monat ET par la clôture (abschluss/logic.js). Cette sonde ne
//  rejoue pas le n°236 (déjà un banc, déjà clos) : elle PROUVE à l'écran,
//  en production, que le circuit entier — y compris la traversée vers
//  l'écran DURCHFÜHRUNG où l'Einsatzleitung répond — fait ce que le
//  n°236 garantit par le code (Wortlaut 176 : une frontière se traverse,
//  jamais seulement se nomme).
//
//  LE POINT CONTESTÉ : l'Ausfallschicht bezahlt du 26.08.2026 posée sur
//  P-R01-VOLLZEIT par le semis du TEST 49 (déjà dans le dépôt, REJOUÉE,
//  jamais recréée ici) sert de prétexte réaliste — « cette Ausfallschicht
//  était-elle bien un cas d'engagement empêché ? ».
//
//  SEMIS DE CETTE SONDE : un seul Fall de Klärung, posé PAR LA SONDE elle-
//  même via le formulaire « Fall anlegen » (pas de script hors-cadre —
//  la création EST le geste à l'écran que le test exige). Marqueur unique
//  dans le champ Schicht : « P-R01-TEST51-KLAERUNG » — sert à retrouver
//  la carte exacte parmi d'éventuels autres cas ouverts, sans jamais
//  cliquer par position. Le cas est mené JUSQU'À « für Lohn freigegeben »
//  avant la fin du lauf : rien n'est laissé en suspens sur les 69 réels
//  (aucun n'est touché — seul un Mitarbeiter P-R01-* porte le cas).
// ============================================================
import { klickText } from "../../gemeinsam.mjs";

const MARKER = "P-R01-TEST51-KLAERUNG";
const MA = "P-R01-VOLLZEIT";
const FRAGE = "War die Ausfallschicht am 26.08. ein echter Einsatzausfall? Bitte bestätigen.";
const ANTWORT = "Ja, bestätigt — Mann war einsatzbereit vor Ort, Einsatz konnte nicht stattfinden. Ausfall korrekt.";
const ENTSCHEIDUNG = "Durch Einsatzleitung bestätigt — bleibt bezahlt wie gebucht (26.08., Ausfallschicht bezahlt).";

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

// Cliquer un onglet DANS LE TOOLBAR de LohnBereich (.plan-toolbar .seg2),
// jamais par klickText global : les mêmes libellés existent AILLEURS
// dans l'app (le menu latéral porte lui aussi « Lohn-Monat », vue légale
// distincte de l'onglet-segment — cliquer le mauvais élément a quitté
// LohnBereich et rendu la sonde muette sur le mauvais écran).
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

// ---------- Lire la carte d'un cas (onglet Klärung), par marqueur ----------
const liesKarte = (page, marker) => page.evaluate((marker) => {
  const k = [...document.querySelectorAll(".uk-karte")].find((k) => (k.innerText || "").includes(marker));
  if (!k) return null;
  const chip = k.querySelector(".wchip");
  const frage = k.querySelector(".klr-dialog.frage");
  const antwort = k.querySelector(".klr-dialog.antwort");
  const entscheidung = k.querySelector(".klr-dialog.fertig");
  const zeit = k.querySelector(".klr-zeit");
  return {
    // .wchip est en `text-transform:uppercase` (styles.js l.209) — cosmétique
    // seulement. innerText rend le texte VISUEL (majuscules) ; textContent
    // rend la valeur RÉELLE que le code compare (Klärung erforderlich, etc.).
    status: chip ? chip.textContent.trim() : null,
    frage: frage ? frage.innerText.trim() : null,
    antwort: antwort ? antwort.innerText.trim() : null,
    entscheidung: entscheidung ? entscheidung.innerText.trim() : null,
    createdSpur: zeit ? zeit.innerText.trim() : null,
  };
}, marker);

// ---------- Cliquer un bouton EXACT dans la carte du marqueur ----------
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

// ---------- Lohn-Monat : le bandeau d'attente ----------
const liesBandeau = (page) => page.evaluate(() => {
  const s = [...document.querySelectorAll("section.sec")].find((x) => /LOHN-MONAT — AUTOMATISCH/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return null;
  const h = [...s.querySelectorAll(".hint")].find((h) => /Lohn-Freigabe wartet auf Klärung/.test(h.innerText || ""));
  return h ? h.innerText.trim() : null;
});

// ---------- Onglet « auch freigegebene zeigen » ----------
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

export const probe = {
  nom: "lohn-klaerung",
  braucht: "sitzung",
  origine: "R01 · TEST 51 (KLÄRUNG)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    await o.attendre(3000);
    const surLaMaison = await page.evaluate(() => !document.querySelector("input[type=password]"));
    o.ok(surLaMaison, "le profil V10 arrive connecté (aucun formulaire de connexion)");
    if (!surLaMaison) return;

    // ---------- 1. Lohn-Monat AVANT : baseline du bandeau ----------
    let pret = await naviLohnAutomatisch(page, o);
    o.ok(pret, "l'écran « Lohn (automatisch) » se rend");
    if (!pret) return;
    await segment(page, o, "Lohn-Monat");
    const bandeauAvant = await liesBandeau(page);
    o.mesure("lohnmonat_bandeau_avant", bandeauAvant);
    o.ok(!(bandeauAvant || "").includes(MARKER),
      `avant la création du cas, le bandeau du Lohn-Monat ne cite pas encore ${MA} pour ce cas (marqueur absent) — lu ${JSON.stringify(bandeauAvant)}`);

    // ---------- 2. Créer le Fall — « Klärung erforderlich » ----------
    await segment(page, o, "Klärung");
    const surKlaerung = await warteAufTitel(page, o, "LOHN-KLÄRUNG");
    if (!surKlaerung) {
      const diag = await page.evaluate(() => ({
        seg2: [...document.querySelectorAll(".plan-toolbar .seg2 button")].map((b) => b.innerText.trim()),
        titres: [...document.querySelectorAll("section.sec .sec-t")].map((s) => s.innerText),
      }));
      o.mesure("diag_klaerung_manquant", diag);
      await page.screenshot({ path: "v10-r01-test51-diag-klaerung.jpeg", type: "jpeg", quality: 70 });
    }
    o.ok(surKlaerung, "l'onglet Klärung (« LOHN-KLÄRUNG — FÄLLE, DIE DIE PAIE NICHT ALLEIN ENTSCHEIDET ») se rend");
    if (!surKlaerung) return;

    // ---------- Rejeu : la sonde LIT avant de POSER (leçon TEST 43) ----------
    // Un rejeu ultérieur retrouve un cas déjà mené jusqu'à « für Lohn
    // freigegeben » par le premier lauf — le circuit n'a rien à réécrire
    // deux fois (aucune API de suppression n'existe, et n'en aurait pas
    // à créer : la trace d'un Fall est permanente, comme celle d'un mois
    // clos). Le rejeu vérifie alors l'état TERMINAL et s'arrête là,
    // plutôt que d'empiler un second cas sous le même marqueur.
    await zeigeErledigteAktivieren(page);
    await o.attendre(1000);
    const dejaJoue = await liesKarte(page, MARKER);
    if (dejaJoue && dejaJoue.status === "für Lohn freigegeben") {
      o.mesure("fall_dejavu_terminal", dejaJoue);
      o.ok(true, `rejeu : le cas du marqueur ${MARKER} existe déjà, terminal « für Lohn freigegeben » (posé par un lauf antérieur) — circuit non rejoué, seul l'état final est re-vérifié`);
      o.ok((dejaJoue.frage || "").includes(FRAGE) && (dejaJoue.antwort || "").includes(ANTWORT) && (dejaJoue.entscheidung || "").includes(ENTSCHEIDUNG),
        "la trace complète (question, réponse, décision) reste lisible sur le cas terminal");
      await segment(page, o, "Lohn-Monat");
      const bandeauDejaJoue = await liesBandeau(page);
      o.mesure("lohnmonat_bandeau_dejavu", bandeauDejaJoue);
      o.ok(!(bandeauDejaJoue || "").includes(MARKER) && !(bandeauDejaJoue && bandeauDejaJoue.includes(MA) && !bandeauDejaJoue.includes("freigegeben")),
        `le bandeau ne cite plus ce cas terminal — lu ${JSON.stringify(bandeauDejaJoue)}`);
      await page.screenshot({ path: "v10-r01-test51-klaerung.jpeg", type: "jpeg", quality: 70 });
      return;
    }

    const formOk = await fallAnlegen(page, MA, MARKER, "TEST51 SCHIRM — " + FRAGE);
    o.ok(formOk, "le formulaire « Fall anlegen » (Mitarbeiter/Schicht/Grund) se trouve et se remplit");
    await o.attendre(400);
    const absOk = await fallAnlegenAbsenden(page);
    o.ok(absOk, "le bouton « Fall anlegen » se clique");
    await o.attendre(1800);

    let k1 = await liesKarte(page, MARKER);
    o.mesure("fall_apres_anlegen", k1);
    o.ok(!!k1 && k1.status === "Klärung erforderlich",
      `le nouveau cas porte le statut « Klärung erforderlich » — lu ${JSON.stringify(k1 && k1.status)}`);

    // ---------- 3. Le bandeau du Lohn-Monat cite désormais ce cas ----------
    await segment(page, o, "Lohn-Monat");
    const bandeau2 = await liesBandeau(page);
    o.mesure("lohnmonat_bandeau_apres_anlegen", bandeau2);
    o.ok(!!bandeau2 && bandeau2.includes(MA) && bandeau2.includes("Klärung erforderlich"),
      `le bandeau « Lohn-Freigabe wartet auf Klärung » cite ${MA} (Klärung erforderlich) — lu ${JSON.stringify(bandeau2)}`);

    // ---------- 4. La question part à l'Einsatzleitung ----------
    await segment(page, o, "Klärung");
    await warteAufTitel(page, o, "LOHN-KLÄRUNG");
    const revealOk = await klickExactInKarte(page, MARKER, "📨 Frage an Einsatzleitung");
    o.ok(revealOk, "le bouton « Frage an Einsatzleitung » de ce cas se clique");
    await o.attendre(500);
    const remplOk = await fuelleTextareaInKarte(page, MARKER, FRAGE);
    o.ok(remplOk, "la zone de texte de la question se remplit");
    await o.attendre(300);
    const sendOk = await klickExactInKarte(page, MARKER, "📨 Senden");
    o.ok(sendOk, "le bouton « Senden » se clique");
    await o.attendre(1800);

    const k2 = await liesKarte(page, MARKER);
    o.mesure("fall_apres_frage", k2);
    o.ok(!!k2 && k2.status === "Frage gesendet", `statut « Frage gesendet » après l'envoi — lu ${JSON.stringify(k2 && k2.status)}`);
    o.ok(!!k2 && (k2.frage || "").includes(FRAGE), "la question posée reste visible sur le cas (trace)");

    // ---------- 5. Traversée vers Durchführung : l'Einsatzleitung répond ----------
    await klickText(page, "Durchführung");
    const surDf = await warteAufTitel(page, o, "KLÄRUNGEN DES LOHNBÜROS|DURCHFÜHRUNG DER SCHICHTEN");
    o.ok(surDf, "l'écran Durchführung se rend (frontière traversée, pas seulement nommée — Wortlaut 176)");

    const carteDf = await liesDurchfuehrungKarte(page, MARKER);
    o.mesure("durchfuehrung_karte_avant_antwort", carteDf);
    o.ok(!!carteDf && (carteDf.texte || "").includes(FRAGE),
      "le cas apparaît dans « KLÄRUNGEN DES LOHNBÜROS » avec sa question, côté Einsatzleitung");

    const revealAntwort = await klickExactDansDurchfuehrungKarte(page, MARKER, "💬 Antworten");
    o.ok(revealAntwort, "le bouton « Antworten » (Durchführung) se clique");
    await o.attendre(500);
    const remplAntwort = await fuelleTextareaDansDurchfuehrungKarte(page, MARKER, ANTWORT);
    o.ok(remplAntwort, "la zone de texte de la réponse se remplit");
    await o.attendre(300);
    const envoiAntwort = await klickExactDansDurchfuehrungKarte(page, MARKER, "Antworten");
    o.ok(envoiAntwort, "la réponse se soumet (bouton « Antworten » sans emoji, distinct du révélateur)");
    await o.attendre(1800);

    // ---------- 6. Retour au Lohn : « Antwort erhalten », le bandeau tient encore ----------
    await naviLohnAutomatisch(page, o);
    await segment(page, o, "Klärung");
    await warteAufTitel(page, o, "LOHN-KLÄRUNG");
    const k3 = await liesKarte(page, MARKER);
    o.mesure("fall_apres_antwort", k3);
    o.ok(!!k3 && k3.status === "Antwort erhalten", `statut « Antwort erhalten » après la réponse de l'Einsatzleitung — lu ${JSON.stringify(k3 && k3.status)}`);
    o.ok(!!k3 && (k3.antwort || "").includes(ANTWORT), "la réponse reste visible sur le cas, avec son auteur et son horodatage (trace)");

    await segment(page, o, "Lohn-Monat");
    const bandeau3 = await liesBandeau(page);
    o.mesure("lohnmonat_bandeau_apres_antwort", bandeau3);
    o.ok(!!bandeau3 && bandeau3.includes(MA) && bandeau3.includes("Antwort erhalten"),
      `le bandeau tient encore APRÈS la réponse — « Antwort erhalten » n'est pas « für Lohn freigegeben » — lu ${JSON.stringify(bandeau3)}`);

    // ---------- 7. Le Lohnmanager tranche — « geklärt » ----------
    await segment(page, o, "Klärung");
    await warteAufTitel(page, o, "LOHN-KLÄRUNG");
    const revealGekl = await klickExactInKarte(page, MARKER, "✔ geklärt …");
    o.ok(revealGekl, "le bouton « geklärt … » se clique");
    await o.attendre(500);
    const remplGekl = await fuelleTextareaInKarte(page, MARKER, ENTSCHEIDUNG);
    o.ok(remplGekl, "la zone de texte de la décision se remplit");
    await o.attendre(300);
    const envoiGekl = await klickExactInKarte(page, MARKER, "✔ geklärt");
    o.ok(envoiGekl, "la décision se soumet (bouton « geklärt » sans les points de suspension)");
    await o.attendre(1800);

    const k4 = await liesKarte(page, MARKER);
    o.mesure("fall_apres_geklaert", k4);
    o.ok(!!k4 && k4.status === "geklärt", `statut « geklärt » après la décision — lu ${JSON.stringify(k4 && k4.status)}`);
    o.ok(!!k4 && (k4.entscheidung || "").includes(ENTSCHEIDUNG), "la décision reste visible sur le cas (trace)");

    // ---------- 8. « geklärt » ne libère toujours pas la paie (n°236 tenu) ----------
    await segment(page, o, "Lohn-Monat");
    const bandeau4 = await liesBandeau(page);
    o.mesure("lohnmonat_bandeau_apres_geklaert", bandeau4);
    o.ok(!!bandeau4 && bandeau4.includes(MA) && bandeau4.includes("geklärt"),
      `le bandeau tient ENCORE — « geklärt » n'est pas « für Lohn freigegeben » (n°236) — lu ${JSON.stringify(bandeau4)}`);

    // ---------- 9. Libération — « für Lohn freigegeben » ----------
    await segment(page, o, "Klärung");
    await warteAufTitel(page, o, "LOHN-KLÄRUNG");
    const freiOk = await klickExactInKarte(page, MARKER, "💶 für Lohn freigeben");
    o.ok(freiOk, "le bouton « für Lohn freigeben » se clique");
    await o.attendre(1800);

    // Le cas quitte la liste par défaut (offeneFaelle) — révéler « auch
    // freigegebene zeigen » pour lire son statut final, comme la trace
    // permanente qu'il reste (n°236 : la fonction ne retire aucun euro,
    // elle retire le cas de « ce qui attend »).
    const disparu = await liesKarte(page, MARKER);
    o.mesure("fall_disparu_de_la_liste_ouverte", disparu);
    o.ok(!disparu, "le cas quitte la liste par défaut (offeneFaelle) une fois libéré");
    await zeigeErledigteAktivieren(page);
    await o.attendre(1000);
    const k5 = await liesKarte(page, MARKER);
    o.mesure("fall_apres_freigabe", k5);
    o.ok(!!k5 && k5.status === "für Lohn freigegeben", `statut final « für Lohn freigegeben » (« auch freigegebene zeigen » activé) — lu ${JSON.stringify(k5 && k5.status)}`);

    // ---------- 10. Le bandeau du Lohn-Monat cite désormais un cas de moins ----------
    await segment(page, o, "Lohn-Monat");
    const bandeau5 = await liesBandeau(page);
    o.mesure("lohnmonat_bandeau_apres_freigabe", bandeau5);
    o.ok(!(bandeau5 || "").includes(MARKER) && !(bandeau5 && bandeau5.includes(MA) && bandeau5.includes("geklärt")),
      `le point contesté n'attend plus — ce cas précis a quitté le bandeau — lu ${JSON.stringify(bandeau5)}`);

    await page.screenshot({ path: "v10-r01-test51-klaerung.jpeg", type: "jpeg", quality: 70 });
  },
};
