import React, { useState as useCoralState } from 'react';
import {
    View as AbyssSceneBox,
    Image as AbyssBackdrop,
    Platform as AbyssOS,
    Dimensions as AbyssScreen,
} from 'react-native';

import WhispersOceanHeader from './WhispersOceanHeader';
import WhispersOceanSettings from './WhispersOceanSettings';
import WhispersOceanTidesOfRelaxationPage from './WhispersOceanTidesOfRelaxationPage';
import ShakeMainScene from './WhispersButtonsPage';

const { width: surfWidth, height: surfHeight } = AbyssScreen.get('window');

type AbyssSectionKey =
    | 'Whispers Of the Ocean Buttons Main To Other'
    | 'Whispers Of the Fast Relaxation'
    | 'Whispers Of the Ocean Settings'
    | 'Whispers Of the Ocean Tides Of Relaxation'
    | 'Whispers Stories Of the Ocean'
    | 'Whispers Of the Saved Ocean';

const WhispersOfTheOceanMainGateway: React.FC = () => {
    const [screenShape, setScreenShape] = useCoralState({
        width: surfWidth,
        height: surfHeight,
    });
    const [currentView, setCurrentView] = useCoralState<AbyssSectionKey>(
        'Whispers Of the Ocean Buttons Main To Other'
    );
    const [isWhispersDetailsOpened, setIsWhispersDetailsOpened] =
        useCoralState(false);
    const [savedOrNot, setSavedOrNot] = useCoralState<'saved' | 'not saved'>(
        'not saved'
    );

    const drawCurrentScene = () => {
        switch (currentView) {
            case 'Whispers Of the Ocean Buttons Main To Other':
                return (
                    <ShakeMainScene
                        setWhispersPg={setCurrentView}
                        setSavedOrNot={setSavedOrNot}
                        setIsWhispersDetailsOpened={setIsWhispersDetailsOpened}
                    />
                );

            case 'Whispers Of the Ocean Settings':
                return (
                    <WhispersOceanSettings setWhispersPg={setCurrentView} />
                );

            case 'Whispers Of the Ocean Tides Of Relaxation':
            case 'Whispers Stories Of the Ocean':
            case 'Whispers Of the Saved Ocean':
            case 'Whispers Of the Fast Relaxation':
                return (
                    <WhispersOceanTidesOfRelaxationPage
                        isWhispersDetailsOpened={isWhispersDetailsOpened}
                        setIsWhispersDetailsOpened={setIsWhispersDetailsOpened}
                        savedOrNot={savedOrNot}
                        whispersPg={currentView}
                    />
                );

            default:
                return null;
        }
    };

    return (
        <AbyssSceneBox
            style={{
                flex: 1,
                width: screenShape.width,
                height: screenShape.height,
                backgroundColor: '#000',
            }}
        >
            <AbyssBackdrop
                source={require('../WhispersOfTheAppOceanAssets/WhispersOfTheAppOceanImages/whispersBagrOfAll.png')}
                resizeMode="cover"
                style={{
                    position: 'absolute',
                    width: screenShape.width,
                    height: screenShape.height,
                    top: 0,
                    left: 0,
                }}
            />

            {AbyssOS.OS === 'android' && (
                <AbyssSceneBox
                    style={{
                        paddingTop: screenShape.height * 0.0412,
                    }}
                />
            )}

            {currentView !== 'Whispers Of the Ocean Buttons Main To Other' && (
                <WhispersOceanHeader
                    currentPage={currentView}
                    setCurrentPage={setCurrentView}
                    isWhispersDetailsOpened={isWhispersDetailsOpened}
                    setIsWhispersDetailsOpened={setIsWhispersDetailsOpened}
                />
            )}

            {drawCurrentScene()}
        </AbyssSceneBox>
    );
};

export default WhispersOfTheOceanMainGateway;