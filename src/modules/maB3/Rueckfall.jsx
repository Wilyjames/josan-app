import { Component } from "react";
// Filet du montage : si l'écran converti plante au rendu, l'écran d'avant s'affiche à sa place.
export default class Rueckfall extends Component {
  constructor(p) { super(p); this.state = { fehler: null }; }
  static getDerivedStateFromError(fehler) { return { fehler }; }
  render() { return this.state.fehler ? this.props.fallback : this.props.children; }
}
