const MEMORY_VERSE_STORAGE_KEY = 'lq_memory_verse';
const verseFields = ['arabic', 'pronunciation', 'translation'];
const previousVerseButton = document.getElementById('memory-verse-prev');
const nextVerseButton = document.getElementById('memory-verse-next');
const surahSelect = document.getElementById('memory-surah-select');
const verseSelect = document.getElementById('memory-verse-select');
const verseAudio = document.getElementById('current-verse-audio');
const verseAudioControls = document.getElementById('verse-audio-controls');
const verseAudioStatus = document.getElementById('verse-audio-status');
const verseRepeatMode = document.getElementById('verse-repeat-mode');
const verseRepeatRange = document.getElementById('verse-repeat-range');
const verseRepeatFrom = document.getElementById('verse-repeat-from');
const verseRepeatTo = document.getElementById('verse-repeat-to');
const verseAudioPlay = document.getElementById('verse-audio-play');
const verseAudioStop = document.getElementById('verse-audio-stop');
const verseAudioSeek = document.getElementById('verse-audio-seek');
const verseAudioVolume = document.getElementById('verse-audio-volume');
const verseAudioElapsed = document.getElementById('verse-audio-elapsed');
const verseAudioDuration = document.getElementById('verse-audio-duration');
let memorySurahs = [];
let memoryVerses = [];
let verseLocations = [];
let currentVerseIndex = 0;
let rangeNeedsStart = true;

function getVerseKey(verse){
  return typeof verse.reference === 'string' && verse.reference.trim()
    ? verse.reference.trim()
    : verse.arabic.trim();
}

function formatAudioTime(seconds){
  const total = Math.floor(seconds);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

function updateAudioProgress(){
  const hasDuration = Number.isFinite(verseAudio.duration) && verseAudio.duration > 0;
  const currentTime = Number.isFinite(verseAudio.currentTime) ? verseAudio.currentTime : 0;
  verseAudioSeek.disabled = !hasDuration;
  verseAudioSeek.max = hasDuration ? String(verseAudio.duration) : '1';
  verseAudioSeek.value = hasDuration ? String(currentTime) : '0';
  verseAudioSeek.setAttribute('aria-valuetext', formatAudioTime(currentTime));
  verseAudioElapsed.textContent = formatAudioTime(currentTime);
  verseAudioDuration.textContent = hasDuration ? formatAudioTime(verseAudio.duration) : '--:--';
}

function updateAudioPlayback(){
  const playing = !verseAudio.paused && !verseAudio.ended;
  const label = playing ? 'Pause verse' : 'Play verse';
  verseAudioPlay.setAttribute('aria-label', label);
  verseAudioPlay.title = label;
  verseAudioPlay.querySelector('.verse-play-icon').toggleAttribute('hidden', playing);
  verseAudioPlay.querySelector('.verse-pause-icon').toggleAttribute('hidden', !playing);
}

function renderMemoryVerse(){
  const verse = memoryVerses[currentVerseIndex];
  verseFields.forEach(field => {
    document.getElementById(`current-verse-${field}`).textContent = verse[field];
  });
  const reference = document.getElementById('current-verse-reference');
  reference.textContent = typeof verse.reference === 'string' ? verse.reference.trim() : '';
  reference.href = typeof verse.link === 'string' ? verse.link.trim() : '';
  reference.hidden = !reference.textContent || !reference.href;
  const audioUrl = typeof verse.audio === 'string' ? verse.audio.trim() : '';
  verseAudio.pause();
  if(audioUrl){
    verseAudio.src = audioUrl;
  } else {
    verseAudio.removeAttribute('src');
    verseAudio.load();
  }
  verseAudioControls.hidden = !audioUrl;
  verseAudioStatus.textContent = audioUrl ? '' : 'Audio is not available for this verse.';
  verseAudioStatus.hidden = !!audioUrl;
  updateAudioPlayback();
  updateAudioProgress();
  const location = verseLocations[currentVerseIndex];
  surahSelect.value = String(location.surahIndex);
  if(verseSelect.dataset.surahIndex !== String(location.surahIndex)){
    populateVerseSelect(location.surahIndex);
    populateRepeatRange(location.surahIndex, location.verseIndex);
    rangeNeedsStart = true;
  }
  verseSelect.value = String(location.verseIndex);
  document.getElementById('memory-verse-position').textContent = `${currentVerseIndex + 1} / ${memoryVerses.length}`;
  previousVerseButton.disabled = currentVerseIndex === 0;
  nextVerseButton.disabled = currentVerseIndex === memoryVerses.length - 1;
  document.getElementById('current-verse-content').hidden = false;
  document.getElementById('current-verse-status').hidden = true;
  try{
    localStorage.setItem(MEMORY_VERSE_STORAGE_KEY, getVerseKey(verse));
  } catch(err){
    console.error('Failed to save current memory verse', err);
  }
}

function changeMemoryVerse(direction){
  if(!memoryVerses.length) return;
  rangeNeedsStart = true;
  currentVerseIndex = Math.max(0, Math.min(memoryVerses.length - 1, currentVerseIndex + direction));
  renderMemoryVerse();
}

previousVerseButton.addEventListener('click', () => changeMemoryVerse(-1));
nextVerseButton.addEventListener('click', () => changeMemoryVerse(1));
async function playVerseAudio(){
  if(!verseAudio.getAttribute('src')) return;
  const audioUrl = verseAudio.getAttribute('src');
  verseAudioStatus.hidden = true;
  try{
    await verseAudio.play();
  } catch(err){
    if(err.name === 'AbortError' || verseAudio.getAttribute('src') !== audioUrl) return;
    console.error('Failed to play verse audio', err);
    verseAudioStatus.textContent = 'Could not play the verse audio. Please try again later.';
    verseAudioStatus.hidden = false;
  }
}

function goToRangeStart(){
  const surahIndex = verseLocations[currentVerseIndex].surahIndex;
  const verseIndex = Number(verseRepeatFrom.value);
  currentVerseIndex = verseLocations.find(location => location.surahIndex === surahIndex && location.verseIndex === verseIndex).globalIndex;
  rangeNeedsStart = false;
  renderMemoryVerse();
}

verseRepeatMode.addEventListener('change', () => {
  verseAudio.loop = verseRepeatMode.value === 'single';
  verseRepeatRange.hidden = verseRepeatMode.value !== 'range';
  if(verseRepeatMode.value === 'range'){
    const location = verseLocations[currentVerseIndex];
    populateRepeatRange(location.surahIndex, location.verseIndex);
    rangeNeedsStart = true;
    if(!verseAudio.paused){
      goToRangeStart();
      playVerseAudio();
    }
  }
});
verseRepeatFrom.addEventListener('change', () => {
  updateRepeatRange();
  rangeNeedsStart = true;
  if(!verseAudio.paused){
    goToRangeStart();
    playVerseAudio();
  }
});
verseRepeatTo.addEventListener('change', () => {
  if(verseAudio.paused){
    rangeNeedsStart = true;
  } else if(verseLocations[currentVerseIndex].verseIndex > Number(verseRepeatTo.value)){
    goToRangeStart();
    playVerseAudio();
  }
});
verseAudioPlay.addEventListener('click', () => {
  if(!verseAudio.paused){
    verseAudio.pause();
    return;
  }
  if(verseRepeatMode.value === 'range' && rangeNeedsStart){
    goToRangeStart();
  }
  playVerseAudio();
});
verseAudioStop.addEventListener('click', () => {
  verseAudio.pause();
  verseAudio.currentTime = 0;
  rangeNeedsStart = true;
  updateAudioPlayback();
  updateAudioProgress();
});
verseAudioSeek.addEventListener('input', () => {
  verseAudio.currentTime = Number(verseAudioSeek.value);
  updateAudioProgress();
});
verseAudioVolume.addEventListener('input', () => {
  verseAudio.volume = Number(verseAudioVolume.value);
});
['play', 'pause', 'ended'].forEach(event => verseAudio.addEventListener(event, updateAudioPlayback));
['timeupdate', 'durationchange', 'loadedmetadata', 'emptied'].forEach(event => verseAudio.addEventListener(event, updateAudioProgress));
verseAudio.addEventListener('ended', () => {
  if(!verseAudio.ended || verseRepeatMode.value !== 'range') return;
  const location = verseLocations[currentVerseIndex];
  if(location.verseIndex >= Number(verseRepeatTo.value)){
    goToRangeStart();
  } else {
    currentVerseIndex += 1;
    renderMemoryVerse();
  }
  playVerseAudio();
});
verseAudio.addEventListener('error', () => {
  if(!verseAudio.getAttribute('src')) return;
  verseAudioStatus.textContent = 'Could not load the verse audio. Please try again later.';
  verseAudioStatus.hidden = false;
});
surahSelect.addEventListener('change', () => {
  const surahIndex = Number(surahSelect.value);
  const firstVerseIndex = verseLocations.findIndex(location => location.surahIndex === surahIndex);
  if(firstVerseIndex >= 0){
    rangeNeedsStart = true;
    currentVerseIndex = firstVerseIndex;
    renderMemoryVerse();
  }
});
verseSelect.addEventListener('change', () => {
  const surahIndex = Number(surahSelect.value);
  const verseIndex = Number(verseSelect.value);
  const location = verseLocations.find(item => item.surahIndex === surahIndex && item.verseIndex === verseIndex);
  if(location){
    rangeNeedsStart = true;
    currentVerseIndex = location.globalIndex;
    renderMemoryVerse();
  }
});

function populateSurahSelect(){
  const fragment = document.createDocumentFragment();
  memorySurahs.forEach((surah, index) => {
    const option = document.createElement('option');
    option.value = String(index);
    option.textContent = surah.name ? `${surah.surah}. ${surah.name}` : `Surah ${surah.surah}`;
    fragment.appendChild(option);
  });
  surahSelect.replaceChildren(fragment);
  surahSelect.disabled = !memorySurahs.length;
}

function populateVerseSelect(surahIndex){
  const fragment = document.createDocumentFragment();
  memorySurahs[surahIndex].verses.forEach((verse, index) => {
    const option = document.createElement('option');
    option.value = String(index);
    option.textContent = String(verse.verse ?? index + 1);
    fragment.appendChild(option);
  });
  verseSelect.replaceChildren(fragment);
  verseSelect.dataset.surahIndex = String(surahIndex);
  verseSelect.disabled = !memorySurahs[surahIndex].verses.length;
}

function populateRepeatRange(surahIndex, verseIndex){
  [verseRepeatFrom, verseRepeatTo].forEach(select => {
    const fragment = document.createDocumentFragment();
    memorySurahs[surahIndex].verses.forEach((verse, index) => {
      const option = document.createElement('option');
      option.value = String(index);
      option.textContent = String(verse.verse ?? index + 1);
      fragment.appendChild(option);
    });
    select.replaceChildren(fragment);
    select.value = String(verseIndex);
  });
  updateRepeatRange();
}

function updateRepeatRange(){
  const from = Number(verseRepeatFrom.value);
  if(Number(verseRepeatTo.value) < from) verseRepeatTo.value = String(from);
  Array.from(verseRepeatTo.options).forEach(option => {
    option.disabled = Number(option.value) < from;
  });
}

async function loadMemoryVerse(){
  const section = document.querySelector('.current-verse');
  const status = document.getElementById('current-verse-status');
  try{
    const response = await fetch('data/quran.json', { cache: 'no-store' });
    if(!response.ok) throw new Error(`Failed to load Quran data (${response.status})`);
    const surahs = await response.json();
    if(!Array.isArray(surahs) || !surahs.every(surah => surah && Array.isArray(surah.verses))){
      throw new Error('Quran data must be an array of surahs with verse arrays.');
    }
    memorySurahs = surahs.filter(surah => surah.verses.length);
    memoryVerses = [];
    verseLocations = [];
    memorySurahs.forEach((surah, surahIndex) => {
      surah.verses.forEach((verse, verseIndex) => {
        verseLocations.push({ surahIndex, verseIndex, globalIndex: memoryVerses.length });
        memoryVerses.push(verse);
      });
    });
    if(!memoryVerses.every(verse => verse && verseFields.every(field => typeof verse[field] === 'string' && verse[field].trim()))){
      throw new Error('Each Quran verse must include Arabic, pronunciation, and translation.');
    }
    if(!memoryVerses.length){
      status.textContent = 'No verses added yet.';
      return;
    }
    populateSurahSelect();
    try{
      const savedKey = localStorage.getItem(MEMORY_VERSE_STORAGE_KEY);
      const savedIndex = memoryVerses.findIndex(verse => getVerseKey(verse) === savedKey);
      currentVerseIndex = savedIndex >= 0 ? savedIndex : 0;
    } catch(err){
      console.error('Failed to read current memory verse', err);
    }
    renderMemoryVerse();
  } catch(err){
    console.error('Failed to load memory verse', err);
    status.textContent = 'Could not load the verse. Please check the memorization data file.';
  } finally {
    section.setAttribute('aria-busy', 'false');
  }
}

loadMemoryVerse();