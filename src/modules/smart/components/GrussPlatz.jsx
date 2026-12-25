// Der Platz unter der Begrüßung der Lage (lib/smart/grussOrt1224.js) : er zeichnet, was die App dort zeigen will ; nichts da : ein leeres Element.
import { useLayoutEffect, useSyncExternalStore } from "react";
import { grussInhalt, grussOrtDa, grussOrtHoeren } from "../../../lib/smart/grussOrt1224.js";

export default function GrussPlatz() {
  const inhalt = useSyncExternalStore(grussOrtHoeren, grussInhalt, grussInhalt);
  useLayoutEffect(() => grussOrtDa(), []);
  return <div data-anker="lage.unter-gruss">{inhalt}</div>;
}
