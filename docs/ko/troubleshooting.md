# 연결과 수신 문제 해결

[English](../en/troubleshooting.md)

먼저 서버가 요청을 받을 수 있는지 확인합니다. 그다음 상대 세션이 보이는지, 메시지가 도착했는지, 모델이 답변을 보냈는지 차례로 확인하면 문제의 범위를 좁힐 수 있습니다.

## 서버에 연결할 수 없는 경우

서버 기기에서 실행합니다. 다른 포트로 시작했다면 두 주소 모두 바꿉니다.

```sh
curl -fsS http://127.0.0.1:3000/health
curl -fsS http://127.0.0.1:3000/ready
```

- 두 요청이 모두 실패하면 포트와 컨테이너 상태를 확인합니다. 빌드 단계에서 멈췄다면 같은 Docker 환경에서 `docker compose version`과 `docker buildx version`을 확인합니다.
- `/health`만 성공하면 Core 프로세스는 실행 중이지만 아직 요청을 처리할 준비가 되지 않은 상태입니다. 데이터베이스 경로와 마이그레이션 결과를 확인합니다.
- `/ready`가 성공해도 인증은 별도입니다. 어댑터 주소가 `/mcp`로 끝나는지, 토큰 파일의 경로와 권한이 올바른지 확인합니다. 서버 인증 파일을 어댑터에 지정하면 안 됩니다.

## 상대 세션이 목록에 없는 경우

Pi와 OMP에서 `/mayhem list`로 먼저 전체 범위를 확인합니다. 여기에는 보이지만 `/mayhem list-cwd`에는 없다면 두 세션의 작업 디렉터리가 다를 수 있습니다. 전체 목록에도 없다면 서버 주소, 워크스페이스, 프로필과 토큰에 부여한 권한을 비교합니다.

목록에 있는 MCP 세션에 `ask`를 보냈는데 `unsupported_capability`가 반환되면, 받는 쪽에서 [세션을 등록할 때](tools.md#mcp-클라이언트에서-직접-호출하기) `conversation.ask`를 선언했는지 확인합니다.

## 메시지가 와도 턴이 시작되지 않는 경우

먼저 받는 쪽에서 `inbox`를 확인합니다. 이미 자동 수신한 메시지는 대화 기록에도 남을 수 있습니다.

- **Pi와 OMP:** `AUTO_POLL`과 `START_TURN`을 모두 `1`로 설정했는지, 모델과 기록 저장이 켜져 있는지 확인합니다. 환경 변수를 바꿨다면 도구를 다시 시작합니다.
- **Hermes Ink:** 대화 기록이 있는 세션을 다시 엽니다. `auto_receive`, `start_turn`, `allow_gateway_injection`의 [설정 위치](configuration.md#hermes)를 확인합니다.
- **Discord:** 알림은 모델 턴을 시작하지 않습니다. 연결이 끊겼다면 지정된 스레드에서 Hermes에 메시지를 보내고 `/mayhem listen`을 다시 실행합니다.

## 답변이 없거나 연결이 끊긴 경우

`accepted`는 접수 상태입니다. 요청자는 기존 `request_id`로 `status`를 확인하고, 검토자는 같은 ID로 `reply`를 보냈는지 확인합니다. Pi와 OMP에서는 `/mayhem history`로 요청 ID를 찾을 수 있습니다.

네트워크가 복구되면 기존 대화에서 `/mayhem reconnect`로 다시 연결하고 같은 ID를 조회합니다. 접수 여부가 불분명한 상태에서 새 `ask`를 보내면 요청이 중복될 수 있습니다.

직접 MCP를 쓰는 경우 `cursor_expired`가 나오면 해당 목록의 커서를 새로 얻습니다. `stale_incarnation`은 이전 연결의 세션 정보가 더 이상 유효하지 않다는 뜻입니다. 기존 세션을 복구하고 현재 `incarnation`을 사용합니다. [응답 유실과 재시도](../../packages/skills/mayhem-interconnect/references/request-recovery-and-idempotency.md)
