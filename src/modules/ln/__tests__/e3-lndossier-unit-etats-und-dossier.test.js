// ============================================================
//  E3 · BANC UNIT — LES ÉTATS, LA TABLE, LE DOSSIER (Wortlaut 219).
//  Update 11 du concept ; clause 237 (un Nachweis par Baustelle) ;
//  clause 232 (les portes) est prouvée par le banc KETTE voisin.
//
//  CE QUE CE BANC TIENT, phrase par phrase du concept et de le propriétaire :
//   ① « États ajoutés `entwurf`, `rueckgabe_erhalten`, `in_korrektur`,
//      `archiviert`, RECONNUS par repositories et consommateurs AVANT
//      d'être écrits » — `statusBekannt` les connaît, `dossierMeta` les
//      nomme, et aucun d'eux ne retombe sur « angefordert ».
//   ② « Un brouillon jamais envoyé n'est pas `eingereicht` » ;
//      « un document envoyé n'est pas `akzeptiert` » ;
//      « une photo reçue non lue n'est pas `geprueft` ».
//   ③ « `planX` ne fabrique plus d'`akzeptiert` » — et `mapStatus`, le
//      lecteur d'avant, n'est PAS affaibli pour autant.
//   ④ Clause 237 : un mois de chantier = UN dossier, pas quatre semaines.
//   ⑤ « Rejet de KW 39 ne rejette pas KW 40 » — deux Baustellen, deux
//      dossiers, l'un refusé, l'autre intact.
//   ⑥ « Statut et nombre de pièces identiques dans file, Postfach et
//      Klassisch » — `sichtenVergleich` le mesure et NOMME ce qui manque.
//   ⑦ Aucune valeur inventée : `null ≠ []`, « unbekannt », « Regel fehlt ».
//
//  MONDE INVENTÉ. Aucune donnée personnelle : deux chantiers fictifs
//  (« Probebau Nord », « Probebau Süd »), un client fictif, des clés de
//  Kasten au format v1 exact. Rien n'est lu du disque, rien n'est écrit.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  LN_DOSSIER_STATUS, LN_STATUS_NEU, LN_STATUS_ALT, LN_DOSSIER_META,
  SCHRITT_STATUS, schritteOhneTor, statusBekannt, dossierMeta,
  dossierStatusVonRec, dossierGesamtStatus, lnDossier, lnWarteschlange,
  warteschlangeBilanz, fehlerCheckliste, dossierDarfRaus, rechnungAbgleich,
  fristVon, versionenVon, klassischNurLesen, sichtenVergleich, uebergangErlaubt,
  dossierId,
} from "../dossier.js";
import { mapStatus, lnKey } from "../logic.js";

// ------------------------------------------------------------
//  LE MONDE. Une semaine, deux Baustellen : « Probebau Nord » tient du
//  lundi au jeudi (quatre jours — clause 237 : UN dossier), « Probebau
//  Süd » tient le vendredi seul.
// ------------------------------------------------------------
const leererTag = () => ({ uhrzeit: "", kunde: "", anr: "", status: "", ln: "", re: "", pers: [] });
function tag(o) { return { ...leererTag(), ...o }; }

/** L'équipe se range dans `block.pers[i].perDay[d]`, PAS dans `days[d].pers` :
 *  c'est la forme que `weekEinsaetze` sait lire, et c'est elle que le premier
 *  jet du dossier lisait de travers (destinataire toujours absent, sans qu'un
 *  seul cas rougisse). Le monde de ce banc porte donc la vraie forme. */
const equipe = (nom, funktion) => [{
  perDay: Array.from({ length: 7 }, (_, d) => ({
    funktion: d < 4 ? funktion : "", gemeldet: d < 4 ? nom : "", abgerechnet: "", auto: "",
  })),
}];

const WOCHE = {
  tag: "28.09-04.10.26",
  monday: "2026-09-28",
  blocks: [
    { titles: ["Probebau Nord", "Probebau Nord", "Probebau Nord", "Probebau Nord", "", "", ""],
      pers: equipe("Probe Sakra", "150 SA"),
      days: [
        tag({ uhrzeit: "06:00-14:00", kunde: "Musterbahn AG", anr: "A-9001" }),
        tag({ uhrzeit: "06:00-14:00", kunde: "Musterbahn AG", anr: "A-9001" }),
        tag({ uhrzeit: "06:00-14:00", kunde: "Musterbahn AG", anr: "A-9001" }),
        tag({ uhrzeit: "06:00-14:00", kunde: "Musterbahn AG", anr: "A-9001" }),
        leererTag(), leererTag(), leererTag(),
      ] },
    { titles: ["", "", "", "", "Probebau Süd", "", ""],
      days: [
        leererTag(), leererTag(), leererTag(), leererTag(),
        tag({ uhrzeit: "20:00-04:00", kunde: "Musterbahn AG", anr: "A-9002" }),
        leererTag(), leererTag(),
      ] },
  ],
};

const K = (bi, d) => lnKey(WOCHE.tag, bi, d);

describe("E3 ① · les quatre états neufs sont RECONNUS avant d'être écrits", () => {
  it("le socle tient : huit états, quatre hérités et quatre neufs, sans doublon", () => {
    expect(LN_DOSSIER_STATUS).toHaveLength(8);
    expect(new Set(LN_DOSSIER_STATUS).size).toBe(8);
    expect(LN_STATUS_ALT).toEqual(["angefordert", "eingereicht", "abgelehnt", "akzeptiert"]);
    expect(LN_STATUS_NEU).toEqual(["entwurf", "rueckgabe_erhalten", "in_korrektur", "archiviert"]);
  });

  it("chacun des quatre neufs est connu, nommé, et porte la phrase qui dit ce qu'il affirme", () => {
    for (const s of LN_STATUS_NEU) {
      expect(statusBekannt(s), `${s} inconnu du lecteur`).toBe(true);
      const m = dossierMeta(s);
      expect(m.unbekannt, `${s} se lit comme inconnu`).toBe(false);
      expect(m.label.length, `${s} sans libellé`).toBeGreaterThan(0);
      expect(m.satz.length, `${s} sans phrase`).toBeGreaterThan(10);
      expect(LN_DOSSIER_META[s]).toBeTruthy();
    }
  });

  it("un état INCONNU ne retombe PAS sur « angefordert » : il se nomme comme inconnu", () => {
    const m = dossierMeta("irgendwas_aus_der_zukunft");
    expect(m.unbekannt).toBe(true);
    expect(m.label).toBe("Unbekannter Status");
    expect(m.zaehltAlsErledigt).toBe(false);
    // Le piège que ce banc ferme : un repli muet ferait réclamer un Nachweis
    // qui n'est pas dû, ou le ferait passer pour acquis.
    expect(m.status).not.toBe("angefordert");
    expect(statusBekannt("irgendwas_aus_der_zukunft")).toBe(false);
  });
});

describe("E3 ② · les trois mensonges que le dossier refuse (le propriétaire, update 11)", () => {
  it("un brouillon jamais envoyé n'est PAS eingereicht", () => {
    expect(dossierStatusVonRec({ phase: "entwurf" })).toBe("entwurf");
    expect(dossierMeta("entwurf").zaehltAlsErledigt).toBe(false);
  });

  it("un document envoyé n'est PAS akzeptiert", () => {
    expect(dossierStatusVonRec({ st: "hochgeladen", fileId: "f1" })).toBe("eingereicht");
    expect(dossierStatusVonRec({ st: "digital", fileId: "f1" })).toBe("eingereicht");
  });

  it("une photo reçue non lue n'est PAS geprueft : elle est « rueckgabe_erhalten »", () => {
    expect(dossierStatusVonRec({ st: "rueckgabe", fileId: "f1" })).toBe("rueckgabe_erhalten");
    expect(dossierMeta("rueckgabe_erhalten").zaehltAlsErledigt).toBe(false);
  });

  it("un refus AVEC délai de correction se lit « in_korrektur », sans délai « abgelehnt »", () => {
    expect(dossierStatusVonRec({ st: "abgelehnt", motiv: "unleserlich" })).toBe("abgelehnt");
    expect(dossierStatusVonRec({ st: "abgelehnt", korrekturFrist: "2026-10-07" })).toBe("in_korrektur");
  });
});

describe("E3 ③ · `planX` ne fabrique plus d'akzeptiert — et l'ancien lecteur reste intact", () => {
  it("le dossier lit « eingereicht » là où la croix du plan est seule", () => {
    expect(dossierStatusVonRec(null, { planX: true })).toBe("eingereicht");
    expect(dossierStatusVonRec(null, { planX: false })).toBe("angefordert");
  });

  it("LE GARDE EXISTANT NE S'AFFAIBLIT PAS : `mapStatus` rend toujours ce qu'il rendait", () => {
    // Si ce cas rougissait, c'est qu'on aurait changé le comportement des
    // écrans d'avant en croyant ne toucher qu'au dossier.
    expect(mapStatus(null, true)).toBe("akzeptiert");
    expect(mapStatus(null, false)).toBe("angefordert");
    expect(mapStatus({ st: "geprueft" })).toBe("akzeptiert");
  });
});

describe("E3 ④ · clause 237 — un chantier de quatre jours fait UN dossier", () => {
  const d = lnDossier(WOCHE, 0, {});

  it("le socle tient : le dossier existe, il porte son chantier et son client", () => {
    expect(d).toBeTruthy();
    expect(d.titel).toBe("Probebau Nord");
    expect(d.kunde).toBe("Musterbahn AG");
    expect(d.anr).toBe("A-9001");
  });

  it("UN Leistungszeitraum, du lundi au jeudi — pas quatre feuilles, pas une semaine ISO", () => {
    expect(d.zeitraum).toBeTruthy();
    expect(d.zeitraum.von).toBe("2026-09-28");
    expect(d.zeitraum.bis).toBe("2026-10-01");
    expect(d.zeitraum.tage).toBe(4);
    expect(d.zeitraum.art).toBe("leistungszeitraum");
  });

  it("l'en-tête porte les DEUX mois quand la période en traverse deux (clause 237)", () => {
    expect(d.zeitraum.monate).toEqual(["09/2026", "10/2026"]);
  });

  it("les quatre journées restent LES PIÈCES du dossier, avec leurs clés v1 lisibles", () => {
    expect(d.tage).toHaveLength(4);
    expect(d.tage.map((t) => t.key)).toEqual([K(0, 0), K(0, 1), K(0, 2), K(0, 3)]);
  });

  it("l'identité du dossier tient à la Baustelle et à sa période, jamais au jour", () => {
    expect(d.id).toBe(dossierId({ weekTag: WOCHE.tag, bi: 0, anr: "A-9001",
      von: "2026-09-28", bis: "2026-10-01" }));
    expect(d.id).not.toContain("|0|0");
  });
});

describe("E3 ⑤ · rejeter un chantier ne rejette pas son voisin", () => {
  const lnState = {
    [K(0, 0)]: { st: "abgelehnt", motiv: "Unterschrift fehlt", ts: "2026-10-02T08:00:00Z" },
    [K(1, 4)]: { st: "geprueft", fileId: "f-sued", ts: "2026-10-02T09:00:00Z" },
  };
  const file = lnWarteschlange([WOCHE], lnState);

  it("le socle tient : deux Baustellen, deux dossiers", () => {
    expect(file).toHaveLength(2);
  });

  it("le refus du Nord ne touche pas le Süd", () => {
    const nord = file.find((x) => x.titel === "Probebau Nord");
    const sued = file.find((x) => x.titel === "Probebau Süd");
    expect(nord.status).toBe("abgelehnt");
    expect(sued.status).toBe("akzeptiert");
  });

  it("la file place d'abord ce qui bloque", () => {
    expect(file[0].titel).toBe("Probebau Nord");
  });

  it("le dossier porte le PIRE état de ses journées, pas une moyenne", () => {
    expect(dossierGesamtStatus([{ status: "akzeptiert" }, { status: "abgelehnt" }]))
      .toBe("abgelehnt");
    expect(dossierGesamtStatus([{ status: "akzeptiert" }, { status: "akzeptiert" }]))
      .toBe("akzeptiert");
  });

  it("un dossier SANS journée rend `null` — il ne réclame pas un justificatif pour rien", () => {
    expect(dossierGesamtStatus([])).toBe(null);
    expect(dossierGesamtStatus([{ status: "akzeptiert", pflichtig: false }])).toBe(null);
  });

  it("un état inconnu passe EN TÊTE de la file : il se traite, il ne se range pas", () => {
    expect(dossierGesamtStatus([{ status: "akzeptiert" }, { status: "aus_der_zukunft" }]))
      .toBe("aus_der_zukunft");
  });
});

describe("E3 ⑥ · la table étapes ↔ statuts, et les étapes sans porte", () => {
  it("chaque ligne nomme son étape, son arrivée et sa preuve", () => {
    expect(SCHRITT_STATUS.length).toBeGreaterThanOrEqual(10);
    for (const s of SCHRITT_STATUS) {
      expect(s.schritt.length, "une étape sans nom").toBeGreaterThan(3);
      expect(statusBekannt(s.nach), `arrivée inconnue: ${s.nach}`).toBe(true);
      if (s.von) expect(statusBekannt(s.von), `départ inconnu: ${s.von}`).toBe(true);
      expect(s.beweis.length, `${s.schritt} sans preuve`).toBeGreaterThan(3);
    }
  });

  it("les quatre états neufs ont chacun au moins une étape qui y mène", () => {
    for (const s of LN_STATUS_NEU) {
      expect(SCHRITT_STATUS.some((x) => x.nach === s), `aucun chemin vers ${s}`).toBe(true);
    }
  });

  it("une étape SANS porte est nommée, jamais tue — et aujourd'hui il n'y en a plus", () => {
    const ohne = schritteOhneTor();
    expect(Array.isArray(ohne)).toBe(true);
    expect(ohne.map((x) => x.schritt)).toEqual([]);
  });

  it("un chemin non prévu refuse EN DISANT lequel", () => {
    expect(uebergangErlaubt("akzeptiert", "archiviert").erlaubt).toBe(true);
    const nein = uebergangErlaubt("entwurf", "akzeptiert");
    expect(nein.erlaubt).toBe(false);
    expect(nein.grund).toContain("entwurf");
    expect(nein.grund).toContain("akzeptiert");
  });

  it("un état inconnu des deux côtés refuse, et le refus le NOMME", () => {
    expect(uebergangErlaubt("erfunden", "archiviert").grund).toContain("erfunden");
    expect(uebergangErlaubt("akzeptiert", "erfunden").grund).toContain("erfunden");
  });
});

describe("E3 ⑦ · aucune valeur inventée : null n'est pas [], et l'inconnu se dit", () => {
  it("sans modèle réglé chez le Kunde, `muster` vaut null — et la checklist le dit", () => {
    const d = lnDossier(WOCHE, 0, {});
    expect(d.muster).toBe(null);
    expect(d.checkliste.some((c) => c.code === "muster_unbekannt")).toBe(true);
  });

  it("avec un modèle réglé, la ligne « muster_unbekannt » disparaît", () => {
    const d = lnDossier(WOCHE, 0, {}, { kunden: { "Musterbahn AG": { lnwTyp: "FWD" } } });
    expect(d.muster).toBe("FWD");
    expect(d.checkliste.some((c) => c.code === "muster_unbekannt")).toBe(false);
  });

  it("sans délai contractuel, la date limite est `null` — jamais une échéance inventée", () => {
    expect(fristVon({ bis: "2026-10-01" }, null)).toBe(null);
    expect(fristVon(null, 14)).toBe(null);
    const f = fristVon({ bis: "2026-10-01" }, 14);
    expect(f.iso).toBe("2026-10-15");
    expect(f.label).toBe("15.10.2026");
  });

  it("SANS données de facture, le rapprochement dit « nicht gemessen », pas « 0 € »", () => {
    const r = rechnungAbgleich({ anr: "A-9001", zeitraum: { von: "2026-09-28", bis: "2026-10-01" } }, null);
    expect(r.stand).toBe("unbekannt");
    expect(r.betrag).toBe(null);
    expect(r.hinweis).toContain("nicht gemessen");
  });

  it("AVEC des données mais aucune facture, c'est « offen » — « Rechnung ausstehend », pas 0 €", () => {
    const r = rechnungAbgleich({ anr: "A-9001", zeitraum: { von: "2026-09-28", bis: "2026-10-01" } }, []);
    expect(r.stand).toBe("offen");
    expect(r.betrag).toBe(null);
    expect(r.hinweis).toContain("nicht 0");
  });

  it("une Sammelrechnung à plusieurs A-Nummern se rapproche par CHAQUE numéro", () => {
    const r = rechnungAbgleich({ anr: "A-9002", zeitraum: { von: "2026-10-02", bis: "2026-10-02" } },
      [{ nummer: "RE-7", anr: "A-9001, A-9002", von: "2026-09-28", bis: "2026-10-31", betrag: 1200 }]);
    expect(r.stand).toBe("zugeordnet");
    expect(r.nummern).toEqual(["RE-7"]);
    expect(r.betrag).toBe(1200);
  });

  it("une facture qui ne couvre qu'une partie de la période le DIT", () => {
    const r = rechnungAbgleich({ anr: "A-9001", zeitraum: { von: "2026-09-28", bis: "2026-10-01" } },
      [{ nummer: "RE-8", anr: "A-9001", von: "2026-09-28", bis: "2026-09-29", betrag: 100 }]);
    expect(r.stand).toBe("teilweise");
    expect(r.hinweis).toContain("nicht den ganzen");
  });

  it("une facture SANS montant laisse le total à `null` — un total partiel mentirait", () => {
    const r = rechnungAbgleich({ anr: "A-9001", zeitraum: { von: "2026-09-28", bis: "2026-10-01" } },
      [{ nummer: "RE-9", anr: "A-9001", von: "2026-09-28", bis: "2026-10-01" }]);
    expect(r.betrag).toBe(null);
    expect(r.hinweis).toContain("unbekannt");
  });

  it("le destinataire est LE SAKRA du plan, lu là où les noms vivent vraiment", () => {
    // `block.pers[i].perDay[d].gemeldet`, et non `days[d].pers` : un premier
    // jet lisait la mauvaise adresse et rendait TOUJOURS « aucun
    // destinataire » — un inconnu fabriqué, sans qu'un cas rougisse.
    const d = lnDossier(WOCHE, 0, {});
    expect(d.empfaenger).toBeTruthy();
    expect(d.empfaenger.name).toBe("Probe Sakra");
    expect(d.empfaenger.istSakra).toBe(true);
  });

  it("le courriel vient des Stammdaten quand ils sont là, et reste vide sinon", () => {
    const ohne = lnDossier(WOCHE, 0, {});
    expect(ohne.empfaenger.mail).toBe("");
    const mit = lnDossier(WOCHE, 0, {}, { stammdaten: { mitarbeiter: [
      { name: "Probe Sakra", email: "probe@example.invalid", tel: "0000" }] } });
    expect(mit.empfaenger.mail).toBe("probe@example.invalid");
  });

  it("sans personne au plan, `empfaenger` vaut null — et la checklist ne l'invente pas", () => {
    const d = lnDossier(WOCHE, 1, {});
    expect(d.empfaenger).toBe(null);
  });
});

describe("E3 ⑧ · la checklist d'erreurs, et ce qu'elle empêche", () => {
  it("un chantier sans client ni période NE PART PAS, et le refus dit les deux raisons", () => {
    const c = fehlerCheckliste({ titel: "Probebau Nord", kunde: "", zeitraum: null, tage: [] });
    const codes = c.map((x) => x.code);
    expect(codes).toContain("ohne_kunde");
    expect(codes).toContain("ohne_zeitraum");
    const raus = dossierDarfRaus({ checkliste: c });
    expect(raus.darf).toBe(false);
    expect(raus.grund).toContain("Kunde");
    expect(raus.grund).toContain("Leistungszeitraum");
  });

  it("un jour qui ne porte QUE la croix du plan est un HINWEIS, jamais une décision", () => {
    const c = fehlerCheckliste({ titel: "X", kunde: "K", zeitraum: { von: "a", bis: "b" },
      muster: "FWD", tage: [{ pflichtig: true, dateien: [], planXOhneEntscheidung: true,
        status: "eingereicht" }] });
    const ligne = c.find((x) => x.code === "nur_plan_haken");
    expect(ligne).toBeTruthy();
    expect(ligne.schwere).toBe("hinweis");
    expect(ligne.text).toContain("Spur");
  });

  it("un état inconnu sur une journée BLOQUE : on n'en conclut rien", () => {
    const c = fehlerCheckliste({ titel: "X", kunde: "K", zeitraum: { von: "a", bis: "b" },
      muster: "FWD", tage: [{ pflichtig: true, dateien: [{ fileId: "f" }],
        status: "aus_der_zukunft" }] });
    const ligne = c.find((x) => x.code === "status_unbekannt");
    expect(ligne.schwere).toBe("sperrt");
    expect(dossierDarfRaus({ checkliste: c }).darf).toBe(false);
  });

  it("un dossier propre part, et son refus est vide", () => {
    const c = fehlerCheckliste({ titel: "X", kunde: "K", zeitraum: { von: "a", bis: "b" },
      muster: "FWD", tage: [{ pflichtig: true, dateien: [{ fileId: "f" }], status: "eingereicht" }] });
    expect(c).toEqual([]);
    expect(dossierDarfRaus({ checkliste: c })).toEqual({ darf: true, grund: "" });
  });
});

describe("E3 ⑨ · les fassungen : combien de fois, et quand", () => {
  it("chaque dépôt daté entre dans la pile, la plus ancienne en tête", () => {
    const v = versionenVon([
      { d: 1, datum: "2026-09-29", rec: { st: "abgelehnt", ts: "2026-10-02T10:00:00Z" },
        dateien: [{ fileId: "a" }], ablehnungen: 1 },
      { d: 0, datum: "2026-09-28", rec: { st: "hochgeladen", ts: "2026-10-01T10:00:00Z" },
        dateien: [{ fileId: "b" }], ablehnungen: 0 },
    ], { ts: "2026-10-03T10:00:00Z", bestaetigt: true });
    expect(v.map((x) => x.st)).toEqual(["hochgeladen", "abgelehnt", "zeitraum_bestaetigt"]);
  });

  it("une journée sans rec n'invente pas de fassung", () => {
    expect(versionenVon([{ d: 0, rec: null, dateien: [] }])).toEqual([]);
  });
});

describe("E3 ⑩ · Klassisch est une LECTURE SEULE avec lien vers le dossier", () => {
  const r = klassischNurLesen({ weekTag: WOCHE.tag, bi: 0, d: 2, ungelesen: 0 });

  it("le socle tient : plus aucune écriture possible depuis Klassisch (décision 15)", () => {
    expect(r.nurLesen).toBe(true);
  });

  it("le refus DIT pourquoi, et dit OÙ l'on décide", () => {
    expect(r.grund).toContain("Lesesicht");
    expect(r.grund).toContain("LN-Dossier");
  });

  it("le lien porte l'adresse du dossier ET la clé v1 — les anciens LN restent consultables", () => {
    expect(r.ziel.view).toBe("ln");
    expect(r.ziel.unteransicht).toBe("dossier");
    expect(r.ziel.lnKey).toBe(K(0, 2));
  });

  it("quand des pièces restent à lire, la raison nomme AUSSI le verrou de la décision", () => {
    const g = klassischNurLesen({ weekTag: WOCHE.tag, bi: 0, d: 2, ungelesen: 2 });
    expect(g.grund).toContain("geöffnet");
  });
});

describe("E3 ⑪ · les trois vues disent la MÊME chose — et l'écart se nomme", () => {
  it("statut et nombre de pièces identiques : aucune divergence", () => {
    const v = sichtenVergleich({
      file: { status: "eingereicht", dateien: [{ fileId: "a" }, { fileId: "b" }] },
      postfach: { status: "eingereicht", dateien: 2 },
      klassisch: { status: "eingereicht", dateien: 2 },
    });
    expect(v.gleich).toBe(true);
    expect(v.abweichungen).toEqual([]);
  });

  it("le défaut historique (Klassisch dit « abgelehnt », la file dit « akzeptiert ») est VU", () => {
    const v = sichtenVergleich({
      file: { status: "akzeptiert", dateien: 1 },
      postfach: { status: "akzeptiert", dateien: 1 },
      klassisch: { status: "abgelehnt", dateien: 1 },
    });
    expect(v.gleich).toBe(false);
    expect(v.abweichungen[0]).toMatchObject({ feld: "status", wo: "klassisch", art: "abweichung" });
  });

  it("une vue NON MESURÉE ne se compte pas comme égale : elle se nomme", () => {
    const v = sichtenVergleich({
      file: { status: "akzeptiert", dateien: 1 },
      postfach: {},
      klassisch: { status: "akzeptiert", dateien: 1 },
    });
    expect(v.abweichungen.some((x) => x.art === "nicht gemessen")).toBe(true);
    // « nicht gemessen » n'est PAS une divergence : on ne condamne pas ce
    // qu'on n'a pas lu (notation, Schuldfrage).
    expect(v.gleich).toBe(true);
  });
});

describe("E3 ⑫ · la balance de la file compte les inconnus À PART", () => {
  it("un dossier d'état inconnu ne gonfle aucun compteur connu", () => {
    const b = warteschlangeBilanz([
      { status: "akzeptiert" }, { status: "abgelehnt" },
      { status: "aus_der_zukunft" }, { status: null },
    ]);
    expect(b.gesamt).toBe(4);
    expect(b.akzeptiert).toBe(1);
    expect(b.abgelehnt).toBe(1);
    expect(b.unbekannt).toBe(1);
    expect(b.ohneStatus).toBe(1);
    expect(b.angefordert).toBe(0);
    expect(b.offen).toBe(1);
  });
});
