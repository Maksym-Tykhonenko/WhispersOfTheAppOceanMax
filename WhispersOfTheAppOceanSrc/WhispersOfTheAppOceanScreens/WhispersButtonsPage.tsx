import React from 'react';
import {
    TouchableOpacity,
    View as OceanSurface,
    Image as OceanSymbol,
    Text as OceanText,
    Dimensions as OceanWindow,
} from 'react-native';
import { whispersFontsOcean } from '../whispersFontsOcean';
import LinearGradient from 'react-native-linear-gradient';
import JellyfishLoaderWhis from '../WhispersOfTheAppOceanComponents/JellyfishLoaderWhis';

const GOLD_TONE = '#ebcc1c';
const TEAL_DEPTH = '#025F70';

const settingsIcon = require('../WhispersOfTheAppOceanAssets/WhispersOfTheAppOceanImages/whispersSettings.png');
const bookmarkIcon = require('../WhispersOfTheAppOceanAssets/WhispersOfTheAppOceanImages/whispersBookmarkFull.png');

const navMain = [
    {
        label: 'Fast \nRelaxation',
        accessibilityLabel: 'Fast Relaxation',
        go: (setWhispersPg: any) =>
            setWhispersPg('Whispers Of the Fast Relaxation'),
        gap: 0.035,
    },
    {
        label: 'Tides of\nRelaxation',
        accessibilityLabel: 'Tides of Relaxation',
        go: (setWhispersPg: any) =>
            setWhispersPg('Whispers Of the Ocean Tides Of Relaxation'),
        gap: 0.035,
    },
    {
        label: 'Stories',
        accessibilityLabel: 'Stories',
        go: (setWhispersPg: any) =>
            setWhispersPg('Whispers Stories Of the Ocean'),
        gap: 0.035,
    },
];

const navIcons = [
    {
        icon: settingsIcon,
        accessibilityLabel: 'Settings',
        go: (setWhispersPg: any) =>
            setWhispersPg('Whispers Of the Ocean Settings'),
        marginSide: 'right',
    },
    {
        icon: bookmarkIcon,
        accessibilityLabel: 'Bookmarks',
        go: (setWhispersPg: any) =>
            setWhispersPg('Whispers Of the Saved Ocean'),
        marginSide: 'left',
    },
];

const WhispersButtonsPage: React.FC<{ setWhispersPg: any, setIsWhispersDetailsOpened: any }> = ({ setWhispersPg, setIsWhispersDetailsOpened }) => {
    const { width: screenW, height: screenH } = OceanWindow.get('window');
    const [isJellyfishLoading, setIsJellyfishLoading] = React.useState(false);
    
    if (isJellyfishLoading) {
        return (
            <OceanSurface style={{
                alignItems: 'center',
                justifyContent: 'center',
                flex: 1,
                width: screenW,
                height: screenH,
            }}>
                <JellyfishLoaderWhis />
            </OceanSurface>
        )
    }

    const buttonMetrics = {
        w: screenW * 0.7,
        h: screenH * 0.12,
        border: screenW * 0.023,
        iconBox: screenW * 0.28,
    };

    return (
        <OceanSurface
            style={{
                flex: 1,
                justifyContent: 'center',
                alignItems: 'center',
                backgroundColor: 'transparent',
            }}
        >
            {/* Main action buttons */}
            {navMain.map((btn, i) => (
                <TouchableOpacity
                    key={btn.label}
                    activeOpacity={0.9}
                    onPress={() => {
                        if (btn.label === 'Fast \nRelaxation') {
                            setIsWhispersDetailsOpened(true);
                            setIsJellyfishLoading(true);
                            setTimeout(() => {
                                setIsJellyfishLoading(false);
                                btn.go(setWhispersPg);
                            }, 5000);
                            return;
                        }
                        btn.go(setWhispersPg)
                    }}
                    accessible
                    accessibilityLabel={btn.accessibilityLabel}
                    style={{
                        width: buttonMetrics.w,
                        height: buttonMetrics.h,
                        backgroundColor: TEAL_DEPTH,
                        borderColor: GOLD_TONE,
                        borderWidth: buttonMetrics.border,
                        justifyContent: 'center',
                        alignItems: 'center',
                        marginBottom: screenH * btn.gap,
                    }}
                >
                    {btn.label === 'Fast \nRelaxation' && (
                        <LinearGradient
                            start={{ x: 0.5, y: 0 }}
                            end={{ x: 0.5, y: 1 }}
                            colors={['#FF0000', '#FFFF00', '#00FF11', '#00D9FF', '#FF00FB',]}
                            style={{
                                position: 'absolute',
                                width: '100%',
                                height: '100%',
                            }}
                            locations={[0, 0.26, 0.44, 0.69, 1]}
                        />
                    )}
                    <OceanText
                        style={{
                            fontFamily: whispersFontsOcean.whispersCrimBold,
                            color: btn.label === 'Fast \nRelaxation' ? '#373019' : GOLD_TONE,
                            textAlign: 'center',
                            fontSize: screenW * 0.074,
                        }}
                        numberOfLines={2}
                        adjustsFontSizeToFit
                    >
                        {btn.label}
                    </OceanText>
                </TouchableOpacity>
            ))}

            {/* Icon shortcut row */}
            <OceanSurface
                style={{
                    flexDirection: 'row',
                    justifyContent: 'center',
                }}
            >
                {navIcons.map((btn) => (
                    <TouchableOpacity
                        key={btn.accessibilityLabel}
                        onPress={() => btn.go(setWhispersPg)}
                        accessible
                        accessibilityLabel={btn.accessibilityLabel}
                        style={{
                            width: buttonMetrics.iconBox,
                            height: buttonMetrics.iconBox,
                            borderColor: GOLD_TONE,
                            borderWidth: buttonMetrics.border,
                            backgroundColor: TEAL_DEPTH,
                            justifyContent: 'center',
                            alignItems: 'center',
                            marginRight:
                                btn.marginSide === 'right'
                                    ? screenW * 0.06
                                    : undefined,
                            marginLeft:
                                btn.marginSide === 'left'
                                    ? screenW * 0.06
                                    : undefined,
                        }}
                    >
                        <OceanSymbol
                            source={btn.icon}
                            style={{
                                width: buttonMetrics.iconBox * 0.52,
                                height: buttonMetrics.iconBox * 0.52,
                                resizeMode: 'contain',
                            }}
                        />
                    </TouchableOpacity>
                ))}
            </OceanSurface>
        </OceanSurface>
    );
};

export default WhispersButtonsPage;