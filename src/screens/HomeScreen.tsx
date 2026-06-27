import React, { useState } from 'react';
import { View, Text, FlatList, TextInput, TouchableOpacity, Image, ActivityIndicator, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { HelpCircle, Search, ScanLine, Activity, Users, TrendingUp, Sun, Moon } from 'lucide-react-native';
import { useColorScheme } from 'nativewind';
import Svg, { Path } from 'react-native-svg';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppStack';

import { useGetTrendingTokensQuery, BirdeyeToken } from '../store/api/birdeyeApi';

const CATEGORY_TABS = [
  { id: 'Trending', label: 'Trending', icon: TrendingUp },
  { id: 'Live', label: 'Live', icon: Activity },
  { id: 'KOLs', label: 'KOLs', icon: Users },
  { id: 'Memecoin', label: '# Memecoin', icon: null },
];

const formatPrice = (price: number) => {
  if (!price) return '$0.00';
  if (price < 0.0001) return `$${price.toFixed(6)}`;
  return `$${price.toFixed(4)}`;
};

const formatMarketCap = (cap: number) => {
  if (!cap) return '-';
  if (cap >= 1e9) return `$${(cap / 1e9).toFixed(2)}B`;
  if (cap >= 1e6) return `$${(cap / 1e6).toFixed(2)}M`;
  if (cap >= 1e3) return `$${(cap / 1e3).toFixed(2)}K`;
  return `$${cap.toFixed(2)}`;
};

const formatChange = (change: number) => {
  if (!change) return '0.00%';
  return `${Math.abs(change).toFixed(2)}%`;
};

const Sparkline = ({ isPositive }: { isPositive: boolean }) => {
  const color = isPositive ? '#27ED80' : '#EF4444';
  const width = 60;
  const height = 24;
  const d = isPositive 
    ? `M 0,${height * 0.8} Q ${width * 0.25},${height} ${width * 0.5},${height * 0.5} T ${width},${height * 0.2}`
    : `M 0,${height * 0.2} Q ${width * 0.25},0 ${width * 0.5},${height * 0.5} T ${width},${height * 0.8}`;

  return (
    <View className="mx-2 justify-center">
      <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <Path d={d} stroke={color} strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    </View>
  );
};

const TokenItem = React.memo(({ item }: { item: BirdeyeToken }) => {
  const isPositive = item.price24hChangePercent >= 0;
  const changeColor = isPositive ? 'text-[#27ED80]' : 'text-red-500';
  const icon = isPositive ? '▲' : '▼';
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  
  return (
    <TouchableOpacity 
      className="flex-row items-center px-5 py-3.5"
      onPress={() => navigation.navigate('TokenDetail', { address: item.address })}
    >
      {item.logoURI ? (
        <Image 
          source={{ uri: item.logoURI }} 
          className="w-[46px] h-[46px] rounded-full mr-3.5 bg-secondary"
        />
      ) : (
        <View className="w-[46px] h-[46px] rounded-full bg-primary mr-3.5 items-center justify-center">
          <Text className="text-primary-foreground font-bold text-xl">
            {item.symbol ? item.symbol.charAt(0).toUpperCase() : '?'}
          </Text>
        </View>
      )}
      
      <View className="flex-1">
        <Text className="text-foreground font-bold text-base mb-0.5" numberOfLines={1}>
          {item.name || item.symbol}
        </Text>
        <Text className="text-muted-foreground text-sm">{formatMarketCap(item.marketcap)}</Text>
      </View>
      
      <Sparkline isPositive={isPositive} />
      
      <View className="items-end min-w-[80px]">
        <Text className="text-foreground font-bold text-base mb-0.5">{formatPrice(item.price)}</Text>
        <Text className={`${changeColor} font-bold text-sm`}>
          {icon} {formatChange(item.price24hChangePercent)}
        </Text>
      </View>
    </TouchableOpacity>
  );
});

export function HomeScreen() {
  const { colorScheme, toggleColorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [activeTab, setActiveTab] = useState('Trending');
  
  const { data, isLoading, isError, isFetching, refetch } = useGetTrendingTokensQuery();
  const tokens = data?.data?.tokens || [];

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-background">
      {/* Search Header */}
      <View className="flex-row items-center px-4 py-2 mt-2">
        <TouchableOpacity 
          onPress={() => toggleColorScheme()}
          className="w-11 h-11 rounded-full bg-secondary items-center justify-center mr-2"
        >
          {isDark ? <Sun color="#A0AAB4" size={20} /> : <Moon color="#A0AAB4" size={20} />}
        </TouchableOpacity>

        <TouchableOpacity className="w-11 h-11 rounded-full bg-secondary items-center justify-center mr-3">
          <HelpCircle color="#A0AAB4" size={20} />
        </TouchableOpacity>
        
        <View className="flex-1 flex-row items-center bg-secondary rounded-full px-4 h-11">
          <Search color="#A0AAB4" size={20} />
          <TextInput 
            className="flex-1 text-foreground ml-2 text-base"
            placeholder="Tokens, wallets, #tweets"
            placeholderTextColor="#A0AAB4"
          />
          <TouchableOpacity>
            <ScanLine color="#A0AAB4" size={20} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Category Tabs */}
      <View className="flex-row px-5 py-4 items-center justify-between">
        {CATEGORY_TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          const Icon = tab.icon;
          
          return (
            <TouchableOpacity 
              key={tab.id}
              onPress={() => setActiveTab(tab.id)}
              className={`flex-row items-center ${isActive ? 'border-b-2 border-[#27ED80] pb-1' : ''}`}
            >
              {Icon && <Icon color={isActive ? '#27ED80' : '#A0AAB4'} size={16} />}
              <Text 
                className={`font-bold ${Icon ? 'ml-1.5' : ''} text-[15px] ${isActive ? 'text-[#27ED80]' : 'text-foreground'}`}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Content Area */}
      {activeTab === 'Trending' ? (
        isLoading && tokens.length === 0 ? (
          <View className="flex-1 justify-center items-center">
            <ActivityIndicator color="#27ED80" size="large" />
            <Text className="text-muted-foreground mt-4">Loading trending tokens...</Text>
          </View>
        ) : isError ? (
          <View className="flex-1 justify-center items-center">
            <Text className="text-red-500 mb-2 font-bold">Failed to load tokens</Text>
            <TouchableOpacity onPress={() => refetch()} className="bg-secondary px-6 py-3 rounded-lg mt-2">
              <Text className="text-foreground font-bold">Retry</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <FlatList 
            data={tokens}
            keyExtractor={item => item.address}
            renderItem={({ item }) => <TokenItem item={item} />}
            contentContainerStyle={{ paddingBottom: 20 }}
            refreshControl={
              <RefreshControl
                refreshing={isFetching && !isLoading}
                onRefresh={refetch}
                tintColor="#27ED80"
                colors={['#27ED80']}
              />
            }
          />
        )
      ) : (
        <View className="flex-1 justify-center items-center">
          <Text className="text-muted-foreground font-bold text-lg">{activeTab} Coming Soon</Text>
        </View>
      )}
    </SafeAreaView>
  );
}
