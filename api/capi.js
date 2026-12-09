export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { event_name, value } = req.body || {};
    const pixelId = '2144265349814751';
    const token = process.env.CAPI_TOKEN;

    const eventData = {
      data: [
        {
          event_name: event_name || 'Lead',
          event_time: Math.floor(Date.now() / 1000),
          action_source: 'website',
          event_source_url: req.headers.referer || 'https://shop.calmida.store',
          user_data: {
            client_ip_address: req.headers['x-forwarded-for']?.split(',')[0] || req.socket?.remoteAddress || '',
            client_user_agent: req.headers['user-agent'] || '',
          },
          custom_data: {
            value: value || 449,
            currency: 'MAD',
          },
        },
      ],
    };

    const fbRes = await fetch(
      `https://graph.facebook.com/v18.0/${pixelId}/events?access_token=${token}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(eventData),
      }
    );

    const data = await fbRes.json();
    return res.status(200).json(data);
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}