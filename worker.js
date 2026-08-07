/**
 * saramin-proxy Cloudflare Worker
 * ────────────────────────────────
 * 보안 원칙: 사람인 API 키(access-key)는 이 Worker의 "Secret"으로만 보관하고,
 * 절대 클라이언트(모바일 앱/EXE/HTML)로부터 받거나 응답에 노출하지 않습니다.
 *
 * 배포 방법:
 *   1) wrangler CLI 사용 시:
 *        wrangler secret put SARAMIN_ACCESS_KEY
 *      프롬프트가 뜨면 사람인에서 발급받은 키 값을 입력 (터미널 히스토리에 남지 않음)
 *
 *   2) Cloudflare 대시보드 사용 시:
 *      Workers & Pages → saramin-proxy → Settings → Variables and Secrets
 *      → "Add" → Type: Secret, Name: SARAMIN_ACCESS_KEY, Value: 발급받은 키
 *      (반드시 "Secret" 타입으로 추가 — "Text"로 추가하면 대시보드에서 평문으로 보일 수 있음)
 *
 * 클라이언트(index.html, saramin_desktop.py)는 이제 access-key를 전혀 보내지 않으며,
 * 혹시 보내더라도 이 Worker가 무시하고 자신의 SARAMIN_ACCESS_KEY로 덮어씁니다.
 */

const SARAMIN_BASE = 'https://oapi.saramin.co.kr/job-search';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept',
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    if (url.pathname !== '/job-search') {
      return new Response('Not Found', { status: 404, headers: CORS_HEADERS });
    }

    if (!env.SARAMIN_ACCESS_KEY) {
      return new Response(
        JSON.stringify({ error: 'SARAMIN_ACCESS_KEY secret이 설정되지 않았습니다. wrangler secret put SARAMIN_ACCESS_KEY 로 등록하세요.' }),
        { status: 500, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json; charset=utf-8' } }
      );
    }

    // ★ 클라이언트가 access-key를 보내도 무시하고 서버(Secret)의 키로 항상 덮어씀
    const params = new URLSearchParams(url.search);
    params.delete('access-key');
    params.set('access-key', env.SARAMIN_ACCESS_KEY);

    const upstreamUrl = `${SARAMIN_BASE}?${params.toString()}`;

    try {
      const upstreamRes = await fetch(upstreamUrl, {
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'Mozilla/5.0',
        },
      });
      const body = await upstreamRes.text();
      return new Response(body, {
        status: upstreamRes.status,
        headers: { ...CORS_HEADERS, 'Content-Type': 'application/json; charset=utf-8' },
      });
    } catch (err) {
      return new Response(
        JSON.stringify({ error: String(err) }),
        { status: 500, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json; charset=utf-8' } }
      );
    }
  },
};
