document.addEventListener('DOMContentLoaded', function() {
    // 약관 모달 열고 닫기 기능만
    const terms1Btn = document.getElementById('terms1');
    const terms2Btn = document.getElementById('terms2');

    if (terms1Btn) {
        const termsModalEl = document.getElementById('TermsModal');
        if (termsModalEl && typeof bootstrap !== 'undefined') {
            const termsModal = new bootstrap.Modal(termsModalEl);

            // 버튼 텍스트 수정 및 취소 버튼 숨김
            const buttons = termsModalEl.querySelectorAll('button');
            buttons.forEach(btn => {
                if (btn.textContent.trim() === '동의') {
                    btn.textContent = '확인';
                }
                if (btn.textContent.trim() === '취소') {
                    btn.style.display = 'none';
                }
            });

            terms1Btn.addEventListener('click', function(e) {
                e.preventDefault();
                termsModal.show();
            });
        }
    }

    if (terms2Btn) {
        const privateModalEl = document.getElementById('PrivateModal');
        if (privateModalEl && typeof bootstrap !== 'undefined') {
            const privateModal = new bootstrap.Modal(privateModalEl);

            // 버튼 텍스트 수정 및 취소 버튼 숨김
            const buttons = privateModalEl.querySelectorAll('button');
            buttons.forEach(btn => {
                if (btn.textContent.trim() === '동의') {
                    btn.textContent = '확인';
                }
                if (btn.textContent.trim() === '취소') {
                    btn.style.display = 'none';
                }
            });

            terms2Btn.addEventListener('click', function(e) {
                e.preventDefault();
                privateModal.show();
            });
        }
    }
});
