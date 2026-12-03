const account = process.env.INSTAGRAM_ACCOUNT_ID;
const token = process.env.INSTAGRAM_ACCESS_TOKEN;
if (!/^\d+$/.test(account ?? '') || !token) {
  throw new Error('Set the Instagram account ID and read-access token in GitHub Actions.');
}

const options = {
  headers: { Authorization: 'Bearer ' + token },
  signal: AbortSignal.timeout(10000),
};
const profileUrl = new URL('https://graph.instagram.com/v27.0/' + account);
profileUrl.searchParams.set('fields', 'username');
const profile = await fetch(profileUrl, options);
if (!profile.ok || (await profile.json()).username?.toLowerCase() !== 'j_fi_music') {
  throw new Error('Instagram authorization could not be verified for @j_fi_music.');
}

const mediaUrl = new URL(profileUrl.pathname + '/media', profileUrl);
mediaUrl.searchParams.set('fields', 'caption,media_type,media_url,timestamp');
mediaUrl.searchParams.set('limit', '40');
const response = await fetch(mediaUrl, options);
if (!response.ok) throw new Error('Instagram media request failed with status ' + response.status);
const { data } = await response.json();
if (!Array.isArray(data)) throw new Error('Instagram returned an unexpected media response.');

const videos = data
  .filter((media) => media.media_type === 'VIDEO' &&
    /^https:\/\/[a-z0-9.-]+\.(cdninstagram\.com|fbcdn\.net)\//i.test(media.media_url))
  .sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp))
  .slice(0, 12)
  .map((media) => ({
    title: media.caption?.trim().split(/\r?\n/, 1)[0].slice(0, 90) || 'JFI on Instagram',
    src: media.media_url,
  }));

console.log(JSON.stringify({ videos }));
