import { browserStore, serverStore } from "./stores";

// set by build_game.ts
declare const LOCAL_SCORES: boolean;

export const scoreStore = LOCAL_SCORES ? browserStore(() => localStorage) : serverStore;
