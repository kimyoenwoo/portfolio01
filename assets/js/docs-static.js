/**
 * GitHub Pages 등 정적 미리보기용: JSP의 clickSectionMnu / 로고·로그인 링크를 HTML 페이지로 연결
 */
(function () {
  function prefix() {
    var d = document.body && document.body.getAttribute("data-docs-depth");
    var depth = d ? parseInt(d, 10) : 0;
    return depth <= 0 ? "" : new Array(depth + 1).join("../");
  }

  function setPrefix() {
    window.docsPrefix = prefix();
  }

  window.clickSectionMnu = function (url, loginReqYn, saveFlag) {
    var p = window.docsPrefix || "";
    if (!url || url === "seperator") return false;
    if (url === "main") {
      location.href = p + "index.html";
      return false;
    }
    if (loginReqYn) {
      location.href = p + "pages/asReservation.html";
      return false;
    }
    if (url.indexOf("/notice/view") === 0) {
      var qPos = url.indexOf("?");
      var pathPart = qPos >= 0 ? url.substring(0, qPos) : url;
      var queryPart = qPos >= 0 ? url.substring(qPos + 1) : "";
      var m = pathPart.match(/\/notice\/view\/(\d+)/);
      var seq = m ? m[1] : "1";
      var params = new URLSearchParams(queryPart);
      if (!params.get("notcSeq")) params.set("notcSeq", seq);
      if (!params.get("ctpvEduCd")) params.set("ctpvEduCd", "11");
      location.href = p + "notice/noticeView.html?" + params.toString();
      return false;
    }
    if (url.indexOf("/solution/view") === 0) {
      location.href = p + "solution/solutionView.html";
      return false;
    }
    if (url.indexOf("/solution/write") === 0) {
      location.href = p + "solution/solutionWrite.html";
      return false;
    }
    var map = {
      "/solution": p + "solution/solution.html",
      asReservation: p + "pages/asReservation.html",
      "/notice": p + "notice/notice.html",
      "/serviceCenter": p + "pages/serviceCenter.html",
    };
    if (map[url]) {
      location.href = map[url];
      return false;
    }
    return false;
  };

  document.addEventListener("DOMContentLoaded", function () {
    setPrefix();
    var p = window.docsPrefix || "";
    document.querySelectorAll(".main-header-logo a, .mobile-header-logo a").forEach(function (a) {
      a.setAttribute("href", p + "index.html");
    });
    document.querySelectorAll(".main-header-login-btn, .mobile-login-btn").forEach(function (btn) {
      if ((btn.textContent || "").trim() === "로그인") {
        btn.onclick = function () {
          location.href = p + "login.html";
        };
      }
    });
    document.querySelectorAll('.path-navigation a[href="/"]').forEach(function (a) {
      a.setAttribute("href", p + "index.html");
    });
  });
})();
