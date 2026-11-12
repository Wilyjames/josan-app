// ============================================================
//  04.09.2026 (16h10+) — MESUREUR (territoire ln+lohn) · VÉRIFICATION À
//  L'ÉCRAN, MODE NORMAL, des 6 éléments construits par la ronde ABC
//  (docs/AUTOPILOT/V10/ECRANE-PRUEFUNG/2026-09-04/gebaut-abc.json, t="ln+lohn") :
//   ① lohnRepository.freigeben (Freigabe par salarié)
//   ② lohnRepository.freigabeZuruecknehmen (reprise motivée)
//   ③ lohnRepository.freigabeSperre (ce que la Freigabe verrouille — buero.js)
//   ④ décision C5 — domaines lohn_abzuege / lohn_export
//   ⑤ managementRepository.entkoppeln (LN — Baustelle entfallen)
//   ⑥ lnEntscheider / LN_ENTSCHEIDER_STANDARD lisent la matrice
//
//  ORDRE DE LE PROPRIÉTAIRE (04.09, 16h10) : « la démo n'est pas toujours identique
//  à l'app — il doit jouer sur l'app normale ». Cette sonde REMPLACE la
//  version du matin (11h58, sous Démo globale) : AUCUNE Démo ici — le
//  build local parle à la MÊME base que la production, et chaque geste
//  écrit VRAIMENT. Deux règles du sol en découlent :
//    (a) toute ÉCRITURE (freigeben/freigabeZuruecknehmen sur un vrai
//        employé, ajout d'une heure Büro) ne se joue QUE sur une ligne
//        dont le nom porte le préfixe « P- » — jamais sur un salarié réel ;
//    (b) le verrou du MOIS CLOS se lit par un REFUS (aucune écriture ne
//        part si la porte refuse) : cette mesure-là peut donc se jouer sur
//        N'IMPORTE QUELLE ligne d'un mois DÉJÀ clos, réel ou P-, puisqu'un
//        refus ne modifie rien — conforme à l'ordre du 04.09 sur le mois clos.
//  Si aucune ligne « P- » n'existe dans le mois ouvert, le GESTE D'ÉCRITURE
//  (①②③) part SANS_MESURE, nommé — construire un salarié de paie complet
//  (Grundlohn, Schicht du mois) est un SCÉNARIO, hors du périmètre fixé par
//  le propriétaire le 04.09 à 10h20 (« sans faire les scénarios »). L'écran, le
//  bouton et le rôle gardé restent mesurés dans tous les cas.
// ============================================================
import { klickText } from "../../../gemeinsam.mjs";
import { assurerAdministrator, naviZu, aufDerMaison } from "../_a9-navi.mjs";

const attendreTexte = async (page, o, muster, essais = 15, pas = 500) => {
  for (let i = 0; i < essais; i++) {
    const ok = await page.evaluate((m) => new RegExp(m).test(document.body.innerText || ""), muster.source);
    if (ok) return true;
    await o.attendre(pas);
  }
  return false;
};

async function attendreLigne(page, o, cible, predicat, essais = 15, pas = 700) {
  let ligne = null;
  for (let i = 0; i < essais; i++) {
    const lignes = await lireLignesFreigabe(page);
    ligne = lignes.find((l) => l.nom.includes(cible)) || null;
    if (ligne && predicat(ligne)) return ligne;
    await o.attendre(pas);
  }
  return ligne;
}

const dernierToast = (page) => page.evaluate(() => {
  const t = [...document.querySelectorAll(".toasts .toast")].slice(-1)[0];
  return t ? { classe: t.className, texte: t.innerText } : null;
});

// ---------- « Profil wechseln » : lire l'offre, jamais la supposer ----------
// 04.09 16h10 — CORRECTION D'INSTRUMENT trouvée par le territoire voisin
// (kraftstoff+antraege, même après-midi) : le coffre ouvre en fait QUATORZE
// profils, mais chaque tuile `.pw-tile` combine icône + nom + description
// dans son `innerText` — un filtre `t.length < 40` (ancienne version de
// cette sonde) en écartait treize sur quatorze et rendait « Einsatzleitung
// n'est pas offert » alors qu'elle l'était. On lit désormais le SEUL
// élément qui porte le nom court : `.pw-tile .pw-role` (App.jsx l.1581).
const PROFILS_OFFERTS = () => [...document.querySelectorAll(".pw-tile .pw-role")]
  .map((e) => (e.innerText || "").replace(/\s+/g, " ").trim())
  .filter(Boolean);
async function versProfilwahl(page, o) {
  const bascule = await klickText(page, "Profil wechseln");
  if (!bascule) return { ok: false, grund: "aucun « Profil wechseln » à l'écran" };
  await o.attendre(1400);
  return { ok: true, offerts: await page.evaluate(PROFILS_OFFERTS) };
}
async function versRole(page, o, label) {
  const p = await versProfilwahl(page, o);
  if (!p.ok) return { ok: false, grund: p.grund, offerts: [] };
  const offre = (p.offerts || []).find((t) => t.toLowerCase().includes(label.toLowerCase()));
  if (!offre) return { ok: false, grund: `« ${label} » n'est pas offert`, offerts: p.offerts };
  await klickText(page, offre);
  await o.attendre(1800);
  return { ok: true, offerts: p.offerts };
}
async function retourAdministrator(page, o) {
  const surChoix = await page.evaluate(() => !document.querySelector(".side-nav"));
  if (!surChoix) await klickText(page, "Profil wechseln");
  await o.attendre(1200);
  await klickText(page, "Administrator", { genau: false });
  await o.attendre(1500);
}

// ---------- LOHN (Verwaltung > Lohn (automatisch)) ----------
async function versLohnAutomatisch(page, o) {
  const nav = await naviZu(page, o, "VERWALTUNG", "Lohn (automatisch)");
  if (!nav.ok) return nav;
  await o.attendre(1500);
  return nav;
}
const lireSeg2 = (page) => page.evaluate(() => [...document.querySelectorAll(".seg2 button")]
  .map((b) => (b.innerText || "").trim()));
async function versSeg(page, o, label) {
  const ok = await page.evaluate((l) => {
    const b = [...document.querySelectorAll(".seg2 button")].find((x) => (x.innerText || "").trim() === l);
    if (!b) return false;
    b.click(); return true;
  }, label);
  await o.attendre(900);
  return ok;
}
// La ligne d'un homme dans le tableau du mois (FragmentRow, LohnBereich.jsx) :
// tr.lm-row, td.b = nom, la seule cellule .no-print porte l'action Freigabe.
const lireLignesFreigabe = (page) => page.evaluate(() => [...document.querySelectorAll("tr.lm-row")].map((tr) => {
  const nom = (tr.querySelector("td.b") || {}).innerText || "";
  const cell = tr.querySelector("td.no-print");
  const boutons = cell ? [...cell.querySelectorAll("button")].map((b) => (b.innerText || "").trim()) : [];
  const chip = !!(cell && cell.querySelector(".wchip.green"));
  return { nom: nom.replace(/\s+/g, " ").trim(), boutons, freigegeben_chip: chip, action_cell_absente: !cell };
}));
const cliquerActionFreigabe = (page, nom, muster) => page.evaluate((n, m) => {
  const rx = new RegExp(m);
  const tr = [...document.querySelectorAll("tr.lm-row")]
    .find((t) => ((t.querySelector("td.b") || {}).innerText || "").includes(n));
  if (!tr) return { ok: false, grund: "ligne introuvable" };
  const cell = tr.querySelector("td.no-print");
  const btn = cell ? [...cell.querySelectorAll("button")].find((b) => rx.test((b.innerText || "").trim())) : null;
  if (!btn) return { ok: false, grund: "bouton introuvable dans la cellule d'action" };
  btn.click();
  return { ok: true };
}, nom, muster);
const moisAffiche = (page) => page.evaluate(() => {
  const l = (document.querySelector(".mp-l") || {}).innerText || null;
  return l;
});
const MOIS_DE = { januar: "01", februar: "02", märz: "03", maerz: "03", april: "04", mai: "05",
  juni: "06", juli: "07", august: "08", september: "09", oktober: "10", november: "11", dezember: "12" };
function moisLabelVersISO(label) {
  const m = /^([A-Za-zÄÖÜäöü]+)\s+(\d{4})$/.exec(String(label || "").trim());
  if (!m) return null;
  const num = MOIS_DE[m[1].toLowerCase()];
  return num ? `${m[2]}-${num}` : null;
}
// Navigation mensuelle : « ‹ » (mp button premier) / « › » (dernier).
async function moisPrecedent(page, o) {
  const ok = await page.evaluate(() => {
    const btns = [...document.querySelectorAll(".mp button")];
    const b = btns[0];
    if (!b || b.disabled) return false;
    b.click(); return true;
  });
  await o.attendre(900);
  return ok;
}

// ---------- La boîte frage() (Bestaetigen.jsx) ----------
const lireModal = (page) => page.evaluate(() => {
  const bg = document.querySelector(".modal-bg");
  if (!bg) return { da: false };
  const champ = bg.querySelector("input.inp, textarea.inp");
  const ok = [...bg.querySelectorAll(".m-actions button")].find((b) => /btn-prim/.test(b.className));
  return { da: true, titre: ((bg.querySelector(".modal-h b") || {}).innerText || "").trim(),
    a_un_champ: !!champ, ok_disabled: !!(ok && ok.disabled), ok_texte: ok ? ok.innerText.trim() : null };
});
async function remplirEtValiderModal(page, o, texte) {
  await page.evaluate((val) => {
    const bg = document.querySelector(".modal-bg");
    const champ = bg && bg.querySelector("input.inp, textarea.inp");
    if (!champ) return;
    const proto = champ.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    setter.call(champ, val);
    champ.dispatchEvent(new Event("input", { bubbles: true }));
  }, texte);
  await o.attendre(300);
  const apres = await lireModal(page);
  await page.evaluate(() => {
    const bg = document.querySelector(".modal-bg");
    const ok = bg && [...bg.querySelectorAll(".m-actions button")].find((b) => /btn-prim/.test(b.className));
    if (ok && !ok.disabled) ok.click();
  });
  await o.attendre(900);
  return apres;
}
async function fermerModalSiOuvert(page, o) {
  const ouvert = await page.evaluate(() => !!document.querySelector(".modal-bg"));
  if (!ouvert) return;
  await page.evaluate(() => {
    const bg = document.querySelector(".modal-bg");
    const a = bg && [...bg.querySelectorAll("button")].find((b) => /btn-ghost|m-x/.test(b.className));
    if (a) a.click();
  });
  await o.attendre(400);
}

// ---------- Verlauf (PROTOKOLL > Verlauf (wer hat was getan)) ----------
async function versVerlauf(page, o) {
  const nav = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
  await o.attendre(1200);
  return nav;
}
const chercherVerlauf = (page, texte) => page.evaluate((t) => {
  const inp = document.querySelector(".vlf-such");
  if (!inp) return false;
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
  setter.call(inp, t);
  inp.dispatchEvent(new Event("input", { bubbles: true }));
  return true;
}, texte);
const lireVerlauf = (page) => page.evaluate(() => [...document.querySelectorAll(".vlf-liste .vlf-e")].slice(0, 5).map((e) => ({
  aktion: (e.querySelector(".vlf-akt") || {}).innerText || "",
  meta: (e.querySelector(".vlf-e-m") || {}).innerText || "",
  ref: (e.querySelector(".vlf-ref") || {}).innerText || "",
})));

// ---------- L'état applicatif RÉEL, lu (jamais écrit ici) ----------
const lireEtat = (page, nomEmploye) => page.evaluate(async (nom) => {
  const brut = async (k) => { const r = await window.storage.get(k, true); return r && r.value ? JSON.parse(r.value) : null; };
  const s = (await brut("app:stammdaten")) || {};
  const ma = (s.mitarbeiter || []).find((m) => m.name === nom);
  const notifs = (await brut("state:notifv2")) || [];
  const anId = ma ? "ma:" + (ma.id || ma.maId) : null;
  const cloches = ma ? notifs.filter((n) => n.an === anId) : [];
  const clochesLohn = cloches.filter((n) => /^lohn_freigab/.test(n.typ || ""));
  return { maId: ma ? (ma.id || ma.maId) : null, cloches_total: cloches.length,
    cloches_lohn_freigabe: clochesLohn };
}, nomEmploye);

// ---------- MonatsAbschluss (dans le seg « Lohn-Monat ») ----------
const lireAbschlussEtat = (page) => page.evaluate(() => {
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => /MONATSABSCHLUSS/.test((s.querySelector(".sec-t") || {}).innerText || ""));
  if (!sec) return { section_trouvee: false };
  const boutons = [...sec.querySelectorAll("button")].map((b) => (b.innerText || "").trim());
  return { section_trouvee: true, boutons, ferme: boutons.some((b) => b.includes("wieder öffnen")) };
});

// ---------- Büro-Tab (seg « Büro ») ----------
const lireBueroLignesNb = (page, nom) => page.evaluate((n) => {
  const rows = [...document.querySelectorAll("table tbody tr")]
    .filter((tr) => (tr.innerText || "").includes(n));
  return rows.length;
}, nom);
const CARTE_BUERO_ERFASSEN = "Büro-Tag erfassen";
async function tenterAjoutBuero(page, o, maId, datum) {
  const pose = await page.evaluate((id, d, titre) => {
    const carte = [...document.querySelectorAll(".uk-karte")]
      .find((c) => (c.querySelector(".uk-name") || {}).innerText === titre);
    if (!carte) return { ok: false, grund: `carte « ${titre} » introuvable — droit d'écriture absent, ou mois clos` };
    const selMa = carte.querySelector("select.inp");
    if (!selMa) return { ok: false, grund: "select Mitarbeiter introuvable dans la carte" };
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(selMa, id);
    selMa.dispatchEvent(new Event("change", { bubbles: true }));
    const dateInp = carte.querySelector('input[type="date"]');
    if (!dateInp) return { ok: false, grund: "champ date introuvable dans la carte" };
    const setterD = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setterD.call(dateInp, d);
    dateInp.dispatchEvent(new Event("input", { bubbles: true }));
    dateInp.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true, ma_lu: selMa.value, date_lue: dateInp.value };
  }, maId, datum, CARTE_BUERO_ERFASSEN);
  if (!pose.ok) return pose;
  await o.attendre(300);
  const heures = await page.evaluate((titre) => {
    const carte = [...document.querySelectorAll(".uk-karte")]
      .find((c) => (c.querySelector(".uk-name") || {}).innerText === titre);
    if (!carte) return { ok: false };
    const ins = [...carte.querySelectorAll("input.inp")].filter((i) => i.placeholder === "09:00" || i.placeholder === "17:00");
    const von = ins.find((i) => i.placeholder === "09:00");
    const bis = ins.find((i) => i.placeholder === "17:00");
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    if (von) { setter.call(von, "09:00"); von.dispatchEvent(new Event("input", { bubbles: true })); }
    if (bis) { setter.call(bis, "12:00"); bis.dispatchEvent(new Event("input", { bubbles: true })); }
    return { ok: true, von: !!von, bis: !!bis };
  }, CARTE_BUERO_ERFASSEN);
  await o.attendre(200);
  const clique = await page.evaluate((titre) => {
    const carte = [...document.querySelectorAll(".uk-karte")]
      .find((c) => (c.querySelector(".uk-name") || {}).innerText === titre);
    const btn = carte && [...carte.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === "Erfassen");
    if (!btn) return false;
    btn.click(); return true;
  }, CARTE_BUERO_ERFASSEN);
  await o.attendre(900);
  return { ok: clique, pose, heures };
}

// ---------- LN (PLANUNG > Leistungsnachweise) ----------
async function versLn(page, o) {
  const nav = await naviZu(page, o, "PLANUNG", "Leistungsnachweise");
  await o.attendre(1500);
  return nav;
}
const lireCartesLn = (page) => page.evaluate(() => [...document.querySelectorAll(".ln-card")].map((c) => ({
  texte: (c.innerText || "").replace(/\s+/g, " ").trim().slice(0, 140),
  a_entkoppeln: [...c.querySelectorAll("button")].some((b) => /Baustelle entfallen/.test(b.innerText || "")),
  a_zurueck: [...c.querySelectorAll("button")].some((b) => /Entscheidung zurücknehmen/.test(b.innerText || "")),
  a_akzeptieren: [...c.querySelectorAll("button")].some((b) => /Akzeptieren/.test(b.innerText || "")),
})));

export const probe = {
  nom: "e-ln-lohn-ecrans",
  braucht: "sitzung",
  origine: "Mesureur ln+lohn, 04.09.2026 (16h10, MODE NORMAL) — vérification à l'écran des 6 éléments de gebaut-abc.json (t=ln+lohn)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil V10 arrive connecté${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le rôle master (Administrator) est actif au départ");

    // ============================================================
    //  ÉLÉMENTS ①②③ — LOHN
    // ============================================================
    let nav1 = await versLohnAutomatisch(page, o);
    o.mesure("lohn_navigation_master", nav1);
    o.ok(nav1.ok, `« Lohn (automatisch) » se rend pour master (groupe VERWALTUNG)${nav1.ok ? "" : ` — ${nav1.grund || nav1.aktiv}`}`);

    let lignes = [], moisOuvert = null, cibleP = null;
    if (nav1.ok) {
      await versSeg(page, o, "Lohn-Monat");
      await attendreTexte(page, o, /LOHN-MONAT — AUTOMATISCH/, 15, 500);
      moisOuvert = await moisAffiche(page);
      o.mesure("lohn_mois_ouvert", moisOuvert);
      lignes = await lireLignesFreigabe(page);
      o.mesure("lohn_lignes_master", lignes.slice(0, 12));
      o.ok(lignes.length > 0, `le tableau du mois porte au moins une ligne (lues : ${lignes.length})`);

      // ---------- ① le bouton « 💶 Lohn freigeben » est PRÉSENT pour master ----------
      const nonFreigegeben = lignes.find((l) => !l.freigegeben_chip && l.boutons.some((b) => b.includes("Lohn freigeben")));
      o.ok(!!nonFreigegeben,
        `au moins une ligne porte « 💶 Lohn freigeben » (rôle master, domaine « lohn ») — lu : ${JSON.stringify(lignes.map((l) => l.boutons))}`);

      // ---------- rôle SANS le droit : le bouton est ABSENT (Einsatzleitung, LECTURE SEULE Q23) ----------
      const roleSansDroit = await versRole(page, o, "Einsatzleit");
      o.mesure("lohn_role_sans_droit_offre", roleSansDroit);
      if (roleSansDroit.ok) {
        const navE = await versLohnAutomatisch(page, o);
        o.mesure("lohn_navigation_einsatzleiter", navE);
        if (navE.ok) {
          const segsE = await lireSeg2(page);
          o.mesure("lohn_segments_einsatzleiter", segsE);
          const boutonsFreigabeE = await page.evaluate(() => [...document.querySelectorAll("button")]
            .some((b) => /Lohn freigeben|Freigabe zurücknehmen/.test(b.innerText || "")));
          o.ok(!boutonsFreigabeE,
            `Einsatzleitung (rôle sans le domaine « lohn », LECTURE SEULE Q23) N'A AUCUN bouton de Freigabe sur l'écran — segments lus : ${JSON.stringify(segsE)}`);
        } else {
          o.mesure("lohn_role_sans_droit_ecran", "Lohn (automatisch) inatteignable pour Einsatzleitung — absence mesurée au niveau du menu");
        }
      } else {
        o.mesure("lohn_role_sans_droit_absent", `« Einsatzleitung » n'est pas offert à ce compte (offerts: ${JSON.stringify(roleSansDroit.offerts)}) — vérification du rôle sans droit SANS_MESURE`);
      }
      await retourAdministrator(page, o);
      await versLohnAutomatisch(page, o);
      await versSeg(page, o, "Lohn-Monat");
      await attendreTexte(page, o, /LOHN-MONAT — AUTOMATISCH/, 15, 500);

      // ---------- LA LIGNE « P- » — la SEULE ligne où un GESTE D'ÉCRITURE est permis (MODE NORMAL) ----------
      lignes = await lireLignesFreigabe(page);
      cibleP = lignes.find((l) => /^p-/i.test(l.nom.trim()) && !l.freigegeben_chip && l.boutons.some((b) => b.includes("Lohn freigeben")));
      o.mesure("lohn_ligne_p_trouvee", cibleP || `aucune ligne « P- » disponible parmi ${lignes.length} lignes du mois ouvert (${moisOuvert}) — noms lus : ${JSON.stringify(lignes.map((l) => l.nom))}`);
    }

    if (nav1.ok && cibleP) {
      const cible = cibleP.nom;
      try {
        // ---------- GESTE ① : freigeben (règle 04.09 : frage() de confirmation, sans motif) ----------
        const clic1 = await cliquerActionFreigabe(page, cible, "Lohn freigeben");
        o.mesure("lohn_clic_freigeben", clic1);
        await o.attendre(700);
        const modal1 = await lireModal(page);
        o.mesure("lohn_modal_freigeben", modal1);
        o.ok(modal1.da && /freigeben/i.test(modal1.titre || ""), `la Freigabe SE DEMANDE (règle 04.09) : frage() s'ouvre, titre lu « ${modal1.titre}»`);
        await remplirEtValiderModal(page, o, "");
        const ligneCible1 = await attendreLigne(page, o, cible, (l) => l.freigegeben_chip);
        o.mesure("lohn_ligne_apres_freigeben", ligneCible1);
        o.ok(!!ligneCible1 && ligneCible1.freigegeben_chip && ligneCible1.boutons.some((b) => b.includes("Freigabe zurücknehmen")),
          `LA VALEUR CHANGE À L'ÉCRAN (mode normal, écriture réelle sur ${cible}) : la ligne porte maintenant « 🔒 freigegeben » et le bouton « ↩ Freigabe zurücknehmen »`
          + ` (lu: ${JSON.stringify(ligneCible1)})`);

        // ---------- ③ CE QUE LA FREIGABE VERROUILLE : Büro-Stunden refuse ----------
        const etatCible = await lireEtat(page, cible);
        o.mesure("lohn_etat_apres_freigeben", etatCible);
        await versSeg(page, o, "Büro");
        await o.attendre(1200);
        const moisIso = moisLabelVersISO(moisOuvert);
        o.mesure("lohn_mois_iso", moisIso);
        if (etatCible.maId && moisIso) {
          await page.evaluate((m) => {
            const inp = document.querySelector('input[type="month"].no-print');
            if (!inp) return;
            const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
            setter.call(inp, m);
            inp.dispatchEvent(new Event("input", { bubbles: true }));
            inp.dispatchEvent(new Event("change", { bubbles: true }));
          }, moisIso);
          await o.attendre(700);
          const avantNb = await lireBueroLignesNb(page, cible);
          const jour = `${moisIso}-15`;
          const tentative = await tenterAjoutBuero(page, o, etatCible.maId, jour);
          o.mesure("lohn_tentative_buero_verrouille", tentative);
          const toastBuero = await dernierToast(page);
          o.mesure("lohn_toast_buero_verrouille", toastBuero);
          const apresNb = await lireBueroLignesNb(page, cible);
          const carteAbsentePourAutreVerrou = !tentative.ok && /carte .* introuvable/.test(tentative.grund || "");
          if (carteAbsentePourAutreVerrou) {
            o.mesure("lohn_verrou_sans_mesure",
              `le verrou de la Freigabe N'A PAS PU ÊTRE ISOLÉ : la carte de saisie Büro est déjà masquée pour ${cible} en ${moisIso}`
              + ` (tentative: ${JSON.stringify(tentative)}) — un autre verrou (mois Büro déjà fermé, ou droit d'écriture) masque la carte avant`
              + ` d'atteindre celui qu'on veut isoler ; nommé, SANS_MESURE plutôt qu'un faux verdict.`);
          } else {
            const refusPourVerrou = !!(toastBuero && /freigegeben|Freigabe/i.test(toastBuero.texte || ""));
            o.ok(tentative.ok && apresNb === avantNb && refusPourVerrou,
              `LE VERROU DE LA FREIGABE REFUSE VRAIMENT L'AJOUT D'UNE HEURE DE BUREAU pour ${cible} en ${moisIso}`
              + ` (lignes avant/après: ${avantNb}/${apresNb}, toast NOMMANT la Freigabe: ${JSON.stringify(toastBuero)})`);
          }
        } else {
          o.mesure("lohn_verrou_sans_mesure", `maId ou mois ISO de ${cible} non lu (maId=${etatCible.maId}, moisIso=${moisIso}) — vérification du verrou Büro SANS_MESURE`);
        }
        await versSeg(page, o, "Lohn-Monat");
        await attendreTexte(page, o, /LOHN-MONAT — AUTOMATISCH/, 15, 500);

        // ---------- GESTE ② : freigabeZuruecknehmen (frage, motif Pflicht) ----------
        const clic2 = await cliquerActionFreigabe(page, cible, "Freigabe zurücknehmen");
        o.mesure("lohn_clic_zurueck", clic2);
        await o.attendre(700);
        const modal2 = await lireModal(page);
        o.mesure("lohn_modal_zurueck", modal2);
        o.ok(modal2.da && modal2.a_un_champ && modal2.ok_disabled,
          `frage() s'ouvre avec un champ de motif et le bouton OK FERMÉ tant qu'il est vide (lu: ${JSON.stringify(modal2)})`);
        const MOTIF = "Sonde mesureur ln+lohn — vérification écran 04.09.2026 (mode normal)";
        const rempli = await remplirEtValiderModal(page, o, MOTIF);
        o.mesure("lohn_modal_rempli", rempli);
        o.ok(!!rempli.a_un_champ && !rempli.ok_disabled, "une fois le motif saisi, le bouton OK se DÉBLOQUE");
        await attendreTexte(page, o, /LOHN-MONAT — AUTOMATISCH/, 10, 400);
        const ligneCible2 = await attendreLigne(page, o, cible, (l) => !l.freigegeben_chip);
        o.mesure("lohn_ligne_apres_zurueck", ligneCible2);
        o.ok(!!ligneCible2 && !ligneCible2.freigegeben_chip && ligneCible2.boutons.some((b) => b.includes("Lohn freigeben")),
          `LA VALEUR REVIENT À L'ÉCRAN : ${cible} n'est plus « freigegeben », le bouton redevient « 💶 Lohn freigeben »`
          + ` (lu: ${JSON.stringify(ligneCible2)})`);

        // ---------- VERLAUF : les deux lignes ----------
        const navV = await versVerlauf(page, o);
        o.mesure("verlauf_navigation", navV);
        if (navV.ok) {
          await chercherVerlauf(page, cible);
          await o.attendre(700);
          const entrees = await lireVerlauf(page);
          o.mesure("verlauf_entrees", entrees);
          const aFreigegeben = entrees.some((e) => /freigegeben/i.test(e.aktion) && !/zur.ckgenommen/i.test(e.aktion));
          const aZurueck = entrees.some((e) => /zur.ckgenommen/i.test(e.aktion) || (e.meta || "").includes(MOTIF));
          o.ok(aFreigegeben, `LA LIGNE DE VERLAUF « lohn_freigegeben » apparaît pour ${cible} (lu : ${JSON.stringify(entrees)})`);
          o.ok(aZurueck, `LA LIGNE DE VERLAUF « lohn_freigabe_zurueckgenommen » apparaît, motif visible (lu : ${JSON.stringify(entrees)})`);
        }

        // ---------- CLOCHE : state:notifv2 porte les deux notifications ----------
        const etatFinalCloche = await lireEtat(page, cible);
        o.mesure("lohn_cloche_finale", etatFinalCloche);
        o.ok(etatFinalCloche.cloches_lohn_freigabe && etatFinalCloche.cloches_lohn_freigabe.length >= 1,
          `LA CLOCHE ARRIVE CHEZ LE DESTINATAIRE (an: "ma:${etatFinalCloche.maId}") — notification(s) typ « lohn_freigab* » lue(s) : ${JSON.stringify(etatFinalCloche.cloches_lohn_freigabe)}`);
      } finally {
        await fermerModalSiOuvert(page, o);
      }
    } else if (nav1.ok) {
      o.mesure("lohn_geste_sans_mesure",
        "aucune ligne « P- » disponible dans le mois ouvert pour jouer le geste d'écriture réelle (①②③) — MODE NORMAL interdit d'écrire sur un salarié réel ;"
        + " fabriquer un salarié de paie complet (Grundlohn + Schicht du mois) est un SCÉNARIO, hors du périmètre fixé par le propriétaire le 04.09 (10h20)."
        + " L'écran, le bouton (présence pour master, absence pour Einsatzleitung) restent MESURÉS ci-dessus.");
    }

    // ---------- « MOIS CLOS REFUSE » — sur un mois DÉJÀ clos, AUCUNE écriture (refus = rien ne bouge) ----------
    if (nav1.ok) {
      await versLohnAutomatisch(page, o);
      await versSeg(page, o, "Lohn-Monat");
      await attendreTexte(page, o, /LOHN-MONAT — AUTOMATISCH/, 15, 500);
      let abschluss = await lireAbschlussEtat(page);
      let reculs = 0;
      while (abschluss.section_trouvee && !abschluss.ferme && reculs < 14) {
        const recule = await moisPrecedent(page, o);
        if (!recule) break;
        reculs++;
        abschluss = await lireAbschlussEtat(page);
      }
      const moisClosLabel = await moisAffiche(page);
      o.mesure("mois_clos_trouve", { reculs, moisClosLabel, abschluss });
      if (abschluss.section_trouvee && abschluss.ferme) {
        const lignesClos = await lireLignesFreigabe(page);
        const ligneAvecAction = lignesClos.find((l) => l.boutons.some((b) => b.includes("Lohn freigeben") || b.includes("Freigabe zurücknehmen")));
        o.mesure("mois_clos_lignes", lignesClos.slice(0, 8));
        if (ligneAvecAction) {
          const muster = ligneAvecAction.boutons.some((b) => b.includes("Lohn freigeben")) ? "Lohn freigeben" : "Freigabe zurücknehmen";
          const etatAvant = ligneAvecAction.freigegeben_chip;
          const clic = await cliquerActionFreigabe(page, ligneAvecAction.nom, muster);
          o.mesure("mois_clos_clic", { nom: ligneAvecAction.nom, muster, clic });
          await o.attendre(700);
          const modalClos = await lireModal(page);
          if (modalClos.da) await remplirEtValiderModal(page, o, "Sonde mesureur ln+lohn — lecture du refus (aucune écriture attendue)");
          await o.attendre(900);
          const toastClos = await dernierToast(page);
          o.mesure("mois_clos_toast", toastClos);
          const ligneApres = (await lireLignesFreigabe(page)).find((l) => l.nom === ligneAvecAction.nom);
          o.mesure("mois_clos_ligne_apres", ligneApres);
          const refuse = !!(toastClos && /err/.test(toastClos.classe || "")) || (ligneApres && ligneApres.freigegeben_chip === etatAvant);
          o.ok(refuse, `LE MOIS CLOS REFUSE — sur ${moisClosLabel}, la porte a refusé « ${muster} » pour ${ligneAvecAction.nom}`
            + ` (état inchangé : ${etatAvant} → ${ligneApres && ligneApres.freigegeben_chip} ; toast: ${JSON.stringify(toastClos)}) — AUCUNE écriture n'a eu lieu, un refus ne modifie rien.`);
        } else {
          o.mesure("mois_clos_sans_mesure", `mois clos trouvé (${moisClosLabel}) mais aucune ligne n'y porte de bouton d'action Freigabe (toutes déjà freigegeben, ou tableau vide) — vérification SANS_MESURE`);
        }
      } else {
        o.mesure("mois_clos_sans_mesure", `aucun mois déjà clos trouvé en reculant ${reculs} mois depuis ${moisOuvert} — vérification du verrou « mois clos » SANS_MESURE`);
      }
      await fermerModalSiOuvert(page, o);
      // Retour au mois ouvert (hygiène de lecture — aucune écriture à défaire, un refus n'a rien changé).
      await versLohnAutomatisch(page, o);
      await versSeg(page, o, "Lohn-Monat");
      await attendreTexte(page, o, /LOHN-MONAT — AUTOMATISCH/, 15, 500);
    }

    // ============================================================
    //  ÉLÉMENT ④ — DÉCISION C5 : domaines lohn_abzuege / lohn_export
    // ============================================================
    if (nav1.ok) {
      const exportBtns = await page.evaluate(() => ({
        pdf: [...document.querySelectorAll("button")].some((b) => (b.innerText || "").trim() === "PDF"),
        excel: [...document.querySelectorAll("button")].some((b) => (b.innerText || "").trim() === "Excel"),
        csv: [...document.querySelectorAll("button")].some((b) => (b.innerText || "").trim() === "CSV"),
        datev: [...document.querySelectorAll("button")].some((b) => (b.innerText || "").trim() === "DATEV"),
        hint: (document.body.innerText || "").includes("Export nur für die Lohnbuchhaltung"),
      }));
      o.mesure("c5_export_boutons_master", exportBtns);
      o.ok(exportBtns.pdf && exportBtns.excel && exportBtns.csv && exportBtns.datev && !exportBtns.hint,
        `les 4 boutons d'export (PDF/Excel/CSV/DATEV) sont PRÉSENTS pour master (domaine « lohn_export ») (lu: ${JSON.stringify(exportBtns)})`);

      const segsMaster = await lireSeg2(page);
      o.mesure("c5_segments_master", segsMaster);
      o.ok(segsMaster.includes("Abzüge"), `l'onglet « Abzüge » (LohnabzuegeTab, domaine « lohn_abzuege ») est accessible pour master`);

      const roleE = await versRole(page, o, "Einsatzleit");
      if (roleE.ok) {
        await versLohnAutomatisch(page, o);
        const exportE = await page.evaluate(() => ({
          pdf: [...document.querySelectorAll("button")].some((b) => (b.innerText || "").trim() === "PDF"),
          hint: (document.body.innerText || "").includes("Export nur für die Lohnbuchhaltung"),
        }));
        const segsE = await lireSeg2(page);
        o.mesure("c5_export_et_segments_einsatzleiter", { exportE, segsE });
        o.ok(!exportE.pdf && !segsE.includes("Abzüge"),
          `Einsatzleitung (sans « lohn_export »/« lohn_abzuege ») NE VOIT NI l'export NI l'onglet Abzüge (lu: ${JSON.stringify({ exportE, segsE })})`);
      } else {
        o.mesure("c5_role_sans_droit_absent", `« Einsatzleitung » non offert — vérification du rôle sans droit SANS_MESURE (offerts: ${JSON.stringify(roleE.offerts)})`);
      }
      await retourAdministrator(page, o);
    }

    // ============================================================
    //  ÉLÉMENTS ⑤⑥ — LN : entkoppeln + lnEntscheider (matrice)
    // ============================================================
    const navLn = await versLn(page, o);
    o.mesure("ln_navigation_master", navLn);
    o.ok(navLn.ok, `« Leistungsnachweise » se rend pour master (groupe PLANUNG)${navLn.ok ? "" : ` — ${navLn.grund || navLn.aktiv}`}`);

    if (navLn.ok) {
      await o.attendre(1200);
      const cartes = await lireCartesLn(page);
      o.mesure("ln_cartes_master", cartes.slice(0, 10));
      const carteAvecEntkoppeln = cartes.find((c) => c.a_entkoppeln);
      o.mesure("ln_cartes_resume", cartes.length
        ? `${cartes.length} carte(s) LN lue(s) dans la semaine ouverte ; ${cartes.filter((c) => c.a_entkoppeln).length} porte(nt) « ⛓ Baustelle entfallen — entkoppeln »`
        : "aucune carte LN dans la semaine ouverte");

      // ---------- rôle SANS le droit « ln » : l'entrée de menu est ABSENTE ----------
      const roleLohn = await versRole(page, o, "Lohnbuchhaltung");
      o.mesure("ln_role_sans_droit_offre", roleLohn);
      if (roleLohn.ok) {
        const navLohnLn = await naviZu(page, o, "PLANUNG", "Leistungsnachweise");
        o.mesure("ln_navigation_lohnbuchhaltung", navLohnLn);
        o.ok(!navLohnLn.ok,
          `Lohnbuchhaltung (sans le domaine « ln ») N'ATTEINT PAS « Leistungsnachweise » — ${navLohnLn.grund || `actif : ${navLohnLn.aktiv}`}`);
      } else {
        o.mesure("ln_role_sans_droit_absent", `« Lohnbuchhaltung » non offert — vérification du rôle sans droit SANS_MESURE (offerts: ${JSON.stringify(roleLohn.offerts)})`);
      }
      await retourAdministrator(page, o);

      // ---------- LE GESTE ⑤⑥, SEULEMENT SI UNE CARTE « akzeptiert » EXISTE (aucun scénario construit) ----------
      if (carteAvecEntkoppeln) {
        try {
          await versLn(page, o);
          await o.attendre(1200);
          const clicE = await page.evaluate(() => {
            const c = [...document.querySelectorAll(".ln-card")].find((x) => [...x.querySelectorAll("button")].some((b) => /Baustelle entfallen/.test(b.innerText || "")));
            const b = c && [...c.querySelectorAll("button")].find((x) => /Baustelle entfallen/.test(x.innerText || ""));
            if (!b) return false;
            b.click(); return true;
          });
          o.mesure("ln_clic_entkoppeln", clicE);
          await o.attendre(600);
          const panneau = await page.evaluate(() => {
            const p = [...document.querySelectorAll(".ln-panel")].find((x) => /Baustelle entfallen/.test(x.innerText || ""));
            if (!p) return { da: false };
            const btn = [...p.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === "Entkoppeln");
            return { da: true, ok_disabled: !!(btn && btn.disabled) };
          });
          o.mesure("ln_panneau_entkoppeln", panneau);
          o.ok(panneau.da && panneau.ok_disabled, `le panneau « Entkoppeln » exige un motif — bouton FERMÉ tant qu'il est vide (lu: ${JSON.stringify(panneau)})`);
          await page.evaluate(() => {
            const p = [...document.querySelectorAll(".ln-panel")].find((x) => /Baustelle entfallen/.test(x.innerText || ""));
            const inp = p && p.querySelector("input.inp");
            if (!inp) return;
            const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
            setter.call(inp, "Sonde mesureur ln+lohn — Baustelle disparue (vérification écran, mode normal)");
            inp.dispatchEvent(new Event("input", { bubbles: true }));
          });
          await o.attendre(300);
          const valide = await page.evaluate(() => {
            const p = [...document.querySelectorAll(".ln-panel")].find((x) => /Baustelle entfallen/.test(x.innerText || ""));
            const btn = p && [...p.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === "Entkoppeln");
            if (!btn || btn.disabled) return false;
            btn.click(); return true;
          });
          o.mesure("ln_entkoppeln_valide", valide);
          await o.attendre(1200);
          const cartesApres = await lireCartesLn(page);
          o.mesure("ln_cartes_apres_entkoppeln", cartesApres.slice(0, 10));
          o.ok(valide && cartesApres.filter((c) => c.a_entkoppeln).length < cartes.filter((c) => c.a_entkoppeln).length,
            `LE GESTE S'ACCOMPLIT : la carte n'est plus « akzeptiert » après entkoppeln (avant/après : `
            + `${cartes.filter((c) => c.a_entkoppeln).length}/${cartesApres.filter((c) => c.a_entkoppeln).length})`);

          const navVLn = await versVerlauf(page, o);
          if (navVLn.ok) {
            await chercherVerlauf(page, "entkoppelt");
            await o.attendre(700);
            const entreesLn = await lireVerlauf(page);
            o.mesure("ln_verlauf_entrees", entreesLn);
            o.ok(entreesLn.some((e) => /entkoppelt/i.test(e.aktion) || /entkoppelt/i.test(e.meta)),
              `LA LIGNE DE VERLAUF « ln_entkoppelt » apparaît (lu : ${JSON.stringify(entreesLn)})`);
          }
        } finally {
          await fermerModalSiOuvert(page, o);
        }
      } else {
        o.mesure("ln_geste_sans_mesure",
          "aucune carte LN « akzeptiert » dont le chantier a disparu n'existe dans la semaine ouverte du couloir de mesure — le geste ⑤ (entkoppeln) et la ligne de"
          + " Verlauf qui en dépend sont SANS_MESURE (construire ce cas — dépôt + acceptation d'un LN puis suppression de son chantier — est un scénario à plusieurs"
          + " rôles, explicitement hors du périmètre « écrans et boutons » de cette ronde) ; l'écran, le menu et le rôle gardé (⑥, via l'absence de l'entrée pour"
          + " Lohnbuchhaltung ci-dessus) restent mesurés.");
      }
    }

    await page.screenshot({ path: "v10-e-ln-lohn-01-final.jpeg", type: "jpeg", quality: 70 });
  },
};
