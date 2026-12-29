# 서버와 어댑터 설치

[English](../en/installation.md)

Mayhem 서버(Core)를 한 번 실행하고, 연결할 도구마다 어댑터를 설치합니다. 이미 서버가 있다면 관리자에게 MCP 주소와 토큰 파일, 워크스페이스와 프로필 이름을 받습니다.

## 소스 받기

macOS 또는 Linux에서 일반 사용자 계정으로 Git을 실행합니다. 저장소와 서브모듈을 함께 받고 같은 터미널에서 설치를 계속합니다.

```sh
git clone --recurse-submodules https://github.com/miyu4u/mayhem-interconnect.git &&
  cd mayhem-interconnect &&
  export MAYHEM_ROOT="$PWD"
```

이미 소스를 받았거나 새 터미널을 열었다면 저장소 루트에서 `export MAYHEM_ROOT="$PWD"`를 실행합니다. `packages/` 아래의 어댑터 디렉터리가 비어 있다면 같은 위치에서 `git submodule update --init --recursive`로 저장소가 지정한 버전을 받습니다. GitHub의 소스 ZIP에는 서브모듈이 들어 있지 않습니다.

<a id="mayhem-server"></a>

## 서버 실행

이미 사용할 서버가 있다면 이 단계를 건너뜁니다. 로컬에서 실행하려면 BuildKit과 Buildx, Compose 2.24.4 이상을 갖춘 Docker와 Python 3, curl이 필요합니다.

기본 `Compose.yaml`은 HTTP 포트를 모든 IPv4 인터페이스에 엽니다. 아래 명령은 포트 설정을 교체해 이 기기에서만 연결할 수 있게 합니다. 3000번 포트를 이미 사용 중이면 [포트 설정](configuration.md#compose)을 먼저 확인합니다.

```sh
cd "$MAYHEM_ROOT/packages/mayhem-server"
python3 scripts/init-local-compose.py
docker compose --env-file .mayhem-local/compose.env -f Compose.yaml -f - up -d --wait <<'YAML'
services:
  core:
    ports: !override
      - "127.0.0.1:${MAYHEM_PORT:-3000}:3000"
YAML
curl -fsS http://127.0.0.1:3000/ready
```

`{"status":"ready"}`가 나오면 Core가 요청을 받을 수 있습니다. 초기화 스크립트는 SQLite 데이터베이스와 `local` 워크스페이스의 `default` 프로필을 준비합니다. 어댑터에는 `.mayhem-local/local.bearer`의 **절대 경로**를 지정합니다. 토큰 내용이나 서버의 `config/credentials.json`을 공유하지 마세요.

다른 기기에서 연결하려면 [원격 연결 설정](configuration.md#원격-연결과-토큰-파일)을 따릅니다. Docker 없이 실행하려면 Rust와 Cargo 1.99 이상으로 아래 두 바이너리를 빌드한 뒤 [서버 실행 절차](https://github.com/miyu4u/mayhem-server/blob/main/README.ko.md)에 따라 인증 정보를 설정하고 마이그레이션을 적용합니다. 같은 DB를 사용하는 Compose 서버는 먼저 중지합니다.

```sh
cd "$MAYHEM_ROOT/packages/mayhem-server"
cargo build --locked --release -p mayhem-core -p mayhem-migrations
```

<a id="mayhem-adapter-pi-omp"></a>

## Pi와 Oh My Pi

Pi와 Oh My Pi(OMP)는 같은 확장을 사용합니다. 두 도구 중 하나와 Bun을 설치한 뒤 [`MAYHEM_ROOT`를 설정한 터미널](#소스-받기)에서 아래 명령을 실행합니다.

```sh
cd "${MAYHEM_ROOT:?}/packages/mayhem-adapter-pi-omp" &&
  test -f package.json &&
  bun install --frozen-lockfile
```

처음 두 세션을 연결한다면 여기서 [OMP 실습](quickstart.md)으로 이동합니다. 평소 작업하던 디렉터리에서 세션 하나를 열려면 같은 셸에서 다음 값을 설정합니다.

```sh
export ADAPTER_DIR="$MAYHEM_ROOT/packages/mayhem-adapter-pi-omp"
export MAYHEM_MCP_URL=http://127.0.0.1:3000/mcp
export MAYHEM_BEARER_TOKEN_FILE="$MAYHEM_ROOT/packages/mayhem-server/.mayhem-local/local.bearer"
export MAYHEM_WORKSPACE=local MAYHEM_PROFILE=default
```

작업 디렉터리로 이동한 뒤 사용 중인 도구에 맞는 명령 하나를 실행합니다. `/mayhem list`로 연결을 확인합니다.

```sh
pi -e "$ADAPTER_DIR/src/main.ts"
```

```sh
omp -e "$ADAPTER_DIR/src/main.ts"
```

### 로컬 번들 사용

체크아웃과 별도로 확장을 보관하려면 새 출력 경로를 지정합니다. 번들에는 토큰 파일 경로만 기록됩니다.

```sh
cd "$ADAPTER_DIR"
RELEASE_DIR="$HOME/.local/share/mayhem/pi-omp-0.1.0"
mkdir -p "${RELEASE_DIR%/*}"
bun scripts/build-local-bundle.ts "$RELEASE_DIR" "$MAYHEM_BEARER_TOKEN_FILE"
```

실행할 때 `-e` 뒤에 `"$RELEASE_DIR/bootstrap.mjs"`를 지정합니다. [확장 자동 로드](https://github.com/miyu4u/mayhem-adapter-pi-omp/blob/main/README.ko.md)도 설정할 수 있습니다.

<a id="mayhem-adapter-hermes"></a>

## Hermes Agent

처음 설치할 때는 [`MAYHEM_ROOT`를 설정한 터미널](#소스-받기)에서 아래 명령을 실행합니다. 기본 프로필이 아니라면 `HERMES_HOME`을 바꿉니다. 이미 `plugins/mayhem`이 있다면 [플러그인 업데이트 절차](https://github.com/miyu4u/mayhem-adapter-hermes/blob/main/README.ko.md)를 따릅니다.

```sh
cd "${MAYHEM_ROOT:?}/packages/mayhem-adapter-hermes" &&
  test -f src/mayhem_interconnect_adapter_hermes/plugin.yaml &&
  export HERMES_HOME="$HOME/.hermes" &&
  mkdir -p "$HERMES_HOME/plugins" &&
  test ! -e "$HERMES_HOME/plugins/mayhem" &&
  cp -R src/mayhem_interconnect_adapter_hermes "$HERMES_HOME/plugins/mayhem"
```

프로필의 `config.yaml`에 아래 항목을 병합합니다. 기존 플러그인과 도구 목록에 `mayhem`을 추가하고 `token_file`은 실제 경로로 바꿉니다.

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
        introduction: reviewer
        auto_receive: true
        start_turn: true
platform_toolsets:
  cli: [mayhem]
```

해당 프로필로 Hermes를 시작합니다. Ink의 빈 대화에서는 `inbox`로 수신함을 확인합니다. 자동으로 턴을 시작하려면 기록이 있는 대화를 다시 열어야 합니다. [Ink와 Discord 설정](configuration.md#hermes)을 참고하세요.

## MCP Streamable HTTP

클라이언트가 Streamable HTTP를 지원하면 `http://127.0.0.1:3000/mcp`와 Bearer 인증을 설정합니다. 클라이언트의 비밀 관리 기능으로 토큰을 전달합니다. `tools/list`에서 `mayhem`과 `mayhem_ops`를 확인한 뒤 [세션을 직접 등록](tools.md#mcp-클라이언트에서-직접-호출하기)합니다.

<a id="mayhem-adapter-stdio"></a>

## MCP STDIO

표준 입출력으로만 연결할 수 있는 클라이언트에는 STDIO 어댑터를 사용합니다. Unix에서 Rust와 Cargo 1.99 이상이 필요합니다. [`MAYHEM_ROOT`를 설정한 터미널](#소스-받기)에서 빌드합니다.

```sh
cd "${MAYHEM_ROOT:?}/packages/mayhem-adapter-stdio" &&
  test -f Cargo.toml &&
  cargo build --locked --release
```

`mcpServers`를 지원하는 클라이언트의 설정 예입니다. `command`에는 빌드한 `target/release/mayhem-adapter-stdio`의 절대 경로를, 토큰 파일에는 이 기기에서 읽을 수 있는 경로를 넣습니다.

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

[STDIO 어댑터](https://github.com/miyu4u/mayhem-adapter-stdio/blob/main/README.ko.md)는 전송 방식만 바꿉니다. HTTP로 직접 연결할 때처럼 클라이언트에서 세션을 등록하고 수신함을 읽습니다.

<a id="shutdown"></a>

## 서버 중지와 업데이트

실행할 때와 같은 프로젝트 이름과 상태 경로를 사용합니다.

```sh
cd "$MAYHEM_ROOT/packages/mayhem-server"
docker compose --env-file .mayhem-local/compose.env -f Compose.yaml down
```

데이터베이스와 인증 정보는 `.mayhem-local/`에 남습니다. 업데이트 전 이 디렉터리를 백업합니다. 새 버전의 소스에서 같은 상태 경로로 초기화 스크립트를 실행하면 기존 인증 정보를 유지한 채 마이그레이션을 적용합니다. 다시 시작할 때도 위의 로컬 포트 설정을 사용합니다.
