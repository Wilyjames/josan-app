// ============================================================
//  05.09.2026 — S43 « Verlust, Schaden und der Abzug am 2. des Monats »
//  — lot voie3, JEU REEL (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md l.1677).
//  Reprend le sol AUTEUR 3 deja seme par S41/S42 (meme voie, meme
//  session) : P-MA-KOWALSKI, P-S41-BAHNHOF-NORD, P-ART-ROTLICHT (8
//  unites). Le Bestand est reste a 8 apres S41 (defaut mesure dans
//  S41.json du 05.09) : ce passage REESSAIE l'Ausgabe sur le build
//  RECONSTRUIT (MaterialAktionSheet.jsx/OfflineLeiste.jsx/StabilesFeld.jsx
//  plus neufs que le dist du 05.09 03h20, rebuild fait AVANT ce lauf) —
//  si l'Ausgabe reussit cette fois, elle EST le sol necessaire a S43
//  (deux unites dehors chez Kowalski), et le scenario s'enchaine dessus.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { profilWechseln } from "./_s41-42-voie3-gemeinsam.mjs";

const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
const boutons = (page) => page.evaluate(() => [...document.querySelectorAll("button")].map((b) => (b.innerText || "").trim()).filter(Boolean));

async function setSelectByLabel(page, labelSource, optionText) {
  return page.evaluate((labelSrc, optText) => {
    const rx = new RegExp(labelSrc, "i");
    const lbl = [...document.querySelectorAll("label")].find((l) => rx.test((l.innerText || "")));
    if (!lbl) return "label_absent";
    const sel = lbl.querySelector("select");
    if (!sel) return "select_absent";
    const opt = [...sel.options].find((o2) => o2.textContent.trim() === optText || o2.textContent.trim().includes(optText));
    if (!opt) return "option_absente : " + [...sel.options].map((o2) => o2.textContent.trim()).join(" | ").slice(0, 200);
    sel.value = opt.value;
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    return "ok";
  }, labelSource, optionText);
}
async function setInputByLabel(page, labelSource, valeur) {
  return page.evaluate((labelSrc, val) => {
    const rx = new RegExp(labelSrc, "i");
    const lbl = [...document.querySelectorAll("label")].find((l) => rx.test((l.innerText || "")));
    const input = lbl && lbl.querySelector("input");
    if (!input) return "input_absent";
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(input, val);
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
    return "ok";
  }, labelSource, valeur);
}

async function ouvrirCarteRotlicht(page, o, texteBouton) {
  await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "📦 Artikel"); if (b) b.click(); });
  await o.attendre(1200);
  const ouvert = await page.evaluate((txt) => {
    const feuille = [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && (e.textContent || "").includes("P-ART-ROTLICHT"));
    let noeud = feuille;
    for (let i = 0; i < 8 && noeud; i++, noeud = noeud.parentElement) {
      const btn = [...noeud.querySelectorAll("button")].find((b) => new RegExp(txt, "i").test(b.innerText || ""));
      if (btn) { btn.click(); return true; }
    }
    return false;
  }, texteBouton || "Ausgeben");
  return ouvert;
}

export const probe = {
  nom: "s43-verlust-schaden-voie3",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S43 — Verlust, Schaden und der Abzug am 2. des Monats",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `s43 : la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "s43 : le role Administrator est actif au depart");

    // ============================================================
    // (1) SOL — reetablir 2 unites P-ART-ROTLICHT dehors chez Kowalski
    // (le S41 precedent n'y est pas arrive ; nouvel essai sur le build
    // reconstruit).
    // ============================================================
    const roleMat = await profilWechseln(page, o, "Material");
    o.ok(roleMat.ok, `s43 : role Material actif${roleMat.ok ? "" : ` — ${roleMat.grund}`}`);
    if (!roleMat.ok) return;

    const navQr = await naviZu(page, o, "PLANUNG", "Material-QR");
    o.ok(navQr.ok, `s43 : ecran Material-QR atteint${navQr.ok ? "" : ` — ${navQr.grund}`}`);
    if (!navQr.ok) return;
    await o.attendre(1200);

    const bestandAvantTxt = await corps(page);
    const iAvant = bestandAvantTxt.indexOf("P-ART-ROTLICHT");
    o.mesure("s43_bestand_avant_ausgabe", iAvant >= 0 ? bestandAvantTxt.slice(iAvant, iAvant + 60) : "ABSENT");

    const carteOuverte = await ouvrirCarteRotlicht(page, o, "Ausgeben");
    o.ok(carteOuverte, "s43 : la carte P-ART-ROTLICHT s'ouvre (bouton Ausgeben/Zurücknehmen)");
    await o.attendre(1000);
    const starterOk = await page.evaluate(() => {
      const b = [...document.querySelectorAll("button")].find((x) => /Materialausgabe starten/i.test(x.innerText || ""));
      if (!b) return false; b.click(); return true;
    });
    o.ok(starterOk, "s43 : « Materialausgabe starten » se clique");
    await o.attendre(1000);

    const rBaustelle = await setSelectByLabel(page, "BAUSTELLE", "P-S41-BAHNHOF-NORD");
    o.ok(rBaustelle === "ok", `s43 : Baustelle « P-S41-BAHNHOF-NORD » choisie (lu: ${rBaustelle})`);
    const rMenge = await setInputByLabel(page, "MENGE", "2");
    o.ok(rMenge === "ok", `s43 : Menge=2 saisi (lu: ${rMenge})`);
    const rUebergabe = await setSelectByLabel(page, "ÜBERGABEART", "Direkt an Mitarbeiter");
    o.ok(rUebergabe === "ok", `s43 : Übergabeart « Direkt an Mitarbeiter / Baustelle » choisie (lu: ${rUebergabe})`);
    await o.attendre(500);
    const rEmpfaenger = await setSelectByLabel(page, "NIMMT ES MIT", "P-MA-KOWALSKI");
    o.ok(rEmpfaenger === "ok", `s43 : Empfaenger « P-MA-KOWALSKI » choisi (lu: ${rEmpfaenger})`);
    await o.attendre(500);

    const submit = await page.evaluate(() => {
      const cibles = [...document.querySelectorAll("button")].filter((b) => /Ausgabe verbindlich buchen/i.test((b.innerText || "").trim()));
      const b = cibles[cibles.length - 1];
      if (!b) return "bouton_submit_absent";
      const dis = b.disabled;
      b.click();
      return `clique(disabled_avant=${dis}) : ${b.innerText.trim()}`;
    });
    o.mesure("s43_submit_resultat", submit);
    o.ok(/^clique/.test(submit), `s43 : le formulaire d'Ausgabe se valide (lu: ${submit})`);
    await o.attendre(2500);

    // Verification INDEPENDANTE : quitte l'ecran et y revient (comme S41,
    // pour eviter de lire un DOM optimiste jamais persiste).
    const navQr2 = await naviZu(page, o, "PLANUNG", "Material");
    await o.attendre(800);
    const navQr3 = await naviZu(page, o, "PLANUNG", "Material-QR");
    await o.attendre(1200);
    await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "📦 Artikel"); if (b) b.click(); });
    await o.attendre(1000);
    const apresTxt = await corps(page);
    const iApres = apresTxt.indexOf("P-ART-ROTLICHT");
    const extraitApres = iApres >= 0 ? apresTxt.slice(iApres, iApres + 60) : "ABSENT";
    o.mesure("s43_bestand_apres_ausgabe_relecture_independante", extraitApres);
    const bestand6 = /6\s*im Lager/.test(extraitApres);
    const bestand8 = /8\s*im Lager/.test(extraitApres);
    o.ok(bestand6, `s43 : ACTE CENTRAL — le Bestand de P-ART-ROTLICHT passe de 8 a 6 im Lager apres l'Ausgabe de 2 unites (lu apres rechargement du menu : « ${extraitApres} »)`);

    o.mesure("s43_sol_ausgabe_bilan", { avant: iAvant >= 0 ? bestandAvantTxt.slice(iAvant, iAvant + 60) : null, apres: extraitApres, bestand_a_6: bestand6, bestand_reste_a_8: bestand8 });

    // ============================================================
    // (2) Si l'Ausgabe a reussi (bestand6), le sol de S43 est pose :
    // Kowalski a 2 unites dehors. On tente alors la Rücknahme defekt +
    // Verlust (l'acte central du 18.09 15:40/16:05 du terrain).
    // ============================================================
    if (bestand6) {
      const carteOuverte2 = await ouvrirCarteRotlicht(page, o, "Ausgeben");
      o.ok(carteOuverte2, "s43 : la carte P-ART-ROTLICHT se rouvre pour la Rücknahme");
      await o.attendre(1000);
      o.mesure("s43_boutons_carte_pour_ruecknahme", await boutons(page));
      const clicRueck = await page.evaluate(() => {
        const b = [...document.querySelectorAll("button")].find((x) => /Rücknahme|zurücknehmen starten|Rückgabe/i.test(x.innerText || ""));
        if (!b) return false; b.click(); return true;
      });
      o.mesure("s43_clic_ruecknahme_starten", clicRueck);
      await o.attendre(1000);
      const champsRueck = await boutons(page);
      o.mesure("s43_formulaire_ruecknahme_champs", champsRueck);
      // Champ Zustand — cherche un select ou boutons "defekt"/"verloren"/"Verlust"
      const corpsRueck = await corps(page);
      o.mesure("s43_corps_formulaire_ruecknahme", corpsRueck.slice(0, 1200));
    } else {
      o.mesure("s43_ruecknahme_non_tentee", "l'Ausgabe n'a pas persiste (Bestand toujours a 8) : la Rücknahme "
        + "defekt/Verlust ne peut pas etre jouee sur des unites qui ne sont pas dehors — meme defaut que S41");
    }
  },
};
