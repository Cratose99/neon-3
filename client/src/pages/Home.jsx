import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import NeonTitle from "../components/NeonTitle.jsx";
import Screen from "../components/Screen.jsx";
import { useGame } from "../context/GameContext.jsx";

export default function Home() {
  const { hasSave, startRun, run } = useGame();
  const navigate = useNavigate();
  const [handle, setHandle] = useState(run?.runnerName || "");
  const [mode, setMode] = useState(null);

  const canStart = handle.trim().length >= 2;

  const begin = (event) => {
    event.preventDefault();
    if (!canStart) return;
    startRun(handle);
    navigate("/story");
  };

  const resumeLabel = useMemo(() => {
    if (!hasSave || !run) return "No save on this machine";
    return `${run.runnerName} — sector ${run.winCount + 1}/4`;
  }, [hasSave, run]);

  return (
    <Screen bg="/backgrounds/neoncity.gif" dim={0.45} rain>
      <div className="home-layout">
        <NeonTitle kicker="2116 // CURE-CODE COURIER" title="NEON RAIN" />
        <p className="lede">
          Corps and governments want the Gabriel virus cure. You have the code.
          Build a deck, jam their assets, and get out of the rain.
        </p>

        {mode === "new" ? (
          <form className="panel start-panel" onSubmit={begin}>
            <label htmlFor="handle">Runner handle</label>
            <input
              id="handle"
              autoFocus
              maxLength={18}
              placeholder="THOMAS S."
              value={handle}
              onChange={(e) => setHandle(e.target.value)}
            />
            <div className="btn-row">
              <button className="btn btn-primary" type="submit" disabled={!canStart}>
                Jack in
              </button>
              <button className="btn" type="button" onClick={() => setMode(null)}>
                Back
              </button>
            </div>
          </form>
        ) : (
          <div className="menu-stack">
            <button className="btn btn-primary" type="button" onClick={() => setMode("new")}>
              Start new run
            </button>
            <button
              className="btn"
              type="button"
              disabled={!hasSave}
              onClick={() => {
                if (run?.awaitingReward) navigate("/reward");
                else if (run?.winCount) navigate("/battle");
                else navigate("/story");
              }}
            >
              Resume
            </button>
            <Link className="btn" to="/rules">
              How to play
            </Link>
            <p className="save-hint">{resumeLabel}</p>
          </div>
        )}
      </div>
    </Screen>
  );
}
