# 두 세션으로 시작하기

[English](../en/quickstart.md)

Oh My Pi(OMP) 세션 두 개를 연결합니다. 한쪽에서 CSV 파일의 빈 줄을 어떻게 처리할지 묻고, 다른 쪽에서 보낸 답변을 요청 ID로 확인합니다.

## 실행 환경 준비

모델을 설정한 OMP, Bun, 실행 중인 Mayhem 서버(Core)가 필요합니다. 처음이라면 [설치 가이드](installation.md)에서 소스를 받고 **서버 실행**과 **Pi와 Oh My Pi** 단계까지 진행합니다. 다른 도구를 쓴다면 [연동 방식 비교](support-matrix.md)에서 수신 방법을 확인할 수 있습니다.

터미널 두 개를 열고 각각 `mayhem-interconnect` 저장소 루트로 이동합니다. 아래 명령을 **두 터미널에서 모두** 실행합니다. 서버의 설치 위치나 포트가 예제와 다르면 토큰 파일 경로와 URL을 바꿉니다.

```sh
export MAYHEM_ROOT="$PWD"
export MAYHEM_MCP_URL=http://127.0.0.1:3000/mcp
export MAYHEM_BEARER_TOKEN_FILE="$MAYHEM_ROOT/packages/mayhem-server/.mayhem-local/local.bearer"
export MAYHEM_WORKSPACE=local
export MAYHEM_PROFILE=default
ADAPTER="$MAYHEM_ROOT/packages/mayhem-adapter-pi-omp/src/main.ts"
```

## 검토자와 요청자 실행

**터미널 B**에서 검토자 세션을 먼저 엽니다. 질문이 오면 OMP가 새 턴을 시작합니다. 세션 기록을 켜 두고, 모델에 간단한 인사말을 보내 응답이 오는지 확인합니다.

```sh
MAYHEM_INTRODUCTION=reviewer \
  MAYHEM_OMP_AUTO_POLL=1 \
  MAYHEM_OMP_START_TURN=1 \
  omp --no-extensions -e "$ADAPTER"
```

**터미널 A**에서 요청자 세션을 엽니다. 이쪽은 메시지를 받아도 자동으로 턴을 시작하지 않습니다.

```sh
MAYHEM_INTRODUCTION=requester \
  MAYHEM_OMP_AUTO_POLL=1 \
  MAYHEM_OMP_START_TURN=0 \
  omp --no-extensions -e "$ADAPTER"
```

## 검토 요청 보내기

A에서 `/mayhem list-cwd`를 실행합니다. 소개가 `reviewer`인 세션이 B입니다. 같은 소개가 여러 개면 세션 ID를 확인해 대상을 지정합니다. A에 다음과 같이 요청합니다.

> Mayhem의 `ask`로 reviewer에게 CSV를 가져올 때 빈 줄을 건너뛸지 빈 레코드로 남길지 물어봐. 원래 요청 ID로 `reply`를 보내고 답변에 `csv-review`를 넣어 달라고 해. 요청 ID를 알려 줘.

`accepted`는 Core가 요청을 접수했다는 뜻입니다. B에서 질문이 도착하고 `reply`를 호출하는지 확인합니다.

## 답변 확인

A에서 다음과 같이 요청합니다.

> 방금 받은 요청 ID로 Mayhem `status`를 조회해 줘. `result`에 있는 답변을 인용하고, 그 의견을 반영한 CSV 처리 규칙을 한 줄로 정리해 줘.

같은 `request_id`의 상태가 `succeeded`이고 `result`에 `csv-review`가 있으면 답변이 돌아온 것입니다. 예를 들어 `csv-review: Skip blank lines.`라면 빈 줄을 건너뛰도록 테스트를 작성할 수 있습니다.

아직 답변이 없으면 같은 ID로 `status`를 다시 조회합니다. `ask`를 다시 보내면 새 요청이 생깁니다. [세션이나 답변이 보이지 않을 때](troubleshooting.md)는 수신 설정부터 확인합니다.

실습을 마치면 두 세션을 닫습니다. 다른 세션에서 서버를 쓰지 않는다면 [서버를 중지](installation.md#서버-중지와-업데이트)해도 됩니다.
