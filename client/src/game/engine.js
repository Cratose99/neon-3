import { STARTER_DECK_PLAN, REWARD_POOL, LEGENDARY_POOL } from "../data/cards.js";
import { HAND_SIZE, PLAYER_MAX_HP } from "../data/enemies.js";

export function createId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `c_${Math.random().toString(36).slice(2)}_${Date.now()}`;
}

export function instantiate(cardDef) {
  return { ...cardDef, uid: createId() };
}

export function buildStarterDeck() {
  return STARTER_DECK_PLAN.flatMap(({ card, count }) =>
    Array.from({ length: count }, () => instantiate(card))
  );
}

export function shuffle(cards) {
  const next = [...cards];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
}

export function drawToHand(deck, hand, discard, target = HAND_SIZE) {
  let pile = [...deck];
  const held = [...hand];
  let grave = [...discard];

  while (held.length < target) {
    if (pile.length === 0) {
      if (grave.length === 0) break;
      pile = shuffle(grave);
      grave = [];
    }
    held.push(pile.shift());
  }

  return { deck: pile, hand: held, discard: grave };
}

export function offerFromPool(pool, count = 3) {
  return shuffle(pool).slice(0, count).map(instantiate);
}

export function randomLegendary() {
  return instantiate(shuffle(LEGENDARY_POOL)[0]);
}

export function offerRewards(count = 3) {
  return offerFromPool(REWARD_POOL, count);
}

export function createCombat(enemy) {
  return {
    userHealth: PLAYER_MAX_HP,
    maxUserHealth: PLAYER_MAX_HP,
    userArmor: 0,
    enemyHealth: enemy.health,
    maxEnemyHealth: enemy.health,
    enemyArmor: enemy.armor,
    enemyAttack: enemy.attack,
    enemyArmorGain: enemy.armorGain,
    frozen: false,
    damageBonus: 0,
  };
}

function strikeThroughArmor(health, armor, damage) {
  if (damage <= 0) {
    return { health, armor, absorbed: 0, dealt: 0 };
  }
  if (armor >= damage) {
    return { health, armor: armor - damage, absorbed: damage, dealt: 0 };
  }
  const spill = damage - armor;
  return { health: health - spill, armor: 0, absorbed: armor, dealt: spill };
}

export function resolvePlayerCards(combat, playedCards) {
  const next = { ...combat };
  const log = [];
  let outgoing = 0;
  let recoil = 0;
  let multiplier = 1;

  playedCards.forEach((card) => {
    switch (card.effect) {
      case "attack": {
        const amount = (card.damage + next.damageBonus) * multiplier;
        outgoing += amount;
        log.push(`${card.name} // ${amount} dmg`);
        break;
      }
      case "armor": {
        next.userArmor += card.armor;
        log.push(`${card.name} // +${card.armor} armor`);
        break;
      }
      case "reckless": {
        const amount = (card.damage + next.damageBonus) * multiplier;
        outgoing += amount;
        recoil += card.selfDamage;
        log.push(`${card.name} // ${amount} dmg, ${card.selfDamage} recoil`);
        break;
      }
      case "shatter": {
        next.enemyArmor = 0;
        log.push(`${card.name} // enemy armor stripped`);
        break;
      }
      case "heal": {
        const before = next.userHealth;
        next.userHealth = Math.min(next.maxUserHealth, next.userHealth + card.heal);
        log.push(`${card.name} // repaired ${next.userHealth - before} HP`);
        break;
      }
      case "freeze": {
        next.frozen = true;
        log.push(`${card.name} // target jammed`);
        break;
      }
      case "empower": {
        next.damageBonus += card.damageMultiplier;
        log.push(`${card.name} // +${card.damageMultiplier} dmg this fight`);
        break;
      }
      default:
        break;
    }
  });

  if (outgoing > 0) {
    const hit = strikeThroughArmor(next.enemyHealth, next.enemyArmor, outgoing);
    next.enemyHealth = hit.health;
    next.enemyArmor = hit.armor;
    if (hit.absorbed) log.push(`armor ate ${hit.absorbed}`);
    if (hit.dealt) log.push(`enemy −${hit.dealt} HP`);
  }

  if (recoil > 0) {
    next.userHealth -= recoil;
    log.push(`recoil −${recoil} HP`);
  }

  return { combat: next, log };
}

export function chooseEnemyAction(enemy, frozen, rng = Math.random) {
  if (frozen) return 5;
  const roll = Math.floor(rng() * 100) + 1;
  const n = enemy.actions.length;
  if (n === 2) return roll <= 50 ? 1 : 2;
  if (n === 3) {
    if (roll <= 15) return 3;
    if (roll <= 65) return 1;
    return 2;
  }
  if (roll <= 10) return 3;
  if (roll <= 20) return 4;
  if (roll <= 60) return 1;
  return 2;
}

export function resolveEnemyAction(combat, enemy, action) {
  const next = { ...combat };
  let message = "";

  switch (action) {
    case 1: {
      const hit = strikeThroughArmor(next.userHealth, next.userArmor, next.enemyAttack);
      next.userHealth = hit.health;
      next.userArmor = hit.armor;
      message = `${enemy.name} attacked for ${next.enemyAttack}`;
      break;
    }
    case 2: {
      next.enemyArmor += next.enemyArmorGain;
      message = `${enemy.name} gained ${next.enemyArmorGain} armor`;
      break;
    }
    case 3: {
      next.enemyAttack += enemy.attackGain;
      message = `${enemy.name} overclocked (+${enemy.attackGain} attack)`;
      break;
    }
    case 4: {
      next.enemyArmorGain += enemy.additionalArmorGain;
      message = `${enemy.name} reinforced (+${enemy.additionalArmorGain} armor gain)`;
      break;
    }
    case 5:
    default: {
      next.frozen = false;
      message = `${enemy.name} is jammed and skips the turn`;
      break;
    }
  }

  return { combat: next, message };
}
