// ============================================================
//  03.09.2026 · R07 · BATTERIE V10 — A12 (LE TEMPS) et A4 (LES DECLENCHEURS)
//
//  A12 (dossier III) : « La date jugee est celle de la SCHICHT (165) ;
//  l'echeancier ; la Schulung von-bis qui verrouille pendant sa periode. »
//  A4 : « Les echeances SONT des declencheurs dates : la machine a annees
//  les joue (60, 30, 7 jours, frontiere R17 pour ce que la cloche en dit) ;
//  le KPI compte le fait entier (n256). »
//
//  FRONTIERE R8 (la porte du planning) prouvee de CE cote : la porte juge
//  a la date de LA SCHICHT, pas a aujourd'hui — decision declaree en toutes
//  lettres dans einsatzsteuerung/logic.js. Ce banc le mesure sur un vrai
//  dossier ecrit par MES portes.
//  FRONTIERE R17 (la cloche) : ce que la Verwaltung EMET est mesure ici
//  (identifiant deterministe, texte stable) ; ce que la cloche en FAIT se
//  prouve chez R17.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verwaltungRepository } from "../repository.js";
import { maPlanbar, laeuftAbListe, dokumentStatus, warnStufe, tageBis, WARNUNG_STANDARD,
  schulungsSperren, inSchulung, kommendeSchulungen, ALLE } from "../logic.js";
import { darfEingeplantWerden, SPERRE, schulungAm } from "../../einsatzsteuerung/logic.js";
import { meldungUnveraendert } from "../../notifications/repository.js";

const MA = [{ id: "P-A12-ma", name: "P-A12, Max" }];

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("R07 · A12 — la date jugee est celle de la SCHICHT (entree 165)", () => {
  it("① le MEME dossier est planbar le 20.09 et refuse le 20.11 : c'est la date de la Schicht qui juge", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "P-A12-Schein", kategorie: "schein", pflicht: true });
    await verwaltungRepository.dokumentSpeichern({
      mitarbeiterId: "P-A12-ma", typId: t.id, ausgestelltAm: "2026-01-01", ablaufAm: "2026-09-30",
      pruefung: { status: "geprueft", wer: "P-Verwaltung" },
    });
    const u = await verwaltungRepository.uebersicht();
    const k = { maDokumente: u.maDokumente, dokumentTypen: u.dokumentTypen, maFunktionen: u.maFunktionen };

    expect(darfEingeplantWerden(MA[0], { datum: "2026-09-20" }, k).erlaubt, "avant l'echeance : oui").toBe(true);
    const spaet = darfEingeplantWerden(MA[0], { datum: "2026-11-20" }, k);
    expect(spaet.erlaubt, "REVUE E0 : un Schein expire le 30.09 n'est pas sur la voie le 20.11").toBe(false);
    expect(spaet.gruende.find((g) => g.code === SPERRE.DOKUMENT).text).toBe("P-A12-Schein");
    // Et la meme fonction, appelee a la main aux deux dates, dit la meme chose.
    expect(maPlanbar(u.maDokumente, u.dokumentTypen, [], new Date("2026-09-20")).planbar).toBe(true);
    expect(maPlanbar(u.maDokumente, u.dokumentTypen, [], new Date("2026-11-20")).planbar).toBe(false);
  });

  it("② l'echeance se juge au JOUR, pas a l'heure : le dernier jour de validite compte encore", async () => {
    expect(tageBis("2026-09-30", new Date("2026-09-30T23:59:00")), "le jour meme vaut 0").toBe(0);
    expect(dokumentStatus("2026-09-30", WARNUNG_STANDARD, new Date("2026-09-30T23:59:00"))).toBe("laeuft_ab");
    expect(dokumentStatus("2026-09-30", WARNUNG_STANDARD, new Date("2026-10-01T00:01:00"))).toBe("abgelaufen");
    const dok = [{ id: "P-A12-d", mitarbeiterId: "P-A12-ma", typId: "P-A12-t", ablaufAm: "2026-09-30",
      createdAt: "2024-01-01T00:00:00.000Z", deletedAt: null }];
    const typ = [{ id: "P-A12-t", name: "P-A12-T", kategorie: "schein", pflicht: true, warnungTage: [30, 7] }];
    expect(maPlanbar(dok, typ, [], new Date("2026-09-30T23:00:00")).planbar, "le dernier jour, il travaille").toBe(true);
    expect(maPlanbar(dok, typ, [], new Date("2026-10-01T06:00:00")).planbar, "le lendemain, non").toBe(false);
  });

  it("③ Wortlaut 72 — la Schulung von-bis verrouille TOUTE sa periode, et rien avant ni apres", async () => {
    const s = await verwaltungRepository.schulungSpeichern({
      thema: "P-A12-Erste Hilfe", mitarbeiterId: "P-A12-ma", von: "2026-09-10", bis: "2026-09-12", kosten: 120,
    });
    const u = await verwaltungRepository.uebersicht();
    const sperren = schulungsSperren(u.schulungen);
    expect(inSchulung(sperren, "P-A12-ma", "2026-09-09"), "la veille : libre").toBeNull();
    for (const tag of ["2026-09-10", "2026-09-11", "2026-09-12"])
      expect(inSchulung(sperren, "P-A12-ma", tag), `${tag} : verrouille et NOMME`).toBe("P-A12-Erste Hilfe");
    expect(inSchulung(sperren, "P-A12-ma", "2026-09-13"), "le lendemain : libre").toBeNull();
    // K-1516 (repare) : l'ecran et le verrou lisent la MEME fin.
    expect(s.bis).toBe("2026-09-12");
    expect(s.bisDatum).toBe("2026-09-12");
    // Et la porte du planning (R8) lit la meme periode, par sa propre fonction.
    expect(schulungAm({ schulungen: u.schulungen }, MA[0], "2026-09-12"), "R8 lit von/bis").toBeTruthy();
    expect(schulungAm({ schulungen: u.schulungen }, MA[0], "2026-09-13")).toBeNull();
    const porte = darfEingeplantWerden(MA[0], { datum: "2026-09-11" }, { schulungen: u.schulungen });
    expect(porte.erlaubt).toBe(false);
    expect(porte.gruende.find((g) => g.code === SPERRE.SCHULUNG).thema).toBe("P-A12-Erste Hilfe");
  });

  it("④ l'ancienne graphie (datum/bisDatum) ressort avec UNE seule fin — et la periode a l'envers est refusee aux deux portes", async () => {
    const s = await verwaltungRepository.schulungSpeichern({
      thema: "P-A12-Alt", mitarbeiterId: "P-A12-ma", datum: "2026-10-05", bisDatum: "2026-10-07",
    });
    expect([s.von, s.bis, s.datum, s.bisDatum], "K-1516 : quatre champs, une seule verite")
      .toEqual(["2026-10-05", "2026-10-07", "2026-10-05", "2026-10-07"]);
    const sperren = schulungsSperren([s]);
    expect(inSchulung(sperren, "P-A12-ma", "2026-10-07")).toBe("P-A12-Alt");
    // D4 (repare) : la periode a l'envers ne passe plus par l'ancienne graphie.
    await expect(verwaltungRepository.schulungSpeichern({
      thema: "P-A12-Umgedreht", mitarbeiterId: "P-A12-ma", datum: "2026-10-10", bisDatum: "2026-10-05",
    })).rejects.toThrow(/Bis liegt vor Von/);
    await expect(verwaltungRepository.schulungSpeichern({
      thema: "P-A12-Umgedreht2", mitarbeiterId: "P-A12-ma", von: "2026-10-10", bis: "2026-10-05",
    })).rejects.toThrow(/Bis liegt vor Von/);
    const u = await verwaltungRepository.uebersicht();
    expect(u.schulungen, "une seule Schulung ecrite").toHaveLength(1);
  });

  it("⑤ n425 — la Gruppenschulung (« alle ») verrouille chacun, et les formations a venir se listent triees", async () => {
    await verwaltungRepository.schulungSpeichern({ thema: "P-A12-Gruppe", mitarbeiterId: null, von: "2026-11-02", bis: "2026-11-03" });
    await verwaltungRepository.schulungSpeichern({ thema: "P-A12-Eigen", mitarbeiterId: "P-A12-ma", von: "2026-10-01", bis: "2026-10-01" });
    const u = await verwaltungRepository.uebersicht();
    const sperren = schulungsSperren(u.schulungen);
    expect(sperren.get(`${ALLE}|2026-11-02`)).toBe("P-A12-Gruppe");
    expect(inSchulung(sperren, "P-A12-ma", "2026-11-02"), "elle vaut pour chacun").toBe("P-A12-Gruppe");
    expect(inSchulung(sperren, "P-A12-quelqu-un-dautre", "2026-11-03")).toBe("P-A12-Gruppe");
    expect(inSchulung(sperren, "P-A12-ma", "2026-10-01"), "la sienne passe d'abord").toBe("P-A12-Eigen");
    // 05.09.2026 — DÉCISION n°19 DE LE PROPRIÉTAIRE (S23), qui nomme CE BANC : « la
    // Gruppenschulung compte pour toute l'équipe nommée ; le banc r07-a12
    // s'adapte ». Elle verrouillait déjà chacun (clauses ci-dessus) et
    // n'apparaissait pourtant dans la liste « à venir » de personne : un homme
    // ne pouvait pas lire la formation qui va le bloquer. La clause d'ordre ne
    // bouge pas d'un mot — la plus proche d'abord.
    const kommend = kommendeSchulungen(u.schulungen, "P-A12-ma", new Date("2026-09-03"));
    expect(kommend.map((x) => x.thema), "les siennes ET celles de l'équipe, la plus proche d'abord")
      .toEqual(["P-A12-Eigen", "P-A12-Gruppe"]);
    // Et ce qui n'est PAS à lui reste dehors : la Schulung d'un autre homme.
    await verwaltungRepository.schulungSpeichern({ thema: "P-A12-Fremd",
      mitarbeiterId: "P-A12-quelqu-un-dautre", von: "2026-09-20", bis: "2026-09-20" });
    const u2 = await verwaltungRepository.uebersicht();
    expect(kommendeSchulungen(u2.schulungen, "P-A12-ma", new Date("2026-09-03"))
      .map((x) => x.thema)).toEqual(["P-A12-Eigen", "P-A12-Gruppe"]);
  });
});

describe("R07 · A4 — les echeances sont des declencheurs dates", () => {
  it("① la fenetre d'alerte est celle du TYPE : 60 jours pour qui l'a reglee, 30 par defaut", async () => {
    const t60 = await verwaltungRepository.dokumentTypSpeichern({
      name: "P-A4-Weit", kategorie: "pruefung", pflicht: true, warnungTage: [60, 30, 7] });
    const t30 = await verwaltungRepository.dokumentTypSpeichern({ name: "P-A4-Standard", kategorie: "schein", pflicht: true });
    expect(t30.warnungTage, "sans reglage : J-30 / J-7").toEqual([30, 7]);
    await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "P-A12-ma", typId: t60.id, ablaufAm: "2026-11-01",
      pruefung: { status: "geprueft", wer: "P-Verwaltung" } });
    await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "P-A12-ma", typId: t30.id, ablaufAm: "2026-11-01",
      pruefung: { status: "geprueft", wer: "P-Verwaltung" } });
    const u = await verwaltungRepository.uebersicht();
    // Le 03.09 : 59 jours avant le 01.11. Le type a 60 alarme, celui a 30 se tait.
    const liste = laeuftAbListe(u.maDokumente, u.dokumentTypen, MA, new Date("2026-09-03"));
    expect(liste.map((d) => d.typName), "le declencheur est date, et il est REGLABLE par type").toEqual(["P-A4-Weit"]);
    // Trente jours plus tard, les deux alarment.
    expect(laeuftAbListe(u.maDokumente, u.dokumentTypen, MA, new Date("2026-10-20")).map((d) => d.typName).sort())
      .toEqual(["P-A4-Standard", "P-A4-Weit"]);
  });

  it("② PREUVE (03.09) — [60,30,7] fait TROIS paliers : le statut reste un, la STUFE en distingue trois", () => {
    const w = [60, 30, 7];
    // Le STATUT ne change pas — c'est lui que lisent la porte du planning et
    // les chips : le deplacer aurait deplace la frontiere R8.
    expect(dokumentStatus("2026-11-01", w, new Date("2026-09-03"))).toBe("laeuft_ab");   // 59 j
    expect(dokumentStatus("2026-11-01", w, new Date("2026-10-20"))).toBe("laeuft_ab");   // 12 j
    expect(dokumentStatus("2026-11-01", w, new Date("2026-08-20"))).toBe("gueltig");     // 73 j
    expect(dokumentStatus("2026-11-01", w, new Date("2026-09-03")))
      .toBe(dokumentStatus("2026-11-01", w, new Date("2026-10-20")));
    // CE QUI MANQUAIT, ET QUI EXISTE : le PALIER franchi. `warnungTage` etait
    // replie sur son MAXIMUM et une seule alerte partait, a J-60 ; a J-59 comme
    // a J-8 c'etait le meme fait, la cloche ne re-sonnait ni a J-30 ni a J-7,
    // alors que le reglage promet trois rappels. `warnStufe` rend le seuil le
    // plus SERRE deja franchi — trois etats distincts sur la meme echeance.
    expect(warnStufe("2026-11-01", w, new Date("2026-08-20")), "73 j : rien de franchi").toBeNull();
    expect(warnStufe("2026-11-01", w, new Date("2026-09-03")), "59 j : palier 60").toBe(60);
    expect(warnStufe("2026-11-01", w, new Date("2026-10-20")), "12 j : palier 30").toBe(30);
    expect(warnStufe("2026-11-01", w, new Date("2026-10-27")), "5 j : palier 7").toBe(7);
    expect(warnStufe("2026-11-01", w, new Date("2026-11-01")), "le dernier jour compte encore").toBe(7);
    expect(warnStufe("2026-11-01", w, new Date("2026-11-02")), "et le lendemain a son propre etat").toBe("abgelaufen");
    // Les trois paliers sont DIFFERENTS : c'est ce qui fait trois cloches.
    expect(new Set([warnStufe("2026-11-01", w, new Date("2026-09-03")),
      warnStufe("2026-11-01", w, new Date("2026-10-20")),
      warnStufe("2026-11-01", w, new Date("2026-10-27"))]).size).toBe(3);
    // Le defaut par defaut ([30, 7]) garde exactement ses deux paliers.
    expect(warnStufe("2026-11-01", undefined, new Date("2026-10-20"))).toBe(30);
    expect(warnStufe("2026-11-01", undefined, new Date("2026-10-27"))).toBe(7);
    // Sans echeance, il n'y a pas de palier — un `unbefristet` n'alarme jamais.
    expect(warnStufe(null, w, new Date("2026-10-27"))).toBeNull();
  });

  it("③ n256 — le KPI compte le FAIT ENTIER : une personne et un type font UNE ligne, quel que soit le nombre d'exemplaires", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "P-A4-Viele", kategorie: "schein", pflicht: true });
    for (const d of ["2026-09-05", "2026-09-08", "2026-09-12"])
      await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "P-A12-ma", typId: t.id, ablaufAm: d,
        pruefung: { status: "geprueft", wer: "P-Verwaltung" } });
    const u = await verwaltungRepository.uebersicht();
    const liste = laeuftAbListe(u.maDokumente, u.dokumentTypen, MA, new Date("2026-09-03"));
    expect(liste, "trois exemplaires, un seul fait").toHaveLength(1);
    expect(liste[0].ablaufAm, "et c'est celui qui couvre le plus loin qui parle").toBe("2026-09-12");
  });

  it("④ FRONTIERE R17 — l'alerte que la Verwaltung emet porte un identifiant DETERMINISTE et un texte STABLE (elle peut vieillir)", () => {
    // 03.09.2026 — L'EMISSION A CHANGE DE MAISON. Elle vivait dans un
    // `useEffect` de `VerwaltungBereich.jsx` : elle ne partait donc que si
    // quelqu'un ouvrait l'onglet « Dokumente & Scheine ». Elle est descendue au
    // magasin (`dokumentAblaufMelden`), appelee au chargement de la Verwaltung.
    // L'exigence de R17 ne change pas : l'identifiant depend du document, de
    // son echeance et — depuis ce tick — de son PALIER ; jamais de l'horloge.
    const src = readFileSync(new URL("../repository.js", import.meta.url), "utf8");
    const bloc = src.slice(src.indexOf('typ: "dokument_ablauf"'), src.indexOf('ziel: { view: "dokumente" }'));
    expect(src, "l'identifiant depend du document, de son echeance et de son palier")
      .toContain("const id = `dok-ablauf:${d.id}:${d.ablaufAm || \"\"}:${stufe}`;");
    expect(bloc, "R07/A4 (03.09) : le compte a rebours rajeunissait l'alerte a chaque jour")
      .not.toContain("${d.tage}");
    // Pourquoi cela compte : `meldungUnveraendert` compare les messages, et un
    // texte qui change remet `created_at` a neuf — la cloche ne vieillit plus.
    const alt = { id: "dok-ablauf:x:2026-11-01", titel: "T", text: "A", created_at: "2026-09-01T00:00:00.000Z" };
    expect(meldungUnveraendert(alt, { ...alt, created_at: "2026-09-03T00:00:00.000Z" }),
      "meme texte : l'entree d'origine est gardee, avec sa date").toBe(true);
    expect(meldungUnveraendert(alt, { ...alt, text: "A (17 Tage)", created_at: "2026-09-03T00:00:00.000Z" }),
      "texte different : reemission, et l'age repart a zero").toBe(false);
  });
});
