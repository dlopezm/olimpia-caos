import React from "react";
import type { AvatarExpression, AvatarPlayer } from "../../utils/avatar-utils";
import { generatePlayerAvatar } from "../../utils/avatar-utils";

interface PlayerAvatarProps {
  player: AvatarPlayer;
  expression?: AvatarExpression;
  size?: number;
  teamColor?: "light" | "dark";
  className?: string;
  onClick?: () => void;
}

/**
 * Renders a generated player avatar.
 *
 * `generatePlayerAvatar` returns a complete <svg> element with its own
 * viewBox (0 0 280 280), so it is injected into a plain wrapper rather than
 * nested inside a second <svg> — nesting it in a hardcoded 100x100 viewBox
 * cropped every face down to the top of the head.
 */
export const PlayerAvatar: React.FC<PlayerAvatarProps> = ({
  player,
  size = 100,
  teamColor,
  expression,
  className = "",
  onClick,
}) => {
  const svg = generatePlayerAvatar(player, size, teamColor, expression);

  return (
    <span
      className={`player-avatar ${className}`.trim()}
      onClick={onClick}
      style={{ cursor: onClick ? "pointer" : undefined }}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
};
