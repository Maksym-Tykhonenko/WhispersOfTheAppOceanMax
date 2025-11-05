import React, {
    useEffect as useAbyssEffect,
    useState as useAbyssState,
    useRef as useAbyssRef,
} from 'react';
import {
    Image as AbyssImg,
    ScrollView as AbyssScroll,
    TouchableOpacity as CoralTap,
    Share as AbyssShare,
    SafeAreaView as AbyssSafe,
    Text as AbyssTxt,
    Dimensions as AbyssFrame,
    Pressable as CoralPress,
    View as AbyssWrap,
    Animated,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Sound from 'react-native-sound';
import { whispersFontsOcean } from '../whispersFontsOcean';
import whispersStories from '../WhispersOfTheAppDataOcean/whispersStories';

const OCEAN_GOLD = '#EBCD1E';
const OCEAN_DEEP = '#014C5E';
const STORAGE_MARK_TRACKS = 'whispersSavedTracks';
const STORAGE_MARK_STORIES = 'whispersSavedStories';

const STORAGE_STORY_STATS = 'whispersStoryStats';

// Тип для статистики історій
type StoryStats = {
    [storyId: string]: number; // просто кількість відкриттів
};

interface WhispersOceanTidesOfRelaxationPageProps {
    isWhispersDetailsOpened: boolean;
    setIsWhispersDetailsOpened: (opened: boolean) => void;
    savedOrNot: 'saved' | 'not saved';
    whispersPg: 'Whispers Of the Ocean Tides Of Relaxation' | 'Whispers Stories Of the Ocean' | 'Whispers Of the Saved Ocean' | 'Whispers Of the Fast Relaxation';
}

const WhispersOceanTidesOfRelaxationPage: React.FC<
    WhispersOceanTidesOfRelaxationPageProps
> = ({
    isWhispersDetailsOpened,
    setIsWhispersDetailsOpened,
    savedOrNot,
    whispersPg,
}) => {
        const { width: waveW, height: waveH } = AbyssFrame.get('window');
        const [focusedTale, setFocusedTale] = useAbyssState<any>(null);
        const [bookmarksTracks, setBookmarksTracks] = useAbyssState<string[]>([]);
        const [bookmarksStories, setBookmarksStories] = useAbyssState<string[]>([]);
        const [playingId, setPlayingId] = useAbyssState<number | null>(null);
        const [soundObj, setSoundObj] = useAbyssState<Sound | null>(null);
        const [duration, setDuration] = useAbyssState<number>(0);
        const [position, setPosition] = useAbyssState<number>(0);
        const [isScrubbing, setIsScrubbing] = useAbyssState<boolean>(false);
        const positionIntervalRef = useAbyssRef<number | null>(null);

        useAbyssEffect(() => {
            if (whispersPg === 'Whispers Of the Fast Relaxation') {
                // Фільтруємо тільки треки
                const tracks = whispersStories.filter(item => !!item.whispersTrack);
                if (tracks.length > 0) {
                    const randomTrack = tracks[Math.floor(Math.random() * tracks.length)];
                    setFocusedTale(randomTrack);
                    setIsWhispersDetailsOpened(true); // Відкриваємо деталі треку
                    // Одразу запускаємо відтворення треку
                    setTimeout(() => {
                        handleDetailsPlayPause(randomTrack);
                    }, 0);
                }
            }
        }, [whispersPg]);

        const boxW = waveW * 0.86;
        const boxH = waveH * 0.138;
        const frameW = waveW * 0.019;
        const imageSize = waveW * 0.15;
        const fontMain = waveW * 0.056;
        const btnFont = waveW * 0.061;
        const iconS = waveW * 0.07;

        // Додаємо анімований прогрес
        const progressAnim = useAbyssRef(new Animated.Value(0)).current;

        useAbyssEffect(() => {
            const loadMarks = async () => {
                try {
                    const storedTracks = await AsyncStorage.getItem(STORAGE_MARK_TRACKS);
                    if (storedTracks) setBookmarksTracks(JSON.parse(storedTracks));
                    const storedStories = await AsyncStorage.getItem(STORAGE_MARK_STORIES);
                    if (storedStories) setBookmarksStories(JSON.parse(storedStories));
                } catch { }
            };
            loadMarks();
        }, []);

        // Flip bookmark for track or story
        const flipBookmark = async (id: string, type: 'track' | 'story') => {
            if (type === 'track') {
                const next =
                    bookmarksTracks.indexOf(id) >= 0
                        ? bookmarksTracks.filter(x => x !== id)
                        : [...bookmarksTracks, id];
                setBookmarksTracks(next);
                try {
                    await AsyncStorage.setItem(STORAGE_MARK_TRACKS, JSON.stringify(next));
                } catch { }
            } else {
                const next =
                    bookmarksStories.indexOf(id) >= 0
                        ? bookmarksStories.filter(x => x !== id)
                        : [...bookmarksStories, id];
                setBookmarksStories(next);
                try {
                    await AsyncStorage.setItem(STORAGE_MARK_STORIES, JSON.stringify(next));
                } catch { }
            }
        };

        const shareCurrentTale = async () => {
            if (!focusedTale) return;
            try {
                await AbyssShare.share({
                    title: focusedTale.title,
                    message: focusedTale.story,
                });
            } catch { }
        };

        // start periodic update of current position
        const startPositionUpdater = (s: Sound) => {
            // clear existing
            if (positionIntervalRef.current) {
                clearInterval(positionIntervalRef.current);
                positionIntervalRef.current = null;
            }
            positionIntervalRef.current = setInterval(() => {
                // оновлюємо поточну позицію тільки якщо не scrubbing
                if (!isScrubbing && s && typeof s.getCurrentTime === 'function') {
                    s.getCurrentTime((secs: number) => {
                        setPosition(secs);
                    });
                }
            }, 80) as unknown as number; // було 500, стало 80мс
        };

        const stopPositionUpdater = () => {
            if (positionIntervalRef.current) {
                clearInterval(positionIntervalRef.current);
                positionIntervalRef.current = null;
            }
        };

        const seekTo = (s: Sound | null, seconds: number) => {
            if (!s) return;
            if (typeof s.setCurrentTime === 'function') {
                s.setCurrentTime(seconds);
                setPosition(seconds);
            }
        };

        const STORAGE_TRACK_STATS = 'whispersTrackStats';

        // Тип для статистики треку
        type TrackStats = {
            [trackId: string]: {
                playCount: number;
                totalListenSeconds: number;
                lastPlayed: string; // ISO string
            };
        };

        const updateTrackStats = async (trackId: string, listenedSeconds: number = 0) => {
            try {
                const statsRaw = await AsyncStorage.getItem(STORAGE_TRACK_STATS);
                let stats: TrackStats = statsRaw ? JSON.parse(statsRaw) : {};
                if (!stats[trackId]) {
                    stats[trackId] = {
                        playCount: 0,
                        totalListenSeconds: 0,
                        lastPlayed: '',
                    };
                }
                stats[trackId].playCount += 1;
                stats[trackId].totalListenSeconds += listenedSeconds;
                stats[trackId].lastPlayed = new Date().toISOString();
                await AsyncStorage.setItem(STORAGE_TRACK_STATS, JSON.stringify(stats));
            } catch (e) {
                // handle error
            }
        };



        // play/pause used inside details (focusedTale)
        const handleDetailsPlayPause = (tale: any) => {
            if (!tale) return;
            if (playingId === tale.id && soundObj) {
                // Просто пауза, не рахуємо
                soundObj.pause();
                setPlayingId(null);
                stopPositionUpdater();
                return;
            }
            // Якщо був інший трек — зупиняємо його
            if (soundObj && (soundObj as any)._trackId !== tale.id) {
                soundObj.stop(() => {
                    soundObj.release();
                });
                stopPositionUpdater();
                setPosition(0);
            }
            // Якщо трек вже створений, просто запускаємо його (без +1)
            if (soundObj && (soundObj as any)._trackId === tale.id && playingId === null) {
                soundObj.play((success) => {
                    setPlayingId(null);
                    soundObj.release();
                    stopPositionUpdater();
                    setPosition(0);
                });
                setPlayingId(tale.id);
                startPositionUpdater(soundObj);
                return;
            }
            // Стартуємо новий трек і рахуємо +1
            const s = new Sound(tale.whispersTrack, Sound.MAIN_BUNDLE, (err) => {
                if (!err) {
                    (s as any)._trackId = tale.id;
                    const dur = s.getDuration ? s.getDuration() : 0;
                    setDuration(dur);
                    s.play((success) => {
                        setPlayingId(null);
                        s.release();
                        stopPositionUpdater();
                        setPosition(0);
                    });
                    setPlayingId(tale.id);
                    setSoundObj(s);
                    startPositionUpdater(s);
                    updateTrackStats(tale.id, 0); // <-- +1 тільки тут!
                }
            });
        };
        const handlePlayPause = (item: any) => {
            if (playingId === item.id && soundObj) {
                // Просто пауза, не рахуємо
                soundObj.pause();
                setPlayingId(null);
                stopPositionUpdater();
            } else {
                // Якщо був інший трек — зупиняємо його
                if (soundObj) {
                    soundObj.stop(() => {
                        soundObj.release();
                    });
                    stopPositionUpdater();
                }
                // Стартуємо новий трек
                const s = new Sound(item.whispersTrack, Sound.MAIN_BUNDLE, (err) => {
                    if (!err) {
                        (s as any)._trackId = item.id;
                        const dur = s.getDuration ? s.getDuration() : 0;
                        setDuration(dur);
                        s.play((success) => {
                            setPlayingId(null);
                            s.release();
                            stopPositionUpdater();
                            setPosition(0);
                        });
                        setPlayingId(item.id);
                        setSoundObj(s);
                        startPositionUpdater(s);
                        updateTrackStats(item.id, 0); // <-- Рахуємо тільки тут!
                    }
                });
            }
        };

        // Оновлюємо duration при відкритті деталей, якщо soundObj вже існує для цього треку
        useAbyssEffect(() => {
            if (
                isWhispersDetailsOpened &&
                focusedTale &&
                soundObj &&
                (soundObj as any)._trackId === focusedTale.id
            ) {
                // Якщо duration ще не встановлено або змінився трек
                const dur = soundObj.getDuration ? soundObj.getDuration() : 0;
                setDuration(dur);
            }
        }, [isWhispersDetailsOpened, focusedTale, soundObj]);

        // Determine which items to show
        let itemsToShow = whispersStories;
        if (whispersPg === 'Whispers Of the Saved Ocean') {
            // Show only saved tracks and stories
            itemsToShow = whispersStories.filter(item => {
                // If item has whispersTrack, check tracks; else check stories
                if (item.whispersTrack) {
                    return bookmarksTracks.includes(item.id);
                } else {
                    return bookmarksStories.includes(item.id);
                }
            });
        }

        // Оновлюємо анімацію при зміні position/duration
        useAbyssEffect(() => {
            const progress = duration ? Math.max(0, Math.min(1, position / duration)) : 0;
            Animated.timing(progressAnim, {
                toValue: progress,
                duration: 80, // було 350, стало 80мс
                useNativeDriver: false,
            }).start();
        }, [position, duration]);

        // Генерація масиву висот для рисочок (барів) на основі id треку
        function getBarHeights(trackId: string, barsCount: number, minH: number, maxH: number) {
            // простий хеш + псевдорандом
            let seed = 0;
            for (let i = 0; i < trackId.length; i++) {
                seed += trackId.charCodeAt(i) * (i + 1);
            }
            const heights: number[] = [];
            let s = seed;
            for (let i = 0; i < barsCount; i++) {
                s = (s * 9301 + 49297) % 233280;
                const rnd = s / 233280;
                heights.push(Math.floor(minH + rnd * (maxH - minH)));
            }
            return heights;
        }

        const [storyReadCount, setStoryReadCount] = useAbyssState<number>(0);
        useAbyssEffect(() => {
            const loadStoryStats = async () => {
                if (focusedTale && !focusedTale.whispersTrack) {
                    try {
                        const statsRaw = await AsyncStorage.getItem(STORAGE_STORY_STATS);
                        let stats: StoryStats = statsRaw ? JSON.parse(statsRaw) : {};
                        setStoryReadCount(stats[focusedTale.id]?.readCount || 0);
                    } catch {
                        setStoryReadCount(0);
                    }
                }
            };
            loadStoryStats();
        }, [focusedTale, isWhispersDetailsOpened]);

        const updateStoryStats = async (storyId: string) => {
            try {
                const statsRaw = await AsyncStorage.getItem(STORAGE_STORY_STATS);
                let stats: { [storyId: string]: { readCount: number } } = statsRaw ? JSON.parse(statsRaw) : {};

                // Create object structure if it doesn't exist
                if (!stats[storyId]) {
                    stats[storyId] = { readCount: 0 };
                }

                // Increment the readCount
                stats[storyId].readCount += 1;

                await AsyncStorage.setItem(STORAGE_STORY_STATS, JSON.stringify(stats));
            } catch (e) {
                // handle error
            }
        };

        const detailsScrollRef = useAbyssRef<any>(null);

        useAbyssEffect(() => {
            if (detailsScrollRef.current) {
                detailsScrollRef.current.scrollTo({ y: 0, animated: false });
            }
        }, [focusedTale]);

        return (
            <AbyssWrap style={{ flex: 1, backgroundColor: 'transparent' }}>
                <AbyssSafe />
                {!isWhispersDetailsOpened ? (
                    whispersPg === 'Whispers Of the Saved Ocean' ? (
                        <AbyssScroll
                            contentContainerStyle={{
                                padding: waveW * 0.045,
                                alignItems: 'center',
                            }}
                        >
                            {/* Saved Tracks Section */}
                            {whispersStories
                                .filter(item => item.whispersTrack && bookmarksTracks.includes(item.id))
                                .map(item => (
                                    <AbyssWrap
                                        key={`track-${item.id}`}
                                        style={{
                                            width: boxW,
                                            shadowColor: '#000',
                                            backgroundColor: OCEAN_DEEP,
                                            borderColor: OCEAN_GOLD,
                                            shadowRadius: 5,
                                            borderWidth: frameW,
                                            flexDirection: 'row',
                                            alignItems: 'center',
                                            marginBottom: waveH * 0.03,
                                            height: boxH,
                                            shadowOpacity: 0.09,
                                            paddingHorizontal: waveW * 0.04,
                                            elevation: 2,
                                        }}
                                    >
                                        <AbyssImg
                                            source={item.image}
                                            style={{
                                                borderColor: OCEAN_GOLD,
                                                height: imageSize,
                                                borderWidth: waveW * 0.0068,
                                                marginRight: waveW * 0.04,
                                                width: imageSize,
                                            }}
                                            resizeMode="cover"
                                        />
                                        <AbyssWrap style={{ flex: 1 }}>
                                            <AbyssTxt
                                                style={{
                                                    fontFamily:
                                                        whispersFontsOcean.whispersCrimBold,
                                                    fontSize: fontMain,
                                                    color: OCEAN_GOLD,
                                                    fontWeight: 'bold',
                                                    marginBottom: waveH * 0.009,
                                                }}
                                                numberOfLines={1}
                                            >
                                                {item.title}
                                            </AbyssTxt>
                                            <CoralTap
                                                onPress={() => handlePlayPause(item)}
                                                accessibilityLabel={`Play ${item.title}`}
                                                style={{
                                                    alignItems: 'center',
                                                    backgroundColor: OCEAN_DEEP,
                                                    paddingHorizontal: waveW * 0.068,
                                                    paddingVertical: waveH * 0.004,
                                                    alignSelf: 'center',
                                                    justifyContent: 'center',
                                                }}
                                            >
                                                <AbyssImg
                                                    source={
                                                        playingId === item.id
                                                            ? require('../WhispersOfTheAppOceanAssets/WhispersOfTheAppOceanImages/whispersPause.png')
                                                            : require('../WhispersOfTheAppOceanAssets/WhispersOfTheAppOceanImages/whispersPlay.png')
                                                    }
                                                    style={{
                                                        width: waveW * 0.07,
                                                        height: waveW * 0.07,
                                                        tintColor: OCEAN_GOLD,
                                                        left: -waveW * 0.05,
                                                    }}
                                                    resizeMode="contain"
                                                />
                                            </CoralTap>
                                        </AbyssWrap>
                                        <CoralPress
                                            onPress={() => flipBookmark(item.id, 'track')}
                                            accessibilityLabel={`Bookmark ${item.title}`}
                                            style={{
                                                position: 'absolute',
                                                right: waveW * 0.02,
                                                bottom: waveH * 0.012,
                                                padding: waveW * 0.01,
                                            }}
                                        >
                                            <AbyssImg
                                                source={
                                                    bookmarksTracks.includes(item.id)
                                                        ? require('../WhispersOfTheAppOceanAssets/WhispersOfTheAppOceanImages/whispersBookmarkFull.png')
                                                        : require('../WhispersOfTheAppOceanAssets/WhispersOfTheAppOceanImages/whispersBookmarkEmpty.png')
                                                }
                                                style={{
                                                    width: iconS,
                                                    height: iconS,
                                                    tintColor: OCEAN_GOLD,
                                                }}
                                                resizeMode="contain"
                                            />
                                        </CoralPress>
                                    </AbyssWrap>
                                ))}

                            {/* Saved Stories Section */}
                            {whispersStories
                                .filter(item => bookmarksStories.includes(item.id))
                                .map(item => (
                                    <AbyssWrap
                                        key={`story-${item.id}`}
                                        style={{
                                            elevation: 2,
                                            width: boxW,
                                            shadowColor: '#000',
                                            backgroundColor: OCEAN_DEEP,
                                            borderColor: OCEAN_GOLD,
                                            paddingHorizontal: waveW * 0.04,
                                            shadowRadius: 5,
                                            flexDirection: 'row',
                                            alignItems: 'center',
                                            marginBottom: waveH * 0.03,
                                            height: boxH,
                                            shadowOpacity: 0.09,
                                            borderWidth: frameW,
                                        }}
                                    >
                                        <AbyssImg
                                            source={item.image}
                                            style={{
                                                borderColor: OCEAN_GOLD,
                                                height: imageSize,
                                                borderWidth: waveW * 0.0068,
                                                marginRight: waveW * 0.04,
                                                width: imageSize,
                                            }}
                                            resizeMode="cover"
                                        />
                                        <AbyssWrap style={{ flex: 1 }}>
                                            <AbyssTxt
                                                style={{
                                                    fontFamily:
                                                        whispersFontsOcean.whispersCrimBold,
                                                    fontSize: fontMain,
                                                    color: OCEAN_GOLD,
                                                    fontWeight: 'bold',
                                                    marginBottom: waveH * 0.009,
                                                }}
                                                numberOfLines={1}
                                            >
                                                {item.title}
                                            </AbyssTxt>
                                            <CoralTap
                                                onPress={() => {
                                                    setFocusedTale(item);
                                                    setIsWhispersDetailsOpened(true);
                                                    if (!item.whispersTrack) {
                                                        updateStoryStats(item.id.toString());
                                                    }
                                                }}
                                                accessibilityLabel={`Read ${item.title}`}
                                                style={{
                                                    backgroundColor: OCEAN_DEEP,
                                                    paddingVertical: waveH * 0.004,
                                                    borderWidth: frameW * 0.7,
                                                    borderColor: OCEAN_GOLD,
                                                    alignSelf: 'flex-start',
                                                    paddingHorizontal: waveW * 0.068,
                                                }}
                                            >
                                                <AbyssTxt
                                                    style={{
                                                        fontSize: btnFont,
                                                        fontFamily:
                                                            whispersFontsOcean.whispersCrimBold,
                                                        color: '#F9D96A',
                                                    }}
                                                >
                                                    Read
                                                </AbyssTxt>
                                            </CoralTap>
                                        </AbyssWrap>
                                        <CoralPress
                                            onPress={() => flipBookmark(item.id, 'story')}
                                            accessibilityLabel={`Bookmark ${item.title}`}
                                            style={{
                                                position: 'absolute',
                                                right: waveW * 0.02,
                                                bottom: waveH * 0.012,
                                                padding: waveW * 0.01,
                                            }}
                                        >
                                            <AbyssImg
                                                source={
                                                    bookmarksStories.includes(item.id)
                                                        ? require('../WhispersOfTheAppOceanAssets/WhispersOfTheAppOceanImages/whispersBookmarkFull.png')
                                                        : require('../WhispersOfTheAppOceanAssets/WhispersOfTheAppOceanImages/whispersBookmarkEmpty.png')
                                                }
                                                style={{
                                                    width: iconS,
                                                    height: iconS,
                                                    tintColor: OCEAN_GOLD,
                                                }}
                                                resizeMode="contain"
                                            />
                                        </CoralPress>
                                    </AbyssWrap>
                                ))}
                        </AbyssScroll>
                    ) : (
                        <AbyssScroll
                            contentContainerStyle={{
                                padding: waveW * 0.045,
                                alignItems: 'center',
                            }}
                        >
                            {itemsToShow.map(item => {
                                // Визначаємо тип bookmark для поточної сторінки
                                let isMarked = false;
                                let bookmarkType: 'track' | 'story';
                                if (whispersPg === 'Whispers Of the Ocean Tides Of Relaxation' || whispersPg === 'Whispers Of the Fast Relaxation') {
                                    isMarked = bookmarksTracks.includes(item.id);
                                    bookmarkType = 'track';
                                } else if (whispersPg === 'Whispers Stories Of the Ocean') {
                                    isMarked = bookmarksStories.includes(item.id);
                                    bookmarkType = 'story';
                                } else {
                                    // fallback (не має бути)
                                    isMarked = item.whispersTrack
                                        ? bookmarksTracks.includes(item.id)
                                        : bookmarksStories.includes(item.id);
                                    bookmarkType = item.whispersTrack ? 'track' : 'story';
                                }
                                // If it's the Tides page and item is a track — make the whole row touchable to open details
                                const RowWrapper: any = (whispersPg === 'Whispers Of the Ocean Tides Of Relaxation' && item.whispersTrack)
                                    ? CoralTap
                                    : AbyssWrap;
                                const rowOnPress = (whispersPg === 'Whispers Of the Ocean Tides Of Relaxation' && item.whispersTrack)
                                    ? () => {
                                        setFocusedTale(item);
                                        setIsWhispersDetailsOpened(true);
                                    }
                                    : undefined;

                                return (
                                    <RowWrapper
                                        key={item.id}
                                        onPress={rowOnPress}
                                        style={{
                                            backgroundColor: OCEAN_DEEP,
                                            shadowColor: '#000',
                                            flexDirection: 'row',
                                            borderColor: OCEAN_GOLD,
                                            shadowRadius: 5,
                                            borderWidth: frameW,
                                            width: boxW,
                                            marginBottom: waveH * 0.03,
                                            height: boxH,
                                            alignItems: 'center',
                                            shadowOpacity: 0.09,
                                            elevation: 2,
                                            paddingHorizontal: waveW * 0.04,
                                        }}
                                    >
                                        <AbyssImg
                                            source={item.image}
                                            style={{
                                                borderColor: OCEAN_GOLD,
                                                height: imageSize,
                                                borderWidth: waveW * 0.0068,
                                                marginRight: waveW * 0.04,
                                                width: imageSize,
                                            }}
                                            resizeMode="cover"
                                        />
                                        <AbyssWrap style={{ flex: 1 }}>
                                            <AbyssTxt
                                                style={{
                                                    fontFamily:
                                                        whispersFontsOcean.whispersCrimBold,
                                                    fontSize: fontMain,
                                                    color: OCEAN_GOLD,
                                                    fontWeight: 'bold',
                                                    marginBottom: waveH * 0.009,
                                                }}
                                                numberOfLines={1}
                                            >
                                                {item.title}
                                            </AbyssTxt>

                                            {whispersPg === 'Whispers Of the Ocean Tides Of Relaxation' || whispersPg === 'Whispers Of the Fast Relaxation' ? (
                                                <CoralTap
                                                    onPress={() => handlePlayPause(item)}
                                                    accessibilityLabel={`Play ${item.title}`}
                                                    style={{
                                                        justifyContent: 'center',
                                                        paddingHorizontal: waveW * 0.068,
                                                        alignSelf: 'center',
                                                        backgroundColor: OCEAN_DEEP,
                                                        alignItems: 'center',
                                                        paddingVertical: waveH * 0.004,
                                                    }}
                                                >
                                                    <AbyssImg
                                                        source={
                                                            playingId === item.id
                                                                ? require('../WhispersOfTheAppOceanAssets/WhispersOfTheAppOceanImages/whispersPause.png')
                                                                : require('../WhispersOfTheAppOceanAssets/WhispersOfTheAppOceanImages/whispersPlay.png')
                                                        }
                                                        style={{
                                                            width: waveW * 0.07,
                                                            height: waveW * 0.07,
                                                            tintColor: OCEAN_GOLD,
                                                            left: -waveW * 0.05,
                                                        }}
                                                        resizeMode="contain"
                                                    />
                                                </CoralTap>
                                            ) : (
                                                <CoralTap
                                                    onPress={() => {
                                                        setFocusedTale(item);
                                                        setIsWhispersDetailsOpened(true);
                                                        if (!item.whispersTrack) {
                                                            updateStoryStats(item.id.toString());
                                                        }
                                                    }}
                                                    accessibilityLabel={`Read ${item.title}`}
                                                    style={{
                                                        paddingVertical: waveH * 0.004,
                                                        borderWidth: frameW * 0.7,
                                                        paddingHorizontal: waveW * 0.068,
                                                        alignSelf: 'flex-start',
                                                        borderColor: OCEAN_GOLD,
                                                        backgroundColor: OCEAN_DEEP,
                                                    }}
                                                >
                                                    <AbyssTxt
                                                        style={{
                                                            fontSize: btnFont,
                                                            fontFamily:
                                                                whispersFontsOcean.whispersCrimBold,
                                                            color: '#F9D96A',
                                                        }}
                                                    >
                                                        Read
                                                    </AbyssTxt>
                                                </CoralTap>
                                            )}
                                        </AbyssWrap>

                                        <CoralPress
                                            onPress={() => flipBookmark(item.id, bookmarkType)}
                                            accessibilityLabel={`Bookmark ${item.title}`}
                                            style={{
                                                position: 'absolute',
                                                right: waveW * 0.02,
                                                bottom: waveH * 0.012,
                                                padding: waveW * 0.01,
                                            }}
                                        >
                                            <AbyssImg
                                                source={
                                                    isMarked
                                                        ? require('../WhispersOfTheAppOceanAssets/WhispersOfTheAppOceanImages/whispersBookmarkFull.png')
                                                        : require('../WhispersOfTheAppOceanAssets/WhispersOfTheAppOceanImages/whispersBookmarkEmpty.png')
                                                }
                                                style={{
                                                    width: iconS,
                                                    height: iconS,
                                                    tintColor: OCEAN_GOLD,
                                                }}
                                                resizeMode="contain"
                                            />
                                        </CoralPress>
                                    </RowWrapper>
                                );
                            })}

                        </AbyssScroll>
                    )
                ) : (
                    focusedTale && (
                        // Якщо focusedTale має whispersTrack — показати музичний контрол, інакше — текст як було
                        whispersPg === 'Whispers Of the Ocean Tides Of Relaxation' || whispersPg === 'Whispers Of the Fast Relaxation' ? (
                            <AbyssWrap
                                style={{
                                    flex: 1,
                                    alignItems: 'center',
                                    padding: waveW * 0.06,
                                }}
                            >
                                <AbyssWrap
                                    style={{
                                        padding: waveW * 0.07,
                                        shadowOpacity: 0.12,
                                        alignItems: 'center',
                                        borderColor: OCEAN_GOLD,
                                        elevation: 4,
                                        width: waveW * 0.88,
                                        backgroundColor: OCEAN_DEEP,
                                        shadowColor: '#000',
                                        borderWidth: frameW,
                                        shadowRadius: 9,
                                    }}
                                >
                                    <AbyssImg
                                        source={focusedTale.image}
                                        style={{
                                            borderWidth: waveW * 0.0068,
                                            borderColor: OCEAN_GOLD,
                                            height: waveW * 0.45,
                                            width: waveW * 0.45,
                                            marginBottom: waveH * 0.02,
                                        }}
                                        resizeMode="cover"
                                    />

                                    <AbyssTxt
                                        style={{
                                            marginBottom: waveH * 0.035,
                                            fontFamily: whispersFontsOcean.whispersCrimBold,
                                            fontWeight: 'bold',
                                            textAlign: 'center',
                                            fontSize: waveW * 0.07,
                                            color: OCEAN_GOLD,
                                        }}
                                    >
                                        {focusedTale.title}
                                    </AbyssTxt>

                                    {/* Прогрес-бар */}
                                    {(() => {
                                        const barsCount = 48;
                                        const barWidth = waveW * 0.78 / barsCount;
                                        const barMaxHeight = waveH * 0.032;
                                        const barMinHeight = waveH * 0.012;
                                        const barHeights = getBarHeights(
                                            focusedTale.id?.toString() || 'track',
                                            barsCount,
                                            barMinHeight,
                                            barMaxHeight
                                        );
                                        // прогрес тільки якщо цей трек зараз грає
                                        const isCurrentTrack = (soundObj && (soundObj as any)._trackId === focusedTale.id);
                                        const progress = (isCurrentTrack && duration)
                                            ? Math.max(0, Math.min(1, position / duration))
                                            : 0;
                                        const filledBars = Math.round(progress * barsCount);

                                        return (
                                            <AbyssWrap
                                                style={{
                                                    marginBottom: waveH * 0.01,
                                                    width: waveW * 0.78,
                                                    alignItems: 'center', // <-- центруємо по вертикалі
                                                    flexDirection: 'row',
                                                    justifyContent: 'center',
                                                    height: barMaxHeight,
                                                }}
                                                onStartShouldSetResponder={() => true}
                                                onResponderGrant={(e: any) => {
                                                    stopPositionUpdater();
                                                    setIsScrubbing(true);
                                                    const locationX = e.nativeEvent.locationX;
                                                    const ratio = Math.min(Math.max(locationX / (waveW * 0.78), 0), 1);
                                                    setPosition(duration ? duration * ratio : 0);
                                                }}
                                                onResponderMove={(e: any) => {
                                                    const locationX = e.nativeEvent.locationX;
                                                    const ratio = Math.min(Math.max(locationX / (waveW * 0.78), 0), 1);
                                                    setPosition(duration ? duration * ratio : 0);
                                                }}
                                                onResponderRelease={(e: any) => {
                                                    const locationX = e.nativeEvent.locationX;
                                                    const ratio = Math.min(Math.max(locationX / (waveW * 0.78), 0), 1);
                                                    const seekSec = duration ? duration * ratio : 0;
                                                    seekTo(soundObj, seekSec);
                                                    setIsScrubbing(false);
                                                    if (soundObj && playingId) {
                                                        startPositionUpdater(soundObj);
                                                    }
                                                }}
                                            >
                                                {barHeights.map((h, i) => (
                                                    <AbyssWrap
                                                        key={i}
                                                        style={{
                                                            width: barWidth * 0.7,
                                                            marginHorizontal: barWidth * 0.15,
                                                            alignSelf: 'center', // <-- рисочки ростуть знизу
                                                            backgroundColor: i < filledBars ? OCEAN_GOLD : '#013842',
                                                            borderRadius: barWidth * 0.3,
                                                            height: h * 1.4,
                                                        }}
                                                    />
                                                ))}
                                            </AbyssWrap>
                                        );
                                    })()}

                                    {/* Нижній ряд контролів */}
                                    <AbyssWrap
                                        style={{
                                            alignItems: 'center',
                                            width: waveW * 0.78,
                                            justifyContent: 'space-between',
                                            marginTop: waveH * 0.01,
                                            flexDirection: 'row',
                                            marginBottom: waveH * 0.01,
                                        }}
                                    >
                                        <CoralPress
                                            onPress={shareCurrentTale}
                                            accessibilityLabel="Share story"
                                            style={{
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                width: waveW * 0.13,
                                                height: waveW * 0.13,
                                            }}
                                        >
                                            <AbyssImg
                                                source={require('../WhispersOfTheAppOceanAssets/WhispersOfTheAppOceanImages/whispersShare.png')}
                                                style={{
                                                    width: waveW * 0.11,
                                                    height: waveW * 0.11,
                                                    tintColor: OCEAN_GOLD,
                                                }}
                                                resizeMode="contain"
                                            />
                                        </CoralPress>

                                        <CoralTap
                                            onPress={() => handleDetailsPlayPause(focusedTale)}
                                            style={{
                                                width: waveW * 0.18,
                                                height: waveW * 0.18,
                                                backgroundColor: OCEAN_DEEP,
                                                borderColor: OCEAN_GOLD,
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                            }}
                                        >
                                            <AbyssImg
                                                source={
                                                    playingId === focusedTale.id
                                                        ? require('../WhispersOfTheAppOceanAssets/WhispersOfTheAppOceanImages/whispersPause.png')
                                                        : require('../WhispersOfTheAppOceanAssets/WhispersOfTheAppOceanImages/whispersPlay.png')
                                                }
                                                style={{
                                                    width: waveW * 0.14,
                                                    height: waveW * 0.14,
                                                    tintColor: OCEAN_GOLD,
                                                }}
                                                resizeMode="contain"
                                            />
                                        </CoralTap>

                                        <CoralPress
                                            onPress={() =>
                                                flipBookmark(
                                                    focusedTale.id,
                                                    focusedTale.whispersTrack ? 'track' : 'story'
                                                )
                                            }
                                            accessibilityLabel="Bookmark story"
                                            style={{
                                                width: waveW * 0.13,
                                                justifyContent: 'center',
                                                height: waveW * 0.13,
                                                alignItems: 'center',
                                            }}
                                        >
                                            <AbyssImg
                                                source={
                                                    focusedTale.whispersTrack
                                                        ? bookmarksTracks.includes(focusedTale.id)
                                                            ? require('../WhispersOfTheAppOceanAssets/WhispersOfTheAppOceanImages/whispersBookmarkFull.png')
                                                            : require('../WhispersOfTheAppOceanAssets/WhispersOfTheAppOceanImages/whispersBookmarkEmpty.png')
                                                        : bookmarksStories.includes(focusedTale.id)
                                                            ? require('../WhispersOfTheAppOceanAssets/WhispersOfTheAppOceanImages/whispersBookmarkFull.png')
                                                            : require('../WhispersOfTheAppOceanAssets/WhispersOfTheAppOceanImages/whispersBookmarkEmpty.png')
                                                }
                                                style={{
                                                    width: waveW * 0.11,
                                                    height: waveW * 0.11,
                                                    tintColor: OCEAN_GOLD,
                                                }}
                                                resizeMode="contain"
                                            />
                                        </CoralPress>
                                    </AbyssWrap>
                                </AbyssWrap>

                                <AbyssImg
                                    source={require('../WhispersOfTheAppOceanAssets/WhispersOfTheAppOceanImages/whispersLabel.png')}
                                    style={{
                                        height: waveH * 0.19,
                                        alignSelf: 'center',
                                        bottom: waveH * 0.04,
                                        resizeMode: 'contain',
                                        position: 'absolute',
                                        width: waveW * 0.5,
                                    }}
                                />
                            </AbyssWrap>
                        ) : (
                            <AbyssScroll
                                style={{
                                    flex: 1,
                                    // alignItems: 'center',
                                    padding: waveW * 0.06,
                                }}
                                contentContainerStyle={{
                                    paddingBottom: waveH * 0.1,
                                }}
                                showsVerticalScrollIndicator={false}
                                ref={detailsScrollRef}
                            >
                                <AbyssWrap
                                    style={{
                                        padding: waveW * 0.07,
                                        shadowOpacity: 0.12,
                                        alignItems: 'center',
                                        borderColor: OCEAN_GOLD,
                                        elevation: 4,
                                        width: waveW * 0.88,
                                        backgroundColor: OCEAN_DEEP,
                                        shadowColor: '#000',
                                        borderWidth: frameW,
                                        shadowRadius: 9,
                                    }}
                                >
                                    <AbyssWrap
                                        style={{
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            marginBottom: waveH * 0.02,
                                            width: waveW * 0.7,
                                            flexDirection: 'row',
                                        }}
                                    >
                                        <CoralPress
                                            onPress={shareCurrentTale}
                                            accessibilityLabel="Share story"
                                            style={{
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                width: waveW * 0.13,
                                                height: waveW * 0.13,
                                            }}
                                        >
                                            <AbyssImg
                                                source={require('../WhispersOfTheAppOceanAssets/WhispersOfTheAppOceanImages/whispersShare.png')}
                                                style={{
                                                    width: waveW * 0.11,
                                                    height: waveW * 0.11,
                                                    tintColor: OCEAN_GOLD,
                                                }}
                                                resizeMode="contain"
                                            />
                                        </CoralPress>

                                        <AbyssImg
                                            source={focusedTale.image}
                                            style={{
                                                borderWidth: waveW * 0.0068,
                                                borderColor: OCEAN_GOLD,
                                                height: waveW * 0.25,
                                                width: waveW * 0.25,
                                            }}
                                            resizeMode="cover"
                                        />

                                        <CoralPress
                                            onPress={() =>
                                                flipBookmark(
                                                    focusedTale.id,
                                                    focusedTale.whispersTrack ? 'track' : 'story'
                                                )
                                            }
                                            accessibilityLabel="Bookmark story"
                                            style={{
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                height: waveW * 0.13,
                                                width: waveW * 0.13,
                                            }}
                                        >
                                            <AbyssImg
                                                source={
                                                    focusedTale.whispersTrack
                                                        ? bookmarksTracks.includes(focusedTale.id)
                                                            ? require('../WhispersOfTheAppOceanAssets/WhispersOfTheAppOceanImages/whispersBookmarkFull.png')
                                                            : require('../WhispersOfTheAppOceanAssets/WhispersOfTheAppOceanImages/whispersBookmarkEmpty.png')
                                                        : bookmarksStories.includes(focusedTale.id)
                                                            ? require('../WhispersOfTheAppOceanAssets/WhispersOfTheAppOceanImages/whispersBookmarkFull.png')
                                                            : require('../WhispersOfTheAppOceanAssets/WhispersOfTheAppOceanImages/whispersBookmarkEmpty.png')
                                                }
                                                style={{
                                                    width: waveW * 0.11,
                                                    height: waveW * 0.11,
                                                    tintColor: OCEAN_GOLD,
                                                }}
                                                resizeMode="contain"
                                            />
                                        </CoralPress>
                                    </AbyssWrap>

                                    <AbyssTxt
                                        style={{
                                            fontFamily:
                                                whispersFontsOcean.whispersCrimBold,
                                            fontSize: waveW * 0.07,
                                            marginBottom: waveH * 0.035,
                                            fontWeight: 'bold',
                                            textAlign: 'center',
                                            color: OCEAN_GOLD,
                                        }}
                                    >
                                        {focusedTale.title}
                                    </AbyssTxt>

                                    <AbyssTxt
                                        style={{
                                            color: OCEAN_GOLD,
                                            fontFamily:
                                                whispersFontsOcean.whispersCrimSemiBold,
                                            lineHeight: waveW * 0.064,
                                            fontSize: waveW * 0.046,
                                            textAlign: 'center',
                                        }}
                                    >
                                        {focusedTale.story}
                                    </AbyssTxt>
                                </AbyssWrap>
                            </AbyssScroll>
                        )
                    )
                )}
            </AbyssWrap>
        );
    };

export default WhispersOceanTidesOfRelaxationPage;