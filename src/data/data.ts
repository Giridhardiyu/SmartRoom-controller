import type { AppState } from "../components/interfaces"

const defaultState: AppState = {
  theme: "dark",
  guestMode: false,
  idleTimeoutMs: 2 * 60 * 1000,
  lastInteractionTs: Date.now(),
  masterVolume: 60,
  rooms: [
    {   
        id: "room1", 
        name: "Room 1", 
        musicPlaying: false, 
        lightsOn: true,
        img:"https://www.appliedglobal.com/wp-content/uploads/2023/02/How-to-Create-a-Modern-Meeting-Room-Setup.png",
        volume: 50, 
        brightness: 60, 
        colorTemp: 50, 
        favorites: [], 
        scenes: ["Morning","Relax","Movie","Sleep"],
        meetings: []
    },
    { 
        id: "room2", 
        name: "Room 2", 
        musicPlaying: true, 
        lightsOn: false,
        img:"https://www.jaypeehotels.com/blog/wp-content/uploads/2025/05/Blog-2-scaled.jpg",
        volume: 30, 
        brightness: 30, 
        colorTemp: 65, 
        favorites: [], 
        scenes: ["Morning","Relax","Sleep"],
        meetings: [
        {
          title: "Standup",
          start: "2026-02-09T09:30:00+05:30",
          end:   "2026-02-09T09:45:00+05:30",
          owner: "Raghavendra Kumar Dabbir",
          participants: ["Team A"]
        },
        {
          title: "Sprint Planning",
          start: "2026-02-09T11:50:00+05:30",
          end:   "2026-02-09T12:30:00+05:30",
          owner: "Giridhar D U",
          participants: ["ABC", "DEF", "GHI", "JKL"]
        },
        {
          title: "Design Review",
          start: "2026-02-09T16:00:00+05:30",
          end:   "2026-02-09T19:00:00+05:30",
          owner: "Raghavendra Kumar Dabbir",
          participants: ["Team B"]
        },
        {
          title: "Design Review",
          start: "2026-02-09T19:00:00+05:30",
          end:   "2026-02-09T20:00:00+05:30",
          owner: "Yashwanth",
          participants: ["Team B"]
        }
    ]

    },
    { 
        id: "room3", 
        name: "Room 3", 
        musicPlaying: false, 
        lightsOn: true,
        img:"https://www.maiortvlift.com/wp-content/uploads/2024/05/tech-meeting-room-1024x538.jpg",
        volume: 40, 
        brightness: 70, 
        colorTemp: 40, 
        favorites: [], 
        scenes: ["Morning","Focus","Clean"],
        meetings: [
          {
            title: "Design Review",
            start: "2026-02-05T14:00:00+05:30",
            end: "2026-02-05T15:00:00+05:30",
            owner: "Raghavendra Kumar Dabbir",
            participants: ["ABC","DEF"]
          }
        ]
    },
    { 
        id: "room4", 
        name: "Room 4", 
        musicPlaying: false, 
        lightsOn: true,
        img:"https://www.maiortvlift.com/wp-content/uploads/2024/05/tech-meeting-room-1024x538.jpg",
        volume: 45, 
        brightness: 75, 
        colorTemp: 45, 
        favorites: [], 
        scenes: ["Morning","Focus","Clean"],
        meetings: [
          {
            title: "Standup",
            start: "2026-02-05T16:30:00+05:30",
            end: "2026-02-05T17:00:00+05:30",
            owner: "Rakesh Barla",
            participants: ["Team A"]
          }
        ]
    },
  ],
  activeRoomId: null,
  groupedRooms: new Set<string>(),
}

export { defaultState};