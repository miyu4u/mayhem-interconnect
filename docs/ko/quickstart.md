# OMP 두 세션에서 검토 요청하기

[English](../en/quickstart.md) · [설치](installation.md)

OMP 세션 하나에 CSV 처리 규칙을 검토해 달라고 요청한 뒤 원래 세션에 회신을 반영합니다.

Docker Compose v2 이상, Python 3, `curl`, Bun, 모델을 설정한 OMP가 필요합니다. [설치 가이드](installation.md)에 따라 submodule을 초기화한 checkout 또는 완전한 소스 번들의 루트에서 일반 사용자로 실행합니다.



```sh
export MAYHEM_ROOT="$PWD"
cd "$MAYHEM_ROOT/packages/mayhem-server"
python3 scripts/init-local-compose.py
docker compose --env-file .mayhem-local/compose.env -f Compose.yaml up -d --wait
curl -fsS http://127.0.0.1:3000/ready
cd "$MAYHEM_ROOT/packages/mayhem-adapter-pi-omp"
bun install --frozen-lockfile
```

터미널 두 개를 **같은 작업 디렉터리**에서 엽니다. 둘 다 `MAYHEM_ROOT`에 릴리스 루트의 같은 절대 경로를 지정하고 다음을 실행합니다.



```sh
export MAYHEM_MCP_URL=http://127.0.0.1:3000/mcp
export MAYHEM_BEARER_TOKEN_FILE="$MAYHEM_ROOT/packages/mayhem-server/.mayhem-local/local.bearer"
export MAYHEM_WORKSPACE=local MAYHEM_PROFILE=default
ADAPTER="$MAYHEM_ROOT/packages/mayhem-adapter-pi-omp/src/main.ts"
```

새 세션을 열고 기록 저장을 유지합니다. 터미널 B에서는 수신 시 턴을 시작하도록 하고, A에서는 끈 상태로 회신을 확인합니다.



```sh
# 터미널 B
MAYHEM_INTRODUCTION=reviewer MAYHEM_OMP_AUTO_POLL=1 MAYHEM_OMP_START_TURN=1 \
  omp --no-extensions -e "$ADAPTER"

# 터미널 A
MAYHEM_INTRODUCTION=requester MAYHEM_OMP_AUTO_POLL=1 MAYHEM_OMP_START_TURN=0 \
  omp --no-extensions -e "$ADAPTER"
```

A에 다음과 같이 입력합니다.

> Mayhem `list-cwd`에서 `reviewer` 세션을 찾아 CSV를 가져올 때 빈 줄을 건너뛸지 빈 레코드로 남길지 질문해 줘. 원래 요청 ID에 Mayhem으로 답하고 회신에 `csv-review` 표식을 넣으라고 전해 줘. 같은 ID의 `status`에서 실제 회신을 읽고 그 의견을 반영한 최종 규칙을 한 줄로 적어 줘.



B는 사용자 입력 없이 턴을 시작하고 원래 ID로 `reply`를 호출합니다. A에서 보이는 최초 `accepted`는 Core의 접수 상태입니다. A가 같은 ID의 `status`에서 `succeeded`를 확인하고 B의 회신과 표식을 결과에 반영하면 왕복이 끝납니다. 회신 대기 중이거나 A의 턴이 먼저 끝나면 같은 ID를 다시 조회합니다. `ask`를 다시 호출하면 새 요청이 생성됩니다.

B가 보이지 않으면 두 세션을 열어 둔 상태에서 작업 디렉터리, URL, scope, bearer 파일을 확인합니다. B가 보이는데 턴을 시작하지 않으면 모델 설정과 기록 저장을 확인합니다. B에서 `mayhem` → `inbox`로 수동 수신할 수도 있습니다.

두 세션을 종료합니다. Core를 중지하려면 `packages/mayhem-server/`에서 아래 명령을 실행합니다. 데이터베이스와 자격은 `.mayhem-local/`에 남습니다.

```sh
docker compose --env-file .mayhem-local/compose.env -f Compose.yaml down
```
