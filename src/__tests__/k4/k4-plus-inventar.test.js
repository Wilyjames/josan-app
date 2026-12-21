// ============================================================
//  29.10.2026 · K4-PLUS (Leitstand K4 ; Koordinator #43 6493588420) —
//  DAS INVENTAR DER « + … »-ANLEGEGESTEN, ALS WÄCHTER.
//
//  Die Bank findet jede « + … » / « ＋ … »-Geste in App.jsx und den Modulen
//  (dieselben Muster wie die Erhebung K4-PLUS) und verlangt, dass sie hier mit
//  ihrem SCHUTZ gegen das doppelte Anlegen steht. Ein neuer Knopf ohne Eintrag
//  fällt also auf ; ein Eintrag, dessen Knopf verschwunden ist, ebenso (das
//  Inventar bleibt wahr). Schutzklassen :
//   SPERRE      — lib/doppelklick.js (K4-PLUS) bzw. modules/verwaltung/neueFiche.js
//                 (K4-BUERO-NAME) : gesperrt, solange geschrieben wird, + 800 ms ;
//   BUSY        — der Knopf ist während des Absendens gesperrt (disabled) ;
//   RUF         — clientRequestId (D-IDEM) : dasselbe Absenden schreibt einmal ;
//   PORTE       — die Porte legt bei gleicher Eingabe nur EINEN Eintrag an
//                 (gemessen : k4-plus-formulare ④) ;
//   SCHLUESSEL  — der Eintrag hat einen natürlichen Schlüssel (Datum, Tag der
//                 Woche), ein zweiter Klick findet ihn schon vor ;
//   ZUSTAND     — der erste Klick schließt das Blatt, leert das Feld oder ändert
//                 den Zustand, an dem der Knopf hängt ;
//   KOSMETISCH  — eine leere Zeile ohne Wirkung (k4-plus-doppelklick ⑤) ;
//   FORMULAR    — der Knopf öffnet nur ein Formular ; das Absenden ist der
//                 eigene Eintrag (Schutz siehe dort).
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import { quelle } from "../_quelle.js";   // T36 : App.jsx + écrans sortis (Stammdaten…)

const WURZEL = path.resolve(new URL("../..", import.meta.url).pathname);
const MUSTER = [/tt\("\+ ([^"]+)"\)/g, /＋ ?\{tt\("([^"]+)"\)\}/g, /"＋ " \+ tt\("([^"]+)"\)/g, /\{I\.plus\}<span>\{tt\("([^"]+)"\)\}/g, /\{ik\("plus"\)\}\{tt\("([^"]+)"\)\}/g /* 04.12 V-C2-3 : l icône au trait de DokumentAnsicht remplace « ＋ » */,
  /<b className="wm-kurz">＋ <\/b>\{tt\(([^)]+)\)\}/g, /className="wm-slot-ic">＋<\/span><span className="wm-slot-t">\{tt\("([^"]+)"\)\}/g];

function gesten() {
  const out = new Set();
  const lauf = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) { if (e.name !== "__tests__") lauf(p); continue; }
      if (!/\.jsx?$/.test(e.name)) continue;
      const s = fs.readFileSync(p, "utf8"); const zeilen = s.split("\n");
      for (const re of MUSTER) {
        re.lastIndex = 0; let m;
        while ((m = re.exec(s))) {
          const z = zeilen[s.slice(0, m.index).split("\n").length - 1];
          if (/^\s*(\/\/|\*)/.test(z) || m[1].startsWith("49")) continue;
          out.add(path.relative(WURZEL, p) + " | " + m[1]);
        }
      }
    }
  };
  lauf(WURZEL);
  return out;
}

// Datei | Beschriftung → Schutz (mit Beleg). Stand 29.10.2026, Basis 3.5.5 + K4-PLUS.
const INVENTAR = {
  "modules/anschlaege/components/SchwarzesBrett.jsx | Aushang erstellen": "ZUSTAND — Inhaber 04.11 : le « + Aushang erstellen » de l'état vide compact ne crée rien, il DÉPLIE le formulaire ; la publication reste le bouton du formulaire (même porte, même darfVerwalten)",
  "legacy/App.jsx | Baustelle": "SPERRE — addB (« + Baustelle ») und addForDay (Wochenmatrix « ＋ Baustelle ») : doppelklick.frei/halten (K4-PLUS, k4-plus-doppelklick ①②)",
  "legacy/App.jsx | Neue Baustelle": "ZUSTAND — Kopfzeile der Wochenmatrix (kein Knopf) ; die Zellen darunter sind addForDay (SPERRE)",
  "legacy/App.jsx | Material": "SPERRE — « + Material » : doppelklick (K4-PLUS, k4-plus-doppelklick ③)",
  "legacy/App.jsx | Zuschlag-Regel": "SPERRE — ZuschlagConfig.add : doppelklick (K4-PLUS, k4-plus-doppelklick ④)",
  "modules/stammdaten/StammdatenSchirm.jsx | Mitarbeiter": "SPERRE — add/neuerMitarbeiterMitSpur : neueFiche.js (K4-BUERO-NAME, Zweig fix/k4-einladung-doppelname ; auf DIESEM Zweig erst nach dem Train)",
  "legacy/App.jsx | Feiertag": "SCHLUESSEL — addF : ein Datum steht nur einmal in feiertage (includes) ; das Feld wird geleert",
  "legacy/App.jsx | Pauschale": "ZUSTAND — addK : « Betrag angeben » ; der Betrag wird nach dem ersten Klick geleert",
  "legacy/App.jsx | Woche": "SCHLUESSEL — addWeek : eine Woche je Tag (some(x.tag===w.tag)) ; zwei Geräte : sichtbare Absage (k4-plus-zwei-geraete ③)",
  "legacy/App.jsx | Schicht": "ZUSTAND — öffnet das Spuren-Blatt ; « Schichten anlegen » schließt es sofort (setSpurBogen(null)) und legt nur fehlende Spuren an",
  "legacy/App.jsx | SPUREN[code].kurz": "ZUSTAND — wie « ＋ Schicht » (Spuren-Blatt)",
  "modules/stammdaten/StammdatenSchirm.jsx | Stufe hinzufügen": "KOSMETISCH — leere Pausenstufe 0 h → 0 min (k4-plus-doppelklick ⑤)",
  "modules/stammdaten/StammdatenSchirm.jsx | Funktion hinzufügen": "KOSMETISCH — leere Funktion, wirkt erst mit Code und Kürzel (k4-plus-doppelklick ⑤)",
  "modules/stammdaten/StammdatenSchirm.jsx | Paar hinzufügen": "KOSMETISCH — leeres Doppelfunktions-Paar ohne Codes passt auf keine Schicht",
  "modules/stammdaten/StammdatenSchirm.jsx | Kombination hinzufügen": "KOSMETISCH — leere Kombination ohne Codes passt auf keine Schicht",
  "modules/dateien/components/DokumentAnsicht.jsx | Neue Version anlegen": "ZUSTAND — neueVersion läuft in mitLauf und fragt erst (Modal), DokumentAnsicht.jsx:975",
  "modules/einsatzsteuerung/components/AssistentPanel.jsx | einplanen": "ZUSTAND — disabled={!kann} ; nach dem ersten Klick ist der Kandidat eingeplant (einplanen/setP, App.jsx)",
  "modules/fuhrpark/components/FuhrparkBereich.jsx | Ereignis": "FORMULAR — speichern : RUF + BUSY (FuhrparkBereich.jsx:1690/1833)",
  "modules/fuhrpark/components/FuhrparkBereich.jsx | Fahrzeug hinzufügen": "FORMULAR — tuSpeichern : BUSY (FuhrparkBereich.jsx:310/427 ; Musterbank k4-plus-formulare ①)",
  "modules/fuhrpark/components/FuhrparkBereich.jsx | Kfz-Kosten": "FORMULAR — speichern : RUF (FuhrparkBereich.jsx:2090, repository.js:735 ; Musterbank k4-plus-formulare ②)",
  "modules/fuhrpark/components/FuhrparkBereich.jsx | Versicherung": "FORMULAR — speichern : RUF (FuhrparkBereich.jsx:2025, repository.js:828)",
  "modules/koordination/components/GfCockpit.jsx | Neue Aufgabe": "FORMULAR — save : RUF (GfCockpit.jsx:372)",
  "modules/koordination/components/TeamleiterBereich.jsx | Aufgabe zuweisen": "FORMULAR — save : RUF (TeamleiterBereich.jsx:996)",
  "modules/koordination/components/TeamleiterBereich.jsx | Unteraufgabe": "ZUSTAND — Platzhalter eines Eingabefelds (kein Knopf)",
  "modules/koordination/components/TeamleiterBereich.jsx | Ziel anlegen": "FORMULAR — save : RUF (TeamleiterBereich.jsx:1321)",
  "modules/ln/components/LnPostfach.jsx | Papier-Leistungsnachweis erfassen": "FORMULAR — Upload : BUSY (disabled={laeuft}, LnPostfach.jsx:932)",
  "modules/ln/components/SakraKanal.jsx | weiterer Empfänger": "ZUSTAND — fügt ein Eingabefeld hinzu ; senden : RUF (SakraKanal.jsx:67)",
  "modules/lohn/components/BueroPersonal.jsx | Büro-Mitarbeiter": "FORMULAR — speichern : BUSY (disabled={laeuft}) ; neue Fiche mit Frist (bueroPersonal.js)",
  "modules/lohn/components/LohnBereich.jsx | Stufe hinzufügen": "KOSMETISCH — leere Pausenstufe (wie Stammdaten)",
  "modules/notation/components/StellungnahmeBereich.jsx | Erfassen": "FORMULAR — onSave : RUF (StellungnahmeBereich.jsx:112)",
  "modules/pflichten/components/PflichtenDeckung.jsx | Nachweis hinzufügen": "FORMULAR — öffnet das Dokument-Formular der Verwaltung (speichernDok : RUF + BUSY)",
  "modules/todo/components/TodoEcke.jsx | Aufgabe": "FORMULAR — todoSpeichern : RUF (TodoEcke.jsx:806)",
  "modules/todo/components/TodoEcke.jsx | Bericht": "FORMULAR — RUF (TodoEcke.jsx:122)",
  "modules/todo/components/TodoEcke.jsx | Übernehmen": "PORTE — vorschlagUebernehmen : neueVorschlaege + todoSpeichern mit RUF (todo/repository.js:75, BUGS-947 S195-3)",
  "modules/verwaltung/components/VerwaltungBereich.jsx | Bestellung": "FORMULAR — bestSpeichern : RUF (K4-PLUS, k4-plus-formulare ③)",
  "modules/verwaltung/components/VerwaltungBereich.jsx | Dokument hinzufügen": "FORMULAR — speichernDok : RUF + BUSY (dokBusy)",
  "modules/verwaltung/components/VerwaltungBereich.jsx | Hochladen": "FORMULAR — speichern : RUF (VerwaltungBereich.jsx:2544)",
  "modules/verwaltung/components/VerwaltungBereich.jsx | Kostenposition": "FORMULAR — speichern : RUF (VerwaltungBereich.jsx:2222)",
  "modules/verwaltung/components/VerwaltungBereich.jsx | PSA-Artikel": "FORMULAR — artSpeichern : RUF (D-IDEM)",
  "modules/verwaltung/components/PsaAusgabeErfassen.jsx | Ausgabe": "FORMULAR — speichern : RUF (client_request_id, gardée jusqu'au succès ; psa_ausgabe_anlegen rend la même remise, banc psa-ausgabe-signatur-pglite ②) — M9 C41 30.11",
  "modules/verwaltung/components/VerwaltungBereich.jsx | Schulung": "FORMULAR — speichern : RUF (VerwaltungBereich.jsx:1519)",
  "modules/unterkunft/components/UnterkunftBedarf.jsx | Neue Unterkunft anlegen": "ZUSTAND — onNeu wechselt nur in die Sicht « Häuser » (UnterkunftBereich.jsx:359 : setFokusHaus(null) ; setSeg(\"haeuser\")) und legt nichts an ; die Bedarf-Sicht ist danach weg. Das Anlegen ist dort « Anlegen » (UnterkunftHaeuser.jsx:255). r363.6 UKN FEHLER 85, GRÜN K1-PRÜFER-R24 #43 6542961415",
  "modules/verwaltung/components/VerwaltungBereich.jsx | Typ": "FORMULAR — speichern : PORTE (Name eindeutig, verwaltung/logic.js:686, Porte serialisiert)",
  "modules/erfahrung/components/ErfahrungAbschnitt.jsx | Lehre festhalten": "FORMULAR — « + Lehre festhalten » ist nur die <summary> der kompakten Karte (r3638 K1-BAU-MATUX), sichtbar nur mit darfFesthalten (darfSchreiben && onSchreiben, ErfahrungAbschnitt.jsx:397) ; sie klappt das Formular Festhalten auf und legt nichts an. Das Absenden « Lehre festhalten » : BUSY (disabled={laeuft}, setLaeuft(true) zu Beginn von speichern, ErfahrungAbschnitt.jsx:226/282) ; nach Erfolg wird der Text geleert (ZUSTAND)",
  "modules/material/components/MaterialBaustellen.jsx | Weiteren Artikel (nicht geplant) hinzufügen …": "ZUSTAND — Platzhalter-Option einer Auswahl im Ausgabe-Formular (nur über die Knöpfe hinter darfSchreiben erreichbar, MaterialBaustellen.jsx:251/288) ; die Wahl fügt die Artikel-Id nur der lokalen Liste hinzu (new Set, ein zweites Mal ist derselbe Eintrag) und setzt die Auswahl zurück — kein Schreiben. Das Buchen ist « Ausgeben » : BUSY (disabled={busy}, setBusy(true), MaterialBaustellen.jsx:139/218)",
  // 06.11.2026 (lot rouges-toleres) : les deux gestes « ＋ Ziel zuordnen » du Datencenter (K3/fn-datencenter e40076eb6) n ouvrent que le panneau ;
  // l écriture est le bouton d étape du plan, fermé pendant qu un pas court et une fois le pas fait.
  "modules/datencenter/components/DatencenterSituationen.jsx | Ziel zuordnen": "FORMULAR — ouvre ZielWahl (setZuordnen, DatencenterSituationen.jsx:215) ; l écriture est le pas du plan : BUSY + ZUSTAND (DatencenterPlan.jsx:37 disabled={z !== \"bereit\" || laeuft})",
  // 07.11.2026 · LAUF 4 fenêtre MA (Tank v22) : le « ＋ Neue Anfrage » du héros Tank ne crée rien, il ouvre le Stepper (setSeg("neu")) ;
  // l'écriture reste le bouton d'envoi du Stepper (KraftstoffAnfrage). Désarmé en lecture seule.
  "modules/kraftstoff/components/KraftstoffHeld.jsx | Neue Anfrage": "ZUSTAND — onNeu = setSeg(\"neu\") (KraftstoffBereich.jsx) : öffnet nur den Stepper ; einreichen bleibt im Stepper",
  "modules/datencenter/components/DokumentFiche.jsx | Ziel zuordnen": "FORMULAR — ouvre ZielWahl (onZuordnen, DokumentFiche.jsx:61) ; l écriture est le pas du plan : BUSY + ZUSTAND (DatencenterPlan.jsx:37)",
  // 07.11.2026 (hotfix rouges prod ; décision de B) : le geste « ＋ » du Team-Chat, lu avant d'être inscrit —
  // il n'écrit pas : il ouvre un panneau. (Le geste Tank « Neue Anfrage » est déjà inscrit plus haut.)
  "modules/bautagebuch/components/BautagebuchEintrag.jsx | Behinderung": "KOSMETISCH — ajoute une Behinderung VIDE au formulaire local (patch), n'écrit rien ; l'envoi « Speichern » est BUSY + RUF (idRef : le même brouillon rejoué ne fait qu'une entrée) et la Porte rejuge (T48)",
  "modules/bautagebuch/components/BautagebuchEintrag.jsx | Mangel": "KOSMETISCH — ajoute un Mangel VIDE au formulaire local (patch), n'écrit rien ; l'envoi « Speichern » est BUSY + RUF (idRef) et la Porte rejuge (T48)",
  "modules/bautagebuch/components/BautagebuchEintrag.jsx | Person": "KOSMETISCH — ajoute une ligne Personal VIDE au formulaire local (patch), n'écrit rien ; l'envoi « Speichern » est BUSY + RUF (idRef) et la Porte rejuge (T48)",
  "modules/chat/components/ChatUmfrage.jsx | Antwort hinzufügen": "KOSMETISCH — ajoute une ligne de réponse VIDE dans le formulaire local (setOptionen), n'écrit rien ; le formulaire ne s'ouvre que depuis le menu 📎 de la saisie, absente en lecture seule (nurLesen). L'envoi est « Umfrage senden » : BUSY (disabled={busy}) + même id pour la même rédaction (umfrageIdRef, MaChatSchichten.jsx), ma_chat_umfrage_anlegen intercepte avant la clé : même id, même auteur, même fil → rejeu idempotent (la même Umfrage est rendue) ; même id ailleurs → 22023 « vergeben » ; donc une seule Umfrage (motif corrigé, C.aud-droits vxtm)",
  "modules/chat/components/MaEinreichen.jsx | Einreichen": "ZUSTAND — ouvre seulement le Blatt (setOffen, bascule, désarmé en lecture seule) ; la Wahl le referme aussitôt (setOffen(false)) et n'écrit rien : le fil d'Abteilung s'ouvre, l'envoi est celui du fil (MaEinreichen.jsx:37-50, banc team-ma-t2a)",
  // 08.11.2026 · KOMM-10 (A 15:00Z, ordre de Proprietaire : tous les rouges) : le « + Option hinzufügen » du formulaire Umfrage de Team
  // (komm-design-8) n'est pas un bouton : c'est le texte d'attente d'un champ d'option. L'écriture est « Senden » du formulaire.
  "modules/dispoteam/komm/KommMenue.jsx | Option hinzufügen": "FORMULAR — placeholder d'un champ d'option (KommMenue.jsx:53), n'écrit rien ; l'envoi est « Senden » : BUSY (disabled={busy || !gueltig}, KommMenue.jsx:55) + ZUSTAND (onUmfrageNeu referme le panneau, setRechts(\"\"), KommTeam.jsx) ; garde mesurée par komm-design-10 (Umfrage · Senden)",
  // 15.11.2026 · PN-08 (train 41, C3b) : le « ＋ Datei anhängen » de la carte du Nachtrag n'écrit pas la fiche : il ouvre le sélecteur de fichier.
  "modules/projekte/components/NachtragNachweis.jsx | Datei anhängen": "FORMULAR — ouvre seulement le sélecteur (dateiRef.click(), NachtragNachweis.jsx:69), visible seulement avec darfSchreiben et le formulaire ouvert ; le fichier choisi rejoint la liste locale (setForm), le Nachtrag ne bouge pas. L'écriture est « Nachweis speichern » : PORTE + ZUSTAND — nachtragNachweisSetzen REMPLACE dateien/einsaetze/lnIds sous sSeriell (même saisie → même Nachtrag, rien ne s'ajoute deux fois, projekte/repository.js:900-911), derrière AUS projekte:nachtrag_zahlung et torWache ; le formulaire se referme (setOffen(false))",
  // 10.12.2026 (rot-f) — trois gestes « ＋ » du 08.12, lus avant d'être inscrits (Nachtrag terrain 1b269350b1 sous
  // projekte:nachtrag_terrain_1208 ; LV-DB du Projektmanager). Aucun n'écrit : chacun ouvre ou remplit un formulaire local.
  "modules/projekte/components/LvDbPanel.jsx | Nachtragsposition (neu)": "KOSMETISCH — ajoute une ligne VIDE (neu, NT.xx) à la liste locale (setZeilen), n'écrit rien ; l'envoi est « Nachtrag erfassen » : BUSY (disabled={laeuft || b.fehler.length > 0}, setLaeuft(true) en tête d'erfassen, LvDbPanel.jsx:191/277) + PORTE (nachtragErfassen rend « schonVorhanden », aucun second Nachtrag) + ZUSTAND (setZeilen([]) après succès)",
  "modules/projekte/components/MehrleistungMelden.jsx | Mehrleistung": "FORMULAR — bascule seulement le panneau (setOffen((o) => !o), MehrleistungMelden.jsx:42) ; l'envoi « Mehrleistung melden » : BUSY (disabled={laeuft}) + RUF (clientRequestId gardé jusqu'au succès, crid ; mehrleistungMelden sous sSeriell rend la même Mehrleistung « schonVorhanden », nachtragTerrainRepository.js:46-54)",
  "modules/projekte/components/NachtragTerrainKarte.jsx | Datei anhängen": "FORMULAR — ouvre seulement le sélecteur (dateiRef.click()), visible avec darf et le formulaire ouvert ; le fichier rejoint la liste locale (setForm). L'écriture est « Nachweis speichern » : PORTE — nachtragNachweisErgaenzen fait l'UNION par clé sous sSeriell (nachweisVereinen : un même fichier, Einsatz ou LN n'entre qu'une fois) + ZUSTAND (setOffen(false), formulaire vidé)",
};

describe("K4-PLUS · Inventar der « + … »-Gesten", () => {
  const gefunden = gesten();
  it("jede gefundene Geste steht im Inventar, mit ihrem Schutz", () => {
    const fehlen = [...gefunden].filter((k) => !INVENTAR[k]);
    expect(fehlen, "neue « + »-Geste ohne Schutz-Eintrag — Schutz prüfen (Bank) und hier eintragen").toEqual([]);
  });
  it("jeder Eintrag des Inventars hat noch seine Geste (das Inventar bleibt wahr)", () => {
    const weg = Object.keys(INVENTAR).filter((k) => !gefunden.has(k));
    expect(weg).toEqual([]);
  });
  it("die Schutzklassen SPERRE stehen im Code", () => {
    const app = quelle();
    for (const s of ['doppelklick.frei("addB:"', 'const dk="addForDay:"', 'const dk="mat:"', 'doppelklick.frei("zuschlag-regel")'])
      expect(app, s).toContain(s);
  });
});
