export const base = "/mayhem-interconnect";
export const guides = [
  "quickstart",
  "installation",
  "configuration",
  "tools",
  "support-matrix",
  "development",
];
export const locales = {
  en: { label: "English", prefix: "" },
  ko: { label: "한국어", prefix: "ko/" },
};
export const repository = "https://github.com/miyu4u/mayhem-interconnect";
export const homePath = (lang) => `${base}/${locales[lang].prefix}`;
export const guidePath = (lang, slug) => `${homePath(lang)}docs/${slug}/`;
export const scenePath = (file) => `${base}/scenes/${file}.svg`;
export const scenes = [
  {
    file: "01-six-session-cooperation",
    en: "Six sessions, one task",
    ko: "여섯 세션의 공동 작업",
  },
  {
    file: "02-autonomous-multi-session-cooperation",
    en: "Parallel work",
    ko: "병렬 작업",
  },
  {
    file: "03-specialized-agent-workforce",
    en: "Specialist teams",
    ko: "역할별 팀 구성",
  },
  {
    file: "04-cross-model-negotiation-and-handoff",
    en: "Model handoffs",
    ko: "모델 간 인수인계",
  },
];
