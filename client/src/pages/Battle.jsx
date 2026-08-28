import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import deathSprite from "../assets/death.gif";
import fireSprite from "../assets/fire.gif";
import idleSprite from "../assets/idle.gif";
import playerSprite from "../assets/player.png";
import Card from "../components/Card.jsx";
import Screen from "../components/Screen.jsx";
import StatBar from "../components/StatBar.jsx";
import { useGame } from "../context/GameContext.jsx";
import { ENEMIES, MAX_PLAY_PER_TURN } from "../data/enemies.js";
import {
  chooseEnemyAction,
  createCombat,
  drawToHand,
  resolveEnemyAction,
  resolvePlayerCards,
  shuffle,
} from "../game/engine.js";

const SPRITES = { idle: idleSprite, attack: fireSprite, death: deathSprite };

export default function Battle() {
  const { run, completeBattle } = useGame();
  const navigate = useNavigate();
  const sector = useRef(run?.winCount);
  const enemy = Number.isInteger(sector.current) ? ENEMIES[sector.current] : null;
  const timers = useRef([]);
  const busy = useRef(false);
  const table = useRef({ deck: [], hand: [], discard: [], playArea: [] });

  const [combat, setCombat] = useState(null);
  const [deck, setDeck] = useState([]);
  const [hand, setHand] = useState([]);
  const [discard, setDiscard] = useState([]);
  const [playArea, setPlayArea] = useState([]);
  const [phase, setPhase] = useState("player");
  const [log, setLog] = useState([]);
  const [sprite, setSprite] = useState("idle");

  const syncTable = (next) => {
    table.current = { ...table.current, ...next };
    if ("deck" in next) setDeck(next.deck);
    if ("hand" in next) setHand(next.hand);
    if ("discard" in next) setDiscard(next.discard);
    if ("playArea" in next) setPlayArea(next.playArea);
  };

  useEffect(() => {
    if (!run || !enemy) {
      navigate("/");
      return undefined;
    }
    const drawn = drawToHand(shuffle(run.deck), [], []);
    setCombat(createCombat(enemy));
    syncTable({
      deck: drawn.deck,
      hand: drawn.hand,
      discard: drawn.discard,
      playArea: [],
    });
    setPhase("player");
    setSprite("idle");
    setLog([`>> contact: ${enemy.name} // ${enemy.title}`]);
    busy.current = false;
    return () => {
      timers.current.forEach((id) => window.clearTimeout(id));
      timers.current = [];
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- snapshot this fight on mount
  }, []);

  const later = (ms, fn) => {
    const id = window.setTimeout(fn, ms);
    timers.current.push(id);
  };

  const playFromHand = (uid) => {
    if (phase !== "player") return;
    const { hand: held, playArea: played } = table.current;
    if (played.length >= MAX_PLAY_PER_TURN || played.some((card) => card.uid === uid)) return;
    const card = held.find((item) => item.uid === uid);
    if (!card) return;
    syncTable({
      hand: held.filter((item) => item.uid !== uid),
      playArea: [...played, card],
    });
  };

  const bounceToHand = (uid) => {
    if (phase !== "player") return;
    const { hand: held, playArea: played } = table.current;
    const card = played.find((item) => item.uid === uid);
    if (!card) return;
    syncTable({
      playArea: played.filter((item) => item.uid !== uid),
      hand: [...held, card],
    });
  };

  const finishFight = (won) => {
    if (won) {
      const { finished } = completeBattle();
      navigate(finished ? "/victory" : "/reward");
      return;
    }
    navigate("/defeat");
  };

  const endTurn = () => {
    if (phase !== "player" || busy.current || !combat) return;
    busy.current = true;
    setPhase("resolving");

    const spent = table.current.playArea;
    const leftoverHand = table.current.hand;
    const leftoverDeck = table.current.deck;
    const leftoverDiscard = table.current.discard;
    const { combat: afterPlayer, log: playerLog } = resolvePlayerCards(combat, spent);
    setCombat(afterPlayer);
    setLog((lines) => [...playerLog, ...lines].slice(0, 16));

    later(400, () => {
      if (afterPlayer.enemyHealth <= 0) {
        setSprite("death");
        later(1100, () => finishFight(true));
        return;
      }
      if (afterPlayer.userHealth <= 0) {
        later(400, () => finishFight(false));
        return;
      }

      setPhase("enemy");
      setSprite("attack");
      const action = chooseEnemyAction(enemy, afterPlayer.frozen);
      const { combat: afterEnemy, message } = resolveEnemyAction(afterPlayer, enemy, action);

      later(1100, () => {
        setCombat(afterEnemy);
        setLog((lines) => [message, ...lines].slice(0, 16));
        setSprite("idle");

        if (afterEnemy.userHealth <= 0) {
          later(500, () => finishFight(false));
          return;
        }

        const drawn = drawToHand(leftoverDeck, leftoverHand, [...leftoverDiscard, ...spent]);
        syncTable({
          deck: drawn.deck,
          hand: drawn.hand,
          discard: drawn.discard,
          playArea: [],
        });
        setPhase("player");
        busy.current = false;
      });
    });
  };

  if (!run || !enemy || !combat) return null;

  const locked = phase !== "player";

  return (
    <Screen bg="/backgrounds/raina.gif" dim={0.42} rain className="battle-screen">
      <div className="battle-layout">
        <header className="battle-top">
          <div>
            <p className="kicker">
              Sector {sector.current + 1}/4 // {run.runnerName}
            </p>
            <h2>{enemy.name}</h2>
            <p className="muted">{enemy.title} — {enemy.text}</p>
          </div>
          <button className="btn btn-primary" type="button" disabled={locked} onClick={endTurn}>
            {phase === "enemy" ? "Enemy turn" : "End turn"}
          </button>
        </header>

        <section className="arena">
          <div className="fighter fighter-player">
            <StatBar label={run.runnerName} value={combat.userHealth} max={combat.maxUserHealth} armor={combat.userArmor} />
            <img className="sprite player-sprite" src={playerSprite} alt="" />
            <div className="chips">
              {combat.damageBonus > 0 ? <span className="chip gold">+{combat.damageBonus} DMG</span> : null}
              {combat.userArmor > 0 ? <span className="chip cyan">{combat.userArmor} ARM</span> : null}
            </div>
          </div>

          <div className="terminal">
            {log.map((line, i) => (
              <p key={`${line}-${i}`}>{line}</p>
            ))}
          </div>

          <div className="fighter fighter-enemy">
            <StatBar
              label={enemy.name}
              value={combat.enemyHealth}
              max={combat.maxEnemyHealth}
              armor={combat.enemyArmor}
              tone="enemy"
            />
            <img className={`sprite enemy-sprite is-${sprite}`} src={SPRITES[sprite]} alt="" />
            <div className="chips">
              {combat.frozen ? <span className="chip blue">JAMMED</span> : null}
              <span className="chip magenta">{combat.enemyAttack} ATK</span>
              {combat.enemyArmor > 0 ? <span className="chip cyan">{combat.enemyArmor} ARM</span> : null}
            </div>
          </div>
        </section>

        <section className="play-zone">
          <p className="zone-label">Play zone — {playArea.length}/{MAX_PLAY_PER_TURN}</p>
          <div className="card-row play-row">
            {playArea.length ? (
              playArea.map((card) => (
                <Card
                  key={card.uid}
                  card={card}
                  selected
                  onClick={locked ? undefined : () => bounceToHand(card.uid)}
                />
              ))
            ) : (
              <p className="muted">Choose up to two programs from your hand.</p>
            )}
          </div>
        </section>

        <section className="hand-zone">
          <div className="zone-meta">
            <p className="zone-label">Hand</p>
            <p className="muted">
              Deck {deck.length} · Discard {discard.length}
            </p>
          </div>
          <div className="card-row hand-row">
            {hand.map((card) => (
              <Card
                key={card.uid}
                card={card}
                onClick={locked ? undefined : () => playFromHand(card.uid)}
              />
            ))}
          </div>
        </section>
      </div>
    </Screen>
  );
}
