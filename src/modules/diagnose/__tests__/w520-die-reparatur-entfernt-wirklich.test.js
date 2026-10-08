// ============================================================
//  08.10.2026 · clause 520 : « JETZT REPARIEREN » RETIRE VRAIMENT,
//  ET LA BOUCLE SE REFERME.
//
//  CE QUE WILFRID A MONTRÉ. System-Health : « 2 Benachrichtigung(en)
//  erreichen niemanden · TECHNISCH REPARIERBAR · → entfernen », et rien pour
//  le faire. Le constat nommait le défaut, l'écran promettait « technisch
//  reparierbar », et il fallait sortir de l'app pour y toucher.
//
//  CE QUI MANQUAIT AU BANC, et c'est ce fichier. Le CONSTAT était gardé
//  (n°448 : les cinq formes d'adresse, les deux sources exigées, le vert qui
//  n'invente rien). La RÉPARATION ne l'était pas : ni la table qui dit où une
//  porte existe, ni le fait que la porte retire dans LE MAGASIN QUE L'ÉCRAN A
//  LU, ni que le constat s'éteigne après. Un bouton qu'aucun banc ne suit
//  peut cesser de réparer sans que rien ne rougisse.
//
//  POURQUOI LE MAGASIN COMPTE ICI. L'écran lit `state:notifv2` en entier pour
//  juger (la cloche par profil ne montrerait pas les adresses mortes), et la
//  porte `zurueckziehenAlle` lit et réécrit CETTE clé. Les ids vus et les ids
//  retirés viennent donc du même endroit. Ce banc le joue au lieu de le
//  supposer : semis dans le magasin, constat, retrait, constat rejoué.
//
//  DONNÉES INVENTÉES : ids « w520-* », salariés et comptes de fantaisie.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { diagnose, reparaturPlan } from "../../../lib/diagnose.js";
import { meldungenFuerDiagnose, gueltigeZieleFuerDiagnose } from "../sammler.js";
import { notificationsRepository, KV_NOTIF_V2_KEY, _resetDemo } from "../../notifications/repository.js";
import AUTO from "../../../i18n.auto.js";

const LANGS5 = ["fr", "en", "tr", "pl", "ro"];

/** CE QUE LE DICTIONNAIRE DÉCLARE, et non ce qu'il rend : `ttFor` retombe sur
 *  l'allemand quand la clé manque, donc comparer les valeurs confondrait une
 *  clé absente avec un mot de la maison gardé tel quel. */
const deklariert = (lang, de) => {
  const d = AUTO[lang];
  return d && Object.prototype.hasOwnProperty.call(d, de) ? d[de] : null;
};

const MITARBEITER = [{ id: "w520-ma-1", name: "P-W520 Alma Verstett" }];
const KONTEN = [{ id: "w520-k-1", name: "P-W520 Konto" }];
const ZIELE = () => gueltigeZieleFuerDiagnose({ mitarbeiter: MITARBEITER, konten: KONTEN });

/** Deux cloches mortes et deux vivantes, dans le magasin que l'écran lit. */
const SAAT = () => ([
  { id: "w520-tot-1", an: "ma:niemand", typ: "aufgabe", titel: "P-W520 morte une" },
  { id: "w520-lebt-1", an: "ma:w520-ma-1", typ: "aufgabe", titel: "P-W520 vivante une" },
  { id: "w520-tot-2", an: "", typ: "bericht", titel: "P-W520 morte deux" },
  { id: "w520-lebt-2", an: "konto:w520-k-1", typ: "bericht", titel: "P-W520 vivante deux" },
]);

/** Le constat TEL QUE L'ÉCRAN LE CALCULE : le magasin entier, puis le même
 *  collecteur et le même juge que la vue appelle. */
const befundAusMagazin = async () => {
  const roh = await sGet(KV_NOTIF_V2_KEY, null);
  const r = diagnose({ meldungen: meldungenFuerDiagnose(roh), gueltigeZiele: ZIELE() });
  return { r, b: (r.befunde || []).find((x) => x.pruefung === "meldungen_ohne_empfaenger") || null };
};

const idsImMagazin = async () =>
  ((await sGet(KV_NOTIF_V2_KEY, null)) || []).map((n) => n.id).sort();

const QUELLE = readFileSync(new URL("../components/DiagnoseView.jsx", import.meta.url), "utf8");

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  // Le chemin KV : celui qui tourne en production, et le seul où le constat
  // naît. En démo le magasin `state:notifv2` reste vide (la cloche vit dans
  // un tableau en mémoire), le contrôle dit « nicht geprüft » et aucun bouton
  // ne s'affiche : il n'y a rien à réparer là-bas.
  setDemo(false);
  _resetDemo && _resetDemo();
  setVerlaufAkteur({ name: "P-W520 Administrator", rolle: "Administrator", drole: "master" });
  await sSet(KV_NOTIF_V2_KEY, SAAT());
});

describe("520 ① le constat, tel que l'écran de Wilfrid l'a montré", () => {
  it("deux cloches n'atteignent personne, elles sont NOMMÉES, et le constat se dit réparable", async () => {
    const { b } = await befundAusMagazin();
    expect(b).toBeTruthy();
    expect(b.schwere).toBe("warnung");
    expect(b.text).toBe("2 Benachrichtigung(en) erreichen niemanden");
    expect(b.betroffen.sort()).toEqual(["w520-tot-1", "w520-tot-2"]);
    // Le champ s'appelle `reparatur` dans le befund (`befund()` reçoit `art`
    // et le pose sous ce nom) : c'est lui que `technischReparierbar` filtre.
    expect(b.reparatur).toBe("technisch");
    expect(b.aktion).toBe("entfernen");
    expect(b.anzahl).toBe(2);
  });

  it("et le plan le met dans ce qui est lançable MAINTENANT, pas dans ce qui attend une signature", async () => {
    const { r } = await befundAusMagazin();
    const plan = reparaturPlan(r);
    expect(plan.sofort.map((x) => x.pruefung)).toContain("meldungen_ohne_empfaenger");
    expect(plan.nurMitFreigabe.map((x) => x.pruefung)).not.toContain("meldungen_ohne_empfaenger");
  });
});

describe("520 ② la porte retire VRAIMENT, dans le magasin que l'écran a lu", () => {
  it("le retrait en lot rend son compte, et les deux mortes quittent le magasin", async () => {
    const { b } = await befundAusMagazin();
    const res = await notificationsRepository.zurueckziehenAlle(b.betroffen);
    expect(res.entfernt, "la porte rend son ACTE, pas le dossier").toBe(2);
    expect(await idsImMagazin()).toEqual(["w520-lebt-1", "w520-lebt-2"]);
  });

  it("CE QUI PORTE N'EST PAS TOUCHÉ : les vivantes gardent leur adresse et leur titre", async () => {
    const { b } = await befundAusMagazin();
    await notificationsRepository.zurueckziehenAlle(b.betroffen);
    const reste = (await sGet(KV_NOTIF_V2_KEY, null)) || [];
    expect(reste.map((n) => n.an).sort()).toEqual(["konto:w520-k-1", "ma:w520-ma-1"]);
    expect(reste.find((n) => n.id === "w520-lebt-1").titel).toBe("P-W520 vivante une");
  });

  it("LA BOUCLE SE REFERME : le constat rejoué après la réparation est vert", async () => {
    const avant = await befundAusMagazin();
    await notificationsRepository.zurueckziehenAlle(avant.b.betroffen);
    const apres = await befundAusMagazin();
    expect(apres.b.schwere).toBe("hinweis");
    expect(apres.b.betroffen).toEqual([]);
    expect(apres.b.text).toBe("alle Benachrichtigungen haben einen Empfänger");
    expect((apres.r.nichtGeprueft || []), "il a bien JUGÉ, il ne s'est pas abstenu").not.toContain("Meldungen");
  });

  it("un second clic ne retire rien et n'écrit pas : la porte n'écrit que si elle retire", async () => {
    const { b } = await befundAusMagazin();
    await notificationsRepository.zurueckziehenAlle(b.betroffen);
    const apres = await notificationsRepository.zurueckziehenAlle(b.betroffen);
    expect(apres.entfernt).toBe(0);
    expect(await idsImMagazin()).toEqual(["w520-lebt-1", "w520-lebt-2"]);
  });

  it("une liste vide est refusée tout de suite, sans toucher au magasin", async () => {
    expect((await notificationsRepository.zurueckziehenAlle([])).entfernt).toBe(0);
    expect((await notificationsRepository.zurueckziehenAlle(null)).entfernt).toBe(0);
    expect(await idsImMagazin()).toEqual(["w520-lebt-1", "w520-lebt-2", "w520-tot-1", "w520-tot-2"]);
  });
});

describe("520 ③ l'écran ne promet un bouton que là où une porte existe", () => {
  it("la table ne porte QUE le constat des cloches, et passe par la porte qui existe déjà", () => {
    const tabelle = QUELLE.slice(QUELLE.indexOf("const REPARATUREN = {"));
    const bloc = tabelle.slice(0, tabelle.indexOf("};") + 2);
    expect(bloc).toContain("meldungen_ohne_empfaenger:");
    expect(bloc).toContain("notificationsRepository.zurueckziehenAlle(ids)");
    // Une seule entrée : « technique » dit la NATURE du constat, pas qu'une
    // porte existe. Promettre un bouton aux autres referait la faute corrigée.
    expect((bloc.match(/lauf:/g) || []).length).toBe(1);
  });

  it("le bouton ne naît QUE s'il y a quelque chose à réparer, et il porte son ancre", () => {
    expect(QUELLE).toContain("REPARATUREN[b.pruefung] && b.betroffen.length > 0");
    expect(QUELLE).toContain('data-anker="dg.reparieren"');
    expect(QUELLE).toContain('data-testid={"dg-reparieren-" + b.pruefung}');
    expect(QUELLE).toContain('tt("Jetzt reparieren")');
  });

  it("le OUI se demande par la boîte de la maison, JAMAIS par une fenêtre système (n°124)", () => {
    expect(QUELLE).toContain("await frage({");
    expect(QUELLE, "une fenêtre système est invisible en WebView native").not.toContain("window.confirm");
    expect(QUELLE).not.toContain("window.alert");
    // Elle dit COMBIEN on perd, et elle se déclare dangereuse.
    expect(QUELLE).toContain("gefahr: true");
    expect(QUELLE).toContain('${ids.length} ${tt("Einträge")}');
  });

  it("et si la porte ne retire rien, l'écran le DIT au lieu de se féliciter", () => {
    expect(QUELLE).toContain('tt("Nichts zurückgezogen — nichts wurde geschrieben.")');
  });
});

describe("520 ④ tout ce que ce geste écrit à l'écran existe dans les cinq langues", () => {
  const PHRASEN = [
    "Jetzt reparieren",
    "läuft …",
    "Diese Benachrichtigungen zurückziehen — sie erreichen niemanden",
    "Diese Benachrichtigungen erreichen niemanden. Zurückziehen?",
    "Zurückziehen",
    "Einträge",
    "zurückgezogen",
    "Nichts zurückgezogen — nichts wurde geschrieben.",
  ];
  for (const de of PHRASEN) {
    it(`« ${de} » est déclarée dans les cinq`, () => {
      const manque = LANGS5.filter((l) => deklariert(l, de) === null);
      expect(manque, "une phrase qu'un seul lecteur ne comprend pas n'est pas livrée").toEqual([]);
    });
  }
});
