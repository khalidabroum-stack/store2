export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    let body = req.body || {};
    if (typeof body === 'string') {
      try { body = JSON.parse(body); } catch (e) { body = {}; }
    }
    const { event_name, value, fbp, fbc, test_event_code } = body;
    const pixelId = process.env.PIXEL_ID || '2144265349814751';
    const token = process.env.CAPI_TOKEN;

    if (!token) {
      return res.status(500).json({ error: 'CAPI_TOKEN missing' });
    }

    const eventData = {
      data: [
        {
          event_name: event_name || 'Lead',
          event_time: Math.floor(Date.now() / 1000),
          action_source: 'website',
          event_source_url: req.headers.referer || 'https://shop.calmida.store',
          user_data: {
            client_ip_address: (req.headers['x-forwarded-for'] || '').split(',')[0] || req.socket?.remoteAddress || '',
            client_user_agent: req.headers['user-agent'] || '',
            ...(fbp ? { fbp } : {}),
            ...(fbc ? { fbc } : {}),
          },
          custom_data: {
            value: value || 449,
            currency: 'MAD',
          },
        },
      ],
    };

    // باش يبان فـ Test Events
    if (test_event_code) {
      eventData.test_event_code = test_event_code;
    }

    const fbRes = await fetch(
      `https://graph.facebook.com/v21.0/${pixelId}/events?access_token=${token}`,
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