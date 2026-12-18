'use strict';
const $=s=>document.querySelector(s);
const main=$('#main'), dlg=$('#detail');
const kinds=['신체폭력','언어폭력','따돌림','사이버폭력','금품갈취','기타'];
const places=['교실','복도','운동장','학교 밖','온라인'];
const examples={
 '신체폭력':'예시 학생이 교실에서 다른 학생에게 반복적으로 밀치는 행동을 당해 도움이 필요하다고 가정합니다.',
 '언어폭력':'예시 학생이 반복적인 놀림과 모욕적인 말을 듣고 학교생활에 어려움을 겪고 있다고 가정합니다.',
 '따돌림':'예시 학생이 모둠 활동에서 지속적으로 배제되고 있어 도움을 요청한다고 가정합니다.',
 '사이버폭력':'예시 학생이 단체 대화방에서 모욕적인 메시지를 받고 있다고 가정합니다.',
 '금품갈취':'예시 학생이 다른 학생에게 물건을 요구받아 불안해한다고 가정합니다.',
 '기타':'예시 학생이 학교생활 중 반복되는 불편한 상황에 대해 도움을 요청한다고 가정합니다.'
};
const consults={'학교생활 고민':'예시 학생이 학교생활에 대한 고민을 담당 선생님과 이야기하고 싶다고 가정합니다.','친구 관계':'예시 학생이 친구 관계에서 느끼는 어려움에 대해 상담을 희망한다고 가정합니다.','학교폭력 관련 상담':'예시 학생이 학교폭력 관련 문제를 정식 신고하기 전에 선생님과 이야기하고 싶다고 가정합니다.'};
const statuses=['신규 접수','확인 및 대응 중','처리 완료'];
const seed=()=>[
{id:'DEMO-0103',type:'목격자 신고',mode:'익명',name:'익명',category:'따돌림',place:'교실',when:'가상 날짜',urgent:true,desc:examples['따돌림'],status:statuses[0]},
{id:'DEMO-0102',type:'학교폭력 신고',mode:'실명',name:'예시 학생 A',category:'언어폭력',place:'복도',when:'가상 날짜',urgent:false,desc:examples['언어폭력'],status:statuses[1]},
{id:'DEMO-0101',type:'상담 요청',mode:'익명',name:'익명',category:'친구 관계',place:'해당 없음',when:'가상 날짜',urgent:false,desc:consults['친구 관계'],status:statuses[2]}
];
let records=seed(), seq=103, current='home', lastId='', filterStatus='전체 상태',filterType='전체 유형';
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const options=arr=>arr.map(x=>'<option>'+esc(x)+'</option>').join('');
const button=(label,go,cls='secondary')=>'<button type="button" class="'+cls+'" data-go="'+go+'">'+label+'</button>';
const badge=s=>'<span class="status '+({[statuses[0]]:'new',[statuses[1]]:'progress',[statuses[2]]:'done'}[s]||'')+'">'+esc(s)+'</span>';
const back=()=>button('학생용 홈','home','link back');
function go(page){
 current=page;
 document.querySelectorAll('nav button').forEach(b=>{b.classList.toggle('active',b.dataset.go===page);if(b.dataset.go===page)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
 if(page==='home')home();
 else if(['report','witness','consult'].includes(page))form(page);
 else if(page==='lookup')lookup();
 else if(page==='admin')admin();
 else if(page==='success')success();
 window.scrollTo({top:0,behavior:'instant'});main.focus({preventScroll:true});
}
function home(){
 main.innerHTML='<section class="hero"><div class="copy"><h1>혼자 고민하지 마세요.<br>여러분의 이야기를 듣겠습니다.</h1><p>학교폭력 피해를 겪었거나 목격했다면 도움을 요청하세요.<br>서로 존중하고 안심할 수 있는 학교를 함께 만들어 갑니다.</p></div><div class="mark" aria-hidden="true">✓</div></section><div class="section-head"><h2>어떤 도움이 필요하신가요?</h2><p>아래에서 원하는 항목을 선택하세요.</p></div><section class="cards" aria-label="신고 및 상담 메뉴">'+[
 ['report','!','학교폭력 신고','직접 피해를 입은 경우','신고하기'],
 ['witness','◎','목격자 신고','친구의 피해를 목격한 경우','신고하기'],
 ['consult','☏','상담 요청','선생님과 이야기를 나누고 싶은 경우','상담하기'],
 ['lookup','▤','접수 확인','접수번호로 진행 상황을 확인하는 경우','확인하기']
 ].map(([id,icon,title,desc,cta])=>'<button class="action-card" data-go="'+id+'"><span class="symbol" aria-hidden="true">'+icon+'</span><b>'+title+'</b><span class="desc">'+desc+'</span><span class="card-cta">'+cta+'</span></button>').join('')+'</section><section class="info-grid"><article class="info"><span class="info-icon" aria-hidden="true">▣</span><div><h3>개인정보를 입력하지 마세요</h3><p>이 사이트는 시연용입니다. 가상의 선택 항목만 사용하며 서버에 신고를 전송하지 않습니다.</p></div></article><article class="info urgent"><span class="info-icon" aria-hidden="true">!</span><div><h3>지금 도움이 필요한가요?</h3><p>실제 위험 상황이라면 이 테스트 사이트를 이용하지 말고 안전한 곳에서 주변 교직원이나 믿을 수 있는 어른에게 즉시 도움을 요청하세요.</p></div></article></section>';
}
function form(page){
 const isConsult=page==='consult', type=({report:'학교폭력 신고',witness:'목격자 신고',consult:'상담 요청'})[page];
 const cats=isConsult?Object.keys(consults):kinds;
 main.innerHTML='<section class="page">'+back()+'<h1>'+type+'</h1><p class="subtitle">가상 사례로 '+(isConsult?'상담 요청':'신고 접수')+' 절차를 체험할 수 있습니다.</p><form id="report-form" class="panel"><fieldset class="field"><legend>신고 방식</legend><div class="choice"><label class="option"><input type="radio" name="mode" value="익명" checked> 익명</label><label class="option"><input type="radio" name="mode" value="실명"> 실명 (가상)</label></div><small>실명 신고를 선택해도 실제 이름은 입력하지 않습니다.</small></fieldset><div class="field hidden" id="name-field"><label for="name">가상 학생 선택</label><select id="name" name="name">'+options(['예시 학생 A','예시 학생 B','예시 학생 C'])+'</select></div><div class="field"><label for="category">'+(isConsult?'상담 주제':'학교폭력 유형')+'</label><select id="category" name="category">'+options(cats)+'</select></div>'+(!isConsult?'<div class="field"><label for="place">발생 장소 (예시)</label><select id="place" name="place">'+options(places)+'</select></div><div class="field"><label for="when">발생 시점 (예시)</label><select id="when" name="when">'+options(['오늘 (가상)','어제 (가상)','지난주 (가상)','정확히 모름'])+'</select></div>':'')+'<div class="field"><label for="scenario">가상 '+(isConsult?'상담':'신고')+' 내용</label><div id="scenario" class="preview" aria-live="polite"></div><small>민감한 정보의 입력을 방지하기 위해 자유 입력 및 첨부 기능은 비활성화했습니다.</small></div><fieldset class="field"><legend>긴급 도움 요청 (시연)</legend><div class="choice"><label class="option"><input type="radio" name="urgent" value="no" checked> 일반</label><label class="option"><input type="radio" name="urgent" value="yes"> 긴급</label></div></fieldset><div class="notice">접수번호 및 상태 변경은 현재 열린 페이지에만 유지되며 새로고침하면 초기화됩니다. 실제 담당 교사에게 알림이 전송되지 않습니다.</div><label class="check"><input type="checkbox" required> 실제 신고가 아닌 가상 데이터 체험임을 확인했습니다.</label><div class="form-actions">'+button('취소','home')+'<button type="submit" class="primary">가상 '+(isConsult?'상담 요청':'신고 접수')+'</button></div></form></section>';
 const f=$('#report-form'), scenario=()=>{$('#scenario').textContent=(isConsult?consults:examples)[$('#category').value]};
 scenario();$('#category').onchange=scenario;
 f.querySelectorAll('[name=mode]').forEach(r=>r.onchange=()=>$('#name-field').classList.toggle('hidden',f.elements.mode.value!=='실명'));
 f.onsubmit=e=>{e.preventDefault();if(!f.reportValidity())return;const fd=new FormData(f), cat=fd.get('category'),mode=fd.get('mode');lastId='DEMO-'+String(++seq).padStart(4,'0');records.unshift({id:lastId,type,mode,name:mode==='실명'?fd.get('name'):'익명',category:cat,place:fd.get('place')||'해당 없음',when:fd.get('when')||'해당 없음',urgent:fd.get('urgent')==='yes',desc:(isConsult?consults:examples)[cat],status:statuses[0]});go('success')};
}
function success(){
 main.innerHTML='<section class="page">'+back()+'<div class="panel success"><div class="symbol" aria-hidden="true">✓</div><h1>가상 접수가 완료되었습니다.</h1><p class="subtitle">실제 신고는 전송되지 않았습니다. 아래 번호로 접수 확인을 체험하세요.</p><div class="receipt"><span>가상 접수번호</span><strong>'+esc(lastId)+'</strong></div><div class="form-actions">'+button('홈으로','home')+button('접수 확인','lookup','primary')+'</div></div></section>';
}
function lookup(){
 main.innerHTML='<section class="page">'+back()+'<h1>접수 확인</h1><p class="subtitle">가상 접수번호를 선택해 진행 상황을 확인하세요.</p><form class="panel" id="lookup-form"><div class="field"><label for="lookup-id">가상 접수번호</label><select id="lookup-id" required><option value="">선택하세요</option>'+options(records.map(r=>r.id))+'</select><small>테스트용 번호만 제공됩니다.</small></div><div class="form-actions"><button class="primary" type="submit">접수 조회</button></div><div id="lookup-result" aria-live="polite"></div></form></section>';
 if(lastId)$('#lookup-id').value=lastId;
 $('#lookup-form').onsubmit=e=>{e.preventDefault();const r=records.find(r=>r.id===$('#lookup-id').value);if(!r)return;const i=statuses.indexOf(r.status);$('#lookup-result').innerHTML='<div class="result"><div class="bar"></div><h2 style="font-size:1.2rem">조회 결과</h2><dl class="details"><div><dt>접수번호</dt><dd>'+esc(r.id)+'</dd></div><div><dt>신고 구분</dt><dd>'+esc(r.type)+'</dd></div><div><dt>현재 상태</dt><dd>'+badge(r.status)+'</dd></div><div><dt>신고 방식</dt><dd>'+esc(r.mode)+'</dd></div></dl><ol class="steps">'+statuses.map((s,n)=>'<li class="'+(n<=i?'on':'')+'">'+s+'</li>').join('')+'</ol><div class="notice">시연용 처리 상태이며 실제 학교폭력의 조사 결과나 조치를 의미하지 않습니다.</div></div>'};
}
function admin(){
 main.innerHTML='<section class="admin"><div class="heading"><div><h1>교사용 신고 관리</h1><p class="subtitle">가상 접수 내역을 확인하고 처리 상태를 변경해 보세요.</p></div>'+button('학생용 홈','home')+'</div><div class="notice"><b>관리자 시연 화면</b> · 실제 교직원 인증이나 접근 권한은 구현되지 않았습니다. 모든 내역은 가상 데이터입니다.</div><div class="stats">'+[['전체 신고·상담',records.length],...statuses.map(s=>[s,records.filter(r=>r.status===s).length])].map(([label,num])=>'<div class="stat"><span>'+label+'</span><b>'+num+'<small style="font-size:1rem;font-weight:500"> 건</small></b></div>').join('')+'</div><section class="panel table-panel"><div class="table-head"><h2>접수 목록</h2><div class="filters"><select id="filter-status" aria-label="처리 상태">'+options(['전체 상태',...statuses])+'</select><select id="filter-type" aria-label="신고 유형">'+options(['전체 유형','학교폭력 신고','목격자 신고','상담 요청'])+'</select></div></div><div id="table"></div></section></section>';
 $('#filter-status').value=filterStatus;$('#filter-type').value=filterType;
 $('#filter-status').onchange=e=>{filterStatus=e.target.value;renderTable()};$('#filter-type').onchange=e=>{filterType=e.target.value;renderTable()};renderTable();
}
function renderTable(){
 const list=records.filter(r=>(filterStatus==='전체 상태'||r.status===filterStatus)&&(filterType==='전체 유형'||r.type===filterType)).sort((a,b)=>Number(b.urgent&&b.status!==statuses[2])-Number(a.urgent&&a.status!==statuses[2]));
 $('#table').innerHTML='<div class="table-scroll"><table><thead><tr><th>접수번호</th><th>신고 구분</th><th>유형 / 주제</th><th>긴급 여부</th><th>처리 상태</th><th>관리</th></tr></thead><tbody>'+list.map(r=>'<tr><td><b>'+esc(r.id)+'</b></td><td>'+esc(r.type)+'</td><td>'+esc(r.category)+'</td><td>'+(r.urgent?'<span class="status urgent-tag">긴급</span>':'일반')+'</td><td>'+badge(r.status)+'</td><td><button class="secondary" data-detail="'+esc(r.id)+'">상세보기</button></td></tr>').join('')+(list.length?'':'<tr><td colspan="6" class="empty">조건에 맞는 접수가 없습니다.</td></tr>')+'</tbody></table></div><div class="table-foot">총 '+list.length+'건 표시 · 미처리 긴급 신고 우선 정렬</div>';
}
function showDetail(id){
 const r=records.find(r=>r.id===id);if(!r)return;
 $('#detail-content').innerHTML='<div class="dialog-head"><h2>가상 접수 상세</h2><button type="button" class="close" id="close" aria-label="닫기">×</button></div><dl class="details">'+[['접수번호',r.id],['신고 구분',r.type],['신고자',r.name],['신고 방식',r.mode],['유형 / 주제',r.category],['발생 장소',r.place],['발생 시점',r.when],['긴급 여부',r.urgent?'긴급':'일반']].map(([k,v])=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd></div>').join('')+'</dl><div class="field"><label>가상 신고 내용</label><div class="preview">'+esc(r.desc)+'</div></div><form id="status-form"><div class="field"><label for="update-status">처리 상태 변경</label><select id="update-status">'+options(statuses)+'</select></div><div class="form-actions"><button class="secondary" type="button" id="cancel-detail">취소</button><button class="primary" type="submit">시연 상태 저장</button></div></form>';
 $('#update-status').value=r.status;$('#close').onclick=$('#cancel-detail').onclick=()=>dlg.close();
 $('#status-form').onsubmit=e=>{e.preventDefault();r.status=$('#update-status').value;dlg.close();admin()};dlg.showModal();
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-go],[data-detail]');if(!b)return;if(b.dataset.go)go(b.dataset.go);else showDetail(b.dataset.detail)});
$('#reset').onclick=()=>{if(confirm('현재 가상 접수 및 처리 상태를 초기화할까요?')){records=seed();seq=103;lastId='';filterStatus='전체 상태';filterType='전체 유형';go(current==='success'?'home':current)}};
go('home');
