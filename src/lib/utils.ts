export function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function pickNextIndex(currentIndex: number, length: number) {
  if (length <= 1) {
    return 0;
  }

  const nextIndex = Math.floor(Math.random() * length);
  return nextIndex === currentIndex ? (nextIndex + 1) % length : nextIndex;
}
