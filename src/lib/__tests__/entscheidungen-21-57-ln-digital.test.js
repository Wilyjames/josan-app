// ============================================================
//  01.10.2026 — LES DÉCISIONS 21 À 32 DU LEISTUNGSNACHWEIS DIGITAL.
//
//  le propriétaire a tranché trente-sept décisions déléguées (clause 298,
//  `docs/DECISIONS-21-57-TRANCHEES-2026-10-01.md`). Huit touchent le LN
//  digital. Chaque cas de ce banc CITE SON NUMÉRO, parce qu'une décision se
//  cite et ne se rediscute pas : si quelqu'un veut l'inverse, il change la
//  décision, pas l'assertion.
//
//  CE QUE CE BANC TIENT, et pourquoi il existe en plus des portes. Les portes
//  de `dokument/ablage.js` sont HORS DU CHAMP du Gate Sweep — le fichier le
//  dit lui-même en tête de `versenden`, de `geteilt` et de `korrigieren`,
//  parce que leur garde passe par une CONSTANTE (`DOKUMENTE_BEREICH`) et non
//  par un domaine littéral. Le balayage ne voit donc pas la garde du motif de
//  l'archivage, et je l'ai mesuré avant d'écrire : `gate-sweep --tor
//  archivieren` ne rend que le `archivieren` du module chat. Ce qui n'est pas
//  balayé doit être tenu ici, sinon il n'est tenu nulle part.
//
//  DONNÉES INVENTÉES : « Theo Muster », « Musterbahn AG ».
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { darfZoneUnterschreiben, SAKRA_CODES } from "../dokument/unterschrift.js";
import { DOKUMENT_REFUS } from "../dokument/objekt.js";
import { dokumentAblage } from "../dokument/ablage.js";
import { SCHREIB_BEREICHE } from "../roles.js";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import DokumentAnsicht from "../../modules/dateien/components/DokumentAnsicht.jsx";
import { DOKUMENT, GABARIT } from "../../modules/phasec/__tests__/_phasec-fixtures.js";

const lire = (p) => readFileSync(new URL(`../../${p}`, import.meta.url), "utf8");
const ABLAGE = lire("lib/dokument/ablage.js");
const SCHIRM = lire("modules/dateien/components/DokumentAnsicht.jsx");

/** Un LNW minimal, déjà normalisé par la porte quand elle le relit. */
const dokument = (zusatz = {}) => ({
  id: "dok-muster", vorlage: "lnw-infrago", version: 1, zustand: "entwurf",
  baustelle: "2026-10-05|0", felder: {}, tabellen: {}, zuErgaenzen: [],
  unterschriften: [], umlauf: [], ...zusatz,
});
const ZONE_KUNDE = { id: "kunde", recht: { art: "kunde" } };

// ============================================================
describe("n°23 (DROIT) · le refus de la zone client nomme AUSSI sa sortie", () => {
  it("sans aucun Sakra sur les Schichten, le refus dit pourquoi ET ce qui reste ouvert", () => {
    // « Un refus sans porte de sortie est une impasse ; un refus qui nomme sa
    // sortie est une règle. » Le refus générique supposait qu'un AUTRE tient
    // l'appareil ; ici personne ne le tient, et il envoyait chercher un
    // collègue qui n'existe pas sur ce document.
    const nein = darfZoneUnterschreiben(ZONE_KUNDE, { name: "Theo Muster", drole: "einsatzleiter" },
      dokument(), [], { kundenName: "Musterbahn AG" });
    expect(nein, "la zone client doit refuser sans Sakra").not.toBeNull();
    expect(nein.code).toBe("kein_sakra_auf_den_schichten");
    const texte = DOKUMENT_REFUS[nein.code];
    for (const code of SAKRA_CODES) expect(texte, `le code ${code} est nommé`).toContain(code);
    expect(texte, "la sortie sur le papier est nommée").toMatch(/Papier/);
  });

  it("LA LISTE DES HÔTES NE S'ÉTEND PAS : avec un Sakra présent, un autre reste refusé", () => {
    // Le droit n'a pas bougé d'un pouce, et c'est le point de la décision :
    // « Qui peut tenir l'appareil pendant qu'un client signe est une question
    // de droit, et je ne l'élargis pas de ma main. »
    const einsaetze = [{ name: "Gerda Muster", funktion: `${SAKRA_CODES[0]} SI` }];
    const nein = darfZoneUnterschreiben(ZONE_KUNDE, { name: "Theo Muster", drole: "master" },
      dokument(), einsaetze, { kundenName: "Musterbahn AG" });
    expect(nein.code, "un non-Sakra garde l'ancien refus, celui du droit").toBe("nicht_zustaendig");
    const ja = darfZoneUnterschreiben(ZONE_KUNDE, { name: "Gerda Muster", drole: "einsatzleiter" },
      dokument(), einsaetze, { kundenName: "Musterbahn AG" });
    expect(ja, "le Sakra du document signe, comme avant").toBeNull();
  });
});

// ============================================================
describe("n°21 · l'envoi d'une version non libérée AVERTIT et ne refuse pas", () => {
  it("aucune porte ne refuse l'envoi faute de libération", () => {
    // La route du palier 1 est en ligne : la fermer casserait un chemin
    // déployé. Ce cas garde l'ABSENCE d'un verrou, ce qu'aucun test d'appel
    // ne pourrait faire tant que le verrou n'existe pas.
    const versenden = ABLAGE.slice(ABLAGE.indexOf("async versenden("), ABLAGE.indexOf("async geteilt("));
    expect(versenden).not.toMatch(/refus\(\s*"(ohne_freigabe|nicht_freigegeben|keine_freigabe)"/);
  });

  it("et l'écran le DIT avant le geste, en nommant ce qui sera inscrit", () => {
    const senden = SCHIRM.slice(SCHIRM.indexOf("const appSenden"), SCHIRM.indexOf("const zustandSetzen") + 1);
    expect(senden, "la question d'envoi doit porter la phrase").toMatch(/freigabe \?/);
    expect(SCHIRM).toMatch(/Diese Fassung ist nicht freigegeben/);
    expect(SCHIRM, "elle dit aussi ce que le Verlauf gardera").toMatch(/Verlauf hält fest/);
  });
});

// ============================================================
describe("n°22 · le téléchargement ne fige pas la version", () => {
  it("la porte du téléchargement ne pose AUCUNE marque de distribution", () => {
    // `istVerteilt` fait qu'une correction se pose sur une version neuve :
    // c'est ce figement que le téléchargement déclenchait. Le fait, lui, reste.
    const h = ABLAGE.slice(ABLAGE.indexOf("async heruntergeladen("), ABLAGE.indexOf("async anManagerZurueck("));
    expect(h, "le téléchargement ne doit plus marquer la distribution").not.toMatch(/verteiltMarkieren/);
    expect(h, "mais il garde son entrée de circulation").toMatch(/UMLAUF_ART\.HERUNTERGELADEN/);
    expect(h, "et sa trace au Verlauf").toMatch(/ausgangsdokument_heruntergeladen/);
  });

  it("TÉMOIN — l'envoi et le partage, eux, figent toujours", () => {
    // Sans ce témoin, une main qui retirerait `verteiltMarkieren` PARTOUT
    // rendrait le cas précédent vert en cassant la règle qu'il protège.
    const v = ABLAGE.slice(ABLAGE.indexOf("async versenden("), ABLAGE.indexOf("async geteilt("));
    const g = ABLAGE.slice(ABLAGE.indexOf("async geteilt("), ABLAGE.indexOf("async unterschreiben("));
    expect(v).toMatch(/verteiltMarkieren/);
    expect(g).toMatch(/verteiltMarkieren/);
  });
});

// ============================================================
describe("n°26 (DROIT) · l'archivage, et aucune porte d'effacement", () => {
  it("le domaine est ÉTROIT : la Geschäftsführung et l'Administrator, nommés", () => {
    const d = SCHREIB_BEREICHE.dokument_archivieren;
    expect(d, "le domaine doit exister dans la matrice").toBeTruthy();
    expect(new Set(d.standard)).toEqual(new Set(["master", "chefin"]));
    // Et il ne se confond pas avec « dateien », qui ouvre à neuf profils.
    expect(d.standard.length).toBeLessThan(SCHREIB_BEREICHE.dateien.standard.length);
  });

  it("LE MOTIF EST OBLIGATOIRE, et refusé par son nom", async () => {
    const r = await dokumentAblage.archivieren("dok-muster", { grund: "   ", von: "Theo Muster" });
    expect(r.refus, "un motif de blancs ne passe pas").toBeTruthy();
    expect(r.refus.code).toBe("archiv_ohne_grund");
    expect(DOKUMENT_REFUS.archiv_ohne_grund).toBeTruthy();
  });

  it("AUCUN NOM D'EFFACEMENT dans les portes exportées du module", () => {
    // « Aucune porte d'effacement n'est ouverte. » Un document qui sort de la
    // maison ne s'efface pas, il se range.
    const interdits = /\b(loeschen|entfernen|verwerfen|vernichten|delete|purge)\b/i;
    for (const nom of Object.keys(dokumentAblage)) {
      expect(nom, `la porte « ${nom} » porte un nom d'effacement`).not.toMatch(interdits);
    }
  });

  it("et la porte existe vraiment, avec sa garde et sa trace nommée", () => {
    const a = ABLAGE.slice(ABLAGE.indexOf("async archivieren("), ABLAGE.indexOf("async rueckgabe("));
    expect(a, "la garde du droit").toMatch(/wache\("archivieren"\)/);
    expect(a, "la garde du motif, lisible et non derrière un alias").toMatch(/!clean\(grund\)/);
    expect(a, "sa trace porte son propre code").toMatch(/ausgangsdokument_archiviert/);
    expect(ABLAGE, "le domaine étroit est câblé sur la porte").toMatch(/archivieren: "dokument_archivieren"/);
  });
});

// ============================================================
describe("n°28 · la trace du partage dit ce qu'elle NE sait pas", () => {
  it("le motif nomme le canal externe et le destinataire inconnu", () => {
    const g = ABLAGE.slice(ABLAGE.indexOf("async geteilt("), ABLAGE.indexOf("async unterschreiben("));
    expect(g).toMatch(/externen Kanal geteilt/);
    expect(g, "et il dit que l'app ne connaît pas le destinataire").toMatch(/Empfänger der App nicht bekannt/);
    expect(g, "l'ancienne formule ne prétend plus rien").not.toMatch(/Teilen-Funktion des Geräts geteilt/);
  });
});

// ============================================================
describe("n°31 · la Blockschrift est une attente, jamais un refus", () => {
  it("aucune porte ne juge la casse : le seul refus est le nom VIDE", () => {
    const u = lire("lib/dokument/unterschrift.js");
    expect(u).not.toMatch(/toUpperCase|toLocaleUpperCase/);
    expect(u, "le refus du nom manquant, lui, reste").toMatch(/kunde_ohne_name/);
  });

  it("et la consigne vit À CÔTÉ DU CHAMP, en disant qu'elle n'est pas vérifiée", () => {
    expect(SCHIRM).toMatch(/dokument\.blockschrift-hinweis/);
    expect(SCHIRM).toMatch(/Bitte in Blockschrift schreiben/);
    expect(SCHIRM, "une consigne muette sur ce point se lirait comme une règle de la machine")
      .toMatch(/App prüft die Schreibweise nicht/);
  });

  it("le mot d'état « konform » n'est sur aucun des deux écrans", () => {
    // Mesure du 01.10 : il n'y était déjà pas. Ce cas empêche qu'il revienne.
    const lnw = lire("modules/ln/components/LnwVorbereitung.jsx");
    for (const [nom, src] of [["DokumentAnsicht", SCHIRM], ["LnwVorbereitung", lnw]]) {
      expect(src, `« konform » est revenu dans ${nom}`).not.toMatch(/[^t]konform/i);
    }
  });
});

// ============================================================
//  LE BOUTON SORT VRAIMENT, ET SEULEMENT POUR QUI Y A DROIT.
//
//  CE QUE CE BLOC N'EST PAS, et je le dis plutôt que de le laisser croire :
//  ce n'est PAS une mesure d'écran. Un banc n'est pas un navigateur. Les
//  quatre gestes de ce lot ont été cherchés au navigateur le 01.10 ; seule la
//  file des non attribués a pu être jouée (7 lignes, 0 une fois cochée, 7 au
//  retour), parce que les trois autres vivent dans `DokumentAnsicht` et que
//  la démonstration locale ne porte AUCUN Leistungsnachweis digital à ouvrir.
//
//  Ce que ce bloc tient à la place : le composant est RENDU pour de vrai, et
//  le bouton apparaît ou non selon le droit et l'état. C'est moins qu'un
//  écran mesuré et c'est plus qu'une lecture du source, qui ne dirait pas si
//  la condition se rend.
// ============================================================
const rendre = (props) => renderToStaticMarkup(createElement(DokumentAnsicht, {
  dokument: DOKUMENT, kette: [DOKUMENT], gabarit: GABARIT, darfSchreiben: true,
  akteur: "Theo Muster", toast: () => {}, onSchliessen: () => {},
  ...props,
}));

describe("n°26 · le geste d'archivage se rend selon le droit, et jamais deux fois", () => {
  it("avec le droit et le fil, le bouton est là", () => {
    const html = rendre({ onArchivieren: async () => ({}), darfArchivieren: true });
    expect(html).toContain('data-anker="dokument.archivieren"');
    expect(html, "et il porte ce qu'il fera").toContain("bleibt auffindbar");
  });

  it("SANS LE DROIT, rien ne se rend — un bouton grisé serait une invitation", () => {
    const html = rendre({ onArchivieren: async () => ({}), darfArchivieren: false });
    expect(html).not.toContain('data-anker="dokument.archivieren"');
  });

  it("SANS LE FIL non plus : un bouton que personne n'a câblé est un geste mort", () => {
    const html = rendre({ onArchivieren: null, darfArchivieren: true });
    expect(html).not.toContain('data-anker="dokument.archivieren"');
  });

  it("et sur une pièce DÉJÀ archivée, il disparaît", () => {
    const html = rendre({
      dokument: { ...DOKUMENT, zustand: "archiviert" },
      kette: [{ ...DOKUMENT, zustand: "archiviert" }],
      onArchivieren: async () => ({}), darfArchivieren: true,
    });
    expect(html).not.toContain('data-anker="dokument.archivieren"');
  });
});

describe("n°31 · la consigne de Blockschrift vit à côté du champ du client", () => {
  it("l'ancre est posée, et la phrase dit que rien n'est vérifié", () => {
    // Ce cas reste une lecture du SOURCE et non du rendu : le champ du nom
    // client n'apparaît que le pad ouvert, c'est-à-dire après un clic, et un
    // rendu statique ne l'atteint pas. Le dire vaut mieux que de le taire.
    expect(SCHIRM).toContain('data-anker="dokument.blockschrift-hinweis"');
    expect(SCHIRM).toContain("App prüft die Schreibweise nicht");
  });
});
