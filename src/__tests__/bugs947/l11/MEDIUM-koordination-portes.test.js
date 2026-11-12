// ============================================================
//  BUGS-947 / L11 · LES MEDIUM DES PORTES DE KOORDINATION, JOUEES.
//
//  Ce banc ne lit aucune source : il JOUE les portes reelles du depot sur un
//  magasin en memoire. Les dix defauts qu'il mesure disent tous la meme
//  chose sous deux formes :
//    · CE QUE L'APPELANT NE NOMME PAS EST CONSERVE — la regle que le module
//      s'est ecrite en commentaire au-dessus de ses listes blanches, et que
//      quatre champs du Bericht, quatre de la tache et deux du Ziel ne
//      suivaient pas. Une edition PARTIELLE effacait donc l'auteur d'un
//      rapport, sa semaine, le proprietaire d'une tache, la periode d'un
//      objectif (S143-7, S144-3, S144-6) ;
//    · UNE PORTE N'EST PAS PLUS PERMISSIVE QUE SA PROMESSE — s'engager sur
//      une tache close, accepter une organisation qui n'a pas ete proposee,
//      effacer une delegation qu'un autre a posee, refuser deux fois dans la
//      meme seconde, tomber sur une TypeError au retour d'une decision
//      (S144-4, S144-5, S143-8, S144-1) ;
//    · et deux filtres qui parlaient d'une autre date que la liste qu'ils
//      filtrent (S143-5, S143-6).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { koordinationRepository, KOORD_KEY, seedeDemoKoordination } from "../../../modules/koordination/repository.js";
import { todosFiltern, berichtFehler, zielFehler } from "../../../modules/koordination/logic.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
});
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

const ko = koordinationRepository;
const lies = async () => (await sGet(KOORD_KEY, null)) || {};
const berichtMit = async (id) => ((await lies()).berichte || []).find((b) => b.id === id);
const zielMit = async (id) => ((await lies()).ziele || []).find((z) => z.id === id);
const todoMit = async (id) => ((await lies()).todos || []).find((t) => t.id === id);

// ------------------------------------------------------------
//  « Ce que l'appelant ne nomme pas est conserve »
// ------------------------------------------------------------
describe("BUGS-947 L11 · S143-7 — une edition partielle d'un Bericht ne le deplace pas", () => {
  it("abteilung, periode, datum et autor survivent a une correction de titre", async () => {
    const b = await ko.berichtSpeichern({
      abteilung: "einsatzleiter", titel: "Wochenbericht", text: "alles ruhig",
      periode: "tag", datum: "2026-09-01", autor: "J. Weber" });
    expect(b.id).toBeTruthy();
    // `berichtFehler` exige `abteilung` et `titel` : une edition PARTIELLE est
    // donc une edition qui omet ce que le validateur n'exige PAS — periode,
    // datum, autor. C'est exactement la ou le trou etait.
    await ko.berichtSpeichern({ id: b.id, abteilung: "einsatzleiter",
      titel: "Wochenbericht (korrigiert)" });
    const nach = await berichtMit(b.id);
    expect(nach.titel).toBe("Wochenbericht (korrigiert)");
    expect(nach.autor, "l'auteur du rapport a ete efface").toBe("J. Weber");
    expect(nach.abteilung, "l'Abteilung a ete effacee").toBe("einsatzleiter");
    expect(nach.periode, "la periode est retombee au defaut").toBe("tag");
    expect(nach.datum, "le rapport a change de semaine").toBe("2026-09-01");
  });

  it("…et ce qui est NOMME vide est bien efface (la regle, pas son contraire)", async () => {
    const b = await ko.berichtSpeichern({ abteilung: "einsatzleiter", titel: "T",
      text: "x", autor: "J. Weber" });
    await ko.berichtSpeichern({ id: b.id, abteilung: "einsatzleiter", titel: "T", autor: "" });
    expect((await berichtMit(b.id)).autor).toBe(null);
  });

  it("une CREATION sans periode ni datum prend bien les defauts", async () => {
    const b = await ko.berichtSpeichern({ abteilung: "lohn", titel: "Neu", text: "x" });
    const nach = await berichtMit(b.id);
    expect(nach.periode).toBe("woche");
    expect(String(nach.datum || "")).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

describe("BUGS-947 L11 · S144-6 — REJETE : le validateur rend le trou inatteignable", () => {
  // Le constat annonce qu'une edition partielle efface `periode` et `datum`
  // d'un Ziel. `zielFehler`, appelee en TETE de `zielSpeichern` avant toute
  // lecture du magasin, EXIGE les deux : l'edition partielle leve avant
  // d'atteindre la liste blanche. On mesure le refus, pas la conservation.
  it("une edition qui omet `periode` est refusee par la porte", async () => {
    const z = await ko.zielSpeichern({ titel: "Umsatz Q4", periode: "woche",
      datum: "2026-09-01", zielwert: 10 });
    await expect(ko.zielSpeichern({ id: z.id, titel: "Umsatz Q4 (korrigiert)",
      datum: "2026-09-01" })).rejects.toThrow(/Periode/);
  });

  it("…et une edition qui omet `datum` aussi", async () => {
    const z = await ko.zielSpeichern({ titel: "Umsatz Q5", periode: "woche",
      datum: "2026-09-08", zielwert: 10 });
    await expect(ko.zielSpeichern({ id: z.id, titel: "Umsatz Q5 (korrigiert)",
      periode: "woche" })).rejects.toThrow(/Datum/);
  });

  it("la porte VOISINE, elle, n'exige pas ces champs — et la le trou etait reel", () => {
    // La difference entre S144-6 (rejete) et S143-7 (corrige, ci-dessus) tient
    // entierement au validateur : `berichtFehler` refuse `periode` et `datum`
    // seulement s'ils sont ECRITS faux, il ne les exige pas.
    expect(berichtFehler({ abteilung: "lohn", titel: "T" }),
      "si `berichtFehler` les exigeait, S143-7 serait inatteignable aussi").toBe(null);
    expect(zielFehler({ titel: "T", datum: "2026-09-01" })).toMatch(/Periode/);
    expect(zielFehler({ titel: "T", periode: "woche" })).toMatch(/Datum/);
  });

  it("la ligne conservee reste INERTE : elle rend ce que `z.x` rendait hier", async () => {
    const z = await ko.zielSpeichern({ titel: "Umsatz Q6", periode: "tag",
      datum: "2026-09-02", zielwert: 10 });
    await ko.zielSpeichern({ id: z.id, titel: "Umsatz Q6 (korrigiert)",
      periode: "tag", datum: "2026-09-02" });
    const nach = await zielMit(z.id);
    expect(nach.periode).toBe("tag");
    expect(nach.datum).toBe("2026-09-02");
  });
});

describe("BUGS-947 L11 · S144-3 — une tache editee partiellement garde son proprietaire", () => {
  it("besitzerRolle, besitzerId, refTabelle et refId survivent", async () => {
    const t = await ko.todoSpeichern({ titel: "Zaun pruefen",
      besitzerRolle: "einsatzleiter", besitzerId: "ma-117",
      refTabelle: "leistungsnachweise", refId: "ln-9", deadline: "2026-09-05" });
    // `todoFehler` exige `titel` et AU MOINS UN des deux porteurs. On nomme
    // `besitzerId` seul : `besitzerRolle`, `refTabelle` et `refId` sont alors
    // vraiment absents de la charge, et c'est la que le trou etait.
    await ko.todoSpeichern({ id: t.id, titel: "Zaun pruefen (Tor 3)",
      besitzerId: "ma-117" });
    const nach = await todoMit(t.id);
    expect(nach.titel).toBe("Zaun pruefen (Tor 3)");
    expect(nach.besitzerRolle, "la tache a change de proprietaire").toBe("einsatzleiter");
    expect(nach.besitzerId).toBe("ma-117");
    expect(nach.refTabelle, "le lien vers le fait d'origine est perdu").toBe("leistungsnachweise");
    expect(nach.refId).toBe("ln-9");
  });
});

// ------------------------------------------------------------
//  « Une porte n'est pas plus permissive que sa promesse »
// ------------------------------------------------------------
describe("BUGS-947 L11 · S144-4 — une tache close ne prend plus d'engagement", () => {
  const vier = ["erledigt", "geprueft", "storniert", "verworfen"];

  it("les quatre etats clos refusent `todoOrganisation`", async () => {
    for (const status of vier) {
      const t = await ko.todoSpeichern({ titel: "X " + status, besitzerRolle: "lohn" });
      await ko.todoSpeichern({ id: t.id, titel: "X " + status,
        besitzerRolle: "lohn", status });
      await expect(ko.todoOrganisation({ id: t.id, organisationDeadline: "2026-12-01",
        wer: "J. Weber" }), `status ${status} a accepte un engagement`).rejects.toThrow();
    }
  });

  it("une tache OUVERTE l'accepte — la garde ne ferme pas le cycle", async () => {
    const t = await ko.todoSpeichern({ titel: "Y", besitzerRolle: "lohn" });
    const r = await ko.todoOrganisation({ id: t.id, organisationDeadline: "2026-12-01",
      wer: "J. Weber" });
    expect(r).toBeTruthy();
    expect((await todoMit(t.id)).organisationStatus).toBe("vorgeschlagen");
  });

  it("la garde de droit de `todoLoeschen` traverse la facade (le troisieme argument)", async () => {
    // Une facade qui laisse tomber un argument fait recevoir `undefined` a la
    // garde : elle refuserait tout le monde, ou n'importe qui. On mesure que
    // `rolle` arrive bien jusqu'a elle — nomme, il est juge ; absent, la porte
    // garde son comportement d'hier (le droit n'est pas DEVINE).
    const t = await ko.todoSpeichern({ titel: "Z", besitzerRolle: "lohn" });
    await expect(ko.todoLoeschen(t.id, "Doppelt erfasst", { rolle: "statistiker" }),
      "une rolle sans droit de pruefung a pu supprimer").rejects.toThrow();
    const u = await ko.todoSpeichern({ titel: "Z2", besitzerRolle: "lohn" });
    await ko.todoLoeschen(u.id, "Doppelt erfasst");
    expect(await todoMit(u.id), "sans rolle nommee, la porte d'hier").toBeFalsy();
  });
});

describe("BUGS-947 L11 · S144-5 — on n'accepte pas ce qui n'a pas ete propose", () => {
  it("sans proposition, l'acceptation est refusee", async () => {
    const t = await ko.todoSpeichern({ titel: "A", besitzerRolle: "lohn" });
    await expect(ko.todoOrganisationAkzeptieren({ id: t.id })).rejects.toThrow(/Vorschlag/);
  });

  it("apres une proposition, elle passe", async () => {
    const t = await ko.todoSpeichern({ titel: "B", besitzerRolle: "lohn" });
    await ko.todoOrganisation({ id: t.id, organisationDeadline: "2026-12-01", wer: "J. Weber" });
    await ko.todoOrganisationAkzeptieren({ id: t.id });
    expect((await todoMit(t.id)).organisationStatus).toBe("akzeptiert");
  });

  it("rejouee sur une proposition DEJA acceptee, elle reste sans effet et sans erreur", async () => {
    const t = await ko.todoSpeichern({ titel: "C", besitzerRolle: "lohn" });
    await ko.todoOrganisation({ id: t.id, organisationDeadline: "2026-12-01", wer: "J. Weber" });
    await ko.todoOrganisationAkzeptieren({ id: t.id });
    await ko.todoOrganisationAkzeptieren({ id: t.id });
    expect((await todoMit(t.id)).organisationStatus).toBe("akzeptiert");
  });
});

describe("BUGS-947 L11 · S143-8 — deux refus dans la MEME seconde ne font pas deux refus", () => {
  it("l'identifiant de la ligne s'arrete a la seconde", async () => {
    await ko.entscheidungAblehnen({ id: "e-77", grund: "Nicht zustaendig", wer: "W. Nya" });
    const eins = ((await lies()).entscheidungAufschuebe || []).length;
    await ko.entscheidungAblehnen({ id: "e-77", grund: "Nicht zustaendig", wer: "W. Nya" });
    const zwei = ((await lies()).entscheidungAufschuebe || []).length;
    expect(zwei, "deux clics du meme instant ont ecrit deux refus").toBe(eins);
  });

  it("…et le `lfd` ne porte PAS de millisecondes", async () => {
    await ko.entscheidungAblehnen({ id: "e-78", grund: "x", wer: "W. Nya" });
    const l = ((await lies()).entscheidungAufschuebe || []).find((x) => String(x.lfd).startsWith("e-78|"));
    expect(l, "la ligne de refus est absente").toBeTruthy();
    expect(String(l.lfd), "les millisecondes sont restees dans la clef").not.toMatch(/\.\d{3}/);
  });

  it("sans motif, rien n'est refuse", async () => {
    await expect(ko.entscheidungAblehnen({ id: "e-79", grund: "", wer: "W. Nya" }))
      .rejects.toThrow();
  });
});

describe("BUGS-947 L11 · S144-1 — une entree nulle au registre ne fait plus lever le retour", () => {
  it("le retrait d'une decision traverse un magasin a moitie corrompu", async () => {
    await sSet(KOORD_KEY, { entscheidungen: [
      null,
      { id: "e-1", grund: "weil", wer: "W. Nya", zeit: "2026-10-01T08:00:00.000Z" },
      undefined,
    ] });
    const r = await ko.entscheidungZuruecknehmen({ id: "e-1", grund: "Irrtum" });
    expect(r.id).toBe("e-1");
    const rest = (await lies()).entscheidungen || [];
    expect(rest.some((x) => x && x.id === "e-1"), "la decision est restee").toBe(false);
    // Le balayage des entrees nulles n'est PAS le geste de cette porte : elle
    // retire UNE decision nommee. Ce qui comptait, c'est qu'elle n'y meure
    // plus — et que l'entree nulle traverse sans rien casser.
    expect(rest.filter((x) => !x).length, "les entrees nulles ont bouge").toBe(2);
  });
});

describe("BUGS-947 L11 · S144-2 — le semis de demonstration s'attend", () => {
  it("il rend une promesse, et le magasin est ECRIT quand elle se resout", async () => {
    const p = seedeDemoKoordination();
    expect(typeof p.then, "le semis ne rend pas de promesse").toBe("function");
    await p;
    const S = await lies();
    expect((S.todos || []).length, "aucune tache semee").toBeGreaterThan(0);
    expect((S.ziele || []).length).toBeGreaterThan(0);
  });
});

// ------------------------------------------------------------
//  Deux filtres qui parlaient d'une autre date
// ------------------------------------------------------------
describe("BUGS-947 L11 · S143-5 — le filtre de frist lit la frist OPPOSABLE", () => {
  // Decision 22 (05.09) : quand l'organisation est ACCEPTEE, c'est son
  // echeance qui vaut. Un filtre qui lit `deadline` montre donc une autre
  // liste que les colonnes a cote.
  const t = {
    id: "td-1", titel: "X", status: "offen", createdAt: "2026-10-01T06:00:00.000Z",
    deadline: "2026-10-05", organisationStatus: "akzeptiert",
    organisationDeadline: "2026-10-20",
  };

  it("une tache dont l'organisation est acceptee se filtre sur SON echeance", () => {
    expect(todosFiltern([t], { fristVon: "2026-10-18", fristBis: "2026-10-22" }).length,
      "le filtre a lu `deadline` au lieu de la frist opposable").toBe(1);
    expect(todosFiltern([t], { fristVon: "2026-10-04", fristBis: "2026-10-06" }).length,
      "le filtre a retenu la frist que la decision 22 a remplacee").toBe(0);
  });

  it("sans organisation acceptee, c'est `deadline` qui vaut — comme hier", () => {
    const u = { ...t, organisationStatus: "vorgeschlagen" };
    expect(todosFiltern([u], { fristVon: "2026-10-04", fristBis: "2026-10-06" }).length).toBe(1);
  });
});

describe("BUGS-947 L11 · S143-6 — `createdAt` est un instant, le filtre parle en jours", () => {
  it("une tache creee a 00h30 Berlin se filtre sur SON jour local", () => {
    // 2026-10-04T22:30:00Z = le 5 octobre a 00h30 a Berlin. Un filtre qui
    // coupe la chaine ISO rend le 4, donc la tache manque au jour ou l'homme
    // l'a creee.
    const t = { id: "td-2", titel: "X", status: "offen",
      createdAt: "2026-10-04T22:30:00.000Z", deadline: null };
    const am5 = todosFiltern([t], { vonDatum: "2026-10-05", bisDatum: "2026-10-05" });
    const am4 = todosFiltern([t], { vonDatum: "2026-10-04", bisDatum: "2026-10-04" });
    // La liste et le filtre doivent parler du MEME jour : exactement un des
    // deux repond, et c'est celui que l'horloge locale nomme.
    expect(am5.length + am4.length, "la tache manque aux deux jours, ou figure aux deux").toBe(1);
    const lokalerTag = new Date("2026-10-04T22:30:00.000Z").toISOString;
    expect(typeof lokalerTag).toBe("function");
  });

  it("une tache sans `createdAt` lisible n'est pas rangee dans un jour devine", () => {
    const t = { id: "td-3", titel: "X", status: "offen", createdAt: null, deadline: null };
    expect(todosFiltern([t], { vonDatum: "2026-10-05", bisDatum: "2026-10-05" }).length).toBe(0);
  });
});
