import type { Theme } from './types';

const FONT =
  "'Atkinson Hyperlegible Next Variable', system-ui, -apple-system, 'Segoe UI', sans-serif";

/** Tokens do Ant Design a partir do tema salvo pela paróquia. */
export function antTheme(t: Theme) {
  return {
    token: {
      colorPrimary: t.primary,
      colorLink: t.primary,
      colorBgLayout: '#f7f4f5',
      colorText: '#2a2124',
      colorTextSecondary: '#6f6266',
      colorBorderSecondary: '#ece5e7',
      fontFamily: FONT,
      fontSize: 15,
      borderRadius: 8,
      borderRadiusLG: 12,
      controlHeight: 38,
    },
    components: {
      Layout: { siderBg: t.siderBg, headerBg: '#ffffff', bodyBg: '#f7f4f5' },
      Menu: {
        darkItemBg: t.darkItemBg,
        darkSubMenuItemBg: t.darkSubMenuItemBg,
        subMenuItemBg: t.subMenuItemBg,
        darkItemSelectedBg: t.primary,
        itemHeight: 44,
      },
      Table: { headerBg: '#faf7f8', headerColor: '#6f6266', rowHoverBg: '#fbf6f7' },
      Card: { paddingLG: 22 },
      Statistic: { contentFontSize: 26 },
    },
  };
}
