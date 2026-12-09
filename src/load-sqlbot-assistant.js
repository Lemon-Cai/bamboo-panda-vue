export function loadSqlbotAssistant(source) {
  if (!source?.trim()) return;

  let url;
  try {
    url = new URL(source, window.location.origin);
  } catch {
    console.warn('[SQLBot] 智能体脚本地址无效。');
    return;
  }

  const id = url.searchParams.get('id');
  if (!['http:', 'https:'].includes(url.protocol) || !id) {
    console.warn('[SQLBot] 请使用带 id 参数的 HTTP 或 HTTPS 脚本地址。');
    return;
  }

  const scriptId = `sqlbot-assistant-float-script-${id}`;
  const existingScript = document.getElementById(scriptId);
  if (existingScript) return { id, script: existingScript };

  const script = document.createElement('script');
  script.id = scriptId;
  script.src = url.href;
  script.async = true;
  document.head.appendChild(script);
  return { id, script };
}
