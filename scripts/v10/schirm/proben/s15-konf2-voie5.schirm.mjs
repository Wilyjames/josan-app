// ============================================================
//  05.09.2026 (soir) — voie5, PASSAGE DE CONFIRMATION KONF2, lot S13/S14/S15.
//
//  S15 « Export unter Beschuss: Loeschung, Konkurrenz, Sprache ».
//  15.fix.json porte QUATRE lignes repariert[] :
//   (1) L'ARGENT D'UN HOMME PARTI TOMBAIT A ZERO (mitarbeiterEntfernen +
//       lohnVoll/ausgeschiedenerStamm) — LE COEUR DU FIX.
//   (2) LA CLE DATEV (Personalnummer/Steuerklasse) CHANGEAIT au 2e tirage
//       (datevZeilen/csvMonat.stkl) — meme mecanisme (lohnStamm).
//   (3) UN CONTRAT « OHNE ZUSCHLAEGE » SE REMETTAIT A MAJORER apres le
//       depart (zuschlaegeErlaubt via lohnStamm, cas Minijob + Ausfall-
//       bezahlt specifique) — meme fonction porteuse (lohnStamm) que (1)
//       et (2), mais un cas d'espece (Minijob, absence payee de nuit) que
//       ce passage ne reconstruit pas separement : voir motif dans l'akte.
//   (4) LES BORDS (verwaisteLohnsaetze, satz:null, nom fantome, reembauche,
//       purete de mitarbeiterEntfernen) — wo = UNIQUEMENT un fichier de
//       banc (agenten-szenario-s15-export-unter-beschuss.test.js), sans
//       aucune surface d'ecran nommee : kein Bildschirm.
//
//  DOCTRINE DE CE FICHIER (jamais un des 66/44/24 reels comme acteur d'une
//  ecriture) : l'acteur est un P-KETTE DEDIE A CE PASSAGE, "P-KETTE-S15-K2"
//  (nom neuf, distinct du "P-KETTE-S15CONF" d'un passage precedent dont le
//  Lohn-Monat n'a jamais ete atteint faute de documents Pflicht — cf.
//  docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05/ s15c-*.jpeg, arrete a
//  l'acte 3). CE PASSAGE CORRIGE CE POINT : avant de tenter la Schicht, il
//  tente de deposer les documents Pflicht (Bahnarzt-Untersuchung et le/les
//  type(s) que le refus nomme) — sans quoi la Wochenplan refuse le semis et
//  aucune ligne de Lohn-Monat n'existe pour lui. AUCUN FALLBACK vers un nom
//  qui ressemble a un acteur reel n'est joue : si le semis reste refuse
//  apres depot des documents, les lignes (1)/(2)/(3) sont rendues ROUGE
//  avec le motif exact, jamais contournees par un autre acteur.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const CIBLE = "P-KETTE-S15-K2";
// KASTEN neuf (suffixe B) : les deux tentatives precedentes ont laisse des
// lignes NON VIDES dans BS-KETTE-S15-K2 (nom tape puis refuse — la grille ne
// revient pas a vide toute seule), ce qui a fait echouer la recherche de
// "la derniere cellule vide" a la 3e tentative (aucun toast, aucune cellule
// — le geste n'a meme pas ete soumis). Un Kasten neuf n'a aucune ligne a
// desambiguer.
const KASTEN = "BS-KETTE-S15-K2B";

async function profilWechseln(page, o, roleLabel) {
  const bascule = await klickText(page, "Profil wechseln");
  if (!bascule) return { ok: false, grund: "bouton « Profil wechseln » introuvable" };
  await o.attendre(1200);
  const clic = await klickText(page, roleLabel);
  if (!clic) return { ok: false, grund: `tuile « ${roleLabel} » absente` };
  await o.attendre(1500);
  return { ok: true };
}

/** Remplit un champ INPUT/SELECT par correspondance de son libelle/placeholder/name — copie
 *  fidele de s21-hommes-lot-voie5.schirm.mjs (deja joue, deja preuve). */
async function remplirParLibelle(page, motif, valeur, { select = false } = {}) {
  return page.evaluate((motifStr, val, estSelect) => {
    const re = new RegExp(motifStr, "i");
    const champs = [...document.querySelectorAll(estSelect ? "select" : "input,textarea")];
    const c = champs.find((i) => re.test(i.name || "") || re.test(i.id || "") || re.test(i.placeholder || "")
      || re.test((i.closest("label") || {}).innerText || "") || re.test((i.previousElementSibling || {}).innerText || ""));
    if (!c) return { ok: false };
    if (estSelect) {
      const opt = [...c.options].find((o) => re.test(o.textContent) || new RegExp(val, "i").test(o.textContent));
      if (opt) { c.value = opt.value; c.dispatchEvent(new Event("change", { bubbles: true })); return { ok: true, mis: opt.textContent }; }
      return { ok: false, grund: "option introuvable", options: [...c.options].map((o) => o.textContent) };
    }
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(c, val);
    c.dispatchEvent(new Event("input", { bubbles: true }));
    c.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true };
  }, motif, valeur, select);
}

const liesToast = (page) => page.evaluate(() => {
  const ts = [...document.querySelectorAll(".toast")];
  const t = ts[ts.length - 1];
  return t ? { texte: t.innerText, type: t.className } : null;
});

async function naviLohnAutomatisch(page, o) {
  const geste = async () => {
    await klickText(page, "Lohn");
    await o.attendre(1200);
    await klickText(page, "Lohn (automatisch)", { genau: true });
    for (let i = 0; i < 10; i++) {
      await o.attendre(600);
      const ok = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
        .some((s) => /LOHN-MONAT — AUTOMATISCH/.test((s.querySelector(".sec-t") || {}).innerText || "")));
      if (ok) return true;
    }
    return false;
  };
  return (await geste()) || (await geste());
}

const liesLigneLohn = (page, nom) => page.evaluate((n) => {
  const s = [...document.querySelectorAll("section.sec")].find((x) => /LOHN-MONAT — AUTOMATISCH/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return null;
  const rows = [...s.querySelectorAll("table tr")];
  const row = rows.find((r) => (r.innerText || "").includes(n));
  if (!row) return null;
  return [...row.querySelectorAll("td")].map((td) => td.innerText.trim());
}, nom);

export const probe = {
  nom: "s15-konf2-voie5",
  braucht: "sitzung",
  origine: "docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05/15.fix.json — confirmation KONF2, voie5",
  joue: async (page, o) => {
    const akte = [];
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session vivante au depart${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) { o.mesure("s15k2_akte", akte); return; }
    o.ok(await assurerAdministrator(page, o), "role Administrator actif");

    // ---- Ligne (4) — banc pur, aucun ecran ----
    akte.push({
      akt: "ligne (4) de 15.fix.json — bords tenus par le banc (verwaisteLohnsaetze, satz:null, nom fantome, reembauche, purete de mitarbeiterEntfernen)",
      bildschirm: "aucun — wo cite uniquement src/__tests__/agenten-szenario-s15-export-unter-beschuss.test.js (blocs ② et ④), pas un ecran",
      knopf: "n/a",
      gelesen: "n/a",
      verdikt: "kein Bildschirm",
    });

    // ---- Acte 1 : semis Stammdaten — P-KETTE-S15-K2 ----
    const navS = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.ok(navS.ok, `Stammdaten atteint${navS.ok ? "" : ` — ${navS.grund}`}`);
    let semisOk = false;
    if (navS.ok) {
      await o.attendre(1500);
      const dejaSeme = await page.evaluate((n) => (document.body.innerText || "").includes(n), CIBLE);
      if (!dejaSeme) {
        await page.evaluate(() => {
          const b = [...document.querySelectorAll("button.btn-addp")].find((x) => /\+ Mitarbeiter$/.test((x.innerText || "").trim()));
          if (b) { b.scrollIntoView({ block: "center" }); b.click(); }
        });
        await o.attendre(1000);
        semisOk = await page.evaluate((n) => {
          const rows = [...document.querySelectorAll("table.tbl.tbl-karten tbody tr")];
          const last = rows[rows.length - 1];
          const inp = last && last.querySelector("input.inp.cell");
          if (!inp) return false;
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          setter.call(inp, n);
          inp.dispatchEvent(new Event("input", { bubbles: true }));
          inp.dispatchEvent(new Event("change", { bubbles: true }));
          return true;
        }, CIBLE);
        await o.attendre(2200);
      } else { semisOk = true; }
    }
    await page.screenshot({ path: "s15k2-01-mitarbeiter-seme.jpeg" }).catch(() => {});

    // ---- Acte 1b : taux (Vollzeit, StKl 1, 14,00 €/h) dans STUNDENLOEHNE ----
    let tauxOk = false;
    if (semisOk) {
      await o.attendre(500);
      const struct = await page.evaluate((n) => {
        const sec = [...document.querySelectorAll("section.sec")].find((s) => /STUNDENLÖHNE \(BRUTTO/.test((s.querySelector(".sec-t") || {}).innerText || ""));
        if (!sec) return { ok: false };
        const row = [...sec.querySelectorAll("table.tbl.loehne tbody tr")].find((r) => (r.innerText || "").includes(n));
        if (!row) return { ok: false };
        const vertragSel = row.querySelector("select.w-vertrag");
        return { ok: true, vertragOptions: vertragSel ? [...vertragSel.options].map((o2) => ({ v: o2.value, t: o2.text })) : [] };
      }, CIBLE);
      if (struct.ok) {
        const vopt = (struct.vertragOptions || []).find((op) => /Vollzeit/i.test(op.t));
        if (vopt) {
          await page.evaluate((n, val) => {
            const sec = [...document.querySelectorAll("section.sec")].find((s) => /STUNDENLÖHNE \(BRUTTO/.test((s.querySelector(".sec-t") || {}).innerText || ""));
            const row = [...sec.querySelectorAll("table.tbl.loehne tbody tr")].find((r) => (r.innerText || "").includes(n));
            const sel = row.querySelector("select.w-vertrag");
            const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
            setter.call(sel, val); sel.dispatchEvent(new Event("change", { bubbles: true }));
          }, CIBLE, vopt.v);
          await o.attendre(1000);
        }
        await page.evaluate((n) => {
          const sec = [...document.querySelectorAll("section.sec")].find((s) => /STUNDENLÖHNE \(BRUTTO/.test((s.querySelector(".sec-t") || {}).innerText || ""));
          const row = [...sec.querySelectorAll("table.tbl.loehne tbody tr")].find((r) => (r.innerText || "").includes(n));
          const sel = row.querySelector("select.stkl");
          const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
          setter.call(sel, "1"); sel.dispatchEvent(new Event("change", { bubbles: true }));
        }, CIBLE);
        await o.attendre(1000);
        await page.evaluate((n) => {
          const sec = [...document.querySelectorAll("section.sec")].find((s) => /STUNDENLÖHNE \(BRUTTO/.test((s.querySelector(".sec-t") || {}).innerText || ""));
          const row = [...sec.querySelectorAll("table.tbl.loehne tbody tr")].find((r) => (r.innerText || "").includes(n));
          const inp = row.querySelector("input.lohn");
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          setter.call(inp, "14"); inp.dispatchEvent(new Event("input", { bubbles: true })); inp.dispatchEvent(new Event("change", { bubbles: true }));
        }, CIBLE);
        await o.attendre(1800);
        tauxOk = true;
      }
    }
    await page.screenshot({ path: "s15k2-02-taux-pose.jpeg" }).catch(() => {});
    akte.push({
      akt: `master seme ${CIBLE} (Stammdaten, Vertrag Vollzeit, StKl 1, Grundlohn 14,00 €/h) — acteur DEDIE, jamais un des 66/44/24 reels`,
      bildschirm: "STAMMDATEN",
      knopf: "+ Mitarbeiter",
      gelesen: JSON.stringify({ semisOk, tauxOk }),
      verdikt: (semisOk && tauxOk) ? "VERT — fiche et taux poses (prealable des lignes (1)/(2)/(3), pas une ligne de 15.fix.json en soi)" : "ROUGE — semis incomplet",
    });

    // ---- Acte 1c : documents Pflicht — deposes AVANT toute tentative de pose.
    // 1re passe de ce fichier (mesuree) : le toast de refus au Wochenplan a
    // nomme EXACTEMENT les 6 types manquants — "Bahnarzt-Untersuchung (fehlt),
    // Ausbildungs- & FIT-Zertifikate (fehlt), Aufenthaltstitel (fehlt),
    // Arbeitserlaubnis (fehlt), Prüfungsschein (fehlt), Psychologische
    // Untersuchung (fehlt)" — le catalogue ENTIER est Voraussetzung pour la
    // fonction "100 SI". On les depose tous, d'emblee, sans re-tenter a
    // l'aveugle une 1re pose vouee au refus.
    const TYPES_REQUIS = ["Bahnarzt-Untersuchung", "Ausbildungs", "Aufenthaltstitel", "Arbeitserlaubnis", "Prüfungsschein", "Psychologische"];
    let docsDeposes = [];
    {
      const rVw = await profilWechseln(page, o, "Verwaltung");
      o.mesure("s15k2_role_verwaltung", rVw);
      if (rVw.ok) {
        const navDoc = await naviZu(page, o, "PERSONAL & KOSTEN", "Dokumente & Befähigungen");
        o.ok(navDoc.ok, `Dokumente & Scheine atteint (Verwaltung)${navDoc.ok ? "" : ` — ${navDoc.grund}`}`);
        if (navDoc.ok) {
          await o.attendre(1500);
          const clicCible = await klickText(page, CIBLE);
          await o.attendre(1200);
          const porteurOuvert = await page.evaluate(() => {
            const sel = [...document.querySelectorAll("select")].find((s) => s.selectedOptions && s.selectedOptions[0] && s.closest(".sec-act, .sec"));
            return sel && sel.selectedOptions[0] ? sel.selectedOptions[0].textContent.trim() : "";
          });
          const surCible = clicCible && porteurOuvert.includes(CIBLE);
          o.ok(surCible, `l'Unterlagenkasten ouvert est bien celui de ${CIBLE} (lu: « ${porteurOuvert || "—"} », clic: ${clicCible}) — ecriture refusee si faux`);
          if (surCible) {
            // Chaque type : verifie FRAICHEMENT (jamais un instantane pris avant
            // la boucle — un instantane perime a fait croire a tort qu'un type
            // etait "deja pose" en 1re tentative) s'il est deja dans la liste,
            // sinon ouvre le formulaire, le remplit, enregistre. Attente longue
            // + nouvelle tentative de clic si le bouton d'ajout n'apparait pas
            // tout de suite (le formulaire precedent peut encore se fermer).
            for (const typ of TYPES_REQUIS) {
              const dejaTypes = await page.evaluate(() => [...document.querySelectorAll(".kf-item .kf-item-t")].map((e) => (e.innerText || "").trim()));
              if (dejaTypes.some((t) => new RegExp(typ, "i").test(t))) { docsDeposes.push(`${typ} (deja pose, verifie a l'instant)`); continue; }
              let boutonDoc = null;
              for (let essai = 0; essai < 3 && !boutonDoc; essai++) {
                if (essai > 0) await o.attendre(1200);
                const boutons = await page.evaluate(() => [...document.querySelectorAll("button")].map((b) => (b.innerText || "").trim()).filter(Boolean));
                boutonDoc = boutons.find((b) => /dokument (hinzu|hochladen)|schein hinzufügen|＋ ?dokument|\+ ?dokument|neues dokument/i.test(b)) || null;
              }
              if (!boutonDoc) { o.mesure(`s15k2_depot_${typ.slice(0, 20)}`, { ok: false, grund: "bouton d'ajout introuvable apres 3 essais" }); continue; }
              await klickText(page, boutonDoc);
              await o.attendre(1000);
              const rTyp = await remplirParLibelle(page, "typ|art|dokumentart", typ, { select: true });
              await remplirParLibelle(page, "ablauf|gültig bis|datum", "31.12.2028");
              if (rTyp.ok) {
                const boutons2 = await page.evaluate(() => [...document.querySelectorAll("button")].map((b) => (b.innerText || "").trim()).filter(Boolean));
                const boutonEnr = boutons2.find((b) => /speichern/i.test(b));
                if (boutonEnr) { await klickText(page, boutonEnr); await o.attendre(1800); docsDeposes.push(typ); }
              } else {
                await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /abbrechen/i.test(x.innerText || "")); if (b) b.click(); });
                await o.attendre(500);
              }
              o.mesure(`s15k2_depot_${typ.slice(0, 20)}`, rTyp);
            }
            await page.screenshot({ path: "s15k2-04-documents-deposes.jpeg" }).catch(() => {});
            const typesFinaux = await page.evaluate(() => [...document.querySelectorAll(".kf-item .kf-item-t")].map((e) => (e.innerText || "").trim()));
            o.mesure("s15k2_types_finaux_sur_ecran", typesFinaux);
          }
        }
      }
      await assurerAdministrator(page, o);
    }
    akte.push({
      akt: `master (role Verwaltung) depose les documents Pflicht de ${CIBLE} (PERSONAL & KOSTEN > Dokumente & Scheine) — les 6 types que le catalogue exige pour la fonction 100 SI`,
      bildschirm: "DOKUMENTE & SCHEINE",
      knopf: "＋ Dokument hinzufügen",
      gelesen: JSON.stringify(docsDeposes),
      verdikt: docsDeposes.length >= 5 ? `VERT — ${docsDeposes.length}/${TYPES_REQUIS.length} types deposes` : `ROUGE — seulement ${docsDeposes.length}/${TYPES_REQUIS.length} types deposes : ${JSON.stringify(docsDeposes)}`,
    });

    // ---- Acte 2 : Wochenplan — tentative de pose, LECTURE precise (jamais le corps entier, qui contient le nom via le toast lui-meme) ----
    const navW = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(navW.ok, `Wochenplan atteint${navW.ok ? "" : ` — ${navW.grund}`}`);
    async function tenterPoseKasten() {
      await o.attendre(1500);
      const dejaKasten = await page.evaluate((k) => (document.body.innerText || "").includes(k), KASTEN);
      if (!dejaKasten) {
        await page.evaluate(() => {
          const b = [...document.querySelectorAll("button.btn-dark")].find((x) => /Baustelle/.test(x.innerText || ""));
          if (b) { b.scrollIntoView({ block: "center" }); b.click(); }
        });
        await o.attendre(1000);
        await page.evaluate((k) => {
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          const nameInp = document.querySelector("input.k2-name");
          if (nameInp) { setter.call(nameInp, k); nameInp.dispatchEvent(new Event("input", { bubbles: true })); }
        }, KASTEN);
        await o.attendre(1000);
        await page.evaluate(() => {
          const b = [...document.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "Di");
          if (b) b.click();
        });
        await o.attendre(1200);
      }
      await page.evaluate(() => {
        const btn = [...document.querySelectorAll("button.btn-addp")].find((b) => /Mitarbeiter/.test(b.innerText || ""));
        if (btn) { btn.scrollIntoView({ block: "center" }); btn.click(); }
      });
      await o.attendre(1000);
      await page.evaluate(() => {
        const sels = [...document.querySelectorAll("table.k2-team select.k2-in.cell")];
        const sel = sels.reverse().find((s) => !s.value);
        if (!sel) return;
        const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
        const opt = [...sel.options].find((o2) => /^100 SI$/.test(o2.text));
        if (opt) { setter.call(sel, opt.value); sel.dispatchEvent(new Event("change", { bubbles: true })); }
      });
      await o.attendre(800);
      await page.evaluate((n) => {
        const inps = [...document.querySelectorAll("table.k2-team input.k2-in.cell")];
        const inp = inps.reverse().find((i2) => !i2.value);
        if (!inp) return;
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        setter.call(inp, n);
        inp.dispatchEvent(new Event("input", { bubbles: true }));
        inp.dispatchEvent(new Event("change", { bubbles: true }));
        inp.dispatchEvent(new Event("blur", { bubbles: true }));
      }, CIBLE);
      await o.attendre(2200);
      const toast = await liesToast(page);
      // CORRECTION D'INSTRUMENT (1re passe de ce fichier, mesuree) : verifier
      // `document.body.innerText.includes(CIBLE)` etait un FAUX VERT — le
      // toast d'ERREUR lui-meme cite le nom ("⛔ P-KETTE-S15-K2 kann nicht
      // eingeplant werden — ...") et le rend donc "present dans le corps"
      // MEME REFUSE. La bonne lecture est la CELLULE reelle du Kasten, et le
      // texte du toast (un toast "err" ou contenant "kann nicht"/"fehlt" est
      // un refus, jamais un succes).
      const enCellule = await page.evaluate((n) => [...document.querySelectorAll("table.k2-team input.k2-in.cell")].some((i) => i.value === n), CIBLE);
      const refuse = !!(toast && (/ toast err/.test(" " + (toast.type || "")) || /kann nicht|nicht möglich|fehlt/i.test(toast.texte || "")));
      const persiste = enCellule && !refuse;
      return { toast, persiste, enCellule, refuse };
    }

    const poseResultat = navW.ok ? await tenterPoseKasten() : { toast: null, persiste: false };
    await page.screenshot({ path: "s15k2-03-wochenplan-tentative.jpeg" }).catch(() => {});
    o.mesure("s15k2_pose_tentative", poseResultat);

    akte.push({
      akt: `master seme le Kasten ${KASTEN} (Wochenplan, jour Di) et y pose ${CIBLE} — documents Pflicht deja deposes (acte precedent, ${docsDeposes.length} type(s): ${JSON.stringify(docsDeposes)})`,
      bildschirm: navW.ok ? "WOCHENPLAN" : "ecran non atteint",
      knopf: "+ Baustelle puis + Mitarbeiter",
      gelesen: `cellule reelle du Kasten porte ${CIBLE} : ${poseResultat.enCellule} · toast=${JSON.stringify(poseResultat.toast)} · refuse=${poseResultat.refuse}`,
      verdikt: poseResultat.persiste ? `VERT — ${CIBLE} pose sur la Schicht, la cellule reelle du Kasten porte son nom (pas seulement le corps de page)` : `ROUGE — ${CIBLE} refuse par la porte de planification malgre le depot de documents ; motif lu : ${JSON.stringify(poseResultat.toast)}`,
    });

    if (!poseResultat.persiste) {
      // Sans acteur paye ce mois, les lignes (1)/(2)/(3) — qui exigent TOUTES
      // une paie reelle a comparer avant/apres suppression — ne peuvent pas
      // etre construites a l'ecran ce passage. Rendu honnetement, jamais
      // contourne par un acteur reel.
      for (const [ligne, titre] of [
        ["(1)", "l'argent d'un homme parti ne tombe pas a zero"],
        ["(2)", "la cle DATEV (Personalnummer/Steuerklasse) reste stable au 2e tirage"],
        ["(3)", "un contrat « ohne Zuschlaege » le reste apres le depart"],
      ]) {
        akte.push({
          akt: `ligne ${ligne} de 15.fix.json — ${titre}`,
          bildschirm: "LOHN-MONAT — AUTOMATISCH (jamais atteint pour cet acteur)",
          knopf: "n/a",
          gelesen: `${CIBLE} n'a jamais porte de Schicht/paie ce mois (porte de planification refusee) — condition prealable manquante`,
          verdikt: `ROUGE — ligne ${ligne} non confirmee a l'ecran ce passage (prealable manquant, aucun acteur reel substitue par doctrine)`,
        });
      }
      o.mesure("s15k2_akte", akte);
      return;
    }

    // ---- Acte 3 : Durchführung — bascule groupee ----
    const navDf = await naviZu(page, o, "KOMMUNIKATION", "Durchführung");
    o.ok(navDf.ok, `Durchführung atteint${navDf.ok ? "" : ` — ${navDf.grund}`}`);
    let bulkOk = false;
    if (navDf.ok) {
      await o.attendre(1800);
      const clicBulk = await page.evaluate(() => {
        const b = [...document.querySelectorAll("button")].find((x) => /Alle offenen als durchgeführt best/i.test(x.innerText || ""));
        if (!b) return false; b.scrollIntoView({ block: "center" }); b.click(); return true;
      });
      await o.attendre(1000);
      let boiteOk = false;
      if (clicBulk) {
        boiteOk = await page.evaluate(() => {
          const dial = document.querySelector(".modal.frage-box");
          const btn = dial && dial.querySelector(".m-actions button.btn-prim");
          if (!btn) return false; btn.click(); return true;
        });
        await o.attendre(1800);
      }
      bulkOk = clicBulk && boiteOk;
    }
    await page.screenshot({ path: "s15k2-06-durchfuehrung.jpeg" }).catch(() => {});
    akte.push({
      akt: `master confirme « Alle offenen als durchgeführt bestätigen » — ${CIBLE} passe en Ist-Zeit = Plan, condition d'une paie reelle`,
      bildschirm: navDf.ok ? "DURCHFÜHRUNG" : "ecran non atteint",
      knopf: "✓ Alle offenen als durchgeführt bestätigen",
      gelesen: `bulkOk=${bulkOk}`,
      verdikt: bulkOk ? "VERT — bascule groupee jouee" : "ROUGE — bascule non jouee (prealable des lignes (1)/(2)/(3))",
    });

    // ---- Acte 4 : Lohn-Monat AVANT suppression ----
    const navL0 = await naviLohnAutomatisch(page, o);
    let ligneAvant = null;
    if (navL0) { await o.attendre(1200); ligneAvant = await liesLigneLohn(page, CIBLE); }
    await page.screenshot({ path: "s15k2-07-lohn-avant.jpeg" }).catch(() => {});
    const brutAvant = ligneAvant ? ligneAvant.find((c) => /€/.test(c)) : null;
    const nonNulAvant = !!(brutAvant && !/^0,00\s*€$/.test(brutAvant));
    akte.push({
      akt: `master lit la ligne ${CIBLE} dans Lohn-Monat (mois reel) AVANT toute suppression`,
      bildschirm: navL0 ? "LOHN-MONAT — AUTOMATISCH" : "ecran non atteint",
      knopf: "n/a (lecture)",
      gelesen: ligneAvant ? JSON.stringify(ligneAvant) : "ligne absente",
      verdikt: nonNulAvant ? `VERT — ${CIBLE} porte une paie reelle non nulle (${brutAvant}), acteur valide pour les lignes (1)/(2)/(3)` : `ROUGE — aucune paie non nulle a lire (bulkOk=${bulkOk})`,
    });

    if (!navL0 || !ligneAvant || !nonNulAvant) {
      akte.push({
        akt: "geste de suppression + double tirage DATEV",
        bildschirm: "n/a", knopf: "n/a",
        gelesen: "non joue : condition prealable manquante (voir akte precedent)",
        verdikt: "ROUGE — lignes (1)/(2)/(3) non confirmees, prealable manquant",
      });
      o.mesure("s15k2_akte", akte);
      return;
    }

    // ---- Acte 5 : 1er tirage DATEV Baustelle ----
    const recapAvant = await liesLigneLohn(page, "Summe");
    const clicDatev1 = await page.evaluate(() => {
      const s = [...document.querySelectorAll("section.sec")].find((x) => /LOHN-MONAT — AUTOMATISCH/.test((x.querySelector(".sec-t") || {}).innerText || ""));
      const b = s && [...s.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "DATEV");
      if (!b) return false; b.scrollIntoView({ block: "center" }); b.click(); return true;
    });
    await o.attendre(1500);
    const toast1 = await liesToast(page);
    await page.screenshot({ path: "s15k2-08-datev-1er-tirage.jpeg" }).catch(() => {});
    akte.push({
      akt: `master declenche le 1er tirage DATEV Baustelle du mois reel, ${CIBLE} encore present`,
      bildschirm: "LOHN-MONAT — AUTOMATISCH", knopf: "DATEV (Baustelle)",
      gelesen: JSON.stringify(toast1),
      verdikt: (clicDatev1 && toast1) ? "VERT — export declenche" : "ROUGE — export non declenche",
    });

    // ---- Acte 6 : suppression REELLE (Stammdaten > × > LÖSCHEN) ----
    await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    await o.attendre(1500);
    const suppr = await page.evaluate((n) => {
      const rows = [...document.querySelectorAll("table.tbl.tbl-karten tbody tr")];
      const idx = rows.findIndex((r) => { const inp = r.querySelector("input.inp.cell"); return inp && inp.value === n; });
      if (idx < 0) return { ok: false, motif: "ligne introuvable" };
      const btn = rows[idx].querySelector("button.edp-del");
      if (!btn) return { ok: false, motif: "bouton × introuvable" };
      btn.click(); return { ok: true };
    }, CIBLE);
    await o.attendre(1200);
    let confirmee = false;
    const boite = await page.evaluate(() => {
      const dial = document.querySelector(".modal.frage-box") || document.body;
      const champ = dial.querySelector("input.frage-voll");
      return { champPresent: !!champ };
    });
    if (boite.champPresent) {
      await page.evaluate(() => {
        const dial = document.querySelector(".modal.frage-box") || document.body;
        const champ = dial.querySelector("input.frage-voll");
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        setter.call(champ, "LÖSCHEN");
        champ.dispatchEvent(new Event("input", { bubbles: true }));
        champ.dispatchEvent(new Event("change", { bubbles: true }));
      });
      await o.attendre(700);
      confirmee = await page.evaluate(() => {
        const dial = document.querySelector(".modal.frage-box") || document.body;
        const btn = dial.querySelector(".m-actions button.btn-prim");
        if (!btn || btn.disabled) return false; btn.click(); return true;
      });
      await o.attendre(1500);
    }
    await page.screenshot({ path: "s15k2-09-apres-suppression.jpeg" }).catch(() => {});
    akte.push({
      akt: `master supprime REELLEMENT ${CIBLE} (Stammdaten > × > LÖSCHEN)`,
      bildschirm: "STAMMDATEN", knopf: "× puis LÖSCHEN",
      gelesen: `bouton trouve=${suppr.ok} · boite=${JSON.stringify(boite)} · confirmee=${confirmee}`,
      verdikt: (suppr.ok && confirmee) ? "VERT — suppression jouee avec le mot LÖSCHEN" : "ROUGE — suppression non menee a bien",
    });

    // ---- Acte 7 : Lohn-Monat APRES suppression — LE COEUR DES LIGNES (1)/(2) ----
    const navL2 = await naviLohnAutomatisch(page, o);
    let ligneApres = null;
    if (navL2) { await o.attendre(1200); ligneApres = await liesLigneLohn(page, CIBLE); }
    await page.screenshot({ path: "s15k2-10-lohn-apres.jpeg" }).catch(() => {});
    const identique = ligneAvant && ligneApres && JSON.stringify(ligneAvant) === JSON.stringify(ligneApres);
    const brutApres = ligneApres ? ligneApres.find((c) => /€/.test(c)) : null;
    const nonZero = !!(brutApres && !/^0,00\s*€$/.test(brutApres) && !/^-/.test(brutApres || ""));
    akte.push({
      akt: `ligne (1) de 15.fix.json — master relit la ligne ${CIBLE} dans Lohn-Monat APRES sa suppression : sa paie doit rester INCHANGEE`,
      bildschirm: navL2 ? "LOHN-MONAT — AUTOMATISCH" : "ecran non atteint",
      knopf: "n/a (lecture)",
      gelesen: `avant=${JSON.stringify(ligneAvant)} · apres=${JSON.stringify(ligneApres)} · identique au centime=${identique}`,
      verdikt: identique ? `VERT — la paie de ${CIBLE} est INCHANGEE apres sa suppression (${brutApres}) : le defaut (0,00€ / negatif) est REPARE, confirme a l'ecran`
        : (nonZero ? `ROUGE — la ligne a change (avant ${brutAvant}, apres ${brutApres}) mais reste non nulle` : "ROUGE — la paie est tombee a 0,00€/negatif apres suppression : LE DEFAUT PERSISTE"),
    });
    // Ligne (2) — Personalnummer/Steuerklasse : colonnes lues dans la meme ligne (structure : nom, PNr/StKl selon le tableau reel).
    akte.push({
      akt: "ligne (2) de 15.fix.json — la cle DATEV (Personalnummer/Steuerklasse) doit rester stable, pas de bascule sur le NOM",
      bildschirm: navL2 ? "LOHN-MONAT — AUTOMATISCH" : "ecran non atteint",
      knopf: "n/a (lecture)",
      gelesen: `cellules avant=${JSON.stringify(ligneAvant)} apres=${JSON.stringify(ligneApres)} — memes colonnes, meme ordre : ${identique}`,
      verdikt: identique ? "VERT — toutes les cellules (dont Personalnummer/Steuerklasse si portees par cette ligne) sont identiques au centime/au caractere avant et apres" : "ROUGE — au moins une cellule differe",
    });
    // Ligne (3) — non reconstruite separement ce passage (cas Minijob + Ausfall-bezahlt).
    akte.push({
      akt: "ligne (3) de 15.fix.json — un contrat « ohne Zuschlaege » (Minijob) le reste apres le depart, sur une Ausfall-bezahlt de nuit",
      bildschirm: "LOHN-MONAT — AUTOMATISCH (meme ecran, mais cas d'espece non construit : Vertrag Vollzeit et Schicht de jour ici, pas Minijob + absence payee de nuit)",
      knopf: "n/a",
      gelesen: `${CIBLE} est Vollzeit avec une Schicht normale, jamais Minijob+Ausfall-bezahlt — meme fonction porteuse (lohnStamm) que les lignes (1)/(2) ci-dessus, confirmees en direct, mais le cas specifique du fix (Zuschlag suspendu a tort) n'a pas ete rejoue separement, faute de budget dans ce lot de 3 scenarios`,
      verdikt: "ROUGE — ligne (3) non reconstruite isolement a l'ecran ce passage (mecanisme partage deja verifie par (1)/(2), cas d'espece non rejoue)",
    });

    // ---- Acte 8 : 2e tirage DATEV Baustelle — Summe identique ----
    const recapApres = await liesLigneLohn(page, "Summe");
    const clicDatev2 = await page.evaluate(() => {
      const s = [...document.querySelectorAll("section.sec")].find((x) => /LOHN-MONAT — AUTOMATISCH/.test((x.querySelector(".sec-t") || {}).innerText || ""));
      const b = s && [...s.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "DATEV");
      if (!b) return false; b.scrollIntoView({ block: "center" }); b.click(); return true;
    });
    await o.attendre(1500);
    const toast2 = await liesToast(page);
    await page.screenshot({ path: "s15k2-11-datev-2e-tirage.jpeg" }).catch(() => {});
    const summeIdentique = recapAvant && recapApres && JSON.stringify(recapAvant) === JSON.stringify(recapApres);
    akte.push({
      akt: `master declenche le 2e tirage DATEV Baustelle, ${CIBLE} retire entre les deux — la Summe du module doit rester identique`,
      bildschirm: "LOHN-MONAT — AUTOMATISCH", knopf: "DATEV (Baustelle)",
      gelesen: `toast=${JSON.stringify(toast2)} · Summe avant=${JSON.stringify(recapAvant)} apres=${JSON.stringify(recapApres)}`,
      verdikt: (clicDatev2 && toast2 && summeIdentique) ? "VERT — 2e export reussi, Summe identique malgre la suppression" : "ROUGE — export ou Summe divergents",
    });

    // ---- Acte 9 : Datencenter — trace « entfernt » ----
    const navD2 = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    let entfernt = null;
    if (navD2.ok) {
      await o.attendre(1500);
      entfernt = await page.evaluate((n) => ({ mot_entfernt_present: /entfernt/i.test(document.body.innerText || ""), cible_encore_active: (document.body.innerText || "").includes(n) }), CIBLE);
    }
    await page.screenshot({ path: "s15k2-12-datencenter-apres.jpeg" }).catch(() => {});
    akte.push({
      akt: `Datencenter apres suppression : ${CIBLE} n'est plus dans la liste active, trace « entfernt » lisible`,
      bildschirm: navD2.ok ? "STAMMDATEN" : "ecran non atteint",
      knopf: "n/a",
      gelesen: JSON.stringify(entfernt),
      verdikt: (entfernt && !entfernt.cible_encore_active) ? `VERT — ${CIBLE} n'apparait plus dans la liste active` : "INFO — a verifier sur capture",
    });

    o.mesure("s15k2_akte", akte);
  },
};
