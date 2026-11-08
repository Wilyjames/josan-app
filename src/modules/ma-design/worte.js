// Les mots NOUVEAUX que la maquette MA apporte (maquettes/ma-mitarbeiter-app.html).
// Un mot déjà traduit passe par `tt` ; un mot neuf est traduit ICI, dans les six
// langues, pour ne pas écrire dans le dictionnaire commun d'un autre lot.
import { LANG, tt } from "../../i18n.js";

const W = {
  "Beginn in {n}": { fr: "Début dans {n}", en: "Starts in {n}", tr: "{n} sonra başlıyor", pl: "Początek za {n}", ro: "Începe în {n}" },
  "Läuft · noch {n}": { fr: "En cours · encore {n}", en: "Running · {n} left", tr: "Devam ediyor · {n} kaldı", pl: "Trwa · jeszcze {n}", ro: "În desfășurare · încă {n}" },
  "Schicht beendet": { fr: "Service terminé", en: "Shift ended", tr: "Vardiya bitti", pl: "Zmiana zakończona", ro: "Tură încheiată" },
  "Heute frei": { fr: "Libre aujourd'hui", en: "Day off today", tr: "Bugün izinli", pl: "Dziś wolne", ro: "Liber azi" },
  "Erhol dich gut.": { fr: "Repose-toi bien.", en: "Rest well.", tr: "İyi dinlen.", pl: "Odpocznij dobrze.", ro: "Odihnește-te bine." },
  "Nächste Schicht": { fr: "Prochain service", en: "Next shift", tr: "Sonraki vardiya", pl: "Następna zmiana", ro: "Următoarea tură" },
  "Treffpunkt": { fr: "Point de rendez-vous", en: "Meeting point", tr: "Buluşma noktası", pl: "Miejsce zbiórki", ro: "Punct de întâlnire" },
  "mit": { fr: "avec", en: "with", tr: "ile", pl: "z", ro: "cu" },
  "du bist Sakra": { fr: "tu es Sakra", en: "you are Sakra", tr: "Sakra sensin", pl: "jesteś Sakra", ro: "tu ești Sakra" },
  "Ich bin vor Ort": { fr: "Je suis sur place", en: "I'm on site", tr: "Yerindeyim", pl: "Jestem na miejscu", ro: "Sunt la fața locului" },
  "Route": { fr: "Itinéraire", en: "Route", tr: "Rota", pl: "Trasa", ro: "Traseu" },
  "Schicht-Chat": { fr: "Chat du service", en: "Shift chat", tr: "Vardiya sohbeti", pl: "Czat zmiany", ro: "Chat tură" },
  "Aushänge zu bestätigen": { fr: "Affichages à confirmer", en: "Notices to confirm", tr: "Onaylanacak duyurular", pl: "Ogłoszenia do potwierdzenia", ro: "Anunțuri de confirmat" },
  "Lesen": { fr: "Lire", en: "Read", tr: "Oku", pl: "Czytaj", ro: "Citește" },
  "geändert seit deiner Bestätigung": { fr: "modifié depuis ta confirmation", en: "changed since you confirmed", tr: "onayından sonra değişti", pl: "zmienione od potwierdzenia", ro: "modificat de la confirmare" },
  "noch nicht bestätigt": { fr: "pas encore confirmé", en: "not confirmed yet", tr: "henüz onaylanmadı", pl: "jeszcze nie potwierdzone", ro: "încă neconfirmat" },
  "Vor deiner Schicht": { fr: "Avant ton service", en: "Before your shift", tr: "Vardiyandan önce", pl: "Przed zmianą", ro: "Înainte de tură" },
  "Für dich": { fr: "Pour toi", en: "For you", tr: "Senin için", pl: "Dla ciebie", ro: "Pentru tine" },
  "{n} offen": { fr: "{n} ouvert(s)", en: "{n} open", tr: "{n} açık", pl: "{n} otwarte", ro: "{n} deschise" },
  "alles erledigt": { fr: "tout est fait", en: "all done", tr: "hepsi tamam", pl: "wszystko zrobione", ro: "totul e gata" },
  "Alles erledigt": { fr: "Tout est fait", en: "All done", tr: "Hepsi tamam", pl: "Wszystko zrobione", ro: "Totul e gata" },
  "Dringend": { fr: "Urgent", en: "Urgent", tr: "Acil", pl: "Pilne", ro: "Urgent" },
  "Heute & morgen": { fr: "Aujourd'hui & demain", en: "Today & tomorrow", tr: "Bugün ve yarın", pl: "Dziś i jutro", ro: "Azi și mâine" },
  "in der App vorbereitet": { fr: "préparé dans l'app", en: "prepared in the app", tr: "uygulamada hazırlandı", pl: "przygotowane w aplikacji", ro: "pregătit în aplicație" },
  "Die App bereitet Leistungsnachweis, Checkliste und Kontrollbogen aus dem Plan vor. Du liest, unterschreibst mit dem Finger — das PDF geht danach von selbst weiter.": {
    fr: "L'app prépare le justificatif, la checklist et la fiche de contrôle à partir du plan. Tu lis, tu signes du doigt — le PDF part ensuite tout seul.",
    en: "The app prepares the service record, checklist and inspection sheet from the plan. You read, sign with your finger — the PDF is then sent on automatically.",
    tr: "Uygulama, hizmet belgesini, kontrol listesini ve denetim formunu plandan hazırlar. Okursun, parmağınla imzalarsın — PDF sonra kendiliğinden iletilir.",
    pl: "Aplikacja przygotowuje z planu protokół, checklistę i arkusz kontroli. Czytasz, podpisujesz palcem — PDF idzie potem dalej sam.",
    ro: "Aplicația pregătește din plan dovada prestației, lista de verificare și fișa de control. Citești, semnezi cu degetul — PDF-ul pleacă apoi singur." },
  "Alles zur Schicht": { fr: "Tout sur le service", en: "Everything about the shift", tr: "Vardiya hakkında her şey", pl: "Wszystko o zmianie", ro: "Totul despre tură" },
  "Arbeit & Sicherung": { fr: "Travail & sécurité", en: "Work & protection", tr: "İş ve emniyet", pl: "Praca i zabezpieczenie", ro: "Lucru și siguranță" },
  "Diese Woche": { fr: "Cette semaine", en: "This week", tr: "Bu hafta", pl: "Ten tydzień", ro: "Săptămâna aceasta" },
  "{n} Schichten": { fr: "{n} services", en: "{n} shifts", tr: "{n} vardiya", pl: "{n} zmian", ro: "{n} ture" },
  "Zum Plan": { fr: "Vers le plan", en: "To the plan", tr: "Plana git", pl: "Do planu", ro: "La plan" },
  "frei": { fr: "libre", en: "off", tr: "boş", pl: "wolne", ro: "liber" },
  "Abweichung melden": { fr: "Signaler un écart", en: "Report a deviation", tr: "Sapma bildir", pl: "Zgłoś odchylenie", ro: "Raportează o abatere" },
  "Frag Josan": { fr: "Demande à Josan", en: "Ask Josan", tr: "Josan'a sor", pl: "Zapytaj Josan", ro: "Întreabă Josan" },
  "Guten Morgen": { fr: "Bonjour", en: "Good morning", tr: "Günaydın", pl: "Dzień dobry", ro: "Bună dimineața" },
  "{n} Min.": { fr: "{n} min", en: "{n} min", tr: "{n} dk", pl: "{n} min", ro: "{n} min" },
  "{h} Std. {n} Min.": { fr: "{h} h {n} min", en: "{h} h {n} min", tr: "{h} sa {n} dk", pl: "{h} godz. {n} min", ro: "{h} h {n} min" },
  "Schließen": { fr: "Fermer", en: "Close", tr: "Kapat", pl: "Zamknij", ro: "Închide" },
  "Kontakte": { fr: "Contacts", en: "Contacts", tr: "Kişiler", pl: "Kontakty", ro: "Contacte" },
  "Positionen": { fr: "positions", en: "items", tr: "kalem", pl: "pozycji", ro: "poziții" },
  "anrufen": { fr: "appeler", en: "call", tr: "ara", pl: "zadzwoń", ro: "sună" },
};

const fuellen = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => (v && v[k] != null ? String(v[k]) : ""));

/** Le mot dans la langue active ; un mot que ce fichier ne connaît pas passe par `tt`. */
export function w(de, v) {
  const e = W[de];
  const s = e ? (LANG === "de" ? de : (e[LANG] || de)) : tt(de);
  return v ? fuellen(s, v) : s;
}

export const WORTE = W;
