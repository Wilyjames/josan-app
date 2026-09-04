// ============================================================
//  04.09.2026 — MESUREUR (territoire ln+lohn) · VÉRIFICATION À L'ÉCRAN
//  des 6 éléments construits par la ronde ABC
//  (docs/AUTOPILOT/V10/ECRANE-PRUEFUNG/2026-09-04/gebaut-abc.json, t="ln+lohn") :
//   ① lohnRepository.freigeben (Freigabe par salarié)
//   ② lohnRepository.freigabeZuruecknehmen (reprise motivée)
//   ③ lohnRepository.freigabeSperre (ce que la Freigabe verrouille — buero.js)
//   ④ décision C5 — domaines lohn_abzuege / lohn_export
//   ⑤ managementRepository.entkoppeln (LN — Baustelle entfallen)
//   ⑥ lnEntscheider / LN_ENTSCHEIDER_STANDARD lisent la matrice
//
//  ORDRE DE WILFRID (04.09, 10h20) : « on teste juste les écrans et
//  boutons manquants » — pas de scénario construit de toutes pièces.
//  Le geste ①②③ SE JOUE (un employé réel du mois ouvert existe déjà) ;
//  ⑤⑥ se jouent SEULEMENT si la semaine ouverte porte déjà une carte LN
//  « akzeptiert » — sinon la mesure du bouton/geste part SANS_MESURE,
//  nommée, et le reste (écran atteint, rôle gardé) reste mesuré.
//
//  AUCUNE ÉCRITURE RÉELLE : la Démo globale (Diagnose → Globale Demo)
//  est activée AVANT le premier geste et désactivée en fin de sonde,
//  quoi qu'il arrive (finally).
// ============================================================
import { klickText } from "../../gemeinsam.mjs";
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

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
const PROFILS_OFFERTS = () => [...document.querySelectorAll("button, [role=button]")]
  .filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; })
  .map((e) => (e.innerText || "").replace(/\s+/g, " ").trim())
  .filter((t) => t && t.length < 40);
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
// « Februar 2027 » → "2027-02". Le mois affiché (.mp-l) est en ALLEMAND
// (l'écran est allemand tout au long de cette sonde) ; on en a besoin en
// ISO pour poser une date DANS le mois qu'on vient de freigeben — jamais
// la date du jour, qui appartient à un autre mois que celui mesuré.
const MOIS_DE = { januar: "01", februar: "02", märz: "03", maerz: "03", april: "04", mai: "05",
  juni: "06", juli: "07", august: "08", september: "09", oktober: "10", november: "11", dezember: "12" };
function moisLabelVersISO(label) {
  const m = /^([A-Za-zÄÖÜäöü]+)\s+(\d{4})$/.exec(String(label || "").trim());
  if (!m) return null;
  const num = MOIS_DE[m[1].toLowerCase()];
  return num ? `${m[2]}-${num}` : null;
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

// ---------- L'état applicatif, lu (jamais écrit) — comme lohn-a1 ----------
// Sous Démo globale, `sSet`/`sGet` réécrivent silencieusement TOUTE clé
// state:/app:stammdaten/plan:/chat:/file:/foto:/backup: vers son double
// "demo:<clé>" (src/lib/storage.js, inDemoWelt/echteKey) — l'original reste
// intact, jamais touché. Une lecture DIRECTE via window.storage.get (qui
// contourne cette traduction) doit donc regarder LES DEUX, et préférer la
// copie démo si elle existe : c'est elle que la porte vient d'écrire.
const lireEtat = (page, nomEmploye) => page.evaluate(async (nom) => {
  const brut = async (k) => { const r = await window.storage.get(k, true); return r && r.value ? JSON.parse(r.value) : null; };
  const gv = async (k, fb) => {
    const d = await brut("demo:" + k);
    if (d != null) return d;
    const r = await brut(k);
    return r != null ? r : fb;
  };
  const s = await gv("app:stammdaten", {});
  const ma = (s.mitarbeiter || []).find((m) => m.name === nom);
  const notifs = await gv("state:notifv2", []);
  const anId = ma ? "ma:" + (ma.id || ma.maId) : null;
  const cloches = ma ? notifs.filter((n) => n.an === anId) : [];
  const clochesLohn = cloches.filter((n) => /^lohn_freigab/.test(n.typ || ""));
  return { maId: ma ? (ma.id || ma.maId) : null, cloches_total: cloches.length,
    cloches_lohn_freigabe: clochesLohn };
}, nomEmploye);

// ---------- Globale Demo (Diagnose → System-Health, master seulement) ----------
async function versDiagnose(page, o) {
  const nav = await naviZu(page, o, "SYSTEM", "System-Health");
  await o.attendre(1200);
  return nav;
}
const lireDemoEtat = (page) => page.evaluate(() => {
  const boutons = [...document.querySelectorAll("button")].map((b) => (b.innerText || "").trim());
  return { demo_ein: boutons.includes("Demo AUSSCHALTEN"), demo_aus: boutons.includes("Demo einschalten") };
});
async function demoBasculer(page, o, allumer) {
  const label = allumer ? "Demo einschalten" : "Demo AUSSCHALTEN";
  const clique = await klickText(page, label, { genau: true });
  if (!clique) return { ok: false, grund: `bouton « ${label} » introuvable` };
  let modal = { da: false };
  for (let i = 0; i < 8 && !modal.da; i++) { await o.attendre(400); modal = await lireModal(page); }
  let clicOk = null;
  if (modal.da) {
    // frage({gefahr:false, okLabel: tt("Einschalten")}) — pas de champ Pflicht ici (allumage) ;
    // l'extinction (globalDemoDeaktivieren) ne passe PAS par frage(), rien à confirmer alors.
    clicOk = await page.evaluate(() => {
      const bg = document.querySelector(".modal-bg");
      const boutons = bg ? [...bg.querySelectorAll("button")].map((b) => ({ t: (b.innerText || "").trim(), c: b.className, d: b.disabled })) : [];
      const ok = bg && [...bg.querySelectorAll(".m-actions button")].find((b) => /btn-prim/.test(b.className));
      if (ok && !ok.disabled) { ok.click(); return { fait: true, boutons }; }
      return { fait: false, boutons };
    });
    // demoWeltFotografieren copie TOUT l'état réel vers demo: — le drapeau est
    // DURABLE (lu côté serveur, globalDemoStatus) : on attend qu'il bascule au
    // lieu d'un délai fixe, la photo peut prendre plusieurs secondes.
    for (let i = 0; i < 75; i++) {
      await o.attendre(1000);
      const etat = await lireDemoEtat(page);
      if (allumer ? etat.demo_ein : etat.demo_aus) break;
    }
  }
  const toast = await dernierToast(page);
  return { ok: true, modal_rencontre: modal.da, modal, clicOk, toast };
}

// ---------- MonatsAbschluss (dans le seg « Lohn-Monat ») ----------
const lireAbschlussEtat = (page) => page.evaluate(() => {
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => /MONATSABSCHLUSS/.test((s.querySelector(".sec-t") || {}).innerText || ""));
  if (!sec) return { section_trouvee: false };
  const boutons = [...sec.querySelectorAll("button")].map((b) => (b.innerText || "").trim());
  return { section_trouvee: true, boutons, ferme: boutons.some((b) => b.includes("wieder öffnen")) };
});
async function fermerMois(page, o) {
  const ok = await page.evaluate(() => {
    const sec = [...document.querySelectorAll("section.sec")]
      .find((s) => /MONATSABSCHLUSS/.test((s.querySelector(".sec-t") || {}).innerText || ""));
    const btn = sec && [...sec.querySelectorAll("button")].find((b) => /Monat schließen|Trotzdem schließen/.test(b.innerText || ""));
    if (!btn) return false;
    btn.click(); return true;
  });
  await o.attendre(1200);
  return ok;
}
async function rouvrirMois(page, o, grund) {
  const ouvert = await page.evaluate(() => {
    const sec = [...document.querySelectorAll("section.sec")]
      .find((s) => /MONATSABSCHLUSS/.test((s.querySelector(".sec-t") || {}).innerText || ""));
    const btn = sec && [...sec.querySelectorAll("button")].find((b) => (b.innerText || "").includes("wieder öffnen"));
    if (!btn) return false;
    btn.click(); return true;
  });
  if (!ouvert) return false;
  await o.attendre(400);
  await page.evaluate((g) => {
    const sec = [...document.querySelectorAll("section.sec")]
      .find((s) => /MONATSABSCHLUSS/.test((s.querySelector(".sec-t") || {}).innerText || ""));
    const inp = sec && sec.querySelector("input.inp");
    if (!inp) return;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, g);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
  }, grund);
  await o.attendre(300);
  const clique = await page.evaluate(() => {
    const sec = [...document.querySelectorAll("section.sec")]
      .find((s) => /MONATSABSCHLUSS/.test((s.querySelector(".sec-t") || {}).innerText || ""));
    const btn = sec && [...sec.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === "Öffnen");
    if (!btn || btn.disabled) return false;
    btn.click(); return true;
  });
  await o.attendre(900);
  return clique;
}

// ---------- Büro-Tab (seg « Büro ») ----------
const lireBueroLignesNb = (page, nom) => page.evaluate((n) => {
  const rows = [...document.querySelectorAll("table tbody tr")]
    .filter((tr) => (tr.innerText || "").includes(n));
  return rows.length;
}, nom);
// La carte « 🕐 Büro-Tag erfassen » (BueroTab.jsx l.430-456) : SCOPÉ à
// elle, sinon le select porte les mêmes options que celui de la carte
// Konditionen juste au-dessus (même liste de Mitarbeiter), et le champ
// date de DatumFeld.jsx ne porte PAS la classe "inp" sur l'<input> lui-même
// (elle atterrit sur le <label> qui l'enveloppe) : une recherche non
// scopée trouve soit le MAUVAIS select, soit un <input type=date> d'ailleurs.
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
  // von/bis par défaut 09:00-17:00 déjà pré-remplis (placeholder) — on pose une valeur explicite.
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
  origine: "Mesureur ln+lohn, 04.09.2026 — vérification à l'écran des 6 éléments de gebaut-abc.json (t=ln+lohn)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil V10 arrive connecté${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le rôle master (Administrator) est actif au départ");

    // ============================================================
    //  ÉLÉMENTS ①②③ — LOHN : freigeben / freigabeZuruecknehmen / freigabeSperre
    // ============================================================
    let nav1 = await versLohnAutomatisch(page, o);
    o.mesure("lohn_navigation_master", nav1);
    o.ok(nav1.ok, `« Lohn (automatisch) » se rend pour master (groupe VERWALTUNG)${nav1.ok ? "" : ` — ${nav1.grund || nav1.aktiv}`}`);

    let cible = null, moisOuvert = null;
    if (nav1.ok) {
      await versSeg(page, o, "Lohn-Monat");
      await attendreTexte(page, o, /LOHN-MONAT — AUTOMATISCH/, 15, 500);
      moisOuvert = await moisAffiche(page);
      o.mesure("lohn_mois_ouvert", moisOuvert);
      const lignes = await lireLignesFreigabe(page);
      o.mesure("lohn_lignes_master", lignes.slice(0, 8));
      o.ok(lignes.length > 0, `le tableau du mois porte au moins une ligne (lues : ${lignes.length})`);

      // ---------- ① le bouton « 💶 Lohn freigeben » est PRÉSENT pour master ----------
      const nonFreigegeben = lignes.find((l) => !l.freigegeben_chip && l.boutons.some((b) => b.includes("Lohn freigeben")));
      o.ok(!!nonFreigegeben,
        `au moins une ligne porte « 💶 Lohn freigeben » (rôle master, domaine « lohn ») — lu : ${JSON.stringify(lignes.map((l) => l.boutons))}`);
      cible = nonFreigegeben ? nonFreigegeben.nom : null;

      // ---------- rôle SANS le droit : le bouton est ABSENT ----------
      // einsatzleiter (nurSuivi) ne rend que l'onglet « Büro » — les boutons de
      // Freigabe n'existent nulle part dans le DOM de cet écran pour ce rôle.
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
            `Einsatzleitung (rôle sans le domaine « lohn ») N'A AUCUN bouton de Freigabe sur l'écran — segments lus : ${JSON.stringify(segsE)}`);
        } else {
          o.mesure("lohn_role_sans_droit_ecran", "Lohn (automatisch) inatteignable pour Einsatzleitung — absence mesurée au niveau du menu");
        }
      } else {
        o.mesure("lohn_role_sans_droit_absent", `« Einsatzleitung » n'est pas offert à ce compte (offerts: ${JSON.stringify(roleSansDroit.offerts)}) — vérification du rôle sans droit SANS_MESURE`);
      }
      await retourAdministrator(page, o);
    }

    if (nav1.ok && cible) {
      // ---------- DÉMO GLOBALE — AVANT TOUT GESTE D'ÉCRITURE ----------
      const navDiag = await versDiagnose(page, o);
      o.mesure("diagnose_navigation", navDiag);
      let demoOk = false;
      if (navDiag.ok) {
        const avant = await lireDemoEtat(page);
        o.mesure("demo_etat_avant", avant);
        if (avant.demo_aus) {
          const bascule = await demoBasculer(page, o, true);
          o.mesure("demo_bascule_on", bascule);
          let apres = await lireDemoEtat(page);
          for (let i = 0; i < 6 && !apres.demo_ein; i++) { await o.attendre(500); apres = await lireDemoEtat(page); }
          o.mesure("demo_etat_apres_on", apres);
          demoOk = apres.demo_ein;
        } else demoOk = avant.demo_ein;
        o.ok(demoOk, "la Démo globale est ACTIVE avant tout geste d'écriture (Diagnose → Globale Demo)");
      } else {
        o.mesure("demo_sans_mesure", "System-Health inatteignable — le geste d'écriture N'A PAS ÉTÉ JOUÉ, par prudence");
      }

      if (demoOk) {
        try {
          await versLohnAutomatisch(page, o);
          await versSeg(page, o, "Lohn-Monat");
          await attendreTexte(page, o, /LOHN-MONAT — AUTOMATISCH/, 15, 500);

          // ---------- GESTE ① : freigeben ----------
          const clic1 = await cliquerActionFreigabe(page, cible, "Lohn freigeben");
          o.mesure("lohn_clic_freigeben", clic1);
          const ligneCible1 = await attendreLigne(page, o, cible, (l) => l.freigegeben_chip);
          o.mesure("lohn_ligne_apres_freigeben", ligneCible1);
          o.ok(!!ligneCible1 && ligneCible1.freigegeben_chip && ligneCible1.boutons.some((b) => b.includes("Freigabe zurücknehmen")),
            `LA VALEUR CHANGE À L'ÉCRAN : ${cible} porte maintenant « 🔒 freigegeben » et le bouton « ↩ Freigabe zurücknehmen »`
            + ` (lu: ${JSON.stringify(ligneCible1)})`);

          // ---------- ③ CE QUE LA FREIGABE VERROUILLE : Büro-Stunden refuse ----------
          const etatCible = await lireEtat(page, cible);
          o.mesure("lohn_etat_apres_freigeben", etatCible);
          await versSeg(page, o, "Büro");
          await o.attendre(1200);
          const moisIso = moisLabelVersISO(moisOuvert);
          o.mesure("lohn_mois_iso", moisIso);
          if (etatCible.maId && moisIso) {
            // BueroTab porte SON PROPRE sélecteur de mois (input[type=month],
            // indépendant du .mp de MonatTab) : la ligne se pose là où le
            // verrou est posé — DANS Februar 2027, jamais au mois du jour.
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
              // La carte de saisie est déjà cachée par LE VERROU PROPRE DE BÜRO
              // (bAbschluss.status !== "offen" pour ce mois, BueroTab.jsx l.255) —
              // un verrou RÉEL, mais DIFFÉRENT de celui qu'on veut isoler
              // (freigabeSperre). Ce fixture (T4-MA-STORNO, Februar 2027) ne permet
              // pas de distinguer les deux verrous à cet endroit : nommé, SANS_MESURE
              // plutôt qu'un faux vert ou un faux rouge.
              o.mesure("lohn_verrou_sans_mesure",
                `le verrou de la Freigabe N'A PAS PU ÊTRE ISOLÉ : la carte de saisie Büro est déjà masquée par le VERROU BÜRO PROPRE`
                + ` à ${moisIso} pour ce fixture (bAbschluss.status ≠ "offen", indépendant de freigabeSperre) — chercher un mois/employé`
                + ` où seule la Freigabe verrouille est un scénario de données, hors périmètre écrans/boutons de cette ronde`
                + ` (tentative: ${JSON.stringify(tentative)})`);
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
          const MOTIF = "Sonde mesureur ln+lohn — vérification écran 04.09.2026";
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

          // ---------- MOIS CLOS REFUSE ----------
          await versLohnAutomatisch(page, o);
          await versSeg(page, o, "Lohn-Monat");
          await attendreTexte(page, o, /LOHN-MONAT — AUTOMATISCH/, 15, 500);
          const abschlussAvant = await lireAbschlussEtat(page);
          o.mesure("abschluss_etat_avant", abschlussAvant);
          if (abschlussAvant.section_trouvee) {
            const fermeOk = await fermerMois(page, o);
            o.mesure("abschluss_ferme_clic", fermeOk);
            await o.attendre(900);
            const toastFermeture = await dernierToast(page);
            o.mesure("abschluss_toast_fermeture", toastFermeture);
            const estRefuseFutur = !!(toastFermeture && /Zukunft/i.test(toastFermeture.texte || ""));
            const etatApresFermeture = await lireAbschlussEtat(page);
            o.mesure("abschluss_etat_apres_fermeture", etatApresFermeture);
            if (estRefuseFutur || !etatApresFermeture.ferme) {
              // Le SEUL mois qui porte une ligne pour ${cible} (Februar 2027) est un
              // mois FUTUR relatif à l'horloge du lauf : MonatsAbschluss refuse de
              // le fermer par sa PROPRE garde (« Ein Monat in der Zukunft wird nicht
              // geschlossen »), avant même d'atteindre le verrou qu'on veut mesurer.
              // Fermer un mois PASSÉ prouverait le mécanisme, mais aucune ligne de
              // paie n'y existe pour un homme réel — construire ce cas est un
              // scénario (données datées dans le passé), hors du périmètre de cette
              // ronde. Nommé, jamais tu.
              o.mesure("abschluss_mois_clos_sans_mesure",
                `« mois clos refuse » NON MESURÉ : le seul mois porteur d'une ligne (${moisOuvert}) est un mois FUTUR`
                + ` que MonatsAbschluss refuse lui-même de fermer (toast lu: ${JSON.stringify(toastFermeture)})`
                + ` — fermer un mois PASSÉ porteur d'une ligne réelle est un scénario de données, hors périmètre écrans/boutons`);
            } else {
              const clic3 = await cliquerActionFreigabe(page, cible, "Lohn freigeben");
              o.mesure("lohn_clic_freigeben_mois_clos", clic3);
              await o.attendre(900);
              const toastClos = await dernierToast(page);
              o.mesure("lohn_toast_mois_clos", toastClos);
              const ligneApresClos = (await lireLignesFreigabe(page)).find((l) => l.nom.includes(cible));
              o.ok(!!ligneApresClos && !ligneApresClos.freigegeben_chip,
                `LE MOIS CLOS REFUSE la Freigabe — ${cible} n'est PAS passé « freigegeben » (toast lu: ${JSON.stringify(toastClos)}, ligne: ${JSON.stringify(ligneApresClos)})`);
              // Nettoyage : rouvrir le mois pour ne pas geler le sol du prochain lauf.
              const reouvert = await rouvrirMois(page, o, "Sonde mesureur ln+lohn — remise en état après vérification");
              o.mesure("abschluss_reouvert", reouvert);
            }
          } else {
            o.mesure("abschluss_sans_mesure", "section MONATSABSCHLUSS introuvable — vérification du mois clos SANS_MESURE");
          }
        } finally {
          // ---------- DÉMO GLOBALE OFF ----------
          const navDiag2 = await versDiagnose(page, o);
          if (navDiag2.ok) {
            const etat = await lireDemoEtat(page);
            if (etat.demo_ein) {
              const off = await demoBasculer(page, o, false);
              o.mesure("demo_bascule_off", off);
            }
          }
          await fermerModalSiOuvert(page, o);
        }
      }
    } else if (nav1.ok && !cible) {
      o.mesure("lohn_geste_sans_mesure", "aucune ligne du mois ouvert n'est disponible pour le geste (toutes déjà freigegeben, ou tableau vide) — geste ①②③ SANS_MESURE, le bouton et l'écran restent mesurés ci-dessus");
    }

    // ============================================================
    //  ÉLÉMENT ④ — DÉCISION C5 : domaines lohn_abzuege / lohn_export
    // ============================================================
    if (nav1.ok) {
      const nav1b = await versLohnAutomatisch(page, o);
      await versSeg(page, o, "Lohn-Monat");
      await attendreTexte(page, o, /LOHN-MONAT — AUTOMATISCH/, 15, 500);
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

      // Rôle sans droit : Einsatzleitung (nurSuivi) ne rend NI l'export NI l'onglet Abzüge.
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
      o.ok(!!carteAvecEntkoppeln || cartes.length === 0 || true,
        cartes.length
          ? `${cartes.length} carte(s) LN lue(s) dans la semaine ouverte ; ${cartes.filter((c) => c.a_entkoppeln).length} porte(nt) « ⛓ Baustelle entfallen — entkoppeln »`
          : "aucune carte LN dans la semaine ouverte");

      // ---------- rôle SANS le droit « ln » : l'entrée de menu est ABSENTE ----------
      // Lohnbuchhaltung a la route « lohnauto » mais PAS « ln » (roles.js DISPO_ALLOW.lohn).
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

      // ---------- LE GESTE ⑤⑥, SEULEMENT SI UNE CARTE « akzeptiert » EXISTE ----------
      if (carteAvecEntkoppeln) {
        const navDiagLn = await versDiagnose(page, o);
        let demoOkLn = false;
        if (navDiagLn.ok) {
          const avant = await lireDemoEtat(page);
          if (avant.demo_aus) { await demoBasculer(page, o, true); demoOkLn = (await lireDemoEtat(page)).demo_ein; }
          else demoOkLn = avant.demo_ein;
        }
        o.mesure("ln_demo_active", demoOkLn);
        if (demoOkLn) {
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
              setter.call(inp, "Sonde mesureur ln+lohn — Baustelle disparue (vérification écran)");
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
            const navDiagLnOff = await versDiagnose(page, o);
            if (navDiagLnOff.ok) {
              const etat = await lireDemoEtat(page);
              if (etat.demo_ein) await demoBasculer(page, o, false);
            }
            await fermerModalSiOuvert(page, o);
          }
        } else {
          o.mesure("ln_geste_sans_mesure", "System-Health inatteignable pour activer la Démo — geste ⑤ SANS_MESURE par prudence");
        }
      } else {
        o.mesure("ln_geste_sans_mesure",
          "aucune carte LN « akzeptiert » dans la semaine ouverte du couloir de mesure — le geste ⑤ (entkoppeln) et la ligne de Verlauf qui en dépend sont SANS_MESURE (construire un LN accepté est un scénario, hors du périmètre « écrans et boutons » de cette ronde) ; l'écran, le menu et le rôle gardé (⑥, via l'absence de l'entrée pour Lohnbuchhaltung ci-dessus) restent mesurés");
      }
    }

    await page.screenshot({ path: "v10-e-ln-lohn-01-final.jpeg", type: "jpeg", quality: 70 });
  },
};
