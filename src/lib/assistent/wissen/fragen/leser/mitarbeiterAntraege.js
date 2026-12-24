// JOSAN · MITARBEITER : seine Anträge, seine Tankanfragen, seine Schulungen (MA-1, 24.12.2026 ; Schlüssel josan:zwilling_eins_1223). PUR.
// « Wurde meine Krankmeldung angenommen? », « Ist mein Tankgeld genehmigt? », « Wann ist meine nächste Schulung? » antworteten mit etwas anderem.
// Nur seine eigenen Zeilen (fragen-quellen/mitarbeiter.js), ohne den Grund einer Abwesenheit und ohne Betrag.
import { satz, zahlWort, datum, txt, liste } from "../werkzeug.js";

const ANTRAEGE = { tab: "chat" }, TANK = { tab: "tank" }, PROFIL = { tab: "profil" };
const NAME = { krank: "Krankmeldung", urlaub: "Urlaub", abwesend: "Abwesenheit", gespraech: "Gespräch", tausch: "Schicht-Tausch", vorschuss: "Vorschuss" };
const STAND = { genehmigt: "genehmigt", angenommen: "angenommen", abgelehnt: "abgelehnt", rueckfrage: "das Büro hat eine Frage an dich", pruefung: "wird geprüft", in_pruefung: "wird geprüft", kollege: "wartet auf deinen Kollegen", umgesetzt: "im Plan getauscht", entfallen: "entfallen", zurueckgezogen: "zurückgezogen" };
const OFFEN = ["", "eingereicht", "beantragt", "offen", "pruefung", "in_pruefung", "rueckfrage", "kollege"];
const stand = (a) => (a.typ === "krank" && a.status === "genehmigt" ? "angenommen" : STAND[a.status] || (OFFEN.includes(a.status) ? "angekommen, wartet auf Antwort" : a.status));
const zeit = (a) => (datum(a.von) ? ` ab ${datum(a.von)}${a.bis && a.bis !== a.von && datum(a.bis) ? ` bis ${datum(a.bis)}` : ""}` : "");
const neuZuerst = (l, f) => [...l].sort((a, b) => txt(f(b)).localeCompare(txt(f(a))));

export const MITARBEITER_ANTRAEGE = {
  "ma-f26": {
    titel: "Meine Anträge", quelle: "Meine Anträge", braucht: ["maAntraege"],
    leser(x) {
      const nurKrank = /krank/i.test(x.f.text), l = neuZuerst(liste(x.q.maAntraege).filter((a) => !nurKrank || a.typ === "krank"), (a) => a.erstellt || a.von), wort = nurKrank ? ["Krankmeldung", "Krankmeldungen"] : ["Antrag", "Anträge"];
      const grenze = nurKrank ? "" : "Vorschuss und Tankgeld haben eigene Listen. Frag mich danach.";
      if (!l.length) return satz(nurKrank ? "Von dir ist keine Krankmeldung da." : "Von dir ist kein Antrag da.", [], { ziel: ANTRAEGE, grenze });
      const [a] = l, offen = l.filter((y) => OFFEN.includes(y.status)).length;
      return satz(nurKrank || l.length === 1 ? `${NAME[a.typ] || "Dein Antrag"}${zeit(a)}: ${stand(a)}.` : offen ? `${zahlWort(offen, `${wort[0]} wartet`, `${wort[1]} warten`)} noch auf Antwort.` : "Alle deine Anträge sind beantwortet.",
        l.slice(nurKrank || l.length === 1 ? 1 : 0, 8).map((y) => ({ text: `${NAME[y.typ] || "Antrag"}${zeit(y)}: ${stand(y)}`, ziel: ANTRAEGE })), { ziel: ANTRAEGE, grenze });
    },
  },
  "ma-f27": {
    titel: "Meine Tankanfragen", quelle: "Meine Tankanfragen", braucht: ["maBelege"],
    leser(x) {
      const WORT = { eingereicht: "wartet auf Antwort", angenommen: "genehmigt, noch nicht ausgezahlt", ausgezahlt: "genehmigt und ausgezahlt", beleg_erhalten: "ausgezahlt, Beleg ist da", abgeschlossen: "abgeschlossen", abgelehnt: "abgelehnt" };
      const l = neuZuerst(liste(x.q.maBelege), (a) => a.datum || a.gestellt), was = (a) => `${datum(a.datum) || (datum(a.gestellt) ? `Gestellt am ${datum(a.gestellt)}` : "Ohne Schicht")}${a.ort ? `, ${a.ort}` : ""}: ${WORT[a.status] || "Stand nicht eingetragen"}${a.fehlt ? ", Beleg fehlt" : ""}`;
      if (!l.length) return satz("Du hast keine Tankanfrage gestellt.", [], { ziel: TANK });
      if (/beleg/i.test(txt(x.f.roh)) && !/anfrage|geld/i.test(txt(x.f.roh))) {   // « Ist mein Tankbeleg angekommen? » (MA-3, 24.12.) : der Beleg, nicht die Anfrage
        const wo = (a) => [datum(a.datum) || (datum(a.gestellt) ? `Anfrage vom ${datum(a.gestellt)}` : ""), a.ort].filter(Boolean).join(", "), unter = l.find((a) => a.beleg === "unterwegs"), da = l.filter((a) => a.status === "beleg_erhalten" && !a.fehlt && a.beleg !== "unterwegs"), fehlt = l.filter((a) => a.fehlt), fertig = l.filter((a) => a.status === "abgeschlossen" && !a.fehlt);
        const zeilen = [...fehlt.map((a) => ({ text: `Fehlt noch: ${wo(a) || "ohne Datum"}`, ziel: TANK })), ...da.map((a) => ({ text: `Angekommen, wird geprüft: ${wo(a) || "ohne Datum"}`, ziel: TANK })), ...fertig.slice(0, 3).map((a) => ({ text: `Abgeschlossen: ${wo(a) || "ohne Datum"}`, ziel: TANK }))];
        if (unter) return satz("Dein Tankbeleg ist noch auf deinem Handy. Er wird gesendet, sobald du Netz hast.", zeilen, { ziel: TANK });
        const neu = l.find((a) => a.fehlt || da.includes(a) || fertig.includes(a)); if (!neu) return satz("Von dir ist noch kein Tankbeleg da. Es fehlt auch keiner.", [], { ziel: TANK }); const an = wo(neu) ? ` (${wo(neu)})` : "";
        return satz(neu.fehlt ? `Nein, dein letzter Tankbeleg${an} fehlt noch.` : da.includes(neu) ? `Ja, dein letzter Tankbeleg${an} ist angekommen. Das Büro prüft ihn noch.` : `Ja, deine letzte Tankung${an} ist abgeschlossen. Du musst nichts mehr schicken.`, zeilen, { ziel: TANK, max: 8 });
      }
      const offen = l.filter((a) => a.status === "eingereicht").length;
      return satz(offen ? `${zahlWort(offen, "Tankanfrage wartet", "Tankanfragen warten")} noch auf Antwort.` : `Deine letzte Tankanfrage: ${WORT[l[0].status] || "Stand nicht eingetragen"}.`, l.slice(0, 8).map((a) => ({ text: was(a), ziel: TANK })), { ziel: TANK });
    },
  },
  "ma-f28": {
    titel: "Meine Schulungen", quelle: "Meine Schulungen (Verwaltung)", braucht: ["maSchulungen"],
    leser(x) {
      const l = [...liste(x.q.maSchulungen)].sort((a, b) => a.von.localeCompare(b.von)), wort = (s) => `${datum(s.von) || "Ohne Datum"}${s.bis && s.bis !== s.von && datum(s.bis) ? ` bis ${datum(s.bis)}` : ""}: ${s.thema || "Schulung"}${s.ort ? `, ${s.ort}` : ""}`;
      const kommt = l.filter((s) => (s.bis || s.von) >= x.heute), war = l.filter((s) => (s.bis || s.von) < x.heute).reverse(), grenze = "Fragen dazu beantwortet die Verwaltung.";
      if (!kommt.length) return satz("Für dich ist keine kommende Schulung eingetragen.", war.slice(0, 5).map((s) => ({ text: `Gemacht: ${wort(s)}`, ziel: PROFIL })), { ziel: PROFIL, grenze });
      return satz(`Deine nächste Schulung: ${wort(kommt[0])}.`, kommt.slice(1, 6).map((s) => ({ text: wort(s), ziel: PROFIL })), { ziel: PROFIL, grenze });
    },
  },
};
