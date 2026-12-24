// JOSAN · Zwanzig weitere Fragen für VERWALTUNG (S1-FRAGEN, 24.12.2026). Die AU ist Gesundheit : nur wer « Gesundheitsunterlagen lesen » darf, sieht wer sie schuldet ; ohne Grund, ohne Diagnose. PUR.
import { krankOhneAU } from "../../../../../modules/abwesenheit/logic.js";
import { hatRecht } from "../../../../rechte.js";
import { satz, zahlWort, istPerson, datum, txt, lebt, aktive } from "../werkzeug.js";

const ABW = { view: "abwesenheiten" };
export const darfAU = (drole) => !!drole && hatRecht("personal.gesundheit_lesen", drole, ["master", "chefin", "verwaltung"]);

export const MEHR_PERSONEN = {
  "pers-f23": {   // nur ob ein Foto liegt ; das Bild selbst liest Josan nicht vor
    titel: "Profilfotos", quelle: "Profil der Mitarbeiter (Foto)", ansicht: "stamm", braucht: ["maFotos", "stammdaten"],
    leser(x) {
      const da = new Set(x.q.maFotos.da), alle = aktive(x).filter((m) => istPerson(x, m.name, m.id)), kein = alle.filter((m) => !da.has(txt(m.id))).sort((a, b) => txt(a.name).localeCompare(txt(b.name))), ziel = { view: "stamm" };
      if (x.f.person) return satz(!alle.length ? `${x.f.person} steht nicht bei den aktiven Mitarbeitern.` : `${txt(alle[0].name)} hat ${kein.length ? "noch kein" : "ein"} Profilfoto.`, [], { ziel });
      return satz(kein.length ? `${zahlWort(kein.length, "Person hat", "Personen haben")} noch kein Profilfoto, ${alle.length - kein.length} von ${alle.length} haben eins.` : `Alle ${alle.length} aktiven Mitarbeiter haben ein Profilfoto.`, kein.map((m) => ({ text: txt(m.name), ziel })), { ziel, max: 30, grenze: "Sein Foto setzt jeder selbst in seinem Profil." });
    },
  },
  "pers-f22": {   // dieselbe Liste wie die Mahnung der App (krankOhneAU) : was abgeschlossen ist, wird nicht mehr verlangt
    titel: "Fehlende Bescheinigungen", quelle: "Abwesenheiten (Krankmeldungen ohne Bescheinigung)", ansicht: "abwesenheiten", darf: darfAU, braucht: ["antraege"],
    leser(x) {
      const l = krankOhneAU(x.q.antraege.filter(lebt), x.jetzt).filter((a) => !a.abgeschlossen && a.von <= x.heute && istPerson(x, a.name, a.maId)), fehlt = l.length > 1 ? "fehlen" : "fehlt", wer = x.f.person ? `Bei ${x.f.person} ${fehlt}` : `Es ${fehlt}`;
      if (!l.length) return satz(`${wer} keine Bescheinigung vom Arzt.`, [], { ziel: ABW });
      return satz(`${wer} ${l.length === 1 ? "eine Bescheinigung" : `${l.length} Bescheinigungen`} vom Arzt.`, l.map((a) => ({ text: `${txt(a.name)}: Krankmeldung vom ${datum(a.von)}${a.bis && a.bis !== a.von ? ` bis ${datum(a.bis)}` : ""}, ${a.tage ? `seit ${zahlWort(a.tage, "Tag", "Tagen")}` : "seit heute"}`, ziel: ABW })), { ziel: ABW, max: 20 });
    },
  },
};
