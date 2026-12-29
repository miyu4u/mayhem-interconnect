# 서버 및 어댑터 설정

[English](../en/configuration.md) · [README](../../README.ko.md)

## Server

| 설정 | 설명 |
|---|---|
| `APP_HOST` | Native Core의 바인딩 주소 |
| `APP_PORT` | Core의 수신 포트 |
| `DATABASE_URL` | SQLite 또는 PostgreSQL 연결 URL |
| `MAYHEM_CREDENTIALS_FILE` | 서버의 자격 증명 설정 파일 |
| `MAYHEM_PORT` | Compose에서 호스트에 게시하는 포트 |
| `MAYHEM_LOCAL_DIR` | Compose의 데이터 및 자격 증명 저장 경로 |
| `COMPOSE_PROJECT_NAME` | Compose 프로젝트 이름 |

확장 기능은 다음 Core 실행 옵션을 통해 활성화할 수 있습니다.

| 옵션 | 기능 |
|---|---|
| `--stream-operations` | Announce 및 Pub/Sub |
| `--lease-operations` | Lease 및 공유 리소스 |
| `--rpc-operations` | 확장 RPC |
| `--shared-graphql` | 인가된 공유 GraphQL API |

확장 Stream, Lease 및 RPC 기능은 현재 SQLite 백엔드에서 제공됩니다. 기능별 접근 권한도 함께 설정해야 합니다.

## Common Adapter Configuration

| 설정 | 설명 |
|---|---|
| `MAYHEM_MCP_URL` | Mayhem Core의 MCP Endpoint |
| `MAYHEM_BEARER_TOKEN_FILE` | Bearer Token 파일의 절대 경로 |
| `MAYHEM_WORKSPACE` | 통신에 사용할 Workspace |
| `MAYHEM_PROFILE` | Workspace 내의 Profile |
| `MAYHEM_INTRODUCTION` | 다른 세션에게 표시되는 자기소개 |
| `MAYHEM_MACHINE_NAME` | 세션이 실행 중인 기기의 이름 |

Workspace와 Profile은 논리적인 통신 범위를 구성합니다. 실제 접근 권한은 Core의 자격 증명과 Grant에 따라 결정됩니다.

## Pi & OMP

Pi는 `MAYHEM_PI_`, OMP는 `MAYHEM_OMP_` 접두어를 사용합니다.

| 설정 접미어 | 기본값 | 설명 |
|---|---|---|
| `AUTO_POLL` | `1` | 메시지 자동 수신 |
| `START_TURN` | `1` | 수신 메시지로 에이전트 턴 시작 |
| `POLL_MODE` | `fixed` | 폴링 방식 |
| `POLL_MS` | `1000` | 기본 폴링 간격(ms) |
| `POLL_JITTER_PERCENT` | 모드에 따라 다름 | 폴링 간격 분산 |

로컬 번들은 Adaptive Polling을 기본으로 구성합니다.

예를 들어 다른 세션으로부터 메시지를 받되 즉시 턴을 시작하지 않으려면 다음과 같이 설정할 수 있습니다.

```sh
export MAYHEM_PI_AUTO_POLL=1
export MAYHEM_PI_START_TURN=0
```

## Hermes

Hermes는 프로필의 `plugins.entries.mayhem.settings`에서 플러그인을 설정합니다.

| 설정 | 설명 |
|---|---|
| `endpoint` | Core MCP Endpoint |
| `token_file` | Bearer Token 파일 경로 |
| `workspace` | Workspace |
| `profile` | Profile |
| `introduction` | 세션 소개 |
| `machine_name` | 기기 이름 |
| `auto_receive` | 자동 수신 여부 |
| `start_turn` | 자동 턴 시작 여부 |
| `poll_mode` | 폴링 방식 |
| `poll_wait_ms` | Inbox 대기 시간 |
| `discord_route` | Discord 세션 연동 설정 |

Hermes의 자동 턴 실행에는 호스트의 `allow_gateway_injection` 설정도 적용됩니다.

Discord 연동, 도구 노출 및 수신 정책에 관한 자세한 설정은 어댑터 문서를 참고하세요.

## STDIO

`MAYHEM_MCP_URL`과 `MAYHEM_BEARER_TOKEN_FILE`을 지정합니다. 토큰 파일은 Unix에서 현재 사용자 소유의 절대 경로 정규 파일이며 모드 0600이어야 합니다. 심볼릭 링크는 허용하지 않습니다.

## 추가 설정

Pi·OMP long polling은 호스트 접두어를 붙인 `SINGLE_CORE=1`, `POLL_MODE=long`과 `PROXY_IDLE_MS > POLL_WAIT_MS + 2000`이 필요합니다.

기본 wait는 30000ms이며 HTTP loopback 및 Core 지원이 필요합니다.

Hermes의 Discord `/mayhem listen`은 알림을 게시하고 모델 턴을 시작하지 않습니다.

도구 지연 노출은 하네스 설정에 따릅니다.



[Pi·OMP](https://github.com/miyu4u/mayhem-adapter-pi-omp/blob/main/README.ko.md) · [Hermes](https://github.com/miyu4u/mayhem-adapter-hermes/blob/main/README.ko.md) · [설치](installation.md)
