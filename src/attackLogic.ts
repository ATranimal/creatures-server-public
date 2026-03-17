import { FullAnimal } from "./content/animal";
import { Effect } from "./content/effects";
import { GameState } from "./models/gameState.models";
import {
  AnimationType,
  BattleAnimations,
  MoveName,
  SelectedCommandMove,
} from "./models/moves.models";
import { ChallengeType } from "./models/challenges.models";
import {
  EquipmentBuffsTypes,
  EquipmentNerfsTypes,
} from "./content/singlePlayer/equipment";
import {
  didWeOverpower,
  didWeTie,
  doesTieDamage,
  getCommandMove,
  hasEffect,
  isAttacking,
  removeEffect,
} from "./battleMoveLogic";

export const handleAttackLogic = ({
  gameState,
  yourMove,
  theirMove,
  yourAnimal,
  theirAnimal,
  battleAnimations,
  baseDamage = 1,
}: {
  gameState: GameState;
  yourMove: SelectedCommandMove;
  theirMove: SelectedCommandMove;
  yourAnimal: FullAnimal;
  theirAnimal: FullAnimal;
  battleAnimations: BattleAnimations[];
  baseDamage?: number;
}): {
  isOverpowering: boolean;
  isDamaging: boolean;
  isUnopposed: boolean;
  isNeutralized: boolean;
  damage: number;
} => {
  let isOverpowering = false;
  let isDamaging = false;
  let isUnopposed = false;
  let isNeutralized = false;
  let damage = baseDamage ?? 1;
  let recoilAnimationAdded = true;

  const yourCommandMove = getCommandMove(yourAnimal, yourMove.moveName);
  const theirCommandMove = getCommandMove(theirAnimal, theirMove.moveName);

  //TODO: Throw error?
  if (!yourCommandMove || !theirCommandMove)
    return {
      isOverpowering,
      isDamaging,
      isUnopposed,
      isNeutralized,
      damage,
    };

  // Handle basic RPS logic
  if (isAttacking(theirCommandMove.name as MoveName)) {
    isOverpowering = !!didWeOverpower(
      yourCommandMove.name as MoveName,
      theirCommandMove.name as MoveName,
    );

    isDamaging =
      isOverpowering ||
      !!doesTieDamage(
        yourCommandMove.name as MoveName,
        theirCommandMove.name as MoveName,
      );
  } else if (theirCommandMove.name.includes(MoveName.Parry)) {
    if ((yourCommandMove.name as MoveName) === MoveName.Backstab) {
      isDamaging = true;
      damage = 2;
    } else {
      isDamaging = false;
    }
  } else if (
    (yourCommandMove.name as MoveName) === MoveName.Backstab &&
    (theirCommandMove.name as MoveName) === MoveName.Backstab
  ) {
  } else {
    isUnopposed = true;
    isDamaging = true;
  }

  // Handle your tokens that effect if attack will happen
  if (hasEffect(yourAnimal, Effect["Charge Token"])) {
    isOverpowering = false;
    isDamaging = true;
    removeEffect(yourAnimal, Effect["Charge Token"], battleAnimations);
  } else if (hasEffect(yourAnimal, Effect["Sure-Fire Hit Token"])) {
    isDamaging = true;

    removeEffect(yourAnimal, Effect["Sure-Fire Hit Token"], battleAnimations);
  }

  if (isDamaging) {
    // Handle their defensive effects / tokens
    if (
      (theirCommandMove.name === MoveName.ForceShiftMinor ||
        theirCommandMove.name === MoveName.ForceShiftMajor) &&
      theirAnimal.name === "Critter"
    ) {
      isDamaging = false;
      damage = 0;
    } else if (hasEffect(theirAnimal, Effect["Cocoon"]) && isDamaging) {
      isDamaging = false;
      damage = 0;
      removeEffect(theirAnimal, Effect["Cocoon"], battleAnimations);
    }

    // Handle damage amount tokens
    if (isDamaging) {
      if (hasEffect(theirAnimal, Effect["Shield Token"])) {
        damage -= 0.5;
        removeEffect(theirAnimal, Effect["Shield Token"], battleAnimations);
      }

      if (hasEffect(yourAnimal, Effect["Strength Token"])) {
        damage += 0.5;
        removeEffect(yourAnimal, Effect["Strength Token"], battleAnimations);
      }

      if (hasEffect(yourAnimal, Effect["Permanent Strength Token"])) {
        damage += 0.5;
      }

      if (
        yourAnimal.equipment &&
        yourAnimal.equipment.some((eq) =>
          eq.components.some(
            (c) => c.type === EquipmentBuffsTypes["Plus05Damage"],
          ),
        )
      ) {
        damage += 0.5;
      }
      if (
        yourAnimal.equipment &&
        yourAnimal.equipment.some((eq) =>
          eq.components.some(
            (c) => c.type === EquipmentNerfsTypes["Minus05Damage"],
          ),
        )
      ) {
        damage += 0.5;
      }

      if (hasEffect(yourAnimal, Effect["Weak Token"])) {
        damage -= 0.5;
        removeEffect(yourAnimal, Effect["Weak Token"], battleAnimations);
      }

      if (hasEffect(yourAnimal, Effect["Neutralized Token"])) {
        isNeutralized = true;
        removeEffect(yourAnimal, Effect["Neutralized Token"], battleAnimations);
      }

      if (isOverpowering) {
        battleAnimations.push({
          animationType: AnimationType.Overpower,
          playerPosition: yourAnimal.player ?? "one",
          effectDesc: `${yourAnimal.name} overpowered ${theirAnimal.name}.`,
        });
      }

      // recoil challenge
      if (
        gameState.challenges?.some(
          (challenge) => challenge.type === ChallengeType.StormRecoilOnTies,
        ) &&
        didWeTie(
          yourCommandMove.name as MoveName,
          theirCommandMove.name as MoveName,
        ) &&
        yourAnimal.player === "one"
      ) {
        yourAnimal.hp -= 0.5;
        if (!recoilAnimationAdded) {
          recoilAnimationAdded = true;

          battleAnimations.push({
            animationType: AnimationType.LoseHP,
            playerPosition: yourAnimal.player ?? "one",
            damage: damage,
            effectDesc: `${yourAnimal.name} took 0.5 recoil damage from Storm Regional Effect`,
          });
        }
      }

      // if you haev a weak token and they have a shield token they take 0 damage?
      // so if you have a recoil token does it damage you ?
      if (damage != 0 && hasEffect(yourAnimal, Effect["Recoil Token"])) {
        yourAnimal.hp -= 0.5;
        yourAnimal.hp = Math.max(yourAnimal.hp, 0);

        if (!recoilAnimationAdded) {
          recoilAnimationAdded = true;

          battleAnimations.push({
            animationType: AnimationType.LoseHP,
            playerPosition: yourAnimal.player ?? "one",
            damage: damage,
            effectDesc: `${yourAnimal.name} took 0.5 recoil damage from Recoil Token.`,
          });
        }
      }

      theirAnimal.hp -= damage;
      theirAnimal.hp = Math.max(theirAnimal.hp, 0);
    }

    if (yourCommandMove.name === "Struggle") {
      yourAnimal.hp -= 1;
      yourAnimal.hp = Math.max(yourAnimal.hp, 0);
    }

    if (damage !== 0) {
      battleAnimations.push({
        animationType: AnimationType.DealDamage,
        playerPosition: yourAnimal.player ?? "one",
        damage: damage,
        effectDesc: `${theirAnimal.name} took ${damage} damage from hit.`,
      });
    }
  } else {
    battleAnimations.pop();
  }

  if (yourCommandMove.name.includes("Reckless")) {
    yourAnimal.hp -= 0.5;
    yourAnimal.hp = Math.max(yourAnimal.hp, 0);
    if (!recoilAnimationAdded) {
      recoilAnimationAdded = true;

      battleAnimations.push({
        animationType: AnimationType.LoseHP,
        playerPosition: yourAnimal.player ?? "one",
        damage: damage,
        effectDesc: `${yourAnimal.name} took 0.5 recoil damage from using Reckless.`,
      });
    }
  }

  return {
    isOverpowering,
    isDamaging,
    isUnopposed,
    isNeutralized,
    damage,
  };
};
