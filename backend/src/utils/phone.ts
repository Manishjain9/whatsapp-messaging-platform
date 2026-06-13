export const normalizePhoneNumber = (phone: string): string => {
  let normalized = phone.replace(/\D/g, '');

  if (normalized.startsWith('91') && normalized.length === 12) {
    return normalized;
  }

  if (normalized.length === 10) {
    return `91${normalized}`;
  }

  return normalized;
};

export const validatePhoneNumber = (phone: string): boolean => {
  const normalized = normalizePhoneNumber(phone);
  return /^91\d{10}$/.test(normalized);
};

export const formatPhoneNumber = (phone: string): string => {
  const normalized = normalizePhoneNumber(phone);
  if (normalized.startsWith('91')) {
    return normalized.substring(2);
  }
  return normalized;
};
