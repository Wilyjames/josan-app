// ============================================================
//  05.09.2026 — REMESURE voie5, SOL prealable a S99/S100 (docs/AUTOPILOT/
//  SZENARIEN-100-TERRAIN.md, AUTEUR 5). La vague 1 (04.09) a rendu les
//  deux scenarios SANS_MESURE par reconnaissance seule (aucun objet seme,
//  aucun acte joue) : INTERDIT a cette vague. Cette sonde VERIFIE puis
//  SEME ce qui manque encore au sol AUTEUR 5 pour S99/S100 precisement
//  (P-MA-01 Osman, P-MA-05 Dennis, P-BST-HANAU-NORD, P-BST-KASSEL-OST) —
//  P-MA-02/04/06 et P-UK-HAUS-ROSSDORF ont deja ete semes par le lot
//  S96-98 de cette meme voie (docs/AUTOPILOT/SZENARIEN-100-LAUF/
//  2026-09-05/9{6,7,8}.json) : on ne les reseme pas, on les LIT pour
//  confirmer qu'ils tiennent (regle (2) — ne pas rendre le sol partage).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const corpsTexte = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

async function semerMitarbeiter(page, o, code, nomComplet) {
  const avant = await page.evaluate(() => document.querySelectorAll(".tbl.tbl-karten tbody tr").length);
  const clicAdd = await klickText(page, "+ Mitarbeiter");
  if (!clicAdd) return { ok: false, motif: "bouton « + Mitarbeiter » introuvable" };
  await o.attendre(1000);
  const rempli = await page.evaluate(({ avant, nom }) => {
    const rows = [...document.querySelectorAll(".tbl.tbl-karten tbody tr")];
    if (rows.length <= avant) return { ok: false, motif: "aucune ligne ajoutee" };
    const row = rows[rows.length - 1];
    const inp = row.querySelector("input.inp.cell");
    if (!inp) return { ok: false, motif: "champ nom introuvable" };
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, nom);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    inp.dispatchEvent(new Event("change", { bubbles: true }));
    inp.blur();
    return { ok: true };
  }, { avant, nom: nomComplet });
  await o.attendre(1200);
  return { ok: rempli.ok, motif: rempli.motif, code };
}

// ============================================================
//  INSTRUMENT CORRIGE (correcteur S99/S100, 05.09.2026) — DIRE DANS QUELLE
//  SEMAINE ON SEME.
//
//  Les deux rendus (S99 et S100) portent le meme constat : « Kasten confirme
//  present juste apres son semis ET apres F5, introuvable a la relecture
//  ulterieure », cause non elucidee. La cause est LISIBLE AU CODE, et ce
//  n'est pas une perte de donnee :
//    · App.jsx l.782 : `const t=weekIndexForDate({weeks},today0()); if(t>=0)setWi(t);`
//    · woche.js l.538 : `weekIndexForDate` rend -1 quand AUCUNE semaine
//      chargee ne contient aujourd'hui ;
//    · alors `wi` reste a sa valeur initiale 0 (App.jsx l.509) — la PREMIERE
//      semaine de la fenetre de chargement (ladeplan.js `wochenFenster` :
//      -240/+420 jours), c'est-a-dire la PLUS ANCIENNE, pas celle d'aujourd'hui.
//  Le Kasten est donc seme dans la semaine AFFICHEE a cet instant, qui n'est
//  pas forcement celle d'aujourd'hui ; des qu'une autre voie cree la semaine
//  courante, le Wochenplan s'ouvre AILLEURS et le Kasten n'est plus sous les
//  yeux — sans avoir bouge.
//  La sonde releve donc le TAG de la semaine affichee au semis et a la
//  relecture : sans lui, « present » et « absent » ne parlent pas du meme
//  endroit et aucun verdict n'est possible.
// ============================================================
const wochenTag = (page) => page.evaluate(() => {
  const sel = [...document.querySelectorAll("select")].find((s) => /\d{2}\.\d{2}\s*-\s*\d{2}\.\d{2}|KW/.test(s.innerText || ""));
  const opt = sel && sel.selectedOptions && sel.selectedOptions[0];
  return (opt && opt.textContent.trim()) || (sel && sel.value) || null;
});

async function semerBaustelle(page, o, nomKasten, adresse) {
  const nav = await naviZu(page, o, "PLANUNG", "Wochenplan");
  if (!nav.ok) return { ok: false, motif: `Wochenplan non atteint — ${nav.grund}` };
  await o.attendre(1500);
  const wocheBeimSemis = await wochenTag(page);
  o.mesure(`woche_beim_semis_${nomKasten}`, wocheBeimSemis);
  const texteAvant = await corpsTexte(page);
  if (texteAvant.includes(nomKasten)) return { ok: true, motif: "deja present", wocheBeimSemis };

  const clicBaustelle = await page.evaluate(() => {
    const b = [...document.querySelectorAll("button")].find((x) => !x.closest(".side-nav") && (x.innerText || "").trim() === "Baustelle");
    if (b) { b.click(); return true; }
    return false;
  });
  if (!clicBaustelle) return { ok: false, motif: "bouton « Baustelle » introuvable" };
  await o.attendre(1200);

  const nomPose = await page.evaluate((nom) => {
    // StabilesFeld (src/components/StabilesFeld.jsx) rend un <input> SANS
    // attribut `type` explicite (React n'ecrit que les props donnees) :
    // le selecteur `input[type=text]` ne matche donc RIEN sur ce champ
    // precis — fautif mesure le 05.09 (voie5, ce lot). On filtre par
    // placeholder seul, sur tout <input>/<textarea>.
    const inputs = [...document.querySelectorAll("input, textarea")].filter((x) => !x.closest(".side-nav"));
    const champ = inputs.find((x) => (x.placeholder || "").includes("Baustellen-Name"));
    if (!champ) {
      return {
        ok: false, motif: "champ Baustellen-Name introuvable",
        diag_inputs: inputs.slice(0, 20).map((x) => ({ tag: x.tagName, ph: x.placeholder || null, cls: String(x.className || "").slice(0, 40) })),
      };
    }
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(champ, nom);
    champ.dispatchEvent(new Event("input", { bubbles: true }));
    champ.dispatchEvent(new Event("change", { bubbles: true }));
    champ.dispatchEvent(new Event("blur", { bubbles: true }));
    return { ok: true, relu: champ.value };
  }, nomKasten);
  if (!nomPose.ok) return { ok: false, motif: nomPose.motif };
  await o.attendre(500);

  await page.evaluate((adr) => {
    const inputs = [...document.querySelectorAll("input, textarea")].filter((x) => !x.closest(".side-nav"));
    const champ = inputs.find((x) => (x.placeholder || "").includes("Baustellen-Adresse"));
    if (champ) {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(champ, adr);
      champ.dispatchEvent(new Event("input", { bubbles: true }));
      champ.dispatchEvent(new Event("change", { bubbles: true }));
      champ.dispatchEvent(new Event("blur", { bubbles: true }));
    }
  }, adresse);
  await o.attendre(500);

  const joursPoses = await page.evaluate(() => {
    const jours = ["Mo", "Di", "Mi", "Do", "Fr"];
    const c = [];
    for (const j of jours) {
      const b = [...document.querySelectorAll("button")].find((x) => !x.closest(".side-nav") && (x.innerText || "").trim() === j);
      if (b) { b.click(); c.push(j); }
    }
    return c;
  });
  await o.attendre(1500);

  // Chercher un bouton de commit explicite ; a defaut, chercher un bouton
  // de fermeture du panneau (le champ se sauvegarde possiblement au blur/×,
  // meme mecanique que le reste de l'app, App.jsx).
  const boutonsVus = await page.evaluate(() => [...new Set([...document.querySelectorAll("button")]
    .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean))].slice(0, 60));
  let commit = await klickText(page, "Weiter") || await klickText(page, "Speichern")
    || await klickText(page, "Anlegen") || await klickText(page, "Übernehmen")
    || await klickText(page, "Fertig") || await klickText(page, "Erstellen");
  if (!commit) {
    // fermeture par la croix du panneau (×) si aucun bouton de commit nomme n'existe
    commit = await page.evaluate(() => {
      const x = [...document.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === "×" || (b.innerText || "").trim() === "✕");
      if (x) { x.click(); return true; }
      return false;
    });
  }
  await o.attendre(1800);

  // relire immediatement (sans reload) si le Kasten apparait dans la grille
  const texteImmediat = await corpsTexte(page);
  const presentImmediat = texteImmediat.includes(nomKasten);

  await page.reload({ waitUntil: "networkidle2" }).catch(() => {});
  await o.attendre(2500);
  const maison2 = await aufDerMaison(page, o);
  let presentApresReload = false;
  if (maison2.ok) {
    await assurerAdministrator(page, o);
    const nav2 = await naviZu(page, o, "PLANUNG", "Wochenplan");
    if (nav2.ok) {
      await o.attendre(1800);
      const t2 = await corpsTexte(page);
      presentApresReload = t2.includes(nomKasten);
    }
  }
  const wocheApresReload = await wochenTag(page);
  return {
    ok: presentApresReload, presentImmediat, presentApresReload,
    // Le TAG des deux lectures : « present » et « absent » doivent parler de
    // la MEME semaine, sinon le constat ne prouve rien (voir l'entete).
    wocheBeimSemis, wocheApresReload, memeWoche: wocheBeimSemis === wocheApresReload,
    boutonsVus, nomPose, joursPoses, commitTrouve: !!commit,
  };
}

export const probe = {
  nom: "s99-100-voie5-sol",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md AUTEUR 5 — sol prealable S99/S100 (voie5)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role master (Administrator) est actif au depart");

    // ---- Confirmer le sol DEJA seme par S96-98 (ne pas le resemer) ----
    const navStamm = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.ok(navStamm.ok, `Stammdaten atteint${navStamm.ok ? "" : ` — ${navStamm.grund}`}`);
    await o.attendre(1800);
    let texteStamm = await corpsTexte(page);
    const dejaLaLot96 = ["P-MA-02", "P-MA-04", "P-MA-06"].filter((c) => texteStamm.includes(c));
    o.mesure("sol_deja_seme_par_s96_98", dejaLaLot96);
    o.ok(dejaLaLot96.length === 3, `le sol du lot S96-98 (P-MA-02/04/06) tient toujours (trouve: ${JSON.stringify(dejaLaLot96)})`);

    // ---- Verifier puis semer P-MA-01 (Osman) et P-MA-05 (Dennis) ----
    const dejaLa9900 = ["P-MA-01", "P-MA-05"].filter((c) => texteStamm.includes(c));
    o.mesure("sol_s99_100_deja_present_avant_semis", dejaLa9900);

    const ASEMER = [
      { code: "P-MA-01", nom: "P-MA-01 Osman Yildiz (Sicherungsposten, tr)" },
      { code: "P-MA-05", nom: "P-MA-05 Dennis Krause (Fahrer, de)" },
    ];
    const semisFaits = [];
    for (const e of ASEMER) {
      if (dejaLa9900.includes(e.code)) { semisFaits.push({ ...e, deja: true }); continue; }
      const r = await semerMitarbeiter(page, o, e.code, e.nom);
      o.ok(r.ok, `semis ${e.code} (« + Mitarbeiter ») — ${r.ok ? "ligne creee" : r.motif}`);
      semisFaits.push({ ...e, ...r });
    }
    o.mesure("s99_100_semis_mitarbeiter", semisFaits);

    // relecture apres F5
    await page.reload({ waitUntil: "networkidle2" });
    await o.attendre(2500);
    const maisonR = await aufDerMaison(page, o);
    if (maisonR.ok) {
      await assurerAdministrator(page, o);
      const navR = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
      if (navR.ok) {
        await o.attendre(1800);
        texteStamm = await corpsTexte(page);
        const presentsApres = ["P-MA-01", "P-MA-05"].filter((c) => texteStamm.includes(c));
        o.mesure("s99_100_mitarbeiter_presents_apres_reload", presentsApres);
        o.ok(presentsApres.length === 2, `P-MA-01 et P-MA-05 presents dans Stammdaten apres reload (trouve: ${JSON.stringify(presentsApres)})`);
      }
    }
    try { await page.screenshot({ path: "s99-100-sol-01-stammdaten.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }

    // ---- Baustellen P-BST-HANAU-NORD (S99) et P-BST-KASSEL-OST (S100) ----
    const rHanau = await semerBaustelle(page, o, "P-BST-HANAU-NORD", "Hanau Nord, Gleis 4");
    o.mesure("s99_baustelle_hanau_nord", rHanau);
    o.ok(rHanau.ok, `Baustelle P-BST-HANAU-NORD semee et persistante apres F5${rHanau.ok ? "" : " — ECHEC (detail en mesure)"}`);
    try { await page.screenshot({ path: "s99-100-sol-02-hanau-nord.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }

    const rKassel = await semerBaustelle(page, o, "P-BST-KASSEL-OST", "Kassel Ost, Weiche 12");
    o.mesure("s100_baustelle_kassel_ost", rKassel);
    o.ok(rKassel.ok, `Baustelle P-BST-KASSEL-OST semee et persistante apres F5${rKassel.ok ? "" : " — ECHEC (detail en mesure)"}`);
    try { await page.screenshot({ path: "s99-100-sol-03-kassel-ost.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }

    o.mesure("sol_bilan", {
      mitarbeiter_ok: semisFaits.every((s) => s.deja || s.ok),
      hanau_nord_ok: rHanau.ok,
      kassel_ost_ok: rKassel.ok,
    });
  },
};
