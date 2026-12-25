import { createAvatar } from "@dicebear/core";
import { avataaars } from "@dicebear/collection";
import { Player } from "../data/players";

export type AvatarExpression =
  | "neutral"
  | "slightSmile"
  | "smile"
  | "sideGlance"
  | "beaming"
  | "wink";
export type AvatarPlayer = Pick<Player, "name" | "avatar">;

export const generatePlayerAvatar = (
  player: AvatarPlayer,
  size: number = 100,
  teamColor?: "light" | "dark",
  expression: AvatarExpression = "neutral",
) => {
  // DiceBear treats an empty colour palette as transparent, even when a
  // hairstyle or beard is explicitly selected in the player profile.
  const hairColor = player.avatar?.hairColor || "2c1b18";
  const avatar = createAvatar(avataaars, {
    seed: player.name,
    size,
    radius: size / 2,
    flip: teamColor === "dark",
    facialHairProbability: 100,
    accessoriesProbability: 100,
    eyes: [
      expression === "beaming"
        ? "happy"
        : expression === "wink"
          ? "wink"
          : expression === "sideGlance"
            ? "side"
            : "default",
    ],
    eyebrows: ["default"],
    clothing: ["shirtVNeck"],
    clothesColor: [
      teamColor === "light"
        ? "FFFFFF"
        : teamColor === "dark"
          ? "000000"
          : "FFFFFF",
    ],
    mouth: [
      expression === "neutral" || expression === "sideGlance"
        ? "serious"
        : expression === "slightSmile"
          ? "twinkle"
          : "smile",
    ],
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    top: player.avatar?.hair ? [player.avatar.hair as any] : [],
    hairColor: [hairColor],
    facialHair: player.avatar?.facialHair
      ? // eslint-disable-next-line @typescript-eslint/no-explicit-any
        [player.avatar.facialHair as any]
      : [],
    facialHairColor: [player.avatar?.facialHairColor || hairColor],
    accessories: player.avatar?.accessories
      ? // eslint-disable-next-line @typescript-eslint/no-explicit-any
        [player.avatar.accessories as any]
      : [],
    accessoriesColor:
      player.avatar?.accessories === "sunglasses"
        ? [player.avatar.accessoriesColor || "000000"]
        : player.avatar?.accessoriesColor
          ? [player.avatar.accessoriesColor]
          : [],
    skinColor: player.avatar?.skinColor
      ? [player.avatar.skinColor]
      : ["c4c4c4"],
  });

  const svg = avatar.toString();
  if (player.avatar?.accessories !== "sunglasses") return svg;
  // DiceBear draws a translucent lens immediately before each reflection.
  // Ink both lenses and keep a small charcoal highlight in inline and exported SVGs.
  return svg.replace(
    /fill="#000" fill-opacity="\.7"\/>(<path [^>]+?)fill="url\(#accessoriesSunglasses-[ab]\)" style="mix-blend-mode:screen"/g,
    'fill="#080808"/>$1fill="#252525"',
  );
};
