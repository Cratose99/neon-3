import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Screen from "../components/Screen.jsx";
import { useGame } from "../context/GameContext.jsx";

export default function Story() {
  const { run } = useGame();
  const navigate = useNavigate();

  useEffect(() => {
    if (!run) navigate("/");
  }, [navigate, run]);

  if (!run) return null;

  return (
    <Screen bg="/backgrounds/sky.gif" dim={0.7}>
      <article className="story-layout">
        <p className="kicker">Incoming brief // {run.runnerName}</p>
        <h1>The rain never stopped.</h1>
        <div className="panel story-copy">
          <p>
            The year is 2116. The United Nations of Governments and the Coalition of
            Corporations are a spark away from open war. The Gabriel virus shattered
            the last ceasefire, and both sides believe the cure is the winning hand.
          </p>
          <p>
            Street rumor says Dr. C. Wheetman already found it — and wants it free
            for everyone. You are the courier. The payload is a code, not a vial.
          </p>
          <p>
            The Jonas Clan sold you out. Corps and governments both know your face
            now. Their top assets are in the alley, in the net, and in the rain.
            Deliver the code anyway.
          </p>
        </div>
        <button className="btn btn-primary" type="button" onClick={() => navigate("/battle")}>
          Start the run
        </button>
      </article>
    </Screen>
  );
}
