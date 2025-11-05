const OCEAN_INIT_KEY = 'whispers_ocean_launch_state';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
    useLayoutEffect as useTideLayout,
    useEffect as useWaveEffect,
    useState as usePearlState,
} from 'react';
import { useNavigation as useTideNav } from '@react-navigation/native';
import {
    View as TideBox,
    Image as TideImg,
    Dimensions as TideScreen,
    Text as TideTxt,
} from 'react-native';
import { whispersFontsOcean } from '../whispersFontsOcean';

const WhispersOfTheOceanLoading: React.FC = () => {
    const { width: reefW, height: reefH } = TideScreen.get('window');
    const tideNav = useTideNav();

    useTideLayout(() => {
        let shouldIntro = false;

        const runBootstrap = async () => {
            try {
                const [storedFlag, oceanUser] = await Promise.all([
                    AsyncStorage.getItem(OCEAN_INIT_KEY),
                    AsyncStorage.getItem('whispersOceanUser'),
                ]);

                if (!storedFlag && !oceanUser) {
                    shouldIntro = true;
                    await AsyncStorage.setItem(OCEAN_INIT_KEY, 'true');
                }
            } catch (err) {
                if (__DEV__) console.warn('WhispersOfTheOceanLoading bootstrap:', err);
            }

            setTimeout(() => {
                tideNav.replace(
                    shouldIntro
                        ? 'WhispersOfTheOceanOnboarding'
                        : 'WhispersOfTheOceanMainGateway'
                );
            }, 3085);
        };

        runBootstrap();
    }, [tideNav]);

    const [dotsCount, setDotsCount] = usePearlState(1);
    useWaveEffect(() => {
        const animInt = setInterval(() => {
            setDotsCount(prev => (prev < 3 ? prev + 1 : 1));
        }, 500);
        return () => clearInterval(animInt);
    }, []);

    return (
        <TideBox
            style={{
                flex: 1,
                width: reefW,
                height: reefH,
                backgroundColor: '#000',
            }}
        >
            <TideImg
                source={require('../WhispersOfTheAppOceanAssets/WhispersOfTheAppOceanImages/whispersBagr.png')}
                resizeMode="cover"
                style={{
                    position: 'absolute',
                    width: reefW,
                    height: reefH,
                    top: 0,
                    left: 0,
                }}
            />
            <TideImg
                source={require('../WhispersOfTheAppOceanAssets/WhispersOfTheAppOceanImages/whispersLabel.png')}
                resizeMode="contain"
                style={{
                    alignSelf: 'center',
                    width: reefW * 0.72,
                    height: reefH * 0.25,
                    marginTop: reefH * 0.09,
                }}
            />
            <TideTxt
                style={{
                    position: 'absolute',
                    bottom: reefH * 0.06,
                    alignSelf: 'center',
                    fontSize: reefW * 0.078,
                    fontFamily: whispersFontsOcean.whispersCrimBold,
                    color: '#EBD21D',
                    textAlign: 'center',
                }}
            >
                Loading
                <TideTxt
                    style={{
                        fontSize: reefW * 0.078,
                        fontFamily: whispersFontsOcean.whispersCrimBold,
                        color: '#EBD21D',
                    }}
                >
                    {'.'.repeat(dotsCount)}
                </TideTxt>
            </TideTxt>
        </TideBox>
    );
};

export default WhispersOfTheOceanLoading;