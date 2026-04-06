/**
 * 정적 index.html 전용: 마이페이지 모달 탭 전환·데모 동작
 */
document.addEventListener("DOMContentLoaded", function () {
  var root = document.getElementById("mypageModal");
  if (!root) return;

  root.querySelectorAll(".tabs .tab-item a").forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      var li = a.closest("li");
      if (!li || !li.dataset.tab) return;
      var tabId = li.dataset.tab;
      root.querySelectorAll(".tabs .tab-item").forEach(function (t) {
        t.classList.remove("on");
      });
      root.querySelectorAll(".tab-content").forEach(function (c) {
        c.classList.remove("on");
      });
      li.classList.add("on");
      var panel = document.getElementById(tabId);
      if (panel) panel.classList.add("on");
    });
  });

  var confirmBtn = document.getElementById("confirmMypageBtn");
  if (confirmBtn) {
    confirmBtn.addEventListener("click", function (e) {
      e.preventDefault();
      alert("정적 미리보기에서는 서버에 저장되지 않습니다.");
    });
  }

  var pwdBtn = document.getElementById("openPasswordChangeBtn");
  if (pwdBtn) {
    pwdBtn.addEventListener("click", function (e) {
      e.preventDefault();
      alert("정적 미리보기에서는 비밀번호 변경 창을 열 수 없습니다.");
    });
  }

  var schoolBtn = document.getElementById("openSchoolSearchBtn");
  if (schoolBtn && typeof bootstrap !== "undefined") {
    schoolBtn.addEventListener("click", function (e) {
      e.preventDefault();
      var el = document.getElementById("schoolSearchModal");
      if (!el) return;
      var m = bootstrap.Modal.getInstance(el);
      if (!m) m = new bootstrap.Modal(el, { backdrop: false, keyboard: false });
      m.show();
    });
  }

  var searchDevBtn = document.getElementById("searchDeviceBtn");
  if (searchDevBtn) {
    searchDevBtn.addEventListener("click", function (e) {
      e.preventDefault();
      alert("정적 미리보기에서는 단말 조회 API를 호출하지 않습니다.");
    });
  }
});

