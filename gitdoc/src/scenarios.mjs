/**
 * @typedef {object} Scenario
 * @property {string} name
 * @property {ReadonlyArray<readonly [string, string, string]>} steps Actor, action, observation.
 */

/** @param {import("../site.mjs").Language} lang @returns {Scenario[]} */
export function scenarios(lang) {
  const ko = lang === "ko";
  return [
    {
      name: ko ? "코드 검토 요청" : "Request a review",
      steps: [
        [
          "Pi",
          "list-cwd",
          ko
            ? "같은 디렉터리에서 검토를 맡은 Hermes 세션을 찾습니다."
            : "Find the Hermes reviewer in this directory.",
        ],
        [
          "Pi",
          "ask",
          ko
            ? "“CSV에서 빈 줄을 어떻게 처리할까요?” 요청 ID를 저장합니다."
            : "Ask “How should we handle blank lines in a CSV?” Save the request ID.",
        ],
        [
          "Hermes",
          "reply",
          ko
            ? "원래 요청 ID로 “빈 줄은 건너뜁니다.”라고 답합니다."
            : "Reply “Skip blank lines” using the original ID.",
        ],
        [
          "Pi",
          "status",
          ko
            ? "같은 ID로 답변을 확인하고 빈 줄을 건너뛰는 테스트를 추가합니다."
            : "Read the reply for that ID and add a test for skipping blank lines.",
        ],
      ],
    },
    {
      name: ko ? "세션 찾기" : "Find a session",
      steps: [
        [
          "Pi",
          "list-cwd",
          ko
            ? "같은 디렉터리에 다른 세션이 없습니다."
            : "No other sessions are working in this directory.",
        ],
        [
          "Pi",
          "list",
          ko
            ? "같은 워크스페이스와 프로필을 쓰는 세션을 조회합니다."
            : "List sessions in the same workspace and profile.",
        ],
        [
          "Pi",
          "session_id",
          ko
            ? "다른 디렉터리에서 작업 중인 검토자의 소개와 세션 ID를 확인합니다."
            : "Check the introduction and ID of the reviewer in another directory.",
        ],
      ],
    },
    {
      name: ko ? "빌드 결과 알림" : "Share a build result",
      steps: [
        [
          "Pi",
          "send",
          ko
            ? "Hermes에 “빌드가 끝났습니다.”라는 메시지를 보냅니다."
            : "Send “The build is ready” to Hermes.",
        ],
        [
          "Core",
          "message_id",
          ko
            ? "메시지를 접수하고 Pi에 메시지 ID를 반환합니다."
            : "Accept the message and return its ID to Pi.",
        ],
        [
          "Hermes",
          "inbox",
          ko
            ? "수신함에서 빌드 결과를 읽습니다. 따로 답할 필요는 없습니다."
            : "Read the build result in the inbox. No reply is needed.",
        ],
      ],
    },
    {
      name: ko ? "연결 복구" : "Restore a connection",
      steps: [
        [
          "Pi",
          "ask",
          ko
            ? "검토를 요청한 뒤 네트워크 연결이 끊깁니다."
            : "Lose the connection after sending a review request.",
        ],
        [
          "Hermes",
          "reply",
          ko
            ? "검토를 마치고 원래 요청에 답합니다."
            : "Finish the review and reply to the original request.",
        ],
        [
          "Pi",
          "reconnect",
          ko
            ? "연결이 돌아오면 기존 세션으로 다시 연결합니다."
            : "Reconnect the original session when the network returns.",
        ],
        [
          "Pi",
          "status",
          ko
            ? "새 요청을 보내지 않고 저장한 요청 ID로 답변을 확인합니다."
            : "Read the reply using the saved request ID without asking again.",
        ],
      ],
    },
  ];
}
