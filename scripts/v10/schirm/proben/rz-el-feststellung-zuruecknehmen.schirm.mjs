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
// ============================================================
import { gestenLesen, gesteErgebnis, uhrSetzen, berlin, maName, baustelleName, warten } from "./_vt2609-kampagne.mjs";
import { aufDerMaison, naviZu } from "./_a9-navi.mjs";

/** La carte de CETTE Schicht dans le board, et ce qu'elle offre. */
function lireCarte(page, nom, baustelle, von, bis) {
  return page.evaluate(({ nom, baustelle, von, bis }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    // Toutes les boites qui peuvent porter une ligne de Schicht, pas seulement
    // les cartes de synthese.
    const cartes = [...document.querySelectorAll(".kf-item, .kf-lt, .kf-zeile, li, tr")];
    const cible = cartes.find((k) => {
      const t = n(k.innerText);
      // La carte du board porte la Baustelle, le jour et la liste des ecarts,
      // pas toujours l horaire : on vise le nom et la Baustelle.
      return t.includes(nom) && (t.includes(baustelle) || t.includes("durchgef") || /war nicht dabei/i.test(t));
    });
    if (!cible) return { gefunden: false, karten: cartes.map((k) => n(k.innerText).slice(0, 80)).slice(0, 14) };
    return {
      gefunden: true, texte: n(cible.innerText).slice(0, 300),
      boutons: [...cible.querySelectorAll("button")].map((b) => n(b.innerText)),
      durchgefuehrt: /DURCHGEFÜHRT/i.test(n(cible.innerText)) && !/NICHT DURCHGEFÜHRT/i.test(n(cible.innerText)),
      nichtDurchgefuehrt: /NICHT DURCHGEFÜHRT|war nicht dabei/i.test(n(cible.innerText)),
    };
  }, { nom, baustelle, von, bis });
}

/** Clique un bouton de CETTE carte dont le texte commence par `picto`. */
function cliquer(page, nom, baustelle, von, bis, picto) {
  return page.evaluate(({ nom, baustelle, von, bis, picto }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    // 11.09.2026 — ON VISE PAR LE BOUTON, PAS PAR LA CARTE. La carte des
    // ecarts (ABWEICHUNGEN) porte le nom mais aucun bouton ; le bouton de
    // reprise vit sur la LIGNE de la Schicht, ailleurs dans la page. On
    // cherche donc tous les boutons du pictogramme, et on garde celui dont un
    // ancetre proche nomme l homme.
    const tous = [...document.querySelectorAll("button")].filter((x) => n(x.innerText).startsWith(picto));
    const nomme = (el) => {
      let p = el; for (let i = 0; i < 8 && p; i++) { if (n(p.innerText).includes(nom)) return true; p = p.parentElement; }
      return false;
    };
    const b = tous.find(nomme);
    if (!b) return { ok: false, grund: `aucun bouton « ${picto} » aupres de ${nom} (boutons de ce signe sur la page : ${tous.length})` };
    if (b.disabled) return { ok: false, grund: `bouton « ${picto} » désactivé` };
    b.scrollIntoView({ block: "center" }); b.click();
    return { ok: true, texte: n(b.innerText) };
  }, { nom, baustelle, von, bis, picto });
}

/** La boîte du domaine : titre, motif obligatoire s'il y en a un, validation. */
async function confirmer(page, motif) {
  for (let i = 0; i < 14; i++) {
    await warten(500);
    const r = await page.evaluate((motif) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const boite = document.querySelector(".modal-bg .modal.frage-box") || document.querySelector("[role=dialog] .modal.frage-box");
      if (!boite) return { da: false };
      // Un motif obligatoire vit dans un champ de la boîte : on le remplit.
      const champ = boite.querySelector(".frage-voll, input.inp, textarea.inp, input:not([type]), textarea");
      if (champ && !champ.value) {
        const proto = champ.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
        Object.getOwnPropertyDescriptor(proto, "value").set.call(champ, motif);
        champ.dispatchEvent(new Event("input", { bubbles: true }));
        champ.dispatchEvent(new Event("change", { bubbles: true }));
      }
      const ok = boite.querySelector("button.btn-prim");
      if (!ok) return { da: true, ok: false, boutons: [...boite.querySelectorAll("button")].map((b) => n(b.innerText)) };
      if (ok.disabled) return { da: true, ok: false, grund: "bouton de validation désactivé (motif encore vide ?)" };
      ok.scrollIntoView({ block: "center" }); ok.click();
      return { da: true, ok: true, titre: n((boite.querySelector(".modal-h") || {}).innerText).slice(0, 120) };
    }, motif);
    if (r.da) return r;
  }
  return { da: false, ok: false, grund: "aucune boîte de confirmation en 7 s" };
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
        // L'écran ne montre qu'une Schicht FINIE : on se place après son heure de fin.
        await uhrSetzen(page, berlin(g.tag, bis));
        await page.reload({ waitUntil: "domcontentloaded" });
        await warten(2500);
        const nav = await naviZu(page, o, "KOMMUNIKATION", "Durchführung");
        if (!nav.ok) { gesteErgebnis(o, g, "BLOCKED", null, "écran Durchführung inatteignable : " + nav.grund); continue; }
        await warten(1500);
        // 11.09.2026 — LE BOARD FILTRE. Par defaut il ne montre que les
        // Schichten encore OUVERTES : une Schicht deja tranchee, donc celle
        // qu on veut defaire, n y est pas. Le bouton « Alle » les rend toutes.
        const tous = await page.evaluate(() => {
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          const b = [...document.querySelectorAll("button")].find((x) => n(x.innerText) === "Alle");
          if (!b) return false; b.scrollIntoView({ block: "center" }); b.click(); return true;
        });
        o.mesure(`geste:${g.id}:filtre_alle`, tous);
        await warten(1500);

        let lu = await lireCarte(page, nom, bName, von, bis);
        if (!lu.gefunden) { gesteErgebnis(o, g, "BLOCKED", lu, `aucune carte « ${nom} · ${bName} · ${von}-${bis} » dans le board`); continue; }
        if (lu.durchgefuehrt && !lu.nichtDurchgefuehrt) { gesteErgebnis(o, g, "PASS", lu, "la Schicht est déjà constatée durchgeführt : rien à défaire"); continue; }

        const clic = await cliquer(page, nom, bName, von, bis, "↩");
        if (!clic.ok) { gesteErgebnis(o, g, "BLOCKED", { ...lu, clic }, clic.grund); continue; }
        const q = await confirmer(page, "Le sol du monde fait travailler cet homme ce jour (VT2609, décision du pupitre)");
        o.mesure(`geste:${g.id}:frage`, q);

        let ok = false;
        for (let i = 0; i < 16 && !ok; i++) {
          await warten(600);
          lu = await lireCarte(page, nom, bName, von, bis);
          ok = !!(lu.gefunden && !lu.nichtDurchgefuehrt);
        }
        gesteErgebnis(o, g, ok ? "PASS" : "FAIL", lu,
          ok ? "" : `la carte de ${nom} porte toujours « nicht durchgeführt » après la reprise du constat`);
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};
