import { Link } from "react-router-dom";
import Screen from "../components/Screen.jsx";

export default function Rules() {
  return (
    <Screen bg="/backgrounds/evil.gif" dim={0.78}>
      <article className="story-layout">
        <p className="kicker">Ops manual</p>
        <h1>How to run the net</h1>
        <div className="panel story-copy rules-copy">
          <p>
            <strong>Hand of five.</strong> Each turn, play up to two cards into the
            play zone. Leftmost card resolves first. You can bounce a card back to
            your hand before you commit.
          </p>
          <p>
            <strong>End turn.</strong> Your cards fire, then the hunter acts unless
            you jammed them. Armor soaks hits. Recoil still cuts you.
          </p>
          <p>
            <strong>Build the deck.</strong> Beat a hunter and you get a legendary
            drop plus three draft picks. Those cards stay for the rest of the run.
          </p>
          <p>
            <strong>Four sectors.</strong> js@n, B@m, $yber, then $pam. Health
            resets each fight. Your deck does not. The run is stored on this
            machine — no login required.
          </p>
        </div>
        <Link className="btn btn-primary" to="/">
          Back to the street
        </Link>
      </article>
    </Screen>
  );
}
