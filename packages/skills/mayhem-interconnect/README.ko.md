# Mayhem Interconnect 스킬

[English](README.md)

Mayhem에 연결된 에이전트 세션을 찾고, 초안 검토를 요청하거나 작업을 인계하고, 원래 세션에서 답변을 회수하는 스킬입니다. 이 패키지는 협업 절차를 제공하며, 실제 메시지 송수신에는 Mayhem Core와 호스트용 어댑터가 필요합니다.

## 시작하기

1. `mayhem-interconnect/` 디렉터리 전체를 사용 중인 Hermes 프로필의 스킬 디렉터리에 넣습니다. 기본 프로필의 경로는 `~/.hermes/skills/mayhem-interconnect/`입니다. `SKILL.md`와 `references/`를 함께 유지합니다.
2. Hermes에서 `/mayhem-interconnect`를 열고, 다른 세션에 전달할 작업이나 확인할 질문을 설명합니다.

## 협업 흐름

- 세션을 조회하고 전체 `session_id`로 수신자를 확인합니다.
- 공유나 인계에는 `send`를, 답변을 추적할 질문에는 `ask`를 사용합니다.
- 질문의 `request_id`를 보관하고 `status.result`에서 실제 답변을 확인합니다. 질문을 받은 세션은 원래 `request_id`로 `reply`합니다.
- 응답을 기다리는 동안 독립적으로 진행할 수 있는 작업을 이어가고, 완료 여부는 답변 상태와 실제 산출물을 함께 확인해 판단합니다.

세부 절차는 [SKILL.md](SKILL.md), 호스트별 도구와 `mayhem_ops`는 [호스트 도구와 Core 운영](references/host-tools-and-core-operations.md)을 참고하세요.
