// ============================================================
//  DÉMO LOCALE (dev) — trois Schichten pour le compte démo MA (Dorian Hellmann) :
//  UNE À VENIR (vor), UNE EN COURS (während), UNE FINIE (nach).
//
//  Il n'y aura pas de compte de test en staging ni en prod : ces trois lignes
//  vivent dans les données de démo LOCALES. Elles sont calées sur l'heure de
//  BERLIN au chargement (la démo se recale déjà sur aujourd'hui, jamais de date
//  en dur). Noms fictifs, aucune donnée réelle ni personnelle.
//
//  Limite assumée : « fini » et « à venir » tiennent sur le MÊME jour civil.
//  Entre 00:00 et ~01:00 Berlin la Schicht « finie » est rognée à 00:00–00:xx
//  et entre ~22:00 et 24:00 la « à venir » passe la minuit (Nachtschicht).
// ============================================================
export const DEMO_SCHICHT_ZUSTAND = Object.freeze({ VOR: "vor", WAEHREND: "waehrend", NACH: "nach" });

const ZWEI = (n) => String(n).padStart(2, "0");
const hhmm = (m) => { const x = ((m % 1440) + 1440) % 1440; return `${ZWEI(Math.floor(x / 60))}:${ZWEI(x % 60)}`; };
const gerundet = (m) => Math.round(m / 15) * 15;

function berlinMinuten(jetzt) {
  const p = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(jetzt);
  return +p.find((x) => x.type === "hour").value * 60 + +p.find((x) => x.type === "minute").value;
}

export function demoSchichtenDev(monday, jetzt = new Date()) {
  const idx = (jetzt.getDay() + 6) % 7;
  const n = berlinMinuten(jetzt);
  const pers = [["100 SI", "Dorian Hellmann", 1], ["150 SA", "Fabian Nack"]];
  // Fenster in Minuten ab 00:00 Berlin. Startzeiten auf 15 Minuten gerundet,
  // aber immer sicher auf der richtigen Seite von « jetzt » (mind. 30 Minuten Rand).
  const nachEnde = Math.max(30, gerundet(n - 45) > n - 30 ? gerundet(n - 45) - 15 : gerundet(n - 45));
  const nachStart = Math.max(0, nachEnde - 480);
  const waehrendStart = gerundet(n - 120) > n - 30 ? gerundet(n - 120) - 15 : gerundet(n - 120);
  const waehrendEnde = waehrendStart + 480;
  const vorStart = gerundet(n + 60) < n + 30 ? gerundet(n + 60) + 15 : gerundet(n + 60);
  const vorEnde = vorStart + 480;
  const mk = (name, addr, z, s, e, ap) => ({ name, addr, zustand: z,
    acts: { [idx]: { u: `${hhmm(s)}-${hhmm(e)}`, k: "InfraGo", a: "A-9001", tp: "Treffpunkt Parkplatz (Demo)", ap, p: pers.map((r) => r.slice()) } } });
  return [
    mk("Demo · Pirmasens Bf (kommt noch)", "Demo-Bahnhof Pirmasens", DEMO_SCHICHT_ZUSTAND.VOR, vorStart, vorEnde, "Hr. Beispiel · 0170 0000000 · beispiel@infrago.de"),
    mk("Demo · Zweibrücken Hbf (läuft)", "Demo-Bahnhof Zweibrücken", DEMO_SCHICHT_ZUSTAND.WAEHREND, waehrendStart, waehrendEnde, "Fr. Muster · 0170 0000001 · muster@infrago.de"),
    mk("Demo · Kusel Bf (fertig)", "Demo-Bahnhof Kusel", DEMO_SCHICHT_ZUSTAND.NACH, nachStart, nachEnde, "Hr. Probe · 0170 0000002 · probe@infrago.de"),
  ];
}
