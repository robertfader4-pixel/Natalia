const tracks = [
  { title: "Natalia", file: "assets/audio/natalia.mp3" },
  { title: "Tu esencia", file: "assets/audio/tu-esencia.mp3" },
  { title: "Sonrisitas", file: "assets/audio/sonrisitas.mp3" },
  { title: "Enero de 2022", file: "assets/audio/enero-de-2022.mp3" },
  { title: "Ecos", file: "assets/audio/ecos.mp3" },
  { title: "Lágrimas de princesa", file: "assets/audio/lagrimas-de-princesa.mp3" },
  { title: "Прекрасная женщина", file: "assets/audio/prekrasnaya-zhenshchina.mp3" },
  { title: "Противостояние I", file: "assets/audio/protivostoyanie-i.mp3" },
  { title: "Противостояние II", file: "assets/audio/protivostoyanie-ii.mp3" }
];

const audio = document.getElementById("audio");
const playBtn = document.getElementById("playBtn");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const progressBar = document.getElementById("progressBar");
const progressFill = document.getElementById("progressFill");
const currentTimeEl = document.getElementById("currentTime");
const durationEl = document.getElementById("duration");
const volumeRange = document.getElementById("volumeRange");
const playlist = document.getElementById("playlist");
const trackTitle = document.getElementById("trackTitle");
const trackArtist = document.getElementById("trackArtist");
const trackCounter = document.getElementById("trackCounter");

let currentIndex = 0;
let isPlaying = false;
let trackButtons = [];

audio.volume = 0.9;

function formatTime(time) {
  if (!Number.isFinite(time)) return "0:00";
  const minutes = Math.floor(time / 60);
  const seconds = Math.floor(time % 60).toString().padStart(2, "0");
  return `${minutes}:${seconds}`;
}

function buildPlaylist() {
  playlist.innerHTML = "";
  trackButtons = tracks.map((track, index) => {
    const button = document.createElement("button");
    button.className = "track-item";
    button.type = "button";
    button.innerHTML = `
      <span class="track-index">${String(index + 1).padStart(2, "0")}</span>
      <span class="track-text">
        <strong>${track.title}</strong>
        <span>Luis Fader</span>
      </span>
      <span class="track-duration" data-duration-index="${index}">--:--</span>
    `;
    button.addEventListener("click", () => {
      loadTrack(index, true);
    });
    playlist.appendChild(button);
    return button;
  });
}

function updateActiveTrack() {
  trackButtons.forEach((button, index) => {
    button.classList.toggle("active", index === currentIndex);
  });
  trackCounter.textContent = `${String(currentIndex + 1).padStart(2, "0")} / ${String(tracks.length).padStart(2, "0")}`;
}

function loadTrack(index, autoplay = false) {
  currentIndex = index;
  const track = tracks[currentIndex];
  audio.src = track.file;
  trackTitle.textContent = track.title;
  trackArtist.textContent = "Luis Fader";
  currentTimeEl.textContent = "0:00";
  durationEl.textContent = "0:00";
  progressFill.style.width = "0%";
  updateActiveTrack();

  if (autoplay) {
    audio.play();
  }
}

function togglePlay() {
  if (!audio.src) {
    loadTrack(currentIndex, true);
    return;
  }

  if (audio.paused) {
    audio.play();
  } else {
    audio.pause();
  }
}

function setPlayButtonState(playing) {
  isPlaying = playing;
  playBtn.textContent = playing ? "❚❚" : "▶";
}

function seekTo(clientX) {
  const rect = progressBar.getBoundingClientRect();
  const ratio = Math.min(Math.max((clientX - rect.left) / rect.width, 0), 1);
  if (Number.isFinite(audio.duration)) {
    audio.currentTime = ratio * audio.duration;
  }
}

function preloadDurations() {
  tracks.forEach((track, index) => {
    const probe = document.createElement("audio");
    probe.preload = "metadata";
    probe.src = track.file;
    probe.addEventListener("loadedmetadata", () => {
      const target = document.querySelector(`[data-duration-index="${index}"]`);
      if (target) target.textContent = formatTime(probe.duration);
    });
  });
}

playBtn.addEventListener("click", togglePlay);
prevBtn.addEventListener("click", () => {
  currentIndex = (currentIndex - 1 + tracks.length) % tracks.length;
  loadTrack(currentIndex, true);
});
nextBtn.addEventListener("click", () => {
  currentIndex = (currentIndex + 1) % tracks.length;
  loadTrack(currentIndex, true);
});

volumeRange.addEventListener("input", (event) => {
  audio.volume = Number(event.target.value);
});

progressBar.addEventListener("click", (event) => seekTo(event.clientX));
progressBar.addEventListener("keydown", (event) => {
  if (!Number.isFinite(audio.duration)) return;
  const step = Math.max(audio.duration * 0.02, 5);
  if (event.key === "ArrowRight") {
    audio.currentTime = Math.min(audio.currentTime + step, audio.duration);
  } else if (event.key === "ArrowLeft") {
    audio.currentTime = Math.max(audio.currentTime - step, 0);
  }
});

audio.addEventListener("play", () => setPlayButtonState(true));
audio.addEventListener("pause", () => setPlayButtonState(false));
audio.addEventListener("loadedmetadata", () => {
  durationEl.textContent = formatTime(audio.duration);
});
audio.addEventListener("timeupdate", () => {
  currentTimeEl.textContent = formatTime(audio.currentTime);
  if (Number.isFinite(audio.duration) && audio.duration > 0) {
    const percent = (audio.currentTime / audio.duration) * 100;
    progressFill.style.width = `${percent}%`;
    progressBar.setAttribute("aria-valuenow", String(Math.round(percent)));
  }
});
audio.addEventListener("ended", () => {
  currentIndex = (currentIndex + 1) % tracks.length;
  loadTrack(currentIndex, true);
});

buildPlaylist();
loadTrack(0, false);
preloadDurations();
