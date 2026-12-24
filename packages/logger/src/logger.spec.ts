import { Logger } from './logger';

describe('Logger', () => {
  it(`should be set log level info, if not set level`, () => {
    const logger = new Logger();
    expect(logger.getCurrentLogLevel()).toBe('info');
  });

  it(`should be set log level info, if set level`, () => {
    const level = 'debug';
    const logger = new Logger(level);
    expect(logger.getCurrentLogLevel()).toBe(level);
  });

  describe('should be print message property', () => {
    const logger = new Logger('info');
    const log = logger.info;

    it(`simple string message`, () => {
      const msg = 'logging message';
      const info = vi.spyOn(console, 'info');
      log(msg);
      expect(info).toHaveBeenCalledWith(msg);
    });
  });

  describe('should be call by the log level', () => {
    const msg = 'message';

    it(`[trace] should be call the trace logging`, () => {
      const logger = new Logger('trace');
      const trace = vi.spyOn(console, 'trace');
      logger.trace(msg);
      expect(trace).toHaveBeenCalled();
    });

    describe('should be call by the log level', () => {
      const level = 'debug';

      it(`[debug] should be not call the trace logging`, () => {
        const logger = new Logger(level);
        const trace = vi.spyOn(console, 'trace');
        logger.trace(msg);
        expect(trace).not.toHaveBeenCalled();
      });

      it(`[debug] should be call the debug logging`, () => {
        const logger = new Logger(level);
        const debug = vi.spyOn(console, 'debug');
        logger.debug(msg);
        expect(debug).toHaveBeenCalled();
      });
    });

    // describe('[info] should be print until info level', () => {
    //   const logger = new Logger('info');
    //   const msg = 'info level';

    //   it(`debug level - not display`, () => {
    //     logger.debug(msg);
    //     expect(console.log).not.toBeCalled();
    //   });

    //   it(`info level`, () => {
    //     logger.info(msg);
    //     expect(console.log).toBeCalled();
    //   });
    // });
  });
});
