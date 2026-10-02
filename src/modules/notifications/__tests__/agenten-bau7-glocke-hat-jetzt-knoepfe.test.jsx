// ============================================================
//  RONDE 7 · CONSTRUCTION — « LES TROIS PORTES ROUGES ONT DES BOUTONS ».
//
//  LA GARDE G8 DU 04.09 (04 h 10) NOMMAIT TROIS PORTES ROUGES DANS CE
//  MODULE — écriture sans aucun appelant d'écran :
//    · notifications/notificationsRepository.statusKorrigieren  (repository:987)
//    · notifications/notificationsRepository.markUngelesen      (repository:988)
//    · notifications/notificationsRepository.quittungZuruecknehmen (:989)
//  Elles étaient nées la veille, motivées et tracées, et injoignables. Une
//  porte que personne ne peut pousser ne protège rien.
//
//  ET TROIS MANQUES NOMMÉS DANS `ronde-6-offen.md` [chat+…+notation] :
//    ① le MOTIF d'un refus : `ablehnen(who,id,grund)` acceptait un 3ᵉ
//       argument qu'AUCUN écran ne fournissait, et le motif ne vivait que
//       dans le Verlauf — personne ne le relisait (audit l.300, S63).
//    ② le SNOOZE 24 h de S73 : `erinnern(who,id,stunden)` porte le paramètre,
//       l'écran ne l'a jamais fourni — donc 3 h ou rien (audit l.117).
//    ③ `letzteLesemarkierungZuruecknehmen` : « Alle als gelesen markieren »
//       éteignait le badge de TOUT ce qui restait, sans retour (audit l.298).
//
//  Le banc joue les portes sur le magasin en mémoire (MEM/DEMO), relit le
//  journal par `verlaufListe`, et rend le panneau par react-dom/server.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { _kvBackend, _resetDemo } from "../repository.js";
import { wendeStatusAn } from "../logic.js";
import NotificationCenter from "../components/NotificationCenter.jsx";

const WHO = { art: "ma", id: "dorian-hellmann" };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); // le backend KV, celui qui tourne en production
  _resetDemo && _resetDemo();
  setVerlaufAkteur({ name: "Dorian Hellmann", rolle: "mitarbeiter" });
});

const eintraege = async (aktion) =>
  (await verlaufListe("notifications")).filter((e) => e.aktion === aktion);

const sende = (id, titel = "Dokument läuft ab") => _kvBackend.sende({
  an: "ma:dorian-hellmann", typ: "dokument_laeuft_ab", prioritaet: "kritisch",
  id, titel, text: "Führerschein",
});
const hole = async (id) => (await _kvBackend.list(WHO)).find((n) => n.id === id);

// ------------------------------------------------------------
//  ③ LE GESTE LE PLUS LARGE DE LA CLOCHE SE DÉFAIT
// ------------------------------------------------------------
describe("NOTIFICATIONS · R7 — letzteLesemarkierungZuruecknehmen", () => {
  it("MESURE DU TORT, RÉPARÉE : le lot complet part au journal, plus 20", async () => {
    // 25 cloches : l'ancienne trace en gardait 20 et le retour aurait été
    // impossible pour les cinq dernières — nommément impossible.
    for (let i = 0; i < 25; i++) await sende("dok:" + i, "Dokument " + i);
    await _kvBackend.markAlleGelesen(WHO);
    const [lot] = await eintraege("notifications_alle_gelesen");
    expect(lot.details.anzahl).toBe(25);
    expect(lot.details.ids.length, "un lot tronqué ne peut pas se défaire en entier").toBe(25);
  });

  it("LA PORTE rend au NON-LU exactement ce que ce clic-là avait marqué", async () => {
    await sende("dok:1"); await sende("dok:2");
    await _kvBackend.markGelesen(WHO, "dok:1");        // lue AVANT, à la main
    const vorLot = (await hole("dok:1")).gelesen_am;
    await sende("dok:3");                               // non lue
    await _kvBackend.markAlleGelesen(WHO);              // marque dok:2 et dok:3
    expect((await hole("dok:3")).gelesen_am).toBeTruthy();

    const r = await _kvBackend.letzteLesemarkierungZuruecknehmen(WHO,
      { grund: "Versehentlich alles quittiert" });
    expect(r.anzahl).toBe(2);
    expect((await hole("dok:2")).gelesen_am, "le lot revient au non-lu").toBeFalsy();
    expect((await hole("dok:3")).gelesen_am).toBeFalsy();
    // Et la lecture POSÉE À LA MAIN avant le lot n'était pas dans le lot :
    // elle ne se défait pas. On rend le clic, pas l'histoire du destinataire.
    expect((await hole("dok:1")).gelesen_am, "une lecture hors du lot reste")
      .toBe(vorLot);

    const [e] = await eintraege("notifications_lesemarkierung_zurueckgenommen");
    expect(e.grund).toBe("Versehentlich alles quittiert");
    expect(e.vorher).toBe("0");
    expect(e.nachher).toBe("2");
    expect(e.details.empfaenger).toBe("ma:dorian-hellmann");
  });

  it("LE MOTIF EST OBLIGATOIRE, et rien n'est écrit sans lui", async () => {
    await sende("dok:1");
    await _kvBackend.markAlleGelesen(WHO);
    await expect(_kvBackend.letzteLesemarkierungZuruecknehmen(WHO, { grund: " " }))
      .rejects.toThrow(/Begründung/);
    expect((await hole("dok:1")).gelesen_am, "un refus ne change rien").toBeTruthy();
    expect((await eintraege("notifications_lesemarkierung_zurueckgenommen")).length).toBe(0);
  });

  it("UN LOT DÉJÀ RENDU NE SE REND PAS DEUX FOIS", async () => {
    await sende("dok:1");
    await _kvBackend.markAlleGelesen(WHO);
    await _kvBackend.letzteLesemarkierungZuruecknehmen(WHO, { grund: "erste" });
    // On relit dok:1 volontairement : un second retrait re-défairait une
    // lecture posée APRÈS le lot — le journal dirait « rendu », et il aurait
    // effacé autre chose que ce qu'il nomme.
    await _kvBackend.markGelesen(WHO, "dok:1");
    await expect(_kvBackend.letzteLesemarkierungZuruecknehmen(WHO, { grund: "zweite" }))
      .rejects.toThrow(/bereits zurückgenommen/);
    expect((await hole("dok:1")).gelesen_am, "la lecture d'après survit").toBeTruthy();
  });

  it("SANS LOT DU TOUT : la porte refuse au lieu de faire semblant", async () => {
    await expect(_kvBackend.letzteLesemarkierungZuruecknehmen(WHO, { grund: "x" }))
      .rejects.toThrow(/Keine Lesemarkierung/);
  });
});

// ------------------------------------------------------------
//  ① LE MOTIF D'UN REFUS SE RELIT LÀ OÙ LE REFUS SE VOIT
// ------------------------------------------------------------
describe("NOTIFICATIONS · R7 — le motif du refus", () => {
  it("MESURE DU TORT : le motif partait au Verlauf et NULLE PART ailleurs", async () => {
    await sende("dok:1");
    await _kvBackend.ablehnen(WHO, "dok:1", "Ich bin im Urlaub");
    const [e] = await eintraege("notification_abgelehnt");
    expect(e.grund).toBe("Ich bin im Urlaub");
    // …et il est désormais AUSSI sur la ligne : c'est là qu'on le relit.
    const n = await hole("dok:1");
    expect(n.ablehnung_grund).toBe("Ich bin im Urlaub");
  });

  it("wendeStatusAn rend le motif SANS toucher aux deux dates", () => {
    const [n] = wendeStatusAn(
      [{ id: "x", gelesen_am: null, bestaetigt_am: null }],
      { x: { g: "2026-09-04T07:00:00Z", b: "2026-09-04T07:01:00Z", ag: "Falsche Schicht" } });
    expect(n.gelesen_am).toBe("2026-09-04T07:00:00Z");
    expect(n.bestaetigt_am).toBe("2026-09-04T07:01:00Z");
    expect(n.ablehnung_grund).toBe("Falsche Schicht");
  });

  it("SANS motif, rien ne s'invente : la ligne n'en porte pas", async () => {
    await sende("dok:1");
    await _kvBackend.ablehnen(WHO, "dok:1", null);
    expect((await hole("dok:1")).ablehnung_grund).toBeUndefined();
  });

  it("LE MOTIF ENVOYÉ SE CORRIGE — motif du motif, avant → après", async () => {
    await sende("dok:1");
    await _kvBackend.ablehnen(WHO, "dok:1", "Ich bin im Urlab");
    await _kvBackend.ablehnungGrundKorrigieren(WHO, "dok:1",
      { neuerGrund: "Ich bin im Urlaub", grund: "Tippfehler" });
    expect((await hole("dok:1")).ablehnung_grund).toBe("Ich bin im Urlaub");
    const [e] = await eintraege("notification_ablehnung_grund_korrigiert");
    expect(e.vorher).toBe("Ich bin im Urlab");
    expect(e.nachher).toBe("Ich bin im Urlaub");
    expect(e.grund).toBe("Tippfehler");
  });

  it("LE BOUTON DE CORRECTION DU MOTIF n'existe que là où un motif existe", () => {
    const ohne = renderToStaticMarkup(
      <NotificationCenter list={quittierte} onOeffnen={() => {}} onAktion={() => {}}
        onKorrigieren={() => {}} />);
    expect(ohne).not.toContain("nc-grund-korr");
    // Il est derrière « ↩ Entscheidung ändern » (le panneau se déplie au
    // clic) : ce qu'on mesure ici, c'est que le retour EXISTE pour cette
    // ligne — la porte est joignable.
    expect(ohne).toContain("nc-rueck-b");
  });

  it("ON NE CORRIGE PAS LE MOTIF D'UN REFUS QUI N'A PAS EU LIEU", async () => {
    await sende("dok:1");
    await expect(_kvBackend.ablehnungGrundKorrigieren(WHO, "dok:1",
      { neuerGrund: "a", grund: "b" })).rejects.toThrow(/nicht abgelehnt/);
    await expect(_kvBackend.ablehnungGrundKorrigieren(WHO, "dok:1",
      { neuerGrund: "a", grund: "  " })).rejects.toThrow(/Begründung/);
  });
});

// ------------------------------------------------------------
//  LE RENDU : les boutons existent POUR CELUI QUI A LE DROIT, et pour lui
//  seul. La garde de la maison depuis le n°302 : pas de handler (vue
//  empruntée) → pas de bouton.
// ------------------------------------------------------------
const jetzt = new Date().toISOString();
const gelesene = [{ id: "dok:1", typ: "dokument_laeuft_ab", titel: "Dokument läuft ab",
  prioritaet: "kritisch", created_at: jetzt, gelesen_am: jetzt }];
const quittierte = [{ id: "dok:2", typ: "dokument_laeuft_ab", titel: "Dokument läuft ab",
  prioritaet: "kritisch", created_at: jetzt, gelesen_am: jetzt, bestaetigt_am: jetzt }];

describe("NOTIFICATIONS · R7 — le rendu des trois portes", () => {
  it("AVEC LE DROIT : « ↩ Entscheidung ändern » est là", () => {
    const html = renderToStaticMarkup(
      <NotificationCenter list={gelesene} onOeffnen={() => {}} onAktion={() => {}}
        onKorrigieren={() => {}} />);
    expect(html).toContain("nc-rueck-b");
    expect(html).toContain("Entscheidung ändern");
  });

  it("EN VUE EMPRUNTÉE (aucun handler) : AUCUN retour possible", () => {
    const html = renderToStaticMarkup(
      <NotificationCenter list={quittierte} onOeffnen={() => {}} onAktion={() => {}} />);
    expect(html, "on ne défait pas la lecture de quelqu'un d'autre")
      .not.toContain("nc-rueck");
    expect(html, "ni sa quittance").not.toContain("Quittung zurücknehmen");
  });

  it("RIEN DE TRANCHÉ, RIEN À DÉFAIRE : une cloche non lue n'offre pas de retour", () => {
    const html = renderToStaticMarkup(
      <NotificationCenter
        list={[{ id: "dok:3", typ: "dokument_laeuft_ab", titel: "Dokument läuft ab",
          prioritaet: "kritisch", created_at: jetzt, gelesen_am: null }]}
        onOeffnen={() => {}} onAktion={() => {}} onKorrigieren={() => {}} />);
    expect(html).not.toContain("nc-rueck-b");
  });

  it("« ↩ Alle-gelesen zurücknehmen » suit la MÊME garde que sa voisine", () => {
    const ohne = renderToStaticMarkup(
      <NotificationCenter list={gelesene} onOeffnen={() => {}} onAktion={() => {}} />);
    expect(ohne).not.toContain("nc-alle-zurueck");
    const mit = renderToStaticMarkup(
      <NotificationCenter list={gelesene} onOeffnen={() => {}} onAktion={() => {}}
        onLesemarkierungZurueck={() => {}} />);
    expect(mit).toContain("nc-alle-zurueck");
  });

  it("LE MOTIF DU REFUS S'AFFICHE SUR LA LIGNE (audit l.300)", () => {
    const html = renderToStaticMarkup(
      <NotificationCenter
        list={[{ ...quittierte[0], ablehnung_grund: "Ich bin im Urlaub" }]}
        onOeffnen={() => {}} onAktion={() => {}} />);
    expect(html).toContain("Ich bin im Urlaub");
    expect(html).toContain("nc-ablehngrund");
  });

  it("LA PORTE `statusKorrigieren` N'EST PLUS SUR LA FAÇADE — ses deux enfants le sont", async () => {
    // G8 la tenait ROUGE : écriture publique sans écran. Ce n'était pas un
    // bouton qui manquait — c'est la plomberie commune des deux gestes, et
    // l'exposer offrait au monde entier un patch arbitraire du sidecar.
    const { notificationsRepository } = await import("../repository.js");
    expect(notificationsRepository.statusKorrigieren).toBeUndefined();
    expect(typeof notificationsRepository.markUngelesen).toBe("function");
    expect(typeof notificationsRepository.quittungZuruecknehmen).toBe("function");
    // …et l'enveloppe travaille toujours, là où elle vit.
    expect(typeof _kvBackend.statusKorrigieren).toBe("function");
  });
});

// ------------------------------------------------------------
//  ② LE SNOOZE 24 h (S73) — le paramètre existait, l'écran ne le donnait pas
// ------------------------------------------------------------
describe("NOTIFICATIONS · R7 — le snooze 24 h de S73", () => {
  it("LA PORTE tenait déjà les 24 h : c'est l'écran qui n'en donnait aucune", async () => {
    await sende("dok:1");
    const vor = Date.now();
    await _kvBackend.erinnern(WHO, "dok:1", 24);
    const [e] = await eintraege("notification_erinnerung");
    expect(e.details.stunden).toBe(24);
    const bis = new Date(e.nachher).getTime();
    expect(bis - vor, "24 h, pas 3").toBeGreaterThan(23 * 3600000);
  });

  it("LE BOUTON 24 h EXISTE À CÔTÉ DU ⏰, et il porte SES heures", () => {
    // Une notification `kritisch` non lue offre le snooze (registre logic.js).
    const liste = [{ id: "dok:1", typ: "dokument_laeuft_ab", titel: "Dokument läuft ab",
      prioritaet: "wichtig", created_at: jetzt, gelesen_am: null,
      deadline: new Date(Date.now() + 7200000).toISOString() }];
    let gerufen = null;
    const html = renderToStaticMarkup(
      <NotificationCenter list={liste} onOeffnen={() => {}}
        onAktion={(n, a) => { gerufen = a; }} />);
    // `aktionenFuer` (logic.js:364) pose « Erinnerung » sur toute notif encore
    // à traiter ou non lue : ce cas-ci en offre donc exactement un. Et depuis
    // le 04.09 il est DOUBLÉ — autant de « 24 h » que de ⏰, jamais l'un sans
    // l'autre.
    const vierUndZwanzig = (html.match(/nc-snooze-24/g) || []).length;
    expect(vierUndZwanzig, "le 24 h de S73 n'était atteignable par personne").toBe(1);
    const snooze = (html.match(/nc-akt-snooze/g) || []).length;
    expect(snooze - vierUndZwanzig, "et le 3 h d'origine ne disparaît pas").toBe(1);
    expect(gerufen).toBe(null);
  });
});
