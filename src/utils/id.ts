import { randomUUID } from "expo-crypto";

export const newId = () => randomUUID();
export const now = () => Date.now();
