export const base = "/mayhem-interconnect";
export const guideGroups = [
  {
    label: "Get started",
    translations: { ko: "시작하기" },
    guides: ["quickstart", "installation", "support-matrix"],
  },
  {
    label: "Reference",
    translations: { ko: "참고 자료" },
    guides: ["configuration", "tools", "troubleshooting", "development"],
  },
];
export const guides = guideGroups.flatMap((group) => group.guides);
export const locales = {
  en: { label: "English", prefix: "" },
  ko: { label: "한국어", prefix: "ko/" },
};
export const repository = "https://github.com/miyu4u/mayhem-interconnect";
/** @typedef {keyof typeof locales} Language */
/** @param {Language} lang */
export const homePath = (lang) => `${base}/${locales[lang].prefix}`;
/** @param {Language} lang @param {string} slug */
export const guidePath = (lang, slug) => `${homePath(lang)}docs/${slug}/`;
/** @param {string} file */
export const scenePath = (file) => `${base}/scenes/${file}.svg`;
export const scenes = [
  {
    file: "01-six-session-cooperation",
    en: "Connect six sessions to one server",
    ko: "서버 하나에 세션 여섯 개 연결하기",
  },
  {
    file: "02-autonomous-multi-session-cooperation",
    en: "Work in parallel and share progress",
    ko: "작업을 나누고 진행 상황 공유하기",
  },
  {
    file: "03-specialized-agent-workforce",
    en: "Assign separate roles to each session",
    ko: "세션마다 다른 역할 맡기기",
  },
  {
    file: "04-cross-model-negotiation-and-handoff",
    en: "Hand work off to a different model",
    ko: "다른 모델에 작업 인계하기",
  },
];
