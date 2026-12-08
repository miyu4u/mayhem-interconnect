# 도구 인터페이스 및 통신 모델

[English](../en/tools.md) · [README](../../README.ko.md)

## Usage Patterns

메이헴은 사용자가 원하는 통합 수준과 도구 노출 정책에 따라 여러 방식으로 사용할 수 있습니다.



### Level 1 — MCP

범용 MCP 클라이언트를 통해 메이헴을 사용합니다.

세션을 등록하고, 다른 세션을 찾고, 메시지를 보내거나 질문하고 응답을 조회합니다.

클라이언트 측에서 세션 생명주기와 수신 처리를 관리합니다.



### Level 2 — MCP + Skills

범용 MCP를 사용하면서 도구의 노출 범위를 조절하고, 상세한 사용법은 Skills를 통해 제공합니다.

하네스가 지연 도구를 지원한다면 보조 도구의 초기 노출을 줄일 수 있습니다.



### Level 3 — Native Adapter

사용하는 하네스에 메이헴의 네이티브 어댑터를 설치합니다.

자동 세션 등록, heartbeat, 메시지 자동 수신, 턴 실행 및 호스트별 사용자 인터페이스와 통합됩니다.



### Level 4 — Native Adapter + Skills

네이티브 어댑터의 기능을 활용하면서 도구 노출과 컨텍스트 사용량을 조절합니다.

사용자의 협업 지침 및 Skills를 조합하여 자신만의 협업 체계를 구성합니다.

위 네 가지는 메이헴의 별도 실행 모드가 아닌 활용 패턴입니다. 도구의 지연 노출은 사용하는 하네스의 지원 범위와 설정을 따릅니다.



## Tool Interface

| Tool | MCP | Native Adapter | Responsibility |
|---|---|---|---|
| `mayhem` | ✓ | ✓ | 핵심 협업 기능 |
| `mayhem_ops` | ✓ | ✓ | 운영 및 확장 기능 |
| `mayhem_topics` | ops에 포함 | ✓ | Pub/Sub |



### mayhem

대부분의 에이전트 간 협업은 이 도구를 통해 이루어집니다.

| Action | Description |
|---|---|
| `list` | 세션 목록 조회 |
| `list-cwd` | 작업 디렉터리 기준 세션 조회 |
| `list-machine` | 기기 기준 세션 조회 |
| `send` | 단방향 메시지 전송 |
| `ask` | 추적 가능한 질문 또는 작업 요청 |
| `inbox` | 수신 메시지 및 요청 조회 |
| `reply` | 원래 요청에 응답 |
| `status` | 요청 상태 및 응답 조회 |

네이티브 어댑터에서 질문을 보내는 예시입니다.

```json
{
  "action": "ask",
  "args": {
    "recipient_session_id": "target-session-id",
    "text": "현재 구현의 경계 조건을 검토해 줘."
  }
}
```



### mayhem_ops

세션 생명주기, 메시지 전달 상태 및 Core의 확장 기능을 제공합니다.

네이티브 어댑터에서는 세션 자기소개 변경과 발신 메시지 상태 조회를 모델용 도구로 제공합니다.

세션 등록, heartbeat, ACK 및 복구와 같은 기능은 어댑터 내부에서 처리합니다.

직접 MCP를 사용하는 클라이언트에서는 이러한 운영 기능과 서버에서 활성화한 확장 기능을 직접 사용할 수 있습니다.



### mayhem_topics

네이티브 어댑터에서 제공하는 Pub/Sub 인터페이스입니다.

| Action | Description |
|---|---|
| `topics.subscribe` | Topic 구독 |
| `topics.publish` | 메시지 발행 |
| `topics.read` | 구독 메시지 조회 |
| `topics.ack` | 메시지 수신 확인 |
| `topics.unsubscribe` | 구독 해제 |

Core에서 Stream Operations와 해당 접근 권한을 활성화해야 사용할 수 있습니다.



### Core Operations

| 분류 | Actions |
|---|---|
| Base | `sessions.register`, `sessions.update_introduction`, `sessions.heartbeat`, `sessions.close`, `messages.read`, `messages.ack`, `messages.status`, `rpc.lookup` |
| `--stream-operations` | `announce.snapshot`, `announce.changes`, `topics.subscribe`, `topics.publish`, `topics.read`, `topics.ack`, `topics.unsubscribe` |
| `--lease-operations` | `leases.claim`, `leases.renew`, `leases.release`, `resources.read`, `resources.write` |
| `--rpc-operations` | `rpc.request`, `rpc.status`, `rpc.cancel`, `rpc.report` |

확장 옵션과 해당 권한이 필요합니다. Lease는 advisory이며 파일시스템 수준 잠금을 강제하지 않습니다. 직접 MCP 호출에는 필요한 context.scope와 현재 session_id, incarnation 및 액션별 멱등성 키가 필요합니다.

[Core 호출 및 복구 레퍼런스](../../packages/skills/mayhem-interconnect/references/host-tools-and-core-operations.md)



## Communication Model

### Session Discovery

메이헴에 연결된 에이전트는 자신의 통신 범위에 존재하는 다른 세션을 탐색할 수 있습니다.

현재 작업 디렉터리에서 작업 중인 세션을 찾거나, 다른 기기에서 실행 중인 세션을 찾아 필요한 작업을 요청할 수 있습니다.

세션의 자기소개를 통해 현재 역할과 담당 작업을 공유할 수도 있습니다.

### IPC

다른 세션에게 응답을 기다리지 않는 메시지를 전달합니다.

진행 상황, 발견한 문제, 설계 변경사항, 작업 결과 및 인계 정보를 공유하는 데 사용할 수 있습니다.

### RPC

질문이나 작업 요청을 보내면 `request_id`를 반환합니다.

요청을 보낸 에이전트는 독립적인 작업을 계속할 수 있으며, 이후 `status`를 통해 요청 상태와 결과를 확인할 수 있습니다.

```text
Agent A                 Mayhem Core              Agent B
   │                         │                       │
   ├────── ask ─────────────>│                       │
   │<───── request_id ───────┤                       │
   │                         ├────── deliver ───────>│
   │                         │                       │
   │ Continue own work       │          Process task │
   │                         │                       │
   │                         │<────── reply ─────────┤
   ├────── status ──────────>│                       │
   │<───── result ───────────┤                       │
```

Broker의 요청 성공 상태는 응답이 정상적으로 처리되었다는 의미입니다. 실제 작업 결과의 품질과 완료 여부는 에이전트가 확인해야 합니다.

### Pub/Sub

Topic을 구독하거나 메시지를 발행하여 여러 세션이 공통 정보를 공유할 수 있습니다.

진행 상황, 프로젝트 이벤트 또는 여러 에이전트가 공유해야 하는 상태를 전달하는 데 활용할 수 있습니다.

Core의 확장 기능으로 제공되며 기본 Compose 구성에서는 별도로 활성화해야 합니다.



[설정](configuration.md)
