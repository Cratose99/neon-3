import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Screen from "../components/Screen.jsx";
import { useGame } from "../context/GameContext.jsx";

export default function Victory() {
  const { run, endRun } = useGame();
  const navigate = useNavigate();
  const [name] = useState(run?.runnerName || "The courier");

  useEffect(() => {
    endRun();
  }, [endRun]);

  return (
    <Screen bg="/backgrounds/sky.gif" dim={0.72}>
      <article className="story-layout">
        <p className="kicker">Cure code delivered</p>
        <h1>You made it through the rain.</h1>
        <div className="panel story-copy">
          <p>
            {name} dumped the payload into the open net. For a minute the city is
            quieter than it has any right to be.
          </p>
          <p>The corps will write a new hunter. Tonight, you won.</p>
        </div>
        <button className="btn btn-primary" type="button" onClick={() => navigate("/")}>
          Back to the street
        </button>
      </article>
    </Screen>
  );
}
