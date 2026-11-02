// ============================================================
//  VT2609 · SONDE DE MESURE rz-chat-saisie-messen — profil mNN.
//
//  13.09.2026. ELLE N'ENVOIE RIEN. Elle ne clique aucun bouton d'envoi.
//
//  LA QUESTION A TRANCHER. Le quatrieme envoi du geste
//  `2026-09-24|mitarbeiter|18` echoue toujours de la meme facon :
//      { poste:false, grund:"le bouton d'envoi de ce fil est inactif", champ:0 }
//  Le champ est VIDE au moment du clic. Trois remedes d'instrument ont echoue,
//  dont celui qui suffit partout ailleurs dans cette maison. Cela rend la piste
//  applicative probable — mais « probable » n'est pas « prouve », et un verdict
//  ne parle jamais au nom de l'application sans preuve lue a l'endroit meme.
//
//  CE QUI MANQUAIT A LA MESURE PRECEDENTE. Nous posons la valeur par le SETTER
//  NATIF de HTMLTextAreaElement, ce qu'aucun humain ne fait. Si le composant
//  ecoute autre chose (keydown, beforeinput, composition), le setter peut
//  echouer la ou un vrai doigt reussirait — et le defaut serait chez nous.
//
//  LA MESURE QUI TRANCHE, donc : essayer les DEUX, l'une apres l'autre, sur le
//  MEME champ, et relire la valeur a chaque fois.
//   · si le CLAVIER remplit le champ la ou le setter echoue -> c'est NOTRE
//     instrument, et la correction est de taper au lieu de poser ;
//   · si le clavier echoue AUSSI -> le champ refuse la saisie, et c'est
//     l'application : un homme qui envoie une photo ne peut plus ecrire.
//
//  Elle releve aussi ce qui pourrait expliquer un refus sans que ce soit un
//  defaut : `disabled`, `readOnly`, un ancetre `inert`, `pointer-events:none`,
//  et le nombre de champs montes.
//
//  08.10.2026, AUDIT 3 DU LAUF 3. Le motif qui ouvrait le fil portait un
//  caractere de controle invisible (0x08, un « \b » mange par un script de
//  reecriture) : `/^Chat<0x08>/` ne pouvait egaler aucun bouton, et la sonde
//  s'arretait toujours sur « aucun bouton 💬 a l'ecran ». L'onglet se vise
//  maintenant par son ANCRE `ma-tab-chat` (App.jsx l.19338), comme tous les
//  onglets du Mitarbeiter depuis que « Heute » est en tete (30.09) ; le
//  fichier a ete reecrit par Write, sans aucun caractere de controle.
// ============================================================
import { warten } from "./_vt2609-kampagne.mjs";
import { sessionMitarbeiter, maTabZu } from "./_vt2609-antraege-gemeinsam.mjs";

const TEXTE = "SONDE VT2609 saisie — ceci ne sera jamais envoye";

/** L'etat du champ, tel qu'il est : ce qui pourrait le faire refuser. */
const champLire = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const tous = [...document.querySelectorAll(".chat-ta")];
  const vus = tous.filter((t) => t.getBoundingClientRect().height > 0);
  const ta = vus[vus.length - 1];
  if (!ta) return { la: false, montes: tous.length, visibles: vus.length };
  const st = window.getComputedStyle(ta);
  let inerte = false;
  for (let p = ta.parentElement, k = 0; p && k < 8; p = p.parentElement, k++)
    if (p.hasAttribute && p.hasAttribute("inert")) inerte = true;
  const form = ta.closest("form") || ta.parentElement;
  const btn = form && form.querySelector(".sendbtn");
  return {
    la: true, montes: tous.length, visibles: vus.length,
    longueur: (ta.value || "").length,
    disabled: !!ta.disabled, readOnly: !!ta.readOnly, inerte,
    pointerEvents: st.pointerEvents, opacite: st.opacity,
    maxlength: ta.getAttribute("maxlength"),
    bouton: btn ? { la: true, aus: !!btn.disabled, texte: n(btn.innerText) } : { la: false },
  };
});

export const probe = {
  nom: "rz-chat-saisie-messen",
  braucht: "sitzung",
  origine: "VT2609 · trancher entre l'app et l'instrument sur le champ de saisie du chat",
  joue: async (page, o) => {
    const ok = await sessionMitarbeiter(page, o);
    o.ok(ok, "session du Mitarbeiter ouverte");
    if (!ok) return;
    // L'onglet « Chat » par son identifiant (maTabZu vise `ma-tab-chat`) :
    // le rang 3 de jadis designait un autre onglet selon la barre du jour.
    await maTabZu(page, "chat");
    await warten(2500);

    // Ouvrir un fil : l'onglet « Chat » du tabbar, par son ancre.
    const ouvert = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      // 13.09 — le fil ne s'ouvre pas par une bulle mais par l'ONGLET « Chat »
      // du tabbar du Mitarbeiter (mesure : les boutons a l'ecran sont
      // « Plan · Stunden · Chat 2 · Material 1 · Anträge · Profil »).
      const b = document.querySelector('nav.tabbar button[data-anker="ma-tab-chat"]');
      if (!b) return { ok: false, boutons: [...document.querySelectorAll("button")].map((x) => n(x.innerText)).slice(0, 16) };
      b.scrollIntoView({ block: "center" }); b.click();
      return { ok: true, texte: n(b.innerText) };
    });
    o.mesure("ouverture_fil", ouvert);
    o.ok(ouvert.ok, `un fil de chat est ouvert${ouvert.ok ? "" : " : l'onglet ma-tab-chat est absent de l'ecran"}`);
    if (!ouvert.ok) return;
    await warten(2500);

    // Puis ouvrir le premier fil de la liste, si un champ de saisie n'est pas
    // deja monte (certaines vues ouvrent le fil d'emblee).
    const dejaLa = await page.evaluate(() =>
      [...document.querySelectorAll(".chat-ta")].some((t) => t.getBoundingClientRect().height > 0));
    if (!dejaLa) {
      const fil = await page.evaluate(() => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const cands = [...document.querySelectorAll(".kf-item, .chat-liste li, .mchat-item, button")]
          .filter((x) => x.getBoundingClientRect().height > 0 && /VT2609-B\d|Schicht|👷|🛠/.test(n(x.innerText)));
        const c = cands[0];
        if (!c) return { ok: false, vus: cands.length };
        c.scrollIntoView({ block: "center" }); c.click();
        return { ok: true, texte: n(c.innerText).slice(0, 80) };
      });
      o.mesure("ouverture_second_niveau", fil);
      await warten(2500);
    }

    const avant = await champLire(page);
    o.mesure("champ_avant", avant);
    o.ok(!!avant.la, `le champ de saisie est a l'ecran (${avant.visibles} visible(s) sur ${avant.montes} monte(s))`);
    if (!avant.la) return;
    o.ok(!avant.disabled && !avant.readOnly && !avant.inerte,
      `le champ n'est ni disabled, ni readOnly, ni sous un ancetre inert`);

    // ---- essai 1 : LE SETTER NATIF, ce que fait `chatEnvoyer` ----
    await page.evaluate((texte) => {
      const vus = [...document.querySelectorAll(".chat-ta")].filter((t) => t.getBoundingClientRect().height > 0);
      const ta = vus[vus.length - 1];
      if (!ta) return;
      const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set;
      ta.focus(); setter.call(ta, texte);
      ta.dispatchEvent(new Event("input", { bubbles: true }));
      ta.dispatchEvent(new Event("change", { bubbles: true }));
    }, TEXTE);
    await warten(900);
    const apresSetter = await champLire(page);
    o.mesure("apres_setter", apresSetter);
    const setterTient = apresSetter.longueur === TEXTE.length;
    o.ok(setterTient, `le SETTER NATIF remplit le champ (${apresSetter.longueur} caractere(s) sur ${TEXTE.length})`);

    // On vide, pour que le second essai parte du meme point.
    await page.evaluate(() => {
      const vus = [...document.querySelectorAll(".chat-ta")].filter((t) => t.getBoundingClientRect().height > 0);
      const ta = vus[vus.length - 1];
      if (!ta) return;
      const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set;
      ta.focus(); setter.call(ta, "");
      ta.dispatchEvent(new Event("input", { bubbles: true }));
    });
    await warten(600);

    // ---- essai 2 : LE CLAVIER, comme un vrai doigt ----
    let clavierPose = false;
    try {
      await page.evaluate(() => {
        const vus = [...document.querySelectorAll(".chat-ta")].filter((t) => t.getBoundingClientRect().height > 0);
        const ta = vus[vus.length - 1];
        if (ta) { ta.scrollIntoView({ block: "center" }); ta.focus(); }
      });
      await warten(300);
      await page.keyboard.type(TEXTE, { delay: 12 });
      clavierPose = true;
    } catch (e) {
      o.mesure("clavier_exception", String((e && e.message) || e).slice(0, 200));
    }
    await warten(900);
    const apresClavier = await champLire(page);
    o.mesure("apres_clavier", apresClavier);
    const clavierTient = apresClavier.longueur === TEXTE.length;
    o.ok(clavierTient, `le CLAVIER remplit le champ (${apresClavier.longueur} caractere(s) sur ${TEXTE.length})`);

    // ---- LE VERDICT, et il ne sort pas d'une intuition ----
    const camp = clavierTient && !setterTient ? "INSTRUMENT"
      : !clavierTient && !setterTient ? "APP"
        : "les deux passent : le champ n'est pas en cause ici";
    o.mesure("verdict", { setterTient, clavierTient, clavierPose, camp });
    o.ok(true, `VERDICT — setter:${setterTient ? "passe" : "echoue"} · clavier:${clavierTient ? "passe" : "echoue"} -> ${camp}`);

    // On laisse le champ propre : cette sonde n'envoie rien et ne laisse rien.
    await page.evaluate(() => {
      const vus = [...document.querySelectorAll(".chat-ta")].filter((t) => t.getBoundingClientRect().height > 0);
      const ta = vus[vus.length - 1];
      if (!ta) return;
      const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set;
      ta.focus(); setter.call(ta, "");
      ta.dispatchEvent(new Event("input", { bubbles: true }));
    });
  },
};
