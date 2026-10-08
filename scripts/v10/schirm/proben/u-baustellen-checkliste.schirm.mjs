// ============================================================
//  01.10.2026 ; CLAUSE 310 · U-SONDES, GROUPE 3 · « BAUSTELLEN-CHECKLISTE ».
//
//  Huit recettes (schirme-nach-abbildung.json, ecran « baustellen-checkliste »),
//  jouees l une apres l autre, un verdict chacune par `rezeptErgebnis`.
//  La Checkliste s ouvre DEPUIS l AKTE (akte.checkliste-oeffnen), comme la
//  recette r1 le demande ; l AKTE s ouvre depuis la carte du chantier du
//  Baustellen-Postfach (aides de u-akte.schirm.mjs).
//
//  DEUX RECETTES ECRIVENT ET NE SE JOUENT PAS ICI :
//    · r2 « Akte anlegen » tire un numero au compteur de la maison et range
//      une AKTE (aktenRepository.konsolidieren) ; aucune porte ne retire une
//      AKTE (projekte/repository.js n a pas de suppression d AKTE) ;
//    · r7 « Entwurf ins Postfach » range une version de document
//      (dokumentAblage.nachfuehren) ; la Dokumentenablage n a pas de
//      suppression (archivieren, zustand, versionAnlegen seulement).
//  Sans porte de retour, et sur un chantier de la campagne, la sonde lit ce
//  qui est a l ecran et rend BLOCKED en nommant le semis qu il faudrait.
//
//  « Alle anzeigen » est un etat d ecran (setZeigeAlles) : il se clique.
//  A 375 px la liste ne montre que deux manques (istTelefon) : si le
//  bureau n offre pas le bouton (quatre manques au plus), la recette r6 se
//  rejoue a 375 px, ou le bouton paraît des le troisieme manque.
// ============================================================
import { evaluateGeduldig } from "./_a9-navi.mjs";
import {
  urteiler, maisonAdmin, checklisteOeffnen, voileZu, klick, warte, breite, BAUSTELLE,
} from "./u-akte.schirm.mjs";

const cklLesen = (page) => evaluateGeduldig(page, () => {
  const T = (e) => (e ? (e.textContent || "").replace(/\s+/g, " ").trim() : "");
  const q = (a) => document.querySelector(`[data-anker="${a}"]`);
  const KL = (el, liste) => (el ? liste.find((c) => el.classList.contains(c)) || null : null);
  const ab = q("checkliste.abgleich");
  const abChip = ab && ab.querySelector(".ckl-zeile > .wchip");
  const au = q("checkliste.auftrag");
  const auChip = au && au.querySelector(".ckl-zeile .wchip");
  const teil = (a) => {
    const s = q(a);
    if (!s) return null;
    return {
      warn: s.querySelectorAll(":scope > .ckl-hinweis.ckl-warn").length,
      hinweis: [...s.querySelectorAll(":scope > .ckl-hinweis:not(.ckl-warn)")].map(T),
      entf: s.querySelectorAll(".ckl-entf").length,
      werte: s.querySelectorAll(".ckl-w:not(.ckl-offen):not(.ckl-entf)").length,
      offen: s.querySelectorAll(".ckl-offen").length,
    };
  };
  const lk = q("checkliste.listenkopf");
  const pers = q("checkliste.personal");
  const off = q("checkliste.offen");
  const ver = q("checkliste.versionen");
  const akt = q("checkliste.aktionen");
  return {
    schirm: !!q("checkliste.schirm"), leer: T(q("checkliste.leer")) || null,
    abgleich: ab ? { klasse: KL(abChip, ["green", "amber", "red", "slate"]), pastille: T(abChip), akte: T(ab.querySelector(".ckl-akte")) || null,
      warnung: T(ab.querySelector(".ckl-warn")) || null, anlegen: !!q("checkliste.akte-anlegen") } : null,
    auftrag: au ? { klasse: KL(auChip, ["green", "blue", "amber", "red", "slate"]), pastille: T(auChip),
      hinweis: T(au.querySelector(":scope > .ckl-hinweis")), hinweisWarn: !!au.querySelector(":scope > .ckl-hinweis.ckl-warn") } : null,
    teilA: teil("checkliste.teil-a"), teilB: teil("checkliste.teil-b"),
    unbekannte: lk ? T(lk.querySelector(".ckl-hinweis.ckl-warn")) || null : null,
    personal: pers ? [...pers.querySelectorAll("tbody tr")].map((tr) => {
      const td = tr.children[0];
      return { funktion: T(td && td.querySelector(".ckl-fett")), roh: !!(td && td.querySelector(".wchip.amber")), mitarbeiter: T(tr.children[1]) };
    }) : null,
    personalLeer: pers ? T(pers.querySelector(".ckl-leer")) || null : null,
    offen: off ? {
      li: [...off.querySelectorAll("ul.ckl-liste > li")].map((li) => ({ pflicht: li.classList.contains("ckl-pflicht"), text: T(li).slice(0, 90) })),
      mehr: !!q("checkliste.alle-anzeigen"), mehrText: T(q("checkliste.alle-anzeigen")) || null, leer: T(off.querySelector(".ckl-leer")) || null,
    } : null,
    versionen: ver ? ver.querySelectorAll('[data-anker="checkliste.version-oeffnen"]').length : null,
    aktionen: !!akt, entwurf: !!q("checkliste.entwurf-speichern"),
  };
});

export const probe = {
  nom: "u-baustellen-checkliste",
  braucht: "sitzung",
  origine: "clause 310 · schirme-nach-abbildung.json, ecran « baustellen-checkliste » (huit recettes) ; source Checkliste.jsx, hote PhaseCSchirme.jsx",
  joue: async (page, o) => {
    const U = urteiler(o, "baustellen-checkliste");
    const tuer = `Baustellen-Postfach > « ${BAUSTELLE} » > Akte > akte.checkliste-oeffnen`;
    try {
      const m = await maisonAdmin(page, o);
      if (!m.ok) { U.rest(`la maison n est pas atteinte sous Administrator : ${m.grund}`); return; }
      const c = await checklisteOeffnen(page, o);
      o.mesure("u_ckl_tuer", c);
      if (!c.ok) {
        U.rest(c.leer
          ? `la Checkliste rend phasec.leer (« ${c.leer} ») ; semis : une A-Nummer sur un jour de ${BAUSTELLE}`
          : `la Checkliste ne s ouvre pas depuis l AKTE : ${c.grund}`);
        return;
      }
      let L = await cklLesen(page);
      o.mesure("u_ckl_lecture", L);
      const basis = { tuer, a_nummer_choisie: c.anrGewaehlt };

      // ---- r1 : checkliste.abgleich porte une pastille d etat et, s il existe, le numero d AKTE
      await U.spiele("baustellen-checkliste-r1", async () => {
        const a = L.abgleich;
        if (!a) return { statut: "FAIL", lu: basis, grund: "checkliste.abgleich absent" };
        const lu = { ...basis, pastille: a.pastille, classe: a.klasse, numero_akte: a.akte };
        if (!a.klasse || !a.pastille) return { statut: "FAIL", lu, grund: "checkliste.abgleich sans pastille d etat lisible" };
        if (a.klasse === "green" && !a.akte) return { statut: "FAIL", lu, grund: "pastille « Akte zugeordnet » (verte) sans numero d AKTE a cote" };
        return { statut: "PASS", lu };
      });

      // ---- r3 : la section qui s applique, selon l Auftrag
      await U.spiele("baustellen-checkliste-r3", async () => {
        const au = L.auftrag, A = L.teilA, B = L.teilB;
        if (!au || !A || !B) return { statut: "FAIL", lu: basis, grund: `ancre absente : ${!au ? "checkliste.auftrag " : ""}${!A ? "checkliste.teil-a " : ""}${!B ? "checkliste.teil-b" : ""}` };
        const lu = { ...basis, auftrag: au, teil_a: A, teil_b: B };
        const fall = { green: "josan", blue: "fremd", amber: "unbekannt", red: "gemischt" }[au.klasse] || null;
        if (!fall) return { statut: "FAIL", lu, grund: `pastille de checkliste.auftrag illisible (classe ${au.klasse})` };
        lu.cas = fall;
        if (fall === "josan" || fall === "fremd") {
          const voll = fall === "josan" ? A : B, entf = fall === "josan" ? B : A;
          const fehler = [];
          if (voll.warn > 0) fehler.push(`la section qui s applique porte encore ${voll.warn} avertissement(s)`);
          if (voll.werte === 0) fehler.push("la section qui s applique ne porte aucune valeur remplie");
          if (!(entf.entf > 0 || entf.hinweis.length > 0)) fehler.push("l autre section ne dit pas « entfällt »");
          if (entf.werte > 0) fehler.push(`l autre section porte ${entf.werte} valeur(s) remplie(s)`);
          if (fehler.length) return { statut: "FAIL", lu, grund: `Auftrag ${fall} : ${fehler.join(" ; ")}` };
          return { statut: "PASS", lu };
        }
        const fehler = [];
        if (!(A.warn > 0 && B.warn > 0)) fehler.push(`les deux sections ne restent pas ouvertes (avertissements A ${A.warn}, B ${B.warn})`);
        if (fall === "unbekannt" && au.klasse !== "amber") fehler.push("la pastille n est pas ambre");
        if (!au.hinweisWarn) fehler.push("le bandeau de l Auftrag ne dit pas ou trancher");
        if (fehler.length) return { statut: "FAIL", lu, grund: `Auftrag ${fall} : ${fehler.join(" ; ")}` };
        return { statut: "PASS", lu };
      });

      // ---- r4 : rapprochement ambigu -> checkliste.aktionen n existe PAS
      await U.spiele("baustellen-checkliste-r4", async () => {
        const a = L.abgleich || {};
        const lu = { ...basis, abgleich: a.klasse, pastille: a.pastille, aktionen_present: L.aktionen };
        if (a.klasse !== "red") return { statut: "BLOCKED", lu, grund: `le rapprochement de ${BAUSTELLE} n est pas ambigu (pastille « ${a.pastille} ») ; semis : un chantier dont la grappe touche deux AKTEN` };
        if (L.aktionen) return { statut: "FAIL", lu, grund: "rapprochement ambigu ET checkliste.aktionen present : un brouillon pourrait partir dans un dossier non choisi" };
        return { statut: "PASS", lu };
      });

      // ---- r5 : une fonction au sigle non reconnu porte « Kürzel roh »
      await U.spiele("baustellen-checkliste-r5", async () => {
        const p = L.personal;
        if (!p) return { statut: "FAIL", lu: basis, grund: "checkliste.personal absent" };
        const roh = p.filter((x) => x.roh);
        const lu = { ...basis, lignes: p.length, fonctions: [...new Set(p.map((x) => x.funktion))], pastilles_kuerzel_roh: roh.map((x) => x.funktion), sigles_non_reconnus: L.unbekannte };
        if (!p.length) return { statut: "BLOCKED", lu, grund: `checkliste.personal ne porte aucune ligne (« ${L.personalLeer} ») ; semis : une Schicht avec du personnel sur ${BAUSTELLE}` };
        if (!roh.length && !L.unbekannte) return { statut: "BLOCKED", lu, grund: `toutes les fonctions de ${BAUSTELLE} sont reconnues : aucune ligne ne peut porter « Kürzel roh » ; semis : une Schicht avec un sigle de la Disposition sans code de fonction` };
        if (L.unbekannte && !roh.length) return { statut: "FAIL", lu, grund: `l en-tete nomme des sigles non reconnus (« ${L.unbekannte} ») mais aucune ligne de checkliste.personal ne porte la pastille` };
        const absents = roh.filter((x) => L.unbekannte && !L.unbekannte.includes(x.funktion));
        if (absents.length) return { statut: "FAIL", lu, grund: `pastille « Kürzel roh » sur ${absents.map((x) => x.funktion).join(", ")}, que l en-tete ne nomme pas` };
        return { statut: "PASS", lu };
      });

      // ---- r6 : les manques obligatoires d abord ; alle-anzeigen deroule et disparait
      await U.spiele("baustellen-checkliste-r6", async () => {
        const reihen = (off) => {
          const idx = off.li.map((x, i) => (x.pflicht ? i : -1)).filter((i) => i >= 0);
          const nicht = off.li.map((x, i) => (!x.pflicht ? i : -1)).filter((i) => i >= 0);
          return !idx.length || !nicht.length || Math.max(...idx) < Math.min(...nicht);
        };
        const lauf = async (wo) => {
          const vor = await cklLesen(page);
          const off = vor.offen;
          if (!off) return { fehlt: true };
          const ordre = reihen(off);
          if (!off.mehr) return { wo, vorher: off.li.length, ordre, bouton: false, leer: off.leer };
          const k = await klick(page, '[data-anker="checkliste.alle-anzeigen"]');
          const w = await warte(page, () => ({ ok: !document.querySelector('[data-anker="checkliste.alle-anzeigen"]') }), null, { sekunden: 10 });
          const nach = await cklLesen(page);
          return { wo, vorher: off.li.length, nachher: nach.offen ? nach.offen.li.length : null, ordre, ordreNachher: nach.offen ? reihen(nach.offen) : null,
            bouton: true, boutonTexte: off.mehrText, clic: { ok: k.ok, dansFenetre: k.dansFenetre, atteint: k.atteint }, disparu: w.ok };
        };
        let r = await lauf("1280 px");
        if (r.fehlt) return { statut: "FAIL", lu: basis, grund: "checkliste.offen absent" };
        let r375 = null;
        if (!r.bouton) {
          // Au telephone la liste s ouvre a deux entrees : on rouvre la Checkliste a 375 px.
          // Sous 900 px la barre laterale se replie : on rouvre depuis la carte
          // du Postfach, restee sous le voile, sans traverser le menu.
          await breite(page, o, 375, 812);
          try {
            const c2 = await checklisteOeffnen(page, o, BAUSTELLE, { ohneNavigation: true });
            r375 = c2.ok ? await lauf("375 px") : { wo: "375 px", ouverture: c2.grund };
          } finally {
            await breite(page, o, 1280, 900);
            await checklisteOeffnen(page, o, BAUSTELLE, { ohneNavigation: true });
          }
        }
        const g = r375 && r375.bouton ? r375 : r;
        const lu = { ...basis, bureau: r, telephone: r375 };
        if (!g.ordre || (g.ordreNachher === false)) return { statut: "FAIL", lu, grund: "un manque non obligatoire precede un manque obligatoire dans checkliste.offen" };
        if (!g.bouton) {
          return { statut: "BLOCKED", lu, grund: `checkliste.alle-anzeigen n est pas pose (manques non obligatoires trop peu nombreux : ${r.vorher} entree(s) au bureau${r375 && r375.vorher != null ? `, ${r375.vorher} au telephone` : r375 ? `, reouverture a 375 px impossible : ${r375.ouverture}` : ""}) ; semis : un chantier avec au moins trois manques non obligatoires` };
        }
        if (!(g.nachher > g.vorher)) return { statut: "FAIL", lu, grund: `alle-anzeigen n a rien deroule (${g.vorher} -> ${g.nachher} entree(s))` };
        if (!g.disparu) return { statut: "FAIL", lu, grund: "checkliste.alle-anzeigen reste a l ecran apres le clic" };
        return { statut: "PASS", lu };
      });
      L = await cklLesen(page);

      // ---- r2 : « Akte anlegen » ; irreversible sur le staging, joue seulement dans le monde jetable (lot H2)
      await U.spiele("baustellen-checkliste-r2", async () => {
        const a = L.abgleich || {};
        const lu = { ...basis, abgleich: a.klasse, pastille: a.pastille, akte_anlegen_present: a.anlegen, numero: a.akte };
        if (!a.anlegen) return { statut: "BLOCKED", lu, grund: `${BAUSTELLE} a deja son AKTE (ou le rapprochement n est pas « sans Akte ») : checkliste.akte-anlegen n est pas pose ; semis : un chantier sans AKTE` };
        if (process.env.JOSAN_U310_JETABLE !== "1") {
          return { statut: "BLOCKED", lu, grund: "checkliste.akte-anlegen est present, mais le geste tire un numero au compteur et range une AKTE sans porte de retour (aktenRepository n a aucune suppression) : non joue sur un chantier de la campagne ; semis a decider : un chantier U310 sans AKTE ET une porte de retrait" };
        }
        const k = await klick(page, '[data-anker="checkliste.akte-anlegen"]');
        if (!k.ok) return { statut: "FAIL", lu, grund: `checkliste.akte-anlegen : ${k.grund}` };
        const w = await warte(page, () => { const e = document.querySelector('[data-anker="checkliste.abgleich"] .ckl-akte'); const t = e ? (e.textContent || "").trim() : ""; return { ok: /\d/.test(t), t }; }, null, { sekunden: 30 });
        L = await cklLesen(page);
        lu.apres = { numero: w.t || null, abgleich: L.abgleich };
        return w.ok ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "apres checkliste.akte-anlegen, aucun numero n apparait dans checkliste.abgleich" };
      });

      // ---- r7 : « Entwurf ins Postfach » ; irreversible sur le staging, joue seulement dans le monde jetable (lot H2)
      await U.spiele("baustellen-checkliste-r7", async () => {
        L = await cklLesen(page);
        const lu = { ...basis, aktionen_present: L.aktionen, entwurf_present: L.entwurf, versions_lues: L.versionen };
        if (process.env.JOSAN_U310_JETABLE !== "1") {
          return { statut: "BLOCKED", lu, grund: "checkliste.entwurf-speichern range une version dans la Dokumentenablage (dokumentAblage.nachfuehren) ; la Dokumentenablage n a pas de suppression (seulement archivieren, zustand, versionAnlegen) : non joue sur un chantier de la campagne ; semis a decider : un chantier U310 et une porte de retrait du document" };
        }
        if (!L.entwurf) return { statut: "FAIL", lu, grund: "checkliste.entwurf-speichern absent alors que le dossier est choisi" };
        const vor = L.versionen || 0;
        const k = await klick(page, '[data-anker="checkliste.entwurf-speichern"]');
        if (!k.ok) return { statut: "FAIL", lu, grund: `checkliste.entwurf-speichern : ${k.grund}` };
        const w = await warte(page, (n) => ({ ok: document.querySelectorAll('[data-anker="checkliste.versionen"] [data-anker="checkliste.version-oeffnen"]').length > n }), vor, { sekunden: 30 });
        L = await cklLesen(page);
        lu.versions_apres = L.versionen;
        return w.ok ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: `apres checkliste.entwurf-speichern, checkliste.versionen ne gagne aucune version (${vor} -> ${L.versionen})` };
      });

      // ---- r8 : a 375 px, une colonne ; checkliste.aktionen colle au bas
      await U.spiele("baustellen-checkliste-r8", async () => {
        await breite(page, o, 375, 812);
        try {
          // La Checkliste lit la largeur a son rendu (istTelefon) : elle se rouvre
          // a 375 px, depuis la carte restee sous le voile (pas de menu sous 900 px).
          const c3 = await checklisteOeffnen(page, o, BAUSTELLE, { ohneNavigation: true });
          if (!c3.ok) return { statut: "BLOCKED", lu: basis, grund: `la Checkliste ne se rouvre pas a 375 px : ${c3.grund}` };
          const mesure = () => evaluateGeduldig(page, () => {
            const q = (a) => document.querySelector(`[data-anker="${a}"]`);
            const s = q("checkliste.schirm");
            const gitter = s && s.querySelector(".ckl-gitter");
            const spalten = gitter ? getComputedStyle(gitter).gridTemplateColumns.trim().split(/\s+/).filter(Boolean).length : null;
            const ak = q("checkliste.aktionen");
            if (!ak) return { aktionen: false, spalten };
            let sc = ak.parentElement;
            while (sc && sc !== document.body) {
              const st = getComputedStyle(sc);
              if (/(auto|scroll)/.test(st.overflowY) && sc.scrollHeight > sc.clientHeight + 1) break;
              sc = sc.parentElement;
            }
            if (sc && sc !== document.body) sc.scrollTop = 0;
            const cs = getComputedStyle(ak);
            const r = ak.getBoundingClientRect();
            const sr = sc && sc !== document.body ? sc.getBoundingClientRect() : { bottom: window.innerHeight };
            return { aktionen: true, spalten, position: cs.position, richtung: cs.flexDirection, padding_bas: cs.paddingBottom,
              haut: Math.round(r.top), bas: Math.round(r.bottom), bas_defileur: Math.round(sr.bottom), fenetre: [window.innerWidth, window.innerHeight],
              defileur: !!(sc && sc !== document.body), doc_h: document.documentElement.scrollWidth > window.innerWidth + 1 };
          });
          const m1 = await mesure();
          await o.attendre(500);
          const m2 = await mesure();
          const lu = { ...basis, mesure1: m1, mesure2: m2 };
          if (!m2.aktionen) return { statut: "BLOCKED", lu, grund: "checkliste.aktionen n est pas pose (droit d ecriture des documents absent ou rapprochement ambigu) : rien a coller" };
          if (JSON.stringify(m1) !== JSON.stringify(m2)) return { statut: "BLOCKED", lu, grund: "deux mesures a 375 px ne concordent pas" };
          const fehler = [];
          if (m2.spalten !== 1) fehler.push(`l en-tete de la liste a ${m2.spalten} colonne(s)`);
          if (m2.position !== "sticky") fehler.push(`checkliste.aktionen est en position ${m2.position}, pas collee`);
          if (m2.richtung !== "column") fehler.push(`checkliste.aktionen en ${m2.richtung}`);
          if (m2.bas > Math.min(m2.fenetre[1], m2.bas_defileur) + 2 || m2.haut < 0) fehler.push(`checkliste.aktionen hors du bas visible (haut ${m2.haut}, bas ${m2.bas}, bas du defileur ${m2.bas_defileur})`);
          if (m2.doc_h) fehler.push("defilement horizontal de la page");
          if (fehler.length) return { statut: "FAIL", lu, grund: fehler.join(" ; ") };
          return { statut: "PASS", lu };
        } finally {
          await breite(page, o, 1280, 900);
        }
      });
    } finally {
      try { await page.setViewport({ width: 1280, height: 900 }); } catch { /* la page est partie */ }
      try { await voileZu(page, o); } catch { /* idem */ }
      U.rest("la sonde s est arretee avant cette recette");
    }
  },
};
