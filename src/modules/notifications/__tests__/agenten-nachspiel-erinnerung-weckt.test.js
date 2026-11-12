// ============================================================
//  03.09.2026 — NACHSPIEL (rejeu) · « "Erinnerung" ne réveille pas : le journal
//  de statut sait POSER un lu, pas le RETIRER » (R17 A3, logic.js l.488).
//
//  POURQUOI CE BANC EXISTE. Le 02.09 le cas a été écarté à la LECTURE : « la
//  garde amont `aktionenFuer` ne propose "Erinnerung" qu'à une notification
//  `istOffen` ou NON LUE — celle qui porte son propre `gelesen_am` n'a pas de
//  bouton à cliquer ». le propriétaire n'accepte plus un verdict rendu sans banc. On ne
//  relit donc pas la garde : on CLIQUE. Le backend KV réel (`_kvBackend`, celui
//  qui tourne en production) sur un magasin en mémoire ; on émet, on lit, on
//  demande à `aktionenFuer` ce qu'elle offre, on appelle `erinnern`, puis on
//  RELIT la liste par la même porte que l'écran.
//
//  CE QUE LE REJEU A MESURÉ, cas par cas :
//   · `wichtig` / `info` déjà lues : la garde TIENT — `aktionenFuer` n'offre
//     aucun « Erinnerung », le geste n'existe pas ;
//   · lecture PAR L'ÉCRAN puis snooze : la promesse est TENUE — le `g` du
//     journal repart à null et la notification est de nouveau non lue ;
//   · `kritisch` portant son `gelesen_am` SUR ELLE (`sende` le transporte
//     verbatim) : LA GARDE NE TIENT PAS — « Erinnerung » lui EST offerte, et
//     l'avalement se produit (le `g: null` ne retire pas la date portée).
//
//  ET POURTANT LE MAL DÉNONCÉ NE SE PRODUIT PAS, et c'est ce que fixent les
//  deux derniers témoins : le mal annoncé était « elle resterait dans Infos et
//  ne réémergerait jamais ». Une kritisch sans accusé est `istOffen` PAR SON
//  `bestaetigt_am` manquant : elle ne tombe jamais dans « Infos », le badge
//  continue de la compter, et l'accusé reste offert. Ce qui reste est une
//  DIVERGENCE de façade entre les deux backends (la démo, l.210, efface
//  `gelesen_am` à la source ; le KV ne le peut pas via `wendeStatusAn`) : la
//  pastille « non lue » ne revient pas côté KV. Rendu en `offen` — la réparer
//  ici ferait rougir quatre bancs qui ne m'appartiennent pas et qui fixent le
//  comportement actuel.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { aktionenFuer, istOffen, zaehleUngelesen } from "../logic.js";
import { _kvBackend, KV_NOTIF_V2_KEY, _resetDemo } from "../repository.js";

const WHO = { art: "ma", id: "dorian-hellmann" };
const lies = async (id) => (await _kvBackend.list(WHO)).find((n) => n.id === id) || null;

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); // le chemin KV : celui qui tourne en production
  _resetDemo && _resetDemo();
});

describe("NACHSPIEL notifications — on CLIQUE « Erinnerung », on ne lit pas la garde", () => {
  it("la garde TIENT pour une « wichtig » déjà lue : aucun bouton à cliquer", async () => {
    await _kvBackend.sende({
      id: "beleg-fehlt:n1", an: "ma:dorian-hellmann", typ: "beleg_fehlt",
      prioritaet: "wichtig", titel: "Tankbeleg fehlt",
      gelesen_am: "2026-09-01T08:00:00.000Z",
    });
    const n = await lies("beleg-fehlt:n1");
    expect(n.gelesen_am).toBe("2026-09-01T08:00:00.000Z");
    expect(istOffen(n), "lue, une « wichtig » quitte « Zu erledigen »").toBe(false);
    expect(aktionenFuer(n).some((a) => a.kind === "snooze"),
      "aucune « Erinnerung » n'est offerte — le geste n'existe pas").toBe(false);
  });

  it("le chemin ORDINAIRE tient : lire puis repousser fait bien réémerger", async () => {
    await _kvBackend.sende({
      id: "beleg-fehlt:n2", an: "ma:dorian-hellmann", typ: "beleg_fehlt",
      prioritaet: "wichtig", titel: "Tankbeleg fehlt",
    });
    await _kvBackend.markGelesen(WHO, "beleg-fehlt:n2");
    expect((await lies("beleg-fehlt:n2")).gelesen_am, "elle est lue").toBeTruthy();

    await _kvBackend.erinnern(WHO, "beleg-fehlt:n2", 3);
    const nach = await lies("beleg-fehlt:n2");
    expect(nach.gelesen_am, "repoussée, elle est de nouveau NON LUE").toBeFalsy();
    expect(nach.deadline, "et sa Frist a bien reculé").toBeTruthy();
  });

  it("la garde ne tient PAS pour « kritisch » : le clic existe, et l'avalement se produit", async () => {
    // `sende` transporte `gelesen_am` verbatim : la notification porte son lu
    // SUR ELLE, comme celles du seed (dn09/dn10/mn05) et comme les lignes de la
    // table Supabase que le backend `tables` rend telles quelles.
    await _kvBackend.sende({
      id: "schicht-aenderung:n3", an: "ma:dorian-hellmann", typ: "schicht_aenderung",
      prioritaet: "kritisch", titel: "Schicht geändert — neu bestätigen",
      gelesen_am: "2026-09-01T08:00:00.000Z",
    });
    const vorher = await lies("schicht-aenderung:n3");
    expect(istOffen(vorher), "kritisch sans accusé : encore à traiter").toBe(true);
    expect(aktionenFuer(vorher).some((a) => a.kind === "snooze"),
      "LA GARDE NE TIENT PAS ICI — le bouton « Erinnerung » est bel et bien offert")
      .toBe(true);

    await _kvBackend.erinnern(WHO, "schicht-aenderung:n3", 3);
    const nach = await lies("schicht-aenderung:n3");
    expect(nach.deadline, "la Frist a bien reculé — ça, le snooze le fait").toBeTruthy();
    // LE FAIT, mesuré et non supposé : la date portée survit au `g: null`.
    expect(nach.gelesen_am,
      "l'avalement de `wendeStatusAn` (`s.g || n.gelesen_am`) est RÉEL ici")
      .toBe("2026-09-01T08:00:00.000Z");
  });

  it("SAIN — et pourtant elle ne tombe PAS dans « Infos » : c'était ça, le mal annoncé", async () => {
    await _kvBackend.sende({
      id: "schicht-aenderung:n6", an: "ma:dorian-hellmann", typ: "schicht_aenderung",
      prioritaet: "kritisch", titel: "Schicht geändert — neu bestätigen",
      gelesen_am: "2026-09-01T08:00:00.000Z",
    });
    await _kvBackend.erinnern(WHO, "schicht-aenderung:n6", 3);
    const nach = await lies("schicht-aenderung:n6");
    expect(istOffen(nach),
      "kritisch sans accusé : elle RESTE dans « Zu erledigen », snooze ou pas").toBe(true);
    expect(zaehleUngelesen([nach]),
      "le badge de la cloche continue de la compter — elle ne disparaît de nulle part")
      .toBe(1);
    expect(aktionenFuer(nach).some((a) => a.kind === "bestaetigen"),
      "et l'accusé de lecture obligatoire (§5) lui est toujours offert").toBe(true);
  });

  it("l'accusé kritisch, lui, n'est PAS effacé par un snooze — on désarme, on n'oublie pas", async () => {
    await _kvBackend.sende({
      id: "schicht-aenderung:n4", an: "ma:dorian-hellmann", typ: "schicht_aenderung",
      prioritaet: "kritisch", titel: "Schicht geändert — neu bestätigen",
    });
    await _kvBackend.bestaetigen(WHO, "schicht-aenderung:n4");
    const quittiert = await lies("schicht-aenderung:n4");
    expect(quittiert.bestaetigt_am, "l'accusé est posé").toBeTruthy();

    await _kvBackend.erinnern(WHO, "schicht-aenderung:n4", 3);
    const nach = await lies("schicht-aenderung:n4");
    expect(nach.bestaetigt_am, "l'accusé survit au snooze").toBe(quittiert.bestaetigt_am);
  });

  // GARDE-FOU DE LA DIVERGENCE — si un jour `erinnern` (KV) efface le lu à la
  // source comme le fait la démo (l.210), ce témoin rougira : ce sera le signe
  // que la divergence rendue en `offen` a enfin été tranchée, et qu'il faut
  // reprendre les quatre bancs voisins qui fixent le comportement actuel.
  it("état du jour, écrit noir sur blanc : le sidecar KV garde la date portée", async () => {
    await _kvBackend.sende({
      id: "schicht-aenderung:n5", an: "ma:dorian-hellmann", typ: "schicht_aenderung",
      prioritaet: "kritisch", titel: "Schicht geändert",
      gelesen_am: "2026-09-01T08:00:00.000Z",
    });
    await _kvBackend.erinnern(WHO, "schicht-aenderung:n5", 3);
    const roh = (MEM[KV_NOTIF_V2_KEY] || []).find((n) => n.id === "schicht-aenderung:n5");
    expect(roh, "la notification est bien dans le sidecar").toBeTruthy();
    expect(roh.gelesen_am,
      "le KV ne touche que la Frist — la démo, elle, efface aussi le lu (l.210)")
      .toBe("2026-09-01T08:00:00.000Z");
  });
});
