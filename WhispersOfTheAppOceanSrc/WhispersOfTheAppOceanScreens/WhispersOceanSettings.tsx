import AsyncStorage from '@react-native-async-storage/async-storage';
import { whispersFontsOcean } from '../whispersFontsOcean';
import React, { useEffect, useState } from 'react';
import {
    TouchableOpacity,
    Image as OceanSymbol,
    Text as OceanLabel,
    Dimensions as OceanViewport,
    SafeAreaView,
    Linking,
    Share,
    View,
} from 'react-native';

const GOLD_TONE = '#ebcc1c';
const DEEP_TEAL = '#025F70';
const STORAGE_TRACK_STATS = 'whispersTrackStats';
const STORAGE_STORY_STATS = 'whispersStoryStats';

const STORAGE_MARK_TRACKS = 'whispersSavedTracks';
const STORAGE_MARK_STORIES = 'whispersSavedStories';

function formatTime(totalSeconds: number) {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    return `${hours}h. ${minutes}m.`;
}

const statsConfig = [
    {
        label: 'How much time was spent listening to the ocean sounds',
        value: (stats: any) => formatTime(stats.totalSeconds),
    },
    {
        label: 'How many times were the songs listened to',
        value: (stats: any) => stats.totalTrackPlays,
    },
    {
        label: 'How many saved tracks and stories',
        value: (stats: any) => stats.totalSavedItems,
    },
];

const WhispersOceanSettings: React.FC = ({ setWhispersPg }) => {
    const { width: screenW, height: screenH } = OceanViewport.get('window');

    // Layout metrics
    const sizes = {
        buttonW: screenW * 0.85,
        buttonH: screenH * 0.08,
        borderW: 4,
    };

    // Buttons content
    const oceanSettingsButtons = [
        {
            label: 'Politics',
            accessibilityLabel: 'Politics',
            onPress: () => Linking.openURL('https://www.termsfeed.com/live/233a959e-b9a8-4858-b69c-7c3641efff67'),
            style: { marginBottom: 0.04 },
        },
        {
            label: 'Share the app',
            accessibilityLabel: 'Share the app',
            onPress: () =>
                Share.share({
                    message:
                        'Load Whispers of the Ocean to unlock the calming sounds of the sea and soothing stories!',
                }),
            style: { marginBottom: 0.02 },
            icon: require('../WhispersOfTheAppOceanAssets/WhispersOfTheAppOceanImages/whispersShare.png'),
        },
    ];

    // Стейт для статистики
    const [stats, setStats] = useState({
        totalSeconds: 0,
        totalTrackPlays: 0,
        totalSavedItems: 0,
    });

    useEffect(() => {
        const loadStats = async () => {
            try {
                // Треки
                const statsRaw = await AsyncStorage.getItem(STORAGE_TRACK_STATS);
                let statsObj = statsRaw ? JSON.parse(statsRaw) : {};
                let totalSeconds = 0;
                let totalTrackPlays = 0;
                Object.values(statsObj).forEach((item: any) => {
                    totalSeconds += item.totalListenSeconds || 0;
                    totalTrackPlays += item.playCount || 0;
                });

                // Збережені треки та історії
                const savedTracksRaw = await AsyncStorage.getItem(STORAGE_MARK_TRACKS);
                const savedStoriesRaw = await AsyncStorage.getItem(STORAGE_MARK_STORIES);
                const savedTracks = savedTracksRaw ? JSON.parse(savedTracksRaw) : [];
                const savedStories = savedStoriesRaw ? JSON.parse(savedStoriesRaw) : [];
                const totalSavedItems = savedTracks.length + savedStories.length;

                setStats({
                    totalSeconds,
                    totalTrackPlays,
                    totalSavedItems,
                });

            } catch { }
        };
        loadStats();
    }, []);

    return (
        <SafeAreaView
            style={{
                flex: 1,
                alignItems: 'center',
                backgroundColor: 'transparent',
                justifyContent: 'space-between'
            }}
        >
            <View
                style={{
                    borderWidth: 3,
                    borderColor: GOLD_TONE,
                    backgroundColor: DEEP_TEAL,
                    padding: screenW * 0.05,
                    marginTop: screenH * 0.03,
                    marginBottom: screenH * 0.04,
                    width: sizes.buttonW,
                }}
            >
                {statsConfig.map((item, idx) => (
                    <React.Fragment key={item.label}>
                        <View
                            style={{
                                flexDirection: 'row',
                                justifyContent: 'space-between',
                                marginBottom: idx < statsConfig.length - 1 ? screenH * 0.01 : 0,
                            }}
                        >
                            <OceanLabel
                                style={{
                                    color: GOLD_TONE,
                                    fontFamily: whispersFontsOcean.whispersCrimBold,
                                    fontSize: screenW * 0.045,
                                    maxWidth: sizes.buttonW * 0.6,
                                }}
                            >
                                {item.label}
                            </OceanLabel>
                            <OceanLabel
                                style={{
                                    color: GOLD_TONE,
                                    fontFamily: whispersFontsOcean.whispersCrimBold,
                                    fontSize: screenW * 0.045,
                                }}
                            >
                                {item.value(stats)}
                            </OceanLabel>
                        </View>
                        {idx < statsConfig.length - 1 && (
                            <View
                                style={{
                                    borderBottomWidth: 1,
                                    borderBottomColor: GOLD_TONE,
                                    marginBottom: screenH * 0.01,
                                }}
                            />
                        )}
                    </React.Fragment>
                ))}
            </View>

            <View>
                {oceanSettingsButtons.map((btn) => (
                    <TouchableOpacity
                        key={btn.label}
                        activeOpacity={0.9}
                        style={{
                            width: sizes.buttonW,
                            height: sizes.buttonH,
                            borderWidth: sizes.borderW,
                            borderColor: GOLD_TONE,
                            backgroundColor: DEEP_TEAL,
                            justifyContent: 'center',
                            alignItems: 'center',
                            flexDirection: 'row',
                            marginBottom: screenH * btn.style.marginBottom,
                        }}
                        accessible
                        accessibilityLabel={btn.accessibilityLabel}
                        onPress={btn.onPress ? () => btn.onPress(setWhispersPg) : undefined}
                    >
                        <OceanLabel
                            style={{
                                color: GOLD_TONE,
                                fontFamily: whispersFontsOcean.whispersCrimBold,
                                fontSize: screenW * 0.075,
                                textAlign: 'center',
                            }}
                            numberOfLines={2}
                            adjustsFontSizeToFit
                        >
                            {btn.label}
                        </OceanLabel>

                        {btn.icon && (
                            <OceanSymbol
                                source={btn.icon}
                                style={{
                                    width: screenW * 0.07,
                                    height: screenW * 0.07,
                                    marginLeft: screenW * 0.03,
                                    resizeMode: 'contain',
                                }}
                            />
                        )}
                    </TouchableOpacity>
                ))}
            </View>
        </SafeAreaView>
    );
};

export default WhispersOceanSettings;