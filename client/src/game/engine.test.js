import { describe, expect, it } from "vitest";
import { CARDS } from "../data/cards.js";
import { ENEMIES } from "../data/enemies.js";
import {
  buildStarterDeck,
  chooseEnemyAction,
  createCombat,
  drawToHand,
  resolveEnemyAction,
  resolvePlayerCards,
  shuffle,
} from "./engine.js";

const play = (combat, ...defs) =>
  resolvePlayerCards(
    combat,
    defs.map((def, i) => ({ ...def, uid: String(i) }))
  );

describe("deck helpers", () => {
  it("builds the original 10-card starter", () => {
    const deck = buildStarterDeck();
    expect(deck).toHaveLength(10);
    expect(deck.every((card) => card.uid)).toBe(true);
    expect(deck.filter((c) => c.defId === "sql-injection")).toHaveLength(4);
    expect(deck.filter((c) => c.defId === "firewall")).toHaveLength(4);
  });

  it("draws 5 and reshuffles discard when the pile is empty", () => {
    const seed = buildStarterDeck();
    const first = drawToHand(seed, [], []);
    expect(first.hand).toHaveLength(5);
    expect(first.deck).toHaveLength(5);

    const second = drawToHand([], [], first.hand);
    expect(second.hand).toHaveLength(5);
    expect(second.discard).toHaveLength(0);
  });

  it("shuffles without dropping cards", () => {
    const deck = buildStarterDeck();
    const mixed = shuffle(deck);
    expect(mixed).toHaveLength(deck.length);
    expect(mixed.map((c) => c.uid).sort()).toEqual(deck.map((c) => c.uid).sort());
  });
});

describe("player card resolution", () => {
  const combat = () => createCombat(ENEMIES[0]);

  it("resolves two copies of the same program independently", () => {
    const { combat: next } = play(combat(), CARDS.sqlInjection, CARDS.sqlInjection);
    expect(next.enemyHealth).toBe(40);
  });

  it("applies armor and damage in the same turn", () => {
    const { combat: next } = play(combat(), CARDS.firewall, CARDS.sqlInjection);
    expect(next.userArmor).toBe(3);
    expect(next.enemyHealth).toBe(45);
  });

  it("routes damage through enemy armor then HP", () => {
    const start = { ...combat(), enemyArmor: 3 };
    const { combat: next } = play(start, CARDS.sqlInjection);
    expect(next.enemyArmor).toBe(0);
    expect(next.enemyHealth).toBe(48);
  });

  it("heals without being overwritten by later recoil math", () => {
    const start = { ...combat(), userHealth: 80 };
    const { combat: next } = play(start, CARDS.serverBackup, CARDS.bufferOverrun);
    expect(next.userHealth).toBe(86);
    expect(next.enemyHealth).toBe(40);
  });

  it("strips armor before a following attack in play order", () => {
    const start = { ...combat(), enemyArmor: 20 };
    const { combat: next } = play(start, CARDS.bruteForce, CARDS.sqlInjection);
    expect(next.enemyArmor).toBe(0);
    expect(next.enemyHealth).toBe(45);
  });

  it("jams the enemy and stacks RAM bonus for the fight", () => {
    const { combat: next } = play(combat(), CARDS.jammer, CARDS.ramIncrease);
    expect(next.frozen).toBe(true);
    expect(next.damageBonus).toBe(1);

    const follow = play(next, CARDS.sqlInjection);
    expect(follow.combat.enemyHealth).toBe(44);
  });

  it("caps repairs at max HP", () => {
    const { combat: next } = play(combat(), CARDS.serverBackup);
    expect(next.userHealth).toBe(100);
  });
});

describe("enemy AI", () => {
  it("skips when jammed", () => {
    expect(chooseEnemyAction(ENEMIES[0], true, () => 0)).toBe(5);
  });

  it("uses original 2-action weights", () => {
    expect(chooseEnemyAction(ENEMIES[0], false, () => 0.49)).toBe(1);
    expect(chooseEnemyAction(ENEMIES[0], false, () => 0.5)).toBe(2);
  });

  it("applies attack through player armor", () => {
    const start = { ...createCombat(ENEMIES[0]), userArmor: 3 };
    const { combat: next, message } = resolveEnemyAction(start, ENEMIES[0], 1);
    expect(next.userArmor).toBe(0);
    expect(next.userHealth).toBe(96);
    expect(message).toMatch(/attacked for 7/);
  });

  it("grows attack and armor gain on later actions", () => {
    const start = createCombat(ENEMIES[2]);
    const overclock = resolveEnemyAction(start, ENEMIES[2], 3);
    expect(overclock.combat.enemyAttack).toBe(15);
    const reinforce = resolveEnemyAction(overclock.combat, ENEMIES[2], 4);
    expect(reinforce.combat.enemyArmorGain).toBe(11);
  });

  it("clears the jam flag on a skipped turn", () => {
    const start = { ...createCombat(ENEMIES[0]), frozen: true };
    const { combat: next } = resolveEnemyAction(start, ENEMIES[0], 5);
    expect(next.frozen).toBe(false);
  });
});
