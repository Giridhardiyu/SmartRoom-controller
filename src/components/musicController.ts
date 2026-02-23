import { els } from "./elements";
import song1 from "../assets/songs/Song1.mp3";
import song2 from "../assets/songs/Song2.mp3";
import song3 from "../assets/songs/Song3.mp3";
import song4 from "../assets/songs/Song4.mp3";
import song5 from "../assets/songs/Song5.mp3";
import song6 from "../assets/songs/Song6.mp3";
import song7 from "../assets/songs/Song7.mp3";
declare var Swiper: any;

interface Song {
  title: string;
  name: string;
  source: string;
}

const songs: Song[] = [
  { title: "Symphony", name: "Clean Bandit ft. Zara Larsson", source: song1 },
  { title: "Pawn It All", name: "Alicia Keys", source: song2 }, // fixed ../
  { title: "Seni Dert Etmeler", name: "Madrigal", source: song3 },
  { title: "Instant Crush", name: "Daft Punk ft. Julian Casablancas", source: song4 },
  { title: "As It Was", name: "Harry Styles", source: song5 }, // fixed ../
  { title: "Physical", name: "Dua Lipa", source: song6 },
  { title: "Delicate", name: "Taylor Swift", source: song7 },
];

const playerState = {
  currentSongIndex: 4
};

function updateSongInfo() {
  const s = songs[playerState.currentSongIndex];
  if (!s) return;

  els.songName.textContent = s.title;
  if(els.artistName) els.artistName.textContent = s.name;
  els.song.src = s.source;

  
  els.song.addEventListener("loadeddata", function () {
    // placeholder for post-load behavior
  });
}

function pauseSong() {
  els.song.pause();
  els.controlIcon.classList.remove("fa-pause");
  els.controlIcon.classList.add("fa-play");
}

function playSong() {
  void els.song.play();
  els.controlIcon.classList.add("fa-pause");
  els.controlIcon.classList.remove("fa-play");
}

function playPause() {
  if (els.song.paused) {
    playSong();
  } else {
    pauseSong();
  }
}

const wrap = (i: number, len: number) => ((i % len) + len) % len;

const swiper = new Swiper(".swiper", {
  effect: "coverflow",
  centeredSlides: true,
  initialSlide: 3,
  slidesPerView: "auto",
  allowTouchMove: false,
  spaceBetween: 40,
  coverflowEffect: {
    rotate: 25,
    stretch: 0,
    depth: 50,
    modifier: 1,
    slideShadows: false,
  },
  navigation: {
    nextEl: ".forward",
    prevEl: ".backward",
  },
});

export {
  swiper,
  playPause,
  playSong,
  wrap,
  songs,
  playerState,
  updateSongInfo
};