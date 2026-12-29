# 개발 및 테스트

[English](../en/development.md) · [README](../../README.ko.md)

각 구성 요소는 독립적인 빌드 및 테스트 환경을 가지고 있습니다.

```sh
# Server
cargo test --locked --workspace

# STDIO
cargo build --locked
python3 tests/runtime/test_protocol.py -v

# Pi & OMP
bun install --frozen-lockfile
bun run typecheck
bun run test

# Hermes
PYTHONPATH=src python3 -B -m unittest discover -s tests/unit -v
```

각 명령은 해당 구성 요소의 저장소 루트에서 실행합니다.

네이티브 호스트 연동과 교차 하네스 통신을 검증하기 위한 별도의 통합 테스트도 제공됩니다.

## Validation

### Clean Installation

2026-12-08 당시 릴리스 후보에 대해 새로운 Compose 환경에서 Core 빌드, SQLite migration, 인증된 MCP 연결 및 네이티브 어댑터 설치를 검증했습니다.

### Six-session Cross-harness Validation

| Harness | Sessions |
|---|---:|
| Pi | 2 |
| Oh My Pi | 2 |
| Hermes Agent | 2 |
| Total | 6 |

여섯 개의 독립 세션에서 가능한 방향성 있는 통신 상대 조합은 30개입니다.



| Scenario | Result |
|---|---:|
| Compose Core RPC Round-trip | 30/30 |
| Independent IPC | 30/30 |
| Same-directory RPC | 12/12 |
| Cross-directory RPC | 18/18 |
| Total | **90/90** |

실제 하네스 프로세스와 네이티브 세션 기록을 사용했으며, 모델 응답은 스크립트로 통제했습니다.

이 검증은 모델의 작업 수행 능력과 독립적으로 통신 인프라의 동작을 확인하기 위한 것입니다.



### Reliability & Recovery

다음과 같은 계약 및 장애 상황을 테스트합니다.

- 세션 만료 및 기존 논리적 세션 복구
- 연결 장애 및 응답 유실
- 메시지 중복 방지 및 멱등성
- ACK 처리와 수신 상태 복구
- 요청 및 응답의 상관관계 유지
- 프로세스 재시작 이후 발신 요청 복구
- MCP 프로토콜 경계 및 요청 취소
- 인증 정보와 로컬 상태 파일의 접근 권한



세부적인 검증 범위는 각 구성 요소의 테스트 및 지원 매트릭스를 참고하세요.

위 결과는 해당 시점의 후보를 대상으로 합니다. 최종 리비전은 별도로 검증하세요. [지원 매트릭스](support-matrix.md)

[Server E2E](https://github.com/miyu4u/mayhem-server/tree/main/app/tests/e2e/) · [STDIO](https://github.com/miyu4u/mayhem-adapter-stdio/tree/main/tests/runtime/) · [Pi·OMP](https://github.com/miyu4u/mayhem-adapter-pi-omp/tree/main/tests/runtime/) · [Hermes](https://github.com/miyu4u/mayhem-adapter-hermes/blob/main/docs/testing.md)
