import pc from 'picocolors';

let isVerbose = false;

export const logger = {
  setVerbose(verbose: boolean) {
    isVerbose = verbose;
  },
  
  info(message: string) {
    console.log(`${pc.blue('ℹ')} ${message}`);
  },
  
  success(message: string) {
    console.log(`${pc.green('✔')} ${message}`);
  },
  
  warn(message: string) {
    console.log(`${pc.yellow('⚠')} ${message}`);
  },
  
  error(message: string, error?: unknown) {
    console.error(`${pc.red('✖')} ${message}`);
    if (error) {
      if (error instanceof Error) {
        console.error(pc.red(error.message));
        if (isVerbose && error.stack) {
          console.error(pc.gray(error.stack));
        }
      } else {
        console.error(pc.red(String(error)));
      }
    }
  },
  
  verbose(message: string) {
    if (isVerbose) {
      console.log(`${pc.gray('⚙')} ${pc.gray(message)}`);
    }
  }
};
