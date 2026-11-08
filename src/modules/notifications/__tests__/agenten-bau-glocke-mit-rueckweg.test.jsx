// ============================================================
//  RONDE 6 · CONSTRUCTION — « LA CLOCHE A ENFIN UN CHEMIN DE RETOUR ».
//
//  TROIS POINTS DE L'AUDIT ENTSCHEIDUNGEN-OHNE-RUECKWEG-2026-09-04 :
//
//   ① l.303 — 🧹 « Erledigte aufräumen » : « AUCUNE GARDE DE RÔLE — le bouton
//     voisin, deux lignes plus haut, porte la garde n°302 (:159-162). EN VUE
//     EMPRUNTÉE, UN MASTER NE PEUT PAS MARQUER UNE NOTIFICATION LUE, MAIS
//     PEUT EN SUPPRIMER PLUSIEURS DÉFINITIVEMENT. » Verdict : IRRÉVERSIBLE +
//     faille de rôle. Recommandation l.437 : poser la garde sur :169.
//
//   ② l.304 — `_setStatus`, « la porte de correction DÉBRANCHÉE » : aucun
//     appelant depuis le passage à `_setStatusErstmals`. Recommandation :
//     `statusKorrigieren(who, id, patch, {grund})`, l'enveloppe publique qui
//     porterait `markUngelesen` (l.297) ET `quittungZuruecknehmen` (l.299).
//
//   ③ l.301 — « ⚠ `tables.erinnern()` est un no-op MUET : `:836 return null`
//     — en mode équipe le clic ne fait rien et l'écran ne le dit pas ».
//     Urgence nommée l.435 : « faire remonter le no-op au toast ».
//
//  Ce banc joue les portes sur le magasin en mémoire (MEM/DEMO), relit le
//  journal par `verlaufListe`, et rend le panneau par react-dom/server.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { _kvBackend, _tablesBackend, _resetDemo } from "../repository.js";
import NotificationCenter from "../components/NotificationCenter.jsx";

// Même adresse et même chemin que les bancs voisins : le backend KV réel,
// « c'est CE chemin qui tourne en production ».
const WHO = { art: "ma", id: "dorian-hellmann" };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); // le backend KV, celui qui tourne en production
  _resetDemo && _resetDemo();
  setVerlaufAkteur({ name: "Dorian Hellmann", rolle: "mitarbeiter" });
});

const eintraege = async (aktion) =>
  (await verlaufListe("notifications")).filter((e) => e.aktion === aktion);

const sende = () => _kvBackend.sende({
  an: "ma:dorian-hellmann", typ: "dokument_laeuft_ab", prioritaet: "kritisch",
  id: "dok:1", titel: "Dokument läuft ab", text: "Führerschein",
});
const hole = async () => (await _kvBackend.list(WHO)).find((n) => n.id === "dok:1");

describe("NOTIFICATIONS · R6 ② — markUngelesen : la lecture se défait", () => {
  it("MESURE DU TORT : `markGelesen` ne se réécrit jamais lui-même", async () => {
    await sende();
    await _kvBackend.markGelesen(WHO, "dok:1");
    const eins = await hole();
    expect(eins.gelesen_am, "la cloche est lue").toBeTruthy();
    // Le geste POSE et ne réécrit pas (doctrine l.420-425) : rejouer ne défait rien.
    await _kvBackend.markGelesen(WHO, "dok:1");
    const zwei = await hole();
    expect(zwei.gelesen_am).toBe(eins.gelesen_am);
  });

  it("LA PORTE rend la cloche non-lue, avec MOTIF et trace avant → après", async () => {
    await sende();
    await _kvBackend.markGelesen(WHO, "dok:1");
    await _kvBackend.markUngelesen(WHO, "dok:1",
      { grund: "Falsche Glocke geöffnet" });
    const n = await hole();
    expect(n.gelesen_am, "la cloche doit revenir dans les non-lues").toBeFalsy();

    const [e] = await eintraege("notification_ungelesen");
    expect(e, "défaire une lecture ne laisse aucune trace").toBeTruthy();
    expect(e.ref).toBe("dok:1");
    expect(e.grund).toBe("Falsche Glocke geöffnet");
    expect(e.details.empfaenger).toBe("ma:dorian-hellmann");
    // §1 : ancien → nouveau. Les deux états du sidecar, pas le patch seul.
    expect(JSON.parse(e.vorher).g, "l'avant porte la date qui était posée").toBeTruthy();
    expect(JSON.parse(e.nachher).g).toBe(null);
  });

  it("LE MOTIF EST OBLIGATOIRE : sans lui, la porte refuse et n'écrit rien", async () => {
    await sende();
    await _kvBackend.markGelesen(WHO, "dok:1");
    await expect(_kvBackend.markUngelesen(WHO, "dok:1", { grund: "  " }))
      .rejects.toThrow(/Begründung/);
    const n = await hole();
    expect(n.gelesen_am, "un refus ne change rien").toBeTruthy();
    expect((await eintraege("notification_ungelesen")).length).toBe(0);
  });
});

describe("NOTIFICATIONS · R6 ② — quittungZuruecknehmen", () => {
  it("LA DOCTRINE TIENT : `bestaetigen` ne réécrit toujours pas sa propre date", async () => {
    await sende();
    await _kvBackend.bestaetigen(WHO, "dok:1");
    const eins = await hole();
    await _kvBackend.bestaetigen(WHO, "dok:1");
    const zwei = await hole();
    expect(zwei.bestaetigt_am, "une date posée appartient au geste qui l'a posée")
      .toBe(eins.bestaetigt_am);
  });

  it("MAIS LE RETRAIT EXPLICITE existe désormais, motivé et tracé", async () => {
    await sende();
    await _kvBackend.bestaetigen(WHO, "dok:1");
    await _kvBackend.quittungZuruecknehmen(WHO, "dok:1",
      { grund: "Versehentlich quittiert" });
    const n = await hole();
    expect(n.bestaetigt_am).toBeFalsy();
    const [e] = await eintraege("notification_quittung_zurueckgenommen");
    expect(e).toBeTruthy();
    expect(e.grund).toBe("Versehentlich quittiert");
    expect(JSON.parse(e.vorher).b).toBeTruthy();
    expect(JSON.parse(e.nachher).b).toBe(null);
  });
});

describe("NOTIFICATIONS · R6 ③ — le no-op muet de `tables.erinnern` parle", () => {
  it("MESURE DU TORT, RÉPARÉE DEUX FOIS : le rappel écrit SA ligne (Wortlaut 532)", () => {
    // 04.09 : le repli rendait un motif au lieu de `null`. 10.10 : la colonne
    // `deadline` porte le rappel, sur la ligne ; le geste est mesuré par le
    // banc wortlaut-532-glocke-tabellen. Ici : il ne rend plus de refus muet.
    const src = _tablesBackend.erinnern.toString();
    expect(src).toContain("deadline: bis");
    // r33 (Inhaber-Entscheid) : « wieder ungelesen » gilt für das AKTIVE Profil.
    expect(src).toMatch(/_lesestand\(who, \{\s*ids: \[String\(id\)\],\s*gelesen: false\s*\}\)/);
    expect(src).not.toContain("nichtVerfuegbar");
  });

  it("LE CONTRAT NE SE CONFOND PAS : en KV le snooze fonctionne réellement", async () => {
    await sende();
    await _kvBackend.markGelesen(WHO, "dok:1");
    expect((await hole()).gelesen_am).toBeTruthy();
    await _kvBackend.erinnern(WHO, "dok:1", 3);
    expect((await hole()).gelesen_am,
      "le snooze remet bien la cloche en non-lue (kv)").toBeFalsy();
  });
});

describe("NOTIFICATIONS · R6 ① — la garde de rôle sur 🧹 « Erledigte aufräumen »", () => {
  const liste = [{ id: "dok:1", typ: "dokument_laeuft_ab", titel: "Dokument läuft ab",
    prioritaet: "kritisch", created_at: new Date().toISOString(), gelesen_am: null }];

  it("EN VUE EMPRUNTÉE (aucun handler) : ni « alle gelesen », ni 🧹", () => {
    const html = renderToStaticMarkup(
      <NotificationCenter list={liste} onOeffnen={() => {}} onAktion={() => {}} />);
    expect(html, "un visiteur ne déclare pas 30 lectures à la place de quelqu'un")
      .not.toContain("nc-alle");
    expect(html, "et il ne supprime surtout pas définitivement (audit l.303)")
      .not.toContain("🧹");
  });

  it("AVEC LE DROIT : les deux boutons reviennent, comme avant", () => {
    const html = renderToStaticMarkup(
      <NotificationCenter list={liste} onOeffnen={() => {}} onAktion={() => {}}
        onAlleGelesen={() => {}} onAufgeraeumt={() => {}} />);
    expect(html, "rien ne change pour qui avait déjà le droit").toContain("🧹");
    expect(html).toContain("nc-alle");
  });

  it("LE DÉSÉQUILIBRE MESURÉ PAR L'AUDIT N'EXISTE PLUS", () => {
    // Le cas EXACT de l'audit l.303 : la vue empruntée retire `onAlleGelesen`
    // (garde n°302) et laissait 🧹 debout. Les deux gardes sont désormais de
    // même nature — sans handler, pas de bouton — donc 🧹 ne peut plus
    // survivre là où « alle gelesen » est refusé.
    const ohneLesen = renderToStaticMarkup(
      <NotificationCenter list={liste} onOeffnen={() => {}} onAktion={() => {}} />);
    expect(ohneLesen.includes("🧹"),
      "supprimer définitivement là où l'on ne peut même pas marquer lu").toBe(false);
  });
});
