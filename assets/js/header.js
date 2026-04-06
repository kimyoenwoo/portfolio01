document.addEventListener('DOMContentLoaded', function() {
    const mobileMenuBtn = document.querySelector('.mobile-menu-toggle');
    const mobileNav = document.querySelector('.mobile-nav');

    // ✅ 메뉴 토글 버튼 클릭 시 메뉴 열기/닫기
    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', function() {
            mobileNav.classList.toggle('mobile-nav-open');
            mobileMenuBtn.classList.toggle('is-active');
        });
    }

    // ✅ 메뉴가 열린 상태에서 항목 클릭하면 메뉴 닫기
    const mobileMenuLinks = document.querySelectorAll('.mobile-has-submenu > a');
    mobileMenuLinks.forEach(link => {
        link.addEventListener('click', function() {
            if (mobileNav.classList.contains('mobile-nav-open')) {
                mobileNav.classList.remove('mobile-nav-open');
                mobileMenuBtn.classList.remove('is-active');
            }
        });
    });
});
