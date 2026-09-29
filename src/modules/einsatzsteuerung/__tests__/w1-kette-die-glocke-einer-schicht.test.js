// ============================================================
//  W1 · KETTE — UNE SEMAINE, DES GESTES, ET LES CLOCHES QUI PARTENT.
//
//  Wortlaut (clause 241) : « c est les mitarbeiter de abgerechnet als qui
//  recoivent les notification ».
//
//  CE BANC EST AUSSI LA SPÉCIFICATION DE W5. L'émission des cloches vit dans
//  une fermeture de composant React (`melde`, App.jsx) : elle ne s'importe
//  pas. Le pupitre ci-dessous (`pupitre`) écrit donc, en clair, EXACTEMENT ce
//  que W5 doit poser dans `setP` — la même composition, les mêmes fonctions,
//  la même clef de déduplication. Si W5 écrit autre chose, ce banc ne le dira
//  pas ; s'il écrit ceci, il ne peut pas se tromper de destinataire.
//
//  CE QUI EST MESURÉ : l'EFFET, jamais le geste. On ne vérifie pas qu'on a
//  « appelé melde » — on lit le carnet des cloches posées, on compte les
//  destinataires, et on les nomme. Un geste se mesure par son effet dans le
//  magasin.
//
//  Aucune donnée personnelle : cinq fiches inventées, un chantier « P-W1-… ».
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { weekEinsaetze } from "../../../lib/woche.js";
import { effektivePerson, empfaengerWechsel, AKTION_EMPFAENGER_GEAENDERT } from "../personen.js";
import { zellenEntscheidung, leereZelle, leereZeile } from "../logic.js";
import { schichtZuweisungNotif, stornoNotifikationen } from "../../notifications/ereignisse.js";

const SD = {
  mitarbeiter: [
    { id: "K-X", name: "Xaver Prüfer", start: "Musterweg 1, 10000 Musterstadt" },
    { id: "K-Y", name: "Yvonne Probst", start: "Musterweg 2, 10000 Musterstadt" },
    { id: "K-Z", name: "Zeno Muster", start: "Musterweg 3, 10000 Musterstadt" },
  ],
};
const NOM = Object.fromEntries(SD.mitarbeiter.map((m) => [m.id, m.name]));
const PORTE_OUVERTE = () => ({ erlaubt: true, gruende: [] });
const WEEK_TAG = "2026-W40";
const BAUSTELLE = "P-W1-KETTE";

// ------------------------------------------------------------
//  LE MONDE : une semaine, une cloche, un journal.
// ------------------------------------------------------------
function neueWelt() {
  const week = {
    tag: WEEK_TAG, monday: "28.09.2026",
    blocks: [{
      addr: "Musterweg 9, 10000 Musterstadt", rechnr: "",
      titles: [BAUSTELLE, "", "", "", "", "", ""],
      days: Array(7).fill(null).map(() => ({ uhrzeit: "", kunde: "", anr: "", status: "" })),
      pers: [leereZeile()],
      mat: [],
    }],
  };
  week.blocks[0].days[0] = { uhrzeit: "07:00-15:00", kunde: "P-W1-KUNDE", anr: "", status: "" };
  return {
    week,
    glocken: [],          // ce que les Mitarbeiter reçoivent VRAIMENT
    verlauf: [],          // ce que le journal retient
    bereitsBenachrichtigt: new Set(), // App.jsx `zuweisNotifiziert`
  };
}

// ------------------------------------------------------------
//  LE PUPITRE — ce que W5 doit écrire dans `setP` (App.jsx l. 6342-6395).
//
//  Trois différences, et trois seulement, avec ce qui s'y trouve aujourd'hui :
//   ① la cloche ne se lit plus dans `e.zugewiesen` (la COLONNE écrite) mais
//      dans `empfaengerWechsel(e.zelleVorher, e.zelleNachher, sd)` ;
//   ② le retrait ne se lit plus dans `e.entfernt` / `e.entferntId` mais dans
//      `wechsel.entfallen`, et il porte son MOTIF ;
//   ③ la clef de déduplication porte l'identifiant EFFECTIF, pas `maId`.
//  `e.zugewiesen` / `e.entfernt` continuent d'alimenter le Verlauf de la
//  colonne : rien ne leur est retiré.
// ------------------------------------------------------------
function pupitre(welt, { pi, d, feld, wert }) {
  const zelle = welt.week.blocks[0].pers[pi].perDay[d];
  const e = zellenEntscheidung({
    zelle, feld, wert, stammdaten: SD, tuer: PORTE_OUVERTE,
    funktion: zelle.funktion, zweitfunktion: zelle.zweitfunktion,
  });
  if (!e.erlaubt) return { ...e, wechsel: { neu: [], entfallen: [], wegen: "" } };

  const wechsel = empfaengerWechsel(e.zelleVorher, e.zelleNachher, SD);
  const ziel = { weekTag: WEEK_TAG, block: 0, tag: d };

  // Le partant, d'abord : il doit savoir qu'il n'y va plus AVANT que
  // quelqu'un d'autre reçoive la même Schicht.
  for (const p of wechsel.entfallen) {
    if (!p.maId) continue;
    welt.glocken.push({ an: "ma:" + p.maId, typ: "schicht_entfernt",
      // Un retrait exige son motif, comme un refus.
      grund: wechsel.wegen === "abgerechnet"
        ? "Jemand anderes ist als „abgerechnet als“ eingetragen."
        : "Abgerechnet als geändert",
      ziel });
    welt.bereitsBenachrichtigt.delete(`${WEEK_TAG}:0:${d}:${p.maId}`);
  }

  for (const p of wechsel.neu) {
    if (!p.maId) continue;
    const key = `${WEEK_TAG}:0:${d}:${p.maId}`;
    if (welt.bereitsBenachrichtigt.has(key)) continue;
    welt.bereitsBenachrichtigt.add(key);
    welt.glocken.push(schichtZuweisungNotif(p.maId, BAUSTELLE, ziel));
  }

  if (wechsel.neu.length || wechsel.entfallen.length) {
    welt.verlauf.push({
      domaene: "plan", aktion: AKTION_EMPFAENGER_GEAENDERT, ref: WEEK_TAG,
      vorher: wechsel.entfallen.map((p) => p.name).join(", ") || null,
      nachher: wechsel.neu.map((p) => p.name).join(", ") || null,
      details: { woche: WEEK_TAG, block: 0, tag: d, baustelle: BAUSTELLE, wegen: wechsel.wegen },
    });
  }

  Object.assign(zelle, e.patch);   // l'écriture, après la décision
  return { ...e, wechsel };
}

const empfaenger = (welt, typ) => welt.glocken.filter((g) => g.typ === typ).map((g) => g.an);

// ------------------------------------------------------------
describe("W1 · KETTE — la cloche d'une Schicht", () => {
  let welt;
  beforeEach(() => {
    welt = neueWelt();
    // La ligne existe, avec sa fonction : c'est l'état d'un Kasten prêt.
    Object.assign(welt.week.blocks[0].pers[0].perDay[0], leereZelle(), { funktion: "100 SI" });
  });

  it("① une ligne « X seul » (abgerechnet vide) prévient X — wie gemeldet", () => {
    pupitre(welt, { pi: 0, d: 0, feld: "gemeldet", wert: NOM["K-X"] });
    expect(empfaenger(welt, "schicht_zuweisung")).toEqual(["ma:K-X"]);
    expect(empfaenger(welt, "schicht_entfernt")).toEqual([]);
  });

  it("② une ligne X/Y : UNE SEULE cloche, et elle va à Y", () => {
    pupitre(welt, { pi: 0, d: 0, feld: "gemeldet", wert: NOM["K-X"] });
    welt.glocken.length = 0;
    pupitre(welt, { pi: 0, d: 0, feld: "abgerechnet", wert: NOM["K-Y"] });

    expect(empfaenger(welt, "schicht_zuweisung")).toEqual(["ma:K-Y"]);
    // …et X, qui avait été prévenu, apprend qu'il n'y va plus — avec le motif.
    expect(empfaenger(welt, "schicht_entfernt")).toEqual(["ma:K-X"]);
    expect(welt.glocken.find((g) => g.typ === "schicht_entfernt").grund)
      .toBe("Jemand anderes ist als „abgerechnet als“ eingetragen.");
    // La personne effective de la ligne, relue dans le magasin : Y.
    expect(effektivePerson(welt.week.blocks[0].pers[0].perDay[0], SD).maId).toBe("K-Y");
  });

  it("③ de Y vers Z : Z prévenu, Y retiré, X JAMAIS prévenu une seconde fois", () => {
    pupitre(welt, { pi: 0, d: 0, feld: "gemeldet", wert: NOM["K-X"] });
    pupitre(welt, { pi: 0, d: 0, feld: "abgerechnet", wert: NOM["K-Y"] });
    welt.glocken.length = 0;
    pupitre(welt, { pi: 0, d: 0, feld: "abgerechnet", wert: NOM["K-Z"] });

    expect(empfaenger(welt, "schicht_zuweisung")).toEqual(["ma:K-Z"]);
    expect(empfaenger(welt, "schicht_entfernt")).toEqual(["ma:K-Y"]);
    expect(welt.glocken.map((g) => g.an)).not.toContain("ma:K-X");
  });

  it("④ LE DÉFAUT DE LA CLAUSE 241 : corriger « gemeldet » sur X/Y n'envoie RIEN", () => {
    pupitre(welt, { pi: 0, d: 0, feld: "gemeldet", wert: NOM["K-X"] });
    pupitre(welt, { pi: 0, d: 0, feld: "abgerechnet", wert: NOM["K-Y"] });
    welt.glocken.length = 0;
    welt.verlauf.length = 0;

    // Le planificateur corrige la colonne « gemeldet als » : X → Z.
    const r = pupitre(welt, { pi: 0, d: 0, feld: "gemeldet", wert: NOM["K-Z"] });

    // Avant W1 : « Neue Schicht zugewiesen » partait chez Z, qui n'y va pas.
    expect(welt.glocken).toEqual([]);
    expect(welt.verlauf).toEqual([]);
    // Et pourtant la colonne a bien changé — le Verlauf de la COLONNE, lui,
    // a toujours de quoi écrire : les deux valeurs ne se confondent plus.
    expect(r.zugewiesen).toBe("K-Z");
    expect(r.entfernt).toBe(NOM["K-X"]);
    // Le magasin dit le dernier mot : Y est toujours la personne effective.
    expect(effektivePerson(welt.week.blocks[0].pers[0].perDay[0], SD).maId).toBe("K-Y");
  });

  it("⑤ vider l'« abgerechnet als » rend la Schicht à X, et retire Y", () => {
    pupitre(welt, { pi: 0, d: 0, feld: "gemeldet", wert: NOM["K-X"] });
    pupitre(welt, { pi: 0, d: 0, feld: "abgerechnet", wert: NOM["K-Y"] });
    welt.glocken.length = 0;
    pupitre(welt, { pi: 0, d: 0, feld: "abgerechnet", wert: "" });

    expect(empfaenger(welt, "schicht_zuweisung")).toEqual(["ma:K-X"]);
    expect(empfaenger(welt, "schicht_entfernt")).toEqual(["ma:K-Y"]);
  });

  it("⑥ le même geste rejoué ne sonne pas deux fois (déduplication par l'effectif)", () => {
    pupitre(welt, { pi: 0, d: 0, feld: "gemeldet", wert: NOM["K-X"] });
    pupitre(welt, { pi: 0, d: 0, feld: "abgerechnet", wert: NOM["K-Y"] });
    const avant = welt.glocken.length;
    pupitre(welt, { pi: 0, d: 0, feld: "abgerechnet", wert: NOM["K-Y"] });
    expect(welt.glocken.length).toBe(avant);
  });

  it("⑦ le Verlauf porte UNE ligne par changement de destinataire, avec son motif", () => {
    pupitre(welt, { pi: 0, d: 0, feld: "gemeldet", wert: NOM["K-X"] });
    pupitre(welt, { pi: 0, d: 0, feld: "abgerechnet", wert: NOM["K-Y"] });
    const lignes = welt.verlauf.filter((v) => v.aktion === AKTION_EMPFAENGER_GEAENDERT);
    expect(lignes).toHaveLength(2);
    expect(lignes[1]).toMatchObject({ domaene: "plan", vorher: NOM["K-X"], nachher: NOM["K-Y"] });
    expect(lignes[1].details.wegen).toBe("abgerechnet");
  });

  it("⑧ l'ANNULATION de la Schicht prévient Y, et personne d'autre", () => {
    pupitre(welt, { pi: 0, d: 0, feld: "gemeldet", wert: NOM["K-X"] });
    pupitre(welt, { pi: 0, d: 0, feld: "abgerechnet", wert: NOM["K-Y"] });

    welt.week.blocks[0].days[0].status = "Storniert";
    const eins = weekEinsaetze(welt.week).filter((e) => e.block === 0 && e.tag === 0);
    const meldungen = stornoNotifikationen(eins, "Storniert", null, null,
      { weekTag: WEEK_TAG, block: 0, tag: 0 }, "P-W1-GRUND");

    // `maId` n'est PAS passé : la porte doit se suffire de l'identifiant que
    // `weekEinsaetze` pose désormais sur l'Einsatz. Avant W1 la branche était
    // morte (`e.maId` n'existait pas) et la cloche partait à « ma:undefined ».
    expect(meldungen.map((n) => n.an)).toEqual(["ma:K-Y"]);
  });

  it("⑨ une semaine ANCIENNE (aucun identifiant) reste servie par le nom", () => {
    Object.assign(welt.week.blocks[0].pers[0].perDay[0],
      { gemeldet: NOM["K-X"], maId: "", abgerechnet: NOM["K-Y"], abMaId: "" });
    welt.week.blocks[0].days[0].status = "Storniert";
    const eins = weekEinsaetze(welt.week).filter((e) => e.block === 0);
    expect(eins[0].maId).toBe("");        // rien n'est inventé
    const meldungen = stornoNotifikationen(eins, "Storniert",
      (nom) => (SD.mitarbeiter.find((m) => m.name === nom) || {}).id, null,
      { weekTag: WEEK_TAG, block: 0, tag: 0 }, "");
    expect(meldungen.map((n) => n.an)).toEqual(["ma:K-Y"]);
  });

  it("⑩ DEUX lignes, deux personnes effectives : chacune reçoit la sienne", () => {
    welt.week.blocks[0].pers.push(leereZeile());
    Object.assign(welt.week.blocks[0].pers[1].perDay[0], leereZelle(), { funktion: "150 SA" });
    pupitre(welt, { pi: 0, d: 0, feld: "gemeldet", wert: NOM["K-X"] });
    pupitre(welt, { pi: 0, d: 0, feld: "abgerechnet", wert: NOM["K-Y"] });
    welt.glocken.length = 0;
    pupitre(welt, { pi: 1, d: 0, feld: "gemeldet", wert: NOM["K-Z"] });

    expect(empfaenger(welt, "schicht_zuweisung")).toEqual(["ma:K-Z"]);
    const eins = weekEinsaetze(welt.week).filter((e) => e.tag === 0);
    expect(eins.map((e) => e.maId).sort()).toEqual(["K-Y", "K-Z"]);
  });
});
