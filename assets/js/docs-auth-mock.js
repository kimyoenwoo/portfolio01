/**
 * 정적 미리보기용: 세션이 없으므로 localStorage 로 "로그인 상태"를 흉내냅니다.
 * docsMockLoggedIn === "1" 일 때만 로그인으로 간주합니다.
 * 로그인 페이지에서는 「데모 계정으로 로그인」버튼으로만 진입합니다.
 */
(function () {
  var STORAGE_KEY = "docsMockLoggedIn";

  function isLoggedIn() {
    return window.localStorage.getItem(STORAGE_KEY) === "1";
  }

  function setLoggedIn(yes) {
    window.localStorage.setItem(STORAGE_KEY, yes ? "1" : "0");
  }

  function docsPrefix() {
    return window.docsPrefix || "";
  }

  window.docsMockLoggedIn = isLoggedIn();
  window.docsSetMockLoggedIn = function (yes) {
    setLoggedIn(!!yes);
    window.docsMockLoggedIn = isLoggedIn();
  };

  /** 데모 로그인 후 메인으로 이동 */
  window.docsPerformDemoLogin = function () {
    setLoggedIn(true);
    window.docsMockLoggedIn = true;
    window.location.href = docsPrefix() + "index.html";
  };

  function wireLoginPageDemo() {
    var href = (typeof location !== "undefined" && location.href) || "";
    if (href.indexOf("login.html") === -1) return;

    var btn = document.getElementById("docsDemoLoginBtn");
    if (btn) {
      btn.addEventListener("click", function () {
        window.docsPerformDemoLogin();
      });
    }
  }

  function mergeUserInfoWhenLoggedIn() {
    var base = window.userInfo || {};
    if (!isLoggedIn()) {
      window.userInfo = Object.assign({ ctpvEduCd: base.ctpvEduCd || "" }, base);
      return;
    }
    window.userInfo = Object.assign(
      {
        ctpvEduCd: base.ctpvEduCd || "11",
        usrNm: "데모사용자",
        prodSeqNo: "SN-DEMO-2026001",
        asstMngNo: "ASST-DEMO-0001",
        orgCd: "7010000",
        regrId: "demo_user",
        hpNo: "010-0000-0000",
      },
      base
    );
  }

  function applyHeaderButtons() {
    var p = window.docsPrefix || "";
    document.querySelectorAll(".main-header-login-btn, .mobile-login-btn").forEach(function (btn) {
      var t = (btn.textContent || "").trim();
      if (t !== "로그인" && t !== "로그아웃") return;

      if (isLoggedIn()) {
        btn.textContent = "로그아웃";
        btn.onclick = function (e) {
          e && e.preventDefault();
          setLoggedIn(false);
          location.reload();
        };
      } else {
        btn.textContent = "로그인";
        btn.onclick = function () {
          location.href = p + "login.html";
        };
      }
    });
  }

  function applyMainInfoBox() {
    var box = document.getElementById("docsMainInfoBox");
    var guest = document.getElementById("docsMainInfoGuest");
    var user = document.getElementById("docsMainInfoUser");
    if (!box || !guest || !user) return;

    if (isLoggedIn()) {
      box.classList.add("login");
      guest.setAttribute("hidden", "hidden");
      guest.style.display = "none";
      user.removeAttribute("hidden");
      user.style.display = "";
    } else {
      box.classList.remove("login");
      guest.removeAttribute("hidden");
      guest.style.display = "";
      user.setAttribute("hidden", "hidden");
      user.style.display = "none";
    }
  }

  function loginPageBanner() {
    var href = (typeof location !== "undefined" && location.href) || "";
    if (href.indexOf("login.html") === -1) return;
    if (!isLoggedIn()) return;

    var p = window.docsPrefix || "";
    var bar = document.createElement("div");
    bar.setAttribute("role", "status");
    bar.style.cssText =
      "background:#e7f1ff;color:#0d47a1;padding:10px 16px;font-size:14px;text-align:center;border-bottom:1px solid #b3d4fc;";
    bar.innerHTML =
      "정적 미리보기: 현재 <strong>로그인된 상태</strong>로 표시됩니다. " +
      '<a href="' +
      p +
      'index.html">메인으로</a> · ' +
      '<a href="#" id="docsBarLogout">로그아웃(미리보기)</a>';
    document.body.insertBefore(bar, document.body.firstChild);
    var lo = document.getElementById("docsBarLogout");
    if (lo) {
      lo.addEventListener("click", function (e) {
        e.preventDefault();
        setLoggedIn(false);
        location.reload();
      });
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    window.docsMockLoggedIn = isLoggedIn();
    mergeUserInfoWhenLoggedIn();
    applyHeaderButtons();
    applyMainInfoBox();
    loginPageBanner();
    wireLoginPageDemo();
  });
})();
