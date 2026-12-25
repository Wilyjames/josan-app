// JOSAN · Zwanzig weitere Fragen für ADMINISTRATION (S1-FRAGEN, 24.12.2026). Ein Konto steht hier mit Name und Profil, nie mit seiner Adresse. PUR.
import { nieAngemeldet, istTestkonto, kontenPruefung } from "../../../../../modules/stammdaten/kontenHotfix1213.js";
import { ansichtenVon, DROLE_LABEL } from "../../../../roles.js";
import { ANSICHT_LABEL } from "../../../../rechteKatalog.js";
import { bereichName } from "../../../../../modules/verlauf/bereiche.js";
import { aktionLabel } from "../../../../../modules/verlauf/aktionen.js";
import { seitWann } from "./planung.js";
import { satz, zahlWort, txt, liste, einmal, zaehlen, zeitpunkt, nameVon, datum, nichtGelesen } from "../werkzeug.js";

const STAMM = { view: "stamm" }, VERLAUF = { view: "verlauf" };
const wort = (p) => (p.role === "mitarbeiter" ? "Mitarbeiter" : DROLE_LABEL[txt(p.drole)] || "ohne gültiges Profil");
const wer = (e) => txt(e.akteur).replace(/@.*$/, "");   // nie eine Adresse
const name = (x, p) => txt(p.name) || (txt(p.mitarbeiter_id) ? nameVon(x, p.mitarbeiter_id) : "") || "Konto ohne Namen";

/** « Wer darf Führerscheine sehen? » : jeder Bereich des Menüs mit seinem Namen, nicht nur die sechs häufigen. */
const bereichIm = (t) => { const w = t.split(/[^\p{L}]+/u).filter((k) => k.length >= 5 && !/^(?:welche\p{L}*|sehen|darf|dürfen|außer|öffnen|ändern|person\p{L}*|profil\p{L}*)$/u.test(k)), l = Object.entries(ANSICHT_LABEL).filter(([, v]) => txt(v[0]).toLowerCase().split(/[^\p{L}]+/u).some((k) => k.length >= 5 && w.some((y) => k.startsWith(y) || y.startsWith(k)))); return l.length ? [l.length === 1 ? txt(l[0][1][0]) : l.map(([, v]) => txt(v[0])).slice(0, 3).join(", "), l.map(([k]) => k)] : null; };

export const MEHR_SYSTEM = {
  "sys-f6": {
    titel: "Konten", quelle: "Konten (Liste der Administration), Stammdaten", ansicht: "diagnose", braucht: ["sysKonten", "stammdaten"],
    leser(x) {
      const K = liste(x.q.sysKonten).filter((p) => !istTestkonto(p)), t = txt(x.f.text).toLowerCase(), aus = K.filter((p) => p.aktiv === false), an = K.filter((p) => p.aktiv !== false);
      if (/ohne/.test(t)) {
        const P = kontenPruefung({ konten: x.q.sysKonten, mitarbeiter: x.leute, heute: x.heute }); if (!P) return nichtGelesen(this.titel, "Die Mitarbeiter sind nicht gelesen.", STAMM);
        const l = P.ohneZugang.map((m) => txt(m.name));   // dieselbe Liste wie « ohne Zugang » in den Stammdaten
        return satz(l.length ? `${zahlWort(l.length, "Mitarbeiter hat", "Mitarbeiter haben")} kein Konto in der App.` : "Alle aktiven Mitarbeiter haben ein Konto.", l.map((text) => ({ text, ziel: STAMM })), { ziel: STAMM, max: 30, ...(l.length ? { grenze: "Ohne Konto bekommt die Person keine Nachricht in der App." } : {}) });
      }
      if (/nie/.test(t)) { const l = an.filter(nieAngemeldet); return satz(`${l.length ? zahlWort(l.length, "Konto war", "Konten waren") : "Kein Konto war"} noch nie angemeldet.`.replace("Kein Konto war noch nie angemeldet", "Jedes Konto war schon einmal angemeldet"), l.map((p) => ({ text: `${name(x, p)} (${wort(p)})`, ziel: STAMM })), { ziel: STAMM, max: 30 }); }
      return satz(`${zahlWort(an.length, "Konto ist", "Konten sind")} aktiv${aus.length ? `, ${aus.length} ${aus.length === 1 ? "ist" : "sind"} abgeschaltet` : ""}.`, zaehlen(an, wort).map(([w, n]) => ({ text: `${w}: ${n}`, ziel: STAMM })), { ziel: STAMM, max: 20 });
    },
  },
  "sys-f7": {   // wer einen Bereich im Menü hat, heute, mit den gespeicherten Rechten
    titel: "Wer darf was sehen", quelle: "Rechte der Profile (Menü)", ansicht: "diagnose", braucht: ["stammdaten"],
    leser(x) {
      const t = txt(x.f.text).toLowerCase(), was = /l[oö]hn|gehalt|gehälter/.test(t) ? ["Lohn", ["lohnmonat", "lohn", "loehne"]] : /finanz|umsatz|geld/.test(t) ? ["Finanzen", ["finanzen"]] : /plan/.test(t) ? ["Wochenplan", ["plan"]] : /stamm|personal/.test(t) ? ["Stammdaten", ["stamm"]] : /kosten/.test(t) ? ["Kosten", ["statkosten", "kosten"]] : /medizin|kranken|gesundheit/.test(t) ? ["Medizinische Unterlagen", ["medizinisch"]] : /verlauf/.test(t) ? ["Verlauf", ["verlauf"]] : /rechnung/.test(t) ? ["Rechnungen und Erlöse", ["finanzen", "rentab"]] : bereichIm(t);
      if (!was) return satz("Welchen Bereich meinst du?", ["Lohn", "Finanzen", "Wochenplan", "Stammdaten", "Kosten", "Verlauf"].map((w) => ({ text: `Wer darf ${w} sehen?`, ersetzen: `Wer darf ${w} sehen?` })));
      const l = Object.keys(DROLE_LABEL).map((r) => [DROLE_LABEL[r], was[1].filter((v) => (ansichtenVon(r) || []).includes(v))]).filter(([, v]) => v.length);
      return satz(`${was[0]}: ${zahlWort(l.length, "Profil darf", "Profile dürfen")} das im Menü öffnen.`, l.map(([w, v]) => ({ text: `${w}: ${einmal(v.map((k) => (ANSICHT_LABEL[k] || [k])[0])).join(", ")}`, ziel: STAMM })), { ziel: STAMM, max: 20, ...(was[0] === "Lohn" ? { grenze: "Ein Mitarbeiter sieht nur seine eigene Abrechnung." } : {}) });
    },
  },
  "sys-f8": {
    titel: "Änderungen an den Rechten", quelle: "Verlauf (Rechte und Konten)", ansicht: "verlauf", braucht: ["verlauf"],
    leser(x) {
      const l = liste(x.q.verlauf).filter((e) => /recht|(?:^|_)rolle|freigabe_geaendert/.test(txt(e.aktion))).sort((a, b) => txt(b.ts).localeCompare(txt(a.ts))), grenze = `Gelesen: der Verlauf seit ${datum(seitWann(x))}.`;
      if (!l.length) return satz("Im Verlauf steht keine Änderung an den Rechten.", [], { ziel: VERLAUF, grenze });
      return satz(`${zahlWort(l.length, "Änderung", "Änderungen")} an den Rechten, die letzte ${zeitpunkt(l[0].ts)}${txt(l[0].akteur) ? ` von ${wer(l[0])}` : ""}.`, l.map((e) => ({ text: `${zeitpunkt(e.ts)}, ${aktionLabel(e.aktion) || bereichName(e.domaene)}${txt(e.akteur) ? `, ${wer(e)}` : ""}`, ziel: VERLAUF })), { ziel: VERLAUF, grenze });
    },
  },
};
