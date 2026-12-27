import { useSalt, 소금입히기 } from "@/lib/salt";

/* ★ 2026-08-31 — 연령·관계 고지가 없었다(설계도 4장 · 점검표 #121·#122).
   이 푸터가 붙는 쪽에는 담당자 광고(연락처)가 실린다.
   광고를 실어 놓고 '제휴가 없다' 고 적으면 사실과 다른 고지가 된다. */
const 광고고지 = [
  "이 페이지에는 해당 업소 담당자의 광고가 실려 있습니다. 만 19세 이상 성인 대상입니다.",
  "아래 담당자 연락처는 광고로 실린 것입니다. 만 19세 이상만 이용할 수 있습니다.",
  "이 글에는 업소 담당자가 의뢰한 광고가 포함되어 있습니다. 만 19세 이상 대상이며 청소년 출입·고용은 금지입니다.",
  "담당자 연락처 안내는 광고입니다. 만 19세 이상 성인 업소를 다룹니다.",
  "이 쪽의 연락처는 광고로 게재된 것입니다. 만 19세 이상만 출입할 수 있습니다.",
  "업소 담당자의 요청으로 광고를 싣고 있습니다. 성인(만 19세 이상) 대상입니다.",
];
const 비광고고지 = [
  "만 19세 이상 이용 가능한 성인 업소 안내입니다. 업소와 제휴 관계가 없는 정보 페이지입니다(미제휴).",
  "성인(만 19세 이상)만 이용할 수 있는 곳을 다룹니다. 업소와 제휴 관계가 없습니다(미제휴).",
  "이 글은 만 19세 이상 성인 대상 업소 안내이며, 업소와 아무런 관계가 없습니다(미제휴).",
  "만 19세 미만은 출입할 수 없습니다. 공개 자료만 정리한 제3자 안내 페이지입니다(미제휴).",
];
function 고지고르기(씨: unknown, 광고쪽: boolean = true) {
  const 곳간 = 광고쪽 ? 광고고지 : 비광고고지;
  const s = String(씨 ?? '');
  let n = 0;
  for (let k = 0; k < s.length; k++) n = (n * 131 + s.charCodeAt(k)) % 1000003;
  return 곳간[n % 곳간.length];
}

/**
 * 13개 페이지 공통 푸터.
 * 광고·제휴 입점 문의(besta12)는 광고주 모집 채널이며 손님 예약 창구가 아니다.
 * 고정바(64px)에 가리지 않도록 body padding-bottom 으로 여백을 확보한다.
 */
function NightFooter안쪽({ 씨, 광고쪽 = true, 고지, 가게 }: { 씨?: string; 광고쪽?: boolean; 고지?: string; 가게?: string } = {}) {
  const 대전 = /^대전(원|세븐)나이트$/.test(가게 || "");
  return (
    <footer className="site-footer">
      <div className="ad-inquiry">
        {대전 ? <>광고문의 &nbsp;|&nbsp; 카톡 <strong>besta12</strong></> : <>광고·제휴 입점 문의 &nbsp;|&nbsp; 카카오톡 ID <strong>besta12</strong></>}
      </div>
      <p className="footer-note">
        본 페이지는 업소 정보 제공 페이지입니다. 출입 연령 및 이용 규정은 각 업소 방침을 따릅니다.
      </p>
      <p className="footer-note">{고지 ? 고지 + " 만 19세 이상만 출입할 수 있습니다." : 고지고르기(씨, 광고쪽)}</p>
      {광고쪽 ? null : <p className="footer-note">확인일 {대전 ? (가게 === "대전원나이트" ? "2026-12-27" : "2026-10-19") : "2026-09-14"} · 영업 시간과 자리 사정은 바뀔 수 있으니 방문 당일 현장에서 다시 확인하세요.</p>}
      <p className="footer-note cafe-link" style={{ margin: "14px 0 0", fontSize: 14, lineHeight: 1.7 }}><a href="https://nolcool.com/cafe/?utm_source=i&utm_medium=site_link&utm_campaign=cafe" rel="noopener">놀쿨 카페 안내 →</a></p>
    </footer>
  );
}

/* 2026-09-25 — 이 컴포넌트 출력에도 쪽 소금(lib/salt.tsx) */
export default function NightFooter(props: any) {
  const s = useSalt();
  return <>{소금입히기((NightFooter안쪽 as any)(props), s)}</>;
}
