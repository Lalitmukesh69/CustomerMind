import { spinner as clackSpinner } from '@clack/prompts';

export interface Spinner {
  start(message: string): void;
  message(message: string): void;
  stop(message: string, code?: number): void;
}

export function createSpinner(): Spinner {
  const s = clackSpinner();
  return {
    start(message: string) {
      s.start(message);
    },
    message(message: string) {
      s.message(message);
    },
    stop(message: string, code?: number) {
      s.stop(message, code);
    }
  };
}
