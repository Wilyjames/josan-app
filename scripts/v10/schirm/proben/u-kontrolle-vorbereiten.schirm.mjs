// ============================================================
//  01.10.2026 ; CLAUSE 310 · U-SONDES, GROUPE 3 · « KONTROLLE VORBEREITEN ».
//
//  Neuf recettes (schirme-nach-abbildung.json, ecran « kontrolle-vorbereiten »),
//  un verdict chacune par `rezeptErgebnis`. L ecran s ouvre DEPUIS l AKTE
//  (akte.kontrolle-vorbereiten), comme r1 le demande, sous Administrator.
//
//  CE QUI SE CLIQUE SANS ECRIRE : l etendue (kontrolle.umfang-waehlen) et
//  les jours (kontrolle.tag-waehlen) sont un etat d ecran ; la sonde les
//  rend vides en partant.
//
//  CE QUI ECRIT ET NE SE JOUE PAS PAR DEFAUT :
//    · r4 « Kontrollbogen vorbereiten » range une Kontrolle dans la
//      Dokumentenablage (dokumentAblage.nachfuehren), sans suppression :
//      BLOCKED, semis nomme ;
//    · r8 « Vorlage freigeben » change la QM-Freigabe GLOBALE du modele
//      (qmFreigabeRepository) : un etat de la maison qu aucun prefixe U310
//      ne marque. La porte de retour EXISTE (freigabeZurueckziehen, motif
//      obligatoire, PhaseCSchirme.jsx). La sonde ne la joue que si
//      JOSAN_U310_QM_FREIGABE=1 : liberer, lire, tester le retrait sans
//      motif (r9), puis retirer avec un motif « U310 » dans le meme tour.
//      Un retrait qui echoue rend FAIL et nomme le geste a faire a la main.
//
//  « SANS DROIT » (r6, et la seconde moitie de r9) se joue sous un autre
//  role du MEME compte, choisi par son pictogramme sur la porte « Profil
//  wählen » (📊 Statistiker : ni « dateien », ni « qm_freigabe », roles.js).
//  Si le compte ne porte pas ce role, BLOCKED. Le role est rendu a
//  l Administrator avant la fin.
// ============================================================
import { evaluateGeduldig } from "./_a9-navi.mjs";
import {
  urteiler, maisonAdmin, kontrolleOeffnen, voileZu, klick, warte, breite, setzeWert, rolleWaehlen,
  BAUSTELLE, IKON, PROFIL_ADMIN,
} from "./u-akte.schirm.mjs";

const PROFIL_STAT = "master · Statistiker";
// WORTLAUT 473, LOT H2 : le monde jetable (démo locale, JOSAN_U310_JETABLE=1) autorise aussi la libération :
// elle se pose, se lit et se retire dans le même tour, et le monde renaît au chargement suivant.
const JETABLE = process.env.JOSAN_U310_JETABLE === "1";
const FREIGABE_ERLAUBT = process.env.JOSAN_U310_QM_FREIGABE === "1" || JETABLE;
const MOTIF = "U310 Sonde: Freigabe im selben Tour zurueckgenommen (clause 310)";

const kvbLesen = (page) => evaluateGeduldig(page, () => {
  const T = (e) => (e ? (e.textContent || "").replace(/\s+/g, " ").trim() : "");
  const q = (a) => document.querySelector(`[data-anker="${a}"]`);
  const kf = q("kontrolle.konflikt");
  const ver = document.querySelector('[data-testid="kvb-version"]');
  const umfang = [...document.querySelectorAll('[data-anker="kontrolle.umfang-waehlen"]')].map((b) => ({ an: b.getAttribute("aria-pressed") === "true", t: T(b), testid: b.getAttribute("data-testid") }));
  const tage = [...document.querySelectorAll('[data-anker="kontrolle.tag-waehlen"]')].map((b) => ({ an: b.getAttribute("aria-pressed") === "true", t: T(b) }));
  const mk = q("kontrolle.manko");
  const akt = q("kontrolle.aktionen");
  const vb = q("kontrolle.vorbereiten");
  return {
    schirm: !!q("kontrolle.schirm"),
    freigegeben: ver ? ver.classList.contains("green") : null, version: T(ver),
    konflikt: kf ? [...kf.querySelectorAll(".kvb-zeile")].map((z) => ({ label: T(z.querySelector(".kvb-label")), wert: T(z.querySelector(".kvb-wert")) })) : null,
    hinweis: kf ? T(kf.querySelector(".kvb-hinweis")) : null,
    freigabe: !!q("kontrolle.freigabe"), freigeben: !!q("kontrolle.freigeben"), zurueckziehen: !!q("kontrolle.freigabe-zurueckziehen"),
    freigabeWer: T(document.querySelector('[data-testid="kvb-freigabe-wer"]')) || null,
    umfang, umfangLeer: T(q("kontrolle.umfang") && q("kontrolle.umfang").querySelector(":scope > p.kvb-leer")),
    tage, keineTage: T(document.querySelector('[data-testid="kvb-keine-tage"]')) || null,
    manko: mk ? [...mk.querySelectorAll("ul.kvb-liste > li")].map((li) => ({ pflicht: li.classList.contains("kvb-pflicht"), chip: !!li.querySelector(".wchip.red"), label: T(li.querySelector(".kvb-e-label")) })) : null,
    mankoWarn: mk ? [...mk.querySelectorAll(":scope > p.kvb-warn")].map(T) : null,
    schonDa: !!q("kontrolle.schon-da"), dokument: !!q("kontrolle.dokument"),
    aktionen: akt ? [...akt.querySelectorAll("button")].map((b) => b.getAttribute("data-anker") || T(b)) : null,
    vorbereiten: vb ? { disabled: vb.disabled, title: vb.getAttribute("title") || "" } : null,
    ohneRecht: T(document.querySelector('[data-testid="kvb-ohne-recht"]')) || null,
    refus: T(q("kontrolle.refus")) || null,
  };
});

/** Rend la selection de jours vide (etat d ecran). */
async function tageLeeren(page, o) {
  for (let i = 0; i < 8; i++) {
    const L = await kvbLesen(page);
    const idx = L.tage.findIndex((t) => t.an);
    if (idx < 0) return true;
    await klick(page, '[data-anker="kontrolle.tag-waehlen"]', { index: idx });
    await o.attendre(250);
  }
  return false;
}

const frageDa = (page) => warte(page, () => {
  const box = document.querySelector(".frage-box");
  if (!box) return { ok: false };
  const ok = box.querySelector(".m-actions .btn-prim");
  const feld = box.querySelector("input.frage-voll, textarea.frage-voll");
  return { ok: true, okDisabled: ok ? ok.disabled : null, feld: !!feld, titel: (box.querySelector(".modal-h") || {}).textContent || "" };
}, null, { sekunden: 15 });
const frageWeg = (page) => warte(page, () => ({ ok: !document.querySelector(".frage-box") }), null, { sekunden: 15 });

export const probe = {
  nom: "u-kontrolle-vorbereiten",
  braucht: "sitzung",
  origine: "clause 310 · schirme-nach-abbildung.json, ecran « kontrolle-vorbereiten » (neuf recettes) ; source KontrolleVorbereiten.jsx, hote PhaseCSchirme.jsx",
  joue: async (page, o) => {
    const U = urteiler(o, "kontrolle-vorbereiten");
    const tuer = `Baustellen-Postfach > « ${BAUSTELLE} » > Akte > akte.kontrolle-vorbereiten`;
    let rolleGewechselt = false;
    const r9 = { motif: null, autre: null };
    try {
      const m = await maisonAdmin(page, o);
      if (!m.ok) { U.rest(`la maison n est pas atteinte sous Administrator : ${m.grund}`); return; }
      const K = await kontrolleOeffnen(page, o, { ueber: "akte" });
      o.mesure("u_kvb_tuer", K);
      if (!K.ok) { U.rest(K.leer ? `la Kontrolle rend phasec.leer (« ${K.leer} »)` : `la Kontrolle ne s ouvre pas depuis l AKTE : ${K.grund}`); return; }
      let L = await kvbLesen(page);
      o.mesure("u_kvb_lecture", L);
      const basis = { tuer, qm_freigabe_lue: K.freigabeGelesen };

      // ---- r1 : kontrolle.konflikt nomme les quatre versions et dit laquelle fait foi
      await U.spiele("kontrolle-vorbereiten-r1", async () => {
        const z = L.konflikt;
        if (!z) return { statut: "FAIL", lu: basis, grund: "kontrolle.konflikt absent" };
        const lu = { ...basis, lignes: z, phrase: L.hinweis, pastille_modele: L.version };
        if (!K.freigabeGelesen) return { statut: "BLOCKED", lu, grund: "la ligne QM-Freigabe dit encore « Wird gelesen » apres 40 s" };
        if (z.length !== 4) return { statut: "FAIL", lu, grund: `kontrolle.konflikt porte ${z.length} ligne(s), la recette en attend quatre` };
        const vide = z.filter((x) => !x.label || !x.wert);
        if (vide.length) return { statut: "FAIL", lu, grund: `ligne(s) sans libelle ou sans valeur : ${vide.map((x) => x.label || "?").join(", ")}` };
        if (!L.hinweis) return { statut: "FAIL", lu, grund: "aucune phrase ne dit ce que l etat de la version permet" };
        return { statut: "PASS", lu };
      });

      // ---- r3 : sans jour choisi, kontrolle.vorbereiten refuse ET son title dit pourquoi
      await U.spiele("kontrolle-vorbereiten-r3", async () => {
        await tageLeeren(page, o);
        L = await kvbLesen(page);
        const lu = { ...basis, jours_choisis: L.tage.filter((t) => t.an).length, bouton: L.vorbereiten };
        if (!L.vorbereiten) return { statut: "BLOCKED", lu, grund: "kontrolle.vorbereiten absent : le role n a pas le droit d ecrire les documents" };
        if (lu.jours_choisis) return { statut: "BLOCKED", lu, grund: "la selection de jours n a pas pu etre videe" };
        if (!L.vorbereiten.disabled) return { statut: "FAIL", lu, grund: "sans jour choisi, kontrolle.vorbereiten n est pas refuse" };
        if (!L.vorbereiten.title.trim()) return { statut: "FAIL", lu, grund: "kontrolle.vorbereiten refuse SANS motif dans son title" };
        return { statut: "PASS", lu };
      });

      // ---- r2 : chaque etendue : la liste des jours change ; aucune ne choisit un jour seule
      await U.spiele("kontrolle-vorbereiten-r2", async () => {
        await tageLeeren(page, o);
        L = await kvbLesen(page);
        const lu = { ...basis, etendues: L.umfang.map((u) => u.testid), jours: L.tage.map((t) => t.t), releves: [] };
        if (L.umfang.length < 2) return { statut: "FAIL", lu, grund: `kontrolle.umfang-waehlen : ${L.umfang.length} bouton(s), deux attendus` };
        if (!L.tage.length) return { statut: "BLOCKED", lu, grund: `aucun jour controlable cette semaine (« ${L.keineTage} ») ; semis : une Schicht dans la semaine du Kasten de ${BAUSTELLE}` };
        const auto = [];
        let mehrfach = null;
        for (let i = 0; i < L.umfang.length; i++) {
          await klick(page, '[data-anker="kontrolle.umfang-waehlen"]', { index: i });
          await warte(page, (j) => {
            const b = document.querySelectorAll('[data-anker="kontrolle.umfang-waehlen"]')[j];
            return { ok: !!b && b.getAttribute("aria-pressed") === "true" };
          }, i, { sekunden: 5 });
          const x = await kvbLesen(page);
          const an = x.tage.filter((t) => t.an).length;
          lu.releves.push({ etendue: x.umfang[i] && x.umfang[i].testid, jours_choisis_seuls: an, aide: x.umfangLeer });
          if (an) auto.push(x.umfang[i] && x.umfang[i].testid);
          if (L.tage.length >= 2 && mehrfach === null) {
            // Deux jours dans cette etendue : la portee « visite » les garde tous deux.
            await klick(page, '[data-anker="kontrolle.tag-waehlen"]', { index: 0 });
            await o.attendre(250);
            await klick(page, '[data-anker="kontrolle.tag-waehlen"]', { index: 1 });
            await o.attendre(250);
            const y = await kvbLesen(page);
            if (y.tage.filter((t) => t.an).length === 2) mehrfach = i;
            await tageLeeren(page, o);
          }
        }
        let zusammen = null;
        if (mehrfach !== null) {
          const andere = mehrfach === 0 ? 1 : 0;
          await klick(page, '[data-anker="kontrolle.umfang-waehlen"]', { index: mehrfach });
          await o.attendre(250);
          await klick(page, '[data-anker="kontrolle.tag-waehlen"]', { index: 0 });
          await o.attendre(250);
          await klick(page, '[data-anker="kontrolle.tag-waehlen"]', { index: 1 });
          await o.attendre(250);
          await klick(page, '[data-anker="kontrolle.umfang-waehlen"]', { index: andere });
          await o.attendre(400);
          const z = await kvbLesen(page);
          zusammen = z.tage.filter((t) => t.an).length;
          await tageLeeren(page, o);
        }
        // L etendue de depart (une Schicht, KONTROLLE_UMFANG[0]) est rendue.
        await klick(page, '[data-anker="kontrolle.umfang-waehlen"]', { index: 0 });
        lu.etendue_a_plusieurs_jours = mehrfach !== null ? L.umfang[mehrfach].testid : null;
        lu.jours_apres_retour_a_un_jour = zusammen;
        if (auto.length) return { statut: "FAIL", lu, grund: `l etendue ${auto.join(", ")} a choisi un jour toute seule` };
        if (L.tage.length < 2) return { statut: "BLOCKED", lu, grund: "un seul jour controlable : le changement de la liste avec l etendue ne se montre pas ; semis : deux Schichten dans la semaine du Kasten" };
        if (mehrfach === null) return { statut: "FAIL", lu, grund: "aucune etendue ne garde deux jours choisis : la liste ne change pas avec l etendue" };
        if (zusammen !== 1) return { statut: "FAIL", lu, grund: `revenir a l etendue d un jour laisse ${zusammen} jour(s) choisi(s) au lieu d un` };
        return { statut: "PASS", lu };
      });

      // ---- r5 : un manque obligatoire porte « Pflicht » ; tant qu il reste, rien ne sort
      await U.spiele("kontrolle-vorbereiten-r5", async () => {
        await tageLeeren(page, o);
        L = await kvbLesen(page);
        if (!L.tage.length) return { statut: "BLOCKED", lu: basis, grund: "aucun jour controlable : la liste des manques ne se calcule qu avec un jour choisi" };
        await klick(page, '[data-anker="kontrolle.tag-waehlen"]', { index: 0 });
        const w = await warte(page, () => ({ ok: document.querySelectorAll('[data-anker="kontrolle.manko"] ul.kvb-liste > li').length > 0 }), null, { sekunden: 10 });
        const x = await kvbLesen(page);
        await tageLeeren(page, o);
        const lu = { ...basis, jour: x.tage.find((t) => t.an) ? x.tage.find((t) => t.an).t : null, manques: x.manko, phrase: x.mankoWarn, attente_s: w.s };
        if (!x.manko) return { statut: "FAIL", lu, grund: "kontrolle.manko absent" };
        const pf = x.manko.filter((mm) => mm.pflicht);
        if (!pf.length) return { statut: "BLOCKED", lu, grund: "aucun manque obligatoire pour ce jour : la pastille « Pflicht » ne se montre pas (semis a decider)" };
        const ohneChip = pf.filter((mm) => !mm.chip);
        if (ohneChip.length) return { statut: "FAIL", lu, grund: `manque(s) obligatoire(s) sans pastille : ${ohneChip.map((mm) => mm.label).join(", ")}` };
        const falsch = x.manko.filter((mm) => !mm.pflicht && mm.chip);
        if (falsch.length) return { statut: "FAIL", lu, grund: `pastille « Pflicht » sur un manque non obligatoire : ${falsch.map((mm) => mm.label).join(", ")}` };
        if (!(x.mankoWarn || []).some((t) => t)) return { statut: "FAIL", lu, grund: "aucune phrase ne dit que le document ne sort pas tant qu un manque obligatoire reste" };
        return { statut: "PASS", lu };
      });

      // ---- r7 : a 375 px : une colonne, chaque jour >= 44 px, aucun defilement horizontal
      await U.spiele("kontrolle-vorbereiten-r7", async () => {
        const b = await breite(page, o, 375, 812);
        try {
          const mesure = () => evaluateGeduldig(page, () => {
            const q = (a) => document.querySelector(`[data-anker="${a}"]`);
            const s = q("kontrolle.schirm");
            const sp = (el) => (el ? getComputedStyle(el).gridTemplateColumns.trim().split(/\s+/).filter(Boolean).length : null);
            const tage = [...document.querySelectorAll('[data-anker="kontrolle.tag-waehlen"]')].map((x) => Math.round(x.getBoundingClientRect().height));
            const lefts = [...document.querySelectorAll('[data-anker="kontrolle.tag-waehlen"]')].map((x) => Math.round(x.getBoundingClientRect().left));
            const panel = q("phasec.panel");
            return { schirm: !!s, gitter: sp(s && s.querySelector(".kvb-gitter")), tage_colonnes: sp(q("kontrolle.tage")), hauteurs: tage,
              une_colonne_de_jours: new Set(lefts).size <= 1,
              doc_h: document.documentElement.scrollWidth > window.innerWidth + 1,
              panel_h: panel ? panel.scrollWidth > panel.clientWidth + 1 : null, fenetre: [window.innerWidth, window.innerHeight] };
          });
          const m1 = await mesure();
          await o.attendre(500);
          const m2 = await mesure();
          const lu = { ...basis, fenetre_concordante: b.ok, mesure1: m1, mesure2: m2 };
          if (JSON.stringify(m1) !== JSON.stringify(m2)) return { statut: "BLOCKED", lu, grund: "deux mesures a 375 px ne concordent pas" };
          if (!m2.hauteurs.length) return { statut: "BLOCKED", lu, grund: "aucun jour dans kontrolle.tage : la hauteur des jours ne se mesure pas" };
          const fehler = [];
          if (m2.gitter !== 1) fehler.push(`la grille des versions a ${m2.gitter} colonne(s)`);
          if (!m2.une_colonne_de_jours) fehler.push("les jours ne sont pas sur une colonne");
          const petits = m2.hauteurs.filter((h) => h < 44);
          if (petits.length) fehler.push(`${petits.length} jour(s) sous 44 px (${petits.join(", ")})`);
          if (m2.doc_h || m2.panel_h) fehler.push("defilement horizontal (page ou panneau)");
          if (fehler.length) return { statut: "FAIL", lu, grund: fehler.join(" ; ") };
          return { statut: "PASS", lu };
        } finally {
          await breite(page, o, 1280, 900);
        }
      });

      // ---- r4 : preparer une Kontrolle ; irreversible sur le staging, joue seulement dans le monde jetable
      await U.spiele("kontrolle-vorbereiten-r4", async () => {
        L = await kvbLesen(page);
        const lu = { ...basis, vorbereiten: L.vorbereiten, schon_da: L.schonDa, dokument_present: L.dokument };
        if (!JETABLE) return { statut: "BLOCKED", lu, grund: "kontrolle.vorbereiten range une Kontrolle dans la Dokumentenablage (dokumentAblage.nachfuehren) ; la Dokumentenablage n a pas de suppression : non joue sur un chantier de la campagne ; semis a decider : un chantier U310 avec un jour planifie, et une porte de retrait du document" };
        await tageLeeren(page, o);
        const kt = await klick(page, '[data-anker="kontrolle.tag-waehlen"]', { index: 0 });
        if (!kt.ok) return { statut: "BLOCKED", lu, grund: `kontrolle.tag-waehlen : ${kt.grund}` };
        await o.attendre(500);
        const kv = await klick(page, '[data-anker="kontrolle.vorbereiten"]');
        if (!kv.ok) { await tageLeeren(page, o); return { statut: "FAIL", lu, grund: `kontrolle.vorbereiten refuse apres le choix d un jour : ${kv.grund}` }; }
        const f = await frageDa(page);
        if (f.ok) { await evaluateGeduldig(page, () => { const b = document.querySelector(".frage-box .m-actions .btn-prim"); if (b && !b.disabled) b.click(); return !!b; }); await frageWeg(page); }
        const w = await warte(page, () => ({ ok: !!document.querySelector('[data-anker="kontrolle.schon-da"]') && !!document.querySelector('[data-anker="kontrolle.dokument"]') }), null, { sekunden: 30 });
        const nach = await kvbLesen(page);
        lu.apres = { schon_da: nach.schonDa, dokument: nach.dokument, refus: nach.refus };
        await tageLeeren(page, o);
        return w.ok ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "apres kontrolle.vorbereiten, aucun document ne parait dans kontrolle.schon-da et kontrolle.dokument" };
      });

      // ---- r8 (et la premiere moitie de r9) : la QM-Freigabe
      L = await kvbLesen(page);
      // Lot H2 : dans le monde jetable, un modele deja libere (par le semis) se retire d abord, avec un
      // motif, pour que la precondition « modele non libere » existe ; le monde renait au chargement.
      if (JETABLE && L.freigegeben && L.zurueckziehen) {
        const kz = await klick(page, '[data-anker="kontrolle.freigabe-zurueckziehen"]');
        const fz = kz.ok ? await frageDa(page) : { ok: false };
        if (fz.ok) {
          await setzeWert(page, ".frage-box input.frage-voll, .frage-box textarea.frage-voll", MOTIF);
          await warte(page, () => { const b = document.querySelector(".frage-box .m-actions .btn-prim"); return { ok: !!b && !b.disabled }; }, null, { sekunden: 5 });
          await evaluateGeduldig(page, () => { const b = document.querySelector(".frage-box .m-actions .btn-prim"); if (b && !b.disabled) b.click(); return !!b; });
          await frageWeg(page);
          await warte(page, () => ({ ok: !!document.querySelector('[data-anker="kontrolle.freigeben"]') }), null, { sekunden: 30 });
        }
        L = await kvbLesen(page);
      }
      const depart = { freigegeben: L.freigegeben, freigeben: L.freigeben, zurueckziehen: L.zurueckziehen, qm: L.konflikt ? L.konflikt[3] : null };
      o.mesure("u_kvb_freigabe_depart", depart);

      /** Retrait SANS motif : la boite refuse, rien n est retire. Aucune ecriture. */
      const ohneMotifPruefen = async () => {
        const k = await klick(page, '[data-anker="kontrolle.freigabe-zurueckziehen"]');
        if (!k.ok) return { ok: false, grund: `kontrolle.freigabe-zurueckziehen : ${k.grund}` };
        const f = await frageDa(page);
        if (!f.ok) return { ok: false, grund: "la boite de retrait ne s ouvre pas" };
        const res = { champ_motif: f.feld, ok_refuse_sans_motif: f.okDisabled === true };
        // Un clic sur OK refuse ne doit rien faire.
        await evaluateGeduldig(page, () => { const b = document.querySelector(".frage-box .m-actions .btn-prim"); if (b) b.click(); return !!b; });
        await o.attendre(600);
        res.boite_encore_la = await evaluateGeduldig(page, () => !!document.querySelector(".frage-box"));
        await evaluateGeduldig(page, () => { const b = document.querySelector(".frage-box .m-actions .btn-ghost"); if (b) b.click(); return !!b; });
        await frageWeg(page);
        await o.attendre(600);
        const x = await kvbLesen(page);
        res.toujours_liberee = x.freigegeben === true && x.zurueckziehen;
        return { ok: true, ...res };
      };

      await U.spiele("kontrolle-vorbereiten-r8", async () => {
        const lu = { ...basis, depart, autorise_par_env: FREIGABE_ERLAUBT };
        if (depart.freigegeben) {
          r9.motif = await ohneMotifPruefen();
          return { statut: "BLOCKED", lu, grund: "le modele est DEJA libere sur ce monde : la precondition « modele non libere » manque, et la sonde ne retire pas une liberation reelle" };
        }
        if (!depart.freigeben) return { statut: "FAIL", lu, grund: "modele non libere, profil Administrator, et kontrolle.freigabe ne porte pas kontrolle.freigeben" };
        if (!FREIGABE_ERLAUBT) {
          return { statut: "BLOCKED", lu, grund: "liberer ecrit la QM-Freigabe GLOBALE du modele (aucun objet U310 ne la marque) ; la porte de retour existe (freigabeZurueckziehen, motif obligatoire) ; a autoriser par JOSAN_U310_QM_FREIGABE=1 : la sonde libere, lit, puis retire avec un motif U310 dans le meme tour" };
        }
        // Les manques AVANT, sur le premier jour.
        await tageLeeren(page, o);
        await klick(page, '[data-anker="kontrolle.tag-waehlen"]', { index: 0 });
        await warte(page, () => ({ ok: document.querySelectorAll('[data-anker="kontrolle.manko"] ul.kvb-liste > li').length > 0 }), null, { sekunden: 10 });
        const vor = await kvbLesen(page);
        const k = await klick(page, '[data-anker="kontrolle.freigeben"]');
        if (!k.ok) { await tageLeeren(page, o); return { statut: "FAIL", lu, grund: `kontrolle.freigeben : ${k.grund}` }; }
        const f = await frageDa(page);
        if (!f.ok) { await tageLeeren(page, o); return { statut: "FAIL", lu, grund: "kontrolle.freigeben n ouvre pas sa confirmation" }; }
        await evaluateGeduldig(page, () => { const b = document.querySelector(".frage-box .m-actions .btn-prim"); if (b && !b.disabled) b.click(); return !!b; });
        await frageWeg(page);
        const frei = await warte(page, () => ({ ok: !!document.querySelector('[data-anker="kontrolle.freigabe-zurueckziehen"]') }), null, { sekunden: 40 });
        const nach = await kvbLesen(page);
        lu.manques_avant = (vor.manko || []).map((x) => x.label);
        lu.manques_apres = (nach.manko || []).map((x) => x.label);
        lu.qm_apres = nach.konflikt ? nach.konflikt[3] : null;
        lu.pastille_apres = nach.version;
        // r9, premiere moitie, pendant que le modele est libere.
        if (frei.ok) r9.motif = await ohneMotifPruefen();
        // LE RETOUR : retrait avec motif, dans le meme tour.
        let zurueck = { ok: false, grund: "non tente : la liberation n a pas ete relue" };
        if (frei.ok) {
          const k2 = await klick(page, '[data-anker="kontrolle.freigabe-zurueckziehen"]');
          const f2 = k2.ok ? await frageDa(page) : { ok: false };
          if (f2.ok) {
            await setzeWert(page, ".frage-box input.frage-voll, .frage-box textarea.frage-voll", MOTIF);
            await warte(page, () => { const b = document.querySelector(".frage-box .m-actions .btn-prim"); return { ok: !!b && !b.disabled }; }, null, { sekunden: 5 });
            await evaluateGeduldig(page, () => { const b = document.querySelector(".frage-box .m-actions .btn-prim"); if (b && !b.disabled) b.click(); return !!b; });
            await frageWeg(page);
            const w = await warte(page, () => ({ ok: !!document.querySelector('[data-anker="kontrolle.freigeben"]') }), null, { sekunden: 40 });
            zurueck = { ok: w.ok, s: w.s, grund: w.ok ? "" : "kontrolle.freigeben ne revient pas en 40 s" };
          } else {
            zurueck = { ok: false, grund: "la boite de retrait ne s ouvre pas" };
          }
        }
        await tageLeeren(page, o);
        lu.retour = zurueck;
        if (frei.ok && !zurueck.ok) {
          return { statut: "FAIL", lu, grund: `LA QM-FREIGABE RESTE POSEE SUR LE MONDE : le retrait a echoue (${zurueck.grund}) ; a faire a la main : Kontrolle vorbereiten > « Freigabe zurückziehen » avec un motif` };
        }
        if (!frei.ok) return { statut: "FAIL", lu, grund: "apres confirmation, kontrolle.freigabe-zurueckziehen n apparait pas : la liberation n est pas relue" };
        const weg = lu.manques_avant.filter((x) => !lu.manques_apres.includes(x));
        const fehler = [];
        if (!/\d{2}\.\d{2}\.\d{4}/.test((lu.qm_apres && lu.qm_apres.wert) || "") || !/·/.test((lu.qm_apres && lu.qm_apres.wert) || "")) fehler.push(`la ligne QM-Freigabe ne dit pas le jour ET la main (« ${lu.qm_apres && lu.qm_apres.wert} »)`);
        if (!weg.length) fehler.push("aucun manque n a disparu de kontrolle.manko apres la liberation");
        if (fehler.length) return { statut: "FAIL", lu, grund: fehler.join(" ; ") };
        return { statut: "PASS", lu: { ...lu, manque_disparu: weg } };
      });

      // ---- r6 (et la seconde moitie de r9) : sous un role sans droit
      await U.spiele("kontrolle-vorbereiten-r6", async () => {
        await voileZu(page, o);
        const r = await rolleWaehlen(page, o, IKON.statistiker);
        if (!r.ok) return { statut: "BLOCKED", lu: { tuer }, grund: `role sans droit d ecriture non atteint : ${r.grund} ; precondition : le compte du profil Master porte aussi le role Statistiker` };
        rolleGewechselt = true;
        const K2 = await kontrolleOeffnen(page, o, { ueber: "karte" });
        if (!K2.ok) return { statut: "BLOCKED", lu: { tuer: "carte du Postfach > Kontrolle (Statistiker)" }, grund: `la Kontrolle ne s ouvre pas sous Statistiker : ${K2.grund}` };
        const x = await kvbLesen(page);
        r9.autre = { freigabe: x.freigabe, freigeben: x.freigeben, zurueckziehen: x.zurueckziehen, freigabeWer: x.freigabeWer, freigegeben: x.freigegeben };
        const lu = { tuer: `Baustellen-Postfach > « ${BAUSTELLE} » > porte « Kontrolle » (Statistiker)`, gestes: x.aktionen, phrase: x.ohneRecht };
        const schreibend = (x.aktionen || []).filter((a) => a !== "kontrolle.herunterladen");
        if (!x.aktionen) return { statut: "FAIL", lu, grund: "kontrolle.aktionen absent" };
        if (schreibend.length) return { statut: "FAIL", lu, grund: `sans droit d ecriture, kontrolle.aktionen porte encore : ${schreibend.join(", ")}` };
        if (!x.ohneRecht) return { statut: "FAIL", lu, grund: "aucune phrase ne dit le droit manquant" };
        return { statut: "PASS", lu: { ...lu, telechargement_seul: (x.aktionen || []).includes("kontrolle.herunterladen") } };
      }, PROFIL_STAT);
      if (rolleGewechselt) {
        await voileZu(page, o);
        const back = await rolleWaehlen(page, o, IKON.master);
        rolleGewechselt = !back.ok;
        o.mesure("u_kvb_retour_admin", back);
      }

      // ---- r9 : le retrait exige un motif ; tout autre profil lit qui peut liberer, sans geste
      await U.spiele("kontrolle-vorbereiten-r9", async () => {
        const lu = { ...basis, retrait_sans_motif: r9.motif, autre_profil: r9.autre, profils: `${PROFIL_ADMIN} puis ${PROFIL_STAT}` };
        if (!r9.motif) {
          return { statut: "BLOCKED", lu, grund: "le modele n est pas libere sur ce monde et la sonde n a pas eu le droit de le liberer : le retrait sans motif ne se teste pas ; semis : un modele libere, ou JOSAN_U310_QM_FREIGABE=1" };
        }
        if (!r9.motif.ok) return { statut: "FAIL", lu, grund: `retrait sans motif : ${r9.motif.grund}` };
        if (!r9.motif.champ_motif || !r9.motif.ok_refuse_sans_motif) return { statut: "FAIL", lu, grund: "la boite de retrait n exige pas de motif (pas de champ, ou OK libre sans lui)" };
        if (!r9.motif.toujours_liberee) return { statut: "FAIL", lu, grund: "sans motif, la liberation a quand meme ete retiree" };
        if (!r9.autre) return { statut: "BLOCKED", lu, grund: "l autre profil (Statistiker) n a pas ete atteint : la seconde moitie de la recette ne se lit pas" };
        if (r9.autre.freigabe || r9.autre.freigeben || r9.autre.zurueckziehen) return { statut: "FAIL", lu, grund: "un profil sans droit QM voit un geste de liberation" };
        // La source ne pose « Freigeben können » (kvb-freigabe-wer) que si le
        // modele n est PAS libere (KontrolleVorbereiten.jsx, condition
        // `!konflikt.freigegeben`) : sur un modele libere, l autre profil ne
        // lit pas qui peut liberer, et la recette le demande.
        if (!r9.autre.freigabeWer) {
          return { statut: "FAIL", lu, grund: r9.autre.freigegeben
            ? "modele libere : un profil sans droit QM ne lit PAS qui peut liberer (la source ne pose kvb-freigabe-wer que sur un modele non libere)"
            : "un profil sans droit QM ne lit pas qui peut liberer" };
        }
        return { statut: "PASS", lu };
      }, PROFIL_ADMIN);
    } finally {
      try { await page.setViewport({ width: 1280, height: 900 }); } catch { /* la page est partie */ }
      try { await voileZu(page, o); } catch { /* idem */ }
      if (rolleGewechselt) {
        try { const b = await rolleWaehlen(page, o, IKON.master); o.mesure("u_kvb_retour_admin_final", b); } catch { /* dit par la mesure */ }
      }
      U.rest("la sonde s est arretee avant cette recette");
    }
  },
};
