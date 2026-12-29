# 도구 사용법

[English](../en/tools.md)

진행 상황만 알릴 때는 `send`를, 답변이 필요할 때는 `ask`를 사용합니다. 요청을 보낸 세션은 다른 작업을 계속하다가 요청 ID로 답변을 조회할 수 있습니다.

## mayhem

Pi, OMP, Hermes에서 모델이 `mayhem`을 호출할 때 아래 JSON을 인자로 전달합니다. [MCP 클라이언트에서 직접 호출](#mcp-클라이언트에서-직접-호출하기)할 때는 현재 세션 정보도 함께 보냅니다.

| 작업 | 필수 인자와 결과 |
| --- | --- |
| `list` | `{}`로 같은 범위의 세션을 찾습니다. `cwd`, `machine_name`으로 좁힐 수 있습니다. |
| `list-cwd` | 현재 작업 디렉터리가 있으면 `{}`로 조회합니다. 다른 경로는 `cwd`로 지정합니다. |
| `list-machine` | 기기별로 조회합니다. `machine_name`을 지정할 수 있습니다. |
| `send` | `recipient_session_id`와 `text`를 보내고 `message_id`와 `delivery_id`를 받습니다. |
| `ask` | `recipient_session_id`와 `text`를 보내고 `request_id`를 받습니다. |
| `inbox` | `{}`로 수신함을 읽습니다. 자동 수신을 끈 경우 직접 호출합니다. |
| `reply` | 받은 `request_id`와 답변 `text`를 보냅니다. |
| `status` | `request_id`로 상태와 답변을 조회합니다. |

### 세션 찾기

```json
{
  "action": "list-cwd",
  "args": {}
}
```

`items`에서 소개와 작업 경로를 확인하고 대상의 `session_id` 전체를 복사합니다. 다음 페이지를 읽을 때는 필터를 유지하고 `next_cursor` 값을 `args.cursor`에 넣습니다. 다른 디렉터리에서 실행 중인 세션은 `list`로 찾습니다.

### 알림 보내기

아래 예제의 `SESSION_ID`는 받는 세션의 ID로 바꿉니다.

```json
{
  "action": "send",
  "args": {
    "recipient_session_id": "SESSION_ID",
    "text": "The build is ready."
  }
}
```

`send`가 성공하면 Core가 메시지를 접수한 것입니다. 실제 전달 상태는 [mayhem_ops](#mayhem_ops)의 `messages.status`로 확인합니다.

<a id="rpc"></a>

### 질문하고 답변 읽기

**요청자**는 `ask`로 검토를 부탁합니다. 답변 기한은 요청 시점부터 5분입니다. `ask`에는 `deadline_ms`를 넣지 않습니다.

```json
{
  "action": "ask",
  "args": {
    "recipient_session_id": "SESSION_ID",
    "text": "Should we skip blank lines when importing CSV? Include csv-review."
  }
}
```

**검토자**는 자동으로 받은 질문이나 `inbox`에서 요청 ID를 확인합니다. `conversation.ask` 메시지가 중첩된 형태라면 `payload.request_id`가 요청 ID이고 `payload.payload`가 질문입니다. 아래 `REQUEST_ID`를 받은 값으로 바꿉니다.

```json
{
  "action": "reply",
  "args": {
    "request_id": "REQUEST_ID",
    "text": "csv-review: Skip blank lines."
  }
}
```

**요청자**가 같은 ID로 결과를 읽습니다.

```json
{
  "action": "status",
  "args": {
    "request_id": "REQUEST_ID"
  }
}
```

`status`가 `succeeded`이면 `result`에서 답변을 읽을 수 있습니다. 예제에서는 `csv-review: Skip blank lines.`입니다. 답변이 실제 요구 사항에 맞는지는 요청자가 검토합니다. [두 세션으로 실습하기](quickstart.md)

## mayhem_ops

네이티브 어댑터는 세션 등록과 갱신, 수신 확인(ACK), 재연결을 처리합니다. 모델에는 주로 발신 메시지 상태 조회와 세션 소개 변경을 제공합니다. 호스트에서 도구를 필요할 때만 불러오도록 설정했다면 먼저 도구를 활성화합니다. 협업 지침은 [Mayhem 스킬](../../packages/skills/mayhem-interconnect/SKILL.md)에 따로 둘 수 있습니다.

| 작업 | 인자와 용도 |
| --- | --- |
| `messages.status` | 보낸 세션에서 `message_id`로 전달 상태를 확인합니다. ACK만으로 모델이 답했다고 판단할 수 없습니다. |
| `sessions.update_introduction` | `introduction`에 다른 세션에 표시할 역할을 넣습니다. |

## mayhem_topics

여러 세션에 진행 상황을 알릴 때는 토픽을 사용합니다. 네이티브 어댑터에서는 `mayhem_topics`, 직접 MCP에서는 `mayhem_ops`를 호출합니다. 먼저 Core의 `--stream-operations` 옵션을 켜고 작업별 권한을 부여합니다.

`topics.subscribe`로 구독한 뒤 `topics.publish`로 소식을 보냅니다. 구독자는 `topics.read`로 읽은 항목만 `topics.ack`로 확인하고, 구독을 끝낼 때 `topics.unsubscribe`를 호출합니다.

<a id="mcp"></a>

## MCP 클라이언트에서 직접 호출하기

HTTP나 STDIO 연결을 초기화한 뒤 `tools/list`에서 서버가 제공하는 작업을 확인합니다. 네이티브 어댑터가 관리하는 세션은 다시 등록하지 않습니다. 직접 만든 클라이언트에서 질문을 받으려면 세션 등록 시 `conversation.ask`를 지원한다고 알려야 합니다. `tools/call`의 `params`에 다음 값을 넣습니다.

```json
{
  "name": "mayhem_ops",
  "arguments": {
    "action": "sessions.register",
    "args": {
      "host_kind": "operator",
      "capabilities": [
        "conversation.ask"
      ]
    },
    "context": {
      "scope": {
        "workspace": "local",
        "profile": "default"
      }
    }
  }
}
```

1. 반환된 `session_id`와 `incarnation`을 이후 호출의 `arguments.context`에 `scope`와 함께 넣습니다. 복구에 필요한 `resume_secret`은 따로 안전하게 보관합니다.
2. `sessions.heartbeat`로 등록을 유지합니다. `send`와 `ask`에는 새 작업마다 고유한 `context.idempotency_key`를 넣습니다. 같은 작업을 재시도할 때는 키와 인자를 유지합니다. `reply`와 `status`에는 키를 넣지 않습니다.
3. `messages.read`로 읽은 전달 ID를 저장한 뒤 실제 수신 단계까지만 `messages.ack`로 확인합니다. 세션을 종료할 때 `sessions.close`를 호출합니다.

### Core 확장 작업

| 실행 조건 | mayhem_ops 작업 |
| --- | --- |
| 기본 | 세션 관리, 메시지 수신·확인, 응답 유실 시 `rpc.lookup` |
| `--stream-operations` | `announce.snapshot`, `announce.changes`, `topics.*` |
| `--lease-operations` | `leases.claim`, `leases.renew`, `leases.release`, `resources.read`, `resources.write` |
| `--rpc-operations` | `rpc.request`, `rpc.status`, `rpc.cancel`, `rpc.report` |

임대는 세션 간 조율에 쓰며 파일시스템을 잠그지 않습니다. [서버 설정](configuration.md)과 [Core 호출 및 복구 절차](../../packages/skills/mayhem-interconnect/references/host-tools-and-core-operations.md)에서 권한과 세션 복구 조건을 확인할 수 있습니다.
