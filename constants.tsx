
import React from 'react';
import { Provider } from './types';

export const PROVIDER_COLORS: Record<Provider, string> = {
  [Provider.VODAFONE]: 'from-red-600 to-red-400',
  [Provider.ETISALAT]: 'from-green-600 to-green-400',
  [Provider.ORANGE]: 'from-orange-500 to-orange-300',
  [Provider.WE]: 'from-purple-600 to-purple-400',
  [Provider.OTHER]: 'from-gray-600 to-gray-400',
};

export const TRANSACTION_LIMITS = {
  DAILY_MAX: 100000,
  MONTHLY_MAX: 500000,
};

export const INITIAL_WALLETS = [
  {
    id: '1',
    name: 'المحفظة الأساسية',
    provider: Provider.VODAFONE,
    balance: 0,
    phoneNumber: '010XXXXXXXX',
    dailyLimit: 60000,
    monthlyLimit: 200000,
    dailySpent: 0,
    monthlySpent: 0,
  }
];
