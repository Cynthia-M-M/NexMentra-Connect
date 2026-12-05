import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { JwtAuthGuard } from './auth/jwt-auth.guard.js';
import { RolesGuard } from './auth/roles.guard.js';

describe('AppController', () => {
  let appController: AppController;
  const service = {
    health: () => ({ status: 'ok', service: 'nexmentra-api' }),
    mentors: () => Promise.resolve([]),
  };

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [{ provide: AppService, useValue: service }],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .overrideGuard(RolesGuard)
      .useValue({ canActivate: () => true })
      .compile();

    appController = app.get<AppController>(AppController);
  });

  it('returns API health', () => expect(appController.health().status).toBe('ok'));
  it('returns mentors from the service', async () => {
    await expect(appController.mentors()).resolves.toEqual([]);
  });
});
