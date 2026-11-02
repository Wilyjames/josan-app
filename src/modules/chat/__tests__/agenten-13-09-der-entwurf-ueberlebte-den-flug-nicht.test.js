// ============================================================
//  CE QUE L'ON TAPE PENDANT QU'UNE PHOTO MONTE NE DOIT PAS DISPARAITRE.
//
//  CE QUI A FAIT NAITRE CE BANC. Le 13.09.2026, en cherchant pourquoi un envoi
//  de la campagne VT2609 echouait toujours au meme endroit, la lecture ligne a
//  ligne de `MaChatSchichten.jsx` a nomme un defaut d'usage qui n'avait rien a
//  voir avec ce rouge, et que personne n'avait vu : le champ de saisie n'est
//  pas desactive pendant l'envoi (c'est voulu, un homme sur un chantier ne doit
//  pas attendre que sa photo monte pour taper la phrase suivante), mais la
//  branche de succes faisait `setTxt("")` A LA RESOLUTION de l'envoi, avec la
//  valeur d'ALORS. Tout ce qui avait ete tape pendant le vol partait sans un
//  mot, et sans trace.
//
//  POURQUOI SEULEMENT LA. Le chemin avec piece jointe est le seul assez long
//  pour recouvrir la saisie suivante : `prepFile` puis `saveFile` s'executent
//  AVANT `konv.senden`. Un envoi de texte seul se conclut trop vite pour qu'un
//  doigt ait le temps d'ecrire par-dessus.
//
//  C'EST LE MEME MAL QUE R16 ②, PAR L'AUTRE BORD. R16 ② (03.09) avait ferme la
//  perte sur un envoi REFUSE : le brouillon reste et le refus se dit. Restait
//  la perte sur un envoi REUSSI. La regle est desormais une seule, en pur :
//  on ne vide QUE ce que l'on a reellement envoye.
//
//  CE BANC MESURE DEUX CHOSES ET PAS UNE. La fonction pure sur ses bords, et
//  le fait que l'ecran L'APPELLE — parce qu'une regle juste qu'aucun ecran
//  n'appelle est le troisieme genre de defaut de cette maison.
// ============================================================
import process from "node:process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { brouillonNachSenden } from "../logic.js";

const JSX_PFAD = path.join(process.cwd(), "src", "modules", "chat", "components", "MaChatSchichten.jsx");
const JSX = readFileSync(JSX_PFAD, "utf8");

describe("CHAT · le brouillon survit au vol de l'envoi", () => {
  it("CE QUI A ETE ENVOYE se vide : le champ repart propre", () => {
    expect(brouillonNachSenden("Zufahrt ist die Ostseite", "Zufahrt ist die Ostseite")).toBe("");
  });

  it("UN ESPACE DE FIN n'est pas une phrase neuve — la comparaison est ajustee des deux cotes", () => {
    expect(brouillonNachSenden("Zufahrt ist die Ostseite", "Zufahrt ist die Ostseite  ")).toBe("");
    expect(brouillonNachSenden("  Zufahrt  ", "Zufahrt")).toBe("");
  });

  it("CE QUI A ETE TAPE PENDANT LE VOL reste, mot pour mot", () => {
    const envoye = "Foto vom Zugang";
    const pendant = "Foto vom Zugang und noch etwas";
    expect(brouillonNachSenden(envoye, pendant)).toBe(pendant);
  });

  it("UN BROUILLON ENTIEREMENT NEUF reste aussi — le cas du doigt rapide", () => {
    expect(brouillonNachSenden("Foto vom Zugang", "Wir treffen uns um 6h00")).toBe("Wir treffen uns um 6h00");
  });

  it("LES BORDS NE JETTENT RIEN : null, undefined et le champ vide se lisent sans exception", () => {
    expect(brouillonNachSenden(null, null)).toBe("");
    expect(brouillonNachSenden(undefined, "")).toBe("");
    expect(brouillonNachSenden("", "neu")).toBe("neu");
    expect(brouillonNachSenden("gesendet", null)).toBe("");
  });

  // ----------------------------------------------------------
  //  ET L'ECRAN L'APPELLE : une regle sans appelant ne protege personne.
  // ----------------------------------------------------------
  it("L'ECRAN N'EFFACE PLUS A L'AVEUGLE : plus aucun `setTxt(\"\")` inconditionnel", () => {
    const lignesDeCode = JSX.split(/\r?\n/).filter((l) => !l.trim().startsWith("//"));
    expect(lignesDeCode.join("\n"), "un vidage inconditionnel est revenu dans le composant")
      .not.toMatch(/setTxt\(\s*""\s*\)/);
  });

  it("L'ECRAN PASSE PAR LA REGLE PURE, pour le texte ET pour la piece jointe", () => {
    expect(JSX).toContain("brouillonNachSenden");
    expect(JSX, "le vidage du texte lit la valeur au moment ou React l'applique")
      .toMatch(/setTxt\(\s*\(jetzt\)\s*=>\s*brouillonNachSenden\(t,\s*jetzt\)\s*\)/);
    expect(JSX, "la piece jointe suit la meme regle : on ne retire que CELLE qui est partie")
      .toMatch(/setAnhang\(\s*\(jetzt\)\s*=>\s*\(jetzt === anhang \? null : jetzt\)\s*\)/);
  });

  it("LE CHAMP RESTE OUVERT PENDANT LE VOL — c'est la raison d'etre de la regle", () => {
    const champ = JSX.slice(JSX.indexOf('className="inp chat-ta"'), JSX.indexOf('className="inp chat-ta"') + 400);
    expect(champ, "desactiver le champ serait l'autre remede, et il a ete ECARTE")
      .not.toMatch(/disabled=\{\s*busy/);
  });
});
