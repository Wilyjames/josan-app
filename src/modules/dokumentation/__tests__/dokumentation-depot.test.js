// ============================================================
//  DOKUMENTATION · LA PORTE, SUR UN MONDE EN MÉMOIRE.
//
//  Monde réel (les vraies clés des vrais modules), magasin en mémoire (`MEM`
//  + mode démo) : aucun réseau, aucune écriture de staging, aucun navigateur.
//  Ce que ce banc exige :
//   ① les faits du domaine sont LUS là où le module les range, et bornés à la
//     période — un jour voisin n'entre pas ;
//   ② l'Einsatzleitung ne cite que « abgerechnet als », même en partant du
//     VRAI plan (`weekEinsaetze`) ;
//   ③ le journal d'une année va chercher les ARCHIVES (la fenêtre vive n'en
//     garde que 500) ;
//   ④ « erstellen » laisse sa ligne au Verlauf ;
//   ⑤ « senden » DÉPOSE la pièce, la fait voyager avec la cloche du BON
//     destinataire, et journalise — dans cet ordre ;
//   ⑥ un refus de droit n'écrit rien du tout.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { EVENTLOG_KEY, EVENTLOG_ARCHIV_KEY, verlaufListe, setVerlaufAkteur } from "../../../lib/verlauf.js";
import { KV_NOTIF_V2_KEY, notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { MATERIAL_KEY } from "../../material/repository.js";
import { FUELREQ_KEY } from "../../kraftstoff/repository.js";
import { CONF2_KEY } from "../../bestaetigung/repository.js";
import { packWeek, emptyBlock } from "../../../lib/woche.js";
import { dokumentationRepository, faktenFuer, verlaufFuer } from "../repository.js";
import { periodeSpanne } from "../logic.js";

const T = "2026-09-11";
const SPANNE = periodeSpanne({ art: "tag", datum: T });
const iso = (h, m = 0) => new Date(2026, 8, 11, h, m).toISOString();
const gestern = (h) => new Date(2026, 8, 10, h).toISOString();

// ------------------------------------------------------------
//  LE MONDE — une semaine de plan, des mouvements de matériel, du carburant,
//  des confirmations, et un journal qui parle de tout cela.
// ------------------------------------------------------------
function mkPers() {
  return { perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) };
}

async function saeen() {
  // 11.09.2026 est un VENDREDI : le lundi de sa semaine est le 07.09.
  const b = emptyBlock();
  for (let d = 0; d < 7; d++) b.titles[d] = "Kaiserslautern Hbf";
  b.days[4] = { ...b.days[4], uhrzeit: "07:00-15:00", kunde: "InfraGo", anr: "A-2291", ln: "X", re: "" };
  b.days[3] = { ...b.days[3], uhrzeit: "07:00-15:00", kunde: "InfraGo", anr: "A-2290" };
  b.pers = [mkPers(), mkPers()];
  // Vendredi : Marek est « abgerechnet als » pour Dorian — c'est LUI qui compte.
  b.pers[0].perDay[4] = { funktion: "100 SI", gemeldet: "Dorian Hellmann", abgerechnet: "Marek Nowak", auto: "X" };
  // Vendredi : Timon n'est que « gemeldet » — il ne doit PAS paraître.
  b.pers[1].perDay[4] = { funktion: "200 SIPO", gemeldet: "Timon Neuber", abgerechnet: "", auto: "" };
  // Jeudi : hors période du jour choisi.
  b.pers[0].perDay[3] = { funktion: "100 SI", gemeldet: "Osman Yilmaz", abgerechnet: "Osman Yilmaz", auto: "" };
  const week = { tag: "07.09-13.09.26", monday: new Date(2026, 8, 7).toISOString(), blocks: [b] };
  await sSet("plan:week:" + week.tag, packWeek(week));
  await sSet("plan:index", [week.tag]);

  await sSet(MATERIAL_KEY, {
    inventar: [{ id: "art1", name: "Absperrgitter", einheit: "Stück" }],
    bewegungen: [
      { id: "bw1", artikelId: "art1", typ: "ausgabe", menge: 10, baustelle: "Kaiserslautern Hbf",
        wer: "Silke Braun", empfaenger: "Marek Nowak", zustand: "einsatzbereit", ts: iso(8) },
      { id: "bw2", artikelId: "art1", typ: "rueckgabe", menge: 4, baustelle: "Kaiserslautern Hbf",
        wer: "Silke Braun", zustand: "beschädigt", ts: gestern(8) },   // veille : dehors
    ],
    rueckgaben: [], audit: [], vorschlagEntscheidungen: {}, qrEinzelKategorien: {},
  });

  await sSet(FUELREQ_KEY, {
    anfragen: [{ id: "a1", maName: "Marek Nowak", kennzeichen: "KL-JB 123", betrag: 60,
      betragFreigegeben: 50, status: "angenommen", bearbeiter: "Rita Sommer", ts: iso(9) }],
    transaktionen: [], belege: [], bewegungen: [], konten: {}, chats: [],
    rueckzahlungen: [], lohnabzuege: [], belegverluste: [],
  });

  await sSet(CONF2_KEY, {
    "07.09-13.09.26_marek nowak": { schichten: {
      "b0:t4:p0": { st: "bestaetigt", ts: iso(6, 15), quelle: "app" } } },
    "07.09-13.09.26_timon neuber": { schichten: {
      "b0:t4:p1": { st: "abgelehnt", ts: gestern(18), quelle: "whatsapp", grund: "krank" } } },
  });

  await sSet(EVENTLOG_KEY, [
    { id: "v1", ts: iso(7), domaene: "plan", aktion: "schicht_zugewiesen", akteur: "Nina Kessler",
      rolle: "Einsatzleitung", ref: { weekTag: "07.09-13.09.26" }, details: { tag: 4 } },
    { id: "v2", ts: iso(10), domaene: "material", aktion: "ausgabe_gebucht", akteur: "Silke Braun",
      nachher: "Absperrgitter · 10 Stück", dateien: ["f-foto"] },
    { id: "v3", ts: gestern(7), domaene: "plan", aktion: "schicht_geaendert", akteur: "Nina Kessler" },
    { id: "v4", ts: iso(11), domaene: "lohn", aktion: "lohn_freigegeben", akteur: "Bea Lohn" },
  ]);
  await sSet(EVENTLOG_ARCHIV_KEY, [
    { id: "alt1", ts: new Date(2026, 1, 3, 9).toISOString(), domaene: "plan",
      aktion: "woche_angelegt", akteur: "Nina Kessler" },
  ]);
  await sSet("file:f-foto", { name: "Uebergabe.jpg", type: "image/jpeg", data: "data:image/jpeg;base64,AA==" });
}

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur(null);
  _resetDemo();
  await saeen();
});

// ------------------------------------------------------------
//  ① ET ② LES FAITS
// ------------------------------------------------------------
describe("① Fachdaten — lues là où le module les range, bornées à la période", () => {
  it("Material : le mouvement du jour entre, celui de la veille non", () => {
    return faktenFuer("material", SPANNE).then((abs) => {
      const bew = abs.find((a) => a.titel === "Materialbewegungen");
      expect(bew.objekte.map((o) => o.id)).toEqual(["bw1"]);
      // Le nom de l'article est résolu depuis l'inventaire : un identifiant
      // n'est pas un article.
      expect(bew.objekte[0].artikelName).toBe("Absperrgitter");
    });
  });

  it("Kraftstoff : l'Anfrage du jour, avec ses deux montants", async () => {
    const abs = await faktenFuer("kraftstoff", SPANNE);
    const anf = abs.find((a) => a.titel === "Kraftstoff-Anfragen");
    expect(anf.objekte.length).toBe(1);
    expect(anf.objekte[0].betragFreigegeben).toBe(50);
  });

  it("Bestätigung : le magasin imbriqué s'aplatit en lignes datées", async () => {
    const abs = await faktenFuer("bestaetigung", SPANNE);
    const z = abs[0].objekte;
    expect(z.length, "la ligne de la veille est entrée, ou celle du jour manque").toBe(1);
    expect(z[0].mitarbeiter).toBe("marek nowak");
    expect(z[0].schicht).toBe("b0:t4:p0");
    expect(z[0].st).toBe("bestaetigt");
  });

  it("une Abteilung sans collecteur ne tombe pas : son document est son journal", async () => {
    expect(await faktenFuer("gibtEsNicht", SPANNE)).toEqual([]);
  });
});

describe("② Einsatzleitung — le VRAI plan, et seulement „Abgerechnet als“", () => {
  it("Marek (abgerechnet) paraît ; Timon (case vide = wie gemeldet) aussi ; Dorian (remplacé) NON", async () => {
    const abs = await faktenFuer("einsatzleitung", SPANNE);
    const noms = abs[0].objekte.map((o) => o.name).sort();
    expect(noms).toEqual(["Marek Nowak", "Timon Neuber"]);
    expect(JSON.stringify(abs[0].objekte), "le remplacé ne voyage pas").not.toContain("Dorian Hellmann");
  });

  it("le nom du „gemeldet“ remplacé n'apparaît nulle part dans le document", async () => {
    const r = await dokumentationRepository.zusammenstellen({
      abteilungId: "einsatzleitung", art: "tag", datum: T, drole: "einsatzleiter", akteur: "Nina Kessler" });
    const texte = JSON.stringify(r.dok);
    expect(texte).toContain("Marek Nowak");
    expect(texte, "« Dorian Hellmann » est le gemeldet : il ne doit pas sortir")
      .not.toContain("Dorian Hellmann");
  });

  it("la pièce dit ce qu'elle contient, jamais d'où vient le nom", async () => {
    const abs = await faktenFuer("einsatzleitung", SPANNE);
    // 12.09.2026, ordre de le propriétaire : « ça ne doit pas sortir sur le document PDF
    // ou sur un commentaire que tu as pris le nom dans la colonne "abgerechnet
    // als" ». La pièce nomme les hommes ; elle n'explique pas d'où vient le nom.
    expect(abs[0].hinweis, "toutes les Schichten sont là").toMatch(/alle aufgeführt/);
    expect(abs[0].hinweis, "la colonne n'est pas citée").not.toContain("Abgerechnet als");
    expect(abs[0].titel, "ni dans le titre de la section").not.toContain("Abgerechnet als");
    expect(abs[0].spalten.map((c) => c[0]), "ni en tête de colonne").toContain("Mitarbeiter");
    expect(JSON.stringify(abs[0].spalten)).not.toContain("Abgerechnet als");
  });

  it("le jour voisin (jeudi) reste dehors — la période borne le plan aussi", async () => {
    const abs = await faktenFuer("einsatzleitung", SPANNE);
    expect(JSON.stringify(abs[0].objekte)).not.toContain("Osman");
    // …et il entre bien quand on demande le mois.
    const mois = await faktenFuer("einsatzleitung", periodeSpanne({ art: "monat", datum: "2026-09" }));
    expect(mois[0].objekte.map((o) => o.name).sort()).toEqual(["Marek Nowak", "Osman Yilmaz", "Timon Neuber"]);
  });
});

// ------------------------------------------------------------
//  ③ LE JOURNAL
// ------------------------------------------------------------
describe("③ Verlauf — le domaine, la période, et les ARCHIVES", () => {
  it("seuls les domaines de l'Abteilung entrent, et seulement le jour demandé", async () => {
    const { eintraege } = await verlaufFuer(["plan", "planung", "einsatzsteuerung"], SPANNE);
    expect(eintraege.map((e) => e.id)).toEqual(["v1"]);   // v3 = veille, v2/v4 = autres domaines
  });

  it("une documentation ANNUELLE va chercher les archives", async () => {
    const { eintraege, ausArchiv } = await verlaufFuer(["plan"], periodeSpanne({ art: "jahr", datum: "2026" }));
    expect(eintraege.map((e) => e.id).sort()).toEqual(["alt1", "v1", "v3"]);
    expect(ausArchiv, "la fenêtre vive ne garde que 500 entrées : sans les archives, une année ment").toBe(1);
  });

  it("une entrée présente dans les DEUX sources n'est comptée qu'une fois", async () => {
    await sSet(EVENTLOG_ARCHIV_KEY, [
      ...(await sGet(EVENTLOG_ARCHIV_KEY, [])),
      { id: "v1", ts: iso(7), domaene: "plan", aktion: "schicht_zugewiesen", akteur: "Nina Kessler" },
    ]);
    const { eintraege } = await verlaufFuer(["plan"], SPANNE);
    expect(eintraege.filter((e) => e.id === "v1").length).toBe(1);
  });

  it("les pièces jointes du journal sont NOMMÉES par leur nom de fichier", async () => {
    // 12.09.2026, décision ⑨ : le journal n'est plus le corps — il entre en
    // annexe, sur demande (`mitVerlauf`), et c'est la dernière table de la pièce.
    const r = await dokumentationRepository.zusammenstellen({
      abteilungId: "material", art: "tag", datum: T, drole: "material", akteur: "Silke Braun", mitVerlauf: true });
    const tab = r.dok.bloecke.filter((b) => b.typ === "tabelle").pop();
    expect(JSON.stringify(tab.zeilen), "l'identifiant brut au lieu du nom").toContain("Uebergabe.jpg");
    // …et sans la demande, aucune table du journal n'entre dans la pièce.
    const ohne = await dokumentationRepository.zusammenstellen({
      abteilungId: "material", art: "tag", datum: T, drole: "material", akteur: "Silke Braun" });
    expect(ohne.dok.bloecke.some((b) => b.typ === "tabelle" && b.kopf.includes("Aktion") && b.kopf.includes("Vorher"))).toBe(false);
  });
});

// ------------------------------------------------------------
//  ④ ERSTELLEN
// ------------------------------------------------------------
describe("④ Erstellen — l'acte laisse sa ligne", () => {
  it("`zusammenstellen` NE journalise PAS (c'est l'aperçu de l'écran)", async () => {
    const avant = (await verlaufListe("dokumentation")).length;
    await dokumentationRepository.zusammenstellen({
      abteilungId: "material", art: "tag", datum: T, drole: "material", akteur: "Silke Braun" });
    expect((await verlaufListe("dokumentation")).length).toBe(avant);
  });

  it("`erstellen` écrit `dokumentation_erstellt` avec ce que la pièce contient", async () => {
    await dokumentationRepository.erstellen({
      abteilungId: "material", art: "tag", datum: T, drole: "material", akteur: "Silke Braun" });
    const [e] = await verlaufListe("dokumentation");
    expect(e.aktion).toBe("dokumentation_erstellt");
    expect(e.akteur).toBe("Silke Braun");
    expect(e.rolle).toBe("Materialwirtschaft");
    expect(e.ref).toBe("material|tag|2026-09-11");
    expect(e.details.abteilung).toBe("Materialwirtschaft");
    expect(e.details.datensaetze).toBeGreaterThan(0);
    expect(e.details.datei).toBe("Josan_Dokumentation_Materialwirtschaft_Tag_2026-09-11.pdf");
  });
});

// ------------------------------------------------------------
//  ⑤ SENDEN
// ------------------------------------------------------------
describe("⑤ Senden — la pièce, la cloche, la trace", () => {
  const DATEI = { name: "Josan_Dokumentation_Material_Tag_2026-09-11.pdf",
    type: "application/pdf", data: "data:application/pdf;base64,JVBERi0=" };

  it("la pièce que le Teamleiter reçoit PORTE son numéro (⑮ + ③), et son nom la distingue", async () => {
    // Le défaut du 12.09, mesuré à l'écran : l'écran dessine le PDF de la
    // fassung sans montants AVANT que l'archive ne lui donne son numéro. Le
    // registre annonçait DOK-…-LO-0001, la pièce reçue ne portait rien.
    const { isoDay } = await import("../../../lib/dates.js");
    const datum = isoDay(new Date());
    const r = await dokumentationRepository.erstellen({ abteilungId: "lohn", art: "monat", datum, drole: "lohn", akteur: "Bea Lohn" });
    const nummerAuf = (d) => Object.fromEntries((d.meta || []).filter(Array.isArray)).Nummer || null;
    expect(nummerAuf(r.dok), "la fassung entière porte son numéro").toMatch(/^DOK-\d{4}-LO-\d{4}$/);
    const fuerTl = dokumentationRepository.fuerEmpfaenger(r, "teamleiter");
    // La fassung sans montants est TOUJOURS construite pour le Lohnbuch
    // (décision ③) : si elle manque, c'est un défaut, pas une dispense.
    expect(fuerTl, "③ : le Teamleiter doit recevoir la fassung sans montants").not.toBe(r.dok);
    expect(nummerAuf(fuerTl), "avant l'envoi, la variante n'est pas encore numérotée").toBeNull();
    expect(fuerTl.dateiname, "deux fassungen, deux noms de fichier").not.toBe(r.dok.dateiname);
    expect(fuerTl.dateiname).toContain("ohne-Betraege");

    // L'envoi : l'écran tend le PDF de la variante NON numérotée…
    const { pdfDatenUrl } = await import("../../../lib/export/pdf.js");
    const gezeichnet = await pdfDatenUrl(fuerTl);
    const res = await dokumentationRepository.senden({
      abteilungId: "lohn", spanne: r.spanne, an: "teamleiter", datei: gezeichnet, dok: fuerTl,
      variante: "ohneBetraege", akteur: "Bea Lohn", drole: "lohn" });
    expect(res.archiv, "la fassung envoyée est archivée").toBeTruthy();
    expect(res.archiv.nummer).toMatch(/^DOK-\d{4}-LO-\d{4}$/);
    // …et ce que le Teamleiter ouvre porte bien ce numéro-là.
    const abgelegt = await sGet("file:" + res.dateiId, null);
    expect(abgelegt && abgelegt.data, "la pièce est au magasin").toBeTruthy();
    expect(abgelegt.data).not.toBe(gezeichnet.data);
    const { pdfTextFuerTest } = await import("../../../lib/export/pdf.js").catch(() => ({}));
    void pdfTextFuerTest;
    // La preuve qui ne dépend d'aucun lecteur de PDF : la porte a redessiné
    // depuis la pièce numérotée, donc les octets ont changé et l'archive et
    // l'envoi portent le MÊME fichier.
    const eintragDatei = await sGet("file:" + res.archiv.dateiId, null);
    expect(eintragDatei && eintragDatei.data, "l'archive garde elle aussi une pièce").toBeTruthy();
    expect(eintragDatei.data).toBe(abgelegt.data);
  }, 180000);

  it("le fichier est DÉPOSÉ, la cloche le porte, et le bon profil la reçoit", async () => {
    const r = await dokumentationRepository.senden({
      abteilungId: "material", spanne: SPANNE, an: "chefin", datei: DATEI,
      akteur: "Silke Braun", drole: "material" });

    // ① la pièce existe vraiment au magasin (sinon la cloche annonce un vide)
    const abgelegt = await sGet("file:" + r.dateiId, null);
    expect(abgelegt, "la pièce n'est pas au magasin").toBeTruthy();
    expect(abgelegt.data).toBe(DATEI.data);
    // …et sa ligne d'index, la seule porte des binaires à la restauration
    expect(await sGet("state:fileindex", [])).toContain(r.dateiId);

    // ② la cloche arrive dans la BOÎTE du destinataire — pas seulement dans un
    //    magasin : c'est `list(who)` que la cloche de l'écran interroge.
    const beiChefin = (await notificationsRepository.list({ art: "dispo", drole: "chefin" }))
      .filter((x) => x.typ === "dokumentation");
    expect(beiChefin.length, "la Geschäftsführung ne voit rien arriver").toBe(1);
    const n = beiChefin[0];
    expect(n.an).toBe("dispo:chefin");
    expect(n.dateien, "la pièce ne voyage pas avec l'avis").toEqual([r.dateiId]);
    expect(n.titel).toContain("Materialwirtschaft");
    expect(n.text).toContain("Silke Braun");

    // ③ …et chez personne d'autre : une documentation n'est pas une circulaire.
    const beiKraftstoff = (await notificationsRepository.list({ art: "dispo", drole: "kraftstoff" }))
      .filter((x) => x.typ === "dokumentation");
    expect(beiKraftstoff.length, "l'avis part chez un profil qui n'est pas le destinataire").toBe(0);
  });

  it("les TROIS destinataires du Wortlaut, et personne d'autre", async () => {
    for (const [id, adresse] of [["chefin", "dispo:chefin"], ["teamleiter", "dispo:teamleiter"],
      ["master", "dispo:master"]]) {
      const r = await dokumentationRepository.senden({
        abteilungId: "material", spanne: SPANNE, an: id, datei: DATEI,
        akteur: "Silke Braun", drole: "material" });
      expect(r.an.an, id).toBe(adresse);
    }
    await expect(dokumentationRepository.senden({
      abteilungId: "material", spanne: SPANNE, an: "lohn", datei: DATEI,
      akteur: "Silke", drole: "material" })).rejects.toThrow(/Empfänger/);
  });

  it("le journal garde l'acte, et la PIÈCE avec lui", async () => {
    const r = await dokumentationRepository.senden({
      abteilungId: "material", spanne: SPANNE, an: "teamleiter", datei: DATEI,
      akteur: "Silke Braun", drole: "material" });
    const e = (await verlaufListe("dokumentation")).find((x) => x.aktion === "dokumentation_gesendet");
    expect(e).toBeTruthy();
    expect(e.akteur).toBe("Silke Braun");
    expect(e.dateien).toEqual([r.dateiId]);
    expect(e.details.an).toBe("Teamleiter");
    expect(e.details.empfaenger).toBe("dispo:teamleiter");
    expect(e.details.zeitraum).toBe("11.09.2026");
  });

  it("sans document, rien ne part — et rien n'est déposé", async () => {
    await expect(dokumentationRepository.senden({
      abteilungId: "material", spanne: SPANNE, an: "chefin", datei: null,
      akteur: "Silke", drole: "material" })).rejects.toThrow(/Kein Dokument/);
    expect(await sGet(KV_NOTIF_V2_KEY, [])).toEqual([]);
  });
});

// ------------------------------------------------------------
//  ⑥ LE REFUS
// ------------------------------------------------------------
describe("⑥ Un refus n'écrit RIEN", () => {
  it("documenter l'Abteilung d'un autre est refusé, avec son motif", async () => {
    await expect(dokumentationRepository.zusammenstellen({
      abteilungId: "lohn", art: "tag", datum: T, drole: "kraftstoff", akteur: "Rita" }))
      .rejects.toThrow(/eigene Abteilung|Kraftstoff/);
    await expect(dokumentationRepository.erstellen({
      abteilungId: "lohn", art: "tag", datum: T, drole: "kraftstoff", akteur: "Rita" }))
      .rejects.toThrow();
    expect(await verlaufListe("dokumentation")).toEqual([]);
  });

  it("envoyer sans le droit ne dépose aucun fichier et n'envoie aucune cloche", async () => {
    await expect(dokumentationRepository.senden({
      abteilungId: "lohn", spanne: SPANNE, an: "chefin",
      datei: { name: "x.pdf", type: "application/pdf", data: "data:application/pdf;base64,JVBERi0=" },
      akteur: "Rita", drole: "kraftstoff" })).rejects.toThrow();
    expect(await sGet(KV_NOTIF_V2_KEY, [])).toEqual([]);
    expect(await sGet("state:fileindex", [])).toEqual([]);
  });

  it("la Geschäftsführung, elle, documente l'Abteilung de tout le monde", async () => {
    const r = await dokumentationRepository.zusammenstellen({
      abteilungId: "kraftstoff", art: "tag", datum: T, drole: "chefin", akteur: "Sabine Josan" });
    expect(r.abteilung.label).toBe("Kraftstoff");
  });
});

// ------------------------------------------------------------
//  LES POSTFÄCHER
// ------------------------------------------------------------
describe("Postfach — l'archive, et ce qui manque y est NOMMÉ", () => {
  it("les pièces présentes entrent ; la pièce perdue reste au verzeichnis", async () => {
    const r = await dokumentationRepository.postfachArchiv({
      art: "baustelle", titel: "Kaiserslautern Hbf", akteur: "Nina Kessler", drole: "einsatzleiter",
      stuecke: [
        { dateiId: "f-foto", art: "Baustellen-Foto", datum: T, wer: "Nina", notiz: "Absperrung" },
        { dateiId: "f-weg", datei: "Verloren.pdf", art: "Leistungsnachweis", datum: T, wer: "Sakra" },
      ] });
    expect(r.fehlend, "la pièce absente n'a pas été signalée").toBe(1);
    expect(r.name).toMatch(/^Josan_Postfach_Baustelle_Kaiserslautern-Hbf_\d{4}-\d{2}-\d{2}\.zip$/);
    const { unzipSync } = await import("fflate");
    const inhalt = unzipSync(r.daten);
    // La pièce vivante est là ; la perdue n'est PAS un fichier vide.
    expect(Object.keys(inhalt).some((n) => n.includes("Uebergabe.jpg"))).toBe(true);
    expect(Object.keys(inhalt).some((n) => n.includes("Verloren"))).toBe(false);
    // …mais elle reste au verzeichnis, avec la raison.
    const tab = r.verzeichnis.bloecke.find((b) => b.typ === "tabelle");
    expect(tab.zeilen.length).toBe(2);
    expect(tab.zeilen[1].join(" ")).toContain("nicht mehr im Speicher");
  });

  it("le téléchargement d'un Postfach laisse sa ligne au Verlauf", async () => {
    await dokumentationRepository.postfachArchiv({
      art: "fahrzeug", titel: "KL-JB 123", akteur: "Ralf Fuhr", drole: "fuhrpark",
      stuecke: [{ dateiId: "f-foto", art: "TÜV", datum: T, wer: "Ralf" }] });
    const e = (await verlaufListe("dokumentation")).find((x) => x.aktion === "postfach_heruntergeladen");
    expect(e).toBeTruthy();
    expect(e.details.art).toBe("fahrzeug");
    expect(e.details.titel).toBe("KL-JB 123");
    expect(e.details.stuecke).toBe(1);
    expect(e.details.fehlend).toBe(0);
  });

  it("un Postfach VIDE rend une archive valable, pas une erreur", async () => {
    const r = await dokumentationRepository.postfachArchiv({ art: "baustelle", titel: "Leer", stuecke: [] });
    expect(r.daten.length).toBeGreaterThan(0);
    expect(r.fehlend).toBe(0);
  });
});

// ------------------------------------------------------------
//  ⑦ LA REPRISE DU 11.09.2026 — DE BOUT EN BOUT, SUR LE VRAI MONDE.
//
//  Deux trous que le banc d'avant ne voyait pas, parce qu'il ne semait pas la
//  donnée qui les révèle :
//   · le JOURNAL de l'Einsatzleitung citait le remplacé (`schicht_zugewiesen`
//     porte `vorher: gemeldet`) alors que le tableau des faits l'écartait ;
//   · le document ne disait jamais qu'une partie de son journal venait des
//     ARCHIVES — une pièce annuelle ne se distingue alors pas d'une période
//     calme.
// ------------------------------------------------------------
describe("⑦ Reprise — la règle de l'Einsatzleitung tient aussi dans le Verlauf", () => {
  it("le gemeldet remplacé, écrit au journal, ne sort PAS dans la pièce", async () => {
    // Exactement ce que legacy/App.jsx écrit quand on réassigne une Schicht.
    await sSet(EVENTLOG_KEY, [
      ...(await sGet(EVENTLOG_KEY, [])),
      { id: "vz", ts: iso(9, 30), domaene: "plan", aktion: "schicht_zugewiesen",
        akteur: "Nina Kessler", rolle: "Einsatzleitung", ref: "07.09-13.09.26",
        vorher: "Dorian Hellmann", nachher: "Marek Nowak",
        details: { ersetzt: "Dorian Hellmann", tag: 4 } },
    ]);
    const r = await dokumentationRepository.zusammenstellen({
      abteilungId: "einsatzleitung", art: "tag", datum: T,
      drole: "einsatzleiter", akteur: "Nina Kessler" });
    const texte = JSON.stringify(r.dok);
    expect(r.maskieren, "le remplacé doit être nommé comme écarté").toContain("Dorian Hellmann");
    expect(texte, "le gemeldet revenait par la colonne Vorher du journal")
      .not.toContain("Dorian Hellmann");
    expect(texte, "celui qui compte reste là").toContain("Marek Nowak");
    expect(texte, "et l'acteur du geste aussi").toContain("Nina Kessler");
    // 12.09.2026, ordre de le propriétaire : « ça ne doit pas sortir sur le document PDF
    // ou sur un commentaire que tu as pris le nom dans la colonne "abgerechnet
    // als" ». La pièce nomme les hommes ; elle n'explique pas d'où vient le nom.
    expect(texte, "la pièce ne cite pas la règle").not.toContain("Anordnung vom 11.09.2026");
    expect(texte, "ni la colonne").not.toContain("Abgerechnet als");
  });

  it("la même entrée, chez une AUTRE Abteilung, n'est pas censurée", async () => {
    await sSet(EVENTLOG_KEY, [
      ...(await sGet(EVENTLOG_KEY, [])),
      { id: "vm", ts: iso(9, 40), domaene: "material", aktion: "ausgabe_gebucht",
        akteur: "Silke Braun", nachher: "Dorian Hellmann" },
    ]);
    const r = await dokumentationRepository.zusammenstellen({
      abteilungId: "material", art: "tag", datum: T, drole: "material", akteur: "Silke Braun", mitVerlauf: true });
    expect(r.maskieren).toEqual([]);
    expect(JSON.stringify(r.dok)).toContain("Dorian Hellmann");
  });

  it("une pièce ANNUELLE dit combien de ses entrées viennent des archives", async () => {
    // 12.09.2026, décision ⑨ : le journal est une annexe sur demande ; le
    // compte des archives voyage avec elle, en toutes lettres, et dit « 500 ».
    const r = await dokumentationRepository.zusammenstellen({
      abteilungId: "einsatzleitung", art: "jahr", datum: "2026",
      drole: "einsatzleiter", akteur: "Nina Kessler", mitVerlauf: true });
    expect(r.ausArchiv, "le monde sème une entrée archivée en février").toBe(1);
    const texte = JSON.stringify(r.dok);
    expect(texte, "le compte des archives n'atteint pas la pièce").toContain("1 der Vorgänge stammen aus dem Verlaufs-Archiv");
    expect(texte).toContain("500");
    // …et l'annexe est la DERNIÈRE partie de la pièce (concept §3, partie 8).
    const titel = r.dok.bloecke.filter((b) => b.typ === "abschnitt" && b.ebene === 1).map((b) => b.titel);
    expect(titel[titel.length - 1]).toBe("Anhang: Vorgangsprotokoll");
  });
});
