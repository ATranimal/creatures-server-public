// Next.js API route support: https://nextjs.org/docs/api-routes/introduction
import type { NextApiRequest, NextApiResponse } from "next";
import { FullTeam } from "../../src/content/animal";
import { MoveName } from "../../src/models/moves.models";
import { Force } from "../../src/content/forces";

type PrebuiltTeamsData = {
  // This is list of rooms
  teams: FullTeam[];
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<PrebuiltTeamsData>
) {
  // randomize the prebuilt teams
  const randomizedTeams = prebuiltTeams.sort(() => Math.random() - 0.5);
  res.status(200).json({ teams: randomizedTeams });
}

export const prebuiltTeams: FullTeam[] = [
  {
    name: "Poison Trap",
    description: "Slowly squeeze out your opponent's health with Venom.",
    one: {
      name: "Critter",
      hp: 3,
      moves: [
        {
          moveName: "Trap" as MoveName,
          isSeen: false,
          isDisabled: false,
        },
        {
          moveName: "Venom" as MoveName,
          isSeen: false,
          isDisabled: false,
        },
        {
          moveName: "Parry" as MoveName,
          isSeen: false,
          isDisabled: false,
        },
        {
          moveName: "Precise" as MoveName,
          isSeen: false,
          isDisabled: false,
        },
        {
          moveName: "Build" as MoveName,
          isSeen: false,
          isDisabled: false,
        },
        {
          moveName: "Fast" as MoveName,
          isSeen: false,
          isDisabled: false,
        },
      ],
      primaryForce: Force.Growth,
      secondaryForce: Force.Inferno,
      hasShifted: false,
      persistentEffects: {},
      effectExtraInfo: {},
      pos: "one",
      rage: 0,
      isSeen: false,
    },
    two: {
      name: "Flyer",
      hp: 5,
      moves: [
        {
          moveName: "Build" as MoveName,
          isSeen: false,
          isDisabled: false,
        },
        {
          moveName: "Strong" as MoveName,
          isSeen: false,
          isDisabled: false,
        },
        {
          moveName: "Fast" as MoveName,
          isSeen: false,
          isDisabled: false,
        },
        {
          moveName: "Parry" as MoveName,
          isSeen: false,
          isDisabled: false,
        },
      ],
      primaryForce: Force.Deep,
      secondaryForce: Force.Storm,
      hasShifted: false,
      persistentEffects: {},
      effectExtraInfo: {},
      pos: "two",
      rage: 0,
      isSeen: false,
    },
    three: {
      name: "Myth",
      hp: 6,
      moves: [
        {
          moveName: "Venom" as MoveName,
          isSeen: false,
          isDisabled: false,
        },
        {
          moveName: "Precise" as MoveName,
          isSeen: false,
          isDisabled: false,
        },
        {
          moveName: "Strong" as MoveName,
          isSeen: false,
          isDisabled: false,
        },
      ],
      primaryForce: Force.Inferno,
      secondaryForce: Force.Deep,
      hasShifted: false,
      persistentEffects: {},
      effectExtraInfo: {},
      pos: "three",
      rage: 0,
      isSeen: false,
    },
  },
  {
    name: "Predictions",
    description: "Do massive damage with reckless reads.",
    one: {
      name: "Domesticate",
      hp: 4.0,
      moves: [
        {
          moveName: "Build" as MoveName,
          isSeen: false,
          isDisabled: false,
          disabledReason: "",
        },
        {
          moveName: "Sabotage" as MoveName,
          isSeen: false,
          isDisabled: false,
          disabledReason: "",
        },
        {
          moveName: "Disorient" as MoveName,
          isSeen: false,
          isDisabled: false,
          disabledReason: "",
        },
        {
          moveName: "RecklessPrecise" as MoveName,
          isSeen: false,
          isDisabled: false,
          disabledReason: "",
        },
        {
          moveName: "RecklessFast" as MoveName,
          isSeen: false,
          isDisabled: false,
          disabledReason: "",
        },
      ],
      primaryForce: Force.Inferno,
      secondaryForce: Force.Growth,
      hasShifted: false,
      persistentEffects: {},
      effectExtraInfo: {},
      pos: "one",
      rage: 0,
      isSeen: false,
      isDoubleParryActive: false,
    },
    two: {
      name: "Dweller",
      hp: 5.0,
      moves: [
        {
          moveName: "Parry" as MoveName,
          isSeen: false,
          isDisabled: false,
          disabledReason: "",
        },
        {
          moveName: "RecklessStrong" as MoveName,
          isSeen: false,
          isDisabled: false,
          disabledReason: "",
        },
        {
          moveName: "RecklessFast" as MoveName,
          isSeen: false,
          isDisabled: false,
          disabledReason: "",
        },
        {
          moveName: "Break" as MoveName,
          isSeen: false,
          isDisabled: false,
          disabledReason: "",
        },
      ],
      primaryForce: Force.Growth,
      secondaryForce: Force.Storm,
      hasShifted: false,
      persistentEffects: {},
      effectExtraInfo: {},
      pos: "two",
      rage: 0,
      isSeen: false,
      isDoubleParryActive: false,
    },
    three: {
      name: "Myth",
      hp: 6.0,
      moves: [
        {
          moveName: "Sabotage" as MoveName,
          isSeen: false,
          isDisabled: false,
          disabledReason: "",
        },
        {
          moveName: "RecklessStrong" as MoveName,
          isSeen: false,
          isDisabled: false,
          disabledReason: "",
        },
        {
          moveName: "RecklessFast" as MoveName,
          isSeen: false,
          isDisabled: false,
          disabledReason: "",
        },
      ],
      primaryForce: Force.Deep,
      secondaryForce: Force.Storm,
      hasShifted: false,
      persistentEffects: {},
      effectExtraInfo: {},
      pos: "three",
      rage: 0,
      isSeen: false,
      isDoubleParryActive: false,
    },
  },
  {
    name: "Attack Rotation",
    description:
      "Use Stance Change to change attacks and give yourself the advantage.",
    one: {
      name: "Domesticate",
      hp: 4.0,
      moves: [
        {
          moveName: "Build" as MoveName,
          isSeen: false,
          isDisabled: false,
          disabledReason: "",
        },
        {
          moveName: "Mimic" as MoveName,
          isSeen: false,
          isDisabled: false,
          disabledReason: "",
        },
        {
          moveName: "Precise" as MoveName,
          isSeen: false,
          isDisabled: false,
          disabledReason: "",
        },
        {
          moveName: "Fast" as MoveName,
          isSeen: false,
          isDisabled: false,
          disabledReason: "",
        },
        {
          moveName: "Parry" as MoveName,
          isSeen: false,
          isDisabled: false,
          disabledReason: "",
        },
      ],
      primaryForce: Force.Quiet,
      secondaryForce: Force.Deep,
      hasShifted: false,
      persistentEffects: {},
      effectExtraInfo: {},
      pos: "three",
      rage: 0,
      isSeen: false,
      isDoubleParryActive: false,
    },
    two: {
      name: "Dweller",
      hp: 5.0,
      moves: [
        {
          moveName: "Break" as MoveName,
          isSeen: false,
          isDisabled: false,
          disabledReason: "",
        },
        {
          moveName: "Strong" as MoveName,
          isSeen: false,
          isDisabled: false,
          disabledReason: "",
        },
        {
          moveName: "Parry" as MoveName,
          isSeen: false,
          isDisabled: false,
          disabledReason: "",
        },
        {
          moveName: "StanceChange" as MoveName,
          isSeen: false,
          isDisabled: false,
          disabledReason: "",
        },
      ],
      primaryForce: Force.Deep,
      secondaryForce: Force.Growth,
      hasShifted: false,
      persistentEffects: {},
      effectExtraInfo: {},
      pos: "two",
      rage: 0,
      isSeen: false,
      isDoubleParryActive: false,
    },
    three: {
      name: "Beast",
      hp: 7.0,
      moves: [
        {
          moveName: "Strong" as MoveName,
          isSeen: false,
          isDisabled: false,
          disabledReason: "",
        },
        {
          moveName: "StanceChange" as MoveName,
          isSeen: false,
          isDisabled: false,
          disabledReason: "",
        },
      ],
      primaryForce: Force.Storm,
      secondaryForce: Force.Inferno,
      hasShifted: false,
      persistentEffects: {},
      effectExtraInfo: {},
      pos: "one",
      rage: 0,
      isSeen: false,
      isDoubleParryActive: false,
    },
  },
  {
    name: "Quick Strength Flyer",
    one: {
      name: "Flyer",
      hp: 5.0,
      moves: [
        {
          moveName: MoveName.RecklessStrong,
          isSeen: false,
          isDisabled: false,
          disabledReason: "",
        },
        {
          moveName: MoveName.RecklessPrecise,
          isSeen: false,
          isDisabled: false,
          disabledReason: "",
        },
        {
          moveName: MoveName.Build,
          isSeen: false,
          isDisabled: false,
          disabledReason: "",
        },
        {
          moveName: MoveName.Parry,
          isSeen: false,
          isDisabled: false,
          disabledReason: "",
        },
      ],
      primaryForce: Force.Inferno,
      secondaryForce: Force.Storm,
      hasShifted: false,
      persistentEffects: {},
      effectExtraInfo: {},
      pos: "one",

      rage: 0,
      isSeen: false,
      isDoubleParryActive: false,
    },
    two: {
      name: "Domesticate",
      hp: 4.0,
      moves: [
        {
          moveName: MoveName.Disorient,
          isSeen: false,
          isDisabled: false,
          disabledReason: "",
        },
        {
          moveName: MoveName.RecklessFast,
          isSeen: false,
          isDisabled: false,
          disabledReason: "",
        },
        {
          moveName: MoveName.Parry,
          isSeen: false,
          isDisabled: false,
          disabledReason: "",
        },
        {
          moveName: MoveName.Build,
          isSeen: false,
          isDisabled: false,
          disabledReason: "",
        },
        {
          moveName: MoveName.Precise,
          isSeen: false,
          isDisabled: false,
          disabledReason: "",
        },
      ],
      primaryForce: Force.Growth,
      secondaryForce: Force.Quiet,
      hasShifted: false,
      persistentEffects: {},
      effectExtraInfo: {},
      pos: "two",

      rage: 0,
      isSeen: false,
      isDoubleParryActive: false,
    },
    three: {
      name: "Myth",
      hp: 6.0,
      moves: [
        {
          moveName: MoveName.Sabotage,
          isSeen: false,
          isDisabled: false,
          disabledReason: "",
        },
        {
          moveName: MoveName.Precise,
          isSeen: false,
          isDisabled: false,
          disabledReason: "",
        },
        {
          moveName: MoveName.Fast,
          isSeen: false,
          isDisabled: false,
          disabledReason: "",
        },
      ],
      primaryForce: Force.Deep,
      secondaryForce: Force.Quiet,
      hasShifted: false,
      persistentEffects: {},
      effectExtraInfo: {},
      pos: "three",

      rage: 0,
      isSeen: false,
      isDoubleParryActive: false,
    },
    description:
      "You want to quickly build & forceshift with flyer, then use reckless to deal damage. You can use Myth to heal, and Domesticate to Disorient",
    unlockableMoves: ["Trap", "BloodDraw"],
  },
  {
    name: "Disorienting",
    one: {
      name: "Domesticate",
      hp: 4.0,
      moves: [
        {
          moveName: MoveName.Build,
          isSeen: false,
          isDisabled: false,
          disabledReason: "",
        },
        {
          moveName: MoveName.Sabotage,
          isSeen: false,
          isDisabled: false,
          disabledReason: "",
        },
        {
          moveName: MoveName.Disorient,
          isSeen: false,
          isDisabled: false,
          disabledReason: "",
        },
        {
          moveName: MoveName.RecklessPrecise,
          isSeen: false,
          isDisabled: false,
          disabledReason: "",
        },
        {
          moveName: MoveName.RecklessFast,
          isSeen: false,
          isDisabled: false,
          disabledReason: "",
        },
      ],
      primaryForce: Force.Inferno,
      secondaryForce: Force.Growth,
      hasShifted: false,
      persistentEffects: {},
      effectExtraInfo: {},
      pos: "one",

      rage: 0,
      isSeen: false,
      isDoubleParryActive: false,
    },
    two: {
      name: "Dweller",
      hp: 5.0,
      moves: [
        {
          moveName: MoveName.Parry,
          isSeen: false,
          isDisabled: false,
          disabledReason: "",
        },
        {
          moveName: MoveName.RecklessStrong,
          isSeen: false,
          isDisabled: false,
          disabledReason: "",
        },
        {
          moveName: MoveName.RecklessFast,
          isSeen: false,
          isDisabled: false,
          disabledReason: "",
        },
        {
          moveName: MoveName.Disorient,
          isSeen: false,
          isDisabled: false,
          disabledReason: "",
        },
      ],
      primaryForce: Force.Growth,
      secondaryForce: Force.Storm,
      hasShifted: false,
      persistentEffects: {},
      effectExtraInfo: {},
      pos: "two",

      rage: 0,
      isSeen: false,
      isDoubleParryActive: false,
    },
    three: {
      name: "Myth",
      hp: 6.0,
      moves: [
        {
          moveName: MoveName.Sabotage,
          isSeen: false,
          isDisabled: false,
          disabledReason: "",
        },
        {
          moveName: MoveName.RecklessStrong,
          isSeen: false,
          isDisabled: false,
          disabledReason: "",
        },
        {
          moveName: MoveName.RecklessFast,
          isSeen: false,
          isDisabled: false,
          disabledReason: "",
        },
      ],
      primaryForce: Force.Deep,
      secondaryForce: Force.Storm,
      hasShifted: false,
      persistentEffects: {},
      effectExtraInfo: {},
      pos: "three",

      rage: 0,
      isSeen: false,
      isDoubleParryActive: false,
    },
    description:
      "Stop your opponent's force shift with Disorient, then smash them with reckless attacks.",
  },
];
