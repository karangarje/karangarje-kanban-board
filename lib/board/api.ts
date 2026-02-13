export async function simulateMoveApi(): Promise<void> {
  // random delay 250-600ms
  const delay = 250 + Math.floor(Math.random() * 350);
  await new Promise((res) => setTimeout(res, delay));

  // 20% failure
  const fail = Math.random() < 0.2;
  if (fail) {
    throw new Error("Simulated API failure");
  }
}
