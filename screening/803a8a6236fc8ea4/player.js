'use strict';
const video = document.querySelector('video');
const message = document.querySelector('p');
const retry = document.querySelector('button');
const mime = 'video/mp4; codecs="avc1.64001f, mp4a.40.2"';
const encoder = new TextEncoder();
const delay = ms => new Promise(resolve => setTimeout(resolve,ms));
retry.onclick = () => location.reload();
window.addEventListener('hashchange', () => location.reload());
function fail(error) {
  if (error.name === 'OperationError' || error.name === 'InvalidCharacterError') {
    message.textContent = 'Open the complete private link to watch this video.';
  } else {
    message.textContent = 'The video couldn’t load. Check your connection and try again.';
    retry.hidden = false;
  }
}

async function openVideo() {
  const token = location.hash.slice(1);
  if (!/^[a-zA-Z0-9_-]{43}$/.test(token)) {
    message.textContent = 'Open the complete private link to watch this video.';
    return;
  }
  const bytes = Uint8Array.from(atob(token.replace(/-/g,'+').replace(/_/g,'/')), c => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('raw',bytes,'AES-GCM',false,['decrypt']);
  async function read(part) {
    for (let attempt = 0; ; attempt++) {
      try {
        const response = await fetch(part + '.bin', {credentials:'omit',redirect:'error'});
        if (!response.ok) throw Error('Video unavailable');
        const data = new Uint8Array(await response.arrayBuffer());
        return await crypto.subtle.decrypt({
          name:'AES-GCM',iv:data.subarray(0,12),additionalData:encoder.encode(String(part))
        },key,data.subarray(12));
      } catch(error) {
        if (attempt >= 2 || error.name === 'OperationError') throw error;
        await delay(500 * (attempt + 1));
      }
    }
  }

  const info = JSON.parse(new TextDecoder().decode(await read('info')));
  document.querySelector('h1').textContent = info.title;
  document.querySelector('footer span').textContent = info.subtitle;
  video.hidden = false;
  read('cover').then(data => {
    video.poster = URL.createObjectURL(new Blob([data], {type:'image/jpeg'}));
  }).catch(() => {});
  const Source = window.ManagedMediaSource || window.MediaSource;
  if (!Source || !Source.isTypeSupported(mime)) {
    // Older mobile browsers play the complete decrypted file.
    const parts = [];
    for (let i=0; i<=info.count; i+=4) {
      message.textContent = 'Preparing video… ' + Math.floor(i*100/info.count) + '%';
      const batch = Array.from({length:Math.min(4,info.count+1-i)}, (_,j) => read(i+j));
      parts.push(new Blob(await Promise.all(batch)));
    }
    video.src = URL.createObjectURL(new Blob(parts,{type:'video/mp4'}));
    message.textContent = '';
    return;
  }
  const source = new Source();
  const ready = new Promise(resolve => source.addEventListener('sourceopen',resolve,{once:true}));
  video.src = URL.createObjectURL(source);
  await ready;
  const buffer = source.addSourceBuffer(mime);
  function update(operation) {
    return new Promise((resolve,reject) => {
      buffer.addEventListener('updateend',resolve,{once:true});
      operation();
    });
  }
  const initial = await read(0);
  await update(() => buffer.appendBuffer(initial));
  source.duration = info.duration;
  let busy = false, stopped = false;
  function bufferedEnd(time) {
    const ranges = buffer.buffered;
    for (let i=0; i<ranges.length; i++) {
      if (ranges.start(i) <= time + .08 && ranges.end(i) > time) return ranges.end(i);
    }
    return time;
  }
  async function fill() {
    if (busy || stopped || source.readyState === 'closed') return;
    busy = true;
    try {
      while (!stopped) {
        const now = video.currentTime;
        const end = bufferedEnd(now);
        if (end >= info.duration-.15 && (end > now || video.ended)) {
          if (source.readyState === 'open') source.endOfStream();
          break;
        }
        if (end-now >= 24 || video.ended) break;
        if (now>36 && buffer.buffered.length && buffer.buffered.start(0)<now-36) {
          await update(() => buffer.remove(0,Math.floor((now-20)/4)*4));
          continue;
        }
        // Allow for AAC sample rounding at the end of each four-second fragment.
        const part = Math.min(info.count,1+Math.floor((end + (end>now ? .04 : 0))/4));
        const chunk = await read(part);
        if (Math.abs(video.currentTime-now)>5) continue;
        await update(() => buffer.appendBuffer(chunk));
        message.textContent = '';
      }
    } catch (error) {
      stopped = true;
      fail(error);
    } finally { busy = false; }
  }
  video.addEventListener('error', () => { stopped=true; fail(Error('Playback')); });
  for (const event of ['timeupdate','seeking','waiting','play']) video.addEventListener(event,fill);
  source.addEventListener('startstreaming',fill);
  await fill();
}
openVideo().catch(fail);
