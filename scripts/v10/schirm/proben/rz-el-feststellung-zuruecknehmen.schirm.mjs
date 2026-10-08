// ============================================================
//  VT2609 · rz-el-feststellung-zuruecknehmen — DÉFAIRE UN CONSTAT.
//
//  11.09.2026. La prose du Drehbuch du 03.10 nomme « Ausfall (M13, Klärung
//  AH) », et un agent l'a posé. Or le SOL du monde fait travailler M13 ce
//  jour férié (250 BE, 06:00 à 18:00, cas « FEIERTAG → FZ ») et l'oracle
//  compte sa majoration de 577,50 € et ses coûts de main d'oeuvre. Le geste
//  a donc retiré de l'argent que l'oracle attend : Saarbrücken s'est
//  retrouvé court de 1 039,50 €. Décision du pupitre (REZEPTE §7.10) : le
//  sol fait foi, la prose décrit une intention.
//
//  L'ÉCRAN : le board de la Durchführung porte « ↩ Feststellung
//  zurücknehmen » sur une Schicht déjà tranchée (DurchfuehrungBoard.jsx
//  l.532), avec sa question et son motif. La Schicht redevient ouverte ;
//  le constat « ✓ durchgeführt » se repose ensuite par rz-el-durchfuehrung.
//
//  params : { maId, baustelle, von, bis }
//
//  AUDIT DU 08.10.2026 (lot 2), relu dans DurchfuehrungBoard.jsx. Quatre
//  fautes d'instrument, corrigées ici sans changer le geste :
//   ① LA MAUVAISE LIGNE. La carte se cherchait parmi `.kf-item, li, tr` par
//     le seul nom, et le bouton « ↩ » parmi TOUS les boutons de la page dont
//     un ancêtre jusqu'à huit étages nommait l'homme. Huit étages remontent
//     jusqu'à la section entière : le premier « ↩ » de la liste était cliqué,
//     celui de n'importe quel homme. La ligne se vise désormais par son ancre
//     (`data-anker="df.zeile"`), son titre exact « 👤 <nom> » et la Baustelle
//     de sa ligne de tête (`.kf-item-g`), et le bouton est CELUI de cette
//     ligne (`data-anker="df.zuruecknehmen"`).
//   ② L'ÉTAT SE LIT À LA CLASSE, PAS AU MOT. La ligne porte `gruen` quand la
//     Schicht est durchgeführt, `rot` quand elle ne l'est pas (le chip est en
//     capitales CSS et traduit).
//   ③ L'HEURE ÉTAIT FAUSSE EN HIVER, ET LA SEMAINE N'ÉTAIT PAS CHOISIE.
//     `berlin()` écrit « +02:00 » d'office : en novembre, l'horloge tombait
//     une heure avant la fin, et une Schicht de nuit n'était jamais finie.
//     L'instant vient de `endeIso` (le lendemain pour une nuit, le décalage
//     de la date). Et le board ne montre que la semaine affichée au
//     Wochenplan : on la choisit d'abord, comme rz-el-durchfuehrung.
//   ④ LA GARDE AVANT L'ÉCRITURE. Une ligne déjà ouverte n'a rien à défaire
//     (rendu PASS « schonZu », comme la recette des TÜV) ; une ligne qu'on
//     ne retrouve pas au nom ET à la Baustelle ne reçoit aucun clic. Le motif
//     de la question est posé, puis on laisse React ouvrir le bouton avant
//     de le cliquer (deux appels, une pause).
// ============================================================
import { gestenLesen, gesteErgebnis, uhrSetzen, maName, baustelleName, warten, schreibungenAbwarten } from "./_vt2609-kampagne.mjs";
import { aufDerMaison, naviZu } from "./_a9-navi.mjs";
import { endeIso, zumWochenplan, wocheSichern } from "./_rz-el-gemeinsam.mjs";

/** La ligne de CETTE Schicht dans « BEENDETE SCHICHTEN », et ce qu'elle offre.
 *  Rend { gefunden, kandidaten, zustand: "durchgefuehrt"|"nicht"|"offen", … }. */
function lireCarte(page, nom, baustelle, von, bis) {
  return page.evaluate(({ nom, baustelle, von, bis }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const zeilen = [...document.querySelectorAll('[data-anker="df.zeile"]')];
    const vomMann = zeilen.filter((z) => n((z.querySelector(".kf-item-t") || {}).textContent).replace(/^👤\s*/, "") === nom);
    const striche = new RegExp(`[${String.fromCharCode(0x2013, 0x2014)}]`, "g");
    const zeitN = (s) => n(s).replace(striche, "-").replace(/\s*-\s*/g, "-");
    const mitBaustelle = vomMann.filter((z) => n((z.querySelector(".kf-item-g") || {}).textContent).includes(baustelle));
    const cible = mitBaustelle.find((z) => zeitN((z.querySelector(".kf-item-g") || {}).textContent).includes(`${von}-${bis}`))
      || (mitBaustelle.length === 1 ? mitBaustelle[0] : null);
    if (!cible) {
      return { gefunden: false, kandidaten: mitBaustelle.length,
        zeilen: zeilen.map((z) => n(z.textContent).slice(0, 100)).slice(0, 14) };
    }
    const zustand = cible.classList.contains("gruen") ? "durchgefuehrt" : cible.classList.contains("rot") ? "nicht" : "offen";
    return {
      gefunden: true, zustand, kandidaten: mitBaustelle.length,
      kopf: n((cible.querySelector(".kf-item-g") || {}).textContent),
      chip: n((cible.querySelector(".kf-item-h .kf-chip") || {}).textContent),
      boutons: [...cible.querySelectorAll("button")].map((b) => n(b.textContent)),
      zuruecknehmen: !!cible.querySelector('[data-anker="df.zuruecknehmen"]'),
      durchgefuehrt: zustand === "durchgefuehrt",
      nichtDurchgefuehrt: zustand === "nicht",
    };
  }, { nom, baustelle, von, bis });
}

/** Clique « ↩ Feststellung zurücknehmen » de CETTE ligne, et d'aucune autre. */
function cliquer(page, nom, baustelle, von, bis) {
  return page.evaluate(({ nom, baustelle, von, bis }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const striche = new RegExp(`[${String.fromCharCode(0x2013, 0x2014)}]`, "g");
    const zeitN = (s) => n(s).replace(striche, "-").replace(/\s*-\s*/g, "-");
    const zeilen = [...document.querySelectorAll('[data-anker="df.zeile"]')]
      .filter((z) => n((z.querySelector(".kf-item-t") || {}).textContent).replace(/^👤\s*/, "") === nom)
      .filter((z) => n((z.querySelector(".kf-item-g") || {}).textContent).includes(baustelle));
    const z = zeilen.find((x) => zeitN((x.querySelector(".kf-item-g") || {}).textContent).includes(`${von}-${bis}`))
      || (zeilen.length === 1 ? zeilen[0] : null);
    if (!z) return { ok: false, grund: `aucune ligne unique « ${nom} · ${baustelle} · ${von}-${bis} » (candidates : ${zeilen.length}) : rien n'est cliqué` };
    const b = z.querySelector('[data-anker="df.zuruecknehmen"]');
    if (!b) return { ok: false, grund: "la ligne n'offre pas « ↩ Feststellung zurücknehmen » (droit refusé, ou Schicht encore ouverte)" };
    if (b.disabled) return { ok: false, grund: "bouton « ↩ » désactivé (le board travaille)" };
    b.scrollIntoView({ block: "center" }); b.click();
    return { ok: true, texte: n(b.textContent) };
  }, { nom, baustelle, von, bis });
}

/** La boîte du domaine : titre, motif obligatoire, validation. Le motif est
 *  posé dans un premier appel ; le bouton se clique dans un second, après
 *  que React a rendu le motif (il est `disabled` tant que le champ est vide). */
async function confirmer(page, motif) {
  let da = null;
  for (let i = 0; i < 14 && !(da && da.da); i++) {
    await warten(500);
    da = await page.evaluate((motif) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const boite = document.querySelector(".modal-bg .modal.frage-box");
      if (!boite) return { da: false };
      const champ = boite.querySelector("textarea.frage-voll, input.frage-voll");
      if (champ && !champ.value) {
        champ.focus();
        const proto = champ.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
        Object.getOwnPropertyDescriptor(proto, "value").set.call(champ, motif);
        champ.dispatchEvent(new Event("input", { bubbles: true }));
      }
      return { da: true, titre: n((boite.querySelector(".modal-h") || {}).textContent).slice(0, 120), champ: !!champ };
    }, motif);
  }
  if (!da || !da.da) return { da: false, ok: false, grund: "aucune boîte de confirmation en 7 s" };
  await warten(500);
  const r = await page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const boite = document.querySelector(".modal-bg .modal.frage-box");
    if (!boite) return { ok: false, grund: "la boîte s'est refermée avant la validation" };
    const ok = boite.querySelector(".m-actions button.btn-prim");
    if (!ok) return { ok: false, boutons: [...boite.querySelectorAll("button")].map((b) => n(b.textContent)) };
    if (ok.disabled) return { ok: false, grund: "bouton de validation désactivé (motif encore vide ?)" };
    ok.scrollIntoView({ block: "center" }); ok.click();
    return { ok: true };
  });
  return { ...da, ...r };
}

/** Le filtre « Alle » de la section ✓ DURCHFÜHRUNG DER SCHICHTEN, et lui
 *  seul : par défaut le board ne montre que les Schichten OUVERTES, et la
 *  Schicht qu'on veut défaire, déjà tranchée, n'y est pas. */
function filtreAlle(page) {
  return page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sek = document.querySelector('section[data-anker="df.schichten"]');
    const b = sek ? [...sek.querySelectorAll(".sec-act button")].find((x) => n(x.textContent) === "Alle") : null;
    if (!b) return false;
    b.scrollIntoView({ block: "center" }); b.click(); return true;
  });
}

export const probe = {
  nom: "rz-el-feststellung-zuruecknehmen",
  braucht: "sitzung",
  origine: "VT2609 · défaire un constat posé à tort (REZEPTE §7.10 : le sol fait foi)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session Einsatzleitung connectée${maison.ok ? "" : " — " + maison.grund}`);
    if (!maison.ok) {
      for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", null, "session absente : " + maison.grund);
      return;
    }
    for (const g of gestenLesen()) {
      const { maId, baustelle, von, bis } = g.params || {};
      try {
        const nom = maName(maId); const bName = baustelleName(baustelle);
        // L'écran ne montre qu'une Schicht FINIE : on se place cinq minutes
        // après sa fin réelle (le lendemain pour une nuit, l'heure d'hiver
        // en hiver).
        const ziel = endeIso(g.tag, von, bis, 5);
        if (!ziel) { gesteErgebnis(o, g, "BLOCKED", g.params || null, "les heures du geste ne se lisent pas (von/bis)"); continue; }
        await uhrSetzen(page, ziel);
        await schreibungenAbwarten(page, 90);
        await page.reload({ waitUntil: "domcontentloaded" });
        await warten(2500);
        // La semaine se choisit au Wochenplan : le board lit celle qui y est affichée.
        const plan = await zumWochenplan(page, o);
        if (!plan.ok) { gesteErgebnis(o, g, "BLOCKED", null, "Wochenplan inatteignable : " + (plan.grund || plan.aktiv)); continue; }
        const woche = await wocheSichern(page, o, g.tag);
        o.mesure(`geste:${g.id}:woche`, { ok: woche.ok, wie: woche.wie });
        if (!woche.ok) { gesteErgebnis(o, g, "BLOCKED", null, `la semaine du ${g.tag} n'est pas affichée : ${woche.wie}`); continue; }
        const nav = await naviZu(page, o, "KOMMUNIKATION", "Durchführung");
        if (!nav.ok) { gesteErgebnis(o, g, "BLOCKED", null, "écran Durchführung inatteignable : " + nav.grund); continue; }
        await warten(1500);
        const tous = await filtreAlle(page);
        o.mesure(`geste:${g.id}:filtre_alle`, tous);
        await warten(1500);

        let lu = await lireCarte(page, nom, bName, von, bis);
        if (!lu.gefunden) { gesteErgebnis(o, g, "BLOCKED", lu, `aucune ligne « ${nom} · ${bName} · ${von}-${bis} » dans le board (candidates : ${lu.kandidaten})`); continue; }
        if (lu.zustand !== "nicht") {
          // Rien à défaire : la Schicht n'est pas « nicht durchgeführt ». Le
          // constat ✓ se pose (ou reste) par rz-el-durchfuehrung.
          // « schonZu » se dit dans `lu`, pas au sixième argument (celui des
          // ANCRES jouées) : audit du lot 9, 09.10.
          gesteErgebnis(o, g, "PASS", { ...lu, schonZu: true }, null);
          continue;
        }

        const clic = await cliquer(page, nom, bName, von, bis);
        if (!clic.ok) { gesteErgebnis(o, g, "BLOCKED", { ...lu, clic }, clic.grund); continue; }
        const q = await confirmer(page, "Le sol du monde fait travailler cet homme ce jour (VT2609, décision du pupitre)");
        o.mesure(`geste:${g.id}:frage`, q);
        if (!q.ok) { gesteErgebnis(o, g, "FAIL", { ...lu, frage: q }, `la question « Feststellung zurücknehmen? » n'a pas pu être validée : ${q.grund || "motif inconnu"}`); continue; }

        let ok = false;
        for (let i = 0; i < 16 && !ok; i++) {
          await warten(600);
          lu = await lireCarte(page, nom, bName, von, bis);
          ok = !!(lu.gefunden && lu.zustand !== "nicht");
        }
        gesteErgebnis(o, g, ok ? "PASS" : "FAIL", lu,
          ok ? "" : `la ligne de ${nom} porte toujours « nicht durchgeführt » après la reprise du constat (lu : ${lu.zustand || "absente"})`);
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};
