export interface AccessTokenProvider {
  sign(trainerId: string): string;
  verify(token: string): string | null;
}
