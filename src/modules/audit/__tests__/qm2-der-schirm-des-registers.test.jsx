// ============================================================
//  QM2 · 01.10.2026 — L'ÉCRAN DU REGISTRE DES ÉCARTS, À DEUX ÉTAGES.
//
//  CE QUE CET ÉCRAN EST. Mesuré le 01.10 : le registre portait onze
//  opérations — les six étapes de la réforme R13, plus la réouverture — et
//  son dépôt n'était appelé que trois fois dans toute l'application, les
//  trois fois par `liste()`. Les dix écritures n'avaient aucun appelant.
//  Cet écran est cet appelant, et rien d'autre.
//
//  UNIT — ce que l'écran tient tout seul : ses tables couvrent ce que le
//  module peut produire, il ne recopie AUCUNE liste de profils, et ses
//  filtres s'accordent avec le statut DÉRIVÉ au lieu d'en inventer un second.
//
//  KETTE — ce que l'écran fait avec le VRAI dépôt : un dossier entre, son
//  état et ses manques se lisent à l'écran, les gestes que la matrice refuse
//  sont fermés AVEC leur motif, et une liste non lue ne se montre jamais
//  comme une liste vide.
//
//  CE QU'IL NE PROUVE PAS, ET IL LE DIT : un banc n'est pas un navigateur. Il
//  ne mesure aucun rectangle et ne dit pas si l'écran est lisible au pouce.
//  La preuve d'écran reste due, aux deux largeurs.
//
//  MONDE INVENTÉ : « Musterstadt Hbf », « Theo Muster », « Gerda Muster ».
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { _resetDemo } from "../../notifications/repository.js";
import {
  SCHREIB_BEREICHE, DISPO_ALLOW, istProfil, darfSchreiben,
} from "../../../lib/roles.js";
import {
  nichtkonformitaetenRepository as REGISTER, NK_QK, NK_STATUS, NK_HERKUNFT,
  NK_MELDEN_AN, NK_ZIEL_VIEW, nkStatus, nkFehlendeSchritte, nkSichtbarFuer,
  NK_STATUS_WORT, NK_FEHLT_WORT,
} from "../../../lib/audit/nichtkonformitaeten.js";
import { NK_BEREICH } from "../rechte.js";
import NkRegister from "../components/NkRegister.jsx";
import { readFileSync } from "node:fs";

const SOURCE = readFileSync(new URL("../components/NkRegister.jsx", import.meta.url), "utf8");
const ZIEL = { art: "akte", id: "AKTE-2026-0042", bezeichnung: "Musterstadt Hbf" };
const T = (h) => `2026-10-0${h}T08:00:00.000Z`;
const sitzung = (name, drole) => setVerlaufAkteur({ name, drole });

const rendre = (props, daten) => {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  if (daten !== undefined) qc.setQueryData(NK_QK, daten);
  return renderToStaticMarkup(createElement(
    QueryClientProvider, { client: qc },
    createElement(NkRegister, { drole: "qm", ...props })));
};

async function erfassen(extra = {}) {
  return REGISTER.erfassen({
    herkunft: "kontrolle", herkunftRef: "KON-1", ziel: ZIEL,
    titel: "GSM-R-Gerät fehlte bei der Kontrolle",
    beschreibung: "Drei vorgesehen, zwei vorhanden.", jetzt: T(1), ...extra,
  });
}

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  _resetDemo();
  sitzung("Gerda Muster", "chefin");
});
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

// ------------------------------------------------------------ étage UNIT
describe("QM2 · UNIT — l'écran ne tient aucune vérité à lui", () => {
  it("① il ne recopie AUCUNE liste de profils : il nomme quatre domaines", () => {
    // Une liste recopiée dans un écran diverge de la matrice au premier
    // changement, et c'est la leçon que la maison a payée avec KOORD_ROLLEN.
    for (const profil of Object.keys(DISPO_ALLOW)) {
      expect(SOURCE, `le profil « ${profil} » est écrit en dur dans l'écran`)
        .not.toMatch(new RegExp(`["']${profil}["']`));
    }
    // 07.10.2026, lot Q4 : un quatrième, `nichtkonformitaet_massnahme`. Il
    // porte le MILIEU de la chaîne — la mesure immédiate, la mesure avec son
    // responsable et son délai, la correction déclarée faite — et il est
    // ouvert à l'Einsatzleitung, qui commande le chantier. Ni l'évaluation,
    // ni la vérification d'efficacité, ni la clôture ne bougent.
    expect(Object.values(NK_BEREICH).sort()).toEqual([
      "nichtkonformitaet", "nichtkonformitaet_abschluss",
      "nichtkonformitaet_massnahme", "nichtkonformitaet_melden",
    ]);
    for (const b of Object.values(NK_BEREICH)) {
      expect(SCHREIB_BEREICHE[b], `le domaine « ${b} » n'est pas dans la matrice`).toBeTruthy();
    }
  });

  it("② il demande le droit à la matrice, jamais à une table locale", () => {
    expect(SOURCE).toMatch(/darfSchreiben\(bereich, drole, schreibRechte\)/);
    expect(SOURCE, "un écran ne décide pas d'un droit").not.toMatch(/standard\s*[:=]/);
  });

  it("③ chaque état que le module peut produire a son mot à l'écran", () => {
    // 28.10.2026 · EXT-03 — la table des mots a quitté l'écran pour le module
    // (NK_STATUS_WORT) : le livre Qualität la lit aussi (« Inhalt = Bildschirm »).
    // Même exigence, sur la table que l'écran importe, et l'écran l'importe.
    expect(SOURCE).toContain("const STATUS_WORT = NK_STATUS_WORT;");
    for (const s of NK_STATUS) {
      expect(String(NK_STATUS_WORT[s] || ""), `l'état « ${s} » n'a pas de mot`).not.toBe("");
    }
  });

  it("④ chaque étape manquante que le module peut nommer a sa phrase", () => {
    // La liste n'est pas recopiée de mémoire : elle est PRODUITE par le
    // module sur un dossier nu, puis sur un dossier complet.
    const nu = { id: "x" };
    // 28.10.2026 · EXT-03 — même déplacement que ③ (NK_FEHLT_WORT).
    expect(SOURCE).toContain("const FEHLT_WORT = NK_FEHLT_WORT;");
    for (const f of nkFehlendeSchritte(nu)) {
      expect(String(NK_FEHLT_WORT[f] || ""), `l'étape manquante « ${f} » n'a pas de phrase`).not.toBe("");
    }
    expect(String(NK_FEHLT_WORT.ursache_unvollstaendig || ""), "l'analyse de cause incomplète a sa propre phrase")
      .not.toBe("");
  });

  it("⑤ les sept origines de la lettre sont offertes à la saisie", () => {
    expect(SOURCE).toMatch(/Object\.keys\(NK_HERKUNFT\)/);
    expect(Object.keys(NK_HERKUNFT)).toHaveLength(7);
  });

  it("⑥ aucune phrase ne porte de nombre : un compte vit dans sa pastille", () => {
    // `tt()` ne trouve jamais une clé qui commence par un chiffre, et une
    // phrase interpolée avec un compte sort en allemand dans les cinq autres
    // langues. On cherche donc un `tt(` dont l'argument porte une interpolation.
    const verdaechtig = [...SOURCE.matchAll(/tt\(`[^`]*\$\{[^`]*`\)/g)].map((m) => m[0]);
    expect(verdaechtig, `une phrase interpolée est passée dans tt() : ${verdaechtig.join(" | ")}`)
      .toHaveLength(0);
  });
});

// ------------------------------------------------------------ étage KETTE
describe("QM2 · KETTE — l'écran, le vrai dépôt et la matrice", () => {
  it("⑦ une liste NON LUE ne se montre pas comme une liste vide", () => {
    const html = rendre({}, undefined);
    expect(html).toContain('data-anker="nk.ungelesen"');
    expect(html).toContain("nicht gemessen");
    expect(html, "un registre non lu ne dit pas « rien n'est ouvert »")
      .not.toContain('data-anker="nk.leer"');
  });

  it("⑧ une liste LUE et vide le dit avec ses mots, et ce n'est pas la même phrase", () => {
    const html = rendre({}, []);
    expect(html).toContain('data-anker="nk.leer"');
    expect(html).not.toContain('data-anker="nk.ungelesen"');
  });

  it("⑨ un dossier du VRAI dépôt se rend avec son état et ses manques nommés", async () => {
    const { nichtkonformitaet } = await erfassen();
    const liste = await REGISTER.liste();
    expect(liste).toHaveLength(1);
    const html = rendre({}, liste);
    expect(html).toContain('data-anker="nk.dossier"');
    expect(html).toContain(`data-nk="${nichtkonformitaet.id}"`);
    expect(html).toContain('data-stand="erfasst"');
    expect(html, "le chantier ne se traduit pas et doit se lire").toContain("Musterstadt Hbf");
    // Les manques du dossier nu, chacun avec son ancre : c'est le module qui
    // les nomme, l'écran ne fait que les rendre.
    for (const f of nkFehlendeSchritte(nichtkonformitaet)) {
      expect(html, `l'étape manquante « ${f} » n'est pas rendue`)
        .toContain(`data-anker="nk.fehlt.${f}"`);
    }
  });

  it("⑩ LA CHARNIÈRE : le geste que la matrice refuse est FERMÉ, et il dit pourquoi", async () => {
    await erfassen();
    const liste = await REGISTER.liste();
    // Le Qualitätsmanagement évalue — et il ne clôt pas.
    expect(darfSchreiben(NK_BEREICH.bearbeiten, "qm")).toBe(true);
    expect(darfSchreiben(NK_BEREICH.abschluss, "qm")).toBe(false);
    const html = rendre({ drole: "qm" }, liste);
    const bewerten = html.slice(html.indexOf('data-anker="nk.geste.bewerten"'));
    expect(bewerten.slice(0, 220), "évaluer est sa matière : le geste doit être ouvert")
      .not.toMatch(/disabled/);
    const schliessen = html.slice(html.indexOf('data-anker="nk.geste.schliessen"'));
    expect(schliessen.slice(0, 220), "clore est une décision : le geste doit être fermé")
      .toMatch(/disabled/);
    expect(html, "un geste fermé doit dire le domaine qui le refuse")
      .toContain(SCHREIB_BEREICHE[NK_BEREICH.abschluss].label);
  });

  it("⑪ TÉMOIN POSITIF — le même écran ouvre la clôture au profil qui l'a", async () => {
    await erfassen();
    const liste = await REGISTER.liste();
    const html = rendre({ drole: "chefin" }, liste);
    const schliessen = html.slice(html.indexOf('data-anker="nk.geste.schliessen"'));
    expect(schliessen.slice(0, 220), "la Geschäftsführung clôt : sans cela ⑩ passerait sur un écran mort")
      .not.toMatch(/disabled/);
  });

  it("⑫ la saisie est offerte à un profil qui SIGNALE sans pouvoir évaluer", async () => {
    expect(darfSchreiben(NK_BEREICH.melden, "kraftstoff")).toBe(true);
    expect(darfSchreiben(NK_BEREICH.bearbeiten, "kraftstoff")).toBe(false);
    const html = rendre({ drole: "kraftstoff" }, []);
    const neu = html.slice(html.indexOf('data-anker="nk.geste.erfassen"'));
    expect(neu.slice(0, 260), "signaler est ouvert à tous les profils").not.toMatch(/disabled/);
  });

  it("⑬ l'état rendu est celui que le module DÉRIVE, à chaque étape", async () => {
    const { nichtkonformitaet: n } = await erfassen();
    await REGISTER.bewerten({ id: n.id, schwere: "hoch", wesentlich: true, jetzt: T(2) });
    const m = await REGISTER.massnahmeHinzufuegen({
      id: n.id, text: "Gerät ersetzen", verantwortlich: "Theo Muster", frist: "2026-10-10", jetzt: T(3),
    });
    await REGISTER.korrekturMelden({ id: n.id, massnahmeId: m.massnahme.id, jetzt: T(4) });
    const liste = await REGISTER.liste();
    expect(nkStatus(liste[0])).toBe("korrektur_gemeldet");
    const html = rendre({}, liste);
    expect(html).toContain('data-stand="korrektur_gemeldet"');
    expect(html, "la mesure et son responsable doivent se lire").toContain("Theo Muster");
    expect(html, "une correction déclarée n'est pas une efficacité vérifiée")
      .toContain('data-anker="nk.fehlt.wirksamkeit"');
  });

  // 01.10.2026 · QM2, décision relayée par la fenêtre intégratrice : la vue
  //  s'ouvre aux QUINZE profils, parce que signaler est ouvert à tous et qu'un
  //  geste caché dans un autre écran serait moins franc. Mais voir le registre
  //  entier n'est pas signaler.
  it("⑭ les onze qui ne peuvent que SIGNALER ne voient que ce qu'ils ont signalé", async () => {
    sitzung("Gerda Muster", "chefin");
    await erfassen({ titel: "Von der Geschäftsführung erfasst" });
    sitzung("Theo Muster", "kraftstoff");
    await erfassen({ herkunftRef: "KON-2", titel: "Von der Kraftstoffstelle erfasst" });
    const liste = await REGISTER.liste();
    expect(liste, "les deux dossiers existent au registre").toHaveLength(2);

    const sien = rendre({ drole: "kraftstoff", person: "Theo Muster" }, liste);
    expect(sien, "il doit voir ce qu'il a signalé").toContain("Von der Kraftstoffstelle erfasst");
    expect(sien, "il ne doit pas voir le registre entier")
      .not.toContain("Von der Geschäftsführung erfasst");

    const tout = rendre({ drole: "qm", person: "Quirin Muster" }, liste);
    expect(tout, "le Qualitätsmanagement voit les deux").toContain("Von der Kraftstoffstelle erfasst");
    expect(tout).toContain("Von der Geschäftsführung erfasst");
  });

  // 01.10.2026 · QM2 — L'HÔTE NE PASSE PAS LA FORME QUE L'ON CROIT.
  //
  //  Mesuré dès que la porte fut posée : App.jsx passe `{ name: "…" }`, parce
  //  que c'est la forme qu'il a sous la main. Comparée telle quelle, elle rend
  //  « [object Object] », qui n'est l'auteur de rien : les onze profils qui ne
  //  peuvent que signaler n'auraient vu AUCUN dossier, pas même les leurs. Le
  //  tort penchait du bon côté, mais il rendait l'écran muet pour onze profils
  //  sur quinze, sans un mot. On demande donc qui c'est à `akteurPerson`, la
  //  réponse de la maison, celle-là même qui a écrit `erfasstVon`.
  it("⑮ l'écran reconnaît son auteur quelle que soit la forme que l'hôte passe", async () => {
    sitzung("Theo Muster", "kraftstoff");
    await erfassen({ titel: "Von der Kraftstoffstelle erfasst" });
    const liste = await REGISTER.liste();
    for (const forme of ["Theo Muster", { name: "Theo Muster" }]) {
      const html = rendre({ drole: "kraftstoff", person: forme }, liste);
      expect(html, `la forme ${JSON.stringify(forme)} ne reconnaît pas l'auteur`)
        .toContain("Von der Kraftstoffstelle erfasst");
    }
    // Et ce qui n'est PAS quelqu'un ne devient pas un passe-partout.
    for (const faux of ["[object Object]", null, ""]) {
      const html = rendre({ drole: "kraftstoff", person: faux }, liste);
      expect(html, `« ${String(faux)} » ouvre le registre`).not.toContain('data-anker="nk.dossier"');
    }
  });

  it("⑯ sans personne nommée, on ne montre RIEN plutôt que tout", async () => {
    await erfassen();
    const liste = await REGISTER.liste();
    const html = rendre({ drole: "kraftstoff", person: null }, liste);
    expect(html, "une session sans acteur n'a pas tous les droits")
      .not.toContain('data-anker="nk.dossier"');
    expect(html, "et la liste reste LUE : ce n'est pas « non mesuré »")
      .toContain('data-anker="nk.leer"');
  });

  it("⑯ la vue est ouverte aux QUINZE profils, et la règle de lecture la borne", () => {
    const sans = Object.entries(DISPO_ALLOW)
      .filter(([, v]) => !v.includes(NK_ZIEL_VIEW)).map(([p]) => p);
    expect(sans, `des profils n'ont pas la vue du registre : ${sans.join(", ")}`).toEqual([]);
    expect(Object.keys(DISPO_ALLOW)).toHaveLength(15);
    // Et la borne n'est pas dans l'écran : elle est dans le module, pure.
    expect(nkSichtbarFuer([{ id: "a", erfasstVon: "X" }], { drole: "kraftstoff", person: "Y" }))
      .toEqual([]);
    expect(nkSichtbarFuer([{ id: "a", erfasstVon: "X" }], { drole: "teamleiter", person: "Y" }))
      .toHaveLength(1);
  });

  it("⑰ la cloche du registre et l'écran se rejoignent : même vue, même profil", () => {
    // Une cloche qui vise une vue que son destinataire n'a pas n'atterrit
    // nulle part, sans un mot. Les deux moitiés doivent donc coïncider.
    for (const an of NK_MELDEN_AN) {
      expect(istProfil(an), `« ${an} » n'est pas un profil`).toBe(true);
      expect(DISPO_ALLOW[an], `« ${an} » n'a pas la vue du registre`).toContain(NK_ZIEL_VIEW);
    }
  });
});
