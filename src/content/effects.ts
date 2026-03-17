export enum Effect {
  "Cocoon" = "Cocoon",
  "Charge Token" = "Charge Token",
  "Shield Token" = "Shield Token",
  "Strength Token" = "Strength Token",
  "Sure-Fire Hit Token" = "Sure-Fire Hit Token",
  "Parryless Token" = "Parryless Token",
  "Neutralized Token" = "Neutralized Token",
  "Calm Token" = "Calm Token",
  "Angry Token" = "Angry Token",
  "Power-Up Token" = "Power-Up Token",
  "Permanent Strength Token" = "Permanent Strength Token",
  "Strong Disabled" = "Strong Disabled",
  "Precise Disabled" = "Precise Disabled",
  "Fast Disabled" = "Fast Disabled",
  "Triplicate Token" = "Triplicate Token",
  "Recoil Token" = "Recoil Token",
  "Weak Token" = "Weak Token",
  "Venom" = "Venom",
  "Trap" = "Trap",
}

// new sa flow
// 1. add one here
// 2. add to moves.utils.ts in move resolution
// 3. add to secondary action modal
// 4. add to secondary action automation

export enum SecondaryActionEffects {
  // "Quiet-Parry" = "Quiet-Parry",
  // "Quiet-Build" = "Quiet-Build",
  // "Deep-Assist" = "Deep-Assist",
  // "Inferno-Assist" = "Inferno-Assist",
  // "Inferno-Sabotage" = "Inferno-Sabotage",
  // "Quiet-Sabotage" = "Quiet-Sabotage",
  // Ultra simplified
  "Faint" = "Faint",
  "Domesticate-Minor" = "Domesticate-Minor",
  "Dweller-Minor" = "Dweller-Minor",
  "Myth-Minor" = "Myth-Minor",
  "Myth-Major" = "Myth-Major",
  "Beast-Minor" = "Beast-Minor",
  "GiveTakeToken" = "GiveTakeToken",
  "GiveTakeTokenActive" = "GiveTakeTokenActive",
  "GiveTakeTokenBench" = "GiveTakeTokenBench",
  "StanceChange" = "StanceChange",
  "BloodDraw" = "BloodDraw",
}

export enum Decay {
  "onNextTurn" = "onNextTurn",
  "onSwitch" = "onSwitch",
  "onShift" = "onShift",
  "onUse" = "onUse",
  "onAttack" = "onAttack",
  "onAttacked" = "onAttacked",
  "passOn" = "passOn",
  "passOnOnAttacked" = "passOnOnAttacked",
  "onXTurns" = "onXTurns",
  "onTokenGrant" = "onTokenGrant",
  "manual" = "manual", // will manually handle this
}

interface EffectDefinition {
  label: string;
  decays: Decay;
  desc: string;
  isBuff: boolean;
  isConsumable: boolean;
  isUnmoveable?: boolean; // for cocoon, not stacking
  hasExtraInfo?: boolean;
}

export const EFFECTS: Record<Effect, EffectDefinition> = {
  [Effect["Cocoon"]]: {
    label: "Cocoon",
    desc: "Protects the team from damage and debuffs.",
    decays: Decay.passOnOnAttacked,
    // shouldn't be removed!
    isBuff: true,
    isConsumable: true,
    isUnmoveable: true,
  },
  [Effect["Charge Token"]]: {
    desc: "Beast's next attack cannot be overpowered or parried, but cannot overpower",
    label: "Charge Token",
    decays: Decay.onAttack,
    isBuff: true,
    isConsumable: true,
  },
  // BUFFS
  [Effect["Shield Token"]]: {
    label: "Shield Token",
    desc: "Take -0.5 Damage Next Attack",
    decays: Decay.onAttacked,
    isBuff: true,
    isConsumable: true,
  },
  [Effect["Strength Token"]]: {
    label: "Strength Token",
    desc: "Next attack will do +0.5 damage.",
    decays: Decay.onAttack,
    isBuff: true,
    isConsumable: true,
  },
  [Effect["Permanent Strength Token"]]: {
    desc: "This creature has +0.5 Damage from Power-Up Token",
    label: "Permanent Strength Token",
    decays: Decay.manual,
    isBuff: true,
    isConsumable: false,
  },
  [Effect["Power-Up Token"]]: {
    desc: "If this creature force shifts while holding this token, gain a permament +1 strength token.",
    label: "Power-Up Token",
    decays: Decay.manual,
    isBuff: true,
    isConsumable: false,
  },
  [Effect["Sure-Fire Hit Token"]]: {
    label: "Sure-Fire Hit Token",
    desc: "Next Attack will damage, even if Overpowered or Parried.",
    decays: Decay.onAttack,
    isBuff: true,
    isConsumable: true,
  },
  // DE BUFFS
  [Effect["Angry Token"]]: {
    desc: "This creature has a double chance to gain rage.",
    label: "Angry Token",
    decays: Decay.onSwitch,
    isBuff: false,
    isConsumable: false,
  },
  [Effect["Calm Token"]]: {
    label: "Calm Token",
    desc: "This creature has a halved chance to gain rage.",
    decays: Decay.onSwitch,
    isBuff: false,
    isConsumable: false,
  },
  [Effect["Parryless Token"]]: {
    label: "Parryless Token",
    desc: "This creature cannot parry.",
    decays: Decay.onSwitch,
    isBuff: false,
    isConsumable: false,
  },
  [Effect["Neutralized Token"]]: {
    label: "Neutralized Token",
    desc: "This creature's attack and parry have no extra effects.",
    decays: Decay.onSwitch,
    isBuff: false,
    isConsumable: false,
  },
  [Effect["Strong Disabled"]]: {
    label: "Strong Disabled",
    desc: "This creature's Strong attack is disabled by Inferno's attack or parry ability.",
    decays: Decay.onSwitch,
    isBuff: false,
    isConsumable: false,
  },
  [Effect["Precise Disabled"]]: {
    label: "Precise Disabled",
    desc: "This creature's Precise attack is disabled by Inferno's attack or parry ability.",
    decays: Decay.onSwitch,
    isBuff: false,
    isConsumable: false,
  },
  [Effect["Fast Disabled"]]: {
    label: "Fast Disabled",
    desc: "This creature's Fast attack is disabled by Inferno's attack or parry ability.",
    decays: Decay.onSwitch,
    isBuff: false,
    isConsumable: false,
  },
  [Effect["Triplicate Token"]]: {
    label: "Triplicate Token",
    desc: "The next token this creature grants will grant 3 stacks.",
    decays: Decay.onTokenGrant,
    isBuff: true,
    isConsumable: true,
  },
  [Effect["Weak Token"]]: {
    label: "Fast Disabled",
    desc: "Your next attack only deals 0.5 damage.",
    decays: Decay.onAttack,
    isBuff: false,
    isConsumable: true,
  },
  [Effect["Recoil Token"]]: {
    label: "Recoil Token",
    desc: "Whenever you deal damage, lose 0.5 HP.",
    decays: Decay.onSwitch,
    isBuff: false,
    isConsumable: false,
  },
  [Effect["Venom"]]: {
    label: "Venom",
    desc: "This creature takes 0.5 damage every 2 turns.",
    decays: Decay.onSwitch,
    isBuff: false,
    isConsumable: false,
    hasExtraInfo: true,
  },
  [Effect["Trap"]]: {
    label: "Trap",
    desc: "This creature cannot switch for 2 turns.",
    decays: Decay.onXTurns,
    isBuff: false,
    isConsumable: false,
    hasExtraInfo: true,
  },
};
