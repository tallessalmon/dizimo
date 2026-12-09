import { createContext, useContext, type ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ConfigProvider, Spin, App as AntApp } from 'antd';
import ptBR from 'antd/locale/pt_BR';
import { api } from './api';
import type { Settings } from './types';
import { antTheme } from './theme';

const FALLBACK: Settings = {
  parishName: 'Paróquia Santa Rosa de Lima',
  parishCity: 'Sarzedo',
  imageBaseUrl: 'https://images-psrl.s3.amazonaws.com/',
  theme: {
    primary: '#9b5148',
    secundary: '#b47d75',
    siderBg: '#3b1f1c',
    subMenuItemBg: '#2e1816',
    darkItemBg: '#3b1f1c',
    darkSubMenuItemBg: '#2e1816',
  },
};

const SettingsContext = createContext<Settings>(FALLBACK);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const { data, isLoading } = useQuery({
    queryKey: ['settings'],
    queryFn: () => api.get<Settings>('settings').then((r) => r.data),
    staleTime: 5 * 60_000,
  });
  const settings = data ?? FALLBACK;

  return (
    <SettingsContext.Provider value={settings}>
      <ConfigProvider locale={ptBR} theme={antTheme(settings.theme)}>
        <AntApp>
          {isLoading ? (
            <div className="fullscreen-center">
              <Spin size="large" />
            </div>
          ) : (
            children
          )}
        </AntApp>
      </ConfigProvider>
    </SettingsContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useSettings = () => useContext(SettingsContext);
