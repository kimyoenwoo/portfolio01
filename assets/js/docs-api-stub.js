/**
 * 정적 미리보기에서 기존 $.get / $.post API 호출을 샘플 데이터로 대체 (디자인·동작 유지용)
 *
 * 반드시 assets/js/common.js 로드 **이후**에 포함하세요. common.js가 $.get 을 덮어쓰므로
 * 그 전에 로드하면 이 스크립트가 무시되어 file:// 에서 /solution/... 요청이 실패합니다.
 */
(function ($) {
  if (!$) return;

  function stubResponse(url, data) {
    if (typeof url !== "string") return null;

    if (url.indexOf("/school/selectSchoolList") !== -1) {
      return {
        schlList: [
          { ORG_NM: "샘플초등학교", ORG_CD: "SCH001", CTPV_EDU_CD: "11", rowNum: 1 },
          { ORG_NM: "데모중학교", ORG_CD: "SCH002", CTPV_EDU_CD: "11", rowNum: 2 },
        ],
      };
    }
    if (url.indexOf("/notice/selectNoticList") !== -1) {
      /* 메인·알림사항 목록 공통 샘플 (필드명은 실서버 응답과 동일) */
      return {
        status: "success",
        noticeList: [
          {
            NOTC_SEQ: 1,
            NOTC_TITLE: "2026년 상반기 스마트단말 자산 실사 일정 안내",
            REG_USR_ID: "운영팀",
            REG_YMD: "2026-03-15",
            CTPV_EDU_CD: "11",
          },
          {
            NOTC_SEQ: 2,
            NOTC_TITLE: "자산관리 솔루션 3월 정기 점검 및 서비스 일시 중단",
            REG_USR_ID: "운영팀",
            REG_YMD: "2026-03-02",
            CTPV_EDU_CD: "11",
          },
          {
            NOTC_SEQ: 3,
            NOTC_TITLE: "교내 단말 등록·변경 시 유의사항 (개인정보 보호)",
            REG_USR_ID: "관리자",
            REG_YMD: "2026-02-20",
            CTPV_EDU_CD: "11",
          },
          {
            NOTC_SEQ: 4,
            NOTC_TITLE: "쉬운해결(FAQ) 검색 기능 개선 안내",
            REG_USR_ID: "관리자",
            REG_YMD: "2026-02-10",
            CTPV_EDU_CD: "11",
          },
          {
            NOTC_SEQ: 5,
            NOTC_TITLE: "AS 접수 및 서비스센터 운영 시간 변경",
            REG_USR_ID: "고객지원",
            REG_YMD: "2026-01-22",
            CTPV_EDU_CD: "11",
          },
          {
            NOTC_SEQ: 6,
            NOTC_TITLE: "신규 학기 교사용 매뉴얼 배포 안내",
            REG_USR_ID: "관리자",
            REG_YMD: "2026-01-08",
            CTPV_EDU_CD: "11",
          },
        ],
      };
    }
    if (url.indexOf("/solution/selectFaqModel") !== -1) {
      return {
        faqModelList: [
          { faqModelCd: "M1", faqModelNm: "일반" },
          { faqModelCd: "M2", faqModelNm: "하드웨어" },
        ],
      };
    }
    if (url.indexOf("/solution/selectFaqList") !== -1) {
      /* 메인·쉬운해결 목록 공통 샘플 */
      return {
        faqList: [
          {
            faqSeq: 1,
            faqTitle: "태블릿 화면 터치가 먹지 않을 때 확인 순서",
            faqCateCd: "B01",
            faqCateNm: "하드웨어",
            faqModelCd: "M1",
            ctpvEduCd: "11",
            writer: "기술지원",
            date: "2026-03-12",
          },
          {
            faqSeq: 2,
            faqTitle: "교육용 앱이 실행되지 않거나 멈출 때",
            faqCateCd: "A01",
            faqCateNm: "소프트웨어",
            faqModelCd: "M1",
            ctpvEduCd: "11",
            writer: "기술지원",
            date: "2026-03-08",
          },
          {
            faqSeq: 3,
            faqTitle: "Wi-Fi 연결은 되는데 인터넷이 안 될 때",
            faqCateCd: "C01",
            faqCateNm: "네트워크",
            faqModelCd: "M2",
            ctpvEduCd: "11",
            writer: "기술지원",
            date: "2026-02-28",
          },
          {
            faqSeq: 4,
            faqTitle: "화면 밝기·색감이 이상하게 보일 때",
            faqCateCd: "B01",
            faqCateNm: "하드웨어",
            faqModelCd: "M1",
            ctpvEduCd: "11",
            writer: "기술지원",
            date: "2026-02-20",
          },
          {
            faqSeq: 5,
            faqTitle: "스피커·마이크 소리가 안 들리거나 작을 때",
            faqCateCd: "B01",
            faqCateNm: "하드웨어",
            faqModelCd: "M2",
            ctpvEduCd: "11",
            writer: "기술지원",
            date: "2026-02-14",
          },
          {
            faqSeq: 6,
            faqTitle: "배터리 소모가 빠르게 느껴질 때 점검 방법",
            faqCateCd: "B01",
            faqCateNm: "하드웨어",
            faqModelCd: "M1",
            ctpvEduCd: "11",
            writer: "기술지원",
            date: "2026-02-01",
          },
        ],
      };
    }
    if (url.indexOf("/serviceCenter/selectCenterList") !== -1) {
      return {
        status: "success",
        centerList: [
          {
            centNm: "화정역점",
            dtlAddr: "경기도 고양시 일산서구 중앙로 123",
            dtlAddr2: "OO빌딩 1층",
            bizHour: "평일 10:00~19:00\n토요일 10:00~17:00",
          },
          {
            centNm: "강남점",
            dtlAddr: "서울특별시 강남구 테헤란로 456",
            dtlAddr2: "",
            bizHour: "평일 09:00~18:00",
          },
        ],
      };
    }
    return null;
  }

  var origGet = $.get;
  $.get = function (url, data, success, dataType) {
    var stub = stubResponse(url, data);
    if (stub !== null) {
      var cb = typeof data === "function" ? data : success;
      if (typeof cb === "function") {
        setTimeout(function () {
          cb(stub);
        }, 0);
      }
      return {
        fail: function () {
          return this;
        },
        always: function (f) {
          if (f) f();
          return this;
        },
      };
    }
    return origGet.apply(this, arguments);
  };

  var origPost = $.post;
  $.post = function (url, data, success, dataType) {
    if (typeof url === "string" && url.indexOf("/api/naver/geocode") !== -1) {
      var cb = success;
      if (typeof cb === "function") {
        setTimeout(function () {
          cb({
            body: { lat: 37.5665, lon: 126.978 },
            centNm: data && data.centNm ? data.centNm : "센터",
          });
        }, 0);
      }
      return { fail: function () {} };
    }
    return origPost.apply(this, arguments);
  };
})(window.jQuery);

/**
 * 알림사항 상세(정적 noticeView.html)용 본문. notcSeq 는 문자열 키 "1"~"6".
 */
window.DOCS_NOTICE_DETAIL = {
  "1": {
    title: "2026년 상반기 스마트단말 자산 실사 일정 안내",
    writer: "운영팀",
    date: "2026-03-15",
    views: "142",
    bodyHtml:
      "<p>안녕하세요. 스마트교육 자산관리 솔루션 운영팀입니다.</p>" +
      "<p>2026년 상반기 교육기관 단말 자산 실사 일정을 아래와 같이 안내드립니다. 실사 기간에는 단말 등록 정보 확인이 필요할 수 있으니 담당자분께서는 공지를 참고해 주시기 바랍니다.</p>" +
      "<p>문의사항은 고객지원센터로 연락 주시면 안내드리겠습니다.</p>",
  },
  "2": {
    title: "자산관리 솔루션 3월 정기 점검 및 서비스 일시 중단",
    writer: "운영팀",
    date: "2026-03-02",
    views: "201",
    bodyHtml:
      "<p>서비스 안정성 향상을 위한 정기 점검이 예정되어 있습니다.</p>" +
      "<p>점검 시간 동안 일시적으로 로그인 또는 일부 기능 이용이 제한될 수 있습니다. 작업이 완료되는 대로 별도 공지 없이 서비스가 재개됩니다.</p>" +
      "<p>이용에 불편을 드려 죄송합니다.</p>",
  },
  "3": {
    title: "교내 단말 등록·변경 시 유의사항 (개인정보 보호)",
    writer: "관리자",
    date: "2026-02-20",
    views: "98",
    bodyHtml:
      "<p>교내 스마트단말 등록 및 정보 변경 시 개인정보 보호를 위해 다음 사항을 준수해 주시기 바랍니다.</p>" +
      "<p>· 단말·사용자 정보는 교육 목적 범위 내에서만 활용합니다.</p>" +
      "<p>· 불필요한 개인정보는 수집하지 않으며, 변경 시 담당자 확인 절차를 거칩니다.</p>",
  },
  "4": {
    title: "쉬운해결(FAQ) 검색 기능 개선 안내",
    writer: "관리자",
    date: "2026-02-10",
    views: "76",
    bodyHtml:
      "<p>쉬운해결 메뉴의 검색 기능이 개선되었습니다.</p>" +
      "<p>키워드 검색 시 카테고리별로 결과를 좁혀 볼 수 있으며, 모바일에서도 동일하게 이용하실 수 있습니다.</p>",
  },
  "5": {
    title: "AS 접수 및 서비스센터 운영 시간 변경",
    writer: "고객지원",
    date: "2026-01-22",
    views: "155",
    bodyHtml:
      "<p>일부 서비스센터의 운영 시간이 조정되었습니다.</p>" +
      "<p>지역별 상세 시간은 「서비스센터 위치」 메뉴에서 확인하시거나 AS 접수 시 안내된 연락처로 문의해 주세요.</p>",
  },
  "6": {
    title: "신규 학기 교사용 매뉴얼 배포 안내",
    writer: "관리자",
    date: "2026-01-08",
    views: "88",
    bodyHtml:
      "<p>신규 학기를 맞아 교사용 매뉴얼이 배포되었습니다.</p>" +
      "<p>자산 등록, 단말 조회, AS 예약 등 기본 절차가 정리되어 있으니 교내 담당자께서는 반드시 확인해 주시기 바랍니다.</p>",
  },
};
