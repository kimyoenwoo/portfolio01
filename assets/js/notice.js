/**
 * 알림사항 관련 JavaScript 통합 파일
 * notice.jsp, noticeView.jsp, noticeWrite.jsp의 스크립트를 통합
 */

$(document).ready(function() {
	
	$.get("/notice/selectNoticList", {}, (res) => {
		if(res.status == 'success') {
			let noticeList = res.noticeList;
			if(noticeList && noticeList.length > 0) {
				for (var i = 0; i < noticeList.length; i++) {
					let noticeObj = noticeList[i];
					$("#noticeBody").append(
							`<tr data-notice-id="${noticeObj.NOTC_SEQ}" data-ctpveducd="${noticeObj.CTPV_EDU_CD}">
						        <td class="num"><span>${i+1}</span></td>
						        <td class="title">
									<a href="javascript:clickSectionMnu('/notice/view/${noticeObj.NOTC_SEQ}?ctpvEduCd=${noticeObj.CTPV_EDU_CD}', false, false)">
									    ${noticeObj.NOTC_TITLE}
									</a>
						        </td>
						        <td class="writer">${noticeObj.REG_USR_ID}</td>
						        <td class="date">${noticeObj.REG_YMD}</td>
						        <td class="views">128</td>
						    </tr>`
						)
				}
			} else {
			}
		} else {
			alert("서버오류가 발생하였습니다.\n관리자에게 문의하세요.")
		}
	})
})

/**
 * 정렬 후 allNotices 배열 업데이트
 */
function updateAllNoticesAfterSort(sortedRows) {
    allNotices = Array.from(sortedRows).map((row, index) => ({
        element: row,
        id: row.dataset.noticeId || (index + 1).toString(),
        title: row.querySelector('.title a')?.textContent.trim() || '',
        writer: row.querySelector('.writer')?.textContent.trim() || '',
        date: row.querySelector('.date')?.textContent.trim() || '',
        views: parseInt(row.querySelector('.views')?.textContent.trim()) || 0,
        index: index
    }));
    
    // 검색이 적용되어 있다면 필터링도 다시 적용
    const searchInput = document.getElementById('noticeSearch');
    if (searchInput && searchInput.value.trim()) {
        const searchTerm = searchInput.value.trim().toLowerCase();
        filteredNotices = allNotices.filter(notice => {
            const titleMatch = notice.title.toLowerCase().includes(searchTerm);
            const writerMatch = notice.writer.toLowerCase().includes(searchTerm);
            return titleMatch || writerMatch;
        });
    } else {
        filteredNotices = [...allNotices];
    }
}

// ================================
// 공통 변수 및 설정
// ================================
let currentPage = 1;
let totalPages = 1;
let itemsPerPage = getItemsPerPage();
let allNotices = [];
let filteredNotices = [];
let currentAction = '';

// 정렬 관련 변수
let sortDirection = {}; // 각 컬럼별 정렬 방향 기억
let currentSortColumn = -1; // 현재 정렬된 컬럼 인덱스

// ================================
// 정렬 기능 (새로 추가)
// ================================

/**
 * 테이블 정렬 함수
 */
function sortTable(columnIndex, type) {
    
    const table = document.querySelector('.board-table tbody');
    const rows = Array.from(table.querySelectorAll('tr'));

    // 이전 방향과 반대로 정렬 방향 결정
    if (currentSortColumn === columnIndex) {
        sortDirection[columnIndex] = !sortDirection[columnIndex];
    } else {
        sortDirection[columnIndex] = true; // 새로운 컬럼은 기본적으로 오름차순
    }
    
    currentSortColumn = columnIndex;
    

    rows.sort((a, b) => {
        let valA, valB;
        
        if (type === 'num') {
            // 번호나 조회수의 경우
            valA = parseInt(a.cells[columnIndex].innerText.trim().replace(/,/g, ''), 10);
            valB = parseInt(b.cells[columnIndex].innerText.trim().replace(/,/g, ''), 10);
        } else if (type === 'date') {
            // 날짜의 경우
            valA = new Date(a.cells[columnIndex].innerText.trim());
            valB = new Date(b.cells[columnIndex].innerText.trim());
        } else {
            // 텍스트의 경우 (제목은 링크 텍스트 추출)
            if (columnIndex === 1) { // 제목 컬럼
                const linkA = a.cells[columnIndex].querySelector('a');
                const linkB = b.cells[columnIndex].querySelector('a');
                valA = linkA ? linkA.innerText.trim() : a.cells[columnIndex].innerText.trim();
                valB = linkB ? linkB.innerText.trim() : b.cells[columnIndex].innerText.trim();
            } else {
                valA = a.cells[columnIndex].innerText.trim();
                valB = b.cells[columnIndex].innerText.trim();
            }
            // 문자열 정렬을 위해 localeCompare 사용
            return sortDirection[columnIndex] ? 
                valA.localeCompare(valB, 'ko') : 
                valB.localeCompare(valA, 'ko');
        }

        // 숫자나 날짜 정렬
        if (valA < valB) return sortDirection[columnIndex] ? -1 : 1;
        if (valA > valB) return sortDirection[columnIndex] ? 1 : -1;
        return 0;
    });

    // 정렬된 행을 다시 tbody에 추가
    rows.forEach(row => table.appendChild(row));

    // 화살표 상태 업데이트
    updateSortArrows(columnIndex);
    
    // 정렬 후 allNotices 배열도 업데이트
    updateAllNoticesAfterSort(rows);
    
    // 페이지네이션이 활성화되어 있다면 다시 적용
    if (totalPages > 1) {
        showPage(currentPage);
    }
    
    // 정렬 후 allNotices 배열도 업데이트
    updateAllNoticesAfterSort(rows);
    
    // 페이지네이션이 활성화되어 있다면 다시 적용
    if (totalPages > 1) {
        showPage(currentPage);
    }
}

/**
 * 정렬 화살표 상태 업데이트
 */
function updateSortArrows(activeColumnIndex) {
    
    // 1. 모든 화살표 컨테이너에서 active 제거
    document.querySelectorAll('.sort-arrow').forEach(arrow => {
        arrow.classList.remove('active');
    });
    
    // 2. 모든 개별 화살표에서 active 제거
    document.querySelectorAll('.arrow-up, .arrow-down').forEach(arrowPart => {
        arrowPart.classList.remove('active');
    });

    // 3. 현재 정렬된 컬럼의 화살표만 활성화
    const currentArrow = document.querySelector(`.sort-arrow[data-column="${activeColumnIndex}"]`);
    
    if (currentArrow) {
        // 화살표 컨테이너 활성화
        currentArrow.classList.add('active');
        
        if (sortDirection[activeColumnIndex]) {
            // 오름차순 - arrow-up 활성화
            const upArrow = currentArrow.querySelector('.arrow-up');
            if (upArrow) {
                upArrow.classList.add('active');
            }
        } else {
            // 내림차순 - arrow-down 활성화
            const downArrow = currentArrow.querySelector('.arrow-down');
            if (downArrow) {
                downArrow.classList.add('active');
            }
        }
    } else {
    }
}

/**
 * 정렬 후 allNotices 배열 업데이트
 */
function updateAllNoticesAfterSort(sortedRows) {
    allNotices = Array.from(sortedRows).map((row, index) => ({
        element: row,
        id: row.dataset.noticeId || (index + 1).toString(),
        title: row.querySelector('.title a')?.textContent.trim() || '',
        writer: row.querySelector('.writer')?.textContent.trim() || '',
        date: row.querySelector('.date')?.textContent.trim() || '',
        views: parseInt(row.querySelector('.views')?.textContent.trim()) || 0,
        index: index
    }));
    
    // 검색이 적용되어 있다면 필터링도 다시 적용
    const searchInput = document.getElementById('noticeSearch');
    if (searchInput && searchInput.value.trim()) {
        const searchTerm = searchInput.value.trim().toLowerCase();
        filteredNotices = allNotices.filter(notice => {
            const titleMatch = notice.title.toLowerCase().includes(searchTerm);
            const writerMatch = notice.writer.toLowerCase().includes(searchTerm);
            return titleMatch || writerMatch;
        });
    } else {
        filteredNotices = [...allNotices];
    }
}

// ================================
// 유틸리티 함수
// ================================

/**
 * 화면 크기에 따른 아이템 개수 결정
 */
function getItemsPerPage() {
    if (window.innerWidth <= 768) {
        return 5; // 모바일: 5개
    } else {
        return 10; // 데스크톱: 10개
    }
}

/**
 * 디바운스 함수 (리사이즈 이벤트 최적화)
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * clickSectionMnu 함수가 정의되지 않은 경우를 대비한 폴백
 */
function ensureClickSectionMnu() {
    if (typeof clickSectionMnu === 'undefined') {
        window.clickSectionMnu = function(url, loginReqYn, saveFlag) {
            // 폴백: 일반 페이지 이동
            const contextPath = document.querySelector('meta[name="context-path"]')?.content || '';
            location.href = contextPath + url;
        };
    }
}

// ================================
// 목록 페이지 관련 함수 (notice.jsp)
// ================================

/**
 * 화면 크기 변경 시 페이지네이션 재조정
 */
function handleResize() {
    const newItemsPerPage = getItemsPerPage();
    
    if (newItemsPerPage !== itemsPerPage) {
        itemsPerPage = newItemsPerPage;
        
        // 현재 보고 있던 첫 번째 아이템의 인덱스 계산
        const currentFirstItemIndex = (currentPage - 1) * itemsPerPage;
        
        // 새로운 아이템 개수로 페이지 재계산
        totalPages = Math.ceil(filteredNotices.length / itemsPerPage);
        currentPage = Math.floor(currentFirstItemIndex / itemsPerPage) + 1;
        
        // 페이지가 범위를 벗어나지 않도록 조정
        if (currentPage > totalPages) currentPage = totalPages;
        if (currentPage < 1) currentPage = 1;
        
        // UI 업데이트
        showPage(currentPage);
    }
}

/**
 * 모든 행 숨기는 함수
 */
function hideAllRows() {
    allNotices.forEach((notice, index) => {
        notice.element.style.display = 'none';
        notice.element.classList.remove('show-row');
    });
}

/**
 * 페이지네이션 초기화
 */
function initializePagination() {
    const rows = document.querySelectorAll('.board-table tbody tr');
    if (rows.length === 0) {
        //console.warn('⚠️ 테이블 행이 없습니다');
        return;
    }
    
    // 현재 화면 크기 로그
    
    // 데이터 구조 생성
    allNotices = Array.from(rows).map((row, index) => ({
        element: row,
        id: row.dataset.noticeId || (index + 1).toString(),
        title: row.querySelector('.title a')?.textContent.trim() || '',
        writer: row.querySelector('.writer')?.textContent.trim() || '',
        date: row.querySelector('.date')?.textContent.trim() || '',
        views: parseInt(row.querySelector('.views')?.textContent.trim()) || 0,
        index: index
    }));
    
    filteredNotices = [...allNotices];
    totalPages = Math.ceil(filteredNotices.length / itemsPerPage);
    
    // 첫 페이지 표시
    showPage(1);
    
    // 페이지네이션 UI 업데이트
    updatePaginationUI();
    
    // 검색 기능 연결
    setupSearch();
    
    // 이전/다음 버튼 연결
    setupNavigationButtons();
    
    // 리사이즈 이벤트 연결
    window.addEventListener('resize', debounce(handleResize, 250));
}

/**
 * 페이지 표시 함수
 */
function showPage(pageNumber) {
    // 검색 결과가 없으면 아무것도 표시하지 않음
    if (filteredNotices.length === 0) {
        hideAllRows();
        return;
    }
    
    if (pageNumber < 1 || pageNumber > totalPages) {
       // console.warn('⚠️ 잘못된 페이지 번호:', pageNumber);
        return;
    }
    
    currentPage = pageNumber;
    
    // 모든 행 먼저 숨기기
    hideAllRows();
    
    // 현재 페이지에 표시할 데이터 계산
    const startIndex = (pageNumber - 1) * itemsPerPage;
    const endIndex = Math.min(startIndex + itemsPerPage, filteredNotices.length);
    
    // 현재 페이지의 필터링된 공지사항만 표시
    for (let i = startIndex; i < endIndex; i++) {
        const notice = filteredNotices[i];
        if (notice && notice.element) {
            notice.element.style.display = 'table-row';
            notice.element.classList.add('show-row');
        }
    }
    
    // 페이지네이션 UI 업데이트
    updatePaginationUI();
}

/**
 * 페이지네이션 UI 업데이트
 */
function updatePaginationUI() {
    const pageNumbers = document.getElementById('pageNumbers');
    const prevBtn = document.querySelector('.page-btn.prev');
    const nextBtn = document.querySelector('.page-btn.next');
    
    if (!pageNumbers) return;
    
    // 검색 결과가 없으면 페이지네이션도 숨기기
    if (filteredNotices.length === 0) {
        pageNumbers.innerHTML = '';
        if (prevBtn) prevBtn.disabled = true;
        if (nextBtn) nextBtn.disabled = true;
        return;
    }
    
    // 페이지 번호 버튼 생성
    pageNumbers.innerHTML = '';
    
    for (let i = 1; i <= totalPages; i++) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = i;
        button.className = i === currentPage ? 'active' : '';
        
        button.addEventListener('click', () => showPage(i));
        pageNumbers.appendChild(button);
    }
    
    // 이전/다음 버튼 상태 업데이트
    if (prevBtn) prevBtn.disabled = currentPage === 1;
    if (nextBtn) nextBtn.disabled = currentPage === totalPages;
}

/**
 * 검색 기능 설정
 */
function setupSearch() {
    const searchInput = document.getElementById('noticeSearch');
    if (!searchInput) {
        //console.warn('⚠️ 검색 입력창을 찾을 수 없습니다');
        return;
    }
    
    // 검색 함수
    function performSearch() {
        const searchTerm = searchInput.value.trim().toLowerCase();
        
        if (!searchTerm) {
            // 검색어가 없으면 모든 데이터 표시
            filteredNotices = [...allNotices];
        } else {
            // 검색어로 필터링
            filteredNotices = allNotices.filter(notice => {
                const titleMatch = notice.title.toLowerCase().includes(searchTerm);
                const writerMatch = notice.writer.toLowerCase().includes(searchTerm);
                return titleMatch || writerMatch;
            });
        }
        
        // 검색 결과에 따른 UI 처리
        const noResultsMessage = document.getElementById('noResultsMessage');
        const pagination = document.querySelector('.pagination');
        
        if (filteredNotices.length === 0 && searchTerm) {
            // 모든 행 숨기기
            hideAllRows();
            
            // "검색 결과 없음" 메시지 표시
            if (noResultsMessage) {
                noResultsMessage.style.display = 'block';
            }
            
            // 페이지네이션 숨기기
            if (pagination) {
                pagination.style.display = 'none';
            }
            
            // 페이지 변수 초기화
            currentPage = 1;
            totalPages = 0;
            
        } else {
            // "검색 결과 없음" 메시지 숨기기
            if (noResultsMessage) {
                noResultsMessage.style.display = 'none';
            }
            
            // 페이지네이션 보이기
            if (pagination) {
                pagination.style.display = 'flex';
            }
            
            // 페이지 재계산 (현재 itemsPerPage 사용)
            currentPage = 1;
            totalPages = Math.ceil(filteredNotices.length / itemsPerPage);
            
            // 첫 페이지 표시
            showPage(1);
        }
    }
    
    // 이벤트 리스너 연결
    searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            performSearch();
        }
    });
    
    // 실시간 검색
    searchInput.addEventListener('input', function() {
        performSearch();
    });
}


function getFileIcon(fileName) {
    const ext = fileName.split('.').pop().toLowerCase();
    const iconMap = {
        'pdf': '<i class="bi bi-file-earmark-pdf-fill" style="color: #dc3545;"></i>',
        'doc': '<i class="bi bi-file-earmark-word-fill" style="color: #2b579a;"></i>',
        'docx': '<i class="bi bi-file-earmark-word-fill" style="color: #2b579a;"></i>',
        'xls': '<i class="bi bi-file-earmark-excel-fill" style="color: #217346;"></i>',
        'xlsx': '<i class="bi bi-file-earmark-excel-fill" style="color: #217346;"></i>',
        'ppt': '<i class="bi bi-file-earmark-ppt-fill" style="color: #d24726;"></i>',
        'pptx': '<i class="bi bi-file-earmark-ppt-fill" style="color: #d24726;"></i>',
        'jpg': '<i class="bi bi-file-earmark-image-fill" style="color: #019ac4;"></i>',
        'jpeg': '<i class="bi bi-file-earmark-image-fill" style="color: #019ac4;"></i>',
        'png': '<i class="bi bi-file-earmark-image-fill" style="color: #019ac4;"></i>',
        'gif': '<i class="bi bi-file-earmark-image-fill" style="color: #019ac4;"></i>',
        'txt': '<i class="bi bi-file-earmark-text-fill" style="color: #6c757d;"></i>',
        'zip': '<i class="bi bi-file-earmark-zip-fill" style="color: #fd7e14;"></i>',
        'rar': '<i class="bi bi-file-earmark-zip-fill" style="color: #fd7e14;"></i>',
        'exe': '<i class="bi bi-gear-fill" style="color: #495057;"></i>',
        'default': '<i class="bi bi-paperclip" style="color: #6c757d;"></i>'
    };
    return iconMap[ext] || iconMap.default;
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

/**
 * 이전/다음 버튼 설정
 */
function setupNavigationButtons() {
    const prevBtn = document.querySelector('.page-btn.prev');
    const nextBtn = document.querySelector('.page-btn.next');
    
    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            if (currentPage > 1) showPage(currentPage - 1);
        });
    }
    
    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            if (currentPage < totalPages) showPage(currentPage + 1);
        });
    }
}

/**
 * changePage 함수 (기존 HTML에서 사용)
 */
function changePage(direction) {
    if (direction === 'prev' && currentPage > 1) {
        showPage(currentPage - 1);
    } else if (direction === 'next' && currentPage < totalPages) {
        showPage(currentPage + 1);
    }
}

/**
 * searchNotices 함수 (기존 HTML에서 사용)
 */
function searchNotices() {
    const searchInput = document.getElementById('noticeSearch');
    if (searchInput) {
        const event = new Event('input', { bubbles: true });
        searchInput.dispatchEvent(event);
    } else {
        //console.error('❌ 검색 입력창을 찾을 수 없음');
    }
}

// ================================
// 상세보기 페이지 관련 함수 (noticeView.jsp)
// ================================

/**
 * 비밀번호 모달 표시
 */
function showPasswordModal(action) {
    currentAction = action;
    const actionTypeElement = document.getElementById('actionType');
    if (actionTypeElement) {
        actionTypeElement.textContent = action === 'edit' ? '수정' : '삭제';
    }
    
    // Bootstrap 모달 표시
    const modalElement = document.getElementById('passwordModal');
    if (modalElement && typeof bootstrap !== 'undefined') {
        const modal = new bootstrap.Modal(modalElement);
        modal.show();
        
        // 모달이 열린 후 포커스 주기
        setTimeout(() => {
            const passwordInput = document.getElementById('passwordInput');
            if (passwordInput) passwordInput.focus();
        }, 300);
    }
}

/**
 * 비밀번호 확인
 */
function verifyPassword() {
    const passwordInput = document.getElementById('passwordInput');
    if (!passwordInput) return;
    
    const password = passwordInput.value;
    
    if (password === '1234') {
        if (currentAction === 'edit') {
            // 현재 게시글 ID 가져오기
            const noticeId = getCurrentNoticeId();
            ensureClickSectionMnu();
            clickSectionMnu(`/notice/edit/${noticeId}`, false, false);
        } else {
            if (confirm('정말 삭제하시겠습니까?')) {
                alert('삭제되었습니다.');
                ensureClickSectionMnu();
                clickSectionMnu('/notice', false, false);
            }
        }
    } else {
        alert('비밀번호가 일치하지 않습니다.');
    }
    
    // 모달 닫기
    const modalElement = document.getElementById('passwordModal');
    if (modalElement && typeof bootstrap !== 'undefined') {
        const modalInstance = bootstrap.Modal.getInstance(modalElement);
        if (modalInstance) modalInstance.hide();
    }
    passwordInput.value = '';
}

/**
 * 현재 게시글 ID 가져오기
 */
function getCurrentNoticeId() {
    // URL에서 ID 추출 또는 데이터 속성에서 가져오기
    const pathArray = window.location.pathname.split('/');
    const id = pathArray[pathArray.length - 1];
    return id || '1'; // 기본값
}

/**
 * 목록 페이지로 이동
 */
function goToList() {
    ensureClickSectionMnu();
    clickSectionMnu('/notice', false, false);
}

/**
 * 이전글/다음글 네비게이션 설정
 */

/**
 * 상세보기 페이지 초기화
 */
function initializeNoticeView() {
    // 비밀번호 모달 이벤트 설정
    const confirmButton = document.getElementById('confirmPasswordBtn');
    const passwordInput = document.getElementById('passwordInput');
    
    if (confirmButton) {
        confirmButton.addEventListener('click', verifyPassword);
    }
    
    if (passwordInput) {
        passwordInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                verifyPassword();
            }
        });
    }
    
    // 이전글/다음글 네비게이션 설정
}

// ================================
// 작성 페이지 관련 함수 (noticeWrite.jsp)
// ================================

/**
 * 공지사항 등록 처리
 */
function submitNotice(event) {
    if (event) event.preventDefault();
    
    const title = document.getElementById('title')?.value;
    const content = document.getElementById('content')?.value;
    const password = document.getElementById('password')?.value;
    
    if (!title || !content || !password) {
        alert('모든 필드를 입력해주세요.');
        return false;
    }
    
    if (confirm('공지사항을 등록하시겠습니까?')) {
        const formData = new FormData();
        formData.append('title', title);
        formData.append('content', content);
        formData.append('password', password);
        
        // AJAX로 서버에 전송
        fetch('/notice/write', {
            method: 'POST',
            body: formData
        })
        .then(response => {
            // JSON 응답인지 확인
            const contentType = response.headers.get('content-type');
            if (contentType && contentType.includes('application/json')) {
                return response.json();
            } else {
                return response.text().then(text => {
                    throw new Error('JSON 응답이 아닙니다.');
                });
            }
        })
        .then(data => {
            if (data.success) {
                alert(data.message || '공지사항이 등록되었습니다.');
                
                // SPA 방식으로 이동
                ensureClickSectionMnu();
                clickSectionMnu('/notice', false, false);
            } else {
                alert(data.message || '등록 중 오류가 발생했습니다.');
            }
        })
        .catch(error => {
            alert('등록 중 오류가 발생했습니다: ' + error.message);
        });
    }
    
    return false;
}

/**
 * 작성 페이지 초기화
 */
function initializeNoticeWrite() {
    const noticeForm = document.getElementById('noticeForm');
    if (noticeForm) {
        noticeForm.addEventListener('submit', submitNotice);
    }
}

// ================================
// 페이지별 초기화 함수
// ================================

/**
 * 현재 페이지 타입 감지
 */
function detectPageType() {
    const path = window.location.pathname;
    
    if (path.includes('/notice/write') || path.includes('/notice/edit')) {
        return 'write';
    } else if (path.includes('/notice/view/')) {
        return 'view';
    } else if (path.includes('/notice')) {
        return 'list';
    }
    
    // DOM 요소로 페이지 타입 감지
    if (document.getElementById('noticeForm')) {
        return 'write';
    } else if (document.getElementById('prevPost') || document.getElementById('nextPost')) {
        return 'view';
    } else if (document.querySelector('.board-table')) {
        return 'list';
    }
    
    return 'unknown';
}

/**
 * 페이지별 초기화 실행
 */
function initializeNoticePage() {
    const pageType = detectPageType();
    
    // clickSectionMnu 함수 보장
    ensureClickSectionMnu();
    
    switch (pageType) {
        case 'list':
            setTimeout(initializePagination, 100);
            break;
        case 'view':
            setTimeout(initializeNoticeView, 100);
            break;
        case 'write':
            setTimeout(initializeNoticeWrite, 100);
            break;
        default:
           // console.warn('⚠️ 알 수 없는 페이지 타입');
    }
}

// ================================
// 전역 함수 노출 (기존 JSP에서 사용하는 함수들)
// ================================
window.changePage = changePage;
window.searchNotices = searchNotices;
window.showPasswordModal = showPasswordModal;
window.verifyPassword = verifyPassword;
window.goToList = goToList;
window.submitNotice = submitNotice;
window.sortTable = sortTable; // 정렬 함수 추가
window.updateSortArrows = updateSortArrows; // 화살표 업데이트 함수 추가

// ================================
// 초기화 실행
// ================================

// DOM 로드 완료 시 초기화
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeNoticePage);
} else {
    initializeNoticePage();
}