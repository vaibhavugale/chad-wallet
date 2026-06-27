import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { BIRDEYE_API_KEY } from '@env';

export interface BirdeyeToken {
  address: string;
  decimals: number;
  liquidity: number;
  logoURI: string | null;
  name: string;
  symbol: string;
  volume24hUSD: number;
  volume24hChangePercent: number;
  rank: number;
  price: number;
  price24hChangePercent: number;
  fdv: number;
  marketcap: number;
}

export interface BirdeyeTrendingResponse {
  success: boolean;
  data: {
    updateUnixTime: number;
    updateTime: string;
    tokens: BirdeyeToken[];
    total: number;
  };
}

export interface BirdeyeTokenMetaData {
  address: string;
  decimals: number;
  symbol: string;
  name: string;
  marketCap: number;
  price: number;
  history1mPrice: number;
  history5mPrice: number;
  history30mPrice: number;
  history1hPrice: number;
  history2hPrice: number;
  history4hPrice: number;
  history6hPrice?: number;
  history8hPrice: number;
  history12hPrice?: number;
  history24hPrice: number;
  priceChange24hPercent: number;
  logoURI: string;
  extensions: {
    website: string | null;
    twitter: string | null;
    discord: string | null;
  };
}

export interface BirdeyeTokenMetaDataResponse {
  success: boolean;
  data: BirdeyeTokenMetaData;
}

export interface BirdeyeWalletTransaction {
  txHash: string;
  blockNumber: number;
  blockTime: string;
  status: boolean;
  from: string;
  to: string;
  fee: number;
  mainAction: string;
  balanceChange: {
    amount: number;
    symbol: string;
    name: string;
    decimals: number;
    address: string;
    logoURI: string;
    isScaledUiToken: boolean;
    multiplier: number | null;
  }[];
  contractLabel: {
    address: string;
    name: string;
    metadata: {
      icon: string;
    };
  };
  tokenTransfers: {
    fromTokenAccount: string;
    toTokenAccount: string;
    fromUserAccount: string;
    toUserAccount: string;
    tokenAmount: number;
    mint: string;
    transferNative: boolean;
    isScaledUiToken: boolean;
    multiplier: number | null;
  }[];
}

export interface BirdeyeWalletTxListResponse {
  success: boolean;
  data: {
    solana: BirdeyeWalletTransaction[];
  };
}

export interface BirdeyeHoldingItem {
  address: string;
  decimals: number;
  price: number;
  balance: string;
  amount: number;
  network: string;
  name: string;
  symbol: string;
  logo_uri: string;
  value: string;
}

export interface BirdeyeHistoricalNetWorthResponse {
  success: boolean;
  data: {
    wallet_address: string;
    currency: string;
    current_timestamp: string;
    past_timestamp: string;
    history: {
      timestamp: string;
      net_worth: number;
      net_worth_change: number;
      net_worth_change_percent: number;
    }[];
  };
}

export interface BirdeyeNetWorthResponse {
  success: boolean;
  data: {
    wallet_address: string;
    currency: string;
    total_value: string;
    current_timestamp: string;
    items: BirdeyeHoldingItem[];
  };
  pagination: {
    limit: number;
    offset: number;
    total: number;
  };
}


export const birdeyeApi = createApi({
  reducerPath: 'birdeyeApi',
  baseQuery: fetchBaseQuery({
    baseUrl: 'https://public-api.birdeye.so/',
    prepareHeaders: (headers) => {
      headers.set('x-chain', 'solana');
      headers.set('accept', 'application/json');
      if (BIRDEYE_API_KEY) {
        // Strip quotes just in case react-native-dotenv parses them as part of the string
        const cleanApiKey = BIRDEYE_API_KEY.replace(/['"]/g, '');
        headers.set('X-API-KEY', cleanApiKey);
      }
      return headers;
    },
  }),
  endpoints: (builder) => ({
    getTrendingTokens: builder.query<BirdeyeTrendingResponse, void>({
      query: () => 'defi/token_trending?sort_by=rank&interval=24h&sort_type=asc&offset=0&limit=50&ui_amount_mode=scaled',
    }),
    getTokenMetaData: builder.query<BirdeyeTokenMetaDataResponse, string>({
      query: (address) => `defi/token_overview?address=${address}&ui_amount_mode=scaled`,
    }),
    getWalletTxList: builder.query<BirdeyeWalletTxListResponse, string>({
      query: (wallet) => `v1/wallet/tx_list?wallet=${wallet}&limit=100&ui_amount_mode=scaled`,
    }),
    getWalletNetWorth: builder.query<BirdeyeNetWorthResponse, string>({
      query: (wallet) => `wallet/v2/current-net-worth?wallet=${wallet}&sort_by=value&sort_type=desc&limit=20&offset=0`,
    }),
    getWalletHistoricalNetWorth: builder.query<BirdeyeHistoricalNetWorthResponse, string>({
      query: (wallet) => `wallet/v2/net-worth?wallet=${wallet}&type=1d`,
    }),
  }),
});

export const { useGetTrendingTokensQuery, useGetTokenMetaDataQuery, useGetWalletTxListQuery, useGetWalletNetWorthQuery, useGetWalletHistoricalNetWorthQuery } = birdeyeApi;
