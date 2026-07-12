/**
 * 20단계 상품기획/홍보 워크플로우 정의.
 * 원본 오더 문서(클릭메이트 셀럽 라이브커머스 기획서)의 0~19번 항목을
 * 1~20단계로 그대로 매핑했다.
 *
 * field.type: 'text' | 'textarea' | 'date' | 'time' | 'number' | 'select'
 * field.required: true면 완료 버튼 활성화 조건에 포함
 * step.fileUpload: { required, label, multiple, promo }
 *   - promo:true 인 단계의 업로드 파일은 최종 ZIP의 홍보물/ 폴더에도 복사된다
 * step.checkpoint: { label, bundleFrom, bundleTo } 이전 단계 묶음을 압축 다운로드하는 버튼을 표시
 * step.completeLabel: 완료 버튼에 표시할 문구(기본 "완료")
 * step.final: true면 완료 시 전체 최종 ZIP(기획서+홍보물) 생성
 */

const STEPS = [
  {
    id: 1,
    title: '프로젝트 개요 및 기본정보',
    source: '오더 0. 미션 개요',
    guide: `이 프로그램은 셀럽 라이브커머스(<a href="https://player.clickmate.kr/" target="_blank" rel="noopener">클릭메이트</a>) 방송 1건을 기획부터 정산까지 20단계로 진행합니다.
      각 단계의 가이드를 확인하고, 필요한 내용을 입력하거나 파일을 업로드한 뒤 <b>완료</b> 버튼을 눌러야 다음 단계로 넘어갈 수 있습니다.
      아래에 입력하는 <b>셀러명 / 방송예정일 / 컨셉명</b>은 이후 모든 다운로드 파일의 이름에 그대로 사용되니 정확히 입력해 주세요.`,
    fields: [
      { id: 'sellerName', type: 'text', label: '셀러(셀럽) 이름', required: true, placeholder: '예: 이경실' },
      { id: 'broadcastDate', type: 'date', label: '방송 예정일', required: true },
      { id: 'conceptName', type: 'text', label: '방송 컨셉명', required: true, placeholder: '예: 여름 특가 대방출' },
      { id: 'missionMemo', type: 'textarea', label: '이번 프로젝트 목표/메모', placeholder: '예: 매출 목표 3,500만원, 신규 단골 200명 확보 등' },
    ],
    fileUpload: { required: false, label: '참고자료(선택)', multiple: true },
  },
  {
    id: 2,
    title: '클릭메이트 플랫폼 접근 확인',
    source: '오더 1. 송출 업무',
    guide: `<a href="https://player.clickmate.kr/" target="_blank" rel="noopener">클릭메이트(player.clickmate.kr)</a>에 접속해 셀러 어드민 계정으로 로그인하고,
      상품 업로드·방송 예약·발주서 조회 권한이 있는지 확인하세요.`,
    fields: [
      { id: 'accessLevel', type: 'select', label: '접근 권한', required: true, options: ['관리자', '셀러 어드민', '미확인'] },
      { id: 'accessMemo', type: 'textarea', label: '확인 메모', placeholder: '로그인 계정, 권한 범위, 이슈 등' },
    ],
    fileUpload: { required: false, label: '접근 확인 스크린샷(선택)', multiple: true },
  },
  {
    id: 3,
    title: '셀럽 캐스팅',
    source: '오더 2. 셀럽 캐스팅',
    guide: `현재 보유 셀럽: 이경실(코미디언), 손수아, 김지윤(찌윤픽), 강예빈(예비너스), 이시유(씨유어게인),
      이태승(떴다리), 밴쯔(밴쯔의 단골방), 서혜진(지니홀릭), 박정진.
      이번 방송에 출연할 셀럽과 채널명을 확정하고, 신규 캐스팅이나 계약 변경 사항이 있으면 함께 기록하세요.`,
    fields: [
      { id: 'castCelebs', type: 'textarea', label: '이번 방송 출연 셀럽 및 채널명', required: true },
      { id: 'castChanges', type: 'textarea', label: '신규 캐스팅/계약 변경 사항(있다면)' },
    ],
    fileUpload: { required: false, label: '계약서/프로필 자료(선택)', multiple: true },
  },
  {
    id: 4,
    title: '상품군 선정',
    source: '오더 3. 상품군 선정',
    guide: `<a href="https://docs.google.com/spreadsheets/d/1zVMM776_JGkwUexODCyaCUX9jqhyWCOlwBDOg3Eb91w/edit" target="_blank" rel="noopener">상품공급표(구글시트)</a>를 참고해
      공급 가능한 제품들을 카테고리(상품군)로 나누세요.`,
    fields: [
      { id: 'categoryList', type: 'textarea', label: '선정한 상품군 카테고리 목록', required: true },
    ],
    fileUpload: { required: true, label: '상품군 분류표(엑셀/CSV)', multiple: false },
  },
  {
    id: 5,
    title: '상품 150개 리스트업',
    source: '오더 4. 상품 공급',
    guide: `상품군 안에서 유명한 제품, 이슈가 된 제품(뉴스·SNS 참고), 공급가와 판매가의 편차가 큰 제품을 <b>150가지</b>로 추리고 조합하세요.
      엑셀 시트에서 노란색으로 표시한 항목은 마진이 거의 없는 미끼상품입니다.`,
    fields: [
      { id: 'totalProducts', type: 'number', label: '총 추린 상품 수', required: true, placeholder: '150' },
      { id: 'baitProducts', type: 'number', label: '미끼상품 수', required: true, placeholder: '5' },
      { id: 'productSummary', type: 'textarea', label: '상품 구성 요약' },
    ],
    fileUpload: { required: true, label: '상품 리스트(엑셀)', multiple: false },
  },
  {
    id: 6,
    title: '상품 기획 (소구점·대본·객단가 조합)',
    source: '오더 5. 상품 기획',
    guide: `추려진 제품마다 소구점/특장점을 정리하고, 제품당 약 1분 내외의 소구점 대본을 작성하세요.
      단골 1명당 객단가 <b>10만원</b>이 나오도록 고마진 상품과 미끼상품(방송당 5개 이상)을 조합해야 합니다.`,
    fields: [
      { id: 'targetAOV', type: 'number', label: '목표 객단가(원)', required: true, placeholder: '100000' },
      { id: 'aovStrategy', type: 'textarea', label: '객단가 조합 전략', required: true },
    ],
    fileUpload: { required: true, label: '소구점 대본 문서', multiple: true },
  },
  {
    id: 7,
    title: '릴스 기획/제작',
    source: '오더 6. 릴스 기획',
    guide: `인스타/유튜브/틱톡/쓰레드에서 가장 이슈가 된 릴스·숏츠를 조사해 URL을 정리하고,
      우리 셀럽과 어떻게 접목할지 시나리오를 작성하세요. 방송 1건당 15초짜리 홍보 릴스 <b>2개</b>를 만듭니다.`,
    fields: [
      { id: 'referenceReels', type: 'textarea', label: '참고한 이슈 릴스 URL 목록', required: true, placeholder: '패러디할 원본 영상 링크를 줄바꿈으로 나열' },
      { id: 'reelsScenario', type: 'textarea', label: '릴스 시나리오(2개분: 시작/자막/컷 구성)', required: true },
    ],
    fileUpload: { required: true, label: '릴스 영상(2개, 촬영본/편집본)', multiple: true, promo: true },
  },
  {
    id: 8,
    title: '홍보 및 광고 진행',
    source: '오더 7. 홍보/광고',
    guide: `몰테일, 뽐뿌, 맘카페, 부스팅 광고 등 채널별로 어떤 홍보가 가장 유입이 많을지 정리하세요.
      단골 맺기는 번거로운 허들이므로, 수행 후 보상을 지급하는 유인책도 함께 기획해야 합니다. 미끼상품(노란색 표시)을 홍보에 적극 활용하세요.`,
    fields: [
      { id: 'promoChannels', type: 'textarea', label: '채널별 홍보 계획(몰테일/뽐뿌/맘카페/부스팅 등)', required: true },
      { id: 'loyaltyIncentive', type: 'textarea', label: '단골가입 허들 보상안', required: true },
    ],
    fileUpload: { required: false, label: '광고 소재(선택)', multiple: true, promo: true },
  },
  {
    id: 9,
    title: '출연 스케줄 확정',
    source: '오더 8. 출연 스케줄',
    guide: `휴일/공휴일을 제외하고 <b>7월 16일 이후</b> 방송부터 스케줄을 짭니다.
      목표는 일간 매출 3,500만원. 하루 방송을 1건으로 할지 2건으로 할지 정하고, 기존/신규 셀럽 변동사항을 반영하세요.`,
    fields: [
      { id: 'scheduleStart', type: 'date', label: '방송 시작일(7/16 이후)', required: true },
      { id: 'dailyCount', type: 'select', label: '일 방송 건수', required: true, options: ['1건', '2건'] },
      { id: 'scheduleMemo', type: 'textarea', label: '스케줄 메모(셀럽 변동사항 등)' },
    ],
    fileUpload: { required: false, label: '스케줄표(선택)', multiple: false },
  },
  {
    id: 10,
    title: '셀럽 설명자료(타당성 리포트)',
    source: '오더 9. 셀럽 설명',
    guide: `짜놓은 스케줄이 계절/공휴일/기념일(어린이날, 어버이날, 초복·중복·말복, 보름달 등)과 어떻게 부합하는지,
      어떤 특별 협조를 얻어냈는지 설명하는 설득 대본을 작성하세요. 이 내용은 리포트로 다운받아 셀럽 측에 전달합니다.`,
    fields: [
      { id: 'seasonalTieIn', type: 'textarea', label: '관련 기념일/시즌 이슈', required: true },
      { id: 'persuasionScript', type: 'textarea', label: '셀럽 설득 대본', required: true },
    ],
    fileUpload: { required: false, label: '참고자료(선택)', multiple: true },
  },
  {
    id: 11,
    title: '방송 예약',
    source: '오더 10. 방송 예약',
    guide: `클릭메이트 내에서 며칠, 몇 시, 몇 명 제한으로 방송을 예약할지 명확히 확정하세요.`,
    fields: [
      { id: 'reserveDate', type: 'date', label: '예약 방송일', required: true },
      { id: 'reserveTime', type: 'time', label: '방송 시각', required: true },
      { id: 'reserveCapacity', type: 'number', label: '참여 정원(제한 인원)', required: true },
    ],
    fileUpload: { required: false, label: '예약 확인 캡처(선택)', multiple: false },
  },
  {
    id: 12,
    title: '포스터 제작',
    source: '오더 11. 포스터 제작',
    guide: `클릭메이트 카카오 알림에 들어갈 포스터를 방송 컨셉에 맞춰 제작하세요.
      셀럽 얼굴과 컨셉을 살리고, 큰 제목과 부제목, 자극적이지만 명확한 설명 문구를 넣은 뒤 PNG로 만들어 업로드하세요.`,
    fields: [
      { id: 'posterTitle', type: 'text', label: '포스터 제목', required: true },
      { id: 'posterSubtitle', type: 'text', label: '포스터 부제목', required: true },
      { id: 'posterBody', type: 'textarea', label: '포스터 본문 문구' },
    ],
    fileUpload: { required: true, label: '포스터 PNG', multiple: true, promo: true },
  },
  {
    id: 13,
    title: '상품 업로드',
    source: '오더 12. 상품 업로드',
    guide: `방송에 선정한 제품들을 클릭메이트 업로드 양식에 맞춰 가공하고, 셀러 어드민에서 직접 업로드하세요.`,
    fields: [
      { id: 'uploadMemo', type: 'textarea', label: '업로드 완료 상품 목록/메모', required: true },
    ],
    fileUpload: { required: true, label: '업로드 완료 확인(캡처/엑셀)', multiple: true },
  },
  {
    id: 14,
    title: 'CS 가이드 제작 · 방송 전 산출물 확정',
    source: '오더 13. CS 가이드',
    guide: `판매 상품군에서 자주 나올 Q&A를 미리 만들어, CS 문의가 오면 바로 복사-붙여넣기 할 수 있도록 준비하세요.
      이 단계를 완료하면 <b>3~13단계</b>에서 만든 모든 산출물을 압축파일로 한 번에 내려받을 수 있습니다.
      승인 후 "방송 진행" 버튼을 눌러 방송을 실제로 진행한 뒤 다음 단계(발주 처리)로 넘어가세요.`,
    fields: [
      { id: 'csGuide', type: 'textarea', label: 'CS 예상 Q&A 목록', required: true },
    ],
    fileUpload: { required: false, label: 'CS 참고자료(선택)', multiple: true },
    checkpoint: { label: '3~13단계 산출물 압축 다운로드', bundleFrom: 3, bundleTo: 13 },
    completeLabel: '승인하고 방송 진행',
  },
  {
    id: 15,
    title: '발주서 → 공급사 전달',
    source: '오더 14. 발주 처리',
    guide: `클릭메이트에서 받은 발주서를 해당 방송에 지정한 공급사 이메일로 전달하세요.
      배송지는 <b>① 경기 이천시 대월면 대월로 932번길 94, 이천 3PL 센터C동</b> 또는 <b>② 경기 남양주시 화도읍 폭포로 403</b> 중 골라 지정합니다.`,
    fields: [
      { id: 'supplierName', type: 'text', label: '공급사명', required: true },
      { id: 'supplierEmail', type: 'text', label: '공급사 이메일', required: true },
      { id: 'shippingAddress', type: 'select', label: '배송지', required: true, options: ['① 이천 3PL 센터C동', '② 남양주 화도읍'] },
    ],
    fileUpload: { required: true, label: '발주서', multiple: true },
  },
  {
    id: 16,
    title: '입금내역 동명이인 확인',
    source: '오더 15. 입금 확인',
    guide: `클릭메이트 결제정보와 무통장 입금자 이름을 대조하세요. 일치하는 사람에게는 배송을 확정하고,
      대조되지 않는 사람은 목록으로 남겨 전화 확인이 필요함을 표시하세요.`,
    fields: [
      { id: 'paymentMismatch', type: 'textarea', label: '동명이인/불일치 확인 목록', required: true },
    ],
    fileUpload: { required: true, label: '입금 대사 결과표', multiple: false },
  },
  {
    id: 17,
    title: '배송 현황 파악',
    source: '오더 16. 배송 추적',
    guide: `3PL에서 보내온 발송 송장을 기준으로 전 건을 배송 추적하고, 아직 전달되지 않은 건이 몇 개인지 정리하세요.`,
    fields: [
      { id: 'deliveryIssues', type: 'textarea', label: '미배송/지연 건 메모', required: true },
    ],
    fileUpload: { required: true, label: '배송추적표', multiple: false },
  },
  {
    id: 18,
    title: '결제 마감(방송 5일 후) · 발주 산출물 확정',
    source: '오더 17. 결제 마감',
    guide: `방송 종료 후 5일째 되는 시점에 해당 결제 주문서를 모두 결제 불가 상태로 설정하세요.
      승인하면 <b>14~17단계</b>에서 만든 발주·정산 관련 산출물을 압축파일로 내려받을 수 있습니다.`,
    fields: [
      { id: 'closeDate', type: 'date', label: '결제 마감일(방송일+5일)', required: true },
      { id: 'closeMemo', type: 'textarea', label: '마감 처리 메모' },
    ],
    checkpoint: { label: '14~17단계 산출물 압축 다운로드', bundleFrom: 14, bundleTo: 17 },
    completeLabel: '승인(결제 마감)',
  },
  {
    id: 19,
    title: '대시보드 기록',
    source: '오더 18. 대시보드',
    guide: `이 방송의 매출합, 실익(마진) 계산, 설계된 방송수 대비 진행된 방송수, 사고건수, 셀럽 현황,
      담당자가 알아야 할 메모를 기록하세요. 이 값들은 최종 기획서에도 포함됩니다.`,
    fields: [
      { id: 'totalRevenue', type: 'number', label: '총 매출(원)', required: true },
      { id: 'netProfit', type: 'number', label: '실익/마진(원)', required: true },
      { id: 'incidentCount', type: 'number', label: '사고건수', required: true, placeholder: '0' },
      { id: 'celebStatus', type: 'textarea', label: '셀럽 현황 메모' },
      { id: 'dashboardNote', type: 'textarea', label: '담당자 공유 메모' },
    ],
    fileUpload: { required: false, label: '실익계산서(선택)', multiple: false },
  },
  {
    id: 20,
    title: '월 매출 계획 및 최종 기획서 산출',
    source: '오더 19. 월 매출 계획',
    guide: `이번 방송의 결과를 근거로 월 10억원 매출을 달성하기 위한 계획과 이행도를 정리하세요.
      완료하면 <b>1~20단계 전체 내용을 정리한 기획서</b>와 그동안 업로드한 <b>홍보 이미지/영상</b>을 하나의 ZIP으로 내려받을 수 있습니다.`,
    fields: [
      { id: 'monthlyPlan', type: 'textarea', label: '월 매출 계획 및 이행도', required: true },
    ],
    fileUpload: { required: false, label: '추가 첨부자료(선택)', multiple: true },
    final: true,
    completeLabel: '기획서 + 홍보물 최종 다운로드',
  },
];
