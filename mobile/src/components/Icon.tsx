import React from "react";
import { View } from "react-native";

// Tiny line-icon set drawn with plain Views, so no icon package is required.
export type IconName =
  | "grid"
  | "user"
  | "sliders"
  | "wind"
  | "thermo"
  | "pulse"
  | "phone"
  | "pin";

interface Props {
  name: IconName;
  color: string;
  size?: number;
}

export default function Icon({ name, color, size = 22 }: Props) {
  const s = size;
  const w = Math.max(1.6, s / 12);
  const box = { width: s, height: s };

  switch (name) {
    case "grid": {
      const q = s * 0.4;
      const sq = {
        width: q,
        height: q,
        borderRadius: q * 0.3,
        borderWidth: w,
        borderColor: color,
      };
      return (
        <View
          style={[
            box,
            {
              flexDirection: "row",
              flexWrap: "wrap",
              justifyContent: "space-between",
              alignContent: "space-between",
            },
          ]}
        >
          <View style={sq} />
          <View style={sq} />
          <View style={sq} />
          <View style={sq} />
        </View>
      );
    }
    case "user":
      return (
        <View
          style={[
            box,
            { alignItems: "center", justifyContent: "space-between" },
          ]}
        >
          <View
            style={{
              width: s * 0.4,
              height: s * 0.4,
              borderRadius: s,
              borderWidth: w,
              borderColor: color,
            }}
          />
          <View
            style={{
              width: s * 0.82,
              height: s * 0.4,
              borderTopLeftRadius: s,
              borderTopRightRadius: s,
              borderWidth: w,
              borderBottomWidth: 0,
              borderColor: color,
            }}
          />
        </View>
      );
    case "sliders": {
      const k = s * 0.3;
      const positions = [0.25, 0.7, 0.45];
      return (
        <View style={[box, { justifyContent: "space-between" }]}>
          {positions.map((p, i) => (
            <View key={i} style={{ height: k, justifyContent: "center" }}>
              <View
                style={{ height: w, borderRadius: w, backgroundColor: color }}
              />
              <View
                style={{
                  position: "absolute",
                  left: (s - k) * p,
                  width: k,
                  height: k,
                  borderRadius: k,
                  backgroundColor: color,
                }}
              />
            </View>
          ))}
        </View>
      );
    }
    case "wind": {
      const lengths = [0.85, 0.6, 0.72];
      return (
        <View
          style={[
            box,
            { justifyContent: "space-between", paddingVertical: s * 0.12 },
          ]}
        >
          {lengths.map((l, i) => (
            <View
              key={i}
              style={{
                width: s * l,
                height: w,
                borderRadius: w,
                backgroundColor: color,
                marginLeft: i === 1 ? s * 0.15 : 0,
              }}
            />
          ))}
        </View>
      );
    }
    case "thermo":
      return (
        <View style={[box, { alignItems: "center" }]}>
          <View
            style={{
              width: s * 0.3,
              height: s * 0.68,
              borderRadius: s,
              borderWidth: w,
              borderColor: color,
              justifyContent: "flex-end",
              alignItems: "center",
              paddingBottom: s * 0.1,
            }}
          >
            <View
              style={{
                width: w,
                height: s * 0.25,
                borderRadius: w,
                backgroundColor: color,
              }}
            />
          </View>
          <View
            style={{
              position: "absolute",
              bottom: 0,
              width: s * 0.48,
              height: s * 0.48,
              borderRadius: s,
              backgroundColor: color,
            }}
          />
        </View>
      );
    case "pulse": {
      const heights = [0.35, 0.7, 1, 0.55, 0.3];
      return (
        <View
          style={[
            box,
            {
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              paddingHorizontal: s * 0.06,
            },
          ]}
        >
          {heights.map((h, i) => (
            <View
              key={i}
              style={{
                width: s * 0.12,
                height: s * h,
                borderRadius: s,
                backgroundColor: color,
              }}
            />
          ))}
        </View>
      );
    }
    case "phone":
      return (
        <View style={[box, { alignItems: "center", justifyContent: "center" }]}>
          <View
            style={{
              width: s * 0.55,
              height: s * 0.92,
              borderRadius: s * 0.16,
              borderWidth: w,
              borderColor: color,
              alignItems: "center",
              justifyContent: "flex-end",
              paddingBottom: s * 0.08,
            }}
          >
            <View
              style={{
                width: s * 0.16,
                height: w,
                borderRadius: w,
                backgroundColor: color,
              }}
            />
          </View>
        </View>
      );
    case "pin":
    default:
      return (
        <View style={[box, { alignItems: "center", justifyContent: "center" }]}>
          <View
            style={{
              width: s * 0.62,
              height: s * 0.62,
              borderRadius: s * 0.31,
              borderBottomRightRadius: 0,
              borderWidth: w,
              borderColor: color,
              transform: [{ rotate: "45deg" }],
              marginBottom: s * 0.1,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <View
              style={{
                width: s * 0.2,
                height: s * 0.2,
                borderRadius: s,
                backgroundColor: color,
              }}
            />
          </View>
        </View>
      );
  }
}
