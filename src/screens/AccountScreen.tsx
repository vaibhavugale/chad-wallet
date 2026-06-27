import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Dimensions, StyleSheet, ScrollView, TextInput, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Settings, Search, ScanLine, ArrowUpRight, ArrowDownLeft, Plus, Minus, Gift, ArrowUp, Sun, Moon, HelpCircle, Copy, CheckCircle2 } from 'lucide-react-native';
import { LineChart } from 'react-native-gifted-charts';
import { useColorScheme } from 'nativewind';
import { useGetWalletNetWorthQuery, useGetWalletTxListQuery, useGetWalletHistoricalNetWorthQuery } from '../store/api/birdeyeApi';
import { useGetUserQuery } from '../store/api/privyApi';
import { useAuth } from '../context/AuthContext';
import { Image, ActivityIndicator, Alert } from 'react-native';

const { width } = Dimensions.get('window');

export function AccountScreen() {
  const { colorScheme, toggleColorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [activeTimeframe, setActiveTimeframe] = useState('1Y');
  const [activeTab, setActiveTab] = useState<'Holdings' | 'Activities'>('Holdings');
  const [copied, setCopied] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const { user } = useAuth();
  
  // Fetch Privy user data
  const { data: privyUser, isLoading: isLoadingPrivy, refetch: refetchPrivy } = useGetUserQuery(user?.id || '', { skip: !user?.id });
  
  // Extract the first wallet address from either wallets array or linked_accounts array
  const walletAddress = privyUser?.wallets?.[0]?.address || privyUser?.linked_accounts?.find((acc: any) => acc.type === 'wallet')?.address || '';

  const { data: netWorthData, isLoading: isLoadingNetWorth, refetch: refetchNetWorth } = useGetWalletNetWorthQuery(walletAddress, { skip: !walletAddress });
  const { data: txData, isLoading: isLoadingTx, refetch: refetchTx } = useGetWalletTxListQuery(walletAddress, { skip: !walletAddress });
  const { data: historicalData, isLoading: isLoadingHistorical, refetch: refetchHistorical } = useGetWalletHistoricalNetWorthQuery(walletAddress, { skip: !walletAddress });

  const timeframes = ['1D', '1W', '1M', '3M', '1Y'];

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    const promises: any[] = [refetchPrivy()];
    if (walletAddress) {
      promises.push(refetchNetWorth(), refetchTx(), refetchHistorical());
    }
    Promise.all(promises).finally(() => {
      setRefreshing(false);
    });
  }, [refetchPrivy, refetchNetWorth, refetchTx, refetchHistorical, walletAddress]);

  const handleCopyWallet = () => {
    if (!walletAddress) return;
    // In a real app we'd use Clipboard.setString
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <ScrollView 
        showsVerticalScrollIndicator={false} 
        contentContainerStyle={{ paddingBottom: 100 }}
        refreshControl={
          <RefreshControl 
            refreshing={refreshing} 
            onRefresh={onRefresh} 
            tintColor="#27ED80" 
            colors={["#27ED80"]}
          />
        }
      >
        
        {/* Search Header from Home */}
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

        {isLoadingPrivy ? (
          <View className="mt-20 items-center justify-center">
            <ActivityIndicator color="#27ED80" size="large" />
            <Text className="text-muted-foreground mt-4">Loading your account...</Text>
          </View>
        ) : !walletAddress ? (
          <View className="mt-20 items-center justify-center px-6">
            <Text className="text-foreground text-lg font-bold text-center">No Wallet Found</Text>
            <Text className="text-muted-foreground text-center mt-2 mb-6">It looks like a wallet hasn't been created for your account yet.</Text>
            
            <TouchableOpacity 
              className="bg-[#27ED80] h-[50px] px-8 rounded-full justify-center items-center"
              onPress={() => Alert.alert('Coming Soon', 'Wallet creation inside the app will be supported shortly.')}
            >
              <Text className="text-black font-bold text-base">Create Wallet</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            {/* Balance Section */}
            <View className="px-5 mt-4">
              <View className="flex-row items-center justify-between">
                <Text className="text-foreground font-bold text-4xl">
                  ${netWorthData?.data?.total_value ? parseFloat(netWorthData.data.total_value).toFixed(2) : '0.00'}
                </Text>
                
                <TouchableOpacity 
                  onPress={handleCopyWallet}
                  className="bg-secondary rounded-full px-3 py-1.5 flex-row items-center"
                >
                  {copied ? (
                    <CheckCircle2 color="#A0AAB4" size={14} className="mr-1.5" />
                  ) : (
                    <Copy color="#A0AAB4" size={14} className="mr-1.5" />
                  )}
                  <Text className="text-foreground text-sm font-bold">
                    {walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}
                  </Text>
                </TouchableOpacity>
              </View>
              
              <View className="flex-row items-center justify-between mt-1">
                <View className="flex-row items-center">
                  <ArrowUp color="#27ED80" size={14} />
                  <Text className="text-[#27ED80] font-bold text-sm ml-1">$0.00 <Text className="text-muted-foreground font-normal">Past year</Text></Text>
                </View>
                <Text className="text-[#27ED80] text-sm font-bold border-b border-[#27ED80]">Value</Text>
              </View>
            </View>

            {/* Networth Chart */}
            <View className="mt-8 px-2">
              {isLoadingHistorical ? (
                <View style={{ height: 220, justifyContent: 'center', alignItems: 'center' }}>
                  <ActivityIndicator color="#27ED80" />
                </View>
              ) : (
                (() => {
                  // Convert API data to chart format
                  const historyItems = historicalData?.data?.history || [];
                  const chartData = [...historyItems]
                    .reverse()
                    .map((item, index) => {
                      const dateObj = new Date(item.timestamp);
                      const labelText = dateObj.toLocaleDateString('en-US', { day: 'numeric', month: 'short' });
                      return {
                        value: item.net_worth,
                        date: labelText,
                        label: index % Math.ceil(historyItems.length / 5) === 0 ? labelText : undefined, // show ~5 labels
                      };
                    });

                  // If we have no data, fallback to empty
                  if (chartData.length === 0) {
                    return <Text className="text-center text-muted-foreground mt-10">No chart data available for this wallet.</Text>;
                  }

                  // Compute min and max for dynamic scaling
                  const minVal = Math.min(...chartData.map(d => d.value));
                  const maxVal = Math.max(...chartData.map(d => d.value));
                  const diff = maxVal - minVal;
                  const yAxisOffset = Math.max(0, minVal - diff * 0.1);
                  const stepValue = diff > 0 ? (maxVal - yAxisOffset) / 5 : 1;
                  const maxValue = maxVal + diff * 0.1;

                  return (
                  <LineChart
                    data={chartData}
                    width={width - 50}
                    height={220}
                    thickness={2}
                    color="#27ED80"
                    
                    // Background & Grid
                    backgroundColor="transparent"
                    rulesType="solid"
                    rulesColor="#1F2937"
                    yAxisColor="transparent"
                    xAxisColor="transparent"
                    
                    // Labels
                    yAxisTextStyle={{ color: '#A0AAB4', fontSize: 10 }}
                    xAxisLabelTextStyle={{ color: '#A0AAB4', fontSize: 10 }}
                    yAxisOffset={yAxisOffset}
                    stepValue={stepValue}
                    noOfSections={5}
                    maxValue={maxValue}
                    formatYLabel={(label) => Number(label).toFixed(2)}
                
                    // Area Chart effect
                    areaChart
                    startFillColor="#27ED80"
                    startOpacity={0.4}
                    endFillColor="#27ED80"
                    endOpacity={0.01}
                    
                    // Hide normal data points
                    hideDataPoints
                    
                    // Pointer configuration
                    pointerConfig={{
                      pointerStripHeight: 220,
                      pointerStripColor: '#A0AAB4',
                      pointerStripWidth: 1,
                      pointerColor: 'white',
                      radius: 6,
                      activatePointersOnLongPress: true,
                      autoAdjustPointerLabelPosition: true,
                      pointerLabelWidth: 120,
                      pointerLabelHeight: 60,
                      pointerLabelComponent: (items: any[]) => {
                        return (
                          <View className="items-center justify-center -mt-12 w-[120px]">
                            <Text className="text-white text-xs mb-1.5 font-bold">{items[0].date}</Text>
                            <View className="bg-white px-3 py-1.5 rounded-full">
                              <Text className="text-black font-bold text-base">${items[0].value.toFixed(2)}</Text>
                            </View>
                          </View>
                        );
                      },
                    }}
                    initialSpacing={10}
                    isAnimated
                  />
                );
              })()
              )}
            </View>

            {/* Timeframe Selector */}
            <View className="flex-row justify-between px-6 mt-4">
              {timeframes.map((tf) => (
                <TouchableOpacity 
                  key={tf}
                  onPress={() => setActiveTimeframe(tf)}
                  className={`px-3 py-1 rounded-full ${activeTimeframe === tf ? 'bg-[#27ED80]' : 'bg-transparent'}`}
                >
                  <Text className={`text-xs font-bold ${activeTimeframe === tf ? (isDark ? 'text-black' : 'text-white') : 'text-[#27ED80]'}`}>
                    {tf}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Action Buttons */}
            <View className="flex-row justify-between px-8 mt-8">
              <View className="items-center">
                <TouchableOpacity className="w-14 h-14 bg-[#27ED80] rounded-full items-center justify-center mb-2">
                  <ArrowUpRight color="black" size={24} />
                </TouchableOpacity>
                <Text className="text-foreground font-bold text-sm">Send</Text>
              </View>
              
              <View className="items-center">
                <TouchableOpacity className="w-14 h-14 bg-[#27ED80] rounded-full items-center justify-center mb-2">
                  <ArrowDownLeft color="black" size={24} />
                </TouchableOpacity>
                <Text className="text-foreground font-bold text-sm">Receive</Text>
              </View>
              
              <View className="items-center">
                <TouchableOpacity className="w-14 h-14 bg-[#27ED80] rounded-full items-center justify-center mb-2">
                  <Plus color="black" size={24} />
                </TouchableOpacity>
                <Text className="text-foreground font-bold text-sm">Deposit</Text>
              </View>
              
              <View className="items-center">
                <TouchableOpacity className="w-14 h-14 bg-[#27ED80] rounded-full items-center justify-center mb-2">
                  <Minus color="black" size={24} />
                </TouchableOpacity>
                <Text className="text-foreground font-bold text-sm">Withdraw</Text>
              </View>
            </View>

            {/* Tabs for Holdings / Activities */}
            <View className="flex-row px-5 mt-10 border-b border-secondary pb-2">
              <TouchableOpacity 
                className="mr-6" 
                onPress={() => setActiveTab('Holdings')}
              >
                <Text className={`text-lg font-bold ${activeTab === 'Holdings' ? 'text-foreground' : 'text-muted-foreground'}`}>Holdings</Text>
                {activeTab === 'Holdings' && <View className="h-1 bg-[#27ED80] absolute -bottom-2.5 left-0 right-0 rounded-t-full" />}
              </TouchableOpacity>
              <TouchableOpacity 
                onPress={() => setActiveTab('Activities')}
              >
                <Text className={`text-lg font-bold ${activeTab === 'Activities' ? 'text-foreground' : 'text-muted-foreground'}`}>Activities</Text>
                {activeTab === 'Activities' && <View className="h-1 bg-[#27ED80] absolute -bottom-2.5 left-0 right-0 rounded-t-full" />}
              </TouchableOpacity>
            </View>

            {/* Tab Content */}
            <View className="px-5 mt-4">
              {activeTab === 'Holdings' ? (
                isLoadingNetWorth ? (
                  <ActivityIndicator color="#27ED80" className="mt-8" />
                ) : (
                  netWorthData?.data?.items?.length ? (
                    netWorthData.data.items.map((item: any, index: number) => (
                      <View key={index} className="flex-row items-center justify-between py-3 border-b border-secondary">
                        <View className="flex-row items-center">
                          <Image source={{ uri: item.logo_uri }} className="w-10 h-10 rounded-full mr-3" />
                          <View>
                            <Text className="text-foreground font-bold text-base">{item.name}</Text>
                            <Text className="text-muted-foreground text-xs">{item.amount.toLocaleString()} {item.symbol}</Text>
                          </View>
                        </View>
                        <View className="items-end">
                          <Text className="text-foreground font-bold text-base">${parseFloat(item.value).toFixed(2)}</Text>
                          <Text className="text-muted-foreground text-xs">@ ${item.price.toFixed(4)}</Text>
                        </View>
                      </View>
                    ))
                  ) : (
                    <Text className="text-center text-muted-foreground mt-4">No holdings found.</Text>
                  )
                )
              ) : (
                isLoadingTx ? (
                  <ActivityIndicator color="#27ED80" className="mt-8" />
                ) : (
                  txData?.data?.solana?.length ? (
                    txData.data.solana.slice(0, 10).map((tx: any, index: number) => (
                      <View key={index} className="flex-row items-center justify-between py-3 border-b border-secondary">
                        <View className="flex-row items-center">
                          <View className="w-10 h-10 rounded-full bg-secondary items-center justify-center mr-3">
                            <ArrowUpRight color={tx.mainAction === 'send' ? '#ff4444' : '#27ED80'} size={20} />
                          </View>
                          <View>
                            <Text className="text-foreground font-bold text-base capitalize">{tx.mainAction}</Text>
                            <Text className="text-muted-foreground text-xs">{new Date(tx.blockTime).toLocaleDateString()}</Text>
                          </View>
                        </View>
                        <View className="items-end">
                          <Text className={`font-bold text-base ${tx.mainAction === 'send' ? 'text-destructive' : 'text-[#27ED80]'}`}>
                            {tx.mainAction === 'send' ? '-' : '+'}{tx.balanceChange?.[0]?.amount ? Math.abs(tx.balanceChange[0].amount / Math.pow(10, tx.balanceChange[0].decimals || 9)).toFixed(4) : '0'} SOL
                          </Text>
                        </View>
                      </View>
                    ))
                  ) : (
                    <Text className="text-center text-muted-foreground mt-4">No activities found.</Text>
                  )
                )
              )}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
