var certCheck = false;
var certSeq = null;
var certFinal = false;


// 모든 모달과 include 파일에서의 호출도 차단
window.adjustGridHeight = function() {
    const currentPage = window.location.pathname;
    if (currentPage.includes('login') || currentPage.includes('join')) {
        return;
    }
    
    // 로그인 페이지가 아닌 경우 원래 함수 실행 (있다면)
    if (window._originalAdjustGridHeight) {
        window._originalAdjustGridHeight();
    }
};

// 원래 함수 백업
if (typeof window.adjustGridHeight === 'function' && !window._originalAdjustGridHeight) {
    window._originalAdjustGridHeight = window.adjustGridHeight;
}

// 즉시 실행 함수로 전체 코드를 감싸서 변수 충돌 방지
(function() {
    'use strict';
    
    // jQuery와 DOM이 로드될 때까지 대기
    function waitForDependencies(callback) {
        if (typeof $ !== 'undefined' && document.readyState === 'complete') {
            callback();
        } else {
            setTimeout(() => waitForDependencies(callback), 50);
        }
    }
    
    // Tabulator 관련 에러 완전 방지
    window.adjustGridHeight = function() {
        return;
    };
    
    // 모든 코드를 waitForDependencies 안에서 실행
    waitForDependencies(function() {
        
        $(document).ready(function() {
            setTimeout(function() {
                eventHandler();
            }, 100);
        });

        // 탭 전환 스크립트
        const loginTabBtn = document.getElementById('loginTabBtn');
        const registerTabBtn = document.getElementById('registerTabBtn');
        const loginTab = document.getElementById('loginTab');
        const registerTab = document.getElementById('registerTab');

        if (loginTabBtn) {
            loginTabBtn.onclick = function() {
                loginTabBtn.classList.add('active');
                if (registerTabBtn) registerTabBtn.classList.remove('active');
                if (loginTab) loginTab.classList.add('active');
                if (registerTab) registerTab.classList.remove('active');
                
                // 회원가입 폼 완전 초기화
                const registerForm = document.getElementById('registerForm');
                if (registerForm) {
                    // 폼 리셋
                    registerForm.reset();
                    
                    // 모든 에러 메시지 제거
                    registerForm.querySelectorAll('.form-error').forEach(e => { 
                        e.style.display = 'none'; 
                        e.textContent = '';
                    });
                    
                    // 모든 input 에러 스타일 제거
                    registerForm.querySelectorAll('.input-error').forEach(e => { 
                        e.classList.remove('input-error'); 
                    });
                    
                    // 모든 input 필드 개별 초기화
                    const inputs = registerForm.querySelectorAll('input[type="text"], input[type="email"], input[type="password"]');
                    inputs.forEach(input => {
                        input.value = '';
                        input.classList.remove('input-error');
                        if (input.setCustomValidity) {
                            input.setCustomValidity('');
                        }
                    });
                    
                    // 체크박스 초기화
                    const checkboxes = registerForm.querySelectorAll('input[type="checkbox"]');
                    checkboxes.forEach(checkbox => {
                        checkbox.checked = false;
                    });
                    
                    // 인증번호 입력 영역 숨기기
                    const certifiedBox = document.querySelector('.auth-input-group.certified');
                    if (certifiedBox) {
                        certifiedBox.style.display = 'none';
                        
                        // 인증번호 관련 버튼과 input 초기화
                        const certInput = certifiedBox.querySelector('input[name="cert"]');
                        const certBtn = certifiedBox.querySelector('.auth-btn.sub');
                        if (certInput) {
                            certInput.value = '';
                            certInput.readOnly = false;
                        }
                        if (certBtn) {
                            certBtn.textContent = '인증번호 확인';
                            certBtn.disabled = false;
                        }
                    }
                    
                    // 인증번호 전송 버튼도 초기화
                    const phoneInput = document.getElementById('hpNo');
                    const sendCertBtn = phoneInput ? phoneInput.parentElement.querySelector('.auth-btn.sub') : null;
                    if (sendCertBtn) {
                        sendCertBtn.textContent = '인증번호 전송';
                    }
                    
                }
                
                // 로그인 폼 에러 메시지 초기화
                const loginForm = document.getElementById('loginForm');
                if (loginForm) {
                    loginForm.querySelectorAll('.form-error').forEach(e => { 
                        e.style.display = 'none'; 
                        e.textContent = '';
                    });
                }
            }
        }

        if (registerTabBtn) {
            registerTabBtn.onclick = function() {
                registerTabBtn.classList.add('active');
                if (loginTabBtn) loginTabBtn.classList.remove('active');
                if (registerTab) registerTab.classList.add('active');
                if (loginTab) loginTab.classList.remove('active');
                
                // 로그인 폼 완전 초기화
                const loginForm = document.getElementById('loginForm');
                if (loginForm) {
                    // 폼 리셋
                    loginForm.reset();
                    
                    // 모든 에러 메시지 제거
                    loginForm.querySelectorAll('.form-error').forEach(e => { 
                        e.style.display = 'none'; 
                        e.textContent = '';
                    });
                    
                    // 로그인 input 필드들 개별 초기화
                    const loginInputs = loginForm.querySelectorAll('input[type="text"], input[type="password"], input[type="email"]');
                    loginInputs.forEach(input => {
                        input.value = '';
                        input.classList.remove('input-error');
                        if (input.setCustomValidity) {
                            input.setCustomValidity('');
                        }
                    });
                    
                    // 아이디 저장 체크박스 초기화
                    const rememberCheckbox = loginForm.querySelector('input[name="remember-me"]');
                    if (rememberCheckbox) {
                        rememberCheckbox.checked = false;
                    }
                    
                }
            }
        }

        // 회원가입 유효성 검사 및 에러 표시
        const registerForm = document.getElementById('registerForm');
        if (registerForm) {
            registerForm.addEventListener('submit', function(e) {
                let valid = true;
                
                // 이메일
                const email = registerForm.email;
                if (email) {
                    const emailError = email.parentElement ? email.parentElement.nextElementSibling : null;
                    if (!email.value || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.value)) {
                        email.classList.add('input-error');
                        if (emailError) {
                            emailError.style.display = 'block';
                            emailError.textContent = '올바른 이메일을 입력하세요.';
                        }
                        valid = false;
                    } else {
                        email.classList.remove('input-error');
                        if (emailError) emailError.style.display = 'none';
                    }
                }
                
                // 이름
                const name = registerForm.name;
                if (name) {
                    const nameError = name.nextElementSibling;
                    if (!name.value) {
                        name.classList.add('input-error');
                        if (nameError) {
                            nameError.style.display = 'block';
                            nameError.textContent = '이름을 입력하세요.';
                        }
                        valid = false;
                    } else {
                        name.classList.remove('input-error');
                        if (nameError) nameError.style.display = 'none';
                    }
                }
                
                // 비밀번호
                const pw = registerForm.password;
                if (pw) {
                    const pwError = pw.nextElementSibling;
                    if (!pw.value || pw.value.length < 6) {
                        pw.classList.add('input-error');
                        if (pwError) {
                            pwError.style.display = 'block';
                            pwError.textContent = '비밀번호는 6자 이상이어야 합니다.';
                        }
                        valid = false;
                    } else {
                        pw.classList.remove('input-error');
                        if (pwError) pwError.style.display = 'none';
                    }
                }
                
                // 비밀번호 확인
                const pw2 = registerForm.password2;
                if (pw2 && pw) {
                    const pw2Error = pw2.nextElementSibling;
                    if (pw2.value !== pw.value) {
                        pw2.classList.add('input-error');
                        if (pw2Error) {
                            pw2Error.style.display = 'block';
                            pw2Error.textContent = '비밀번호가 맞지 않습니다.';
                        }
                        valid = false;
                    } else {
                        pw2.classList.remove('input-error');
                        if (pw2Error) pw2Error.style.display = 'none';
                    }
                }
                
                // 휴대폰
                const phone = registerForm.phone;
                if (phone) {
                    const phoneError = phone.parentElement ? phone.parentElement.nextElementSibling : null;
                    if (!phone.value || !/^01[016789][0-9]{7,8}$/.test(phone.value.replace(/-/g, ''))) {
                        phone.classList.add('input-error');
                        if (phoneError) {
                            phoneError.style.display = 'block';
                            phoneError.textContent = '올바른 휴대폰 번호를 입력하세요.';
                        }
                        valid = false;
                    } else {
                        phone.classList.remove('input-error');
                        if (phoneError) phoneError.style.display = 'none';
                    }
                }
                
                // 약관 필수 체크
                const agree1 = registerForm.agree1;
                const agree2 = registerForm.agree2;
                if (agree1 && agree2) {
                    if (!agree1.checked || !agree2.checked) {
                        alert('필수 약관에 동의해주세요.');
                        valid = false;
                    }
                }
                
                if (!valid) e.preventDefault();
            });
        }

        // 비밀번호 찾기 모달 - required 필드 문제 해결
        const findPwBtn = document.getElementById('findPwBtn');
        if (findPwBtn) {
            findPwBtn.addEventListener('click', function (e) {
                e.preventDefault();
                
                const pwModal = document.getElementById('passwordFindModal');
                if (pwModal) {
                    // required 필드들 찾아서 required 속성 제거
                    const findEmailInputs = pwModal.querySelectorAll('input[name="findEmail"]');
                    const findPhoneInputs = pwModal.querySelectorAll('input[name="findPhone"]');
                    
                    findEmailInputs.forEach(input => {
                        input.removeAttribute('required');
                        input.setAttribute('data-was-required', 'true');
                    });
                    
                    findPhoneInputs.forEach(input => {
                        input.removeAttribute('required');
                        input.setAttribute('data-was-required', 'true');
                    });
                    
                    if (typeof bootstrap !== 'undefined') {
                        const passwordModalInstance = new bootstrap.Modal(pwModal);
                        
                        // 모달 접근성 처리 - aria-hidden
                        pwModal.addEventListener('show.bs.modal', function() {
                            this.removeAttribute('aria-hidden');
                        });
                        
                        pwModal.addEventListener('shown.bs.modal', function() {
                            this.removeAttribute('aria-hidden');
                            
                            // 비밀번호 찾기 버튼 클릭 이벤트 추가
                            const findPasswordBtn = this.querySelector('.btn-primary');
                            const emailInput = this.querySelector('#findEmail');
                            const phoneInput = this.querySelector('#findPhone');
                            
                            if (findPasswordBtn && emailInput && phoneInput) {
                                // 중복 방지
                                const newFindPasswordBtn = findPasswordBtn.cloneNode(true);
                                findPasswordBtn.parentNode.replaceChild(newFindPasswordBtn, findPasswordBtn);
                                
                                newFindPasswordBtn.addEventListener('click', function(event) {
                                    event.preventDefault();
                                    event.stopPropagation();
                                    
                                    let hasError = false;
                                    
                                    // 이메일 유효성 검사
                                    if (!emailInput.value.trim()) {
                                        emailInput.focus();
                                        emailInput.setCustomValidity('이메일을 입력하세요.');
                                        emailInput.reportValidity();
                                        hasError = true;
                                    } else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(emailInput.value.trim())) {
                                        emailInput.focus();
                                        emailInput.setCustomValidity('올바른 이메일 형식을 입력하세요.');
                                        emailInput.reportValidity();
                                        hasError = true;
                                    } else {
                                        emailInput.setCustomValidity('');
                                    }
                                    
                                    // 휴대폰 번호 유효성 검사 (이메일에 오류가 없을 때만)
                                    if (!hasError) {
                                        if (!phoneInput.value.trim()) {
                                            phoneInput.focus();
                                            phoneInput.setCustomValidity('휴대폰 번호를 입력하세요.');
                                            phoneInput.reportValidity();
                                            hasError = true;
                                        } else if (!/^01[016789][0-9]{7,8}$/.test(phoneInput.value.replace(/-/g, ''))) {
                                            phoneInput.focus();
                                            phoneInput.setCustomValidity('올바른 휴대폰 번호를 입력하세요.');
                                            phoneInput.reportValidity();
                                            hasError = true;
                                        } else {
                                            phoneInput.setCustomValidity('');
                                        }
                                    }
                                    
                                    // 모든 유효성 검사 통과 시
                                    if (!hasError) {
                                        // 여기서 실제 비밀번호 찾기 로직 수행
                                        alert('비밀번호 찾기 요청이 전송되었습니다.');
                                        passwordModalInstance.hide();
                                    }
                                });
                            }
                            
                            // input 필드 이벤트 리스너 추가 (유효성 메시지 초기화)
                            const inputs = this.querySelectorAll('input');
                            inputs.forEach(input => {
                                input.addEventListener('input', function() {
                                    this.setCustomValidity('');
                                });
                                
                                input.addEventListener('focus', function() {
                                    this.setCustomValidity('');
                                });
                            });
                        });
                        
                        pwModal.addEventListener('hide.bs.modal', function() {
                            // 모달이 닫히기 시작할 때는 aria-hidden 설정하지 않음
                        });
                        
                        pwModal.addEventListener('hidden.bs.modal', function() {
                            this.setAttribute('aria-hidden', 'true');
                            
                            // 모달이 닫힐 때 모든 유효성 메시지 초기화
                            const inputs = this.querySelectorAll('input');
                            inputs.forEach(input => {
                                input.setCustomValidity('');
                                input.value = '';
                            });
                        });
                        
                        passwordModalInstance.show();
                    }
                    
                    // 모달이 닫힐 때 처리
                    pwModal.addEventListener('hidden.bs.modal', function() {
                        findEmailInputs.forEach(input => {
                            input.removeAttribute('data-was-required');
                        });
                        
                        findPhoneInputs.forEach(input => {
                            input.removeAttribute('data-was-required');
                        });
                    }, { once: true });
                }
            });
        }

        // 전체동의 체크박스 기능
        const agreeAll = document.getElementById('agree_all');
        const agreeItems = document.querySelectorAll('.agree-item');

        if (agreeAll) {
            agreeAll.addEventListener('change', function () {
                agreeItems.forEach(cb => cb.checked = agreeAll.checked);
            });

            agreeItems.forEach(cb => {
                cb.addEventListener('change', function () {
                    if (!cb.checked) {
                        agreeAll.checked = false;
                    } else if ([...agreeItems].every(c => c.checked)) {
                        agreeAll.checked = true;
                    }
                });
            });
        }

        // 약관 모달 동의 버튼 기능
        const terms1Btn = document.getElementById('terms1');
        const terms2Btn = document.getElementById('terms2');
        const terms1Checkbox = document.querySelector('input[name="agree1"]');
        const terms2Checkbox = document.querySelector('input[name="agree2"]');

        if (terms1Btn) {
            const termsModalEl = document.getElementById('TermsModal');
            if (termsModalEl && typeof bootstrap !== 'undefined') {
                const termsModal = new bootstrap.Modal(termsModalEl);

                // 접근성 처리 추가
                termsModalEl.addEventListener('show.bs.modal', function() {
                    this.removeAttribute('aria-hidden');
                });
                
                termsModalEl.addEventListener('shown.bs.modal', function() {
                    this.removeAttribute('aria-hidden');
                });
                
                termsModalEl.addEventListener('hidden.bs.modal', function() {
                    this.setAttribute('aria-hidden', 'true');
                });

                terms1Btn.addEventListener('click', function (e) {
                    e.preventDefault();
                    termsModal.show();
                });

                const primaryBtn = termsModalEl.querySelector('.btn-primary');
                if (primaryBtn && terms1Checkbox) {
                    primaryBtn.addEventListener('click', function () {
                        terms1Checkbox.checked = true;
                        updateAgreeAllStatus();
                    });
                }
            }
        }

        if (terms2Btn) {
            const privateModalEl = document.getElementById('PrivateModal');
            if (privateModalEl && typeof bootstrap !== 'undefined') {
                const privateModal = new bootstrap.Modal(privateModalEl);

                // 접근성 처리 추가
                privateModalEl.addEventListener('show.bs.modal', function() {
                    this.removeAttribute('aria-hidden');
                });
                
                privateModalEl.addEventListener('shown.bs.modal', function() {
                    this.removeAttribute('aria-hidden');
                });
                
                privateModalEl.addEventListener('hidden.bs.modal', function() {
                    this.setAttribute('aria-hidden', 'true');
                });

                terms2Btn.addEventListener('click', function (e) {
                    e.preventDefault();
                    privateModal.show();
                });

                const primaryBtn = privateModalEl.querySelector('.btn-primary');
                if (primaryBtn && terms2Checkbox) {
                    primaryBtn.addEventListener('click', function () {
                        terms2Checkbox.checked = true;
                        updateAgreeAllStatus();
                    });
                }
            }
        }

        function updateAgreeAllStatus() {
            if (agreeAll && agreeItems.length > 0) {
                if ([...agreeItems].every(c => c.checked)) {
                    agreeAll.checked = true;
                }
            }
        }

        // ==============================================================================================================
        function eventHandler(){
            const joinBtn = document.getElementById("joinBtn");
            if (joinBtn) {
                joinBtn.addEventListener('click', function(e) {
                    e.preventDefault();
                    if (fn_validateJoinForm()) fn_joinUsr();
                });
            }
            
            const usrIdInput = document.getElementById("usrId");
            let dupCheckBtn = null;

            // 안전하게 parentElement 접근
            if (usrIdInput && usrIdInput.parentElement) {
                dupCheckBtn = usrIdInput.parentElement.querySelector(".auth-btn.sub");
            }

            if (dupCheckBtn && usrIdInput) {
                dupCheckBtn.addEventListener("click", function (e) {
                    e.preventDefault();

                    const usrId = usrIdInput.value.trim();
                    if (!usrId) {
                        alert("아이디(이메일)를 입력해주세요.");
                        usrIdInput.focus();
                        return;
                    }

                    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(usrId)) {
                        alert("올바른 이메일 형식을 입력해주세요.");
                        usrIdInput.focus();
                        return;
                    }

                    fetch(`/user/check-id?usrId=${encodeURIComponent(usrId)}`)
                    .then(res => {
                      if (!res.ok) throw new Error('서버 오류 발생');
                      return res.json();
                    })
                    .then(data => {
                      if (data.exists) {
                        alert("이미 사용 중인 아이디입니다.");
                      } else {
                        alert("사용 가능한 아이디입니다.");
                        usrIdInput.dataset.dupChecked = "true";
                        
                        dupCheckBtn.classList.add("verified");
                      }
                    })
                    .catch(err => {
                      alert("중복 확인 중 오류가 발생했습니다.");
                    });

                });

             // 아이디 입력 시 중복 확인 상태 초기화 + 에러 문구 제거
                usrIdInput.addEventListener("input", () => {
                    usrIdInput.dataset.dupChecked = "false";
                    dupCheckBtn.classList.remove("verified");

                    // 아이디 입력칸의 에러 메시지 제거
                    const usrIdError = usrIdInput.parentElement ? usrIdInput.parentElement.nextElementSibling : null;
                    if (usrIdError) {
                        usrIdError.style.display = 'none';
                        usrIdError.textContent = '';
                    }
                    usrIdInput.classList.remove('input-error');
                });

            }
            
        }


        function fn_joinUsr() {
            const registerForm = document.getElementById('registerForm');
            if (registerForm && typeof com_getFormData === 'function') {
                let formObj = com_getFormData($("#registerForm"));
                
                $.post("/join", formObj, (response) => {
                    if(response.statusCode == 200) {
                        alert("회원가입에 성공하였습니다.\n로그인 후 이용해주세요.");
                        const loginTabBtn = document.getElementById('loginTabBtn');
                        if (loginTabBtn) loginTabBtn.click();
                    } else if(response.statusCode === 'duplicate') {
                        alert("중복된 아이디가 존재합니다.");
                    } else {
                        alert("서버오류가 발생하였습니다.\n관리자에게 문의하세요.");
                    }
                })
            }
        }

        function fn_validateJoinForm() {
            const registerForm = document.getElementById('registerForm');
            if (!registerForm) return false;
            
            let valid = true;
            
            // 이메일
            const usrId = registerForm.usrId;
            if (usrId) {
                const usrIdError = usrId.parentElement ? usrId.parentElement.nextElementSibling : null;
                if (!usrId.value || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(usrId.value)) {
                    usrId.classList.add('input-error');
                    if (usrIdError) {
                        usrIdError.style.display = 'block';
                        usrIdError.textContent = '올바른 이메일을 입력하세요.';
                    }
                    valid = false;
                }  else if (usrId.dataset.dupChecked !== "true") {
                    usrId.classList.add('input-error');
                    if (usrIdError) {
                        usrIdError.style.display = 'block';
                        usrIdError.textContent = '아이디 중복 확인을 해주세요.';
                    }
                    valid = false;
                } else {
                    usrId.classList.remove('input-error');
                    if (usrIdError) usrIdError.style.display = 'none';
                }
            }
            
            // 이름
            const name = registerForm.usrNm;
            if (name) {
                const nameError = name.nextElementSibling;
                if (!name.value) {
                    name.classList.add('input-error');
                    if (nameError) {
                        nameError.style.display = 'block';
                        nameError.textContent = '이름을 입력하세요.';
                    }
                    valid = false;
                } else {
                    name.classList.remove('input-error');
                    if (nameError) nameError.style.display = 'none';
                }
            }
            
            // 비밀번호
            const pw = registerForm.pwdNo;
            if (pw) {
                const pwError = pw.nextElementSibling;
                if (!pw.value || pw.value.length < 6) {
                    pw.classList.add('input-error');
                    if (pwError) {
                        pwError.style.display = 'block';
                        pwError.textContent = '비밀번호는 6자 이상이어야 합니다.';
                    }
                    valid = false;
                } else {
                    pw.classList.remove('input-error');
                    if (pwError) pwError.style.display = 'none';
                }
            }
            
            // 비밀번호 확인
            const pw2 = registerForm.pwdNoCheck;
            if (pw2 && pw) {
                const pw2Error = pw2.nextElementSibling;
                if (pw2.value !== pw.value) {
                    pw2.classList.add('input-error');
                    if (pw2Error) {
                        pw2Error.style.display = 'block';
                        pw2Error.textContent = '비밀번호가 맞지 않습니다.';
                    }
                    valid = false;
                } else {
                    pw2.classList.remove('input-error');
                    if (pw2Error) pw2Error.style.display = 'none';
                }
            }
            
            // 휴대폰
            const phone = registerForm.hpNo;
            if (phone) {
                const phoneError = phone.parentElement ? phone.parentElement.nextElementSibling : null;
                if (!phone.value || !/^01[016789][0-9]{7,8}$/.test(phone.value.replace(/-/g, ''))) {
                    phone.classList.add('input-error');
                    if (phoneError) {
                        phoneError.style.display = 'block';
                        phoneError.textContent = '올바른 휴대폰 번호를 입력하세요.';
                    }
                    valid = false;
                } else {
                    phone.classList.remove('input-error');
                    if (phoneError) phoneError.style.display = 'none';
                }
            }
            
            // 약관 필수 체크
            const agree1 = registerForm.agree1;
            const agree2 = registerForm.agree2;
            if (agree1 && agree2) {
                if (!agree1.checked || !agree2.checked) {
                    alert('필수 약관에 동의해주세요.');
                    valid = false;
                }
            }
            
            // 학교
            const orgCd = registerForm.orgCd;
            const orgError = document.getElementById('orgError');
            if (orgCd) {
                if (!orgCd.value) {
                    orgCd.classList.add('input-error');
                    if (orgError) {
                        orgError.style.display = 'block';
                        orgError.textContent = '학교를 입력해주세요.';
                    }
                    valid = false;
                } else {
                    orgCd.classList.remove('input-error');
                    if (orgError) orgError.style.display = 'none';
                }
            }
            
            // 학적정보
            const gradeNo = registerForm.gradeNo;
            const classNo = registerForm.classNo;
            const gradeError = document.getElementById('gradeError');
            if (gradeNo && classNo) {
                if (!gradeNo.value || !classNo.value) {
                    gradeNo.classList.add('input-error');
                    classNo.classList.add('input-error');
                    if (gradeError) {
                        gradeError.style.display = 'block';
                        gradeError.textContent = '학적정보를 입력해주세요.';
                    }
                    valid = false;
                } else {
                    gradeNo.classList.remove('input-error');
                    classNo.classList.remove('input-error');
                    if (gradeError) gradeError.style.display = 'none';
                }
            }
            
            
         // 단말 정보 검사
            const deviceError = document.getElementById('deviceError');
            const prodSeqNoInput = document.getElementById('prodSeqNo');
            const prodSeqNo = prodSeqNoInput ? prodSeqNoInput.value.trim() : "";

            if (prodSeqNo) {  // 단말이 입력된 경우에만 검사
                if (!window.deviceValid) {
                    if (deviceError) {
                        deviceError.textContent = '정상적으로 조회된 단말이 없습니다.';
                        deviceError.style.display = 'block';
                    }
                    valid = false;
                } else {
                    if (deviceError) deviceError.style.display = 'none';
                }
            } else {
                // 단말 입력 안 했을 경우: 검사도 하지 않음
                if (deviceError) deviceError.style.display = 'none';
            }
            
            if(!certFinal) {
            	valid = false;
            	alert("휴대폰 인증을 해주세요.");
            }
            
            return valid;
        }

        // 학교 검색 모달
        const loginSchoolSearchBtn = document.getElementById('loginSchoolSearchBtn');
        if (loginSchoolSearchBtn) {
            loginSchoolSearchBtn.addEventListener('click', function (e) {
                e.preventDefault();
                e.stopPropagation();

                const schoolSearchModal = document.getElementById('schoolSearchModal');
                if (schoolSearchModal && typeof bootstrap !== 'undefined') {
                    const schoolModalInstance = new bootstrap.Modal(schoolSearchModal, {
                        backdrop: false,
                        keyboard: false
                    });
                    
                    schoolSearchModal.addEventListener('show.bs.modal', function() {
                        this.removeAttribute('aria-hidden');
                    });
                    
                    schoolSearchModal.addEventListener('shown.bs.modal', function() {
                        this.removeAttribute('aria-hidden');
                    });
                    
                    schoolSearchModal.addEventListener('hidden.bs.modal', function() {
                        this.setAttribute('aria-hidden', 'true');
                    });
                    
                    schoolModalInstance.show();
                }
            });
        }

        // 인증번호 전송 버튼 클릭 이벤트
        const phoneInput = document.getElementById('hpNo');
        const sendCertBtn = $("#sendCertBtn") ? $("#sendCertBtn") : null;
        const certifiedBox = document.querySelector('.auth-input-group.certified');

        if (sendCertBtn && certifiedBox && phoneInput) {
            sendCertBtn.on('click', function(e) {
                e.preventDefault();
                
                const phoneValue = phoneInput.value.trim();
                if (!phoneValue) {
                    alert('휴대폰 번호를 입력해주세요.');
                    phoneInput.focus();
                    return;
                }
                
                if (!/^01[016789][0-9]{7,8}$/.test(phoneValue.replace(/-/g, ''))) {
                    alert('올바른 휴대폰 번호를 입력해주세요.');
                    phoneInput.focus();
                    return;
                }
                
                $.post("/sendCertCode", {hpNo : phoneValue}, function(res){
              	  if(res.statusName == "success") {
              		  certCheck = true;
              		  certSeq = res.seq;
              	      $('#sendCertBtn').text("재전송하기")
                      certifiedBox.style.display = 'block';
                      alert('인증번호가 전송되었습니다.');
              	  } else if(res.statusName == 'fail'){
              		  alert("인증번호 발송에 실패하였습니다.");
              	  } else {
              		  alert("서버오류가 발생하였습니다. \n관리자에게 문의하세요.");
              	  }
                })
                

            });
        }
        
        // 인증번호 확인 버튼 클릭 이벤트
        const certInput = certifiedBox ? certifiedBox.querySelector('input[name="cert"]') : null;
        const certConfirmBtn = $("#checkCertBtn");
        
        if (certConfirmBtn && certInput) {
            certConfirmBtn.on('click', function(e) {
                e.preventDefault();
                
                const certValue = certInput.value.trim();
                if (!certValue) {
                    alert('인증번호를 입력해주세요.');
                    certInput.focus();
                    return;
                }
                
                $.post("/checkCertCode", {seq : certSeq , certCode : certValue}, function(res){
              	  if(res.status == 'success') {
              		  certCheck = false;
              		  certSeq = null;
              		  certFinal = true;
              		  $("#hpNo").prop("readonly", true);
              		  $("#sendCertBtn").prop("disabled", true);
              		  $("#checkCertBtn").prop("disabled", true);
              		  alert("인증되었습니다.")
              	  } else if(res.status == 'fail'){
              		  alert("인증번호가 일치하지 않습니다.")
              	  } else {
              		  alert("서버에러가 발생하였습니다.\n관리자에게 문의하세요.")
              	  }
                })
            });
        }        
        // -----------------------------------------------------------------
        window.fetchDeviceInfo = function () {
            const errorBox = document.getElementById("formError");
            const resultBox = document.getElementById("deviceResult");

            // 학교 선택 먼저 확인
            if (!window.selectedRowData || !selectedRowData.ORG_CD) {
                errorBox.innerText = "단말 조회 전에 먼저 학교를 선택해주세요.";
                errorBox.style.display = "block";
                window.deviceValid = false; 
                return;
            }

            const prodSeqNo = document.getElementById("prodSeqNo").value.trim();
            if (!prodSeqNo) {
                errorBox.innerText = "단말일련번호를 입력해주세요.";
                errorBox.style.display = "block";
                window.deviceValid = false; 
                return;
            }

            errorBox.style.display = "none";

            // 학교 코드 함께 전달
            const orgCd = selectedRowData["ORG_CD"];
            fetch(`/device/info?prodSeqNo=${encodeURIComponent(prodSeqNo)}&orgCd=${encodeURIComponent(orgCd)}`)
                .then(res => res.json())
                .then(res => {
                    const resultBox = document.getElementById("deviceResult");
                    resultBox.classList.remove("device-success", "device-fail");

                    if (res.status === "success") {
                        document.getElementById("asstMngNo").value = res.data.asstMngNo;
                        resultBox.innerText = "단말이 조회되었습니다.";
                        resultBox.style.color = "#28a745";
                        resultBox.style.display = "block";
                        window.deviceValid = true;
                    } else {
                        resultBox.innerText = res.message || "해당 학교에 등록된 단말이 없습니다.";
                        resultBox.style.color = "#dc3545";
                        resultBox.style.display = "block";
                        document.getElementById("asstMngNo").value = "";
                        window.deviceValid = false;
                    }
                })
                .catch(err => {
                    const resultBox = document.getElementById("deviceResult");
                    resultBox.innerText = "서버 오류";
                    resultBox.style.color = "#dc3545";
                    resultBox.style.display = "block";
                    window.deviceValid = false;
                }); 
        };

        const fetchBtn = document.getElementById("fetchBtn");
        if (fetchBtn) {
            fetchBtn.addEventListener("click", window.fetchDeviceInfo);
        }
    });
})();