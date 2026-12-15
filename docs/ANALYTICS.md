# 방문자 통계 연결

1. 배관고스트 GA4 속성에서 pipeghost.co.kr 웹 스트림의 측정 ID와 숫자 속성 ID를 확인한다.
2. 해당 Google Cloud 프로젝트에 Google Analytics Data API를 사용 설정하고 웹 OAuth 클라이언트를 만든다. 승인된 JavaScript 원본에 https://pipeghost.co.kr을 추가한다. 관리자의 Google 계정에는 GA4 속성 조회 권한이 필요하다.
3. assets/analytics-config.js에 세 공개 식별자를 입력한다. OAuth 비밀키나 액세스 토큰은 저장소에 저장하지 않는다.
4. 배포 후 공개 페이지 방문과 전화 링크 클릭을 GA4 실시간 보고서에서 확인한다. /admin/의 방문자 통계에 같은 GA4 계정으로 연결해 7일 및 30일 보고서를 확인한다.

방문자·방문 세션·페이지 조회·전화 버튼 클릭을 표시한다. 전화 버튼 클릭은 통화 완료 건수가 아니다. 어드민 방문은 수집 대상에서 제외된다.
