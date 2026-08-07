# saramin-app

서울시 50+중장년취업코디(동부) 채용정보 검색기 — 데스크톱(EXE) / 모바일(GitHub Pages) / Railway 배포판

## ⚠️ 보안 안내 (2026-07-31 업데이트)

이전 커밋에 사람인 API 키가 `index.html`과 `saramin_desktop.py`에 평문으로 포함되어 있었습니다.
이번 업데이트로 모든 클라이언트 코드에서 키를 제거하고, **Cloudflare Worker(`worker.js`)가 Secret으로만 키를 보관**하도록 구조를 변경했습니다.

**반드시 해야 할 일:**
1. **기존에 노출되었던 사람인 API 키는 이미 공개 저장소 히스토리에 남아있으므로 유출된 것으로 간주하고, 사람인 Open API 페이지에서 키를 재발급(로테이션) 하세요.**
2. 새로 발급받은 키를 아래 "Worker 설정" 방법으로 Cloudflare Worker의 Secret으로 등록하세요.
3. (선택) Railway 배포를 사용 중이라면 Railway 프로젝트의 Variables에도 `SARAMIN_ACCESS_KEY`를 등록하세요.
4. 로컬 데스크톱 버전(`server.py`, 이 저장소에는 포함되어 있지 않음)을 쓰고 있다면, 그 파일도 환경변수 또는 `secret_key.txt`로 키를 옮겨야 합니다.

## Cloudflare Worker 설정 (모바일 앱 · EXE가 공통으로 사용)

```
wrangler secret put SARAMIN_ACCESS_KEY
```
또는 Cloudflare 대시보드 → Workers & Pages → saramin-proxy → Settings → Variables and Secrets → Add (Type: **Secret**)

`worker.js`가 이 Secret을 읽어 사람인 API 호출 시 자동으로 붙여주므로, 클라이언트(모바일/EXE)는 더 이상 키를 알 필요가 없습니다.

## 구성 요소
- `index.html` — 모바일용 (GitHub Pages로 배포, App Inventor에서 WebView로 로드)
- `saramin_desktop.py` — Windows EXE 소스 (GitHub Actions로 빌드)
- `server_railway.py` — Railway 배포용 프록시 서버 (사용하지 않는다면 삭제 권장)
- `worker.js` — Cloudflare Worker (API 키를 유일하게 보관하는 곳)
- `.github/workflows/build.yml` — EXE 자동 빌드
