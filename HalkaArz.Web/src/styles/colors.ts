export const colors = {
  // Primary Colors
  primary: '#1890FF',
  primaryDark: '#0050B3',
  primaryLight: '#E6F7FF',

  // Secondary Colors
  success: '#52C41A',
  successLight: '#F6FFED',
  warning: '#FA8C16',
  warningLight: '#FFFBE6',
  error: '#FF4D4F',
  errorLight: '#FFF1F0',
  info: '#1890FF',
  infoLight: '#E6F7FF',

  // Neutral Colors
  background: '#F5F5F5',
  surface: '#FFFFFF',
  border: '#D9D9D9',

  // Text Colors
  text: '#262626',
  textSecondary: '#8C8C8C',
  textTertiary: '#BFBFBF',
  textDisabled: '#D9D9D9',

  // Additional
  link: '#1890FF',
  linkHover: '#40A9FF',
};

export const colorByStatus = {
  active: colors.success,
  inactive: colors.error,
  pending: colors.warning,
};

export const colorByRole = {
  admin: '#FF7A45',
  manager: '#1890FF',
  user: '#52C41A',
};
