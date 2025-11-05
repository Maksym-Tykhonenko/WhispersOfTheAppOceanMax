import React from 'react';
import {
    TouchableOpacity,
    Image as OceanSymbol,
    Text as OceanLabel,
    View as OceanFrame,
    Pressable,
    Dimensions as OceanViewport,
    SafeAreaView,
} from 'react-native';
import { whispersFontsOcean } from '../whispersFontsOcean';
import { LinearGradient } from 'react-native-linear-gradient';

const GOLD_TONE = '#ebcc1c';
const DEEP_TEAL = '#025F70';

const OCEAN_PAGE_TITLES: Record<string, string> = {
    'Whispers Of the Ocean Buttons Main To Other': 'Home',
    'Whispers Of the Fast Relaxation': 'Fast Relaxation',
    'Whispers Of the Ocean Settings': 'Settings',
    'Whispers Of the Ocean Tides Of Relaxation': 'Tides of Relaxation',
    'Whispers Stories Of the Ocean': 'Stories',
    'Whispers Of the Saved Ocean': 'Saved',
};

const WhispersOceanHeader: React.FC<{
    currentPage: string;
    setCurrentPage: (pg: string) => void;
    isWhispersDetailsOpened: boolean;
    setIsWhispersDetailsOpened: (open: boolean) => void;
}> = ({
    currentPage,
    setCurrentPage,
    isWhispersDetailsOpened,
    setIsWhispersDetailsOpened,
}) => {
    const { width: screenW, height: screenH } = OceanViewport.get('window');

    const metrics = {
        w: screenW * 0.85,
        h: screenH * 0.08,
        border: 4,
        marginB: screenH * 0.03,
    };

    return (
        <SafeAreaView
            style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                width: metrics.w,
                alignSelf: 'center',
                marginBottom: metrics.marginB,
            }}
        >
            {/* Back button */}
            <TouchableOpacity
                activeOpacity={0.9}
                onPress={() => {
                    if (currentPage === 'Whispers Of the Fast Relaxation'){
                        setCurrentPage('Whispers Of the Ocean Buttons Main To Other');
                        return;
                    }
                    if (isWhispersDetailsOpened) setIsWhispersDetailsOpened(false);
                    else setCurrentPage('Whispers Of the Ocean Buttons Main To Other');
                }}
                accessible
                accessibilityLabel="Back"
            >
                <OceanSymbol
                    source={require('../WhispersOfTheAppOceanAssets/WhispersOfTheAppOceanImages/whispersBackArrow.png')}
                    style={{
                        width: screenW * 0.11,
                        height: screenW * 0.11,
                        resizeMode: 'contain',
                    }}
                />
            </TouchableOpacity>

            {/* Title box */}
            <OceanFrame
                style={{
                    width: metrics.w * 0.53,
                    height: metrics.h,
                    borderWidth: metrics.border,
                    borderColor: GOLD_TONE,
                    backgroundColor: DEEP_TEAL,
                    justifyContent: 'center',
                    alignItems: 'center',
                }}
            >
                {currentPage === 'Whispers Of the Fast Relaxation' && (
                    <LinearGradient
                        start={{ x: 0.5, y: 0 }}
                        end={{ x: 0.5, y: 1 }}
                        colors={['#FF0000', '#FFFF00', '#00FF11', '#00D9FF', '#FF00FB']}
                        style={{
                            position: 'absolute',
                            width: '100%',
                            height: '100%',
                        }}
                        locations={[0, 0.26, 0.44, 0.69, 1]}
                    />
                )}
                <OceanLabel
                    style={{
                        color: currentPage === 'Whispers Of the Fast Relaxation' ? '#373019' : GOLD_TONE,
                        fontFamily: whispersFontsOcean.whispersCrimBold,
                        fontSize: screenW * 0.07,
                        fontWeight: 'bold',
                        textAlign: 'center',
                        paddingHorizontal: screenW * 0.021,
                    }}
                    numberOfLines={1}
                    adjustsFontSizeToFit
                >
                    {OCEAN_PAGE_TITLES[currentPage] || 'Page'}
                </OceanLabel>
            </OceanFrame>

            {/* Spacer for symmetry */}
            <Pressable style={{ width: screenW * 0.11 }} />
        </SafeAreaView>
    );
};

export default WhispersOceanHeader;