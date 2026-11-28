import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';

describe('AppController', () => {
  const appController = new AppController(
    new AppService({ isConnected: true } as any),
  );

  describe('health', () => {
    it('should return service status payload', () => {
      expect(appController.getHealth()).toMatchObject({
        ok: true,
        service: 'saas-growth-engine-api',
      });
    });
  });
});
