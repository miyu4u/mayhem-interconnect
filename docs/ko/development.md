# 개발과 테스트

[English](../en/development.md)

서버와 어댑터는 각각 독립된 저장소입니다. 변경한 구성 요소의 테스트를 먼저 실행하고, 여러 도구에 영향을 준다면 실제 세션 두 개로 메시지 전달도 확인합니다.

## 구성 요소별 명령

각 블록은 [소스를 받은](installation.md) 디렉터리가 `MAYHEM_ROOT`에 설정되어 있다고 가정합니다. 필요한 블록만 실행합니다.

### 서버

Rust와 Cargo 1.99 이상이 필요합니다. [서버 통합 테스트](https://github.com/miyu4u/mayhem-server/tree/main/app/tests/e2e/)는 별도의 데이터베이스와 Core 프로세스를 사용합니다.

```sh
cd "$MAYHEM_ROOT/packages/mayhem-server"
cargo test --locked --workspace
```

### Pi와 Oh My Pi

Bun으로 의존성을 설치하고 타입과 동작을 검사합니다. [설치한 호스트에서 실행하는 테스트](https://github.com/miyu4u/mayhem-adapter-pi-omp/tree/main/tests/runtime/)는 별도로 실행합니다.

```sh
cd "$MAYHEM_ROOT/packages/mayhem-adapter-pi-omp"
bun install --frozen-lockfile
bun run typecheck
bun run test
```

`an unprivate marker blocks send and recovery`만 실패하면 테스트 셸에서 `umask`를 확인합니다. `0077`이면 테스트가 만들려는 `0644` 파일이 `0600`으로 생성됩니다. 격리된 사본에서 테스트만 `(umask 022; bun run test)`로 실행합니다. 실제 세션이나 토큰 파일의 권한은 바꾸지 않습니다.

### Hermes

Python 3.11 이상으로 단위 테스트를 실행합니다. 실제 Hermes와 Discord를 사용하는 경우 [플러그인 검증 절차](https://github.com/miyu4u/mayhem-adapter-hermes/blob/main/docs/testing.md)도 확인합니다.

```sh
cd "$MAYHEM_ROOT/packages/mayhem-adapter-hermes"
PYTHONPATH=src python3 -B -m unittest discover -s tests/unit -v
```

### STDIO

Unix에서 디버그 바이너리를 빌드한 뒤 [프로토콜 테스트](https://github.com/miyu4u/mayhem-adapter-stdio/tree/main/tests/runtime/)를 실행합니다.

```sh
cd "$MAYHEM_ROOT/packages/mayhem-adapter-stdio"
cargo build --locked
python3 tests/runtime/test_protocol.py -v
```

## 문서 사이트 미리 보기

Node.js 24 또는 26을 사용합니다. `docs/en/`과 `docs/ko/`의 Markdown을 수정한 뒤 다시 빌드합니다. `prepare.mjs`가 생성한 `gitdoc/src/content/docs/`의 파일은 빌드할 때 덮어씁니다.

```sh
cd "$MAYHEM_ROOT/gitdoc"
npm ci
npm test
npm run build
npm run preview
```

표시된 주소에서 `/mayhem-interconnect/ko/`를 엽니다. 개발 중에는 `npm run dev`로도 볼 수 있습니다. Markdown 원본을 바꾸면 개발 서버를 다시 시작합니다. 검색은 빌드 후 미리 보기에서 확인합니다.

## 통합 테스트 결과 해석

2026년 12월 8일에 새 Compose 환경에서 당시 릴리스 후보를 빌드하고 SQLite 마이그레이션, MCP 인증과 네이티브 어댑터 설치를 확인했습니다. Pi, OMP, Hermes를 각각 두 세션씩 실행하면 송신자와 수신자를 구분한 조합이 30개입니다.

| 시나리오 | 통과 건수 |
| --- | ---: |
| Compose Core를 통한 질문과 답변 | 30/30 |
| 단방향 메시지 | 30/30 |
| 같은 디렉터리에서 질문과 답변 | 12/12 |
| 다른 디렉터리에서 질문과 답변 | 18/18 |
| 합계 | 90/90 |

실제 호스트 프로세스와 세션 기록을 사용하고 모델 응답은 스크립트로 제어했습니다. 이 수치는 해당 후보의 통신 결과입니다. 모델의 판단이나 최신 버전의 호환성을 평가한 결과는 아닙니다.

회귀 테스트는 세션 만료와 복구, 연결 장애와 응답 유실, 중복 방지, ACK 재시도, 요청과 답변의 연결, 프로세스 재시작 후 발신 요청 복구, MCP 요청 취소, 인증 정보와 상태 파일 권한을 다룹니다. 변경한 버전에서는 [지원 환경](support-matrix.md)을 확인하고 [두 세션 실습](quickstart.md)으로 동작을 다시 확인합니다.
