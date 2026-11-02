// ============================================================
//  05.09.2026 — S52 a S54 · lot MESUREUR voie3 (« LA LOGISTIQUE DU
//  CHANTIER », docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md, Auteur 3,
//  S41-S60). REMESURE JOUEE (pas reconnaissance) : la vague 1 (04.09,
//  voie1) et le premier passage voie3 du jour (S41-S51) ont rendu ces
//  trois scenarios SANS_MESURE/ROUGE faute de sol — le sol de l'Auteur 3
//  (P-MA-KOWALSKI, P-S41-BAHNHOF-NORD, P-UK-HAUS-LINDEN/ROSEN) n'a JAMAIS
//  ete seme avec succes a ce jour. Ce lot SEME lui-meme (regle du
//  mesureur : semer fait partie de la mesure), puis joue les actes
//  centraux et lit le tableau d'impact cellule par cellule.
//
//  DECOUPAGE DU TEMPS (60 min) : (0) semis de la troupe partagee
//  minimale (Mitarbeiter, Baustellen, 2 maisons) — NE SERA PAS RENDU
//  (troupe partagee reutilisee par S41-S60, regle du mesureur) ; (1) S54
//  — Unterkunft (le plus jouable via formulaires directs) ; (2) S53 —
//  Unterkunft/Plan/Fahrgemeinschaft (reutilise les memes maisons) ;
//  (3) S52 — Kraftstoff (le plus fragile : S49-S51 avaient deja echoue
//  a ouvrir le Stepper Kraftstoff coté Mitarbeiter — verifie ici a
//  nouveau, honnetement rendu si toujours bloque).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

export async function profilWechseln(page, o, libelle) {
  const clicBascule = await klickText(page, "Profil wechseln");
  if (!clicBascule) return { ok: false, grund: "bouton « Profil wechseln » introuvable" };
  await o.attendre(1000);
  const clicRole = await klickText(page, libelle);
  if (!clicRole) return { ok: false, grund: `role « ${libelle} » introuvable dans la liste des profils` };
  await o.attendre(1500);
  return { ok: true };
}

const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
const boutons = (page) => page.evaluate(() => [...document.querySelectorAll("button")]
  .filter((b) => b.offsetParent || b.getClientRects().length)
  .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean));

export async function roleOuAdmin(page, o, cle, roleLabel) {
  const r = await profilWechseln(page, o, roleLabel);
  if (r && r.ok) { o.ok(true, `${cle} : role « ${roleLabel} » actif`); return { role: roleLabel, ok: true }; }
  const a = await profilWechseln(page, o, "Administrator");
  o.ok(!!(a && a.ok), `${cle} : substitution Administrator (tuile « ${roleLabel} » absente des onze comptes)${a && a.ok ? "" : ` — ${a && a.grund}`}`);
  return { role: `Administrator (substitue ${roleLabel})`, ok: !!(a && a.ok) };
}

export { corps, boutons, klickText, naviZu, assurerAdministrator, aufDerMaison };

function setNativeValue(el, val) {
  // CLAUSE 459 — une JosanWahl est un BOUTON : le setter de
  // HTMLInputElement y poserait une propriete "value" que personne ne lit,
  // et ce poseur rendrait VRAI pour un geste qui n a rien fait. On LEVE,
  // avec le motif et le bon outil (_hauswahl.mjs).
  if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
    throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison (JosanWahl), pas un champ. "
      + "Sa valeur ne se pose pas par un setter : il faut ouvrir sa feuille et cliquer une option. "
      + "Appeler waehlen()/lireWahl() de scripts/v10/schirm/proben/_hauswahl.mjs.");
  }
  const proto = el.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype
    : el.tagName === "SELECT" ? window.HTMLSelectElement.prototype : window.HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
  setter.call(el, val);
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
}

/** Lit et remplit la boite `frage()` de la maison (modal-bg[role=dialog]). */
export async function lireModale(page) {
  return page.evaluate(() => {
    const m = document.querySelector('.modal-bg[role="dialog"]') || document.querySelector(".modal-bg");
    if (!m) return { ouverte: false };
    const input = m.querySelector("textarea.inp, input.inp");
    return { ouverte: true, texte: (m.innerText || "").replace(/\s+/g, " ").trim().slice(0, 400),
      valeurInput: input ? input.value : null };
  });
}
export async function remplirModale(page, valeur) {
  return page.evaluate((val) => {
    const m = document.querySelector('.modal-bg[role="dialog"]') || document.querySelector(".modal-bg");
    if (!m) return false;
    const input = m.querySelector("textarea.inp, input.inp");
    if (!input) return false;
    const proto = input.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    setter.call(input, val);
    input.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, valeur);
}
export async function validerModale(page) {
  return page.evaluate(() => {
    const m = document.querySelector('.modal-bg[role="dialog"]') || document.querySelector(".modal-bg");
    if (!m) return false;
    const ok = [...m.querySelectorAll("button")].find((b) => (b.className || "").includes("btn-prim"));
    if (ok) { ok.click(); return true; } return false;
  });
}
export async function annulerModale(page) {
  return page.evaluate(() => {
    const m = document.querySelector('.modal-bg[role="dialog"]') || document.querySelector(".modal-bg");
    if (!m) return false;
    const a = [...m.querySelectorAll("button")].find((b) => /abbrechen|×/i.test(b.innerText || ""));
    if (a) { a.click(); return true; } return false;
  });
}

// ============================================================
//  (0) SEMIS DE LA TROUPE PARTAGEE — Mitarbeiter, Baustellen, 2 maisons.
//  Reprend les noms canoniques de « LA TROUPE » (SZENARIEN-100-TERRAIN.md
//  l.1596-1603). NE SERA PAS RENDU (regle du mesureur : sol partage).
// ============================================================
export async function semerTroupe(page, o) {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `semis : session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "semis : Administrator actif au depart");

    // ---- Mitarbeiter (Stammdaten) ----
    const navStamm = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.ok(navStamm.ok, `semis : Stammdaten atteint${navStamm.ok ? "" : ` — ${navStamm.grund}`}`);
    if (navStamm.ok) {
      await o.attendre(1200);
      let c = await corps(page);
      const MA_TABLE_JS = `(() => {
        const titre = [...document.querySelectorAll(".sec-t")].find((e) => /^MITARBEITER\\s*\\(/.test((e.textContent||"").trim()));
        const sec = titre && titre.closest("section.sec");
        return sec ? sec.querySelector("table.tbl") : null;
      })()`;
      const compteLignes = () => page.evaluate((sel) => { const t = eval(sel); return t ? t.querySelectorAll("tbody tr").length : -1; }, MA_TABLE_JS);
      for (const nomComplet of ["P-MA-KOWALSKI (Tomasz Kowalski)", "P-MA-DUMITRU (Ionuț Dumitru)"]) {
        const idCourt = nomComplet.split(" ")[0];
        c = await corps(page);
        if (c.includes(idCourt)) { o.mesure(`semis_${idCourt}_deja_seme`, true); continue; }
        const avant = await compteLignes();
        const clicPlus = await klickText(page, "+ Mitarbeiter");
        o.ok(clicPlus, `semis : « + Mitarbeiter » se clique pour ${idCourt}`);
        await o.attendre(900);
        const apres = await compteLignes();
        if (apres > avant) {
          const rempli = await page.evaluate((nom, sel) => {
            const t = eval(sel);
            const rows = t.querySelectorAll("tbody tr");
            const derniere = rows[rows.length - 1];
            const input = derniere && derniere.querySelector("td input.inp.cell");
            if (!input) return false;
            const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
            setter.call(input, nom);
            input.dispatchEvent(new Event("input", { bubbles: true }));
            input.dispatchEvent(new Event("change", { bubbles: true }));
            input.dispatchEvent(new Event("blur", { bubbles: true }));
            return true;
          }, nomComplet, MA_TABLE_JS);
          o.ok(rempli, `semis : nom « ${nomComplet} » saisi`);
          await o.attendre(1200);
        }
        c = await corps(page);
        o.mesure(`semis_${idCourt}_lisible_apres`, c.includes(idCourt));
      }
    }

    // ---- Baustellen (Wochenplan, « + Baustelle ») ----
    const navPlan = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(navPlan.ok, `semis : Wochenplan atteint${navPlan.ok ? "" : ` — ${navPlan.grund}`}`);
    if (navPlan.ok) {
      await o.attendre(1200);
      for (const bst of ["P-S41-BAHNHOF-NORD", "P-S41-BRUECKE-SUED"]) {
        let cp = await corps(page);
        if (cp.includes(bst)) { o.mesure(`semis_${bst}_deja_seme`, true); continue; }
        const clicPlusB = await klickText(page, "＋ BAUSTELLE") || await klickText(page, "+ Baustelle");
        o.ok(clicPlusB, `semis : « + Baustelle » se clique pour ${bst}`);
        await o.attendre(700);
        const nomPose = await page.evaluate((val) => {
          const input = document.querySelector("input[placeholder*=austell], input[placeholder*=Name]");
          if (!input) return false;
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          setter.call(input, val);
          input.dispatchEvent(new Event("input", { bubbles: true }));
          input.dispatchEvent(new Event("change", { bubbles: true }));
          return true;
        }, bst);
        o.mesure(`semis_${bst}_nom_pose`, nomPose);
        await o.attendre(1200);
        cp = await corps(page);
        o.ok(cp.includes(bst), `semis : « ${bst} » lisible apres semis (present=${cp.includes(bst)})`);
      }
    }

    // ---- 2 maisons Unterkunft (P-UK-HAUS-LINDEN, P-UK-HAUS-ROSEN) ----
    await profilWechseln(page, o, "Administrator");
    const rU = await roleOuAdmin(page, o, "semis", "Unterkunft");
    const navUk = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Unterkunft");
    o.ok(navUk.ok, `semis : Unterkunft atteint${navUk.ok ? "" : ` — ${navUk.grund}`}`);
    if (navUk.ok) {
      await o.attendre(1200);
      await klickText(page, "🏠 Unterkünfte") || await klickText(page, "Unterkünfte");
      await o.attendre(900);
      const maisons = [
        { nom: "P-UK-HAUS-LINDEN", adresse: "Lindenweg 7, 31135 Hildesheim", plaetze: "8", kostenMonat: "1600" },
        { nom: "P-UK-HAUS-ROSEN", adresse: "Rosenstraße 21, 31139 Hildesheim", plaetze: "6", kostenMonat: "1200" },
      ];
      for (const m of maisons) {
        let cp = await corps(page);
        if (cp.includes(m.nom)) { o.mesure(`semis_${m.nom}_deja_seme`, true); continue; }
        const rempli = await page.evaluate((haus) => {
          const labelDe = (txt) => [...document.querySelectorAll("label")].find((l) => (l.textContent || "").trim().startsWith(txt));
          const setInput = (label, val) => {
            const l = labelDe(label); if (!l) return false;
            const el = l.querySelector("input,select,textarea"); if (!el) return false;
            // CLAUSE 459 — une JosanWahl est un BOUTON : le setter de
            // HTMLInputElement y poserait une propriete "value" que personne ne lit,
            // et ce poseur rendrait VRAI pour un geste qui n a rien fait. On LEVE,
            // avec le motif et le bon outil (_hauswahl.mjs).
            if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
              throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison (JosanWahl), pas un champ. "
                + "Sa valeur ne se pose pas par un setter : il faut ouvrir sa feuille et cliquer une option. "
                + "Appeler waehlen()/lireWahl() de scripts/v10/schirm/proben/_hauswahl.mjs.");
            }
            const proto = el.tagName === "SELECT" ? window.HTMLSelectElement.prototype : window.HTMLInputElement.prototype;
            const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
            setter.call(el, val);
            el.dispatchEvent(new Event("input", { bubbles: true }));
            el.dispatchEvent(new Event("change", { bubbles: true }));
            return true;
          };
          const r1 = setInput("Name", haus.nom);
          const r2 = setInput("Adresse", haus.adresse);
          const r3 = setInput("Plätze", haus.plaetze);
          const r4 = setInput("€/Monat", haus.kostenMonat);
          return { r1, r2, r3, r4 };
        }, m);
        o.mesure(`semis_${m.nom}_champs_remplis`, rempli);
        const clicAnlegen = await klickText(page, "Anlegen");
        o.ok(clicAnlegen, `semis : « Anlegen » se clique pour ${m.nom}`);
        await o.attendre(1200);
        cp = await corps(page);
        o.ok(cp.includes(m.nom), `semis : « ${m.nom} » lisible apres semis (present=${cp.includes(m.nom)})`);
      }
    }
    o.mesure("semis_bilan", { motif: "troupe partagee S41-S60 (Mitarbeiter, Baustellen, 2 maisons) — NON RENDUE (regle du mesureur, sol partage)" });
}
