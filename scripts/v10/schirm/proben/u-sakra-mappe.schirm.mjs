// ============================================================
//  01.10.2026 · CLAUSE 310 · U-SONDES, GROUPE 1 — LA SAKRA-MAPPE.
//
//  L ecran : src/components/SakraMappe.jsx, l accueil « Heute » du
//  Mitarbeiter (App.jsx l.17118, onglet `ma-tab-heute` de `ma-tabbar`).
//
//  LE PROFIL. Le master l atteint par la « Mitarbeiter-Ansicht » de sa barre
//  laterale (MaViewSwitch, App.jsx l.3279 ; `viewAs`, App.jsx l.2946), le
//  meme chemin que m1-sakra-mappe.schirm.mjs. C est une vue EMPRUNTEE et en
//  lecture seule (`nurLesen`) : la Mappe y est calculee pour la personne
//  regardee (`sakraMappeFn(data, name, …)`, l.17120), et elle n ecrit rien
//  (SakraMappe.jsx, en-tete : « une lecture n est pas un acte »). Les quatre
//  recettes sont des LECTURES : le champ `profil` de chaque verdict nomme la
//  personne regardee.
//
//  LES ETATS DE PASSAGE. `sakraMappeFn` se charge a la demande (App.jsx
//  l.16811) et le magasin des documents repond apres le montage : la Mappe
//  dit d abord « Der Plan wurde nicht gelesen » (sakra-mappe-ungelesen), puis
//  la section Dokumente « nicht gemessen » (sakra-mappe-dokumente-stumm). La
//  sonde releve ces instants des le clic, toutes les 60 ms : ce sont les
//  seuls moments ou ces deux phrases existent a l ecran.
//
//  Usage (par l integratrice) :
//    JOSAN_V10_SCHIRM_RAPPORT=U-SAKRA-MAPPE.json node scripts/v10/schirm/schirm.mjs \
//      --url https://josan-app-staging.josan-cockpit.workers.dev \
//      --profil C:\Users\wilfr\JosanV10\profil-vt2609-master --filtre u-sakra-mappe
// ============================================================
import { assurerAdministrator, aufDerMaison, menuAbwarten, evaluateGeduldig } from "./_a9-navi.mjs";
import { rezepteVon, rezeptErgebnis } from "./_u-beweis.mjs";

const SCHIRM = "sakra-mappe";
const MASTER = "master (Administrator, profil-vt2609-master)";
const ansichtAls = (n) => `${MASTER} — Ansicht als ${n} (Nur-Ansicht)`;
const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));
const kurz = (e) => String((e && e.message) || e).slice(0, 240);
const ABSCHNITTE = ["kontakte", "hinweise", "eigentum", "einweisung", "checkliste", "nachweis", "dokumente", "material", "chat"];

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

/** Ce que la Mappe montre A CET INSTANT — court, pour suivre les passages. */
function mappeJetzt() {
  const t = (e) => (e ? (e.textContent || "").replace(/\s+/g, " ").trim() : null);
  const q = (a) => document.querySelector(`[data-anker="${a}"]`);
  const gemessen = !!q("sakra-mappe-datum");
  const schichten = document.querySelectorAll('[data-anker="sakra-mappe-schicht"]').length;
  const dokStumm = t(q("sakra-mappe-dokumente-stumm"));
  return { maapp: !!document.querySelector(".maapp"), ungelesen: t(q("sakra-mappe-ungelesen")),
    dokStumm, dokLeer: t(q("sakra-mappe-dokumente-leer")), gemessen, schichten,
    fertig: gemessen && (schichten === 0 || !dokStumm) };
}

/** La Mappe entiere, carte par carte. Une valeur absente se reconnait a son
 *  `em.sm-leer` (le composant `Wert`), jamais a un mot. */
function mappeVoll() {
  const t = (e) => (e ? (e.textContent || "").replace(/\s+/g, " ").trim() : null);
  const q = (a, el = document) => el.querySelector(`[data-anker="${a}"]`);
  const feld = (a, el) => { const e = q(a, el); return e ? { text: t(e), leer: !!e.querySelector(".sm-leer") } : null; };
  const karten = [...document.querySelectorAll('[data-anker="sakra-mappe-schicht"]')].map((s) => {
    const kopf = q("sakra-mappe-schicht-kopf", s);
    const stumm = [...s.querySelectorAll('[data-anker$="-stumm"]')].map((e) => e.getAttribute("data-anker"));
    const fuss = q("sakra-mappe-stumm-zeile", s);
    const ck = q("sakra-mappe-checkliste", s);
    return { schicht: s.getAttribute("data-schicht"),
      baustelle: kopf ? t(kopf.querySelector(".sm-s-titel")) : null, zeit: feld("sakra-mappe-zeit", s),
      treffpunkt: feld("sakra-mappe-treffpunkt", s), funktion: feld("sakra-mappe-funktion", s),
      kunde: feld("sakra-mappe-kunde", s), anr: feld("sakra-mappe-anr", s),
      checkliste: { stumm: !!q("sakra-mappe-checkliste-stumm", s), punkte: s.querySelectorAll('[data-anker="sakra-mappe-checkliste-punkt"]').length,
        chip: ck ? t(ck.querySelector(".sm-chip")) : null,
        // Lot H2 : depuis le 07.10 la Checkliste sans manque DIT sa phrase (« keine Checkliste », « vollständig »).
        satz: t(q("sakra-mappe-checkliste-leer", s)) || t(q("sakra-mappe-checkliste-vollstaendig", s)) || null },
      stumm, fuss: fuss ? [...fuss.querySelectorAll("[data-abschnitt]")].map((e) => e.getAttribute("data-abschnitt")) : [],
      dokumente: { stumm: t(q("sakra-mappe-dokumente-stumm", s)), leer: t(q("sakra-mappe-dokumente-leer", s)),
        liste: [...s.querySelectorAll('[data-anker="sakra-mappe-dokument"]')].map((li) => {
          const b = li.querySelector('[data-anker="sakra-mappe-dokument-oeffnen"]');
          return { id: li.getAttribute("data-dokument"), vorlage: li.getAttribute("data-vorlage"),
            wort: t(li.querySelector("b")), sub: t(li.querySelector(".sm-sub")), ohneVorlage: !!li.querySelector("em.sm-leer"),
            knopf: b ? { text: t(b), prim: b.classList.contains("btn-prim") } : null };
        }) } };
  });
  return { ok: true, gemessen: !!q("sakra-mappe-datum"), datum: t(q("sakra-mappe-datum")), ungelesen: t(q("sakra-mappe-ungelesen")),
    frei: t(q("sakra-mappe-frei")), karten };
}

/** Entre dans la vue empruntee de `nom` et SUIT les etats de passage. */
async function mappeBeobachten(page, o, nom) {
  const bereit = await menuAbwarten(page, o);
  if (!bereit.ok) return { ok: false, grund: bereit.grund };
  const r = await evaluateGeduldig(page, (n) => {
    const grp = document.querySelector(".side-nav .mvs-grp");
    const b = grp ? [...grp.querySelectorAll(".side-grp-items button")].find((x) => (x.textContent || "").replace(/\s+/g, " ").trim() === n) : null;
    if (!b) return { ok: false, grund: `aucune entree « ${n} » dans la Mitarbeiter-Ansicht` };
    b.click();
    return { ok: true };
  }, nom);
  if (!r.ok) return r;
  const gesehen = { ungelesen: null, dokStumm: null, dokLeerPendantStumm: false };
  const t0 = Date.now();
  let fertig = false;
  while (Date.now() - t0 < 15000) {
    let s = null;
    try { s = await evaluateGeduldig(page, mappeJetzt); } catch { s = null; }
    if (s) {
      if (s.ungelesen && !gesehen.ungelesen) gesehen.ungelesen = s.ungelesen;
      if (s.dokStumm && !gesehen.dokStumm) gesehen.dokStumm = s.dokStumm;
      if (s.dokStumm && s.dokLeer) gesehen.dokLeerPendantStumm = true;
      if (s.fertig) { fertig = true; break; }
    }
    await schlaf(60);
  }
  const voll = await evaluateGeduldig(page, mappeVoll);
  return { ok: true, nom, fertig, s: Math.round((Date.now() - t0) / 100) / 10, gesehen, voll };
}

async function zurueckZumMaster(page, o) {
  const r = await evaluateGeduldig(page, () => {
    const btns = [...document.querySelectorAll(".maapp .mahead-r > button.iconbtn")];
    const b = btns[btns.length - 1];
    if (!b) return { ok: false };
    b.click();
    return { ok: true, title: b.getAttribute("title") || "" };
  });
  if (!r.ok) return { ok: false };
  const m = await menuAbwarten(page, o, 40);
  return { ok: m.ok, title: r.title };
}

const istSA = (f) => /\bSA\b/.test(String(f || ""));
const istSakra = (f) => /sakra/i.test(String(f || ""));

export const probe = {
  nom: "u-sakra-mappe",
  braucht: "sitzung",
  origine: "clause 310 · schirme-nach-abbildung.json « sakra-mappe » (sm-r1 a sm-r4), clauses 219 §5 n°16, 228, 232",
  joue: async (page, o) => {
    const R = richter(o);
    const b = await masterBereit(page, o);
    if (!b.ok) { R.rest(`la maison n est pas atteinte : ${b.grund}`); return; }
    const liste = await maListe(page, o);
    o.mesure("u_sm_liste", { ok: liste.ok, nb: (liste.noms || []).length });
    if (!liste.ok) { R.rest(liste.grund); return; }

    // ---- LE BALAYAGE : une personne apres l autre, jusqu a avoir les objets des quatre recettes ----
    const noms = liste.noms;
    const reihe = [...noms.filter((n) => /^U310\b/i.test(n)), ...noms.filter((n) => /^M\d\d /.test(n)), ...noms.filter((n) => !/^U310\b/i.test(n) && !/^M\d\d /.test(n))].slice(0, 30);
    const vus = [];
    const genug = () => {
      const k = vus.flatMap((v) => (v.voll ? v.voll.karten.map((c) => ({ nom: v.nom, ...c })) : []));
      return k.some((c) => c.treffpunkt && c.treffpunkt.leer)
        && vus.some((v) => v.voll && v.voll.frei) && vus.some((v) => v.gesehen.ungelesen)
        && k.some((c) => istSA(c.funktion && c.funktion.text) && c.dokumente.liste.some((d) => d.knopf))
        && k.some((c) => !istSA(c.funktion && c.funktion.text) && !istSakra(c.funktion && c.funktion.text) && c.dokumente.liste.some((d) => d.knopf))
        && vus.some((v) => v.gesehen.dokStumm);
    };
    for (const nom of reihe) {
      let v = null;
      try { v = await mappeBeobachten(page, o, nom); } catch (e) { v = { ok: false, grund: kurz(e) }; }
      if (v && v.ok) vus.push(v);
      const z = await zurueckZumMaster(page, o);
      if (!z.ok) { o.mesure("u_sm_retour_impossible", nom); break; }
      if (genug()) break;
    }
    o.mesure("u_sm_balayage", vus.map((v) => ({ nom: v.nom, s: v.s, fertig: v.fertig, gesehen: v.gesehen,
      frei: !!(v.voll && v.voll.frei), karten: v.voll ? v.voll.karten.length : null })));
    const karten = vus.flatMap((v) => (v.voll ? v.voll.karten.map((c) => ({ nom: v.nom, ...c })) : []));
    if (!vus.length) { R.rest("aucune Mappe n a pu etre lue en vue empruntee"); return; }

    await rezept(R, "sm-r1", async () => {
      const c = karten.find((x) => x.treffpunkt && x.treffpunkt.leer);
      if (!c) return { statut: "BLOCKED", lu: { cartes_lues: karten.length, personnes: vus.length },
        grund: karten.length ? `les ${karten.length} carte(s) du jour lues portent toutes un Treffpunkt : semer une Schicht du jour (personne « U310 … ») dont le Treffpunkt est vide` : "aucune personne essayee n a de Schicht aujourd hui : semer une Schicht du jour pour une personne « U310 … » sans Treffpunkt" };
      const lu = { personne: c.nom, baustelle: c.baustelle, zeit: c.zeit, funktion: c.funktion, kunde: c.kunde, anr: c.anr, treffpunkt: c.treffpunkt };
      if (/^[-–—]+$/.test(c.treffpunkt.text || "")) return { statut: "FAIL", profil: ansichtAls(c.nom), lu, grund: "le Treffpunkt vide s ecrit par un tiret" };
      const manque = ["zeit", "funktion", "kunde", "anr"].filter((k) => !c[k] || c[k].leer);
      if (!c.baustelle || manque.length) return { statut: "BLOCKED", profil: ansichtAls(c.nom), lu, grund: `la carte au Treffpunkt vide ne nomme pas ${[!c.baustelle && "le chantier", ...manque].filter(Boolean).join(", ")} : la Schicht semee doit porter heure, fonction, client et n° A` };
      return { statut: "PASS", profil: ansichtAls(c.nom), lu };
    });

    await rezept(R, "sm-r2", async () => {
      const c = karten.find((x) => x.treffpunkt && x.treffpunkt.leer) || karten[0];
      if (!c) return { statut: "BLOCKED", grund: "aucune carte de Schicht du jour lue" };
      const sections = c.stumm.map((a) => (a.match(/^sakra-mappe-([a-z]+)-stumm$/) || [])[1]).filter((x) => ABSCHNITTE.includes(x));
      const sansPuce = sections.filter((x) => !c.fuss.includes(x));
      const puceSansSection = c.fuss.filter((x) => !sections.includes(x));
      const lu = { personne: c.nom, checkliste: c.checkliste, sections_muettes: sections, puces: c.fuss };
      if (!c.checkliste.stumm && c.checkliste.punkte === 0 && !c.checkliste.satz) return { statut: "FAIL", profil: ansichtAls(c.nom), lu, grund: "la Checkliste se dit mesuree et ne porte aucun point : une liste vide affirmee" };
      if (sansPuce.length) return { statut: "FAIL", profil: ansichtAls(c.nom), lu, grund: `section(s) muette(s) sans puce au pied : ${sansPuce.join(", ")}` };
      if (puceSansSection.length) return { statut: "FAIL", profil: ansichtAls(c.nom), lu, grund: `puce(s) au pied sans section muette : ${puceSansSection.join(", ")}` };
      if (!sections.length) return { statut: "BLOCKED", profil: ansichtAls(c.nom), lu, grund: "aucune section muette sur cette carte : la regle « chaque section muette porte sa puce » n a pas d objet" };
      return { statut: "PASS", profil: ansichtAls(c.nom), lu };
    });

    await rezept(R, "sm-r3", async () => {
      const f = vus.find((v) => v.voll && v.voll.frei);
      const u = vus.find((v) => v.gesehen.ungelesen);
      const lu = { sans_schicht: f ? { personne: f.nom, phrase: f.voll.frei } : null, plan_non_lu: u ? { personne: u.nom, phrase: u.gesehen.ungelesen } : null };
      if (f && u && f.voll.frei === u.gesehen.ungelesen) return { statut: "FAIL", lu, grund: "les deux cas disent la meme phrase" };
      if (!f || !u) return { statut: "BLOCKED", lu, grund: `${!f ? "aucune personne essayee sans Schicht aujourd hui (sakra-mappe-frei jamais rendu)" : ""}${!f && !u ? " ; " : ""}${!u ? "l instant « plan non lu » (sakra-mappe-ungelesen) n a pas ete releve : la Mappe a ete calculee avant la premiere lecture" : ""}` };
      return { statut: "PASS", profil: `${ansichtAls(f.nom)} puis ${u.nom}`, lu };
    });

    await rezept(R, "sm-r4", async () => {
      const sa = karten.find((c) => istSA(c.funktion && c.funktion.text) && c.dokumente.liste.some((d) => d.knopf));
      const autre = karten.find((c) => !istSA(c.funktion && c.funktion.text) && !istSakra(c.funktion && c.funktion.text) && c.dokumente.liste.some((d) => d.knopf));
      const stumm = vus.find((v) => v.gesehen.dokStumm);
      const docSa = sa ? sa.dokumente.liste.find((d) => d.knopf) : null;
      const docAutre = autre ? autre.dokumente.liste.find((d) => d.knopf) : null;
      const lu = { sa: sa ? { personne: sa.nom, funktion: sa.funktion.text, document: docSa } : null,
        autre: autre ? { personne: autre.nom, funktion: autre.funktion.text, document: docAutre } : null,
        magasin_non_lu: stumm ? { personne: stumm.nom, phrase: stumm.gesehen.dokStumm, leer_en_meme_temps: stumm.gesehen.dokLeerPendantStumm } : null };
      const ligneOk = (d) => d && /Version\s+\S+/.test(d.sub || "") && /unterschrieben/.test(d.sub || "");
      if (sa && (!docSa.knopf.prim || !/unterschreiben/i.test(docSa.knopf.text))) return { statut: "FAIL", profil: ansichtAls(sa.nom), lu, grund: `pour la SA, le bouton dit « ${docSa.knopf.text} » (attendu « Öffnen und unterschreiben »)` };
      if (autre && (docAutre.knopf.prim || /unterschreiben/i.test(docAutre.knopf.text))) return { statut: "FAIL", profil: ansichtAls(autre.nom), lu, grund: `pour un compte ni SA ni Sakra, le bouton dit « ${docAutre.knopf.text} » (attendu « Öffnen »)` };
      if (stumm && stumm.gesehen.dokLeerPendantStumm) return { statut: "FAIL", lu, grund: "magasin non lu : sakra-mappe-dokumente-leer s est affiche en meme temps que « nicht gemessen »" };
      if (stumm && !/nicht gemessen/i.test(stumm.gesehen.dokStumm)) return { statut: "FAIL", lu, grund: `magasin non lu : la section dit « ${stumm.gesehen.dokStumm} »` };
      if (sa && !ligneOk(docSa)) return { statut: "FAIL", profil: ansichtAls(sa.nom), lu, grund: `la ligne du document ne porte pas « Version n » et « x/y unterschrieben » (« ${docSa.sub} »)` };
      const manque = [!sa && "une Schicht du jour ou la personne regardee est en « 150 SA » avec un Leistungsnachweis depose",
        !autre && "la meme journee pour une personne ni SA ni Sakra (par ex. « 100 SI »)",
        !stumm && "l instant « magasin non lu » (releve des le clic ; le magasin a repondu avant)"].filter(Boolean);
      if (manque.length) return { statut: "BLOCKED", lu, grund: `objets absents du monde ou de l instant : ${manque.join(" ; ")} — semer un Leistungsnachweis InfraGO sur une Schicht du jour portant une SA et un SI « U310 … »` };
      return { statut: "PASS", profil: `${ansichtAls(sa.nom)} ; ${autre.nom} ; ${stumm.nom}`, lu };
    });

    R.rest("la sonde s est arretee avant cette recette");
  },
};
