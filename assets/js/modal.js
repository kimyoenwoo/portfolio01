document.addEventListener('DOMContentLoaded', function () {
  // 마이페이지 버튼 클릭 → 모달 열기 (index.jsp용)
  const mypageButton = document.querySelector('.main-info-more');
  const openDeviceTab = document.getElementById('openDeviceTab');
  
  if (mypageButton) {
    mypageButton.addEventListener('click', () => {
      activateTab('tab-info');
      const modal = new bootstrap.Modal(document.getElementById('mypageModal'));
      modal.show();
    });
  }
  
  if (openDeviceTab) {
    openDeviceTab.addEventListener('click', () => {
      activateTab('tab-device');
      const modal = new bootstrap.Modal(document.getElementById('mypageModal'));
      modal.show();
    });
  }
  
  function activateTab(tabId) {
    document.querySelectorAll('.tabs .tab-item').forEach(t => t.classList.remove('on'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('on'));
    document.querySelector(`.tabs .tab-item[data-tab="${tabId}"]`).classList.add('on');
    document.getElementById(tabId).classList.add('on');
  }
  
  // 개선된 스크롤 잠금 함수 (즉시 반영)
  function enforceScrollLock() {
    // 모든 가능한 모달 상태를 체크
    const openedModals = document.querySelectorAll('.modal.show, .modal.showing');
    const hasOpenModal = openedModals.length > 0;
    
    // Bootstrap이 자동으로 추가하는 modal-open 클래스도 체크
    const hasModalOpenClass = document.body.classList.contains('modal-open');
    
    // 하나라도 모달이 열려있으면 무조건 스크롤 잠금
    if (hasOpenModal || hasModalOpenClass) {
      if (!document.body.classList.contains('modal-open')) {
        document.body.classList.add('modal-open');
      }
      document.body.style.overflow = 'hidden';
      document.body.style.paddingRight = ''; // Bootstrap이 관리하도록 둠
    } else {
      // 모든 모달이 닫혔을 때만 스크롤 잠금 해제
      document.body.classList.remove('modal-open');
      document.body.style.overflow = '';
      document.body.style.paddingRight = '';
    }
  }
  
  // MutationObserver를 사용하여 모달 상태 변화를 실시간 감지
  const modalObserver = new MutationObserver(function(mutations) {
    mutations.forEach(function(mutation) {
      if (mutation.type === 'attributes' && 
          (mutation.attributeName === 'class' || mutation.attributeName === 'style')) {
        // 모달 클래스나 스타일이 변경될 때마다 즉시 체크
        enforceScrollLock();
      }
    });
  });
  
  // 🔥 접근성 문제 해결: 모든 모달에 aria-hidden 관리 추가
  function handleModalAccessibility(modal) {
    // 모달이 열릴 때 - aria-hidden 제거
    modal.addEventListener('show.bs.modal', function() {
      this.removeAttribute('aria-hidden');
      // 포커스 관리: 모달 내 첫 번째 포커스 가능한 요소에 포커스
      setTimeout(() => {
        const focusableElement = this.querySelector('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
        if (focusableElement) {
          focusableElement.focus();
        }
      }, 150);
    });
    
    modal.addEventListener('shown.bs.modal', function() {
      this.removeAttribute('aria-hidden');
      enforceScrollLock();
    });
    
    // 모달이 닫힐 때 - aria-hidden 복원
    modal.addEventListener('hide.bs.modal', function() {
      setTimeout(enforceScrollLock, 10);
    });
    
    modal.addEventListener('hidden.bs.modal', function() {
      this.setAttribute('aria-hidden', 'true');
      setTimeout(enforceScrollLock, 10);
    });
  }
  
  // 🔥 폼 유효성 검사 문제 해결: 숨겨진 required 필드 처리
  function handleHiddenRequiredFields(modal) {
    const hiddenRequiredInputs = modal.querySelectorAll('input[required][style*="display: none"], input[required][style*="display:none"]');
    
    // 모달이 열릴 때 숨겨진 required 필드의 required 속성 임시 제거
    modal.addEventListener('show.bs.modal', function() {
      hiddenRequiredInputs.forEach(input => {
        input.setAttribute('data-was-required', 'true');
        input.removeAttribute('required');
      });
    });
    
    // 모달이 닫힐 때 required 속성 복원 (필요한 경우)
    modal.addEventListener('hidden.bs.modal', function() {
      hiddenRequiredInputs.forEach(input => {
        if (input.getAttribute('data-was-required') === 'true') {
          input.setAttribute('required', '');
          input.removeAttribute('data-was-required');
        }
      });
    });
  }
  
  // 🔥 Tabulator 안전 처리
  function handleTabulatorSafety() {
    // Tabulator가 로드되었고 테이블 요소가 존재하는지 확인
    if (typeof Tabulator !== 'undefined') {
      const tableElements = document.querySelectorAll('[data-tabulator], .tabulator, #example-table');
      
      tableElements.forEach(tableElement => {
        if (tableElement && !tableElement._tabulator) {
          try {
            const table = new Tabulator(tableElement, {
              // 기본 설정
            });
            
            // 테이블이 완전히 빌드된 후에만 다른 함수 호출
            table.on("tableBuilt", function(){
              // adjustGridHeight 같은 함수가 있다면 여기서 안전하게 호출
              if (typeof adjustGridHeight === 'function') {
                try {
                  adjustGridHeight();
                } catch (error) {
                  console.warn('adjustGridHeight 실행 중 오류:', error);
                }
              }
            });
            
            // 에러 핸들링
            table.on("tableBuilt", function(){
              // 테이블 빌드 완료 후 실행할 추가 로직
            });
            
          } catch (error) {
            console.warn('Tabulator 초기화 실패:', error);
          }
        }
      });
    }
  }
  
  // 모든 모달에 Observer 등록 및 이벤트 바인딩 + 접근성 개선
  document.querySelectorAll('.modal').forEach(modal => {
    // 기존 MutationObserver로 실시간 감지
    modalObserver.observe(modal, {
      attributes: true,
      attributeFilter: ['class', 'style']
    });
    
    // 🔥 접근성 및 폼 유효성 문제 해결 적용
    handleModalAccessibility(modal);
    handleHiddenRequiredFields(modal);
    
    // 기존 모달 이벤트들
    modal.addEventListener('show.bs.modal', () => {
      enforceScrollLock();
    });
    
    modal.addEventListener('shown.bs.modal', () => {
      enforceScrollLock();
    });
    
    modal.addEventListener('hide.bs.modal', () => {
      setTimeout(enforceScrollLock, 10);
    });
    
    modal.addEventListener('hidden.bs.modal', () => {
      setTimeout(enforceScrollLock, 10);
    });
  });
  
  // body의 클래스 변화도 감지
  const bodyObserver = new MutationObserver(function(mutations) {
    mutations.forEach(function(mutation) {
      if (mutation.type === 'attributes' && mutation.attributeName === 'class') {
        // Bootstrap이 modal-open 클래스를 제거하려고 할 때 방지
        const hasOpenModal = document.querySelectorAll('.modal.show, .modal.showing').length > 0;
        if (hasOpenModal && !document.body.classList.contains('modal-open')) {
          document.body.classList.add('modal-open');
          document.body.style.overflow = 'hidden';
        }
      }
    });
  });
  
  bodyObserver.observe(document.body, {
    attributes: true,
    attributeFilter: ['class']
  });
  
  // 🔥 Tabulator 안전 처리 실행
  handleTabulatorSafety();
  
  // 초기 페이지 로드 시에도 체크
  setTimeout(enforceScrollLock, 100);
  
  // 🔥 DOM 요소 안전 확인 함수
  function safeElementAccess(elementId, callback) {
    const element = document.getElementById(elementId);
    if (element && element.offsetWidth !== undefined) {
      try {
        callback(element);
      } catch (error) {
        console.warn(`${elementId} 요소 처리 중 오류:`, error);
      }
    }
  }
  
  // 🔥 윈도우 리사이즈 시 안전한 처리
  let resizeTimeout;
  window.addEventListener('resize', function() {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
      if (typeof adjustGridHeight === 'function') {
        safeElementAccess('grid', () => {
          adjustGridHeight();
        });
      }
    }, 100);
  });
  
  // 전역에서 사용할 수 있도록 함수 노출
  window.enforceScrollLock = enforceScrollLock;
  window.activateTab = activateTab;
  window.safeElementAccess = safeElementAccess;
});