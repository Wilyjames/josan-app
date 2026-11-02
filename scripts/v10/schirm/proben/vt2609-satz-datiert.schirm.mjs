// ============================================================
//  VT2609 · LAUF 3 · LE TAUX À DATE D'EFFET (E2) — KonditionenGueltigAb.
//  (Concept §7, §9 phase 0 point 1 : « taux à date d'effet (le second taux
//  au 01.12) » ; §2 « compléments de stock … un second taux à date d'effet
//  pour deux hommes (E2) ».)
//
//  IMPORTANT, lu dans le rapport de l'agent l3-welt (§pas_fait) : le fichier
//  de compléments WELT-LAUF3-ERGAENZUNG.json porte ces conditions (préfixe
//  `vt2609-l3-`, M03 et M08 au 01.12) mais n'a PAS été fusionné sur le
//  staging — « N'applique rien » est la mission de cet agent-là. Tant que
//  la coordination n'a pas joué `semis-staging.mjs --welt … --anwenden`,
//  cette sonde ne peut que CONSTATER l'absence, honnêtement (BLOCKED, jamais
//  un vert qui mentirait sur une donnée qui n'existe pas encore) ; elle est
//  écrite et câblée pour juger dès que le semis sera fait.
//
//  L'oracle (orakel.json `lohnkonditionenDatiert`) lit `state:lohnkonditionen`
//  directement (messung.js `lohnkonditionenDatiert`) — jamais le fichier de
//  complément. Lecture seule : aucune saisie, aucune version créée.
// ============================================================
import { naviZu } from "./_a9-navi.mjs";
import { ORAKEL, NAME, eur as euro, gleich, anfang } from "./_vt2609-gemeinsam.mjs";

export const probe = {
  nom: "vt2609-satz-datiert",
  braucht: "sitzung",
  origine: "VT2609 · LAUF 3 · orakel.json lohnkonditionenDatiert (state:lohnkonditionen, clause E2) — concept §2, §7, §9 phase 0 point 1",
  joue: async (page, o) => {
    if (!(await anfang(page, o))) return;
    const K = ORAKEL.lohnkonditionenDatiert;
    if (!K || !K.seme) {
      // Le sol ne porte pas encore les conditions datées du lauf : le dire est
      // la seule chose vraie ici (clause « source absente ≠ zéro »).
      // AUDIT 8, 08.10.2026 : ce constat sortait par `o.ok(true, …)`, un VERT
      // sur une donnée absente, alors que la phrase même dit BLOCKED. Il passe
      // par le troisième état du cadre, ni vert ni rouge (schirm.mjs l.1201).
      o.ohneMessung("state:lohnkonditionen ne porte aucune condition vt2609-* — le complément de stock n'est pas encore fusionné sur le staging (rapport l3-welt §pas_fait) ; sonde BLOCKED honnêtement, rien à comparer à l'écran");
      return;
    }
    const nav = await naviZu(page, o, "VERWALTUNG", "Stundenlöhne");
    o.ok(nav.ok, `écran Stundenlöhne atteint${nav.ok ? "" : " — " + nav.grund}`);
    if (!nav.ok) return;
    await o.attendre(1200);
    const schirm = await page.evaluate(() => !!document.querySelector('[data-anker="kondition.schirm"]'));
    o.ok(schirm, "l'écran des Konditionen mit Gültig-ab (kondition.schirm) est rendu");
    if (!schirm) return;
    for (const k of K.konditionen) {
      const nom = NAME[k.mitarbeiterId] || k.mitarbeiterId;
      // Ouvre chaque série (kge-serie-auf) qui porte ce nom, puis relit l'Historie.
      const versions = await page.evaluate((n) => {
        const txt = (el) => (el.innerText || "").replace(/\s+/g, " ").trim();
        const series = [...document.querySelectorAll('[data-anker="kondition.serie"]')];
        const s = series.find((el) => txt(el.querySelector(".kge-serie-titel")).includes(n));
        if (!s) return null;
        const bouton = s.querySelector('[data-anker="kondition.serie-auf"]');
        if (bouton && bouton.getAttribute("aria-expanded") !== "true") bouton.click();
        return s.id || true;
      }, nom);
      o.mesure(`serie_${k.mitarbeiterId}`, versions);
      o.ok(!!versions, `${nom} : une série de Konditionen est rendue (kondition.serie)`);
      if (!versions) continue;
      await o.attendre(500);
      const lu = await page.evaluate((n) => {
        const txt = (el) => (el.innerText || "").replace(/\s+/g, " ").trim();
        const series = [...document.querySelectorAll('[data-anker="kondition.serie"]')];
        const s = series.find((el) => txt(el.querySelector(".kge-serie-titel")).includes(n));
        if (!s) return [];
        return [...s.querySelectorAll('[data-anker="kondition.version"]')].map((v) => txt(v));
      }, nom);
      o.mesure(`versions_${k.mitarbeiterId}`, lu);
      const attendu = euro(k.wert);
      const trouve = lu.some((ligne) => ligne.includes(attendu));
      o.ok(trouve, `${nom} : une version porte ${attendu} à effet du ${k.gueltigAb} (oracle) — lu parmi ${JSON.stringify(lu)}`);
    }
  },
};
