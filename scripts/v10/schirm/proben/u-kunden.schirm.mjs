// ============================================================
//  01.10.2026 ; CLAUSE 310 · U-SONDES, GROUPE 3 · L ONGLET « KUNDEN » DES
//  STAMMDATEN.
//
//  Sept recettes (schirme-nach-abbildung.json, ecran « kunden »), un verdict
//  chacune par `rezeptErgebnis`. Porte : VERWALTUNG > Stammdaten (vue
//  `stamm`), section stammdaten.kunden ; l ecran est un morceau charge a la
//  demande (`faul`, App.jsx) : il est attendu par son ancre kunden.schirm.
//
//  CE QUI SE CLIQUE SANS ECRIRE : ouvrir une fiche (kunden.waehlen,
//  kunden.ungeregelt-oeffnen) est un etat d ecran (setOffenerName).
//
//  CE QUI ECRIT ET NE SE JOUE PAS : r6 « neuer Kunde » range une fiche dans
//  `sd.kundenStammdaten` ; ni l ecran ni lib/kunden.js n ont de porte de
//  retrait d une fiche (kundeSetzen, kundeAnlegenPruefen, rollenCodeSetzen
//  seulement) : un « U310 Musterkunde » cree resterait. BLOCKED, semis nomme.
//
//  « SANS DROIT » (r3) se joue sous le role Verwaltung du MEME compte (🪪 :
//  elle voit les Stammdaten mais n a pas `darfRegelnAendern`, roles.js
//  DARF_RECHTE_AENDERN), choisi par son pictogramme. Retour a
//  l Administrator avant la fin.
//
//  Le mot « zu ergänzen » ne s ecrit pas ici : il se LIT a l ecran, sur
//  l option vide du choix du LNW-Typ (kunden.typ), dans la langue du poste.
// ============================================================
import { evaluateGeduldig } from "./_a9-navi.mjs";
import { wahlOptionen } from "./_josan-wahl.mjs";
import {
  urteiler, maisonAdmin, zuView, klick, warte, breite, rolleWaehlen, IKON,
} from "./u-akte.schirm.mjs";

const PROFIL_VW = "master · Verwaltung";
const TUER = "VERWALTUNG > Stammdaten (vue stamm) > section stammdaten.kunden";

/** Les Stammdaten ouvertes, et l ecran Kunden rendu. */
export async function stammOeffnen(page, o, anker = "kunden.schirm") {
  const nav = await zuView(page, o, "stamm");
  if (!nav.ok) return { ok: false, grund: `Stammdaten non atteintes : ${nav.grund}` };
  const w = await warte(page, (a) => ({ ok: !!document.querySelector(`[data-anker="${a}"]`),
    squelette: !!document.querySelector(".skel-lade") }), anker, { sekunden: 40 });
  if (!w.ok) return { ok: false, grund: `${anker} n apparait pas en 40 s${w.squelette ? " (squelette de chargement encore la)" : ""}` };
  return { ok: true, s: w.s };
}

const listeLesen = (page) => evaluateGeduldig(page, () => {
  const T = (e) => (e ? (e.textContent || "").replace(/\s+/g, " ").trim() : "");
  const q = (a) => document.querySelector(`[data-anker="${a}"]`);
  const ung = q("kunden.ungeregelt");
  return {
    ungeregelt: ung ? { titre: T(ung.querySelector("b")), noms: [...ung.querySelectorAll('[data-anker="kunden.ungeregelt-oeffnen"]')].map(T) } : null,
    zeilen: [...document.querySelectorAll('[data-anker="kunden.waehlen"]')].map((b) => {
      const chip = b.querySelector(".wchip");
      return { name: T(b.querySelector(".kst-name")), aktiv: b.classList.contains("kst-aktiv"),
        chip: chip ? ["green", "slate", "amber"].find((c) => chip.classList.contains(c)) || null : null,
        abgeleitet: chip ? /·\s*$/.test(T(chip)) : false };
    }),
    fiche: q("kunden.fiche") ? T(q("kunden.fiche").querySelector("h4")) : null,
    neu: !!q("kunden.neu"),
  };
});

const ficheLesenRoh = (page) => evaluateGeduldig(page, () => {
  const T = (e) => (e ? (e.textContent || "").replace(/\s+/g, " ").trim() : "");
  const f = document.querySelector('[data-anker="kunden.fiche"]');
  if (!f) return null;
  const el = (a) => f.querySelector(`[data-anker="${a}"]`);
  const typ = el("kunden.typ");
  // Lot H2 : kunden.typ est une JosanWahl (clause 459) ; l option vide se lit feuille ouverte (ficheLesenVoll).
  const zuErg = !typ ? "" : typ.tagName === "SELECT" ? T([...typ.options].find((x) => x.value === "")) : null;
  const feld = (a) => {
    const e = el(a);
    if (!e) return { da: false };
    let gezeigt = "";
    if (e.classList && e.classList.contains("jw-knopf")) {
      const w = e.querySelector(".jw-wert");
      gezeigt = T(w);
      return { da: true, wert: w && w.classList.contains("jw-leer") ? "" : gezeigt, gezeigt, disabled: !!e.disabled, title: e.getAttribute("title") || "" };
    }
    if (e.tagName === "SELECT") gezeigt = T(e.options[e.selectedIndex]);
    else if (e.type === "date") { const df = e.closest(".datum-feld"); gezeigt = e.value || T(df && df.querySelector(".datum-anzeige")); }
    else gezeigt = e.value || e.getAttribute("placeholder") || "";
    return { da: true, wert: e.value || "", gezeigt, disabled: !!e.disabled, title: e.getAttribute("title") || "" };
  };
  return {
    name: T(f.querySelector("h4")), zuErg,
    felder: { typ: feld("kunden.typ"), version: feld("kunden.version"), gueltig: feld("kunden.gueltig-ab"),
      periode: feld("kunden.periode"), ausfall: feld("kunden.ausfall"), bemerkung: feld("kunden.bemerkung") },
    codes: !!el("kunden.codes"),
  };
});

// Lot H2 : le mot de l option vide d une JosanWahl se lit feuille ouverte (la premiere option).
const ficheLesen = async (page) => {
  const f = await ficheLesenRoh(page);
  if (f && f.zuErg === null) {
    const o = await wahlOptionen(page, '[data-anker="kunden.fiche"] [data-anker="kunden.typ"]');
    f.zuErg = o && o.length ? o[0].text : "";
  }
  return f;
};

/** Ouvre la fiche du nom `name` par sa ligne kunden.waehlen ; rend la fiche lue. */
async function ficheOeffnen(page, o, name) {
  const idx = await evaluateGeduldig(page, (n) => [...document.querySelectorAll('[data-anker="kunden.waehlen"]')]
    .findIndex((b) => ((b.querySelector(".kst-name") || {}).textContent || "").trim() === n), name);
  if (idx < 0) return { ok: false, grund: `ligne « ${name} » absente de kunden.liste` };
  const L = await listeLesen(page);
  if (L.zeilen[idx] && L.zeilen[idx].aktiv && L.fiche === name) return { ok: true, fiche: await ficheLesen(page) };
  const k = await klick(page, '[data-anker="kunden.waehlen"]', { index: idx });
  if (!k.ok) return { ok: false, grund: k.grund };
  const w = await warte(page, (n) => {
    const f = document.querySelector('[data-anker="kunden.fiche"] h4');
    return { ok: !!f && (f.textContent || "").trim() === n };
  }, name, { sekunden: 6 });
  if (!w.ok) return { ok: false, grund: `kunden.fiche ne montre pas « ${name} » apres le clic`, clic: k };
  return { ok: true, fiche: await ficheLesen(page), clic: k };
}

export const probe = {
  nom: "u-kunden",
  braucht: "sitzung",
  origine: "clause 310 · schirme-nach-abbildung.json, ecran « kunden » (sept recettes) ; source KundenStammdaten.jsx, hote App.jsx (section stammdaten.kunden)",
  joue: async (page, o) => {
    const U = urteiler(o, "kunden");
    let rolleGewechselt = false;
    try {
      const m = await maisonAdmin(page, o);
      if (!m.ok) { U.rest(`la maison n est pas atteinte sous Administrator : ${m.grund}`); return; }
      const st = await stammOeffnen(page, o);
      o.mesure("u_kunden_tuer", st);
      if (!st.ok) { U.rest(`l ecran Kunden ne se rend pas : ${st.grund}`); return; }
      let L = await listeLesen(page);
      o.mesure("u_kunden_liste", L);
      // Les lignes qui ont une FICHE : type pose a la main (pastille sans « · »).
      const mitFiche = () => L.zeilen.filter((z) => z.chip && z.chip !== "amber" && !z.abgeleitet).map((z) => z.name);

      // ---- r1 : kunden.ungeregelt nomme chaque client sans gabarit ; ungeregelt-oeffnen ouvre CE client
      await U.spiele("kunden-r1", async () => {
        const u = L.ungeregelt;
        if (!u) return { statut: "BLOCKED", lu: { tuer: TUER, lignes: L.zeilen.length }, grund: "kunden.ungeregelt absent : tous les clients ont leur LNW-Typ ; semis : un client sans LNW-Typ" };
        const zahl = Number((u.titre.match(/\d+/) || [NaN])[0]);
        const offen = [], zu = [];
        for (let i = 0; i < Math.min(u.noms.length, 5); i++) {
          const k = await klick(page, '[data-anker="kunden.ungeregelt-oeffnen"]', { index: i });
          const w = k.ok ? await warte(page, (n) => {
            const f = document.querySelector('[data-anker="kunden.fiche"] h4');
            return { ok: !!f && (f.textContent || "").trim() === n };
          }, u.noms[i], { sekunden: 6 }) : { ok: false };
          (w.ok ? offen : zu).push(u.noms[i]);
        }
        const lu = { tuer: TUER, titre: u.titre, compte_lu: zahl, noms: u.noms, ouverts: offen, non_ouverts: zu };
        if (zahl !== u.noms.length) return { statut: "FAIL", lu, grund: `la banniere compte ${zahl} et nomme ${u.noms.length} client(s)` };
        if (zu.length) return { statut: "FAIL", lu, grund: `kunden.ungeregelt-oeffnen n ouvre pas la fiche de : ${zu.join(", ")} (un client du plan sans fiche n a rien a ouvrir : normKunde(undefined) rend null)` };
        return { statut: "PASS", lu };
      });
      L = await listeLesen(page);

      // ---- r2 : kunden.waehlen -> kunden.fiche montre CE client ; l accent sur le lisere et le fond
      let ficheName = null;
      await U.spiele("kunden-r2", async () => {
        const kand = mitFiche().filter((n) => n !== L.fiche);
        if (!kand.length) return { statut: "BLOCKED", lu: { tuer: TUER, lignes: L.zeilen }, grund: "aucun client avec une fiche a ouvrir ; semis : un client avec son LNW-Typ" };
        const name = kand[0];
        const f = await ficheOeffnen(page, o, name);
        if (!f.ok) return { statut: "FAIL", lu: { tuer: TUER, client: name }, grund: f.grund };
        ficheName = name;
        const s = await evaluateGeduldig(page, () => {
          const rows = [...document.querySelectorAll('[data-anker="kunden.waehlen"]')];
          const an = rows.find((b) => b.classList.contains("kst-aktiv"));
          const aus = rows.find((b) => !b.classList.contains("kst-aktiv"));
          const st = (b) => { if (!b) return null; const c = getComputedStyle(b); return { bordG: c.borderLeftColor, bordH: c.borderTopColor, ombre: c.boxShadow, fond: c.backgroundColor, texte: c.color }; };
          return { aktiv: st(an), inaktiv: st(aus), aktivName: an ? ((an.querySelector(".kst-name") || {}).textContent || "").trim() : null };
        });
        const lu = { tuer: TUER, client: name, fiche: f.fiche && f.fiche.name, styles: s };
        if (!s.aktiv || !s.inaktiv) return { statut: "BLOCKED", lu, grund: "il faut une ligne choisie ET une ligne non choisie pour comparer" };
        if (s.aktivName !== name) return { statut: "FAIL", lu, grund: `la ligne marquee choisie est « ${s.aktivName} », pas « ${name} »` };
        const lisere = s.aktiv.bordG !== s.inaktiv.bordG || s.aktiv.bordH !== s.inaktiv.bordH || s.aktiv.ombre !== s.inaktiv.ombre;
        const fehler = [];
        if (!lisere) fehler.push("le lisere de la ligne choisie ne change pas");
        if (s.aktiv.fond === s.inaktiv.fond) fehler.push("le fond de la ligne choisie ne change pas");
        if (s.aktiv.texte !== s.inaktiv.texte) fehler.push(`la couleur du TEXTE change (${s.inaktiv.texte} -> ${s.aktiv.texte})`);
        if (fehler.length) return { statut: "FAIL", lu, grund: fehler.join(" ; ") };
        return { statut: "PASS", lu };
      });

      // ---- r4 : dans kunden.fiche, un champ vide affiche « zu ergänzen », jamais un tiret muet
      await U.spiele("kunden-r4", async () => {
        const STRICH = /^[\s\-–—]*$/;
        const MIT_WORT = ["typ", "version", "ausfall", "bemerkung"];
        const kand = [...new Set([ficheName, ...mitFiche()].filter(Boolean))].slice(0, 8);
        for (const name of kand) {
          const f = await ficheOeffnen(page, o, name);
          if (!f.ok || !f.fiche) continue;
          const F = f.fiche;
          const leer = Object.entries(F.felder).filter(([, v]) => v.da && !v.wert);
          if (!leer.length) continue;
          const lu = { tuer: TUER, client: name, mot_zu_ergaenzen_lu: F.zuErg, champs_vides: Object.fromEntries(leer.map(([k, v]) => [k, v.gezeigt])) };
          if (!F.zuErg) return { statut: "FAIL", lu, grund: "l option vide de kunden.typ ne porte aucun mot" };
          const stumm = leer.filter(([, v]) => STRICH.test(v.gezeigt));
          if (stumm.length) return { statut: "FAIL", lu, grund: `champ(s) vide(s) affiche(s) muet(s) ou en tiret : ${stumm.map(([k]) => k).join(", ")}` };
          const ohne = leer.filter(([k, v]) => MIT_WORT.includes(k) && v.gezeigt !== F.zuErg);
          if (ohne.length) return { statut: "FAIL", lu, grund: `champ(s) vide(s) sans « ${F.zuErg} » : ${ohne.map(([k, v]) => `${k} (« ${v.gezeigt} »)`).join(", ")}` };
          return { statut: "PASS", lu: { ...lu, note: "gueltig-ab montre l invitation du champ de date, periode la regle de la maison : des mots, pas un tiret" } };
        }
        return { statut: "BLOCKED", lu: { tuer: TUER, fiches_vues: kand }, grund: "aucune fiche ouverte ne porte de champ vide ; semis : un client dont la fiche laisse un champ vide (Musterversion, Bemerkung)" };
      });

      // ---- r5 : kunden.codes : un code interdit dit « verboten » ; un code absent dit d ou il viendrait
      await U.spiele("kunden-r5", async () => {
        const muster = L.zeilen.filter((z) => z.chip === "green" && !z.abgeleitet).map((z) => z.name);
        if (!muster.length) return { statut: "BLOCKED", lu: { tuer: TUER }, grund: "aucun client avec un LNW-Typ a gabarit (pastille verte) ; semis : un client FWD ou DB a gabarit" };
        const vus = [];
        for (const name of muster.slice(0, 10)) {
          const f = await ficheOeffnen(page, o, name);
          if (!f.ok) continue;
          const w = await warte(page, () => ({ ok: !!document.querySelector('[data-anker="kunden.codes"]') }), null, { sekunden: 5 });
          if (!w.ok) continue;
          const t = await evaluateGeduldig(page, () => {
            const T = (e) => (e ? (e.textContent || "").replace(/\s+/g, " ").trim() : "");
            return [...document.querySelectorAll('[data-anker="kunden.codes"] tbody tr')].map((tr) => {
              const chip = tr.querySelector(".wchip");
              return { fonction: T(tr.querySelector("b")), avecCode: !!chip && chip.classList.contains("green"), code: T(chip),
                kandidat: T(tr.querySelector(".kst-kandidat")) || null, grund: T(tr.querySelector(".kst-grund")) || null, verboten: T(tr.querySelector(".kst-verboten")) || null };
            });
          });
          vus.push({ client: name, lignes: t });
          if (t.some((z) => z.verboten)) break;
        }
        const lu = { tuer: TUER, fiches: vus.map((v) => ({ client: v.client, lignes: v.lignes.length, interdits: v.lignes.filter((z) => z.verboten).map((z) => z.fonction), sans_code: v.lignes.filter((z) => !z.avecCode).length })) };
        if (!vus.length) return { statut: "BLOCKED", lu, grund: "kunden.codes ne s est rendu sur aucune fiche a gabarit" };
        const stumm = vus.flatMap((v) => v.lignes.filter((z) => !z.avecCode && !z.verboten && !z.kandidat && !z.grund).map((z) => `${v.client} ${z.fonction}`));
        if (stumm.length) return { statut: "FAIL", lu, grund: `code absent sans dire d ou il viendrait : ${stumm.slice(0, 6).join(", ")}` };
        const mitVerboten = vus.find((v) => v.lignes.some((z) => z.verboten));
        if (!mitVerboten) return { statut: "BLOCKED", lu, grund: "aucun gabarit lu n interdit de code : « verboten » ne se montre pas ; semis : un client au gabarit FWD (300 SAS -> O refuse)" };
        return { statut: "PASS", lu };
      });

      // ---- r7 : a 375 px, fiche en une colonne, kunden.neu en colonne pleine largeur, aucun defilement horizontal
      await U.spiele("kunden-r7", async () => {
        const name = ficheName || mitFiche()[0];
        if (!name) return { statut: "BLOCKED", lu: { tuer: TUER }, grund: "aucune fiche a ouvrir pour mesurer la fiche a 375 px" };
        const f = await ficheOeffnen(page, o, name);
        if (!f.ok) return { statut: "BLOCKED", lu: { tuer: TUER, client: name }, grund: f.grund };
        const b = await breite(page, o, 375, 812);
        try {
          const mesure = () => evaluateGeduldig(page, () => {
            const q = (a) => document.querySelector(`[data-anker="${a}"]`);
            const g = q("kunden.fiche") && q("kunden.fiche").querySelector(".kst-gitter");
            const neu = q("kunden.neu");
            const kst = q("kunden.schirm");
            const cs = kst ? getComputedStyle(kst) : null;
            const innen = kst ? kst.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) : null;
            return {
              spalten: g ? getComputedStyle(g).gridTemplateColumns.trim().split(/\s+/).filter(Boolean).length : null,
              neu: neu ? { richtung: getComputedStyle(neu).flexDirection, largeur: Math.round(neu.getBoundingClientRect().width),
                bouton: Math.round((neu.querySelector('[data-anker="kunden.neu-anlegen"]') || neu).getBoundingClientRect().width) } : null,
              innen: innen == null ? null : Math.round(innen),
              doc_h: document.documentElement.scrollWidth > window.innerWidth + 1,
              kst_h: kst ? kst.scrollWidth > kst.clientWidth + 1 : null, fenetre: [window.innerWidth, window.innerHeight] };
          });
          const m1 = await mesure();
          await o.attendre(500);
          const m2 = await mesure();
          const lu = { tuer: TUER, client: name, fenetre_concordante: b.ok, mesure1: m1, mesure2: m2 };
          if (JSON.stringify(m1) !== JSON.stringify(m2)) return { statut: "BLOCKED", lu, grund: "deux mesures a 375 px ne concordent pas" };
          const fehler = [];
          if (m2.spalten !== 1) fehler.push(`kunden.fiche a ${m2.spalten} colonne(s)`);
          if (!m2.neu) fehler.push("kunden.neu absent sous Administrator");
          else {
            if (m2.neu.richtung !== "column") fehler.push(`kunden.neu en ${m2.neu.richtung}`);
            if (m2.innen != null && m2.neu.largeur < m2.innen - 2) fehler.push(`kunden.neu fait ${m2.neu.largeur} px pour ${m2.innen} px`);
          }
          if (m2.doc_h || m2.kst_h) fehler.push("defilement horizontal (page ou ecran Kunden)");
          if (fehler.length) return { statut: "FAIL", lu, grund: fehler.join(" ; ") };
          return { statut: "PASS", lu };
        } finally {
          await breite(page, o, 1280, 900);
        }
      });

      // ---- r6 : creer un client ; sans porte de retour, donc joue seulement dans le monde jetable (lot H2)
      await U.spiele("kunden-r6", async () => {
        L = await listeLesen(page);
        const lu = { tuer: TUER, kunden_neu_present: L.neu, clients_lus: L.zeilen.length, banniere: L.ungeregelt && L.ungeregelt.titre };
        if (process.env.JOSAN_U310_JETABLE !== "1") {
          return { statut: "BLOCKED", lu, grund: "kunden.neu-anlegen range une fiche dans sd.kundenStammdaten et ni l ecran ni lib/kunden.js n ont de retrait de fiche : un « U310 Musterkunde » resterait dans les Stammdaten ; semis a decider : une porte de retrait d une fiche Kunde (ou l accord de laisser une fiche U310)" };
        }
        const NAME = "U310 Musterkunde H2";
        const champ = await page.$('[data-anker="kunden.neu-name"]');
        if (!champ) return { statut: "FAIL", lu, grund: "kunden.neu-name absent" };
        await champ.click({ clickCount: 3 }); await champ.type(NAME, { delay: 15 });
        const k = await klick(page, '[data-anker="kunden.neu-anlegen"]');
        if (!k.ok) return { statut: "FAIL", lu, grund: `kunden.neu-anlegen : ${k.grund}` };
        const w = await warte(page, (n) => ({ ok: [...document.querySelectorAll('[data-anker="kunden.waehlen"] .kst-name')].some((e) => (e.textContent || "").includes(n)) }), NAME, { sekunden: 15 });
        const nach = await listeLesen(page);
        const zahl = (t) => { const m = String(t || "").match(/(\d+)/); return m ? Number(m[1]) : null; };
        lu.apres = { dans_la_liste: w.ok, clients: nach.zeilen.length, banniere: nach.ungeregelt && nach.ungeregelt.titre, nomme_dans_la_banniere: !!(nach.ungeregelt && nach.ungeregelt.noms.some((x) => x.includes(NAME))) };
        if (!w.ok) return { statut: "FAIL", lu, grund: "le client cree ne parait pas dans kunden.liste" };
        const vorher = zahl(lu.banniere) || 0, nachher = zahl(lu.apres.banniere);
        if (!(nachher === vorher + 1 || lu.apres.nomme_dans_la_banniere)) return { statut: "FAIL", lu, grund: `la banniere kunden.ungeregelt ne compte pas le client neuf (${vorher} -> ${nachher})` };
        return { statut: "PASS", lu };
      });

      // ---- r3 : sans droit d ecriture, chaque champ refuse ET porte le motif en title
      await U.spiele("kunden-r3", async () => {
        const r = await rolleWaehlen(page, o, IKON.verwaltung);
        if (!r.ok) return { statut: "BLOCKED", lu: { tuer: TUER }, grund: `role sans droit sur les Stammdaten non atteint : ${r.grund} ; precondition : le compte du profil Master porte aussi le role Verwaltung` };
        rolleGewechselt = true;
        const st2 = await stammOeffnen(page, o);
        if (!st2.ok) return { statut: "BLOCKED", lu: { tuer: `${TUER} (Verwaltung)` }, grund: st2.grund };
        const L2 = await listeLesen(page);
        const kand = L2.zeilen.filter((z) => z.chip && z.chip !== "amber" && !z.abgeleitet).map((z) => z.name);
        let F = null, name = null;
        for (const n of kand.slice(0, 6)) {
          const f = await ficheOeffnen(page, o, n);
          if (f.ok && f.fiche) { F = f.fiche; name = n; break; }
        }
        const lu = { tuer: `${TUER} (Verwaltung)`, kunden_neu_present: L2.neu, client: name, champs: F ? F.felder : null };
        if (!F) return { statut: "BLOCKED", lu, grund: "aucune fiche a ouvrir sous Verwaltung" };
        const ref = F.felder.typ.title;
        lu.motif_de_reference = ref;
        const fehler = [];
        const offen = Object.entries(F.felder).filter(([, v]) => v.da && !v.disabled);
        if (offen.length) fehler.push(`champ(s) encore ouvert(s) sans droit : ${offen.map(([k]) => k).join(", ")}`);
        if (!ref) fehler.push("kunden.typ refuse sans motif en title");
        const autre = Object.entries(F.felder).filter(([, v]) => v.da && v.title !== ref);
        if (ref && autre.length) fehler.push(`champ(s) refuse(s) sans le motif du droit : ${autre.map(([k, v]) => `${k} (title « ${v.title} »)`).join(", ")}`);
        if (L2.neu) fehler.push("kunden.neu est offert sans droit");
        if (fehler.length) return { statut: "FAIL", lu, grund: fehler.join(" ; ") };
        return { statut: "PASS", lu };
      }, PROFIL_VW);
    } finally {
      try { await page.setViewport({ width: 1280, height: 900 }); } catch { /* la page est partie */ }
      if (rolleGewechselt) {
        try { const b = await rolleWaehlen(page, o, IKON.master); o.mesure("u_kunden_retour_admin", b); } catch { /* dit par la mesure */ }
      }
      U.rest("la sonde s est arretee avant cette recette");
    }
  },
};
