import React, { ReactNode, useState } from "react";

import { BaseView } from "./BaseView";
import { Icon } from "./Icon";
import { Span } from "./Text";
import { hash } from "./hash";
import { JSS, Size, cssVar } from "./jss";

export type AvatarSize = "small" | "medium" | "large";

export interface AvatarProps {
  name: string;
  src?: string;
  size?: AvatarSize;
  badge?: ReactNode;
  jss?: JSS;
}

const dimensions: Record<AvatarSize, number> = {
  small: 24,
  medium: 34,
  large: 48,
};

const textSizes: Record<AvatarSize, Size> = {
  small: "small",
  medium: "medium",
  large: "large",
};

function normalizeName(name: string): string {
  return name.normalize("NFKC").trim();
}

function getInitial(name: string): string | null {
  const normalized = normalizeName(name);
  if (normalized === "") return null;

  const meaningfulCharacter = normalized.match(/[\p{L}\p{N}]/u)?.[0];
  const character = meaningfulCharacter ?? Array.from(normalized)[0];
  return Array.from(character.toLocaleUpperCase())[0] ?? null;
}

const avatarRings = [
  cssVar("--highlight"),
  "light-dark(rgb(29, 116, 104), rgb(82, 186, 167))",
  "light-dark(rgb(181, 77, 43), rgb(220, 130, 99))",
  "light-dark(rgb(166, 109, 20), rgb(217, 164, 78))",
  "light-dark(rgb(110, 78, 145), rgb(167, 134, 204))",
  "light-dark(rgb(47, 122, 75), rgb(99, 184, 129))",
  "light-dark(rgb(89, 99, 112), rgb(139, 149, 165))",
] as const;

const avatarCoreBackground = `light-dark(color-mix(in srgb, ${cssVar("--overlay-background")} 55%, ${cssVar("--primary-background")}), ${cssVar("--secondary-background")})`;

function getRingColor(name: string): string {
  const seed = hash(normalizeName(name).toLocaleLowerCase());
  return avatarRings[seed % avatarRings.length];
}

export const Avatar = React.forwardRef(function Avatar(
  { name, src, size = "medium", badge, jss }: AvatarProps,
  ref?: React.Ref<HTMLElement>,
) {
  const [failedSrc, setFailedSrc] = useState<string>();
  const dimension = dimensions[size];
  const initial = getInitial(name);
  const showImage = src != null && src !== "" && failedSrc !== src;

  return (
    <BaseView
      ref={ref}
      tag="span"
      role="img"
      aria-label={name || "User"}
      jss={[
        {
          position: "relative",
          display: "inline-flex",
          width: dimension,
          height: dimension,
          flex: `0 0 ${dimension}px`,
          verticalAlign: "middle",
        },
        jss,
      ]}
    >
      <BaseView
        tag="span"
        jss={{
          position: "relative",
          display: "flex",
          width: "100%",
          height: "100%",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
          borderRadius: "50%",
          backgroundColor: avatarCoreBackground,
          boxShadow: showImage
            ? undefined
            : `inset 0 0 0 1.5px ${getRingColor(name)}`,
          color: cssVar("--primary-text"),
          userSelect: "none",
          "@media (forced-colors: active)": {
            outline: "1px solid CanvasText",
          },
        }}
      >
        {initial == null ? (
          <Icon icon="user" size={textSizes[size]} color="primary" />
        ) : (
          <Span
            size={textSizes[size]}
            color="primary"
            bold
            aria-hidden="true"
            jss={{
              lineHeight: 1,
              ...(size === "small" ? { fontSize: 11 } : undefined),
            }}
          >
            {initial}
          </Span>
        )}
        {showImage && (
          <img
            key={src}
            ref={(image) => {
              if (image?.complete && image.naturalWidth === 0) {
                setFailedSrc(src);
              }
            }}
            src={src}
            alt=""
            draggable={false}
            onError={() => setFailedSrc(src)}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        )}
      </BaseView>
      {badge != null && (
        <BaseView
          tag="span"
          aria-hidden="true"
          jss={{
            position: "absolute",
            right: "14.65%",
            bottom: "14.65%",
            display: "flex",
            borderRadius: "50%",
            boxShadow: `0 0 0 2px ${cssVar("--overlay-background")}`,
            pointerEvents: "none",
            transform: "translate(50%, 50%)",
          }}
        >
          {badge}
        </BaseView>
      )}
    </BaseView>
  );
});

Avatar.displayName = "Avatar";
