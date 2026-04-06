// ===============================================
// 🎯 SOLUTION.JS - 통합 솔루션 관리 스크립트
// ===============================================
var usrCtpvEduCd
$(document).ready(function() {
	searchCategory("");
});


function searchCategory(searchTxt) {
	$.get("/solution/selectFaqModel", null , function(res) {
		$("#category-item").empty();
		let faqModelList = res.faqModelList;
        $("#category-item").append(`
	            <button class="category-btn active" data-category="all">
	                <i class="bi bi-database-gear"></i> 
	                <span>전체</span>
	            </button>
	        `);
	    faqModelList.forEach(item => {
	        $("#category-item").append(`
	            <button class="category-btn" data-category="${item.faqModelCd}">
	                <i class="bi bi-database-gear"></i> 
	                <span>${item.faqModelNm}</span>
	            </button>
	        `);
	    });
	    
	    $.get("/solution/selectFaqList", {ctpvEduCd : userInfo.ctpvEduCd} , function(response) {
	        let faqList = response.faqList || [];
	        let $tbody = $("#solutionGridBody");
	        $tbody.empty(); 
	        
	        for (let i = 0; i < faqList.length; i++) {
	        	let item = faqList[i];
	        	let cateClass = "";
	        	switch (item.faqCateCd) {
				case "A01":
					cateClass = "software"
					break;
				case "B01":
					cateClass = "hardware"
					break;
				case "C01":
					cateClass = "network"
					break;
				case "D01":
					cateClass = "network"
					break;
				default:
					cateClass = "network"
					break;
				}
	        	let link = 
	        		'<a href="javascript:clickSectionMnu(\'/solution/view/' 
	        		+ item.faqSeq 
	        		+ '?faqModelCd=' + item.faqModelCd 
	        		+ '&faqCateCd=' + item.faqCateCd 
	        		+ '&ctpvEduCd=' + item.ctpvEduCd 
	        		+ '\', false, false)">'
	        		+ item.faqTitle 
	        		+ '</a>';


	        	let row = ''
	        		+ '<tr data-faqModelCd="' + item.faqModelCd + '"'
	        		+     ' data-solution-id="' + item.faqSeq + '"'
	        		+     ' data-category="' + item.faqCateCd + '"'
	        		+     ' data-ctpvEduCd="' + item.ctpvEduCd + '">'
	        		+   '<td class="num"><span>' + (i + 1) + '</span></td>'
	        		+   '<td class="category"><span class="category-tag ' + cateClass + '">' + item.faqCateNm + '</span></td>'
	        		+   '<td class="title">' + link
	        		+     '<input type="hidden" name="ctpvEduCd" value="' + item.ctpvEduCd + '">'
	        		+   '</td>'
	        		+   '<td class="writer">' + (item.writer || '') + '</td>'
	        		+   '<td class="date">' + (item.date || '') + '</td>'
	        		+   '<td class="views"></td>'
	        		+ '</tr>';

	        	$tbody.append(row);
	        }
	    })
	})
}

// 정렬 관련 변수
let sortDirection = {}; // 각 컬럼별 정렬 방향 기억
let currentSortColumn = -1; // 현재 정렬된 컬럼 인덱스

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
            // 텍스트의 경우
            if (columnIndex === 1) { // 카테고리 컬럼
                const categorySpanA = a.cells[columnIndex].querySelector('.category-tag');
                const categorySpanB = b.cells[columnIndex].querySelector('.category-tag');
                valA = categorySpanA ? categorySpanA.innerText.trim() : a.cells[columnIndex].innerText.trim();
                valB = categorySpanB ? categorySpanB.innerText.trim() : b.cells[columnIndex].innerText.trim();
            } else if (columnIndex === 2) { // 제목 컬럼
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
    rows.forEach(row =>  {
    	table.appendChild(row);
    })

    // 화살표 상태 업데이트
    updateSortArrows(columnIndex);
    
    // 정렬 후 listAllSolutions 배열도 업데이트
    updateAllSolutionsAfterSort(rows);
    
    // 페이지네이션이 활성화되어 있다면 다시 적용
    if (listTotalPages > 1) {
        showListPage(listCurrentPage);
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
 * 정렬 후 listAllSolutions 배열 업데이트
 */
function updateAllSolutionsAfterSort(sortedRows) {
    listAllSolutions = Array.from(sortedRows).map((row, index) => ({
        element: row,
        id: row.dataset.solutionId || (index + 1).toString(),
        category: row.dataset.category || 'all',
        hasFile: row.dataset.hasFile === 'true',
        title: row.querySelector('.title a')?.textContent.trim() || '',
        writer: row.querySelector('.writer')?.textContent.trim() || '',
        date: row.querySelector('.date')?.textContent.trim() || '',
        views: parseInt(row.querySelector('.views')?.textContent.trim()) || 0,
        index: index
    }));
    
    // 검색이나 카테고리 필터가 적용되어 있다면 다시 적용
    filterListByCategory(listCurrentCategory);
}


// ===============================================
// 🔧 공통 유틸리티 함수들
// ===============================================


// 파일 크기 포맷팅 함수
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// 파일 타입에 따른 Bootstrap 아이콘 반환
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

// 게시글 ID에 따른 기존 파일 데이터 반환
function getExistingFilesBySolutionId(solutionId) {
    const fileData = {
        1: [
            { id: 1, name: "태블릿_문제해결_가이드.pdf", size: 2048576, downloadUrl: "/solution/download/1" },
            { id: 2, name: "터치_반응_테스트_도구.exe", size: 5242880, downloadUrl: "/solution/download/2" },
            { id: 3, name: "화면_청소_방법.jpg", size: 1048576, downloadUrl: "/solution/download/3" }
        ],
        2: [
            { id: 4, name: "앱_실행_문제_해결.docx", size: 1024000, downloadUrl: "/solution/download/4" }
        ],
        3: [
            { id: 5, name: "WiFi_연결_가이드.pdf", size: 3072000, downloadUrl: "/solution/download/5" },
            { id: 6, name: "네트워크_설정_스크린샷.png", size: 512000, downloadUrl: "/solution/download/6" }
        ]
    };
    
    return fileData[solutionId] || [];
}

// 게시글 ID에 따른 카테고리 데이터 반환
function getCategoryBySolutionId(solutionId) {
    const categoryData = {
        1: 'hardware',
        2: 'software', 
        3: 'network'
    };
    
    return categoryData[solutionId] || 'all';
}

// ===============================================
// 📋 SOLUTION LIST 페이지 관련 함수들
// ===============================================

// 리스트 페이지 전역 변수
let listCurrentPage = 1;
let listTotalPages = 1;
let listItemsPerPage = 10;
let listAllSolutions = [];
let listFilteredSolutions = [];
let listCurrentCategory = 'all';

// 카테고리 슬라이드 관련 변수 (10개 표시로 수정)
let listCurrentSlide = 0;
let listSlideWidth = 0; // 동적으로 계산
let listVisibleItems = 10; // 10개로 변경
let listTotalItems = 11; // 전체 카테고리 개수

// 리스트 페이지 초기화
function initializeSolutionList() {
    const rows = document.querySelectorAll('.board-table tbody tr');
    
    if (rows.length === 0) {
        return;
    }
    
    // 파일 아이콘 먼저 추가
    addFileIconsToList();
    
    // 데이터 구조 생성
    listAllSolutions = Array.from(rows).map((row, index) => ({
        element: row,
        id: row.dataset.solutionId || (index + 1).toString(),
        faqModelCd : row.dataset.faqmodelcd,
        category: row.dataset.category || 'all',
        hasFile: row.dataset.hasFile === 'true',
        title: row.querySelector('.title a')?.textContent.trim() || '',
        writer: row.querySelector('.writer')?.textContent.trim() || '',
        date: row.querySelector('.date')?.textContent.trim() || '',
        views: parseInt(row.querySelector('.views')?.textContent.trim()) || 0,
        index: index
    }));
    
    
    listFilteredSolutions = [...listAllSolutions];
    listTotalPages = Math.ceil(listFilteredSolutions.length / listItemsPerPage);
    
    
    // 첫 페이지 표시
    showListPage(1);
    
    // 페이지네이션 UI 업데이트
    updateListPaginationUI();
    
    // 검색 기능 연결
    setupListSearch();
    
    // 카테고리 기능 연결
    setupListCategories();
    
    // 이전/다음 버튼 연결
    setupListNavigationButtons();
    

}

// 파일 아이콘 동적 추가 함수
function addFileIconsToList() {
    
    const rows = document.querySelectorAll('.board-table tbody tr');
    
    rows.forEach((row, index) => {
        const hasFile = row.dataset.hasFile === 'true';
        const titleLink = row.querySelector('.title a');
        
        if (hasFile && titleLink) {
            const existingIcon = titleLink.querySelector('.file-icon');
            
            if (!existingIcon) {
                const fileIcon = document.createElement('span');
                fileIcon.className = 'file-icon';
                fileIcon.title = '첨부파일';
                fileIcon.textContent = '📎';
                fileIcon.style.cssText = `
                    margin-left: 5px;
                    color: #666;
                    font-size: 14px;
                    vertical-align: middle;
                    opacity: 0.7;
                `;
                
                titleLink.appendChild(fileIcon);
            }
        }
    });
}

// 모든 행 숨기는 함수
function hideAllListRows() {
    listAllSolutions.forEach((solution) => {
        solution.element.style.display = 'none';
        solution.element.classList.remove('show-row');
    });
}

// 페이지 표시 함수
function showListPage(pageNumber) {
    if (listFilteredSolutions.length === 0) {
        hideAllListRows();
        return;
    }
    
    if (pageNumber < 1 || pageNumber > listTotalPages) {
        return;
    }
    
    listCurrentPage = pageNumber;
    
    // 모든 행 먼저 숨기기
    hideAllListRows();
    
    // 현재 페이지에 표시할 데이터 계산
    const startIndex = (pageNumber - 1) * listItemsPerPage;
    const endIndex = Math.min(startIndex + listItemsPerPage, listFilteredSolutions.length);
    
    // 현재 페이지의 필터링된 내용만 표시
    for (let i = startIndex; i < endIndex; i++) {
        const solution = listFilteredSolutions[i];
        if (solution && solution.element) {
            solution.element.style.display = 'table-row';
            solution.element.classList.add('show-row');
        }
    }
    
    // 페이지네이션 UI 업데이트
    updateListPaginationUI();
}

// 페이지네이션 UI 업데이트
function updateListPaginationUI() {
    const pageNumbers = document.getElementById('pageNumbers');
    const prevBtn = document.querySelector('.page-btn.prev');
    const nextBtn = document.querySelector('.page-btn.next');
    
    if (!pageNumbers) return;
    
    // 검색 결과가 없으면 페이지네이션도 숨기기
    if (listFilteredSolutions.length === 0) {
        pageNumbers.innerHTML = '';
        if (prevBtn) prevBtn.disabled = true;
        if (nextBtn) nextBtn.disabled = true;
        return;
    }
    
    // 페이지 번호 버튼 생성
    pageNumbers.innerHTML = '';
    
    for (let i = 1; i <= listTotalPages; i++) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = i;
        button.className = i === listCurrentPage ? 'active' : '';
        
        button.addEventListener('click', () => showListPage(i));
        pageNumbers.appendChild(button);
    }
    
    // 이전/다음 버튼 상태 업데이트
    if (prevBtn) prevBtn.disabled = listCurrentPage === 1;
    if (nextBtn) nextBtn.disabled = listCurrentPage === listTotalPages;
}

// 카테고리 기능 설정
function setupListCategories() {
    
    const categoryButtons = document.querySelectorAll('.category-btn');
    const categoryWrapper = document.getElementById('categoryWrapper');
    const prevBtn = document.getElementById('categoryPrev');
    const nextBtn = document.getElementById('categoryNext');
    
    if (!categoryWrapper || !prevBtn || !nextBtn) {

        return;
    }
    
    // 카테고리 버튼 클릭 이벤트
    categoryButtons.forEach(button => {
        button.addEventListener('click', function() {
             const category = this.dataset.category;

            filterListByCategory(category);
            
            // 활성 버튼 변경
            categoryButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
        });
    });
    
    // 이전 버튼 클릭
    prevBtn.addEventListener('click', function() {

        if (listCurrentSlide > 0) {
            listCurrentSlide--;
            moveListSlide();
        }
    });
    
    // 다음 버튼 클릭
    nextBtn.addEventListener('click', function() {
        const maxSlide = Math.max(0, listTotalItems - listVisibleItems);
        
        if (listCurrentSlide < maxSlide) {
            listCurrentSlide++;
            moveListSlide();
        }
    });
    
    // 윈도우 리사이즈 시 슬라이드 너비 재계산
    window.addEventListener('resize', function() {
        moveListSlide();
    });
    
    // 초기 슬라이드 설정
    setTimeout(() => {
        moveListSlide();
    }, 100);
    
}

// 슬라이드 이동 함수 (동적 너비 계산 추가)
function moveListSlide() {
    const categoryWrapper = document.getElementById('categoryWrapper');
    const categorySliderViewport = document.querySelector('.category-slider-viewport');
    const prevBtn = document.getElementById('categoryPrev');
    const nextBtn = document.getElementById('categoryNext');
    
    if (!categoryWrapper || !categorySliderViewport) return;
    
    // 뷰포트 너비를 기준으로 슬라이드 너비 동적 계산
    const viewportWidth = categorySliderViewport.offsetWidth;
    listSlideWidth = viewportWidth / listVisibleItems;
    
    const moveDistance = Number(listCurrentSlide) * Number(listSlideWidth);
    const transformValue = 'translateX(-' + moveDistance + 'px)';
    
    categoryWrapper.style.transform = transformValue;
    

    
    // 버튼 상태 업데이트
    const maxSlide = Math.max(0, listTotalItems - listVisibleItems);
    
    if (prevBtn) prevBtn.disabled = (listCurrentSlide === 0);
    if (nextBtn) nextBtn.disabled = (listCurrentSlide >= maxSlide);

}

// 카테고리별 필터링 함수
function filterListByCategory(category) {
    listCurrentCategory = category;
    
    // 검색어도 함께 고려
    const searchInput = document.getElementById('solutionSearch');
    const searchTerm = searchInput ? searchInput.value.trim().toLowerCase() : '';
    
    if (category === 'all') {
        if (!searchTerm) {
            listFilteredSolutions = [...listAllSolutions];
        } else {
            listFilteredSolutions = listAllSolutions.filter(solution => {
                const titleMatch = solution.title.toLowerCase().includes(searchTerm);
                const writerMatch = solution.writer.toLowerCase().includes(searchTerm);
                return titleMatch || writerMatch;
            });
        }
    } else {
        listFilteredSolutions = listAllSolutions.filter(solution => {
            const categoryMatch = solution.faqModelCd == category;
            if (!searchTerm) {
                return categoryMatch;
            } else {
                const titleMatch = solution.title.toLowerCase().includes(searchTerm);
                const writerMatch = solution.writer.toLowerCase().includes(searchTerm);
                return categoryMatch && (titleMatch || writerMatch);
            }
        });
    }
    
    
    // 결과에 따른 UI 처리
    const noResultsMessage = document.getElementById('noResultsMessage');
    const pagination = document.querySelector('.pagination');
    
    if (listFilteredSolutions.length === 0) {
        hideAllListRows();
        if (noResultsMessage) noResultsMessage.style.display = 'block';
        if (pagination) pagination.style.display = 'none';
        listCurrentPage = 1;
        listTotalPages = 0;
    } else {
        if (noResultsMessage) noResultsMessage.style.display = 'none';
        if (pagination) pagination.style.display = 'flex';
        
        listCurrentPage = 1;
        listTotalPages = Math.ceil(listFilteredSolutions.length / listItemsPerPage);
        showListPage(1);
    }
}

// 검색 기능 설정
function setupListSearch() {
    const searchInput = document.getElementById('solutionSearch');
    if (!searchInput) return;
    
    function performSearch() {
        filterListByCategory(listCurrentCategory);
    }
    
    searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            performSearch();
        }
    });
    
    searchInput.addEventListener('input', function() {
        performSearch();
    });
}

// 이전/다음 버튼 설정
function setupListNavigationButtons() {
    const prevBtn = document.querySelector('.page-btn.prev');
    const nextBtn = document.querySelector('.page-btn.next');
    
    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            if (listCurrentPage > 1) showListPage(listCurrentPage - 1);
        });
    }
    
    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            if (listCurrentPage < listTotalPages) showListPage(listCurrentPage + 1);
        });
    }
}

// 외부에서 호출할 수 있는 함수들
function changePage(direction) {
    if (direction === 'prev' && listCurrentPage > 1) {
        showListPage(listCurrentPage - 1);
    } else if (direction === 'next' && listCurrentPage < listTotalPages) {
        showListPage(listCurrentPage + 1);
    }
}

function searchSolutions() {
    const searchInput = document.getElementById('solutionSearch');
    if (searchInput) {
        const event = new Event('input', { bubbles: true });
        searchInput.dispatchEvent(event);
    }
}

// ===============================================
// 📄 SOLUTION VIEW 페이지 관련 함수들
// ===============================================

// 뷰 페이지 전역 변수
let viewCurrentAction = '';
let viewCurrentSolutionId = 0;
let viewAllSolutions = [];

// 뷰 페이지 초기화
function initializeSolutionView() {
    
    // 현재 게시글 ID 가져오기 (다양한 방법 시도)
    const solutionIdElement = document.querySelector('[data-solution-id]');
    if (solutionIdElement) {
        viewCurrentSolutionId = parseInt(solutionIdElement.dataset.solutionId);
    } else {
        // URL에서 ID 추출 시도
        const urlMatch = window.location.pathname.match(/\/solution\/view\/(\d+)/);
        if (urlMatch) {
            viewCurrentSolutionId = parseInt(urlMatch[1]);
        } else {
            // 기본값 설정 (테스트용)
            viewCurrentSolutionId = 1;
        }
    }
    
    
    // 게시글 목록 초기화
    viewAllSolutions = searchCategory("");
    
    // 첨부파일 데이터 설정
    
    // 모달 처리
    setupViewModal();
    
    // 이전글/다음글 네비게이션 설정
    //setupViewNavigation();
}



// 이전글/다음글 네비게이션 설정 함수
function setupViewNavigation() {
    // 현재 게시글 인덱스 찾기
    const currentIndex = viewAllSolutions.findIndex(solution => solution.id === viewCurrentSolutionId);
    
    // 이전글/다음글 찾기
    const prevPost = currentIndex > 0 ? viewAllSolutions[currentIndex - 1] : null;
    const nextPost = currentIndex < viewAllSolutions.length - 1 ? viewAllSolutions[currentIndex + 1] : null;
    
    // 요소 가져오기
    const prevElement = document.getElementById('prevPost');
    const nextElement = document.getElementById('nextPost');
    const noPostElement = document.getElementById('noPost');
    
    // 이전글 설정
    if (prevPost && prevElement) {
        const prevTitle = document.getElementById('prevPostTitle');
        const prevDate = document.getElementById('prevPostDate');
        const prevLink = document.getElementById('prevPostLink');
        
        if (prevTitle) prevTitle.textContent = prevPost.title;
        if (prevDate) prevDate.textContent = prevPost.date;
        if (prevLink) {
            prevLink.onclick = function() {
                if (typeof clickSectionMnu !== 'undefined') {
                    clickSectionMnu('/solution/view/' + prevPost.id, false, false);
                } else {
                    location.href = '/solution/view/' + prevPost.id;
                }
                return false;
            };
        }
        
        prevElement.style.display = 'flex';
    } else {
        if (prevElement) prevElement.style.display = 'none';
    }
    
    // 다음글 설정
    if (nextPost && nextElement) {
        const nextTitle = document.getElementById('nextPostTitle');
        const nextDate = document.getElementById('nextPostDate');
        const nextLink = document.getElementById('nextPostLink');
        
        if (nextTitle) nextTitle.textContent = nextPost.title;
        if (nextDate) nextDate.textContent = nextPost.date;
        if (nextLink) {
            nextLink.onclick = function() {
                if (typeof clickSectionMnu !== 'undefined') {
                    clickSectionMnu('/solution/view/' + nextPost.id, false, false);
                } else {
                    location.href = '/solution/view/' + nextPost.id;
                }
                return false;
            };
        }
        
        nextElement.style.display = 'flex';
    } else {
        if (nextElement) nextElement.style.display = 'none';
    }
    
    // 둘 다 없으면 안내 메시지
    if (!prevPost && !nextPost && noPostElement) {
        noPostElement.style.display = 'flex';
    } else if (noPostElement) {
        noPostElement.style.display = 'none';
    }
}

// 모달 설정
function setupViewModal() {

}

// 비밀번호 모달 표시 (JSP에서 오버라이드 가능)
function showPasswordModal(action) {

    // 기본 폴백 처리 (JSP에서 함수를 오버라이드하지 않은 경우)
    const password = prompt(action === 'edit' ? '수정을 위한 비밀번호를 입력하세요:' : '삭제를 위한 비밀번호를 입력하세요:');
    if (password) {
        handlePasswordVerification(password, action);
    }
}

// 비밀번호 검증 처리 
function handlePasswordVerification(password, action) {
    if (password === '1234') {
        if (action === 'edit') {
            // 수정 페이지로 이동
            if (typeof clickSectionMnu !== 'undefined') {
                clickSectionMnu('/solution/edit/' + viewCurrentSolutionId, false, false);
            } else {
                location.href = '/solution/edit/' + viewCurrentSolutionId;
            }
        } else {
            if (confirm('정말 삭제하시겠습니까?')) {
                alert('삭제되었습니다.');
                // 목록 페이지로 이동
                if (typeof clickSectionMnu !== 'undefined') {
                    clickSectionMnu('/solution', false, false);
                } else {
                    location.href = '/solution';
                }
            }
        }
    } else {
        alert('비밀번호가 일치하지 않습니다.');
    }
}

// 파일 다운로드 함수
async function downloadFile(fileNm, fileId, fileSeq, fileTb) {
	  const url = '/file/fileDownLoad?' + new URLSearchParams({ fileId, fileSeq, fileTb });

	  const res = await fetch(url, { credentials: 'same-origin' });
	  if (!res.ok) {
	    const msg = await res.text().catch(() => '');
	    alert(msg || `다운로드 실패 (HTTP ${res.status})`);
	    return;
	  }

	  // 1) Content-Disposition에서 파일명 파싱
	  const cd = res.headers.get('Content-Disposition') || '';
	  const filename = (function getNameFromCD(header) {
	    // filename* 우선 (RFC 5987)
	    let m = header.match(/filename\*\s*=\s*UTF-8''([^;]+)/i);
	    if (m && m[1]) return decodeURIComponent(m[1].trim().replace(/(^"|"$)/g, ''));

	    // 쌍따옴표 있는 filename=
	    m = header.match(/filename\s*=\s*"([^"]+)"/i);
	    if (m && m[1]) return m[1].trim();

	    // 쌍따옴표 없는 filename=
	    m = header.match(/filename\s*=\s*([^;]+)/i);
	    if (m && m[1]) return m[1].trim();

	    return fileNm;
	  })(cd);

	  // 2) Blob 저장
	  const blob = await res.blob();
	  const objectUrl = URL.createObjectURL(blob);
	  const a = document.createElement('a');
	  a.href = objectUrl;
	  a.download = filename;     // ★ 헤더에서 얻은 "원본 파일명"을 강제로 지정
	  document.body.appendChild(a);
	  a.click();
	  a.remove();
	  URL.revokeObjectURL(objectUrl);
	}


// 목록 버튼 클릭
function goToList() {
    if (typeof clickSectionMnu !== 'undefined') {
        clickSectionMnu('/solution', false, false);
    } else {
        location.href = '/solution';
    }
}

// ===============================================
// ✏️ SOLUTION WRITE 페이지 관련 함수들
// ===============================================

// 작성 페이지 전역 변수
let writeUploadedFiles = [];
let writeFileInput = null;
let writeFileList = null;
let writeClearAllBtn = null;
let writeDropArea = null;

// 작성 페이지 초기화
function initializeSolutionWrite() {

    
    // DOM 요소 가져오기
    writeFileInput = document.getElementById('fileInput');
    writeFileList = document.getElementById('fileList');
    writeClearAllBtn = document.getElementById('clearAllBtn');
    writeDropArea = document.getElementById('fileUploadArea');
    
    // 이벤트 리스너 설정
    setupWriteFileEvents();
    
    // 수정 모드 확인 및 기존 데이터 로드
    initializeWriteExistingData();
    
}

// 파일 이벤트 설정
function setupWriteFileEvents() {
    if (!writeFileInput || !writeFileList || !writeClearAllBtn || !writeDropArea) {
        return;
    }
    
    // 드래그 앤 드롭 이벤트
    writeDropArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        writeDropArea.classList.add('dragover');
    });

    writeDropArea.addEventListener('dragleave', (e) => {
        writeDropArea.classList.remove('dragover');
    });

    writeDropArea.addEventListener('drop', (e) => {
        e.preventDefault();
        writeDropArea.classList.remove('dragover');

        const newFiles = Array.from(e.dataTransfer.files);

        // 5개 초과 체크
        if (writeUploadedFiles.length + newFiles.length > 5) {
            alert('파일은 최대 5개까지 업로드할 수 있습니다.');
            return;
        }

        newFiles.forEach(newFile => {
            const duplicate = writeUploadedFiles.some(f => f.name === newFile.name && f.size === newFile.size);
            if (!duplicate) writeUploadedFiles.push(newFile);
        });

        updateWriteFileList();
    });

    // 파일 선택 이벤트
    writeFileInput.addEventListener('change', (e) => {
        const newFiles = Array.from(e.target.files);

        // 파일 개수 체크
        if (writeUploadedFiles.length + newFiles.length > 5) {
            alert('파일은 최대 5개까지 업로드할 수 있습니다.');
            writeFileInput.value = '';
            return;
        }

        // 중복 제거 후 누적
        newFiles.forEach(newFile => {
            const duplicate = writeUploadedFiles.some(f => f.name === newFile.name && f.size === newFile.size);
            if (!duplicate) writeUploadedFiles.push(newFile);
        });

        updateWriteFileList();
    });

    // 전체 삭제 버튼 이벤트
    writeClearAllBtn.addEventListener('click', () => {
        writeUploadedFiles = [];
        writeFileInput.value = '';
        
        // 기존 파일들도 모두 제거
        const existingFiles = writeFileList.querySelectorAll('.existing-file');
        existingFiles.forEach(file => file.remove());
        
        updateWriteFileList();
    });
}

// 수정 모드 확인 및 기존 데이터 로드
function initializeWriteExistingData() {
    const solutionId = document.getElementById('solutionId')?.value;
    const isEditMode = document.getElementById('isEditMode')?.value === 'true';

    
    if (isEditMode && solutionId) {
        loadWriteExistingFiles(parseInt(solutionId));
        loadWriteExistingCategory(parseInt(solutionId));
    }
}

// 기존 파일 로드
function loadWriteExistingFiles(solutionId) {

    
    const existingFiles = getExistingFilesBySolutionId(solutionId);
    
    if (existingFiles && existingFiles.length > 0) {
        displayWriteExistingFiles(existingFiles);
    }
}

// 기존 카테고리 로드
function loadWriteExistingCategory(solutionId) {
    const category = getCategoryBySolutionId(solutionId);
    
    if (category) {
        const categorySelect = document.getElementById('category');
        if (categorySelect) {
            categorySelect.value = category;
        }
    }
}

// 기존 파일 표시
function displayWriteExistingFiles(existingFiles) {
    
    if (!writeFileList) return;
    
    // 기존 파일들 표시
    existingFiles.forEach(file => {
        const fileItem = createWriteExistingFileItem(file);
        writeFileList.appendChild(fileItem);
    });
    
    // 파일 리스트 영역 표시
    writeFileList.style.display = 'block';
    if (writeClearAllBtn) writeClearAllBtn.style.display = 'inline-block';
}

// 기존 파일 아이템 생성
function createWriteExistingFileItem(file) {
    const fileItem = document.createElement('div');
    fileItem.classList.add('file-item', 'existing-file');
    fileItem.style.cssText = `
        display: flex;
        align-items: center;
        margin-bottom: 8px;
        padding: 10px;
        border: 1px solid #d4edda;
        border-radius: 4px;
        background-color: #f8f9fa;
    `;
    
    // 파일 아이콘
    const fileIcon = document.createElement('span');
    fileIcon.innerHTML = getFileIcon(file.name);
    fileIcon.style.cssText = `
        margin-right: 10px;
        font-size: 18px;
        display: inline-flex;
        align-items: center;
    `;
    
    // 파일명
    const fileName = document.createElement('span');
    fileName.textContent = file.name;
    fileName.style.flex = '1';
    
    // 파일 크기
    const fileSize = document.createElement('span');
    fileSize.textContent = formatFileSize(file.size);
    fileSize.style.cssText = 'margin-left: 10px; font-size: 12px; color: #666;';
    
    // 기존 파일 표시
    const existingLabel = document.createElement('span');
    existingLabel.textContent = '기존';
    existingLabel.style.cssText = `
        margin-left: 10px;
        padding: 2px 6px;
        background-color: #28a745;
        color: white;
        font-size: 11px;
        border-radius: 3px;
    `;
    
    // 삭제 버튼
    const deleteBtn = document.createElement('button');
    deleteBtn.textContent = '❌';
    deleteBtn.style.cssText = `
        margin-left: 10px;
        background: transparent;
        border: none;
        color: red;
        cursor: pointer;
        font-size: 14px;
    `;
    
    deleteBtn.addEventListener('click', () => {
        if (confirm('이 파일을 삭제하시겠습니까?')) {
            fileItem.remove();
            updateWriteFileListDisplay();
        }
    });
    
    fileItem.appendChild(fileIcon);
    fileItem.appendChild(fileName);
    fileItem.appendChild(fileSize);
    fileItem.appendChild(existingLabel);
    fileItem.appendChild(deleteBtn);
    
    return fileItem;
}

// 파일 리스트 표시 업데이트
function updateWriteFileListDisplay() {
    if (!writeFileList) return;
    
    const hasFiles = writeFileList.children.length > 0 || writeUploadedFiles.length > 0;
    
    if (hasFiles) {
        writeFileList.style.display = 'block';
        if (writeClearAllBtn) writeClearAllBtn.style.display = 'inline-block';
    } else {
        writeFileList.style.display = 'none';
        if (writeClearAllBtn) writeClearAllBtn.style.display = 'none';
    }
}

// 게시물 제출 함수
function submitSolution(event) {
    event.preventDefault();

    const title = document.getElementById('title')?.value || '';
    const content = document.getElementById('content')?.value || '';
    const password = document.getElementById('password')?.value || '';
    const category = document.getElementById('category')?.value || '';


    if (!title || !content || !password) {
        alert('모든 필드를 입력해주세요.');
        return false;
    }

    if (!category) {
        alert('카테고리를 선택해주세요.');
        return false;
    }

    if (confirm('게시물을 등록하시겠습니까?')) {
        const formData = new FormData();
        formData.append('title', title);
        formData.append('content', content);
        formData.append('password', password);
        formData.append('category', category);

        // 새로 업로드된 파일들 전송
        writeUploadedFiles.forEach(file => {
            formData.append('files', file);
        });

        // 삭제된 기존 파일들 정보도 전송 (실제 구현 시 필요)
        const deletedExistingFiles = [];
        const existingFiles = writeFileList?.querySelectorAll('.existing-file') || [];
        
        // 실제로는 삭제된 파일들을 추적해야 함
        deletedExistingFiles.forEach(fileId => {
            formData.append('deletedFiles[]', fileId);
        });

        fetch('/solution/write', {
            method: 'POST',
            body: formData
        })
        .then(response => {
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
                alert(data.message || '게시물이 등록되었습니다.');
                if (typeof clickSectionMnu !== 'undefined') {
                    clickSectionMnu('/solution', false, false);
                } else {
                    window.location.href = '/solution';
                }
            } else {
                alert(data.message || '등록 중 오류가 발생했습니다.');
            }
        })
        .catch(error => {
          //  console.error('❌ 제출 오류:', error);
            alert('등록 중 오류가 발생했습니다: ' + error.message);
        });
    }
    
    return false;
}

// ===============================================
// 🚀 전역 초기화 함수들
// ===============================================

// 페이지 타입 감지 및 초기화
function initializeSolutionPage() {
    
    // 현재 페이지 감지
    const currentPath = window.location.pathname;
    const bodyClass = document.body.className;
    
    
    // 페이지 타입별 초기화
    if (currentPath.includes('/solution/write') || currentPath.includes('/solution/edit') || 
        bodyClass.includes('solution-write') || document.getElementById('solutionForm')) {
        // 작성/수정 페이지
        setTimeout(initializeSolutionWrite, 100);
        
    } else if (currentPath.includes('/solution/view') || 
               bodyClass.includes('solution-view') || document.querySelector('.board-view')) {
        // 상세보기 페이지
        setTimeout(initializeSolutionView, 100);
        
    } else if (currentPath.includes('/solution') || 
               bodyClass.includes('solution-list') || document.querySelector('.board-table')) {
        // 목록 페이지
        setTimeout(initializeSolutionList, 100);
    }

}

// SPA 환경 대응 초기화
function initializeSolutionSPA() {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initializeSolutionPage);
    } else {
        initializeSolutionPage();
    }
}

// 전역 함수로 노출 (기존 HTML에서 사용)
window.changePage = changePage;
window.searchSolutions = searchSolutions;
window.showPasswordModal = showPasswordModal;
window.goToList = goToList;
window.submitSolution = submitSolution;
window.downloadFile = downloadFile;

// ===============================================
// 🎬 자동 초기화 실행
// ===============================================

// 즉시 초기화 실행
initializeSolutionSPA();

// 추가 보안을 위한 지연 실행
setTimeout(() => {
    // 혹시 위의 방법이 실행되지 않았다면 강제 실행
    const hasInitialized = document.body.dataset.solutionInitialized;
    if (!hasInitialized) {

        initializeSolutionPage();
        document.body.dataset.solutionInitialized = 'true';
    }
}, 500);

