# My Dashboard

자주 사용하는 웹페이지를 시각적 대시보드로 모아 빠르게 접근할 수 있는 웹 애플리케이션입니다.

## 주요 기능

- **북마크 관리**: 웹페이지 추가 / 수정 / 삭제 (URL 유효성 검사 포함)
- **시각적 대시보드**: 파비콘과 이름을 카드 형태로 표시
- **카테고리 필터**: 업무 / 개인 / 자료조사 / 기타
- **드래그앤드롭**: 카드 순서 자유롭게 변경 (터치 지원)
- **메모**: 각 북마크에 짧은 메모 추가
- **반응형**: 모바일(2열) ~ 데스크톱(6열) 자동 적응

## 기술 스택

| 구분 | 기술 |
|------|------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| Database | SQLite (`better-sqlite3`) |
| DnD | `@dnd-kit` |

## 시작하기

```bash
# 의존성 설치
npm install

# 시드 데이터 추가 (선택)
npm run seed

# 개발 서버 실행
npm run dev
```

`http://localhost:3000` 에서 확인합니다.

## 스크립트

| 명령어 | 설명 |
|--------|------|
| `npm run dev` | 개발 서버 실행 |
| `npm run build` | 프로덕션 빌드 |
| `npm run start` | 프로덕션 서버 실행 |
| `npm run lint` | ESLint 검사 |
| `npm run seed` | 샘플 데이터 8개 추가 |

## 배포 참고

SQLite는 Vercel 서버리스 환경에서 파일 시스템이 비영속적이므로 프로덕션 배포 시 아래 중 하나를 선택하세요.

- **[Turso](https://turso.tech)** — SQLite 호환, 무료 플랜
- **[Supabase](https://supabase.com)** — PostgreSQL, 무료 플랜

로컬 데모 목적이라면 `npm run build && npm start`로 바로 실행 가능합니다.
