// ============================================================
//  VT2609 · LA VERWALTUNG RENOUVELLE L'EXAMEN MÉDICAL QUI EXPIRE.
//
//  POURQUOI CE GESTE EXISTE. REZEPTE §7, décision 21(1) du 11.09.2026, prise
//  sur ordre de Wilfrid : « M06 et M12 : la Verwaltung renouvelle le document
//  le jour de l'expiration (geste libre, §7.20), plan et oracle inchangés. »
//  Le monde fait expirer, exprès, le document obligatoire n°1 de M06 le 30.09
//  et le n°2 de M12 le 04.10 (`dokumente.ablaufend` : « expire au milieu de la
//  fenêtre »).
//
//  CE QUE SON ABSENCE COÛTE. Le renouvellement avait été joué lors d'une
//  campagne précédente puis effacé par un nouveau semis du staging. Personne ne
//  l'a rejoué. L'app refuse donc de planifier ces deux hommes — à juste titre,
//  et elle le DIT (nameEntgangen, App.jsx:5706) :
//
//     « ⛔ M06 Andrei Popescu kann nicht eingeplant werden —
//       Psychologische Untersuchung (abgelaufen · 30.09.26) »
//     « ⛔ M12 Ioana Dumitru kann nicht eingeplant werden —
//       Bahnarzt-Untersuchung (abgelaufen · 04.10.26) »
//
//  Une dizaine de rouges en découlent : la Schicht n'est pas posée, donc la
//  carte n'existe pas sur l'écran de l'homme, donc sa colonne du jour n'est
//  même pas rendue, donc la recette du Mitarbeiter lit la carte d'un autre jour.
//
//  L'ÉCRAN, ET L'ERREUR QUE J'AI FAITE DESSUS. Ces documents sont MÉDICAUX :
//  leur CONTENU vit derrière « MEDIZINISCHE UNTERLAGEN » (article 9 RGPD, accès
//  protocolé). Mais leur FICHE, elle, est bien dans le dossier de l'homme sous
//  « Dokumente & Scheine » — avec son échéance, sa pastille, et la mention
//  « 🔒 Medizinisch — Inhalt nur im Menü „Medizinische Unterlagen“ ».
//  Je ne l'y avais pas vue parce que MON LECTEUR filtrait les fiches sur la
//  présence du crayon « ✎ », que les fiches médicales n'ont pas. J'en ai conclu
//  « les treize documents de M06 sont valides », puis accusé la recette voisine
//  de parler sans mesurer. Elle disait vrai ; c'est ma mesure qui écartait sa
//  preuve.
//
//  LE GESTE. Un document médical n'a PAS de crayon : l'édition sur place lui est
//  refusée (VerwaltungBereich.jsx:1985, `!istMedizinisch(d.kategorie)`). On le
//  renouvelle comme dans la vie : un nouvel examen a eu lieu, on le DÉPOSE, avec
//  sa nouvelle échéance. L'ancien reste, daté, comme le veut un registre.
//
//  IDEMPOTENTE. Si un exemplaire vivant du même type existe déjà pour cet
//  homme, elle ne touche à rien. Un second dépôt fabriquerait un doublon que
//  rien ne signalerait — la leçon du matériel, payée cette nuit.
// ============================================================
import { gestenLesen, gesteErgebnis, maName, warten } from "./_vt2609-kampagne.mjs";
import { anfang } from "./_vt2609-gemeinsam.mjs";
import { naviZu } from "./_a9-navi.mjs";

/** Les deux renouvellements décidés. `typ` est le libellé exact que l'écran
 *  donne au document, tel que le toast de refus le nomme. */
const ERNEUERUNGEN = [
  { maId: "m06", typ: "Psychologische Untersuchung", alteAblauf: "2026-09-30", neueAblauf: "2027-09-30", ausgestellt: "2026-09-30" },
  { maId: "m12", typ: "Bahnarzt-Untersuchung", alteAblauf: "2026-10-04", neueAblauf: "2027-10-04", ausgestellt: "2026-10-04" },
];

const n = (s) => String(s || "").replace(/\s+/g, " ").trim();

/** ============================================================
 *  13.09.2026 — MON LECTEUR EXCLUAIT CE QU'IL CHERCHAIT.
 *
 *  Sa premiere version filtrait les fiches sur la presence du crayon « ✎ ».
 *  Or les documents MEDICAUX n'en ont pas : l'edition sur place leur est
 *  refusee (VerwaltungBereich.jsx, `!istMedizinisch(d.kategorie)`). Le
 *  lecteur ecartait donc, par construction, exactement le document
 *  recherche — et j'en ai conclu « les treize documents de M06 sont valides
 *  jusqu'au 31.12.27 », puis accuse la recette voisine de parler sans
 *  mesurer. Elle disait vrai.
 *
 *  On lit donc TOUTES les fiches du dossier, et on dit de chacune si elle
 *  offre le crayon : c'est un fait a relever, jamais un critere de tri.
 *  ============================================================ */
const dossierLesen = (page) => page.evaluate(() => {
  const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
  return [...document.querySelectorAll(".kf-item")]
    .map((x, i) => ({
      i,
      titre: nn((x.querySelector(".kf-item-t") || {}).innerText),
      texte: nn(x.innerText).slice(0, 260),
      chip: nn((x.querySelector(".kf-chip") || {}).innerText),
      aCrayon: [...x.querySelectorAll("button, .linkbtn")].some((b) => nn(b.innerText) === "✎"),
    }))
    .filter((d) => d.titre.startsWith("📄") || d.titre.startsWith("🔒"));
});

/** La ligne de cet homme dans la matrice (`tr.vw-ma-zeile`) : le clic ouvre
 *  son dossier. */
const maWaehlen = (page, nom) => page.evaluate((nom) => {
  const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const tr = [...document.querySelectorAll("tr.vw-ma-zeile")].find((x) => nn(x.innerText).includes(nom));
  if (!tr) return false;
  tr.scrollIntoView({ block: "center" });
  tr.click();
  return true;
}, nom);

/** Pose une valeur dans un champ du formulaire ouvert, de la façon que React
 *  entend : le setter natif du prototype, puis les deux événements. */
const feldSetzen = (page, quoi, valeur) => page.evaluate(({ quoi, valeur }) => {
  const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const form = document.querySelector(".kf-item.blau");
  if (!form) return { ok: false, grund: "le formulaire n'est pas ouvert" };
  const labels = [...form.querySelectorAll("label.lbl")];
  const lbl = labels.find((l) => nn(l.innerText).toLowerCase().includes(quoi.toLowerCase()));
  if (!lbl) return { ok: false, grund: `aucune étiquette « ${quoi} » (vues : ${labels.map((l) => nn(l.innerText).slice(0, 28)).join(" | ")})` };
  const el = lbl.querySelector("select, input[type=date], input, textarea");
  if (!el) return { ok: false, grund: `l'étiquette « ${quoi} » ne porte aucun champ` };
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
  let v = valeur;
  if (el.tagName === "SELECT") {
    const opt = [...el.options].find((o) => nn(o.text) === valeur || o.value === valeur || nn(o.text).includes(valeur));
    if (!opt) return { ok: false, grund: `« ${valeur} » n'est pas offert (offres : ${[...el.options].map((o) => nn(o.text)).slice(0, 12).join(" | ")})` };
    v = opt.value;
  }
  el.scrollIntoView({ block: "center" });
  Object.getOwnPropertyDescriptor(proto, "value").set.call(el, v);
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true, pose: v };
}, { quoi, valeur });

/** Clique un bouton, par son texte, dans la racine donnée. */
const klick = (page, txt, dansForm = false) => page.evaluate(({ txt, dansForm }) => {
  const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const racine = dansForm ? document.querySelector(".kf-item.blau") : document;
  if (!racine) return false;
  const b = [...racine.querySelectorAll("button")]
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
  origine: "VT2609 · REZEPTE §7.21(1) — la Verwaltung renouvelle l'examen médical de M06 et M12 le jour de son expiration",
  joue: async (page, o) => {
    const gestes = gestenLesen();
    const dire = (g, statut, lu, grund) => { if (g) gesteErgebnis(o, g, statut, lu, grund); else o.ok(statut === "PASS", grund || "renouvelé"); };

    if (!(await anfang(page, o))) {
      for (const g of gestes) gesteErgebnis(o, g, "BLOCKED", null, "session Verwaltung absente");
      return;
    }
    const nav = await naviZu(page, o, "PERSONAL & KOSTEN", "Dokumente & Scheine");
    o.ok(nav.ok, `écran « Dokumente & Scheine » atteint${nav.ok ? "" : " — " + nav.grund}`);
    if (!nav.ok) {
      for (const g of gestes) gesteErgebnis(o, g, "BLOCKED", null, `écran « Dokumente & Scheine » non atteint — ${nav.grund}`);
      return;
    }
    await warten(1500);

    const cibles = gestes.length
      ? gestes.map((g) => ({ g, e: ERNEUERUNGEN.find((x) => x.maId === ((g.params && g.params.maId) || "").toLowerCase()) }))
      : ERNEUERUNGEN.filter((e) => !process.env.JOSAN_V10_ERNEUERN || process.env.JOSAN_V10_ERNEUERN.split(",").includes(e.maId))
        .map((e) => ({ g: null, e }));

    for (const { g, e } of cibles) {
      if (!e) { dire(g, "BLOCKED", null, "aucun renouvellement décidé pour ce Mitarbeiter (REZEPTE §7.21(1) ne nomme que M06 et M12)"); continue; }
      const nom = maName(e.maId);

      if (!(await maWaehlen(page, nom))) { dire(g, "BLOCKED", null, `la ligne « ${nom} » est absente de la matrice des documents`); continue; }
      await warten(1500);
      const avant = await dossierLesen(page);
      const siens = avant.filter((d) => d.titre.includes(e.typ));
      o.mesure(`erneuern:${e.maId}:avant`, siens);

      // Un exemplaire vivant existe-t-il deja ? On compare par la DATE, jamais
      // par le nombre : deux exemplaires dont les deux sont perimes ne valent
      // pas un renouvellement.
      const enIso = (t) => { const m = String(t || "").match(/(\d\d)\.(\d\d)\.(\d\d(?:\d\d)?)/); return m ? `${m[3].length === 2 ? "20" + m[3] : m[3]}-${m[2]}-${m[1]}` : null; };
      const ablaufVon = (d) => { const m = String(d.texte).match(/bis:?\s*(\d\d\.\d\d\.\d\d(?:\d\d)?)/i); return m ? enIso(m[1]) : null; };
      // 13.09.2026 — LE RACCOURCI D'IDEMPOTENCE RENDAIT VERT SANS REGARDER LA
      //  PASTILLE. Il suffisait d'un exemplaire vivant pour conclure « deja
      //  fait » — or un document non controle bloque la planification tout
      //  autant qu'un document expire. Mesure : la recette a rendu 5/5 vert
      //  pendant que l'app refusait encore M06, en disant « Psychologische
      //  Untersuchung (noch nicht kontrolliert) ». Le raccourci saute donc le
      //  DEPOT, jamais le CONTROLE : on le laisse tomber dans l'etape d'apres.
      const vivant = siens.find((d) => { const i = ablaufVon(d); return i && i > e.alteAblauf; });

      if (!vivant && !siens.length) { dire(g, "BLOCKED", avant.slice(0, 8), `aucun document « ${e.typ} » dans le dossier de ${nom} (${avant.length} fiche(s) lues : ${avant.map((d) => d.titre.slice(0, 34)).slice(0, 6).join(" | ")})`); continue; }

      if (!vivant && !(await klick(page, "Dokument hinzufügen"))) { dire(g, "BLOCKED", siens, "le bouton « ＋ Dokument hinzufügen » est introuvable dans le dossier"); continue; }
      await warten(1200);

      // Le dossier est deja celui de cet homme : le formulaire ne demande que
      // le type, la date d'emission et l'echeance.
      const champs = [
        ["Dokumenttyp", e.typ],
        ["Ausgestellt", e.ausgestellt],
        ["Ablaufdatum", e.neueAblauf],
      ];
      let rate = null;
      for (const [quoi, valeur] of (vivant ? [] : champs)) {
        const r = await feldSetzen(page, quoi, valeur);
        if (!r.ok) { rate = `${quoi} : ${r.grund}`; break; }
        await warten(300);
      }
      if (rate) { await klick(page, "Abbrechen", true); dire(g, "BLOCKED", siens, `le formulaire de dépôt refuse une valeur — ${rate}`); continue; }

      if (!vivant && !(await klick(page, "Speichern", true))) { await klick(page, "Abbrechen", true); dire(g, "BLOCKED", siens, "le bouton « Speichern » est resté fermé (Mitarbeiter ou Dokumenttyp non pris ?)"); continue; }
      await warten(2500);

      // On mesure l'EFFET : un exemplaire de ce type, pour cet homme, dont
      // l'échéance dépasse celle qui expirait.
      let apres = await dossierLesen(page), relu = vivant || null;
      for (let i = 0; i < 20 && !relu; i++) {
        await warten(500);
        apres = await dossierLesen(page);
        relu = apres.filter((d) => d.titre.includes(e.typ)).find((d) => { const i2 = ablaufVon(d); return i2 && i2 > e.alteAblauf; }) || null;
      }
      if (!relu) {
        o.mesure(`erneuern:${e.maId}:apres`, apres.filter((d) => d.titre.includes(e.typ)));
        dire(g, "FAIL", apres.filter((d) => d.titre.includes(e.typ)), `après enregistrement, aucun « ${e.typ} » de ${nom} ne porte une échéance postérieure au ${e.alteAblauf}`);
        continue;
      }

      // ============================================================
      //  13.09.2026 — DÉPOSER NE SUFFIT PAS : IL FAUT CONTRÔLER.
      //  Le premier tour de cette recette a rendu VERT sur un document tout
      //  neuf portant « ⚠ NOCH NICHT KONTROLLIERT ». Or le dépôt le dit en
      //  toutes lettres (verwaltung/repository.js, dokumentSpeichern) : sans
      //  la case « geprüft », le document « reste noch nicht kontrolliert et
      //  BLOQUE la planification jusqu'au contrôle ». Le geste aurait donc
      //  été compté fait alors que M06 restait tout aussi impossible à
      //  planifier — un vert pour un homme toujours bloqué.
      // ============================================================
      const kontrolliert = (d) => /GEPRÜFT|GEPRUEFT/i.test(String(d.texte)) && !/NICHT KONTROLLIERT/i.test(String(d.texte));
      if (!kontrolliert(relu)) {
        const clique = await page.evaluate(({ i }) => {
          const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
          // L'indice vient de `dossierLesen`, qui numerote AVANT de filtrer :
          // on vise donc le meme ensemble, sans filtre, sous peine de cliquer
          // sur la voisine (mesure du 13.09 : `kontrolle_geklickt = false`).
          const c = [...document.querySelectorAll(".kf-item")][i];
          if (!c) return false;
          const b = [...c.querySelectorAll("button, .linkbtn")].find((x) => /^✓\s*gepr/i.test(nn(x.innerText)));
          if (!b || b.disabled) return false;
          b.scrollIntoView({ block: "center" }); b.click(); return true;
        }, { i: relu.i });
        o.mesure(`erneuern:${e.maId}:kontrolle_geklickt`, clique);
        for (let i = 0; i < 20 && !kontrolliert(relu || {}); i++) {
          await warten(500);
          apres = await dossierLesen(page);
          relu = apres.filter((d) => d.titre.includes(e.typ)).find((d) => { const i2 = ablaufVon(d); return i2 && i2 > e.alteAblauf; }) || relu;
        }
      }
      o.mesure(`erneuern:${e.maId}:apres`, apres.filter((d) => d.titre.includes(e.typ)));
      if (!kontrolliert(relu)) {
        dire(g, "BLOCKED", relu, `échéance renouvelée au ${e.neueAblauf}, mais le document reste « noch nicht kontrolliert » — la planification reste bloquée tant qu'il n'est pas contrôlé (verwaltung/repository.js#dokumentSpeichern)`);
        continue;
      }
      dire(g, "PASS", relu, "");
    }
  },
};
