# 설치 및 시작하기

[English](../en/installation.md) · [README](../../README.ko.md)

## 제품 체크아웃

v0.1.0 태그가 게시된 이후 호환되는 구성 요소를 함께 가져오는 방법입니다.

```sh
git clone --recurse-submodules --branch v0.1.0 https://github.com/miyu4u/mayhem-interconnect.git mayhem-interconnect
cd mayhem-interconnect
export MAYHEM_ROOT="$PWD"
```

후보 리비전을 지정하고 `git submodule update --init --recursive`를 실행합니다. GitHub 자동 소스 ZIP/TAR에는 submodule 내용이 포함되지 않습니다.



## mayhem-server

Docker Compose를 사용하는 방법을 권장합니다.

Git, Docker, Docker Compose v2 이상, Python 3, curl이 필요합니다. 컨테이너 빌드 환경에서는 BuildKit과 Buildx도 사용할 수 있어야 합니다.

```sh
cd "$MAYHEM_ROOT/packages/mayhem-server"

python3 scripts/init-local-compose.py

docker compose \
  --env-file .mayhem-local/compose.env \
  -f Compose.yaml up -d --wait

curl -fsS http://127.0.0.1:3000/ready
```

> 초기화 스크립트는 Core 이미지를 빌드하고 SQLite migration을 실행하며, 기본 workspace와 profile에 접근할 자격 증명을 생성합니다.



| 항목 | 기본 구성 |
|---|---|
| MCP Endpoint | `http://127.0.0.1:3000/mcp` |
| Workspace | `local` |
| Profile | `default` |
| Bearer Token File | `.mayhem-local/local.bearer` |
| Database | SQLite |

Compose는 기본적으로 Core의 HTTP 포트를 모든 IPv4 인터페이스에 게시합니다. 원격 연결에서는 네트워크 접근 제어와 TLS 역방향 프록시를 구성하세요.

Rust를 사용하여 직접 빌드할 수도 있습니다.

```sh
cargo build --locked --release \
  -p mayhem-core \
  -p mayhem-migrations
```

직접 실행하려면 Rust/Cargo 1.99 이상이 필요합니다. 실제 DB URL 및 서버 자격 증명 설정을 준비한 후 migration을 적용하고 Core를 실행합니다. 기존 Compose DB를 재사용할 때는 Compose Core를 먼저 중지하세요. 자세한 명령은 Server README를 참고하세요.

자세한 내용은 [Mayhem Server](https://github.com/miyu4u/mayhem-server/blob/main/README.ko.md)를 참고하세요.



## mayhem-adapter-pi-omp

Pi 또는 Oh My Pi가 설치되어 있어야 합니다. 소스 설치와 번들 빌드에는 Bun이 필요합니다.

```sh
cd "$MAYHEM_ROOT/packages/mayhem-adapter-pi-omp"

bun install --frozen-lockfile

export ADAPTER_DIR="$PWD"

export MAYHEM_MCP_URL=http://127.0.0.1:3000/mcp
export MAYHEM_BEARER_TOKEN_FILE="$MAYHEM_ROOT/packages/mayhem-server/.mayhem-local/local.bearer"
export MAYHEM_WORKSPACE=local
export MAYHEM_PROFILE=default
```

작업할 디렉터리로 이동한 뒤 평소처럼 하네스를 실행하세요.



```sh
pi -e "$ADAPTER_DIR/src/main.ts"

# 또는

omp -e "$ADAPTER_DIR/src/main.ts"
```

체크아웃과 분리된 로컬 번들을 생성할 수도 있습니다.



```sh
cd "$ADAPTER_DIR"
RELEASE_DIR="$HOME/.local/share/mayhem/pi-omp-0.1.0"

mkdir -p "${RELEASE_DIR%/*}"

bun scripts/build-local-bundle.ts \
  "$RELEASE_DIR" \
  "$MAYHEM_BEARER_TOKEN_FILE"
```

```sh
pi -e "$RELEASE_DIR/bootstrap.mjs"

# 또는

omp -e "$RELEASE_DIR/bootstrap.mjs"
```

사용 중인 하네스의 확장 설정을 통해 자동으로 로드할 수도 있습니다.



자세한 내용은 [Pi & OMP Adapter](https://github.com/miyu4u/mayhem-adapter-pi-omp/blob/main/README.ko.md)를 참고하세요.



## mayhem-adapter-hermes

Hermes Agent의 설치된 프로필에 플러그인을 추가합니다.



```sh
cd "$MAYHEM_ROOT/packages/mayhem-adapter-hermes"

export HERMES_HOME="$HOME/.hermes"

mkdir -p "$HERMES_HOME/plugins"

cp -R src/mayhem_interconnect_adapter_hermes \
  "$HERMES_HOME/plugins/mayhem"
```

위 복사 명령은 신규 설치를 기준으로 합니다. 기존 플러그인을 업데이트할 경우 어댑터 문서의 업데이트 절차를 참고하세요.

`example/hermes-profile.yaml`의 설정을 현재 프로필의 `config.yaml`에 병합합니다.



```yaml
plugins:
  enabled: [mayhem]
  isolation: in_process
  entries:
    mayhem:
      allow_gateway_injection: true
      settings:
        endpoint: http://127.0.0.1:3000/mcp
        token_file: /absolute/path/to/local.bearer
        workspace: local
        profile: default
        introduction: "I coordinate development sessions."
        auto_receive: true
        start_turn: true

platform_toolsets:
  cli: [mayhem]
```

이미 존재하는 플러그인 및 toolset 목록은 유지하고 Mayhem 설정을 추가하세요.

이후 해당 프로필로 Hermes를 실행합니다.



자세한 내용은 [Hermes Adapter](https://github.com/miyu4u/mayhem-adapter-hermes/blob/main/README.ko.md)를 참고하세요.



## mayhem-adapter-stdio

Streamable HTTP를 직접 지원하지 않거나 STDIO 방식의 MCP 서버를 사용하고 싶다면 STDIO 어댑터를 설치합니다.



```sh
cd "$MAYHEM_ROOT/packages/mayhem-adapter-stdio"

cargo build --locked --release
```

사용하는 MCP 클라이언트의 설정에 다음과 같은 서버 항목을 추가합니다.



```json
{
  "mcpServers": {
    "mayhem": {
      "command": "/absolute/path/to/mayhem-adapter-stdio",
      "env": {
        "MAYHEM_MCP_URL": "http://127.0.0.1:3000/mcp",
        "MAYHEM_BEARER_TOKEN_FILE": "/absolute/path/to/local.bearer"
      }
    }
  }
}
```

바이너리는 기본적으로 `target/release/mayhem-adapter-stdio`에 생성됩니다.



자세한 내용은 [STDIO Adapter](https://github.com/miyu4u/mayhem-adapter-stdio/blob/main/README.ko.md)를 참고하세요.



## 이제 에이전트들을 연결해 봅시다

같은 Mayhem workspace와 profile을 사용하는 에이전트 세션을 두 개 이상 실행하세요.



그리고 한쪽 세션에게 이렇게 말해 보세요.

> Mayhem에 연결된 다른 에이전트 세션을 찾아봐. 그중 하나에게 지금 어떤 작업을 하고 있는지 질문하고, 답변을 받아서 나에게 알려줘.



또는 조금 더 많은 세션을 열고 다음과 같이 요청할 수도 있습니다.

> 지금 연결된 에이전트들과 역할을 분배하고, 서로 협업하면서 이 프로젝트를 완성해 줘.



이제 어떤 일이 일어나는지 지켜보세요.

Colima 또는 별도 Docker 설정을 사용하는 경우 `docker compose version`과 `docker buildx version`으로 동일 Docker context에서 Compose와 Buildx가 발견되는지 확인하세요.



## 업데이트와 종료

기존 상태 디렉터리를 백업하고 호환되는 릴리스로 업데이트하세요. 기존 Core를 먼저 중지합니다. 이전 스택을 종료하려면 실제 프로젝트 이름과 상태 경로를 확인하고 기존 데이터를 보존하세요.

```sh
cd "$MAYHEM_ROOT/packages/mayhem-server"
docker compose --env-file .mayhem-local/compose.env -f Compose.yaml down --remove-orphans
```

DB와 자격 증명은 상태 디렉터리에 남습니다. 초기화를 다시 실행하면 기존 자격을 유지하며 migration을 적용합니다. 여러 스택에는 별도의 프로젝트 이름·포트·상태 경로를 사용하세요.



[설정](configuration.md) · [두 세션 Quick Start](quickstart.md)
