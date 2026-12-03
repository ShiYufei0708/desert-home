export function publicAsset(path: string): string {
  return import.meta.env.BASE_URL + path.replace(/^\//, '');
}

export function knowledgeRecordUrl(id: string): string | null {
  const override = import.meta.env.VITE_KNOWLEDGE_URL?.trim();
  if (!override && import.meta.env.MODE === 'pages') return null;

  const url = new URL(override || '/', window.location.origin);
  if (!override) url.port = '5181';
  url.pathname = `${url.pathname.replace(/\/+$/, '')}/records/${encodeURIComponent(id)}`;
  url.search = '';
  url.hash = '';
  return url.href;
}
