// S2-HANDELN (23.12.2026) — les ordres dits en français, anglais, turc, polonais, roumain. Noms inventés.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = { "josan:zwilling_eins_1223": "an", "smart.staffelstab_lage": "ein", "smart.dauerauftrag_server": "ein" };
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
beforeEach(() => schalterLeserSetzen(() => KARTE));
const { satzAufDeutsch, falten } = await import("../../lib/assistent/handelnSprachen.js");
const { bueroBefehl, bueroLesen } = await import("../../modules/assistent/handelnBuero.js");
const { wacheBefehl } = await import("../../modules/assistent/handelnKonto.js");
const { satzLesen } = await import("../../modules/planenSmart/planung/saetze.js");

const O = { namen: ["Anna Arndt", "Cem Cakir", "Max Muster"], orte: ["Hanau Nord", "Kita West"] };
const SAETZE = [
  ["fr", "Demande les heures réelles manquantes à Anna Arndt, semaine 51", "Fordere die fehlenden Ist-Zeiten an Anna Arndt KW 51"],
  ["en", "Request the missing actual hours from Cem Cakir for week 51", "Fordere die fehlenden Ist-Zeiten an Cem Cakir KW 51"],
  ["tr", "Anna Arndt'tan 51. hafta eksik çalışma saatlerini iste", "Fordere die fehlenden Ist-Zeiten an Anna Arndt KW 51"],
  ["pl", "Poproś o brakujące godziny pracy od Anny Arndt, tydzień 51", "Fordere die fehlenden Ist-Zeiten an Anna Arndt KW 51"],
  ["ro", "Cere orele lucrate lipsă de la Cem Cakir, săptămâna 51", "Fordere die fehlenden Ist-Zeiten an Cem Cakir KW 51"],
  ["fr", "Relance les reçus de carburant manquants", "Fordere die fehlenden Tankbelege an"],
  ["en", "Chase the missing fuel receipts", "Fordere die fehlenden Tankbelege an"],
  ["tr", "Eksik yakıt fişlerini iste", "Fordere die fehlenden Tankbelege an"],
  ["pl", "Ponaglij brakujące paragony za paliwo", "Fordere die fehlenden Tankbelege an"],
  ["ro", "Cere bonurile de combustibil lipsă", "Fordere die fehlenden Tankbelege an"],
  ["fr", "Réclame les LN manquants de Hanau Nord", "Mahne die fehlenden Leistungsnachweise an Hanau Nord"],
  ["en", "Request the missing proofs of work for Kita West", "Mahne die fehlenden Leistungsnachweise an Kita West"],
  ["tr", "Eksik hizmet belgelerini iste", "Mahne die fehlenden Leistungsnachweise an"],
  ["pl", "Zażądaj brakujących potwierdzeń wykonania usług", "Mahne die fehlenden Leistungsnachweise an"],
  ["ro", "Cere dovezile de prestație lipsă", "Mahne die fehlenden Leistungsnachweise an"],
  ["fr", "Donne à l'administration une tâche : vérifier le contrat, pour vendredi", "Weise der Verwaltung eine Aufgabe zu: vérifier le contrat, bis Freitag"],
  ["en", "Assign a task to payroll: check the contract, by Friday", "Weise der Lohnbuchhaltung eine Aufgabe zu: check the contract, bis Freitag"],
  ["tr", "Yönetime görev ver: sözleşmeyi kontrol et, cumaya kadar", "Weise der Verwaltung eine Aufgabe zu: sözleşmeyi kontrol et, bis Freitag"],
  ["pl", "Daj administracji zadanie: sprawdź umowę, do piątku", "Weise der Verwaltung eine Aufgabe zu: sprawdź umowę, bis Freitag"],
  ["ro", "Dă administrației o sarcină: verifică contractul, până vineri", "Weise der Verwaltung eine Aufgabe zu: verifică contractul, bis Freitag"],
  ["fr", "Reporte la tâche Vertrag prüfen à vendredi", "Verschieb die Aufgabe Vertrag prüfen auf Freitag"],
  ["en", "Move the task \"Vertrag prüfen\" to Friday", "Verschieb die Aufgabe Vertrag prüfen auf Freitag"],
  ["tr", "Vertrag prüfen görevini cumaya ertele", "Verschieb die Aufgabe Vertrag prüfen auf Freitag"],
  ["pl", "Przesuń zadanie Vertrag prüfen na piątek", "Verschieb die Aufgabe Vertrag prüfen auf Freitag"],
  ["ro", "Amână sarcina Vertrag prüfen pe vineri", "Verschieb die Aufgabe Vertrag prüfen auf Freitag"],
  ["fr", "Demande à la paie : toutes les heures de la semaine 51 sont là ?", "Frag die Lohnbuchhaltung: toutes les heures de la semaine 51 sont là ?"],
  ["en", "Ask payroll: are all hours there?", "Frag die Lohnbuchhaltung: are all hours there?"],
  ["tr", "Bordroya sor: tüm saatler var mı?", "Frag die Lohnbuchhaltung: tüm saatler var mı?"],
  ["pl", "Zapytaj dział płac: czy są wszystkie godziny?", "Frag die Lohnbuchhaltung: czy są wszystkie godziny?"],
  ["ro", "Întreabă salarizarea: sunt toate orele?", "Frag die Lohnbuchhaltung: sunt toate orele?"],
  ["fr", "Attribue le véhicule B-AB 123 à Max Muster du lundi au vendredi", "Weise Max Muster das Fahrzeug B-AB 123 zu, von Montag bis Freitag"],
  ["en", "Assign the vehicle B-AB 123 to Max Muster from Monday to Friday", "Weise Max Muster das Fahrzeug B-AB 123 zu, von Montag bis Freitag"],
  ["tr", "B-AB 123 aracını Max Muster'e pazartesiden cumaya kadar ver", "Weise Max Muster das Fahrzeug B-AB 123 zu, von Montag bis Freitag"],
  ["pl", "Przydziel pojazd B-AB 123 Maxowi Musterowi od poniedziałku do piątku", "Weise Max Muster das Fahrzeug B-AB 123 zu, von Montag bis Freitag"],
  ["ro", "Atribuie vehiculul B-AB 123 lui Max Muster de luni până vineri", "Weise Max Muster das Fahrzeug B-AB 123 zu, von Montag bis Freitag"],
  ["fr", "Réclame les retours de matériel en retard", "Mahne die Rückgabe an"],
  ["en", "Remind Max Muster about the overdue returns", "Mahne die Rückgabe an Max Muster"],
  ["tr", "Geciken iadeleri iste", "Mahne die Rückgabe an"],
  ["pl", "Przypomnij o zaległych zwrotach", "Mahne die Rückgabe an"],
  ["ro", "Solicită returnările restante", "Mahne die Rückgabe an"],
  ["fr", "Informe l'équipage de Max Muster lundi : rendez-vous à 5 h", "Informiere die Besatzung von Max Muster am Montag: rendez-vous à 5 h"],
  ["en", "Tell the crew of Max Muster on Monday: meeting at 5", "Informiere die Besatzung von Max Muster am Montag: meeting at 5"],
  ["tr", "Max Muster'in ekibine pazartesi haber ver: saat 5'te buluşma", "Informiere die Besatzung von Max Muster am Montag: saat 5'te buluşma"],
  ["pl", "Poinformuj załogę Max Muster w poniedziałek: zbiórka o 5", "Informiere die Besatzung von Max Muster am Montag: zbiórka o 5"],
  ["ro", "Informează echipajul lui Max Muster luni: întâlnire la 5", "Informiere die Besatzung von Max Muster am Montag: întâlnire la 5"],
  ["fr", "Copie la semaine 51 dans la semaine 52", "Kopiere die KW 51 nach KW 52"],
  ["en", "Copy the week to the next one", "Kopiere die Woche auf die nächste"],
  ["tr", "51. haftayı kopyala", "Kopiere die KW 51"],
  ["pl", "Skopiuj tydzień 51 na tydzień 52", "Kopiere die KW 51 nach KW 52"],
  ["ro", "Copiază săptămâna 51", "Kopiere die KW 51"],
  ["fr", "Remplis les postes libres de Hanau Nord vendredi", "Fülle die offenen Posten Hanau Nord am Freitag"],
  ["en", "Fill the open positions on Friday", "Fülle die offenen Posten am Freitag"],
  ["tr", "Cuma günü boş pozisyonları doldur", "Fülle die offenen Posten am Freitag"],
  ["pl", "Obsadź wolne stanowiska w piątek", "Fülle die offenen Posten am Freitag"],
  ["ro", "Ocupă posturile libere vineri", "Fülle die offenen Posten am Freitag"],
  ["fr", "Trouve un remplaçant pour Max Muster vendredi", "Such einen Ersatz für Max Muster am Freitag"],
  ["en", "Find a replacement for Max Muster on Friday", "Such einen Ersatz für Max Muster am Freitag"],
  ["tr", "Cuma günü Max Muster yerine birini bul", "Such einen Ersatz für Max Muster am Freitag"],
  ["pl", "Znajdź zastępstwo za Maxa Mustera w piątek", "Such einen Ersatz für Max Muster am Freitag"],
  ["ro", "Găsește un înlocuitor pentru Max Muster vineri", "Such einen Ersatz für Max Muster am Freitag"],
  ["fr", "Rappelle-moi demain à 8 h de vérifier le TÜV", "Erinnere mich um 8:00 Uhr morgen: vérifier le TÜV"],
  ["en", "Remind me tomorrow at 3 pm to check the TÜV", "Erinnere mich um 15:00 Uhr morgen: check the TÜV"],
  ["tr", "Yarın saat 8'de TÜV'ü bana hatırlat", "Erinnere mich um 8:00 Uhr morgen: TÜV'ü"],
  ["pl", "Przypomnij mi jutro o 8 o przeglądzie", "Erinnere mich um 8:00 Uhr morgen: przeglądzie"],
  ["ro", "Amintește-mi mâine la ora 8 de ITP", "Erinnere mich um 8:00 Uhr morgen: ITP"],
  ["fr", "Rappelle-moi dans 2 heures d'appeler Max", "Erinnere mich in 2 Stunden: appeler Max"],
  ["en", "Remind me in 2 hours to call Max", "Erinnere mich in 2 Stunden: call Max"],
  ["fr", "Dis-moi quand le LN Hanau Nord est arrivé", "Sag mir, wenn der LN Hanau Nord da ist"],
  ["en", "Tell me when the LN Hanau Nord has arrived", "Sag mir, wenn der LN Hanau Nord da ist"],
  ["tr", "Hanau Nord LN gelince bana haber ver", "Sag mir, wenn der LN Hanau Nord da ist"],
  ["pl", "Powiedz mi, gdy LN Hanau Nord dotrze", "Sag mir, wenn der LN Hanau Nord da ist"],
  ["ro", "Spune-mi când sosește LN Hanau Nord", "Sag mir, wenn der LN Hanau Nord da ist"],
  ["fr", "Préviens-moi quand Anna Arndt a confirmé", "Sag mir, wenn Anna Arndt bestätigt hat"],
  ["en", "Let me know when Anna Arndt has confirmed", "Sag mir, wenn Anna Arndt bestätigt hat"],
  ["tr", "Anna Arndt onaylayınca haber ver", "Sag mir, wenn Anna Arndt bestätigt hat"],
  ["pl", "Daj znać, gdy Anna Arndt potwierdzi", "Sag mir, wenn Anna Arndt bestätigt hat"],
  ["ro", "Anunță-mă când Anna Arndt confirmă", "Sag mir, wenn Anna Arndt bestätigt hat"],
  ["fr", "Préviens-moi quand le contrôle technique de B-AB 123 expire, 30 jours avant", "Sag mir, wenn der TÜV von B-AB 123 abläuft, 30 Tage vorher"],
  ["en", "Tell me when the inspection of B-AB 123 expires, 30 days before", "Sag mir, wenn der TÜV von B-AB 123 abläuft, 30 Tage vorher"],
  ["tr", "B-AB 123 muayenesi 30 gün önceden dolunca haber ver", "Sag mir, wenn der TÜV von B-AB 123 abläuft, 30 Tage vorher"],
  ["pl", "Powiedz mi, gdy przegląd B-AB 123 wygasa, 30 dni wcześniej", "Sag mir, wenn der TÜV von B-AB 123 abläuft, 30 Tage vorher"],
  ["ro", "Spune-mi când expiră ITP B-AB 123, cu 30 de zile înainte", "Sag mir, wenn der TÜV von B-AB 123 abläuft, 30 Tage vorher"],
  ["en", "Tell me when the certificate of Max Muster expires", "Sag mir, wenn der Nachweis von Max Muster abläuft"],
  ["fr", "Préviens-moi quand le certificat de Max Muster expire", "Sag mir, wenn der Nachweis von Max Muster abläuft"],
  ["en", "Tell me when gloves are below the minimum", "Sag mir, wenn gloves unter dem Mindestbestand ist"],
  ["fr", "Dis-moi quand les gants sont sous le minimum", "Sag mir, wenn gants unter dem Mindestbestand ist"],
  ["tr", "Eldiven minimum altına düşünce haber ver", "Sag mir, wenn Eldiven unter dem Mindestbestand ist"],
  ["pl", "Powiedz mi, gdy rękawice będą poniżej minimum", "Sag mir, wenn rękawice unter dem Mindestbestand ist"],
  ["ro", "Spune-mi când mănușile scad sub minim", "Sag mir, wenn mănușile unter dem Mindestbestand ist"],
  ["fr", "Refuse la tâche Vertrag prüfen : le document manque", "Lehn die Aufgabe Vertrag prüfen ab: le document manque"],
  ["en", "Decline the task Vertrag prüfen because the document is missing", "Lehn die Aufgabe Vertrag prüfen ab: the document is missing"],
  ["tr", "Vertrag prüfen görevini reddet: belge eksik", "Lehn die Aufgabe Vertrag prüfen ab: belge eksik"],
  ["pl", "Odrzuć zadanie Vertrag prüfen: brakuje dokumentu", "Lehn die Aufgabe Vertrag prüfen ab: brakuje dokumentu"],
  ["ro", "Refuză sarcina Vertrag prüfen: lipsește documentul", "Lehn die Aufgabe Vertrag prüfen ab: lipsește documentul"],
  ["fr", "Enregistre un écart à Hanau Nord : barrière manquante", "Erfass eine Abweichung zu Hanau Nord: barrière manquante"],
  ["en", "Record a deviation at Hanau Nord: barrier missing", "Erfass eine Abweichung zu Hanau Nord: barrier missing"],
  ["tr", "Hanau Nord için bir sapma kaydet: bariyer eksik", "Erfass eine Abweichung zu Hanau Nord: bariyer eksik"],
  ["pl", "Zgłoś niezgodność na Hanau Nord: brak barierki", "Erfass eine Abweichung zu Hanau Nord: brak barierki"],
  ["ro", "Înregistrează o abatere la Hanau Nord: lipsește bariera", "Erfass eine Abweichung zu Hanau Nord: lipsește bariera"],
  ["fr", "Enregistre un arrêt maladie pour Max Muster du lundi au vendredi", "Trag eine Krankmeldung für Max Muster ein, von Montag bis Freitag"],
  ["en", "Enter sick leave for Max Muster from Monday to Friday", "Trag eine Krankmeldung für Max Muster ein, von Montag bis Freitag"],
  ["tr", "Max Muster için pazartesiden cumaya kadar hastalık raporu gir", "Trag eine Krankmeldung für Max Muster ein, von Montag bis Freitag"],
  ["pl", "Wpisz zwolnienie lekarskie dla Max Muster od poniedziałku do piątku", "Trag eine Krankmeldung für Max Muster ein, von Montag bis Freitag"],
  ["ro", "Înregistrează concediu medical pentru Max Muster de luni până vineri", "Trag eine Krankmeldung für Max Muster ein, von Montag bis Freitag"],
  ["fr", "Ajoute un rendez-vous au garage pour B-AB 123 le 12.01.2027 à 8 h : révision", "Lege einen Werkstatt-Termin für B-AB 123 um 8:00 Uhr am 12.01.2027 an: révision"],
  ["en", "Book a workshop appointment for B-AB 123 on 12.01.2027 at 8:00: inspection", "Lege einen Werkstatt-Termin für B-AB 123 um 8:00 Uhr am 12.01.2027 an: inspection"],
  ["tr", "B-AB 123 için 12.01.2027 saat 8 servis randevusu ekle: bakım", "Lege einen Werkstatt-Termin für B-AB 123 um 8:00 Uhr am 12.01.2027 an: bakım"],
  ["pl", "Umów serwis dla B-AB 123 na 12.01.2027 o 8: przegląd", "Lege einen Werkstatt-Termin für B-AB 123 um 8:00 Uhr am 12.01.2027 an: przegląd"],
  ["ro", "Programează service pentru B-AB 123 pe 12.01.2027 la ora 8: revizie", "Lege einen Werkstatt-Termin für B-AB 123 um 8:00 Uhr am 12.01.2027 an: revizie"],
  ["fr", "Prépare la décision sur une demande de carburant", "Bereite die Entscheidung über eine Tankanfrage vor"],
  ["en", "Prepare the decision on a fuel request", "Bereite die Entscheidung über eine Tankanfrage vor"],
  ["tr", "Yakıt talebini hazırla", "Bereite die Entscheidung über eine Tankanfrage vor"],
  ["pl", "Przygotuj decyzję o wniosku na paliwo", "Bereite die Entscheidung über eine Tankanfrage vor"],
  ["ro", "Pregătește decizia pentru o cerere de combustibil", "Bereite die Entscheidung über eine Tankanfrage vor"],
  ["fr", "Prépare le congé de Max Muster", "Bereite die Genehmigung eines Urlaubs von Max Muster vor"],
  ["en", "Prepare the holiday request of Max Muster", "Bereite die Genehmigung eines Urlaubs von Max Muster vor"],
  ["tr", "Max Muster izin talebini hazırla", "Bereite die Genehmigung eines Urlaubs von Max Muster vor"],
  ["pl", "Przygotuj urlop Max Muster", "Bereite die Genehmigung eines Urlaubs von Max Muster vor"],
  ["ro", "Pregătește concediul lui Max Muster", "Bereite die Genehmigung eines Urlaubs von Max Muster vor"],
  ["fr", "Traite un signalement de matériel non reçu", "Bearbeite eine Meldung über nicht erhaltenes Material"],
  ["en", "Handle a report about material not received", "Bearbeite eine Meldung über nicht erhaltenes Material"],
  ["tr", "Alınmayan malzeme bildirimini işle", "Bearbeite eine Meldung über nicht erhaltenes Material"],
  ["pl", "Rozpatrz zgłoszenie o nieotrzymanym materiale", "Bearbeite eine Meldung über nicht erhaltenes Material"],
  ["ro", "Procesează raportul despre material neprimit", "Bearbeite eine Meldung über nicht erhaltenes Material"],
  ["fr", "Demande les procès-verbaux manquants", "Fordere die fehlenden Protokolle an"],
  ["en", "Request the missing handover reports", "Fordere die fehlenden Protokolle an"],
  ["tr", "Eksik tutanakları iste", "Fordere die fehlenden Protokolle an"],
  ["pl", "Poproś o brakujące protokoły", "Fordere die fehlenden Protokolle an"],
  ["ro", "Cere procesele-verbale lipsă", "Fordere die fehlenden Protokolle an"],
  ["fr", "Demande le document Personalausweis de Max Muster", "Fordere das Dokument Personalausweis von Max Muster an"],
  ["en", "Request the document Personalausweis from Max Muster", "Fordere das Dokument Personalausweis von Max Muster an"],
  ["tr", "Max Muster'ten Personalausweis belgesini iste", "Fordere das Dokument Personalausweis von Max Muster an"],
  ["pl", "Poproś o dokument Personalausweis od Max Muster", "Fordere das Dokument Personalausweis von Max Muster an"],
  ["ro", "Cere documentul Personalausweis de la Max Muster", "Fordere das Dokument Personalausweis von Max Muster an"]
];
const MA = [{ id: "m1", name: "Max Muster" }, { id: "m2", name: "Anna Arndt" }, { id: "m3", name: "Cem Cakir" }]; const tage = (f) => Array.from({ length: 7 }, (_, d) => f(d));
const kasten = (titel, name, maId, tag) => ({ titles: tage((d) => (d === tag ? titel : "")), days: tage((d) => (d === tag ? { uhrzeit: "06:00-14:00", anr: "A-1" } : {})), pers: [{ perDay: tage((d) => (d === tag ? { gemeldet: name, maId, funktion: "SA" } : {})) }] });
const WELT = { wissen: {}, file: {}, data: { stammdaten: { mitarbeiter: MA, kunden: [] }, weeks: [{ tag: "KW51", monday: "2026-12-14", blocks: [kasten("Hanau Nord", "Max Muster", "m1", 1), kasten("Kita West", "Anna Arndt", "m2", 2)] }, { tag: "KW52", monday: "2026-12-21", blocks: [] }] } };
const JETZT = new Date("2026-12-23T09:00:00Z"); const M = { drole: "master", person: { name: "Mia Master" } };
const karte = async (satz) => { const b = bueroBefehl(satz, { welt: WELT, kontext: M, jetzt: JETZT }); return b && b.buero ? bueroLesen(b, { welt: WELT, kontext: M, jetzt: JETZT, lesen: { ist: async () => ({}), ln: async () => ({}), todos: async () => [] } }) : b; };
const an = (b) => (b.entwurf.zeilen.find(([k]) => /^An/.test(k)) || [])[1];

it.each(SAETZE)("%s : %s", (sprache, satz, deutsch) => { expect(satzAufDeutsch(satz, O)).toEqual({ satz: deutsch, sprache, unklar: [] }); });
it("l'allemand et les questions ne passent pas par ici", () => {
  for (const s of ["Fordere die fehlenden Ist-Zeiten an", "Informiere die Besatzung von Max Muster am Montag: Treffpunkt ist um 5", "Wer arbeitet morgen?", "Who works tomorrow?", "Qui travaille demain ?", "Quels LN manquent ?", "Which receipts are missing?", "Hangi LN eksik?", "Jakie LN brakuje?", "Ce LN lipsesc?", ""]) expect(satzAufDeutsch(s, O), s).toBeNull();
});
it("ceux qui n'ont pas confirmé : tous ; une personne nommée n'est pas « tous »", () => {
  for (const s of ["Rappelle à tous ceux qui n'ont pas confirmé", "Remind everyone who has not confirmed", "Onaylamayan herkese hatırlat", "Przypomnij wszystkim, którzy nie potwierdzili", "Amintește tuturor celor care nu au confirmat"]) expect((satzAufDeutsch(s, O) || {}).satz, s).toBe("Erinnere alle, die noch nicht bestätigt haben");
  for (const s of ["Rappelle à Max Muster qu'il n'a pas confirmé", "Remind Bob that he has not confirmed", "Max Muster'e yarın hatırlat"]) expect(satzAufDeutsch(s, O), s).toBeNull();
});
it("« chaque lundi » n'est jamais un ordre d'une seule fois", () => { for (const s of ["Remind me every Monday at 8 to check the LN", "Rappelle-moi chaque lundi à 8 h les LN", "Przypomnij mi w każdy poniedziałek o 8 o LN"]) expect(satzAufDeutsch(s, O), s).toBeNull(); });
it("le pli garde les places", () => { for (const s of ["İstanbul ılık ŞĞ", "łódź Łąka", "Straße", "l’équipage"]) expect(falten(s)).toHaveLength(s.length); });

describe("les vraies cartes", () => {
  it("une personne nommée : elle seule, dans chaque langue", async () => {
    for (const s of ["Demande les heures réelles manquantes à Anna Arndt", "Request the missing actual hours from Anna Arndt", "Anna Arndt'tan eksik çalışma saatlerini iste", "Poproś o brakujące godziny pracy od Anny Arndt", "Cere orele lucrate lipsă de la Anna Arndt"]) { const b = await karte(s); expect(an(b), s).toBe("Anna Arndt"); expect(b.blockiert, s).toBe(false); }
  });
  it("sans nom : toutes les personnes concernées ; un chantier : les siennes", async () => {
    expect(an(await karte("Request the missing actual hours"))).toMatch(/Anna Arndt.*Max Muster|Max Muster.*Anna Arndt/);
    for (const s of ["Fordere die fehlenden Ist-Zeiten von Kita West an", "Demande les heures réelles manquantes de Kita West"]) expect(an(await karte(s)), s).toBe("Anna Arndt");
  });
  it("un nom que l'app ne connaît pas arrête l'ordre, jamais tout le monde", async () => {
    for (const [s, w] of [["Demande les heures réelles à Cema", "Cema"], ["Fordere die fehlenden Ist-Zeiten von Bernd Falsch an", "Bernd"], ["Request the missing actual hours from the new guy Bob", "new"]]) { const b = await karte(s); expect(b.blockiert, s).toBe(true); expect(b.pruefungen.at(-1).text).toContain(`„${w}“`); }
    for (const s of ["Fordere die fehlenden Ist-Zeiten von Max Muster an", "Fordere die fehlenden Ist-Zeiten von allen für KW 51 an", "Fordere die Ist-Zeiten von der Woche an"]) expect((await karte(s)).blockiert, s).toBe(false);
  });
  it("tâche et question au service : le texte de la personne reste le sien", async () => {
    const b = await karte("Donne à la paie une tâche : vérifier le contrat, pour vendredi"); expect(b.entwurf.zeilen).toContainEqual(["Aufgabe", "vérifier le contrat"]); expect(b.entwurf.zeilen).toContainEqual(["Bis", "25.12.2026"]); expect(b.blockiert).toBe(false);
    expect((await karte("Bordroya sor: tüm saatler var mı?")).entwurf.zeilen).toContainEqual(["Frage", "Tüm saatler var mı?"]);
  });
  it("le plan : le Planungsassistent lit la phrase rendue", () => {
    const week = { tag: "KW51", monday: "2026-12-14", blocks: WELT.data.weeks[0].blocks }; const o = { week, stammdaten: WELT.data.stammdaten };
    expect(satzLesen(satzAufDeutsch("Copie la semaine 51 dans la semaine 52", O).satz, o)).toEqual({ art: "woche_kopieren" }); expect(satzLesen(satzAufDeutsch("Copy the week to the next one", O).satz, o)).toEqual({ art: "woche_kopieren" });
    expect(satzLesen(satzAufDeutsch("Obsadź wolne stanowiska w piątek", O).satz, o)).toMatchObject({ art: "fuellen", tage: [4] }); expect(satzLesen(satzAufDeutsch("Cuma günü Max Muster yerine birini bul", O).satz, o)).toMatchObject({ art: "ersatz", tage: [4] });
  });
  it("refus, écart et atelier : la carte lit la phrase rendue", async () => {
    expect((await karte("Record a deviation at Hanau Nord: barrier missing")).entwurf.zeilen).toEqual([["Baustelle", "Hanau Nord"], ["Abweichung", "barrier missing"]]);
    const w = { ...WELT, wissen: { r_fuhrpark: { fahrzeuge: [{ id: "f", kennzeichen: "B-AB 123" }], zuordnungen: [] } } }; const b = bueroBefehl("Umów serwis dla B-AB 123 na 12.01.2027 o 8: przegląd", { welt: w, kontext: M, jetzt: JETZT });
    expect((await bueroLesen(b, { welt: w, kontext: M, jetzt: JETZT })).entwurf.zeilen).toEqual([["Fahrzeug", "B-AB 123"], ["Tag", "12.01.2027"], ["Was", "przegląd, 08:00 Uhr"]]);
  });
  it("les veilles et les rappels", () => {
    const w = (s) => wacheBefehl(s, { baustellen: O.orte, stammdaten: WELT.data.stammdaten, jetzt: JETZT }).auftrag.schritte[0].args;
    expect(w("Rappelle-moi demain à 8 h de vérifier le TÜV")).toMatchObject({ art: "zeit", am: "2026-12-24T07:00:00.000Z", text: "Vérifier le TÜV" }); expect(w("Remind me in 2 hours to call Max")).toMatchObject({ art: "zeit", am: "2026-12-23T11:00:00.000Z", text: "Call Max" });
    expect(w("Spune-mi când sosește LN Hanau Nord")).toMatchObject({ art: "ln", baustelle: "Hanau Nord" }); expect(w("Anna Arndt onaylayınca haber ver")).toMatchObject({ art: "bestaetigung", suche: "Anna Arndt" });
    expect(w("Powiedz mi, gdy przegląd B-AB 123 wygasa, 14 dni wcześniej")).toMatchObject({ art: "tuev", suche: "B-AB 123", tage: 14 }); expect(w("Tell me when gloves are below the minimum")).toMatchObject({ art: "material", suche: "gloves" });
    expect(w("Préviens-moi quand le certificat de Max Muster expire")).toMatchObject({ art: "nachweis", suche: "Max Muster" });
  });
});
