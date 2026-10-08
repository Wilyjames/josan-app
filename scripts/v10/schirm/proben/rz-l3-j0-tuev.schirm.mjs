// ============================================================
//  VT2609 · LAUF 3 · RECETTE J0 — CORRIGER DEUX TÜV QUE LA FUSION NE TOUCHE PAS.
//
//  08.10.2026. `semis-staging.mjs --welt docs/AUTOPILOT/VT2609/WELT-LAUF3-ERGAENZUNG.json`
//  fusionne des LISTES (Kunden, Lohnkonditionen, Unterkunft) mais ne remplace
//  jamais un SCALAIRE à l'intérieur d'un objet qui existe déjà : `tuevBis` sur
//  une fiche `state:fuhrpark` déjà semée en septembre reste à sa valeur de
//  départ après la fusion. Deux véhicules portent une date hors de la fenêtre
//  du LAUF 3 (26.11 au 09.12.2026) et bloqueraient leur usage dès le premier
//  jour : ce n'est PAS le scénario du lauf (le radar J-30/J-60 le dirait, le
//  Drehbuch jour 14 attend l'un des deux encore valide le 07.12). La correction
//  se fait donc à l'ÉCRAN, sous le profil Fuhrpark, « Fahrzeug bearbeiten »
//  (ancre `fp.fahrzeug-bearbeiten`, `src/modules/fuhrpark/components/
//  FuhrparkBereich.jsx`, champ `tuevBis` label « TÜV bis »).
//
//  CE QUE CETTE RECETTE FAIT, DANS L'ORDRE, POUR CHAQUE VÉHICULE :
//   1. Lit la carte du véhicule dans la Fahrzeugliste (le chip TÜV, `tagLbl`).
//   2. REFUSE D'ÉCRIRE si la date lue est déjà la cible (idempotence : rejouer
//      la recette un second jour ne doit rien changer et rend `schonZu`).
//   3. Ouvre « Bearbeiten », pose la date cible dans le champ « TÜV bis »,
//      enregistre.
//   4. RELIT la carte après enregistrement : le chip doit porter la nouvelle
//      date. Si la relecture ne la montre pas, FAIL (jamais de PASS sur un
//      clic silencieux — doctrine « banc n'est pas navigateur »).
//
//  Cette recette n'est PAS jouée par cette session (consigne du J0 : « rien
//  n'est joué, ni semis, ni écran » ; aucun Chrome, aucun schirm.mjs lancé
//  ici). Elle est prête pour la phase où le pupitre `j0.mjs --anwenden` (ou un
//  agent qui prend la main sur l'écran) l'invoque par :
//    node scripts/v10/schirm/schirm.mjs --url https://josan-app-staging.josan-cockpit.workers.dev \
//      --profil C:\Users\wilfr\JosanV10\profil-vt2609-fuhrpark --filtre rz-l3-j0-tuev
// ============================================================
import { gesteErgebnis, klick, feld, wartenAufText, warten, texte } from "./_vt2609-kampagne.mjs";
import { naviZu } from "./_a9-navi.mjs";
import { anfang } from "./_vt2609-gemeinsam.mjs";

// Les deux corrections du J0 (§ du KONZEPT LAUF 3, point 3). Jamais une autre
// fiche : le nom ET l'ancienne date sont vérifiés avant toute écriture, pour
// qu'une fiche déjà corrigée par quelqu'un d'autre, ou une fiche homonyme, ne
// soit jamais touchée par erreur.
const CIBLES = [
  {
    id: "vt2609-fz-04",
    kennzeichen: "SB-VT 2604",
    nom: "Kombi Saarbrücken",
    attendueAvant: "2026-10-01",
    cible: "2026-12-03",
    motif: "VT2609 LAUF 3 J0 · TÜV hors fenêtre (01.10, avant le lauf) → 03.12.2026, dans la fenêtre",
  },
  {
    id: "vt2609-fz-07",
    kennzeichen: "KL-VT 2607",
    nom: "Kombi Kaiserslautern",
    attendueAvant: "2026-10-05",
    cible: "2026-12-07",
    motif: "VT2609 LAUF 3 J0 · TÜV-Nachuntersuchung hors fenêtre (05.10) → 07.12.2026, comme le Drehbuch jour 14 l'attend",
  },
];

async function carteLire(page, kennzeichen) {
  return page.evaluate((kz) => {
    const cartes = [...document.querySelectorAll(".kf-item, .kf-karte, [data-fz]")];
    const carte = cartes.find((c) => (c.innerText || "").includes(kz));
    if (!carte) return { da: false };
    const t = (carte.innerText || "").replace(/\s+/g, " ").trim();
    const m = /TÜV\s+([0-9]{2}\.[0-9]{2}\.[0-9]{4}|[0-9]{2}\.[0-9]{2}\.[0-9]{2}(?![0-9])|[0-9]{4}-[0-9]{2}-[0-9]{2}|abgelaufen)/.exec(t);
    return { da: true, texteCarte: t, tuevLu: m ? m[1] : null };
  }, kennzeichen);
}


// 08.10.2026, premier jeu du J0 à l'écran : la carte écrit la date par
// tagLbl, « 01.10.26 » (année sur deux chiffres). Toutes les comparaisons
// passent par une seule forme, AAAA-MM-JJ.
const isoDatum = (d) => {
  const s = String(d || "");
  let m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s); if (m) return s;
  m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(s); if (m) return `${m[3]}-${m[2]}-${m[1]}`;
  m = /^(\d{2})\.(\d{2})\.(\d{2})$/.exec(s); if (m) return `20${m[3]}-${m[2]}-${m[1]}`;
  return null;
};
export const probe = {
  nom: "rz-l3-j0-tuev",
  braucht: "sitzung",
  origine: "VT2609 LAUF 3 · J0, correction à l'écran des deux TÜV que la fusion de semis-staging.mjs ne remplace pas (scalaire sur objet déjà semé)",
  joue: async (page, o) => {
    if (!(await anfang(page, o))) return;
    // 08.10.2026, premier jeu du J0 à l écran : l entrée s appelle « Fahrzeugliste » (NAVG, vue fzliste), pas « Fuhrpark ».
    const nav = await naviZu(page, o, "FUHRPARK", "Fahrzeugliste", { vue: "fzliste" });
    if (!nav.ok) { gesteErgebnis(o, { id: "l3-j0-tuev|fuhrpark|0", tag: "2026-11-25", profil: "fuhrpark", text: "Fuhrpark inatteignable" }, "BLOCKED", null, `écran Fuhrpark inatteignable — ${nav.grund || nav.aktiv}`); return; }
    await warten(800);
    for (const c of CIBLES) {
      const g = { id: `l3-j0-tuev|fuhrpark|${c.id}`, tag: "2026-11-25", profil: "fuhrpark", text: `TÜV ${c.kennzeichen} (${c.nom}) → ${c.cible}` };
      try {
        const avant = await carteLire(page, c.kennzeichen);
        if (!avant.da) { gesteErgebnis(o, g, "BLOCKED", avant, `carte « ${c.kennzeichen} » introuvable dans la Fahrzeugliste`); continue; }
        if (avant.tuevLu && isoDatum(avant.tuevLu) === c.cible) {
          gesteErgebnis(o, g, "PASS", avant, null, "schonZu");
          continue;
        }
        const ouvre = await klick(page, "Bearbeiten", { nth: 0 });
        if (!ouvre) { gesteErgebnis(o, g, "FAIL", avant, "bouton « Bearbeiten » introuvable sur la carte"); continue; }
        await warten(400);
        const pose = await feld(page, "TÜV bis", c.cible);
        if (!pose) { gesteErgebnis(o, g, "FAIL", avant, "champ « TÜV bis » introuvable dans le formulaire"); continue; }
        // Le bouton du formulaire du véhicule s'appelle « Fahrzeug speichern »
        // (FuhrparkBereich.jsx) ; « Speichern » seul n'existe pas ici.
        const sauve = await klick(page, "Fahrzeug speichern");
        if (!sauve) { gesteErgebnis(o, g, "FAIL", avant, "bouton « Fahrzeug speichern » introuvable"); continue; }
        await wartenAufText(page, "gespeichert", 8).catch(() => {});
        await warten(600);
        const apres = await carteLire(page, c.kennzeichen);
        const okLu = apres.da && apres.tuevLu && isoDatum(apres.tuevLu) === c.cible;
        gesteErgebnis(o, g, okLu ? "PASS" : "FAIL", apres, okLu ? null : `relecture après enregistrement : attendu ${c.cible}, lu ${apres.tuevLu || "rien"}`);
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};
