import path from 'path';
import swaggerAutogen from 'swagger-autogen';

import { TRAINER_ROLES } from '@domain/entities/trainer-role';

const trainerExample = {
  id: '123e4567-e89b-42d3-a456-426614174000',
  name: 'Ash',
  createdAt: '2026-10-09T14:00:00.000Z',
};

const doc = {
  info: {
    version: '1.0.0',
    title: 'Pokemon Manager API',
    description: 'Catálogo Pokémon, times de treinadores e autenticação.',
  },
  servers: [{ url: '/', description: 'Servidor atual' }],
  tags: [
    {
      name: 'Pokemons',
      description: 'Endpoints de gerenciamento de Pokémons',
    },
    {
      name: 'Pokedex',
      description: 'Endpoints de consulta à PokéAPI externa',
    },
    {
      name: 'Trainers',
      description: 'Endpoints de gerenciamento de treinadores e capturas',
    },
    { name: 'Auth', description: 'Cadastro, login e renovação de sessão' },
    { name: 'My Team', description: 'Capturas do treinador autenticado' },
  ],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      refreshCookie: { type: 'apiKey', in: 'cookie', name: 'refreshToken' },
    },
    '@schemas': {
      RegisterTrainerDto: {
        type: 'object',
        required: ['name', 'email', 'password'],
        properties: {
          name: {
            type: 'string',
            example: 'Ash',
            minLength: 1,
            maxLength: 100,
          },
          email: {
            type: 'string',
            format: 'email',
            example: 'ash@example.com',
          },
          password: {
            type: 'string',
            format: 'password',
            writeOnly: true,
            minLength: 15,
            description: 'Até 72 bytes em UTF-8.',
            example: 'Uma frase de teste 2026!',
          },
        },
      },
      LoginTrainerDto: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: {
            type: 'string',
            format: 'email',
            example: 'ash@example.com',
          },
          password: {
            type: 'string',
            format: 'password',
            writeOnly: true,
            example: 'Uma frase de teste 2026!',
          },
        },
      },
      ChangeTrainerRoleDto: {
        type: 'object',
        required: ['role'],
        properties: {
          role: { type: 'string', enum: TRAINER_ROLES, example: 'GYM_LEADER' },
        },
      },
    },
  },
  definitions: {
    Pokemon: {
      id: '123e4567-e89b-12d3-a456-426614174000',
      name: 'Charmander',
      type: ['fire'],
      level: 5,
      evolution: 1,
    },
    CreatePokemonDto: {
      $name: 'Charmander',
      $type: ['fire'],
      $level: 5,
      $evolution: 1,
    },
    UpdatePokemonDto: {
      $name: 'Charmeleon',
      $type: ['fire'],
      $level: 16,
      $evolution: 2,
    },
    PokeApiPokemonDto: {
      name: 'pikachu',
      imageUrl:
        'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png',
      types: ['electric'],
      baseExperience: 112,
      stats: {
        hp: 35,
        attack: 55,
        defense: 40,
        speed: 90,
      },
    },
    Trainer: trainerExample,
    TrainerWithRole: { ...trainerExample, role: 'GYM_LEADER' },
    AuthTrainer: {
      ...trainerExample,
      email: 'ash@example.com',
      role: 'TRAINER',
    },
    AccessTokenDto: { accessToken: 'jwt-de-exemplo', tokenType: 'Bearer' },
    CreateTrainerDto: {
      $name: 'Ash',
    },
    CapturePokemonDto: {
      $pokemonName: 'pikachu',
    },
    CapturedPokemon: {
      id: '123e4567-e89b-12d3-a456-426614174000',
      trainerId: '123e4567-e89b-12d3-a456-426614174000',
      pokemonName: 'pikachu',
      imageUrl:
        'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png',
      types: ['electric'],
      baseExperience: 112,
      stats: {
        hp: 35,
        attack: 55,
        defense: 40,
        speed: 90,
      },
      isActive: true,
      createdAt: '2026-10-09T14:00:00.000Z',
    },
    ErrorResponse: {
      $status: 'error',
      $statusCode: 400,
      $message: 'Dados de entrada inválidos',
      details: [{ field: 'email', message: 'E-mail inválido.' }],
    },
    MessageResponse: { $message: 'Pokémon não encontrado!' },
  },
};

const outputFile = path.resolve(__dirname, 'swagger-output.json');

const endpointsFiles = [
  path.resolve(__dirname, '../../infrastructure/http/routes/auth-routes.ts'),
  path.resolve(__dirname, '../../infrastructure/http/routes/me-routes.ts'),
  path.resolve(__dirname, '../../infrastructure/http/routes/pokedex-routes.ts'),
  path.resolve(__dirname, '../../infrastructure/http/routes/pokemon-routes.ts'),
  path.resolve(__dirname, '../../infrastructure/http/routes/trainer-routes.ts'),
];

swaggerAutogen({ openapi: '3.0.0' })(outputFile, endpointsFiles, doc);
