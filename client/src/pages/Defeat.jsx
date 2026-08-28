import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Screen from "../components/Screen.jsx";
import { useGame } from "../context/GameContext.jsx";

export default function Defeat() {
  const { run, endRun } = useGame();
  const navigate = useNavigate();
  const [name] = useState(run?.runnerName || "The courier");

  useEffect(() => {
    endRun();
  }, [endRun]);

  return (
    <Screen bg="/backgrounds/evil.gif" dim={0.8}>
      <article className="story-layout">
        <p className="kicker">Signal lost</p>
        <h1>They took the code.</h1>
        <div className="panel story-copy">
          <p>
            {name} hit the wet pavement before the last sector went dark. Somewhere
            a corp server is already compiling a cheaper war.
          </p>
        </div>
        <button className="btn btn-primary" type="button" onClick={() => navigate("/")}>
          Try another run
        </button>
      </article>
    </Screen>
  );
}
