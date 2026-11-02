// ============================================================
//  04.09.2026 — K-1907 · « UN REFUS QUI RECLAME SON MOTIF APRES LE CLIC
//  SATISFAIT LA LOI ». L'OUTIL PARTAGE QUI LE MESURE.
//
//  LE DEFAUT D'INSTRUMENT QU'IL REPARE. La sonde a9-r18-antraege-oeil
//  lisait la seule propriete `disabled` AU REPOS et prononcait :
//  « "ablehnen" reste INACTIF tant que la Notiz est vide (fautifs
//  actifs : ...) ». Elle accusait ainsi les huit boutons « → ablehnen »
//  de l'ecran Antraege (src/legacy/App.jsx, `antragAblehnen`, appele
//  depuis la carte l.6468) — huit boutons dont le clic ouvre
//  `frage({ eingabe: { pflicht: true, mehrzeilig: true } })`, c'est-a-dire
//  la boite de la maison avec un champ VIDE et OBLIGATOIRE, et dont le
//  bouton de validation est `disabled` tant que ce champ est vide
//  (src/components/Bestaetigen.jsx : `const textOk = !eingabe ||
//  !eingabe.pflicht || !!freitext.trim()` puis `disabled={!frei}`).
//  C'est la forme meme que le defaut n°214 a POSEE dans l'app le
//  09.08 (« un motif que l'on peut sauter n'est pas un motif », n°19).
//  La sonde rougissait donc contre une reparation — un ROUGE
//  D'INSTRUMENT, le pire des rouges : il fait defaire ce qui est juste.
//
//  LA LOI, ECRITE EN DEUX FORMES ET PAS UNE. Un refus est conforme s'il
//  est :
//    ① GESPERRT AU REPOS — le bouton est `disabled` tant que le motif
//      n'est pas saisi dans l'ecran lui-meme (forme de MaSonstige-
//      Antraege / Abwesenheiten, ou le champ Grund vit dans la ligne) ;
//    ② PFLICHTDIALOG — le bouton est actif, mais son clic ouvre une
//      boite qui RECLAME un motif et REFUSE de valider a vide (forme de
//      `frage({eingabe:{pflicht:true}})`).
//  Les deux tiennent la meme promesse : aucun refus ne part sans motif.
//  Une sonde qui n'en connait qu'une accuse l'autre.
//
//  ET ON NE JUGE PAS SUR UN NOM DE CLASSE. Le verdict se prend sur ce
//  qui ARRIVE apres le clic : une boite modale est la, elle porte un
//  champ de saisie, ce champ est marque obligatoire, et le bouton qui
//  valide est `disabled`. Aucune de ces quatre lectures ne suppose
//  `Bestaetigen.jsx` : une autre boite qui tiendrait la meme promesse
//  passerait, et c'est voulu.
//
//  CE GESTE NE SEME RIEN ET NE DETRUIT RIEN (regle du cadre SCHIRM) :
//  il ouvre la boite et la REFERME par « Abbrechen ». Le refus n'est
//  jamais prononce — on ne mesure pas un ecran en refusant le conge de
//  quelqu'un.
// ============================================================

/** Ce que la boite ouverte DIT d'elle-meme. Rien n'est juge ici : la
 *  lecture et le verdict sont separes pour que le verdict se joue au
 *  banc, sans navigateur. */
export const MESURE_DIALOG = `(() => {
  const bg = document.querySelector(".modal-bg[role=dialog]")
    || document.querySelector("[role=dialog]")
    || document.querySelector(".modal-bg");
  if (!bg) return { da: false };
  const champs = [...bg.querySelectorAll("input, textarea")]
    .filter((e) => !e.readOnly && !e.disabled && e.type !== "hidden");
  const texte = (bg.innerText || "").replace(/\\s+/g, " ").trim();
  // La marque du champ obligatoire, telle que la maison la pose
  // (components/bestaetigenLabel.js : « * » ajoute au libelle, ou le mot
  // deja present dans le libelle lui-meme, dans l'une des six langues).
  const marque = /\\*|\\bpflicht\\b|\\bobligatoire\\b|\\bzorunlu\\b|\\bobowi/i.test(texte);
  const boutons = [...bg.querySelectorAll("button")].map((b) => ({
    texte: (b.innerText || "").replace(/\\s+/g, " ").trim().slice(0, 30),
    classe: String(b.className || "").slice(0, 40),
    disabled: !!b.disabled, title: b.title || null,
  }));
  const valider = boutons.find((b) => /btn-prim/.test(b.classe))
    || boutons.filter((b) => !/m-x/.test(b.classe)).slice(-1)[0] || null;
  const annuler = boutons.find((b) => /btn-ghost/.test(b.classe)) || null;
  return {
    da: true, titel: texte.slice(0, 140),
    felder: champs.length,
    pflichtfeld: champs.length > 0 && marque,
    ok_gesperrt: !!(valider && valider.disabled),
    ok_titel: valider ? valider.title : null,
    ok_text: valider ? valider.texte : null,
    abbrechen_da: !!annuler, boutons,
  };
})()`;

/** LE VERDICT, PUR. `befund` : { texte, disabled, dialog } — `dialog`
 *  etant ce que rend MESURE_DIALOG apres le clic, ou null si le clic
 *  n'a pas eu lieu (bouton deja `disabled` : il n'y a rien a cliquer). */
export function ablehnenUrteil(befund) {
  const b = befund || {};
  const nom = b.texte || "(sans libelle)";
  if (b.disabled) {
    return { ok: true, form: "gesperrt_am_ruhepunkt", texte: nom,
      grund: "le bouton est INACTIF au repos : le motif se saisit dans l'ecran avant que le refus ne s'ouvre" };
  }
  const d = b.dialog;
  if (!d || !d.da) {
    return { ok: false, form: "ein_klick", texte: nom,
      grund: "le clic ne demande RIEN : le refus part en un clic, sans motif (defaut n°214)" };
  }
  if (!d.felder) {
    return { ok: false, form: "dialog_ohne_feld", texte: nom,
      grund: "la boite s'ouvre mais ne porte AUCUN champ de saisie : elle confirme, elle ne recueille pas de motif" };
  }
  if (!d.pflichtfeld) {
    return { ok: false, form: "feld_ohne_pflicht", texte: nom,
      grund: "la boite porte un champ mais rien ne le dit OBLIGATOIRE — un motif que l'on peut sauter n'est pas un motif (n°19)" };
  }
  if (!d.ok_gesperrt) {
    return { ok: false, form: "pflicht_ohne_sperre", texte: nom,
      grund: "la boite reclame un motif et VALIDE POURTANT a vide : le bouton de confirmation n'est pas ferme" };
  }
  return { ok: true, form: "pflichtdialog", texte: nom,
    grund: `la boite reclame le motif et refuse de valider a vide (bouton « ${d.ok_text || "?"} » ferme${d.ok_titel ? `, titre « ${d.ok_titel} »` : ""})` };
}

/** La phrase du rapport — un compte ne suffit pas, les fautifs se NOMMENT. */
export function ablehnenSatz(urteile) {
  const fautifs = urteile.filter((u) => !u.ok);
  const formes = {};
  for (const u of urteile) formes[u.form] = (formes[u.form] || 0) + 1;
  return `${urteile.length} refus eprouve(s) — formes ${JSON.stringify(formes)}`
    + (fautifs.length ? ` ; FAUTIFS : ${JSON.stringify(fautifs.map((f) => ({ t: f.texte, forme: f.form, grund: f.grund })))}` : "");
}

/** LE GESTE. Clique le i-eme bouton dont le libelle correspond a
 *  `motif`, lit la boite, la REFERME, et rend le verdict.
 *  `page` et `o` sont ceux du cadre SCHIRM. */
export async function ablehnenPruefen(page, o, motifSource, i) {
  const cible = await page.evaluate((src, idx) => {
    const rx = new RegExp(src, "i");
    const b = [...document.querySelectorAll("button")]
      .filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; })
      .filter((e) => rx.test((e.innerText || "").replace(/\s+/g, " ").trim()))[idx];
    if (!b) return null;
    const texte = (b.innerText || "").replace(/\s+/g, " ").trim().slice(0, 30);
    if (b.disabled) return { texte, disabled: true, geklickt: false };
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return { texte, disabled: false, geklickt: true };
  }, motifSource, i);
  if (!cible) return null;
  if (!cible.geklickt) return ablehnenUrteil({ texte: cible.texte, disabled: true, dialog: null });

  await o.attendre(600);
  const dialog = await page.evaluate(MESURE_DIALOG);
  const urteil = ablehnenUrteil({ texte: cible.texte, disabled: false, dialog });

  // ON REFERME. Le clic « Abbrechen » d'abord (c'est le geste de
  // l'utilisateur), la touche Echap ensuite si la boite tient encore :
  // une boite laissee ouverte fausserait TOUTES les mesures suivantes de
  // la sonde, et la matrice de l'Oeil photographierait un modal.
  await page.evaluate(() => {
    const bg = document.querySelector(".modal-bg[role=dialog]") || document.querySelector(".modal-bg");
    if (!bg) return;
    const a = [...bg.querySelectorAll("button")].find((b) => /btn-ghost/.test(String(b.className || "")))
      || [...bg.querySelectorAll("button")].find((b) => /m-x/.test(String(b.className || "")));
    if (a) a.click();
  });
  await o.attendre(300);
  const reste = await page.evaluate(() => !!document.querySelector(".modal-bg"));
  if (reste) { await page.keyboard.press("Escape"); await o.attendre(300); }
  const resteEncore = await page.evaluate(() => !!document.querySelector(".modal-bg"));
  return { ...urteil, dialog, boite_refermee: !resteEncore };
}
