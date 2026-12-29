# 서버와 어댑터 설정

[English](../en/configuration.md)

서버에서 포트와 접근 권한을 정하고 각 어댑터에서 연결할 주소와 수신 방식을 선택합니다. 환경 변수를 변경한 뒤에는 해당 도구를 다시 시작합니다.

## Compose

[설치 예제](installation.md#서버-실행)는 서버를 실행한 기기의 3000번 포트에 연결합니다. 다른 포트를 쓰려면 서버 시작 전에 `export MAYHEM_PORT=3100`을 실행하고, 준비 상태 확인 주소와 각 어댑터의 MCP 주소도 3100번으로 바꿉니다.

| 환경 변수 | 용도 |
| --- | --- |
| `MAYHEM_PORT` | 호스트에 공개할 포트입니다. 컨테이너 내부는 3000번을 씁니다. |
| `MAYHEM_LOCAL_DIR` | 데이터와 인증 정보를 저장합니다. 기본값은 서버 디렉터리 아래 `.mayhem-local`입니다. |
| `COMPOSE_PROJECT_NAME` | Compose 프로젝트 이름입니다. 기본값은 `mayhem-local`입니다. |

서버를 여러 개 실행할 때는 세 값을 모두 다르게 지정합니다. 저장 경로를 바꾸면 `--env-file`에 새 경로의 `compose.env`를 지정하고 어댑터의 토큰 경로도 맞춥니다.

## Pi와 Oh My Pi

소스에서 확장을 불러올 때는 다음 네 변수가 필요합니다. `MAYHEM_ROOT`는 [설치할 때](installation.md) 지정한 저장소 루트입니다.

```sh
export MAYHEM_MCP_URL=http://127.0.0.1:3000/mcp
export MAYHEM_BEARER_TOKEN_FILE="$MAYHEM_ROOT/packages/mayhem-server/.mayhem-local/local.bearer"
export MAYHEM_WORKSPACE=local
export MAYHEM_PROFILE=default
```

`MAYHEM_INTRODUCTION`에는 다른 세션에 표시할 역할을, `MAYHEM_MACHINE_NAME`에는 기기 이름을 넣을 수 있습니다. 세션 소개는 공개되므로 민감한 정보는 제외합니다.

### 자동 수신과 턴 시작

Pi는 `MAYHEM_PI_`, OMP는 `MAYHEM_OMP_` 뒤에 아래 이름을 붙입니다. 예를 들어 Pi에서 수신한 메시지를 다음 사용자 입력까지 보관하려면 다음과 같이 설정합니다.

```sh
export MAYHEM_PI_AUTO_POLL=1
export MAYHEM_PI_START_TURN=0
```

| 접미사 | 소스 기본값과 동작 |
| --- | --- |
| `AUTO_POLL` | `1`이면 자동 수신합니다. `0`이면 `inbox`로 직접 확인합니다. |
| `START_TURN` | `1`이면 자동 수신 시 새 턴을 요청합니다. 자동 수신을 꺼 두면 적용되지 않습니다. |
| `POLL_MODE` | 기본값은 `fixed`입니다. `adaptive`는 새 메시지가 없을 때 조회 간격을 늘립니다. `long`은 서버 응답을 기다립니다. |
| `POLL_MS` | 기본 간격은 1000ms입니다. 50–300000ms 범위에서 정합니다. |
| `POLL_JITTER_PERCENT` | 조회 시점을 분산합니다. `fixed`에서는 무시하고 다른 모드에서는 기본 20%, 최대 50%입니다. |

로컬 번들은 환경 변수를 따로 지정하지 않으면 `adaptive`를 씁니다. 긴 폴링은 단일 Core가 지원하고 HTTP로 `127.0.0.1` 또는 `[::1]`에 연결할 때 사용할 수 있습니다.

```sh
export MAYHEM_OMP_SINGLE_CORE=1
export MAYHEM_OMP_POLL_MODE=long
export MAYHEM_OMP_POLL_WAIT_MS=30000
export MAYHEM_OMP_PROXY_IDLE_MS=35000
```

`POLL_WAIT_MS`는 1부터 30000까지 밀리초 단위로 지정합니다. 기본값은 30000입니다. `PROXY_IDLE_MS`는 `POLL_WAIT_MS + 2000`보다 큰 값으로 설정합니다. 이 조건을 충족하지 않거나 원격 주소를 쓰면 일반 폴링으로 돌아갑니다.

## Hermes

[플러그인 설치 예제](installation.md#hermes-agent)에서 다음 항목은 `plugins.entries.mayhem.settings` 아래에 둡니다.

| 설정 | 용도 |
| --- | --- |
| `endpoint`, `token_file` | Core의 MCP 주소와 토큰 파일 절대 경로 |
| `workspace`, `profile` | 토큰으로 접근할 수 있는 워크스페이스와 프로필 |
| `introduction`, `machine_name` | 세션 소개와 기기 이름 |
| `auto_receive`, `start_turn` | Ink 자동 수신과 턴 시작 여부. 기본값은 둘 다 `true`입니다. |
| `poll_mode`, `poll_wait_ms` | 조회 방식과 수신함 응답 대기 시간. 기본값은 `fixed`와 0ms입니다. |
| `discord_route` | `hermes_profile`, `guild_id`, `parent_id`, `thread_id`, `user_id`로 대화 경로를 지정합니다. Discord ID는 문자열입니다. |

Ink에서 자동으로 턴을 시작하려면 기록이 있는 대화를 다시 열고 `plugins.entries.mayhem.allow_gateway_injection`을 `true`로 설정합니다. 이 옵션은 `settings` 바깥에 있습니다. 카드 표시를 지원하는 Ink에서는 이 옵션이 없거나 꺼져 있으면 카드로 알립니다.

Discord에서는 `platform_toolsets.discord`에 `mayhem`을 추가하고 [명령을 등록](https://github.com/miyu4u/mayhem-adapter-hermes/blob/main/README.ko.md)합니다. 세션을 열려면 설정에 지정한 계정으로 해당 스레드에서 Hermes에 먼저 메시지를 보냅니다. `/mayhem listen`은 알림만 게시하며 모델 턴을 시작하지 않습니다. `/mayhem unlisten`으로 중지합니다.

<a id="remote"></a>

## 원격 연결과 토큰 파일

서버 앞에 TLS 역방향 프록시를 두고 접근 가능한 네트워크를 제한합니다. 클라이언트에는 `https://mayhem.example.org/mcp`처럼 실제 서버 이름이 들어간 주소를 지정합니다. `127.0.0.1`은 클라이언트 자신을 가리키고 `0.0.0.0`은 서버가 수신할 주소입니다.

STDIO 어댑터에는 `MAYHEM_MCP_URL`과 `MAYHEM_BEARER_TOKEN_FILE`을 지정합니다. 원격 서버에는 HTTPS가 필요합니다. 토큰은 어댑터를 실행하는 사용자가 소유한 일반 파일에 한 줄로 저장합니다. Unix 권한은 `0600`으로 설정하고 심볼릭 링크 대신 절대 경로를 사용합니다.

## Core 실행 옵션

직접 실행하는 Core는 `APP_HOST`와 `APP_PORT`에서 요청을 받습니다. `DATABASE_URL`에 SQLite 또는 PostgreSQL 연결 주소를, `MAYHEM_CREDENTIALS_FILE`에 서버 인증 설정 파일 경로를 지정합니다.

| 옵션 | 추가 기능 |
| --- | --- |
| `--stream-operations` | 세션 변경 알림과 토픽 발행·구독 |
| `--lease-operations` | 임대와 공유 리소스 |
| `--rpc-operations` | 기한 지정, 취소 등 확장 RPC |
| `--shared-graphql` | 권한이 있는 클라이언트용 공유 GraphQL API |

앞의 세 옵션은 SQLite에서만 동작합니다. 서버 옵션과 별도로 각 작업에 대한 권한이 필요합니다. 기본 [질문과 답변](tools.md#mayhem)에는 확장 RPC가 필요하지 않습니다.
