"use client";

import { useEffect } from "react";
import { won } from "./money";
import { useStored } from "./useStored";

const en = {
  tagline: "Split the bill to the exact won.",
  switchTo: "한국어",
  quick: "Quick Split",
  cashier: "Cashier Mode",
  billTotal: "Bill total",
  people: "People",
  fewer: "Fewer people",
  more: "More people",
  person: (n: number) => `Person ${n}`,
  me: "Me",
  isMe: (n: number) => `Person ${n} is me`,
  card: (n: number) => `Card ${n}`,
  eachPays: "Each person pays",
  total: "Total",
  quickEmpty: "Enter the bill total to see everyone's share.",
  cashierHelp: "Enter what each person ordered. Tap the circle next to your own row.",
  orderOf: (n: number) => `Person ${n}'s order`,
  addPerson: "Add person",
  removePerson: (n: number) => `Remove person ${n}`,
  sharedDish: (n: number) => `Shared dish ${n}`,
  removeDish: (n: number) => `Remove shared dish ${n}`,
  whoShared: "Who shared it",
  sharedBy: (p: number, d: number) => `Person ${p} shared dish ${d}`,
  addShared: "Add shared dish",
  pickEaters: (n: number) => `Tick who shared dish ${n}.`,
  extra: "Service charge or fee",
  discount: "Discount",
  extraAmount: "Service charge or discount amount",
  chargeEach: "Charge each card",
  tapToMark: "Tap a slip when that card is charged.",
  paid: "PAID",
  copy: "Copy for the group chat",
  copied: "Copied",
  summary: (total: number) => `FairBite split: total ${won(total)}`,
  budget: "My budget",
  notSet: "not set",
  budgetPrivate: "Saved only on this phone. Never uploaded or shown to anyone.",
  budgetAmount: "My budget in won",
  clear: "Clear",
  within: (left: number) => `Within your budget. ${won(left)} left.`,
  over: (by: number) => `${won(by)} over your budget.`,
  whatIfTitle: "Thinking of ordering more?",
  whatIfHelp: "Check privately before you say yes. Nothing here is added to the bill.",
  dishPrice: "Price of the extra dish",
  everyone: "Shared by everyone",
  justMe: "Just me",
  wouldBe: (share: number) => `Your share would become ${won(share)}.`,
  setBudgetFirst: "Set your budget above to check it against your limit.",
  footer: "Your budget stays on this phone. Nothing you type is sent to a server.",
  source: "Source on GitHub",
};

type Strings = typeof en;

const ko: Strings = {
  tagline: "원 단위까지 정확한 더치페이.",
  switchTo: "English",
  quick: "N분의 1",
  cashier: "계산대 모드",
  billTotal: "총 금액",
  people: "인원",
  fewer: "인원 줄이기",
  more: "인원 늘리기",
  person: (n) => `${n}번`,
  me: "나",
  isMe: (n) => `${n}번이 나`,
  card: (n) => `카드 ${n}`,
  eachPays: "1인당",
  total: "합계",
  quickEmpty: "총 금액을 입력하면 1인당 금액이 나와요.",
  cashierHelp: "각자 주문한 금액을 입력하고, 내 줄 옆의 동그라미를 눌러 주세요.",
  orderOf: (n) => `${n}번 주문 금액`,
  addPerson: "사람 추가",
  removePerson: (n) => `${n}번 삭제`,
  sharedDish: (n) => `같이 먹은 메뉴 ${n}`,
  removeDish: (n) => `같이 먹은 메뉴 ${n} 삭제`,
  whoShared: "같이 먹은 사람",
  sharedBy: (p, d) => `메뉴 ${d}: ${p}번`,
  addShared: "같이 먹은 메뉴 추가",
  pickEaters: (n) => `같이 먹은 사람을 선택해 주세요 (메뉴 ${n}).`,
  extra: "봉사료·배달비",
  discount: "할인",
  extraAmount: "봉사료 또는 할인 금액",
  chargeEach: "카드별 결제 금액",
  tapToMark: "결제가 끝난 카드는 눌러서 표시하세요.",
  paid: "결제완료",
  copy: "단톡방에 공유할 내용 복사",
  copied: "복사됨",
  summary: (total) => `FairBite 정산: 합계 ${won(total)}`,
  budget: "내 예산",
  notSet: "미설정",
  budgetPrivate: "이 휴대폰에만 저장돼요. 업로드되거나 다른 사람에게 보이지 않아요.",
  budgetAmount: "내 예산 (원)",
  clear: "지우기",
  within: (left) => `예산 안이에요. ${won(left)} 남았어요.`,
  over: (by) => `예산보다 ${won(by)} 많아요.`,
  whatIfTitle: "더 시킬까 고민 중이라면?",
  whatIfHelp: "대답하기 전에 몰래 확인해 보세요. 여기 입력한 건 계산에 들어가지 않아요.",
  dishPrice: "추가 메뉴 가격",
  everyone: "다 같이",
  justMe: "나만",
  wouldBe: (share) => `그러면 내 몫: ${won(share)}`,
  setBudgetFirst: "위에서 예산을 설정하면 한도와 비교해 드려요.",
  footer: "예산은 이 휴대폰에만 저장돼요. 입력한 내용은 서버로 전송되지 않아요.",
  source: "GitHub 소스 코드",
};

export type Lang = "en" | "ko";
const dict: Record<Lang, Strings> = { en, ko };

/** The chosen language, saved on this phone like the budget. */
export function useLang() {
  const [raw, setRaw] = useStored("fairbite.lang");
  const lang: Lang = raw === "ko" ? "ko" : "en";
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  return { lang, t: dict[lang], setLang: (l: Lang) => setRaw(l) };
}
