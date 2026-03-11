exports.handler = async function(event) {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  const DEEPSEEK_KEY = process.env.DEEPSEEK_KEY;
  if (!DEEPSEEK_KEY) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: '服务器未配置 API Key，请联系管理员' })
    };
  }

  let body;
  try { body = JSON.parse(event.body); }
  catch { return { statusCode: 400, body: JSON.stringify({ error: '请求格式错误' }) }; }

  try {
    const res = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + DEEPSEEK_KEY
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        max_tokens: 1000,
        stream: false,
        messages: body.messages
      })
    });

    const data = await res.json();

    if (!res.ok) {
      const msg = data?.error?.message || '请求失败';
      return { statusCode: res.status, body: JSON.stringify({ error: msg }) };
    }

    const text = data.choices?.[0]?.message?.content || '';
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text })
    };

  } catch(e) {
    return { statusCode: 500, body: JSON.stringify({ error: '服务器错误：' + e.message }) };
  }
};
