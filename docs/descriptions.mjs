// GitHub repository IDs keep the descriptions attached when a repository is renamed.
const descriptions = {
  132750724: { // codecrafters-io/build-your-own-x
    en: 'Learn by building your own versions of tools like Git, databases, and operating systems.',
    ko: 'Git, 데이터베이스, 운영체제 같은 도구를 직접 만들어 보는 실습 자료.',
  },
  21737465: { // sindresorhus/awesome
    en: 'An index of community-curated resource lists, organized by topic.',
    ko: '기술과 관심사별로 정리된 커뮤니티 추천 자료 목록의 모음.',
  },
  54346799: { // public-apis/public-apis
    en: 'A directory of free public APIs with categories and access requirements.',
    ko: '분야와 인증 요건을 함께 확인할 수 있는 무료 공개 API 목록.',
  },
  1209966933: { // morluto/rea
    en: 'A reverse-engineering toolkit for examining application behavior and compiled programs.',
    ko: '애플리케이션 동작과 컴파일된 프로그램을 분석하는 리버스 엔지니어링 도구.',
  },
  28457823: { // freeCodeCamp/freeCodeCamp
    en: 'Free, hands-on lessons in programming, web development, math, and computer science.',
    ko: '프로그래밍, 웹 개발, 수학, 컴퓨터과학을 무료로 실습하는 교육 과정.',
  },
  13491895: { // EbookFoundation/free-programming-books
    en: 'Free programming books and learning resources indexed by language and topic.',
    ko: '언어와 주제별로 찾아볼 수 있는 무료 프로그래밍 책과 학습 자료.',
  },
  1103012935: { // openclaw/openclaw
    en: 'A personal AI assistant that connects messaging apps to tools on your devices.',
    ko: '메신저에서 요청을 받아 내 기기의 도구를 사용할 수 있는 개인용 AI 비서.',
  },
  83222441: { // donnemartin/system-design-primer
    en: 'A guide to designing large-scale systems, with interview questions and worked examples.',
    ko: '대규모 시스템 설계 개념과 면접 문제, 풀이를 모은 학습 가이드.',
  },
  85077558: { // nilbuild/developer-roadmap
    en: 'Interactive learning roadmaps for developer roles and technical skills.',
    ko: '개발 직무와 기술별로 무엇을 어떤 순서로 배울지 보여주는 로드맵.',
  },
  60493101: { // jwasham/coding-interview-university
    en: 'A self-study plan for computer science fundamentals and software engineering interviews.',
    ko: '컴퓨터과학 기초부터 소프트웨어 엔지니어 면접까지 준비하는 독학 계획.',
  },
  36633370: { // awesome-selfhosted/awesome-selfhosted
    en: 'A catalog of web apps and network services you can host on your own server.',
    ko: '직접 운영하는 서버에 설치할 수 있는 웹 앱과 네트워크 서비스 목록.',
  },
  1148788086: { // mattpocock/skills
    en: 'Reusable coding-agent skills for turning requirements into tasks and developing with tests.',
    ko: '요구사항을 작업으로 나누거나 테스트 주도 개발을 할 때 쓰는 코딩 에이전트 스킬.',
  },
  21289110: { // vinta/awesome-python
    en: 'Python libraries, frameworks, and tools grouped by the problem they solve.',
    ko: '해결하려는 문제에 맞춰 Python 라이브러리, 프레임워크, 도구를 찾는 목록.',
  },
  1073224795: { // obra/superpowers
    en: 'A coding-agent workflow for planning, test-driven development, debugging, and review.',
    ko: '계획, 테스트 주도 개발, 디버깅, 코드 리뷰를 돕는 코딩 에이전트 워크플로.',
  },
  1136590548: { // affaan-m/ECC
    en: 'A toolkit that adds reusable skills, memory, and workflows to coding agents.',
    ko: '코딩 에이전트에 재사용 가능한 스킬, 메모리, 개발 워크플로를 더하는 도구 모음.',
  },
  1333065091: { // deepseek-ai/deepseek-harness
    en: 'DeepSeek’s plugin-based harness for connecting an AI agent to tools and workflows.',
    ko: '플러그인으로 AI 에이전트에 도구와 워크플로를 연결하는 DeepSeek 하네스.',
  },
  88011908: { // practical-tutorials/project-based-learning
    en: 'Programming tutorials that teach by building complete projects.',
    ko: '완성된 프로젝트를 직접 만들어 보면서 프로그래밍을 배우는 튜토리얼 모음.',
  },
  177736533: { // 996icu/996.ICU
    en: 'A community resource documenting and opposing the tech industry’s 996 work schedule.',
    ko: '오전 9시부터 오후 9시까지 주 6일 근무하는 ‘996’ 관행을 기록하고 비판하는 프로젝트.',
  },
  1024554267: { // NousResearch/hermes-agent
    en: 'A Nous Research AI agent that retains memories and builds reusable skills over time.',
    ko: '작업 기억을 저장하고 재사용할 스킬을 쌓는 Nous Research의 AI 에이전트.',
  },
  138393139: { // trimstray/the-book-of-secret-knowledge
    en: 'A reference shelf of manuals, cheat sheets, and tools for systems and networks.',
    ko: '시스템과 네트워크를 다루는 데 참고할 매뉴얼, 치트시트, 도구 모음.',
  },
  2325298: { // torvalds/linux
    en: 'The source tree for the Linux kernel.',
    ko: 'Linux 커널의 소스 코드 저장소.',
  },
  10270250: { // react/react
    en: 'A JavaScript library for building component-based user interfaces.',
    ko: '컴포넌트를 조합해 사용자 인터페이스를 만드는 JavaScript 라이브러리.',
  },
  1142983825: { // multica-ai/andrej-karpathy-skills
    en: 'Coding-agent guidelines based on Andrej Karpathy’s observations about common LLM coding mistakes.',
    ko: 'Andrej Karpathy가 짚은 LLM 코딩의 반복 실수를 줄이기 위한 에이전트 지침.',
  },
  975734319: { // anomalyco/opencode
    en: 'An open-source coding agent for working with a codebase from a terminal, editor, or desktop app.',
    ko: '터미널, 에디터, 데스크톱 앱에서 코드베이스를 다루는 오픈소스 코딩 에이전트.',
  },
  63476337: { // TheAlgorithms/Python
    en: 'Python implementations of algorithms for learning, reference, and practice.',
    ko: '알고리즘을 공부하고 연습할 때 참고할 수 있는 Python 구현 예제.',
  },
  787076358: { // firecrawl/firecrawl
    en: 'An API for crawling websites and turning pages into structured data or Markdown.',
    ko: '웹사이트를 크롤링해 페이지를 구조화된 데이터나 Markdown으로 변환하는 API.',
  },
  307260205: { // yt-dlp/yt-dlp
    en: 'A command-line tool that downloads video and audio from supported sites.',
    ko: '지원하는 사이트에서 영상과 오디오를 내려받는 명령줄 도구.',
  },
  193215554: { // n8n-io/n8n
    en: 'A visual workflow builder for connecting services and automating tasks with code when needed.',
    ko: '서비스를 연결하고 필요할 때 코드를 더해 반복 작업을 자동화하는 시각적 편집기.',
  },
  19415064: { // ossu/computer-science
    en: 'A computer science self-study curriculum assembled from freely accessible courses.',
    ko: '공개 강의를 모아 대학 수준의 컴퓨터과학을 독학할 수 있게 정리한 커리큘럼.',
  },
  11730342: { // vuejs/vue
    en: 'The source repository for Vue 2, the previous major version of the UI framework.',
    ko: '웹 UI 프레임워크의 이전 메이저 버전인 Vue 2의 소스 코드 저장소.',
  },
  1266797999: { // DietrichGebert/ponytail
    en: 'A coding-agent skill that favors small changes, reuse, and simpler implementations.',
    ko: '코딩 에이전트가 기존 코드와 도구를 재사용하고 수정 범위를 줄이도록 돕는 스킬.',
  },
  1183888342: { // stablyai/orca
    en: 'A workspace for running multiple coding agents across desktop, mobile, and remote environments.',
    ko: '데스크톱, 모바일, 원격 환경에서 여러 코딩 에이전트를 실행하고 관리하는 작업 공간.',
  },
  1481116531: { // wrong-nebula/sculta
    en: 'A Rust engine for creating 3D solid models through a command line or MCP.',
    ko: '명령줄이나 MCP로 3D 솔리드 모델을 만드는 Rust 엔진.',
  },
  1471593203: { // rokartur/rscode
    en: 'A code editor project that rebuilds the Visual Studio Code experience in Rust.',
    ko: 'Visual Studio Code의 편집 환경을 Rust로 구현하는 코드 에디터 프로젝트.',
  },
  1486230957: { // skuza-oss/vodka
    en: 'A Windows launcher and Direct3D 12 compatibility layer for Xbox Series games.',
    ko: 'Windows에서 Xbox Series 게임을 실행하기 위한 런처와 Direct3D 12 호환 계층.',
  },
  1489890511: { // tiann/iDroid
    en: 'An experimental app for running iOS on supported Android devices.',
    ko: '지원하는 Android 기기에서 iOS를 실행하는 실험적 앱.',
  },
};

export function descriptionFor(repo, lang) {
  return descriptions[repo.id]?.[lang] ?? repo.description ?? '';
}
