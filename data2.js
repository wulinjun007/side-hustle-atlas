/* 副业图鉴 · 数据文件二：GitHub 开源项目与全球数据
 * GitHub 星标数、最近推送时间取自 2026-12-13 的 GitHub 公开数据。
 */
window.SA = window.SA || {};

(function (SA) {
  'use strict';

  Object.assign(SA.SRCS, {
    lt: { label: 'LendingTree', url: 'https://www.lendingtree.com/debt-consolidation/side-hustle-income-survey/' },
    qb: { label: 'Intuit QuickBooks', url: 'https://quickbooks.intuit.com/r/starting-a-business/state-of-side-hustles/' },
    mof: { label: '財務省『ファイナンス』2025 年 10 月号', url: 'https://www.mof.go.jp/public_relations/finance/2025010/202510e.pdf' },
    govuk: { label: 'GOV.UK：Tax-free allowances on property and trading income', url: 'https://www.gov.uk/guidance/tax-free-allowances-on-property-and-trading-income' },
    govuk2: { label: 'GOV.UK：Increasing the trading allowance', url: 'https://www.gov.uk/government/publications/income-tax-increasing-the-trading-allowance/increasing-the-trading-allowance' }
  });

  /* ---------- GitHub 开源项目 ---------- */
  SA.REPO_CATS = [
    { id: 'method', name: '副业方法论', hint: '开源书与系列长文' },
    { id: 'ai', name: 'AI 副业', hint: 'AI 工具与变现路径' },
    { id: 'indie', name: '独立开发者 · 一人公司', hint: '项目列表、案例与工具栈' },
    { id: 'idea', name: '点子与需求', hint: '创业点子与数据集' },
    { id: 'growth', name: '上架与接单', hint: '落地页、目录提交、职位板' },
    { id: 'sell', name: '卖数字产品', hint: '收款与交付的开源方案' },
    { id: 'publish', name: '出版与 KDP', hint: '电子书与自出版工具' },
    { id: 'auto', name: '自动化“被动收入”', hint: '带宽共享等，谨慎看待' }
  ];

  /* 字段：r 仓库路径｜c 分类｜d 一句话介绍｜s 星标｜f fork｜p 最近推送｜lic 许可证｜lang 主语言｜w 提醒 */
  SA.REPOS = [
    { r: 'easychen/howto-make-more-money', c: 'method', s: 18778, f: 1841, p: '2024-03', lic: '', lang: 'PHP', d: '《程序员如何优雅地挣零花钱？》系列长文，提供免费在线阅读、思维导图与电子书。' },
    { r: 'easychen/opc-methodology', c: 'method', s: 17181, f: 1933, p: '2026-04', lic: 'CC BY-NC-SA', lang: 'PHP', d: '《一人企业方法论》：近 6 万字的开源小书，非技术读者也能照着做数字商品或在线服务；2026 年新增 Agent 技能集。' },
    { r: 'easychen/lean-side-bussiness', c: 'method', s: 12222, f: 981, p: '2024-03', lic: '', lang: '', d: '《精益副业：程序员如何优雅地做副业》。从时间片、资产与被动收入讲起，带独立开发与网课变现的完整实践。' },
    { r: 'loonggg/DevMoneySharing', c: 'method', s: 3601, f: 327, p: '2020-03', lic: '', lang: '', d: '独立开发者赚钱经验分享：没钱怎么推广、个人怎么接支付、不懂设计怎么办，附真实案例。', w: '2020 年后基本停更，平台与费率信息可能已过时。' },
    { r: 'CodingDocs/programmer-sideline', c: 'method', s: 945, f: 96, p: '2026-01', lic: '', lang: '', d: '《程序员副业赚钱之路》系列：副业途径、付费专栏平台对比、怎么接私活、怎么做营销。' },

    { r: 'bleedline/aimoneyhunter', c: 'ai', s: 18464, f: 1785, p: '2025-10', lic: '', lang: '', d: 'AI 副业赚钱资讯合集，整理了 AI 做副业的方法、技术与渠道，星标在同类仓库里最高。', w: '作者已在 README 中声明该仓库作废：原网站停运，域名被他人接管用于跳转。请不要点击仓库内的站外链接。' },
    { r: 'XiaomingX/ai-money-maker-handbook', c: 'ai', s: 12506, f: 1210, p: '2026-12', lic: 'Apache-2.0', lang: 'CSS', d: '仓库简介与上一个完全相同的 AI 副业合集，仍在更新。' },
    { r: 'bleedline/Awesome-gptlike-shellsite', c: 'ai', s: 2196, f: 237, p: '2024-03', lic: '', lang: '', d: '精选的 AI“套壳站”与 API 资源，面向想做套壳站副业的人。', w: '涉及第三方 API 转售，合规与稳定性风险需要自己评估。' },
    { r: 'AIPMAndy/one-person-ai-income-guide', c: 'ai', s: 16, f: 3, p: '2026-12', lic: 'MIT', lang: 'HTML', d: '一个人一台电脑靠 AI 赚钱的分步攻略：验证需求、收到第一笔钱、交付与复购，附 30 天计划。' },

    { r: '1c7/chinese-independent-developer', c: 'indie', s: 62682, f: 5711, p: '2026-12', lic: '', lang: '', d: '中国独立开发者项目列表，是本页星标最高的仓库。每个项目都标注“开发中、已上线、已关闭”三种状态之一。' },
    { r: 'mezod/awesome-indie', c: 'indie', s: 12054, f: 785, p: '2024-06', lic: '其他', lang: '', d: '帮助独立开发者赚钱的英文资源清单，主题是把副业项目变现、自举小而美的产品。' },
    { r: 'XiaomingX/indie-hacker-tools-plus', c: 'indie', s: 2048, f: 229, p: '2026-12', lic: 'Apache-2.0', lang: '', d: '给独立开发者准备的精选技术栈与工具，侧重经市场验证的热门工具。' },
    { r: 'ReScienceLab/opc-skills', c: 'indie', s: 1960, f: 175, p: '2026-12', lic: 'Apache-2.0', lang: 'Python', d: '给一人公司准备的 AI Agent 技能集：SEO、需求调研、域名比价、Logo 与 Banner 制作等，可接入 Claude Code、Cursor、Codex。' },
    { r: 'iAmCorey/awesome-indie-hacker-tools', c: 'indie', s: 1455, f: 352, p: '2026-05', lic: 'MIT', lang: 'TypeScript', d: '独立开发、出海开发相关的技术栈与工具收录。' },
    { r: 'merklefruit/SaaS4Devs', c: 'indie', s: 753, f: 137, p: '2026-12', lic: 'MIT', lang: '', d: '一份给开发者看的 SaaS 自举内容合集。' },
    { r: 'coding-daily/awesome-freelancer', c: 'indie', s: 266, f: 29, p: '2021-11', lic: '', lang: '', d: '自由职业者、远程工作者与开源工作者的生存指南，汇总了远程职位板等资源。', w: '2021 年后没有更新，部分链接可能已失效。' },
    { r: 'johackim/awesome-indiehackers', c: 'indie', s: 678, f: 72, p: '2026-12', lic: 'GPL-3.0', lang: '', d: '独立黑客（indie hackers）主题的英文资源清单。' },
    { r: 'chen103226/awesome-one-person-company', c: 'indie', s: 358, f: 54, p: '2026-01', lic: 'MIT', lang: '', d: '一人公司精选清单，只收录有真实产品、真实收入或可验证指标、真实复盘的案例，中西案例都有。' },
    { r: 'lincolixavier/awesome-indie-hackers', c: 'indie', s: 143, f: 95, p: '2026-08', lic: '', lang: '', d: '葡萄牙语的 SaaS 与一人公司工具资源清单。' },
    { r: 'wlk666888/huolema', c: 'indie', s: 50, f: 0, p: '2026-10', lic: '', lang: '', d: '“火了吗”：独立作品发现平台，可以免费发布网站、AI 工具和微信小程序，查看曝光数据。' },

    { r: 'fayerman-source/startup-ideas', c: 'idea', s: 50, f: 0, p: '2026-12', lic: 'MIT', lang: 'HTML', d: '每月更新的创业点子清单，点子来自公开渠道里真实的“痛点信号”。' },
    { r: 'theomarsoliman/business-ideas-dataset', c: 'idea', s: 43, f: 3, p: '2026-09', lic: 'MIT', lang: 'Python', d: '40 多个经过验证的生意点子数据集，取自 Reddit 的痛点帖和应用商店评论，并做了评分。' },
    { r: 'bigideas-db/awesome-business-ideas', c: 'idea', s: 32, f: 2, p: '2026-11', lic: '其他', lang: '', d: '按真实收入数据排名的商业点子清单，涵盖小生意、SaaS 与线上生意。' },
    { r: 'zachleat/idea-book', c: 'idea', s: 27, f: 1, p: '2023-12', lic: 'CC-BY-4.0', lang: '', d: '一本公开的副业项目点子簿，任何人都可以投票和评论。' },
    { r: 'giuseppeg/awesome-ideas', c: 'idea', s: 10, f: 0, p: '2019-10', lic: '', lang: '', d: '一组小型的副业项目点子，适合想找练手项目的人。', w: '多年未更新。' },
    { r: 'hanchihuang/awesome-side-hustle', c: 'idea', s: 5, f: 4, p: '2026-02', lic: '', lang: '', d: '一份副业清单，内容还比较少。' },

    { r: 's87343472/backlink-pilot', c: 'growth', s: 455, f: 115, p: '2026-10', lic: 'MIT', lang: '', d: '一条命令把产品提交到目录站、awesome 清单和搜索引擎，给独立开发者做外链。' },
    { r: 'PaulleDemon/awesome-landing-pages', c: 'growth', s: 1077, f: 178, p: '2026-10', lic: 'MIT', lang: 'HTML', d: '给 SaaS 创始人、自由职业者和小机构用的免费落地页模板。' },
    { r: 'hql287/awesome-free-services', c: 'growth', s: 412, f: 80, p: '2024-06', lic: '', lang: '', d: '面向创业者和自由职业者的免费在线服务清单，能省下一笔启动成本。' },
    { r: 'HammingDev/JumpstartKit-Doc', c: 'growth', s: 375, f: 25, p: '2024-12', lic: 'MIT', lang: '', d: '一套 iOS 应用启动模板的文档，目标是帮你更快做出能带来收入的 App。' },
    { r: 'trinhminhtriet/awesome-job-boards', c: 'growth', s: 97, f: 131, p: '2026-11', lic: '其他', lang: '', d: '开发者与设计师的职位板清单，可以找远程工作、自由职业项目或全职岗位。' },
    { r: 'etnbrd/awesome-freelance-fr', c: 'growth', s: 689, f: 107, p: '2026-11', lic: '', lang: '', d: '法语的自由职业工具清单，面向法国市场。' },
    { r: 'productlaunchify/product-launch-platforms', c: 'growth', s: 16, f: 46, p: '2026-12', lic: 'MIT', lang: '', d: '发布和推广产品的平台、社区与目录清单。' },

    { r: 'iDataRiver/theme-basic', c: 'sell', s: 116, f: 128, p: '2026-05', lic: '', lang: 'Vue', d: '基于 Nuxt 3（Vue 3）的发卡独立站前端主题，用来搭卖数字商品的独立站。' },
    { r: 'Paymug/paymug', c: 'sell', s: 92, f: 16, p: '2026-12', lic: '其他', lang: 'TypeScript', d: '可以自托管的数字产品销售平台，按自己的规则卖数字产品。' },
    { r: 'Sven-Bo/sell-digitial-products-using-streamlit-stripe', c: 'sell', s: 53, f: 17, p: '2026-08', lic: '', lang: 'Python', d: '用 Streamlit 和 Stripe 搭出来的数字产品销售网站示例，适合照着学。' },
    { r: 'GuiBibeau/sideyard', c: 'sell', s: 16, f: 1, p: '2023-09', lic: 'MIT', lang: 'TypeScript', d: 'Side Yard：一个开源平台，可以出售、捐赠或与人协作开发副业项目。' },

    { r: 'beyondtahir/beyondwords', c: 'publish', s: 178, f: 56, p: '2026-11', lic: 'MIT', lang: 'Python', d: '面向 Amazon KDP 的 AI 图书生产流程：调研细分市场、成书、发布、管广告。' },
    { r: 'rxpelle/kdp-scout', c: 'publish', s: 111, f: 30, p: '2026-12', lic: 'MIT', lang: 'Python', d: 'Amazon KDP 关键词调研与竞品分析的命令行工具，给自出版作者用。' },
    { r: 'wesleyscholl/book-generator', c: 'publish', s: 83, f: 33, p: '2026-10', lic: '', lang: 'Shell', d: 'AI 辅助的图书生成、编辑与出版工具包，可以导出 EPUB、PDF。' },
    { r: 'vpuna/markdown-to-book', c: 'publish', s: 46, f: 8, p: '2026-03', lic: 'MIT', lang: 'JavaScript', d: '把 Markdown 转换成可以出版的 EPUB 和 PDF 的命令行工具。' },

    { r: 'MRColorR/money4band', c: 'auto', s: 476, f: 74, p: '2026-12', lic: 'GPL-3.0', lang: 'Python', d: '用 Docker 一键运行多个“带宽共享”类被动收入应用，并自动更新。' },
    { r: 'yourincomehome/awesome-passive-income', c: 'auto', s: 444, f: 53, p: '2020-09', lic: 'CC0-1.0', lang: '', d: '网络赚钱方式清单，涵盖联盟营销、博客等。', w: '2020 年后没有更新。' },
    { r: 'DuxSec/videoGenerator', c: 'auto', s: 298, f: 48, p: '2024-03', lic: '', lang: '', d: '自动生成带音乐的语录短视频，并上传到 YouTube Shorts、TikTok 和 Instagram Reels。', w: '2024 年后没有更新；批量自动上传要留意各平台的原创规则。' },
    { r: 'XternA/income-generator', c: 'auto', s: 245, f: 32, p: '2026-12', lic: '其他', lang: 'Shell', d: '轻量的“被动收入”管理器，支持多代理，部署后可持续运行多个收入应用。' },
    { r: 'GeiserX/CashPilot', c: 'auto', s: 93, f: 20, p: '2026-12', lic: 'GPL-3.0', lang: 'Python', d: '自托管面板，统一运行和追踪带宽共享、DePIN、GPU 等 60 多种被动收入程序。' }
  ];

  SA.AUTO_CAUTION = '这一类仓库大多依赖“带宽共享”：把你的网络出口借给第三方使用。这会带来隐私与安全风险，也可能违反你的宽带服务协议，而收益通常很低。本站只做收录，不建议参与。';

  /* ---------- 全球数据 ---------- */
  SA.REGIONS = [
    {
      id: 'cn', name: '中国', headline: '1962 万', sub: '过去一年在闲鱼发布技能服务的卖家',
      rows: [
        ['活跃副业者人均年收入', '4317 元'],
        ['00 后占比', '41%'],
        ['副业收入占月收入 30% 以上的人', '41%'],
        ['每周投入不到 10 小时的人', '47.75%'],
        ['想把副业做成自由职业或创业的人', '近八成'],
        ['2024 年发布副业的人数与人均收入', '945.4 万人 · 3660.5 元']
      ],
      method: '中国新就业形态研究中心《数字平台中的青年新职业趋势研究——以闲鱼为例（2025）》，2025 年 12 月发布，含对 1225 位闲鱼副业从业者的问卷调研；2024 年数字来自《2024 闲鱼副业产业带报告》。',
      src: ['ifeng', 'cyd']
    },
    {
      id: 'us', name: '美国', headline: '33%', sub: '有副业的美国人（LendingTree）',
      rows: [
        ['另一项调查的数字（Intuit QuickBooks）', '47%'],
        ['月均副业收入（LendingTree / Intuit）', '$1,242 / $2,038'],
        ['说“没有副业收入生活将难以为继”的人', '61%'],
        ['最常见的类型：零工与按需服务', '29%'],
        ['自由职业与专业服务', '26%'],
        ['创意、内容与媒体', '23%']
      ],
      method: 'LendingTree 委托 QuestionPro 于 2026 年 3 月 3–6 日在线调查 2049 名 18–80 岁美国消费者（非概率抽样）；Intuit QuickBooks 委托于 2025 年 12 月在线调查 3000 名美国成年人。',
      src: ['lt', 'qb']
    },
    {
      id: 'jp', name: '日本', headline: '约 330 万', sub: '副业者人数，约占就业者的 4.9%',
      rows: [
        ['就业者总数（2025 年 4 月）', '约 6800 万人'],
        ['就业结构基本调查的推算（2022 年）', '332 万人'],
        ['税务统计的推算（2023 年）', '331 万人']
      ],
      method: '财务省《ファイナンス》2025 年 10 月号「副業の実態把握」，用就业结构基本调查与国税厅税务统计两套数据交叉推算。',
      src: ['mof']
    },
    {
      id: 'uk', name: '英国', headline: '£1,000', sub: '每年的副业免税额度（trading allowance）',
      rows: [
        ['2027 年 4 月 6 日起', '提高到 £3,000'],
        ['政策文件发布', '2026 年 10 月 28 日'],
        ['预计受益人数', '多达 140 万人']
      ],
      method: 'GOV.UK 指南页与 HMRC 政策文件《Increasing the trading allowance》。',
      src: ['govuk', 'govuk2']
    },
    {
      id: 'tw', name: '台湾', headline: '超 6 成', sub: '上班族想发展副业',
      rows: [
        ['副业收入是否需要申报', '需要'],
        ['常见的接案平台', 'Tasker 出格、Pro360']
      ],
      method: '1111 人力银行《副業推薦 2026》，2026 年 1 月发布。文中称“根据调查”，但没有注明调查来源。',
      src: ['t1111']
    },
    {
      id: 'xg', name: '跨国', headline: '144+', sub: 'Fiverr 上被统计报价的副业种类',
      rows: [
        ['报价最高的副业：营销策略', '日薪约 $150'],
        ['AI 类最高的副业：AI 代言人视频', '日薪约 $110'],
        ['零经验也能做的最高时薪：焦点团体', '时薪约 $28']
      ],
      method: 'NetCredit 对 Fiverr 上 144 种以上常见副业报价的研究，按 24 小时内交付的基本定价排名，2025 年 6 月经媒体转载。',
      src: ['nc']
    }
  ];

  SA.INSIGHTS = [
    { n: '同一个国家，数字能差 14 个百分点', d: 'LendingTree 说 33% 的美国人有副业，Intuit QuickBooks 说 47%。两项调查的时间只差三个月，差在怎么问、问谁。看参与率时先看口径。' },
    { n: '日本 4.9%，不是日本人不爱副业', d: '日本的 330 万来自税务统计和就业结构调查里“有副业收入的人”；美国的 33% 来自民调里“自称有副业的人”。两者量的不是同一件事。' },
    { n: '均值别当预期', d: '闲鱼活跃副业者人均年收入 4317 元，而榜单上“月入过万”的说法比比皆是。人均数字说明大多数人的副业是补贴，不是替代主业。' },
    { n: '增长最快的是“陪”和“督”', d: '闲鱼上个人成长类订单同比增长 158.01%，情感陪伴类增长 107.41%。监督学习、情绪疏导这些不产出实物的服务，正在变成新职业。' }
  ];

  /* 通用举例，不构成推荐，也未核验各平台当前的规则与费率。 */
  SA.PLATFORMS = [
    { name: '自由职业接单', hint: '按项目或按小时接单', items: 'Upwork、Fiverr、Freelancer.com、Toptal、99designs、Contra、猪八戒网、Tasker 出格、Pro360、クラウドワークス、ランサーズ' },
    { name: '本地上门服务', hint: '跑腿、维修、家务', items: 'TaskRabbit、Thumbtack、Handy' },
    { name: '配送与出行', hint: '按单计酬', items: 'DoorDash、Uber、Lyft、Instacart、Grubhub、Deliveroo、Uber Eats、Foodpanda、Lalamove、美团众包' },
    { name: '宠物照护', hint: '寄养、遛狗、陪玩', items: 'Rover、Wag、Sniffspot' },
    { name: '二手与转售', hint: '卖闲置、做代购', items: 'eBay、Poshmark、Mercari、Depop、Vinted、Facebook Marketplace、闲鱼、蝦皮' },
    { name: '出租闲置资产', hint: '房间、汽车、泳池、储物空间', items: 'Airbnb、Turo、Neighbor、Swimply' },
    { name: '创作者经济', hint: '广告、赞助、订阅', items: 'YouTube、TikTok、Twitch、Patreon、Substack、Ko-fi、Buy Me a Coffee、方格子' },
    { name: '数字产品与课程', hint: '一次制作，反复销售', items: 'Gumroad、Etsy（数字商品）、Lemon Squeezy、Payhip、Teachable、Udemy、Skillshare、Podia' },
    { name: '教学与辅导', hint: '语言、学科、兴趣课', items: 'Preply、italki、Cambly、Wyzant、Outschool' },
    { name: '自出版与音频', hint: '电子书、有声书', items: 'Amazon KDP、ACX、IngramSpark、Draft2Digital' },
    { name: '按需打印', hint: 'T 恤、周边，不用囤货', items: 'Printful、Printify、Redbubble、TeePublic、Amazon Merch on Demand' },
    { name: '微任务与用户调研', hint: '问卷、测试、标注', items: 'Prolific、UserTesting、Respondent、Amazon MTurk、Clickworker、百度众测' },
    { name: '图库素材', hint: '照片、视频、模板', items: 'Shutterstock、Adobe Stock、iStock、Motion Array' }
  ];

  SA.TIMELINE = [
    { date: '2021-10', title: '闲鱼《兴趣职业人》报告', d: '平台上诞生 30 余种“兴趣职业”，超过四成从业者是 95 后。', src: 'cy' },
    { date: '2024-07', title: '闲鱼十周年：热门副业推荐 + 闲鱼简历', d: '发布 15 大热门副业与 10 大副业风口，上线闲鱼简历；杭州地铁开出「鼓励面包」专列。', src: 'sb' },
    { date: '2024-08', title: '暑期副业榜与副业频道', d: '与 36氪、后浪研究所联合发布暑期副业数据；月底首页新增副业频道。', src: 'wy' },
    { date: '2024-11-03', title: '福布斯中国副业 100', d: '福布斯中国与闲鱼发布全网首个副业评选。', src: 'fb' },
    { date: '2024-12-10', title: '《2024 闲鱼副业产业带报告》', d: '945.4 万人在闲鱼发布副业，平均每人赚 3660.5 元。', src: 'cyd' },
    { date: '2025-06', title: 'NetCredit × Fiverr 报价研究', d: '对 144 种以上副业的报价进行排名。', src: 'nc' },
    { date: '2025-12-26', title: '96 个闲鱼新职业榜单', d: '1962 万卖家发布技能服务；5 个新职业有望纳入国家职业分类大典。', src: 'ifeng' },
    { date: '2026-01', title: '1111 人力银行《副業推薦 2026》', d: '把副业分成 6 大类型，并区分副业、兼职与斜杠。', src: 't1111' },
    { date: '2026-03 / 04', title: '美国两项年度调查', d: 'LendingTree：33% 的美国人有副业；Intuit QuickBooks：47% 的人今年有副业收入。', src: 'lt' },
    { date: '2026-10-28', title: '英国宣布提高副业免税额度', d: 'HMRC 政策文件：trading allowance 从 £1,000 提高到 £3,000。', src: 'govuk2' },
    { date: '2027-04-06', title: '英国新额度生效（计划）', d: '自 2027–28 纳税年度起适用，尚待立法通过。', src: 'govuk2' }
  ];

  /* ---------- 怎么选、怎么开始、避坑 ---------- */
  SA.ASSESS = [
    { n: '技能盘点', d: '列出你擅长的技能、知识或爱好。不一定要很专业：会用 Excel、会拍照、语言不错、喜欢收纳，都可能成为起点。' },
    { n: '可用时间', d: '诚实计算每周真正能稳定投入的时间。扣掉加班、家务和必要休息，剩下的才是关键。' },
    { n: '资金预算', d: '想清楚愿意投入多少钱。对新手来说，从低成本副业起步更能控制风险。' },
    { n: '兴趣匹配', d: '副业能不能走远，关键在能不能持续。挑做起来不累的领域，更容易坚持。' }
  ];

  SA.STEPS = [
    { n: '设定目标', d: '先想清楚：是为了增加收入、培养技能，还是打造个人事业。' },
    { n: '确认需求', d: '到接案平台和社群观察需求量和痛点，找到别人愿意付钱的事。' },
    { n: '做最小可行产品', d: '先给出最简单但确有价值的版本：想教英文就先提供免费试听，想做设计就先做几件样稿。' },
    { n: '选平台', d: '不同平台适合不同副业。新手可以先用免费平台积累经验和评价，再考虑建站。' },
    { n: '定价与收款', d: '先参考市场行情，用略低的价格积累第一批客户和评价，再逐步提价。' }
  ];

  SA.TIPS = [
    { n: '选与主业互补的副业', d: '与自身职业或需求互补的副业，更容易长期经营。' },
    { n: '循序渐进', d: '不必一次接太多单，先测试市场反应，再逐步扩大规模。' },
    { n: '建立人脉与客户群', d: '很多自由接案者的主要收入来自口碑推荐，长期合作关系很重要。' },
    { n: '把财务管起来', d: '有需要的话可以登记主体、开专门账户，方便管理财务，也更专业。' },
    { n: '安排好时间', d: '让副业与主业互不影响，也给自己留出休息。' },
    { n: '用工具提效', d: '善用项目管理与自动化工具，减少不必要的时间成本。' }
  ];

  SA.PITFALLS = [
    { q: '先交钱的“副业”，要不要做？', a: '不要。押金、培训费、代理费、买“内部单子”，都是常见套路。正规的接单平台是成交之后才抽佣。' },
    { q: '“零基础月入过万”可信吗？', a: '大多数是卖课引流。本站收录的媒体榜单里，不少收入数字都是个案说法。看到一个数字先问三件事：样本多大、口径是什么、是谁发布的。' },
    { q: '哪些副业处在灰色地带？', a: '代打卡、直播间气氛组、拼单助力、代写作业、接机充场，以及套壳站和 API 转售。它们可能违反单位规定或平台规则，代写作业还涉及学术诚信。参与之前想清楚代价。' },
    { q: '“带宽共享、挂机赚钱”的被动收入靠谱吗？', a: '这类应用会把你的网络出口借给第三方使用，有隐私和安全风险，也可能违反宽带服务协议，而收益通常很低。GitHub 上有不少一键部署的脚本，但本站不建议参与。' },
    { q: '哪些副业需要资质？', a: '开锁换锁按规定需要资质与备案；涉及健康、医疗、心理的服务要注意执业边界，超出能力范围就转介专业人士。' },
    { q: '副业收入要报税吗？', a: '多数国家和地区都要求申报。英国目前每个纳税年度有 £1,000 的副业免税额度，2027 年 4 月 6 日起提高到 £3,000；台湾的副业收入也需要申报。具体以当地税务机关的规定为准。' },
    { q: '线上交易怎么保护自己？', a: '尽量走平台成交和平台支付，不私下转账；交付留记录；上门服务提前确认地址、时间和服务的边界。' }
  ];

  SA.METHOD = [
    '榜单条目以发布方的原文和官方物料为准。两份闲鱼官方榜单（热门副业推荐、96 个新职业）没有公布全量名单，本站只收录能查证到的部分，并标注“部分公开”。',
    '媒体盘点和平台推广类清单都标明了性质，其中的收入数字没有经过独立核实。',
    '条目里的“参考价”都是报道或报告原文中出现的数字。原文没有给数字的，本站只描述计价方式，不自行估价。',
    '全球平台地图是通用举例，不构成推荐，也没有核验各平台当前的规则与费率。',
    '本站不提供任何收益承诺，也不销售课程。'
  ];
})(window.SA);
