(() => {
  const section = document.querySelector('#reels');
  if (!section) return;

  const fallbackClips = [
    { file: 'friday-night-vaporwave', title: 'Friday Night Vaporwave' },
    { file: 'time-for-our-love', title: 'Time for Our Love' },
    { file: 'eye-in-the-sky', title: 'Eye in the Sky' },
    { file: 'our-name-is-jfi', title: 'Our Name Is JFI' },
  ].map(({ file, title }) => ({ src: 'assets/reels/' + file + '.mp4', title }));
  const video = section.querySelector('video');
  const sound = section.querySelector('.reels-sound');
  const toggle = section.querySelector('.reels-play');
  const title = section.querySelector('.reels-title');
  const count = section.querySelector('.reels-count');
  const previous = section.querySelector('.reels-previous');
  const next = section.querySelector('.reels-next');
  const progress = section.querySelector('.reels-progress');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const failed = new Set();
  let clips = fallbackClips;
  let queuedFeed;
  let index = 0;
  let inView = false;
  let wantsPlayback = !reducedMotion.matches;
  let chosenPlayback = false;
  let loaded = false;

  function canPlay() {
    return inView && !document.hidden && wantsPlayback && failed.size < clips.length;
  }

  function syncButtons() {
    sound.textContent = video.muted ? 'Sound off · Tap to listen' : 'Sound on · Tap to mute';
    sound.setAttribute('aria-label', video.muted ? 'Turn reel sound on' : 'Turn reel sound off');
    toggle.textContent = video.paused ? 'Play' : 'Pause';
  }

  function setClip(newIndex) {
    index = newIndex;
    video.src = clips[index].src;
    if (clips[index] !== fallbackClips[0]) video.removeAttribute('poster');
    title.textContent = clips[index].title;
    count.textContent = `${index + 1} / ${clips.length}`;
    progress.value = 0;
    loaded = true;
  }

  function playIfVisible() {
    if (!canPlay()) return;
    if (!loaded) setClip(index);
    // A browser can reject autoplay. The explicit Play control stays available.
    video.play().catch(syncButtons);
  }

  function updateVisibility() {
    if (inView && !document.hidden) {
      playIfVisible();
    } else {
      video.muted = true;
      video.pause();
    }
  }

  function step(direction) {
    if (queuedFeed) {
      clips = queuedFeed;
      queuedFeed = undefined;
      failed.clear();
      setClip(direction < 0 ? clips.length - 1 : 0);
      playIfVisible();
      return;
    }
    for (let offset = 1; offset <= clips.length; offset += 1) {
      const candidate = (index + direction * offset + clips.length) % clips.length;
      if (failed.has(candidate)) continue;
      setClip(candidate);
      playIfVisible();
      break;
    }
  }

  async function loadInstagramFeed() {
    if (!section.dataset.feed) return;
    try {
      const response = await fetch(section.dataset.feed, { signal: AbortSignal.timeout(4000) });
      if (!response.ok) return;
      const { videos } = await response.json();
      if (!Array.isArray(videos)) return;
      const instagramClips = videos.filter((clip) =>
        typeof clip?.title === 'string' && typeof clip.src === 'string' &&
        /^https:\/\/[a-z0-9.-]+\.(cdninstagram\.com|fbcdn\.net)\//i.test(clip.src)
      ).slice(0, 12);
      if (!instagramClips.length) return;
      if (loaded) queuedFeed = instagramClips;
      else clips = instagramClips;
    } catch {
      // The bundled playlist is available when Instagram is unreachable.
    }
  }

  video.muted = true;
  section.querySelector('.reels-player').classList.add('is-ready');
  syncButtons();

  sound.addEventListener('click', () => {
    video.muted = !video.muted;
    if (!video.muted) {
      chosenPlayback = true;
      wantsPlayback = true;
      document.querySelectorAll('audio, video').forEach((other) => {
        if (other !== video && !other.paused) other.pause();
      });
      playIfVisible();
    }
    syncButtons();
  });

  toggle.addEventListener('click', () => {
    chosenPlayback = true;
    wantsPlayback = video.paused;
    if (wantsPlayback) {
      playIfVisible();
    } else {
      video.pause();
    }
  });

  previous.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));
  video.addEventListener('ended', () => step(1));
  ['play', 'pause', 'volumechange'].forEach((event) => video.addEventListener(event, syncButtons));
  video.addEventListener('timeupdate', () => {
    progress.value = video.duration ? video.currentTime / video.duration : 0;
  });
  video.addEventListener('error', () => {
    failed.add(index);
    if (failed.size < clips.length) {
      step(1);
      return;
    }
    if (clips !== fallbackClips || queuedFeed) {
      clips = queuedFeed ?? fallbackClips;
      queuedFeed = undefined;
      failed.clear();
      setClip(0);
      playIfVisible();
      return;
    }
    title.textContent = 'Videos unavailable. Watch on Instagram.';
    [sound, toggle, previous, next].forEach((button) => { button.disabled = true; });
  });

  // Keep the reels quiet when a visitor starts the site's other native players.
  document.addEventListener('play', (event) => {
    if (event.target !== video) video.muted = true;
  }, true);
  document.addEventListener('visibilitychange', updateVisibility);
  reducedMotion.addEventListener('change', () => {
    if (chosenPlayback) return;
    wantsPlayback = !reducedMotion.matches;
    if (wantsPlayback) playIfVisible();
    else video.pause();
  });

  // Observe the video itself, so it also works on short mobile viewports.
  const feedObserver = new IntersectionObserver(([entry], observer) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    loadInstagramFeed();
  }, { rootMargin: '650px 0px' });
  if (section.dataset.feed) feedObserver.observe(section);

  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting && entry.intersectionRatio >= 0.35;
    updateVisibility();
  }, { threshold: [0, 0.35] }).observe(video);
})();
