// « Mach es dunkel », « Schrift größer » (A5, 24.12.2026) : Wily drückt die Knöpfe, die oben in der App schon da sind (Hell / Dunkel, Schriftgröße). Nur dieses Gerät, nichts wird gesendet.
const finde = (s) => (typeof document === "undefined" ? null : document.querySelector(s));
/** `was` : dunkel | hell | groesser | kleiner. → der Satz, den Wily sagt. */
export function anzeigeSetzen(was) {
  const hier = "Das stellst du oben im Menü unter „Anzeige“ ein.";
  if (was === "dunkel" || was === "hell") {
    const jetzt = typeof document !== "undefined" && document.documentElement.dataset.theme === "dark" ? "dunkel" : "hell"; if (jetzt === was) return `Die Anzeige ist schon ${was}.`;
    const k = finde(".ui-tgl .ui-ic"); if (!k) return hier; k.click(); return was === "dunkel" ? "Die Anzeige ist jetzt dunkel." : "Die Anzeige ist jetzt hell.";
  }
  const l = typeof document === "undefined" ? [] : [...document.querySelectorAll(".ui-tgl .fs-grp .fs-btn")], k = was === "groesser" ? l.at(-1) : l[0]; if (!k) return hier;
  if (k.disabled) return was === "groesser" ? "Größer geht die Schrift nicht." : "Kleiner geht die Schrift nicht."; k.click(); return was === "groesser" ? "Die Schrift ist jetzt größer." : "Die Schrift ist jetzt kleiner.";
}
