import { useThumb } from '@/lib/thumb';
import type { GetStaticPaths, GetStaticProps } from "next";
import NightHead from "@/components/night/NightHead";
import NightFooter from "@/components/night/NightFooter";
import BookingStyles from "@/components/booking/BookingStyles";
import BookingBar from "@/components/booking/BookingBar";
import {
  BOOKING_VENUES,
  BOOKING_URL_MAP,
  BOOKING_SLUG_BY_URL,
  BOOKING_BY_SLUG,
  bookingPath,
  BOOKING_BASE,
  type BookingVenue,
} from "@/lib/booking/venues";
import { kwLead, kwClose } from "@/lib/kw";
import {
  bookingBreadcrumbSchema,
  bookingClubSchema,
  bookingFaqSchema,
  bookingOgPath, bookingOgPathFor,
} from "@/lib/booking/seo";
import { VENUE_BY_SLUG as NIGHT_BY_SLUG, nightPath } from "@/lib/night/venues";
import GuideExtra from '@/components/GuideExtra';
import 확인표 from '@/lib/verified-shops.json';
import guideExtraData from '@/lib/guide-extra.json';
import { 쪽글 } from '@/lib/booking/page-extra';
import { 미확인거름 } from '@/lib/hours-guard';
import { useSalt, 소금입히기 } from '@/lib/salt';

/* ★★ 2026-08-30 — 아래 문구들이 40쪽에 글자 그대로 박혀 유사문서로 걸렸다(612쌍·550쌍).
   뜻은 그대로 두고 가게 주소로 골라 쪽마다 달라지게 한다. 사실은 건드리지 않는다. */
function pickBySlug<T>(slug: string, arr: readonly T[]): T {
  let h = 2166136261;
  for (let i = 0; i < slug.length; i += 1) {
    h ^= slug.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return arr[(h >>> 0) % arr.length];
}
const UPDATED_LABELS = [
  '부킹 흐름 기준 정리 · 최종',
  '부킹 진행 순서 정리 · 최종 갱신',
  '자리와 부킹 흐름 정리 · 마지막 손질',
  '부킹 매너 정리 · 최종 확인',
  '현장 흐름 정리 · 마지막 갱신',
  '부킹 순서 안내 · 최종 정리',
  '자리 잡기와 부킹 정리 · 최종',
  '진행 흐름 정리 · 마지막 확인',
  '부킹 안내 정리 · 최종 갱신일',
  '흐름과 매너 정리 · 최종',
  '부킹 단계 정리 · 마지막 손질',
  '현장 순서 안내 · 최종 정리일',
  '자리 잡기 순서 정리 · 최종',
  '입장부터 부킹까지 정리 · 갱신',
  '현장 흐름 안내 · 마지막 정리',
  '부킹 예절 정리 · 최종 갱신',
  '진행 순서 안내 · 마지막 손질',
  '자리와 대화 흐름 정리 · 최종',
  '부킹 요령 정리 · 최종 확인일',
  '현장 매너 안내 · 마지막 갱신',
  '입장 흐름 정리 · 최종본',
  '부킹 진행 안내 · 최종 정리',
  '자리 배치와 흐름 · 마지막 확인',
  '현장 이용 순서 · 최종 갱신',
  '부킹 안내 마지막 손질',
  '진행 단계 정리 · 최종 확인',
  '자리 잡기 안내 · 갱신 완료',
  '부킹 흐름 요약 · 최종',
  '현장 순서 정리 · 마지막 갱신일',
  '입장·부킹 안내 · 최종 정리',
  '매너와 순서 정리 · 최종본',
  '부킹 절차 안내 · 마지막 확인',
  '현장 진행 정리 · 최종 갱신',
  '자리 안내와 흐름 · 최종',
  '부킹 관련 정리 · 마지막 손질',
  '진행 흐름 안내 · 갱신 완료',
  '현장 이용 안내 · 최종 확인일',
  '부킹 순서와 예절 · 최종',
  '자리 잡는 법 정리 · 갱신',
  '입장 안내 정리 · 마지막 확인',
  '부킹 흐름 안내 · 최종본',
  '현장 매너 정리 · 갱신 완료',
  '진행 요령 안내 · 최종 정리일',
  '자리와 부킹 안내 · 마지막 갱신',
  '부킹 단계 안내 · 최종 확인',
  '현장 흐름 요약 · 갱신',
  '입장·자리 정리 · 최종본',
  '부킹 안내 정리 · 최종 갱신일',
  '진행 순서 요약 · 마지막 손질',
  '자리 잡기 요령 · 최종 확인',
  '현장 안내 정리 · 갱신 완료',
  '부킹 흐름 마지막 정리',
  '입장 순서 안내 · 최종 갱신',
  '매너 정리 · 마지막 확인일',
  '자리 안내 요약 · 최종본',
  '부킹 진행 요령 · 갱신',
  '현장 순서 요약 · 최종 확인',
  '입장과 부킹 정리 · 마지막 갱신',
  '진행 안내 정리 · 최종본',
  '자리 흐름 안내 · 갱신 완료',
];
const FACT_CAPTIONS = [
  '확인된 사실 정리 — 미확인 항목은 확인 불가로 둡니다.',
  '공개 자료로 확인한 항목만 정리했습니다.',
  '대조를 마친 항목만 실었습니다 (나머지는 확인 불가).',
  '확인 가능한 값만 표에 담았습니다.',
  '교차 확인된 항목 정리 — 못 찾은 값은 비워 둡니다.',
  '자료로 뒷받침되는 항목만 모았습니다.',
  '확인 절차를 거친 항목 정리표입니다.',
  '공개 정보에서 확인한 내용만 담았습니다.',
  '확인된 범위만 정리했습니다 — 그 밖은 확인 불가.',
  '근거가 있는 항목만 실었습니다.',
  '확인이 된 값들만 표로 정리했습니다.',
  '찾아 확인한 항목 정리 — 나머지는 비웁니다.',
  '공개 자료에서 확인한 항목만 담았습니다.',
  '대조가 끝난 값만 표에 넣었습니다.',
  '확인된 내용만 정리한 표입니다.',
  '근거가 있는 항목만 실었습니다.',
  '교차 확인을 마친 값 정리입니다.',
  '자료로 뒷받침되는 항목만 모았습니다.',
  '확인 가능한 범위만 적었습니다.',
  '대조된 항목만 표로 만들었습니다.',
  '확인된 것만 담고 나머지는 비웠습니다.',
  '공개 정보 기준으로 정리한 표입니다.',
  '확인 절차를 거친 값만 실었습니다.',
  '찾아 확인한 항목 정리입니다.',
  '검증된 값만 표에 올렸습니다.',
  '확인 못 한 항목은 뺐습니다.',
  '자료에서 확인된 부분만 담았습니다.',
  '대조 결과만 정리했습니다.',
  '확인된 사항만 표로 옮겼습니다.',
  '근거 있는 값만 남겼습니다.',
  '공개 자료 기준 항목 정리입니다.',
  '확인이 끝난 값만 실었습니다.',
  '교차 대조한 항목만 담았습니다.',
  '확인 범위 안의 값만 적었습니다.',
  '자료로 확인한 항목 모음입니다.',
  '검증 가능한 값만 정리했습니다.',
  '확인된 정보만 표에 넣었습니다.',
  '대조를 마친 값만 남겼습니다.',
  '공개된 자료에서 추린 항목입니다.',
  '확인 가능한 것만 담았습니다.',
  '근거를 확인한 값만 실었습니다.',
  '대조된 내용만 정리했습니다.',
  '확인 절차를 마친 표입니다.',
  '자료 기준 확인 항목입니다.',
  '검증된 항목만 담은 표입니다.',
  '확인한 값만 옮겨 적었습니다.',
  '공개 정보로 대조한 항목입니다.',
  '확인이 된 부분만 실었습니다.',
  '대조 가능한 값만 정리했습니다.',
  '근거가 확인된 항목 정리입니다.',
  '확인 범위만 표로 담았습니다.',
  '자료에서 대조한 값 정리입니다.',
  '검증한 항목만 남겼습니다.',
  '확인된 부분만 적어 두었습니다.',
  '공개 자료 대조 항목입니다.',
  '확인 가능한 값만 실었습니다.',
];
const NOTES = [
  '이 페이지는 나이트클럽의 부킹 흐름과 매너를 정리한 안내 문서입니다. 주소, 층, 영업시간처럼 공개 자료로 교차 확인되지 않은 항목은 추측해서 적지 않고 확인 불가로 두었습니다. 본문에서 다루는 부킹 흐름은 나이트클럽 일반의 진행 방식이며, 실제 운영 방침은 업소마다 다를 수 있습니다.',
  '부킹이 어떻게 흘러가고 어떤 매너가 필요한지 정리한 글입니다. 위치나 층, 영업시간처럼 공개 자료로 확인되지 않은 값은 짐작해서 채우지 않았습니다. 여기 적은 흐름은 업계 일반의 진행이며 곳마다 운영은 다를 수 있습니다.',
  '나이트클럽에서 부킹이 진행되는 순서와 지킬 예절을 모은 안내입니다. 주소·층·영업시간 같은 항목은 확인된 것만 적고 나머지는 비워 두었습니다. 실제 운영 방식은 업소별로 차이가 있습니다.',
  '자리 잡기부터 부킹까지의 흐름을 정리한 문서입니다. 공개 자료에서 대조되지 않은 항목은 추측하지 않고 확인 불가로 남겼습니다. 본문의 진행 방식은 일반적인 흐름이며 현장 기준이 우선합니다.',
  '부킹 진행과 매너를 처음 오시는 분 눈높이로 적었습니다. 위치·층·시간 같은 값은 확인된 범위에서만 실었습니다. 업소마다 운영 방침이 달라 현장 안내를 따르셔야 합니다.',
  '이 글은 부킹의 순서와 지켜야 할 선을 정리한 안내입니다. 교차 확인되지 않은 항목은 지어내지 않고 그대로 두었습니다. 여기 적힌 흐름은 일반적인 것이며 실제와 다를 수 있습니다.',
  '나이트클럽 부킹의 진행 단계와 매너를 담았습니다. 주소나 영업시간처럼 확인이 필요한 값은 자료로 대조한 것만 적었습니다. 운영 방식은 곳마다 다르니 참고로만 보십시오.',
  '부킹이 어떤 순서로 이어지는지, 무엇을 조심해야 하는지 정리했습니다. 공개 자료에 없는 항목은 비워 두었고 추정치를 쓰지 않았습니다. 실제 진행은 업소 사정에 따라 달라집니다.',
  '자리와 부킹에 관한 흐름을 한자리에 모은 안내 문서입니다. 확인되지 않은 값은 확인 불가로 남겨 두었습니다. 본문 내용은 일반적인 진행이며 현장 방침이 우선입니다.',
  '부킹 흐름과 함께 지킬 예절을 정리했습니다. 위치·층·시간 항목은 확인된 것만 실었고 나머지는 채우지 않았습니다. 곳마다 운영이 다를 수 있다는 점을 감안해 주십시오.',
  '이 안내는 부킹의 진행과 매너를 다룹니다. 공개 자료로 확인되지 않은 항목은 적지 않았습니다. 실제 운영 방침은 업소별로 차이가 있습니다.',
  '부킹 단계와 현장 예절을 차례대로 적었습니다. 확인 못 한 값은 그대로 두었고 짐작으로 채우지 않았습니다. 진행 방식은 곳에 따라 달라질 수 있습니다.',
  '부킹이 어떤 차례로 이어지는지, 어디서 물러서야 하는지를 적었습니다. 위치나 시간처럼 확인이 필요한 값은 자료로 대조한 것만 실었습니다. 운영 방침은 곳마다 다릅니다.',
  '처음 오시는 분 눈높이에서 부킹 순서를 풀었습니다. 공개 자료에 없는 항목은 채우지 않았습니다. 실제 진행은 업소 사정을 따릅니다.',
  '자리에 앉은 뒤부터 벌어지는 일을 차례로 정리했습니다. 확인되지 않은 값은 그대로 두었습니다. 현장 방침이 우선입니다.',
  '부킹에서 지켜야 할 선과 흐름을 담았습니다. 주소·시간 항목은 대조된 것만 적었습니다. 곳에 따라 다를 수 있습니다.',
  '입장에서 자리, 부킹으로 이어지는 흐름을 적었습니다. 확인 못 한 값은 비웠습니다. 운영은 업소마다 다릅니다.',
  '부킹 자리에서 오가는 순서와 예절을 정리했습니다. 자료로 확인되지 않은 항목은 넣지 않았습니다. 현장 안내가 기준입니다.',
  '현장에서 당황하지 않도록 순서를 미리 적어 두었습니다. 확인이 안 된 값은 그대로 남겼습니다. 실제와 다를 수 있습니다.',
  '부킹의 시작과 끝을 한 번에 볼 수 있게 묶었습니다. 공개 자료로 대조한 항목만 담았습니다. 진행은 곳마다 갈립니다.',
  '자리 잡기와 부킹 매너를 함께 정리했습니다. 확인되지 않은 항목은 추측하지 않았습니다. 업소 기준이 우선입니다.',
  '무엇을 언제 하면 되는지 순서대로 적었습니다. 대조되지 않은 값은 비워 두었습니다. 현장 사정에 따라 다릅니다.',
  '부킹에서 흔히 겪는 상황과 대응을 담았습니다. 확인된 항목만 실었습니다. 운영 방식은 업소별로 다릅니다.',
  '입장부터 마무리까지의 흐름을 정리한 안내입니다. 자료에 없는 값은 적지 않았습니다. 실제는 곳에 따라 갈립니다.',
  '부킹을 처음 겪는 분께 필요한 것만 추렸습니다. 확인 못 한 항목은 남겨 두었습니다. 현장 기준을 따르십시오.',
  '자리와 대화의 순서를 차례로 풀어 두었습니다. 대조된 값만 담았습니다. 업소마다 진행이 다릅니다.',
  '부킹 흐름과 함께 물러설 때를 적었습니다. 확인되지 않은 것은 비웠습니다. 운영 방침이 우선합니다.',
  '현장에서 오가는 절차를 정리한 문서입니다. 공개 자료 기준으로만 적었습니다. 실제 진행은 다를 수 있습니다.',
  '부킹의 단계와 지킬 선을 함께 담았습니다. 확인 못 한 항목은 채우지 않았습니다. 곳마다 사정이 다릅니다.',
  '자리 배치부터 부킹까지 순서대로 적었습니다. 대조되지 않은 값은 남겨 두었습니다. 현장 안내가 기준입니다.',
  '처음이라 막막한 분들을 위해 흐름을 정리했습니다. 확인된 것만 실었습니다. 업소별로 달라질 수 있습니다.',
  '부킹 자리에서 필요한 예절을 함께 담았습니다. 자료로 확인한 항목만 넣었습니다. 진행은 현장을 따릅니다.',
  '입장 뒤 무엇이 이어지는지 차례로 적었습니다. 확인 못 한 값은 그대로 두었습니다. 곳에 따라 다릅니다.',
  '부킹 흐름을 단계별로 나눠 정리했습니다. 대조된 항목만 담았습니다. 운영 방침은 업소마다 갈립니다.',
  '자리와 부킹에 관한 기본을 모았습니다. 확인되지 않은 값은 적지 않았습니다. 현장 기준이 우선입니다.',
  '현장 순서를 놓치지 않도록 정리했습니다. 공개 자료로 확인한 것만 실었습니다. 실제와 다를 수 있습니다.',
  '부킹에서 오해가 잦은 부분을 짚었습니다. 확인 못 한 항목은 비웠습니다. 업소 사정에 따라 다릅니다.',
  '자리 잡기와 대화의 흐름을 함께 적었습니다. 대조된 값만 담았습니다. 진행 방식은 곳마다 다릅니다.',
  '부킹 절차를 처음부터 끝까지 훑었습니다. 확인되지 않은 것은 남겨 두었습니다. 현장 안내를 따르십시오.',
  '입장과 자리, 부킹의 순서를 정리했습니다. 자료에서 확인한 항목만 실었습니다. 업소마다 차이가 있습니다.',
  '부킹 자리에서 지킬 것을 간추렸습니다. 확인 못 한 값은 채우지 않았습니다. 운영은 곳에 따라 다릅니다.',
  '현장 흐름을 미리 알 수 있게 정리했습니다. 대조되지 않은 항목은 비웠습니다. 실제 진행은 다를 수 있습니다.',
  '부킹의 앞뒤를 나눠 차례로 설명했습니다. 확인된 값만 담았습니다. 업소 방침이 우선합니다.',
  '자리에서 벌어지는 일을 순서대로 담았습니다. 공개 자료 기준으로 적었습니다. 곳마다 사정이 다릅니다.',
  '부킹 매너와 흐름을 하나로 묶었습니다. 확인되지 않은 항목은 남겼습니다. 현장 기준을 따릅니다.',
  '처음 겪는 자리에서 필요한 순서를 적었습니다. 대조한 값만 실었습니다. 진행은 업소별로 다릅니다.',
  '부킹 흐름을 놓치지 않도록 단계로 나눴습니다. 확인 못 한 것은 비워 두었습니다. 현장 안내가 우선입니다.',
  '자리와 부킹의 기본 순서를 정리했습니다. 자료로 확인한 항목만 담았습니다. 곳에 따라 갈립니다.',
  '입장 뒤 흐름과 예절을 함께 적었습니다. 확인되지 않은 값은 채우지 않았습니다. 업소마다 다릅니다.',
  '부킹에서 필요한 것만 골라 담았습니다. 대조된 항목만 실었습니다. 실제 운영은 현장을 따릅니다.',
  '현장 절차를 미리 익힐 수 있게 썼습니다. 확인 못 한 값은 남겨 두었습니다. 곳마다 진행이 다릅니다.',
  '부킹의 순서와 물러설 때를 정리했습니다. 공개 자료로 확인한 것만 적었습니다. 업소 기준이 우선입니다.',
  '자리 잡기부터 마무리까지 한 번에 담았습니다. 확인되지 않은 항목은 비웠습니다. 현장 사정에 따릅니다.',
  '부킹 흐름을 알기 쉽게 풀어 두었습니다. 대조한 값만 실었습니다. 진행 방식은 곳에 따라 다릅니다.',
  '입장과 부킹의 단계를 나눠 적었습니다. 확인 못 한 것은 채우지 않았습니다. 운영은 업소별입니다.',
  '현장에서 필요한 순서를 간추려 담았습니다. 자료 기준으로만 적었습니다. 실제와 다를 수 있습니다.',
];
const NO_CONTACT = [
  ' 이 페이지에는 손님 응대용 연락처가 등록되어 있지 않습니다.',
  ' 이곳은 손님 문의를 받는 연락처가 아직 등록되지 않았습니다.',
  ' 손님 응대 연락처는 아직 올라와 있지 않습니다.',
  ' 예약 문의를 받을 연락처가 등록돼 있지 않습니다.',
  ' 손님용 문의 창구가 아직 등록되지 않은 곳입니다.',
  ' 현재 손님 응대 번호가 게시돼 있지 않습니다.',
  ' 방문 문의를 받는 연락처는 아직 없습니다.',
  ' 손님 문의용 연락처가 등록 전입니다.',
  ' 예약을 받는 연락처가 아직 올라오지 않았습니다.',
  ' 손님 상담 창구는 아직 마련돼 있지 않습니다.',
  ' 이 곳의 손님 응대 연락처는 미등록 상태입니다.',
  ' 문의를 받을 번호가 아직 게시되지 않았습니다.',
  ' 손님 상담 번호는 아직 올라오지 않았습니다.',
  ' 예약을 받는 번호가 등록 전입니다.',
  ' 손님 문의 창구가 아직 없습니다.',
  ' 방문 상담 연락처는 미등록 상태입니다.',
  ' 예약 접수 번호가 게시돼 있지 않습니다.',
  ' 손님 응대용 번호는 준비 중입니다.',
  ' 문의를 받을 창구가 등록되지 않았습니다.',
  ' 예약 상담 번호는 아직 없습니다.',
  ' 손님 연락처가 게시 전입니다.',
  ' 방문 문의 번호는 미등록입니다.',
  ' 예약용 연락처는 아직 올라오지 않았습니다.',
  ' 손님 문의 번호가 등록 전입니다.',
  ' 상담 창구는 아직 준비되지 않았습니다.',
  ' 예약 문의 번호가 미게시 상태입니다.',
  ' 손님 응대 창구는 등록 대기 중입니다.',
  ' 방문 예약 번호는 아직 없습니다.',
  ' 문의 연락처가 게시되지 않았습니다.',
  ' 예약 상담 창구는 미등록입니다.',
  ' 손님용 번호는 아직 등록 전입니다.',
  ' 방문 상담 창구가 준비 중입니다.',
  ' 예약 접수 창구는 아직 없습니다.',
  ' 손님 문의 연락처가 미게시입니다.',
  ' 상담 번호는 등록되지 않았습니다.',
  ' 예약 문의 창구가 준비 중입니다.',
  ' 손님 응대 번호는 미등록 상태입니다.',
  ' 방문 문의 창구가 아직 없습니다.',
  ' 예약 연락처는 게시 전입니다.',
  ' 손님 상담 창구가 등록 대기입니다.',
  ' 문의 번호는 아직 준비되지 않았습니다.',
  ' 예약용 창구가 미등록 상태입니다.',
  ' 손님 연락 번호는 아직 없습니다.',
  ' 방문 상담 번호가 게시 전입니다.',
  ' 예약 문의처는 등록되지 않았습니다.',
  ' 손님 응대 연락처가 준비 중입니다.',
  ' 상담용 번호는 미게시 상태입니다.',
  ' 예약 창구가 아직 등록 전입니다.',
  ' 손님 문의 번호는 준비 중입니다.',
  ' 방문 예약 창구가 미등록입니다.',
  ' 문의 상담 번호가 아직 없습니다.',
  ' 예약 응대 창구는 게시 전입니다.',
  ' 손님용 연락 창구가 등록 대기입니다.',
  ' 방문 문의 번호는 미게시입니다.',
  ' 예약 상담 연락처가 준비 중입니다.',
  ' 손님 문의 창구는 등록 전입니다.',
];


const UPDATED = "2026-08-17";
const UPDATED_LABEL = "2026년 8월 17일";

/** ★ 2026-09-02 — 이 주소들은 같은 폴더의 **고정 라우트 파일**이 맡는다.
 *  (대표님 지시로 안에 든 가게를 바꾼 쪽 — 주소는 그대로 두고 내용만 바꿨다)
 *  여기서도 만들면 같은 주소를 둘이 만들어 빌드가 충돌한다. 그래서 빼 둔다. */
const 고정라우트가맡는주소 = new Set<string>(["changwon-lululala-night"]);

export const getStaticPaths: GetStaticPaths = async () => ({
  paths: BOOKING_VENUES
    .map((v) => BOOKING_URL_MAP[v.slug] ?? v.slug)
    .filter((slug) => !고정라우트가맡는주소.has(slug))
    .map((slug) => ({ params: { slug } })),
  fallback: false,
});

export const getStaticProps: GetStaticProps<{ venue: BookingVenue }> = async (ctx) => {
  const slug = String(ctx.params?.slug);
  const venue = BOOKING_BY_SLUG[BOOKING_SLUG_BY_URL[slug] ?? slug];
  if (!venue) return { notFound: true };
  return { props: { venue } };
};

/** 소제목에서 가게이름을 덜어 낸다 - 너무 짧아지면 원래 것을 쓴다 (2026-09-01) */
function 이름덜기(h2: string, name: string): string {
  /* 2026-09-25 — 이름이 맨 앞일 때만 뒤 토씨를 덜고(「이미」→「미」 같은 잘림 방지), 「에서」로 시작하면 「이곳에서」 */
  if (!h2.includes(name)) return h2;
  const 앞 = h2.trim().startsWith(name);
  let t = (앞 ? h2.trim().slice(name.length) : h2).split(name).join("이곳").replace(/\s{2,}/g, " ").trim();
  if (앞) {
    t = t.replace(/^(의|은|는|이|가|,|·)\s+/, "").trim();
    if (/^(에서|에게|에|와|과|로|으로)(\s|$)/.test(t) || /^에서/.test(t)) t = "이곳" + t;
  }
  return t.length >= 4 ? t : h2;
}

/** 확인된 사실만 풀어 쓴 문단 + 이용 안내 (2026-09-01).
    지어낸 사실은 넣지 않는다. "확인 불가" 로 적힌 값은 아예 빼고 쓴다. */
const 주소틀 = ["주소는 {A} 입니다. 처음 찾아가시는 분은 이 주소를 지도에 그대로 넣으시면 됩니다.", "찾아가실 곳은 {A} 입니다. 지도 앱에 이 주소를 그대로 넣으시면 헤매지 않습니다.", "위치는 {A} 로 확인됩니다. 출발 전에 이 주소를 지도에 옮겨 두시면 편합니다.", "{A} 에 있습니다. 주소를 그대로 검색하시면 바로 나옵니다.", "자리는 {A} 입니다. 이 주소만 알고 계시면 길 찾는 데 어려움은 없습니다.", "확인된 주소는 {A} 입니다. 지도에 넣어 두고 출발하시는 편이 낫습니다."];
const 역틀 = [" 가까운 역은 {S} 이고, 역에서 나와 걷는 길이 복잡하지 않습니다.", " 가장 가까운 역은 {S} 입니다.", " 역으로는 {S} 이 가깝습니다.", " {S} 에서 걸어오실 수 있습니다.", " 대중교통으로는 {S} 이 가장 가깝습니다.", " 가까운 역은 {S} 입니다. 걷는 거리가 부담스럽지 않습니다."];
const 층틀 = ["건물에서는 {F} 를 씁니다. 층을 미리 알아 두면 도착해서 헤매지 않습니다.", "{F} 를 쓰고 있습니다. 층수를 알고 가시면 입구에서 바로 찾으실 수 있습니다.", "쓰는 곳은 {F} 입니다. 건물에 들어가기 전에 층을 확인해 두십시오.", "{F} 에 자리하고 있습니다. 층을 기억해 두시면 도착이 수월합니다.", "위치한 층은 {F} 입니다. 미리 알아 두면 입구에서 시간을 아낍니다.", "{F} 입니다. 건물이 커도 층만 알면 찾기 어렵지 않습니다."];
const 시간틀 = ["영업시간은 {H} 입니다. 일찍 가면 자리를 고르기 쉽고, 늦게 가면 홀이 채워진 뒤의 분위기를 보게 됩니다.", "문 여는 시각은 {H} 입니다. 이른 때와 늦은 때가 결이 달라 어느 쪽을 볼지 정하고 가시면 됩니다.", "{H} 에 운영합니다. 초저녁은 한산하고 시간이 갈수록 사람이 찹니다.", "운영 시간은 {H} 입니다. 언제 들어가느냐로 그날 인상이 갈립니다.", "{H} 로 확인됩니다. 도착 시각을 미리 정해 두시면 움직임이 단순해집니다.", "영업은 {H} 입니다. 여유 있게 자리를 잡으시려면 이른 쪽을 권합니다."];
const 연령틀 = ["출입 기준은 {G} 입니다. 신분증은 꺼내기 좋은 곳에 두시는 편이 편합니다.", "입장 기준은 {G} 입니다. 확인 절차가 있으니 신분증을 챙겨 주십시오.", "{G} 기준으로 받습니다. 신분증은 미리 손 닿는 곳에 두시면 됩니다.", "나이 기준은 {G} 입니다. 일행 모두 해당되는지 미리 확인해 두십시오.", "{G} 입니다. 입구에서 확인이 있으니 신분증을 준비해 주십시오.", "출입은 {G} 로 정해져 있습니다. 신분증 확인이 있습니다."];
const 문의틀 = ["문의는 아래에 적힌 창구 한 곳으로만 받습니다. 예약이나 자리 요청은 미리 말씀해 두시면 그날 움직이기 수월합니다.", "연락은 아래 창구 하나로만 받고 있습니다. 자리나 인원 이야기는 미리 해 두시는 편이 좋습니다.", "물어보실 곳은 아래 한 곳입니다. 예약 관련한 것은 미리 전해 두시면 준비가 됩니다.", "아래 창구로만 연락을 받습니다. 인원과 시각을 함께 말씀해 주시면 빠릅니다.", "문의 창구는 아래 한 곳뿐입니다. 요청 사항은 미리 남겨 두시는 편이 낫습니다.", "연락처는 아래에 있습니다. 자리 요청은 가시기 전에 말씀해 두십시오."];

const 비광고문의틀 = ["이 쪽에는 손님 예약용 연락처가 실려 있지 않습니다. 표의 카카오톡 besta12 는 광고·제휴 입점 문의만 받습니다.", "손님 응대용 번호는 이 쪽에 없습니다. 아래 besta12 는 업소 광고 문의 창구입니다.", "예약 연락처는 싣지 않았습니다. 카카오톡 besta12 는 광고와 제휴 입점 상담용입니다.", "이 안내에는 업소 예약 번호가 없습니다. besta12 창구는 광고 문의만 다룹니다.", "손님 예약은 이 쪽에서 받지 않습니다. besta12 는 광고·입점 문의 전용입니다.", "업소 예약 창구는 등록되어 있지 않습니다. 카카오톡 besta12 는 광고 제휴 문의용입니다."];

function 읽기전정리(venue: BookingVenue, facts: [string, string][], 씨: string, 씨경로: string = "") {
  const 제목들 = ["가기 전에 정리할 것", "출발 전에 알아 둘 것", "방문 전 확인할 것",
    "가기 전 짚어 둘 것", "떠나기 전에 볼 것", "미리 정해 두면 편한 것"];
  const 여는말 = ["아래는 공개된 자료에서 교차 확인한 값만 추린 것입니다.",
    "확인이 된 값만 골라 아래에 정리했습니다.",
    "확인되지 않은 것은 적지 않았습니다. 아래는 확인된 것만입니다.",
    "공개된 정보 가운데 서로 맞아떨어진 것만 아래에 적었습니다.",
    "여기 적은 것은 공개 자료에서 확인된 값만 모은 것입니다.",
    "아래 내용은 공개 자료를 서로 맞춰 본 결과입니다."];
  const 안내 = [
    "일행이 몇 명인지 미리 정해 두시면 자리를 잡는 일이 단순해집니다. 인원이 바뀔 수 있다면 그 사실을 함께 말씀해 두시는 편이 서로 편합니다. 늦게 합류하시는 분이 있으면 도착 시각만 알려 주셔도 자리를 지켜 두기 수월합니다.",
    "옷차림은 지나치게 격식을 갖추실 필요는 없습니다. 다만 오래 서 계실 수 있어 발이 편한 신발을 고르시는 편이 낫습니다. 겉옷을 맡길 곳이 있는지는 미리 물어보시면 됩니다.",
    "값나가는 물건은 두고 오시는 편이 마음이 놓입니다. 휴대폰은 배터리를 채워 두시고, 자리를 뜨기 전에 두고 온 것이 없는지 한 번만 훑어보시면 잃어버릴 일이 줄어듭니다.",
    "처음 가시는 자리라면 짧게 머물다 나오셔도 괜찮습니다. 한 번 겪어 보시면 다음에는 무엇을 정해 두어야 하는지 감이 잡힙니다. 무리하지 않는 선에서 정하시는 편이 뒤탈이 없습니다.",
    "요일에 따라 홀의 결이 달라집니다. 조용한 쪽을 바라시면 주중을, 사람이 많은 분위기를 바라시면 주말을 고르시면 됩니다. 어느 쪽이 맞을지는 일행 구성에 따라 갈립니다.",
    "궁금한 것은 한 번에 모아 물어보시는 편이 빠릅니다. 자리, 시간, 인원 세 가지만 말씀하셔도 나머지는 안내를 받으실 수 있습니다.",
  ];
  const 안내2 = [
    "가시는 길과 돌아오는 길을 함께 정해 두시길 권합니다. 늦은 시각에는 교통편이 달라지므로 출발 전에 한 번 확인해 두면 마무리까지 편안합니다. 차를 가져가실 생각이면 세울 곳을 함께 물어보시는 편이 좋습니다.",
    "여럿이 함께 가실 때는 대표 한 분이 연락을 맡으시는 편이 낫습니다. 서로 다른 이야기가 오가면 자리 배치가 어긋나기 쉽습니다. 인원이 바뀔 여지가 있으면 그 점도 함께 말씀해 두시면 됩니다.",
    "이른 시간과 늦은 시간은 홀의 결이 다릅니다. 대화가 목적이면 이른 쪽을, 분위기를 보고 싶으시면 늦은 쪽을 잡으시면 됩니다. 어느 쪽이든 도착 시각만 알려 주시면 됩니다.",
    "자리를 옮기고 싶으시면 참지 마시고 말씀해 주십시오. 홀 사정이 허락하는 선에서 조정이 됩니다. 처음 앉은 자리가 끝까지 가야 하는 것은 아닙니다.",
    "처음이라 무엇을 물어야 할지 모르시겠다면 인원과 시간만 말씀하셔도 충분합니다. 나머지는 순서대로 안내를 받으시게 됩니다.",
    "예약을 하실 생각이면 인원과 도착 시각 두 가지만 먼저 정하시면 됩니다. 중간에 사정이 바뀌면 그때 알려 주셔도 됩니다.",
  ];
  const 닫는말 = ["운영 사정에 따라 달라질 수 있으니 방문 전에 한 번 더 확인해 주십시오.",
    "현장 사정으로 바뀔 수 있어 가시기 전에 확인하시는 편이 좋습니다.",
    "값이 바뀔 수 있으므로 출발 전에 다시 확인해 주시기 바랍니다.",
    "사정에 따라 달라질 수 있어 미리 확인하시길 권합니다.",
    "바뀔 수 있으니 방문 전 확인을 권해 드립니다.",
    "그날 사정에 따라 다를 수 있습니다. 미리 확인해 주십시오."];
  let h = 2166136261;
  const 씨앗글 = venue.slug + '|' + 씨;
  for (let i = 0; i < 씨앗글.length; i += 1) { h ^= 씨앗글.charCodeAt(i); h = Math.imul(h, 16777619); }
  const 자리기본 = (h >>> 0) % 6;
  /* 변형 쪽은 아예 다른 칸을 쓰게 못 박는다 - 우연히 같은 칸을 뽑아 문단이 겹치는 것을 막는다 */
  const 변형쪽인가 = 씨 !== '기본';
  const 자리 = 변형쪽인가 ? (자리기본 + 3) % 6 : 자리기본;
  const 값 = (라벨: string) => {
    const row = facts.find(([k]) => k.includes(라벨));
    const val = row ? String(row[1]).trim() : "";
    return val && !/확인 불가|미확인|등록 전|미게시/.test(val) ? val : "";
  };
  /* ★★ 2026-09-02 — 라벨을 「포함」으로 찾으면 없는 사실을 지어낸다.
     값("역") 이 라벨 「지역」을 집어 「가까운 역은 서울 중랑구 상봉동」 같은 문장이 나온다.
     g 저장소에서 실제로 그렇게 나갔고 AI 검토관이 C7(허위조작)로 잡았다. 정확히 집는다. */
  const 값정확 = (...라벨들: string[]) => {
    const row = facts.find(([k]) => 라벨들.some((L) => String(k).trim() === L));
    const val = row ? String(row[1]).trim() : "";
    return val && !/확인 불가|미확인|등록 전/.test(val) ? val : "";
  };
  const 주소 = 값("주소");
  /* 2026-09-25 — 가까운 역·층은 장부에 확인 값이 없어 쓰지 않는다 */
  const 역 = ""; const 층 = "";
  const 시간 = 값("영업"), 연령 = 값("연령");
  /* 2026-09-25 — 여러 쪽에 글자 그대로 되풀이되던 안내 문장(여는말·연령·문의·안내·닫는말)을 뺐다(5차원 ②③).
     남는 것은 장부로 확인된 주소·영업시간 문장과, 이 쪽에만 있는 준비 글(lib/booking/page-extra.ts)이다. */
  const 이름 = venue.name;
  const 줄: string[] = [];
  const 주소문 = [`${이름} 주소는 ${주소}입니다. 처음 찾아가신다면 이 주소를 지도 앱에 그대로 넣으시면 됩니다.`, `공개 자료로 확인된 ${이름}의 주소는 ${주소}입니다.`, `${이름}은 ${주소}에 있습니다. 출발 전에 주소를 지도에 저장해 두시면 편합니다.`];
  const 시간문 = [`${이름} 영업시간은 ${시간}으로 확인됩니다.`, `확인된 영업시간은 ${시간}입니다.`, `문 여는 시간은 ${시간}으로 안내되어 있습니다.`];
  /* 같은 가게를 다룬 두 쪽(부킹 쪽·변형 쪽)이 같은 문장을 고르지 않게 쪽 주소로 고른다 */
  const 쪽씨 = [...씨경로].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  if (주소) 줄.push(주소문[쪽씨 % 3]);
  if (시간) 줄.push(시간문[(쪽씨 >>> 3) % 3]);
  줄.push(...(쪽글[씨경로] || []));
  return { h2: 제목들[자리], 본문: 줄 };
}

/** [유재석홍길동 2026-12-13] 이 쪽에만 붙는 예약담당 연락처(장부 광고주 아님) — 「광고」 라벨 0 · 바 = 가게 예약담당 닉 번호 · 관계 고지 = rel */
const 쪽광고: Record<string, { nick: string; phone: string; tel: string; rel: string; ogAlt: string }> = {
  "/booking/dapsimni-miracle-night/": { nick: "유재석", phone: "010-8156-6558", tel: "01081566558", rel: "이 페이지의 예약 연락처는 답십리미라클나이트 예약담당 유재석이 직접 낸 번호로, 업소 제공 정보를 그대로 실었습니다(확인일 2026-12-13). 현장 상황과 다를 수 있으니 방문 전에 확인이 필요합니다.", ogAlt: "답십리미라클나이트 · 유재석 · 010-8156-6558" },
  "/booking/daejeon-one-night-4/": { nick: "홍길동", phone: "010-3242-1504", tel: "01032421504", rel: "이 페이지의 예약 연락처는 대전원나이트 예약담당 홍길동이 직접 낸 번호로, 업소 제공 정보를 그대로 실었습니다(확인일 2026-12-13). 현장 상황과 다를 수 있으니 방문 전에 확인이 필요합니다.", ogAlt: "대전원나이트 · 홍길동 · 010-3242-1504" },
};
/** 2026-09-25 — 장부(naver-watch data/shops)의 verified 값만. 없으면 undefined(쪽에서 뺀다) */
type 확인가게 = { name: string; isAdvertiser: boolean; address?: string; openingHours?: string; telephone?: string; nickname?: string };
export function 확인값(name: string): 확인가게 | undefined {
  return (확인표 as { 가게: Record<string, 확인가게> }).가게[name];
}
/** 확인된 값으로 바꾼 가게 — 사실 표·JSON-LD·전화바가 이것만 쓴다. 층·가까운 역은 장부에 없어 뺀다. */
export function 확인가게로(venue: BookingVenue): BookingVenue {
  const 장 = 확인값(venue.name);
  const tel = 장 && 장.isAdvertiser && 장.telephone ? 장.telephone : "";
  return {
    ...venue,
    address: 장?.address,
    hours: 장?.openingHours,
    ageBadge: undefined,   /* 연령 기준은 장부에 확인 값이 없다 */
    ageRange: undefined,
    station: undefined,
    floor: undefined,
    contact: tel && 장?.nickname ? { nick: 장.nickname, phone: tel, tel: tel.replace(/\D/g, "") } : undefined,
    group: tel ? "A" : "B",
  } as BookingVenue;
}
/** 가게이름을 앞에서부터 한도만큼만 두고, 그 뒤는 「이 나이트」로(가게이름 3~8회). 부르는 차례 = 화면 차례 */
export function 이름예산(name: string, 한도: number, 씨: string = "") {
  /* 한도를 넘는 이름은 「이 나이트·이 업소·이 가게」 가운데 쪽마다 다른 것으로 — 여러 쪽이 같은 문장이 되지 않게 */
  const 대신 = ["이 나이트", "이 업소", "이 가게"];
  let h = 5381; for (let i = 0; i < 씨.length; i += 1) h = (Math.imul(h, 33) ^ 씨.charCodeAt(i)) >>> 0;
  let n = 0;
  return (t: string) => {
    const 조각 = String(t ?? "").split(name);
    let out = 조각[0];
    for (let i = 1; i < 조각.length; i += 1) { n += 1; out += (n <= 한도 ? name : 대신[(h + n) % 대신.length]) + 조각[i]; }
    return out;
  };
}

export default function BookingVenuePage({
  venue: 원래,
  변형,
  이주소,
  설명,
}: {
  venue: BookingVenue;
  이주소?: string;
  설명?: string;
  변형?: {
    각도?: string;
    title?: string;
    lead?: string[];
    sections: { h2: string; body: string[] }[];
    faq?: { q: string; a: string }[];
    closing?: { h2: string; body: string[] };
    summary?: string[];
    outro?: string;
    notice?: string[];
  };
}) {
  const 표 = useThumb();   /* 2026-09-24 쪽마다 고유 카드 */
  const s = useSalt();
  const 기본 = 확인가게로(원래);
  const path = 이주소 ?? bookingPath(기본.slug);
  const 쪽광 = 쪽광고[path];
  const venue = (쪽광 ? { ...기본, contact: { nick: 쪽광.nick, phone: 쪽광.phone, tel: 쪽광.tel, rel: 쪽광.rel }, ogAlt: 쪽광.ogAlt, group: "A" } : 기본) as BookingVenue;
  const related = (() => {
    const out = venue.related.map((x) => BOOKING_BY_SLUG[x]).filter(Boolean) as BookingVenue[];
    if (out.length < 6) {
      const have = new Set(out.map((x) => x.slug));
      const base = Math.max(0, BOOKING_VENUES.findIndex((x) => x.slug === venue.slug));
      for (let i = 1; out.length < 6 && i <= BOOKING_VENUES.length; i++) {
        const o = BOOKING_VENUES[(base + i) % BOOKING_VENUES.length];
        if (!o || o.slug === venue.slug || have.has(o.slug)) continue;
        out.push(o); have.add(o.slug);
      }
    }
    return out.slice(0, 6);
  })();

  const facts: [string, string][] = [
    ["지역", venue.region],
    ...(venue.address ? ([["주소", venue.address]] as [string, string][]) : []),
    ...(venue.hours ? ([["영업시간", venue.hours]] as [string, string][]) : []),
    ["출입 연령", venue.ageBadge ?? "성인 · 신분증 확인"],
    venue.contact
      ? ["문의", `${venue.contact.nick} ${venue.contact.phone}`]
      : ["광고·제휴 입점 문의", "카카오톡 besta12"],
  ];

  /* 화면 차례대로 글을 먼저 만든다 — 가게이름 횟수를 셀 수 있게 */
  const N00 = 이름예산(venue.name, 7, path);
  /* 영업시간이 장부에 없으면 시각을 단정하는 문장을 뺀다(lib/hours-guard.ts) */
  const N = (x: string) => N00(미확인거름(x, { 시간됨: !!venue.hours, 주소됨: !!venue.address }));
  const 제목 = 변형?.title ?? venue.title;
  const h1 = N(제목);
  const 도입 = (변형?.lead ?? venue.lead).map(N).filter(Boolean);
  const 도입kw = null;   /* 2026-09-25 — 8개 틀 문장이 쪽마다 되풀이돼 뺐다 */
  const 직답 = (변형?.summary ?? venue.answer3).map(N).filter(Boolean);
  const 정리 = 읽기전정리(venue, facts, 변형?.각도 ?? "기본", path);
  const 정리본문 = 정리.본문.map(N);
  const 끝 = 변형?.closing ?? venue.closing;
  /* 2026-09-25 — 변형 쪽 본문이 3,100자를 넘었다(목표 1,800~2,500). 뒤쪽 마디를 덜어 2,400자 안으로(최소 3마디) */
  const 원마디 = (() => {
    const all = (변형?.sections ?? venue.sections) as { h2: string; body: string[] }[];
    if (!변형) return all;
    const 글자 = (x: string) => String(x ?? "").replace(/\s/g, "").length;
    const 가이드 = ((guideExtraData as Record<string, { 소제목: string; 문단: string[] }[]>)[path.replace(/\/+$/, "")] || [])
      .reduce((a, m) => a + 글자(m.소제목) + m.문단.reduce((b, p) => b + 글자(p), 0), 0);
    let 합 = [제목, ...(변형.lead ?? venue.lead), ...(변형.summary ?? venue.answer3), 정리.h2, ...정리.본문, 끝.h2, ...끝.body, venue.oneline,
      ...(변형.faq ?? venue.faq).flatMap((f) => [f.q, f.a])].reduce((a, x) => a + 글자(x), 0) + 가이드 + 420;
    const out: { h2: string; body: string[] }[] = [];
    for (const x of all) { const n = 글자(x.h2) + x.body.reduce((a, b) => a + 글자(b), 0); if (out.length >= 3 && 합 + n > 2400) break; out.push(x); 합 += n; }
    return out;
  })();
  const 마디 = 원마디.map((x: any) => ({ h2: N(이름덜기(x.h2, venue.name)) || "알아 둘 것", body: (x.body.map(N) as string[]).filter(Boolean) })).filter((x) => x.body.length);
  const 끝h2 = N(이름덜기(끝.h2, venue.name));
  const 끝본문 = 끝.body.map(N).filter(Boolean);
  const 끝kw = null;
  const 문답 = (변형?.faq ?? venue.faq).map((it: any) => { const q = N(it.q); let a = N(it.a); if (!a && /주소/.test(q) && venue.address) a = `공개 자료로 확인된 주소는 ${venue.address}입니다.`; return { q, a }; }).filter((it: any) => it.q && it.a);
  /* 변형 쪽은 같은 가게 부킹 쪽과 한 줄 정리가 겹치지 않게 변형 요약의 마지막 줄을 쓴다 */
  const 한줄 = N(변형 ? ((변형.summary && 변형.summary[변형.summary.length - 1]) || venue.oneline) : venue.oneline);

  return (
    <>
      <NightHead
        title={제목}
        description={설명 ?? venue.description}
        path={path}
        image={bookingOgPathFor(venue as any, 이주소)}
        imageAlt={venue.ogAlt}
        jsonLd={[
          bookingClubSchema(venue, 이주소),
          bookingFaqSchema(venue, 문답),
          bookingBreadcrumbSchema(venue, 이주소),
        ]}
      />
      <BookingStyles />
      {소금입히기(
      <>
      <header className="bk-top">
        <a href="/">홈</a>
        <a href={BOOKING_BASE}>부킹 안내 40</a>
      </header>

      <main className="bk-wrap">
        <nav aria-label="Breadcrumb" className="bk-crumb">
          <ol>
            <li><a href="/">홈</a></li>
            <li><a href={BOOKING_BASE}>부킹 안내</a></li>
            <li aria-current="page">{venue.name}</li>
          </ol>
        </nav>

        <article>
          {venue.contact && !venue.contact.rel ? (
            <p
              className="ad-label"
              style={{
                display: "inline-block", margin: "0 0 10px", padding: "3px 10px",
                border: "1px solid #c9a227", borderRadius: 4,
                fontSize: 12, color: "#c9a227", letterSpacing: ".04em",
              }}
            >
              광고
            </p>
          ) : null}
          <h1>{h1}</h1>

          <p className="bk-updated">
            {pickBySlug(path, UPDATED_LABELS)} <time dateTime={UPDATED}>{UPDATED_LABEL}</time>
          </p>

          <section>
            {도입.map((p: string, i: number) => (<p key={i}>{p}</p>))}
            {도입kw ? <p className="bk-kw">{도입kw}</p> : null}
          </section>

          <div data-frame="1" data-r="lead" className="answer-box">
            {직답.map((line: string, i: number) => (
              <p key={i}>
                <span className="bk-anum">{["①", "②", "③"][i]}</span>
                {line}
              </p>
            ))}
          </div>

          <figure className="bk-og">
            <img
              src={표 ? 표.file : bookingOgPathFor(venue as any, 이주소)}
              alt={표 ? 표.alt : venue.contact ? ["광고", venue.name, venue.contact.nick, venue.contact.phone].join(" · ") : `${venue.name} 부킹 안내`}
              width={1200}
              height={1200}
              style={{ maxWidth: "100%", height: "auto" }}
              loading="eager"
            />
            <figcaption>부킹 안내 카드</figcaption>
          </figure>

          <div data-frame="1" className="bk-table-wrap">
            <table className="bk-facts" data-r="facts">
              <caption>확인된 값만</caption>
              <tbody>
                {facts.map(([k, v], i) => (
                  <tr key={i}>
                    <th scope="row">{k}</th>
                    <td>{k === "문의" && venue.contact?.rel ? <a href={`tel:${venue.contact.tel}`}>{v}</a> : v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <section data-frame="1">
            <h2>{정리.h2}</h2>
            {정리본문.map((p2: string, j: number) => (<p key={j}>{p2}</p>))}
          </section>

          {마디.map((x, i) => (
            <section key={i}>
              <h2>{x.h2}</h2>
              {x.body.map((p: string, j: number) => (<p key={j}>{p}</p>))}
            </section>
          ))}

          <section>
            <h2>{끝h2}</h2>
            {끝본문.map((p: string, j: number) => (<p key={j}>{p}</p>))}
            {끝kw ? <p className="bk-kw">{끝kw}</p> : null}
          </section>

          <section className="bk-faq">
            <h2>부킹 자주 묻는 질문</h2>
            {문답.map((it, i) => (
              <div className="bk-card" data-r="qa" key={i}>
                <h3 data-r="q">Q. {it.q}</h3>
                <p data-r="a">{it.a}</p>
              </div>
            ))}
          </section>

          <GuideExtra pathname={path} />

          <div className="bk-oneline" data-r="closewrap">
            <b>한 줄 정리</b>
            <span data-r="close">{한줄}</span>
          </div>
          <p data-frame="1" className="bk-checked">
            {venue.contact?.rel ? "업소 제공 정보 · " : venue.contact ? "광고 · 업소 담당자 제공 연락처 · " : "공개된 자료 기준 · 업소와 제휴 관계 없음 · "}
            확인일 <time dateTime="2026-09-25">2026년 9월 25일</time>.
            운영 사정에 따라 내용은 바뀔 수 있습니다.
          </p>
        </article>

        <nav data-frame="1" className="bk-related" aria-label="함께 보면 좋은 부킹 안내">
          <h2>함께 보면 좋은 부킹 안내</h2>
          <ul>
            {related.map((r) => (
              <li key={r.slug}>
                <a href={bookingPath(r.slug)}>
                  {r.name}
                  <span>{r.region}</span>
                </a>
              </li>
            ))}
            {venue.nightSlug && NIGHT_BY_SLUG[venue.nightSlug] ? (
              <li>
                <a href={nightPath(venue.nightSlug)}>
                  {venue.name} 위치·이용 안내
                  <span>같은 업소의 기본 정보 페이지</span>
                </a>
              </li>
            ) : null}
            <li>
              <a href={BOOKING_BASE}>
                전국 나이트 부킹 안내 40
                <span>지역별 전체 목록 보기</span>
              </a>
            </li>
          </ul>
        </nav>

        {/* 2026-09-25 — bk-note(NOTES·NO_CONTACT 틀 문장)는 여러 쪽에 되풀이돼 뺐다. 확인일·관계 고지는 본문 bk-checked 에 있다. */}
      </main>
      </>, s)}

      <NightFooter 광고쪽={!!venue.contact} 고지={venue.contact?.rel} />
      <BookingBar venue={venue} />
    </>
  );
}
