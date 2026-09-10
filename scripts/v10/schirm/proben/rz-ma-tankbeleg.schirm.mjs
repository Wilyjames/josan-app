// ============================================================
//  VT2609 · KRAFTSTOFF — le Tankbeleg du Mitarbeiter (famille ma-tankbeleg,
//  profil mNN). MeineAnfragen.jsx#BelegUpload : montant saisi + pièce jointe,
//  sur l'Anfrage déjà libérée (« Freigegeben »). L'OCR n'est qu'un Vorschlag —
//  la saisie du Mitarbeiter fait foi (Wortlaut 17.07).
//
//  La pièce jointe est un PNG minuscule GÉNÉRÉ LOCALEMENT (aucun fichier du
//  dépôt, aucun secret) — Puppeteer l'attache par ElementHandle#uploadFile.
//
//  Même discipline que rz-ma-kraftstoff-anfrage : compte Mitarbeiter → langue
//  du compte (tt() traduit tout), donc AUCUN libellé traduit n'est cherché ;
//  la carte se retrouve par (nom du Mitarbeiter, Baustelle du monde), et son
//  propre constat de session (`verbunden`) remplace `anfang()`/`aufDerMaison`,
//  qui ne reconnaissent que la coquille `.side-nav` — jamais `nav.tabbar`
//  (BEFUNDE.jsonl, même défaut que rz-ma-kraftstoff-anfrage).
// ============================================================
import { writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { gestenLesen, gesteErgebnis, maName, baustelleName, hatBetrag, eur, warten, DATENSATZ } from "./_vt2609-kampagne.mjs";

async function verbunden(page, o) {
  await page.goto(o.base, { waitUntil: "networkidle2" });
  for (let i = 0; i < 50; i++) {
    const etat = await page.evaluate(() => ({
      form: !!document.querySelector("input[type=password]"),
      bar: !!document.querySelector(".side-nav") || !!document.querySelector("nav.tabbar"),
    }));
    if (etat.form) return { ok: false, grund: "formulaire de connexion — session non vivante" };
    if (etat.bar) return { ok: true };
    await warten(500);
  }
  return { ok: false, grund: "ni .side-nav ni nav.tabbar après 25 s" };
}

const cliquerNieme = (page, selecteurConteneur, index) => page.evaluate(({ sel, i }) => {
  const conteneur = document.querySelector(sel);
  if (!conteneur) return false;
  const b = [...conteneur.querySelectorAll(":scope > button")][i];
  if (!b) return false;
  b.scrollIntoView({ block: "center" }); b.click(); return true;
}, { sel: selecteurConteneur, i: index });

/** Un PNG 1×1 minuscule, écrit dans le dossier temporaire du système — jamais
 *  un fichier du dépôt, jamais un secret (contrat §4.3). */
const PNG_1PX = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=", "base64");
function belegPngEcrire(nr) {
  const p = join(tmpdir(), `vt2609-tankbeleg-${nr}-${Date.now()}.png`);
  writeFileSync(p, PNG_1PX);
  return p;
}

const anfrageDuMonde = (nr) => (DATENSATZ.kosten || []).find((k) => k.quelle === "kraftstoff" && k.nr === nr);

export const probe = {
  nom: "rz-ma-tankbeleg",
  braucht: "sitzung",
  origine: "VT2609 · famille ma-tankbeleg (Drehbuch, profil mNN) — MeineAnfragen.jsx#BelegUpload",
  joue: async (page, o) => {
    const v = await verbunden(page, o);
    o.ok(v.ok, `session Mitarbeiter connectée à l'écran${v.ok ? "" : " — " + v.grund}`);
    if (!v.ok) return;

    for (const g of gestenLesen()) {
      const { maId, nr, betrag } = g.params || {};
      const monde = anfrageDuMonde(nr);
      const bName = monde ? baustelleName(monde.baustelle) : null;
      try {
        const surAntraege = await cliquerNieme(page, "nav.tabbar", 4);
        if (!surAntraege) { gesteErgebnis(o, g, "BLOCKED", null, "nav.tabbar absent ou sans 5ᵉ bouton — l'écran Mitarbeiter n'est pas celui attendu"); continue; }
        await warten(900);
        const kfClique = await page.evaluate(() => {
          const b = [...document.querySelectorAll(".kf-entry")].find((x) => (x.innerText || "").trim().startsWith("⛽"));
          if (!b) return false;
          b.scrollIntoView({ block: "center" }); b.click(); return true;
        });
        if (!kfClique) { gesteErgebnis(o, g, "BLOCKED", null, "aucune tuile « ⛽ » (Kraftstoff) sur l'écran Anträge du Mitarbeiter"); continue; }
        await warten(900);
        // « Meine Anfragen » est le segment par défaut (seg==="liste") — on n'a
        // rien à cliquer de plus, sauf si un essai précédent a laissé « Neue
        // Anfrage » actif : le 1ᵉʳ bouton du segment le ramène toujours ici.
        await cliquerNieme(page, ".kf-bereich .seg2.wide", 0);
        await warten(900);

        // « Meine Anfragen » est DÉJÀ le fil du seul Mitarbeiter connecté — son
        // nom n'apparaît PAS sur sa propre carte (contrairement au Leitstand,
        // qui liste plusieurs personnes). La carte cherchée se retrouve donc
        // par la Baustelle du monde (si connue) et le formulaire .kf-beleg
        // (Tankbeleg fehlt) — jamais un libellé traduit (« Beleg fehlt » devient
        // « Reçu de carburant manquant » chez un compte francophone).
        const nom = maName(maId);
        const av = await page.evaluate(({ baustelle }) => {
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          const cartes = [...document.querySelectorAll(".kf-item")];
          const idx = cartes.findIndex((c) => {
            const t = n(c.innerText);
            return (!baustelle || t.includes(baustelle)) && !!c.querySelector(".kf-beleg");
          });
          return { idx, total: cartes.length, texte: idx >= 0 ? n(cartes[idx].innerText).slice(0, 400) : null };
        }, { baustelle: bName });
        o.mesure(`geste:${g.id}:carte`, av);
        if (av.idx < 0) { gesteErgebnis(o, g, "BLOCKED", av, `aucune carte${bName ? " « " + bName + " »" : ""} avec un formulaire de Tankbeleg (« Beleg fehlt ») pour ${nom} — l'Anfrage n'est peut-être pas encore libérée, ou le Beleg déjà déposé`); continue; }

        // La pièce jointe : ElementHandle#uploadFile (jamais un chemin du dépôt).
        const cartes = await page.$$(".kf-item");
        const carte = cartes[av.idx];
        const inputFichier = await carte.$(".kf-beleg input[type=file]");
        if (!inputFichier) { gesteErgebnis(o, g, "FAIL", av, "aucun input[type=file] dans le formulaire .kf-beleg de la carte"); continue; }
        const png = belegPngEcrire(nr);
        await inputFichier.uploadFile(png);
        await warten(600);

        // Le montant — la saisie du Mitarbeiter fait foi, jamais l'OCR.
        const montantPose = await page.evaluate(({ idx, betrag }) => {
          const c = document.querySelectorAll(".kf-item")[idx];
          const champ = c && c.querySelector(".kf-beleg input.kf-betrag");
          if (!champ) return false;
          const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
          setter.call(champ, String(betrag));
          champ.dispatchEvent(new Event("input", { bubbles: true }));
          champ.dispatchEvent(new Event("change", { bubbles: true }));
          return true;
        }, { idx: av.idx, betrag });
        if (!montantPose) { gesteErgebnis(o, g, "FAIL", av, "le champ « Betrag € » du Tankbeleg est introuvable"); continue; }
        await warten(400);

        const envoye = await page.evaluate((idx) => {
          const c = document.querySelectorAll(".kf-item")[idx];
          const b = c && c.querySelector(".kf-beleg .btn-prim.kf-beleg-send");
          if (!b || b.disabled) return false;
          b.scrollIntoView({ block: "center" }); b.click(); return true;
        }, av.idx);
        if (!envoye) { gesteErgebnis(o, g, "FAIL", null, "le bouton « Beleg senden » est introuvable ou désactivé"); continue; }

        // PASS : la carte relit le Beleg déposé (le formulaire .kf-beleg
        // disparaît, remplacé par .kf-belegok avec le montant) — on attend le
        // fait plutôt qu'un délai fixe.
        let apres = null, formulaireParti = false;
        for (let i = 0; i < 20; i++) {
          await warten(500);
          const lu = await page.evaluate((idx) => {
            const c = document.querySelectorAll(".kf-item")[idx];
            if (!c) return { texte: null, formulaireParti: false };
            return { texte: (c.innerText || "").replace(/\s+/g, " ").trim().slice(0, 400), formulaireParti: !c.querySelector(".kf-beleg") };
          }, av.idx);
          apres = lu.texte; formulaireParti = lu.formulaireParti;
          if (formulaireParti && apres && hatBetrag(apres, betrag)) break;
        }
        o.mesure(`geste:${g.id}:carte_apres`, { apres, formulaireParti });
        if (!formulaireParti || !apres || !hatBetrag(apres, betrag)) {
          gesteErgebnis(o, g, "FAIL", { apres, formulaireParti }, `la carte ne relit pas le Beleg de ${eur(betrag)} après l'envoi (10 s accordées)`);
          continue;
        }
        gesteErgebnis(o, g, "PASS", { carte: apres, beleg: eur(betrag), identifiant_ecran: `Mitarbeiter=${nom}${bName ? " · Baustelle=" + bName : ""}` });
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};
