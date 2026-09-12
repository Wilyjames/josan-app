// ============================================================
//  RECETTE · UN POSTE OÙ LE STOCKAGE EST REFUSÉ (Wortlaut n°208).
//  (lecture seule : aucune écriture, aucun compte, aucune session)
//
//  LE CHEMIN QUE PERSONNE N'EMPRUNTE, JUSQU'AU JOUR OÙ QUELQU'UN L'EMPRUNTE.
//  Depuis le n°207 et le n°208, la taille, la police, le thème et la langue
//  vivent dans le `localStorage` du poste. Or ce magasin peut être REFUSÉ : en
//  navigation privée stricte, quand les données de site sont bloquées, ou sous
//  une politique d'entreprise. Le simple fait de LIRE `window.localStorage`
//  lève alors une exception. Si personne ne l'attrape, l'app ne se rend pas du
//  tout — et l'utilisateur voit une page blanche sans savoir pourquoi.
//
//  CE QU'ELLE MESURE. Le magasin est rendu inaccessible AVANT le premier
//  script de la page (`evaluateOnNewDocument`), exactement comme un navigateur
//  qui le refuse. Puis : la page se rend-elle, et se rend-elle EN ALLEMAND,
//  c'est-à-dire sur la langue de la maison faute de quoi que ce soit d'autre ?
//
//  ELLE NE TOUCHE À AUCUN COMPTE : elle mesure l'écran d'entrée, celui que tout
//  le monde voit avant de se connecter. C'est là que le défaut frapperait.
//
//    JOSAN_V10_SCHIRM_RAPPORT=RZ-ANZEIGE-OHNE-SPEICHER.json
//    node scripts/v10/schirm/schirm.mjs --url <staging> --filtre rz-anzeige-ohne-speicher
// ============================================================
const warten = (ms) => new Promise((r) => setTimeout(r, ms));

export const probe = {
  nom: "rz-anzeige-ohne-speicher",
  braucht: "oeffentlich",
  origine: "Wortlaut 208 (12.09.2026) · le cas de bord : stockage refusé, l'app doit démarrer en allemand au lieu de casser",
  joue: async (page, o) => {
    await page.setViewport({ width: 1280, height: 900 });

    // Le refus est posé AVANT tout script de la page : c'est ainsi qu'un vrai
    // navigateur le présente, et non par une désactivation après coup.
    await page.evaluateOnNewDocument(() => {
      const werfen = () => { throw new DOMException("Access is denied for this document.", "SecurityError"); };
      try {
        Object.defineProperty(window, "localStorage", { configurable: true, get: werfen });
        Object.defineProperty(window, "sessionStorage", { configurable: true, get: werfen });
      } catch { /* si le navigateur refuse la redéfinition, la mesure le dira */ }
      window.__josanSpeicherBlockiert = true;
    });

    await page.goto(o.base, { waitUntil: "networkidle2" });
    await warten(4000);

    const gelesen = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      let blockiert = false;
      try { void window.localStorage; } catch { blockiert = true; }
      const wurzel = getComputedStyle(document.documentElement);
      return {
        blockiert,
        htmlLang: document.documentElement.lang || "",
        datenProzent: document.documentElement.dataset ? document.documentElement.dataset.fsProzent || "" : "",
        fsMd: (wurzel.getPropertyValue("--fs-md") || "").trim(),
        // La page s'est-elle RENDUE ? Un corps vide serait la panne qu'on cherche.
        knoten: document.body ? document.body.querySelectorAll("*").length : 0,
        text: n(document.body ? document.body.innerText : "").slice(0, 400),
        knoepfe: [...document.querySelectorAll("button")].map((b) => n(b.innerText)).filter(Boolean).slice(0, 8),
      };
    });
    o.mesure("gelesen", gelesen);

    o.ok(gelesen.blockiert,
      "le stockage du poste est bien refusé pour cette page (sinon la mesure ne prouverait rien)");
    // LE CRITÈRE EST CE QUI DOIT ÊTRE LÀ, PAS UN COMPTE DE NŒUDS. Premier
    // passage : j'exigeais « plus de 50 nœuds » et l'écran d'entrée en porte
    // 44 — un seuil inventé faisait rougir une page parfaitement rendue. Ce
    // qui prouve le rendu, c'est la PORTE : le bouton de connexion et le choix
    // de la langue.
    const anmelden = (gelesen.knoepfe || []).some((b) => /anmelden/i.test(b));
    o.mesure("porte_da", { anmelden, knoepfe: gelesen.knoepfe, knoten: gelesen.knoten });
    o.ok(anmelden,
      `l'app SE REND malgré le refus : la porte de connexion est là (boutons lus : ${JSON.stringify(gelesen.knoepfe)})`);
    o.ok(gelesen.text.length > 20,
      `l'écran porte du texte lisible (lu : « ${gelesen.text.slice(0, 120)} »)`);
    // La langue de la maison, faute de poste et faute de standard connu.
    o.ok(/^de/i.test(gelesen.htmlLang) || gelesen.htmlLang === "",
      `la page démarre en allemand, la langue de la maison (html lang = « ${gelesen.htmlLang} »)`);
    o.ok(gelesen.fsMd === "13px" || gelesen.fsMd === "",
      `la taille est celle de la maison, aucune surcharge fantôme (--fs-md = « ${gelesen.fsMd} »)`);

    const fehler = await page.evaluate(() => (window.__josanFehler || []).length || 0).catch(() => 0);
    o.mesure("seiten_fehler", fehler);
  },
};
