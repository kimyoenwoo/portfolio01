

/*****************************************************
 * @name 	com_addPostposition
 * @author 	
 * @since 	
 * @return	string
 * @discription
 * 명사에 따라 조사 가져오기 은/는 이/가
 * 
 * const username = addPostposition('사용자명');
 * const password = addPostposition('비밀번호');
 * console.log(username.eunNeun); // 사용자명은
 * console.log(username.iGa);     // 사용자명이
 * console.log(password.eunNeun); // 비밀번호는
 * console.log(password.iGa);     // 비밀번호가
 *****************************************************/
function com_addPostposition(word) {
	if(!word) return "";
    const hasJongseong = (word) => {
        const lastChar = word[word.length - 1];
        const code = lastChar.charCodeAt(0) - 44032;
        return code % 28 !== 0;
    };

    const postpositionEunNeun = hasJongseong(word) ? '은' : '는';
    const postpositionIGa = hasJongseong(word) ? '이' : '가';

    return {
        eunNeun: word+postpositionEunNeun,
        iGa: word+postpositionIGa
    };
}


/*****************************************************
 * @name 	Call Api
 * @author 	
 * @since 	
 * @return	response
 * @discription
 * ajax를 method별 
 * 
 * $.get("url",{data:"test"},(res) =>{ 후처리 할 작업 작성 }
 * $.post("url",{data:"test"},(res) =>{ 후처리 할 작업 작성 }
 * $.put("url",{data:"test"},(res) =>{ 후처리 할 작업 작성 }
 * $.delete("url",{data:"test"},(res) =>{ 후처리 할 작업 작성 }
 * 
 *****************************************************/


$.each(["get", "post", "put", "delete"], function(index, method) {

	const ERROR_MESSAGES = {
		400: "잘못된 요청입니다.",
		401: "인증이 필요합니다.",
		403: "접근 권한이 없습니다.",
		404: "요청하신 페이지를 찾을 수 없습니다.",
		500: "서버 에러가 발생했습니다.",
		502: "게이트웨이 오류가 발생했습니다.",
		503: "서비스를 일시적으로 사용할 수 없습니다.",
		504: "게이트웨이 시간 초과가 발생했습니다."
	};

	$[method] = function(url, data, callback, type) {
		// 로딩 표시 요소 (옵션)
		const loadingEl = $('#loadingScreen');
		let enableLoading = true;
		if (jQuery.isFunction(data)) {
		    type = type || callback;
		    callback = data;
		    data = undefined;
		}

		// data가 FormData인 경우 파일 업로드로 간주
		const isFile = data instanceof FormData;
		if(!isFile) {
			if(data && data.hasOwnProperty("loading")) {
				enableLoading = data.loading;
			}
		}

		// data가 객체이고, FormData가 아니며, method가 get이 아닐 경우 JSON 문자열로 변환
		if (data && typeof data === 'object' && !isFile && method !== 'get') {
			data = JSON.stringify(data);
		}

		return $.ajax({
			url,
			type: method,
			contentType: isFile ? false : "application/json",
			dataType: 'json',
			data,
			processData: isFile ? false : true,
			beforeSend: function() {
				// 요청 전 로딩 표시
				enableLoading && loadingEl && loadingEl.css("display","flex");
			},
			success: callback,
			error: function(xhr, status, error) {
				let errorMessage;
				// 네트워크 에러 체크
				if (status === 'timeout') {
					errorMessage = "요청 시간이 초과되었습니다.";
				} else if (status === 'abort') {
					errorMessage = "요청이 중단되었습니다.";
				} else if (status === 'parsererror') {
					errorMessage = "응답 데이터 파싱 중 오류가 발생했습니다.";
				} else {
					// HTTP 상태 코드에 따른 에러 메시지
					errorMessage = ERROR_MESSAGES[xhr.status] || "알 수 없는 오류가 발생했습니다.";
				}
			
				// 401 에러(인증 만료)의 경우 로그인 페이지로 리다이렉트
				if (xhr.status === 401) {
					alert("로그인이 필요합니다.");
					window.location.href = '/view/login';
				return;
				}
			
				// 에러 메시지 표시
				alert(errorMessage);
	
				// 콘솔에 상세 에러 로깅
				console.error("Ajax 에러 발생:");
				console.error("상태:", status);
				console.error("에러:", error);
				console.error("응답:", xhr.responseText);
			},
			complete: function() {
				enableLoading && loadingEl && loadingEl.css("display","none");
			}
		});
	}
});


/*****************************************************
 * @name 	com_getFormData
 * @author 	
 * @since 	
 * @return	object
 * @discription
 * form 안의 값들 정보 가져오기
 * 
 *****************************************************/
function com_getFormData($form) {
	  var data = {};

	  // 폼 내의 모든 input, select, textarea 요소를 순회합니다.
	  $form.find('input, select, textarea').each(function() {
	    var $el  = $(this),
	        name = $el.attr('name');

	    // name이 없는 요소는 무시합니다.
	    if (!name) return;

	    var type = $el.attr('type');

	    // 체크박스와 라디오 버튼 처리
	    if (type === 'checkbox' || type === 'radio') {
	      // 체크된 경우만 값을 반영합니다.
	      if ($el.is(':checked')) {
	        // 같은 name을 가진 값이 여러 개일 경우 배열에 담기
	        if (data[name]) {
	          if (Array.isArray(data[name])) {
	            data[name].push($el.val());
	          } else {
	            data[name] = [data[name], $el.val()];
	          }
	        } else {
	          data[name] = $el.val();
	        }
	      } else {
	        // 체크되지 않은 경우에도 해당 name의 값이 아직 할당되지 않았다면 null 또는 원하는 기본값을 할당할 수 있습니다.
	        if (data[name] === undefined) {
	          data[name] = null;
	        }
	      }
	    } else {
	      // 일반적인 input (예: text, hidden 등), select, textarea
	      // disabled나 hidden 상태여도 .val()을 사용하면 값이 반환됩니다.
	      data[name] = $el.val();
	    }
	  });

	  return data;
	}

/*****************************************************
 * @name 	com_validateForm
 * @author
 * @since
 * @return	boolean
 * @discription
 * form 데이터 검증
 * input에 required설정
 * <input title="label명" required>
 * fomr 안에 required를 찾아 필수값 체크
 *****************************************************/

function com_validateForm($form) {
	const _Alert = new Alert();
	let isValid = true;
	$form.find("[required]").each(function(){
		if(!$(this).val().trim()) { // 값이 비어 있는지 확인
			let fieldName = $(this).attr("title") || "";
			fieldName = com_addPostposition(fieldName).eunNeun;
			const msg = `${fieldName} 필수 입력값입니다.`;
			_Alert._open(msg);
			$(this).focus();
			isValid = false;
		}
	})
	return isValid;
}

/*****************************************************
 * @name 	ValidateForm
 * @author
 * @since
 * @return
 * @discription
 *
 * ajax 후 처리
 *
 *
 *****************************************************/

function com_callback(res, fn){
	const _Alert = new Alert();
	const defaultResult = {
		resultCode: 500,
		resultDescription: "처리 중 문제가 발생하였습니다."
	}
	const { result=defaultResult, body={} } = res;
	if(result.resultCode === 200) {
		if (Array.isArray(fn)) {
			fn.forEach(f => {
				if (typeof f === 'function') {
					// 함수의 매개변수 개수 확인
					f.length > 0 ? f(body) : f();
				}
			});
		} else if (typeof fn === 'function') {
			// 함수의 매개변수 개수 확인
			fn.length > 0 ? fn(body) : fn();
		}
	} else if (result.resultCode === 204) {
		_Alert._open("세션이 만료되었습니다. \n로그인 페이지로 이동합니다.");
		location.href = '${contextPath}/view/login';
	} else {
		_Alert._open(result.resultDescription || defaultResult.resultDescription);
	}
}

/*****************************************************
 * @name 	com_decodeHtml
 * @author 
 * @since
 * @return {String} 
 * @discription
 *
 * 특수문자를 치환
 * 기술지원&#40;상담&#41;요청 -> 기술지원(상담)
 *
 *****************************************************/

function com_decodeHtml(text) {
    return $("<textarea>").html(text).val();
}

/*****************************************************
 * @name 	com_btnAuth
 * @author
 * @since
 * @return {String}
 * @discription
 *
 * 버튼권한
 * 권한별 버튼 제거
 *
 *****************************************************/

function com_btnAuth(auth) {
	// .add c .cns cansel .save save
	// .sel r
	// .upd u .save save
	// .del d
	
	if(!auth) {
		auth = {c:"0",r:"0",u:"0",d:"0"}
	}
	
	const {c,r,u,d} = auth;
	if(c === "0") {
		$("button.add").remove();
		$("button.cns").remove();
		$("button.save").remove();
	}
	if(r === "0") {
		$("button.sel").remove();
	}
	if(u === "0") {
		$("button.upd").remove();
		$("button.save").remove();
	}
	if(d === "0") {
		$("button.del").remove();
	}
}

/*****************************************************
 * @name 	com_setupExcelData
 * @author
 * @since
 * @return {Array(object)}
 * @discription
 *
 * @param {Object} table - 그리드객체
 * @param {Array(object)} - 엑셀데이타
 *
 * 엑셀업로드 데이터
 *
 *
 *****************************************************/

function com_setupExcelData(table, jsonData) {
	// 테이블 컬럼과 필드를 매핑
	const columnMapping = table.getColumns().map(col => {
		return {
			[col.getDefinition().title]: col.getField()
		};
	});

	// 데이터를 변환하는 함수
	const transformedData = (data) => {
		return data.map(row => {
			const transformedRow = {};
			Object.keys(row).forEach(header => {
				const fieldMapping = columnMapping.find(mapping => mapping[header]);
				if (fieldMapping) {
					const fieldName = Object.values(fieldMapping)[0];
					transformedRow[fieldName] = (row[header] === "null" ? "" : row[header]) || '';
				}
			});
			return transformedRow;
		});
	};
	const excelData = transformedData(jsonData)
	table.setData(excelData);
	//return transformedData(jsonData)
}

/*****************************************************
 * @name 	com_removeEmptyChildren
 * @author
 * @since
 * @return {Array(object)}
 * @discription
 *
 * @param {Object} table - 그리드객체
 * @param {Array(object)} - 엑셀데이타
 *
 * 트리구조 에서 마지막 노드의 children의 배열이 0일 경우 
 * children의 속성을 삭제하여 +/- 를 안보이게 함
 *
 *****************************************************/
function com_removeEmptyChildren(obj) {
    if (Array.isArray(obj)) {
        obj.forEach(com_removeEmptyChildren); // 배열이면 내부 객체 탐색
    } else if (typeof obj === "object" && obj !== null) {
        Object.keys(obj).forEach((key) => {
            if (key === "_children" && Array.isArray(obj[key]) && obj[key].length === 0) {
                delete obj[key]; // _children이 빈 배열이면 삭제
            } else {
            	com_removeEmptyChildren(obj[key]); // 내부 객체 재귀 호출
            }
        });
    }
}


/*****************************************************
 * @name 	com_replaceNewlineWithBr
 * @author
 * @since
 * @return {Array(object)}
 * @discription
 *
 * @param {Object} table - 그리드객체
 * @param {Array(object)} - 엑셀데이타
 *
 * 텍스트 \n을 html <br> 로 변경해주는 함수 
 *
 *****************************************************/
function com_replaceNewlineWithBr(text) {
    if (typeof text !== "string") {
        return "";
    }
    return text.replace(/\n/g, "<br>");
}

/*******************************************************************************
 * @name val_isNull
 * @discription Null 값 체크
 * @param string
 * @returns {boolean} - v 값이 Null이면 true, 그렇지 않으면 false
 ******************************************************************************/
function val_isNull(v) {
    return (v === undefined || v === null || v === "") ? true : false;
}
