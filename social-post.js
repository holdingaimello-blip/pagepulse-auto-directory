const { BskyAgent, RichText } = require('@atproto/api');

const agent = new BskyAgent({ service: 'https://bsky.social' });

const posts = [
  {
    text: "🚀 Just launched PagePulse v2!\n\nAI-powered competitor monitoring that actually understands what changed and why it matters.\n\nNo more noisy alerts. No more manual checking.\n\nTry it free → https://pagepulse-v2.vercel.app",
    time: "09:00"
  },
  {
    text: "Your competitor dropped prices by 20%.\n\nYou found out 3 days later.\n\nBy then, 12 customers already switched.\n\nPagePulse alerts you in minutes, not days.\n\nhttps://pagepulse-v2.vercel.app",
    time: "15:00"
  },
  {
    text: "340+ e-commerce teams use PagePulse to track competitor moves.\n\nAverage response time: 47 minutes.\n\nBefore: 'We'll check next week'\nAfter: 'Price matched within the hour'\n\nJoin them → https://pagepulse-v2.vercel.app",
    time: "21:00"
  }
];

async function postToBluesky(content) {
  try {
    await agent.login({
      identifier: process.env.BLUESKY_HANDLE,
      password: process.env.BLUESKY_APP_PASSWORD
    });

    const rt = new RichText({ text: content });
    await rt.detectFacets(agent);

    const post = await agent.post({
      text: rt.text,
      facets: rt.facets,
      createdAt: new Date().toISOString()
    });

    console.log('✅ Bluesky post:', post.uri);
    return { success: true, uri: post.uri };
  } catch (error) {
    console.error('❌ Bluesky error:', error.message);
    return { success: false, error: error.message };
  }
}

async function postToMastodon(content) {
  try {
    const response = await fetch(`${process.env.MASTODON_INSTANCE}/api/v1/statuses`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.MASTODON_ACCESS_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        status: content,
        visibility: 'public'
      })
    });

    if (!response.ok) throw new Error(await response.text());
    
    const data = await response.json();
    console.log('✅ Mastodon post:', data.id);
    return { success: true, id: data.id };
  } catch (error) {
    console.error('❌ Mastodon error:', error.message);
    return { success: false, error: error.message };
  }
}

async function main() {
  const now = new Date();
  const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  
  const post = posts.find(p => p.time === currentTime);
  
  if (post) {
    console.log(`📝 Posting at ${currentTime}...`);
    await Promise.all([
      postToBluesky(post.text),
      postToMastodon(post.text)
    ]);
  } else {
    console.log(`⏰ No post scheduled for ${currentTime}`);
  }
}

main();
