export function uniqueNumbers(count: number, min: number, max: number) {
  const pool = Array.from({ length: max - min + 1 }, (_, index) => index + min);

  for (let index = pool.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [pool[index], pool[swapIndex]] = [pool[swapIndex], pool[index]];
  }

  return pool.slice(0, count).sort((a, b) => a - b);
}

export function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
