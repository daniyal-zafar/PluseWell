/**
 * DrMaryAvatar — SVG flat-illustration doctor mascot for the PulseWell AI Health Coach.
 *
 * Design: Dark hair, glasses (navy frame, light blue lenses), teal scrubs with
 * white v-neck, stethoscope draped at neck. Conveys warm, trustworthy, modern clinician.
 *
 * Uses react-native-svg for crisp rendering at all sizes on Android, iOS, and web.
 */
import React from 'react';
import Svg, {
  Circle,
  Path,
  Rect,
  Line,
  Ellipse,
  G,
  Defs,
  RadialGradient,
  Stop,
} from 'react-native-svg';
import { View, StyleSheet } from 'react-native';

interface DrMaryAvatarProps {
  /** Diameter in dp/pt. Defaults to 64. */
  size?: number;
  /** Whether to render a circular badge background. Defaults to true. */
  withBackground?: boolean;
}

export function DrMaryAvatar({ size = 64, withBackground = true }: DrMaryAvatarProps) {
  const r = size / 2;

  return (
    <View
      style={[
        styles.wrapper,
        {
          width: size,
          height: size,
          borderRadius: r,
          // Teal glow ring
          shadowColor: '#14B8A6',
          shadowOpacity: 0.4,
          shadowRadius: 8,
          shadowOffset: { width: 0, height: 2 },
          elevation: 6,
        },
      ]}
    >
      <Svg
        width={size}
        height={size}
        viewBox="0 0 200 220"
        accessibilityLabel="Dr. Mary health coach avatar"
      >
        <Defs>
          <RadialGradient id="bg" cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor="#F5F7FA" />
            <Stop offset="100%" stopColor="#E8F5F3" />
          </RadialGradient>
        </Defs>

        {/* ── Background circle ── */}
        {withBackground && (
          <Circle cx="100" cy="110" r="100" fill="url(#bg)" />
        )}

        {/* ── Body — teal scrubs ── */}
        <Path
          d="M60,215 C60,165 70,140 100,140 C130,140 140,165 140,215 Z"
          fill="#1FAF9D"
        />
        {/* White v-neck undershirt */}
        <Path
          d="M85,140 L100,168 L115,140 L108,150 L100,158 L92,150 Z"
          fill="#FFFFFF"
        />

        {/* ── Stethoscope ── */}
        {/* Left tube */}
        <Path
          d="M75,148 C68,158 66,173 68,188"
          fill="none"
          stroke="#0B3B52"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        {/* Right tube */}
        <Path
          d="M125,148 C132,158 134,173 132,188"
          fill="none"
          stroke="#0B3B52"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        {/* Bottom arc */}
        <Path
          d="M68,188 C68,197 76,201 84,195"
          fill="none"
          stroke="#0B3B52"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        {/* Chest disc */}
        <Circle cx="88" cy="196" r="8" fill="#0B3B52" />
        <Circle cx="88" cy="196" r="4" fill="#14B8A6" />

        {/* ── Medical cross badge (shoulder) ── */}
        <Circle cx="128" cy="167" r="11" fill="#FFFFFF" stroke="#14B8A6" strokeWidth="2" />
        <Line x1="128" y1="161" x2="128" y2="173" stroke="#14B8A6" strokeWidth="2.5" strokeLinecap="round" />
        <Line x1="122" y1="167" x2="134" y2="167" stroke="#14B8A6" strokeWidth="2.5" strokeLinecap="round" />

        {/* ── Neck ── */}
        <Rect x="90" y="118" width="20" height="26" rx="8" fill="#F0C29B" />

        {/* ── Head ── */}
        <Circle cx="100" cy="84" r="39" fill="#F0C29B" />

        {/* ── Hair (dark) ── */}
        {/* Top and sides */}
        <Path
          d="M61,84 C59,44 78,27 100,27 C122,27 141,44 139,84 C133,69 120,61 100,61 C80,61 67,69 61,84 Z"
          fill="#2E2A3D"
        />
        {/* Left ear hair */}
        <Path d="M61,79 C57,94 59,104 65,109 L69,89 Z" fill="#2E2A3D" />
        {/* Right ear hair */}
        <Path d="M139,79 C143,94 141,104 135,109 L131,89 Z" fill="#2E2A3D" />

        {/* ── Ears ── */}
        <Ellipse cx="61" cy="87" rx="6" ry="9" fill="#F0C29B" />
        <Ellipse cx="139" cy="87" rx="6" ry="9" fill="#F0C29B" />

        {/* ── Glasses ── */}
        {/* Left lens */}
        <Rect x="69" y="79" width="27" height="19" rx="8" fill="#DCEEFB" stroke="#1E3A5F" strokeWidth="3" />
        {/* Right lens */}
        <Rect x="104" y="79" width="27" height="19" rx="8" fill="#DCEEFB" stroke="#1E3A5F" strokeWidth="3" />
        {/* Bridge */}
        <Line x1="96" y1="88" x2="104" y2="88" stroke="#1E3A5F" strokeWidth="2.5" strokeLinecap="round" />
        {/* Left temple */}
        <Line x1="69" y1="88" x2="61" y2="86" stroke="#1E3A5F" strokeWidth="2.5" strokeLinecap="round" />
        {/* Right temple */}
        <Line x1="131" y1="88" x2="139" y2="86" stroke="#1E3A5F" strokeWidth="2.5" strokeLinecap="round" />

        {/* ── Eyes ── */}
        <Circle cx="82" cy="89" r="4" fill="#1E3A5F" />
        <Circle cx="118" cy="89" r="4" fill="#1E3A5F" />
        {/* Eye highlights */}
        <Circle cx="84" cy="87" r="1.5" fill="#FFFFFF" />
        <Circle cx="120" cy="87" r="1.5" fill="#FFFFFF" />

        {/* ── Smile ── */}
        <Path
          d="M86,108 Q100,118 114,108"
          fill="none"
          stroke="#8A5A3A"
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* ── Cheek blush ── */}
        <Ellipse cx="72" cy="100" rx="8" ry="5" fill="#F4A8A8" opacity="0.35" />
        <Ellipse cx="128" cy="100" rx="8" ry="5" fill="#F4A8A8" opacity="0.35" />

        {/* ── Teal halo ring behind figure ── */}
        <Circle
          cx="100"
          cy="110"
          r="98"
          fill="none"
          stroke="#BFE9E1"
          strokeWidth="2"
          opacity="0.7"
        />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
