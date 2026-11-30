import { Router } from 'express';

import { authRoutes } from '@infrastructure/http/routes/auth-routes';
import { meRoutes } from '@infrastructure/http/routes/me-routes';
import { pokedexRoutes } from '@infrastructure/http/routes/pokedex-routes';
import { pokemonRoutes } from '@infrastructure/http/routes/pokemon-routes';
import { trainerRoutes } from '@infrastructure/http/routes/trainer-routes';

const routes = Router();

routes.use('/api/v1/auth', authRoutes);
routes.use('/api/v1/me', meRoutes);
routes.use('/api/v1/pokedex', pokedexRoutes);
routes.use('/api/v1/pokemons', pokemonRoutes);
routes.use('/api/v1/trainers', trainerRoutes);

export { routes };
