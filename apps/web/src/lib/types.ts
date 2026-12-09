export type Role = 'administrador' | 'usuario';

export interface Session {
  sub: number;
  username: string;
  name: string;
  profile: Role;
  community: string;
  exp: number;
}

export interface Theme {
  primary: string;
  secundary: string;
  siderBg: string;
  subMenuItemBg: string;
  darkItemBg: string;
  darkSubMenuItemBg: string;
}

export interface Settings {
  parishName: string;
  parishCity: string;
  imageBaseUrl: string;
  theme: Theme;
}

export interface Community {
  id: number;
  name: string;
  status: boolean;
}

export interface Bank {
  id: number;
  code: number;
  bank_name: string;
  owner_account_name: string;
  agency: string;
  account: string;
  pix_key: string;
  status: boolean;
}

export interface Tither {
  id: number;
  fullName: string;
  community: string;
  address: string;
  number: number;
  district: string;
  city: string;
  zip: number | null;
  phone: string | null;
  email: string | null;
  cpf: string | null;
  birthday: string;
  gender: string | null;
  lastTithe?: { date: string; value: number } | null;
}

export type PaymentMode = 'pix' | 'dinheiro';

export interface Tithe {
  id: number;
  tither_id: number;
  date: string;
  value: number;
  community: string;
  mode_pay: PaymentMode | string;
  bank_id: number;
  created_at: string;
  tither?: { fullName: string };
  bank?: { bank_name: string };
  user?: { name: string };
}

export interface Offertory {
  id: number;
  date: string;
  value: number;
  community: string;
  created_at: string;
  user?: { name: string };
}

export interface User {
  id: number;
  name: string;
  username: string;
  profile: Role;
  community: string;
  phone: string;
  email: string;
  status: boolean;
  updated_at: string;
}

export interface Message {
  id: number;
  abrangence: string;
  message: string;
  image: string;
  created_at: string;
  user?: { name: string };
}

export interface DashboardData {
  year: number;
  kpis: {
    titheYear: number;
    offertoryYear: number;
    titheMonth: number;
    offertoryMonth: number;
    tithersCount: number;
    activeTithers: number;
  };
  monthly: { month: number; tithe: number; offertory: number }[];
  byCommunity: { community: string; tithe: number; offertory: number }[];
  byPaymentMode: { mode: string; total: number }[];
}

export interface Birthday {
  id: number;
  fullName: string;
  phone: string | null;
  community: string;
  day: number;
}
