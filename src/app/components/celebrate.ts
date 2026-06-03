import confetti from "canvas-confetti";

export function celebrateCompletion() {
  confetti({
    particleCount: 80,
    spread: 60,
    origin: { y: 0.7 },
    colors: ["#C8F560", "#D4FF8D", "#FFFFFF"],
  });
}
