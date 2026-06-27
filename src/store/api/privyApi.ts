import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { PRIVY_APP_ID, PRIVY_APP_SECRET } from '@env';
import { encode } from 'base-64';

// Ensure the environment variables are available, fallback to empty string if not to prevent errors
const appId = PRIVY_APP_ID || '';
const appSecret = PRIVY_APP_SECRET || '';
const basicAuthHeader = `Basic ${encode(`${appId}:${appSecret}`)}`;

export interface PrivyWallet {
  id: string;
  chain_type: 'ethereum' | 'solana' | string;
  address: string;
  custody?: {
    provider: string;
    provider_user_id: string;
  };
}

export interface PrivyUserResponse {
  id: string;
  created_at?: number;
  linked_accounts: any[];
  wallets?: PrivyWallet[];
}

export interface PrivyCreateUserRequest {
  linked_accounts?: {
    type: 'email' | string;
    address?: string;
  }[];
  wallets?: {
    chain_type: 'ethereum' | 'solana' | string;
  }[];
}

export interface PrivyAccountBalanceResponse {
  total: {
    value: string;
    currency: string;
  };
  assets: {
    symbol: string;
    amount: string;
    price: {
      value: string;
      currency: string;
    };
  }[];
  assets_by_chain: {
    symbol: string;
    amount: string;
    price: {
      value: string;
      currency: string;
    };
    chain_id: string;
  }[];
}

export const privyApi = createApi({
  reducerPath: 'privyApi',
  baseQuery: fetchBaseQuery({
    baseUrl: 'https://api.privy.io/v1/',
    prepareHeaders: (headers) => {
      headers.set('Authorization', basicAuthHeader);
      headers.set('privy-app-id', appId);
      headers.set('Content-Type', 'application/json');
      return headers;
    },
  }),
  endpoints: (builder) => ({
    getUser: builder.query<PrivyUserResponse, string>({
      query: (userId) => `users/${userId}`,
    }),
    createUser: builder.mutation<PrivyUserResponse, PrivyCreateUserRequest>({
      query: (body) => ({
        url: 'users',
        method: 'POST',
        body,
      }),
    }),
    getAccountBalance: builder.query<PrivyAccountBalanceResponse, string>({
      query: (accountId) => `accounts/${accountId}/balance`,
    }),
  }),
});

export const {
  useGetUserQuery,
  useCreateUserMutation,
  useGetAccountBalanceQuery,
} = privyApi;
