// ============================================================
//  VT2609 · LA VERWALTUNG RENOUVELLE LE DOCUMENT QUI EXPIRE.
//
//  CE QUE CETTE RECETTE JOUE, ET POURQUOI ELLE EXISTE. REZEPTE §7, décision 21
//  (1) du 11.09.2026, prise sur ordre de Wilfrid : « M06 et M12 : la Verwaltung
//  renouvelle le document le jour de l'expiration (geste libre, §7.20), plan et
//  oracle inchangés. » Le monde fait expirer le document obligatoire n°1 de M06
//  le 30.09 et le n°2 de M12 le 04.10 — c'est VOULU (datensatz.json,
//  `dokumente.ablaufend` : « expire au milieu de la fenêtre »).
//
//  CE QUE SON ABSENCE A COÛTÉ. Le renouvellement avait été joué lors d'une
//  campagne précédente, puis effacé par un nouveau semis du staging. Personne ne
//  l'a rejoué. Résultat au rejeu du 12.09 : l'app refuse de planifier M06, à
//  juste titre, et SIX rouges en découlent — trois refus de Schicht côté
//  Einsatzleitung (01, 02, 03.10) et trois « zone anw absente de la carte » côté
//  M06 (02, 03, 04.10), pour des journées qu'il ne pouvait pas travailler.
//  L'app avait raison de bout en bout ; c'est le geste décidé qui manquait.
//
//  LE GESTE, TEL QUE LE DÉPÔT LE DÉCRIT LUI-MÊME. `dokumentSpeichern`
//  (verwaltung/repository.js:653) nomme ce cas « le geste courant : le BÜP a été
//  refait, on saisit la nouvelle date ». On rouvre donc le document existant par
//  son crayon `✎` (VerwaltungBereich.jsx:908, `setForm({...d})`), on pose la
//  nouvelle échéance, on enregistre. Et on s'assure de la pastille : un document
//  « noch nicht kontrolliert » BLOQUE la planification tout autant qu'un document
//  expiré (repository.js:670).
//
//  IDEMPOTENTE PAR CONSTRUCTION. Si l'échéance est déjà postérieure au jour du
//  geste ET la pastille verte, elle ne touche à rien et rend PASS. La leçon du
//  soir (une recette qui écrit relit d'abord son fait) vaut ici plus qu'ailleurs :
//  un second renouvellement poserait une seconde date sans que rien ne le dise.
// ============================================================
import { gestenLesen, gesteErgebnis, maName, warten } from "./_vt2609-kampagne.mjs";
import { anfang } from "./_vt2609-gemeinsam.mjs";
import { naviZu } from "./_a9-navi.mjs";

/** Les deux renouvellements décidés, avec le jour où ils se jouent et la
 *  nouvelle échéance. Un an, comme un document refait. */
const ERNEUERUNGEN = [
  { maId: "m06", tag: "2026-09-30", alteAblauf: "2026-09-30", neueAblauf: "2027-09-30" },
  { maId: "m12", tag: "2026-10-04", alteAblauf: "2026-10-04", neueAblauf: "2027-10-04" },
];

const n = (s) => String(s || "").replace(/\s+/g, " ").trim();

/** Choisit la ligne de cet homme dans la matrice (`tr.vw-ma-zeile`,
 *  VerwaltungBereich.jsx:342) : le clic pose `maId` et ouvre son dossier. */
const maWaehlen = (page, nom) => page.evaluate((nom) => {
  const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const tr = [...document.querySelectorAll("tr.vw-ma-zeile")].find((x) => nn(x.innerText).includes(nom));
  if (!tr) return false;
  tr.scrollIntoView({ block: "center" });
  tr.click();
  return true;
}, nom);

/** Les documents du dossier ouvert : leur texte, leur pastille de contrôle
 *  (`.kf-chip`), et s'ils offrent le crayon `✎` ou le bouton « ✓ geprüft ». */
const dokumenteLesen = (page) => page.evaluate(() => {
  const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
  return [...document.querySelectorAll(".kf-item")]
    .filter((x) => [...x.querySelectorAll("button, .linkbtn")].some((b) => nn(b.innerText) === "✎"))
    .map((x, i) => ({
      i, texte: nn(x.innerText).slice(0, 300),
      chip: nn((x.querySelector(".kf-chip") || {}).innerText),
      chipVerte: !!x.querySelector(".kf-chip.gruen"),
      aCrayon: true,
      aGepruueft: [...x.querySelectorAll("button, .linkbtn")].some((b) => /geprüft|geprueft/i.test(nn(b.innerText))),
    }));
});

/** Écrit dans un `<input type="date">` de la façon que React entend : le
 *  setter natif, puis les deux événements. Une affectation de `value` seule
 *  est invisible pour lui, et le formulaire repartirait avec l'ancienne date. */
const datumSetzen = (page, iso) => page.evaluate((iso) => {
  const champ = document.querySelector(".kf-item.blau .datum-feld input[type=date]:not([disabled])");
  const champs = [...document.querySelectorAll(".kf-item.blau .datum-feld input[type=date]")];
  const cible = champs[champs.length - 1] || champ;
  if (!cible) return false;
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
  setter.call(cible, iso);
  cible.dispatchEvent(new Event("input", { bubbles: true }));
  cible.dispatchEvent(new Event("change", { bubbles: true }));
  return true;
}, iso);

/** Clique un bouton du dossier ouvert par son texte exact ou partiel. */
const klickImDossier = (page, txt, dansForm = false) => page.evaluate(({ txt, dansForm }) => {
  const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const racine = dansForm ? document.querySelector(".kf-item.blau") : document;
  if (!racine) return false;
  const b = [...racine.querySelectorAll("button, .linkbtn")]
    .filter((x) => nn(x.innerText).includes(txt) && !x.disabled)
    .sort((a, c) => nn(a.innerText).length - nn(c.innerText).length)[0];
  if (!b) return false;
  b.scrollIntoView({ block: "center" });
  b.click();
  return true;
}, { txt, dansForm });

export const probe = {
  nom: "rz-vw-dokument-erneuern",
  braucht: "sitzung",
  origine: "VT2609 · REZEPTE §7.21(1) — la Verwaltung renouvelle le document de M06 et M12 le jour de son expiration",
  joue: async (page, o) => {
    const gestes = gestenLesen();
    if (!(await anfang(page, o))) {
      for (const g of gestes) gesteErgebnis(o, g, "BLOCKED", null, "session Verwaltung absente");
      return;
    }
    const nav = await naviZu(page, o, "PERSONAL & KOSTEN", "Dokumente & Scheine");
    o.ok(nav.ok, `écran « Dokumente & Scheine » atteint${nav.ok ? "" : " — " + nav.grund}`);
    if (!nav.ok) {
      for (const g of gestes) gesteErgebnis(o, g, "BLOCKED", null, `écran Dokumente & Scheine non atteint — ${nav.grund}`);
      return;
    }
    await warten(1500);

    // Le geste porte son homme dans ses params ; à défaut on joue les deux
    // renouvellements décidés (usage en réparation, hors campagne).
    const cibles = gestes.length
      ? gestes.map((g) => ({ g, e: ERNEUERUNGEN.find((x) => x.maId === ((g.params && g.params.maId) || "").toLowerCase()) }))
      // Hors campagne (réparation), `JOSAN_V10_ERNEUERN=m06` n'en joue qu'un :
      // chaque renouvellement se joue à SA date, avec l'horloge de ce jour-là.
      : ERNEUERUNGEN.filter((e) => !process.env.JOSAN_V10_ERNEUERN || process.env.JOSAN_V10_ERNEUERN.split(",").includes(e.maId))
        .map((e) => ({ g: null, e }));

    for (const { g, e } of cibles) {
      if (!e) { if (g) gesteErgebnis(o, g, "BLOCKED", null, "aucun renouvellement décidé pour ce Mitarbeiter (REZEPTE §7.21(1) n'en nomme que M06 et M12)"); continue; }
      const nom = maName(e.maId);
      const dire = (statut, lu, grund) => { if (g) gesteErgebnis(o, g, statut, lu, grund); else o.ok(statut === "PASS", `${nom} · ${grund || "renouvelé"}`); };

      if (!(await maWaehlen(page, nom))) { dire("BLOCKED", null, `la ligne « ${nom} » est absente de la matrice des documents`); continue; }
      await warten(1500);

      let docs = await dokumenteLesen(page);
      o.mesure(`erneuern:${e.maId}:avant`, docs);
      if (!docs.length) { dire("BLOCKED", null, `le dossier de ${nom} ne porte aucun document modifiable (crayon ✎ absent)`); continue; }

      // Le document visé : celui qui porte l'ANCIENNE échéance. On le cherche
      // dans les deux écritures que l'app peut rendre (ISO et jj.mm.aa).
      const [y, m, d] = e.alteAblauf.split("-");
      const formes = [e.alteAblauf, `${d}.${m}.${y.slice(2)}`, `${d}.${m}.${y}`];
      const cible = docs.find((x) => formes.some((f) => x.texte.includes(f)));
      if (!cible) {
        // Déjà renouvelé ? On cherche la nouvelle échéance avant de conclure.
        const [ny, nm, nd] = e.neueAblauf.split("-");
        const nFormes = [e.neueAblauf, `${nd}.${nm}.${ny.slice(2)}`, `${nd}.${nm}.${ny}`];
        const deja = docs.find((x) => nFormes.some((f) => x.texte.includes(f)));
        if (deja) { dire(deja.chipVerte ? "PASS" : "BLOCKED", deja, deja.chipVerte ? "" : `document déjà renouvelé au ${e.neueAblauf}, mais sa pastille reste « ${deja.chip} » — non contrôlé, la planification reste bloquée`); continue; }
        dire("BLOCKED", docs, `aucun document de ${nom} ne porte l'échéance ${e.alteAblauf} ni la nouvelle ${e.neueAblauf}`);
        continue;
      }

      // On rouvre le document par son crayon, on pose la nouvelle échéance.
      const crayon = await page.evaluate((i) => {
        const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const items = [...document.querySelectorAll(".kf-item")]
          .filter((x) => [...x.querySelectorAll("button, .linkbtn")].some((b) => nn(b.innerText) === "✎"));
        const it = items[i];
        if (!it) return false;
        const b = [...it.querySelectorAll("button, .linkbtn")].find((x) => nn(x.innerText) === "✎");
        if (!b) return false;
        b.scrollIntoView({ block: "center" }); b.click(); return true;
      }, cible.i);
      if (!crayon) { dire("BLOCKED", cible, "le crayon ✎ du document n'a pas pris le clic"); continue; }
      await warten(1200);

      if (!(await datumSetzen(page, e.neueAblauf))) { dire("BLOCKED", cible, "le champ « Ablaufdatum » du formulaire est introuvable"); continue; }
      await warten(600);
      if (!(await klickImDossier(page, "Speichern", true))) { dire("BLOCKED", cible, "le bouton « Speichern » du formulaire est introuvable ou désactivé"); continue; }
      await warten(2500);

      // La pastille : un document non contrôlé bloque autant qu'un expiré.
      let apres = await dokumenteLesen(page);
      let relu = apres.find((x) => x.texte.includes(e.neueAblauf) || x.texte.includes(`${e.neueAblauf.split("-")[2]}.${e.neueAblauf.split("-")[1]}.${e.neueAblauf.split("-")[0].slice(2)}`)) || null;
      if (relu && !relu.chipVerte && relu.aGepruueft) {
        await klickImDossier(page, "geprüft");
        await warten(2000);
        apres = await dokumenteLesen(page);
        relu = apres.find((x) => x.texte.includes(e.neueAblauf) || x.texte.includes(`${e.neueAblauf.split("-")[2]}.${e.neueAblauf.split("-")[1]}.${e.neueAblauf.split("-")[0].slice(2)}`)) || null;
      }
      o.mesure(`erneuern:${e.maId}:apres`, apres);

      if (!relu) { dire("FAIL", apres, `après enregistrement, aucun document de ${nom} ne relit l'échéance ${e.neueAblauf}`); continue; }
      if (!relu.chipVerte) { dire("BLOCKED", relu, `échéance renouvelée au ${e.neueAblauf}, mais la pastille reste « ${relu.chip} » — le document n'est pas contrôlé, la planification reste bloquée`); continue; }
      dire("PASS", relu, "");
    }
  },
};
