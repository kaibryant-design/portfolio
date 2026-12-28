const siteSoundButton = document.querySelector("#site-sound");
const soundAssets = "./assets/site/sound/";
const siteSoundCues = new Map();
let siteSoundEnabled = false;

function playSiteCue(name) {
  if (!siteSoundEnabled || document.hidden) return;
  if (!siteSoundCues.has(name)) {
    const cue = new Audio(`${soundAssets}${name}.mp3`);
    cue.volume = .42;
    siteSoundCues.set(name, cue);
  }
  const cue = siteSoundCues.get(name);
  cue.currentTime = 0;
  cue.play().catch(() => {});
}

function updateSiteSound(enabled) {
  siteSoundEnabled = enabled;
  siteSoundButton.setAttribute("aria-pressed", String(enabled));
  siteSoundButton.textContent = enabled ? "Sound on" : "Sound off";
  if (!enabled) pauseSiteAudio();
}

function pauseSiteAudio() {
  for (const cue of siteSoundCues.values()) cue.pause();
}

// Remove the hidden attribute when sound effects are ready to ship.
if (!siteSoundButton.hidden) {
  siteSoundButton.addEventListener("click", () => updateSiteSound(!siteSoundEnabled));
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pauseSiteAudio();
});
