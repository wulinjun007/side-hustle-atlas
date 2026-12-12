/* 机会地图：把公开差评变成可验证的副业假设。
   数据来源：Apple App Store 公开评论接口（customerreviews RSS），2026-12 抓取；
   只统计 1–2 星评论，按关键词归类后人工复核。评论为公开内容，站内不显示用户名。 */
(function (SA) {
  'use strict';

  SA.PAIN = {
    updated: '2026-12-13',
    window: '2025 年 12 月 — 2026 年 12 月',
    apps: [
      { id: 'xianyu', name: '闲鱼', market: '中国', total: 300, low: 211, from: '2026-12-01', to: '2026-12-11' },
      { id: 'zhuanzhuan', name: '转转', market: '中国', total: 200, low: 142, from: '2026-11-14', to: '2026-12-11' },
      { id: 'fiverr', name: 'Fiverr', market: '美国', total: 300, low: 67, from: '2026-06-15', to: '2026-12-11' },
      { id: 'upwork', name: 'Upwork', market: '美国', total: 300, low: 203, from: '2026-01-27', to: '2026-12-10' },
      { id: 'tasker', name: 'Taskrabbit（Tasker 端）', market: '美国', total: 250, low: 229, from: '2025-12-11', to: '2026-12-10' },
      { id: 'etsy', name: 'Etsy Seller', market: '美国', total: 300, low: 109, from: '2026-04-11', to: '2026-12-10' },
      { id: 'mercari', name: 'Mercari', market: '美国', total: 50, low: 26, from: '2026-12-05', to: '2026-12-10' },
      { id: 'poshmark', name: 'Poshmark', market: '美国', total: 250, low: 68, from: '2026-11-17', to: '2026-12-11' }
    ],
    themes: [
      { id: 'support', name: '客服与申诉', n: 239, d: '机器人回复、申诉入口深、48 小时窗口过期就没人管。' },
      { id: 'scam', name: '骗局与纠纷', n: 201, d: '假货、到手刀、买家失联、平台不担责。' },
      { id: 'buyer', name: '买家与客户不靠谱', n: 163, d: '临时取消、恶意退款、收货后找茬。' },
      { id: 'fees', name: '费用与抽成', n: 139, d: '手续费、服务费、推广费，到手的钱和标价对不上。' },
      { id: 'ban', name: '封号与风控', n: 109, d: '误判封号、验证卡住、几百条五星也一夜清零。' },
      { id: 'reach', name: '曝光与流量', n: 90, d: '不付费没曝光，标价被系统改，类目被误判。' },
      { id: 'policy', name: '规则与审核', n: 51, d: '规则不透明、下架不解释、政策一变全店受影响。' },
      { id: 'payout', name: '提现与结算', n: 48, d: '到账慢、余额冻结、退款先扣卖家。' },
      { id: 'ux', name: '功能与体验', n: 133, d: '闪退、卡顿、更新后功能消失（多与买家体验相关）。' }
    ],
    limits: [
      '样本是「愿意写评论的人」，天然偏向出问题的那一端，只能看结构，不能当满意度。',
      '评论里买卖双方混在一起。站内只把「卖家/接单方视角」的抱怨拿去推机会，买家抱怨只作旁证。',
      '关键词归类会漏，也会误伤；每个主题都人工看过样本，但没有做全量人工标注。',
      '抓取时间集中在 2026 年 12 月，平台规则变化快，引用前请回看当期规则。'
    ]
  };

  /* 证据强度：差评（需求没被满足）× 榜单/岗位（有人已经在付钱）× 供给（已有可交付方案或工具） */
  SA.OPPS = [
    {
      id: 'appeal',
      n: '账号申诉陪跑',
      one: '账号被封、被限流、被误判，卖家最缺的不是道理，是一份能过审的材料。',
      who: '有店铺或接单账号的卖家、自由职业者',
      gap: '客服机器人化，申诉入口深、模板不透明，误判后没有人工复核通道。',
      how: ['把封禁理由归到平台条款的具体一条', '按条款整理证据清单与时间线', '申诉信 + 7 天跟进表，附二次申诉版本'],
      price: '99–299 元/次；399–999 元/月陪跑',
      test: '在闲鱼和小红书各发 3 篇「申诉材料怎么写」，看私信里有多少人愿意先付 99 元',
      quotes: [{ app: '闲鱼', q: '什么都卖不了，不充钱没流量，各种封号满天飞。' },
        { app: 'Taskrabbit', q: 'After building an account with over 230 5star reviews they banned me for no good reason.' },
        { app: 'Upwork', q: 'I paid for a membership and built my professional profile, only to have my account suspended.' }],
      strength: 3,
      why: ['差评：8 个平台共 109 条提到封号/风控', '规则：各平台都有公开的封禁与申诉条款', '供给：已有「虚拟助理」类服务，但没人专做申诉'],
      links: ['虚拟助理', '闲鱼云客服'],
      care: '不承诺解封，不伪造聊天记录或凭证。'
    },
    {
      id: 'dispute',
      n: '交易纠纷证据包',
      one: '聊天记录、发货视频、平台规则，三样凑齐才叫证据。',
      who: '被恶意退款、到手刀、买家失联的卖家',
      gap: '平台只收材料不讲方法；卖家自己截的图常常缺关键页。',
      how: ['聊天记录按时间线整理，标出承诺与违约点', '发货/打包/交付视频脚本与拍摄清单', '引用平台规则原文写申诉说明'],
      price: '49–199 元/单；按月打包 299 元',
      test: '在闲鱼搜「小法庭」，找 10 个正在求助的卖家，免费做 3 单换案例',
      quotes: [{ app: '闲鱼', q: '我在闲鱼被买家骗了一个运动相机，买家忽悠我的全程都有记录，最后追责的时候客服根本就不管。' },
        { app: 'Mercari', q: 'If you are unable to open your package within three days, your order is closed.' }],
      strength: 3,
      why: ['差评：骗局与纠纷 201 条，买家不靠谱 163 条', '需求：闲鱼「小法庭」评审本身就是一门副业', '供给：证据整理是纯人力活，不需要开发'],
      links: ['闲鱼小法庭分析师'],
      care: '只整理真实材料，不代写虚假陈述。'
    },
    {
      id: 'calculator',
      n: '到手价计算器与提价表',
      one: '每个平台抽多少、运费谁承担，卖家常常算不清，最后白干。',
      who: '同时在 2 个以上平台卖货的人',
      gap: '费率分散在各平台帮助页，规则还会改；没人给一张对照表。',
      how: ['跨平台费率表（抽成、支付、提现、运费）', '输入售价算到手，反推该标多少', '每月更新一次，做成订阅'],
      price: '免费版引流；模板 9.9–39 元；订阅 19 元/月',
      test: '先做一张 5 平台对照表发到卖家群，看有多少人问「能不能算我的类目」',
      quotes: [{ app: '闲鱼', q: '莫名其妙给标价减了五块，收款的时候还扣手续费。' },
        { app: 'Poshmark', q: 'The commission fee has always been 20%, which is the highest.' },
        { app: 'Etsy', q: 'Shipping prices have skyrocketed, with Etsy’s high shipping transaction fee…' }],
      strength: 2,
      why: ['差评：费用 139 条、结算 48 条', '供给：现成工具很少，多数是卖家自制 Excel'],
      links: [],
      care: '费率以平台当期帮助页为准，注明抓取日期。'
    },
    {
      id: 'audit',
      n: '店铺合规体检',
      one: '违禁词、图片规范、AI 声明、类目错放，逐条对照平台规则。',
      who: '刚起店、被下架过、准备多平台扩张的卖家',
      gap: '规则写成法务语言；卖家通常是被罚了才知道踩线。',
      how: ['30 项检查表，逐条标风险等级', '出修改清单（标题、图片、类目、声明）', '7 天后复检一次'],
      price: '199–499 元/店；复检 99 元',
      test: '找 5 家刚被下架的店做免费体检，换授权案例',
      quotes: [{ app: '闲鱼', q: '一些正常的周边也被归类为未成年人不宜浏览。' },
        { app: 'Etsy', q: 'In order to “prevent fraud” you need to show Etsy your full government ID with a selfie.' }],
      strength: 2,
      why: ['差评：规则与审核 51 条', '规则：平台政策页公开可查', '供给：跨境合规顾问多为机构，单价高'],
      links: ['跨境自由职业'],
      care: '只做规则对照，不承诺「保证过审」。'
    },
    {
      id: 'distribute',
      n: '一货多平台代运营',
      one: '同一批货，在闲鱼、转转、小红书、eBay 上要写四套标题。',
      who: '有稳定货源但没时间铺货的个人卖家',
      gap: '每个平台的标题规则、图片比例、类目都不一样，手工搬很费时。',
      how: ['一次拍摄，按平台规格出图', '标题与标签按平台习惯改写', '每周发布排期 + 曝光复盘'],
      price: '300–800 元/月（10–30 个 SKU）',
      test: '拿 10 个 SKU 做两周对照：只发闲鱼 vs 四平台，比曝光和询单',
      quotes: [{ app: '闲鱼', q: '什么都卖不了，不充钱没流量。' },
        { app: 'Taskrabbit', q: 'After updating to version 5.8.0, Analytics is completely blank…' }],
      strength: 2,
      why: ['差评：曝光与流量 90 条', '需求：榜单里已有电商代运营、内容代做', '供给：人工可交付，工具只是辅助'],
      links: ['视频剪辑', 'P图修图'],
      care: '不刷曝光、不使用外挂或群控软件。'
    },
    {
      id: 'backoffice',
      n: '独立接单基建包',
      one: '平台抽两成、买家随时退款，把客户留在自己能控制的地方。',
      who: '在 Fiverr / Upwork / Taskrabbit 上接单，想转私域的人',
      gap: '平台不提供合同、定金、发票的完整链条；自由职业者自己拼工具。',
      how: ['合同、报价单、发票模板（中英双版）', '定金 30%–尾款 70% 的节点设计', '客户黑名单与催款话术'],
      price: '模板包 99–299 元；代搭建 800–2000 元',
      test: '在自由职业社群卖 20 份 99 元模板包，看复购与咨询',
      quotes: [{ app: 'Fiverr', q: 'Genuinely one of the worst apps… Five dollars for a service…' },
        { app: 'Upwork', q: 'You have to buy credits to apply for any type of work posted.' },
        { app: 'Taskrabbit', q: 'Makes you spend $25 as the registration fee. No jobs have came my way at all.' }],
        qzh: '光是想转个钱，就已经是我用过最差的 App 之一；五美元的服务也要抽成。',
      strength: 3,
      why: ['差评：费用 139 条、骗局 201 条', '供给：GitHub 上有 awesome-freelancer 等清单（266★）', '需求：榜单里已有「跨境自由职业」'],
      links: ['跨境自由职业'],
      care: '合同模板需按所在地法律调整，注明不构成法律意见。'
    },
    {
      id: 'proof',
      n: '防白嫖交付 SOP',
      one: '发货前拍什么、交付时录什么，决定纠纷时谁赢。',
      who: '卖实物、做定制、上门服务的人',
      gap: '平台默认「谁主张谁举证」，但没人教怎么举证。',
      how: ['打包、发货、交付三段录像脚本', '带时间戳的水印与归档命名', '纠纷应答话术（不激化、只陈述）'],
      price: '39–99 元模板；199 元定制',
      test: '把 SOP 做成 1 页 PDF，在 3 个卖家群发，记录下载与提问',
      quotes: [{ app: '闲鱼', q: '无忧卖能不能滚啊，一挂上平台就推给商家…天价手续费。' },
        { app: 'Mercari', q: 'Sold a $115 item and received 30 of it.' }],
      strength: 2,
      why: ['差评：买家/客户不靠谱 163 条', '供给：模板类产品边际成本低', '旁证：小法庭判例里证据齐全的一方更容易赢'],
      links: ['闲鱼小法庭分析师'],
      care: '不教人恶意拒退，只做真实交付的留证。'
    },
    {
      id: 'localquote',
      n: '本地服务报价单',
      one: '平台只给小时价，客户临时取消，干完还倒贴。',
      who: '跑腿、搬家、维修、上门安装的接单者',
      gap: '平台计价模型单一，材料费、楼层费、取消条款都没地方写。',
      how: ['固定价 + 材料 + 附加费的三段报价单', '取消与迟到条款', '一张可打印的排期表'],
      price: '99–299 元模板；代做报价 50 元/次',
      test: '给 5 个 Taskrabbit / 跑腿接单者免费做报价单，观察他们是否转发',
      quotes: [{ app: 'Taskrabbit', q: 'The platform doesn’t provide an easy way to agree on a fixed price, only hourly pay.' },
        { app: 'Taskrabbit', q: 'Clients can cancel jobs just a few hours before the scheduled start time.' }],
        qzh: '平台不提供约定固定价的简单方式，只支持按小时计费。',
      strength: 2,
      why: ['差评：Tasker 端 250 条里 229 条低分，费用 50 条', '需求：跑腿/上门服务在榜单里是高频类目'],
      links: ['跑腿代办', '上门代遛狗'],
      care: '报价单需符合当地劳务与税务要求。'
    },
    {
      id: 'aiphoto',
      n: 'AI 图的「去 AI 感」修复',
      one: '买家已经能一眼看出 AI 生成的商品图，反而不敢下单。',
      who: '用 AI 出图省成本的服饰、手作、家居卖家',
      gap: 'AI 图便宜但失真；实拍贵且慢，中间没有「修到像实拍」的服务。',
      how: ['按真实光位补拍或重打光', '修掉塑料感、错手指、假纹理', '统一场景与色温，出平台规格图'],
      price: '20–50 元/张；300 元/20 张',
      test: '拿 5 张 AI 图做前后对比发到卖家群，看询价',
      quotes: [{ app: 'Poshmark', q: 'These fake AI boosts of the clothing are unhelpful and misleading. They don’t even look like the actual item.' }],
      strength: 3,
      why: ['差评：Poshmark 32 条提到 AI 图或假图', '供给：站内已有「P图修图」「AI 画师」条目', '规则：多平台要求声明 AI 生成内容'],
      qzh: '这些 AI 生成的服装图毫无帮助，还误导人，根本不像实物。',
      links: ['P图修图', 'AI画师'],
      care: '不帮卖家伪造商品实拍，修图以真实还原为限。'
    },
    {
      id: 'supportdesk',
      n: '跨境卖家的中文客服台',
      one: '英文纠纷邮件写不清，时差里错过 48 小时申诉窗口。',
      who: '做 Etsy / eBay / Amazon 的中国卖家',
      gap: '平台客服只讲英文模板；卖家自己写容易漏要点、错过时限。',
      how: ['英文邮件模板库（退款、延迟、损坏、纠纷）', '48 小时内响应，按紧急度分级', '月末出一张纠纷原因报表'],
      price: '800–2000 元/月（按单量）',
      test: '先接 2 家店做两周，统计挽回金额与响应时长',
      quotes: [{ app: 'Etsy Seller', q: 'Etsy DOES NOT protect its sellers from false accusations and misleading customer reviews.' },
        { app: 'Poshmark', q: 'I’ve been emailing Poshmark support for 8 days now…' }],
        qzh: 'Etsy 根本不保护卖家，任由不实指控和误导性评价发生。',
      strength: 2,
      why: ['差评：客服与申诉 239 条，为全部主题最高', '需求：跨境卖家需要中文对接', '供给：跨境客服外包已有成熟市场'],
      links: ['跨境自由职业', '信息转录与翻译'],
      care: '不代客户伪造物流或退货凭证。'
    },
    {
      id: 'inspect',
      n: '二手数码验机代卖',
      one: '平台回收压价 400，自己卖又怕纠纷，中间缺一个可信的验机人。',
      who: '想卖二手手机、相机、电脑的个人',
      gap: '平台回收价低且判损主观；个人对个人又缺验机报告。',
      how: ['当面验机：外观、屏幕、电池、功能逐项拍照', '出一页成色报告，附序列号与检测时间', '代拍图、代写描述、代发货'],
      price: '验机 50–100 元/台；代卖抽 5%–10%',
      test: '在本地群接 3 台代卖，记录成交价与平台回收价差',
      quotes: [{ app: '转转', q: '验机之后说有磕碰直接扣 400，有没有磕碰我很清楚。' },
        { app: '转转', q: '机器送去回收恶意压价，收回来莫名多出多处损伤。' }],
      strength: 2,
      why: ['差评：转转 200 条里 142 条低分，压价类 13 条', '需求：站内已有「闲鱼帮卖师」「二手转售」', '供给：验机是本地服务，平台难替代'],
      links: ['闲鱼帮卖师', '二手转售'],
      care: '验机报告只写实测项，不替卖家隐瞒拆修史。'
    }
  ];

  /* 明确不建议做的：这些不是「机会」，是把风险转嫁给别人。 */
  SA.OPP_NOT = [
    '刷单、刷评、养号：平台风控会连坐，客户账号和你的一起没。',
    '代实名、代过人脸：涉嫌违法，出事要担责。',
    '伪造聊天记录、物流单、验机报告：纠纷升级成诈骗。',
    '群控、外挂、爬平台数据转卖：违反平台条款，也可能触犯法律。'
  ];
})(window.SA);
