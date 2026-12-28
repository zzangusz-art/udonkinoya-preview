/* 예전에 저장된 관리자 값 캐시(cms_cache)를 지운다: 옛 사진과 문구가 잠깐 보였다가 바뀌는 일을 막는다.
 * 구역 순서와 사진은 noodle/index.html 에 처음부터 맞게 적혀 있어 여기서 옮기지 않는다.
 * home-runtime.js 가 NoodleOrder.arrange 를 부르므로 이름은 그대로 둔다. */
(function(){
 'use strict';
 function clearCache(){
  try{
   ['cms_cache','cms_cache_v2','cms_cache_v3'].forEach(k=>localStorage.removeItem(k));
  }catch(e){}
 }
 window.NoodleOrder={arrange:clearCache,mixingPhoto:clearCache};
 // 홈에서는 home-runtime 이 저장값을 반영한 뒤에 부른다
 if(document.getElementById('noodle') && window.HomeModel)return;
 clearCache();
 document.addEventListener('kinoya:cms-ready',clearCache);
})();
