export const copy = {
  en: {
    title: "Connecting AI sessions",
    intro:
      "Mayhem Interconnect lets AI sessions exchange messages across tools and machines. Ask another session to review a change while you run tests, then read its reply in your terminal.",
    start: "Try two sessions",
    compare: "Compare integrations",
    simulation: "How two sessions work together",
    sample:
      "Follow the exchange between Pi and Hermes. These examples run in your browser without a server.",
    choose: "Scenario",
    run: "Play",
    reset: "Reset",
    cleared: "Playback reset.",
    complete: "Finished",
    architecture: "How messages reach a session",
    server:
      "Mayhem Core keeps a directory of sessions and stores messages and replies. Sessions connect to the same server with a workspace and profile. Their credentials determine which actions they can use.",
    adapter:
      "The Pi, Oh My Pi and Hermes adapters register each session and can check for new messages automatically. With a generic MCP client, you manage registration and read the inbox yourself.",
    install: "Install Core and an adapter",
    tools: "Look up a tool",
    gallery: "Collaboration diagrams",
    figures: "Each link opens an SVG diagram.",
  },
  ko: {
    title: "AI 세션 간 통신",
    intro:
      "Mayhem Interconnect는 서로 다른 도구나 기기에서 실행 중인 AI 세션을 연결합니다. 테스트를 실행하는 동안 다른 세션에 코드 검토를 요청하고, 같은 터미널에서 답변을 확인할 수 있습니다.",
    start: "두 세션으로 시작하기",
    compare: "연동 방식 비교하기",
    simulation: "두 세션의 협업 예시",
    sample:
      "Pi와 Hermes가 메시지를 주고받는 과정을 서버 연결 없이 브라우저에서 재생합니다.",
    choose: "예시 선택",
    run: "재생",
    reset: "초기화",
    cleared: "재생을 초기화했습니다.",
    complete: "재생 완료",
    architecture: "세션 간 메시지 전달 방식",
    server:
      "Mayhem 서버(Core)는 세션 목록을 관리하고 메시지와 답변을 저장합니다. 같은 서버에 연결한 세션은 워크스페이스와 프로필이 같아야 서로를 찾을 수 있습니다. 사용할 수 있는 기능은 각 세션에 부여한 권한에 따라 달라집니다.",
    adapter:
      "Pi, Oh My Pi, Hermes용 어댑터는 세션을 등록하고 새 메시지를 자동으로 확인할 수 있습니다. 범용 MCP 클라이언트에서는 직접 세션을 등록하고 수신함을 확인합니다.",
    install: "서버와 어댑터 설치하기",
    tools: "도구별 사용법",
    gallery: "여러 세션이 함께 일하는 방식",
    figures:
      "작업을 나누는 방법을 그림으로 살펴봅니다. 각 도식은 영문 SVG 파일입니다.",
  },
};

/** @typedef {typeof copy.en} HomeCopy */
/** @typedef {{ lang: import("../site.mjs").Language, text: HomeCopy }} HomeSectionProps */
