export const duration = {
  fast: 0.14,
  base: 0.2,
  slow: 0.28,
} as const;

export const ease = {
  out: "easeOut" as const,
  spring: [0.22, 1, 0.36, 1] as const,
};

export const screenMotion = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { duration: duration.base, ease: ease.out },
};

export const overlayBackdrop = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: duration.base },
};

export const overlayCard = {
  initial: { opacity: 0, scale: 0.94, y: 20 },
  animate: { opacity: 1, scale: 1, y: 0 },
  exit: { opacity: 0, scale: 0.94, y: 10 },
  transition: { duration: 0.22, ease: ease.out },
};
