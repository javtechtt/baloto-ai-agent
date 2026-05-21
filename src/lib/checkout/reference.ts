import { randomInt } from "@/lib/utils/random";

function segment() {
  return Array.from({ length: 4 }, () => randomInt(0, 35).toString(36).toUpperCase()).join("");
}

export function createTicketReference() {
  return `BLT-${segment()}-${segment()}`;
}
