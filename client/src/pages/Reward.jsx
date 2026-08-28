import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Card from "../components/Card.jsx";
import Screen from "../components/Screen.jsx";
import { useGame } from "../context/GameContext.jsx";
import { offerRewards, randomLegendary } from "../game/engine.js";

export default function Reward() {
  const { run, addToDeck, finishRewards } = useGame();
  const navigate = useNavigate();
  const [step, setStep] = useState("legendary");
  const [legendary] = useState(() => randomLegendary());
  const [picks, setPicks] = useState([]);
  const [offerKey, setOfferKey] = useState(0);
  const offers = useMemo(() => offerRewards(3), [offerKey]);

  useEffect(() => {
    if (!run) navigate("/");
  }, [navigate, run]);

  if (!run) return null;

  const takeLegendary = () => {
    addToDeck([legendary]);
    setStep("draft");
  };

  const takeReward = (card) => {
    const next = [...picks, card];
    addToDeck([card]);
    setPicks(next);
    if (next.length >= 3) setStep("done");
    else setOfferKey((k) => k + 1);
  };

  return (
    <Screen bg="/backgrounds/award.jpg" dim={0.68}>
      <div className="reward-layout">
        {step === "legendary" ? (
          <>
            <p className="kicker">Loot drop</p>
            <h1>One legendary program</h1>
            <p className="lede">It hits the deck the moment you claim it.</p>
            <div className="card-row">
              <Card card={legendary} onClick={takeLegendary} />
            </div>
            <button className="btn btn-primary" type="button" onClick={takeLegendary}>
              Claim legendary
            </button>
          </>
        ) : null}

        {step === "draft" ? (
          <>
            <p className="kicker">Upgrade {picks.length + 1}/3</p>
            <h1>Draft a card</h1>
            <p className="lede">Three more programs. Pick the one that keeps you alive.</p>
            <div className="card-row">
              {offers.map((card) => (
                <Card key={card.uid} card={card} onClick={() => takeReward(card)} />
              ))}
            </div>
          </>
        ) : null}

        {step === "done" ? (
          <>
            <p className="kicker">Deck patched</p>
            <h1>You are still in the rain.</h1>
            <p className="lede">
              {run.deck.length} programs loaded. Next hunter already knows your route.
            </p>
            <button
              className="btn btn-primary"
              type="button"
              onClick={() => {
                finishRewards();
                navigate("/battle");
              }}
            >
              Continue the run
            </button>
          </>
        ) : null}
      </div>
    </Screen>
  );
}
