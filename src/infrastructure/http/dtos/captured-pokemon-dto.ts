import type { CapturedPokemon } from '@domain/entities/captured-pokemon';

export function toCapturedPokemonDto(capturedPokemon: CapturedPokemon) {
  return {
    id: capturedPokemon.id,
    trainerId: capturedPokemon.trainerId,
    pokemonName: capturedPokemon.pokemonName,
    imageUrl: capturedPokemon.imageUrl,
    types: capturedPokemon.types,
    baseExperience: capturedPokemon.baseExperience,
    stats: {
      hp: capturedPokemon.hp,
      attack: capturedPokemon.attack,
      defense: capturedPokemon.defense,
      speed: capturedPokemon.speed,
    },
    isActive: capturedPokemon.isActive,
    createdAt: capturedPokemon.createdAt,
  };
}
