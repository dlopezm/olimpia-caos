import { TEAM_LABEL } from "../../utils/team-labels";

export const resultToTitle = (result: string) => {
  switch (result) {
    case "white":
      return `Victòria ${TEAM_LABEL.light}`;
    case "dark":
      return `Victòria ${TEAM_LABEL.dark}`;
    case "draw":
      return "Empat";
    default:
      return "";
  }
};

export const resultToDescription = (result: string) => {
  switch (result) {
    case "white":
      return `L'equip ${TEAM_LABEL.light.toLowerCase()} va guanyar aquest partit`;
    case "dark":
      return `L'equip ${TEAM_LABEL.dark.toLowerCase()} va guanyar aquest partit`;
    case "draw":
      return "Aquest partit va acabar en empat";
    default:
      return "";
  }
};
