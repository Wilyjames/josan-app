// ============================================================
//  01.10.2026 ; CLAUSE 310 · U-SONDES, GROUPE 3 · « PFLICHTEN UND DECKUNG ».
//
//  Trois recettes (schirme-nach-abbildung.json, ecran « pflichten-deckung »),
//  un verdict chacune par `rezeptErgebnis`. Porte : VERWALTUNG >
//  Mitarbeiter-Dokumente (vue `dokumente`), une ligne de la matrice
//  (tr.vw-ma-zeile, son clic ouvre l Unterlagenkasten), puis le bloc sous la
//  Funktions-Lage (ancre de l hote : pflichten.wirt).
//
//  LECTURE SEULE. Le geste d une ligne (pflichten.geste-N) n ecrit rien : il
//  ouvre le formulaire de depot (setForm), que la sonde referme par son
//  bouton d abandon sans enregistrer.
//
//  LA PERSONNE SE CHOISIT PAR LA MATRICE, JAMAIS PAR UN NOM : une cellule
//  « läuft ab » porte la pastille `.kf-chip.orange`, « abgelaufen »
//  `.kf-chip.rot` (verwaltung/logic.js, statusInfo).
//
//  r3 DEMANDE UN ETAT QUE L ECRAN N OFFRE PAS. « Avant que le magasin des
//  documents ait repondu » : l hote (MaDokumente) passe a la lecture les
//  sources du MEME magasin `vw` qui a deja rendu la matrice ; une personne
//  ne se clique qu une fois ce magasin lu. Et aucune source d Unterweisung
//  n est passee (la famille n est donc pas interrogee). La sonde guette
//  pflichten.nicht-gemessen a chaque lecture ; si elle ne l a jamais vu,
//  elle rend BLOCKED avec ce qu elle a lu de pflichten.grenzen et
//  pflichten.offen.
// ============================================================
import { evaluateGeduldig } from "./_a9-navi.mjs";
import { urteiler, maisonAdmin, zuView, klick, warte } from "./u-akte.schirm.mjs";

const TUER = "VERWALTUNG > Mitarbeiter-Dokumente (vue dokumente) > ligne de la matrice > bloc sous la Funktions-Lage (pflichten.wirt)";

const deckungLesen = (page) => evaluateGeduldig(page, () => {
  const T = (e) => (e ? (e.textContent || "").replace(/\s+/g, " ").trim() : "");
  const q = (a) => document.querySelector(`[data-anker="${a}"]`);
  const d = q("pflichten.deckung");
  if (!d) return null;
  const kopf = q("pflichten.kopf");
  const kopfG = kopf ? T(kopf.querySelector(".kf-item-g")) : "";
  const zeilen = [...d.querySelectorAll('[data-anker^="pflichten.zeile-"]')].map((z) => {
    const chip = z.querySelector(".kf-item-h .kf-chip");
    return {
      anker: z.getAttribute("data-anker"),
      titel: T(z.querySelector(".kf-item-t")),
      klasse: chip ? ["gruen", "orange", "rot", "blau"].find((c) => chip.classList.contains(c)) || null : null,
      pastille: T(chip),
      saetze: [...z.querySelectorAll(":scope > .kf-item-g")].map(T),
      geste: (z.querySelector('[data-anker^="pflichten.geste-"]') || { getAttribute: () => null }).getAttribute("data-anker"),
    };
  });
  const gr = q("pflichten.grenzen");
  return {
    kopf: kopf ? { texte: T(kopf), chiffres: (kopfG.match(/\d+/g) || []).map(Number), ligne: kopfG, pourcent: /%/.test(T(kopf)) } : null,
    nichtGemessen: T(q("pflichten.nicht-gemessen")) || null,
    liste: !!q("pflichten.liste"), listeTexte: q("pflichten.liste") && !zeilen.length ? T(q("pflichten.liste")) : null,
    zeilen,
    grenzen: gr ? [...gr.querySelectorAll(".kf-item-g")].map(T) : null,
    offen: T(q("pflichten.offen")) || null,
  };
});

const matrixLesen = (page) => evaluateGeduldig(page, () => [...document.querySelectorAll("tr.vw-ma-zeile")].map((tr, i) => ({
  i, on: tr.classList.contains("on"),
  orange: tr.querySelectorAll(".kf-chip.orange").length, rot: tr.querySelectorAll(".kf-chip.rot").length,
  fehlt: [...tr.querySelectorAll("td span.fns")].length,
})));

/** Ouvre l Unterlagenkasten de la ligne n°i et attend le bloc de couverture. */
async function personOeffnen(page, o, i) {
  const k = await klick(page, "tr.vw-ma-zeile", { index: i });
  if (!k.ok) return { ok: false, grund: k.grund };
  const w = await warte(page, (j) => {
    const tr = document.querySelectorAll("tr.vw-ma-zeile")[j];
    const d = document.querySelector('[data-anker="pflichten.wirt"] [data-anker="pflichten.deckung"]');
    return { ok: !!tr && tr.classList.contains("on") && !!d };
  }, i, { sekunden: 20 });
  if (!w.ok) return { ok: false, grund: `la ligne n°${i} ne s ouvre pas sur un bloc pflichten.deckung en 20 s` };
  // Deux lectures identiques : le bloc ne bouge plus.
  let a = await deckungLesen(page);
  for (let n = 0; n < 10; n++) {
    await o.attendre(400);
    const b = await deckungLesen(page);
    if (JSON.stringify(a) === JSON.stringify(b)) return { ok: true, d: b };
    a = b;
  }
  return { ok: true, d: a, instable: true };
}

export const probe = {
  nom: "u-pflichten-deckung",
  braucht: "sitzung",
  origine: "clause 310 · schirme-nach-abbildung.json, ecran « pflichten-deckung » (trois recettes, Wortlaut 274) ; source PflichtenDeckung.jsx, hote VerwaltungBereich.jsx",
  joue: async (page, o) => {
    const U = urteiler(o, "pflichten-deckung");
    const gesehen = { nichtGemessen: null, grenzen: [], offen: [] };
    const merke = (d, wer) => {
      if (!d) return;
      if (d.nichtGemessen && !gesehen.nichtGemessen) gesehen.nichtGemessen = { wer, texte: d.nichtGemessen, liste: d.liste, zeilen: d.zeilen.length, grenzen: d.grenzen };
      if (d.grenzen && gesehen.grenzen.length < 6) gesehen.grenzen.push({ wer, grenzen: d.grenzen });
      if (d.offen && gesehen.offen.length < 6) gesehen.offen.push({ wer, offen: d.offen });
    };
    try {
      const m = await maisonAdmin(page, o);
      if (!m.ok) { U.rest(`la maison n est pas atteinte sous Administrator : ${m.grund}`); return; }
      const nav = await zuView(page, o, "dokumente");
      if (!nav.ok) { U.rest(`Mitarbeiter-Dokumente non atteint : ${nav.grund}`); return; }
      const w = await warte(page, () => ({ ok: document.querySelectorAll("tr.vw-ma-zeile").length > 0 }), null, { sekunden: 40 });
      if (!w.ok) { U.rest("la matrice des Mitarbeiter (tr.vw-ma-zeile) ne se rend pas en 40 s"); return; }
      const M = await matrixLesen(page);
      o.mesure("u_pfl_matrice", { lignes: M.length, orange: M.filter((x) => x.orange).length, rot: M.filter((x) => x.rot).length });

      // ---- r1 : une piece qui expire bientot : zeile-0, sa pastille, la phrase, l echeance et l autorite ; kopf sans pourcentage
      await U.spiele("pfl-r1", async () => {
        const ziel = M.find((x) => x.orange > 0);
        if (!ziel) return { statut: "BLOCKED", lu: { tuer: TUER, lignes: M.length }, grund: "aucune personne avec une piece « läuft ab » dans la matrice ; semis : un Nachweis obligatoire qui expire dans quelques jours" };
        const p = await personOeffnen(page, o, ziel.i);
        if (!p.ok) return { statut: "FAIL", lu: { tuer: TUER, ligne: ziel.i }, grund: p.grund };
        const d = p.d;
        merke(d, `ligne ${ziel.i}`);
        const z0 = d.zeilen.find((z) => z.anker === "pflichten.zeile-0") || null;
        const lu = { tuer: TUER, ligne_matrice: ziel.i, pieces_laeuft_ab: ziel.orange, kopf: d.kopf, zeile0: z0, non_mesure: d.nichtGemessen, liste_vide: d.listeTexte };
        if (!d.kopf) return { statut: "FAIL", lu, grund: "pflichten.kopf absent" };
        if (d.nichtGemessen) return { statut: "FAIL", lu, grund: `le bloc dit « non mesure » sur une personne dont la matrice lit les pieces (« ${d.nichtGemessen} »)` };
        if (!z0) return { statut: "BLOCKED", lu, grund: `aucune obligation pour cette personne (« ${d.listeTexte || ""} ») ; semis : une fonction qui exige un Nachweis` };
        const fehler = [];
        if (!z0.klasse || !z0.pastille) fehler.push("pflichten.zeile-0 sans pastille");
        if (z0.saetze.length < 2 || z0.saetze.slice(0, 2).some((s) => !s)) fehler.push("pflichten.zeile-0 ne porte pas la phrase ET la ligne de l echeance et de l autorite");
        if (d.kopf.pourcent) fehler.push("pflichten.kopf affiche un pourcentage");
        if (d.kopf.chiffres.length < 3) fehler.push(`pflichten.kopf ne dit pas perimetre, non evalues et bloquants (« ${d.kopf.ligne} »)`);
        if (fehler.length) return { statut: "FAIL", lu, grund: fehler.join(" ; ") };
        return { statut: "PASS", lu };
      });

      // ---- r2 : le geste ouvre le formulaire sur LE type de la ligne ; aucune ligne « gedeckt » n a de bouton
      await U.spiele("pfl-r2", async () => {
        const ordre = [...M].sort((a, b) => (b.rot - a.rot) || (b.orange - a.orange) || (b.fehlt - a.fehlt)).slice(0, 12);
        const vus = [];
        for (const x of ordre) {
          const p = await personOeffnen(page, o, x.i);
          if (!p.ok) { vus.push({ ligne: x.i, grund: p.grund }); continue; }
          merke(p.d, `ligne ${x.i}`);
          const gedecktMitKnopf = p.d.zeilen.filter((z) => z.klasse === "gruen" && z.geste);
          const z = p.d.zeilen.find((y) => y.geste && y.klasse !== "gruen");
          vus.push({ ligne: x.i, lignes: p.d.zeilen.length, gestes: p.d.zeilen.filter((y) => y.geste).length, gedeckt_avec_bouton: gedecktMitKnopf.length });
          if (gedecktMitKnopf.length) {
            return { statut: "FAIL", lu: { tuer: TUER, personnes: vus }, grund: `une ligne « gedeckt » porte un geste : ${gedecktMitKnopf.map((g) => g.anker).join(", ")}` };
          }
          if (!z) continue;
          const nom = z.titel.includes("·") ? z.titel.split("·").slice(1).join("·").trim() : z.titel;
          const k = await klick(page, `[data-anker="${z.geste}"]`);
          if (!k.ok) return { statut: "FAIL", lu: { tuer: TUER, personnes: vus, ligne: z }, grund: `${z.geste} : ${k.grund}` };
          const f = await warte(page, () => {
            const wirt = document.querySelector('[data-anker="pflichten.wirt"]');
            const form = wirt && wirt.parentElement ? wirt.parentElement.querySelector(".fp-form") : null;
            if (!form) return { ok: false };
            const sel = form.querySelector("select");
            const dates = [...form.querySelectorAll('input[type="date"]')].map((i) => i.value);
            const notiz = (form.querySelector("textarea") || {}).value || "";
            return { ok: true, typId: sel ? sel.value : null, typ: sel ? (sel.options[sel.selectedIndex] || {}).textContent || "" : null, dates, notiz };
          }, null, { sekunden: 10 });
          // Le formulaire se referme par son bouton d abandon, sans enregistrer.
          const zu = await evaluateGeduldig(page, () => {
            const wirt = document.querySelector('[data-anker="pflichten.wirt"]');
            const form = wirt && wirt.parentElement ? wirt.parentElement.querySelector(".fp-form") : null;
            const box = form ? form.closest(".kf-item") : null;
            const b = box ? box.querySelector(".kf-lt-akt .btn-ghost") : null;
            if (b) b.click();
            return !!b;
          });
          const weg = await warte(page, () => {
            const wirt = document.querySelector('[data-anker="pflichten.wirt"]');
            return { ok: !(wirt && wirt.parentElement && wirt.parentElement.querySelector(".fp-form")) };
          }, null, { sekunden: 8 });
          const lu = { tuer: TUER, personnes: vus, ligne: { anker: z.anker, titre: z.titel, pastille: z.pastille, type_nomme: nom },
            formulaire: f.ok ? { type_choisi: f.typ.trim(), typId: f.typId, dates: f.dates, notiz: f.notiz } : null, referme: zu && weg.ok };
          if (!f.ok) return { statut: "FAIL", lu, grund: `${z.geste} n ouvre pas le formulaire de depot` };
          const fehler = [];
          if (!f.typId) fehler.push("le Dokumenttyp n est pas choisi");
          else if (!f.typ.trim().startsWith(nom)) fehler.push(`le Dokumenttyp choisi (« ${f.typ.trim()} ») n est pas celui de la ligne (« ${nom} »)`);
          if (f.dates.some((v) => v) || f.notiz) fehler.push("un autre champ du formulaire est prerempli");
          if (fehler.length) return { statut: "FAIL", lu, grund: fehler.join(" ; ") };
          return { statut: "PASS", lu };
        }
        return { statut: "BLOCKED", lu: { tuer: TUER, personnes: vus }, grund: "aucune personne lue n a d obligation de document non couverte avec un geste ; semis : un Nachweis obligatoire manquant ou expire" };
      });

      // ---- r3 : une source non lue produit une limite lisible, jamais un faux zero
      await U.spiele("pfl-r3", async () => {
        const lu = { tuer: TUER, non_mesure_vu: gesehen.nichtGemessen, grenzen_lues: gesehen.grenzen, offen_lus: gesehen.offen };
        if (gesehen.nichtGemessen) {
          const g = gesehen.nichtGemessen;
          if (g.zeilen > 0) return { statut: "FAIL", lu, grund: "pflichten.nicht-gemessen ET une liste d obligations a la fois" };
          if (!g.texte) return { statut: "FAIL", lu, grund: "pflichten.nicht-gemessen sans phrase" };
          if (!gesehen.grenzen.length) return { statut: "FAIL", lu, grund: "non mesure, et pflichten.grenzen ne nomme aucune source muette" };
          if (!gesehen.offen.length) return { statut: "BLOCKED", lu, grund: "pflichten.offen (decisions du §16) ne s est montre sur aucune personne lue" };
          return { statut: "PASS", lu };
        }
        return { statut: "BLOCKED", lu, grund: "l etat « aucune source n a repondu » n est pas atteignable par l ecran : l hote passe les sources du magasin deja lu qui rend la matrice, et aucune source d Unterweisung n est passee (la famille n est pas interrogee) ; a trancher : semis impossible par l ecran, la recette appartient au banc d unite ou l hote doit passer la source muette" };
      });
    } finally {
      U.rest("la sonde s est arretee avant cette recette");
    }
  },
};
