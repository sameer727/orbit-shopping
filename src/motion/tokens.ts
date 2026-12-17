/** Shared V3 motion tokens — one coherent animation language across ORBIT. */

export const EASE_EXPO = [0.16, 1, 0.3, 1] as const;

export const SPRING_CRISP = {
  type: "spring" as const,
  stiffness: 420,
  damping: 32,
  mass: 0.8,
};

export const SPRING_ORBITAL = {
  type: "spring" as const,
  stiffness: 260,
  damping: 26,
};

export const DURATION = {
  micro: 0.14,
  hover: 0.22,
  component: 0.28,
  page: 0.24,
  hero: 0.75,
  success: 0.85,
} as const;
