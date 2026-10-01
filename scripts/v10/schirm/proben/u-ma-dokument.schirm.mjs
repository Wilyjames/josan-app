// ============================================================
//  01.10.2026 · CLAUSE 310 · U-SONDES, GROUPE 1 — MA-DOKUMENT.
//
//  L ecran : src/components/MaDokument.jsx, derriere la porte
//  `ma-dokument-tor` (App.jsx l.17148), ouvert depuis la Sakra-Mappe par
//  `sakra-mappe-dokument-oeffnen` (SakraMappe.jsx l.315).
//
//  CE QUE LA VUE EMPRUNTEE PERMET, ET CE QU ELLE NE PERMET PAS. Le master
//  atteint cet ecran par la Mitarbeiter-Ansicht (viewAs, `nurLesen`). Dans
//  cette vue, MaDokument ne passe NI `unterschriftPruefen` NI
//  `onUnterschreiben` (l.255 : `nurLesen ? {} : …`) NI `onZurueckAnManager`
//  (l.301). Les zones ne jugent donc pas le droit de la personne regardee, il
//  n y a pas de pad, et le renvoi au manager n existe pas. C est voulu
//  (Wortlaut 260 : personne ne signe pour un autre).
//  Consequences, dites et non contournees :
//    · mad-r1 (signer) : jamais par une sonde. Une signature tracee par un
//      robot est une signature fabriquee, quel que soit le compte.
//    · mad-r2 (zone fermee AVEC son motif) : exige un vrai compte Mitarbeiter
//      planifie en 100 SI sur la Schicht ; en vue empruntee le motif n est pas
//      calcule.
//    · mad-r3 (retour au manager, avant et apres signature) : exige un vrai
//      compte et une signature.
//  La sonde ouvre quand meme le document en vue empruntee et RELEVE ce que
//  l ecran montre (zones, pad absent, renvoi absent) : ces lectures vont dans
//  `lu`, le verdict reste BLOCKED avec la raison.
//    · mad-r4 (trois manques, trois phrases) : l etat « pas encore lu » se
//      releve a l ouverture si le magasin n a pas repondu ; « sans modele » si
//      la Mappe porte un document sans gabarit ; « n existe plus » n a pas de
//      geste a l ecran (l identifiant ne vient que d un bouton de la Mappe).
//
//  Elle n ecrit rien : en vue empruntee, meme l ouverture n est pas consignee
//  (MaDokument l.111, `if (!dokId || nurLesen) return`).
//
//  Usage (par l integratrice) :
//    JOSAN_V10_SCHIRM_RAPPORT=U-MA-DOKUMENT.json node scripts/v10/schirm/schirm.mjs \
//      --url https://josan-app-staging.josan-cockpit.workers.dev \
//      --profil C:\Users\wilfr\JosanV10\profil-vt2609-master --filtre u-ma-dokument
// ============================================================
import { assurerAdministrator, aufDerMaison, menuAbwarten, evaluateGeduldig } from "./_a9-navi.mjs";
import { rezepteVon, rezeptErgebnis } from "./_u-beweis.mjs";

const SCHIRM = "ma-dokument";
const MASTER = "master (Administrator, profil-vt2609-master)";
const ansichtAls = (n) => `${MASTER} — Ansicht als ${n} (Nur-Ansicht)`;
const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));
const kurz = (e) => String((e && e.message) || e).slice(0, 240);
const NUR_ANSICHT = "en vue empruntee (viewAs), MaDokument ne passe ni unterschriftPruefen, ni onUnterschreiben, ni onZurueckAnManager (MaDokument.jsx l.255 et l.301)";

function richter(o) {
  const { rezepte } = rezepteVon(SCHIRM);
  const ids = rezepte.map((r) => r.id);
  const fait = new Set();
  const urteil = (rezept, statut, { lu = null, grund = "", profil = MASTER } = {}) => {
    if (fait.has(rezept)) return;
    fait.add(rezept);
    try { rezeptErgebnis(o, { schirm: SCHIRM, rezept, profil, statut, lu, grund }); }
    catch (e) { o.ok(false, `${rezept} : verdict non ecrit — ${kurz(e)}`); }
  };
  const rest = (grund) => { for (const id of ids) if (!fait.has(id)) urteil(id, "BLOCKED", { grund }); };
  return { ids, urteil, rest };
}

async function rezept(R, id, fn) {
  try {
    const v = await fn();
    if (!v) R.urteil(id, "BLOCKED", { grund: "la recette n a rendu aucun verdict" });
    else R.urteil(id, v.statut, v);
  } catch (e) { R.urteil(id, "BLOCKED", { grund: `la recette est tombee avant de juger : ${kurz(e)}` }); }
}

async function warte(page, fn, arg = null, sek = 40, takt = 400) {
  const t0 = Date.now(); let r = null;
  for (;;) {
    try { r = await evaluateGeduldig(page, fn, arg); } catch (e) { r = { ok: false, fehler: kurz(e) }; }
    const s = Math.round((Date.now() - t0) / 100) / 10;
    if (r && r.ok) return { ...r, s };
    if (Date.now() - t0 > sek * 1000) return { ...(r || {}), ok: false, s };
    await schlaf(takt);
  }
}

async function masterBereit(page, o) {
  await page.goto(o.base, { waitUntil: "networkidle2" });
  const maison = await aufDerMaison(page, o);
  if (!maison.ok) return { ok: false, grund: maison.grund };
  return (await assurerAdministrator(page, o)) ? { ok: true } : { ok: false, grund: "role Administrator non actif" };
}

async function maListe(page, o) {
  const bereit = await menuAbwarten(page, o);
  if (!bereit.ok) return { ok: false, grund: bereit.grund };
  return evaluateGeduldig(page, () => {
    const grp = document.querySelector(".side-nav .mvs-grp");
    if (!grp) return { ok: false, grund: "aucun groupe « Mitarbeiter-Ansicht » dans la barre laterale" };
    const noms = [...grp.querySelectorAll(".side-grp-items button")].map((b) => (b.textContent || "").replace(/\s+/g, " ").trim()).filter(Boolean);
    return { ok: noms.length > 0, noms, grund: noms.length ? null : "la Mitarbeiter-Ansicht ne propose aucun nom" };
  });
}

async function zuMa(page, o, nom) {
  const bereit = await menuAbwarten(page, o);
  if (!bereit.ok) return { ok: false, grund: bereit.grund };
  const r = await evaluateGeduldig(page, (n) => {
    const grp = document.querySelector(".side-nav .mvs-grp");
    const b = grp ? [...grp.querySelectorAll(".side-grp-items button")].find((x) => (x.textContent || "").replace(/\s+/g, " ").trim() === n) : null;
    if (!b) return { ok: false, grund: `aucune entree « ${n} »` };
    b.click();
    return { ok: true };
  }, nom);
  if (!r.ok) return r;
  // La Mappe est rendue quand elle a un DATUM (mesuree) ou dit qu elle est libre.
  const da = await warte(page, () => ({ ok: !!document.querySelector('[data-anker="sakra-mappe-datum"]') }), null, 20);
  return da.ok ? { ok: true } : { ok: false, grund: "la Sakra-Mappe ne s est pas rendue mesuree en 20 s" };
}

async function zurueckZumMaster(page, o) {
  const r = await evaluateGeduldig(page, () => {
    const btns = [...document.querySelectorAll(".maapp .mahead-r > button.iconbtn")];
    const b = btns[btns.length - 1];
    if (!b) return { ok: false };
    b.click();
    return { ok: true };
  });
  if (!r.ok) return { ok: false };
  const m = await menuAbwarten(page, o, 40);
  return { ok: m.ok };
}

/** Les documents que la Mappe offre a l ouverture. */
const mappeDocs = (page) => evaluateGeduldig(page, () => [...document.querySelectorAll('[data-anker="sakra-mappe-dokument"]')].map((li) => {
  const s = li.closest('[data-anker="sakra-mappe-schicht"]');
  const f = s ? s.querySelector('[data-anker="sakra-mappe-funktion"]') : null;
  const b = li.querySelector('[data-anker="sakra-mappe-dokument-oeffnen"]');
  return { id: li.getAttribute("data-dokument"), vorlage: li.getAttribute("data-vorlage"), ohneVorlage: !!li.querySelector("em.sm-leer"),
    funktion: f ? (f.textContent || "").replace(/\s+/g, " ").trim() : null, knopf: !!b, prim: b ? b.classList.contains("btn-prim") : null };
}));

/** Ouvre un document de la Mappe par SON bouton (rectangle mesure), suit
 *  l instant « pas encore lu », puis lit ce que l ecran du document montre. */
async function dokumentOeffnen(page, id) {
  const k = await evaluateGeduldig(page, (d) => {
    const b = document.querySelector(`[data-anker="sakra-mappe-dokument-oeffnen"][data-dokument="${d}"]`);
    if (!b) return { ok: false, grund: "bouton d ouverture absent" };
    b.scrollIntoView({ block: "center", behavior: "instant" });
    const r = b.getBoundingClientRect();
    const au = document.elementFromPoint(Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2));
    if (!au || !(au === b || b.contains(au) || au.contains(b))) return { ok: false, grund: `le centre du bouton rend ${au ? au.tagName : "rien"}` };
    b.click();
    return { ok: true, texte: (b.textContent || "").trim() };
  }, id);
  if (!k.ok) return k;
  let transit = null;
  const t0 = Date.now();
  while (Date.now() - t0 < 10000) {
    const s = await evaluateGeduldig(page, () => {
      const t = (a) => { const e = document.querySelector(`[data-anker="${a}"]`); return e ? (e.textContent || "").replace(/\s+/g, " ").trim() : null; };
      return { ungelesen: t("ma-dokument-ungelesen"), fertig: !!document.querySelector('[data-anker="dokument.schirm"], [data-anker="ma-dokument-weg"], [data-anker="ma-dokument-ohne-vorlage"]') };
    });
    if (s.ungelesen && !transit) transit = s.ungelesen;
    if (s.fertig) break;
    await schlaf(60);
  }
  const d = await evaluateGeduldig(page, () => {
    const t = (e) => (e ? (e.textContent || "").replace(/\s+/g, " ").trim() : null);
    const q = (a) => document.querySelector(`[data-anker="${a}"]`);
    const leer = ["ma-dokument-ungelesen", "ma-dokument-weg", "ma-dokument-ohne-vorlage"].find((a) => q(a)) || null;
    const zonen = [...document.querySelectorAll('[data-anker="dokument.unterschrift-zone"]')].map((li) => ({
      zone: li.getAttribute("data-zone"), label: t(li.querySelector(".dka-e-label")), stand: t(li.querySelector(".wchip")),
      grund: t(li.querySelector(".dka-e-grund")), pad: !!li.querySelector('[data-anker="dokument.unterschrift-pad"]'),
      oeffnen: !!li.querySelector('[data-anker="dokument.unterschrift-oeffnen"]') }));
    const z = q("dokument.zurueck-an-manager");
    return { tor: !!q("ma-dokument-tor"), huelle: !!q("ma-dokument"), schirm: !!q("dokument.schirm"), mappe: !!q("sakra-mappe"),
      leer, leerText: leer ? t(q(leer)) : null, zurueck: !!q("ma-dokument-zurueck"),
      zonen, pads: document.querySelectorAll('[data-anker="dokument.unterschrift-pad"]').length,
      oeffnen: document.querySelectorAll('[data-anker="dokument.unterschrift-oeffnen"]').length,
      zurueckAnManager: z ? { aus: !!z.disabled, title: z.getAttribute("title") || "" } : null,
      nurLesen: !!document.querySelector(".ma-nurlesen") };
  });
  return { ok: true, knopf: k.texte, transit, ...d };
}

async function dokumentSchliessen(page) {
  const r = await evaluateGeduldig(page, () => {
    const b = document.querySelector('[data-anker="dokument.schliessen"]') || document.querySelector('[data-anker="ma-dokument-zurueck"]');
    if (!b) return { ok: false };
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return { ok: true };
  });
  if (!r.ok) return r;
  return warte(page, () => ({ ok: !!document.querySelector('[data-anker="sakra-mappe"]') }), null, 15);
}

export const probe = {
  nom: "u-ma-dokument",
  braucht: "sitzung",
  origine: "clause 310 · schirme-nach-abbildung.json « ma-dokument » (mad-r1 a mad-r4), Wortlaut 260 et 263 ④⑤⑥",
  joue: async (page, o) => {
    const R = richter(o);
    const b = await masterBereit(page, o);
    if (!b.ok) { R.rest(`la maison n est pas atteinte : ${b.grund}`); return; }
    const liste = await maListe(page, o);
    if (!liste.ok) { R.rest(liste.grund); return; }

    // ---- LE BALAYAGE : qui porte un document AUJOURD HUI, et l ouvrir ----
    const noms = liste.noms;
    const reihe = [...noms.filter((n) => /^U310\b/i.test(n)), ...noms.filter((n) => /^M\d\d /.test(n)), ...noms.filter((n) => !/^U310\b/i.test(n) && !/^M\d\d /.test(n))].slice(0, 25);
    const offen = [];   // documents ouverts et lus
    const essais = [];
    let ohneVorlage = null;
    for (const nom of reihe) {
      const z = await zuMa(page, o, nom);
      if (!z.ok) { essais.push([nom, z.grund]); const back = await zurueckZumMaster(page, o); if (!back.ok) break; continue; }
      const docs = await mappeDocs(page);
      essais.push([nom, docs.length]);
      for (const d of docs.filter((x) => x.knopf).slice(0, 2)) {
        const r = await dokumentOeffnen(page, d.id);
        offen.push({ nom, doc: d, ...r });
        if (d.ohneVorlage && r.leer === "ma-dokument-ohne-vorlage" && !ohneVorlage) ohneVorlage = { nom, doc: d, text: r.leerText, zurueck: r.zurueck };
        await dokumentSchliessen(page);
      }
      const back = await zurueckZumMaster(page, o);
      if (!back.ok) { essais.push([nom, "retour au master impossible"]); break; }
      if (offen.some((x) => x.schirm) && ohneVorlage) break;
      if (offen.filter((x) => x.schirm).length >= 2 && essais.length >= 12) break;
    }
    o.mesure("u_mad_balayage", { essais, ouverts: offen.length });
    const lesbar = offen.find((x) => x.schirm) || null;
    const proLu = (x) => (x ? { personne: x.nom, funktion: x.doc.funktion, document: x.doc.id, bouton: x.knopf,
      tor: x.tor, feuille: x.schirm, mappe_retiree: !x.mappe, nur_ansicht: x.nurLesen, zones: x.zonen, pads: x.pads,
      boutons_signer: x.oeffnen, retour_manager: x.zurueckAnManager } : null);

    await rezept(R, "mad-r1", async () => {
      const lu = { ouvert: proLu(lesbar), essais: essais.slice(0, 25) };
      if (!lesbar) return { statut: "BLOCKED", lu, grund: "aucune Mappe du jour ne porte de document ouvrable parmi les personnes essayees ; et la signature elle-meme n est jamais jouee par une sonde (une signature tracee par un robot est fabriquee)" };
      const blockPad = lesbar.zonen.filter((zz) => /Blockschrift/i.test(zz.label || "") && (zz.pad || zz.oeffnen));
      if (blockPad.length) return { statut: "FAIL", profil: ansichtAls(lesbar.nom), lu, grund: `une zone « Blockschrift » offre un pad (${blockPad.map((zz) => zz.zone).join(", ")})` };
      return { statut: "BLOCKED", profil: ansichtAls(lesbar.nom), lu,
        grund: `la feuille est lue (zones et etats ci-contre) ; signer exige le compte de la Sakra elle-meme et un trace : ${NUR_ANSICHT}, et une sonde ne fabrique jamais une signature — recette a jouer a la main, sur le telephone d une Sakra` };
    });

    await rezept(R, "mad-r2", async () => {
      const si = offen.find((x) => x.schirm && !/\bSA\b|sakra/i.test(x.doc.funktion || ""));
      const lu = { ouvert: proLu(si || lesbar) };
      if (si && si.oeffnen > 0) return { statut: "FAIL", profil: ansichtAls(si.nom), lu, grund: "en vue empruntee d un compte ni SA ni Sakra, une zone offre « In der App unterschreiben »" };
      return { statut: "BLOCKED", profil: si ? ansichtAls(si.nom) : MASTER, lu,
        grund: `${si ? "aucune zone n offre de signature (lu)" : "aucun document ouvert pour un compte ni SA ni Sakra"} ; mais le MOTIF (« qui a le droit ») n est pas calcule ici : ${NUR_ANSICHT}. Il faut un vrai compte Mitarbeiter « U310 … » planifie en 100 SI sur la Schicht du document, et son profil Chrome` };
    });

    await rezept(R, "mad-r3", async () => {
      const lu = { ouvert: proLu(lesbar), retour_manager: lesbar ? lesbar.zurueckAnManager : null };
      if (lesbar && lesbar.zurueckAnManager) return { statut: "FAIL", profil: ansichtAls(lesbar.nom), lu, grund: "le renvoi au manager est rendu en vue empruntee, alors que MaDokument ne le passe pas (l.301)" };
      return { statut: "BLOCKED", profil: lesbar ? ansichtAls(lesbar.nom) : MASTER, lu,
        grund: `le renvoi au manager est ABSENT en vue empruntee, par construction (${NUR_ANSICHT}) ; « avant » exige le vrai compte du receveur, « apres » exige en plus une signature, qu une sonde ne trace pas` };
    });

    await rezept(R, "mad-r4", async () => {
      const ungelesen = offen.find((x) => x.transit) || null;
      const lu = { pas_encore_lu: ungelesen ? { personne: ungelesen.nom, phrase: ungelesen.transit } : null,
        sans_modele: ohneVorlage, n_existe_plus: null };
      if (ohneVorlage && (!/Vorlage/i.test(ohneVorlage.text || "") || !ohneVorlage.zurueck)) return { statut: "FAIL", lu, grund: `ma-dokument-ohne-vorlage ne dit pas sa phrase ou ne porte pas ma-dokument-zurueck (« ${ohneVorlage.text} »)` };
      if (ungelesen && !/Wird geladen/i.test(ungelesen.transit)) return { statut: "FAIL", lu, grund: `l etat « pas encore lu » dit « ${ungelesen.transit} »` };
      const manque = [!ungelesen && "« pas encore lu » (le magasin des documents avait deja repondu a l ouverture)",
        !ohneVorlage && "« sans modele » (aucun document du jour sans gabarit : semer, sur une Schicht du jour d une personne « U310 … », un document dont le modele n est pas connu)",
        "« n existe plus » (aucun geste a l ecran n ouvre un identifiant disparu : l identifiant ne vient que d un bouton de la Mappe)"].filter(Boolean);
      return { statut: "BLOCKED", lu, grund: `lectures manquantes : ${manque.join(" ; ")}` };
    });

    R.rest("la sonde s est arretee avant cette recette");
  },
};
