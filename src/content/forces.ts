export enum Force {
  "Storm" = "Storm",
  "Growth" = "Growth",
  "Deep" = "Deep",
  "Inferno" = "Inferno",
  "Quiet" = "Quiet",
}

// Inferno beats Quiet, Storm is the fastest but beat by Quiet
export const FORCE_ORDER = [
  Force.Storm,
  Force.Growth,
  Force.Deep,
  Force.Inferno,
  Force.Quiet,
];

export const CREATURE_ORDER = [
  "Critter",
  "Domesticate",
  "Dweller",
  "Flyer",
  "Myth",
  "Beast",
];
