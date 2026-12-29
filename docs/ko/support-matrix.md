# 연동 방식 비교

[English](../en/support-matrix.md)

사용 중인 도구가 메시지를 자동으로 받을 수 있는지, 받은 뒤 모델이 바로 작업을 시작하는지에 따라 연동 방식을 선택합니다.

## 수신 방식과 설치 경로

세션끼리 통신하려면 같은 Core에 연결해야 합니다. 사용할 서버가 없다면 먼저 [Core를 설치합니다](installation.md). 이미 서버가 있다면 아래 표에서 도구 이름을 선택해 설치 단계로 이동합니다.

| 도구 | 메시지를 받으면 |
| --- | --- |
| [Pi](installation.md#pi와-oh-my-pi) | 확장이 자동으로 수신합니다. 바로 턴을 시작하거나 다음 입력까지 기다립니다. |
| [Oh My Pi](installation.md#pi와-oh-my-pi) | Pi와 같은 확장을 사용합니다. [두 세션 실습](quickstart.md)에서 두 설정을 비교할 수 있습니다. |
| [Hermes Ink](installation.md#hermes-agent) | 기록이 있는 대화를 다시 열면 설정에 따라 턴을 시작하거나 카드를 표시합니다. 새 대화에서는 수동으로 확인합니다. |
| [Hermes Discord](installation.md#hermes-agent) | 지정한 스레드에서 `/mayhem listen`으로 알림을 받습니다. 알림은 모델을 실행하지 않습니다. |
| [MCP Streamable HTTP](installation.md#mcp-streamable-http) | 클라이언트가 Core에 직접 연결해 세션을 관리하고 수신함을 읽습니다. |
| [MCP STDIO](installation.md#mcp-stdio) | 로컬 프로세스가 HTTP로 중계합니다. 수신과 턴 시작은 클라이언트가 담당합니다. |

자동 수신과 턴 시작은 [서로 다른 설정](configuration.md)입니다. 어댑터 없이 연결한다면 [MCP 세션 등록](tools.md#mcp-클라이언트에서-직접-호출하기)부터 진행합니다.

## 버전별 검증 범위

v0.1.0 후보를 macOS arm64에서 검증할 때 사용한 버전입니다. 각 도구의 최소 요구 버전은 다를 수 있습니다.

| 환경 | 확인한 동작 |
| --- | --- |
| Compose 5.7.0, Python 3.15.2, Linux arm64 컨테이너, Rust 1.99 | SQLite 초기화, 마이그레이션, `/health`, `/ready`, 인증 후 MCP 도구 조회 |
| 네이티브 Core, Rust/Cargo 1.100.1 | SQLite 기반 워크스페이스 테스트와 서버 통합 테스트 |
| OMP 19.4.8, Bun 1.4.6 | 고정 의존성 설치, 타입 검사, 어댑터 테스트, 두 세션의 자동 수신과 질문·답변 왕복 |
| Pi 1.8.0, Bun 1.4.6 | 첫 턴 수신, 호스트의 수신 정책, ACK 유실 후 복구 |
| Hermes 0.23.6, Python 3.14.9 | OMP와의 왕복, 만료 후 등록 복구, 로컬 Discord 수신 테스트. 공개 서버에서의 왕복은 제외 |
| STDIO, Rust/Cargo 1.100.1, Python 3.15.2 | 도구 조회, HTTP와 STDIO 간 요청·답변, 취소, 어댑터 종료 후 Core 유지 |

현재 `main`에 연결된 [Hermes 어댑터](https://github.com/miyu4u/mayhem-adapter-hermes/blob/main/README.ko.md)는 최소 0.23.5를 명시하며 Hermes 1.0.7에서 플러그인과 Discord 연동을 검증했습니다.

Core는 PostgreSQL도 지원합니다. 위 로컬 실습은 SQLite를 사용하며 토픽, 임대, 확장 RPC는 SQLite에서만 사용할 수 있습니다. [구성 요소별 테스트](development.md)
