# 지원 매트릭스 — v0.1.0 소스 후보

[English](../en/support-matrix.md) · [README](../../README.ko.md)

[설치 가이드](installation.md)를 참고하세요. 소스 후보 기준입니다.

| 구성 요소 | 환경 | 검증 범위 |
|---|---|---|
| Core + SQLite Compose | macOS arm64의 Linux arm64 컨테이너, Rust 1.99 이미지, Docker Compose 5.7.0, 호스트 Python 3.15.2 | 신규 migration, /health, /ready, 인증 MCP discovery |
| Core Native SQLite | macOS arm64, Rust/Cargo 1.100.1 | workspace 테스트 및 Native Core fixture |
| OMP | OMP 19.4.8, Bun 1.4.6, macOS arm64 | 잠금 의존성, 타입 검사, 어댑터 테스트, 같은 디렉터리의 두 설치 호스트에서 ask → 자동 수신 → reply → status (스크립트 모델) |
| Pi | Pi 1.8.0, Bun 1.4.6, macOS arm64 | 첫 턴 전달, 호스트 수신 정책, ACK 유실 후 복구 (fixture MCP 및 모델) |
| Hermes | 0.23.6, Python 3.14.9, macOS arm64; 선언 최소 버전 0.23.5 | Hermes ↔ OMP 왕복, Core 만료 및 등록 복구, 로컬 Discord admission fixture. 실제 공개 Discord guild 왕복은 미검증 |
| STDIO | macOS arm64, Rust/Cargo 1.100.1, Python 3.15.2 | 프로토콜 회귀, 인증된 도구 검색, HTTP/STDIO 요청·응답, 취소 및 Core 독립 생명주기 |
| PostgreSQL | 선택적 백엔드 | SQLite Quick Start 범위에서 제외. 확장 topic, lease, RPC는 SQLite 전용 |
