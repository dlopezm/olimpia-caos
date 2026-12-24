import { createAvatar } from "@dicebear/core";
import { avataaars } from "@dicebear/collection";
import { Player } from "../data/players";

export type AvatarExpression = "neutral" | "smile" | "wink";
export type AvatarPlayer = Pick<Player, "name" | "avatar">;

export const generatePlayerAvatar = (
  player: AvatarPlayer,
  size: number = 100,
  teamColor?: "light" | "dark",
  expression: AvatarExpression = "neutral",
) => {
  const avatar = createAvatar(avataaars, {
    seed: player.name,
    size,
    radius: size / 2,
    flip: teamColor === "dark",
    facialHairProbability: 100,
    accessoriesProbability: 100,
    eyes: [expression === "wink" ? "wink" : "default"],
    eyebrows: ["default"],
    clothing: ["shirtVNeck"],
    clothesColor: [
      teamColor === "light"
        ? "FFFFFF"
        : teamColor === "dark"
          ? "000000"
          : "FFFFFF",
    ],
    mouth: [expression === "neutral" ? "serious" : "smile"],
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    top: player.avatar?.hair ? [player.avatar.hair as any] : [],
    hairColor: player.avatar?.hairColor ? [player.avatar.hairColor] : [],
    facialHair: player.avatar?.facialHair
      ? // eslint-disable-next-line @typescript-eslint/no-explicit-any
        [player.avatar.facialHair as any]
      : [],
    facialHairColor: player.avatar?.facialHairColor
      ? [player.avatar.facialHairColor]
      : [],
    accessories: player.avatar?.accessories
      ? // eslint-disable-next-line @typescript-eslint/no-explicit-any
        [player.avatar.accessories as any]
      : [],
    accessoriesColor: player.avatar?.accessoriesColor
      ? [player.avatar.accessoriesColor]
      : [],
    skinColor: player.avatar?.skinColor
      ? [player.avatar.skinColor]
      : ["c4c4c4"],
  });

  return avatar.toString();
};
