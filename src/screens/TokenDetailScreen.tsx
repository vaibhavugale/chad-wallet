import React from 'react';
import { View, Text, Pressable, Image, ActivityIndicator, Dimensions, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Star, Share, ChevronDown } from 'lucide-react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { LineChart } from 'react-native-gifted-charts';

import { useGetTokenMetaDataQuery } from '../store/api/birdeyeApi';

type RootStackParamList = {
  TokenDetail: { address: string };
};

type TokenDetailRouteProp = RouteProp<RootStackParamList, 'TokenDetail'>;

const { width } = Dimensions.get('window');

const formatLargeNumber = (num: number) => {
  if (!num) return '$0.00';
  if (num >= 1e9) return `$${(num / 1e9).toFixed(3)}B`;
  if (num >= 1e6) return `$${(num / 1e6).toFixed(3)}M`;
  if (num >= 1e3) return `$${(num / 1e3).toFixed(2)}K`;
  return `$${num.toFixed(4)}`;
};

const formatPercent = (percent: number) => {
  if (!percent) return '0.00%';
  return `${Math.abs(percent).toFixed(2)}%`;
};

export function TokenDetailScreen() {
  const navigation = useNavigation();
  const route = useRoute<TokenDetailRouteProp>();
  const { address } = route.params;

  const { data: response, isLoading, isError } = useGetTokenMetaDataQuery(address);
  const token = response?.data;

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-background justify-center items-center">
        <ActivityIndicator size="large" color="#27ED80" />
      </SafeAreaView>
    );
  }

  if (isError || !token) {
    return (
      <SafeAreaView className="flex-1 bg-background justify-center items-center">
        <Text className="text-red-500 font-bold mb-4">Failed to load token details</Text>
        <Pressable onPress={() => navigation.goBack()} className="bg-secondary px-6 py-3 rounded-lg active:opacity-70">
          <Text className="text-foreground font-bold">Go Back</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  const isPositive = token.priceChange24hPercent >= 0;
  const themeColor = isPositive ? '#27ED80' : '#EF4444';
  const icon = isPositive ? '▲' : '▼';

  // Extract available historical price points
  const priceHistory = [
    token.history24hPrice,
    token.history12hPrice,
    token.history8hPrice,
    token.history6hPrice,
    token.history4hPrice,
    token.history2hPrice,
    token.history1hPrice,
    token.history30mPrice,
    token.history5mPrice,
    token.history1mPrice,
    token.price,
  ].filter((p): p is number => typeof p === 'number' && !isNaN(p));

  const minPrice = priceHistory.length > 0 ? Math.min(...priceHistory) : token.price;
  const maxPrice = priceHistory.length > 0 ? Math.max(...priceHistory) : token.price;

  const chartData = priceHistory.map(price => ({ value: price }));

  return (
    <SafeAreaView className="flex-1 bg-background">
      {/* Header */}
      <View className="flex-row items-center justify-between px-4 py-3">
        <Pressable onPress={() => navigation.goBack()} className="p-2 -ml-2 active:opacity-70">
          <ArrowLeft color="#FFFFFF" size={24} />
        </Pressable>
        
        <View className="flex-row items-center">
          {token.logoURI ? (
            <Image source={{ uri: token.logoURI }} className="w-8 h-8 rounded-full mr-2" />
          ) : (
            <View className="w-8 h-8 rounded-full bg-secondary items-center justify-center mr-2">
              <Text className="text-foreground font-bold text-xs">{token.symbol.charAt(0)}</Text>
            </View>
          )}
          <Text className="text-foreground font-bold text-xl">{token.symbol}</Text>
        </View>

        <View className="flex-row items-center">
          <Pressable className="p-2 active:opacity-70">
            <Star color="#FFFFFF" size={22} />
          </Pressable>
          <Pressable className="p-2 -mr-2 active:opacity-70">
            <Share color="#FFFFFF" size={22} />
          </Pressable>
        </View>
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Price Info */}
        <View className="px-4 mt-4">
          <Text className="text-muted-foreground text-sm font-bold mb-1">{token.symbol}</Text>
          <Text className="text-foreground font-bold text-[40px] leading-tight">
            {formatLargeNumber(token.marketCap)}
          </Text>
          
          <View className="flex-row items-center justify-between mt-1">
            <Text className={`font-bold ${isPositive ? 'text-[#27ED80]' : 'text-[#EF4444]'}`}>
              {icon} {formatLargeNumber(token.marketCap * Math.abs(token.priceChange24hPercent) / 100)} ({formatPercent(token.priceChange24hPercent)}) Today
            </Text>
            <View className="flex-row">
              <Text className="text-foreground font-bold mr-3">Movers</Text>
              <Text className="text-[#27ED80] font-bold underline">Trades</Text>
            </View>
          </View>
        </View>

        {/* Chart */}
        <View className="mt-6">
          {chartData.length > 0 && (
            <LineChart
              data={chartData}
              width={width}
              height={200}
              thickness={2}
              color={themeColor}
              hideDataPoints
              hideYAxisText
              hideRules
              hideAxesAndRules
              areaChart
              startFillColor={themeColor}
              endFillColor={themeColor}
              startOpacity={0.2}
              endOpacity={0}
              initialSpacing={0}
              adjustToWidth
              isAnimated
            />
          )}
          
          {/* Chart Min/Max Labels */}
          <View className="flex-row justify-between px-4 mt-2">
            <Text className={`font-bold ${themeColor === '#27ED80' ? 'text-[#27ED80]' : 'text-[#EF4444]'}`}>
              ${maxPrice > 1 ? Math.round(maxPrice) : maxPrice.toFixed(4)}
            </Text>
            <Text className={`font-bold ${themeColor === '#27ED80' ? 'text-[#EF4444]' : 'text-[#27ED80]'}`}>
              ${minPrice > 1 ? Math.round(minPrice) : minPrice.toFixed(4)}
            </Text>
          </View>

          {/* Timeframe Tabs */}
          <View className="flex-row justify-between px-4 mt-6">
            <Text className="text-[#27ED80] font-bold">LIVE</Text>
            <View className="bg-[#27ED80] px-3 py-1 rounded">
              <Text className="text-black font-bold">1D</Text>
            </View>
            <Text className="text-muted-foreground font-bold">1W</Text>
            <Text className="text-muted-foreground font-bold">1M</Text>
            <Text className="text-muted-foreground font-bold">3M</Text>
            <Text className="text-muted-foreground font-bold">1Y</Text>
            <Text className="text-muted-foreground font-bold">5Y</Text>
          </View>
        </View>

        {/* Position Info */}
        <View className="px-4 mt-8">
          <Text className="text-foreground font-bold text-xl mb-4">Your position</Text>
          <View className="flex-row justify-between">
            <View>
              <Text className="text-muted-foreground text-sm mb-1">Quantity</Text>
              <Text className="text-foreground font-bold text-base">1.29K</Text>
            </View>
            <View>
              <Text className="text-muted-foreground text-sm mb-1">Value</Text>
              <Text className="text-foreground font-bold text-base">$9.87</Text>
            </View>
            <View>
              <Text className="text-muted-foreground text-sm mb-1">PnL</Text>
              <Text className="text-[#27ED80] font-bold text-base">▲ $1.22</Text>
            </View>
          </View>
        </View>
        
        {/* Extra bottom padding to clear sticky buttons */}
        <View className="h-40" />
      </ScrollView>

      {/* Sticky Bottom Actions */}
      <View className="absolute bottom-0 w-full bg-background px-4 pb-8 pt-4 border-t border-secondary/30">
        <View className="flex-row justify-between mb-4">
          <Pressable className="flex-1 bg-secondary py-2.5 rounded-full mr-2 items-center active:opacity-70">
            <Text className="text-foreground font-bold">20%</Text>
          </Pressable>
          <Pressable className="flex-1 bg-secondary py-2.5 rounded-full mx-2 items-center active:opacity-70">
            <Text className="text-foreground font-bold">50%</Text>
          </Pressable>
          <Pressable className="flex-1 bg-secondary py-2.5 rounded-full ml-2 items-center active:opacity-70">
            <Text className="text-foreground font-bold">All</Text>
          </Pressable>
        </View>
        <View className="flex-row">
          <Pressable className="flex-1 bg-[#27ED80] py-4 rounded-full mr-2 items-center flex-row justify-center active:opacity-70">
            <Text className="text-black font-bold text-lg">Buy</Text>
          </Pressable>
          <Pressable className="flex-1 bg-[#EF4444] py-4 rounded-full ml-2 items-center flex-row justify-center active:opacity-70">
            <Text className="text-white font-bold text-lg"><ChevronDown color="#FFFFFF" size={20} className="mr-1"/> Sell</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}
