// Les GARDES qui doivent survivre au geste : elles se mesurent avant, et apres.
import { zuschlaegeFuer, ZUSCHLAG_DEF } from "../../../../../../src/lib/lohn.js";
const SD = { zuschlaege: ZUSCHLAG_DEF };
const show = (t, e, d) => { const z = zuschlaegeFuer(SD, e, d, 20);
  console.log(t, "->", z.list.map((l) => `${l.name} ${l.h.toFixed(4)}h ${l.eur.toFixed(4)}EUR`).join(" | ") || "(vide)",
    "| somme", z.sum.toFixed(4)); };
show("sans date, 22:00-06:00 net 450", { von: "22:00", bis: "06:00", net: 450 }, null);
show("sans date, nuit d octobre net 495", { von: "22:00", bis: "06:00", net: 495 }, null);
show("S073-5/7 clamp : 22:00-02:00 net 600", { von: "22:00", bis: "02:00", net: 600 }, "2026-10-24");
show("S073-6 : 25:99-99:99 net 495", { von: "25:99", bis: "99:99", net: 495 }, "2026-10-24");
show("ordinaire ma 20.10 22:00-06:00 net 450", { von: "22:00", bis: "06:00", net: 450 }, "2026-10-20");
show("ferie sa 03.10.2026 22:00-06:00 net 450", { von: "22:00", bis: "06:00", net: 450 }, "2026-10-03");
show("jour 25.10 en plein jour 08:00-16:00 net 450", { von: "08:00", bis: "16:00", net: 450 }, "2026-10-25");
