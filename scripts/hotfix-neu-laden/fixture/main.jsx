// Fixture de la sonde HOTFIX neu-laden : la vraie barrière (faul) et le vrai brancheur (neuladung),
// un écran à la demande dont le fichier change de nom à chaque build.
import React from "react";
import { createRoot } from "react-dom/client";
import { faul } from "../../../src/components/FaulerBildschirm.jsx";
import { installiereChunkNeuladung } from "../../../src/lib/neuladung.js";
import { aktivitaetBewachen } from "../../../src/modules/pwa/neue-version.js";

aktivitaetBewachen();
installiereChunkNeuladung();
const Schirm = faul(() => import("./Schirm.jsx"));

// eslint-disable-next-line react-refresh/only-export-components -- fixture de banc, sans rechargement à chaud
function App() {
  const [offen, setOffen] = React.useState(() => location.hash === "#schirm");
  return (
    <div>
      <button id="oeffnen" onClick={() => { location.hash = "schirm"; setOffen(true); }}>Öffnen</button>
      <input id="feld" />
      {offen && <Schirm />}
    </div>
  );
}
createRoot(document.getElementById("root")).render(<App />);
