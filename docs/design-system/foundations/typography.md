# 타이포그래피

제목과 본문, 레이블의 역할을 고른 뒤 텍스트 단계와 굵기를 정합니다. 글자 크기는 루트 글자 크기에 비례하는 `rem` 단위를 사용합니다.

## 같은 문구로 비교하기

견본 문구와 미리보기 배율을 바꾸면 여섯 글자 단계가 함께 갱신됩니다.

<FoundationPreview name="typography" />

## 글자 단계

| 쓰임 | 토큰 | 크기 | 기본 16px 기준 |
| --- | --- | --- | --- |
| 대표 제목 | `--k-type-display` | 3.5rem | 56px |
| 페이지 제목 | `--k-type-title` | 2.5rem | 40px |
| 섹션 제목 | `--k-type-heading` | 1.5rem | 24px |
| 본문 | `--k-type-body` | 1rem | 16px |
| 레이블 | `--k-type-label` | 0.875rem | 14px |
| 부가 정보 | `--k-type-caption` | 0.8125rem | 13px |

## 한국어 줄바꿈

`--k-font`는 설치된 Pretendard, Apple SD Gothic Neo, 맑은 고딕, 시스템 글꼴 순서로 표시합니다. 제목에는 `word-break: keep-all`을 사용하고, 긴 단어와 URL은 `overflow-wrap: anywhere`로 화면 안에서 줄바꿈합니다.

실제 화면의 제목, 도움말, 버튼이 겹치지 않는지 확인할 때는 [프로필 설정 예제](../../examples/profile.md)를 열고 브라우저를 확대해 보세요.
