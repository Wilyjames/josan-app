// ============================================================
//  SCHIRM · TEST 46 (VERTRAGSART ET LOHNSTEUER) — chaque type de contrat,
//  le temps partiel et ses heures contractuelles, la classe d'imposition,
//  l'effet sur le net.
//
//  ORIGINE : docs/TEST-ULTIME-COMPLET.md l.769-775 — « Teste : chaque
//  type de contrat · le temps partiel et ses heures contractuelles · la
//  classe d'imposition · l'effet sur le net. » Wortlaut 102 (les six
//  classes 1-6, libellés légaux §38b EStG, la classe VOYAGE mais le
//  CALCUL de la retenue reste chez le Steuerberater — l'app livre
//  Brutto + classe, elle n'applique pas le Programmablaufplan du BMF).
//
//  CE QUE LA SONDE PROUVE :
//    · le catalogue VERTRAGSARTEN (8 contrats) et le catalogue
//      STEUERKLASSEN (1-6, libellé légal) sont EXACTEMENT ceux du
//      catalogue source (src/lib/vertrag.js), à l'écran Stundenlöhne ;
//    · les six comptes P-R01-* posés par le PRÉALABLE (Wortlaut 174+175,
//      scripts/v10/tmp/semis-vertrag.mjs) portent TOUJOURS leur contrat
//      et leur classe — le semis RESTE, la sonde le relit ;
//    · le temps partiel a ses heures contractuelles : le Nachweis d'un
//      P-R01-VOLLZEIT (168 h), d'un P-R01-TEILZEIT80 (80 h) et d'un
//      P-R01-GERING36 (36 h) lit « Sollstunden (Vertrag) » = l'heure
//      EFFECTIVE du contrat (défaut du catalogue ou override
//      sd.vertragStunden, jamais une valeur figée) ;
//    · l'effet sur le net : la Lohnsteuerklasse à elle seule NE BOUGE
//      PAS le Lohnkosten-Gesamt (Brutto) d'un Mitarbeiter — changée de
//      1 à 5 sur P-R01-VOLLZEIT puis relue au Nachweis, restaurée à sa
//      valeur de semis ensuite (n°102 : la classe VOYAGE vers DATEV,
//      elle n'entre dans AUCUN calcul de l'app).
//
//  RÉ-EXÉCUTION : comme TEST 43, cette sonde LIT l'état avant d'agir et
//  ne suppose jamais un monde vierge — le semis-vertrag (Wortlaut
//  174+175) reste d'un lauf à l'autre.
// ============================================================
import { klickText } from "../../gemeinsam.mjs";
import {
  sollGrundlohn, sollSteuerklasse,
  steuerklasseBasisHerstellen, steuerklasseSolZurueckgeben,
} from "../semis-soll.mjs";

// n°431 — ni le Grundlohn ni la Lohnsteuerklasse canoniques ne se recopient
// ici : ils se LISENT au seul endroit qui les porte (schirm/semis-soll.mjs).
// Cette table était jusqu'ici le seul endroit du dépôt à connaître ces valeurs,
// et c'est précisément parce que les sondes qui écrivent ces champs ne
// pouvaient PAS s'y référer qu'elles restauraient chacune vers sa propre
// lecture — le cliquet de n°431. Deux tables jumelles auraient reconstruit le
// même piège une marche plus loin. Seul le contrat reste ici : aucune sonde ne
// l'écrit, donc aucun cliquet ne peut le faire tourner.
const SOLL = {
  "P-R01-VOLLZEIT":    { vertrag: "vollzeit_168" },
  "P-R01-TEILZEIT80":  { vertrag: "teilzeit_80" },
  "P-R01-TZ80-OHNE-Z": { vertrag: "teilzeit_80_oz" },
  "P-R01-GERING36":    { vertrag: "geringfuegig_36" },
  "P-R01-WERKSTUDENT": { vertrag: "werkstudent_80" },
};
for (const [nom, soll] of Object.entries(SOLL)) {
  soll.std = sollGrundlohn(nom);
  soll.stkl = sollSteuerklasse(nom);
}

const VERTRAGSARTEN = [
  { id: "geringfuegig_36",  label: "Geringfügig 36 h (SAKRA)" },
  { id: "geringfuegig_40",  label: "Geringfügig 40 h" },
  { id: "teilzeit_80",      label: "Teilzeit 80 h" },
  { id: "teilzeit_80_oz",   label: "Teilzeit 80 h · ohne Zuschläge" },
  { id: "teilzeit_100",     label: "Teilzeit 100 h" },
  { id: "teilzeit_100_oz",  label: "Teilzeit 100 h · ohne Zuschläge" },
  { id: "werkstudent_80",   label: "Werkstudent 80 h" },
  { id: "vollzeit_168",     label: "Vollzeit 168 h" },
];
const STEUERKLASSE_INFO = {
  1: "ledig / geschieden / verwitwet",
  2: "alleinerziehend (Entlastungsbetrag)",
  3: "verheiratet — höheres Einkommen (mit V)",
  4: "verheiratet — beide ähnlich",
  5: "verheiratet — geringeres Einkommen (mit III)",
  6: "zweites Arbeitsverhältnis",
};

const lireZeilen = (page) => page.evaluate(() => {
  const s = [...document.querySelectorAll("section.sec")].find((x) => (x.querySelector(".sec-t") || {}).innerText?.startsWith("STUNDENLÖHNE"));
  return [...s.querySelectorAll("tbody tr")].map((tr) => {
    const sels = tr.querySelectorAll("select");
    const inps = tr.querySelectorAll("input.lohn");
    // n°122 : un Mitarbeiter avec un Funktionszusatz propre porte un badge
    // « ±N » DANS la même cellule que son nom (span.wchip, après le bouton
    // « ± Zusätze ») — trouvé sur P-R01-VOLLZEIT (posé par TEST 43). Les
    // DEUX suffixes se retirent, sinon le nom lu ne correspond plus à
    // aucun compte du semis.
    return { name: ((tr.querySelector("td.b") || {}).innerText || "").replace("± Zusätze", "").replace(/±\d+\s*$/, "").trim(),
      vertrag: sels[0] ? sels[0].value : null, stkl: sels[1] ? sels[1].value : null, std: inps[0] ? inps[0].value : null };
  });
});

async function setzeSelect(page, name, rang, val) {
  await page.evaluate((name, rang, val) => {
    const s = [...document.querySelectorAll("section.sec")].find((x) => (x.querySelector(".sec-t") || {}).innerText?.startsWith("STUNDENLÖHNE"));
    const tr = [...s.querySelectorAll("tbody tr")].find((r) => (r.querySelector("td.b") || {}).innerText?.startsWith(name));
    const el = tr.querySelectorAll("select")[rang];
    el.scrollIntoView({ block: "center" });
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(el, val);
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }, name, rang, val);
}

const lireNachweis = (page) => page.evaluate(() => {
  const sec = [...document.querySelectorAll("section.sec")].find((s) => /STUNDENZETTEL/.test((s.querySelector(".sec-t") || {}).innerText || ""));
  if (!sec) return null;
  const panels = [...sec.querySelectorAll(".ln-panel")];
  const lohnkosten = panels.find((p) => /^Lohnkosten$/.test((p.querySelector(".ln-panel-t") || {}).innerText || ""));
  const azk = panels.find((p) => /^AZK$/.test((p.querySelector(".ln-panel-t") || {}).innerText || ""));
  // n°327bis (leçon déjà payée ailleurs) : les lignes n'ont pas toutes le
  // même nombre de cellules — Sollstunden en a DEUX (label, valeur),
  // Lohnkosten-Gesamt en a QUATRE (label, —, —, valeur). La valeur est
  // TOUJOURS la DERNIÈRE cellule, jamais un index fixe.
  const zeile = (panel, label) => {
    if (!panel) return null;
    const tr = [...panel.querySelectorAll("tbody tr")].find((r) => ((r.querySelector("td") || {}).innerText || "").trim() === label);
    if (!tr) return null;
    const tds = tr.querySelectorAll("td");
    return tds.length ? tds[tds.length - 1].innerText.trim() : null;
  };
  return { gesamt: zeile(lohnkosten, "Lohnkosten-Gesamt"), soll: zeile(azk, "Sollstunden (Vertrag)") };
});

async function waehleMitarbeiter(page, name) {
  await page.evaluate((name) => {
    const sec = [...document.querySelectorAll("section.sec")].find((s) => /STUNDENZETTEL/.test((s.querySelector(".sec-t") || {}).innerText || ""));
    const sel = sec.querySelector(".kf-lt-akt select");
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(sel, name);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
  }, name);
}

export const probe = {
  nom: "lohn-vertragsart-steuerklasse",
  braucht: "sitzung",
  origine: "R01 · TEST 46 (VERTRAGSART ET LOHNSTEUER)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    await o.attendre(3000);
    const surLaMaison = await page.evaluate(() => !document.querySelector("input[type=password]"));
    o.ok(surLaMaison, "le profil V10 arrive connecté (aucun formulaire de connexion)");
    if (!surLaMaison) return;

    // ---------- 1. Stundenlöhne : catalogues + semis ----------
    // n°327bis : la production varie en latence — le clic se RÉPÈTE tant que
    // la section n'est pas rendue, au lieu d'un unique essai suivi d'un
    // sondage à durée fixe (ce qui a rougi à faux au 3e lauf de rejeu).
    const versStundenloehne = async () => {
      await klickText(page, "Lohn");
      await o.attendre(1500);
      await klickText(page, "Stundenlöhne", { genau: true });
      let pret = false;
      for (let i = 0; i < 12 && !pret; i++) {
        await o.attendre(800);
        pret = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
          .some((s) => /STUNDENLÖHNE.*JE MITARBEITER/.test((s.querySelector(".sec-t") || {}).innerText || "")));
      }
      return pret;
    };
    let pret = await versStundenloehne();
    if (!pret) pret = await versStundenloehne();
    o.ok(pret, "la section STUNDENLÖHNE JE MITARBEITER & FUNKTION est rendue");
    if (!pret) return;

    const kataloge = await page.evaluate(() => {
      const s = [...document.querySelectorAll("section.sec")].find((x) => (x.querySelector(".sec-t") || {}).innerText?.startsWith("STUNDENLÖHNE"));
      const tr = s.querySelectorAll("tbody tr")[0];
      const vSel = tr.querySelectorAll("select")[0];
      const kSel = tr.querySelectorAll("select")[1];
      return {
        vertrag: [...vSel.querySelectorAll("option")].map((o) => ({ value: o.value, text: o.textContent })),
        stkl: [...kSel.querySelectorAll("option")].map((o) => ({ value: o.value, text: o.textContent })),
      };
    });
    o.mesure("catalogue_vertrag", kataloge.vertrag);
    o.mesure("catalogue_stkl", kataloge.stkl);
    o.ok(kataloge.vertrag.length === VERTRAGSARTEN.length + 1,
      `le sélecteur Vertrag porte les ${VERTRAGSARTEN.length} contrats du catalogue + « — kein Vertrag — » (lu: ${kataloge.vertrag.length})`);
    const vertragOk = VERTRAGSARTEN.every((v, i) => kataloge.vertrag[i + 1]
      && kataloge.vertrag[i + 1].value === v.id && kataloge.vertrag[i + 1].text.startsWith(v.label));
    o.ok(vertragOk, "chaque contrat du catalogue source (src/lib/vertrag.js) apparaît, dans l'ordre, avec son libellé");
    o.ok(kataloge.stkl.length === 7, `le sélecteur StKl. porte les 6 classes + « — » (lu: ${kataloge.stkl.length})`);
    const stklOk = [1, 2, 3, 4, 5, 6].every((k, i) => {
      const opt = kataloge.stkl[i + 1];
      return opt && opt.value === String(k) && opt.text === `${k} — ${STEUERKLASSE_INFO[k]}`;
    });
    o.ok(stklOk, "chaque Lohnsteuerklasse porte son libellé légal exact (§38b EStG)");

    const avant = await lireZeilen(page);
    o.mesure("semis_avant", avant.filter((l) => l.name && l.name.startsWith("P-R01")));
    for (const [nom, soll] of Object.entries(SOLL)) {
      const l = avant.find((x) => x.name === nom);
      o.ok(!!l, `${nom} existe toujours à l'écran (semis Wortlaut 174+175, jamais effacé)`);
      if (!l) continue;
      o.ok(l.vertrag === soll.vertrag && l.stkl === soll.stkl && String(l.std) === soll.std,
        `${nom} porte toujours contrat=${soll.vertrag}, StKl=${soll.stkl}, Grundlohn=${soll.std} (lu: ${JSON.stringify(l)})`);
    }

    // ---------- 2. Le volume effectif de chaque contrat (défaut ou override) ----------
    const volumen = await page.evaluate(() => {
      const s = [...document.querySelectorAll("section.sec")].find((x) => (x.querySelector(".sec-t") || {}).innerText?.startsWith("VERTRAGSVOLUMEN"));
      const heads = [...s.querySelectorAll("thead th")].map((th) => th.getAttribute("title"));
      const inputs = [...s.querySelectorAll("tbody input")];
      return heads.map((label, i) => ({ label, valeur: inputs[i].value, defaut: inputs[i].placeholder }));
    });
    o.mesure("vertragsvolumen", volumen);
    const effektiv = (label) => {
      const v = volumen.find((x) => x.label === label);
      return v ? Number(v.valeur || v.defaut) : null;
    };
    const hVollzeit = effektiv("Vollzeit 168 h");
    const hTeilzeit80 = effektiv("Teilzeit 80 h");
    const hGering36 = effektiv("Geringfügig 36 h (SAKRA)");
    o.ok([hVollzeit, hTeilzeit80, hGering36].every((h) => Number.isFinite(h) && h > 0),
      `les trois volumes de contrat testés se lisent (Vollzeit=${hVollzeit}, Teilzeit80=${hTeilzeit80}, Gering36=${hGering36})`);

    // ---------- 3. Steuerklasse de P-R01-VOLLZEIT : la BASE, pas la lecture ----------
    // n°431 (seconde moitié) : cette sonde partait de ce qu'elle LISAIT, puis
    // restaurait vers cette lecture. Une instance concurrente jouant la même
    // sonde (cinq Reviere, même production) pouvait donc lui faire adopter sa
    // valeur de travail comme vérité et la re-poser — le cliquet, mesuré en
    // direct par K-0498 (classe restée à 5 au lieu de 1). Elle part désormais
    // de la CONSTANTE, et répare la base si une voisine l'a déplacée.
    const baseStkl = await steuerklasseBasisHerstellen({
      ma: "P-R01-VOLLZEIT",
      lire: async (m) => { const l = (await lireZeilen(page)).find((x) => x.name === m); return l ? l.stkl : null; },
      ecrire: (m, v) => setzeSelect(page, m, 1, v),
      attendre: (ms) => o.attendre(ms), o, praefix: "test46",
    });
    const stklOrigine = sollSteuerklasse("P-R01-VOLLZEIT");
    if (baseStkl.basis == null) return;   // base non établie : ne pas mesurer sur du sable

    // ---------- 4. Nachweis : les heures contractuelles, par contrat ----------
    const versNachweis = async () => {
      await klickText(page, "Lohn (automatisch)", { genau: true });
      await o.attendre(1500);
      await klickText(page, "Nachweis", { genau: true });
      let ok = false;
      for (let i = 0; i < 10 && !ok; i++) {
        await o.attendre(700);
        ok = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
          .some((s) => /STUNDENZETTEL/.test((s.querySelector(".sec-t") || {}).innerText || "")));
      }
      return ok;
    };
    let surNachweis = await versNachweis();
    if (!surNachweis) surNachweis = await versNachweis();
    o.ok(surNachweis, "l'onglet Nachweis (Lohn automatisch) se rend");
    if (!surNachweis) return;

    const casNachweis = [
      { nom: "P-R01-VOLLZEIT", attendu: hVollzeit },
      { nom: "P-R01-TEILZEIT80", attendu: hTeilzeit80 },
      { nom: "P-R01-GERING36", attendu: hGering36 },
    ];
    let gesamtVollzeitAvant = null;
    for (const cas of casNachweis) {
      await waehleMitarbeiter(page, cas.nom);
      await o.attendre(1800);
      const n = await lireNachweis(page);
      o.mesure(`nachweis_${cas.nom}`, n);
      o.ok(!!n, `le Nachweis de ${cas.nom} se rend`);
      if (!n) continue;
      const sollLu = Number(String(n.soll || "0").replace(/\./g, "").replace(",", "."));
      o.ok(sollLu === cas.attendu,
        `${cas.nom} : Sollstunden (Vertrag) = ${cas.attendu} h, l'heure contractuelle de son contrat (lu: ${n.soll})`);
      if (cas.nom === "P-R01-VOLLZEIT") gesamtVollzeitAvant = n.gesamt;
    }
    o.ok(gesamtVollzeitAvant != null, "le Lohnkosten-Gesamt de P-R01-VOLLZEIT (référence AVANT) a été lu");

    // ---------- 5. L'effet sur le net : la classe d'imposition seule ne bouge rien ----------
    const nouvelleClasse = stklOrigine === "5" ? "3" : "5";
    let surStundenloehne = await versStundenloehne();
    if (!surStundenloehne) surStundenloehne = await versStundenloehne();
    o.ok(surStundenloehne, "retour sur Stundenlöhne (pour changer la classe)");
    if (surStundenloehne) {
      await setzeSelect(page, "P-R01-VOLLZEIT", 1, nouvelleClasse);
      await o.attendre(1500);
    }
    const apresChangement = surStundenloehne ? (await lireZeilen(page)).find((l) => l.name === "P-R01-VOLLZEIT") : null;
    o.ok(apresChangement && apresChangement.stkl === nouvelleClasse,
      `la classe de P-R01-VOLLZEIT passe de ${stklOrigine} à ${nouvelleClasse} (lu: ${apresChangement && apresChangement.stkl})`);

    let nApres = null;
    if (await versNachweis()) {
      await waehleMitarbeiter(page, "P-R01-VOLLZEIT");
      await o.attendre(1800);
      nApres = await lireNachweis(page);
    }
    o.mesure("nachweis_P-R01-VOLLZEIT_apres_classe", nApres);
    o.ok(!!nApres && nApres.gesamt === gesamtVollzeitAvant,
      `Lohnkosten-Gesamt INCHANGÉ par le seul changement de classe (avant: ${gesamtVollzeitAvant}, après: ${nApres && nApres.gesamt}) — n°102 : la classe VOYAGE, elle ne calcule rien`);

    // ---------- 6. Restauration du semis (la classe d'origine, pour les prochains ticks) ----------
    let surStundenloehne2 = await versStundenloehne();
    if (!surStundenloehne2) surStundenloehne2 = await versStundenloehne();
    o.ok(surStundenloehne2, "retour sur Stundenlöhne (pour rendre le sol)");
    if (surStundenloehne2) {
      // n°431 : la constante, SANS CONDITION, et vérifiée contre elle — jamais
      // contre une lecture de départ qui pouvait déjà être polluée.
      await steuerklasseSolZurueckgeben({
        ma: "P-R01-VOLLZEIT",
        lire: async (m) => { const l = (await lireZeilen(page)).find((x) => x.name === m); return l ? l.stkl : null; },
        ecrire: (m, v) => setzeSelect(page, m, 1, v),
        attendre: (ms) => o.attendre(ms), o, praefix: "test46",
      });
    }

    await page.screenshot({ path: "v10-r01-test46-vertragsart-steuerklasse.jpeg", type: "jpeg", quality: 70 });
  },
};
