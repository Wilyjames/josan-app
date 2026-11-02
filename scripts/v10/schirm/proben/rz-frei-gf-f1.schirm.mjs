// ============================================================
//  VT2609 · LOT F1 — LE SCHWARZES BRETT DE LA GESCHÄFTSFÜHRUNG (25.09),
//  RE-MESURÉ (11.09.2026).
//
//  `rz-frei-gf.schirm.mjs` (recette soeur du petit matin) rend FAIL sur ce
//  geste avec « l'annonce publiée ne se relit pas dans la liste », et son
//  `lu` dit `titre_publie: false`. Elle attend 1,5 s après « Veröffentlichen »
//  puis lit une fois. Or une écriture met sur ce staging plus de dix
//  secondes à se relire (mesuré le même soir sur la Freigabe du Lohn :
//  12,2 s), et REZEPTE §7.7 et §7.14 disent d'attendre le FAIT, pas un
//  délai. Même famille de rouge d'instrument que les deux gestes du Lohn.
//
//  CE QUE LA PHRASE DU DREHBUCH NOMME, ET QUI EST MESURÉ ICI, UN PAR UN :
//   ① l'annonce PUBLIÉE, relue dans la liste (`.an-liste .an-item`) ;
//   ② sa CIBLE, choisie dans le sélecteur « Zielgruppe » et relue ;
//   ③ sa PIÈCE JOINTE, déposée par le champ fichier caché et relue au
//     bouton « 📎 <nom> » de la carte (SchwarzesBrett.jsx l.374) ;
//   ④ l'accusé de lecture DEMANDÉ : la carte offre « gelesen & verstanden ✓ »
//     à qui est visé (l.408), et après le clic elle porte « gelesen ✓ » plus
//     le compteur de la Disposition.
//
//  Le fichier joint est écrit dans le dossier de travail des recettes
//  (scripts/v10/tmp) : une pièce jointe a besoin d'un vrai fichier, et il
//  porte la marque VT2609 pour le nettoyage.
// ============================================================
import { writeFileSync, existsSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { gestenLesen, gesteErgebnis, uhrSetzen, berlin, warten } from "./_vt2609-kampagne.mjs";
import { naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { aufFaktWarten, toasts, sektionsTitel, frageLesen, frageMitGrund } from "./rz-frei-f1-gemeinsam.mjs";
import { waehlen, wahlOptionenLesen } from "./_hauswahl.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const REPO = join(ICI, "..", "..", "..", "..");
const TMP = join(REPO, "scripts", "v10", "tmp");

const TITEL = "VT2609 Sicherheitsanweisung (Kampagne, 25.09)";
const TEXT = "Bitte bis Freitag lesen und bestaetigen. Anschlag der Kampagne VT2609.";

/** La carte de l'annonce dont le texte porte `titel`, telle qu'elle s'écrit. */
const karte = (page, titel) => page.evaluate((titel) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const l = [...document.querySelectorAll(".an-liste .an-item")];
  const c = l.find((x) => (x.innerText || "").includes(titel));
  if (!c) return null;
  return { texte: n(c.innerText).slice(0, 500),
    knoepfe: [...c.querySelectorAll("button")].map((b) => n(b.innerText)).filter(Boolean),
    hatDatei: [...c.querySelectorAll("button.linkbtn")].some((b) => (b.innerText || "").includes("📎")),
    gelesen: !!c.querySelector(".wchip.green") };
}, titel);

/** Clique un bouton de LA carte de l'annonce. */
const karteKnopf = (page, titel, motif) => page.evaluate(({ titel, motif }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const c = [...document.querySelectorAll(".an-liste .an-item")].find((x) => (x.innerText || "").includes(titel));
  if (!c) return { ok: false, grund: "carte de l'annonce absente" };
  const b = [...c.querySelectorAll("button")].find((x) => n(x.innerText).includes(motif) && !x.disabled);
  if (!b) return { ok: false, grund: `bouton « ${motif} » absent de la carte`, knoepfe: [...c.querySelectorAll("button")].map((x) => n(x.innerText)) };
  b.scrollIntoView({ block: "center" });
  b.click();
  return { ok: true };
}, { titel, motif });

async function gesteSchwarzesBrett(page, o, g) {
  const lu = {};
  await uhrSetzen(page, berlin(g.tag, (g.params || {}).stunde || "09:00"));
  await page.reload({ waitUntil: "domcontentloaded" });
  await warten(3400);
  const nav = await naviZu(page, o, "KOMMUNIKATION", "Mitteilungen");
  await warten(2200);
  if (!nav.ok) return { statut: "BLOCKED", lu: { sektionen: await sektionsTitel(page) }, grund: `écran « Mitteilungen » hors d'atteinte : ${nav.grund || nav.aktiv}` };
  lu.sektionen = await sektionsTitel(page);
  const formulaire = await page.evaluate(() => !!document.querySelector(".an-form input.inp"));
  if (!formulaire) return { statut: "BLOCKED", lu, grund: "l'écran Mitteilungen n'offre pas le formulaire du Schwarzes Brett (.an-form) sous ce profil" };

  // DEJA PUBLIEE PAR UN ESSAI PRECEDENT ? On ne republie jamais deux fois —
  // sauf si l'exemplaire en place est INCOMPLET (sans sa piece jointe) : le
  // geste se joue en entier ou pas du tout (contrat §8.4), donc on retire
  // l'exemplaire incomplet par son ✕ (motif obligatoire) et on republie.
  lu.karte_vorher = await karte(page, TITEL);
  if (lu.karte_vorher && !lu.karte_vorher.hatDatei) {
    const del = await karteKnopf(page, TITEL, "×");
    lu.loeschen_klick = del;
    if (del.ok) {
      await warten(900);
      lu.frage_loeschen = await frageLesen(page);
      lu.loeschen_motiv = await frageMitGrund(page, "VT2609 - exemplaire incomplet (sans piece jointe), republie aussitot");
      const parti = await aufFaktWarten(page, async () => ((await karte(page, TITEL)) ? null : true), 60);
      lu.loeschen_sekunden = parti.sekunden;
      lu.karte_vorher = await karte(page, TITEL);
    }
  }
  if (!lu.karte_vorher) {
    // ---------- ① le titre, le texte, la cible, la pièce jointe ----------
    lu.pose = await page.evaluate(({ titel, texte }) => {
      const setzen = (el, v) => {
        const proto = el.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
        el.focus();
        Object.getOwnPropertyDescriptor(proto, "value").set.call(el, v);
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
      };
      const f = document.querySelector(".an-form");
      if (!f) return { ok: false, grund: "formulaire absent" };
      const i = f.querySelector("input.inp");
      const t = f.querySelector("textarea.inp");
      if (!i || !t) return { ok: false, grund: "champ titre ou texte absent" };
      setzen(i, titel); setzen(t, texte);
      return { ok: true };
    }, { titel: TITEL, texte: TEXT });
    if (!lu.pose.ok) return { statut: "BLOCKED", lu, grund: `le formulaire du Schwarzes Brett n'a pas reçu sa saisie : ${lu.pose.grund}` };

    // 08.10.2026, audit 3 : « Zielgruppe » est une JosanWahl
    // (SchwarzesBrett.jsx l.254), plus un <select> : `select.inp` ne trouvait
    // rien et la cible manquait toujours au verdict. La cible du geste reste
    // la même : tout le monde, la PREMIÈRE option du catalogue (rang 0).
    {
      const ZIEL = { innerhalb: { sel: ".an-form", ohne: ".an-grund" }, index: 0 };
      const offert = await wahlOptionenLesen(page, ZIEL);
      const w = await waehlen(page, o, ZIEL, 0, { marke: "anschlag-zielgruppe" });
      lu.ziel = w.ok
        ? { ok: true, art: w.art, gewaehlt: w.text, offert: offert.ok ? offert.optionen.map((x) => x.text) : null }
        : { ok: false, art: w.art || null, grund: `sélecteur Zielgruppe : ${w.grund}` };
    }

    // La pièce jointe : un vrai fichier, déposé dans le champ caché.
    try { mkdirSync(TMP, { recursive: true }); } catch { /* déjà là */ }
    const datei = join(TMP, "vt2609-anschlag.txt");
    if (!existsSync(datei)) writeFileSync(datei, "VT2609 - piece jointe de l'anschlag du 25.09 (campagne).", "utf8");
    const champ = await page.$(".an-form input[type=file]");
    // `dateiWaehlen` comprime puis ECRIT le binaire (saveFile) avant de changer
    // le libelle du bouton : on attend le FAIT, jamais un delai (§7.14).
    const nomBouton = () => page.evaluate(() => {
      const b = [...document.querySelectorAll(".an-form button")].find((x) => (x.innerText || "").includes("📎"));
      return b ? String(b.innerText || "").replace(/\s+/g, " ").trim() : null;
    });
    lu.datei_vorher = await nomBouton();
    if (champ) {
      await champ.uploadFile(datei);
      const att = await aufFaktWarten(page, async () => {
        const t = await nomBouton();
        return t && t !== lu.datei_vorher ? t : null;
      }, 45);
      lu.datei_sekunden = att.sekunden;
      lu.datei_gewaehlt = att.wert || await nomBouton();
      lu.datei_toast = await toasts(page);
    } else lu.datei_gewaehlt = null;

    // ---------- la publication, puis L'ATTENTE DU FAIT ----------
    lu.klick = await page.evaluate(() => {
      const b = [...document.querySelectorAll(".an-form button.btn-prim")].find((x) => !x.disabled);
      if (!b) return { ok: false, grund: "bouton « Veröffentlichen » absent ou désactivé" };
      b.scrollIntoView({ block: "center" }); b.click(); return { ok: true };
    });
    if (!lu.klick.ok) return { statut: "BLOCKED", lu, grund: lu.klick.grund };
    const attente = await aufFaktWarten(page, () => karte(page, TITEL), 60);
    lu.sekunden_publikation = attente.sekunden;
    lu.toast = await toasts(page);
    lu.karte = attente.wert;
  } else {
    lu.karte = lu.karte_vorher;
    lu.schon_da = true;
  }
  if (!lu.karte) return { statut: "FAIL", lu, grund: `l'annonce « ${TITEL} » ne se relit pas dans la liste après ${lu.sekunden_publikation} s d'attente` };

  // ---------- ④ l'accusé de lecture ----------
  if (!lu.karte.gelesen) {
    lu.accuse_klick = await karteKnopf(page, TITEL, "gelesen & verstanden");
    if (!lu.accuse_klick.ok) return { statut: "FAIL", lu, grund: `la carte publiée n'offre pas « gelesen & verstanden ✓ » : ${lu.accuse_klick.grund}` };
    const attente2 = await aufFaktWarten(page, async () => {
      const k = await karte(page, TITEL);
      return k && k.gelesen ? k : null;
    }, 60);
    lu.sekunden_accuse = attente2.sekunden;
    lu.karte_nach_accuse = attente2.wert || await karte(page, TITEL);
  } else lu.karte_nach_accuse = lu.karte;

  const manque = [];
  if (!lu.karte) manque.push("l'annonce dans la liste");
  if (!(lu.ziel && lu.ziel.ok) && !lu.schon_da) manque.push("la cible (Zielgruppe)");
  if (!(lu.karte && lu.karte.hatDatei)) manque.push("la pièce jointe sur la carte publiée");
  if (!(lu.karte_nach_accuse && lu.karte_nach_accuse.gelesen)) manque.push("l'accusé de lecture « gelesen ✓ » après le clic");
  return { statut: manque.length ? "FAIL" : "PASS", lu,
    grund: manque.length ? `l'écran ne relit pas : ${manque.join(" ; ")}` : "" };
}

export const probe = {
  nom: "rz-frei-gf-f1",
  braucht: "sitzung",
  origine: "VT2609 · lot F1, le geste libre du 25.09 de la Geschäftsführung re-mesuré",
  joue: async (page, o) => {
    const gesten = gestenLesen();
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session Geschäftsführung connectée${maison.ok ? "" : " — " + maison.grund}`);
    if (!maison.ok) { for (const g of gesten) gesteErgebnis(o, g, "BLOCKED", null, "session absente : " + maison.grund); return; }
    for (const g of gesten) {
      try {
        const r = await gesteSchwarzesBrett(page, o, g);
        gesteErgebnis(o, g, r.statut, r.lu === undefined ? null : r.lu, r.grund || "");
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 300));
      }
    }
  },
};
