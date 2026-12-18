# HTTP 캐시와 재검증

브라우저가 앞서 받은 응답을 쓸 수 있는 기간을 신선도라고 합니다. 재검증은 보관한 응답을 계속 써도 되는지 서버에 확인하는 과정입니다. KEIDS처럼 같은 주소의 코드가 새 배포로 바뀌는 경우와, 내용이 바뀔 때마다 파일 주소가 달라지는 경우를 구분해 캐시 정책을 정합니다. [HTTP 캐시 표준 RFC 9111](https://www.rfc-editor.org/rfc/rfc9111.html#section-4.2)

## 주소가 같은 파일과 해시가 바뀌는 파일

| 자산 | KEIDS에서의 예 | 바뀐 버전을 찾는 방법 |
| --- | --- | --- |
| 주소가 고정된 진입점 | `/`, `/design-system/components/`, `/v1/dom.js`, `/v1/styles.css`, `/v1/keids.d.ts` | 브라우저가 같은 주소로 다시 요청하거나 재검증합니다. 오래 신선하다고 응답하면 변경 반영도 그만큼 늦어질 수 있습니다. |
| 내용 해시가 붙은 자산 | VitePress 빌드에서 생성하는 해시가 붙은 JavaScript와 CSS | 진입 문서나 코드가 새 URL을 참조합니다. 같은 URL의 본문이 그대로 유지되는 자산에 긴 신선도 기간을 부여할 수 있습니다. |

호스팅을 직접 설정하는 경우 고정 URL에 `Cache-Control: no-cache`를 적용하면 캐시에 저장한 뒤 다시 쓰기 전에 검증할 수 있습니다. 같은 URL의 내용이 유지되는 해시 자산에는 `public, max-age=31536000, immutable`을 검토할 수 있습니다. `no-store`는 응답 저장 자체를 막을 때 사용합니다. 이 값들은 정책 예시이며 배포 환경에 적용된 헤더는 실제 응답에서 확인합니다. [MDN HTTP 캐시](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching)

## 현재 공개본의 응답 확인하기

Cloudflare Pages에서는 `docs/public/_headers`가 `/v1/*`에 `Cache-Control: public, no-cache`를 설정합니다. 브라우저는 파일을 저장할 수 있고, 다시 사용할 때 서버에 변경 여부를 확인합니다. `npm run build` 후 `npm run preview:pages`로 이 규칙을 로컬에서 확인할 수 있습니다.

```sh
curl -sSI https://design.keikei.dev/v1/styles.css
curl -sSI https://design.keikei.dev/v1/dom.js
```

응답의 `Cache-Control`, `ETag`, `Last-Modified`, `Age`를 확인합니다. `ETag`가 있다면 받은 값을 따옴표까지 보존해 `If-None-Match` 요청 헤더에 넣습니다.

```sh
curl -sS -D - -o /dev/null \
  -H 'If-None-Match: "이전-응답의-태그"' \
  https://design.keikei.dev/v1/dom.js
```

`304 Not Modified`라면 클라이언트가 보관한 본문을 다시 사용한다는 뜻입니다. `200 OK`라면 본문을 받아 어떤 버전인지 확인합니다. 변경이 보이지 않으면 마지막으로 업로드한 버전과 공개 도메인의 응답을 비교합니다. [Cloudflare Pages 직접 배포](../infrastructure/cloudflare-pages.md)
