export const TRAINER_ROLES = ['TRAINER', 'GYM_LEADER', 'ADMIN'] as const;

export type TrainerRole = (typeof TRAINER_ROLES)[number];
