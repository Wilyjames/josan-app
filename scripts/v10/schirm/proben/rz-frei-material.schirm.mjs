// ============================================================
//  VT2609 · GESTES LIBRES — MATERIAL (11.09.2026, joués à la main).
//  Quatre sous-faits (FREIE-GESTEN.md) : rueckgaben, nachbestellung,
//  verlust-schaden, anker. Sonde jetable (REZEPTE.md §8.2), ordre
//  chronologique, une seule session.
//
//  08.10.2026 (LAUF 3) — L'AIGUILLAGE PAR IDENTIFIANT ÉCRIT NE TROUVAIT PLUS
//  RIEN (`parId["2026-09-26|material|3"]`), et chacun des trois blocs posait
//  son horloge sur une date de septembre ÉCRITE. Les blocs s'appellent par
//  leur sous-fait, et l'horloge se pose au jour du geste.
//
//  11.09.2026 (groupe F4, deuxième passe) — DEUX RÈGLES AJOUTÉES :
//   ① L'horloge se pose ET la page se RECHARGE (§7.16 : on attend d'abord
//      que les écritures en vol soient parties). Sans rechargement, l'écran
//      Material garde les listes montées à l'heure précédente.
//   ② LE SOUS-FAIT « verlust-schaden » NE REPOSE RIEN. Les trois faits qu'il nomme (Verlust du
//      Werkzeugkoffer sur B06, Verlust des Funkgeräte sur B04, Schaden de
//      l'ATWS-Set sur B03) sont des gestes de FAMILLE déjà joués : le
//      registre porte « mat-verlust · Funkgerät B04 · PASS », « mat-verlust ·
//      Werkzeugkoffer B06 · FAIL » et « ma-rueckgabe · M11 rend 1 × ATWS-Set
//      (B03) DEFEKT (Schaden), photo · PASS ». Les reposer compterait deux
//      fois la perte, c'est-à-dire de l'argent que l'oracle attend une seule
//      fois (§7.10). Le geste libre RELIT le Journal, et joue les trois cas
//      limites du scan que le Drehbuch ajoute (code inconnu, double scan,
//      caméra indisponible) par la porte du scanner (MaterialScan.jsx).
// ============================================================
import { gestenLesen, gesteErgebnis, feld, klick, texte, warten, schreibungenAbwarten, berlin } from "./_vt2609-kampagne.mjs";
import { anfang } from "./_vt2609-gemeinsam.mjs";
import { naviZu } from "./_a9-navi.mjs";
import { gesteSpielen } from "./_vt2609-l3-anker.mjs";
import { sousFaitInconnu } from "./_vt2609-l3-recours-verdikt.mjs";
import { eindeutig, PERIODE } from "./_vt2609-l3-recours.mjs";

async function tabKlick(page, label) {
  return page.evaluate((label) => {
    const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const b = [...document.querySelectorAll(".plan-toolbar .seg2 button, .seg2 button")].find((x) => nu(x.innerText).includes(label));
    if (!b) return false;
    b.scrollIntoView({ block: "center" }); b.click(); return true;
  }, label);
}
async function modalFermer(page) {
  return page.evaluate(() => { const b = document.querySelector(".modal-bg .m-x"); if (b) { b.click(); return true; } return false; });
}
const toasts = (page) => page.evaluate(() => [...document.querySelectorAll(".toast")]
  .map((e) => (e.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean).slice(0, 6));
/** Les onglets de l'écran Material, avec LEUR compteur : « ✅ Prüfung (3) »,
 *  « 🤖 Vorschläge (2) ». Un zéro lu dans une liste ne prouve rien tant que
 *  l'onglet lui-même n'a pas dit combien il en porte (§7.17 : le compteur se
 *  mesure, il ne tranche pas — mais il sépare « rien à faire » de « mal visé »). */
const onglets = (page) => page.evaluate(() => [...document.querySelectorAll(".seg2 button")]
  .map((b) => ({ t: (b.innerText || "").replace(/\s+/g, " ").trim(), actif: b.classList.contains("on") })));

/** Le jour du geste : écritures en vol vidées, horloge posée, page rechargée,
 *  écran Material-QR repris. */
async function jour(page, o, iso) {
  await schreibungenAbwarten(page, 60);
  await page.evaluate((z) => window.__josanUhr && window.__josanUhr.setzen(z), iso);
  await page.reload({ waitUntil: "domcontentloaded" });
  await warten(3500);
  const nav = await naviZu(page, o, "PLANUNG", "Material-QR");
  await warten(2000);
  return nav.ok;
}

export const probe = {
  nom: "rz-frei-material",
  braucht: "sitzung",
  origine: "VT2609 · gestes libres, profil material (FREIE-GESTEN.md, joué à la main)",
  joue: async (page, o) => {
    const gesten = gestenLesen();
    // LE GESTE SE TROUVE PAR SON SOUS-FAIT, jamais par son identifiant.
    const parSousFait = {};
    for (const g of gesten) { const w = (g.params || {}).was; if (w) (parSousFait[w] = parSousFait[w] || []).push(g); }
    const unDe = (was) => {
      const l = parSousFait[was] || [];
      if (!l.length) return null;
      const e = eindeutig(l, `geste « ${was} »`, (x) => x.id);
      if (!e.ok) { for (const g of l) gesteErgebnis(o, g, "BLOCKED", { was }, e.grund); return null; }
      return e.wahl;
    };
    // 09.10.2026, audit 4 : le décalage s'écrivait « +02:00 » en dur, l'heure
    // d'été ; la fenêtre du LAUF 3 (26.11 au 09.12) est en heure d'hiver, et
    // l'horloge tombait une heure à côté. `berlin()` lit le décalage à la date.
    const instant = (g, repli) => berlin(g.tag, (g.params || {}).stunde || repli);
    if (!(await anfang(page, o))) { for (const g of gesten) gesteErgebnis(o, g, "BLOCKED", null, "session absente"); return; }
    const nav = await naviZu(page, o, "PLANUNG", "Material-QR");
    o.ok(nav.ok, `écran Material-QR atteint${nav.ok ? "" : " — " + nav.grund}`);
    if (!nav.ok) { for (const g of gesten) gesteErgebnis(o, g, "BLOCKED", null, `écran Material-QR non atteint : ${nav.grund}`); return; }
    await warten(1800);

    // ============================================================
    //  SOUS-FAIT « rueckgaben » — Rückgaben, Teilrückgabe, refus/photo,
    //  Vorschlag rueckgabe_faellig.
    // ============================================================
    const g6 = unDe("rueckgaben");
    if (g6) {
      try {
        if (!(await jour(page, o, instant(g6, "18:00")))) { gesteErgebnis(o, g6, "BLOCKED", null, `écran Material-QR non repris au ${g6.tag}`); }
        else {
          await tabKlick(page, "Prüfung");
          await warten(2000);
          o.mesure(`geste:${g6.id}:onglets`, await onglets(page));
          // 09.10.2026, audit 4 : « Foto » se lisait dans « Foto wird geladen »
          // et « Foto nicht verfügbar » (PruefFoto) : une carte SANS photo
          // passait pour une carte avec. La photo relue est l'image
          // `.mat-pruef-foto`, et on lui laisse le temps de charger.
          const lireCartes = () => page.evaluate(() => {
            const n = (s) => (s || "").replace(/\s+/g, " ").trim();
            return [...document.querySelectorAll(".mat-pruef-grid article")].map((c, i) => ({ i, texte: n(c.innerText).slice(0, 350), aPhoto: !!c.querySelector("img.mat-pruef-foto"), laedt: !!c.querySelector(".mat-laedt") }));
          });
          let cartes = await lireCartes();
          for (let i = 0; i < 20 && cartes.some((c) => c.laedt); i++) { await warten(500); cartes = await lireCartes(); }
          o.mesure(`geste:${g6.id}:pruefung_cartes`, cartes);

          // ============================================================
          //  09.10.2026, AUDIT 4 DU LAUF 3 : LE REFUS N'ARRIVAIT JAMAIS.
          //  Trois fautes l'une sur l'autre (MaterialVerfolgung.jsx, onglet
          //  Prüfung) : le motif était cherché par « Grund », que ni le label
          //  ni le placeholder (« Warum wird die Rückgabe abgelehnt? ») ne
          //  portent ; la confirmation était cherchée par « Ablehnen » alors
          //  que le bouton dit « Ablehnung senden », et `klick` tombait sur le
          //  « × Ablehnen » de la PREMIÈRE carte, qui REFERME le champ ; enfin
          //  le verdict lisait le clic, pas la décision. Et la carte refusée
          //  était la première de la liste, quelle qu'elle soit : refuser une
          //  Rückgabe laisse l'homme DÉBITEUR du matériel, ce n'est pas un
          //  tirage au sort. Désormais : la carte se choisit par ce que le
          //  geste nomme (`artikel`, `ma`), ou elle est SEULE ; le bouton
          //  « Ablehnen » attend la photo (il reste éteint tant qu'elle
          //  charge) ; motif et envoi se font DANS la carte ; et le refus se
          //  relit dans « Zuletzt entschieden » (puce « abgelehnt » et motif).
          // ============================================================
          const pg = g6.params || {};
          const MOTIF = `VT2609 ${g6.tag} — Rückgabe nicht plausibel, bitte erneut vorbeibringen`;
          let refus = null;
          const candidates = cartes.filter((c) => (!pg.artikel || c.texte.includes(pg.artikel)) && (!pg.ma || c.texte.includes(pg.ma)));
          if (cartes.length && candidates.length !== 1) {
            refus = { ouvert: false, grund: candidates.length
              ? `${candidates.length} Rückgaben attendent la Prüfung et le geste ne dit pas laquelle refuser (paramètres « artikel », « ma ») : refuser laisse l'homme débiteur, on ne tire pas au sort`
              : `aucune carte en Prüfung ne porte « ${pg.artikel || ""} ${pg.ma || ""} »` };
          }
          const cible = !refus && candidates.length === 1 ? candidates[0] : null;
          if (cible) {
            // L'entête de la carte (« 📦 <Artikel> ») et le nom de l'homme
            // désignent la carte au tour suivant, jamais son rang.
            const marque = await page.evaluate((i) => {
              const n = (s) => (s || "").replace(/\s+/g, " ").trim();
              const c = [...document.querySelectorAll(".mat-pruef-grid article")][i];
              return c ? n((c.querySelector(".kf-item-t") || {}).innerText) + "|" + n((c.querySelector(".kf-item-z") || {}).innerText) : null;
            }, cible.i);
            // Un seul aller-retour par acte, la carte retrouvée par sa marque
            // à chaque fois (React peut l'avoir remontée entre deux).
            const dansCarte = (acte, arg) => page.evaluate(({ marque, acte, arg }) => {
              const n = (s) => (s || "").replace(/\s+/g, " ").trim();
              const c = [...document.querySelectorAll(".mat-pruef-grid article")].find((x) =>
                n((x.querySelector(".kf-item-t") || {}).innerText) + "|" + n((x.querySelector(".kf-item-z") || {}).innerText) === marque);
              if (!c) return { ok: false, grund: "la carte visée a quitté la liste" };
              const rouges = [...c.querySelectorAll(".kf-lt-akt button.btn-mini.red")];
              if (acte === "ouvrir") {
                if (c.querySelector("input.inp")) return { ok: true, deja: true };
                const b = rouges[0];
                if (!b || b.disabled) return { ok: false, grund: "bouton « Ablehnen » de la carte absent ou éteint (photo non chargée) après 15 s" };
                b.click(); return { ok: true };
              }
              if (acte === "motif") {
                const el = c.querySelector("input.inp");
                if (!el) return { ok: false, grund: "champ « Warum wird die Rückgabe abgelehnt? » absent de la carte" };
                const st = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
                el.focus(); st.call(el, arg);
                el.dispatchEvent(new Event("input", { bubbles: true }));
                return { ok: true, gelesen: el.value };
              }
              // « Ablehnung senden » est le SECOND bouton rouge de la carte,
              // sous le champ ; il reste éteint tant que le motif est vide
              // (garde de l'app, respectée et non forcée).
              const b = rouges[1];
              if (!b) return { ok: false, grund: "bouton « Ablehnung senden » absent de la carte" };
              if (b.disabled) return { ok: false, grund: "bouton « Ablehnung senden » éteint alors que le motif est posé" };
              b.click(); return { ok: true };
            }, { marque, acte, arg: arg === undefined ? null : arg });
            let ouvert = { ok: false, grund: "bouton « Ablehnen » non essayé" };
            for (let i = 0; i < 30 && !ouvert.ok; i++) {
              ouvert = await dansCarte("ouvrir");
              if (!ouvert.ok) await warten(500);
            }
            await warten(600);
            const motifPose = ouvert.ok ? await dansCarte("motif", MOTIF) : null;
            await warten(500);
            const confirme = motifPose && motifPose.ok ? await dansCarte("senden") : null;
            // Relecture : la décision, pas le clic. La carte doit quitter la
            // Prüfung et paraître dans « Zuletzt entschieden » avec la puce
            // « abgelehnt » et le motif posé.
            let entschieden = null;
            if (confirme && confirme.ok) {
              const art = String(marque || "").split("|")[0];
              for (let i = 0; i < 24 && !entschieden; i++) {
                await warten(500);
                entschieden = await page.evaluate(({ art, motif }) => {
                  const n = (s) => (s || "").replace(/\s+/g, " ").trim();
                  const z = [...document.querySelectorAll(".kf-liste .kf-item")].find((x) =>
                    n((x.querySelector(".kf-item-t") || {}).innerText) === art && n(x.innerText).includes(motif));
                  return z ? n(z.innerText).slice(0, 250) : null;
                }, { art, motif: MOTIF });
              }
            }
            refus = { cible: cible.texte, marque, ouvert, motifPose, confirme, entschieden, toast: await toasts(page) };
          }
          o.mesure(`geste:${g6.id}:refus`, refus);

          await tabKlick(page, "Vorschläge");
          await warten(2000);
          const vorschlaege = await page.evaluate(() => {
            const n = (s) => (s || "").replace(/\s+/g, " ").trim();
            return [...document.querySelectorAll(".mat-vorschlag-card")].map((c) => n(c.innerText).slice(0, 300));
          });
          o.mesure(`geste:${g6.id}:vorschlaege`, { onglets: null, liste: vorschlaege });
          const rueckFaellig = vorschlaege.findIndex((v) => /Rückgabe fällig/i.test(v));

          const lu = { cartes_pruefung: cartes.length, avec_photo: cartes.filter((c) => c.aPhoto).length, refus, vorschlag_rueckgabe_faellig_vu: rueckFaellig >= 0, vorschlaege: vorschlaege.slice(0, 6) };
          // Le refus compte quand la DÉCISION se relit, pas quand le clic part.
          const refusOk = !!(refus && refus.entschieden);
          const photoOk = cartes.length > 0 && cartes.some((c) => c.aPhoto);
          if (refusOk && photoOk && rueckFaellig >= 0) {
            gesteErgebnis(o, g6, "PASS", lu);
          } else if (!cartes.length) {
            gesteErgebnis(o, g6, "BLOCKED", lu, `aucune Rückgabe n'attend la Prüfung au ${g6.tag} : rien à accepter, rien à refuser, aucune photo à relire. Les Rückgaben du monde sont des gestes de la famille ma-rueckgabe (l'homme rend, le Material accepte) et le registre les porte aux 30.09 et 01.10 ; ${vorschlaege.length} Vorschlag(s) ouvert(s) ce jour-là, dont « Rückgabe fällig » : ${rueckFaellig >= 0}`);
          } else {
            gesteErgebnis(o, g6, "BLOCKED", lu, `${cartes.length} carte(s) en Prüfung ; photo relue : ${photoOk} ; refus posé et relu : ${refusOk}${refus && refus.grund ? ` (${refus.grund})` : ""} ; Vorschlag « Rückgabe fällig » vu : ${rueckFaellig >= 0}. La Teilrückgabe n'est pas un écran à part : c'est la même porte avec une Menge moindre, elle se joue côté Mitarbeiter (famille ma-rueckgabe)`);
          }
        }
      } catch (e) { gesteErgebnis(o, g6, "FAIL", null, String((e && e.message) || e).slice(0, 200)); }
    }

    // ============================================================
    //  SOUS-FAIT « nachbestellung » — Nachbestellung ; Vorschlag
    //  nachbestellen ; Aushang.
    // ============================================================
    const g7 = unDe("nachbestellung");
    if (g7) {
      try {
        if (!(await jour(page, o, instant(g7, "18:00")))) { gesteErgebnis(o, g7, "BLOCKED", null, `écran Material-QR non repris au ${g7.tag}`); }
        else {
          await tabKlick(page, "Vorschläge");
          await warten(2000);
          const vorschlaege = await page.evaluate(() => {
            const n = (s) => (s || "").replace(/\s+/g, " ").trim();
            return [...document.querySelectorAll(".mat-vorschlag-card")].map((c) => n(c.innerText).slice(0, 300));
          });
          o.mesure(`geste:${g7.id}:vorschlaege`, { onglets: await onglets(page), liste: vorschlaege });
          const idxNach = vorschlaege.findIndex((v) => /Nachbestellen|nachbestellen/i.test(v));
          let nachbestellung = null;
          if (idxNach >= 0) {
            const av = vorschlaege[idxNach];
            const clic = await page.evaluate((i) => {
              const c = [...document.querySelectorAll(".mat-vorschlag-card")][i];
              const b = c && [...c.querySelectorAll("button")].find((x) => /Übernehmen|Prozess öffnen|Nachbestellen/i.test(x.innerText || ""));
              if (!b || b.disabled) return false; b.scrollIntoView({ block: "center" }); b.click(); return true;
            }, idxNach);
            await warten(2000);
            nachbestellung = { avant: av, clic, toast: await toasts(page),
              modal: await page.evaluate(() => { const m = document.querySelector(".modal-bg .modal"); return m ? (m.innerText || "").replace(/\s+/g, " ").trim().slice(0, 400) : null; }) };
            await modalFermer(page);
          }
          o.mesure(`geste:${g7.id}:nachbestellung`, nachbestellung);

          // Aushang : le rôle material a-t-il seulement la porte du Schwarzes
          // Brett dans son menu ? (src/lib/roles.js VUES.material : pas
          // d'entrée « anschlaege » — vérifié dans le code avant de jouer.)
          const navAushang = await naviZu(page, o, "KOMMUNIKATION", "Schwarzes Brett");
          o.mesure(`geste:${g7.id}:aushang_nav`, navAushang);
          await naviZu(page, o, "PLANUNG", "Material-QR");
          await warten(1200);

          const lu = { vorschlaege: vorschlaege.slice(0, 6), nachbestellung, aushang_nav: navAushang };
          if (idxNach >= 0 && navAushang.ok) {
            gesteErgebnis(o, g7, "PASS", lu, "");
          } else if (idxNach < 0) {
            gesteErgebnis(o, g7, "BLOCKED", lu, `aucun Vorschlag « Nachbestellen » n'est ouvert au ${g7.tag} (${vorschlaege.length} Vorschlag(s) en tout) : rien à traiter ; et l'Aushang (Schwarzes Brett) n'est pas au menu du profil material (${navAushang.grund || navAushang.aktiv}), conforme à la matrice des droits — la porte n'existe pas pour ce rôle, ce n'est pas un défaut`);
          } else {
            gesteErgebnis(o, g7, "BLOCKED", lu, `Vorschlag « Nachbestellen » traité (clic ${nachbestellung && nachbestellung.clic}) — mais l'Aushang (Schwarzes Brett) n'est pas accessible au profil material (${navAushang.grund || navAushang.aktiv}), conforme à la matrice des droits : la porte n'existe pas pour ce rôle`);
          }
        }
      } catch (e) { gesteErgebnis(o, g7, "FAIL", null, String((e && e.message) || e).slice(0, 200)); }
    }

    // ============================================================
    //  SOUS-FAIT « verlust-schaden » — Verlust Werkzeugkoffer (B06),
    //  Funkgeräte (B04) ; Schaden ATWS-Set (B03) ; double scan < 10 s ;
    //  code inconnu ; caméra indisponible.
    //
    //  Les trois premiers faits se RELISENT au Journal (familles déjà jouées,
    //  voir l'en-tête) ; les trois cas limites du scan se jouent par la porte
    //  du scanner et sa saisie manuelle (MaterialScan.jsx l.78 `manuell`).
    // ============================================================
    const g9 = unDe("verlust-schaden");
    if (g9) {
      try {
        if (!(await jour(page, o, instant(g9, "18:00")))) { gesteErgebnis(o, g9, "BLOCKED", null, `écran Material-QR non repris au ${g9.tag}`); }
        else {
          await tabKlick(page, "Journal");
          await warten(2200);
          o.mesure(`geste:${g9.id}:onglets`, await onglets(page));
          const journal = await page.evaluate(() => {
            const n = (s) => (s || "").replace(/\s+/g, " ").trim();
            return [...document.querySelectorAll("table.mv-journal tbody tr")].map((tr) => n(tr.innerText).slice(0, 220));
          });
          // 11.09.2026 (F4) — LE MOT « VERLUST » EST AUSSI SUR UN BOUTON. Chaque
          // ligne d'Ausgabe du Journal porte ses actions en toutes lettres
          // (« ↩ Storno ✎ Menge ✖ Verlust 💥 Schaden 🗑 ») : chercher « Verlust »
          // dans la ligne attrapait l'AUSGABE du Werkzeugkoffer et la faisait
          // passer pour sa perte. Un état se lit dans son mot d'état (« verloren »,
          // « defekt »), jamais dans un bouton qui le propose (leçon du faux vert
          // du pictogramme, 11.09).
          // 09.10.2026, audit 4 : une ligne du LAUF 2 (septembre) au même
          // article et à la même Baustelle ne prouve rien pour le LAUF 3. La
          // ligne commence par son instant (`berlinZeit`, « JJ.MM.AAAA, hh:mm ») ;
          // seule compte une ligne datée dans la fenêtre du lauf, jusqu'au
          // jour du geste compris.
          const LAUF_VON = (g9.params || {}).laufVon || PERIODE.von;
          const imLauf = (l) => {
            const m = /^(\d{2})\.(\d{2})\.(\d{4})/.exec(l);
            if (!m) return false;
            const iso = `${m[3]}-${m[2]}-${m[1]}`;
            return iso >= LAUF_VON && iso <= g9.tag;
          };
          const lire = (mots) => journal.find((l) => imLauf(l) && mots.every((m) => l.includes(m))) || null;
          const faits = {
            verlust_werkzeugkoffer_b06: lire(["Werkzeugkoffer", "B06", "verloren"]),
            verlust_funkgeraet_b04: lire(["Funkgerät", "B04", "verloren"]),
            schaden_atws_b03: lire(["ATWS", "B03", "defekt"]),
          };
          o.mesure(`geste:${g9.id}:journal`, { zeilen: journal.length, faits });

          // Les trois cas limites du scan, par la porte du scanner.
          const scanOuvrir = async () => {
            const ok = await page.evaluate(() => {
              const b = [...document.querySelectorAll("button")].find((x) => /scannen|Scan/i.test(x.innerText || "") && !x.disabled);
              if (!b) return false; b.scrollIntoView({ block: "center" }); b.click(); return true;
            });
            await warten(1500);
            return ok && await page.evaluate(() => !!document.querySelector(".modal-bg .modal"));
          };
          const scanTippen = async (code) => page.evaluate((c) => {
            const el = document.querySelector(".modal-bg .modal input.inp");
            if (!el) return false;
            const st = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
            el.focus(); st.call(el, c);
            el.dispatchEvent(new Event("input", { bubbles: true }));
            const b = [...document.querySelectorAll(".modal-bg .modal button")].find((x) => /Öffnen/i.test(x.innerText || "") && !x.disabled);
            if (!b) return "bouton Öffnen désactivé";
            b.click(); return true;
          }, code);

          const scan = { ouvert: await scanOuvrir() };
          if (scan.ouvert) {
            scan.kamera_knopf = await page.evaluate(() => {
              const b = [...document.querySelectorAll(".modal-bg .modal button")].find((x) => /Kamera-Scanner/i.test(x.innerText || ""));
              return b ? (b.innerText || "").replace(/\s+/g, " ").trim() : null;
            });
            scan.barcode_detector = await page.evaluate(() => typeof window.BarcodeDetector !== "undefined");
            // ① code inconnu
            scan.code_inconnu_saisi = await scanTippen("M-ZZZZZZ");
            await warten(2000);
            scan.code_inconnu_toast = await toasts(page);
            // ② caméra indisponible : le bouton n'existe que si le navigateur
            //    sait lire un QR ; sinon l'écran ne propose QUE la saisie.
            if (scan.kamera_knopf) {
              await page.evaluate(() => { const b = [...document.querySelectorAll(".modal-bg .modal button")].find((x) => /Kamera-Scanner/i.test(x.innerText || "")); if (b) b.click(); });
              await warten(3000);
              scan.kamera_toast = await toasts(page);
            }
            await modalFermer(page);
            await warten(800);
          }
          o.mesure(`geste:${g9.id}:scan`, scan);

          const nFaits = Object.values(faits).filter(Boolean).length;
          const codeInconnuOk = !!(scan.code_inconnu_toast || []).some((t) => /Kein Artikel zu diesem Code/i.test(t));
          const kameraOk = !!(scan.kamera_toast || []).some((t) => /Kamera nicht verfügbar/i.test(t));
          const lu = { faits, scan: { ouvert: scan.ouvert, barcode_detector: scan.barcode_detector, kamera_knopf: scan.kamera_knopf, code_inconnu: scan.code_inconnu_toast, kamera: scan.kamera_toast }, code_inconnu_lu: codeInconnuOk, kamera_lue: kameraOk };
          if (nFaits === 3 && codeInconnuOk && kameraOk) {
            gesteErgebnis(o, g9, "PASS", lu, "");
          } else {
            const manque = [];
            if (!faits.verlust_werkzeugkoffer_b06) manque.push("le Verlust du Werkzeugkoffer sur B06 ne se relit pas au Journal (son geste de famille mat-verlust est FAIL au registre du 30.09, même motif)");
            if (!faits.verlust_funkgeraet_b04) manque.push("le Verlust des Funkgeräte sur B04 ne se relit pas au Journal");
            if (!faits.schaden_atws_b03) manque.push("le Schaden de l'ATWS-Set sur B03 ne se relit pas au Journal");
            if (!codeInconnuOk) manque.push(`le refus d'un code inconnu ne se relit pas (${JSON.stringify(scan.code_inconnu_toast || null)})`);
            if (!kameraOk) manque.push(scan.barcode_detector
              ? "le message « Kamera nicht verfügbar » ne s'affiche pas"
              : "le navigateur du lanceur n'a pas de lecteur de QR (window.BarcodeDetector absent) : l'écran ne rend alors AUCUN bouton de caméra, donc jamais le message « Kamera nicht verfügbar » — ce cas limite demande un navigateur qui sait lire un QR sans caméra branchée");
            manque.push("le double scan en moins de 10 s n'est pas jouable par la saisie manuelle : la garde vit dans une ref du composant du scanner (MaterialScan.jsx l.28, fenêtre de 5 s et non 10 s) et le premier code reconnu FERME la fenêtre (onErkannt → setScan(false)) ; la ref meurt avec elle, et le second code repart de zéro. Il faut deux images d'une vraie caméra");
            gesteErgebnis(o, g9, "BLOCKED", lu, `${nFaits}/3 faits du Drehbuch relus au Journal (aucun n'est reposé : ce sont des gestes de famille, les reposer compterait deux fois la perte). Manque : ${manque.join(" ; ")}`);
          }
        }
      } catch (e) { gesteErgebnis(o, g9, "FAIL", null, String((e && e.message) || e).slice(0, 200)); }
    }

    // ============================================================
    //  CE QUI RESTE : LES AUTRES SOUS-FAITS, ET AUCUN SILENCE.
    // ============================================================
    const joues = new Set([g6, g7, g9].filter(Boolean).map((g) => g.id));
    const connusIci = ["rueckgaben", "nachbestellung", "verlust-schaden"];
    for (const g of gesten) {
      if (joues.has(g.id)) continue;
      const p = g.params || {};
      if (connusIci.includes(p.was)) continue; // déjà refusé par `unDe`, motif nommé
      try {
        if (p.was === "anker") await gesteSpielen(page, o, g, { stunde: p.stunde || "09:00" });
        else sousFaitInconnu(o, g, "rz-frei-material");
      } catch (e) { gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200)); }
    }

    o.mesure("schreibungen_am_ende", await schreibungenAbwarten(page, 90));
  },
};
