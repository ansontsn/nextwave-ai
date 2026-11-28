// 人物肖像（SVG 半身像）：地圖上的浮雕肖像、事件對話都用這裡
const bust = ({ bg, skin = "#EFC9A3", hair, shirt, style = "short", glasses, apron }) => `<svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" fill="${bg}"/>
  ${style === "long" ? `<path d="M13 24a11 11 0 0 1 22 0v14q-4 0-5-4h-12q-1 4-5 4z" fill="${hair}"/>` : ""}
  <path d="M7 48c1-9 8-13 17-13s16 4 17 13z" fill="${shirt}"/>
  ${apron ? `<path d="M17 48v-9q7 3 14 0v9z" fill="${apron}"/>` : ""}
  <rect x="21" y="29" width="6" height="7" rx="2" fill="${skin}"/>
  <circle cx="24" cy="22" r="9" fill="${skin}"/>
  ${style === "long" ? `<path d="M15 22a9 9 0 0 1 18 0q-5-5-9-4q-5 0-9 4z" fill="${hair}"/>` :
    style === "older" ? `<path d="M15 20a9 9 0 0 1 18 0q-2-3-4-3q-3 2-5 1q-3 1-5-1q-2 0-4 3z" fill="${hair}"/>` :
    `<path d="M14.5 21a9.5 9.5 0 0 1 19 0q-4-6-9.5-4.5q-5.5-1.5-9.5 4.5z" fill="${hair}"/>`}
  <circle cx="20.5" cy="23" r="1.1" fill="#2A2420"/><circle cx="27.5" cy="23" r="1.1" fill="#2A2420"/>
  ${glasses ? `<g fill="none" stroke="#3B3530" stroke-width="1"><circle cx="20.5" cy="23" r="2.8"/><circle cx="27.5" cy="23" r="2.8"/><path d="M23.3 23h1.4"/></g>` : ""}
  <path d="M22 27.5q2 1.2 4 0" stroke="#A06A50" stroke-width="1" fill="none" stroke-linecap="round"/></svg>`;

export const NPC = {
  me:       { n: "小安",         face: bust({ bg: "#E3ECE7", hair: "#2B2420", shirt: "#2F5F8A" }) },
  senior:   { n: "學姊",         face: bust({ bg: "#C9D8CF", hair: "#2B2420", shirt: "#F4EFE3", style: "long" }) },
  landlord: { n: "房東 林先生", face: bust({ bg: "#D9CBB0", hair: "#A9A39A", shirt: "#7C8A6E", style: "older", glasses: 1 }) },
  boss:     { n: "店長 陳先生", face: bust({ bg: "#E4CBB6", hair: "#1F1A17", shirt: "#3A3430", apron: "#123B35" }) },
  mate:     { n: "同事 阿哲",   face: bust({ bg: "#D7E0D2", hair: "#1F1A17", shirt: "#6F8763", apron: "#F3EEE2" }) },
  phone:    { n: "手機通知",     face: `<svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" fill="#26343C"/><rect x="16" y="9" width="16" height="30" rx="3" fill="#F4EFE3"/><rect x="18" y="13" width="12" height="20" rx="1" fill="#8EDB5A"/><circle cx="24" cy="36" r="1.4" fill="#26343C"/></svg>` }
};
export const cameo = id => `<span class="cameo">${NPC[id].face}</span>`;
