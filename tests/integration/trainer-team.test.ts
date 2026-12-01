import { randomUUID } from 'node:crypto';

import request from 'supertest';
import { afterAll, afterEach, describe, expect, it, vi } from 'vitest';

import { prisma } from '@infrastructure/database/prisma/prisma-client';
import { PokeApiProvider } from '@infrastructure/providers/poke-api-provider';
import { createApp } from '@main/app';

const pokemon = {
  name: 'pikachu',
  imageUrl: 'https://example.test/pikachu.png',
  types: ['electric'],
  baseExperience: 112,
  stats: { hp: 35, attack: 55, defense: 40, speed: 90 },
};

const testEmails: string[] = [];

afterEach(async () => {
  vi.restoreAllMocks();
  if (testEmails.length > 0) {
    // The trainer relation cascades to that test's captures and refresh sessions.
    await prisma.trainer.deleteMany({ where: { email: { in: testEmails } } });
    testEmails.length = 0;
  }
});

afterAll(async () => {
  await prisma.$disconnect();
});

async function registerAndLogin(api: ReturnType<typeof request>) {
  const email = `trainer-${randomUUID()}@example.test`;
  const password = 'Password for integration tests 2026!';
  testEmails.push(email);

  const registration = await api
    .post('/api/v1/auth/register')
    .send({ name: 'Ash', email, password })
    .expect(201);
  const trainerId: string = registration.body.data.id;
  expect(trainerId).toBeTypeOf('string');
  expect(registration.body.data).toEqual({
    id: trainerId,
    name: 'Ash',
    email,
    role: 'TRAINER',
    createdAt: expect.any(String),
  });

  const login = await api
    .post('/api/v1/auth/login')
    .send({ email, password })
    .expect(200);
  const accessToken: string = login.body.data.accessToken;
  expect(accessToken).toBeTypeOf('string');
  expect(login.body.data.tokenType).toBe('Bearer');
  expect(login.body.data.trainer).toEqual(registration.body.data);
  expect(login.headers['set-cookie']).toEqual(
    expect.arrayContaining([expect.stringMatching(/refreshToken=.*HttpOnly/)]),
  );

  return { trainerId, accessToken };
}

function catchPokemon(api: ReturnType<typeof request>, accessToken: string) {
  return api
    .post('/api/v1/me/team/catch')
    .auth(accessToken, { type: 'bearer' })
    .send({ pokemonName: pokemon.name });
}

describe('Trainer team HTTP integration', () => {
  it('registers, logs in, catches and lists a persisted Pokemon', async () => {
    vi.spyOn(PokeApiProvider.prototype, 'findByName').mockResolvedValue(
      pokemon,
    );
    const api = request(createApp());
    const { trainerId, accessToken } = await registerAndLogin(api);

    const captured = await catchPokemon(api, accessToken).expect(201);
    expect(captured.body.data).toMatchObject({
      trainerId,
      pokemonName: pokemon.name,
      isActive: true,
    });

    const team = await api
      .get(`/api/v1/trainers/${trainerId}/team`)
      .expect(200);
    expect(team.body.data).toEqual([captured.body.data]);
  });

  it('requires a Bearer token to catch a Pokemon', async () => {
    const gateway = vi.spyOn(PokeApiProvider.prototype, 'findByName');
    const api = request(createApp());

    const denied = await api
      .post('/api/v1/me/team/catch')
      .send({ pokemonName: pokemon.name })
      .expect(401);

    expect(denied.headers['www-authenticate']).toBe('Bearer');
    expect(gateway).not.toHaveBeenCalled();
  });

  it('keeps six active captures when two requests compete for the last slot', async () => {
    const gateway = vi
      .spyOn(PokeApiProvider.prototype, 'findByName')
      .mockResolvedValue(pokemon);
    const api = request(createApp());
    const { trainerId, accessToken } = await registerAndLogin(api);

    for (let index = 0; index < 5; index++) {
      await catchPokemon(api, accessToken).expect(201);
    }

    let arrivals = 0;
    let releaseLookups: () => void;
    const bothLookupsStarted = new Promise<void>((resolve) => {
      releaseLookups = resolve;
    });
    // Both requests must pass the first capacity check before either can write.
    gateway.mockImplementation(async () => {
      if (++arrivals === 2) {
        releaseLookups();
      }
      await bothLookupsStarted;
      return pokemon;
    });

    const results = await Promise.all([
      catchPokemon(api, accessToken).timeout({ deadline: 5_000 }),
      catchPokemon(api, accessToken).timeout({ deadline: 5_000 }),
    ]);
    expect(results.map(({ status }) => status).sort()).toEqual([201, 400]);

    const team = await api
      .get(`/api/v1/trainers/${trainerId}/team`)
      .expect(200);
    expect(team.body.data).toHaveLength(6);
  }, 10_000);
});
