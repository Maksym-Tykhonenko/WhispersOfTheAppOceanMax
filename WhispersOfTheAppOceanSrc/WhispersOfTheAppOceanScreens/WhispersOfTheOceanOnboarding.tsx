import React, {
    useState as useTidePhase,
    useEffect as useTideEffect,
    useRef as useTideRef,
} from 'react';
import {
    View as CoralView,
    Image as CoralImg,
    useWindowDimensions as useCoralMetrics,
    Pressable as CoralTouch,
    Text as CoralTxt,
} from 'react-native';
import { useNavigation as useCoralNav } from '@react-navigation/native';
import { whispersFontsOcean } from '../whispersFontsOcean';
import { Animated as CoralAnim } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

const WhispersOfTheOceanOnboarding: React.FC = () => {
    const { width: reefSpan, height: reefDepth } = useCoralMetrics();
    const coralNav = useCoralNav();
    const [narrativeStep, setNarrativeStep] = useTidePhase(0);
    const mistFade = useTideRef(new CoralAnim.Value(1)).current;

    const lorePassages = [
        `In the twilight between tides, voices drift through the current. They speak of forgotten crowns and eternal calm.`,
        `Whispers rise from the deep — pearls that glow with secrets untold, songs older than the moon.`,
        `You’ve heard the ocean’s call. Beyond the coral veil lies your fate — dive into the heart of whispers.`,
    ];

    const handleAdvance = () => {
        const last = lorePassages.length - 1;
        CoralAnim.timing(mistFade, {
            toValue: 0,
            duration: 320,
            useNativeDriver: true,
        }).start(() => {
            if (narrativeStep < last) {
                setNarrativeStep(p => p + 1);
            } else {
                coralNav.replace?.('WhispersOfTheOceanMainGateway');
            }
            CoralAnim.timing(mistFade, {
                toValue: 1,
                duration: 340,
                useNativeDriver: true,
            }).start();
        });
    };

    useTideEffect(() => {
        mistFade.setValue(1);
    }, [narrativeStep]);

    return (
        <CoralView
            style={{
                flex: 1,
                width: reefSpan,
                height: reefDepth,
                backgroundColor: '#000',
            }}
        >
            <CoralImg
                source={require('../WhispersOfTheAppOceanAssets/WhispersOfTheAppOceanImages/whispersBagr.png')}
                resizeMode="cover"
                style={{
                    width: reefSpan,
                    top: 0,
                    height: reefDepth,
                    position: 'absolute',
                    left: 0,
                }}
            />

            <CoralImg
                source={require('../WhispersOfTheAppOceanAssets/WhispersOfTheAppOceanImages/whispersLabel.png')}
                resizeMode="contain"
                style={{
                    marginTop: reefDepth * 0.1,
                    alignSelf: 'center',
                    width: reefSpan * 0.72,
                    height: reefDepth * 0.15,
                }}
            />

            <CoralAnim.View
                style={{
                    opacity: mistFade,
                    paddingHorizontal: reefSpan * 0.08,
                    marginTop: reefDepth * 0.03,
                }}
            >
                <CoralTxt
                    style={{
                        textShadowRadius: 7,
                        fontSize: reefSpan * 0.046,
                        fontFamily: whispersFontsOcean.whispersCrimBold,
                        color: '#000000ff',
                        textAlign: 'center',
                        textShadowColor: '#035663',
                        textShadowOffset: { width: 0, height: 2 },
                        lineHeight: reefSpan * 0.064,
                    }}
                >
                    {lorePassages[narrativeStep]}
                </CoralTxt>
            </CoralAnim.View>

            <CoralTouch
                onPress={handleAdvance}
                style={{
                    alignItems: 'center',
                    bottom: reefDepth * 0.045,
                    borderRadius: reefSpan * 0.03,
                    alignSelf: 'center',
                    height: reefDepth * 0.09,
                    width: reefSpan * 0.58,
                    justifyContent: 'center',
                    overflow: 'hidden',
                    borderColor: '#E8C33E',
                    borderWidth: reefSpan * 0.014,
                    position: 'absolute',
                }}
            >
                <LinearGradient
                    style={{
                        position: 'absolute',
                        width: '100%',
                        height: '100%',
                    }}
                    colors={['#025F70', '#013E4D']}
                    start={{ x: 0.5, y: 0 }}
                    end={{ x: 0.5, y: 1 }}
                />
                <CoralTxt
                    style={{
                        fontSize: reefSpan * 0.08,
                        fontFamily: whispersFontsOcean.whispersCrimBold,
                        color: '#F7E48D',
                    }}
                >
                    {narrativeStep === lorePassages.length - 1 ? 'Begin' : 'Continue'}
                </CoralTxt>
            </CoralTouch>
        </CoralView>
    );
};

export default WhispersOfTheOceanOnboarding;
