// P-INNEN-ORGANISATION · scène du banc navigateur (organisation-konten-1220-browser.test.js). DONNÉES INVENTÉES ET PIÈGES : le client
// factice rend des noms, e-mails, motifs, montants et villes « FALLE-…-777 » qui ne doivent JAMAIS paraître. ?an=1 : la clé AN ;
// ?p=<profil> : le compte connecté. Aucun réseau (le client est factice ; la porte kern/appTor.js le reçoit comme dans l'app).
import { createRoot } from "react-dom/client";
import { createElement as h } from "react";
import { schalterLeserSetzen } from "../../../../../../lib/schalterKarte.js";
import { akteurLeserSetzen } from "../../../../../../lib/akteurKarte.js";
import { appTorSetzen } from "../../../../kern/appTor.js";
import { OrganisationEcht } from "../../OrganisationEcht.jsx";

const q = new URLSearchParams(location.search);
const karte = q.get("an") === "1" ? { "fix:planspiel_innen_organisation_1220": "an" } : {};
schalterLeserSetzen(() => karte);
akteurLeserSetzen(() => ({ drole: q.get("p") || "chefin" }));
window.RUFE = [];
const F = { name: "FALLE-NAME-777", mail: "falle777@example.invalid", grund: "Krankheit-FALLE-777", betrag: "9.777,77", ort: "Kassel-FALLE-777" };
appTorSetzen({ supabase: () => ({ rpc: async (name) => { window.RUFE.push(name); return { data: {
  profile: [
    { profil: "chefin", konten: [{ id: "k-a", name: F.name, email: F.mail }], grund: F.grund },
    { profil: "einsatzleiter", konten: [{ id: "k-b", name: F.name }, { id: "k-c", motiv: F.grund }], betrag: F.betrag },
    { profil: "verwaltung", konten: [], ort: F.ort },
  ],
  offen: [{ id: "f1", titel: F.grund, profile: ["chefin"] }], abwesend: [{ person: "k-a", grund: F.grund }],
}, error: null }; } }) });
createRoot(document.getElementById("w")).render(h(OrganisationEcht));
window.BEREIT = true;
