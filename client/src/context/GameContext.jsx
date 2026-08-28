import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { ENEMIES } from "../data/enemies.js";
import { buildStarterDeck } from "../game/engine.js";
import { clearRun, loadRun, persistRun } from "../game/save.js";

const GameContext = createContext(null);

export function GameProvider({ children }) {
  const [run, setRun] = useState(() => loadRun());

  const commit = useCallback((next) => {
    if (next) persistRun(next);
    else clearRun();
    setRun(next);
    return next;
  }, []);

  const startRun = useCallback(
    (runnerName) =>
      commit({
        runnerName: runnerName.trim() || "Thomas S.",
        winCount: 0,
        deck: buildStarterDeck(),
        awaitingReward: false,
        startedAt: Date.now(),
      }),
    [commit]
  );

  const addToDeck = useCallback((cards) => {
    setRun((prev) => {
      if (!prev) return prev;
      const next = { ...prev, deck: [...prev.deck, ...cards] };
      persistRun(next);
      return next;
    });
  }, []);

  const completeBattle = useCallback(() => {
    if (!run) return { finished: true, winCount: 0 };
    const winCount = run.winCount + 1;
    const finished = winCount >= ENEMIES.length;
    commit({
      ...run,
      winCount,
      awaitingReward: !finished,
    });
    return { finished, winCount };
  }, [commit, run]);

  const finishRewards = useCallback(() => {
    if (!run) return;
    commit({ ...run, awaitingReward: false });
  }, [commit, run]);

  const endRun = useCallback(() => {
    commit(null);
  }, [commit]);

  const value = useMemo(
    () => ({
      run,
      hasSave: Boolean(run) && run.winCount < ENEMIES.length,
      enemy: run ? ENEMIES[Math.min(run.winCount, ENEMIES.length - 1)] : null,
      startRun,
      addToDeck,
      completeBattle,
      finishRewards,
      endRun,
    }),
    [run, startRun, addToDeck, completeBattle, finishRewards, endRun]
  );

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error("useGame must be used inside GameProvider");
  return ctx;
}
