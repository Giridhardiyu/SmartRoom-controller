type Theme = "dark" | "light"

interface Meeting {
    title: string,
    start: string,
    end: string,
    owner: string,
    participants: string[]
}

interface Room {
    id: string,
    name: string,
    musicPlaying: boolean,
    lightsOn: boolean,
    img: string,
    volume: number,
    brightness: number,
    colorTemp: number,
    favorites: Room[],
    scenes: string[],
    meetings: Meeting[]
}

interface Song {
    title: string,
    name: string,
    source: string
}

interface AppState {
    theme: Theme;
    guestMode: boolean;
    idleTimeoutMs: number;
    lastInteractionTs: number;
    masterVolume: number;
    rooms: Room[];
    activeRoomId: string | null;
    groupedRooms: Set<string>;
}

export type { Theme, Meeting, Room, Song, AppState }

