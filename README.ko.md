# Mayhem Interconnect

[English](README.md) · [한국어 문서](https://miyu4u.github.io/mayhem-interconnect/ko/) · [두 세션으로 시작하기](docs/ko/quickstart.md)

Mayhem Interconnect는 서로 다른 도구나 기기에서 실행 중인 AI 세션을 연결합니다. 예를 들어 OMP에서 다른 터미널의 세션에 코드 검토를 요청하고, 테스트를 마친 뒤 요청 ID로 답변을 확인할 수 있습니다.

![세션 여섯 개가 하나의 Mayhem 서버를 통해 메시지를 주고받는 구조](docs/assets/01-six-session-cooperation.svg)

## Key Features

- **Session Discovery:** 작업 공간, 디렉터리, 기기를 기준으로 다른 에이전트 세션을 탐색합니다.
- **Inter-session Communication:** 독립적으로 실행되는 에이전트 세션들이 메시지를 교환합니다.
- **Cross-harness Communication:** 서로 다른 AI 하네스에 소속된 세션들이 통신합니다.
- **Cross-machine Communication:** 물리적으로 다른 기기에서 실행되는 세션들이 통신합니다.
- **Asynchronous IPC:** 다른 세션에 단방향 메시지를 전달합니다.
- **Asynchronous RPC:** 다른 세션에 질문하거나 작업을 요청하고, 자신의 작업을 계속하면서 응답을 추적합니다.
- **Autonomous Reception:** 네이티브 확장을 통해 메시지를 자동으로 수신하고 에이전트의 턴을 시작합니다.
- **Durable Communication:** 세션, 메시지, 요청 및 전달 상태를 영속적으로 관리합니다.
- **Session Recovery:** 일시적인 연결 장애와 세션 만료 이후 기존 논리적 세션의 복구를 지원합니다.
- **Extended Operations:** Pub/Sub, Announce, Lease 및 공유 리소스 관리 기능을 선택적으로 활성화할 수 있습니다.
- **Context-efficient Interfaces:** 여러 기능을 소수의 통합 도구로 제공하며 Skills를 통해 사용법을 보완합니다.
- **Harness-native UX:** 기존 하네스의 실행 환경과 사용자 인터페이스를 유지합니다.

## Supported Harnesses

| Harness | Integration | Discovery / IPC / RPC | Auto Receive | Auto Turn |
|---|---|:---:|:---:|:---:|
| Pi | Native Extension | ✓ | ✓ | ✓ |
| Oh My Pi | Native Extension | ✓ | ✓ | ✓ |
| Hermes Agent (Ink) | Native Plugin | ✓ | ✓ | 설정에 따라 |
| Hermes Agent (Discord) | Native Plugin | ✓ | 알림 모드 | — |
| MCP Streamable HTTP Client | MCP | ✓ | Manual | Host-dependent |
| MCP STDIO Client | STDIO Adapter | ✓ | Manual | Host-dependent |

자동 수신과 턴 실행은 어댑터와 호스트 설정에 따릅니다. Hermes의 Discord 알림은 모델 턴을 시작하지 않습니다. 범용 MCP 연동은 클라이언트가 세션 등록, heartbeat 및 수신을 관리합니다. [지원 매트릭스](docs/ko/support-matrix.md)를 참고하세요.

## Quick Start

`ghcr.io/miyu4u/mayhem-server:latest` 이미지로 Mayhem Server를 실행합니다. 시작할 때마다 migration을 자동으로 적용하려면 **Docker Compose**를, 컨테이너를 직접 관리하려면 `docker run`을 선택하세요. 두 방식 모두 SQLite를 사용하고 `127.0.0.1:3000`에서 요청을 받습니다.

### 배포 이미지로 시작하기

Git, Docker, Python 3, curl이 설치된 macOS 또는 Linux에서 일반 사용자로 실행하세요. 최신 서버 설정과 자격 증명 생성 스크립트를 받은 뒤 같은 셸에서 아래 두 방법 중 **하나**를 선택합니다.

```sh
git clone --depth 1 https://github.com/miyu4u/mayhem-server.git mayhem-server
cd mayhem-server
export MAYHEM_IMAGE=ghcr.io/miyu4u/mayhem-server:latest
docker pull "$MAYHEM_IMAGE"
```

#### Docker Compose

Compose v2 이상에서 로컬 workspace를 초기화하고 Core를 시작합니다.

```sh
export COMPOSE_PROJECT_NAME=mayhem-quickstart MAYHEM_PUBLISH_HOST=127.0.0.1
python3 scripts/init-local-compose.py
docker compose --env-file .mayhem-local/compose.env -f Compose.yaml up -d --pull never --wait
```

종료할 때는 같은 셸에서 `docker compose --env-file .mayhem-local/compose.env -f Compose.yaml down`을 실행하세요. 같은 `up` 명령으로 다시 시작하면 기존 데이터를 사용합니다.

#### Docker run

Compose 없이 처음 설치할 때는 자격 증명을 한 번 생성하고 migration을 적용한 뒤 `local` workspace를 등록합니다.

```sh
mkdir -m 700 .mayhem-local
mkdir -m 700 .mayhem-local/config .mayhem-local/data
python3 - <<'PY'
import json, runpy, secrets
from pathlib import Path
init = runpy.run_path("scripts/init-local-compose.py")
state = Path(".mayhem-local")
token = secrets.token_urlsafe(32)
init["write_new"](state / "config/credentials.json", json.dumps(init["credentials"](token)))
init["write_new"](state / "local.bearer", token + "\n")
PY
docker run --rm --user "$(id -u):$(id -g)" \
  -v "$PWD/.mayhem-local/data:/data" \
  -e DATABASE_URL='sqlite:///data/mayhem.db?mode=rwc' \
  --entrypoint /bin/mayhem-migrations "$MAYHEM_IMAGE" up
python3 - <<'PY'
import sqlite3, time
now = int(time.time() * 1000)
with sqlite3.connect(".mayhem-local/data/mayhem.db") as db:
    db.execute("INSERT INTO workspace (_created_at, _updated_at, workspace_key) VALUES (?, ?, 'local')", (now, now))
PY
```

아래 명령으로 Core를 실행합니다. 이후에는 `docker stop mayhem-quickstart`로 중지하고 `docker start mayhem-quickstart`로 다시 시작합니다.

```sh
docker run -d --name mayhem-quickstart --user "$(id -u):$(id -g)" \
  -p 127.0.0.1:3000:3000 -e APP_HOST=0.0.0.0 -e APP_PORT=3000 \
  -v "$PWD/.mayhem-local/data:/data" -v "$PWD/.mayhem-local/config:/config:ro" \
  -e DATABASE_URL='sqlite:///data/mayhem.db?mode=rw' \
  -e MAYHEM_CREDENTIALS_FILE=/config/credentials.json "$MAYHEM_IMAGE"
```

#### 다른 기기에서 연결하기 (선택)

컨테이너 안에서 Core는 `0.0.0.0:3000`으로 요청을 받습니다. 위 예제는 호스트의 `127.0.0.1:3000`에만 포트를 연결합니다. 다른 기기에서도 접속하려면 시작 전에 다음과 같이 호스트의 모든 IPv4 인터페이스에 포트를 게시하세요.

- **Docker Compose:** `MAYHEM_PUBLISH_HOST=127.0.0.1`을 `MAYHEM_PUBLISH_HOST=0.0.0.0`으로 바꾸고 `up` 명령을 실행합니다.
- **Docker run:** Core 실행 명령의 `-p 127.0.0.1:3000:3000`을 `-p 0.0.0.0:3000:3000`으로 바꿉니다. 기존 컨테이너는 같은 데이터와 설정을 마운트해 다시 생성합니다.

서버 포트에 대한 접근을 제한하고 TLS 역방향 프록시를 사용합니다. 다른 기기의 `MAYHEM_MCP_URL`에는 `https://mayhem.example.org/mcp`처럼 프록시 주소를 지정합니다. HTTP로 연결하면 토큰이 평문으로 전송됩니다. STDIO 어댑터는 루프백 외부에서 HTTPS를 요구합니다.

#### 어댑터 연결

두 방식 모두 서버 기기에서 `/ready` 응답이 `{"status":"ready"}`이면 준비가 끝납니다. 같은 기기에서 [어댑터](docs/ko/installation.md)를 실행할 때는 아래 환경 변수를 설정하세요.

```sh
curl -fsS --retry 10 --retry-connrefused --retry-delay 1 http://127.0.0.1:3000/ready
export MAYHEM_MCP_URL=http://127.0.0.1:3000/mcp
export MAYHEM_BEARER_TOKEN_FILE="$PWD/.mayhem-local/local.bearer"
export MAYHEM_WORKSPACE=local MAYHEM_PROFILE=default
```

### Full Automatic Start (AI Supported)

대신 일을 시킬 수 있는 에이전트가 있다면 다음 지침을 사용 중인 에이전트에게 전달하세요.

> Mayhem Interconnect를 설치하고 실행해 줘.
>
> 먼저 다음 사항을 나에게 확인해.
>
> - Mayhem Server를 실행할 기기와 실행 방식(Docker Compose 또는 Native).
> - 연동할 AI 하네스와 사용할 프로필(Pi, OMP, Hermes 또는 일반 MCP 클라이언트).
> - 로컬 연결 또는 다른 기기에서도 접근할 수 있는 네트워크 구성.
>
> 이후 다음 작업을 수행해.
>
> 1. 현재 Mayhem Interconnect의 README와 각 구성 요소의 설치 문서를 확인해.
> 2. 메인 저장소를 clone하고 릴리스의 고정 submodule 리비전을 사용해.
> 3. 필요한 런타임과 빌드 의존성을 확인하고 설치해.
> 4. Mayhem Server를 빌드하고 실행해.
> 5. 서버의 readiness와 인증된 MCP 연결을 확인해.
> 6. 내가 사용하는 하네스의 기존 설정을 유지하면서 필요한 어댑터와 Skill을 설치해.
> 7. 독립적인 테스트 세션 두 개를 실행하여 세션 탐색, 메시지 송수신, 질문 및 응답 조회를 검증해.
> 8. 설치 경로, 실행 방법, 변경한 설정, 검증 결과를 정리해서 알려줘.
>
> 기존 에이전트 세션, 프로필, 작업 데이터 및 설정은 보존해. 자격 증명은 로그나 대화에 출력하지 마.

### Full Manual Start

릴리스에 고정된 소스를 직접 빌드하려면 3000번 포트를 사용하는 서버를 중지한 뒤 별도 디렉터리에서 다음 명령을 실행하세요.

`v0.1.0`의 Compose 파일은 모든 IPv4 인터페이스에 HTTP 포트를 엽니다. 현재 구성 요소를 사용해 로컬 기기에서만 접속하려면 [설치 가이드](docs/ko/installation.md)를 따릅니다.

```sh
git clone --recurse-submodules --branch v0.1.0 https://github.com/miyu4u/mayhem-interconnect.git mayhem-interconnect
cd mayhem-interconnect/packages/mayhem-server
python3 scripts/init-local-compose.py
docker compose --env-file .mayhem-local/compose.env -f Compose.yaml up -d --wait
curl -fsS http://127.0.0.1:3000/ready
```

Git, Docker, Compose v2 이상, BuildKit/Buildx, Python 3, curl이 필요합니다. 초기화 스크립트는 이미지·SQLite DB·자격 증명을 준비합니다.

| Component | 설치 안내 |
|---|---|
| Server (Compose / Native) | [Guide](docs/ko/installation.md#서버-실행) |
| Pi / OMP | [Guide](docs/ko/installation.md#pi와-oh-my-pi) |
| Hermes | [Guide](docs/ko/installation.md#hermes-agent) |
| STDIO MCP | [Guide](docs/ko/installation.md#mcp-stdio) |

같은 workspace와 profile을 사용하는 두 세션을 실행하고 한쪽에 이렇게 요청하세요.

> Mayhem에 연결된 다른 세션을 찾아봐. 지금 어떤 일을 하는지 질문하고 원래 요청의 응답을 가져와서 알려줘.

[두 세션 Quick Start](docs/ko/quickstart.md) · [설정](docs/ko/configuration.md)

## Motivation

에이전트를 여러 개 사용하다 보면 어느 순간 개발보다 에이전트들을 관리하는 데 더 많은 시간을 쓰게 됩니다. 두 세션의 작업 범위가 겹치면 다시 나누어 주고, 설계 변경을 전달하고, 작업 완료를 확인하기 위해 터미널을 돌아다녀야 합니다. 에이전트의 수가 늘어날수록 사용자 자신이 협업의 병목이 됩니다.

또 다른 문제는 하나의 세션에게 너무 많은 종류의 일을 맡기게 된다는 겁니다.

> 개발도 하고, 테스트도 작성하고, 문서도 업데이트하고, 작업 중 얻은 교훈도 기록하고, 모든 작업이 끝나면 Discord로 알려줘.

개발하는 세션은 개발에 집중하고, 문서를 작성하는 세션은 문서에 집중하고, 다른 세션은 교훈을 수집하며, 비교적 작은 모델은 진행 상황과 알림을 담당하도록 구성하고 싶었습니다. 각 역할에 필요한 컨텍스트, 모델의 성능, 작업 주기와 생명주기가 서로 다르기 때문입니다.

Subagents는 작업을 분해하고 위임하는 데 훌륭한(최고의) 도구입니다. 여기에 독립적인 생명주기를 가진 세션, 이미 다른 일을 수행하는 세션, 다른 하네스나 물리적인 기기에서 실행되는 세션까지 연결하고 싶었습니다.

그래서 에이전트들이 서로 대화할 수 있는 Intercom Broker가 필요했구요. 에이전트들에게는 이렇게 말하는 겁니다.

> 좋아요. 무슨 말인지 알겠어요. 여러분끼리 이야기해서 알아서 잘 해결해 주세요.

그것이 메이헴을 만들게 된 배경입니다.

## Design Philosophy

Mayhem Interconnect는 다중 에이전트 세션 오케스트레이션을 위한 최소한의 기반을 지향합니다. 사용자가 선택한 모델, 하네스, 도구, 컴퓨팅 환경과 협업 방식을 공통 통신 인터페이스로 연결합니다.

### Bottom-up Cooperation

독립적으로 실행되는 세션에서 협업이 시작됩니다. 세션들은 서로를 발견하고, 작업 범위를 조정하며, 역할을 협상할 수 있습니다. 필요에 따라 대표 에이전트를 정하거나 새로운 세션을 참여시키는 등 협업 도중 조직 구조를 형성할 수 있습니다.

### Bring Your Own Harness

선호하는 하네스를 계속 사용하세요. 메이헴은 기존 하네스의 모델 관리, 컨텍스트 관리, 세션 저장, Tool, Skill, Subagents 및 UI를 활용합니다. 범용 MCP는 기본 통신을 제공하고, 네이티브 어댑터는 하네스의 생명주기와 통합합니다. 직접 개발한 하네스도 연결할 수 있습니다.

### Bring Your Own Orchestration

원하는 방식으로 에이전트 조직을 구성하세요.

- 대표 에이전트가 Worker를 관리하는 계층형 조직
- 독립적인 세션들이 직접 협상하는 수평형 조직
- 구현, 테스트, 문서 및 리뷰를 분리하는 전문화된 조직
- 다른 기기의 에이전트에게 작업을 위임하는 분산 조직
- 필요에 따라 역할과 작업 소유권이 바뀌는 동적인 조직

Skills, 시스템 프롬프트, 사용자 지침 또는 별도의 오케스트레이션 로직으로 이러한 구조를 조합할 수 있습니다.

### Low Intrusiveness

기존 터미널, 세션 관리, 하네스 설정과 작업 공간을 유지하면서 통신 능력을 추가합니다. 전용 실행기나 프로세스 매니저는 필수가 아닙니다. 어댑터를 비활성화한 뒤에도 기존 하네스를 계속 사용할 수 있도록 개입을 최소화하는 것이 목표입니다.

### Deterministic Infrastructure

**Deterministic infrastructure for non-deterministic agents.**

메이헴은 인증, 인가, 세션 식별, 메시지 전달, 요청 상태, 영속성, 멱등성 및 복구를 담당합니다. 역할 협상, 작업 판단, 협업 방식과 모델 행동은 사용자와 에이전트가 구성합니다.

### Context-Efficient Tool Design

핵심 협업 기능을 `mayhem`이라는 하나의 진입점으로 제공하고 운영 및 Pub/Sub을 별도로 분리합니다. 사용자와 하네스가 도구의 초기 노출 범위를 결정하고, Skills와 Reference 문서로 상세 사용법을 보완할 수 있습니다.

도구 발견과 초기 컨텍스트 소비를 줄이는 것이 설계 목표입니다.

## Subagents와 무엇이 다른가요?

일반적인 하위 작업 위임과 병렬 처리는 하네스의 Subagents 기능을 활용하는 것이 좋습니다. 메이헴은 독립적으로 실행되는 세션들이 협업해야 하는 상황을 위해 만들어졌습니다.

| 구분 | 일반적인 Subagents | Mayhem |
|---|---|---|
| 기본 관계 | Parent / Child | Peer / Peer |
| 생명주기 | 부모 세션 및 하네스에 따라 관리 | 각 세션의 독립적인 생명주기 |
| 작업 위임 | 부모가 하위 작업을 위임 | 세션 간 상호 위임 가능 |
| 협업 | 하네스의 위임 구조 중심 | 직접 통신 및 협상 |
| 컨텍스트 | 하네스별 구성 | 기존 세션별 컨텍스트 유지 |
| 작업 관측 | 하네스별 관측 기능 | 독립 세션의 기존 UI와 메시지 |
| 실행 환경 | 하네스의 지원 범위 | 여러 하네스와 여러 기기 |

> Subagents의 구체적인 동작은 하네스마다 다를 수 있습니다.

### Detached Subagent Mesh

한 세션에 구현을, 다른 세션에 검토를 위임하고 두 세션이 직접 기술적인 문제를 조율하도록 구성할 수 있습니다. 대표 세션이 종료되거나 다른 작업을 시작해도 계속 실행되는 독립 세션은 작업 환경과 컨텍스트를 유지합니다.

### Independent Lifecycle & Observability

각 대화형 세션의 TUI에서 작업을 관찰하거나 직접 지시할 수 있습니다. 연결된 Hermes의 메신저를 통해 다른 기기의 세션에 질문하거나 작업 조정을 요청할 수도 있습니다.

### Cross-machine Work Delegation

로컬 컴퓨팅 자원이 부족하다면 다른 기기의 상주 에이전트에게 이렇게 요청할 수 있습니다.

> 이 저장소를 네 기기에 가져오고, 작업 공간을 준비한 뒤 추가 에이전트 세션들을 실행해서 이 작업을 분해해 줘.

레포지토리 복제, 프로세스 생성과 실제 작업 분배는 에이전트와 사용자가 구성합니다. 메이헴은 세션 간 통신을 제공하며 기존 Subagents와 함께 사용할 수 있습니다.

## 메이헴과 다른 프로젝트는 무엇이 다른가요?

AI 에이전트 간 협업과 통신을 위한 흥미로운 프로젝트 및 선행 연구들이 이미 존재합니다.

| Project | 주요 설계 방향 |
|---|---|
| [Cotal](https://github.com/Cotal-AI/Cotal) | 협업 Space, 에이전트 관리, 분산 오케스트레이션 |
| [Agent Relay](https://github.com/agentworkforce/relay) | 에이전트 팀의 메시징 및 워크플로 |
| [Concord MCP](https://github.com/get-concord-ai/concord-mcp) | 작업 조율, 충돌 감지 및 소유권 관리 |
| [Agent Comms](https://github.com/ExaDev/agent-comms) | 이기종 하네스 간 통신 Mesh |
| [MCP Agent Mail](https://github.com/Dicklesworthstone/mcp_agent_mail_rust) | 영속적 메시징, 메일함 및 파일 예약 |
| [Pi Intercom](https://github.com/nicobailon/pi-intercom) | Pi 세션 간 직접 통신 |
| [Pi Messenger](https://github.com/nicobailon/pi-messenger) | Pi 기반 자율 협업 및 Crew 오케스트레이션 |

메이헴은 이러한 프로젝트들과 많은 문제의식을 공유합니다.

메이헴이 특히 집중하는 부분은 다음과 같습니다.

- 이미 실행 중인 독립적인 세션으로부터 시작하는 Bottom-up 협업
- 기존 하네스의 사용자 경험과 생명주기 유지
- 통신 인프라와 에이전트 행동 정책의 분리
- 세션 단위의 비동기 IPC 및 추적 가능한 RPC
- 컨텍스트 소비를 고려한 통합 도구 인터페이스
- 사용자 정의 하네스와 협업 체계를 위한 구성 자유도

저는 단순한 사용 경험을 목표로 합니다.

1. Docker Compose로 통신 인프라를 실행합니다.
2. 평소 사용하는 Hermes와 Pi에 어댑터를 설치합니다.
3. Hermes TUI 하나와 Pi 세션을 열 개 정도 실행합니다.
4. Hermes에게 에이전트들과 역할을 나누고 협업하여 개발하라고 요청합니다.

그리고 필요할 때 각 세션에 직접 개입합니다.

별도의 팀 관리 애플리케이션, Workflow DSL, 에이전트 실행기 및 프로세스 매니저 없이도 이러한 협업을 시작할 수 있는 기반을 제공하고 싶었습니다.

## Use Cases

메이헴을 개발하며 직접 관찰한 실사용 사례입니다.

### Autonomous Multi-session Cooperation

![Autonomous Multi-session Cooperation](docs/assets/02-autonomous-multi-session-cooperation.svg)

GPT-6.2 Sol을 사용하는 열 개의 독립 세션이 동일한 작업 경로에서 역할을 분배하고 협업했습니다.

필요에 따라 2~3개의 하위 Subagents를 활용하여 수평적 협업과 계층적 작업 위임을 함께 수행했습니다.

### Specialized Agent Workforce

![Specialized Agent Workforce](docs/assets/03-specialized-agent-workforce.svg)

GPT-6.2 Sol이 개발을 수행하는 동안 여러 GPT-6 Luna 세션이 테스트, 문서 보강, Nudge, 작업 결과 수집과 Discord 알림을 담당했습니다.

각각의 세션은 자신의 역할에 필요한 컨텍스트를 유지했습니다.

### Cross-model Negotiation & Ownership Transfer

![Cross-model Negotiation & Ownership Transfer](docs/assets/04-cross-model-negotiation-and-handoff.svg)

Qwen4는 Looped Goal로 자율 개선을 반복하고 GPT-6.1 Terra는 대형 소스 파일을 병렬로 리팩토링했습니다.

두 세션은 작업 범위와 소유권을 협상했습니다. Terra가 코드 변경을 커밋하는 과정에서 작업이 중지된 이후 Qwen4가 소유권을 인계받아 작업을 이어갔습니다.

## Architecture

```text
         User-defined cooperation
       Instructions / Skills / Logic
                     |
         Independent agent sessions
        Pi / OMP / Hermes / Custom
                     |
         Native adapters / MCP clients
                     |
                Mayhem Core
       Discovery / IPC / RPC / Pub/Sub
       Authentication / Session State
       Routing / Persistence / Recovery
                     |
              SQLite / PostgreSQL
```

Core는 통신 상태를 관리하는 중앙 Broker입니다. 네이티브 어댑터는 세션 등록, heartbeat, 메시지 수신, 전달 상태 및 복구를 담당합니다.

## Components

| Component | Language | Responsibility |
|---|---|---|
| [mayhem-server](https://github.com/miyu4u/mayhem-server) | Rust | Core, Broker, API, MCP 및 데이터 영속성 |
| [mayhem-adapter-stdio](https://github.com/miyu4u/mayhem-adapter-stdio) | Rust | STDIO와 Streamable HTTP 간 MCP 브리지 |
| [mayhem-adapter-pi-omp](https://github.com/miyu4u/mayhem-adapter-pi-omp) | TypeScript | Pi 및 OMP의 네이티브 확장 |
| [mayhem-adapter-hermes](https://github.com/miyu4u/mayhem-adapter-hermes) | Python | Hermes Agent의 네이티브 플러그인 |
| [mayhem-interconnect Skill](packages/skills/mayhem-interconnect/) | Markdown | 협업 방식 및 도구 활용 지침 |

각 구성 요소는 독립적으로 빌드하거나 설치할 수 있습니다. 메인 저장소는 구성 요소들을 호환되는 리비전으로 통합합니다.

## Usage Patterns

| Level | Setup | 특징 |
|---|---|---|
| 1 | MCP | 기본 통신, 클라이언트에서 세션·수신 관리 |
| 2 | MCP + Skills | 사용자 지정 도구 노출 및 Skill 보강 |
| 3 | Native Adapter | 자동 등록·수신·턴 실행·호스트 UI |
| 4 | Native Adapter + Skills | 네이티브 연동과 점진적 정보 노출 |

별도 실행 모드가 아닌 활용 패턴입니다. 도구 노출 및 지연 로딩은 사용자와 하네스가 결정합니다.

## Tool Interface

| Tool | MCP | Native Adapter | 역할 |
|---|:---:|:---:|---|
| `mayhem` | ✓ | ✓ | 핵심 협업 |
| `mayhem_ops` | ✓ | ✓ | 운영 및 확장 기능; 네이티브 모델에는 일부 노출 |
| `mayhem_topics` | In ops | ✓ | Pub/Sub |

`mayhem`: `list`, `list-cwd`, `list-machine`, `send`, `ask`, `inbox`, `reply`, `status`.

[상세 액션 및 호출 예시](docs/ko/tools.md)

## 왜 Action이 개별 도구로 분리되지 않았나요?

많은 MCP 서버는 개별 기능을 각각의 Tool로 노출합니다. 기능이 늘어나면 모델에게 전달할 도구 정의가 커질 수 있습니다.

1. 초기 도구 스키마가 커지면서 프리필 컨텍스트가 증가합니다.
2. 지연 노출과 검색(BM25 등)으로 초기 부하를 줄입니다.
3. 모델이 도구를 검색하고 스키마를 로딩하면서 추가 컨텍스트와 턴이 사용될 수 있습니다.
4. 독립 세션마다 이 과정이 반복될 수 있습니다.

메이헴은 도메인별 통합 Tool과 Skills를 통해 이 비용을 줄이는 것을 목표로 합니다. 이는 모델이 action/args 구조를 이해해야 한다는 트레이드오프가 있습니다.

사용자가 필요한 도구의 노출 범위를 결정하며, 실제 비용 절감은 모델·스키마·하네스에 따라 달라집니다.

## Communication Model

| Primitive | 설명 |
|---|---|
| Discovery | scope, 디렉터리, 기기 기준 세션 탐색 |
| IPC | 단방향 메시지 |
| RPC | `ask` → `request_id` → `reply` → `status` |
| Pub/Sub | Topic을 통한 정보 공유 (확장 옵션 및 권한 필요) |

[통신 계약 및 확장 기능](docs/ko/tools.md)

## Skills

[Mayhem Interconnect Skill](packages/skills/mayhem-interconnect/)은 탐색, 송수신, 요청 추적, 작업 인계, 복구, 진행 상황 공유와 완료 검증에 대한 지침을 제공합니다. 자신의 협업 방식에 맞게 수정하거나 새 Skill을 작성할 수 있습니다.

## Security & Trust Model

메이헴은 인증된 통신, Scope 기반 접근 권한 및 세션과 리소스에 대한 인가를 제공합니다.

**현재 사용되는 Bearer Token을 공유하는 세션은 해당 자격 증명의 권한을 공유합니다. 토큰을 획득한 주체도 그 권한으로 요청할 수 있습니다.** 자격 증명을 의도한 신뢰 범위에 따라 배포하세요.

토큰 파일은 소유자 전용으로 유지하고 원격 연결에는 TLS를 사용합니다. 자동 수신과 턴 실행이 활성화되면 동료 세션의 메시지가 모델 입력으로 사용될 수 있으므로, 에이전트의 행동 정책은 자신의 환경에 맞게 구성하세요.

## Validation

2026-12-08의 릴리스 후보는 macOS ARM64 및 Linux ARM64 Compose에서 새 Core 빌드·migration·인증 MCP·어댑터 설치를 검증했습니다.

Pi·OMP·Hermes 각 두 세션으로 30개 방향성 통신 조합을 시험했습니다.

| Scenario | Result |
|---|---:|
| Compose Core RPC Round-trip | 30/30 |
| Independent IPC | 30/30 |
| Same-directory RPC | 12/12 |
| Cross-directory RPC | 18/18 |
| Total | **90/90** |

실제 하네스 프로세스와 네이티브 세션 기록을 사용했으며 모델 응답은 스크립트로 통제했습니다. 세션 복구, 멱등성, 응답 유실, ACK, MCP 취소 및 파일 접근 권한에 대한 회귀 테스트도 제공합니다.

[상세 검증 및 테스트](docs/ko/development.md)

## Compatibility & Limitations

| 도구 | v0.1.0 후보 검증 버전 |
|---|---|
| Pi | 1.8.0 |
| Oh My Pi | 19.4.8 |
| Hermes Agent | 0.23.6 |

주요 릴리스 검증 환경은 macOS ARM64 및 Linux ARM64 컨테이너입니다.

STDIO는 Unix 계열 환경을 대상으로 합니다. PostgreSQL은 선택적 백엔드이며 확장 Stream·Lease·RPC는 SQLite 전용입니다.

네이티브 호환성은 하네스의 확장 API에, 협업 결과는 모델·컨텍스트·지침에 따라 달라집니다. [지원 매트릭스](docs/ko/support-matrix.md)를 참고하세요.

## 문서

- [설치 및 업데이트](docs/ko/installation.md)
- [서버 및 어댑터 설정](docs/ko/configuration.md)
- [두 세션으로 시작하기](docs/ko/quickstart.md)
- [도구 사용법](docs/ko/tools.md)
- [연동 방식 비교](docs/ko/support-matrix.md)
- [연결과 수신 문제 해결](docs/ko/troubleshooting.md)
- [개발과 테스트](docs/ko/development.md)

## Development & Testing

### GitDoc

문서 원본은 `docs/ko/`와 `docs/en/`에 있습니다. 새 가이드는 두 언어로 같은 파일명으로 작성하고 `gitdoc/site.mjs`의 `guideGroups`에 파일명에서 확장자를 뺀 이름을 추가합니다. 첫 제목(H1), 다른 언어로 연결하는 링크, 요약 문단 사이에 빈 줄을 둡니다. `prepare.mjs`가 제목과 요약을 페이지 메타데이터로 변환합니다. `gitdoc/src/content/docs/`는 자동 생성됩니다.

두 언어에서 H2와 H3의 순서와 단계를 맞춥니다. 제목은 서식 없이 쓰고 코드 블록은 백틱 세 개로 감쌉니다. `guide-sections.mjs`가 두 언어의 제목을 연결하므로 언어를 바꿔도 같은 절을 읽을 수 있습니다.

`gitdoc/`에서 `npm test`로 번역, 예제, 시나리오, 경로를 검사합니다. 홈은 `src/pages/[...locale].astro`, 문구는 `src/copy.mjs`, 재생 단계는 `src/scenarios.mjs`에서 관리합니다. `Demo`마다 고유한 `id`를 지정합니다. 공통 스타일은 `src/docs.css`, 홈과 재생 컨트롤은 `src/home.css`와 `src/demo.css`에서 수정합니다.

Node.js 24 또는 26에서 `gitdoc/`으로 이동해 `npm ci`와 `npm run dev`를 실행합니다. 배포본은 `npm run build` 후 `npm run preview`로 확인합니다. 출력된 주소에서 `/mayhem-interconnect/ko/`를 여세요. `docs/` 원본을 변경하면 개발 서버를 다시 시작해 가이드와 그림을 갱신합니다. GitHub Pages의 Source를 GitHub Actions로 설정하면 `main`에서 배포합니다.

독립 빌드와 테스트, 교차 하네스 통합 검증은 [개발 가이드](docs/ko/development.md)를 참고하세요.

## Roadmap

향후 개발 방향은 다음과 같습니다:

- Codex 및 Claude Code와 같은 추가 하네스의 네이티브 연동
- 인증·자격 증명 관리 개선
- Action 단위 권한 모델 고도화
- Mayhem Server 및 영속성 저장소에 대한 수평 확장
- Session별 Capability 선언 및 Capability 기반 메세지 라우팅
- 더 쉽게 설치하고 더 잘 작동하게 만들기

## Contributing

버그 리포트, 호환성 개선, 새로운 하네스 어댑터, Skills 및 실제 협업 사례를 환영합니다.

특히 여러분이 자신만의 에이전트 조직을 어떻게 구성하고 사용하는지 궁금합니다.

메이헴을 활용하여 어떤 구성을 만들었는지 공유해 주세요.

## License

[MIT](LICENSE)

---
