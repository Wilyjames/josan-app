// ===========================================================================
//  TRAIN 5 · VOLET KRAFTSTOFF/QM — LE NACHFASSEN QUI ATTEINT LE DECIDEUR.
//  23.10.2026
//
//  L ORDRE DE WILFRID : « le QM lit les Tankanfragen et les Urlaub et ne
//  decide RIEN, il POINTE ce qui traine (Nachfassen) ».
//
//  CE QUI EXISTAIT, MESURE AVANT D ECRIRE (base 7334b6b6e) :
//  · le droit serveur (migration 20261023001500) et le magasin
//    `state:nachfassen` (audit/nachfassenRepository.js) ;
//  · une section « Offene Tankanfragen » dans QmUebersicht (afd66bc1a).
//
//  CE QUI MANQUAIT, et c est ce que ce banc tient :
//  ① LA CLOCHE NE PARTAIT JAMAIS. `nachfassen()` rend la cloche « a
//     envoyer » ; AUCUN appelant ne l envoyait. Le marqueur s ecrivait, et
//     le decideur n en savait rien. `nachfassGlocken` la decline par
//     profil destinataire (n°60 : l id porte le destinataire), et
//     `nachfassGlockeLaeuten` la remet a la cloche de la maison.
//  ② LE DECIDEUR NE VOYAIT RIEN SUR SA CARTE. La relance est un fait a lui
//     (`state:nachfassen`) ; la carte de la Tankanfrage (LeitstandAnfragen)
//     et la ligne de l Antrag (App.jsx, Antraege) le montrent desormais.
//  ③ LES URLAUB NON DECIDES N AVAIENT AUCUN BOUTON. Une seconde section,
//     « Offene Urlaubsanträge », sur le MEME patron que celle des Tank.
//  ④ DANS LA FILE DES TANKANFRAGEN, LE QM LISAIT SANS POUVOIR POINTER. Il
//     y recoit le bouton Nachfassen — et toujours pas Annehmen/Ablehnen.
//  ⑤ L AGE ETAIT TOUJOURS « — ». `antwortLage` compte jusqu a `jetzt`, et
//     l ecran ne le passait pas : `werkStundenZwischen(ts, undefined)` rend
//     null. Le marquage « Überfällig » ne pouvait donc jamais paraitre.
// ===========================================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import auto from "../i18n.auto.js";
import { setDemo } from "../lib/storage.js";
import { setVerlaufAkteur } from "../lib/verlauf.js";
import { SCHREIB_BEREICHE, setSchreibRechteAktuell } from "../lib/roles.js";
import {
  nachfassGlocken, nachfassMeldung, nachfassEmpfaenger, nachfassRegardeVon, NACHFASS_ZIEL,
} from "../modules/audit/nachfassen.js";
import { nachfassenRepository, nachfassGlockeLaeuten } from "../modules/audit/nachfassenRepository.js";
import { notificationsRepository } from "../modules/notifications/repository.js";
import { abwesenheitUnentschieden } from "../modules/abwesenheit/logic.js";
import QmUebersicht from "../modules/audit/components/QmUebersicht.jsx";
import NachfassMarke from "../modules/audit/components/NachfassMarke.jsx";
import LeitstandAnfragen from "../modules/kraftstoff/components/LeitstandAnfragen.jsx";

const LANGUES = ["fr", "en", "tr", "pl", "ro"];
const lire = (p) => fs.readFileSync(path.resolve(p), "utf8");
const VUE = lire("src/modules/audit/components/QmUebersicht.jsx");
const LEIT = lire("src/modules/kraftstoff/components/LeitstandAnfragen.jsx");
const APP = lire("src/legacy/App.jsx");
const REFUS = "Keine Berechtigung: eine Erinnerung schickt nur, wer das Nachfassen schreiben darf.";

beforeEach(() => { setDemo(true); setVerlaufAkteur(null); setSchreibRechteAktuell(null); });
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); setDemo(false); });

const rendreQm = (profil, { anfragen = [], antraege = null } = {}) => renderToStaticMarkup(
  createElement(QmUebersicht, { welt: null, profil, anfragen, antraege, onGehZu: () => {} }));

const URLAUB = [
  { id: "u-offen", typ: "urlaub", name: "Ana Pop", status: "eingereicht",
    erstellt: "2026-10-01T08:00:00.000Z", von: "2026-11-02", bis: "2026-11-06" },
  { id: "u-pruef", typ: "urlaub", name: "Jan Nowak", status: "in_pruefung",
    erstellt: Date.parse("2026-10-05T08:00:00.000Z"), von: "2026-11-09" },
  { id: "u-ja", typ: "urlaub", name: "Bob Beispiel", status: "genehmigt",
    erstellt: "2026-10-01T08:00:00.000Z", von: "2026-11-02" },
  { id: "u-frage", typ: "urlaub", name: "Cem Yilmaz", status: "rueckfrage",
    erstellt: "2026-10-01T08:00:00.000Z", von: "2026-11-02" },
  { id: "k-offen", typ: "krank", name: "Dora Krank", status: "eingereicht",
    erstellt: "2026-10-01T08:00:00.000Z", von: "2026-10-20" },
];

describe("① la cloche de la relance part vers chaque profil qui decide", () => {
  it("une cloche PAR destinataire, adressee `dispo:<profil>`, l id portant le destinataire (n°60)", () => {
    const m = nachfassMeldung({ art: "tankanfrage", refId: "T-1", werkstunden: 50,
      autor: "QM SIM5", ts: "2026-10-23T09:00:00+02:00" });
    const lot = nachfassGlocken(m);
    const attendus = nachfassEmpfaenger("tankanfrage");
    expect(attendus, "premisse : les porteurs du domaine kraftstoff, sans le QM")
      .toEqual(SCHREIB_BEREICHE.kraftstoff.standard.filter((r) => r !== "qm"));
    expect(lot.map((n) => n.an)).toEqual(attendus.map((r) => "dispo:" + r));
    expect(lot.map((n) => n.id)).toEqual(attendus.map((r) => "qm-nachfass:tankanfrage:T-1:" + r));
    expect(new Set(lot.map((n) => n.id)).size, "aucun id partage : sinon un seul profil serait servi")
      .toBe(lot.length);
    for (const n of lot) {
      expect(n.ziel, "la cloche mene a l ecran qui porte la decision").toEqual({ view: "fuel" });
      expect(n.typ).toBe("qm_nachfass");
      expect(n.titel, "le titre est celui de la meldung (une cle)").toBe(m.titel);
      expect(JSON.stringify(n), "RIEN dans la cloche ne change un statut").not.toMatch(/"status"\s*:/);
    }
  });

  it("l Urlaub mene a la vue des Antraege, et ses destinataires viennent de la matrice", () => {
    const m = nachfassMeldung({ art: "antrag", refId: "u-offen", autor: "QM", ts: "x" });
    const lot = nachfassGlocken(m);
    expect(NACHFASS_ZIEL.antrag).toBe("antr");
    expect(lot.map((n) => n.an)).toEqual(nachfassEmpfaenger("antrag").map((r) => "dispo:" + r));
    expect(lot.every((n) => n.ziel.view === "antr")).toBe(true);
  });

  it("rien a pointer, rien a sonner", () => {
    expect(nachfassGlocken(null)).toEqual([]);
    expect(nachfassGlocken({ id: "qm-nachfass:inconnu:1", rollen: ["chefin"], ref: { art: "inconnu" } }),
      "une file sans ecran de decision ne sonne pas au hasard").toEqual([]);
  });

  it("GESTE — la relance posee fait sonner la cloche du decideur ; le second clic ne resonne pas", async () => {
    setVerlaufAkteur({ name: "QM T5", rolle: "Qualitätsmanagement", drole: "qm" });
    const ts = "2026-10-23T10:11:12.000Z";
    const r = await nachfassenRepository.nachfassen({ art: "tankanfrage", refId: "T-T5", jetzt: ts });
    expect(await nachfassGlockeLaeuten(r), "la cloche est remise").toBe(true);
    const cloches = (await notificationsRepository.meldungenVomTyp(["qm_nachfass"]))
      .filter((n) => n && String(n.id).startsWith("qm-nachfass:tankanfrage:T-T5:"));
    expect(cloches.map((n) => n.an).sort())
      .toEqual(nachfassEmpfaenger("tankanfrage").map((x) => "dispo:" + x).sort());
    const zwei = await nachfassenRepository.nachfassen({ art: "tankanfrage", refId: "T-T5", jetzt: ts });
    expect(zwei.wiederholung, "premisse : le second clic est reconnu").toBe(true);
    expect(await nachfassGlockeLaeuten(zwei), "et il ne resonne pas").toBe(false);
  });
});

describe("② le dernier regard, avec son auteur, pour la carte du decideur", () => {
  it("le plus recent par demande, de CETTE file seulement", () => {
    const m = nachfassRegardeVon([
      { art: "tankanfrage", refId: "A", ts: "2026-10-20T08:00:00Z", autor: "Alt" },
      { art: "tankanfrage", refId: "A", ts: "2026-10-22T08:00:00Z", autor: "Neu", akteurRolle: "qm" },
      { art: "antrag", refId: "A", ts: "2026-10-23T08:00:00Z", autor: "Autre file" },
      null,
    ], "tankanfrage");
    expect(m).toEqual({ A: { ts: "2026-10-22T08:00:00Z", autor: "Neu", akteurRolle: "qm" } });
    expect(nachfassRegardeVon(null, "antrag")).toEqual({});
  });

  it("la marque dit QUAND et QUI, et ne dit rien sans relance", () => {
    const html = renderToStaticMarkup(createElement(NachfassMarke,
      { eintrag: { ts: "2026-10-22T08:00:00Z", autor: "QM SIM5" }, anker: "x.nachgefasst" }));
    expect(html).toContain('data-anker="x.nachgefasst"');
    expect(html).toContain("QM SIM5");
    expect(html).toContain("Nachgefasst");
    expect(renderToStaticMarkup(createElement(NachfassMarke, { eintrag: null }))).toBe("");
  });
});

describe("③ les Urlaub non decides ont leur bouton Nachfassen, sous QM", () => {
  it("« non decide » se demande au module des absences, jamais une liste ici", () => {
    for (const s of ["eingereicht", "in_pruefung"]) expect(abwesenheitUnentschieden(s), s).toBe(true);
    for (const s of ["genehmigt", "abgelehnt", "storniert", "entfallen", ""])
      expect(abwesenheitUnentschieden(s), s).toBe(false);
  });

  it("RENDU — QM : l Urlaub ouvert parait avec son age et son bouton ; le decide, la Rueckfrage et le Krank non", () => {
    const html = rendreQm("qm", { antraege: URLAUB });
    expect(html).toContain('data-anker="qm.nachfassen-urlaub"');
    expect(html).toContain('data-anfrage="u-offen"');
    expect(html, "un `erstellt` numerique se lit aussi").toContain('data-anfrage="u-pruef"');
    expect(html, "le decide ne traine pas").not.toContain('data-anfrage="u-ja"');
    expect(html, "la Rueckfrage attend le salarie, pas la maison").not.toContain('data-anfrage="u-frage"');
    expect(html, "le Krank n est pas un Urlaub").not.toContain('data-anfrage="k-offen"');
    expect(html.split('data-anker="qm.nachfassen-urlaub.knopf"').length - 1).toBe(2);
    expect(html).toContain("Ana Pop");
    expect(html, "et toujours pas de refus pour qui a le droit")
      .not.toContain('data-anker="qm.nachfassen-urlaub.verweigert"');
  });

  it("RENDU — sans le droit : lisible, sans bouton, avec le motif", () => {
    const html = rendreQm("einsatzleiter", { antraege: URLAUB });
    expect(html).toContain('data-anfrage="u-offen"');
    expect(html).not.toContain('data-anker="qm.nachfassen-urlaub.knopf"');
    expect(html).toContain('data-anker="qm.nachfassen-urlaub.verweigert"');
  });

  it("RENDU — pas lu et vide ne se disent pas pareil", () => {
    expect(rendreQm("qm", { antraege: null })).toContain('data-anker="qm.nachfassen-urlaub.laedt"');
    const vide = rendreQm("qm", { antraege: [] });
    expect(vide).toContain('data-anker="qm.nachfassen-urlaub.leer"');
    expect(vide).not.toContain('data-anker="qm.nachfassen-urlaub.laedt"');
  });

  it("L AGE SE COMPTE JUSQU A MAINTENANT — il n est plus « — » (Tank et Urlaub)", () => {
    const html = rendreQm("qm", { antraege: URLAUB, anfragen: [
      { id: "a-vieille", maName: "Alice", status: "eingereicht", createdAt: "2026-10-01T08:00:00.000Z" }] });
    const ages = [...html.matchAll(/data-anker="qm\.nachfassen(?:-urlaub)?\.alter"[^>]*>([^<]*)</g)]
      .map((x) => x[1]);
    expect(ages.length, "trois pastilles d age").toBe(3);
    for (const a of ages) expect(a, "un nombre, pas un tiret").toMatch(/^\d/);
    expect(html, "une demande de trois semaines est en retard")
      .toContain('data-anker="qm.nachfassen.ueberfaellig"');
    expect(VUE.match(/jetzt:\s*new Date\(\)/g) || [], "les deux sections passent l instant").toHaveLength(2);
  });

  it("le QM pointe, il ne decide rien — et chaque relance de l ecran fait sonner", () => {
    for (const geste of ["annehmen", "ablehnen", "genehmigen", "freigabeKorrigieren", "betragFreigegeben"])
      expect(VUE, geste).not.toContain(geste);
    expect(VUE).toMatch(/nachfassen\(\s*\{[^}]*art:\s*"antrag"[^}]*refId:/);
    expect(VUE.match(/nachfassGlockeLaeuten\(/g) || [], "les deux sections sonnent").toHaveLength(2);
    expect(VUE).toMatch(/nachfassenRepository\.regardJe\("antrag"\)/);
  });
});

describe("④ la file des Tankanfragen sous QM : lire et pointer, jamais decider", () => {
  const lt = (anfragen) => ({ laedt: false, anfragen, schreibRechte: null,
    annehmen: async () => {}, ablehnen: async () => {},
    anfrageWiederOeffnen: async () => {}, freigabeKorrigieren: async () => {} });
  const OFFEN = [{ id: "t-offen", maId: "m1", name: "Ionut Test", status: "eingereicht",
    betragVorschlag: 40, betragFreigegeben: null, createdAt: "2026-10-20T08:00:00.000Z", revisionen: [] }];
  const rendre = (drole) => renderToStaticMarkup(createElement(LeitstandAnfragen,
    { lt: lt(OFFEN), fahrzeuge: [], toast: null, weeks: [], drole }));

  it("QM — la demande se lit, le bouton Nachfassen est la, Annehmen/Ablehnen non", () => {
    const html = rendre("qm");
    expect(html).toContain("Ionut Test");
    expect(html).toContain('data-anker="kraftstoff.anfrage.nachfassen"');
    expect(html).not.toContain('data-anker="kraftstoff.anfrage.annehmen"');
    expect(html).not.toContain('data-anker="kraftstoff.anfrage.ablehnen"');
    expect(html).not.toContain('data-anker="kraftstoff.anfrage.nachfassen-verweigert"');
  });

  it("DECIDEUR — il decide ; on ne lui offre pas de se relancer lui-meme", () => {
    const html = rendre("kraftstoff");
    expect(html).toContain('data-anker="kraftstoff.anfrage.annehmen"');
    expect(html).not.toContain('data-anker="kraftstoff.anfrage.nachfassen"');
    expect(html).not.toContain('data-anker="kraftstoff.anfrage.nachfassen-verweigert"');
  });

  it("AUTRE PROFIL — ni decision ni relance : le refus est MOTIVE, la file reste lisible", () => {
    expect(SCHREIB_BEREICHE.nachfassen.standard, "premisse").not.toContain("teamleiter");
    const html = rendre("teamleiter");
    expect(html).toContain("Ionut Test");
    expect(html).not.toContain('data-anker="kraftstoff.anfrage.nachfassen"');
    expect(html).toContain('data-anker="kraftstoff.anfrage.nachfassen-verweigert"');
    expect(html).toContain(REFUS);
  });

  it("les droits se lisent a la matrice, la porte recoit l art et la reference, et la cloche sonne", () => {
    expect(LEIT).toMatch(/darfSchreiben\("nachfassen",\s*drole,\s*rechte\)/);
    expect(LEIT).toMatch(/nachfassen\(\s*\{[^}]*art:\s*"tankanfrage"[^}]*refId:/);
    expect(LEIT).toMatch(/nachfassGlockeLaeuten\(/);
    expect(LEIT, "la carte du decideur montre le dernier regard")
      .toMatch(/useNachfassRegarde\("tankanfrage"/);
    expect(LEIT).toContain('anker="kraftstoff.anfrage.nachgefasst"');
  });
});

describe("⑤ la coque : la file des Urlaub arrive, et le decideur voit la relance", () => {
  it("le montage passe les Antraege, sans perdre la file des Tank", () => {
    const montage = APP.split("\n").filter((l) => l.includes("<QmUebersicht"));
    expect(montage).toHaveLength(1);
    expect(montage[0]).toContain("anfragen={bilanzLt.anfragen}");
    expect(montage[0]).toContain("antraege={props.antraege}");
  });

  it("la ligne de l Antrag ouvert montre le dernier regard", () => {
    expect(APP).toMatch(/const nfRegarde=useNachfassRegarde\("antrag"\);/);
    expect(APP).toMatch(/<NachfassMarke eintrag=\{\(nfRegarde\|\|\{\}\)\[a\.id\]\} anker="antr\.nachgefasst"\/>/);
    expect(APP).toMatch(/^import [^\n]*NachfassMarke[^\n]*from "\.\.\/modules\/audit\/components\/NachfassMarke\.jsx";/m);
  });

  it("App.jsx ne gagne ni ne perd une ligne (remplacements 1:1)", () => {
    expect(APP.split("\n").length).toBe(22594);
  });
});

describe("⑥ cinq langues", () => {
  it("chaque phrase neuve se dit en fr, en, tr, pl, ro — et n est pas l allemand recopie", () => {
    const neu = [
      "Offene Urlaubsanträge",
      "Kein offener Urlaubsantrag gelesen — ob die Liste leer ist oder nicht antwortet, sagt diese Ansicht noch nicht.",
      "Nachgefasst",
      "Nachgefasst — die Erinnerung ist nicht zugestellt.",
      //  Le titre de la cloche (nachfassMeldung) : il n avait AUCUNE langue,
      //  et ne se voyait pas tant que la cloche ne partait pas.
      "Nachfassen: Anfrage wartet auf Antwort",
    ];
    for (const t of neu) {
      const manque = LANGUES.filter((l) => !auto[l] || !auto[l][t]);
      expect(manque, t).toEqual([]);
      for (const l of LANGUES) expect(auto[l][t], l + " · " + t).not.toBe(t);
    }
  });
});
