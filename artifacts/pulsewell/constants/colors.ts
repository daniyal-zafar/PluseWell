/**
 * Semantic design tokens for the mobile app.
 *
 * These tokens mirror the naming conventions used in web artifacts (index.css)
 * so that multi-artifact projects share a cohesive visual identity.
 *
 * Replace the placeholder values below with values that match the project's
 * brand. If a sibling web artifact exists, read its index.css and convert the
 * HSL values to hex so both artifacts use the same palette.
 *
 * To add dark mode, add a `dark` key with the same token names.
 * The useColors() hook will automatically pick it up.
 */

const colors = {
  light: {
    // Legacy aliases (kept for backward compatibility)
    text: '#152B45',
    tint: '#14B8A6',

    // Core surfaces
    background: '#ffffff',
    foreground: '#152B45',

    // Cards / elevated surfaces
    card: '#FFFFFF',
    cardForeground: '#152B45',

    // Primary action color (buttons, links, active states)
    primary: '#1E3A5F',
    primaryForeground: '#ffffff',

    // Secondary / less-emphasis interactive surfaces
    secondary: '#E8F5F3',
    secondaryForeground: '#1E3A5F',

    // Muted / subdued elements (dividers, timestamps, placeholders)
    muted: '#F5F7FA',
    mutedForeground: '#6B7D91',

    // Accent highlights (badges, selected items, focus rings)
    accent: '#14B8A6',
    accentForeground: '#FFFFFF',

    // Destructive actions (delete, error states)
    destructive: '#B83A3A',
    destructiveForeground: '#ffffff',

    // Borders and input outlines
    border: '#DCE5EC',
    input: '#DCE5EC',

    teal: '#14B8A6',
    navy: '#1E3A5F',
    ink: '#152B45',
    softInk: '#6B7D91',
    normal: '#2E9B73',
    elevated: '#D59B2A',
    stage1: '#E47E3B',
    stage2: '#C9544B',
    crisis: '#8F2737',
    softTeal: '#E8F5F3',
    paleBlue: '#EDF4FA',
  },

  // Border radius (in px). Sync from the sibling web artifact's --radius
  // CSS variable. This value applies to cards, buttons, inputs, and modals.
  radius: 16,
};

export type ColorTokens = typeof colors.light & { radius: number };

export default colors;
