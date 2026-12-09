export const Role = {
  ADMIN: 'administrador',
  USER: 'usuario',
} as const;

export type Role = (typeof Role)[keyof typeof Role];

export interface JwtPayload {
  sub: number;
  username: string;
  name: string;
  profile: Role;
  community: string;
}

export const isAdmin = (user: Pick<JwtPayload, 'profile'>) => user.profile === Role.ADMIN;
