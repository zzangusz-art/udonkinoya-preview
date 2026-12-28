/* 2026-12-02 — 사이트 내용은 우리 서버가 같은 주소(/tables/*, /files/*)로 직접 답한다(tools/admin/server.mjs, Railway 볼륨).
   이전 업체는 이 파일에서 fetch 를 가로채 Firestore(gen-lang-client-0844079951)로 돌렸다. 그 방식은 더 쓰지 않는다.
   페이지들이 이 파일을 불러오므로 이름은 남겨 두고, 다른 스크립트가 확인하는 표시만 남긴다(원본은 git 이력에 있다). */
(function () {
  'use strict';
  window.__kinoyaDataSource = 'server';
})();
